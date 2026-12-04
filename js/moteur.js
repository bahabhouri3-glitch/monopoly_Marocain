(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var D = TDM.donnees;
    var CLE = 'tour-du-maroc:partie:v1';
    var hasard = Math.random;
    function nbCases() { return D.PARCOURS.length; }
    function melanger(liste) {
        var t = liste.slice();
        for (var i = t.length - 1; i > 0; i--) {
            var j = Math.floor(hasard() * (i + 1));
            var x = t[i];
            t[i] = t[j];
            t[j] = x;
        }
        return t;
    }
    function creer(config) {
        var pioches = { evenement: melanger(D.EVENEMENTS.map(function (e) { return e.id; })) };
        D.COLLECTION.forEach(function (c) {
            pioches[c] = melanger(D.CARTES[c].map(function (k) { return k.cle; }));
        });
        return {
            v: 1,
            voyage: config.voyage || D.voyage,
            mode: config.mode === 'enfants' ? 'enfants' : 'classique',
            joueurs: config.joueurs.map(function (j) {
                return { pion: j.pion, nom: j.nom, bot: !!j.bot, pas: 0, cartes: [], tampons: [], souvenirs: [], fete: 0, defis: 0, passe: false, arrive: false };
            }),
            actif: 0,
            manche: 1,
            rejoue: false,
            finisseur: null,
            phase: 'jeu',
            vainqueurs: [],
            pioches: pioches,
            defausse: [],
            debut: Date.now()
        };
    }
    function indexCase(pas) { var n = nbCases(); return ((pas % n) + n) % n; }
    function caseDe(etat, i) { return D.PARCOURS[indexCase(etat.joueurs[i].pas)]; }
    function lancerDe() { return 1 + Math.floor(hasard() * 6); }
    function deplacer(etat, i, delta) {
        var j = etat.joueurs[i], n = nbCases(), de = j.pas, a = de + delta;
        if (a < 0)
            a = 0;
        if (etat.mode === 'classique' && a >= n) {
            a = n;
            j.arrive = true;
        }
        var chemin = [], sens = a >= de ? 1 : -1;
        for (var p = de; p !== a;) {
            p += sens;
            chemin.push(p);
        }
        j.pas = a;
        return { de: de, a: a, chemin: chemin };
    }
    function resoudre(etat, i, opts) {
        var j = etat.joueurs[i], c = caseDe(etat, i);
        if (c.type === 'ville') {
            var premiere = j.tampons.indexOf(c.ville) < 0;
            if (premiere)
                j.tampons.push(c.ville);
            return { type: 'ville', ville: c.ville, premiere: premiere, arrivee: !!j.arrive };
        }
        if (c.type === 'evenement') {
            if (opts && opts.parEvenement)
                return { type: 'repos' };
            if (!etat.pioches.evenement.length) {
                etat.pioches.evenement = melanger(etat.defausse);
                etat.defausse = [];
            }
            var id = etat.pioches.evenement.shift();
            etat.defausse.push(id);
            return { type: 'evenement', carte: id };
        }
        var pioche = etat.pioches[c.type];
        if (!pioche.length)
            pioche = etat.pioches[c.type] = melanger(D.CARTES[c.type].map(function (k) { return k.cle; }));
        var libres = pioche.filter(function (k) { return j.cartes.indexOf(k) < 0; });
        if (!libres.length)
            return { type: 'vide', couleur: c.type };
        var cle = libres[0];
        pioche.splice(pioche.indexOf(cle), 1);
        j.cartes.push(cle);
        return { type: 'carte', couleur: c.type, carte: cle };
    }
    function echangePossible(etat, i) {
        if (!etat.joueurs[i].cartes.length)
            return false;
        return etat.joueurs.some(function (j, k) { return k !== i && j.cartes.length > 0; });
    }
    function appliquerEvenement(etat, i, id) {
        var ev = D.evenement(id), j = etat.joueurs[i];
        switch (ev.effet) {
            case 'rejoue':
                etat.rejoue = true;
                return { type: 'rejoue' };
            case 'recule': return { type: 'deplacement', delta: -ev.valeur };
            case 'avance': return { type: 'deplacement', delta: ev.valeur };
            case 'echange': return { type: 'echange', possible: echangePossible(etat, i) };
            case 'passe':
                j.passe = true;
                return { type: 'passe' };
            case 'bonus':
                j.fete += ev.valeur;
                return { type: 'bonus', valeur: ev.valeur };
        }
        return { type: 'rien' };
    }
    function echanger(etat, i, donne, cible, prend) {
        var a = etat.joueurs[i], b = etat.joueurs[cible];
        if (!a || !b || cible === i)
            return false;
        var rangA = a.cartes.indexOf(donne), rangB = b.cartes.indexOf(prend);
        if (rangA < 0 || rangB < 0)
            return false;
        a.cartes[rangA] = prend;
        b.cartes[rangB] = donne;
        return true;
    }
    function defiReussi(etat, i, ville) {
        var j = etat.joueurs[i];
        j.defis += 1;
        if (ville && D.SOUVENIRS[ville] && j.souvenirs.indexOf(ville) < 0)
            j.souvenirs.push(ville);
    }
    function couleursDe(joueur) {
        var vues = {};
        joueur.cartes.forEach(function (cle) { vues[D.carte(cle).couleur] = true; });
        return D.COLLECTION.filter(function (c) { return vues[c]; });
    }
    function aToutesLesCouleurs(joueur) { return couleursDe(joueur).length === D.COLLECTION.length; }
    function score(etat, i) {
        var j = etat.joueurs[i];
        var s = { cartes: j.cartes.length, tampons: j.tampons.length, bonus: j.fete + j.defis, couleurs: couleursDe(j).length };
        s.total = s.cartes + s.tampons + s.bonus;
        return s;
    }
    function classement(etat) {
        var lignes = etat.joueurs.map(function (j, i) {
            var s = score(etat, i);
            s.index = i;
            s.gagne = etat.vainqueurs.indexOf(i) >= 0;
            return s;
        });
        lignes.sort(function (a, b) {
            if (a.gagne !== b.gagne)
                return a.gagne ? -1 : 1;
            if (etat.mode === 'enfants')
                return (b.couleurs - a.couleurs) || (b.cartes - a.cartes) || (a.index - b.index);
            return (b.total - a.total) || (b.tampons - a.tampons) || (a.index - b.index);
        });
        return lignes;
    }
    function terminer(etat) {
        var meilleurs = [], max = -1;
        etat.joueurs.forEach(function (j, i) {
            var s = score(etat, i);
            var v = etat.mode === 'enfants' ? s.couleurs * 100 + s.cartes
                : s.total * 1000 + s.tampons * 10 + (i === etat.finisseur ? 1 : 0);
            if (v > max) {
                max = v;
                meilleurs = [i];
            }
            else if (v === max)
                meilleurs.push(i);
        });
        etat.vainqueurs = meilleurs;
        etat.phase = 'fin';
    }
    function finDeTour(etat) {
        var n = etat.joueurs.length, i = etat.actif, j = etat.joueurs[i];
        var res = { fin: false, rejoue: false, passes: [] };
        if (etat.mode === 'enfants') {
            var gagnants = [];
            if (aToutesLesCouleurs(j))
                gagnants.push(i);
            else
                etat.joueurs.forEach(function (x, k) { if (aToutesLesCouleurs(x))
                    gagnants.push(k); });
            if (gagnants.length) {
                etat.vainqueurs = [gagnants[0]];
                etat.phase = 'fin';
                res.fin = true;
                return res;
            }
            var resteDesCartes = D.COLLECTION.some(function (c) { return etat.pioches[c].length > 0; });
            if (!resteDesCartes) {
                terminer(etat);
                res.fin = true;
                return res;
            }
        }
        else if (j.arrive && etat.finisseur === null) {
            etat.finisseur = i;
        }
        if (etat.rejoue && !j.arrive) {
            etat.rejoue = false;
            res.rejoue = true;
            return res;
        }
        etat.rejoue = false;
        var k = i;
        for (var garde = 0; garde <= 2 * n; garde++) {
            k++;
            if (k >= n) {
                if (etat.finisseur !== null) {
                    terminer(etat);
                    res.fin = true;
                    return res;
                }
                k = 0;
                etat.manche++;
            }
            if (etat.joueurs[k].passe) {
                etat.joueurs[k].passe = false;
                res.passes.push(k);
                continue;
            }
            break;
        }
        etat.actif = k;
        return res;
    }
    function progression(etat) {
        var n = nbCases(), max = 0;
        etat.joueurs.forEach(function (j) { max = Math.max(max, j.pas); });
        return Math.max(0, Math.min(1, max / n));
    }
    function sauver(etat) {
        try {
            window.localStorage.setItem(CLE, JSON.stringify(etat));
            return true;
        }
        catch (e) {
            return false;
        }
    }
    function charger() {
        try {
            var brut = window.localStorage.getItem(CLE);
            if (!brut)
                return null;
            var e = JSON.parse(brut);
            if (!e || e.v !== 1 || !D.VOYAGES[e.voyage] || !Array.isArray(e.joueurs) || e.joueurs.length < 2 || e.phase !== 'jeu')
                return null;
            e.joueurs.forEach(function (j) { if (!Array.isArray(j.souvenirs))
                j.souvenirs = []; });
            return e;
        }
        catch (err) {
            return null;
        }
    }
    function effacer() { try {
        window.localStorage.removeItem(CLE);
    }
    catch (e) { } }
    TDM.moteur = {
        creer: creer, lancerDe: lancerDe, deplacer: deplacer, resoudre: resoudre,
        appliquerEvenement: appliquerEvenement, echangePossible: echangePossible, echanger: echanger,
        defiReussi: defiReussi, finDeTour: finDeTour, score: score, classement: classement,
        couleursDe: couleursDe, progression: progression, caseDe: caseDe, indexCase: indexCase, nbCases: nbCases,
        sauver: sauver, charger: charger, effacer: effacer,
        _hasard: function (f) { hasard = f || Math.random; }
    };
})();
