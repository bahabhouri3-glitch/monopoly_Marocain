(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var D = TDM.donnees;
    var MONDE = { w: 1700, h: 1720 };
    function proj(lon, lat) { return [(lon + 19) * 90, (36.9 - lat) * 100]; }
    function P(p) { return proj(p[0], p[1]); }
    function r1(v) { return Math.round(v * 10) / 10; }
    function segments(pts, ferme, tension) {
        var n = pts.length, t = (tension == null ? 1 : tension) / 6, segs = [];
        function at(i) { return ferme ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; }
        var m = ferme ? n : n - 1;
        for (var i = 0; i < m; i++) {
            var a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
            segs.push({
                p0: b,
                c1: [b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t],
                c2: [c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t],
                p1: c
            });
        }
        return segs;
    }
    function dSegments(segs, sansDepart) {
        if (!segs.length)
            return '';
        var d = sansDepart ? '' : 'M' + r1(segs[0].p0[0]) + ' ' + r1(segs[0].p0[1]);
        segs.forEach(function (s) {
            d += 'C' + r1(s.c1[0]) + ' ' + r1(s.c1[1]) + ' ' + r1(s.c2[0]) + ' ' + r1(s.c2[1]) + ' ' + r1(s.p1[0]) + ' ' + r1(s.p1[1]);
        });
        return d;
    }
    function pointSur(s, u) {
        var v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
        return [a * s.p0[0] + b * s.c1[0] + c * s.c2[0] + d * s.p1[0], a * s.p0[1] + b * s.c1[1] + c * s.c2[1] + d * s.p1[1]];
    }
    function polyligne(segs, pas) {
        var pts = [segs[0].p0];
        segs.forEach(function (s) { for (var k = 1; k <= pas; k++)
            pts.push(pointSur(s, k / pas)); });
        return pts;
    }
    function dLisse(ptsLonLat, ferme, tension) {
        return dSegments(segments(ptsLonLat.map(P), ferme, tension)) + (ferme ? 'Z' : '');
    }
    function dDroit(ptsLonLat, ferme) {
        return ptsLonLat.map(function (p, i) { var q = P(p); return (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join('') + (ferme ? 'Z' : '');
    }
    var COTE_SUD = [[-13.3, 9.2], [-14.9, 10.8], [-16.7, 12.4], [-16.85, 13.6], [-17.45, 14.7], [-16.55, 16.0], [-16.05, 17.9], [-16.2, 18.4], [-16.35, 19.6], [-16.8, 20.5]];
    var ATLANTIQUE = [
        [-17.02, 21.33], [-16.85, 21.95], [-16.45, 22.55], [-16.2, 23.0], [-15.85, 23.45], [-15.74, 23.9],
        [-15.5, 24.5], [-15.05, 25.0], [-14.85, 25.5], [-14.55, 26.0], [-14.38, 26.2], [-14.0, 26.5],
        [-13.6, 26.95], [-13.42, 27.12], [-13.2, 27.6], [-12.95, 27.93], [-12.4, 28.02], [-11.8, 28.22],
        [-11.35, 28.5], [-10.95, 28.72], [-10.5, 29.0], [-10.2, 29.35], [-9.95, 29.7], [-9.72, 30.1],
        [-9.62, 30.4], [-9.88, 30.63], [-9.84, 31.05], [-9.78, 31.5], [-9.55, 31.95], [-9.3, 32.3],
        [-9.28, 32.56], [-8.95, 32.85], [-8.52, 33.25], [-8.0, 33.45], [-7.62, 33.61], [-7.2, 33.8],
        [-6.84, 34.03], [-6.62, 34.3], [-6.35, 34.75], [-6.15, 35.2], [-6.03, 35.5], [-5.93, 35.79]
    ];
    var MEDITERRANEE = [
        [-5.75, 35.83], [-5.45, 35.92], [-5.3, 35.86], [-5.28, 35.6], [-5.1, 35.42], [-4.7, 35.22],
        [-4.3, 35.18], [-3.92, 35.25], [-3.5, 35.22], [-3.1, 35.3], [-2.95, 35.44], [-2.88, 35.2],
        [-2.5, 35.12], [-2.21, 35.09]
    ];
    var COTE_EST = [[-1.85, 35.1], [-1.3, 35.32], [-0.75, 35.75], [0.3, 35.95], [2.0, 36.5], [5.0, 37.2], [6.4, 37.08], [7.8, 36.95], [9.85, 37.3], [11.0, 37.05], [10.55, 36.4], [10.75, 35.75], [11.05, 35.2], [10.1, 34.3], [10.95, 33.6], [12.3, 32.9]];
    var FRONTIERE = [
        [-2.21, 35.09], [-1.8, 34.75], [-1.72, 34.45], [-1.7, 34.2], [-1.66, 33.7], [-1.55, 33.2],
        [-1.3, 32.6], [-1.22, 32.15], [-1.9, 32.08], [-2.85, 31.85], [-3.6, 31.68], [-3.68, 31.2],
        [-3.72, 30.9], [-4.2, 30.62], [-4.9, 30.3], [-5.5, 29.9], [-5.75, 29.62], [-6.5, 29.58],
        [-7.1, 29.62], [-7.62, 29.39], [-8.05, 29.1], [-8.38, 28.92], [-8.67, 28.71], [-8.67, 27.67],
        [-8.67, 26.0], [-12.0, 26.0], [-12.0, 23.45], [-13.0, 22.95], [-13.0, 21.33], [-17.02, 21.33]
    ];
    var PRESQUILE_DAKHLA = [[-15.76, 23.96], [-15.86, 23.82], [-15.99, 23.62]];
    var coteEtendue = COTE_SUD.concat(ATLANTIQUE, MEDITERRANEE, COTE_EST).map(P);
    var segsCote = segments(coteEtendue, false, 0.9);
    var iDebut = COTE_SUD.length;
    var iFin = COTE_SUD.length + ATLANTIQUE.length + MEDITERRANEE.length - 1;
    var segsMaroc = segsCote.slice(iDebut, iFin);
    var frontierePts = FRONTIERE.map(P);
    var dCote = dSegments(segsCote);
    var dCoteMaroc = dSegments(segsMaroc);
    var dFrontiere = frontierePts.map(function (q, i) { return (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join('');
    var dMaroc = dCoteMaroc + frontierePts.slice(1).map(function (q) { return 'L' + r1(q[0]) + ' ' + r1(q[1]); }).join('') + 'Z';
    var dTerres = dCote + 'L4200 -400L4200 4200L' + r1(coteEtendue[0][0]) + ' 4200Z';
    var polyTerres = polyligne(segsCote, 6).concat([[4200, -400], [4200, 4200], [coteEtendue[0][0], 4200]]);
    function dansPoly(x, y, poly) {
        var dedans = false;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi)
                dedans = !dedans;
        }
        return dedans;
    }
    var NORD = 0.22;
    function eu(p) { return [p[0], p[1] + NORD]; }
    var COTE_EUROPE = [
        [-4.9, 49.6], [-4.75, 48.4], [-4.5, 47.85], [-2.8, 47.45], [-2.1, 47.1], [-1.2, 46.15], [-1.15, 45.6], [-1.25, 44.65], [-1.5, 43.52], [-1.8, 43.38],
        [-2.95, 43.42], [-3.8, 43.48], [-5.7, 43.56], [-7.05, 43.56], [-7.7, 43.78], [-8.4, 43.38], [-9.2, 43.15], [-9.27, 42.9], [-8.88, 42.2], [-8.87, 41.87],
        [-8.7, 41.15], [-8.76, 40.64], [-8.9, 40.15], [-9.08, 39.6], [-9.38, 39.36], [-9.5, 38.78], [-9.22, 38.66], [-9.22, 38.41], [-8.8, 38.47], [-8.82, 38.15],
        [-8.88, 37.95], [-8.8, 37.5], [-8.92, 37.2], [-8.99, 37.02], [-8.67, 37.09], [-8.2, 37.08], [-7.9, 36.97], [-7.42, 37.17], [-6.95, 37.18], [-6.45, 36.9],
        [-6.36, 36.75], [-6.3, 36.52], [-6.03, 36.18], [-5.61, 36.0], [-5.34, 36.12], [-5.1, 36.43], [-4.62, 36.54], [-4.42, 36.72], [-3.87, 36.75], [-3.5, 36.72],
        [-2.93, 36.75], [-2.46, 36.84], [-2.19, 36.72], [-1.83, 37.22], [-1.2, 37.57], [-0.72, 37.63], [-0.65, 38.0], [-0.47, 38.35], [0.22, 38.75], [-0.15, 39.0],
        [-0.32, 39.47], [-0.03, 39.98], [0.87, 40.72], [1.25, 41.1], [2.2, 41.38], [3.2, 41.9], [3.1, 42.45], [3.02, 43.1], [3.5, 43.28], [4.1, 43.55],
        [4.85, 43.35], [5.37, 43.3], [6.6, 43.2], [7.4, 43.75], [8.9, 44.4], [10.3, 43.6], [12.3, 41.6], [13.6, 41.0]
    ].map(eu);
    var segsEurope = segments(COTE_EUROPE.map(P), false, 0.9);
    var coinsEurope = [P([13.6, 53]), P([-4.9, 53])];
    var dCoteEurope = dSegments(segsEurope);
    var dEurope = dCoteEurope + coinsEurope.map(function (q) { return 'L' + r1(q[0]) + ' ' + r1(q[1]); }).join('') + 'Z';
    var polyEurope = polyligne(segsEurope, 5).concat(coinsEurope);
    var ILES = [
        { id: 'lanzarote', pts: [[-14.1, 28.86], [-13.95, 29.2], [-13.65, 29.22], [-13.68, 28.95]] },
        { id: 'fuerteventura', pts: [[-14.7, 28.06], [-14.4, 28.2], [-14.22, 28.72], [-14.03, 28.72], [-14.06, 28.3], [-14.45, 28.05]] },
        { id: 'grande-canarie', pts: [[-15.82, 28.0], [-15.6, 28.17], [-15.37, 28.0], [-15.42, 27.78], [-15.68, 27.75]] },
        { id: 'tenerife', pts: [[-16.92, 28.35], [-16.5, 28.42], [-16.12, 28.57], [-16.42, 28.1], [-16.67, 28.0]] },
        { id: 'gomera', pts: [[-17.33, 28.13], [-17.22, 28.2], [-17.1, 28.1], [-17.24, 28.03]] },
        { id: 'palma', pts: [[-17.98, 28.75], [-17.85, 28.85], [-17.73, 28.72], [-17.84, 28.47]] },
        { id: 'hierro', pts: [[-18.15, 27.76], [-18.0, 27.84], [-17.9, 27.72], [-18.04, 27.66]] },
        { id: 'madere', pts: [[-17.25, 32.82], [-16.9, 32.87], [-16.68, 32.75], [-16.95, 32.63]] },
        { id: 'porto-santo', pts: [[-16.4, 33.1], [-16.3, 33.08], [-16.33, 33.02]] },
        { id: 'ibiza', pts: [[1.2, 38.95], [1.6, 39.1], [1.55, 38.85]].map(eu) },
        { id: 'majorque', pts: [[2.35, 39.55], [3.1, 39.95], [3.45, 39.7], [3.05, 39.3], [2.6, 39.4]].map(eu) },
        { id: 'minorque', pts: [[3.8, 40.05], [4.3, 39.95], [4.1, 39.85]].map(eu) },
        { id: 'corse', pts: [[8.6, 42.4], [9.4, 43.0], [9.55, 42.1], [9.2, 41.4], [8.8, 41.6]].map(eu) },
        { id: 'sardaigne', pts: [[8.2, 40.9], [9.6, 41.2], [9.7, 39.9], [9.5, 39.1], [8.5, 38.9], [8.4, 39.9]].map(eu) }
    ];
    ILES.forEach(function (ile) {
        var q = ile.pts.map(P), cx = 0, cy = 0, rayon = 0;
        q.forEach(function (v) { cx += v[0] / q.length; cy += v[1] / q.length; });
        q.forEach(function (v) { rayon = Math.max(rayon, Math.hypot(v[0] - cx, v[1] - cy)); });
        ile.d = dLisse(ile.pts, true, 1);
        ile.x = cx;
        ile.y = cy;
        ile.r = rayon;
    });
    var dIles = ILES.map(function (ile) { return ile.d; }).join('');
    var FRONTIERE_IBERIE = [[-7.41, 37.18], [-7.52, 37.53], [-7.26, 37.98], [-7.0, 38.2], [-7.33, 38.44], [-7.1, 38.83], [-7.03, 39.1], [-7.53, 39.66], [-7.0, 39.7], [-6.87, 40.0], [-6.8, 40.35],
        [-6.82, 40.85], [-6.93, 41.03], [-6.5, 41.3], [-6.2, 41.57], [-6.55, 41.94], [-7.2, 41.88], [-8.08, 41.8], [-8.2, 42.14], [-8.87, 41.87]].map(eu);
    var PYRENEES = [[-1.78, 43.37], [-0.7, 42.9], [0.7, 42.75], [1.75, 42.55], [3.17, 42.43]].map(eu);
    var ZONES = {
        portugal: FRONTIERE_IBERIE.concat([[-11, 42.2], [-11, 36.4], [-7.41, 36.4]].map(eu)),
        france: PYRENEES.concat([[5, 42.0], [7.6, 43.0], [7.5, 43.9], [6.9, 44.9], [6.9, 46.2], [8.2, 48.9], [8.2, 53], [-8, 53], [-8, 44.2]].map(eu)),
        andalousie: [[-6.9, 37.25], [-6.2, 37.0], [-5.4, 37.3], [-4.4, 37.75], [-3.3, 38.0], [-3.4, 38.25], [-4.8, 38.0], [-6.0, 37.75], [-6.9, 37.6]].map(eu),
        betique: [[-5.5, 36.75], [-4.5, 36.95], [-3.4, 37.0], [-2.5, 37.15], [-2.3, 37.45], [-3.4, 37.3], [-4.6, 37.2], [-5.5, 37.0]].map(eu),
        mauritanie: [[-18.5, 21.33], [-13.0, 21.33], [-13.0, 22.95], [-12.0, 23.45], [-12.0, 26.0], [-8.67, 26.0], [-8.67, 27.29], [-4.83, 25.0], [-5.6, 15.5], [-9.3, 15.5], [-10.9, 15.1], [-12.2, 14.8], [-13.4, 16.1], [-14.3, 16.6], [-15.5, 16.55], [-16.5, 16.05], [-18.5, 16.05]],
        mali: [[-4.83, 25.0], [1.17, 21.12], [3.1, 19.7], [4.25, 19.15], [4.2, 16.4], [3.5, 15.4], [0.9, 14.95], [-0.5, 15.05], [-2.0, 14.2], [-3.1, 13.6], [-4.3, 13.2], [-5.5, 11.9], [-5.5, 10.4], [-8.0, 10.2], [-8.5, 11.3], [-10.3, 12.2], [-11.4, 12.0], [-11.5, 12.9], [-12.2, 14.8], [-10.9, 15.1], [-9.3, 15.5], [-5.6, 15.5]],
        sahel: [[-20, 17.3], [16, 17.3], [16, 14.0], [-20, 14.0]],
        savane: [[-20, 14.0], [16, 14.0], [16, 4], [-20, 4]],
        tell: [[-2.3, 35.3], [-1.3, 35.5], [-0.6, 36.0], [0.4, 36.2], [2.0, 36.8], [5.0, 37.5], [8.6, 37.4], [11.5, 37.6], [11.5, 36.2], [9.6, 35.6], [8.3, 35.3], [6.0, 35.5], [4.0, 35.3], [2.5, 35.2], [1.0, 34.95], [-0.4, 34.6], [-1.75, 34.35]],
        steppe: [[-1.75, 34.35], [-0.4, 34.6], [1.0, 34.95], [2.5, 35.2], [4.0, 35.3], [6.0, 35.5], [8.3, 35.3], [8.2, 34.3], [6.0, 34.3], [4.0, 33.9], [2.0, 33.4], [0.3, 32.9], [-1.25, 32.5], [-1.6, 33.4]],
        atlasSaharien: [[-1.3, 32.55], [0.3, 32.95], [2.0, 33.45], [4.0, 33.95], [6.0, 34.35], [7.2, 35.1], [6.6, 35.35], [4.0, 34.6], [2.0, 34.05], [0.2, 33.5], [-1.5, 33.0]],
        ergOccidental: [[-1.8, 31.0], [-0.5, 31.6], [1.2, 31.4], [2.2, 30.4], [1.2, 29.3], [-0.6, 29.2], [-2.0, 29.9]],
        ergOriental: [[5.5, 32.6], [8.5, 32.8], [9.3, 30.5], [7.5, 29.0], [5.6, 30.0]],
        ergIguidi: [[-7.9, 27.6], [-6.2, 27.9], [-4.6, 26.9], [-5.2, 26.0], [-7.2, 26.3]],
        ergChech: [[-4.2, 26.6], [-2.4, 27.0], [-1.2, 25.6], [-2.4, 24.2], [-4.0, 24.8]],
        djouf: [[-9.5, 22.5], [-6.5, 23.2], [-5.6, 21.0], [-7.5, 19.2], [-10.0, 20.2]],
        adrar: [[-13.6, 21.2], [-12.2, 21.3], [-11.6, 20.5], [-12.4, 19.6], [-13.6, 20.0]],
        hoggar: [[4.3, 24.2], [6.2, 24.6], [7.2, 23.3], [6.2, 22.2], [4.6, 22.6]]
    };
    var dZones = {};
    Object.keys(ZONES).forEach(function (k) { dZones[k] = /^(erg|djouf|adrar|hoggar|andalousie|betique|tell|steppe|atlas)/.test(k) ? dLisse(ZONES[k], true, 0.9) : dDroit(ZONES[k], true); });
    var FRONTIERES_VOISINES = [
        [[-8.67, 27.29], [-4.83, 25.0]],
        [[-4.83, 25.0], [-5.6, 15.5], [-9.3, 15.5], [-10.9, 15.1], [-12.2, 14.8]],
        [[-4.83, 25.0], [1.17, 21.12], [3.1, 19.7], [4.25, 19.15]],
        [[-16.5, 16.05], [-15.5, 16.55], [-14.3, 16.6], [-13.4, 16.1], [-12.2, 14.8], [-11.4, 12.4]],
        [[8.6, 36.95], [8.3, 36.5], [8.25, 34.65], [7.5, 34.1], [7.6, 33.2], [8.3, 32.5], [9.05, 32.1], [9.5, 30.25], [9.9, 28.3], [9.4, 26.2], [10.0, 24.6], [12.0, 23.5]],
        [[9.5, 30.25], [10.3, 31.7], [11.5, 33.15]],
        FRONTIERE_IBERIE,
        PYRENEES
    ];
    var voisins = {
        europe: dEurope, coteEurope: dCoteEurope, iles: ILES, dIles: dIles, zones: dZones, nord: NORD,
        frontieres: FRONTIERES_VOISINES.map(function (l) { return dDroit(l, false); })
    };
    function enMer(x, y) {
        if (dansPoly(x, y, polyTerres) || dansPoly(x, y, polyEurope))
            return false;
        return !ILES.some(function (ile) { return Math.hypot(x - ile.x, y - ile.y) < ile.r + 30; });
    }
    var coteMarocPts = polyligne(segsMaroc, 8);
    var REGIONS = {
        plaines: [[-9.9, 31.8], [-8.7, 31.75], [-7.6, 32.15], [-6.6, 32.75], [-5.75, 33.3], [-5.3, 33.95], [-5.55, 34.5], [-6.0, 34.95], [-6.4, 35.3], [-8.0, 35.6], [-11.0, 33.2]],
        oriental: [[-3.5, 35.5], [-1.8, 35.4], [-0.9, 34.4], [-0.9, 32.0], [-3.3, 32.2], [-3.9, 33.1], [-3.55, 34.1]],
        presahara: [[-2.9, 32.35], [-4.3, 31.85], [-5.4, 31.3], [-6.4, 30.85], [-7.6, 30.35], [-8.8, 30.0], [-9.7, 29.75], [-11.6, 29.3], [-11.5, 27.5], [-7.0, 27.8], [-2.8, 30.2]],
        sahara: [[-12.2, 28.75], [-11.0, 28.55], [-9.9, 28.45], [-8.9, 28.65], [-7.8, 28.6], [-7.8, 20.6], [-18.5, 20.6], [-18.5, 26.5], [-14.0, 28.6]],
        rif: [[-5.72, 35.72], [-5.3, 35.5], [-4.9, 35.3], [-4.3, 35.1], [-3.6, 35.12], [-3.25, 34.92], [-3.6, 34.62], [-4.3, 34.52], [-4.95, 34.68], [-5.45, 34.95], [-5.78, 35.3]],
        moyenAtlas: [[-5.55, 33.75], [-4.9, 33.92], [-4.35, 33.62], [-4.4, 33.1], [-5.05, 32.85], [-5.6, 33.2]],
        hautAtlas: [[-9.45, 30.86], [-8.6, 31.16], [-7.8, 31.33], [-7.0, 31.6], [-6.2, 31.95], [-5.4, 32.4], [-4.7, 32.75], [-4.0, 32.95], [-3.85, 32.6], [-4.6, 32.2], [-5.4, 31.8], [-6.2, 31.4], [-7.0, 31.05], [-7.8, 30.8], [-8.6, 30.65], [-9.35, 30.5]],
        antiAtlas: [[-9.45, 29.78], [-8.6, 30.1], [-7.6, 30.35], [-6.6, 30.62], [-5.8, 30.98], [-5.85, 30.7], [-6.8, 30.3], [-7.8, 30.0], [-8.7, 29.7], [-9.3, 29.45]]
    };
    var dRegions = {};
    Object.keys(REGIONS).forEach(function (k) { dRegions[k] = dLisse(REGIONS[k], true, 0.85); });
    var RAIL = [[-7.52, 33.55], [-6.86, 33.95], [-6.58, 34.25], [-6.3, 34.75], [-6.07, 35.2], [-5.92, 35.58], [-5.83, 35.73]];
    var dRail = dLisse(RAIL, false, 1);
    function pointALaFraction(pts, f) {
        var L = [0];
        for (var i = 1; i < pts.length; i++)
            L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        var cible = f * L[L.length - 1];
        for (var k = 1; k < pts.length; k++) {
            if (L[k] >= cible) {
                var u = (cible - L[k - 1]) / ((L[k] - L[k - 1]) || 1);
                return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u];
            }
        }
        return pts[pts.length - 1];
    }
    var trajets = [], cases = [];
    function batir() {
        var points = [], debutTrajet = [];
        D.TRAJETS.forEach(function (t) {
            debutTrajet.push(points.length);
            var v = D.VILLES[t.de];
            points.push(P([v.lon, v.lat]));
            (t.via || []).forEach(function (w) { points.push(P(w)); });
        });
        var segsRoute = segments(points, true, 1);
        trajets.length = 0;
        cases.length = 0;
        D.TRAJETS.forEach(function (t, k) {
            var a = debutTrajet[k], b = k + 1 < debutTrajet.length ? debutTrajet[k + 1] : points.length, segs = segsRoute.slice(a, b);
            trajets.push({ segs: segs, d: dSegments(segs), mer: !!t.mer, pts: polyligne(segs, 24) });
        });
        D.TRAJETS.forEach(function (t, k) {
            var v = D.VILLES[t.de], pv = P([v.lon, v.lat]);
            cases.push({ x: pv[0], y: pv[1], type: 'ville', ville: t.de });
            t.cases.forEach(function (type, j) {
                var q = pointALaFraction(trajets[k].pts, (j + 1) / (t.cases.length + 1));
                cases.push({ x: q[0], y: q[1], type: type, mer: !!t.mer });
            });
        });
    }
    batir();
    function ville(id) { var v = D.VILLES[id]; var q = P([v.lon, v.lat]); return { x: q[0], y: q[1] }; }
    TDM.geo = {
        MONDE: MONDE, proj: proj, P: P,
        dCote: dCote, dMaroc: dMaroc, dTerres: dTerres, dFrontiere: dFrontiere, dCoteMaroc: dCoteMaroc,
        dPresquile: dDroit(PRESQUILE_DAKHLA, false), dRegions: dRegions, dRail: dRail,
        trajets: trajets, cases: cases, batir: batir, ville: ville, enMer: enMer, coteMarocPts: coteMarocPts, voisins: voisins,
        dLisse: dLisse, dDroit: dDroit, segments: segments, dSegments: dSegments, polyligne: polyligne,
        CADRE: { x: 110, y: 40, w: 1530, h: 1560 }
    };
})();
