(function () {
    'use strict';
    var TDM = window.TDM = window.TDM || {};
    var D = TDM.donnees;
    var ENCRE = '#14324a', OR = '#f2c23e';
    var compteur = 0;
    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
    }
    function r1(v) { return Math.round(v * 10) / 10; }
    function etoile8d(cx, cy, R) {
        var d = '', ri = R * 0.7654;
        for (var k = 0; k < 16; k++) {
            var a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? ri : R;
            d += (k ? 'L' : 'M') + r1(cx + r * Math.cos(a)) + ' ' + r1(cy + r * Math.sin(a));
        }
        return d + 'Z';
    }
    function rayonsD(cx, cy, R, r, n) {
        var d = '';
        for (var k = 0; k < n * 2; k++) {
            var a = k * Math.PI / n - Math.PI / 2, q = k % 2 ? r : R;
            d += (k ? 'L' : 'M') + r1(cx + q * Math.cos(a)) + ' ' + r1(cy + q * Math.sin(a));
        }
        return d + 'Z';
    }
    function etoile(cx, cy, R, r, n, fill) { return '<path d="' + rayonsD(cx, cy, R, r, n) + '" fill="' + fill + '"/>'; }
    function etoileVille(cx, cy, R) {
        return '<path d="' + rayonsD(cx, cy, R, R * 0.52, 12) + '" fill="#e2562b"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R * 0.36) + '" fill="' + OR + '"/>';
    }
    function icone(type, couleur) {
        var f = couleur || '#fff';
        if (type === 'flore')
            return '<ellipse rx="4.3" ry="7.6" transform="rotate(-35)" fill="' + f + '"/>';
        if (type === 'faune')
            return '<g fill="' + f + '"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5.6" cy="-2.2" r="2.1"/><circle cx="-2" cy="-5.6" r="2.1"/><circle cx="2" cy="-5.6" r="2.1"/><circle cx="5.6" cy="-2.2" r="2.1"/></g>';
        if (type === 'ressource')
            return '<path d="M0 -7.4L5.6 0L0 7.4L-5.6 0Z" fill="' + f + '"/>';
        if (type === 'saveur')
            return '<path d="M-7.6 1.6H7.6Q7.6 7.4 0 7.4Q-7.6 7.4 -7.6 1.6Z" fill="' + f + '"/><path d="M-6.4 .4L0 -7.8L6.4 .4Z" fill="' + f + '"/>';
        if (type === 'artisanat')
            return '<path d="' + etoile8d(0, 0, 8) + '" fill="' + f + '"/>';
        return '<path d="' + rayonsD(0, 0, 8, 3.5, 8) + '" fill="' + f + '"/>';
    }
    function pionDessin(p) {
        return '<path d="M30 33L45 43L49 100H11L15 43Z" fill="' + p.couleur + '"/>' +
            '<path d="M25.5 43.5L30 39L34.5 43.5L37.5 100H22.5Z" fill="' + p.clair + '"/>' +
            etoile(30, 67, 5.4, 2.4, 8, OR) +
            '<circle cx="30" cy="23" r="11.5" fill="#e3b48f"/>' +
            '<path d="M17.5 19.5Q17.5 7 30 7Q42.5 7 42.5 19.5Z" fill="' + p.couleur + '"/>' +
            '<rect x="17" y="17.6" width="26" height="3.6" rx="1.8" fill="' + OR + '"/>' +
            '<circle cx="25.6" cy="25.6" r="1.5" fill="' + ENCRE + '"/><circle cx="34.4" cy="25.6" r="1.5" fill="' + ENCRE + '"/>' +
            '<path d="M26 29.6Q30 33 34 29.6" fill="none" stroke="' + ENCRE + '" stroke-width="1.4" stroke-linecap="round"/>';
    }
    function pion(id, classe) {
        var p = typeof id === 'string' ? D.pion(id) : id;
        return '<svg class="' + (classe || 'pion-svg') + '" viewBox="0 0 60 104" aria-hidden="true">' + pionDessin(p) + '</svg>';
    }
    function buste(id) {
        var p = D.pion(id);
        return '<svg class="buste" viewBox="6 2 48 48" aria-hidden="true"><rect x="6" y="2" width="48" height="48" fill="' + p.clair + '" opacity=".35"/>' + pionDessin(p) + '</svg>';
    }
    function vagues(y, coul, h) {
        return '<path d="M0 ' + y + 'q8 -7 16 0t16 0t16 0t16 0t16 0t16 0t16 0V100H0Z" fill="' + coul + '"' + (h ? ' opacity="' + h + '"' : '') + '/>';
    }
    function poisson(tx, ty) {
        return '<g transform="translate(' + tx + ' ' + ty + ')"><path d="M0 14Q22 0 48 14Q22 28 0 14Z" fill="#5f93b8"/><path d="M1 15Q22 26 48 14Q22 30 1 15Z" fill="#dfeef4"/><path d="M46 14L60 6L56 14L60 22Z" fill="#5f93b8"/><circle cx="10" cy="12.5" r="1.9" fill="' + ENCRE + '"/><path d="M17 9Q20 14 17 19" fill="none" stroke="#3f7396" stroke-width="1.2"/></g>';
    }
    var soleilRayons = (function () {
        var s = '';
        for (var k = 0; k < 12; k++) {
            var a = k * Math.PI / 6;
            s += '<path d="M' + r1(50 + 25 * Math.cos(a)) + ' ' + r1(50 + 25 * Math.sin(a)) + 'L' + r1(50 + 34 * Math.cos(a)) + ' ' + r1(50 + 34 * Math.sin(a)) + '"/>';
        }
        return '<g stroke="#f6b93b" stroke-width="4" stroke-linecap="round">' + s + '</g>';
    })();
    function spiraleD(cx, cy, r0, r1max, tours) {
        var d = '', n = Math.round(tours * 36);
        for (var k = 0; k <= n; k++) {
            var a = k / 36 * Math.PI * 2, r = r0 + (r1max - r0) * k / n;
            d += (k ? 'L' : 'M') + r1(cx + r * Math.cos(a)) + ' ' + r1(cy + r * Math.sin(a));
        }
        return d;
    }
    var ILLUS = {
        'flore-arganier': '<rect width="100" height="100" fill="#fde9b8"/><rect y="72" width="100" height="28" fill="#e3a655"/>' +
            '<path d="M46 76C45 63 40 58 35 50L42 49C44 55 47 56 49 60C50 52 54 50 59 45L64 49C58 54 55 58 55 76Z" fill="#7a4a24"/>' +
            '<ellipse cx="50" cy="40" rx="35" ry="16" fill="#3f8f46"/><ellipse cx="37" cy="36" rx="18" ry="10" fill="#57a85a"/><ellipse cx="65" cy="38" rx="16" ry="9" fill="#57a85a"/>' +
            '<g fill="#e8c23a"><circle cx="28" cy="43" r="2.2"/><circle cx="51" cy="47" r="2.2"/><circle cx="72" cy="43" r="2.2"/><circle cx="43" cy="32" r="2.2"/></g>' +
            '<g transform="translate(54 15)"><rect y="5" width="15" height="9" rx="3.5" fill="#fff"/><rect x="11.5" width="7" height="7" rx="2.5" fill="#fff"/><path d="M13.5 .5l-1.5 -4.5M17 .5l1.5 -4.5" stroke="#7a4a24" stroke-width="1.4" fill="none" stroke-linecap="round"/><rect x="2" y="13" width="2.2" height="6" fill="#7a4a24"/><rect x="10.5" y="13" width="2.2" height="6" fill="#7a4a24"/><circle cx="16" cy="3" r=".9" fill="' + ENCRE + '"/></g>',
        'flore-cedre': '<rect width="100" height="100" fill="#d6ecf2"/><path d="M0 78L26 42L44 62L62 34L100 80V100H0Z" fill="#a9c6cf"/><path d="M55.5 44L62 34L69.5 45L64 42L61 47Z" fill="#fff"/>' +
            '<rect y="78" width="100" height="22" fill="#7fae5a"/><rect x="46" y="60" width="8" height="25" fill="#7a4a24"/>' +
            '<g fill="#1f6b3a"><ellipse cx="50" cy="67" rx="31" ry="6.2"/><ellipse cx="50" cy="55" rx="25" ry="6"/><ellipse cx="50" cy="43" rx="19" ry="5.6"/><ellipse cx="50" cy="32" rx="13" ry="5"/><ellipse cx="50" cy="22" rx="7" ry="4.6"/></g>' +
            '<g fill="#2f8a4c"><ellipse cx="44" cy="65" rx="18" ry="2.8"/><ellipse cx="46" cy="53" rx="14" ry="2.8"/><ellipse cx="47" cy="41.4" rx="10" ry="2.5"/><ellipse cx="48" cy="30.6" rx="6" ry="2.2"/></g>',
        'flore-palmier': '<rect width="100" height="100" fill="#fde2a2"/><circle cx="78" cy="24" r="10" fill="#f6b93b"/><path d="M0 82Q30 66 56 80T100 76V100H0Z" fill="#e89a3c"/>' +
            '<path d="M44 88Q50 60 46 38" fill="none" stroke="#8a5a2b" stroke-width="6.5" stroke-linecap="round"/>' +
            '<g fill="none" stroke="#2f8a4c" stroke-width="5.5" stroke-linecap="round"><path d="M46 38Q30 26 15 38"/><path d="M46 38Q36 19 19 20"/><path d="M46 38Q48 20 40 9"/><path d="M46 38Q58 21 73 23"/><path d="M46 38Q64 30 77 45"/><path d="M46 38Q55 44 59 57"/></g>' +
            '<g fill="#c2571a"><circle cx="42" cy="45" r="3.2"/><circle cx="48.5" cy="47" r="3.2"/><circle cx="45" cy="51.5" r="3.2"/></g>',
        'flore-rose': '<rect width="100" height="100" fill="#fde4e4"/><path d="M50 60Q48 78 52 98" fill="none" stroke="#2f8a4c" stroke-width="4.5" stroke-linecap="round"/>' +
            '<path d="M50 80Q34 71 29 82Q42 90 50 80Z" fill="#3f9c4b"/><path d="M51 73Q66 62 73 73Q60 83 51 73Z" fill="#3f9c4b"/>' +
            '<circle cx="50" cy="39" r="25" fill="#e0527d"/><path d="M29 33Q50 12 71 33Q63 56 50 61Q37 56 29 33Z" fill="#ec7a9c"/>' +
            '<path d="M37 36Q50 21 63 36Q59 51 50 53Q41 51 37 36Z" fill="#e0527d"/><path d="M43.5 38Q50 29 56.5 38Q54.5 46.5 50 46.5Q45.5 46.5 43.5 38Z" fill="#f4a3bb"/>',
        'flore-olivier': '<rect width="100" height="100" fill="#eef3d3"/><rect y="80" width="100" height="20" fill="#c9b36a"/>' +
            '<path d="M43 84C46 70 39 64 44 53L56 53C61 64 54 70 58 84Z" fill="#7a5a36"/>' +
            '<g fill="#7f9a5a"><circle cx="35" cy="44" r="18"/><circle cx="63" cy="42" r="20"/><circle cx="50" cy="29" r="18"/></g><g fill="#9db574"><circle cx="41" cy="35" r="10"/><circle cx="63" cy="33" r="9"/></g>' +
            '<g fill="#2b2f1f"><ellipse cx="33" cy="51" rx="2.7" ry="3.5"/><ellipse cx="52" cy="47" rx="2.7" ry="3.5"/><ellipse cx="71" cy="51" rx="2.7" ry="3.5"/><ellipse cx="58" cy="24" rx="2.7" ry="3.5"/><ellipse cx="43" cy="22" rx="2.7" ry="3.5"/></g>',
        'flore-figuier': '<rect width="100" height="100" fill="#fde9b8"/><rect y="84" width="100" height="16" fill="#e3a655"/>' +
            '<g fill="#4fa457"><ellipse cx="50" cy="68" rx="15" ry="20"/><ellipse cx="30" cy="50" rx="11" ry="15" transform="rotate(-24 30 50)"/><ellipse cx="70" cy="48" rx="11" ry="15" transform="rotate(22 70 48)"/><ellipse cx="52" cy="36" rx="9.5" ry="12.5"/></g>' +
            '<g fill="#d7347a"><ellipse cx="22" cy="34" rx="4.6" ry="6.2" transform="rotate(-24 22 34)"/><ellipse cx="78" cy="32" rx="4.6" ry="6.2" transform="rotate(22 78 32)"/><ellipse cx="52" cy="20" rx="4.6" ry="6.2"/></g>' +
            '<g fill="#fff4dc"><circle cx="46" cy="62" r="1.3"/><circle cx="55" cy="68" r="1.3"/><circle cx="48" cy="76" r="1.3"/><circle cx="30" cy="48" r="1.3"/><circle cx="70" cy="50" r="1.3"/><circle cx="52" cy="38" r="1.3"/><circle cx="56" cy="58" r="1.3"/><circle cx="43" cy="70" r="1.3"/><circle cx="33" cy="56" r="1.3"/><circle cx="67" cy="42" r="1.3"/></g>',
        'flore-menthe': '<rect width="100" height="100" fill="#e3f4dc"/><path d="M50 96Q48 60 52 16" fill="none" stroke="#2f8a4c" stroke-width="3.6" stroke-linecap="round"/>' +
            '<g fill="#4db35a"><path d="M50 82Q30 80 23 63Q42 61 50 82Z"/><path d="M51 80Q72 76 79 59Q60 59 51 80Z"/><path d="M50 61Q32 57 27 42Q44 42 50 61Z"/><path d="M51 59Q70 55 75 40Q58 40 51 59Z"/><path d="M51 41Q38 37 35 24Q48 26 51 41Z"/><path d="M52 39Q66 35 69 22Q56 24 52 39Z"/><path d="M52 23Q45 14 52 5Q59 14 52 23Z"/></g>' +
            '<g fill="none" stroke="#2f8a4c" stroke-width="1.3" stroke-linecap="round"><path d="M48 79L30 67"/><path d="M53 77L72 63"/><path d="M48 58L33 47"/><path d="M53 56L69 45"/><path d="M50 38L40 29"/><path d="M53 36L64 27"/></g>',
        'flore-amandier': '<rect width="100" height="100" fill="#e6f1fb"/><rect y="84" width="100" height="16" fill="#9ccf7a"/>' +
            '<path d="M50 88V56M50 64L32 42M50 58L68 38M40 52L25 54M60 48L77 50M50 56V30" fill="none" stroke="#7a4a24" stroke-width="4.2" stroke-linecap="round"/>' +
            '<g fill="#f7b6cf"><circle cx="30" cy="38" r="8.5"/><circle cx="70" cy="34" r="8.5"/><circle cx="50" cy="24" r="9.5"/><circle cx="21" cy="54" r="7.5"/><circle cx="81" cy="50" r="7.5"/><circle cx="40" cy="30" r="6.5"/><circle cx="60" cy="26" r="6.5"/></g>' +
            '<g fill="#fff"><circle cx="34" cy="42" r="4.6"/><circle cx="66" cy="38" r="4.6"/><circle cx="52" cy="28" r="5"/><circle cx="25" cy="52" r="3.7"/><circle cx="77" cy="50" r="3.7"/></g><g fill="#e0527d"><circle cx="34" cy="42" r="1.5"/><circle cx="66" cy="38" r="1.5"/><circle cx="52" cy="28" r="1.6"/><circle cx="25" cy="52" r="1.2"/><circle cx="77" cy="50" r="1.2"/></g>',
        'faune-magot': '<rect width="100" height="100" fill="#dcefd7"/><rect y="86" width="100" height="14" fill="#7a4a24"/>' +
            '<ellipse cx="50" cy="76" rx="23" ry="18" fill="#b98a55"/><ellipse cx="50" cy="80" rx="12" ry="11" fill="#d9b888"/>' +
            '<circle cx="28" cy="40" r="7.5" fill="#b98a55"/><circle cx="72" cy="40" r="7.5" fill="#b98a55"/><circle cx="28" cy="40" r="3.8" fill="#e8b7a0"/><circle cx="72" cy="40" r="3.8" fill="#e8b7a0"/>' +
            '<circle cx="50" cy="42" r="23" fill="#c79a63"/><path d="M35.5 40Q35.5 27 46 30Q50 31.5 54 30Q64.5 27 64.5 40Q64.5 57 50 59Q35.5 57 35.5 40Z" fill="#f0cfae"/>' +
            '<circle cx="43" cy="40" r="2.6" fill="' + ENCRE + '"/><circle cx="57" cy="40" r="2.6" fill="' + ENCRE + '"/><ellipse cx="50" cy="47.5" rx="2.8" ry="1.7" fill="#8a5a3a"/>' +
            '<path d="M44 52Q50 56 56 52" fill="none" stroke="#8a5a3a" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="35" cy="88" rx="7.5" ry="4.2" fill="#c79a63"/><ellipse cx="65" cy="88" rx="7.5" ry="4.2" fill="#c79a63"/>',
        'faune-fennec': '<rect width="100" height="100" fill="#fbe0a6"/><path d="M0 86Q50 72 100 86V100H0Z" fill="#e89a3c"/>' +
            '<path d="M28 53L15 7L47 36Z" fill="#e8b979"/><path d="M72 53L85 7L53 36Z" fill="#e8b979"/><path d="M29 45L21 18L41 36Z" fill="#f4c9b0"/><path d="M71 45L79 18L59 36Z" fill="#f4c9b0"/>' +
            '<path d="M25.5 50Q25.5 32 50 32Q74.5 32 74.5 50Q74.5 65 50 86Q25.5 65 25.5 50Z" fill="#edc388"/><path d="M38 60Q50 52 62 60Q58 75 50 86Q42 75 38 60Z" fill="#fff6e3"/>' +
            '<circle cx="40" cy="52" r="3.2" fill="' + ENCRE + '"/><circle cx="60" cy="52" r="3.2" fill="' + ENCRE + '"/><circle cx="41" cy="51" r="1" fill="#fff"/><circle cx="61" cy="51" r="1" fill="#fff"/><ellipse cx="50" cy="71" rx="3.6" ry="2.7" fill="' + ENCRE + '"/>',
        'faune-dromadaire': '<rect width="100" height="100" fill="#fde2a2"/><circle cx="82" cy="19" r="9" fill="#f6b93b"/><path d="M0 80Q28 66 54 78T100 74V100H0Z" fill="#e89a3c"/>' +
            '<g fill="#c98a4b"><ellipse cx="43" cy="56" rx="22" ry="11"/><path d="M29 51Q41 20 55 51Z"/><path d="M59 55L69 28L76.5 30L67.5 61Z"/><path d="M67 23H82Q87 26.5 82 31H69Z"/><rect x="25" y="60" width="4.6" height="24"/><rect x="35" y="62" width="4.6" height="22"/><rect x="49" y="62" width="4.6" height="22"/><rect x="58" y="60" width="4.6" height="24"/></g>' +
            '<path d="M31 47Q42 33 53 47V54H31Z" fill="#c8362b"/><path d="M31 50.5H53" stroke="' + OR + '" stroke-width="2.2"/><circle cx="79" cy="26" r="1.3" fill="' + ENCRE + '"/>' +
            '<path d="M21 56Q15 60 17 70" fill="none" stroke="#c98a4b" stroke-width="2.5" stroke-linecap="round"/>',
        'faune-flamant': '<rect width="100" height="100" fill="#d4eef4"/><rect y="78" width="100" height="22" fill="#8fd0e0"/>' +
            '<path d="M10 86q6 -4 12 0t12 0M62 92q6 -4 12 0t12 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M50 60V88M44 60V74L53 80" fill="none" stroke="#e96a8d" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<ellipse cx="46" cy="50" rx="18.5" ry="12.5" fill="#f58aa8"/><path d="M33 46Q46 37 61 48Q48 55 33 46Z" fill="#e96a8d"/>' +
            '<path d="M60 46Q77 40 70 26Q66 16 74 14" fill="none" stroke="#f58aa8" stroke-width="5.8" stroke-linecap="round"/><circle cx="76" cy="14" r="5.4" fill="#f58aa8"/>' +
            '<path d="M79.5 12.5L91 17L80 20.5Z" fill="#fff6e3"/><path d="M85.5 14.8L91 17L84.5 19Z" fill="' + ENCRE + '"/><circle cx="77" cy="13" r="1.2" fill="' + ENCRE + '"/>',
        'faune-dauphin': '<rect width="100" height="100" fill="#cfeaf2"/><circle cx="20" cy="22" r="9" fill="#f6d77a"/>' +
            '<path d="M15 68C21 34 52 19 78 33C84 36 88 41 91 46C85 44 80 44 76 46C66 40 45 44 35 71C28 68 22 68 15 68Z" fill="#4f86ad"/>' +
            '<path d="M44 31L52 12L60 30Z" fill="#4f86ad"/><path d="M35 71L24 84L19 71L7 66L20 62Z" fill="#4f86ad"/><path d="M76 46C66 42 50 46 40 63C52 53 64 50 76 46Z" fill="#dff1f6"/>' +
            '<circle cx="76" cy="38" r="1.7" fill="' + ENCRE + '"/>' + vagues(84, '#6fbcd5') + vagues(92, '#4aa3c4'),
        'faune-ibis': '<rect width="100" height="100" fill="#f4e6c8"/><path d="M0 80L30 74L62 82L100 72V100H0Z" fill="#b7895a"/>' +
            '<path d="M44 66V82M54 66V82" stroke="#c8362b" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="48" cy="52" rx="21" ry="14.5" fill="#1f2f3a"/>' +
            '<path d="M29 50Q44 37 67 50Q50 61 29 50Z" fill="#2f5a4c"/><path d="M28 54L12 63L28 61Z" fill="#1f2f3a"/>' +
            '<path d="M63 46Q71 36 67 26" fill="none" stroke="#1f2f3a" stroke-width="6.4" stroke-linecap="round"/><circle cx="67" cy="22" r="6.8" fill="#c8362b"/>' +
            '<path d="M72 22Q87 22 91 39" fill="none" stroke="#c8362b" stroke-width="3.2" stroke-linecap="round"/>' +
            '<path d="M62 20L50 13M62 23L49 20M63 26.5L52 28" stroke="#1f2f3a" stroke-width="2" stroke-linecap="round"/><circle cx="69" cy="21" r="1.3" fill="#fff6e3"/>',
        'faune-gazelle': '<rect width="100" height="100" fill="#fbe7b6"/><path d="M0 84Q40 74 100 84V100H0Z" fill="#e3a655"/>' +
            '<g stroke="#b9854a" stroke-width="3.2" stroke-linecap="round"><path d="M34 62L30 88"/><path d="M42 64L44 88"/><path d="M58 64L56 88"/><path d="M66 62L70 88"/></g>' +
            '<ellipse cx="50" cy="56" rx="22.5" ry="11.5" fill="#d9a05c"/><path d="M29 59Q50 71 71 59Q50 66 29 59Z" fill="#fff6e3"/><path d="M31 58Q50 62.5 69 56" fill="none" stroke="#8a5a2b" stroke-width="2.2"/>' +
            '<path d="M64 50L72 30L79.5 32L72 57Z" fill="#d9a05c"/><ellipse cx="78.5" cy="28" rx="8.5" ry="5.8" fill="#d9a05c" transform="rotate(20 78.5 28)"/>' +
            '<path d="M74 24Q70 10 76 3M79.5 24Q78.5 10 85 5" fill="none" stroke="#3a2a1a" stroke-width="2.4" stroke-linecap="round"/><path d="M70.5 26.5L63 20L70 21.5Z" fill="#d9a05c"/>' +
            '<circle cx="80.5" cy="27" r="1.4" fill="' + ENCRE + '"/><path d="M28 52l-6 -5" stroke="#d9a05c" stroke-width="3.2" stroke-linecap="round"/>',
        'faune-cigogne': '<rect width="100" height="100" fill="#d9eef7"/><path d="M20 100V74h8.5v-7h8.5v7h8.5v-7h8.5v7h8.5v-7h8.5v7H80V100Z" fill="#d98a52"/>' +
            '<ellipse cx="50" cy="68" rx="25" ry="6.4" fill="#7a4a24"/><path d="M28 66l8 -4M44 62l10 2M60 64l10 -3" stroke="#a8743c" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M46 62V46M54 62V46" stroke="#d6402b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="50" cy="40" rx="16.5" ry="10.5" fill="#fff"/>' +
            '<path d="M34 40Q27 46 25 55Q40 51 50 44Z" fill="#1f2f3a"/><path d="M60 36Q69 28 64.5 16" fill="none" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/><circle cx="64.5" cy="13" r="5.4" fill="#fff"/>' +
            '<path d="M68.5 11.5L87 16L68.5 16.5Z" fill="#d6402b"/><circle cx="65.5" cy="12" r="1.2" fill="' + ENCRE + '"/>',
        'ressource-argan': '<rect width="100" height="100" fill="#fdeab7"/><rect y="78" width="100" height="22" fill="#d9a05c"/><rect x="44" y="13" width="12" height="11" rx="2.5" fill="#a8743c"/>' +
            '<path d="M42 24H58V36Q72 42 72 58V76Q72 82 66 82H34Q28 82 28 76V58Q28 42 42 36Z" fill="#fff6e3" opacity=".92"/>' +
            '<path d="M31 56Q31 46 44 40H56Q69 46 69 56V75Q69 79 65 79H35Q31 79 31 75Z" fill="#e2a52e"/><path d="M36 53Q36 46.5 42.5 44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>' +
            '<g fill="#8a5a2b"><ellipse cx="82" cy="84" rx="6.4" ry="8.4" transform="rotate(20 82 84)"/><ellipse cx="15" cy="86" rx="6.4" ry="8.4" transform="rotate(-25 15 86)"/></g><ellipse cx="90" cy="92" rx="3.8" ry="5.2" fill="#f1dfb5"/>',
        'ressource-safran': '<rect width="100" height="100" fill="#efe3f7"/><path d="M50 98V62" stroke="#3f9c4b" stroke-width="4.4" stroke-linecap="round"/>' +
            '<path d="M50 92Q36 86 33 71M50 90Q64 84 67 71" fill="none" stroke="#3f9c4b" stroke-width="3.2" stroke-linecap="round"/>' +
            '<g fill="#8f5fd0"><ellipse cx="50" cy="37" rx="9.5" ry="25"/><ellipse cx="50" cy="40" rx="9.5" ry="24" transform="rotate(-36 50 62)"/><ellipse cx="50" cy="40" rx="9.5" ry="24" transform="rotate(36 50 62)"/></g>' +
            '<g fill="#7b4bb7"><ellipse cx="50" cy="42" rx="7" ry="21" transform="rotate(-18 50 62)"/><ellipse cx="50" cy="42" rx="7" ry="21" transform="rotate(18 50 62)"/></g>' +
            '<g fill="none" stroke="#d6402b" stroke-width="2.8" stroke-linecap="round"><path d="M50 60Q48 44 41 33"/><path d="M50 60V29"/><path d="M50 60Q52 44 59 33"/></g><g fill="' + OR + '"><circle cx="45.5" cy="52" r="2.2"/><circle cx="54.5" cy="52" r="2.2"/></g>',
        'ressource-dattes': '<rect width="100" height="100" fill="#fbe7b6"/>' +
            '<path d="M50 3Q46 24 50 40M50 26Q34 32 30 46M50 26Q66 32 70 46M50 34Q42 44 42 56M50 34Q58 44 58 56" fill="none" stroke="#d98a2b" stroke-width="3.2" stroke-linecap="round"/>' +
            '<g fill="#7a3d1a"><ellipse cx="30" cy="54" rx="7.2" ry="10.4"/><ellipse cx="70" cy="54" rx="7.2" ry="10.4"/><ellipse cx="42" cy="64" rx="7.2" ry="10.4"/><ellipse cx="58" cy="64" rx="7.2" ry="10.4"/><ellipse cx="50" cy="50" rx="7.2" ry="10.4"/><ellipse cx="34" cy="75" rx="7.2" ry="10.4"/><ellipse cx="66" cy="75" rx="7.2" ry="10.4"/><ellipse cx="50" cy="84" rx="7.2" ry="10.4"/></g>' +
            '<g fill="#b0632f"><ellipse cx="28" cy="51" rx="2" ry="4.2"/><ellipse cx="68" cy="51" rx="2" ry="4.2"/><ellipse cx="40" cy="61" rx="2" ry="4.2"/><ellipse cx="56" cy="61" rx="2" ry="4.2"/><ellipse cx="48" cy="47" rx="2" ry="4.2"/><ellipse cx="32" cy="72" rx="2" ry="4.2"/><ellipse cx="64" cy="72" rx="2" ry="4.2"/><ellipse cx="48" cy="81" rx="2" ry="4.2"/></g>',
        'ressource-phosphate': '<rect width="100" height="100" fill="#e9eef0"/><rect y="80" width="100" height="20" fill="#b99a6b"/><path d="M16 82L25 49L48 35L73 43L85 66L79 82Z" fill="#cdb98f"/>' +
            '<path d="M25 49L48 35L52 58L33 66Z" fill="#dccba6"/><path d="M52 58L73 43L85 66L64 75Z" fill="#b9a377"/>' +
            '<path d="M59 61a7.5 7.5 0 1 1 -7.5 -7.5a5 5 0 1 0 5 5a2.6 2.6 0 1 1 -2.6 -2.6" fill="none" stroke="#7a6a48" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M33 77L37.5 65L42 77Z" fill="#fff6e3"/><path d="M88 80V64M88 71Q81 69 80 62M88 67Q94 65 95 58" fill="none" stroke="#3f9c4b" stroke-width="2.8" stroke-linecap="round"/>',
        'ressource-sardine': '<rect width="100" height="100" fill="#cfeaf2"/><g transform="rotate(-14 50 50)">' + poisson(12, 16) + poisson(30, 40) + poisson(10, 62) + '</g>' +
            '<g fill="#fff" opacity=".85"><circle cx="84" cy="22" r="3.4"/><circle cx="90" cy="34" r="2.2"/><circle cx="12" cy="52" r="2.4"/></g>',
        'ressource-ghassoul': '<rect width="100" height="100" fill="#f3e4d0"/><rect y="76" width="100" height="24" fill="#d8b98f"/><path d="M19 50H81Q81 79 50 79Q19 79 19 50Z" fill="#c8693a"/>' +
            '<ellipse cx="50" cy="50" rx="31" ry="8.4" fill="#8a5a3a"/><ellipse cx="50" cy="49" rx="23" ry="5.2" fill="#a8744c"/><path d="M29 62l6 6l6 -6l6 6l6 -6l6 6l6 -6l6 6" fill="none" stroke="#fff6e3" stroke-width="2.2" stroke-linejoin="round"/>' +
            '<g fill="#9a6a44"><path d="M8 88l11 -9l9 6l-4 9Z"/><path d="M75 90l8 -9l11 4l-6 11Z"/></g><g fill="#fff" opacity=".92"><circle cx="72" cy="28" r="5.6"/><circle cx="83" cy="17" r="3.6"/><circle cx="63" cy="18" r="2.8"/></g>',
        'ressource-soleil': '<rect width="100" height="100" fill="#fde2a2"/><circle cx="50" cy="25" r="13" fill="#f6b93b"/>' +
            '<g stroke="#f6b93b" stroke-width="3.2" stroke-linecap="round"><path d="M50 6V2"/><path d="M30 25H26"/><path d="M74 25H70"/><path d="M35.5 10.5L32.5 7.5"/><path d="M64.5 10.5L67.5 7.5"/></g>' +
            '<rect y="62" width="100" height="38" fill="#e3a655"/><rect x="47" y="35" width="6" height="34" fill="#8a8f98"/><rect x="43.5" y="30" width="13" height="9" rx="2" fill="#fff6e3"/>' +
            '<g fill="#4a86c5"><path d="M7 72h18l-4 10h-18Z"/><path d="M29 72h14l-2 10h-14Z"/><path d="M57 72h14l2 10h-14Z"/><path d="M75 72h18l4 10h-18Z"/><path d="M11 86h18l-3 9h-18Z"/><path d="M33 86h14l-1 9h-14Z"/><path d="M53 86h14l1 9h-14Z"/><path d="M71 86h18l3 9h-18Z"/></g>' +
            '<g stroke="#fff" stroke-width="1.1" opacity=".75"><path d="M10 74.5h12"/><path d="M32 74.5h9"/><path d="M59 74.5h9"/><path d="M78 74.5h12"/></g>',
        'ressource-zellige': '<rect width="100" height="100" fill="#fff6e3"/><rect x="9" y="9" width="82" height="82" fill="#1c4fa0"/><path d="' + etoile8d(50, 50, 31) + '" fill="#fff6e3"/><path d="' + etoile8d(50, 50, 19) + '" fill="#e2a52e"/><circle cx="50" cy="50" r="7" fill="#1d7a6c"/>' +
            '<g fill="#d2562b"><path d="M9 9h17l-17 17Z"/><path d="M91 9v17l-17 -17Z"/><path d="M9 91v-17l17 17Z"/><path d="M91 91h-17l17 -17Z"/></g>' +
            '<g fill="#1d7a6c"><path d="M50 9l8 8h-16Z"/><path d="M50 91l8 -8h-16Z"/><path d="M9 50l8 8v-16Z"/><path d="M91 50l-8 8v-16Z"/></g>',
        'evenement-the': '<rect width="100" height="100" fill="#fbe7b6"/><circle cx="50" cy="48" r="41" fill="#f9dc8c"/>' +
            '<path d="M64 41L87 26L89.5 32.5L68 51Z" fill="#b9801f"/><path d="M31 40Q15 37 17.5 48Q20 57 33 54" fill="none" stroke="#b9801f" stroke-width="4.4"/>' +
            '<path d="M29 45Q29 30 48 30Q67 30 67 45Q67 63 48 63Q29 63 29 45Z" fill="#e2a52e"/><path d="M38.5 31Q48 19 57.5 31Z" fill="#b9801f"/><circle cx="48" cy="21.5" r="3.2" fill="#b9801f"/>' +
            '<path d="' + rayonsD(48, 46.5, 9, 3.8, 8) + '" fill="#fff6e3"/><rect x="33" y="69" width="11" height="15" fill="#c8362b"/><rect x="52" y="69" width="11" height="15" fill="#c8362b"/><path d="M33 73.5h11M52 73.5h11" stroke="' + OR + '" stroke-width="1.6"/>',
        'evenement-tempete': '<rect width="100" height="100" fill="#f3d9a4"/>' +
            '<path d="' + spiraleD(50, 50, 3, 35, 3.25) + '" fill="none" stroke="#a8743c" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<g fill="#c98a4b"><circle cx="82" cy="18" r="2.6"/><circle cx="90" cy="42" r="2"/><circle cx="18" cy="82" r="2.6"/><circle cx="9" cy="56" r="2"/><circle cx="74" cy="90" r="2.2"/><circle cx="26" cy="10" r="2.2"/><circle cx="88" cy="76" r="1.6"/></g>',
        'evenement-souk': '<rect width="100" height="100" fill="#f9d9c4"/><path d="M50 4V18" stroke="#8a4b1f" stroke-width="3.2"/><path d="M40 18H60L64 26H36Z" fill="#b9801f"/>' +
            '<path d="M36 26H64L73 47L64 77H36L27 47Z" fill="#d2562b"/><path d="M36 77H64L60 88H40Z" fill="#b9801f"/>' +
            '<path d="M36 26L27 47L36 77M64 26L73 47L64 77" fill="none" stroke="#a53d1b" stroke-width="1.6"/>' +
            etoile(50, 39, 6.5, 2.8, 8, OR) + etoile(41, 54, 5.5, 2.4, 8, '#7fd0e6') + etoile(59, 55, 5.5, 2.4, 8, '#7fd0e6') + etoile(50, 68, 6, 2.6, 8, OR),
        'evenement-train': '<rect width="100" height="100" fill="#d9ecf7"/><path d="M0 79H100" stroke="#8a8f98" stroke-width="2.4"/>' +
            '<path d="M22 40H62Q85 40 91 62V69H22Z" fill="#2f6db5"/><path d="M22 40H62Q77 40 85 52.5H22Z" fill="#fff"/>' +
            '<g fill="#bfe0f2"><rect x="28" y="44" width="10" height="7" rx="1.6"/><rect x="42" y="44" width="10" height="7" rx="1.6"/><rect x="56" y="44" width="10" height="7" rx="1.6"/></g>' +
            '<path d="M70 44Q79 46 83.5 52.5H70Z" fill="' + ENCRE + '"/><path d="M22 60.5H90.5" stroke="' + OR + '" stroke-width="2.6"/><circle cx="36" cy="71" r="5.4" fill="' + ENCRE + '"/><circle cx="73" cy="71" r="5.4" fill="' + ENCRE + '"/>' +
            '<path d="M3 46H16M8 54.5H18M1 63H16" stroke="#2f6db5" stroke-width="2.8" stroke-linecap="round"/>',
        'evenement-chaud': '<rect width="100" height="100" fill="#fde2a2"/><circle cx="50" cy="50" r="38" fill="#f9dc8c"/>' + soleilRayons +
            '<circle cx="50" cy="50" r="20.5" fill="#f6b93b"/><circle cx="43" cy="46" r="2.6" fill="' + ENCRE + '"/><circle cx="57" cy="46" r="2.6" fill="' + ENCRE + '"/>' +
            '<path d="M42 55Q50 62.5 58 55" fill="none" stroke="' + ENCRE + '" stroke-width="2.6" stroke-linecap="round"/>',
        'evenement-riad': '<rect width="100" height="100" fill="#fbe7b6"/><circle cx="50" cy="46" r="32" fill="#f6e0a0"/>' +
            '<path d="M15 88V42h6v-7h6v7h6v-7h6V54H61V35h6v7h6v-7h6v7h6V88Z" fill="#c98a4b"/><path d="M39 54v-6h5.5v6M47.2 54v-6h5.6v6M55.5 54v-6H61v6" fill="#c98a4b"/>' +
            '<path d="M43.5 88V71a6.5 7.5 0 0 1 13 0V88Z" fill="#8a4b1f"/><rect x="23" y="54" width="6.5" height="9" rx="3.2" fill="#8a4b1f"/><rect x="70.5" y="54" width="6.5" height="9" rx="3.2" fill="#8a4b1f"/>' +
            '<path d="M12 20Q50 33 88 20" fill="none" stroke="#8a4b1f" stroke-width="1.3"/><path d="M22 22.6l6 1.4l-4.4 6Z" fill="#c8362b"/><path d="M38 26.2l6 .8l-3.6 6.4Z" fill="#2f6db5"/><path d="M56 27l6 -.8l-2.4 7Z" fill="#3b9548"/><path d="M72 24l6 -1.4l-1.6 7.4Z" fill="#7c4db8"/>'
    };
    var E = ENCRE;
    ILLUS['saveur-tanjia'] = '<rect width="100" height="100" fill="#fbe1c8"/><ellipse cx="50" cy="86" rx="34" ry="8" fill="#5a3a2a"/>' +
        '<g fill="#f2912e"><path d="M27 86q3 -11 8 -4q2 -9 7 0q4 -8 6 4Z"/><path d="M54 86q3 -10 7 -3q3 -9 7 1q3 -6 5 2Z"/></g><g fill="#f6c443"><path d="M33 86q2 -6 5 0ZM60 86q2 -6 5 0Z"/></g>' +
        '<path d="M41 22H59V31Q74 42 72 61Q70 80 50 80Q30 80 28 61Q26 42 41 31Z" fill="#c9793f"/><path d="M41 31Q30 42 31 60Q33 76 45 79Q36 70 36 56Q36 42 46 31Z" fill="#dd9558"/>' +
        '<rect x="38" y="17" width="24" height="7" rx="3.5" fill="#a85c2a"/><path d="M38 27Q24 27 26 42M62 27Q76 27 74 42" fill="none" stroke="#a85c2a" stroke-width="4.4" stroke-linecap="round"/>' +
        '<path d="M36 13H64L60 19H40Z" fill="#fff6e3"/><path d="M40 10q10 5 20 0" fill="none" stroke="#7a4a24" stroke-width="2.2" stroke-linecap="round"/>';
    ILLUS['saveur-cornes'] = '<rect width="100" height="100" fill="#fbe1ea"/><ellipse cx="50" cy="62" rx="40" ry="24" fill="#fff"/><ellipse cx="50" cy="62" rx="33" ry="18" fill="none" stroke="#1c4fa0" stroke-width="2" stroke-dasharray="4 4"/>' +
        '<g fill="#f0cf98" stroke="#d9a860" stroke-width="1.6"><path d="M22 60Q30 38 52 42Q38 46 34 66Q26 68 22 60Z"/><path d="M46 70Q56 48 78 54Q64 57 58 77Q50 78 46 70Z"/><path d="M40 42Q52 26 72 34Q58 35 50 50Q43 49 40 42Z"/></g>' +
        '<g fill="#fff" opacity=".9"><circle cx="30" cy="54" r="1.2"/><circle cx="36" cy="48" r="1.2"/><circle cx="55" cy="62" r="1.2"/><circle cx="62" cy="58" r="1.2"/><circle cx="52" cy="38" r="1.2"/><circle cx="60" cy="36" r="1.2"/></g>' +
        '<path d="M80 20q-7 2 -6 9q7 -1 6 -9ZM86 30q-7 0 -8 7q7 1 8 -7Z" fill="#3f9c4b"/>';
    ILLUS['artisanat-chapeau'] = '<rect width="100" height="100" fill="#d9f1f0"/><ellipse cx="50" cy="66" rx="43" ry="15" fill="#e2c07a"/><ellipse cx="50" cy="66" rx="43" ry="15" fill="none" stroke="#c49a4c" stroke-width="2"/>' +
        '<path d="M28 64Q30 28 50 28Q70 28 72 64Q50 73 28 64Z" fill="#ecd08f"/><path d="M29 58Q50 66 71 58" fill="none" stroke="#1c4fa0" stroke-width="3.4"/><path d="M33 40Q50 46 67 40M30 50Q50 57 70 50" fill="none" stroke="#c49a4c" stroke-width="1.6"/>' +
        '<g stroke="#14324a" stroke-width="1.4"><path d="M14 66V78M32 76V88M50 80V92M68 76V88M86 66V78"/></g>' +
        '<circle cx="14" cy="80" r="5" fill="#d2402f"/><circle cx="32" cy="90" r="5" fill="#f2c23e"/><circle cx="50" cy="93" r="5" fill="#3b9548"/><circle cx="68" cy="90" r="5" fill="#2f6db5"/><circle cx="86" cy="80" r="5" fill="#c2456b"/>';
    ILLUS['saveur-karane'] = '<rect width="100" height="100" fill="#fde9b8"/><ellipse cx="50" cy="60" rx="41" ry="26" fill="#6b6f78"/><ellipse cx="50" cy="56" rx="37" ry="22" fill="#f1c24a"/>' +
        '<path d="M50 56L84 46A37 22 0 0 1 86 62Z" fill="#6b6f78"/><ellipse cx="42" cy="50" rx="20" ry="9" fill="#d98a2b" opacity=".75"/><ellipse cx="36" cy="48" rx="9" ry="4" fill="#b96a1c" opacity=".6"/>' +
        '<g fill="#8a5a2b"><circle cx="30" cy="62" r="1.3"/><circle cx="44" cy="66" r="1.3"/><circle cx="56" cy="44" r="1.3"/><circle cx="60" cy="70" r="1.3"/><circle cx="24" cy="54" r="1.3"/></g>' +
        '<path d="M70 14q-5 6 0 11t0 11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M82 18q-4 5 0 9t0 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
    ILLUS['artisanat-cuir'] = '<rect width="100" height="100" fill="#f6e3cf"/><g transform="rotate(-14 38 54)"><path d="M16 60Q14 44 30 44H62Q76 46 78 58Q78 66 66 66H24Q16 66 16 60Z" fill="#f2c23e"/><path d="M40 44H62Q76 46 78 58Q70 50 52 52Q42 52 40 44Z" fill="#d99a1c"/><path d="M16 61Q40 70 78 60V64Q40 73 17 65Z" fill="#8a5a2b"/><path d="' + etoile8d(60, 55, 4.6) + '" fill="#c2456b"/></g>' +
        '<g transform="rotate(10 62 74)"><path d="M34 82Q32 68 48 68H74Q88 70 90 81Q90 88 80 88H42Q34 88 34 82Z" fill="#d2562b"/><path d="M56 68H74Q88 70 90 81Q82 74 66 76Q58 76 56 68Z" fill="#a53d1b"/><path d="M34 83Q56 91 90 82V86Q56 94 35 87Z" fill="#6b3a1c"/><path d="' + etoile8d(74, 78, 4.4) + '" fill="#f2c23e"/></g>' +
        '<path d="M70 12h18a4 4 0 0 1 4 4v20a4 4 0 0 1 -4 4H70a4 4 0 0 1 -4 -4V16a4 4 0 0 1 4 -4Z" fill="#8a5a2b"/><path d="M71 12q8 -12 16 0" fill="none" stroke="#6b3a1c" stroke-width="2.6"/><path d="M66 22H92" stroke="#f2c23e" stroke-width="2" stroke-dasharray="2.5 2.5"/>';
    ILLUS['saveur-madfouna'] = '<rect width="100" height="100" fill="#fbe0a6"/><path d="M0 84Q50 72 100 84V100H0Z" fill="#e89a3c"/><circle cx="50" cy="48" r="35" fill="#c98a4b"/><circle cx="50" cy="48" r="31" fill="#e6b872"/>' +
        '<g stroke="#b9854a" stroke-width="2.2"><path d="M50 17V79M19 48H81M28 26L72 70M72 26L28 70"/></g><circle cx="50" cy="48" r="5" fill="#b9854a"/>' +
        '<g fill="#fff6e3"><circle cx="38" cy="30" r="1.5"/><circle cx="62" cy="30" r="1.5"/><circle cx="30" cy="42" r="1.5"/><circle cx="70" cy="42" r="1.5"/><circle cx="30" cy="56" r="1.5"/><circle cx="70" cy="56" r="1.5"/><circle cx="40" cy="68" r="1.5"/><circle cx="60" cy="68" r="1.5"/></g>';
    ILLUS['artisanat-poterie'] = '<rect width="100" height="100" fill="#f3e4d0"/><rect y="78" width="100" height="22" fill="#d8b98f"/><ellipse cx="64" cy="76" rx="30" ry="8" fill="#1f6b46"/><ellipse cx="64" cy="74" rx="30" ry="8" fill="#2f9460"/><ellipse cx="64" cy="74" rx="21" ry="5" fill="#237a4d"/>' +
        '<path d="M12 44H58Q58 74 35 74Q12 74 12 44Z" fill="#2f9460"/><ellipse cx="35" cy="44" rx="23" ry="7" fill="#1f6b46"/><ellipse cx="35" cy="43" rx="17" ry="4.4" fill="#3fae74"/>' +
        '<path d="M18 52Q20 64 30 70" fill="none" stroke="#7fd3a4" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M76 20h10v22q0 8 -5 8t-5 -8Z" fill="#2f9460"/><ellipse cx="81" cy="20" rx="5" ry="2" fill="#1f6b46"/>';
    ILLUS['artisanat-panier'] = '<rect width="100" height="100" fill="#e3f4dc"/><path d="M28 44Q50 4 72 44" fill="none" stroke="#a8743c" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M16 42H84L76 84Q50 92 24 84Z" fill="#e2c07a"/><g stroke="#b98a3c" stroke-width="2"><path d="M18 52H82M20 62H80M22 72H78M24 80H76"/><path d="M30 42L34 86M44 42L45 88M56 42L55 88M70 42L66 86"/></g>' +
        '<path d="M16 42H84" stroke="#a8743c" stroke-width="5" stroke-linecap="round"/><path d="M22 57h56l-1.6 9H23.6Z" fill="#c2456b" opacity=".8"/><path d="M84 20q-12 2 -14 14q12 -2 14 -14Z" fill="#3f9c4b"/>';
    ILLUS['artisanat-daraa'] = '<rect width="100" height="100" fill="#fbe7b6"/><path d="M0 84Q50 74 100 84V100H0Z" fill="#e3a655"/><path d="M38 14H62L92 36L86 78H70V88H30V78H14L8 36Z" fill="#2a6fc0"/><path d="M38 14Q50 30 62 14L58 14Q50 24 42 14Z" fill="#1f4c85"/>' +
        '<path d="M42 28H58V52Q50 60 42 52Z" fill="none" stroke="#f2c23e" stroke-width="2.4"/><path d="' + etoile8d(50, 40, 6) + '" fill="#f2c23e"/><path d="M8 36L20 44M92 36L80 44" stroke="#1f4c85" stroke-width="2"/>' +
        '<path d="M30 84H70" stroke="#f2c23e" stroke-width="2" stroke-dasharray="3 3"/>';
    ILLUS['saveur-the3'] = '<rect width="100" height="100" fill="#fde9b8"/><ellipse cx="50" cy="78" rx="44" ry="12" fill="#b9801f"/><ellipse cx="50" cy="75" rx="44" ry="12" fill="#e2a52e"/><ellipse cx="50" cy="75" rx="36" ry="8.5" fill="none" stroke="#fff6e3" stroke-width="1.6" stroke-dasharray="3 4"/>';
    [[22, '#7a3d12'], [50, '#a85a1c'], [78, '#d08a34']].forEach(function (v) {
        ILLUS['saveur-the3'] += '<g transform="translate(' + v[0] + ' 0)"><path d="M-10 40H10L8 74H-8Z" fill="#fff" opacity=".55"/><path d="M-9.4 52H9.4L8 74H-8Z" fill="' + v[1] + '"/><rect x="-9.6" y="48" width="19.2" height="5" rx="2" fill="#fff6e3"/><path d="M-10 40H10" stroke="#f2c23e" stroke-width="2.4"/><path d="M-6 44V70" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>';
    });
    ILLUS['saveur-the3'] += '<path d="M40 20q-4 5 0 9M52 14q-5 6 0 12M64 20q-4 5 0 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>';
    ILLUS['saveur-huitres'] = '<rect width="100" height="100" fill="#cfeaf2"/><ellipse cx="50" cy="58" rx="43" ry="30" fill="#fff"/><ellipse cx="50" cy="58" rx="36" ry="24" fill="#e8f4f7"/>';
    [[30, 48, -20], [58, 42, 15], [38, 70, 10], [66, 66, -25]].forEach(function (v) {
        ILLUS['saveur-huitres'] += '<g transform="translate(' + v[0] + ' ' + v[1] + ') rotate(' + v[2] + ')"><path d="M-13 0Q-12 -11 0 -10Q13 -9 13 1Q12 10 0 9Q-12 9 -13 0Z" fill="#8f9aa3"/><path d="M-10 0Q-9 -8 0 -7Q10 -6 10 1Q9 7 0 6.4Q-9 6 -10 0Z" fill="#f6f1e4"/><ellipse cx="1" cy="0" rx="5" ry="3.2" fill="#d9cfb5"/></g>';
    });
    ILLUS['saveur-huitres'] += '<g transform="translate(80 30)"><circle r="11" fill="#f6d743"/><circle r="8.4" fill="#fbe98a"/><path d="M0 -8.4V8.4M-8.4 0H8.4M-6 -6L6 6M6 -6L-6 6" stroke="#f6d743" stroke-width="1.2"/></g>';
    ILLUS['artisanat-fibule'] = '<rect width="100" height="100" fill="#d9f1f0"/><circle cx="50" cy="22" r="13" fill="none" stroke="#9aa5ad" stroke-width="5"/><circle cx="50" cy="22" r="13" fill="none" stroke="#e6ecef" stroke-width="1.6"/>' +
        '<path d="M50 30L84 86H16Z" fill="#b8c2c9"/><path d="M50 30L84 86H50Z" fill="#9aa5ad"/><path d="M50 44L72 80H28Z" fill="none" stroke="#fff" stroke-width="1.8"/>' +
        '<circle cx="50" cy="66" r="7.5" fill="#c2456b"/><circle cx="50" cy="66" r="3.4" fill="#f2c23e"/><circle cx="36" cy="78" r="3" fill="#1b8a8f"/><circle cx="64" cy="78" r="3" fill="#1b8a8f"/><circle cx="50" cy="49" r="2.6" fill="#1b8a8f"/>' +
        '<path d="M50 9V34" stroke="#6b767e" stroke-width="2.6" stroke-linecap="round"/><g fill="#9aa5ad"><circle cx="16" cy="90" r="3.4"/><circle cx="84" cy="90" r="3.4"/></g>';
    function illu(cle) { return ILLUS[cle] || '<rect width="100" height="100" fill="#fbe7b6"/>'; }
    var PICTOS = { soleil: 'evenement-chaud', riad: 'evenement-riad', train: 'evenement-train', chameau: 'faune-dromadaire', arbre: 'flore-cedre', the: 'evenement-the', safran: 'ressource-safran', fennec: 'faune-fennec' };
    function picto(nom) {
        if (nom === 'voilier')
            return '<rect width="100" height="100" fill="#3d8fb5"/>' + voilierDessin(50, 70, 2.1) + vagues(86, '#6fbcd5');
        return illu(PICTOS[nom] || nom);
    }
    function voilierDessin(x, y, e) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')"><path d="M-1 -27V2" stroke="' + ENCRE + '" stroke-width="1.6"/><path d="M-2.5 -25L-13 0H-2.5Z" fill="#fff"/><path d="M.5 -19L10 0H.5Z" fill="' + OR + '"/><path d="M-15 2H13L9 9H-11Z" fill="#c8482b"/></g>';
    }
    function carteHTML(c, o) {
        o = o || {};
        var coul = D.COULEURS[c.couleur], t = TDM.t, tx = TDM.tx;
        var recto = '<div class="carte-face carte-recto"><span class="carte-type">' + t(coul.nom) + '</span><div class="carte-cadre">' +
            '<div class="carte-illu"><svg viewBox="0 0 100 100" aria-hidden="true">' + illu(c.cle) + '</svg></div>' +
            '<h3 class="carte-nom">' + esc(tx(c, 'nom')) + '</h3><p class="carte-texte">' + D.typo(esc(tx(c, 'texte'))) + '</p></div></div>';
        var dos;
        if (o.fiche && c.saviez) {
            dos = '<div class="carte-face carte-dos carte-fiche"><span class="carte-type">' + t('Le saviez-vous ?') + '</span><div class="carte-cadre">' +
                '<h3 class="carte-nom">' + esc(tx(c, 'nom')) + '</h3><p class="carte-texte">' + D.typo(esc(tx(c, 'saviez'))) + '</p>' +
                '<p class="carte-lieu"><svg viewBox="-9 -9 18 18" aria-hidden="true">' + icone(c.couleur, coul.teinte) + '</svg>' + esc(tx(c, 'lieu')) + '</p></div></div>';
        }
        else {
            dos = '<div class="carte-face carte-dos"><div class="carte-dos-cadre"><svg viewBox="-13 -13 26 26" aria-hidden="true">' + icone(c.couleur) + '</svg></div></div>';
        }
        return '<div class="carte carte--' + c.couleur + (o.classe ? ' ' + o.classe : '') + '" data-cle="' + c.cle + '"><div class="carte-in">' + dos + recto + '<div class="carte-reflet" aria-hidden="true"></div></div></div>';
    }
    function miniCarteHTML(c) {
        return '<span class="mini mini--' + c.couleur + '"><span class="mini-illu"><svg viewBox="0 0 100 100" aria-hidden="true">' + illu(c.cle) + '</svg></span><span class="mini-nom">' + esc(TDM.tx(c, 'nom')) + '</span></span>';
    }
    var T = ' fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
    var ONDES = '<path d="M-38 36q4.75 -5 9.5 0t9.5 0t9.5 0t9.5 0t9.5 0t9.5 0t9.5 0t9.5 0"' + T + '/>';
    var MOTIFS = {
        koutoubia: '<g' + T + '><path d="M-14 34V-12H10V34"/><path d="M-14 -12v-6h5v6M-4.5 -12v-6h5v6M5 -12v-6h5v6"/><path d="M-7 -18V-29H3V-18"/><path d="M-2 -29V-38"/><path d="M-7 34V17a5 6 0 0 1 10 0V34"/><path d="M-6 -1a4 5 0 0 1 8 0v5h-8Z"/><path d="M-38 34H38"/><path d="M26 34V10M26 10q-9 -5 -13 4M26 10q9 -5 13 4M26 10q-3 -11 -10 -11M26 10q4 -11 11 -10"/></g>',
        mosquee: '<g' + T + '><path d="M10 26V-28H22V26"/><path d="M12 -28V-36H20V-28"/><path d="M16 -36V-42"/><path d="M-36 26V4L-13 -9L10 4"/><path d="M-29 26V15a5 5 0 0 1 10 0V26M-11 26V15a5 5 0 0 1 10 0V26"/><path d="M13 -14h6M13 -2h6"/></g>' + ONDES,
        phare: '<g' + T + '><path d="M-8 28L-5 -12H5L8 28Z"/><path d="M-7.5 -12H7.5V-23H-7.5Z"/><path d="M-10 -23L0 -31L10 -23"/><path d="M12 -19L36 -27M12 -16L36 -9M-12 -19L-36 -27M-12 -16L-36 -9"/><path d="M-6.4 4H6.4M-7.2 15H7.2"/></g>' + ONDES,
        porte: '<g' + T + '><path d="M-31 34V-17H31V34"/><path d="M-31 -17v-8h9v8M-11 -17v-8h9v8M2 -17v-8h9v8M22 -17v-8h9v8"/><path d="M-12 34V11a13.5 14 0 1 1 24 0V34"/><path d="M-38 34H38"/><path d="M-22 -6h4M18 -6h4"/></g>',
        zellige: '<g' + T + '><path d="' + etoile8d(0, 0, 33) + '"/><path d="' + etoile8d(0, 0, 17) + '"/><circle r="5.5" fill="currentColor"/><path d="M0 -17V-33M0 17V33M-17 0H-33M17 0H33"/></g>',
        dunes: '<g' + T + '><circle cx="15" cy="-17" r="9.5"/><path d="M15 -33v-5M31.5 -17h5M26.6 -28.6l3.6 -3.6M3.4 -28.6l-3.6 -3.6"/><path d="M-38 18Q-18 -10 -2 10Q10 -4 38 20"/><path d="M-38 33Q-10 13 8 28Q22 17 38 32"/><path d="M-2 10Q-10 17 -15 30"/></g>',
        palmier: '<g' + T + '><path d="M-14 34Q-9 9 -15 -11" stroke-width="4.4"/><path d="M-15 -11q-13 -9 -21 4M-15 -11q-7 -16 -20 -14M-15 -11q4 -16 17 -15M-15 -11q14 -7 19 7M-15 -11q-1 -14 1 -24"/><path d="M16 34V1"/><path d="M5 1H30L36 8L30 15H5Z"/></g><text x="17.5" y="12" font-family="Outfit,\'Avenir Next\',\'Segoe UI\',sans-serif" font-weight="700" font-size="9.5" text-anchor="middle" fill="currentColor">52 j</text>',
        ksar: '<g' + T + '><path d="M-33 34L-29 -13H-14L-10 34"/><path d="M10 34L14 -13H29L33 34"/><path d="M-11 5H11"/><path d="M-29 -13v-7h4.5v7M-18.5 -13v-7h4.5v7M14 -13v-7h4.5v7M24.5 -13v-7h4.5v7"/><path d="M-5 34V21a5 6 0 0 1 10 0V34"/><path d="M-38 34H38"/><path d="M-24 0v6M-19 0v6M19 0v6M24 0v6"/></g>',
        dromadaire: '<g fill="currentColor"><ellipse cx="-5" cy="6" rx="21" ry="10.5"/><path d="M-19 1Q-6 -30 8 1Z"/><path d="M12 5L22 -21L29 -19L21 10Z"/><path d="M20 -26H33Q37.5 -22.5 33 -19H22Z"/><rect x="-22" y="10" width="4.4" height="24"/><rect x="-12" y="12" width="4.4" height="22"/><rect x="3" y="12" width="4.4" height="22"/><rect x="12" y="10" width="4.4" height="24"/></g><path d="M-26 5q-6 4 -4 14"' + T + '/>',
        tente: '<g' + T + '><path d="M-35 30L0 -15L35 30Z"/><path d="M-10 30L0 6L10 30"/><path d="M0 -15V-29"/><path d="M0 -29l11 4l-11 4" fill="currentColor"/><path d="M-39 30H39"/><path d="M25 -27a8 8 0 1 0 7 13a6.2 6.2 0 1 1 -7 -13Z" fill="currentColor"/></g>',
        kite: '<path d="M-32 -22Q-8 -42 20 -27Q-6 -30 -32 -22Z" fill="currentColor"/><g' + T + '><path d="M-30 -21L8 13M18 -26L11 13" stroke-width="1.6"/><path d="M10 15L8 25M1 28L19 25"/></g><circle cx="10" cy="10" r="3.8" fill="currentColor"/>' + ONDES,
        barque: '<g' + T + '><path d="M-29 12H29L21 27H-21Z"/><path d="M-3 12V-24"/><path d="M-3 -22L18 8H-3Z"/><circle cx="-22" cy="-19" r="7.5"/><path d="M-22 -31v-4M-34 -19h-4M-30.5 -27.5l-3 -3"/></g>' + ONDES
    };
    var POLICE = "Outfit,'Avenir Next','Segoe UI',sans-serif";
    var POLICE_AR = "'Al Nile','Geeza Pro','Sakkal Majalla','Arabic Typesetting','Noto Naskh Arabic','Segoe UI','DejaVu Sans',sans-serif";
    function tamponDessin(id, uid) {
        var v = D.VILLES[id], nom = esc(v.nom.toUpperCase()), ar = v.ar, s = '';
        var tx = ' font-family="' + POLICE + '" font-weight="700" fill="currentColor"';
        var tar = ' font-family="' + POLICE_AR + '" font-weight="700" fill="currentColor" direction="rtl" text-anchor="middle"';
        if (v.cadre === 'octo') {
            var oct = function (R) { var d = ''; for (var k = 0; k < 8; k++) {
                var a = Math.PI / 8 + k * Math.PI / 4;
                d += (k ? 'L' : 'M') + r1(100 + R * Math.cos(a)) + ' ' + r1(100 + R * Math.sin(a));
            } return d + 'Z'; };
            s += '<path d="' + oct(97) + '" fill="none" stroke="currentColor" stroke-width="5"/><path d="' + oct(87) + '" fill="none" stroke="currentColor" stroke-width="1.7"/>';
            s += '<text x="100" y="50"' + tx + ' font-size="21" letter-spacing="3.5" text-anchor="middle">' + nom + '</text>';
            s += '<path d="M40 60H160" stroke="currentColor" stroke-width="1.7"/>';
            s += '<g transform="translate(100 104) scale(.82)">' + MOTIFS[v.motif] + '</g>';
            s += '<text x="100" y="170"' + tar + ' font-size="27">' + ar + '</text>';
        }
        else if (v.cadre === 'rect') {
            s += '<rect x="6" y="26" width="188" height="148" rx="12" fill="none" stroke="currentColor" stroke-width="5"/><rect x="15" y="35" width="170" height="130" rx="6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2.5 4.5"/>';
            s += '<text x="100" y="66"' + tx + ' font-size="' + (nom.length > 8 ? 19 : 22) + '" letter-spacing="' + (nom.length > 8 ? 2.6 : 4) + '" text-anchor="middle">' + nom + '</text>';
            s += '<path d="M28 76H172" stroke="currentColor" stroke-width="1.7"/>';
            s += '<g transform="translate(54 124) scale(.66)">' + MOTIFS[v.motif] + '</g>';
            s += '<text x="137" y="' + (ar.length > 9 ? 124 : 128) + '"' + tar + ' font-size="' + (ar.length > 9 ? 17.5 : 27) + '">' + ar + '</text>';
            s += '<text x="137" y="153"' + tx + ' font-size="10.5" letter-spacing="2.4" text-anchor="middle">MAROC</text>';
        }
        else {
            s += '<circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="100" cy="100" r="85.5" fill="none" stroke="currentColor" stroke-width="1.7"/>';
            s += '<circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2.5 4.5"/>';
            s += '<path id="' + uid + 'h" d="M34 100A66 66 0 0 1 166 100" fill="none"/><path id="' + uid + 'b" d="M24 100A76 76 0 0 0 176 100" fill="none"/>';
            s += '<text' + tx + ' font-size="19.5" letter-spacing="3.2"><textPath href="#' + uid + 'h" startOffset="50%" text-anchor="middle">' + nom + '</textPath></text>';
            s += '<text' + tx + ' font-size="10.5" letter-spacing="2.6"><textPath href="#' + uid + 'b" startOffset="50%" text-anchor="middle">TOUR DU MAROC</textPath></text>';
            s += '<path d="' + rayonsD(22, 100, 5.5, 2.4, 8) + '" fill="currentColor"/><path d="' + rayonsD(178, 100, 5.5, 2.4, 8) + '" fill="currentColor"/>';
            s += '<g transform="translate(100 88) scale(.74)">' + MOTIFS[v.motif] + '</g>';
            s += '<text x="100" y="146"' + tar + ' font-size="25">' + ar + '</text>';
        }
        return s;
    }
    function tampon(id, o) {
        o = o || {};
        var v = D.VILLES[id], uid = 'tp' + (++compteur);
        return '<svg class="tampon-svg' + (o.classe ? ' ' + o.classe : '') + '" viewBox="0 0 200 200" role="img" aria-label="Tampon de ' + esc(v.nom) + '" style="color:' + v.encre + ';--angle:' + v.angle + 'deg">' +
            '<g filter="url(#encre)">' + tamponDessin(id, uid) + '</g></svg>';
    }
    function frise(vertical) {
        var cols = ['#e5752b', '#f2c23e', '#6fbcd5', '#d2562b'], s = '';
        for (var k = 0; k < 4; k++) {
            s += '<path d="' + etoile8d(11 + k * 22, 11, 7.4) + '" fill="' + cols[k] + '"/><circle cx="' + (22 + k * 22) + '" cy="11" r="1.4" fill="#fff4dc" opacity=".5"/>';
        }
        var w = vertical ? 22 : 88, h = vertical ? 88 : 22;
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><rect width="' + w + '" height="' + h + '" fill="#0f3d57"/>' +
            (vertical ? '<g transform="matrix(0 1 1 0 0 0)">' + s + '</g>' : s) + '</svg>';
        return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    }
    function friseMotif(id) {
        var cols = ['#e5752b', '#f2c23e', '#6fbcd5', '#d2562b'], s = '<rect width="88" height="22" fill="#0f3d57"/>';
        for (var k = 0; k < 4; k++)
            s += '<path d="' + etoile8d(11 + k * 22, 11, 7.4) + '" fill="' + cols[k] + '"/><circle cx="' + (22 + k * 22) + '" cy="11" r="1.4" fill="#fff4dc" opacity=".5"/>';
        return '<pattern id="' + id + '" width="88" height="22" patternUnits="userSpaceOnUse" patternTransform="scale(1.5)">' + s + '</pattern>';
    }
    function champ() {
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="76" height="76" viewBox="0 0 76 76"><rect width="76" height="76" fill="#0f3d57"/>' +
            '<path d="' + rayonsD(19, 19, 12, 5.2, 8) + '" fill="#14506f"/><path d="' + rayonsD(57, 57, 12, 5.2, 8) + '" fill="#14506f"/>' +
            '<path d="' + rayonsD(57, 19, 5.5, 2.4, 8) + '" fill="#175b7e"/><path d="' + rayonsD(19, 57, 5.5, 2.4, 8) + '" fill="#175b7e"/></svg>';
        return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    }
    function ic(d, plein) {
        return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="' + (plein ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    }
    var ICONES = {
        son: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/>'),
        muet: ic('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
        voix: ic('<path d="M4 5.5h16v10H12l-4.5 3.5v-3.5H4Z"/><path d="M8.5 9.3h7M8.5 12h4.5"/>'),
        carte: ic('<path d="M9 4.5L3.5 6.5v13L9 17.5l6 2l5.5 -2v-13L15 6.5Z"/><path d="M9 4.5v13M15 6.5v13"/>'),
        cible: ic('<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>'),
        regles: ic('<path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1 -3 -3Z"/><path d="M9 9h6M9 12.5h6"/>'),
        maison: ic('<path d="M4 11L12 4.5L20 11v8.5H14.5v-5h-5v5H4Z"/>'),
        fermer: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
        telecharger: ic('<path d="M12 4v10.5M7.5 10.5L12 15l4.5 -4.5M5 19.5h14"/>'),
        passeport: ic('<rect x="5" y="3" width="14" height="18" rx="2.2"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/>'),
        itineraire: ic('<path d="M12 21s6.5 -6 6.5 -11a6.5 6.5 0 0 0 -13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'),
        retourner: ic('<path d="M4.5 12a7.5 7.5 0 0 1 13 -5.2L20 9M20 4.5V9h-4.5M19.5 12a7.5 7.5 0 0 1 -13 5.2L4 15M4 19.5V15h4.5"/>'),
        musique: ic('<path d="M9 17.5V6l10 -2v11.5"/><circle cx="6.5" cy="17.5" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15.5" r="2.5" fill="currentColor"/>'),
        silence: ic('<path d="M9 17.5V6l10 -2v11.5" opacity=".45"/><circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" opacity=".45"/><circle cx="16.5" cy="15.5" r="2.5" fill="currentColor" opacity=".45"/><path d="M4 4l16 16"/>'),
        satellite: ic('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.5 3 14.5 0 17M12 3.5c-3 2.5 -3 14.5 0 17"/>'),
        dessin: ic('<path d="M4 20l1.2 -4.6L16.5 4.1a2 2 0 0 1 2.8 0l.6 .6a2 2 0 0 1 0 2.8L8.6 18.8Z"/><path d="M14.5 6l3.5 3.5"/>'),
        explorer: ic('<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5l-5 2l2 -5Z" fill="currentColor"/>'),
        ordinateur: ic('<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>'),
        personne: ic('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6 -4.4 3.4 -6 7 -6s6.4 1.6 7 6"/>'),
        groupe: ic('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.5 -3.9 2.9 -5.4 6 -5.4s5.5 1.5 6 5.4"/><circle cx="17.2" cy="9.6" r="2.4"/><path d="M17.6 14.4c2 .3 3.1 1.7 3.4 4.1"/>'),
        monde: ic('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.5 3 14.5 0 17M12 3.5c-3 2.5 -3 14.5 0 17"/>'),
        retour: ic('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
        langue: ic('<path d="M4 6h9M8.5 4v2M6 6c.6 4 3 6.4 6.5 7.6M11.5 6c-.8 4 -3.4 6.6 -7 7.6M13 20l3.5 -9l3.5 9M14.2 17h4.6"/>'),
        plus: ic('<path d="M12 6v12M6 12h12"/>'),
        moins: ic('<path d="M6 12h12"/>'),
        etoile: '<svg class="ic" viewBox="-10 -10 20 20" aria-hidden="true"><path d="' + rayonsD(0, 0, 9, 4, 8) + '" fill="currentColor"/></svg>'
    };
    TDM.art = {
        esc: esc, etoile8d: etoile8d, rayonsD: rayonsD, etoile: etoile, etoileVille: etoileVille, icone: icone,
        pion: pion, pionDessin: pionDessin, buste: buste, illu: illu, picto: picto, voilierDessin: voilierDessin,
        carteHTML: carteHTML, miniCarteHTML: miniCarteHTML, tampon: tampon, tamponDessin: tamponDessin,
        frise: frise, friseMotif: friseMotif, champ: champ, ICONES: ICONES, POLICE: POLICE, POLICE_AR: POLICE_AR
    };
})();
