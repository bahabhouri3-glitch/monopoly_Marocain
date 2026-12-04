(function () {
    'use strict';
    var TDM = window.TDM;
    var D = TDM.donnees, M = TDM.moteur, G = TDM.geo, A = TDM.art, Pl = TDM.plateau, Son = TDM.son, Mus = TDM.musique, Voix = TDM.voix, Fx = TDM.effets, Sv = TDM.souvenir;
    var esc = A.esc, typo = D.typo, IC = A.ICONES, t = TDM.t, tx = TDM.tx;
    var etat = null;
    var ecran = 'accueil';
    var occupe = false;
    var tiroirOuvert = false, vu = 0;
    var vueGlobale = false;
    var dernierTourAnnonce = false;
    var minuteurBot = 0;
    var choix = { partie: 'ordi', nb: 2, moi: D.PIONS[0].id, noms: {}, mode: 'classique', voyage: 'tour' };
    var Res = TDM.reseau, ligne = null, codeVoulu = '', epoque = 0, tourEpoque = 0, monIdentite = '';
    var el = {};
    var deRot = { tours: 0 };
    var ORDRE = D.TRAJETS.map(function (x) { return x.de; });
    var PLURIELS = { couleur: 'couleurs', badge: 'badges' };
    function $(s, r) { return (r || document).querySelector(s); }
    function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
    function pause(ms) { return new Promise(function (ok) { setTimeout(ok, Fx.calme ? Math.min(ms, 350) : ms); }); }
    function large() { return window.innerWidth >= 900 && window.innerWidth > window.innerHeight; }
    function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var x = l[i];
        l[i] = l[j];
        l[j] = x;
    } return l; }
    function compte(n, mot) {
        if (TDM.langue === 'ar' && TDM.arCompte)
            return TDM.arCompte(n, mot);
        return n + ' ' + (n > 1 ? (PLURIELS[mot] || mot + 's') : mot);
    }
    function estBot(i) { return !!(etat && etat.joueurs[i] && etat.joueurs[i].bot); }
    function nomVille(id) { return tx(D.VILLES[id], 'nom'); }
    function choisirVoyage(id) {
        if (D.voyage === (D.VOYAGES[id] ? id : 'tour'))
            return;
        D.choisir(id);
        G.batir();
        Pl.reconstruire();
        Pl.creerPions([]);
        ORDRE = D.TRAJETS.map(function (x) { return x.de; });
    }
    function guidees() { return ORDRE.filter(function (k) { return TDM.GUIDES[k]; }); }
    function htmlVoyages(actuel) {
        return '<fieldset class="mode"><legend>' + t('Quel voyage ?') + '</legend><div class="mode-choix">' + Object.keys(D.VOYAGES).map(function (k) {
            return '<label><input type="radio" name="voyage" value="' + k + '"' + (actuel === k ? ' checked' : '') + '><span><b>' + t(D.VOYAGES[k].nom) + '</b><small>' + t(D.VOYAGES[k].sous) + '</small></span></label>';
        }).join('') + '</div></fieldset>';
    }
    function focus(x) { if (x) {
        try {
            x.focus({ preventScroll: true });
        }
        catch (e) { }
    } }
    function annoncer(texte) { el.annonce.textContent = ''; setTimeout(function () { el.annonce.textContent = texte; }, 30); }
    function dire(texte, o) {
        if (ligne && occupe && etat && monTour(etat.actif) && !(o && o.prive))
            signaler({ t: 'dire', x: texte, o: o });
        var b = document.createElement('div');
        b.className = 'toast' + (o && o.fort ? ' toast--fort' : '');
        b.textContent = typo(texte);
        b._ne = Date.now();
        el.toasts.appendChild(b);
        while (el.toasts.children.length > 2)
            el.toasts.firstChild.remove();
        requestAnimationFrame(function () { b.classList.add('visible'); });
        setTimeout(function () { b.classList.remove('visible'); setTimeout(function () { b.remove(); }, 400); }, (o && o.duree) || 2600);
    }
    function rangerToasts(age) { $$('.toast', el.toasts).forEach(function (b) { if (!age || Date.now() - (b._ne || 0) > age)
        b.classList.remove('visible'); }); }
    function modale(html, o) {
        o = o || {};
        rangerToasts(o.classe === 'voile--fin' ? 0 : 1100);
        var v = document.createElement('div'), avant = document.activeElement;
        v.className = 'voile' + (o.classe ? ' ' + o.classe : '');
        v.innerHTML = '<div class="modale' + (o.boite ? ' ' + o.boite : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.titre || t('Tour du Maroc')) + '" tabindex="-1">' + html + '</div>';
        el.modales.appendChild(v);
        var boite = v.firstChild;
        function focusables() { return $$('button:not([disabled]), a[href], input, [tabindex="0"]', boite).filter(function (x) { return x.offsetParent !== null || x.ownerSVGElement; }); }
        v.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && o.echap) {
                e.preventDefault();
                o.echap();
                return;
            }
            if (e.key !== 'Tab')
                return;
            var f = focusables();
            if (!f.length) {
                e.preventDefault();
                return;
            }
            var i = f.indexOf(document.activeElement);
            if (e.shiftKey && i <= 0) {
                e.preventDefault();
                f[f.length - 1].focus();
            }
            else if (!e.shiftKey && i === f.length - 1) {
                e.preventDefault();
                f[0].focus();
            }
        });
        requestAnimationFrame(function () { v.classList.add('ouverte'); });
        var api = {
            el: v, boite: boite,
            focus: function () { focus($('[autofocus]', boite) || boite); },
            fermer: function () {
                return new Promise(function (ok) {
                    v.classList.remove('ouverte');
                    v.classList.add('fermeture');
                    setTimeout(function () {
                        v.remove();
                        if (avant && document.contains(avant) && avant.focus && !el.modales.children.length)
                            focus(avant);
                        ok();
                    }, Fx.calme ? 30 : 260);
                });
            }
        };
        setTimeout(api.focus, 80);
        return api;
    }
    function modaleOuverte() { return el.modales.children.length > 0; }
    function attendre(m, selecteur, i, delaiBot) {
        return new Promise(function (ok) {
            var fait = false, minuteur = 0;
            function fin() { if (fait)
                return; fait = true; clearTimeout(minuteur); ok(); }
            $(selecteur, m.boite).addEventListener('click', fin, { once: true });
            if (i != null && estBot(i))
                minuteur = setTimeout(fin, Fx.calme ? 450 : delaiBot || 2400);
        });
    }
    function inclinable(c) {
        function bouger(e) {
            var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            c.style.setProperty('--ry', ((x - 0.5) * 18).toFixed(1) + 'deg');
            c.style.setProperty('--rx', ((0.5 - y) * 15).toFixed(1) + 'deg');
            c.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
            c.style.setProperty('--my', (y * 100).toFixed(0) + '%');
            c.classList.add('touchee');
        }
        function lacher() { c.classList.remove('touchee'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }
        c.addEventListener('pointermove', bouger);
        c.addEventListener('pointerdown', bouger);
        c.addEventListener('pointerleave', lacher);
        c.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse')
            lacher(); });
    }
    function photoHTML(cle, o) {
        var p = TDM.PHOTOS && TDM.PHOTOS[cle];
        if (!p)
            return '';
        o = o || {};
        return '<figure class="photo' + (o.classe ? ' ' + o.classe : '') + '"><img src="' + esc(p.fichier) + '" alt="' + esc(o.muette ? t('Photo mystère') : tx(p, 'legende')) + '" draggable="false">' +
            '<figcaption>' + (o.muette ? '' : '<span class="photo-legende">' + esc(tx(p, 'legende')) + '</span>') +
            '<a class="photo-credit" href="' + esc(p.source) + '" target="_blank" rel="noopener">' + t('Photo : {auteur}', { auteur: esc(p.auteur) }) + ' · ' + esc(p.licence) + '</a></figcaption></figure>';
    }
    function darijaHTML(id) {
        var d = D.DARIJA[id];
        if (!d)
            return '';
        return '<p class="darija"><span class="darija-ar" lang="ar" dir="rtl">' + d.ar + '</span><span class="darija-dit"><b>' + esc(d.dit) + '</b><small>' + esc(tx(d, 'sens')) + '</small></span>' +
            (Voix.dispo ? '<button type="button" class="btn btn--rond darija-ecouter" data-ar="' + esc(d.ar) + '" aria-label="' + esc(t('Écouter la prononciation')) + '">' + IC.voix + '</button>' : '') + '</p>';
    }
    function brancherDarija(racine) {
        $$('.darija-ecouter', racine).forEach(function (b) {
            b.addEventListener('click', function () {
                if (!Voix.dire(b.getAttribute('data-ar'), 'ar'))
                    dire(t('Cet appareil n’a pas de voix arabe : lis la prononciation écrite.'), { duree: 3600 });
            });
        });
    }
    function afficherAccueil() {
        clearTimeout(minuteurBot);
        fermerLigne();
        Son.ambiance('');
        etat = null;
        occupe = false;
        ecran = 'accueil';
        fermerTiroir();
        el.jeu.className = 'sur-accueil';
        choisirVoyage(choix.voyage);
        Pl.creerPions([]);
        Pl.montrerVille(null);
        Pl.lumiere(0);
        montrerPage('menu');
        cadrer(true);
    }
    function montrerPage(page) {
        var P = { menu: [htmlMenu, brancherMenu], reglages: [htmlReglages, brancherReglages], ligne: [htmlLigne, brancherLigne], salon: [htmlSalon, brancherSalon] }[page];
        var a = $('.affiche', el.accueil);
        if (a && a.classList.contains('affiche--' + page))
            a.innerHTML = P[0]();
        else {
            el.accueil.innerHTML = '<div class="affiche affiche--' + page + '">' + P[0]() + '</div>';
            el.accueil.scrollTop = 0;
        }
        P[1]();
    }
    function boutonJeu(id, icone, titre, sous) {
        return '<button type="button" class="choix-jeu" id="' + id + '">' + icone + '<b>' + titre + '</b><small>' + sous + '</small></button>';
    }
    function htmlMenu() {
        var svg = M.charger(), h = '';
        h += '<div class="ruban ruban--titre"><h1>' + t('Tour du Maroc') + '</h1></div>';
        h += '<p class="affiche-sous">' + t('Explore les montagnes, les forêts, le désert et la côte.') + '</p>';
        if (svg) {
            h += '<div class="reprise"><p>' + t('Une partie attend : c’est au tour de {nom}.', { nom: '<b>' + esc(svg.joueurs[svg.actif].nom) + '</b>' }) + '</p><button class="btn btn--principal" id="reprendre" type="button">' + t('Reprendre la partie') + '</button><button class="lien" id="oublier" type="button">' + t('Effacer cette partie') + '</button></div>';
        }
        h += '<div class="menu-jeu">' + boutonJeu('jouer-ordi', IC.ordinateur, t('Contre l’ordinateur'), t('Tu joues seul')) +
            boutonJeu('jouer-local', IC.groupe, t('À plusieurs'), t('Sur le même écran')) +
            boutonJeu('jouer-ligne', IC.monde, t('En ligne'), t('Chacun chez soi, avec un code')) + '</div>';
        h += '<div class="actions actions--plus"><button class="btn btn--clair" id="explorer" type="button">' + IC.explorer + t('Explorer la carte') + '</button>' +
            '<button class="btn btn--clair" id="lire-regles" type="button">' + t('Lire la règle') + '</button></div>';
        h += '<p class="affiche-pied"><button type="button" class="lien" id="voir-credits">' + t('Crédits photos') + '</button>' +
            (TDM.AR_PRET ? '<button type="button" class="lien" id="changer-langue" lang="' + (TDM.langue === 'ar' ? 'fr' : 'ar') + '">' + IC.langue + (TDM.langue === 'ar' ? 'Français' : 'العربية') + '</button>' : '') + '</p>';
        return h;
    }
    function brancherMenu() {
        var svg = M.charger();
        $('#jouer-ordi').addEventListener('click', function () { choix.partie = 'ordi'; Son.jouer('clic'); montrerPage('reglages'); });
        $('#jouer-local').addEventListener('click', function () { choix.partie = 'local'; Son.jouer('clic'); montrerPage('reglages'); });
        $('#jouer-ligne').addEventListener('click', function () { Son.jouer('clic'); montrerPage('ligne'); });
        $('#explorer').addEventListener('click', function () { entrerDecouverte(); });
        $('#lire-regles').addEventListener('click', function () { ouvrirRegles(); });
        $('#voir-credits').addEventListener('click', ouvrirCredits);
        if ($('#changer-langue'))
            $('#changer-langue').addEventListener('click', function () { changerLangue(TDM.langue === 'ar' ? 'fr' : 'ar'); });
        if (svg) {
            $('#reprendre').addEventListener('click', function () { etat = svg; entrerEnJeu(false); });
            $('#oublier').addEventListener('click', function () { Son.jouer('clic'); M.effacer(); montrerPage('menu'); });
        }
    }
    function participants() {
        var ids = D.PIONS.map(function (p) { return p.id; });
        if (choix.partie === 'ordi')
            ids = [choix.moi].concat(ids.filter(function (id) { return id !== choix.moi; }));
        return ids.slice(0, choix.nb);
    }
    function htmlReglages() {
        var ordi = choix.partie === 'ordi', h = '';
        h += '<div class="page-tete"><button type="button" class="btn btn--rond" id="retour" aria-label="' + esc(t('Retour')) + '">' + IC.retour + '</button><h2>' + (ordi ? t('Contre l’ordinateur') : t('À plusieurs')) + '</h2></div>';
        h += htmlVoyages(choix.voyage);
        h += '<fieldset class="mode"><legend>' + t('Combien de joueurs ?') + '</legend><div class="mode-choix mode-choix--nb">' + [2, 3, 4].map(function (n) {
            return '<label><input type="radio" name="nb" value="' + n + '"' + (choix.nb === n ? ' checked' : '') + '><span><b>' + n + '</b></span></label>';
        }).join('') + '</div></fieldset>';
        h += '<fieldset class="equipe"><legend>' + (ordi ? t('Ton explorateur') : t('Les explorateurs')) + '</legend><div class="equipe-grille" id="equipe"></div><p class="equipe-aide">' +
            (ordi ? t('Touche l’explorateur que tu veux jouer.') : t('Écris le prénom de chaque joueur.')) + '</p></fieldset>';
        h += '<fieldset class="mode"><legend>' + t('Quelle règle ?') + '</legend><div class="mode-choix">' +
            '<label><input type="radio" name="mode" value="classique"' + (choix.mode === 'classique' ? ' checked' : '') + '><span><b>' + t('Classique') + '</b><small>' + t('Le plus de points gagne') + '</small></span></label>' +
            '<label><input type="radio" name="mode" value="enfants"' + (choix.mode === 'enfants' ? ' checked' : '') + '><span><b>' + t('Version enfants') + '</b><small>' + t('Une carte de chaque couleur') + '</small></span></label></div></fieldset>';
        h += '<div class="actions actions--depart"><button class="btn btn--principal btn--grand" id="commencer" type="button">' + t('Commencer le voyage') + '</button></div>';
        return h;
    }
    function rendreEquipe() {
        var ordi = choix.partie === 'ordi', ici = participants();
        $('#equipe').innerHTML = D.PIONS.map(function (p) {
            var rang = ici.indexOf(p.id), on = rang >= 0, moi = !ordi || rang === 0;
            return '<div class="explorateur' + (on ? ' choisi' : '') + '" data-pion="' + p.id + '" style="--teinte:' + p.couleur + ';--teinte-claire:' + p.clair + '">' +
                '<button type="button" class="explorateur-pion"' + (ordi ? ' aria-pressed="' + (rang === 0) + '"' : ' tabindex="-1"') + ' aria-label="' + esc(p.nom) + '">' + A.pion(p.id) + '<span class="coche" aria-hidden="true"></span></button>' +
                '<input type="text" maxlength="12" value="' + esc(on && moi && choix.noms[p.id] || p.nom) + '" aria-label="' + esc(t('Prénom')) + '" autocomplete="off" spellcheck="false"' + (on && moi ? '' : ' disabled') + '>' +
                (ordi && on ? '<span class="role' + (rang ? ' role--ordi' : '') + '">' + (rang ? IC.ordinateur + t('Ordi') : IC.personne + t('Toi')) + '</span>' : '') + '</div>';
        }).join('');
        $$('.explorateur', el.accueil).forEach(function (bloc) {
            var id = bloc.getAttribute('data-pion'), champ = $('input', bloc);
            $('.explorateur-pion', bloc).addEventListener('click', function () {
                if (choix.partie !== 'ordi' || choix.moi === id)
                    return;
                choix.moi = id;
                Son.jouer('clic');
                rendreEquipe();
            });
            champ.addEventListener('input', function () { choix.noms[id] = champ.value; });
            champ.addEventListener('focus', function () { champ.select(); });
        });
    }
    function brancherReglages() {
        rendreEquipe();
        $('#retour').addEventListener('click', function () { Son.jouer('clic'); montrerPage('menu'); });
        $$('input[name="voyage"]', el.accueil).forEach(function (r) { r.addEventListener('change', function () { choix.voyage = r.value; Son.jouer('clic'); choisirVoyage(r.value); cadrer(true); }); });
        $$('input[name="nb"]', el.accueil).forEach(function (r) { r.addEventListener('change', function () { choix.nb = +r.value; Son.jouer('clic'); rendreEquipe(); }); });
        $$('input[name="mode"]', el.accueil).forEach(function (r) { r.addEventListener('change', function () { choix.mode = r.value; Son.jouer('clic'); }); });
        $('#commencer').addEventListener('click', nouvellePartie);
    }
    function nouvellePartie() {
        var ordi = choix.partie === 'ordi';
        var joueurs = participants().map(function (id, k) {
            var p = D.pion(id), moi = !ordi || k === 0;
            return { pion: id, nom: String(moi && choix.noms[id] || p.nom).trim().slice(0, 12) || p.nom, bot: !moi };
        });
        choisirVoyage(choix.voyage);
        etat = M.creer({ mode: choix.mode, voyage: D.voyage, joueurs: joueurs });
        M.sauver(etat);
        entrerEnJeu(true);
    }
    function memo(cle, valeur) {
        try {
            if (valeur === undefined)
                return window.localStorage.getItem('tour-du-maroc:' + cle);
            window.localStorage.setItem('tour-du-maroc:' + cle, valeur);
        }
        catch (e) { }
        return null;
    }
    function idSession() {
        if (monIdentite)
            return monIdentite;
        try {
            monIdentite = window.sessionStorage.getItem('tour-du-maroc:moi') || '';
        }
        catch (e) { }
        if (!monIdentite) {
            monIdentite = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
            try {
                window.sessionStorage.setItem('tour-du-maroc:moi', monIdentite);
            }
            catch (e) { }
        }
        return monIdentite;
    }
    function identite(v) {
        var ancien = null;
        try {
            ancien = JSON.parse(memo('salon') || 'null');
        }
        catch (e) { }
        if (ancien && ancien.code === v.code && v.presents.indexOf(ancien.id) < 0 && v.donnees.membres.some(function (m) { return m.id === ancien.id; }))
            return ancien.id;
        return idSession();
    }
    function monTour(i) {
        return !ligne || ligne.pour === i || (ligne.doc.membres[i] || {}).id === ligne.moi;
    }
    function ici(m) { return m.id === ligne.moi || ligne.presents.indexOf(m.id) >= 0; }
    function hote() { return ligne.doc.membres.filter(ici)[0] || ligne.doc.membres[0]; }
    function estHote() { return hote().id === ligne.moi; }
    function fermerModales() { $$('.voile', el.modales).forEach(function (v) { v.remove(); }); }
    function nouvelleManche(d) {
        d.phase = 'jeu';
        d.tour = 0;
        d.etat = M.creer({ mode: d.regle, voyage: D.VOYAGES[d.voyage] ? d.voyage : 'tour', joueurs: d.membres.map(function (m) { return { pion: m.pion, nom: m.nom, bot: false }; }) });
    }
    function htmlLigne() {
        var dernier = null;
        try {
            dernier = JSON.parse(memo('salon') || 'null');
        }
        catch (e) { }
        if (!codeVoulu && dernier && /^[A-Z0-9]{5}$/.test(dernier.code))
            codeVoulu = dernier.code;
        return '<div class="page-tete"><button type="button" class="btn btn--rond" id="retour" aria-label="' + esc(t('Retour')) + '">' + IC.retour + '</button><h2>' + t('En ligne') + '</h2></div>' +
            '<p class="affiche-sous">' + t('Chacun joue sur son téléphone, de chez lui.') + '</p>' +
            '<label class="champ"><span>' + t('Ton prénom') + '</span><input type="text" id="prenom" maxlength="12" value="' + esc(memo('prenom') || '') + '" autocomplete="off" spellcheck="false"></label>' +
            '<div class="actions actions--ligne"><button class="btn btn--principal btn--grand" id="creer-salon" type="button">' + t('Créer un salon') + '</button></div>' +
            '<p class="ou">' + t('ou rejoins un salon') + '</p>' +
            '<label class="champ"><span>' + t('Code du salon') + '</span><input type="text" id="code-salon" maxlength="5" value="' + esc(codeVoulu) + '" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"></label>' +
            '<div class="actions actions--ligne"><button class="btn btn--clair btn--grand" id="rejoindre-salon" type="button">' + t('Rejoindre') + '</button></div>' +
            '<p class="etat-ligne" id="etat-ligne" role="status"></p>';
    }
    function brancherLigne() {
        var pris = false;
        function etatLigne(texte, erreur) {
            var p = $('#etat-ligne');
            if (p) {
                p.textContent = texte;
                p.classList.toggle('erreur', !!erreur);
            }
        }
        function agir(action) {
            var n = String($('#prenom').value || '').trim().slice(0, 12);
            if (pris)
                return;
            if (!n) {
                etatLigne(t('Écris d’abord ton prénom.'), true);
                focus($('#prenom'));
                return;
            }
            memo('prenom', n);
            pris = true;
            Son.reveiller();
            etatLigne(t('Connexion au serveur… Cela peut prendre une minute s’il dormait.'));
            Res.reveiller().then(function () { return action(n); }).then(function (erreur) {
                pris = false;
                if (erreur)
                    etatLigne(erreur, true);
            }, function () {
                pris = false;
                etatLigne(t('Le serveur ne répond pas. Vérifie ta connexion et réessaie.'), true);
            });
        }
        $('#retour').addEventListener('click', function () { Son.jouer('clic'); codeVoulu = ''; montrerPage('menu'); });
        $('#creer-salon').addEventListener('click', function () { agir(creerSalon); });
        $('#code-salon').addEventListener('input', function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
        $('#rejoindre-salon').addEventListener('click', function () {
            var code = String($('#code-salon').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
            if (code.length !== 5) {
                etatLigne(t('Le code a 5 lettres ou chiffres.'), true);
                focus($('#code-salon'));
                return;
            }
            agir(function (n) { return rejoindreSalon(code, n); });
        });
        Res.reveiller().catch(function () { });
    }
    function creerSalon(n) {
        var id = idSession();
        return Res.creer({ phase: 'attente', regle: choix.mode, voyage: choix.voyage, tour: 0, membres: [{ id: id, nom: n, pion: D.PIONS[0].id }], etat: null }).then(function (r) {
            if (r.statut !== 200)
                return t('Trop de salons sont ouverts. Réessaie dans quelques minutes.');
            ouvrirLigne(r.corps, id);
            return null;
        });
    }
    function rejoindreSalon(code, n) {
        function essai(k) {
            return Res.lire(code).then(function (r) {
                if (r.statut !== 200)
                    return t('Salon introuvable. Vérifie le code.');
                var v = r.corps, d = v.donnees, id = identite(v);
                if (d.membres.some(function (m) { return m.id === id; })) {
                    ouvrirLigne(v, id);
                    return null;
                }
                if (d.phase !== 'attente')
                    return t('Cette partie a déjà commencé.');
                if (d.membres.length >= 4)
                    return t('Ce salon est complet : 4 joueurs au maximum.');
                var pions = d.membres.map(function (m) { return m.pion; });
                d.membres.push({ id: id, nom: n, pion: D.PIONS.filter(function (p) { return pions.indexOf(p.id) < 0; })[0].id });
                return Res.ecrire(code, v.version + 1, d).then(function (e) {
                    if (e.statut === 200) {
                        v.version = e.corps.version;
                        ouvrirLigne(v, id);
                        return null;
                    }
                    return k < 5 ? essai(k + 1) : t('Le salon est très demandé. Réessaie.');
                });
            });
        }
        return essai(0);
    }
    function ouvrirLigne(v, id) {
        fermerLigne();
        var l = ligne = { code: v.code, moi: id, version: v.version, doc: v.donnees, presents: v.presents, file: Promise.resolve(), envois: Promise.resolve(), envoi: 0, pour: -1, depuis: {}, debut: 0, applique: 0, flux: null, garde: 0 };
        codeVoulu = '';
        memo('salon', JSON.stringify({ code: l.code, id: id }));
        l.flux = Res.ecouter(l.code, id, {
            etat: function (e, frais) { if (ligne === l)
                recevoirEtat(e, frais); },
            signal: function (s) { if (ligne === l)
                recevoirSignal(s); },
            perdu: function () { if (ligne === l)
                retablir(); }
        });
        l.garde = setInterval(function () { if (ligne === l)
            veiller(); }, 4000);
        appliquerSalon();
    }
    function fermerLigne() {
        if (!ligne)
            return;
        clearInterval(ligne.garde);
        ligne.flux.fermer();
        ligne = null;
    }
    function retablir() {
        var l = ligne;
        Res.lire(l.code).then(function (r) {
            if (r.statut === 404)
                return Res.creer(l.doc, l.code, l.version);
        }).then(function () { if (ligne === l)
            l.flux.rouvrir(); }, function () { setTimeout(function () { if (ligne === l)
            retablir(); }, 3000); });
    }
    function modifierSalon(transforme) {
        var l = ligne;
        function essai(k) {
            var d = JSON.parse(JSON.stringify(l.doc));
            transforme(d);
            return Res.ecrire(l.code, l.version + 1, d).then(function (r) {
                if (ligne !== l)
                    return false;
                if (r.statut === 200) {
                    l.version = r.corps.version;
                    l.doc = d;
                    return true;
                }
                if (r.statut === 409 && k < 5) {
                    l.version = r.corps.version;
                    l.doc = r.corps.donnees;
                    return essai(k + 1);
                }
                return false;
            });
        }
        return essai(0).catch(function () { return false; });
    }
    function recevoirEtat(v, frais) {
        var l = ligne, maintenant = Date.now();
        v.donnees.membres.forEach(function (m) {
            if (v.presents.indexOf(m.id) >= 0)
                delete l.depuis[m.id];
            else if (!l.depuis[m.id])
                l.depuis[m.id] = maintenant;
        });
        l.presents = v.presents;
        if (v.version === l.envoi && !frais)
            return;
        if (v.version > l.version || (frais && v.version !== l.version)) {
            l.version = v.version;
            l.doc = v.donnees;
            l.file = l.file.then(appliquerSalon).catch(function () { });
        }
        else if (ecran === 'accueil')
            montrerPage('salon');
    }
    function recevoirSignal(s) {
        var l = ligne;
        l.file = l.file.then(function () {
            if (ligne !== l || !etat || ecran !== 'jeu' || !s)
                return;
            if (s.t === 'de') {
                Son.jouer('de');
                return animerDe(s.v);
            }
            if (s.t === 'pas')
                return Pl.deplacerPion(s.i, s.chemin, { surPas: function (c) { Son.jouer(c.mer ? 'plouf' : 'pas'); } });
            if (s.t === 'dire')
                dire(s.x, s.o);
        }).catch(function () { });
    }
    function signaler(s) {
        var l = ligne;
        l.envois = l.envois.then(function () { return Res.signal(l.code, l.moi, s); });
    }
    function appliquerSalon() {
        var l = ligne;
        if (!l || l.applique === l.version)
            return;
        l.applique = l.version;
        var d = l.doc;
        if (d.phase === 'attente' || !d.etat) {
            if (ecran === 'accueil') {
                choisirVoyage(d.voyage);
                montrerPage('salon');
            }
            return;
        }
        if (ecran !== 'jeu' || l.debut !== d.etat.debut) {
            l.debut = d.etat.debut;
            l.pour = -1;
            fermerModales();
            etat = JSON.parse(JSON.stringify(d.etat));
            entrerEnJeu(!d.tour);
            if (etat.phase !== 'jeu')
                finDePartie();
            return;
        }
        epoque++;
        l.pour = -1;
        etat = JSON.parse(JSON.stringify(d.etat));
        Pl.ranger(etat, true);
        Pl.lumiere(M.progression(etat));
        majHUD();
        occupe = false;
        if (etat.phase !== 'jeu')
            return finDePartie();
        tourDe();
    }
    function publier() {
        var l = ligne, d = JSON.parse(JSON.stringify(l.doc));
        if (l.pour >= 0) {
            etat.joueurs[l.pour].bot = false;
            l.pour = -1;
        }
        d.etat = JSON.parse(JSON.stringify(etat));
        d.phase = etat.phase === 'jeu' ? 'jeu' : 'fin';
        d.tour = (d.tour || 0) + 1;
        function essai(k) {
            l.envoi = l.version + 1;
            return Res.ecrire(l.code, l.envoi, d).then(function (r) {
                l.envoi = 0;
                if (ligne !== l)
                    return false;
                if (r.statut === 200) {
                    l.version = r.corps.version;
                    l.doc = d;
                    return true;
                }
                if (r.statut === 409) {
                    recevoirEtat(r.corps, true);
                    return false;
                }
                throw new Error('relais');
            }).catch(function () {
                l.envoi = 0;
                if (ligne !== l)
                    return false;
                if (!k)
                    dire(t('Connexion perdue. Nouvelle tentative…'), { prive: true });
                return new Promise(function (ok) { setTimeout(ok, 2500); }).then(function () { return ligne === l ? essai(k + 1) : false; });
            });
        }
        return l.envois.then(function () { return essai(0); });
    }
    function veiller() {
        var l = ligne;
        if (!etat || ecran !== 'jeu' || etat.phase !== 'jeu' || occupe || l.pour >= 0)
            return;
        var m = l.doc.membres[etat.actif];
        if (!m || m.id === l.moi || !estHote() || !l.depuis[m.id] || Date.now() - l.depuis[m.id] < 20000)
            return;
        l.pour = etat.actif;
        etat.joueurs[etat.actif].bot = true;
        dire(t('{nom} est hors ligne : l’ordinateur joue à sa place.', { nom: m.nom }), { prive: true });
        tourDe();
    }
    function htmlSalon() {
        var l = ligne, d = l.doc, chef = hote(), moi = chef.id === l.moi, h = '';
        h += '<div class="page-tete"><button type="button" class="btn btn--rond" id="retour" aria-label="' + esc(t('Quitter le salon')) + '">' + IC.retour + '</button><h2>' + t('Salon') + '</h2></div>';
        h += '<div class="code-salon"><small>' + t('Code à donner aux autres joueurs') + '</small><b>' + esc(l.code) + '</b><button type="button" class="btn" id="partager">' + t('Partager le code') + '</button></div>';
        h += '<ul class="membres">' + d.membres.map(function (m) {
            return '<li class="' + (ici(m) ? '' : 'absent') + '" style="--teinte:' + D.pion(m.pion).couleur + '"><span class="membre-pion">' + A.buste(m.pion) + '</span><b>' + esc(m.nom) + '</b>' +
                '<small>' + (m.id === l.moi ? t('toi') : !ici(m) ? t('hors ligne') : m.id === chef.id ? t('hôte') : t('en ligne')) + '</small></li>';
        }).join('') + '</ul>';
        if (moi) {
            h += htmlVoyages(D.VOYAGES[d.voyage] ? d.voyage : 'tour');
            h += '<fieldset class="mode"><legend>' + t('Quelle règle ?') + '</legend><div class="mode-choix">' +
                '<label><input type="radio" name="regle" value="classique"' + (d.regle === 'classique' ? ' checked' : '') + '><span><b>' + t('Classique') + '</b><small>' + t('Le plus de points gagne') + '</small></span></label>' +
                '<label><input type="radio" name="regle" value="enfants"' + (d.regle === 'enfants' ? ' checked' : '') + '><span><b>' + t('Version enfants') + '</b><small>' + t('Une carte de chaque couleur') + '</small></span></label></div></fieldset>';
            h += '<p class="equipe-aide">' + (d.membres.length < 2 ? t('Dès qu’un autre joueur entre le code, tu peux lancer la partie.') : t('Tout le monde est là ? Lance la partie.')) + '</p>';
            h += '<div class="actions actions--depart"><button class="btn btn--principal btn--grand" id="lancer-salon" type="button"' + (d.membres.length < 2 ? ' disabled' : '') + '>' + t('Lancer la partie') + '</button></div>';
        }
        else
            h += '<p class="attente-salon">' + t(D.VOYAGES[D.voyage].nom) + ' · ' + t(D.VOYAGES[D.voyage].sous) + '<br>' + t('{nom} va lancer la partie…', { nom: esc(chef.nom) }) + '</p>';
        return h;
    }
    function brancherSalon() {
        var l = ligne;
        $('#retour').addEventListener('click', function () {
            Son.jouer('clic');
            function fin() {
                if (ligne === l)
                    fermerLigne();
                montrerPage('ligne');
            }
            modifierSalon(function (d) { d.membres = d.membres.filter(function (m) { return m.id !== l.moi; }); }).then(fin, fin);
        });
        $('#partager').addEventListener('click', function () {
            var b = this, url = window.location.href.split(/[?#]/)[0] + '?salon=' + l.code;
            var texte = t('Rejoins ma partie de Tour du Maroc avec le code {code}', { code: l.code });
            if (navigator.share)
                navigator.share({ title: t('Tour du Maroc'), text: texte, url: url }).catch(function () { });
            else if (navigator.clipboard)
                navigator.clipboard.writeText(texte + ' : ' + url).then(function () { b.textContent = t('Lien copié'); }, function () { });
        });
        $$('input[name="voyage"]', el.accueil).forEach(function (r) {
            r.addEventListener('change', function () { Son.jouer('clic'); choisirVoyage(r.value); cadrer(true); modifierSalon(function (d) { d.voyage = r.value; }); });
        });
        $$('input[name="regle"]', el.accueil).forEach(function (r) {
            r.addEventListener('change', function () { Son.jouer('clic'); modifierSalon(function (d) { d.regle = r.value; }); });
        });
        if ($('#lancer-salon'))
            $('#lancer-salon').addEventListener('click', function () {
                this.disabled = true;
                modifierSalon(nouvelleManche).then(function (ok) {
                    if (ligne === l)
                        appliquerSalon();
                });
            });
    }
    function entrerEnJeu(nouvelle) {
        Son.reveiller();
        Mus.demarrer();
        clearTimeout(minuteurBot);
        choisirVoyage(etat.voyage);
        epoque++;
        ecran = 'jeu';
        occupe = false;
        vueGlobale = false;
        dernierTourAnnonce = etat.finisseur !== null;
        el.jeu.className = 'en-jeu mode-' + etat.mode;
        Pl.montrerVille(null);
        Pl.creerPions(etat.joueurs);
        Pl.ranger(etat, false);
        Pl.lumiere(M.progression(etat));
        vu = etat.actif;
        cadrer(true);
        majHUD();
        majOutils();
        if (nouvelle) {
            Pl.vueEnsemble({ immediat: true });
            dire(etat.mode === 'enfants' ? t('Bon voyage ! Réunis une carte de chaque couleur.') : t('Bon voyage ! Départ de {ville}.', { ville: nomVille(ORDRE[0]) }), { fort: true });
            setTimeout(function () { if (ecran === 'jeu')
                tourDe(); }, Fx.calme ? 200 : 1300);
        }
        else
            tourDe();
    }
    function cadrer(immediat) {
        var l = large();
        if (ecran === 'accueil') {
            var a = $('.affiche', el.accueil), w = a ? a.getBoundingClientRect().right : 0;
            Pl.marges(l ? { g: w + 10, d: 20, h: 30, b: 30 } : { g: 0, d: 0, h: 0, b: 0 });
            Pl.taille();
            Pl.vueEnsemble({ immediat: immediat });
        }
        else if (ecran === 'decouverte') {
            Pl.marges({ g: 0, d: 0, h: el.decouverte.offsetHeight + 20, b: 20 });
            Pl.taille();
        }
        else {
            Pl.marges(l ? { g: 200, d: tiroirOuvert ? 430 : 20, h: 70, b: 120 } : { g: 0, d: 0, h: 150, b: tiroirOuvert ? window.innerHeight * 0.55 : 150 });
            Pl.taille();
        }
    }
    function cadranSolaire(a) {
        var r = Math.PI * a, x = 32 + 25 * Math.cos(r), y = 31 - 23 * Math.sin(r);
        return '<span class="cadran"><svg viewBox="0 0 64 36" aria-hidden="true"><path d="M7 31A25 23 0 0 1 57 31" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1 4.2" stroke-linecap="round" opacity=".6"/>' +
            '<path d="M2 31H62" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.4" fill="#f9c846" stroke="#fff6e3" stroke-width="1.6"/></svg>' +
            '<small>' + t(Pl.moment(a)) + '</small></span>';
    }
    function majHUD() {
        if (!etat)
            return;
        var j = etat.joueurs[etat.actif], a = M.progression(etat);
        el.tour.innerHTML = '<span class="tour-pion" style="--teinte:' + D.pion(j.pion).couleur + '">' + A.buste(j.pion) + '</span>' +
            '<span class="tour-texte"><small>' + t('Au tour de') + '</small><b>' + esc(j.nom) + '</b></span>' + cadranSolaire(a);
        el.joueurs.setAttribute('data-n', etat.joueurs.length);
        el.joueurs.innerHTML = etat.joueurs.map(function (x, i) {
            var p = D.pion(x.pion), s = M.score(etat, i), detail;
            if (etat.mode === 'enfants') {
                var coul = M.couleursDe(x);
                detail = '<span class="pastilles" aria-label="' + esc(t('{n} sur 3', { n: compte(coul.length, 'couleur') })) + '">' + D.COLLECTION.map(function (c) {
                    return '<i class="pastille' + (coul.indexOf(c) >= 0 ? ' pleine' : '') + '" style="--c:' + D.COULEURS[c].teinte + '"></i>';
                }).join('') + '</span>';
            }
            else {
                detail = '<span class="joueur-score">' + compte(s.total, 'point').replace(/^(\d+)/, '<b>$1</b>') + '</span>';
            }
            return '<li><button type="button" class="joueur' + (i === etat.actif ? ' actif' : '') + (x.passe ? ' repos' : '') + '" data-i="' + i + '" style="--teinte:' + p.couleur + '" aria-label="' + esc(t('Passeport de {nom}', { nom: x.nom })) + '">' +
                '<span class="joueur-pion">' + A.pion(x.pion) + '</span><span class="joueur-corps"><span class="joueur-nom">' + esc(x.nom) + (x.bot ? '<i class="joueur-bot" title="' + esc(t('Ordinateur')) + '">' + IC.ordinateur + '</i>' : '') + '</span>' + detail +
                '<span class="joueur-butin"><i class="butin-cartes">' + s.cartes + '</i><i class="butin-tampons">' + s.tampons + '</i></span></span>' +
                (x.passe ? '<span class="joueur-etat">' + t('se repose') + '</span>' : x.arrive ? '<span class="joueur-etat">' + t('arrivé') + '</span>' : '') + '</button></li>';
        }).join('');
        var moi = etat.joueurs[etat.actif];
        $('.btn-passeport-n', el.btnPasseport).textContent = moi.cartes.length + moi.tampons.length + moi.souvenirs.length;
        if (tiroirOuvert)
            rendrePasseport();
    }
    function majOutils() {
        function regler(b, icone, label, presse) { b.innerHTML = icone; b.setAttribute('aria-label', label); b.title = label; if (presse != null)
            b.setAttribute('aria-pressed', String(presse)); }
        var sat = Pl.styleActuel() === 'sat';
        regler(el.btnSon, Son.actif() ? IC.son : IC.muet, Son.actif() ? t('Couper les bruitages') : t('Activer les bruitages'), Son.actif());
        regler(el.btnMusique, Mus.active() ? IC.musique : IC.silence, Mus.active() ? t('Couper la musique') : t('Mettre la musique'), Mus.active());
        regler(el.btnVoix, IC.voix, Voix.auto() ? t('Ne plus lire les cartes à voix haute') : t('Lire les cartes à voix haute'), Voix.auto());
        el.btnVoix.hidden = !Voix.dispo;
        regler(el.btnCarte, sat ? IC.dessin : IC.satellite, sat ? t('Passer à la carte dessinée') : t('Passer à la vue satellite'));
        regler(el.btnVue, vueGlobale ? IC.cible : IC.carte, vueGlobale ? t('Suivre le pion') : t('Voir tout le Maroc'));
        regler(el.btnRegles, IC.regles, t('Règle du jeu'));
        regler(el.btnMenu, IC.maison, t('Menu'));
    }
    function basculerCarte() { Pl.style(Pl.styleActuel() === 'sat' ? 'dessin' : 'sat'); majOutils(); }
    function basculerMusique() { var on = Mus.basculer(); majOutils(); dire(on ? t('Musique d’ambiance activée.') : t('Musique coupée.'), { prive: true }); }
    function basculerVoix() { var on = Voix.basculer(); majOutils(); dire(on ? t('Les cartes seront lues à voix haute.') : t('Lecture à voix haute arrêtée.'), { prive: true }); if (on)
        Voix.dire(t('Les cartes seront lues à voix haute.')); }
    function tourDe() {
        if (!etat || etat.phase !== 'jeu' || ecran !== 'jeu')
            return;
        var j = etat.joueurs[etat.actif], loin = !monTour(etat.actif), bot = !!j.bot || loin;
        Pl.actif(etat.actif);
        majHUD();
        ambiancer();
        if (!vueGlobale)
            Pl.viserCase(j.pas, { lent: true });
        el.lancer.disabled = bot;
        el.lancer.classList.toggle('pret', !bot);
        el.lancer.classList.toggle('attente', bot);
        $('.lancer-texte b', el.lancer).textContent = t('Lancer le dé');
        $('.lancer-qui', el.lancer).textContent = bot ? t('{nom} joue…', { nom: j.nom }) : t('{nom}, à toi !', { nom: j.nom });
        annoncer(t('Au tour de {nom}.', { nom: j.nom }));
        if (loin)
            return;
        if (bot)
            armerBot();
        else if (!modaleOuverte() && !tiroirOuvert)
            focus(el.lancer);
        if (ligne && !bot)
            dire(t('C’est à toi de jouer !'), { prive: true });
    }
    function armerBot() {
        clearTimeout(minuteurBot);
        minuteurBot = setTimeout(function () {
            if (!etat || ecran !== 'jeu' || etat.phase !== 'jeu' || occupe || !estBot(etat.actif))
                return;
            if (modaleOuverte()) {
                armerBot();
                return;
            }
            lancer(true);
        }, Fx.calme ? 350 : 1100);
    }
    function animerDe(v) {
        var faces = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
        deRot.tours += 2;
        var cube = $('.de-cube', el.lancer);
        cube.style.transform = 'rotateX(-18deg) rotateY(-22deg) rotateX(' + (faces[v][0] + 360 * deRot.tours) + 'deg) rotateY(' + (faces[v][1] + 360 * deRot.tours) + 'deg)';
        if (Fx.calme || !el.deVol.animate) {
            el.lancer.classList.remove('roule');
            void el.lancer.offsetWidth;
            el.lancer.classList.add('roule');
            return pause(1050);
        }
        var boite = $('.de', el.deVol), gros = $('.de-cube', el.deVol), ombre = $('.de-ombre', el.deVol);
        var d = $('.de', el.lancer).getBoundingClientRect(), c = el.deVol.getBoundingClientRect();
        var dx = d.left + d.width / 2 - c.left, dy = d.top + d.height / 2 - c.top, haut = Math.min(170, window.innerHeight * 0.24);
        var fin = 'rotateX(-24deg) rotateY(-26deg) rotateX(' + faces[v][0] + 'deg) rotateY(' + faces[v][1] + 'deg)';
        var debut = 'rotateX(-24deg) rotateY(-26deg) rotateX(' + (faces[v][0] - 720 - 90 * Math.floor(Math.random() * 4)) + 'deg) rotateY(' + (faces[v][1] - 1080) + 'deg)';
        el.deVol.classList.add('lance');
        el.deVol.getAnimations().forEach(function (x) { x.cancel(); });
        boite.animate([
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.42)', easing: 'cubic-bezier(.2, .6, .4, 1)' },
            { transform: 'translate(' + dx * 0.42 + 'px,' + (dy * 0.42 - haut) + 'px) scale(1.16)', offset: 0.3, easing: 'cubic-bezier(.6, 0, .9, .5)' },
            { transform: 'translate(0, 0) scale(1)', offset: 0.56, easing: 'cubic-bezier(.2, .6, .4, 1)' },
            { transform: 'translate(0, -34px) scale(1.04)', offset: 0.69, easing: 'cubic-bezier(.6, 0, .9, .5)' },
            { transform: 'translate(0, 0) scale(1)', offset: 0.82, easing: 'ease-out' },
            { transform: 'translate(0, -8px) scale(1.01)', offset: 0.9, easing: 'ease-in' },
            { transform: 'translate(0, 0) scale(1)' }
        ], { duration: 1200, fill: 'forwards' });
        gros.animate([{ transform: debut }, { transform: fin }], { duration: 1200, easing: 'cubic-bezier(.16, .6, .3, 1)', fill: 'forwards' });
        ombre.animate([
            { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)' },
            { opacity: .35, transform: 'translate(' + dx * 0.42 + 'px,' + dy * 0.42 + 'px) scale(.6)', offset: 0.3 },
            { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.56 },
            { opacity: .7, transform: 'translate(0, 0) scale(.86)', offset: 0.69 },
            { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.82 },
            { opacity: 1, transform: 'translate(0, 0) scale(1)' }
        ], { duration: 1200, fill: 'forwards' });
        setTimeout(function () { Son.jouer('pas'); }, 670);
        setTimeout(function () { Son.jouer('pas'); }, 980);
        return pause(1750).then(function () {
            return el.deVol.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).finished.then(function () { el.deVol.classList.remove('lance'); }, function () { el.deVol.classList.remove('lance'); });
        });
    }
    function ambiancer() {
        if (!etat || ecran !== 'jeu' || etat.phase !== 'jeu')
            return Son.ambiance('');
        var k = M.indexCase(etat.joueurs[etat.actif].pas), c = G.cases[k], lon = c.x / 90 - 19, lat = 36.9 - c.y / 100;
        var villes = { marrakech: 'ville', casablanca: 'ville', fes: 'ville', oujda: 'ville', rabat: 'ville', meknes: 'ville', tetouan: 'ville', taza: 'ville', benimellal: 'ville', khenifra: 'ville', taroudant: 'ville', chefchaouen: 'ville',
            tanger: 'mer', agadir: 'mer', dakhla: 'mer', essaouira: 'mer', safi: 'mer', eljadida: 'mer', larache: 'mer', alhoceima: 'mer', nador: 'mer', ifrane: 'nature' };
        Son.ambiance(c.ville && villes[c.ville] ? villes[c.ville] : c.mer || G.enMer(c.x - 45, c.y) ? 'mer' : lat < 30.6 || (lon > -5.3 && lat < 32.4) ? 'desert' : 'nature');
    }
    async function lancer(parOrdinateur) {
        if (occupe || !etat || ecran !== 'jeu' || etat.phase !== 'jeu' || modaleOuverte())
            return;
        if (!monTour(etat.actif) || (estBot(etat.actif) && parOrdinateur !== true))
            return;
        occupe = true;
        tourEpoque = epoque;
        el.lancer.disabled = true;
        el.lancer.classList.remove('pret');
        var i = etat.actif, j = etat.joueurs[i];
        if (vueGlobale) {
            vueGlobale = false;
            majOutils();
        }
        Pl.viserCase(j.pas);
        Son.jouer('de');
        var v = M.lancerDe();
        if (ligne)
            signaler({ t: 'de', v: v });
        await animerDe(v);
        annoncer(t('{nom} fait {n}.', { nom: j.nom, n: v }));
        await avancer(i, v);
        await resoudre(i, false);
        await finTour();
    }
    async function avancer(i, delta) {
        var mv = M.deplacer(etat, i, delta);
        if (!mv.chemin.length)
            return;
        if (ligne)
            signaler({ t: 'pas', i: i, chemin: mv.chemin });
        var dernier = mv.chemin[mv.chemin.length - 1];
        await Pl.deplacerPion(i, mv.chemin, { surPas: function (c) { Son.jouer(c.mer ? 'plouf' : 'pas'); } });
        Pl.ranger(etat, true);
        ambiancer();
        var c = M.caseDe(etat, i);
        Pl.flash(dernier, c.type === 'ville' ? '#fff6e3' : D.COULEURS[c.type].teinte);
        await pause(260);
    }
    async function resoudre(i, parEvenement) {
        var a = M.resoudre(etat, i, { parEvenement: parEvenement }), j = etat.joueurs[i];
        if (a.type === 'ville') {
            if (a.premiere) {
                majHUD();
                await sceneVille(i, a.ville);
            }
            else {
                dire(t('{ville} est déjà dans le passeport de {nom}.', { ville: nomVille(a.ville), nom: j.nom }));
                await pause(900);
            }
            if (a.arrivee) {
                dire(t('{nom} a bouclé le tour du Maroc !', { nom: j.nom }), { fort: true });
                await pause(1200);
            }
        }
        else if (a.type === 'carte') {
            await tirerCarte(i, a.carte);
        }
        else if (a.type === 'vide') {
            dire(t('Cette pioche est vide.'));
            await pause(1100);
        }
        else if (a.type === 'repos') {
            dire(t('Un seul événement à la fois : {nom} souffle un peu.', { nom: j.nom }));
            await pause(1100);
        }
        else if (a.type === 'evenement') {
            var ev = D.evenement(a.carte);
            await tirerEvenement(i, ev);
            await photoEvenement(i, ev);
            var ef = M.appliquerEvenement(etat, i, a.carte);
            if (ef.type === 'rejoue') {
                Son.jouer('the');
                await Fx.feuilles();
                dire(t('{nom} va rejouer.', { nom: j.nom }));
            }
            else if (ef.type === 'passe') {
                Son.jouer('chaleur');
                await Fx.chaleur();
                dire(t('{nom} passera son prochain tour.', { nom: j.nom }));
                majHUD();
                await pause(500);
            }
            else if (ef.type === 'bonus') {
                Son.jouer('fete');
                await Fx.etoiles();
                dire(t('+1 point bonus pour {nom} !', { nom: j.nom }), { fort: true });
                majHUD();
                await pause(400);
            }
            else if (ef.type === 'deplacement') {
                if (ev.id === 'train') {
                    Son.jouer('train');
                    Pl.lancerTrain();
                    await Fx.train();
                }
                else {
                    Son.jouer('vent');
                    await Fx.sable();
                }
                await avancer(i, ef.delta);
                await resoudre(i, true);
            }
            else if (ef.type === 'echange') {
                await souk(i, ef.possible);
            }
        }
        majHUD();
    }
    async function finTour() {
        if (ligne && tourEpoque !== epoque)
            return;
        var r = M.finDeTour(etat);
        Pl.lumiere(M.progression(etat));
        if (ligne && !(await publier()))
            return;
        if (r.fin) {
            if (!ligne)
                M.effacer();
            occupe = false;
            majHUD();
            return finDePartie();
        }
        if (!ligne)
            M.sauver(etat);
        majHUD();
        for (var k = 0; k < r.passes.length; k++) {
            dire(t('{nom} se repose à l’ombre et passe son tour.', { nom: etat.joueurs[r.passes[k]].nom }));
            await pause(1500);
        }
        if (etat.finisseur !== null && !dernierTourAnnonce) {
            dernierTourAnnonce = true;
            dire(t('Retour à {ville} : le tour de table se termine, puis on compte les points.', { ville: nomVille(ORDRE[0]) }), { fort: true, duree: 3400 });
            await pause(1700);
        }
        occupe = false;
        tourDe();
    }
    function envol(carte) {
        var a = carte.getBoundingClientRect(), b = el.btnPasseport.getBoundingClientRect();
        carte.style.transition = 'transform .5s cubic-bezier(.5,0,.75,.45), opacity .5s';
        carte.style.transform = 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2).toFixed(0) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2).toFixed(0) + 'px) scale(.1) rotate(16deg)';
        carte.style.opacity = '.15';
        return pause(470).then(function () {
            el.btnPasseport.classList.remove('bond');
            void el.btnPasseport.offsetWidth;
            el.btnPasseport.classList.add('bond');
        });
    }
    function boutonEcouter() { return Voix.dispo ? '<button class="btn btn--rond ecouter" type="button" aria-label="' + esc(t('Écouter la carte')) + '">' + IC.voix + '</button>' : ''; }
    async function tirerCarte(i, cle, o) {
        o = o || {};
        var c = D.carte(cle), j = etat.joueurs[i], coul = D.COULEURS[c.couleur];
        var titre = o.titre || t('{nom} pioche une carte {couleur}', { nom: esc(j.nom), couleur: t(coul.nom) });
        var m = modale('<div class="tirage"><p class="tirage-titre">' + titre + '</p>' + A.carteHTML(c, { classe: 'carte--grande' }) +
            '<div class="actions">' + boutonEcouter() + '<button class="btn btn--principal garder" type="button" autofocus disabled>' + (o.bouton || t('Garder la carte')) + '</button></div></div>', { titre: t(coul.nom), classe: 'voile--carte', boite: 'modale--nue' });
        var carte = $('.carte', m.boite), lecture = tx(c, 'nom') + '. ' + tx(c, 'texte');
        inclinable(carte);
        await pause(480);
        Son.jouer('carte');
        carte.classList.add('est-recto');
        await pause(700);
        $('.garder', m.boite).disabled = false;
        m.focus();
        annoncer(lecture);
        if (Voix.auto())
            Voix.dire(lecture);
        if (Voix.dispo)
            $('.ecouter', m.boite).addEventListener('click', function () { Voix.dire(lecture); });
        await attendre(m, '.garder', i, 2600);
        Voix.taire();
        Son.jouer('clic');
        await envol(carte);
        await m.fermer();
        dire(o.message || t('{carte} rejoint la collection de {nom}.', { carte: tx(c, 'nom'), nom: j.nom }));
    }
    async function tirerEvenement(i, ev) {
        var j = etat.joueurs[i], escale = escaleDe(ev.id);
        var m = modale('<div class="tirage"><p class="tirage-titre">' + t('{nom} pioche un événement', { nom: esc(j.nom) }) + '</p>' + A.carteHTML(ev, { classe: 'carte--grande' }) +
            '<div class="actions">' + boutonEcouter() + (escale ? '<button class="btn btn--clair infos" type="button">' + t('Infos pratiques') + '</button>' : '') +
            '<button class="btn btn--principal garder" type="button" autofocus disabled>' + esc(tx(ev, 'action')) + '</button></div></div>', { titre: t('Événement'), classe: 'voile--carte', boite: 'modale--nue' });
        var carte = $('.carte', m.boite), lecture = tx(ev, 'nom') + '. ' + tx(ev, 'texte');
        inclinable(carte);
        await pause(480);
        Son.jouer('carte');
        carte.classList.add('est-recto');
        await pause(700);
        $('.garder', m.boite).disabled = false;
        m.focus();
        annoncer(lecture);
        if (Voix.auto())
            Voix.dire(lecture);
        if (Voix.dispo)
            $('.ecouter', m.boite).addEventListener('click', function () { Voix.dire(lecture); });
        if (escale)
            $('.infos', m.boite).addEventListener('click', function () { ouvrirEscale(ev.id); });
        await attendre(m, '.garder', i, 2600);
        Voix.taire();
        Son.jouer('clic');
        await m.fermer();
    }
    function villeProche(i) {
        var c = G.cases[M.indexCase(etat.joueurs[i].pas)], mieux = null, dmin = 1e9;
        Object.keys(TDM.GUIDES).forEach(function (id) {
            var q = G.ville(id), d = Math.hypot(q.x - c.x, q.y - c.y);
            if (d < dmin) {
                dmin = d;
                mieux = id;
            }
        });
        return mieux;
    }
    async function photoEvenement(i, ev) {
        var cle, titre, sous = '', texte;
        if (ev.id === 'the') {
            var ville = villeProche(i), gd = TDM.GUIDES[ville];
            cle = TDM.PHOTOS[ville + '-cafe'] ? ville + '-cafe' : ville;
            titre = t('Un thé à {ville}', { ville: nomVille(ville) });
            sous = tx(gd.the, 'nom');
            texte = tx(gd.the, 'texte');
        }
        else if (ev.id === 'souk') {
            cle = 'souk';
            titre = t('Au souk de Marrakech');
            texte = t('Dans les souks, chaque métier a sa ruelle : les lanternes, les babouches, les épices… On y marchande avec le sourire.');
        }
        else if (ev.id === 'train') {
            cle = 'train';
            titre = t('À bord d’Al Boraq');
            texte = t('Le premier train à grande vitesse d’Afrique file à 320 km/h entre Tanger et Casablanca.');
        }
        else if (ev.id === 'riad') {
            cle = 'riad';
            titre = t('Dans un riad');
            texte = t('Un riad est une maison bâtie autour d’un jardin intérieur, souvent avec une fontaine. « Riad » veut dire « jardin ».');
        }
        else
            return;
        if (!TDM.PHOTOS[cle])
            return;
        var m = modale('<div class="carte-postale">' + photoHTML(cle) + '<div class="cp-texte"><h2>' + esc(titre) + '</h2>' + (sous ? '<p class="cp-nom">' + esc(sous) + '</p>' : '') +
            '<p>' + typo(esc(texte)) + '</p><div class="actions"><button class="btn btn--principal suite" type="button" autofocus>' + t('Continuer') + '</button></div></div></div>', { titre: titre, classe: 'voile--photo', boite: 'modale--photo' });
        annoncer(titre + '. ' + texte);
        await attendre(m, '.suite', i, 3400);
        Son.jouer('clic');
        await m.fermer();
    }
    function choixSoukBot(i) {
        var moi = etat.joueurs[i], parCouleur = {};
        moi.cartes.forEach(function (c) { var k = D.carte(c).couleur; (parCouleur[k] = parCouleur[k] || []).push(c); });
        var manque = D.COLLECTION.filter(function (c) { return !parCouleur[c]; });
        var doubles = Object.keys(parCouleur).filter(function (k) { return parCouleur[k].length > 1; });
        if (!manque.length || !doubles.length)
            return null;
        var prise = null;
        etat.joueurs.forEach(function (x, k) {
            if (k === i || prise)
                return;
            x.cartes.forEach(function (c) { if (!prise && manque.indexOf(D.carte(c).couleur) >= 0)
                prise = { prend: c, cible: k }; });
        });
        if (!prise)
            return null;
        prise.donne = parCouleur[doubles[0]][0];
        return prise;
    }
    async function souk(i, possible) {
        var j = etat.joueurs[i];
        if (!possible) {
            var m0 = modale('<div class="panneau"><h2>' + t('Souk de Marrakech') + '</h2><p>' + (j.cartes.length ? t('Les autres explorateurs n’ont encore aucune carte à échanger.') : t('{nom} n’a pas encore de carte à échanger.', { nom: esc(j.nom) })) +
                ' ' + t('Le marchand t’offre un sourire, et le voyage continue.') + '</p><div class="actions"><button class="btn btn--principal ok" type="button" autofocus>' + t('Continuer') + '</button></div></div>', { titre: t('Souk de Marrakech') });
            await attendre(m0, '.ok', i, 2400);
            await m0.fermer();
            return;
        }
        var h = '<div class="panneau panneau--souk"><h2>' + t('Souk de Marrakech') + '</h2><p class="souk-aide">' + t('{nom}, choisis une carte à donner, puis une carte à prendre.', { nom: esc(j.nom) }) + '</p>';
        h += '<section><h3>' + (j.bot ? t('Les cartes de {nom}', { nom: esc(j.nom) }) : t('Tes cartes')) + '</h3><div class="souk-rang">' + j.cartes.map(function (cle) {
            return '<button type="button" class="souk-carte" data-donne="' + cle + '" aria-pressed="false">' + A.miniCarteHTML(D.carte(cle)) + '</button>';
        }).join('') + '</div></section>';
        etat.joueurs.forEach(function (x, k) {
            if (k === i || !x.cartes.length)
                return;
            h += '<section><h3>' + t('Les cartes de {nom}', { nom: esc(x.nom) }) + '</h3><div class="souk-rang">' + x.cartes.map(function (cle) {
                return '<button type="button" class="souk-carte" data-prend="' + cle + '" data-cible="' + k + '" aria-pressed="false">' + A.miniCarteHTML(D.carte(cle)) + '</button>';
            }).join('') + '</div></section>';
        });
        h += '<div class="actions"><button class="btn btn--clair passer" type="button">' + t('Ne rien échanger') + '</button><button class="btn btn--principal echanger" type="button" disabled>' + t('Échanger') + '</button></div></div>';
        var m = modale(h, { titre: t('Souk de Marrakech') }), donne = null, prend = null, cible = null;
        $$('.souk-carte', m.boite).forEach(function (b) {
            b.addEventListener('click', function () {
                var estDon = b.hasAttribute('data-donne');
                $$(estDon ? '[data-donne]' : '[data-prend]', m.boite).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
                b.setAttribute('aria-pressed', 'true');
                Son.jouer('clic');
                if (estDon)
                    donne = b.getAttribute('data-donne');
                else {
                    prend = b.getAttribute('data-prend');
                    cible = +b.getAttribute('data-cible');
                }
                $('.echanger', m.boite).disabled = !(donne && prend);
            });
        });
        var fait = await new Promise(function (ok) {
            $('.echanger', m.boite).addEventListener('click', function () { ok(true); });
            $('.passer', m.boite).addEventListener('click', function () { ok(false); });
            if (j.bot) {
                var plan = choixSoukBot(i);
                setTimeout(function () {
                    if (!plan) {
                        $('.passer', m.boite).click();
                        return;
                    }
                    $('[data-donne="' + plan.donne + '"]', m.boite).click();
                    setTimeout(function () { $('[data-prend="' + plan.prend + '"]', m.boite).click(); setTimeout(function () { $('.echanger', m.boite).click(); }, 900); }, 700);
                }, Fx.calme ? 300 : 1500);
            }
        });
        if (fait && M.echanger(etat, i, donne, cible, prend)) {
            Son.jouer('succes');
            dire(t('{nom} échange {a} contre {b}.', { nom: j.nom, a: tx(D.carte(donne), 'nom'), b: tx(D.carte(prend), 'nom') }), { duree: 3200 });
        }
        await m.fermer();
    }
    function escaleDe(cle) {
        var E = TDM.ESCALES;
        return E && E.actif && E.lieux && E.lieux[cle] ? E.lieux[cle] : null;
    }
    function ouvrirEscale(cle) {
        var e = escaleDe(cle);
        if (!e)
            return;
        var h = '<div class="panneau panneau--escale">' + (e.exemple ? '<p class="etiquette">' + t('Exemple à personnaliser') + '</p>' : '') + '<h2>' + esc(e.titre || '') + '</h2><dl>';
        if (e.lieu)
            h += '<dt>' + t('Lieu') + '</dt><dd>' + esc(e.lieu) + (e.adresse ? '<br>' + esc(e.adresse) : '') + '</dd>';
        if (e.dates)
            h += '<dt>' + t('Dates') + '</dt><dd>' + esc(e.dates) + '</dd>';
        if (e.horaires)
            h += '<dt>' + t('Horaires') + '</dt><dd>' + esc(e.horaires) + '</dd>';
        h += '</dl>';
        if (e.programme && e.programme.length)
            h += '<h3>' + t('Au programme') + '</h3><ul>' + e.programme.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
        h += '<div class="actions">' + (e.gps ? '<a class="btn btn--principal" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(e.gps.lat + ',' + e.gps.lon) + '">' + IC.itineraire + t('Ouvrir l’itinéraire') + '</a>' : '') +
            '<button class="btn btn--clair fermer" type="button" autofocus>' + t('Fermer') + '</button></div></div>';
        var m = modale(h, { titre: e.titre || t('Infos pratiques'), echap: function () { m.fermer(); } });
        $('.fermer', m.boite).addEventListener('click', function () { m.fermer(); });
    }
    async function sceneVille(i, id) {
        var v = D.VILLES[id], j = etat.joueurs[i];
        var m = modale('<div class="arrivee"><div class="arrivee-tete">' + photoHTML(id, { classe: 'photo--bandeau' }) +
            '<div class="arrivee-titre"><p class="arrivee-sur">' + t('{nom} arrive à', { nom: esc(j.nom) }) + '</p>' +
            '<h2 class="arrivee-nom">' + esc(tx(v, 'nom')) + ' <span lang="ar" dir="rtl">' + v.ar + '</span></h2><p class="arrivee-surnom">' + esc(tx(v, 'surnom')) + '</p></div></div>' +
            '<div class="arrivee-corps"><div class="page"><div class="page-tampon">' + A.tampon(id, { classe: 'frais' }) + '</div></div>' +
            '<div class="arrivee-gain"><p class="page-gain"><b>' + t('+1 tampon') + '</b> ' + t('dans le passeport') + (etat.mode === 'classique' ? ' <span>' + t('+1 point') + '</span>' : '') + '</p>' +
            '<p class="arrivee-mot">' + t('Le mot de darija à retenir') + '</p>' + darijaHTML(id) + '</div></div>' +
            '<div class="actions">' + (TDM.GUIDES[id] ? '<button class="btn btn--clair guide" type="button">' + IC.explorer + t('Découvrir la ville') + '</button>' : '') +
            '<button class="btn btn--principal relever" type="button" autofocus>' + t('Relever le défi bonus') + '</button></div></div>', { titre: t('Arrivée à {ville}', { ville: tx(v, 'nom') }), classe: 'voile--ville' });
        setTimeout(function () { Son.jouer('tampon'); }, Fx.calme ? 0 : 330);
        annoncer(t('{nom} arrive à {ville}, {surnom}. Un tampon de plus dans le passeport.', { nom: j.nom, ville: tx(v, 'nom'), surnom: tx(v, 'surnom') }));
        brancherDarija(m.boite);
        if ($('.guide', m.boite))
            $('.guide', m.boite).addEventListener('click', function () { ouvrirFiche(id); });
        await attendre(m, '.relever', i, 3000);
        while (el.modales.children.length > 1)
            await pause(300);
        Son.jouer('clic');
        var reussi = await defi(m, i, id);
        await m.fermer();
        if (reussi) {
            M.defiReussi(etat, i, id);
            majHUD();
            var s = D.SOUVENIRS[id];
            if (!s) {
                Son.jouer('fete');
                dire(t('+1 point bonus pour {nom} !', { nom: j.nom }), { fort: true });
                await pause(1100);
            }
            else
                await tirerCarte(i, s.cle, {
                titre: t('Un souvenir de {ville} pour {nom} !', { ville: esc(tx(v, 'nom')), nom: esc(j.nom) }), bouton: t('Garder le souvenir'),
                message: etat.mode === 'enfants' ? t('{carte} rejoint les souvenirs de {nom}.', { carte: tx(s, 'nom'), nom: j.nom }) : t('{carte} : +1 point bonus pour {nom}.', { carte: tx(s, 'nom'), nom: j.nom })
            });
        }
        majHUD();
    }
    function defi(m, i, id) {
        return new Promise(function (resolu) {
            var enfants = etat.mode === 'enfants', nb = enfants ? 3 : 5, tirage = Math.random();
            var variante = tirage < 0.42 ? 'pointer' : tirage < 0.64 ? 'nommer' : 'photo';
            var autres = melange(ORDRE.filter(function (k) { return k !== id; }));
            var C = G.CADRE, R = G.dRegions, bonne = id, visuel, choixHTML = '', consigne;
            function fondCarte(points) {
                return '<svg class="muette" viewBox="' + C.x + ' ' + C.y + ' ' + C.w + ' ' + C.h + '" role="group" aria-label="' + esc(t('Carte muette du Maroc')) + '">' +
                    '<rect x="-2000" y="-2000" width="6000" height="6000" fill="#c3e8f0"/><path d="' + G.dCote + '" fill="none" stroke="#8accdf" stroke-width="150" stroke-linejoin="round"/><path d="' + G.dCote + '" fill="none" stroke="#5eb0cd" stroke-width="56" stroke-linejoin="round"/>' +
                    '<path d="' + G.dTerres + '" fill="#2a6283"/><path d="' + G.dMaroc + '" fill="#f3c56d" stroke="#fff6e3" stroke-width="7" stroke-linejoin="round"/>' +
                    '<g clip-path="url(#clip-maroc)" opacity=".8"><path d="' + R.sahara + '" fill="#e8963a"/><path d="' + R.hautAtlas + '" fill="#9a6a45"/><path d="' + R.antiAtlas + '" fill="#c08a58"/><path d="' + R.rif + '" fill="#3d9a52"/><path d="' + R.moyenAtlas + '" fill="#3d9a52"/></g>' + points + '</svg>';
            }
            function boutonsNoms(liste) {
                return '<div class="defi-choix">' + melange(liste).map(function (k, n) {
                    return '<button type="button" class="btn btn--clair defi-nom" data-v="' + k + '"><i>' + (n + 1) + '</i>' + esc(nomVille(k)) + '</button>';
                }).join('') + '</div>';
            }
            if (variante === 'photo') {
                var vues = {};
                etat.joueurs.forEach(function (x) { x.tampons.forEach(function (k) { vues[k] = true; }); });
                var candidates = autres.filter(function (k) { return TDM.PHOTOS[k]; }), connues = candidates.filter(function (k) { return vues[k]; });
                if (!candidates.length)
                    variante = 'pointer';
                else {
                    bonne = connues.length && Math.random() < 0.6 ? connues[0] : candidates[0];
                    consigne = t('Dans quelle ville a été prise cette photo ?');
                    visuel = photoHTML(bonne, { classe: 'photo--defi', muette: true });
                    choixHTML = boutonsNoms([bonne].concat(autres.filter(function (k) { return k !== bonne; }).slice(0, 2)));
                }
            }
            if (variante === 'pointer') {
                consigne = t('Où se trouve {ville} ?', { ville: '<b>' + esc(nomVille(id)) + '</b>' });
                var retenues = [id], pts = '';
                var kPrevu = Math.min((Math.min(600, window.innerWidth - 42) - 28) / C.w, Math.min(window.innerHeight * 0.52, 480) / C.h);
                var ecart = Math.max(175, Math.min(300, 46 / kPrevu));
                autres.forEach(function (k) {
                    if (retenues.length >= nb)
                        return;
                    var a = G.ville(k);
                    if (retenues.every(function (r) { var b = G.ville(r); return Math.hypot(a.x - b.x, a.y - b.y) > ecart; }))
                        retenues.push(k);
                });
                melange(retenues).forEach(function (k, n) {
                    var q = G.ville(k);
                    pts += '<g class="point" data-v="' + k + '" role="button" tabindex="0" aria-label="' + esc(t('Point numéro {n}', { n: n + 1 })) + '" transform="translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')">' +
                        '<g class="point-in"><circle class="point-zone" r="84"/><circle class="point-rond" r="46"/><text y="16">' + (n + 1) + '</text></g></g>';
                });
                visuel = fondCarte(pts);
            }
            else if (variante === 'nommer') {
                consigne = t('Quelle ville se cache sous l’étoile ?');
                var q0 = G.ville(id);
                visuel = fondCarte('<g class="point point--mystere" transform="translate(' + q0.x.toFixed(1) + ' ' + q0.y.toFixed(1) + ')"><g class="point-in"><circle class="point-halo" r="72"/><circle class="point-rond" r="48"/><path d="' + A.rayonsD(0, 0, 31, 13, 8) + '" fill="#fff6e3"/></g></g>');
                choixHTML = boutonsNoms([id].concat(autres.slice(0, 2)));
            }
            m.boite.classList.add('modale--defi');
            m.boite.innerHTML = '<div class="defi defi--' + variante + '"><header class="defi-tete"><div><p class="defi-sur">' + t('Défi bonus') + '</p><h2 class="defi-question">' + consigne + '</h2></div>' +
                '<div class="chrono" role="timer" aria-label="' + esc(t('Temps restant')) + '"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="chrono-fond"/><circle cx="24" cy="24" r="20" class="chrono-arc"/></svg><b>10</b></div></header>' +
                visuel + choixHTML + '<p class="defi-verdict" aria-live="polite"></p></div>';
            var fini = false, reste = 10, compteur = $('.chrono b', m.boite), verdict = $('.defi-verdict', m.boite);
            var muette = $('.muette', m.boite), grossi = 1;
            function grossir() {
                if (!muette)
                    return;
                var r = muette.getBoundingClientRect(), k = Math.min(r.width / C.w, r.height / C.h);
                if (k > 0) {
                    grossi = Math.max(1, Math.min(2.6, 15.5 / (46 * k)));
                    muette.style.setProperty('--gp', grossi.toFixed(2));
                }
            }
            grossir();
            requestAnimationFrame(grossir);
            var horloge = setInterval(function () {
                reste -= 1;
                compteur.textContent = Math.max(0, reste);
                if (reste <= 3 && reste > 0)
                    Son.jouer('tic');
                if (reste <= 0)
                    repondre(null);
            }, 1000);
            annoncer(t('Défi bonus.') + ' ' + consigne.replace(/<[^>]+>/g, '') + ' ' + t('Tu as 10 secondes.'));
            function repondre(k) {
                if (fini)
                    return;
                fini = true;
                clearInterval(horloge);
                clearTimeout(minuteurReponse);
                var ok = k === bonne, nomBonne = nomVille(bonne), joueur = esc(etat.joueurs[i].nom);
                m.boite.classList.add('defi-fini');
                $$('.point', m.boite).forEach(function (p) {
                    var pv = p.getAttribute('data-v');
                    if (pv === bonne || p.classList.contains('point--mystere'))
                        p.classList.add('bon');
                    else if (pv === k)
                        p.classList.add('faux');
                    else
                        p.classList.add('efface');
                    p.removeAttribute('tabindex');
                });
                $$('.defi-nom', m.boite).forEach(function (b) { b.disabled = true; b.classList.add(b.getAttribute('data-v') === bonne ? 'bon' : b.getAttribute('data-v') === k ? 'faux' : 'efface'); });
                var carte = $('.muette', m.boite);
                if (carte) {
                    var q = G.ville(bonne), gauche = q.x > C.x + C.w * 0.62;
                    grossir();
                    carte.insertAdjacentHTML('beforeend', '<text class="muette-nom" x="' + (q.x + (gauche ? -70 : 70) * grossi).toFixed(0) + '" y="' + (q.y + 22 * grossi).toFixed(0) + '" text-anchor="' + (gauche ? 'end' : 'start') + '">' + esc(nomBonne) + '</text>');
                }
                else {
                    var fig = $('.photo--defi', m.boite);
                    if (fig)
                        fig.outerHTML = photoHTML(bonne, { classe: 'photo--defi' });
                }
                if (ok) {
                    Son.jouer('succes');
                    verdict.innerHTML = '<b>' + t('Bravo !') + '</b> ' + t('{nom} gagne un souvenir de {ville}.', { nom: joueur, ville: esc(nomVille(id)) });
                }
                else {
                    Son.jouer('echec');
                    verdict.innerHTML = '<b>' + (k === null ? t('Trop tard !') : t('Raté !')) + '</b> ' + (variante === 'photo' ? t('C’était {ville}.', { ville: esc(nomBonne) }) : t('{ville} est ici.', { ville: esc(nomBonne) }));
                }
                verdict.insertAdjacentHTML('afterend', '<div class="actions"><button class="btn btn--principal suite" type="button" autofocus>' + (ok ? t('Voir le souvenir') : t('Continuer le voyage')) + '</button></div>');
                var passe = false, auto = setTimeout(suivant, estBot(i) ? 2600 : 6000);
                function suivant() { if (passe)
                    return; passe = true; clearTimeout(auto); resolu(ok); }
                $('.suite', m.boite).addEventListener('click', function () { Son.jouer('clic'); suivant(); });
                setTimeout(m.focus, 60);
            }
            var cibles = $$('.point[data-v], .defi-nom', m.boite);
            cibles.forEach(function (p) {
                p.addEventListener('click', function () { repondre(p.getAttribute('data-v')); });
                if (p.classList.contains('point'))
                    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        repondre(p.getAttribute('data-v'));
                    } });
            });
            m.boite.addEventListener('keydown', function (e) {
                if (fini || !/^[1-9]$/.test(e.key))
                    return;
                var c = cibles[+e.key - 1];
                if (c)
                    repondre(c.getAttribute('data-v'));
            });
            var minuteurReponse = 0;
            if (estBot(i)) {
                minuteurReponse = setTimeout(function () {
                    var mauvaises = cibles.map(function (c) { return c.getAttribute('data-v'); }).filter(function (k) { return k !== bonne; });
                    repondre(Math.random() < 0.6 || !mauvaises.length ? bonne : mauvaises[Math.floor(Math.random() * mauvaises.length)]);
                }, Fx.calme ? 400 : 1800 + Math.random() * 1600);
            }
            else
                setTimeout(function () { focus(cibles[0]); }, 120);
        });
    }
    function ouvrirFiche(id, o) {
        o = o || {};
        var v = D.VILLES[id], gd = TDM.GUIDES && TDM.GUIDES[id], s = D.SOUVENIRS[id], escale = escaleDe(id);
        if (!gd)
            return;
        var cafe = TDM.PHOTOS[id + '-cafe'] ? id + '-cafe' : null;
        var h = '<article class="fiche"><div class="fiche-defile">' + photoHTML(id, { classe: 'photo--tete' }) + '<div class="fiche-corps">' +
            '<header><h2>' + esc(tx(v, 'nom')) + ' <span lang="ar" dir="rtl">' + v.ar + '</span></h2><p class="fiche-surnom">' + esc(tx(v, 'surnom')) + '</p></header>' +
            '<section><h3>' + t('À voir') + '</h3><ul>' + tx(gd, 'voir').map(function (x) { return '<li>' + typo(esc(x)) + '</li>'; }).join('') + '</ul></section>' +
            '<section><h3>' + t('À goûter') + '</h3><p>' + typo(esc(tx(gd, 'gouter'))) + '</p></section>' +
            '<section><h3>' + t('Où boire un thé') + '</h3><p><b>' + esc(tx(gd.the, 'nom')) + '.</b> ' + typo(esc(tx(gd.the, 'texte'))) + '</p>' + (cafe ? photoHTML(cafe, { classe: 'photo--petite' }) : '') + '</section>' +
            '<section><h3>' + t('Un mot de darija') + '</h3>' + darijaHTML(id) + '</section>' +
            '<section class="fiche-souvenir"><h3>' + t('Le souvenir de la ville') + '</h3><div class="fiche-souvenir-ligne"><span class="fiche-souvenir-carte">' + A.miniCarteHTML(s) + '</span><p>' + typo(esc(tx(s, 'texte'))) + '</p></div></section>' +
            '</div></div><div class="actions fiche-actions"><a class="btn btn--principal" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(gd.carte) + '">' + IC.itineraire + t('Ouvrir l’itinéraire') + '</a>' +
            (escale ? '<button class="btn btn--clair infos" type="button">' + t('Infos pratiques') + '</button>' : '') +
            (o.suite ? '<button class="btn btn--clair suivante" type="button">' + t('Ville suivante') + '</button>' : '') +
            '<button class="btn btn--clair fermer" type="button" autofocus>' + t('Fermer') + '</button></div></article>';
        var m = modale(h, { titre: tx(v, 'nom'), classe: 'voile--fiche', boite: 'modale--fiche', echap: function () { Voix.taire(); m.fermer(); } });
        brancherDarija(m.boite);
        $('.fermer', m.boite).addEventListener('click', function () { Voix.taire(); m.fermer(); });
        if (escale)
            $('.infos', m.boite).addEventListener('click', function () { ouvrirEscale(id); });
        if (o.suite)
            $('.suivante', m.boite).addEventListener('click', function () {
                var suivante = guidees()[(guidees().indexOf(id) + 1) % guidees().length];
                m.fermer().then(function () { visiter(suivante); });
            });
    }
    function entrerDecouverte(id) {
        clearTimeout(minuteurBot);
        fermerLigne();
        Son.ambiance('');
        etat = null;
        ecran = 'decouverte';
        occupe = false;
        fermerTiroir();
        el.jeu.className = 'en-decouverte';
        Pl.creerPions([]);
        el.decouverte.innerHTML = '<div class="decouverte-tete"><div><h2>' + t('Mode découverte') + '</h2><p>' + t('Touche une ville pour ouvrir son guide.') + '</p></div>' +
            '<div class="decouverte-outils"><button type="button" class="rond" id="dec-carte"></button><button type="button" class="btn btn--principal" id="dec-retour">' + t('Revenir à l’accueil') + '</button></div></div>' +
            '<ul class="decouverte-villes">' + guidees().map(function (k) { return '<li><button type="button" class="puce" data-ville="' + k + '">' + esc(nomVille(k)) + '</button></li>'; }).join('') + '</ul>';
        function majBouton() { var sat = Pl.styleActuel() === 'sat', b = $('#dec-carte'); b.innerHTML = sat ? IC.dessin : IC.satellite; b.setAttribute('aria-label', sat ? t('Passer à la carte dessinée') : t('Passer à la vue satellite')); }
        majBouton();
        $('#dec-carte').addEventListener('click', function () { basculerCarte(); majBouton(); });
        $('#dec-retour').addEventListener('click', afficherAccueil);
        $$('.puce', el.decouverte).forEach(function (b) { b.addEventListener('click', function () { visiter(b.getAttribute('data-ville')); }); });
        Son.reveiller();
        Mus.demarrer();
        cadrer();
        if (id)
            visiter(id);
        else {
            Pl.montrerVille(null);
            Pl.vueEnsemble();
        }
    }
    function visiter(id) {
        Pl.montrerVille(id);
        Pl.viserVille(id);
        $$('.puce', el.decouverte).forEach(function (b) { b.classList.toggle('choisie', b.getAttribute('data-ville') === id); });
        Son.jouer('clic');
        setTimeout(function () { if (ecran === 'decouverte' && !modaleOuverte())
            ouvrirFiche(id, { suite: true }); }, Fx.calme ? 50 : 650);
    }
    function toucherVille(id) {
        if (modaleOuverte())
            return;
        if (ecran === 'decouverte')
            visiter(id);
        else if (ecran === 'accueil')
            entrerDecouverte(id);
        else if (ecran === 'jeu' && !occupe)
            ouvrirFiche(id);
    }
    function rendrePasseport() {
        var j = etat.joueurs[vu], p = D.pion(j.pion), s = M.score(etat, vu), h = '';
        h += '<header class="pass-couv" style="--teinte:' + p.couleur + '"><button type="button" class="pass-fermer" aria-label="' + esc(t('Fermer le passeport')) + '">' + IC.fermer + '</button>' +
            '<div class="pass-ident"><div class="pass-photo">' + A.buste(j.pion) + '</div><div><p class="pass-titre">' + t('Passeport d’explorateur') + '</p><h2 class="pass-nom">' + esc(j.nom) + '</h2>' +
            '<p class="pass-bilan">' + (etat.mode === 'enfants' ? t('{n} sur 3', { n: compte(s.couleurs, 'couleur') }) + (j.souvenirs.length ? ', ' + compte(j.souvenirs.length, 'souvenir') : '')
            : '<b>' + compte(s.total, 'point') + '</b> : ' + compte(s.cartes, 'carte') + ', ' + compte(s.tampons, 'tampon') + ', ' + t('{n} bonus', { n: s.bonus })) + '</p></div></div>';
        h += '<div class="pass-onglets" role="tablist" aria-label="' + esc(t('Choisir un explorateur')) + '">' + etat.joueurs.map(function (x, i) {
            return '<button type="button" role="tab" aria-selected="' + (i === vu) + '" class="pass-onglet" data-i="' + i + '" style="--teinte:' + D.pion(x.pion).couleur + '" aria-label="' + esc(x.nom) + '">' + A.buste(x.pion) + '</button>';
        }).join('') + '</div></header><div class="pass-pages">';
        h += '<section><h3>' + t('Carnet de voyage') + ' <span>' + j.tampons.length + ' / ' + ORDRE.length + '</span></h3>';
        h += '<ol class="tampons">' + ORDRE.map(function (id) {
            var ok = j.tampons.indexOf(id) >= 0;
            return '<li class="' + (ok ? 'pose' : 'vide') + '">' + (ok ? '<button type="button" class="tampon-bouton" data-ville="' + id + '" aria-label="' + esc(t('Guide de {ville}', { ville: nomVille(id) })) + '">' + A.tampon(id) + '</button>' : '<span>' + esc(nomVille(id)) + '</span>') + '</li>';
        }).join('') + '</ol>';
        h += '<p class="' + (j.tampons.length ? 'pass-astuce' : 'pass-vide') + '">' + (j.tampons.length ? t('Touche un tampon pour rouvrir le guide de la ville.') : t('Pas encore de tampon : arrête-toi dans une ville pour en gagner un.')) + '</p>';
        h += '</section><section><h3>' + t('Ma collection') + ' <span>' + compte(j.cartes.length, 'carte') + '</span></h3>';
        if (j.cartes.length) {
            h += '<div class="collection">' + j.cartes.map(function (cle) {
                return '<button type="button" class="collection-carte" data-cle="' + cle + '" aria-label="' + esc(tx(D.carte(cle), 'nom')) + '">' + A.miniCarteHTML(D.carte(cle)) + '</button>';
            }).join('') + '</div><p class="pass-astuce">' + t('Touche une carte, puis retourne-la pour lire son « Le saviez-vous ? ».') + '</p>';
        }
        else
            h += '<p class="pass-vide">' + t('Aucune carte pour l’instant. Les cases colorées t’en feront piocher.') + '</p>';
        h += '</section><section><h3>' + t('Mes souvenirs') + ' <span>' + j.souvenirs.length + ' / 12</span></h3>';
        if (j.souvenirs.length) {
            h += '<div class="collection">' + j.souvenirs.map(function (ville) {
                var c = D.SOUVENIRS[ville];
                return '<button type="button" class="collection-carte" data-cle="' + c.cle + '" aria-label="' + esc(tx(c, 'nom')) + '">' + A.miniCarteHTML(c) + '</button>';
            }).join('') + '</div>';
        }
        else
            h += '<p class="pass-vide">' + t('Réussis le défi bonus d’une ville pour rapporter son souvenir.') + '</p>';
        h += '</section></div>';
        el.tiroir.innerHTML = typo(h);
        $('.pass-fermer', el.tiroir).addEventListener('click', fermerTiroir);
        $$('.pass-onglet', el.tiroir).forEach(function (b) { b.addEventListener('click', function () { vu = +b.getAttribute('data-i'); Son.jouer('clic'); rendrePasseport(); }); });
        $$('.collection-carte', el.tiroir).forEach(function (b) { b.addEventListener('click', function () { voirCarte(b.getAttribute('data-cle')); }); });
        $$('.tampon-bouton', el.tiroir).forEach(function (b) { b.addEventListener('click', function () { ouvrirFiche(b.getAttribute('data-ville')); }); });
    }
    function ouvrirTiroir(i) {
        if (!etat)
            return;
        vu = i == null ? etat.actif : i;
        tiroirOuvert = true;
        rangerToasts();
        rendrePasseport();
        el.tiroir.classList.add('ouvert');
        el.tiroir.setAttribute('aria-hidden', 'false');
        el.jeu.classList.add('tiroir-ouvert');
        Son.jouer('carte');
        cadrer();
        if (!vueGlobale && !occupe)
            Pl.viserCase(etat.joueurs[etat.actif].pas);
        setTimeout(function () { focus($('.pass-fermer', el.tiroir)); }, 120);
    }
    function fermerTiroir() {
        if (!tiroirOuvert) {
            el.tiroir.classList.remove('ouvert');
            return;
        }
        tiroirOuvert = false;
        el.tiroir.classList.remove('ouvert');
        el.tiroir.setAttribute('aria-hidden', 'true');
        el.jeu.classList.remove('tiroir-ouvert');
        cadrer();
        if (etat && !vueGlobale && !occupe)
            Pl.viserCase(etat.joueurs[etat.actif].pas);
        focus(el.btnPasseport);
    }
    function voirCarte(cle) {
        var c = D.carte(cle);
        var m = modale('<div class="tirage">' + A.carteHTML(c, { classe: 'carte--grande est-recto', fiche: true }) +
            '<div class="actions">' + boutonEcouter() +
            '<button class="btn btn--principal tourner" type="button" autofocus>' + IC.retourner + t('Retourner la carte') + '</button><button class="btn btn--clair fermer" type="button">' + t('Fermer') + '</button></div></div>', { titre: tx(c, 'nom'), classe: 'voile--carte', boite: 'modale--nue', echap: function () { Voix.taire(); m.fermer(); } });
        var carte = $('.carte', m.boite);
        inclinable(carte);
        function texte() { return carte.classList.contains('est-recto') ? tx(c, 'nom') + '. ' + tx(c, 'texte') : t('Le saviez-vous ?') + ' ' + tx(c, 'saviez'); }
        function tourner() { carte.classList.toggle('est-recto'); Son.jouer('carte'); annoncer(texte()); }
        $('.tourner', m.boite).addEventListener('click', tourner);
        carte.addEventListener('click', tourner);
        if (Voix.dispo)
            $('.ecouter', m.boite).addEventListener('click', function () { Voix.dire(texte()); });
        $('.fermer', m.boite).addEventListener('click', function () { Voix.taire(); m.fermer(); });
    }
    function ouvrirRegles() {
        var h = '<div class="panneau panneau--regles"><div class="ruban ruban--moyen"><h2>' + t('Règle du jeu') + '</h2></div><ol class="regles">' + D.REGLES.map(function (r) {
            return '<li><span class="regle-picto"><svg viewBox="0 0 100 100" aria-hidden="true">' + A.picto(r.icone) + '</svg></span><div><h3>' + esc(tx(r, 'titre')) + '</h3><p>' + typo(esc(tx(r, 'texte'))) + '</p></div></li>';
        }).join('') + '</ol><p class="regles-clavier">' + t('Au clavier : {a} lance le dé, {b} ouvre le passeport, {c} montre tout le Maroc, {d} coupe les bruitages.', { a: '<kbd>' + t('Espace') + '</kbd>', b: '<kbd>P</kbd>', c: '<kbd>V</kbd>', d: '<kbd>M</kbd>' }) + '</p>' +
            '<div class="actions"><button class="btn btn--principal fermer" type="button" autofocus>' + t('J’ai compris') + '</button></div></div>';
        var m = modale(h, { titre: t('Règle du jeu'), echap: function () { m.fermer(); } });
        $('.fermer', m.boite).addEventListener('click', function () { m.fermer(); });
    }
    function ouvrirMenu() {
        if (occupe) {
            dire(t('Attends la fin du tour pour ouvrir le menu.'), { prive: true });
            return;
        }
        var sat = Pl.styleActuel() === 'sat';
        var m = modale('<div class="panneau"><h2>' + t('Partie en pause') + '</h2><p>' + t('La partie est enregistrée à chaque tour : si tu fermes la page, tu la retrouves à l’accueil.') + '</p>' +
            '<div class="actions actions--pile"><button class="btn btn--principal menu-reprendre" type="button" autofocus>' + t('Continuer la partie') + '</button>' +
            '<button class="btn btn--clair menu-regles" type="button">' + IC.regles + t('Lire la règle du jeu') + '</button>' +
            '<button class="btn btn--clair menu-musique" type="button" aria-pressed="' + Mus.active() + '">' + (Mus.active() ? IC.silence + t('Couper la musique') : IC.musique + t('Mettre la musique')) + '</button>' +
            '<button class="btn btn--clair menu-carte" type="button">' + (sat ? IC.dessin + t('Passer à la carte dessinée') : IC.satellite + t('Passer à la vue satellite')) + '</button>' +
            (Voix.dispo ? '<button class="btn btn--clair menu-voix" type="button" aria-pressed="' + Voix.auto() + '">' + IC.voix + (Voix.auto() ? t('Ne plus lire les cartes à voix haute') : t('Lire les cartes à voix haute')) + '</button>' : '') +
            '<button class="btn btn--clair menu-credits" type="button">' + t('Crédits photos') + '</button>' +
            '<button class="btn btn--clair menu-quitter" type="button">' + t('Quitter la partie') + '</button><button class="btn btn--clair menu-recommencer" type="button">' + t('Recommencer avec les mêmes explorateurs') + '</button></div></div>', { titre: t('Menu'), echap: function () { m.fermer(); } });
        $('.menu-reprendre', m.boite).addEventListener('click', function () { m.fermer(); });
        $('.menu-regles', m.boite).addEventListener('click', function () { m.fermer().then(ouvrirRegles); });
        $('.menu-musique', m.boite).addEventListener('click', function () { m.fermer(); basculerMusique(); });
        $('.menu-carte', m.boite).addEventListener('click', function () { m.fermer(); basculerCarte(); });
        if (Voix.dispo)
            $('.menu-voix', m.boite).addEventListener('click', function () { m.fermer(); basculerVoix(); });
        $('.menu-credits', m.boite).addEventListener('click', function () { m.fermer().then(ouvrirCredits); });
        $('.menu-quitter', m.boite).addEventListener('click', function () { m.fermer().then(quitterPartie); });
        $('.menu-recommencer', m.boite).addEventListener('click', function () { m.fermer().then(rejouer); });
        if (ligne) {
            $('.menu-recommencer', m.boite).remove();
            $('p', m.boite).textContent = t('Salon {code}. Si tu quittes la partie, l’ordinateur joue à ta place.', { code: ligne.code });
        }
    }
    function quitterPartie() {
        var m = modale('<div class="panneau"><h2>' + t('Quitter la partie ?') + '</h2><p>' +
            (ligne ? t('L’ordinateur jouera à ta place. Tu peux revenir avec le code {code}.', { code: ligne.code }) : t('La partie en cours sera effacée.')) + '</p>' +
            '<div class="actions"><button class="btn btn--principal quitter" type="button">' + t('Quitter') + '</button>' +
            '<button class="btn btn--clair rester" type="button" autofocus>' + t('Continuer à jouer') + '</button></div></div>', { titre: t('Quitter la partie ?'), echap: function () { m.fermer(); } });
        $('.rester', m.boite).addEventListener('click', function () { m.fermer(); });
        $('.quitter', m.boite).addEventListener('click', function () {
            if (!ligne)
                M.effacer();
            m.fermer().then(afficherAccueil);
        });
    }
    function ouvrirCredits() {
        var P = TDM.PHOTOS || {}, L = TDM.LICENCES || {};
        var h = '<div class="panneau panneau--credits"><h2>' + t('Crédits') + '</h2>' +
            '<p>' + t('Les photos viennent de Wikimedia Commons et sont publiées sous licences libres. Elles ont été recadrées et redimensionnées pour le jeu.') + '</p><ul class="credits">' +
            Object.keys(P).map(function (k) {
                var p = P[k];
                return '<li><img src="' + esc(p.fichier) + '" alt="" loading="lazy"><span><b>' + esc(tx(p, 'legende')) + '</b>' + esc(p.auteur) + ' · ' +
                    (L[p.licence] ? '<a href="' + L[p.licence] + '" target="_blank" rel="noopener">' + esc(p.licence) + '</a>' : esc(p.licence)) + ' · <a href="' + esc(p.source) + '" target="_blank" rel="noopener">' + t('photo d’origine') + '</a></span></li>';
            }).join('') + '</ul>' +
            '<p><b>' + t('Carte satellite') + '</b> : NASA Blue Marble Next Generation, NASA Earth Observatory (' + t('domaine public') + '), ' + t('via NASA GIBS') + '.</p>' +
            '<p><b>' + t('Polices') + '</b> : Young Serif, Outfit (SIL Open Font License).</p>' +
            '<p><b>' + t('Musique et bruitages') + '</b> : ' + t('créés pour le jeu et fabriqués en direct par le navigateur.') + '</p>' +
            '<div class="actions"><button class="btn btn--principal fermer" type="button" autofocus>' + t('Fermer') + '</button></div></div>';
        var m = modale(h, { titre: t('Crédits'), echap: function () { m.fermer(); } });
        $('.fermer', m.boite).addEventListener('click', function () { m.fermer(); });
    }
    function rejouer() {
        if (ligne) {
            modifierSalon(nouvelleManche).then(function (ok) {
                if (ok)
                    appliquerSalon();
            });
            return;
        }
        var anciens = etat;
        etat = M.creer({ mode: anciens.mode, voyage: anciens.voyage, joueurs: anciens.joueurs.map(function (j) { return { pion: j.pion, nom: j.nom, bot: j.bot }; }) });
        M.sauver(etat);
        entrerEnJeu(true);
    }
    function finDePartie() {
        if ($('.voile--fin', el.modales))
            return;
        var lignes = M.classement(etat), g = etat.vainqueurs.map(function (i) { return etat.joueurs[i]; }), enfants = etat.mode === 'enfants';
        clearTimeout(minuteurBot);
        Son.ambiance('');
        el.lancer.disabled = true;
        el.lancer.classList.remove('pret');
        el.lancer.classList.remove('attente');
        fermerTiroir();
        Pl.actif(-1);
        vueGlobale = true;
        majOutils();
        Pl.vueEnsemble({ lent: true });
        Son.jouer('victoire');
        Fx.confettis();
        var titre = g.length > 1 ? t('Égalité entre {noms} !', { noms: g.map(function (x) { return esc(x.nom); }).join(' ' + t('et') + ' ') }) : t('Bravo {nom} !', { nom: esc(g[0].nom) });
        var s0 = M.score(etat, etat.vainqueurs[0]);
        var resume = enfants ? t('Une carte de chaque couleur : la nature marocaine n’a plus de secret.') : t('{n} récoltés tout autour du Maroc.', { n: compte(s0.total, 'point') });
        var h = '<div class="fin"><div class="fin-pions">' + g.map(function (x) { return A.pion(x.pion); }).join('') + '</div><h2 class="fin-titre">' + titre + '</h2><p class="fin-resume">' + resume + '</p><ol class="podium">';
        lignes.forEach(function (l, rang) {
            var x = etat.joueurs[l.index], p = D.pion(x.pion);
            h += '<li class="' + (l.gagne ? 'gagne' : '') + '" style="--teinte:' + p.couleur + '"><span class="podium-rang">' + (rang + 1) + '</span><span class="podium-pion">' + A.buste(x.pion) + '</span>' +
                '<span class="podium-nom">' + esc(x.nom) + '</span><span class="podium-detail">' + compte(l.cartes, 'carte') + ', ' + compte(l.tampons, 'tampon') + (enfants ? '' : ', ' + t('{n} bonus', { n: l.bonus })) + '</span>' +
                '<span class="podium-total">' + (enfants ? l.couleurs + ' / 3' : l.total) + '</span></li>';
        });
        h += '</ol><div class="actions"><button class="btn btn--principal souvenir" type="button" autofocus>' + t('Créer ma carte postale') + '</button><button class="btn btn--clair rejouer" type="button">' + t('Rejouer') + '</button><button class="btn btn--clair changer" type="button">' + t('Changer d’explorateurs') + '</button></div></div>';
        var m = modale(typo(h), { titre: t('Fin de la partie'), classe: 'voile--fin' });
        annoncer((g.length > 1 ? t('Égalité.') : t('{nom} gagne la partie.', { nom: g[0].nom })) + ' ' + resume);
        var humain = etat.vainqueurs.filter(function (i) { return !etat.joueurs[i].bot; })[0];
        $('.souvenir', m.boite).addEventListener('click', function () { ouvrirSouvenir(humain != null ? humain : etat.vainqueurs[0]); });
        $('.rejouer', m.boite).addEventListener('click', function () { m.fermer().then(rejouer); });
        $('.changer', m.boite).addEventListener('click', function () { m.fermer().then(afficherAccueil); });
        if (ligne) {
            if (!estHote())
                $('.rejouer', m.boite).remove();
            $('.changer', m.boite).textContent = t('Quitter le salon');
        }
    }
    function ouvrirSouvenir(i) {
        var courant = i, svgTexte = '';
        var h = '<div class="panneau panneau--souvenir"><h2>' + t('Carte postale souvenir') + '</h2><div class="souvenir-qui" role="tablist" aria-label="' + esc(t('Choisir un explorateur')) + '">' + etat.joueurs.map(function (x, k) {
            return '<button type="button" role="tab" class="souvenir-onglet" data-i="' + k + '" style="--teinte:' + D.pion(x.pion).couleur + '">' + A.buste(x.pion) + '<span>' + esc(x.nom) + '</span></button>';
        }).join('') + '</div><div class="souvenir-cadre"><img class="souvenir-image" alt=""></div>' +
            '<p class="souvenir-aide">' + t('Sur téléphone, tu peux aussi appuyer longuement sur l’image pour l’enregistrer.') + '</p>' +
            '<div class="actions"><button class="btn btn--principal png" type="button" autofocus>' + IC.telecharger + t('Image PNG') + '</button><button class="btn btn--principal pdf" type="button">' + IC.telecharger + t('Fichier PDF') + '</button><button class="btn btn--clair fermer" type="button">' + t('Fermer') + '</button></div></div>';
        var m = modale(h, { titre: t('Carte postale souvenir'), boite: 'modale--large', echap: function () { m.fermer(); } });
        var img = $('.souvenir-image', m.boite);
        function montrer(k) {
            courant = k;
            svgTexte = Sv.svg(etat, k);
            img.src = Sv.enURL(svgTexte);
            img.alt = t('Carte postale diplôme de {nom}', { nom: etat.joueurs[k].nom });
            $$('.souvenir-onglet', m.boite).forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-i') === k)); });
        }
        $$('.souvenir-onglet', m.boite).forEach(function (b) { b.addEventListener('click', function () { Son.jouer('clic'); montrer(+b.getAttribute('data-i')); }); });
        function exporter(type, bouton) {
            bouton.disabled = true;
            Sv[type](svgTexte).then(function (blob) {
                Sv.telecharger(blob, Sv.nomFichier(etat.joueurs[courant], type));
                Son.jouer('succes');
                dire(t('Carte postale enregistrée dans tes téléchargements.'));
            }).catch(function () {
                dire(t('L’export n’a pas marché sur cet appareil. Fais une capture d’écran de la carte.'), { duree: 4200 });
            }).then(function () { bouton.disabled = false; });
        }
        $('.png', m.boite).addEventListener('click', function (e) { exporter('png', e.currentTarget); });
        $('.pdf', m.boite).addEventListener('click', function (e) { exporter('pdf', e.currentTarget); });
        $('.fermer', m.boite).addEventListener('click', function () { m.fermer(); });
        montrer(i);
    }
    function basculerVue() {
        if (!etat)
            return;
        if (Pl.estLibre())
            vueGlobale = false;
        else
            vueGlobale = !vueGlobale;
        if (vueGlobale)
            Pl.vueEnsemble();
        else
            Pl.viserCase(etat.joueurs[etat.actif].pas);
        majOutils();
    }
    function changerLangue(l) {
        try {
            window.localStorage.setItem('tour-du-maroc:langue', l);
        }
        catch (e) { }
        try {
            window.location.hash = l === 'ar' ? 'ar' : 'fr';
            window.location.reload();
        }
        catch (e) { }
    }
    function clavier(e) {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
            return;
        if (modaleOuverte() || !etat || e.ctrlKey || e.metaKey || e.altKey)
            return;
        var k = e.key.toLowerCase();
        if (k === ' ' || k === 'spacebar') {
            if (e.target && e.target.tagName === 'BUTTON' && e.target !== el.lancer)
                return;
            e.preventDefault();
            lancer();
        }
        else if (k === 'p') {
            if (tiroirOuvert)
                fermerTiroir();
            else
                ouvrirTiroir();
        }
        else if (k === 'v')
            basculerVue();
        else if (k === 'm') {
            Son.basculer();
            majOutils();
        }
        else if (k === '+' || k === '=')
            Pl.zoom(1.25);
        else if (k === '-')
            Pl.zoom(0.8);
        else if (k === 'escape' && tiroirOuvert)
            fermerTiroir();
    }
    function demarrer() {
        ['jeu', 'accueil', 'modales', 'toasts', 'tiroir', 'tour', 'joueurs', 'lancer', 'annonce', 'decouverte'].forEach(function (id) { el[id] = document.getElementById(id); });
        el.btnPasseport = $('#btn-passeport');
        el.btnSon = $('#btn-son');
        el.btnMusique = $('#btn-musique');
        el.btnVoix = $('#btn-voix');
        el.btnCarte = $('#btn-carte');
        el.btnVue = $('#btn-vue');
        el.btnRegles = $('#btn-regles');
        el.btnMenu = $('#btn-menu');
        var racine = document.documentElement;
        racine.lang = TDM.langue === 'ar' ? 'ar' : 'fr';
        racine.dir = TDM.langue === 'ar' ? 'rtl' : 'ltr';
        racine.style.setProperty('--frise-h', A.frise(false));
        racine.style.setProperty('--frise-v', A.frise(true));
        racine.style.setProperty('--champ', A.champ());
        if (document.fonts && document.fonts.load) {
            document.fonts.load("400 20px 'Young Serif'");
            document.fonts.load('400 16px Outfit');
            document.fonts.load('700 16px Outfit');
        }
        document.title = t('Tour du Maroc');
        $('.hud-haut .ruban span').textContent = t('Tour du Maroc');
        el.joueurs.setAttribute('aria-label', t('Explorateurs'));
        el.tiroir.setAttribute('aria-label', t('Passeport d’explorateur'));
        Pl.init({ surLibre: function (l) { el.jeu.classList.toggle('camera-libre', l); }, surVille: toucherVille });
        Fx.init($('#fx'));
        var pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, faces = '';
        for (var f = 1; f <= 6; f++) {
            faces += '<span class="de-face f' + f + '">';
            for (var c = 0; c < 9; c++)
                faces += '<i' + (pips[f].indexOf(c) >= 0 ? ' class="pip"' : '') + '></i>';
            faces += '</span>';
        }
        el.lancer.innerHTML = '<span class="de" aria-hidden="true"><span class="de-cube">' + faces + '</span></span><span class="lancer-texte"><b>' + t('Lancer le dé') + '</b><small class="lancer-qui"></small></span>';
        el.deVol = document.createElement('div');
        el.deVol.className = 'de-vol';
        el.deVol.setAttribute('aria-hidden', 'true');
        el.deVol.innerHTML = '<span class="de-ombre"></span><span class="de"><span class="de-cube">' + faces + '</span></span>';
        el.jeu.appendChild(el.deVol);
        el.lancer.addEventListener('click', function () { lancer(); });
        el.btnPasseport.innerHTML = IC.passeport + '<span>' + t('Passeport') + '</span><b class="btn-passeport-n">0</b>';
        el.btnPasseport.setAttribute('aria-label', t('Ouvrir le passeport'));
        el.btnPasseport.addEventListener('click', function () { if (tiroirOuvert)
            fermerTiroir();
        else
            ouvrirTiroir(); });
        el.joueurs.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.joueur') : null; if (b)
            ouvrirTiroir(+b.getAttribute('data-i')); });
        el.btnSon.addEventListener('click', function () { Son.basculer(); majOutils(); ambiancer(); });
        el.btnMusique.addEventListener('click', basculerMusique);
        el.btnVoix.addEventListener('click', basculerVoix);
        el.btnCarte.addEventListener('click', basculerCarte);
        el.btnVue.addEventListener('click', basculerVue);
        el.btnRegles.addEventListener('click', ouvrirRegles);
        el.btnMenu.addEventListener('click', ouvrirMenu);
        document.addEventListener('keydown', clavier);
        el.jeu.addEventListener('scroll', function () { if (el.jeu.scrollTop || el.jeu.scrollLeft) {
            el.jeu.scrollTop = 0;
            el.jeu.scrollLeft = 0;
        } });
        function enSaisie() { var a = document.activeElement; return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); }
        window.addEventListener('scroll', function () { if ((window.scrollX || window.scrollY) && !enSaisie())
            window.scrollTo(0, 0); });
        document.addEventListener('focusout', function () { setTimeout(function () { if (!enSaisie())
            window.scrollTo(0, 0); }, 80); });
        function orienter() {
            var o = window.screen && window.screen.orientation, paysage;
            if (o && o.type)
                paysage = /^landscape/.test(o.type);
            else if (typeof window.orientation === 'number')
                paysage = Math.abs(window.orientation) === 90;
            else
                paysage = window.innerWidth > window.innerHeight && !enSaisie();
            var tactile = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
            var petit = Math.min(window.screen.width, window.screen.height) < 500;
            document.body.classList.toggle('tel-paysage', !!(paysage && tactile && petit));
        }
        orienter();
        window.addEventListener('orientationchange', orienter);
        window.addEventListener('resize', orienter);
        if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener)
            window.screen.orientation.addEventListener('change', orienter);
        window.addEventListener('resize', function () {
            cadrer();
            if (ecran === 'jeu' && etat && !vueGlobale && !Pl.estLibre())
                Pl.viserCase(etat.joueurs[etat.actif].pas);
            else if (ecran !== 'decouverte' || !Pl.estLibre())
                Pl.vueEnsemble({ immediat: true });
        });
        majOutils();
        afficherAccueil();
        var voulu = /[?&]salon=([A-Za-z0-9]{5})/.exec(window.location.search);
        if (voulu) {
            codeVoulu = voulu[1].toUpperCase();
            montrerPage('ligne');
        }
        TDM.app = { etat: function () { return etat; }, lancer: lancer, rafraichir: majHUD, decouverte: entrerDecouverte, fiche: ouvrirFiche };
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', demarrer);
    else
        demarrer();
})();
