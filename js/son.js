(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var ctx = null, sortie = null, tamponBruit = null;
    var actif = lire('tour-du-maroc:son') !== '0';
    function lire(cle) { try {
        return window.localStorage.getItem(cle);
    }
    catch (e) {
        return null;
    } }
    function ecrire(cle, v) { try {
        window.localStorage.setItem(cle, v);
    }
    catch (e) { } }
    function audio() {
        if (!ctx) {
            var C = window.AudioContext || window.webkitAudioContext;
            if (!C)
                return null;
            ctx = new C();
            sortie = ctx.createGain();
            sortie.gain.value = 0.8;
            var comp = ctx.createDynamicsCompressor();
            sortie.connect(comp);
            comp.connect(ctx.destination);
        }
        if (ctx.state === 'suspended')
            ctx.resume();
        return ctx;
    }
    function bruit() {
        if (!tamponBruit) {
            var n = ctx.sampleRate * 2;
            tamponBruit = ctx.createBuffer(1, n, ctx.sampleRate);
            var d = tamponBruit.getChannelData(0);
            for (var i = 0; i < n; i++)
                d[i] = Math.random() * 2 - 1;
        }
        var s = ctx.createBufferSource();
        s.buffer = tamponBruit;
        s.loop = true;
        return s;
    }
    function note(o) {
        var t = ctx.currentTime + (o.t || 0), osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(o.f, t);
        if (o.f2)
            osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(o.vol, t + (o.att || 0.005));
        g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        osc.connect(g);
        g.connect(sortie);
        osc.start(t);
        osc.stop(t + o.dur + 0.05);
    }
    function souffle(o) {
        var t = ctx.currentTime + (o.t || 0), s = bruit(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        f.type = o.type || 'bandpass';
        f.frequency.setValueAtTime(o.f, t);
        if (o.f2)
            f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
        f.Q.value = o.q || 1;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(o.vol, t + (o.att || 0.008));
        g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
        s.connect(f);
        f.connect(g);
        g.connect(sortie);
        s.start(t, Math.random());
        s.stop(t + o.dur + 0.05);
    }
    function doum(t) { note({ t: t, f: 150, f2: 62, dur: 0.22, vol: 0.85 }); }
    function tek(t) { souffle({ t: t, dur: 0.05, f: 2600, q: 3, vol: 0.4 }); note({ t: t, f: 900, f2: 600, dur: 0.04, vol: 0.12, type: 'triangle' }); }
    function corde(t, f, vol, dur) { note({ t: t, f: f, dur: dur || 0.4, vol: vol || 0.18, type: 'triangle' }); note({ t: t, f: f * 2, dur: (dur || 0.4) * 0.6, vol: (vol || 0.18) * 0.35 }); }
    var SONS = {
        de: function () {
            [0, 0.1, 0.19, 0.3, 0.44, 0.62].forEach(function (t, k) {
                var v = 0.5 * (1 - k * 0.11);
                note({ t: t, f: 520 - k * 40 + Math.random() * 60, f2: 180, dur: 0.07, vol: v, type: 'triangle' });
                souffle({ t: t, dur: 0.035, f: 2400, q: 1.2, vol: v * 0.5 });
            });
        },
        pas: function () { note({ f: 430 + Math.random() * 90, f2: 240, dur: 0.06, vol: 0.2, type: 'triangle' }); souffle({ dur: 0.03, f: 1800, vol: 0.09 }); },
        plouf: function () { souffle({ dur: 0.24, type: 'lowpass', f: 900, f2: 300, vol: 0.3 }); note({ f: 300, f2: 120, dur: 0.14, vol: 0.16 }); },
        carte: function () { souffle({ dur: 0.24, f: 900, f2: 3600, q: 0.9, vol: 0.2, att: 0.05 }); },
        clic: function () { note({ f: 660, f2: 520, dur: 0.035, vol: 0.07, type: 'triangle' }); },
        tic: function () { note({ f: 1100, dur: 0.03, vol: 0.1, type: 'square' }); },
        tampon: function () {
            note({ f: 120, f2: 52, dur: 0.16, vol: 0.9 });
            souffle({ dur: 0.07, type: 'lowpass', f: 1200, vol: 0.6 });
            souffle({ t: 0.09, dur: 0.22, f: 420, q: 1.4, vol: 0.22, att: 0.03 });
        },
        the: function () {
            souffle({ dur: 1.5, f: 520, f2: 1500, q: 7, vol: 0.5, att: 0.12 });
            souffle({ dur: 1.5, type: 'highpass', f: 3000, vol: 0.05, att: 0.1 });
            for (var k = 0; k < 12; k++)
                note({ t: 0.15 + Math.random() * 1.2, f: 700 + Math.random() * 1100, dur: 0.035, vol: 0.07 });
        },
        train: function () {
            [[0, 0.26], [0.36, 0.62]].forEach(function (p) {
                [698, 880].forEach(function (f) {
                    var t = ctx.currentTime + p[0], osc = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(f, t);
                    osc.frequency.linearRampToValueAtTime(f * 0.985, t + p[1]);
                    fl.type = 'lowpass';
                    fl.frequency.value = 2200;
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.linearRampToValueAtTime(0.11, t + 0.04);
                    g.gain.setValueAtTime(0.11, t + p[1] - 0.06);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + p[1] + 0.1);
                    osc.connect(fl);
                    fl.connect(g);
                    g.connect(sortie);
                    osc.start(t);
                    osc.stop(t + p[1] + 0.15);
                });
            });
        },
        vent: function () {
            var t = ctx.currentTime, s = bruit(), f = ctx.createBiquadFilter(), g = ctx.createGain();
            f.type = 'bandpass';
            f.Q.value = 1.6;
            f.frequency.setValueAtTime(320, t);
            f.frequency.exponentialRampToValueAtTime(980, t + 0.7);
            f.frequency.exponentialRampToValueAtTime(420, t + 1.3);
            f.frequency.exponentialRampToValueAtTime(1150, t + 1.9);
            f.frequency.exponentialRampToValueAtTime(300, t + 2.6);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.55, t + 0.6);
            g.gain.linearRampToValueAtTime(0.25, t + 1.3);
            g.gain.linearRampToValueAtTime(0.5, t + 1.9);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 2.7);
            s.connect(f);
            f.connect(g);
            g.connect(sortie);
            s.start(t);
            s.stop(t + 2.8);
            souffle({ dur: 2.4, type: 'highpass', f: 4500, vol: 0.05, att: 0.5 });
        },
        chaleur: function () {
            [880, 887, 1320].forEach(function (f, k) { note({ f: f, f2: f * 0.94, dur: 1.5, vol: 0.05 - k * 0.01, att: 0.3 }); });
            note({ f: 520, f2: 300, dur: 1.3, vol: 0.07, att: 0.2 });
        },
        fete: function () {
            doum(0);
            tek(0.13);
            tek(0.39);
            doum(0.52);
            tek(0.78);
            doum(0.91);
            [293.66, 369.99, 392, 440, 587.33].forEach(function (f, k) { corde(0.13 * k + 0.02, f, 0.15, 0.36); });
        },
        succes: function () { [440, 554.37, 659.25].forEach(function (f, k) { corde(k * 0.09, f, 0.2, 0.4); }); },
        echec: function () { [329.63, 261.63].forEach(function (f, k) { corde(k * 0.15, f, 0.14, 0.34); }); },
        victoire: function () {
            doum(0);
            tek(0.12);
            tek(0.24);
            doum(0.36);
            tek(0.6);
            doum(0.72);
            [293.66, 369.99, 440, 587.33, 739.99, 880].forEach(function (f, k) { corde(0.1 * k, f, 0.17, 0.42); });
            [587.33, 739.99, 880].forEach(function (f) { corde(0.78, f, 0.15, 1.2); });
        }
    };
    var amb = { nom: '', gain: null, arrets: [], minuteur: 0 };
    function nappe(type, f, q, vol) {
        var b = bruit(), fi = ctx.createBiquadFilter(), g = ctx.createGain();
        fi.type = type;
        fi.frequency.value = f;
        fi.Q.value = q;
        g.gain.value = vol;
        b.connect(fi);
        fi.connect(g);
        g.connect(amb.gain);
        b.start(0, Math.random());
        amb.arrets.push(b);
        return { filtre: fi, gain: g };
    }
    function onde(f, profondeur, cible) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f;
        g.gain.value = profondeur;
        o.connect(g);
        g.connect(cible);
        o.start();
        amb.arrets.push(o);
    }
    var AMBIANCES = {
        mer: function () {
            var a = nappe('lowpass', 640, 0.4, 0.5), b = nappe('bandpass', 2600, 0.6, 0.09);
            onde(0.13, 0.36, a.gain.gain);
            onde(0.13, 0.07, b.gain.gain);
            onde(0.05, 190, a.filtre.frequency);
            return { min: 7, max: 15, joue: function () {
                var n = 2 + Math.floor(Math.random() * 2), f = 1900 + Math.random() * 500;
                for (var i = 0; i < n; i++)
                    note({ t: i * 0.26, f: f, f2: f * 0.72, dur: 0.2, vol: 0.035, type: 'triangle', att: 0.03 });
            } };
        },
        desert: function () {
            var a = nappe('bandpass', 520, 2.4, 0.5), b = nappe('lowpass', 240, 0.5, 0.22);
            onde(0.07, 260, a.filtre.frequency);
            onde(0.19, 0.3, a.gain.gain);
            onde(0.11, 0.1, b.gain.gain);
            return null;
        },
        ville: function () {
            var a = nappe('bandpass', 620, 0.8, 0.26), b = nappe('bandpass', 1500, 1.2, 0.06);
            onde(0.9, 0.07, a.gain.gain);
            onde(1.7, 0.05, a.gain.gain);
            onde(0.31, 0.03, b.gain.gain);
            return { min: 2.5, max: 6, joue: function () {
                var n = 3 + Math.floor(Math.random() * 3), f = 1700 + Math.random() * 900;
                for (var i = 0; i < n; i++)
                    note({ t: i * 0.17, f: f, f2: f * 0.97, dur: 0.11, vol: 0.03, type: 'triangle' });
            } };
        },
        nature: function () {
            var a = nappe('lowpass', 420, 0.5, 0.16);
            onde(0.09, 0.08, a.gain.gain);
            return { min: 1.5, max: 5, joue: function () {
                var n = 2 + Math.floor(Math.random() * 4), f = 2600 + Math.random() * 1400;
                for (var i = 0; i < n; i++)
                    note({ t: i * 0.11, f: f, f2: f * (1.12 + Math.random() * 0.2), dur: 0.07, vol: 0.028, att: 0.01 });
            } };
        }
    };
    function couperAmbiance() {
        clearTimeout(amb.minuteur);
        if (amb.gain) {
            var g = amb.gain, arrets = amb.arrets, t = ctx.currentTime;
            g.gain.cancelScheduledValues(t);
            g.gain.setValueAtTime(g.gain.value, t);
            g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
            setTimeout(function () {
                arrets.forEach(function (n) { try {
                    n.stop();
                }
                catch (e) { } });
                g.disconnect();
            }, 1400);
        }
        amb.gain = null;
        amb.arrets = [];
        amb.nom = '';
    }
    function ambiance(nom) {
        if (!actif || !AMBIANCES[nom])
            nom = '';
        if (nom === amb.nom || (!nom && !ctx))
            return;
        try {
            if (!audio())
                return;
            couperAmbiance();
            if (!nom)
                return;
            amb.nom = nom;
            amb.gain = ctx.createGain();
            amb.gain.gain.setValueAtTime(0.0001, ctx.currentTime);
            amb.gain.gain.linearRampToValueAtTime(document.hidden ? 0.0001 : 0.32, ctx.currentTime + 1.6);
            amb.gain.connect(sortie);
            var ev = AMBIANCES[nom]();
            if (ev)
                (function tic() {
                    amb.minuteur = setTimeout(function () {
                        if (!document.hidden)
                            ev.joue();
                        tic();
                    }, (ev.min + Math.random() * (ev.max - ev.min)) * 1000);
                })();
        }
        catch (e) { }
    }
    document.addEventListener('visibilitychange', function () {
        if (ctx && amb.gain)
            amb.gain.gain.setTargetAtTime(document.hidden ? 0.0001 : 0.32, ctx.currentTime, 0.3);
    });
    function jouer(nom) {
        if (!actif || !SONS[nom])
            return;
        try {
            if (audio())
                SONS[nom]();
        }
        catch (e) { }
    }
    var GAMME = [146.83, 155.56, 185.00, 196.00, 220.00, 233.08, 261.63, 293.66, 311.13, 369.99, 392.00, 440.00, 466.16, 523.25, 587.33];
    var TONIQUE = 7, PAS = 60 / 86 / 2;
    var MOTIFS = [
        [0, 2, 3, 4, 3, 2, 1, 0], [0, null, 2, 3, 4, null, 3, 0], [4, 5, 4, 3, 2, 3, 4, null], [0, 2, 3, 4, 3, 2, 1, 0],
        [7, 6, 5, 4, 5, 4, 3, 2], [2, 3, 4, 5, 4, 3, 2, 0], [4, 3, 2, 1, 0, null, -3, 0], [null, null, null, null, null, null, null, null]
    ];
    var mus = { active: lire('tour-du-maroc:musique') !== '0', joue: false, minuteur: 0, prochain: 0, pas: 0, gain: null, bourdon: [] };
    function pincee(t, f, vol) {
        var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        o1.type = 'sawtooth';
        o2.type = 'triangle';
        o1.frequency.value = f;
        o2.frequency.value = f * 2.004;
        fl.type = 'lowpass';
        fl.Q.value = 1.6;
        fl.frequency.setValueAtTime(2300, t);
        fl.frequency.exponentialRampToValueAtTime(480, t + 0.4);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
        o1.connect(fl);
        o2.connect(fl);
        fl.connect(g);
        g.connect(mus.gain);
        o1.start(t);
        o2.start(t);
        o1.stop(t + 0.85);
        o2.stop(t + 0.85);
    }
    function frappe(t, grave) {
        if (grave) {
            var o = ctx.createOscillator(), g = ctx.createGain();
            o.frequency.setValueAtTime(118, t);
            o.frequency.exponentialRampToValueAtTime(58, t + 0.2);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.5, t + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
            o.connect(g);
            g.connect(mus.gain);
            o.start(t);
            o.stop(t + 0.3);
        }
        else {
            var s = bruit(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
            f.type = 'bandpass';
            f.frequency.value = 2100;
            f.Q.value = 2.4;
            g2.gain.setValueAtTime(0.0001, t);
            g2.gain.linearRampToValueAtTime(0.11, t + 0.004);
            g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
            s.connect(f);
            f.connect(g2);
            g2.connect(mus.gain);
            s.start(t, Math.random());
            s.stop(t + 0.1);
        }
    }
    function jouerPas(n, t) {
        var mesure = Math.floor(n / 8), k = n % 8, motif = MOTIFS[mesure % MOTIFS.length], degre = motif[k];
        if (k === 0 || k === 4)
            frappe(t, true);
        else if (k === 1 || k === 3 || k === 6)
            frappe(t, false);
        if (degre !== null) {
            var haut = Math.floor(mesure / MOTIFS.length) % 2 === 1 && degre + TONIQUE + 7 < GAMME.length && k % 2 === 0;
            pincee(t, GAMME[TONIQUE + degre + (haut ? 7 : 0)], k === 0 ? 0.3 : 0.22);
            if (k === 0)
                pincee(t + 0.012, GAMME[TONIQUE - 7 + ((mesure % 4 === 2) ? 4 : 0)], 0.2);
        }
    }
    function planifier() {
        if (!mus.joue)
            return;
        while (mus.prochain < ctx.currentTime + 0.3) {
            jouerPas(mus.pas, mus.prochain);
            mus.prochain += PAS;
            mus.pas++;
        }
    }
    function demarrerMusique() {
        if (!mus.active || mus.joue)
            return;
        try {
            if (!audio())
                return;
            mus.gain = ctx.createGain();
            mus.gain.gain.setValueAtTime(0.0001, ctx.currentTime);
            mus.gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2);
            mus.gain.connect(sortie);
            mus.bourdon = [73.42, 110].map(function (f, k) {
                var o = ctx.createOscillator(), g = ctx.createGain();
                o.frequency.value = f;
                g.gain.value = k ? 0.05 : 0.09;
                o.connect(g);
                g.connect(mus.gain);
                o.start();
                return o;
            });
            mus.joue = true;
            mus.pas = 0;
            mus.prochain = ctx.currentTime + 0.15;
            mus.minuteur = setInterval(planifier, 90);
            planifier();
        }
        catch (e) {
            mus.joue = false;
        }
    }
    function arreterMusique() {
        if (!mus.joue)
            return;
        mus.joue = false;
        clearInterval(mus.minuteur);
        try {
            var g = mus.gain, b = mus.bourdon, t = ctx.currentTime;
            g.gain.cancelScheduledValues(t);
            g.gain.setValueAtTime(g.gain.value, t);
            g.gain.linearRampToValueAtTime(0.0001, t + 0.4);
            setTimeout(function () { b.forEach(function (o) { try {
                o.stop();
            }
            catch (e) { } }); try {
                g.disconnect();
            }
            catch (e) { } }, 500);
        }
        catch (e) { }
    }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden)
            arreterMusique();
        else if (mus.active && mus.voulue)
            demarrerMusique();
    });
    TDM.musique = {
        active: function () { return mus.active; },
        demarrer: function () { mus.voulue = true; demarrerMusique(); },
        arreter: function () { mus.voulue = false; arreterMusique(); },
        basculer: function () {
            mus.active = !mus.active;
            ecrire('tour-du-maroc:musique', mus.active ? '1' : '0');
            if (mus.active) {
                mus.voulue = true;
                demarrerMusique();
            }
            else
                arreterMusique();
            return mus.active;
        }
    };
    var voixDispo = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
    var voixAuto = lire('tour-du-maroc:voix') === '1';
    function voixDe(langue) {
        var motif = langue === 'ar' ? /^ar/i : /^fr/i, liste = [];
        try {
            liste = window.speechSynthesis.getVoices().filter(function (x) { return motif.test(x.lang); });
        }
        catch (e) { }
        if (langue === 'ar')
            liste.sort(function (a, b) { return (/MA/i.test(b.lang) ? 1 : 0) - (/MA/i.test(a.lang) ? 1 : 0); });
        return liste[0] || null;
    }
    function dire(texte, langue) {
        if (!voixDispo)
            return false;
        langue = langue || (TDM.langue === 'ar' ? 'ar' : 'fr');
        try {
            var v = voixDe(langue);
            if (langue === 'ar' && !v)
                return false;
            window.speechSynthesis.cancel();
            var u = new window.SpeechSynthesisUtterance(texte);
            u.lang = v ? v.lang : 'fr-FR';
            u.rate = langue === 'ar' ? 0.82 : 0.95;
            if (v)
                u.voice = v;
            window.speechSynthesis.speak(u);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    if (voixDispo) {
        try {
            window.speechSynthesis.getVoices();
        }
        catch (e) { }
    }
    function taire() { if (voixDispo) {
        try {
            window.speechSynthesis.cancel();
        }
        catch (e) { }
    } }
    TDM.son = {
        jouer: jouer,
        ambiance: ambiance,
        actif: function () { return actif; },
        basculer: function () { actif = !actif; ecrire('tour-du-maroc:son', actif ? '1' : '0'); if (actif)
            jouer('clic');
        else
            ambiance(''); return actif; },
        reveiller: function () { if (actif || mus.active)
            audio(); },
        _noeuds: function () { return { ctx: ctx, sortie: sortie }; }
    };
    TDM.voix = {
        dispo: voixDispo, dire: dire, taire: taire,
        auto: function () { return voixAuto; },
        basculer: function () { voixAuto = !voixAuto; ecrire('tour-du-maroc:voix', voixAuto ? '1' : '0'); if (!voixAuto)
            taire(); return voixAuto; }
    };
})();
