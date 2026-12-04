(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var D = TDM.donnees, G = TDM.geo, A = TDM.art, M = TDM.moteur;
    var scene, monde, camera, svg, sat, lointain, fond, fondFait = false, couchePions, onde;
    var pions = [];
    var vw = 1, vh = 1, B = 1;
    var pivot = { x: 0, y: 0 };
    var cam = { x: 875, y: 820, z: 0.5, t: 26 }, cible = { x: 875, y: 820, z: 0.5, t: 26 };
    var tiltPose = -99, etire = 1;
    var marges = { g: 0, d: 0, h: 0, b: 0 };
    var raf = 0, dernier = 0, tau = 240;
    var libre = false;
    var style = 'sat', imagesChargees = false;
    var surLibre = function () { }, surVille = function () { };
    var EXT = { x: -450, y: -450, w: 2600, h: 2620 };
    var LOIN = { x: -1080, y: -1110, w: 3870, h: 3900, pw: 1448, ph: 1312 };
    var T_ENSEMBLE = 26;
    function P(lon, lat) { return G.proj(lon, lat); }
    function r1(v) { return Math.round(v * 10) / 10; }
    function rad(d) { return d * Math.PI / 180; }
    function g(lon, lat, e, contenu, classe, pied) {
        var q = P(lon, lat);
        return '<g' + (classe ? ' class="' + classe + '"' : '') + ' transform="translate(' + r1(q[0]) + ' ' + r1(q[1]) + ')' + (e && e !== 1 ? ' scale(' + e + ')' : '') + '">' +
            (pied == null ? contenu : '<g class="debout" style="transform-origin:0 ' + pied + 'px">' + contenu + '</g>') + '</g>';
    }
    var graine = 7;
    function alea() { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; }
    var SAPIN = '<rect x="-1.6" y="5" width="3.2" height="7" fill="#7a4a24"/><path d="M0 -15L8.5 -1H-8.5Z" fill="#1f7a3a"/><path d="M0 -7L11 8H-11Z" fill="#2a8f48"/>';
    var PIC = '<path d="M-17 10L0 -15L17 10Z" fill="#7d5132"/><path d="M0 -15L17 10H5Z" fill="#5f3c22" opacity=".55"/><path d="M-5.6 -6.8L0 -15L5.6 -6.8L2.4 -9L0 -5.6L-2.4 -9Z" fill="#fff"/>';
    var COLLINE = '<path d="M-13 7L0 -9L13 7Z" fill="#a9744a"/><path d="M0 -9L13 7H4Z" fill="#8a5a36" opacity=".5"/>';
    var PALME = '<path d="M0 0Q2.4 -9 0 -19" stroke="#8a5a2b" stroke-width="2.8" fill="none" stroke-linecap="round"/><g transform="translate(0 -19)"><g class="balance"><path d="M0 0q-6 -5.5 -12 0M0 0q-3 -8.5 -11 -8.5M0 0q1 -8.5 -2 -13M0 0q5 -7.5 12 -5.5M0 0q7.5 -3 12 4.5" stroke="#2f8a4c" stroke-width="2.8" fill="none" stroke-linecap="round"/></g></g>';
    var DUNE = '<g class="dune-in"><path d="M-24 6Q-5 -13 10 0Q17 4.5 26 6Z" fill="#f4bb66"/><path d="M10 0Q2 2 -7 6H26Q17 4.5 10 0Z" fill="#d07f2e" opacity=".75"/></g>';
    var CHAMEAU = '<g fill="#a86b33"><ellipse cx="0" cy="0" rx="9" ry="4.6"/><path d="M-6 -2.5Q-.5 -15 5 -2.5Z"/><path d="M6.5 -.5L10.5 -11L13.5 -10L10 1.5Z"/><path d="M10 -13H16Q18 -11.4 16 -9.6H11Z"/><rect x="-7.5" y="2" width="2" height="9.5"/><rect x="-3" y="3" width="2" height="8.5"/><rect x="3" y="3" width="2" height="8.5"/><rect x="6.5" y="2" width="2" height="9.5"/></g>';
    var KASBAH = '<path d="M-13 9V-6h4.5v-4.5h4.5V-6h8v-4.5h4.5V-6H13V9Z" fill="#c98a4b"/><path d="M-13 9V-6h4.5v-4.5h2V9Z" fill="#a86b33" opacity=".5"/><path d="M-2.6 9V2.5a2.6 3 0 0 1 5.2 0V9Z" fill="#7a4520"/>';
    var SINGE = '<circle cx="-6.4" cy="-2.4" r="2.6" fill="#a87843"/><circle cx="6.4" cy="-2.4" r="2.6" fill="#a87843"/><circle r="6.6" fill="#b98a55"/><ellipse cy="1.4" rx="4.2" ry="4" fill="#f0cfae"/><circle cx="-1.7" cy="0" r=".9" fill="#14324a"/><circle cx="1.7" cy="0" r=".9" fill="#14324a"/>';
    var FENNEC = '<path d="M-5.5 0L-8.5 -11L-1 -4Z" fill="#e8b979"/><path d="M5.5 0L8.5 -11L1 -4Z" fill="#e8b979"/><path d="M-6 0Q-6 -5 0 -5Q6 -5 6 0Q6 4 0 9Q-6 4 -6 0Z" fill="#edc388"/><path d="M-2.8 3Q0 1 2.8 3Q2 6.5 0 9Q-2 6.5 -2.8 3Z" fill="#fff6e3"/><circle cx="-2.4" cy="0" r=".9" fill="#14324a"/><circle cx="2.4" cy="0" r=".9" fill="#14324a"/><circle cy="5.2" r="1" fill="#14324a"/>';
    var FLAMANT = '<path d="M0 3V13M-2.5 3V8l3 2.5" stroke="#e96a8d" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="-1" cy="0" rx="6.4" ry="4.4" fill="#f58aa8"/><path d="M4 -1.5Q10 -4 7.5 -9Q6.2 -12.5 9 -13.5" stroke="#f58aa8" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="9.6" cy="-13.6" r="2" fill="#f58aa8"/><path d="M11 -14.2L15 -12.4L11.2 -11.4Z" fill="#14324a"/>';
    var ARGAN = '<path d="M-1.5 9C-1.5 3 -4 2 -5 -2L5 -2C4 2 1.5 3 1.5 9Z" fill="#7a4a24"/><ellipse cy="-6" rx="13" ry="6.5" fill="#3f8f46"/><ellipse cx="-4" cy="-8" rx="6.5" ry="3.6" fill="#57a85a"/><g transform="translate(1 -17)"><rect y="2" width="7" height="4.2" rx="1.6" fill="#fff"/><rect x="5" width="3.6" height="3.6" rx="1.2" fill="#fff"/><rect x="1" y="5.6" width="1.1" height="2.6" fill="#7a4a24"/><rect x="5" y="5.6" width="1.1" height="2.6" fill="#7a4a24"/></g>';
    var BALEINE = '<path d="M-28 0Q-26 -16 -4 -16Q22 -16 30 -2Q22 12 -6 12Q-26 12 -28 0Z" fill="#3d7fb8"/><path d="M-23 4Q-6 12.5 21 4Q10 12 -6 12Q-20 12 -23 4Z" fill="#dff1f6"/><path d="M28 -2L43 -12L38.5 -1L43 9Z" fill="#3d7fb8"/><circle cx="-16" cy="-4.5" r="1.9" fill="#14324a"/><g class="souffle"><path d="M-6 -18V-29M-6 -29q-6.5 -2 -8.5 3.5M-6 -29q6.5 -2 8.5 3.5" stroke="#eafaff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>';
    var NUAGE = '<g fill="#fff"><ellipse cx="0" cy="0" rx="34" ry="13"/><ellipse cx="-14" cy="-9" rx="17" ry="12"/><ellipse cx="12" cy="-12" rx="20" ry="15"/></g>';
    var BARQUE = '<path d="M-9 0H9L6 5H-6Z" fill="#2f6db5"/><path d="M0 0V-9" stroke="#14324a" stroke-width="1.2"/><path d="M1 -8L7 -1H1Z" fill="#fff"/>';
    var KITE = '<path d="M-9 -3Q0 -11 10 -4Q0 -6.5 -9 -3Z"/>';
    var OLIVIER = '<rect x="-1.2" y="2" width="2.4" height="6.5" fill="#7a5a34"/><ellipse cy="-2" rx="8.5" ry="6.4" fill="#8fa868"/><ellipse cx="-2.6" cy="-3.6" rx="4.2" ry="3.1" fill="#a9bf83"/>';
    var MOULIN = '<path d="M-5.4 10L-3.8 -4H3.8L5.4 10Z" fill="#f6f1e4" stroke="#b9ad92" stroke-width=".8"/><path d="M-4.9 -4L0 -10.5L4.9 -4Z" fill="#b5533a"/><path d="M0 -6L-11 -15M0 -6L11 -15M0 -6L-10 3.5M0 -6L10 3.5" stroke="#6b5a40" stroke-width="1.5" stroke-linecap="round"/>';
    var PHARE = '<path d="M-3.2 9L-2.1 -9H2.1L3.2 9Z" fill="#fff"/><path d="M-2.8 2.4H2.8L2.5 -3.4H-2.5Z" fill="#d2562b"/><rect x="-2.8" y="-12.6" width="5.6" height="3.6" fill="#f2c23e"/><path d="M-3.6 -12.6L0 -16L3.6 -12.6Z" fill="#14324a"/>';
    var RICHAT = '<g fill="none" stroke="#b08458"><ellipse rx="19" ry="17" stroke-width="2.6"/><ellipse rx="12.5" ry="11" stroke-width="2.2"/><ellipse rx="6.4" ry="5.6" stroke-width="2"/></g><circle r="2" fill="#b08458"/>';
    function ville2(lon, lat, nom, cote) {
        var q = P(lon, lat), x = 11, y = 4.8, ancre = 'start';
        if (cote === 'g') {
            x = -11;
            ancre = 'end';
        }
        else if (cote === 'h') {
            x = 0;
            y = -11;
            ancre = 'middle';
        }
        else if (cote === 'b') {
            x = 0;
            y = 20;
            ancre = 'middle';
        }
        return '<g transform="translate(' + r1(q[0]) + ' ' + r1(q[1]) + ')"><circle class="dot-v" r="5.4"/><text class="nom-v" x="' + x + '" y="' + y + '" text-anchor="' + ancre + '">' + nom + '</text></g>';
    }
    function pays(lon, lat, texte, classe, angle) {
        var q = P(lon, lat);
        return '<text class="pays-d' + (classe ? ' ' + classe : '') + '" transform="translate(' + r1(q[0]) + ' ' + r1(q[1]) + ') rotate(' + (angle || 0) + ')" text-anchor="middle">' + texte + '</text>';
    }
    function baseDessin(R) {
        var V = G.voisins, Z = V.zones, s = '';
        var bandes = [[270, 84, '#a9dbe8'], [180, 56, '#8accdf'], [104, 32, '#66b6d2'], [42, 13, '#4aa3c6']];
        s += '<rect x="' + R.x + '" y="' + R.y + '" width="' + R.w + '" height="' + R.h + '" fill="#c3e8f0"/>';
        s += '<g fill="none" stroke-linejoin="round" stroke-linecap="round">';
        bandes.forEach(function (b) {
            s += '<path d="' + G.dCote + '" stroke="' + b[2] + '" stroke-width="' + b[0] + '"/><path d="' + V.coteEurope + '" stroke="' + b[2] + '" stroke-width="' + b[0] + '"/>' +
                '<path d="' + V.dIles + '" stroke="' + b[2] + '" stroke-width="' + b[1] + '"/>';
        });
        s += '</g>';
        s += '<path d="' + G.dTerres + '" fill="#edd9ad"/>';
        s += '<g clip-path="url(#clip-terres)"><path d="' + Z.sahel + '" fill="#e1d8a4"/><path d="' + Z.savane + '" fill="#cbd69d"/><path d="' + Z.mauritanie + '" fill="#ecca98"/><path d="' + Z.mali + '" fill="#e7d4ac"/>' +
            '<path d="' + Z.steppe + '" fill="#e8e1bc"/><path d="' + Z.tell + '" fill="#cbd9aa"/><path d="' + Z.atlasSaharien + '" fill="#d0ba96"/>' +
            '<path d="' + Z.ergOccidental + Z.ergOriental + Z.ergIguidi + Z.ergChech + Z.djouf + '" fill="#f6e6bf"/><path d="' + Z.adrar + '" fill="#d9ba90"/><path d="' + Z.hoggar + '" fill="#cbb08b"/></g>';
        s += '<path d="' + V.europe + '" fill="#e0d9bf"/>';
        s += '<g clip-path="url(#clip-europe)"><path d="' + Z.france + '" fill="#d9dac6"/><path d="' + Z.portugal + '" fill="#cddab4"/><path d="' + Z.andalousie + '" fill="#d3ddae"/><path d="' + Z.betique + '" fill="#c9bd9e"/></g>';
        s += '<path d="' + V.dIles + '" fill="#e0d9bf"/>';
        s += '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + G.dCote + V.coteEurope + V.dIles + '" stroke="#fff" stroke-width="6" opacity=".75"/>' +
            '<path d="' + G.dCote + V.coteEurope + V.dIles + '" stroke="#9c8a66" stroke-width="1.8"/></g>';
        s += '<path class="front-v" d="' + V.frontieres.join('') + '"/>';
        return s;
    }
    function dansCarte(lon, lat) {
        var q = P(lon, lat);
        return q[0] > EXT.x + 70 && q[0] < EXT.x + EXT.w - 70 && q[1] > EXT.y + 70 && q[1] < EXT.y + EXT.h - 70;
    }
    function voisinage(proche) {
        var n = G.voisins.nord, decor = '', noms = '';
        function d(lon, lat, e, contenu, classe, pied) { if (dansCarte(lon, lat) === proche)
            decor += g(lon, lat, e, contenu, classe, pied); }
        function v(lon, lat, nom, cote) { if (dansCarte(lon, lat) === proche)
            noms += ville2(lon, lat, nom, cote); }
        function p(lon, lat, texte, classe, angle) { if (dansCarte(lon, lat) === proche)
            noms += pays(lon, lat, texte, classe, angle); }
        function mer(lon, lat, texte, classe, angle) { if (dansCarte(lon, lat) === proche)
            noms += '<text class="mer-d' + (classe ? ' ' + classe : '') + '" transform="translate(' + P(lon, lat).map(r1).join(' ') + ') rotate(' + (angle || 0) + ')" text-anchor="middle">' + texte + '</text>'; }
        [[-4.2, 37.75 + n, 1], [-3.55, 37.98 + n, .9], [-5.1, 37.55 + n, 1], [-5.75, 37.72 + n, .9], [-4.7, 38.6 + n, .95], [-6.4, 38.5 + n, .9], [-7.9, 38.35 + n, 1], [-8.05, 39.6 + n, .9], [-1.6, 38.3 + n, .9]].forEach(function (t) { d(t[0], t[1], t[2], OLIVIER, '', 8.5); });
        d(-3.2, 39.3 + n, 1.25, MOULIN, '', 10);
        d(-2.55, 38.95 + n, 1.05, MOULIN, '', 10);
        d(-8.93, 37.08 + n, 1.15, PHARE, '', 9);
        d(-3.3, 37.06 + n, .8, PIC, '', 10);
        [[0.9, 35.72, .9], [1.9, 36.1, 1], [4.3, 36.55, 1], [6.9, 36.6, .95], [9.0, 36.7, .9]].forEach(function (t) { d(t[0], t[1], t[2], SAPIN, '', 12); });
        [[-1.75, 31.42, 1], [0.23, 29.26, 1], [3.67, 32.49, 1], [-12.0, 20.3, .95], [5.9, 31.9, .9], [-0.3, 27.2, .9]].forEach(function (t) { d(t[0], t[1], t[2], PALME, '', 0); });
        d(3.95, 32.6, .95, KASBAH, '', 9);
        d(-12.95, 20.72, .95, COLLINE, '', 7);
        d(-12.25, 19.95, .85, COLLINE, '', 7);
        d(5.4, 23.4, 1.3, PIC, '', 10);
        d(6.0, 23.0, 1.05, PIC, '', 10);
        d(-16.55, 28.32, .5, PIC, '', 10);
        [[-0.8, 30.6, 1.1], [0.4, 30.9, 1], [1.1, 30.1, 1.15], [-0.2, 29.8, .95], [-3.0, 26.2, 1.1], [-2.2, 25.2, 1], [-3.4, 25.0, .9], [-6.6, 27.2, 1], [-5.6, 26.6, 1.05],
            [-8.6, 22.4, 1.1], [-7.4, 21.4, 1], [-9.2, 20.8, 1.05], [-6.6, 22.2, .95], [-10.6, 24.6, 1], [-14.6, 19.6, 1], [-2.6, 22.6, 1], [-0.9, 21.4, 1.05], [-3.6, 20.6, .95],
            [6.6, 31.4, 1.1], [7.6, 30.4, 1], [-11.2, 18.2, 1], [-8.0, 17.6, 1]].forEach(function (t, k) { d(t[0], t[1], t[2], DUNE, 'dune d' + (k % 4), 6); });
        d(-9.9, 23.55, 1, CHAMEAU, 'chameau', 11.5);
        d(2.6, 28.6, 1, CHAMEAU, 'chameau', 11.5);
        d(-16.2, 19.85, 1, FLAMANT, 'flamant', 13);
        p(-4.3, 38.3 + n, 'ESPAGNE');
        p(-8.12, 39.1 + n, 'PORTUGAL', 'petit', -80);
        p(2.2, 45.3 + n, 'FRANCE');
        p(-0.1, 33.3, 'ALGÉRIE');
        p(-5.5, 28.2, 'ALGÉRIE', 'petit');
        p(-9.4, 24.3, 'MAURITANIE', 'petit');
        p(-12.6, 19.0, 'MAURITANIE');
        p(-1.4, 20.3, 'MALI');
        p(9.4, 34.2, 'TUNISIE', 'petit', -78);
        p(-14.7, 14.9, 'SÉNÉGAL', 'petit');
        mer(1.6, 37.25 + n, 'Mer Méditerranée', '', -4);
        mer(-15.7, 29.55, 'Îles Canaries', 'petit');
        mer(-16.9, 33.4, 'Madère', 'petit');
        v(-9.14, 38.72 + n, 'Lisbonne');
        v(-8.61, 41.15 + n, 'Porto');
        v(-7.93, 37.02 + n, 'Faro', 'h');
        v(-5.98, 37.39 + n, 'Séville');
        v(-6.29, 36.53 + n, 'Cadix', 'g');
        v(-4.42, 36.72 + n, 'Málaga', 'h');
        v(-3.6, 37.18 + n, 'Grenade');
        v(-3.7, 40.42 + n, 'Madrid');
        v(-0.38, 39.47 + n, 'Valence', 'g');
        v(2.17, 41.38 + n, 'Barcelone', 'g');
        v(5.37, 43.3 + n, 'Marseille', 'h');
        v(-0.64, 35.7, 'Oran', 'b');
        v(3.06, 36.75, 'Alger', 'b');
        v(10.18, 36.8, 'Tunis', 'b');
        v(-2.22, 31.62, 'Béchar');
        v(-17.03, 20.93, 'Nouadhibou');
        v(-12.37, 20.46, 'Chinguetti');
        v(-15.98, 18.08, 'Nouakchott');
        v(-17.45, 14.7, 'Dakar');
        v(-3.0, 16.77, 'Tombouctou');
        v(-15.43, 28.1, 'Las Palmas', 'g');
        return (dansCarte(-11.4, 21.12) === proche ? g(-11.4, 21.12, 1.25, RICHAT, 'richat') : '') + '<g class="decor-v">' + decor + '</g>' + noms;
    }
    function defs() {
        return '<clipPath id="clip-maroc"><path d="' + G.dMaroc + '"/></clipPath><clipPath id="clip-terres"><path d="' + G.dTerres + '"/></clipPath><clipPath id="clip-europe"><path d="' + G.voisins.europe + '"/></clipPath>' +
            '<path id="rail-chemin" d="' + G.dRail + '"/>';
    }
    function decorTerre() {
        var s = '';
        [[-5.45, 35.45, 1], [-5.1, 35.2, 1.1], [-4.75, 35.0, 1], [-5.2, 34.9, .9], [-4.3, 34.85, 1.1], [-3.95, 34.95, .95], [-3.6, 34.82, 1], [-4.6, 34.7, .9],
            [-5.2, 33.55, 1.05], [-4.85, 33.65, .95], [-4.65, 33.3, 1.1], [-5.3, 33.2, .9]].forEach(function (t) { s += g(t[0], t[1], t[2], SAPIN, '', 12); });
        s += g(-4.95, 35.05, 1.15, SINGE, 'curieux', 7) + g(-4.9, 33.02, 1.05, SINGE, 'curieux', 7);
        [[-9.0, 30.85, .8], [-8.35, 30.98, 1], [-7.85, 31.08, 1.3], [-7.25, 31.25, 1.05], [-6.55, 31.5, 1.2], [-5.85, 31.92, 1], [-5.15, 32.25, 1.1], [-4.45, 32.6, .9]].forEach(function (t) { s += g(t[0], t[1], t[2], PIC, '', 10); });
        [[-8.9, 29.85, 1], [-8.1, 30.08, .9], [-7.2, 30.3, 1], [-6.35, 30.65, .9]].forEach(function (t) { s += g(t[0], t[1], t[2], COLLINE, '', 7); });
        s += g(-6.9, 30.86, 1.05, KASBAH, '', 9) + g(-4.25, 31.72, .9, KASBAH, '', 9);
        [[-7.7, 31.78, 1], [-5.55, 30.5, 1.05], [-5.3, 30.22, .9], [-4.3, 31.42, 1], [-8.3, 29.62, .95], [-9.75, 28.82, .95], [-12.75, 27.3, .9], [-6.2, 30.2, .85]].forEach(function (t) { s += g(t[0], t[1], t[2], PALME, '', 0); });
        s += g(-9.15, 30.25, 1.05, ARGAN, '', 9) + g(-9.45, 31.3, .95, ARGAN, '', 9);
        [[-3.98, 31.32, .85], [-6.1, 29.82, .9], [-11.3, 27.75, 1.1], [-9.9, 27.05, 1.25], [-10.9, 26.55, 1], [-12.6, 26.5, 1.1], [-13.1, 25.3, 1.2], [-12.7, 24.2, 1], [-14.1, 23.3, 1.15],
            [-15.2, 22.4, 1.05], [-13.8, 22.0, .95], [-9.4, 28.1, .9], [-14.5, 24.9, .9]].forEach(function (t, k) {
            s += g(t[0], t[1], t[2], DUNE, 'dune d' + (k % 4), 6);
        });
        s += g(-10.45, 27.5, 1.1, CHAMEAU, 'chameau', 11.5) + g(-11.25, 27.32, .95, CHAMEAU, 'chameau', 11.5) + g(-14.1, 22.75, 1.05, CHAMEAU, 'chameau', 11.5);
        s += g(-12.2, 25.05, 1.25, FENNEC, 'curieux', 9) + g(-15.62, 23.5, 1.1, FLAMANT, 'flamant', 13);
        return s;
    }
    function vagues() {
        var s = '', n = 0;
        for (var k = 0; k < 400 && n < 60; k++) {
            var x = EXT.x + 60 + alea() * (EXT.w - 120), y = EXT.y + 60 + alea() * (EXT.h - 120);
            if (!G.enMer(x, y) || !G.enMer(x + 70, y) || !G.enMer(x - 70, y) || !G.enMer(x, y + 60) || !G.enMer(x, y - 60))
                continue;
            n++;
            s += '<path class="vague" style="animation-delay:-' + r1(alea() * 7) + 's" d="M' + r1(x - 10) + ' ' + r1(y) + 'q5 -5.5 10 0t10 0"/>';
        }
        return s;
    }
    function vieEnMer() {
        var s = '';
        s += g(-16.2, 34.9, 1.5, '<g class="derive" style="--dx:46px;--dur:52s"><g class="tangue">' + A.voilierDessin(0, 0, 1) + '</g></g>', '', 9);
        s += g(-12.4, 35.5, 1.15, '<g class="derive" style="--dx:-38px;--dur:44s"><g class="tangue">' + A.voilierDessin(0, 0, 1) + '</g></g>', '', 9);
        s += g(-13.9, 31.9, 1.9, '<g class="derive" style="--dx:34px;--dur:60s"><g class="tangue">' + A.voilierDessin(0, 0, 1) + '</g></g>', '', 9);
        s += g(-17.6, 30.6, 1, '<g class="derive" style="--dx:-56px;--dur:70s">' + BALEINE + '</g>', '', 12);
        s += g(-18.6, 25.9, 1.45, '<g class="derive" style="--dx:48px;--dur:84s">' + BALEINE + '</g>', 'b2', 12);
        s += g(-10.9, 31.25, 1.2, '<g class="tangue">' + BARQUE + '</g>', '', 5) + g(-10.35, 30.75, 1, '<g class="tangue">' + BARQUE + '</g>', '', 5);
        s += g(-16.45, 23.2, 1.2, '<g class="plane" fill="#e5752b">' + KITE + '</g>', '', 4) + g(-16.75, 23.55, 1, '<g class="plane p2" fill="#7b4bb7">' + KITE + '</g>', '', 4);
        return s;
    }
    function etiquetteRegion(x, y, texte, couleur, vers) {
        var w = texte.length * 9.2 + 30, s = '';
        if (vers)
            s += '<path d="M' + x + ' ' + y + 'L' + vers[0] + ' ' + vers[1] + '" stroke="' + couleur + '" stroke-width="2"/><circle cx="' + vers[0] + '" cy="' + vers[1] + '" r="3.4" fill="' + couleur + '"/>';
        s += '<g class="region" transform="translate(' + x + ' ' + y + ')"><g class="debout" style="transform-origin:0 14px"><rect x="' + r1(-w / 2) + '" y="-14" width="' + r1(w) + '" height="28" rx="14" fill="#fffaf0" stroke="' + couleur + '" stroke-width="2.4"/>' +
            '<text y="5.2" text-anchor="middle" fill="' + couleur + '">' + texte + '</text></g></g>';
        return s;
    }
    function nomCarte(lon, lat, texte, classe, angle) {
        var q = P(lon, lat);
        return '<text class="nom-carte ' + classe + '" transform="translate(' + r1(q[0]) + ' ' + r1(q[1]) + ') rotate(' + (angle || 0) + ')" text-anchor="middle">' + texte + '</text>';
    }
    function habillageSatellite() {
        var s = '<path class="frontiere-halo" d="' + G.dFrontiere + '"/><path class="frontiere-sat" d="' + G.dFrontiere + '"/>';
        s += nomCarte(-13.5, 32.3, 'Océan Atlantique', 'mer grand', -52) + nomCarte(-3.5, 35.92, 'Mer Méditerranée', 'mer', -3) +
            nomCarte(-15.6, 29.42, 'Îles Canaries', 'mer petit', 0) + nomCarte(-4.25, 35.0, 'Rif', 'relief', -10) +
            nomCarte(-4.55, 33.25, 'Moyen Atlas', 'relief petit', -40) + nomCarte(-6.75, 31.42, 'Haut Atlas', 'relief', -24) +
            nomCarte(-8.85, 29.86, 'Anti-Atlas', 'relief petit', -17) + nomCarte(-11.0, 25.3, 'Sahara', 'relief grand', -18) +
            nomCarte(-5.0, 36.72, 'Espagne', 'pays', 0) + nomCarte(-1.0, 30.9, 'Algérie', 'pays', 0) + nomCarte(-9.6, 22.3, 'Mauritanie', 'pays', 0);
        return s;
    }
    function routes() {
        var s = '';
        G.trajets.forEach(function (t) {
            var c = t.mer ? ' mer' : '';
            s += '<path class="route-fond' + c + '" d="' + t.d + '"/><path class="route-trait' + c + '" d="' + t.d + '"/>';
        });
        return s;
    }
    function casesSVG() {
        var s = '';
        G.cases.forEach(function (c, i) {
            if (c.type === 'ville')
                return;
            var coul = D.COULEURS[c.type];
            s += '<g class="case" data-i="' + i + '" transform="translate(' + r1(c.x) + ' ' + r1(c.y) + ')">' +
                (c.mer ? '<ellipse class="ecume" cy="19" rx="25" ry="7"/>' : '') +
                '<rect x="-16.5" y="-12.5" width="33" height="33" rx="8.5" fill="' + coul.fonce + '"/>' +
                '<rect x="-16.5" y="-16.5" width="33" height="33" rx="8.5" fill="' + coul.teinte + '"/>' +
                '<rect x="-12" y="-12" width="24" height="24" rx="5.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3.1" opacity=".9"/>' +
                A.icone(c.type) + '</g>';
        });
        return s;
    }
    function villesSVG() {
        var s = '';
        G.cases.forEach(function (c, i) {
            if (c.type !== 'ville')
                return;
            var v = D.VILLES[c.ville], w = v.nom.length * 9.1 + 26, h = 30, lx, ly;
            if (v.etiq === 'g') {
                lx = -27 - w;
                ly = -h / 2;
            }
            else if (v.etiq === 'h') {
                lx = -w / 2;
                ly = -27 - h;
            }
            else if (v.etiq === 'b') {
                lx = -w / 2;
                ly = 34;
            }
            else {
                lx = 27;
                ly = -h / 2;
            }
            s += '<g class="ville" data-ville="' + c.ville + '" data-i="' + i + '" transform="translate(' + r1(c.x) + ' ' + r1(c.y) + ')">' +
                '<circle class="ville-zone" r="34"/><circle cy="4" r="19" fill="#a53d1b"/><circle r="19" fill="#fff6e3" stroke="#d2562b" stroke-width="3.4"/>' + A.etoileVille(0, 0, 12.5) +
                '<g class="debout" style="transform-origin:' + r1(lx + w / 2) + 'px ' + r1(ly + h + 4) + 'px"><g class="plaque" transform="translate(' + r1(lx) + ' ' + r1(ly) + ')"><rect y="4" width="' + r1(w) + '" height="' + h + '" rx="10" fill="#b8431f"/>' +
                '<rect width="' + r1(w) + '" height="' + h + '" rx="10" fill="#fffaf0" stroke="#d2562b" stroke-width="1.6"/>' +
                '<text x="' + r1(w / 2) + '" y="20.6" text-anchor="middle">' + A.esc(v.nom) + '</text></g></g>' +
                (i === 0 ? '<g class="debout" style="transform-origin:-68px 12px"><g class="depart" transform="translate(-68 ' + (v.etiq === 'g' ? -36 : -2) + ')"><path d="M-36 -12H36L43 0L36 12H-36L-43 0Z" fill="#d2562b"/><text y="4.8" text-anchor="middle">Départ</text></g></g>' : '') +
                '</g>';
        });
        return s;
    }
    function construire() {
        var R = G.dRegions, s = '<defs>' + defs() + '</defs>';
        s += '<g id="dessin">' + baseDessin(EXT);
        s += '<g id="vagues">' + vagues() + '</g>' + voisinage(true);
        s += '<path d="' + G.dCoteMaroc + '" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" opacity=".92"/>';
        s += '<path d="' + G.dPresquile + '" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".92"/>';
        s += '<path d="' + G.dMaroc + '" fill="#f3c56d"/>';
        s += '<g clip-path="url(#clip-maroc)"><path d="' + R.plaines + '" fill="#c5d880"/><path d="' + R.oriental + '" fill="#e6d88c"/><path d="' + R.presahara + '" fill="#eeb158"/><path d="' + R.sahara + '" fill="#e8963a"/>' +
            '<path d="' + R.antiAtlas + '" fill="#c08a58"/><path d="' + R.hautAtlas + '" fill="#9a6a45"/><path d="' + R.rif + '" fill="#3d9a52"/><path d="' + R.moyenAtlas + '" fill="#3d9a52"/></g>';
        s += '<path d="' + G.dPresquile + '" fill="none" stroke="#e8963a" stroke-width="9" stroke-linecap="round"/>';
        s += '<path d="' + G.dCoteMaroc + '" fill="none" stroke="#6b4a2a" stroke-width="2.6" stroke-linejoin="round"/>';
        s += '<path d="' + G.dFrontiere + '" fill="none" stroke="#0b2f45" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round"/><path d="' + G.dFrontiere + '" fill="none" stroke="#fff1c7" stroke-width="3.4" stroke-dasharray="11 8" stroke-linejoin="round"/>';
        s += '<g id="decor">' + decorTerre() + '</g>';
        s += '</g>';
        s += '<g id="carto">' + habillageSatellite() + '</g>';
        s += '<g class="boussole" transform="translate(1508 1500)"><circle r="46" fill="#6f9fba" opacity=".9"/><circle r="38" fill="none" stroke="#dff1f6" stroke-width="2.4"/><path d="M0 -34L8 -8L34 0L8 8L0 34L-8 8L-34 0L-8 -8Z" fill="#0f3d57"/><path d="M0 -34L8 -8L0 0Z" fill="#d2562b"/><path d="M0 34L-8 8L0 0Z" fill="#e5752b"/><path d="M34 0L8 8L0 0ZM-34 0L-8 -8L0 0Z" fill="#f2c23e"/></g>';
        s += '<g id="mer">' + vieEnMer() + '</g>';
        s += '<g id="rail"><use class="rail-fond" href="#rail-chemin"/><use class="rail-trait" href="#rail-chemin"/>' +
            '<g id="train"><g><rect x="-13" y="-4.8" width="26" height="9.6" rx="4.8" fill="#fff" stroke="#1f4c85" stroke-width="1.2"/><path d="M7 -4.8h1.4a4.8 4.8 0 0 1 0 9.6H7Z" fill="#2f6db5"/><path d="M-7 -4.8h-1.4a4.8 4.8 0 0 0 0 9.6H-7Z" fill="#2f6db5"/><path d="M-6 0H6" stroke="#f2c23e" stroke-width="1.8"/></g>' +
            '<animateMotion id="train-va" dur="30s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1;0;0" keyTimes="0;0.4;0.5;0.9;1"><mpath href="#rail-chemin"/></animateMotion></g></g>';
        s += '<g id="routes">' + routes() + '</g><g id="cases">' + casesSVG() + '</g>';
        s += '<g id="etiquettes">' + etiquetteRegion(1330, 62, 'FORÊT DU RIF', '#2a8a44', [1322, 176]) + etiquetteRegion(1215, 518, 'HAUT ATLAS', '#8a5a36') +
            etiquetteRegion(742, 1006, 'SAHARA', '#d17a1c') + etiquetteRegion(392, 592, 'OCÉAN ATLANTIQUE', '#2a7da6') + '</g>';
        s += '<g id="villes">' + villesSVG() + '</g>';
        s += '<circle id="onde" r="22" fill="none" stroke="#fff" stroke-width="4" opacity="0"/>';
        s += '<g id="pions"></g>';
        s += '<g id="ciel"><g transform="translate(170 150)"><g class="rayons">';
        for (var k = 0; k < 12; k++)
            s += '<path d="M0 -50V-66" stroke="#f6b93b" stroke-width="7" stroke-linecap="round" transform="rotate(' + (k * 30) + ')"/>';
        s += '</g><circle r="40" fill="#f9c846"/><circle cx="-13" cy="-7" r="4.6" fill="#14324a"/><circle cx="13" cy="-7" r="4.6" fill="#14324a"/><path d="M-15 9Q0 23 15 9" fill="none" stroke="#14324a" stroke-width="4.6" stroke-linecap="round"/></g>' +
            '<g class="nuage n1" transform="translate(560 250) scale(1.25)">' + NUAGE + '</g><g class="nuage n2" transform="translate(240 760)">' + NUAGE + '</g><g class="nuage n3" transform="translate(900 1420) scale(1.1)">' + NUAGE + '</g></g>';
        svg.innerHTML = s;
        couchePions = svg.querySelector('#pions');
        onde = svg.querySelector('#onde');
    }
    function tJeu() { return vw > vh ? 46 : 40; }
    function borner(c) {
        var zmin = zEnsemble() * 0.82;
        c.z = Math.max(zmin, Math.min(2.6, c.z));
        c.x = Math.max(-150, Math.min(G.MONDE.w + 150, c.x));
        c.y = Math.max(-150, Math.min(G.MONDE.h + 150, c.y));
        c.t = Math.max(0, Math.min(56, c.t == null ? T_ENSEMBLE : c.t));
        return c;
    }
    function appliquer() {
        camera.style.transform = 'translate(' + (pivot.x - cam.x * cam.z).toFixed(2) + 'px,' + (pivot.y - cam.y * cam.z).toFixed(2) + 'px) scale(' + (cam.z / B).toFixed(5) + ')';
        if (Math.abs(cam.t - tiltPose) > 0.04) {
            tiltPose = cam.t;
            etire = 1 / Math.cos(rad(cam.t));
            monde.style.transform = 'rotateX(' + cam.t.toFixed(2) + 'deg)';
            camera.style.setProperty('--etire', etire.toFixed(3));
            scene.style.setProperty('--brume', Math.max(0, Math.min(1, (cam.t - 20) / 22)).toFixed(2));
        }
    }
    function boucle(t) {
        var dt = Math.min(60, t - dernier);
        dernier = t;
        var k = 1 - Math.exp(-dt / tau);
        cam.x += (cible.x - cam.x) * k;
        cam.y += (cible.y - cam.y) * k;
        cam.z += (cible.z - cam.z) * k;
        cam.t += (cible.t - cam.t) * k;
        if (Math.abs(cible.x - cam.x) < 0.3 && Math.abs(cible.y - cam.y) < 0.3 && Math.abs(cible.z - cam.z) < 0.0015 && Math.abs(cible.t - cam.t) < 0.08) {
            cam.x = cible.x;
            cam.y = cible.y;
            cam.z = cible.z;
            cam.t = cible.t;
            raf = 0;
        }
        else
            raf = requestAnimationFrame(boucle);
        appliquer();
    }
    function animer() { if (!raf) {
        dernier = performance.now();
        raf = requestAnimationFrame(boucle);
    } }
    function viser(x, y, z, o) {
        o = o || {};
        cible = borner({ x: x, y: y, z: z, t: o.t == null ? cible.t : o.t });
        tau = o.lent ? 420 : 240;
        if (o.immediat) {
            cam.x = cible.x;
            cam.y = cible.y;
            cam.z = cible.z;
            cam.t = cible.t;
            appliquer();
        }
        else
            animer();
    }
    function zEnsemble() {
        return Math.max(0.12, Math.min((vw - marges.g - marges.d) / G.CADRE.w, (vh - marges.h - marges.b) / G.CADRE.h) * 0.96);
    }
    function zJeu() { return Math.max(0.74, Math.min(1.3, Math.min(vw, vh) / 640)); }
    function vueEnsemble(o) {
        o = o || { lent: true };
        libre = false;
        surLibre(false);
        viser(G.CADRE.x + G.CADRE.w / 2, G.CADRE.y + G.CADRE.h / 2 + 30, zEnsemble(), { t: T_ENSEMBLE, lent: o.lent, immediat: o.immediat });
    }
    function viserCase(pas, o) {
        o = o || {};
        var c = G.cases[M.indexCase(pas)];
        libre = false;
        surLibre(false);
        viser(c.x, c.y - 8, o.z || zJeu(), { t: tJeu(), lent: o.lent, immediat: o.immediat });
    }
    function viserVille(id, o) {
        o = o || {};
        var q = G.ville(id);
        libre = false;
        surLibre(false);
        viser(q.x, q.y - 10, o.z || zJeu() * 1.1, { t: tJeu(), lent: o.lent !== false });
    }
    function taille() {
        var r = scene.getBoundingClientRect();
        vw = Math.max(1, r.width);
        vh = Math.max(1, r.height);
        pivot.x = vw / 2 + (marges.g - marges.d) / 2;
        pivot.y = vh / 2 + (marges.h - marges.b) / 2 + vh * 0.04;
        var o = pivot.x.toFixed(1) + 'px ' + pivot.y.toFixed(1) + 'px';
        scene.style.perspective = Math.round(Math.max(760, vh * 1.25)) + 'px';
        scene.style.perspectiveOrigin = o;
        monde.style.transformOrigin = o;
        borner(cible);
        borner(cam);
        appliquer();
    }
    function reglerMarges(m) { marges = { g: m.g || 0, d: m.d || 0, h: m.h || 0, b: m.b || 0 }; }
    function ecouter() {
        var doigts = {}, dernierEcart = 0, appui = null;
        function liberer() { if (!libre) {
            libre = true;
            surLibre(true);
        } }
        function zoomer(facteur, px, py) {
            var r = scene.getBoundingClientRect(), c = Math.cos(rad(cam.t));
            var ox = px - r.left - pivot.x, oy = (py - r.top - pivot.y) / c;
            var mx = cam.x + ox / cam.z, my = cam.y + oy / cam.z;
            var z = borner({ x: 0, y: 0, z: cam.z * facteur, t: cam.t }).z;
            cam.x = mx - ox / z;
            cam.y = my - oy / z;
            cam.z = z;
            borner(cam);
            cible = { x: cam.x, y: cam.y, z: cam.z, t: cam.t };
            appliquer();
        }
        scene.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0)
                return;
            doigts[e.pointerId] = { x: e.clientX, y: e.clientY };
            appui = Object.keys(doigts).length === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), cible: e.target } : null;
            try {
                scene.setPointerCapture(e.pointerId);
            }
            catch (err) { }
            scene.classList.add('saisi');
        });
        scene.addEventListener('pointermove', function (e) {
            var d = doigts[e.pointerId];
            if (!d)
                return;
            var ids = Object.keys(doigts);
            if (ids.length === 1) {
                var dx = e.clientX - d.x, dy = e.clientY - d.y;
                if (!libre && Math.abs(dx) + Math.abs(dy) < 5)
                    return;
                if (appui && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 8)
                    appui = null;
                liberer();
                cam.x -= dx / cam.z;
                cam.y -= dy / (cam.z * Math.cos(rad(cam.t)));
                borner(cam);
                cible = { x: cam.x, y: cam.y, z: cam.z, t: cam.t };
                appliquer();
                d.x = e.clientX;
                d.y = e.clientY;
            }
            else if (ids.length === 2) {
                appui = null;
                d.x = e.clientX;
                d.y = e.clientY;
                var a = doigts[ids[0]], b = doigts[ids[1]], ecart = Math.hypot(a.x - b.x, a.y - b.y);
                if (dernierEcart) {
                    liberer();
                    zoomer(ecart / dernierEcart, (a.x + b.x) / 2, (a.y + b.y) / 2);
                }
                dernierEcart = ecart;
            }
        });
        function fin(e) {
            if (!doigts[e.pointerId])
                return;
            delete doigts[e.pointerId];
            dernierEcart = 0;
            if (!Object.keys(doigts).length)
                scene.classList.remove('saisi');
            if (e.type === 'pointerup' && appui && performance.now() - appui.t < 600 && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) <= 8) {
                var v = appui.cible && appui.cible.closest ? appui.cible.closest('.ville') : null;
                if (v)
                    surVille(v.getAttribute('data-ville'));
            }
            appui = null;
        }
        scene.addEventListener('pointerup', fin);
        scene.addEventListener('pointercancel', fin);
        scene.addEventListener('wheel', function (e) {
            e.preventDefault();
            liberer();
            zoomer(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
        }, { passive: false });
    }
    function zoom(facteur) {
        libre = true;
        surLibre(true);
        cible = borner({ x: cible.x, y: cible.y, z: cible.z * facteur, t: cible.t });
        tau = 200;
        animer();
    }
    function creerPions(joueurs) {
        couchePions.innerHTML = joueurs.map(function (j, i) {
            var p = D.pion(j.pion);
            return '<g class="pion" data-i="' + i + '" style="--teinte:' + p.couleur + '"><ellipse class="pion-ombre" rx="14" ry="6"/><circle class="pion-halo" r="22"/>' +
                '<g class="pion-corps"><g class="debout"><g transform="translate(-14.4 -48) scale(.48)">' + A.pionDessin(p) + '</g></g></g></g>';
        }).join('');
        pions = [].slice.call(couchePions.querySelectorAll('.pion'));
        pions.forEach(function (el) { el._pos = { x: 0, y: 0 }; });
    }
    function poser(el, x, y, doux) {
        el._pos = { x: x, y: y };
        el.style.transition = doux ? 'transform .35s cubic-bezier(.3,1.4,.5,1)' : 'none';
        el.style.transform = 'translate(' + r1(x) + 'px,' + r1(y) + 'px)';
    }
    function ranger(etat, doux) {
        var groupes = {};
        etat.joueurs.forEach(function (j, i) { var k = M.indexCase(j.pas); (groupes[k] = groupes[k] || []).push(i); });
        Object.keys(groupes).forEach(function (k) {
            var c = G.cases[k], liste = groupes[k], n = liste.length;
            liste.forEach(function (i, r) {
                poser(pions[i], c.x + (r - (n - 1) / 2) * 17, c.y + 5 + (n > 1 ? (r % 2) * 5 : 0), doux);
            });
        });
        pions.slice().sort(function (a, b) { return a._pos.y - b._pos.y; }).forEach(function (el) { couchePions.appendChild(el); });
    }
    function actif(i) { pions.forEach(function (el, k) { el.classList.toggle('actif', k === i); }); }
    function saut(el, a, b, duree, hauteur, suivre) {
        return new Promise(function (ok) {
            var corps = el.querySelector('.pion-corps'), ombre = el.querySelector('.pion-ombre'), t0 = performance.now();
            el.style.transition = 'none';
            (function pas(t) {
                var u = Math.min(1, (t - t0) / duree), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
                var x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e, h = 4 * hauteur * u * (1 - u);
                el.style.transform = 'translate(' + r1(x) + 'px,' + r1(y) + 'px)';
                corps.style.transform = 'translateY(' + r1(-h * etire) + 'px)';
                ombre.style.transform = 'scale(' + r1(1 - h / 90) + ')';
                if (suivre && !libre)
                    viser(x, y - 8, cible.z);
                if (u < 1)
                    requestAnimationFrame(pas);
                else {
                    el._pos = { x: b.x, y: b.y };
                    corps.style.transform = '';
                    ombre.style.transform = '';
                    ok();
                }
            })(t0);
        });
    }
    function deplacerPion(i, chemin, o) {
        o = o || {};
        var el = pions[i];
        couchePions.appendChild(el);
        el.classList.add('en-marche');
        if (!libre)
            viser(el._pos.x, el._pos.y - 8, zJeu(), { t: tJeu() });
        var suite = Promise.resolve();
        chemin.forEach(function (pas) {
            suite = suite.then(function () {
                var c = G.cases[M.indexCase(pas)], a = el._pos, b = { x: c.x, y: c.y + 5 };
                var dist = Math.hypot(b.x - a.x, b.y - a.y);
                return saut(el, a, b, Math.max(250, Math.min(560, 170 + dist * 1.5)), Math.min(46, 16 + dist * 0.16), true).then(function () {
                    if (o.surPas)
                        o.surPas(c, pas);
                });
            });
        });
        return suite.then(function () { el.classList.remove('en-marche'); });
    }
    function flash(pas, couleur) {
        var c = G.cases[M.indexCase(pas)];
        onde.setAttribute('cx', r1(c.x));
        onde.setAttribute('cy', r1(c.y));
        onde.setAttribute('stroke', couleur || '#fff');
        onde.classList.remove('onde');
        void onde.getBoundingClientRect();
        onde.classList.add('onde');
    }
    function montrerVille(id) {
        [].forEach.call(svg.querySelectorAll('.ville'), function (v) { v.classList.toggle('choisie', v.getAttribute('data-ville') === id); });
    }
    function lumiere(t) {
        var r = document.documentElement.style;
        var matin = Math.max(0, 1 - t / 0.42), soir = Math.max(0, (t - 0.55) / 0.45), zenith = Math.max(0, 1 - Math.abs(t - 0.5) / 0.3);
        r.setProperty('--matin', matin.toFixed(3));
        r.setProperty('--zenith', zenith.toFixed(3));
        r.setProperty('--soir', soir.toFixed(3));
        r.setProperty('--ombre-x', ((t - 0.5) * 22).toFixed(1) + 'px');
        r.setProperty('--ombre-l', (1 + Math.abs(t - 0.5) * 1.3).toFixed(2));
    }
    function moment(t) { return t < 0.34 ? 'Matin' : t < 0.67 ? 'Midi' : 'Fin d’après-midi'; }
    function lancerTrain() {
        var tr = svg.querySelector('#train');
        if (!tr)
            return;
        tr.classList.remove('express');
        void tr.getBoundingClientRect();
        tr.classList.add('express');
    }
    function definirStyle(nom) {
        style = nom === 'dessin' ? 'dessin' : 'sat';
        scene.classList.toggle('sat', style === 'sat');
        scene.classList.toggle('dessin', style === 'dessin');
        if (style === 'dessin' && fond && !fondFait) {
            fondFait = true;
            fond.innerHTML = baseDessin(LOIN) + voisinage(false);
        }
        document.body.classList.toggle('carte-sat', style === 'sat');
        if (style === 'sat' && !imagesChargees) {
            imagesChargees = true;
            var I = TDM.IMG || {};
            sat.src = I.satellite || '';
            if (I.lointain)
                lointain.style.backgroundImage = 'url("' + I.lointain + '")';
        }
        try {
            window.localStorage.setItem('tour-du-maroc:carte', style);
        }
        catch (e) { }
    }
    function init(o) {
        o = o || {};
        scene = document.getElementById('scene');
        monde = document.getElementById('monde3d');
        camera = document.getElementById('camera');
        svg = document.getElementById('plateau');
        sat = document.getElementById('sat');
        lointain = document.getElementById('lointain');
        fond = document.getElementById('fond');
        surLibre = o.surLibre || surLibre;
        surVille = o.surVille || surVille;
        var dpr = window.devicePixelRatio || 1, Bf = Math.max(0.5, Math.min(1.4, 1.4 / dpr));
        B = Math.max(0.5, Math.min(1.4, 2.1 / dpr));
        svg.setAttribute('viewBox', EXT.x + ' ' + EXT.y + ' ' + EXT.w + ' ' + EXT.h);
        svg.style.cssText = 'left:' + EXT.x * B + 'px;top:' + EXT.y * B + 'px;width:' + EXT.w * B + 'px;height:' + EXT.h * B + 'px';
        sat.style.cssText = 'left:0;top:0;width:' + G.MONDE.w * B + 'px;height:' + G.MONDE.h * B + 'px';
        lointain.style.cssText = 'left:' + LOIN.x * B + 'px;top:' + LOIN.y * B + 'px;width:' + LOIN.pw + 'px;height:' + LOIN.ph + 'px;transform:scale(' + (LOIN.w * B / LOIN.pw).toFixed(4) + ',' + (LOIN.h * B / LOIN.ph).toFixed(4) + ')';
        if (fond) {
            fond.setAttribute('viewBox', LOIN.x + ' ' + LOIN.y + ' ' + LOIN.w + ' ' + LOIN.h);
            fond.style.cssText = 'left:' + LOIN.x * B + 'px;top:' + LOIN.y * B + 'px;width:' + r1(LOIN.w * Bf / 2) + 'px;height:' + r1(LOIN.h * Bf / 2) + 'px;transform:scale(' + (2 * B / Bf).toFixed(4) + ')';
        }
        construire();
        ecouter();
        var memo = null;
        try {
            memo = window.localStorage.getItem('tour-du-maroc:carte');
        }
        catch (e) { }
        definirStyle(o.style || memo || 'sat');
        taille();
        lumiere(0);
        window.addEventListener('resize', function () { taille(); if (!libre) {
            cible = borner(cible);
            animer();
        } });
    }
    TDM.plateau = {
        init: init, reconstruire: construire, taille: taille, marges: reglerMarges, vueEnsemble: vueEnsemble, viserCase: viserCase, viserVille: viserVille, viser: viser,
        zoom: zoom, zJeu: zJeu, estLibre: function () { return libre; },
        creerPions: creerPions, ranger: ranger, actif: actif, deplacerPion: deplacerPion, flash: flash, montrerVille: montrerVille,
        lumiere: lumiere, moment: moment, lancerTrain: lancerTrain,
        style: definirStyle, styleActuel: function () { return style; }
    };
})();
