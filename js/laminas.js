/* Mi Luciérnaga · Etapa D3 · Láminas.  window.NW_LAM
   - Cada Rompecabezas del tema que sale bien da una lámina. Se guardan en un álbum por cuaderno (c.prog.lam: viaja con el
     cuaderno a la nube, sin tocar las reglas de Firestore). Las que faltan se ven como silueta.
   - No se regalan (son de tu estudio). Mostrarlas en el perfil llega con la D4.
   - Se ven en Colección › «Láminas de tus cuadernos» (al final de la Colección). Dibujos quietos: no gastan CPU. */
(function () {
  'use strict';
  var C = window.NW_CUAD; if (!C || window.NW_LAM) return;
  var D = document, N = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  var ST = '<g fill="#fff">$S</g>';
  function estrellas(L) { return ST.replace('$S', L.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || .8) + '" opacity="' + (p[3] || .85) + '"/>'; }).join('')); }
  /* 12 láminas (120×120). "$" se reemplaza por un sufijo único en cada dibujo (ids de degradés) */
  var L = [
    { id: 'faro', n: 'Faro de la bahía', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1640"/><stop offset=".7" stop-color="#2A3A7A"/><stop offset="1" stop-color="#5A5A9A"/></linearGradient><linearGradient id="m$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E4A7A"/><stop offset="1" stop-color="#0A1A33"/></linearGradient><linearGradient id="b$" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".75"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[12, 14], [30, 8, 1], [52, 20], [70, 10], [96, 26, 1.1], [108, 12], [84, 40, .7]]) +
      '<circle cx="96" cy="22" r="9" fill="#FFF3C9"/><circle cx="100" cy="19" r="8" fill="#2A3A7A" opacity=".9"/>' +
      '<path d="M44 44L120 22V62z" fill="url(#b$)"/><rect y="82" width="120" height="38" fill="url(#m$)"/>' +
      '<path d="M0 86q15-4 30 0t30 0 30 0 30 0" fill="none" stroke="#6CCBFF" stroke-width="1" opacity=".5"/><path d="M8 98q12-3 24 0M60 104q12-3 24 0M88 94q10-3 20 0" fill="none" stroke="#9FD8FF" stroke-width="1" opacity=".35"/>' +
      '<path d="M22 84L28 70H58L64 84z" fill="#2B2F3A"/><path d="M36 70L38 40H48L50 70z" fill="#F4F1E8"/><path d="M37 58H49M37.5 50H48.5" stroke="#D2543F" stroke-width="5"/><rect x="36" y="32" width="14" height="9" rx="2" fill="#FFE07A"/><path d="M34 32L43 24L52 32z" fill="#D2543F"/><circle cx="43" cy="36" r="9" fill="#FFE07A" opacity=".25"/>' },
    { id: 'arbol', n: 'La casa del árbol', a: '<defs><radialGradient id="s$" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#284A5A"/><stop offset="1" stop-color="#0C1A22"/></radialGradient><radialGradient id="w$" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFB13D" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[10, 12], [24, 30, .6], [100, 10, 1], [110, 34, .7], [70, 8]]) +
      '<path d="M0 104q30-10 60-4t60 0V120H0z" fill="#16352A"/><path d="M54 104l2-44h8l2 44z" fill="#5A3A24"/><path d="M58 70q-14-6-22-2M62 66q12-8 22-4" stroke="#5A3A24" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="60" cy="40" r="30" fill="#2E7A4A"/><circle cx="38" cy="50" r="18" fill="#28703F"/><circle cx="84" cy="48" r="18" fill="#28703F"/><circle cx="60" cy="26" r="18" fill="#3A8E56"/>' +
      '<path d="M46 58h28v16H46z" fill="#A8643A"/><path d="M42 59l18-12 18 12z" fill="#D2543F"/><rect x="54" y="62" width="10" height="8" rx="1.5" fill="#FFE07A"/><circle cx="59" cy="66" r="16" fill="url(#w$)" opacity=".7"/>' +
      '<path d="M66 74v30M70 74v30" stroke="#C9A46A" stroke-width="1.2"/><path d="M66 80h4M66 86h4M66 92h4M66 98h4" stroke="#C9A46A" stroke-width="1.2"/>' +
      '<g fill="#FFF3A0"><circle cx="24" cy="80" r="1.6"/><circle cx="98" cy="74" r="1.6"/><circle cx="88" cy="92" r="1.3"/><circle cx="30" cy="66" r="1.2"/></g><g fill="#FFE07A" opacity=".35"><circle cx="24" cy="80" r="5"/><circle cx="98" cy="74" r="5"/></g>' },
    { id: 'luna', n: 'Luna sobre el lago', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140F38"/><stop offset="1" stop-color="#3B2F6E"/></linearGradient><linearGradient id="l$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2560"/><stop offset="1" stop-color="#0E0B26"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[14, 18], [34, 10, 1], [88, 14], [104, 30, .7], [20, 40, .6], [70, 26, .7]]) +
      '<circle cx="60" cy="36" r="16" fill="#FFF5D6"/><circle cx="54" cy="32" r="3" fill="#EDE0B8"/><circle cx="64" cy="42" r="2.2" fill="#EDE0B8"/><circle cx="60" cy="36" r="24" fill="#FFF5D6" opacity=".12"/>' +
      '<path d="M0 74l18-16 14 10 18-20 20 22 16-12 14 10 20-6v12H0z" fill="#1E1A48"/><path d="M0 76l24-10 20 8 22-10 24 12 30-6v10H0z" fill="#151238"/>' +
      '<rect y="80" width="120" height="40" fill="url(#l$)"/><g fill="#FFF5D6"><rect x="52" y="84" width="16" height="2" rx="1" opacity=".8"/><rect x="48" y="90" width="24" height="2" rx="1" opacity=".55"/><rect x="54" y="96" width="12" height="2" rx="1" opacity=".45"/><rect x="50" y="103" width="20" height="1.6" rx=".8" opacity=".3"/></g>' +
      '<path d="M86 96q4-6 10 0" stroke="#B79BFF" stroke-width="1.4" fill="none"/><path d="M84 96h14" stroke="#B79BFF" stroke-width="1.2"/>' },
    { id: 'aurora', n: 'Aurora del norte', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061A24"/><stop offset="1" stop-color="#14384A"/></linearGradient><linearGradient id="a$" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5AD594" stop-opacity="0"/><stop offset=".4" stop-color="#5AD594" stop-opacity=".8"/><stop offset=".8" stop-color="#B79BFF" stop-opacity=".7"/><stop offset="1" stop-color="#B79BFF" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[10, 8], [40, 14, .7], [80, 6, 1], [112, 16], [64, 40, .6]]) +
      '<path d="M-10 46Q20 10 50 34T110 20T140 30" stroke="url(#a$)" stroke-width="14" fill="none" opacity=".8"/><path d="M-10 58Q30 30 60 50T130 40" stroke="url(#a$)" stroke-width="8" fill="none" opacity=".55"/>' +
      '<path d="M0 88q20-14 44-6t40-4 36 4V120H0z" fill="#E6F2F7"/><path d="M0 100q30-8 60-2t60-2V120H0z" fill="#C8DDE8"/>' +
      '<g fill="#0F2A22"><path d="M20 92l7-22 7 22z"/><path d="M14 96l6-16 6 16z"/><path d="M92 88l8-26 8 26z"/><path d="M104 92l5-14 5 14z"/></g>' },
    { id: 'faroles', n: 'Puente de faroles', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1040"/><stop offset="1" stop-color="#6A2A5A"/></linearGradient><radialGradient id="g$" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFCB3D"/><stop offset="1" stop-color="#FF8576" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[16, 12], [46, 8, .8], [92, 14], [108, 6, .6]]) +
      '<rect y="84" width="120" height="36" fill="#1A0E2E"/><path d="M0 70Q60 30 120 70V78Q60 42 0 78z" fill="#4A2A3A"/><path d="M10 86V74M30 74V64M50 62V58M70 58V62M90 64V74M110 74V86" stroke="#4A2A3A" stroke-width="3"/>' +
      '<path d="M0 72Q60 34 120 72" stroke="#7A4A5A" stroke-width="1.5" fill="none"/>' +
      [[20, 60], [42, 48], [60, 44], [78, 48], [100, 60]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="url(#g$)" opacity=".6"/><path d="M' + p[0] + ' ' + (p[1] - 7) + 'v3" stroke="#3A2A2A"/><rect x="' + (p[0] - 3) + '" y="' + (p[1] - 4) + '" width="6" height="8" rx="2.5" fill="#FFB13D"/>'; }).join('') +
      '<g fill="#FFCB3D" opacity=".5"><rect x="17" y="92" width="6" height="2" rx="1"/><rect x="39" y="98" width="6" height="2" rx="1"/><rect x="57" y="94" width="6" height="2" rx="1"/><rect x="75" y="100" width="6" height="2" rx="1"/><rect x="97" y="94" width="6" height="2" rx="1"/></g>' },
    { id: 'cometa', n: 'La noche del cometa', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050B24"/><stop offset="1" stop-color="#1D2E5E"/></linearGradient><linearGradient id="t$" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#6CCBFF" stop-opacity=".7"/><stop offset="1" stop-color="#6CCBFF" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[12, 20], [28, 44, .6], [56, 12], [100, 50, .7], [108, 80, .6], [78, 30, .6]]) +
      '<path d="M94 18L20 70L26 74z" fill="url(#t$)"/><path d="M94 18L34 72" stroke="#fff" stroke-width=".6" opacity=".6"/><circle cx="94" cy="18" r="5" fill="#fff"/><circle cx="94" cy="18" r="10" fill="#9FD8FF" opacity=".3"/>' +
      '<path d="M0 92q30-16 60-6t60-2V120H0z" fill="#132A3A"/><path d="M0 104q40-10 80-2t40 0V120H0z" fill="#0C1C28"/>' +
      '<path d="M70 96h16v-10l-8-6-8 6z" fill="#3A4A5A"/><rect x="76" y="90" width="4" height="4" fill="#FFE07A"/>' },
    { id: 'jardin', n: 'Jardín de luciérnagas', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C1E2A"/><stop offset="1" stop-color="#1A3A34"/></linearGradient><radialGradient id="g$" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF3A0"/><stop offset="1" stop-color="#FFE07A" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/><path d="M0 84q30-8 60-2t60-4V120H0z" fill="#183A2A"/>' +
      '<g stroke="#2E7A4A" stroke-width="2" stroke-linecap="round"><path d="M14 120V92M28 120V86M46 120V96M70 120V88M90 120V94M106 120V86"/></g>' +
      '<g><circle cx="14" cy="90" r="5" fill="#FF85B4"/><circle cx="28" cy="84" r="6" fill="#B79BFF"/><circle cx="46" cy="94" r="5" fill="#FFCB3D"/><circle cx="70" cy="86" r="6" fill="#FF85B4"/><circle cx="90" cy="92" r="5" fill="#6CCBFF"/><circle cx="106" cy="84" r="6" fill="#FFCB3D"/></g>' +
      '<g fill="#3A1A2A" opacity=".5"><circle cx="14" cy="90" r="2"/><circle cx="28" cy="84" r="2.2"/><circle cx="46" cy="94" r="2"/><circle cx="70" cy="86" r="2.2"/><circle cx="90" cy="92" r="2"/><circle cx="106" cy="84" r="2.2"/></g>' +
      [[20, 30], [44, 50], [62, 22], [84, 44], [100, 26], [34, 68], [76, 66], [52, 74], [10, 54], [110, 60]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (6 + i % 3) + '" fill="url(#g$)" opacity=".7"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.4" fill="#FFFBE0"/>'; }).join('') },
    { id: 'montana', n: 'Cumbre al amanecer', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2A6E"/><stop offset=".55" stop-color="#FF8576"/><stop offset="1" stop-color="#FFCB3D"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/><circle cx="60" cy="74" r="18" fill="#FFF0B0" opacity=".9"/>' +
      '<path d="M-4 120L34 46L56 80L76 40L124 120z" fill="#3A3A6A"/><path d="M34 46L28 58L36 56L40 62L44 56z M76 40L68 54L76 52L80 58L86 52z" fill="#F4F1F8"/>' +
      '<path d="M-4 120L20 84L40 100L64 76L90 98L124 80V120z" fill="#2A2A50"/><path d="M0 120l20-20 18 10 24-14 30 12 28-8V120z" fill="#1A1A36"/>' +
      '<path d="M18 30q6-4 12 0M88 24q5-3 10 0" stroke="#2A1A3A" stroke-width="1.4" fill="none"/>' },
    { id: 'nubes', n: 'Mar de nubes', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3A8A"/><stop offset=".6" stop-color="#FF85B4"/><stop offset="1" stop-color="#FFB86A"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/><circle cx="84" cy="58" r="14" fill="#FFE9B0"/>' +
      '<g fill="#FFE3EE"><path d="M-6 72q12-10 24-2 10-10 22 0 12-8 22 2 12-6 22 2 10-6 22 2 10-4 20 4V84H-6z" opacity=".75"/></g>' +
      '<g fill="#FFF4F8"><path d="M-6 90q14-12 28-2 12-10 26 0 14-8 26 2 14-8 26 2 12-6 26 2V120H-6z"/></g>' +
      '<g transform="translate(36 40)"><ellipse cx="0" cy="0" rx="6" ry="4.5" fill="#FFCB3D"/><circle cx="-6" cy="-1" r="3.6" fill="#2E3A2A"/><ellipse cx="2" cy="-5" rx="5" ry="3" fill="#E8F6FF" opacity=".85" transform="rotate(-20 2 -5)"/><circle cx="0" cy="0" r="10" fill="#FFE07A" opacity=".35"/></g>' },
    { id: 'biblioteca', n: 'La biblioteca mágica', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1A14"/><stop offset="1" stop-color="#140C08"/></linearGradient><radialGradient id="g$" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFCB3D" stop-opacity=".6"/><stop offset="1" stop-color="#FFCB3D" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/><rect x="44" y="10" width="32" height="40" rx="16" fill="#122650"/>' + estrellas([[52, 22, .8], [66, 18, .7], [60, 34, 1], [70, 40, .6]]) + '<path d="M60 10v40M44 30h32" stroke="#3A2A1A" stroke-width="2.4"/>' +
      [8, 82].map(function (x) { return '<rect x="' + x + '" y="8" width="30" height="96" fill="#4A2E1E"/>' + [26, 50, 74, 98].map(function (y) { return '<rect x="' + x + '" y="' + y + '" width="30" height="3" fill="#2A1A10"/>' + [0, 1, 2, 3, 4].map(function (k) { var cs = ['#D2543F', '#5AD594', '#6CCBFF', '#FFCB3D', '#B79BFF']; return '<rect x="' + (x + 2 + k * 5.4) + '" y="' + (y - 14 + (k % 2) * 2) + '" width="4.4" height="' + (14 - (k % 2) * 2) + '" fill="' + cs[(k + y) % 5] + '"/>'; }).join(''); }).join(''); }).join('') +
      '<rect x="40" y="96" width="40" height="8" fill="#5A3A24"/><rect x="56" y="80" width="8" height="16" rx="1" fill="#F4EBD8"/><path d="M60 80q-3-5 0-9 3 4 0 9" fill="#FFCB3D"/><circle cx="60" cy="76" r="16" fill="url(#g$)"/>' +
      '<path d="M46 96q14-6 28 0" fill="#F4EBD8"/>' },
    { id: 'globo', n: 'Viaje en globo', a: '<defs><linearGradient id="s$" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E3A6E"/><stop offset="1" stop-color="#FF9A6A"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/>' + estrellas([[12, 10], [30, 22, .6], [100, 12, .9], [86, 28, .6]]) +
      '<path d="M0 96q20-8 40-2t40-4 40 2V120H0z" fill="#3A6A3A"/><path d="M0 106q30-6 60 0t60-2V120H0z" fill="#2A5030"/><path d="M0 100l120-8" stroke="#C9A46A" stroke-width="1" opacity=".5"/>' +
      '<g transform="translate(64 44)"><path d="M0-28C-18-28-22-8-14 6L-6 16H6L14 6C22-8 18-28 0-28z" fill="#FF8576"/><path d="M0-28C-8-28-10-8-6 6L-3 16H3L6 6C10-8 8-28 0-28z" fill="#FFCB3D"/><path d="M-6 16l2 8M6 16l-2 8" stroke="#5A3A24" stroke-width="1"/><rect x="-5" y="24" width="10" height="7" rx="1.5" fill="#8A5A34"/></g>' +
      '<path d="M18 40q6-4 12 0 4-4 10 0" fill="#fff" opacity=".7"/><path d="M90 66q5-3 10 0 4-3 8 0" fill="#fff" opacity=".6"/>' },
    { id: 'constelacion', n: 'Constelación de la luciérnaga', a: '<defs><radialGradient id="s$" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#2A1E5E"/><stop offset="1" stop-color="#05061A"/></radialGradient><radialGradient id="n$" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF85B4" stop-opacity=".35"/><stop offset="1" stop-color="#FF85B4" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="120" fill="url(#s$)"/><circle cx="30" cy="90" r="34" fill="url(#n$)"/>' + estrellas([[8, 10, .6], [20, 30, .5], [110, 14, .7], [100, 100, .6], [14, 110, .5], [62, 108, .5], [112, 64, .5]]) +
      '<g stroke="#B79BFF" stroke-width=".8" opacity=".75" fill="none"><path d="M40 60L54 48L70 50L82 62L70 74L54 72z"/><path d="M54 48L50 30L64 22L70 50M70 50L88 34L96 44L82 62M54 72L50 86"/></g>' +
      [[40, 60, 1.8], [54, 48, 1.4], [70, 50, 1.6], [82, 62, 2.4], [70, 74, 1.4], [54, 72, 1.6], [50, 30, 1.2], [64, 22, 1.4], [88, 34, 1.2], [96, 44, 1.4], [50, 86, 1.2]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] * 3) + '" fill="#FFE07A" opacity=".18"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#FFF7D6"/>'; }).join('') }
  ];
  var POR = {}; L.forEach(function (x, i) { x.i = i; POR[x.id] = x; });
  function svg(id, cls) {
    var x = POR[id] || L[0], u = 'nwl' + (++N);
    return '<svg viewBox="0 0 120 120" class="' + (cls || '') + '" role="img" aria-label="Lámina: ' + esc(x.n) + '" preserveAspectRatio="xMidYMid slice">' + x.a.replace(/\$/g, u) + '</svg>';
  }
  function nombre(id) { return (POR[id] || {}).n || 'Lámina'; }
  function orden(cid) { var k = (parseInt(String(cid).replace(/\D/g, ''), 10) || 1) - 1, out = []; for (var i = 0; i < L.length; i++) out.push(L[(i + k * 5) % L.length].id); return out; }
  function tiene(cid) { var c = C.get(cid); return (c && c.prog && c.prog.lam) || []; }
  function proxima(cid) { var t = tiene(cid), o = orden(cid); for (var i = 0; i < o.length; i++) if (t.indexOf(o[i]) < 0) return o[i]; return null; }
  function ganar(cid, id) {
    var c = C.get(cid); if (!c) return null;
    c.prog = c.prog || { lec: {}, k: {} }; var t = c.prog.lam || (c.prog.lam = []);
    if (!id || t.indexOf(id) >= 0) id = proxima(cid); if (!id) return null;
    t.push(id); c.prog.lamt = c.prog.lamt || {}; c.prog.lamt[id] = Date.now();
    try { C.guardar(c); } catch (e) {}
    emit('lamina:gana', { cuaderno: cid, id: id, n: t.length, de: L.length });
    return id;
  }

  /* ---------- Colección › Láminas de tus cuadernos ---------- */
  function bloque() {
    var cs = C.list(); if (!cs.length) return '';
    var h = '<section class="nwl-sec" aria-label="Láminas de tus cuadernos"><h3 class="nwl-h">Láminas de tus cuadernos</h3><p class="nwl-p">Se ganan completando un <b>Rompecabezas del tema</b>. Cada cuaderno tiene su álbum. No se regalan: son de tu estudio.</p>';
    cs.forEach(function (x) {
      var t = tiene(x.id), o = orden(x.id);
      h += '<div class="nwl-alb"><div class="nwl-ah"><i style="background:' + esc(x.col) + '"></i><b>' + esc(x.n) + '</b><small>' + t.length + ' de ' + L.length + '</small></div><div class="nwl-grid">' +
        o.map(function (id) { var si = t.indexOf(id) >= 0; return '<button type="button" class="nwl-it' + (si ? '' : ' is-sil') + '" data-nwl="' + id + '" data-c="' + esc(x.id) + '" aria-label="' + (si ? esc(nombre(id)) : 'Lámina que falta') + '">' + svg(id, 'nwl-svg') + (si ? '' : '<span aria-hidden="true">?</span>') + '</button>'; }).join('') + '</div></div>';
    });
    return h + '</section>';
  }
  var firma = '';
  function pintar() {
    var col = D.getElementById('nw-col'); if (!col || !col.innerHTML) return;
    var f = JSON.stringify(C.list().map(function (x) { return [x.id, x.n, tiene(x.id).length]; }));
    var s = col.querySelector('#nwl-col');
    if (s && f === firma) return;
    if (!s) { s = D.createElement('div'); s.id = 'nwl-col'; }
    s.innerHTML = bloque(); firma = f; if (s.parentNode !== col) col.appendChild(s);
  }
  var OV = null;
  function ver(id, cid) {
    cerrar();
    var c = C.get(cid), si = tiene(cid).indexOf(id) >= 0;
    OV = D.createElement('div'); OV.id = 'nwl-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true'); OV.setAttribute('aria-label', si ? nombre(id) : 'Lámina que falta');
    OV.innerHTML = '<div class="nwl-pn"><button type="button" class="nwl-x" data-nwl-x data-nw-close aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="nwl-big' + (si ? '' : ' is-sil') + '">' + svg(id, 'nwl-svg') + '</div>' +
      (si ? '<h2>' + esc(nombre(id)) + '</h2><p>Del álbum de «' + esc(c ? c.n : '') + '».</p>' : '<h2>Todavía no la tienes</h2><p>Completa un Rompecabezas del tema con «' + esc(c ? c.n : '') + '» para ganarla.</p>') + '</div>';
    OV.addEventListener('click', function (e) { if (e.target === OV || e.target.closest('[data-nwl-x]')) cerrar(); });
    OV.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    D.body.appendChild(OV); try { OV.querySelector('[data-nwl-x]').focus(); } catch (e) {}
  }
  function cerrar() { if (OV) { OV.remove(); OV = null; } }
  D.addEventListener('keydown', function (e) { if (OV && e.key === 'Escape') { e.preventDefault(); cerrar(); } }, true);
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-nwl]'); if (b) ver(b.getAttribute('data-nwl'), b.getAttribute('data-c')); });
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('laminas', pintar, { delay: 150 });
  if (window.NW_BUS) ['cuaderno:sync', 'cuaderno:borra', 'lamina:gana'].forEach(function (n) { NW_BUS.on(n, function () { firma = ''; pintar(); }); });
  window.NW_LAM = { L: L, svg: svg, nombre: nombre, orden: orden, tiene: tiene, proxima: proxima, ganar: ganar, pintar: pintar };
  pintar();
})();
