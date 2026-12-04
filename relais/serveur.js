'use strict';
var http = require('http');
var PORT = process.env.PORT || 8787;
var MAX_SALONS = 400, MAX_OCTETS = 120000, DUREE = 6 * 3600 * 1000;
var LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var salons = {};

function nouveauCode() {
    for (;;) {
        var c = '';
        for (var i = 0; i < 5; i++)
            c += LETTRES[Math.floor(Math.random() * LETTRES.length)];
        if (!salons[c])
            return c;
    }
}
function presents(s) {
    return Object.keys(s.flux).filter(function (id) { return s.flux[id].length; });
}
function vue(s) {
    return { code: s.code, version: s.version, donnees: s.donnees, presents: presents(s) };
}
function envoyer(s, type, objet, sauf) {
    var texte = 'event: ' + type + '\ndata: ' + JSON.stringify(objet) + '\n\n';
    Object.keys(s.flux).forEach(function (id) {
        if (id === sauf)
            return;
        s.flux[id].forEach(function (r) { r.write(texte); });
    });
}
function repondre(res, code, objet) {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(objet));
}
function corps(req, suite) {
    var morceaux = [], taille = 0, trop = false;
    req.on('data', function (d) {
        taille += d.length;
        if (taille > MAX_OCTETS)
            trop = true;
        else
            morceaux.push(d);
    });
    req.on('end', function () {
        if (trop)
            return suite(null);
        try {
            suite(JSON.parse(Buffer.concat(morceaux).toString('utf8') || '{}'));
        }
        catch (e) {
            suite(null);
        }
    });
}
function menage() {
    var maintenant = Date.now();
    Object.keys(salons).forEach(function (c) {
        var s = salons[c];
        if (!presents(s).length && maintenant - s.vu > DUREE)
            delete salons[c];
    });
}

var serveur = http.createServer(function (req, res) {
    var url = new URL(req.url, 'http://x'), parties = url.pathname.split('/').filter(Boolean);
    if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
        return res.end();
    }
    if (!parties.length)
        return repondre(res, 200, { ok: true, salons: Object.keys(salons).length });
    if (parties[0] !== 'salons')
        return repondre(res, 404, { erreur: 'inconnu' });
    if (parties.length === 1 && req.method === 'POST') {
        return corps(req, function (c) {
            if (!c || typeof c.donnees !== 'object' || c.donnees === null)
                return repondre(res, 400, { erreur: 'invalide' });
            menage();
            var code = typeof c.code === 'string' && /^[A-Z0-9]{5}$/.test(c.code) ? c.code : nouveauCode();
            if (salons[code])
                return repondre(res, 409, vue(salons[code]));
            if (Object.keys(salons).length >= MAX_SALONS)
                return repondre(res, 503, { erreur: 'complet' });
            salons[code] = { code: code, version: Number.isInteger(c.version) && c.version > 0 ? c.version : 1, donnees: c.donnees, flux: {}, vu: Date.now() };
            repondre(res, 200, vue(salons[code]));
        });
    }
    var s = salons[String(parties[1] || '').toUpperCase()];
    if (!s)
        return repondre(res, 404, { erreur: 'introuvable' });
    if (parties.length === 2 && req.method === 'GET')
        return repondre(res, 200, vue(s));
    if (parties.length === 2 && req.method === 'POST') {
        return corps(req, function (c) {
            if (!c || typeof c.donnees !== 'object' || c.donnees === null)
                return repondre(res, 400, { erreur: 'invalide' });
            if (c.version !== s.version + 1)
                return repondre(res, 409, vue(s));
            s.version = c.version;
            s.donnees = c.donnees;
            s.vu = Date.now();
            envoyer(s, 'etat', vue(s));
            repondre(res, 200, { ok: true, version: s.version });
        });
    }
    if (parties[2] === 'signal' && req.method === 'POST') {
        return corps(req, function (c) {
            if (!c)
                return repondre(res, 400, { erreur: 'invalide' });
            s.vu = Date.now();
            envoyer(s, 'signal', c.donnees, String(c.de || ''));
            repondre(res, 200, { ok: true });
        });
    }
    if (parties[2] === 'flux' && req.method === 'GET') {
        var id = String(url.searchParams.get('id') || '').slice(0, 40);
        if (!id)
            return repondre(res, 400, { erreur: 'invalide' });
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no', 'Access-Control-Allow-Origin': '*' });
        res.write('retry: 2000\n\n');
        (s.flux[id] = s.flux[id] || []).push(res);
        s.vu = Date.now();
        envoyer(s, 'etat', vue(s));
        var battement = setInterval(function () { res.write('event: battement\ndata: 1\n\n'); }, 15000);
        req.on('close', function () {
            clearInterval(battement);
            s.flux[id] = (s.flux[id] || []).filter(function (r) { return r !== res; });
            s.vu = Date.now();
            if (salons[s.code] === s)
                envoyer(s, 'etat', vue(s));
        });
        return;
    }
    repondre(res, 404, { erreur: 'inconnu' });
});
serveur.listen(PORT, function () { console.log('relais sur le port ' + PORT); });
