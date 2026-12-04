(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    function appel(methode, chemin, corps) {
        var o = { method: methode, cache: 'no-store' };
        if (corps) {
            o.headers = { 'Content-Type': 'text/plain' };
            o.body = JSON.stringify(corps);
        }
        return fetch(R.url + chemin, o).then(function (r) {
            return r.json().then(function (j) { return { statut: r.status, corps: j }; });
        });
    }
    function reveiller() {
        var debut = Date.now();
        function essai() {
            return appel('GET', '/').then(function (r) {
                if (r.statut !== 200 || !r.corps.ok)
                    throw new Error('relais');
            }).catch(function (e) {
                if (Date.now() - debut > 100000)
                    throw e;
                return new Promise(function (ok) { setTimeout(ok, 3000); }).then(essai);
            });
        }
        return essai();
    }
    function ecouter(code, id, sur) {
        var es = null, vu = 0, ferme = false, frais = true;
        function ouvrir() {
            if (ferme)
                return;
            if (es)
                es.close();
            vu = Date.now();
            frais = true;
            es = new EventSource(R.url + '/salons/' + code + '/flux?id=' + encodeURIComponent(id));
            var moi = es;
            es.addEventListener('etat', function (e) {
                vu = Date.now();
                var f = frais;
                frais = false;
                sur.etat(JSON.parse(e.data), f);
            });
            es.addEventListener('signal', function (e) { vu = Date.now(); sur.signal(JSON.parse(e.data)); });
            es.addEventListener('battement', function () { vu = Date.now(); });
            es.onerror = function () {
                if (!ferme && es === moi && moi.readyState === 2)
                    sur.perdu();
            };
        }
        function retour() {
            if (document.visibilityState === 'visible' && Date.now() - vu > 20000)
                ouvrir();
        }
        var garde = setInterval(function () {
            if (Date.now() - vu > 40000)
                ouvrir();
        }, 10000);
        var eveil = setInterval(function () { appel('GET', '/').catch(function () { }); }, 240000);
        document.addEventListener('visibilitychange', retour);
        ouvrir();
        return {
            rouvrir: ouvrir,
            fermer: function () {
                ferme = true;
                clearInterval(garde);
                clearInterval(eveil);
                document.removeEventListener('visibilitychange', retour);
                if (es)
                    es.close();
            }
        };
    }
    var R = {
        url: 'https://tour-du-maroc-salons.onrender.com',
        reveiller: reveiller,
        creer: function (donnees, code, version) { return appel('POST', '/salons', { donnees: donnees, code: code, version: version }); },
        lire: function (code) { return appel('GET', '/salons/' + code); },
        ecrire: function (code, version, donnees) { return appel('POST', '/salons/' + code, { version: version, donnees: donnees }); },
        signal: function (code, de, donnees) { return appel('POST', '/salons/' + code + '/signal', { de: de, donnees: donnees }).catch(function () { }); },
        ecouter: ecouter
    };
    TDM.reseau = R;
})();
