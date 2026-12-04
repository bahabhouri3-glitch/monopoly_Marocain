(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var A = TDM.art;
    var cv, c2, W = 1, H = 1, objets = [], raf = 0, dernier = 0;
    var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function taille() {
        if (!cv)
            return;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        W = cv.clientWidth || window.innerWidth;
        H = cv.clientHeight || window.innerHeight;
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function init(canvas) { cv = canvas; c2 = cv.getContext('2d'); taille(); window.addEventListener('resize', taille); }
    function boucle(t) {
        var dt = Math.min(0.05, (t - dernier) / 1000);
        dernier = t;
        c2.clearRect(0, 0, W, H);
        objets = objets.filter(function (o) { return o.vie(dt); });
        objets.forEach(function (o) { o.dessin(c2); });
        if (objets.length)
            raf = requestAnimationFrame(boucle);
        else {
            raf = 0;
            c2.clearRect(0, 0, W, H);
        }
    }
    function lancer() { if (!raf) {
        dernier = performance.now();
        raf = requestAnimationFrame(boucle);
    } }
    function attendre(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function etoile8(c, R) {
        c.beginPath();
        for (var k = 0; k < 16; k++) {
            var a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? R * 0.7654 : R;
            if (k)
                c.lineTo(r * Math.cos(a), r * Math.sin(a));
            else
                c.moveTo(r * Math.cos(a), r * Math.sin(a));
        }
        c.closePath();
    }
    function sable() {
        var cols = ['226,178,58', '243,197,109', '255,236,170'], n = calme ? 50 : Math.round(Math.min(420, W * H / 2600));
        var voile = { x: -W, vie: function (dt) { this.x += dt * W * 1.5; return this.x < W * 1.2; },
            dessin: function (c) {
                var gr = c.createLinearGradient(this.x, 0, this.x + W, 0);
                gr.addColorStop(0, 'rgba(226,160,70,0)');
                gr.addColorStop(0.5, 'rgba(226,160,70,.5)');
                gr.addColorStop(1, 'rgba(226,160,70,0)');
                c.fillStyle = gr;
                c.fillRect(this.x, 0, W, H);
            } };
        objets.push(voile);
        for (var i = 0; i < n; i++) {
            (function () {
                var p = { x: -rnd(20, W * 1.15), y: rnd(0, H), vx: rnd(1000, 2200) * (0.45 + W / 1500), vy: rnd(-60, 60), l: rnd(10, 38), a: rnd(0.35, 0.9), ph: rnd(0, 6.28), e: rnd(1, 3.2), c: cols[i % 3] };
                objets.push({
                    vie: function (dt) { p.x += p.vx * dt; p.y += (p.vy + Math.sin(p.ph + p.x * 0.008) * 90) * dt; return p.x < W + 60; },
                    dessin: function (c) { c.strokeStyle = 'rgba(' + p.c + ',' + p.a + ')'; c.lineWidth = p.e; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.l, p.y - p.vy * 0.02); c.stroke(); }
                });
            })();
        }
        lancer();
        return attendre(calme ? 700 : 1700);
    }
    function etoiles() {
        var cols = ['#f2c23e', '#e5752b', '#6fd0e6', '#fff6e3', '#d2562b', '#57b96a'], n = calme ? 14 : 54;
        for (var i = 0; i < n; i++) {
            (function () {
                var p = { x: rnd(0, W), y: rnd(0, H), R: rnd(12, 46), rot: rnd(0, 1), vr: rnd(-1, 1), t: -rnd(0, 1.1), d: rnd(0.9, 1.5), c: cols[i % cols.length] };
                objets.push({
                    vie: function (dt) { p.t += dt; p.rot += p.vr * dt; return p.t < p.d; },
                    dessin: function (c) {
                        if (p.t < 0)
                            return;
                        var u = p.t / p.d, e = 1 - Math.pow(1 - Math.min(1, u * 2.2), 3);
                        c.save();
                        c.translate(p.x, p.y);
                        c.rotate(p.rot);
                        c.globalAlpha = Math.sin(Math.PI * Math.min(1, u)) * 0.92;
                        c.fillStyle = p.c;
                        etoile8(c, p.R * e);
                        c.fill();
                        c.fillStyle = 'rgba(255,255,255,.75)';
                        etoile8(c, p.R * e * 0.42);
                        c.fill();
                        c.restore();
                    }
                });
            })();
        }
        document.body.classList.add('fx-fete');
        setTimeout(function () { document.body.classList.remove('fx-fete'); }, 1700);
        lancer();
        return attendre(calme ? 700 : 1500);
    }
    function feuilles() {
        var cols = ['#4db35a', '#2f8a4c', '#7fcf7a'], n = calme ? 8 : 34;
        for (var i = 0; i < n; i++) {
            (function () {
                var p = { x: rnd(0, W), y: -rnd(20, H * 0.6), vy: rnd(190, 360), amp: rnd(20, 60), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-2.4, 2.4), s: rnd(8, 17), c: cols[i % 3], t: 0 };
                objets.push({
                    vie: function (dt) { p.t += dt; p.y += p.vy * dt; p.rot += p.vr * dt; return p.y < H + 40; },
                    dessin: function (c) {
                        c.save();
                        c.translate(p.x + Math.sin(p.ph + p.t * 2.2) * p.amp, p.y);
                        c.rotate(p.rot);
                        c.fillStyle = p.c;
                        c.beginPath();
                        c.ellipse(0, 0, p.s, p.s * 0.48, 0, 0, Math.PI * 2);
                        c.fill();
                        c.strokeStyle = 'rgba(20,80,40,.5)';
                        c.lineWidth = 1;
                        c.beginPath();
                        c.moveTo(-p.s, 0);
                        c.lineTo(p.s, 0);
                        c.stroke();
                        c.restore();
                    }
                });
            })();
        }
        lancer();
        return attendre(calme ? 500 : 1300);
    }
    function confettis() {
        var cols = ['#f2c23e', '#e5752b', '#6fd0e6', '#fff6e3', '#d2562b', '#57b96a', '#b294dd'], n = calme ? 30 : 170;
        for (var i = 0; i < n; i++) {
            (function () {
                var p = { x: rnd(0, W), y: -rnd(10, H * 1.2), vy: rnd(140, 330), vx: rnd(-40, 40), rot: rnd(0, 6.28), vr: rnd(-4, 4), s: rnd(6, 14), c: cols[i % cols.length], etoile: i % 3 === 0, ph: rnd(0, 6.28), t: 0 };
                objets.push({
                    vie: function (dt) { p.t += dt; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph + p.t * 3) * 40) * dt; p.rot += p.vr * dt; return p.y < H + 30; },
                    dessin: function (c) {
                        c.save();
                        c.translate(p.x, p.y);
                        c.rotate(p.rot);
                        c.fillStyle = p.c;
                        if (p.etoile) {
                            etoile8(c, p.s);
                            c.fill();
                        }
                        else
                            c.fillRect(-p.s * 0.5, -p.s * 0.22 * Math.cos(p.t * 6), p.s, p.s * 0.44 * Math.cos(p.t * 6));
                        c.restore();
                    }
                });
            })();
        }
        lancer();
    }
    function chaleur() {
        var scene = document.getElementById('scene'), disp = document.getElementById('chaleur-disp');
        var ua = navigator.userAgent, webkit = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|Android/.test(ua));
        document.body.classList.add('fx-chaleur');
        setTimeout(function () { document.body.classList.remove('fx-chaleur'); }, 1900);
        var tactile = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        if (!scene || !disp || webkit || tactile || calme) {
            if (scene && !calme) {
                scene.classList.add('ondule');
                setTimeout(function () { scene.classList.remove('ondule'); }, 1800);
            }
            return attendre(calme ? 700 : 1800);
        }
        return new Promise(function (ok) {
            var t0 = performance.now(), duree = 1800;
            scene.style.filter = 'url(#f-chaleur)';
            (function pas(t) {
                var u = Math.min(1, (t - t0) / duree);
                disp.setAttribute('scale', (Math.sin(Math.PI * u) * 26).toFixed(1));
                if (u < 1)
                    requestAnimationFrame(pas);
                else {
                    scene.style.filter = '';
                    disp.setAttribute('scale', '0');
                    ok();
                }
            })(t0);
        });
    }
    function train() {
        var el = document.createElement('div');
        el.className = 'fx-train';
        var wagon = function (x, tete) {
            return '<g transform="translate(' + x + ' 0)"><path d="' + (tete ? 'M0 8H150Q205 8 226 52V70H0Z' : 'M0 8H196V70H0Z') + '" fill="#2f6db5"/><path d="' + (tete ? 'M0 8H150Q186 8 208 36H0Z' : 'M0 8H196V36H0Z') + '" fill="#fff"/>' +
                '<g fill="#bfe0f2"><rect x="14" y="16" width="30" height="14" rx="3"/><rect x="54" y="16" width="30" height="14" rx="3"/><rect x="94" y="16" width="30" height="14" rx="3"/>' + (tete ? '' : '<rect x="134" y="16" width="30" height="14" rx="3"/>') + '</g>' +
                (tete ? '<path d="M160 16Q184 20 198 36H160Z" fill="#14324a"/>' : '') + '<path d="M0 52H' + (tete ? 226 : 196) + '" stroke="#f2c23e" stroke-width="5"/><circle cx="40" cy="74" r="10" fill="#14324a"/><circle cx="' + (tete ? 170 : 156) + '" cy="74" r="10" fill="#14324a"/></g>';
        };
        el.innerHTML = '<svg viewBox="0 0 640 90" aria-hidden="true">' + wagon(0) + wagon(204) + wagon(408, true) + '</svg>';
        document.getElementById('jeu').appendChild(el);
        setTimeout(function () { el.remove(); }, 2100);
        return attendre(calme ? 600 : 1500);
    }
    TDM.effets = { init: init, sable: sable, etoiles: etoiles, feuilles: feuilles, confettis: confettis, chaleur: chaleur, train: train, calme: calme };
})();
