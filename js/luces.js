/* Mi Luciérnaga · LUCES (8/12/2026) · window.NW_LUZ
   La luz es el foquito de la luciérnaga: la panza que brilla. Objeto nuevo, código l:<id> (rareza 1–7).
   Reemplaza a los Fondos: cada fondo se convierte en la luz de su misma rareza (b:<id> se sigue leyendo).
   Dibujo: la panza pasa a ser una joya de vidrio con algo vivo adentro (llama, amanecer, bosque, luna, aurora,
   cristal, constelación…), sombra de esfera, borde de luz y reflejo; afuera, un halo del color de la luz,
   la luz que cae al piso y, según la rareza, aura, rayos, chispas que suben y luces que orbitan.
   Se mueve solo en grande (avatar de 72 px o más, tienda, armario) y se pausa fuera de pantalla,
   con la pestaña oculta y con "reducir movimiento". Todo transform/opacity. */
(function () {
  'use strict';
  var N = 0;
  function f(v) { return (+v).toFixed(1).replace(/\.0$/, ''); }
  function G(inner, cls, o, st) { return '<g class="' + cls + '"' + ((o || st) ? ' style="' + (o ? 'transform-origin:' + o[0] + 'px ' + o[1] + 'px' : '') + (o && st ? ';' : '') + (st || '') + '"' : '') + '>' + inner + '</g>'; }
  function star(x, y, s, c, op) { return '<path transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')" d="M0-7C.6-2 2-.6 7 0C2 .6.6 2 0 7C-.6 2-2 .6-7 0C-2-.6-.6-2 0-7Z" fill="' + c + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function c(x, y, r, fill, op) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (op != null ? ' opacity="' + op + '"' : '') + '/>'; }
  function p(d, fill, st, w, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' : ' stroke="none"') + (op != null ? ' opacity="' + op + '"' : '') + '/>'; }
  var BX = 60, BY = 101.5, RX = 16.6, RY = 11.8;
  /* id: [nombre, rareza, ◆, [centro, medio, borde del vidrio], halo, brillo, fondo del que sale] */
  var L = {
    siempre: ['Luz de siempre', 1, 0, ['#FFF7B8', '#FFDC4D', '#F2A92A'], '#FFE45C', '#FFFBD0', ''],
    vela: ['Luz de vela', 1, 10, ['#FFF4D8', '#FFB860', '#C0601E'], '#FFB45C', '#FFF3D6', ''],
    amanecer: ['Luz de amanecer', 2, 24, ['#FFF1DC', '#FF9C7A', '#8A4AB0'], '#FF9C7A', '#FFF4E6', 'dawn'],
    bosque: ['Luz de bosque', 3, 45, ['#E8FFD8', '#3FC27A', '#0F5A3A'], '#5BE08A', '#F0FFE0', 'wood'],
    luna: ['Luz de luna', 4, 80, ['#5A6FB8', '#26306E', '#0E1236'], '#B8CCFF', '#FFFFFF', 'lake'],
    brasa: ['Brasa', 4, 90, ['#FF7A3D', '#8A1A14', '#2A0706'], '#FF7A3D', '#FFF1B0', ''],
    aurora: ['Aurora', 5, 140, ['#1E5A6A', '#0E2A44', '#08142A'], '#6CF0C8', '#E8FFF6', 'nightsky'],
    prisma: ['Prisma', 6, 260, ['#FFFFFF', '#EDE4FF', '#9A86E8'], '#E8DCFF', '#FFFFFF', 'dusk'],
    faro: ['Faro', 6, 280, ['#FFFFFF', '#FFE9A8', '#E09A1C'], '#FFE08A', '#FFFFFF', ''],
    constelacion: ['Constelación que late', 7, 480, ['#3A3FA8', '#151A5E', '#070A26'], '#8FA8FF', '#FFFFFF', 'galaxy'],
    nebulosa: ['Nebulosa', 7, 520, ['#B83AA8', '#4A1A8A', '#12062E'], '#E08BFF', '#FFE6F2', '']
  };
  var ORDEN = ['siempre', 'vela', 'amanecer', 'bosque', 'luna', 'brasa', 'aurora', 'prisma', 'faro', 'constelacion', 'nebulosa'];
  var DE_FONDO = {}; ORDEN.forEach(function (k) { if (L[k][6]) DE_FONDO[L[k][6]] = k; });
  /* lo de adentro del vidrio (recortado a la panza) */
  function adentro(k, u) {
    var h = '';
    switch (k) {
      case 'vela':
        h += c(60, 108, 12, 'url(#' + u + 'glo)', .9);
        h += G(p('M60 110C55 105 56 99 60 92C64 99 65 105 60 110Z', '#FFE9A0', '#FF8A2E', .8) + p('M60 108C58 105 58.5 101 60 98C61.5 101 62 105 60 108Z', '#FFFFFF'), 'lz-flk', [60, 110]);
        h += p('M58.6 110H61.4V114H58.6Z', '#FFF4D8', null, null, .9);
        break;
      case 'amanecer':
        h += p('M40 99H80V103H40Z', '#FFC2A0', null, null, .55) + p('M40 104H80V107H40Z', '#E07AA8', null, null, .45);
        h += G(c(60, 108, 7.5, 'url(#' + u + 'sun)') + c(60, 108, 11, '#FFD6A0', .35), 'lz-rise', [60, 108]);
        h += p('M44 101Q52 99 58 101M64 103Q72 101 78 103', null, '#FFF4E6', .8, .8);
        break;
      case 'bosque':
        h += p('M42 112Q46 100 52 98Q50 106 54 113Z', '#0F5A3A', null, null, .85) + p('M78 112Q74 99 67 97Q70 106 66 113Z', '#0F5A3A', null, null, .85) + p('M50 114Q58 104 70 114Z', '#1A7D4C', null, null, .8);
        h += p('M47 105Q50 101 53 100M73 104Q70 100 67 99', null, '#9BF0B8', .6, .7);
        h += [[55, 101], [64, 104], [59, 107], [69, 100]].map(function (q, i) { return G(c(q[0], q[1], 2.4, '#FFF3A0', .35) + c(q[0], q[1], .9, '#FFFDE0'), 'lz-blink', null, '--l:-' + f(i * .7) + 's'); }).join('');
        h += c(52, 99, 6, '#E8FFD8', .18) + c(68, 108, 5, '#E8FFD8', .12);
        break;
      case 'luna':
        h += [[46, 99, .3], [72, 98, .28], [52, 109, .22], [75, 107, .25], [66, 111, .2]].map(function (q) { return star(q[0], q[1], q[2], '#FFFFFF', .9); }).join('');
        h += G(c(61, 103, 7.2, 'url(#' + u + 'moon)') + c(63.6, 101.6, 6.4, '#26306E') + c(57, 101, 1.2, '#C9D6FF', .5) + c(56, 105.5, .8, '#C9D6FF', .5), 'lz-br', [61, 103]);
        h += c(61, 103, 11, '#B8CCFF', .14);
        break;
      case 'brasa':
        h += G(p('M44 104L50 101L54 105L60 100L66 106L71 102L77 105', null, '#FFB347', 1.4, .9) + p('M48 109L54 106L58 110L64 107L70 111', null, '#FFE27A', 1, .8) + p('M44 104L50 101L54 105L60 100L66 106L71 102L77 105', null, '#FFF1B0', .4, .9), 'lz-lava');
        h += G(c(60, 104, 8, 'url(#' + u + 'core)'), 'lz-br', [60, 104]);
        break;
      case 'aurora':
        h += [[48, 98, .25], [70, 97, .22], [76, 105, .2], [44, 107, .18]].map(function (q) { return star(q[0], q[1], q[2], '#FFFFFF', .9); }).join('');
        h += G(p('M38 112C44 100 46 96 50 94L52 112Z', 'url(#' + u + 'cur1)', null, null, .85) + p('M50 112C56 102 58 95 62 93L65 112Z', 'url(#' + u + 'cur2)', null, null, .8) + p('M62 112C68 101 70 96 74 94L77 112Z', 'url(#' + u + 'cur1)', null, null, .75) + p('M74 112C78 103 80 99 84 97L86 112Z', 'url(#' + u + 'cur2)', null, null, .7), 'lz-cur');
        h += p('M40 110Q60 104 82 110', null, '#E8FFF6', .7, .5);
        break;
      case 'prisma':
        var F = [['M60 101L44 96L48 106Z', '#FFFFFF'], ['M60 101L48 106L58 113Z', '#D9CCFF'], ['M60 101L58 113L70 110Z', '#BFA8FF'], ['M60 101L70 110L77 102Z', '#EDE4FF'], ['M60 101L77 102L70 92Z', '#FFFFFF'], ['M60 101L70 92L52 91Z', '#F4EEFF'], ['M60 101L52 91L44 96Z', '#E6DAFF']];
        h += F.map(function (x) { return p(x[0], x[1], '#B8A6FF', .4); }).join('');
        h += G(p('M60 101L84 92L84 112Z', 'url(#' + u + 'rb)', null, null, .75) + p('M60 101L36 92L36 112Z', 'url(#' + u + 'rb2)', null, null, .6), 'lz-rot', [60, 101], '--d:7s');
        h += c(60, 101, 2.6, '#FFFFFF') + star(60, 101, .5, '#FFFFFF');
        break;
      case 'faro':
        h += [3, 6, 9, 12].map(function (r, i) { return '<ellipse cx="60" cy="102" rx="' + r * 1.3 + '" ry="' + r + '" fill="none" stroke="#C88A18" stroke-width=".5" opacity="' + (.7 - i * .12) + '"/>'; }).join('');
        h += c(60, 102, 4, '#FFFFFF') + c(60, 102, 7, '#FFF6C8', .5);
        break;
      case 'constelacion':
        h += c(64, 104, 10, 'url(#' + u + 'neb)', .9);
        h += G(p('M60 104q7-4 11 0t-6 7q-9 1-11-6t8-9', null, '#9EB8FF', 1.2, .55), 'lz-rot', [60, 104], '--d:14s');
        var P = [[47, 100], [53, 104], [60, 99], [67, 103], [73, 98], [62, 109]];
        h += p('M47 100L53 104L60 99L67 103L73 98M60 99L62 109', null, '#DDE6FF', .5, .75);
        h += P.map(function (q, i) { return G(c(q[0], q[1], 1.9, '#9EB8FF', .4) + star(q[0], q[1], .32, '#FFFFFF'), 'lz-st', null, '--l:-' + f(i * .42) + 's'); }).join('');
        break;
      case 'nebulosa':
        h += G(p('M60 102q9-7 14 0t-7 9q-12 2-14-7t9-12', null, '#FF9AE0', 2.6, .75) + p('M60 102q-8 6-13 0t6-8q10-2 12 6', null, '#7EF0FF', 2, .6) + c(60, 102, 3.4, '#FFE6F2'), 'lz-rot', [60, 102], '--d:9s');
        h += [[46, 99], [74, 100], [70, 110], [48, 108]].map(function (q, i) { return G(star(q[0], q[1], .26, '#FFFFFF'), 'lz-tw', null, '--l:-' + f(i * .5) + 's'); }).join('');
        break;
    }
    return h;
  }
  /* defs de cada luz */
  function defs(k, u) {
    var d = L[k], C = d[3], q = d[1];
    var h = '<radialGradient id="' + u + 'pb" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="' + C[0] + '"/><stop offset=".55" stop-color="' + C[1] + '"/><stop offset="1" stop-color="' + C[2] + '"/></radialGradient>'
      + '<radialGradient id="' + u + 'ha" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="' + d[5] + '" stop-opacity=".9"/><stop offset=".3" stop-color="' + d[4] + '" stop-opacity=".55"/><stop offset=".65" stop-color="' + d[4] + '" stop-opacity=".16"/><stop offset="1" stop-color="' + d[4] + '" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'sh" cx=".45" cy=".35" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>'
      + '<radialGradient id="' + u + 'po" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + d[4] + '" stop-opacity=".55"/><stop offset="1" stop-color="' + d[4] + '" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'au" cx=".5" cy=".5" r=".5"><stop offset=".42" stop-color="' + d[4] + '" stop-opacity="0"/><stop offset=".62" stop-color="' + d[4] + '" stop-opacity=".55"/><stop offset="1" stop-color="' + d[4] + '" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'ray" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + d[5] + '" stop-opacity=".55"/><stop offset="1" stop-color="' + d[4] + '" stop-opacity="0"/></linearGradient>'
      + '<radialGradient id="' + u + 'ca" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + d[5] + '" stop-opacity=".75"/><stop offset="1" stop-color="' + d[4] + '" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'me" x1="0" y1="0" x2="1" y2="1">' + (q >= 5 ? '<stop offset="0" stop-color="#FFF8D6"/><stop offset=".3" stop-color="#FFD45C"/><stop offset=".55" stop-color="#9A5A12"/><stop offset=".75" stop-color="#F2C14E"/><stop offset="1" stop-color="#FFF1B0"/>' : q >= 3 ? '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#C9D3DC"/><stop offset=".6" stop-color="#5E6B78"/><stop offset=".8" stop-color="#DDE6EE"/><stop offset="1" stop-color="#FFFFFF"/>' : '<stop offset="0" stop-color="#FFE2C0"/><stop offset=".45" stop-color="#C07A42"/><stop offset=".7" stop-color="#6B3A1A"/><stop offset="1" stop-color="#F2C08A"/>') + '</linearGradient>'
      + '<clipPath id="' + u + 'pc"><ellipse cx="' + BX + '" cy="' + BY + '" rx="' + RX + '" ry="' + RY + '"/></clipPath>';
    if (k === 'vela') h += '<radialGradient id="' + u + 'glo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C8"/><stop offset="1" stop-color="#FFB45C" stop-opacity="0"/></radialGradient>';
    if (k === 'amanecer') h += '<radialGradient id="' + u + 'sun" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFE9A0"/><stop offset="1" stop-color="#FF8A5A"/></radialGradient>';
    if (k === 'luna') h += '<radialGradient id="' + u + 'moon" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#DDE6FF"/><stop offset="1" stop-color="#9FB4E6"/></radialGradient>';
    if (k === 'brasa') h += '<radialGradient id="' + u + 'core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".95"/><stop offset=".5" stop-color="#FFB347" stop-opacity=".6"/><stop offset="1" stop-color="#FF5A2E" stop-opacity="0"/></radialGradient>';
    if (k === 'aurora') h += '<linearGradient id="' + u + 'cur1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5DFFB8" stop-opacity=".95"/><stop offset=".6" stop-color="#4FD8FF" stop-opacity=".55"/><stop offset="1" stop-color="#C38BFF" stop-opacity="0"/></linearGradient><linearGradient id="' + u + 'cur2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7AE8FF" stop-opacity=".9"/><stop offset=".55" stop-color="#C38BFF" stop-opacity=".6"/><stop offset="1" stop-color="#FF7AD9" stop-opacity="0"/></linearGradient>';
    if (k === 'prisma') h += '<linearGradient id="' + u + 'rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7AD9"/><stop offset=".25" stop-color="#FFE27A"/><stop offset=".5" stop-color="#7EF0FF"/><stop offset=".75" stop-color="#5DFFB8"/><stop offset="1" stop-color="#C38BFF"/></linearGradient><linearGradient id="' + u + 'rb2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF7AD9"/><stop offset=".5" stop-color="#7EF0FF"/><stop offset="1" stop-color="#FFE27A"/></linearGradient>';
    if (k === 'constelacion') h += '<radialGradient id="' + u + 'neb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#C38BFF" stop-opacity=".8"/><stop offset=".5" stop-color="#5A64D9" stop-opacity=".35"/><stop offset="1" stop-color="#5A64D9" stop-opacity="0"/></radialGradient>';
    return h;
  }
  /* la joya: vidrio + adentro + sombra de esfera + borde de luz + reflejo */
  function panza(k, u) {
    var d = L[k], q = d[1];
    var h = '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + RX + '" ry="' + RY + '" fill="url(#' + u + 'pb)"/>';
    h += '<g clip-path="url(#' + u + 'pc)" stroke="none">' + adentro(k, u)
      + '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + RX + '" ry="' + RY + '" fill="url(#' + u + 'sh)"/>'
      + '<ellipse cx="' + BX + '" cy="' + f(BY + 7) + '" rx="' + f(RX * .7) + '" ry="4.5" fill="url(#' + u + 'ca)"/>'
      + (q >= 3 ? [[-8, 3], [7, -2], [3, 6], [-3, -5], [10, 4], [-11, -1]].map(function (o, i) { return c(BX + o[0], BY + o[1], .35 + (i % 2) * .2, '#FFFFFF', .7); }).join('') : '')
      + p('M' + f(BX - RX + 2.5) + ' ' + f(BY + 3.5) + 'Q' + BX + ' ' + f(BY + RY + 2.4) + ' ' + f(BX + RX - 2.5) + ' ' + f(BY + 3.5), null, d[5], .9, .7)
      + '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + f(RX - 1.2) + '" ry="' + f(RY - 1.1) + '" fill="none" stroke="#FFFFFF" stroke-width=".5" opacity=".35"/>'
      + (q >= 2 ? '<ellipse cx="' + f(BX - 6) + '" cy="' + f(BY - 4.5) + '" rx="6" ry="2.4" fill="#FFFFFF" opacity=".55" transform="rotate(-16 ' + f(BX - 6) + ' ' + f(BY - 4.5) + ')"/>' : '<ellipse cx="' + f(BX - 5) + '" cy="' + f(BY - 4) + '" rx="5" ry="2" fill="#FFFFFF" opacity=".35"/>')
      + (q >= 2 ? c(BX - 9.5, BY - 2, .9, '#FFFFFF', .9) : '')
      + (q >= 6 ? G('<rect x="36" y="86" width="5" height="32" fill="#FFFFFF" opacity=".55" transform="rotate(20 38 102)"/>', 'lz-sh') : '')
      + '</g>';
    h += '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + RX + '" ry="' + RY + '" fill="none"/>'; /* contorno (hereda la tinta del grupo) */
    return h;
  }
  /* detrás del cuerpo: luz en el piso, aura, rayos */
  function atras(k, u) {
    var q = L[k][1], h = '<ellipse cx="60" cy="117" rx="30" ry="5.5" fill="url(#' + u + 'po)"/>';
    if (q >= 5) h += G('<ellipse cx="60" cy="101" rx="28" ry="21" fill="url(#' + u + 'au)"/>', 'lz-aura', [60, 101]);
    if (q >= 6) { var r = ''; for (var i = 0; i < 12; i++) r += '<path transform="rotate(' + (i * 30) + ' 60 101)" d="M60 101L102 98L102 104Z" fill="url(#' + u + 'ray)"/>'; h += G(r, 'lz-rays', [60, 101]); }
    if (q >= 7) h += G('<ellipse cx="60" cy="101" rx="22" ry="16" fill="none" stroke="' + L[k][4] + '" stroke-width=".9" stroke-dasharray="1.5 4" opacity=".75"/>', 'lz-rot', [60, 101], '--d:12s') + G('<ellipse cx="60" cy="101" rx="19" ry="13.5" fill="none" stroke="#FFFFFF" stroke-width=".7" opacity=".6"/>', 'lz-ring', [60, 101]);
    if (k === 'faro') h += G('<path d="M60 101L104 90L104 112Z" fill="url(#' + u + 'ray)"/><path d="M60 101L16 90L16 112Z" fill="url(#' + u + 'ray)" opacity=".7"/>', 'lz-rot', [60, 101], '--d:5s');
    return h;
  }
  /* adelante: chispas que suben, destello, luces que orbitan */
  function adelante(k, u) {
    var d = L[k], q = d[1], h = '';
    if (q >= 4) h += G(star(BX + 11, BY - 7, .42, '#FFFFFF'), 'lz-tw', null, '--d:2.6s');
    if (q >= 5) for (var i = 0; i < (q >= 7 ? 6 : 4); i++) h += G(c(48 + i * (24 / (q >= 7 ? 5 : 3)), 112 - (i % 2) * 3, 1 + (i % 2) * .5, i % 2 ? '#FFFFFF' : d[4]), 'lz-up', null, '--d:' + f(2.2 + i * .35) + 's;--l:-' + f(i * .55) + 's');
    if (q >= 7) h += G('<g transform="translate(60 104)">' + c(26, 0, 1.9, '#FFFFFF') + c(26, 0, 4.2, d[4], .35) + c(-26, 0, 1.4, d[4]) + c(-26, 0, 3.4, d[4], .3) + '</g>', 'lz-orb', [60, 104], '--d:4.8s');
    return h;
  }
  /* body = svg de NW_firefly. Devuelve el mismo svg con la luz k. */
  var RE_PANZA = /<ellipse cx="60" cy="101" rx="15\.5" ry="11" fill="url\(#[^)]*\)"\/><ellipse cx="60" cy="103" rx="8" ry="4\.5" fill="#FFFBD0"[^>]*\/>/;
  function svg(k, body) {
    if (!k || k === 'siempre' || !L[k] || !body || !RE_PANZA.test(body)) return body;
    var u = 'lz' + (++N) + '_';
    var s = body.replace('</defs>', defs(k, u) + '</defs>');
    s = s.replace(/(<circle class="ffp-halo"[^>]*?)fill="url\(#[^)]*\)"([^>]*\/>)/, '$1fill="url(#' + u + 'ha)"$2<g class="lz lz-b" stroke="none">' + atras(k, u) + '</g>');
    s = s.replace(RE_PANZA, panza(k, u));
    s = s.replace(/<\/svg>\s*$/, '<g class="lz lz-o" stroke="none">' + adelante(k, u) + '</g></svg>');
    return s;
  }
  /* de dónde sale una luz guardada: id de luz, código l:, o un fondo viejo (b:) */
  function from(x) {
    if (!x) return '';
    x = String(x).replace(/^[lb]:/, '');
    return L[x] ? x : (DE_FONDO[x] || '');
  }
  function lista() { return ORDEN.filter(function (k) { return L[k][2] > 0; }).map(function (k) { return { id: k, n: L[k][0], q: L[k][1], p: L[k][2], de: L[k][6] }; }); }
  /* la mía (lo que tiene puesto quien usa la app). Se lee del guardado; se cachea por texto */
  var MW = { s: null, v: '' };
  function mia() {
    var raw = ''; try { raw = localStorage.getItem('a1:v76:wardrobe') || ''; } catch (e) {}
    if (raw === MW.s) return MW.v;
    MW.s = raw; var w = {}; try { w = JSON.parse(raw || '{}') || {}; } catch (e) {}
    MW.v = w.lz != null ? from(w.lz) : from(w.bg); return MW.v;
  }
  /* envolver NW_firefly: la luz que corresponde (la de un amigo, la que se prueba en la tienda, o la mía) */
  function envolver() {
    var o = window.NW_firefly; if (typeof o !== 'function' || o.__lz) return;
    var nw = function (size, opts) {
      var s = o.apply(this, arguments), k = window.__NW_LZ;
      if (k === undefined || k === null) k = mia();
      return k ? svg(k, s) : s;
    };
    nw.__lz = 1; for (var p2 in o) if (Object.prototype.hasOwnProperty.call(o, p2)) nw[p2] = o[p2];
    window.NW_firefly = nw;
  }
  var CSS = [
    '.lz *{transform-box:view-box}.lz .lz-up,.lz .lz-tw,.lz .lz-st{transform-box:fill-box;transform-origin:50% 50%}.lz .lz-up{opacity:0}',
    '@media (prefers-reduced-motion:no-preference){',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-flk{animation:lzFlk .8s ease-in-out infinite alternate}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-rise{animation:lzRise 5s ease-in-out infinite alternate}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-blink{animation:lzSt 2.6s ease-in-out infinite var(--l,0s)}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-br{animation:lzBr 3.2s ease-in-out infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-lava{animation:lzLava 2.4s ease-in-out infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-cur{animation:lzCur 5s ease-in-out infinite alternate}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-rot{animation:lzRot var(--d,8s) linear infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-rays{animation:lzRot 26s linear infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-orb{animation:lzRot var(--d,4.8s) linear infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-aura{animation:lzAura 2.8s ease-in-out infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-ring{animation:lzRing 2.8s ease-out infinite}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-tw{animation:lzTw var(--d,2.4s) ease-in-out infinite var(--l,0s)}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-st{animation:lzSt 2.4s ease-in-out infinite var(--l,0s)}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-up{animation:lzUp var(--d,2.4s) ease-out infinite var(--l,0s)}',
    ' :is(.nwav-mv,.v76-i,.nw-try-av,.nwk-art,.nwk-tme,.lz-run) .lz-sh{animation:lzSh 3.6s ease-in-out infinite}',
    '}',
    '.nw-lzz{display:block;width:var(--lzw,100%);aspect-ratio:70/43;border-radius:18px;overflow:hidden;background:radial-gradient(120% 90% at 50% 70%,color-mix(in srgb,var(--lc) 26%,#0E1A1F),#0B151A 72%);box-shadow:inset 0 0 0 1px #ffffff14}.nw-lzz svg{display:block;width:100%!important;height:100%!important}',
    'html.nw-paused .lz *,.nwq-off .lz *,.lz-off .lz *{animation-play-state:paused!important}',
    '@keyframes lzFlk{0%{transform:scale(1,1) skewX(0)}50%{transform:scale(.92,1.08) skewX(-4deg)}100%{transform:scale(1.05,.95) skewX(3deg)}}',
    '@keyframes lzRise{from{transform:translateY(2px)}to{transform:translateY(-2.5px)}}',
    '@keyframes lzBr{50%{opacity:.7;transform:scale(1.05)}}',
    '@keyframes lzLava{50%{opacity:.55}}',
    '@keyframes lzCur{from{transform:translateX(-4px) skewX(4deg)}to{transform:translateX(4px) skewX(-4deg)}}',
    '@keyframes lzRot{to{transform:rotate(360deg)}}',
    '@keyframes lzAura{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.06)}}',
    '@keyframes lzRing{0%{opacity:.8;transform:scale(.92)}100%{opacity:0;transform:scale(1.55)}}',
    '@keyframes lzTw{0%,100%{opacity:.1;transform:scale(.4)}50%{opacity:1;transform:scale(1.15)}}',
    '@keyframes lzSt{0%,100%{opacity:.25}50%{opacity:1}}',
    '@keyframes lzUp{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(0,-30px)}}',
    '@keyframes lzSh{0%,55%{transform:translateX(0)}100%{transform:translateX(56px)}}'
  ].join('\n');
  function css() { if (document.getElementById('nw-luz-css')) return; var st = document.createElement('style'); st.id = 'nw-luz-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
  if (typeof document !== 'undefined') { css(); envolver(); window.addEventListener('load', envolver); document.addEventListener('DOMContentLoaded', envolver); }
  /* de cerca: la panza en grande (para las tarjetas de la Tienda, el Armario y la Colección) */
  function engarce(k, u) {
    var q = L[k][1], h = '', rx = RX + 2.2, ry = RY + 2, me = 'url(#' + u + 'me)';
    if (q < 2) return '';
    h += '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="none" stroke="#1F2D1E" stroke-width="' + (q >= 5 ? 4.4 : 3.6) + '"/>';
    h += '<ellipse cx="' + BX + '" cy="' + BY + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="none" stroke="' + me + '" stroke-width="' + (q >= 5 ? 2.8 : 2.2) + '"/>';
    h += '<path d="M' + f(BX - rx + 1) + ' ' + f(BY - 3) + 'A' + f(rx) + ' ' + f(ry) + ' 0 0 1 ' + f(BX + 4) + ' ' + f(BY - ry + .2) + '" fill="none" stroke="#FFFFFF" stroke-width=".6" opacity=".75"/>';
    if (q >= 4) for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2; h += c(BX + Math.cos(a) * (rx + 2.2), BY + Math.sin(a) * (ry + 2.1), .55, q >= 5 ? '#FFE9A0' : '#E6EEF4', .9); }
    if (q >= 6) [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (o) { var x = BX + o[0] * (rx + .4), y = BY + o[1] * (ry + .4); h += '<rect x="' + f(x - 1.6) + '" y="' + f(y - 1.6) + '" width="3.2" height="3.2" rx="1" fill="' + me + '" stroke="#1F2D1E" stroke-width=".5" transform="rotate(45 ' + f(x) + ' ' + f(y) + ')"/>'; });
    if (q >= 6) [-1, 1].forEach(function (sg) { var x = BX + sg * (rx + 5.2); h += '<path d="M' + f(x) + ' ' + f(BY - 2.4) + 'L' + f(x + 2) + ' ' + f(BY) + 'L' + f(x) + ' ' + f(BY + 2.4) + 'L' + f(x - 2) + ' ' + f(BY) + 'Z" fill="' + (q >= 7 ? '#FF85B4' : '#6CCBFF') + '" stroke="#1F2D1E" stroke-width=".5"/>' + c(x - .5, BY - .8, .5, '#FFFFFF', .9); });
    if (q >= 7) {
      [-1, 1].forEach(function (sg) { var x = BX + sg * (rx + 2); h += '<path d="M' + f(x) + ' ' + f(BY - 6) + 'q' + f(sg * 5) + ' -2 ' + f(sg * 6) + ' 3q' + f(sg * 1) + ' 3 ' + f(-sg * 2) + ' 3M' + f(x) + ' ' + f(BY + 6) + 'q' + f(sg * 5) + ' 2 ' + f(sg * 6) + ' -3q' + f(sg * 1) + ' -3 ' + f(-sg * 2) + ' -3" fill="none" stroke="' + me + '" stroke-width="1.1" stroke-linecap="round"/>'; });
      h += '<path d="M' + BX + ' ' + f(BY - ry - 5) + 'L' + f(BX + 2.4) + ' ' + f(BY - ry - 2.2) + 'L' + BX + ' ' + f(BY - ry + .6) + 'L' + f(BX - 2.4) + ' ' + f(BY - ry - 2.2) + 'Z" fill="#9EF3FF" stroke="#1F2D1E" stroke-width=".5"/>';
      h += G(star(BX, BY - ry - 7.5, .32, '#FFFFFF'), 'lz-tw', null, '--d:2s');
    }
    return h;
  }
  function zoom(k, px) {
    /* la joya sola, en grande: halo, rayos y aura detrás; vidrio con lo de adentro; chispas adelante */
    k = L[k] ? k : 'siempre'; var u = 'lzz' + (++N) + '_', d = L[k];
    var s = '<svg class="nw-lzz-s" viewBox="25 80.5 70 43" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>' + defs(k, u) + '</defs>'
      + '<circle cx="60" cy="101" r="30" fill="url(#' + u + 'ha)" opacity=".9"/>'
      + '<g class="lz lz-b" stroke="none">' + atras(k, u) + '</g>'
      + '<g stroke="#1F2D1E" stroke-width="1.6">' + panza(k, u) + '</g>'
      + '<g class="lz" stroke="none">' + engarce(k, u) + '</g>'
      + '<g class="lz lz-o" stroke="none">' + adelante(k, u) + '</g></svg>';
    if (k !== 'siempre') s = s.replace('<g stroke="#1F2D1E" stroke-width="1.6">', '<g class="lz" stroke="#1F2D1E" stroke-width="1.6">');
    return '<span class="nw-lzz" style="--lc:' + d[4] + (px ? ';--lzw:' + px + 'px' : '') + '">' + s + '</span>';
  }
  window.NW_LUZ = { zoom: zoom, L: L, orden: ORDEN, lista: lista, svg: svg, from: from, mia: mia, envolver: envolver, deFondo: DE_FONDO, css: CSS };
})();
/* tarjetas de la Tienda: la luz de cerca, más grande */
(function(){var c='.v76-g.nw-lg .nw-li-art,.v76-g.nw-lg .v76-i>.nw-li-art{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;margin:0 0 8px}.v76-g.nw-lg .v76-i.nw-li>.nw-li-art,.v76-g.nw-lg .v76-i>.nw-li-art{width:calc(100% + 28px);margin:0 -14px 8px}.v76-g.nw-lg .nw-lzz{width:100%;border-radius:17px 17px 8px 8px;box-shadow:none}html body #nw-pshop .v76-g.nw-lg .v76-i>button.nw-li-art,html body .v76-g.nw-lg .v76-i>button.nw-li-art{width:calc(100% + 28px)!important;margin:0 -14px 8px!important;padding:0!important;min-height:0!important;background:none!important;border:0!important;border-bottom:0!important;white-space:normal!important;border-radius:17px 17px 8px 8px!important;overflow:hidden;display:block!important;color:inherit!important}html body #nw-pshop .v76-g.nw-lg .v76-i>button.nw-li-art::before,html body #nw-pshop .v76-g.nw-lg .v76-i>button.nw-li-art::after{display:none!important}.nw-ltry .nw-try-av{display:grid;place-items:center}.nwk-art .nw-lzz{width:100%;border-radius:14px}';
 if(typeof document==='undefined')return;var st=document.createElement('style');st.id='nw-luz-css2';st.textContent=c;(document.head||document.documentElement).appendChild(st)})();
(function(){if(typeof document==='undefined')return;var st=document.createElement('style');st.id='nw-luz-css3';st.textContent='.v76-g.nw-lg .v76-i.nw-li{border-color:color-mix(in srgb,var(--lzr) 55%,transparent)!important}.v76-g.nw-lg .v76-i.nw-li.eq{border-color:var(--lzr)!important;box-shadow:0 0 0 2px var(--lzr) inset}';(document.head||document.documentElement).appendChild(st)})();
