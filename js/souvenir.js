(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var D = TDM.donnees, G = TDM.geo, A = TDM.art, M = TDM.moteur;
    var L = 1800, H = 1200;
    var ENCRE = '#14324a';
    function texte(x, y, t, taille, o) {
        o = o || {};
        return '<text x="' + x + '" y="' + y + '" font-family="' + (o.titre ? "'Young Serif',Georgia,serif" : A.POLICE) + '" font-size="' + taille + '"' +
            (o.gras ? ' font-weight="700"' : '') + ' fill="' + (o.fill || ENCRE) + '"' + (o.ancre ? ' text-anchor="' + o.ancre + '"' : '') +
            (o.esp ? ' letter-spacing="' + o.esp + '"' : '') + (o.extra || '') + '>' + A.esc(t) + '</text>';
    }
    function carteDuVoyage(joueur) {
        var k = 0.497, s = '', R = G.dRegions;
        s += '<g transform="translate(' + (74 - 110 * k) + ' ' + (318 - 40 * k) + ') scale(' + k + ')">';
        s += '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + G.dCote + '" stroke="#a9dbe8" stroke-width="270"/><path d="' + G.dCote + '" stroke="#8accdf" stroke-width="180"/><path d="' + G.dCote + '" stroke="#66b6d2" stroke-width="104"/><path d="' + G.dCote + '" stroke="#4aa3c6" stroke-width="42"/></g>';
        s += '<path d="' + G.dTerres + '" fill="#0f3d57"/><path d="' + G.dCoteMaroc + '" fill="none" stroke="#fff" stroke-width="10"/><path d="' + G.dMaroc + '" fill="#f3c56d"/>';
        s += '<g clip-path="url(#cp-maroc)"><path d="' + R.plaines + '" fill="#c5d880"/><path d="' + R.oriental + '" fill="#e6d88c"/><path d="' + R.presahara + '" fill="#eeb158"/><path d="' + R.sahara + '" fill="#e8963a"/>' +
            '<path d="' + R.antiAtlas + '" fill="#c08a58"/><path d="' + R.hautAtlas + '" fill="#9a6a45"/><path d="' + R.rif + '" fill="#3d9a52"/><path d="' + R.moyenAtlas + '" fill="#3d9a52"/></g>';
        s += '<path d="' + G.dPresquile + '" fill="none" stroke="#e8963a" stroke-width="9" stroke-linecap="round"/>';
        s += '<path d="' + G.dFrontiere + '" fill="none" stroke="#fff1c7" stroke-width="5" stroke-dasharray="14 10"/>';
        G.trajets.forEach(function (t) {
            s += '<path d="' + t.d + '" fill="none" stroke="' + (t.mer ? '#2c7ea6' : '#6b4226') + '" stroke-width="11" stroke-linecap="round"' + (t.mer ? ' opacity=".6"' : '') + '/>' +
                '<path d="' + t.d + '" fill="none" stroke="#fff6e3" stroke-width="4.4" stroke-dasharray=".1 13" stroke-linecap="round"/>';
        });
        D.TRAJETS.forEach(function (tr) {
            var id = tr.de, v = D.VILLES[id], q = G.ville(id), vue = joueur.tampons.indexOf(id) >= 0;
            var cote = v.etiq === 'd' && q.x > 1450 ? 'h' : v.etiq;
            var ax = cote === 'g' ? -44 : cote === 'd' ? 44 : 0, ay = cote === 'h' ? -46 : cote === 'b' ? 68 : 12;
            var ancre = cote === 'g' ? 'end' : cote === 'd' ? 'start' : 'middle';
            s += '<g transform="translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')">' +
                (vue ? '<circle r="32" fill="#fff6e3" stroke="#d2562b" stroke-width="6"/>' + A.etoileVille(0, 0, 22)
                    : '<circle r="15" fill="#fff6e3" stroke="#b8905c" stroke-width="6"/>') +
                '<text x="' + ax + '" y="' + ay + '" font-family="' + A.POLICE + '" font-weight="700" font-size="' + (vue ? 36 : 30) + '" text-anchor="' + ancre + '" fill="' + ENCRE + '" stroke="#fff6e3" stroke-width="9" stroke-linejoin="round" paint-order="stroke"' + (vue ? '' : ' opacity=".7"') + '>' + A.esc(v.nom) + '</text></g>';
        });
        return s + '</g>';
    }
    function svg(etat, i) {
        var j = etat.joueurs[i], p = D.pion(j.pion), sc = M.score(etat, i), gagne = etat.vainqueurs.indexOf(i) >= 0, enfants = etat.mode === 'enfants';
        var date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        var nom = j.nom, tailleNom = nom.length <= 7 ? 112 : nom.length <= 10 ? 90 : 72;
        var o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + L + '" height="' + H + '" viewBox="0 0 ' + L + ' ' + H + '">';
        o += '<defs><style>' + (TDM.policesCSS || '') + '</style>' + A.friseMotif('cp-frise') +
            '<filter id="cp-encre" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="2.4" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".04 .06" numOctaves="3" seed="11" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.2 2.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>' +
            '<clipPath id="cp-cadre"><rect x="74" y="74" width="760" height="1052" rx="26"/></clipPath><clipPath id="cp-maroc"><path d="' + G.dMaroc + '"/></clipPath></defs>';
        o += '<rect width="' + L + '" height="' + H + '" fill="url(#cp-frise)"/><rect x="36" y="36" width="' + (L - 72) + '" height="' + (H - 72) + '" rx="16" fill="#fff6e3"/>';
        o += '<g clip-path="url(#cp-cadre)"><rect x="74" y="74" width="760" height="1052" fill="#c3e8f0"/>' + carteDuVoyage(j) +
            A.voilierDessin(170, 560, 2.3) + '<path d="M132 590q9 -9 18 0t18 0t18 0t18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>';
        o += '<path d="M112 168L150 104H758L796 168L758 232H150Z" fill="#d2562b"/><path d="M128 168L158 116H750L780 168L750 220H158Z" fill="none" stroke="#f2c23e" stroke-width="3"/>';
        o += texte(454, 192, 'Tour du Maroc', 70, { titre: true, fill: '#fff6e3', ancre: 'middle' });
        o += texte(884, 150, 'Diplôme d’explorateur', 54, { titre: true });
        o += texte(884, 204, 'décerné à', 30, { fill: '#5a6f7d' });
        o += '<g transform="translate(884 262) scale(2.25)">' + A.pionDessin(p) + '</g>';
        o += texte(1044, 388, nom, tailleNom, { titre: true, fill: p.fonce });
        var l1, l2;
        if (enfants) {
            l1 = gagne ? 'qui a réuni les trois couleurs' : 'qui a exploré le Maroc';
            l2 = gagne ? 'de la nature marocaine' : 'et récolté ' + sc.cartes + (sc.cartes > 1 ? ' cartes' : ' carte');
        }
        else {
            l1 = j.arrive ? 'qui a bouclé le Tour du Maroc' : 'qui a parcouru le Maroc';
            l2 = 'avec ' + sc.total + (sc.total > 1 ? ' points' : ' point');
        }
        o += texte(1046, 446, l1, 31) + texte(1046, 490, l2, 34, { gras: true });
        if (gagne)
            o += '<g transform="translate(1046 516)"><rect width="' + (etat.vainqueurs.length > 1 ? 318 : 356) + '" height="48" rx="24" fill="#f2c23e"/><path d="' + A.rayonsD(28, 24, 13, 5.5, 8) + '" fill="#a53d1b"/>' +
                texte(50, 33, etat.vainqueurs.length > 1 ? 'Vainqueur à égalité' : 'Vainqueur de la partie', 25, { gras: true, fill: '#7a2c12' }) + '</g>';
        o += '<g transform="translate(1560 78)"><rect width="164" height="196" fill="#fff" stroke="#d9c8a0" stroke-width="3" stroke-dasharray=".1 9" stroke-linecap="round"/><rect x="10" y="10" width="144" height="176" fill="' + p.clair + '" opacity=".4"/>' +
            '<svg x="18" y="14" width="128" height="128" viewBox="8 2 44 44">' + A.pionDessin(p) + '</svg>' + texte(82, 172, 'MAROC', 22, { gras: true, ancre: 'middle', esp: 4 }) + '</g>';
        o += '<g transform="translate(1552 248) rotate(-13)" fill="none" stroke="' + ENCRE + '" opacity=".5"><circle r="58" stroke-width="4"/><circle r="48" stroke-width="2"/>' +
            '<path d="M64 -22q13 -9 26 0t26 0t26 0M64 0q13 -9 26 0t26 0t26 0M64 22q13 -9 26 0t26 0t26 0" stroke-width="3"/></g>';
        o += '<g transform="translate(1552 248) rotate(-13)" opacity=".62">' + texte(0, -14, 'TOUR DU', 15, { gras: true, ancre: 'middle', esp: 2 }) + texte(0, 6, 'MAROC', 17, { gras: true, ancre: 'middle', esp: 2 }) +
            texte(0, 27, new Date().toLocaleDateString('fr-FR'), 13, { ancre: 'middle' }) + '</g>';
        var compteurs = enfants
            ? [[sc.cartes, sc.cartes > 1 ? 'cartes' : 'carte', '#3f9c4b'], [sc.tampons, sc.tampons > 1 ? 'tampons' : 'tampon', '#d2562b'], [j.defis, j.defis > 1 ? 'défis réussis' : 'défi réussi', '#7b4bb7']]
            : [[sc.cartes, sc.cartes > 1 ? 'cartes' : 'carte', '#3f9c4b'], [sc.tampons, sc.tampons > 1 ? 'tampons' : 'tampon', '#d2562b'], [sc.bonus, sc.bonus > 1 ? 'points bonus' : 'point bonus', '#7b4bb7']];
        compteurs.forEach(function (c, n) {
            var x = 884 + n * 282;
            o += '<g transform="translate(' + x + ' 604)"><rect width="262" height="104" rx="20" fill="#fff" stroke="#ecd9b2" stroke-width="2.5"/><circle cx="52" cy="52" r="36" fill="' + c[2] + '"/>' +
                texte(52, 72, String(c[0]), 54, { titre: true, fill: '#fff', ancre: 'middle' }) + texte(104, 61, c[1], c[1].length > 9 ? 23 : 27, { gras: true }) + '</g>';
        });
        o += texte(884, 764, 'Carnet de voyage', 28, { gras: true }) + '<path d="M1116 755H1722" stroke="#e0cca3" stroke-width="3" stroke-dasharray=".1 10" stroke-linecap="round"/>';
        var serre = D.TRAJETS.length > 12, col = serre ? 8 : 6, ech = serre ? 0.46 : 0.66;
        D.TRAJETS.forEach(function (tr, n) {
            var id = tr.de, v = D.VILLES[id], cx = 883.5 + 423 / col + (n % col) * 846 / col, cy = (serre ? 834 : 856) + Math.floor(n / col) * (serre ? 97 : 146);
            if (j.tampons.indexOf(id) >= 0) {
                o += '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + v.angle + ') scale(' + ech + ') translate(-100 -100)" color="' + v.encre + '" filter="url(#cp-encre)">' + A.tamponDessin(id, 'cpt' + n) + '</g>';
            }
            else {
                o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (serre ? 37 : 52) + '" fill="none" stroke="#dcc79c" stroke-width="3" stroke-dasharray=".1 9" stroke-linecap="round"/>' + texte(cx, cy + (serre ? 5 : 7), v.nom, serre ? (v.nom.length > 8 ? 11 : 14) : 19, { ancre: 'middle', fill: '#c2ab7c' });
            }
        });
        o += texte(1722, 1112, 'Le ' + date, 26, { ancre: 'end', fill: '#5a6f7d' });
        return o + '</svg>';
    }
    function enURL(svgTexte) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgTexte); }
    function canevas(svgTexte) {
        return new Promise(function (ok, erreur) {
            var img = new Image();
            img.onload = function () {
                setTimeout(function () {
                    try {
                        var cv = document.createElement('canvas');
                        cv.width = L;
                        cv.height = H;
                        var c = cv.getContext('2d');
                        c.fillStyle = '#fff6e3';
                        c.fillRect(0, 0, L, H);
                        c.drawImage(img, 0, 0, L, H);
                        ok(cv);
                    }
                    catch (e) {
                        erreur(e);
                    }
                }, 140);
            };
            img.onerror = function () { erreur(new Error('image')); };
            img.src = enURL(svgTexte);
        });
    }
    function png(svgTexte) {
        return canevas(svgTexte).then(function (cv) {
            return new Promise(function (ok, erreur) { cv.toBlob(function (b) { if (b)
                ok(b);
            else
                erreur(new Error('png')); }, 'image/png'); });
        });
    }
    function pdf(svgTexte) {
        return canevas(svgTexte).then(function (cv) {
            var b64 = cv.toDataURL('image/jpeg', 0.93).split(',')[1], bin = atob(b64), jpg = new Uint8Array(bin.length);
            for (var k = 0; k < bin.length; k++)
                jpg[k] = bin.charCodeAt(k);
            var PW = 425.2, PH = 283.46, morceaux = [], position = 0, reperes = [];
            function ecrire(x) {
                var octets;
                if (typeof x === 'string') {
                    octets = new Uint8Array(x.length);
                    for (var n = 0; n < x.length; n++)
                        octets[n] = x.charCodeAt(n) & 255;
                }
                else
                    octets = x;
                morceaux.push(octets);
                position += octets.length;
            }
            function objet(n, contenu) { reperes[n] = position; ecrire(n + ' 0 obj\n' + contenu + '\nendobj\n'); }
            ecrire('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
            objet(1, '<< /Type /Catalog /Pages 2 0 R >>');
            objet(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
            objet(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
            reperes[4] = position;
            ecrire('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + L + ' /Height ' + H + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
            ecrire(jpg);
            ecrire('\nendstream\nendobj\n');
            var flux = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q';
            objet(5, '<< /Length ' + flux.length + ' >>\nstream\n' + flux + '\nendstream');
            objet(6, '<< /Title (Tour du Maroc - carte postale) /Producer (Tour du Maroc) >>');
            var debutTable = position, table = 'xref\n0 7\n0000000000 65535 f \n';
            for (var n = 1; n <= 6; n++)
                table += ('0000000000' + reperes[n]).slice(-10) + ' 00000 n \n';
            ecrire(table + 'trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n' + debutTable + '\n%%EOF\n');
            return new Blob(morceaux, { type: 'application/pdf' });
        });
    }
    function telecharger(blob, nomFichier) {
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url;
        a.download = nomFichier;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    function nomFichier(joueur, ext) {
        var base = joueur.nom.normalize ? joueur.nom.normalize('NFD').replace(/[̀-ͯ]/g, '') : joueur.nom;
        return 'Tour du Maroc - ' + (base.replace(/[^A-Za-z0-9 _-]/g, '').trim() || 'explorateur') + '.' + ext;
    }
    TDM.souvenir = { svg: svg, enURL: enURL, png: png, pdf: pdf, telecharger: telecharger, nomFichier: nomFichier };
})();
