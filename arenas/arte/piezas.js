/* Mi Luciérnaga · Arenas · piezas en vector de la luchadora, la Espina, la Mantis y el equipamiento.
   Cada pieza se dibuja en las coordenadas de su hueso: (0,0) = la articulación. */
(function () {
'use strict';
/* =====================================================================
   ARTE · piezas en vector (SVG) de la prueba de estilo
   Cada pieza se dibuja en las coordenadas de su hueso: (0,0) = la articulación.
   Biblia: tinta de la app (#1F2D1E), 3 tonos por material, luz de luna fría
   desde arriba a la izquierda (borde de luz), luz cálida de la panza desde abajo.
   ===================================================================== */
const INK = '#1F2D1E';
const RIM = 'rgba(196,232,255,.55)';
let UID = 0;
const uid = p => p + (++UID);

/* oscurecer un color hex (para la mitad lejana del cuerpo) */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k * 1.06);
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

/* ---------- LUCHADORA ---------- */
function pHead() {
  const g = uid('hd'), c = uid('hc'), w = uid('hw');
  return { vb: [-60, -112, 130, 120], svg: `
<defs>
 <radialGradient id="${g}" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#B2F0A8"/><stop offset=".45" stop-color="#5FC074"/><stop offset=".82" stop-color="#2F8549"/><stop offset="1" stop-color="#226A3A"/></radialGradient>
 <radialGradient id="${w}" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#FFE27A" stop-opacity=".42"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
 <clipPath id="${c}"><circle cx="6" cy="-52" r="52"/></clipPath>
</defs>
<circle cx="6" cy="-52" r="52" fill="url(#${g})"/>
<g clip-path="url(#${c})">
 <ellipse cx="14" cy="4" rx="56" ry="26" fill="url(#${w})"/>
 <path fill-rule="evenodd" fill="${RIM}" d="M-46 -52a52 52 0 1 0 104 0a52 52 0 1 0-104 0ZM-39 -46a52 52 0 1 0 104 0a52 52 0 1 0-104 0Z"/>
 <path d="M-30 -14Q6 8 50 -18" fill="none" stroke="#1F4A2A" stroke-opacity=".25" stroke-width="6"/>
</g>
<circle cx="6" cy="-52" r="52" fill="none" stroke="${INK}" stroke-width="4.2"/>
<ellipse cx="-16" cy="-84" rx="16" ry="7.5" fill="#fff" opacity=".42" transform="rotate(-28 -16 -84)"/>
<ellipse cx="2" cy="-96" rx="4" ry="2.4" fill="#fff" opacity=".5" transform="rotate(-20 2 -96)"/>` };
}

/* caras: la misma cara de la app, de tres cuartos (ojos corridos hacia adelante) */
function eyesOpen(lookX) {
  const lx = lookX || 0;
  return `
<ellipse cx="1" cy="-52" rx="14" ry="18.4" fill="#fff" stroke="${INK}" stroke-width="2.6"/>
<circle cx="38" cy="-52" r="18.8" fill="#fff" stroke="${INK}" stroke-width="2.6"/>
<ellipse cx="${4 + lx}" cy="-50" rx="9.4" ry="12.8" fill="${INK}"/>
<circle cx="${42 + lx}" cy="-50" r="13" fill="${INK}"/>
<circle cx="${8 + lx}" cy="-56" r="4.6" fill="#fff"/><circle cx="${1.5 + lx}" cy="-44" r="2" fill="#fff" opacity=".85"/>
<circle cx="${47 + lx}" cy="-56.5" r="5.4" fill="#fff"/><circle cx="${37.5 + lx}" cy="-43" r="2.3" fill="#fff" opacity=".85"/>`;
}
const CHEEKS = `<ellipse cx="51" cy="-26" rx="9.5" ry="6" fill="#F58B85" opacity=".75"/><ellipse cx="-15" cy="-27" rx="5.5" ry="5" fill="#F58B85" opacity=".55"/>`;
function pFace(mood) {
  let s = '';
  if (mood === 'neutra') s = eyesOpen(1) + CHEEKS + `<path d="M13 -31Q25 -17 37 -31" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  else if (mood === 'fiera') s = eyesOpen(2) + CHEEKS +
    `<path d="M-12 -74L12 -68M24 -70L52 -76" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M15 -29Q26 -23 37 -30" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  else if (mood === 'grito') s = eyesOpen(3) + CHEEKS +
    `<path d="M-12 -76L12 -68M24 -70L54 -80" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M14 -34Q26 -38 38 -34Q38 -14 26 -12Q14 -14 14 -34Z" fill="#5A1E24" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M18 -19Q26 -24 34 -19Q30 -13 26 -13Q21 -13 18 -19Z" fill="#F07A80"/>`;
  else if (mood === 'dolor') s =
    `<path d="M-10 -62L8 -52L-10 -42" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M52 -64L30 -52L52 -40" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + CHEEKS +
    `<path d="M12 -26Q17 -32 22 -26Q27 -20 32 -26Q36 -31 39 -27" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>` +
    `<path d="M58 -74q5 8 0 10q-5-2 0-10Z" fill="#8FD8FF" stroke="${INK}" stroke-width="2"/>`;
  else if (mood === 'feliz') s =
    `<path d="M-10 -50Q1 -64 12 -50" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>` +
    `<path d="M26 -50Q39 -66 52 -50" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` + CHEEKS +
    `<path d="M12 -32Q26 -34 40 -33Q38 -14 26 -13Q14 -15 12 -32Z" fill="#5A1E24" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M17 -20Q26 -25 35 -20Q30 -14 26 -14Q21 -14 17 -20Z" fill="#F07A80"/>`;
  else if (mood === 'triste') s = eyesOpen(0).replace(/cy="-50"/g, 'cy="-46"') + CHEEKS +
    `<path d="M-12 -70L10 -76M26 -78L50 -70" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>` +
    `<path d="M14 -24Q25 -33 36 -24" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  else if (mood === 'ko') s =
    `<path d="M-8 -60l18 16M10 -60l-18 16M28 -62l20 20M48 -62l-20 20" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>` + CHEEKS +
    `<path d="M14 -24Q26 -32 38 -24" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
  return { vb: [-60, -112, 130, 120], svg: s };
}

function pAntenna(far) {
  const g = uid('an');
  return { vb: [-44, -66, 56, 74], svg: `
<defs><radialGradient id="${g}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFBD6"/><stop offset=".5" stop-color="#FFE45C"/><stop offset="1" stop-color="#E9A21E"/></radialGradient></defs>
<path d="M0 2C-1 -20 -12 -40 -28 -50" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
<circle cx="-30" cy="-51" r="9" fill="url(#${g})" stroke="${INK}" stroke-width="3.4"/>
<circle cx="-33" cy="-54" r="3" fill="#fff" opacity=".8"/>
${far ? `<circle cx="-30" cy="-51" r="9" fill="#0A1A20" opacity=".25"/>` : ''}` };
}

function motifSvg(m) {
  if (m === 'sol') return `
<g transform="translate(14 -36)">
 <path d="M-15 4a15 15 0 0 1 30 0Z" fill="#FFF3C0"/>
 <path d="M-21 4h42M-13 10h26" stroke="#FFF3C0" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M0 -15v-6M-11 -10l-4 -4M11 -10l4 -4M-17 -2h-5M17 -2h5" stroke="#FFF6D2" stroke-width="2.6" stroke-linecap="round"/>
</g>`;
  return `
<g transform="translate(14 -38)">
 <path d="M4 -14a14 14 0 1 0 8 25a11 11 0 1 1-8-25Z" fill="#FFF3C0"/>
 <path d="M-14 -12l1.6 3.6 3.8.4-2.9 2.5.9 3.7-3.4-2-3.4 2 .9-3.7-2.9-2.5 3.8-.4Z" fill="#FFF3C0"/>
 <circle cx="18" cy="-12" r="1.8" fill="#FFF3C0"/><circle cx="-10" cy="10" r="1.4" fill="#FFF3C0"/>
</g>`;
}

function pTorso(L) {
  const g = uid('ts'), c = uid('tc'), sh = uid('tsh'), U = uid('rp');
  const path = 'M-28 4C-35 -18 -37 -46 -29 -62C-20 -78 27 -80 33 -63C41 -45 39 -18 31 4Q2 10 -28 4Z';
  const R = L.ropa, rep = x => String(x || '').replace(/§U§/g, U);
  /* la prenda de la app: el fondo se estira al torso; el estampado va en el pecho, sin deformarse */
  const ropa = R ? `<defs>${rep(R[0])}</defs><g transform="translate(3 -37) scale(1.22 2.1) translate(-60 -80)">${rep(R[1])}</g>` +
    `<g transform="translate(12 -38) scale(1.5) translate(-60 -82)">${rep(R[2])}${rep(R[5])}</g>` : '';
  return { vb: [-44, -86, 90, 100], svg: `
<defs>
 <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.shirt[0]}"/><stop offset=".55" stop-color="${L.shirt[1]}"/><stop offset="1" stop-color="${L.shirt[2]}"/></linearGradient>
 <linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1640" stop-opacity=".42"/><stop offset=".42" stop-color="#2A1640" stop-opacity="0"/><stop offset=".8" stop-color="#FFF4D0" stop-opacity=".14"/><stop offset="1" stop-color="#2A1640" stop-opacity=".16"/></linearGradient>
 <clipPath id="${c}"><path d="${path}"/></clipPath>
</defs>
<path d="${path}" fill="url(#${g})"/>
<g clip-path="url(#${c})">
 ${R ? ropa : motifSvg(L.motif)}
 <rect x="-44" y="-86" width="90" height="100" fill="url(#${sh})"/>
 <path d="M-30 -2Q2 6 34 -2" stroke="#2A1640" stroke-opacity=".22" stroke-width="8" fill="none"/>
 <path d="M-34 -60C-40 -40 -38 -14 -31 2" stroke="${RIM}" stroke-width="5" fill="none"/>
</g>
<path d="${path}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
<path d="M-14 -71Q8 -58 27 -70" fill="none" stroke="${L.collar}" stroke-width="5.4" stroke-linecap="round"/>
<path d="M-14 -71Q8 -58 27 -70" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".55" transform="translate(0 3)"/>` };
}

function pAbdomen(L) {
  const g = uid('ab'), c = uid('ac');
  return { vb: [-66, -24, 72, 62], svg: `
<defs>
 <radialGradient id="${g}" cx=".55" cy=".45" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".25" stop-color="${L.light[0]}"/><stop offset=".65" stop-color="${L.light[1]}"/><stop offset="1" stop-color="${L.light[2]}"/></radialGradient>
 <clipPath id="${c}"><ellipse cx="-28" cy="8" rx="32" ry="24" transform="rotate(-24 -28 8)"/></clipPath>
</defs>
<ellipse cx="-28" cy="8" rx="32" ry="24" transform="rotate(-24 -28 8)" fill="url(#${g})"/>
<g clip-path="url(#${c})" fill="none" stroke="${INK}" stroke-opacity=".32" stroke-width="2.6">
 <path d="M-18 -18Q-6 6 -10 30"/><path d="M-34 -14Q-22 8 -28 32"/><path d="M-50 -6Q-40 12 -46 30"/>
 <ellipse cx="-36" cy="18" rx="24" ry="9" transform="rotate(-24 -36 18)" fill="#FFFFFF" fill-opacity=".35" stroke="none"/>
</g>
<ellipse cx="-28" cy="8" rx="32" ry="24" transform="rotate(-24 -28 8)" fill="none" stroke="${INK}" stroke-width="4"/>
<ellipse cx="-40" cy="-6" rx="7" ry="3.5" transform="rotate(-30 -40 -6)" fill="#fff" opacity=".75"/>` };
}

function pUpperArm(L, far) {
  const g = uid('ua');
  const c0 = far ? shade(L.shirt[0], .78) : L.shirt[0], c1 = far ? shade(L.shirt[1], .78) : L.shirt[1];
  return { vb: [-16, -12, 32, 50], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(c1, .8)}"/><stop offset=".55" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
<path d="M-12 -3Q-13 18 -9 32Q0 38 9 32Q13 18 12 -3Q0 -11 -12 -3Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<path d="M-9 27Q0 32 9 27" fill="none" stroke="${far ? shade(L.collar, .8) : L.collar}" stroke-width="4.4" stroke-linecap="round"/>
${far ? '' : `<path d="M-7 2Q-8 14 -6 22" stroke="${RIM}" stroke-width="3" fill="none" stroke-linecap="round"/>`}` };
}

function pForearm(far, glove) {
  const g = uid('fa');
  const a = far ? '#E2BFA2' : '#FCE6D2', b = far ? '#C9946E' : '#E9B48E';
  const lea = far ? ['#5E3A22', '#3E2412'] : ['#8A5632', '#5A341C'];
  if (glove) return { vb: [-18, -8, 38, 58], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="${g}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lea[0]}"/><stop offset="1" stop-color="${lea[1]}"/></linearGradient></defs>
<path d="M-7 -2Q-8 10 -7 14L7 14Q8 10 7 -2Q0 -6 -7 -2Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.4"/>
<path d="M-10 12L10 12Q12 18 11 22L-11 22Q-12 18 -10 12Z" fill="${lea[0]}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M-8 16h16" stroke="#D9A441" stroke-width="1.6" stroke-dasharray="2 2.4"/>
<circle cx="0" cy="33" r="13.5" fill="url(#${g}l)" stroke="${INK}" stroke-width="3.6"/>
<circle cx="9" cy="26" r="6" fill="${lea[0]}" stroke="${INK}" stroke-width="3"/>
<path d="M-7 36q7 4 14 0M-6 30q6 3 12 0" stroke="${INK}" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="-5" cy="28" r="3" fill="#fff" opacity=".28"/>` };
  return { vb: [-18, -8, 38, 54], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<path d="M-7 -2Q-8 12 -7 22L7 22Q8 12 7 -2Q0 -6 -7 -2Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.4"/>
<circle cx="0" cy="32" r="12.5" fill="url(#${g})" stroke="${INK}" stroke-width="3.6"/>
<circle cx="8.5" cy="25.5" r="5.4" fill="${a}" stroke="${INK}" stroke-width="3"/>
<path d="M-6 35q6 3 12 0" stroke="#B9785A" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="-4" cy="27" rx="3.4" ry="2.4" fill="#fff" opacity=".45"/>` };
}

function pThigh(L, far) {
  const a = far ? shade(L.pants[0], .75) : L.pants[0], b = far ? shade(L.pants[1], .75) : L.pants[1], g = uid('th');
  const s1 = far ? '#E2BFA2' : '#FCE6D2', s2 = far ? '#C9946E' : '#E9B48E';
  return { vb: [-16, -10, 32, 54], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${b}"/><stop offset=".6" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="${g}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
<path d="M-7 18L7 18L7 38Q0 42 -7 38Z" fill="url(#${g}s)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M-13 -6L13 -6Q15 10 12 24Q0 28 -12 24Q-15 10 -13 -6Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<path d="M-11 20Q0 24 11 20" stroke="${INK}" stroke-opacity=".35" stroke-width="2" fill="none"/>` };
}

function pShin(L, far) {
  const s1 = far ? '#E2BFA2' : '#FCE6D2', s2 = far ? '#C9946E' : '#E9B48E', g = uid('sh');
  const b0 = far ? shade(L.boots[0], .72) : L.boots[0], b1 = far ? shade(L.boots[1], .72) : L.boots[1];
  return { vb: [-16, -8, 46, 54], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
<linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b0}"/><stop offset="1" stop-color="${b1}"/></linearGradient></defs>
<path d="M-7 -2L7 -2L7 18L-7 18Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M-10 14L10 14L11 27Q25 27 27 35Q28 41 21 41L-10 41Q-13 28 -10 14Z" fill="url(#${g}b)" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M-10 14L10 14L10 20L-10 20Z" fill="${shade(b0, 1.2)}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-10 39L24 39" stroke="#2A170A" stroke-width="3.4" stroke-linecap="round"/>
<circle cx="2" cy="26" r="1.6" fill="#E8C27A"/><circle cx="6" cy="31" r="1.6" fill="#E8C27A"/>
<path d="M14 28Q20 28 23 32" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/>` };
}

/* alas reales de la app (compradas: raíz en 46,63; comunes: raíz en 50,64 del dibujo de 120) */
function pWing(W, far) {
  const k = W.buy ? 1.5 : 1.75, rx = W.root[0], ry = W.root[1], dark = far ? `<g transform="scale(${k}) translate(${-rx} ${-ry})" opacity=".28">${W.svg.replace(/fill="url\([^)]*\)"/g, 'fill="#1A2440"').replace(/fill="#[0-9A-Fa-f]{3,6}"/g, 'fill="#1A2440"')}</g>` : '';
  return { vb: [Math.round((-56 - rx) * k), Math.round((-36 - ry) * k), Math.round(112 * k), Math.round(144 * k)], svg: `<g transform="scale(${k}) translate(${-rx} ${-ry})">${W.svg}</g>` + dark };
}
/* accesorio de la app, de frente, apoyado en la cabeza (centro de la cabeza de la app: 60,41 · radio 22) */
function pAcc(A) {
  const kh = 52 / 22 * .94, b = A.bb, x = (b[0] - 60) * kh + 9, y = (b[1] - 41) * kh - 52, w = b[2] * kh, h = b[3] * kh;
  return { vb: [Math.floor(x - 24), Math.floor(y - 24), Math.ceil(w + 48), Math.ceil(h + 48)], svg: `<svg x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 ${A.px[0]} ${A.px[1]}" overflow="visible">${A.svg}</svg>` };
}

/* ---------- equipamiento visual (sin estadísticas) ---------- */
function pCasco() {
  const g = uid('cs'), c = uid('cc');
  const cap = 'M-50 -66C-52 -96 -26 -116 8 -116C42 -116 66 -96 62 -66Q8 -56 -50 -66Z';
  let esc = '';
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    const x = -46 + i * 13 + (row % 2) * 6.5, y = -74 - row * 11;
    esc += `<path d="M${x} ${y}q6.5 -9 13 0" fill="none" stroke="#3E2410" stroke-opacity=".55" stroke-width="2.2"/><path d="M${x + 2} ${y - 2}q4.5 -5 9 0" fill="none" stroke="#E6B07A" stroke-opacity=".45" stroke-width="1.4"/>`;
  }
  return { vb: [-62, -132, 138, 84], svg: `
<defs><radialGradient id="${g}" cx=".35" cy=".2" r=".95"><stop offset="0" stop-color="#D49A5E"/><stop offset=".55" stop-color="#9A6233"/><stop offset="1" stop-color="#5E3719"/></radialGradient>
<clipPath id="${c}"><path d="${cap}"/></clipPath></defs>
<path d="M6 -114Q4 -128 12 -130Q16 -124 12 -114Z" fill="#7A4A22" stroke="${INK}" stroke-width="3"/>
<path d="${cap}" fill="url(#${g})"/>
<g clip-path="url(#${c})">${esc}<path d="M-56 -90C-50 -110 -20 -120 0 -118" stroke="${RIM}" stroke-width="6" fill="none"/></g>
<path d="${cap}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
<path d="M-52 -68Q8 -56 64 -68L62 -58Q8 -46 -50 -58Z" fill="#6E4422" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<circle cx="46" cy="-61" r="3.6" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/><circle cx="-34" cy="-61" r="3.2" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/>
<ellipse cx="-14" cy="-104" rx="14" ry="5" fill="#fff" opacity=".3" transform="rotate(-18 -14 -104)"/>` };
}
function pPeto() {
  const g = uid('pt'), c = uid('pc');
  const pl = 'M-18 -62C2 -68 26 -66 35 -54C40 -32 36 -12 28 -2C8 4 -10 2 -20 -4C-25 -26 -26 -46 -18 -62Z';
  return { vb: [-30, -76, 72, 86], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9744A"/><stop offset=".5" stop-color="#7A4C2A"/><stop offset="1" stop-color="#4E2E16"/></linearGradient>
<clipPath id="${c}"><path d="${pl}"/></clipPath></defs>
<path d="${pl}" fill="url(#${g})"/>
<g clip-path="url(#${c})" fill="none" stroke-linecap="round">
 <path d="M-10 -64Q-14 -34 -8 0M2 -66Q-2 -36 4 2M14 -66Q10 -34 16 2M26 -60Q22 -34 28 0" stroke="#3A200C" stroke-width="3" stroke-opacity=".7"/>
 <path d="M-7 -62Q-11 -34 -5 -2M5 -64Q1 -36 7 0M17 -64Q13 -34 19 0" stroke="#D29A64" stroke-width="1.6" stroke-opacity=".6"/>
 <path d="M-22 -50C-24 -30 -22 -12 -18 -2" stroke="${RIM}" stroke-width="5"/>
</g>
<path d="${pl}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M2 -36q8 -10 16 0q-8 10 -16 0Z" fill="#6FBF4A" stroke="${INK}" stroke-width="2.4"/><path d="M4 -36h12" stroke="${INK}" stroke-width="1.4"/>
<circle cx="-12" cy="-54" r="3.4" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/><circle cx="28" cy="-52" r="3.4" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/>
<circle cx="-12" cy="-8" r="3.4" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/><circle cx="24" cy="-6" r="3.4" fill="#E0B04A" stroke="${INK}" stroke-width="1.8"/>` };
}
function pHombrera() {
  const g = uid('hb');
  return { vb: [-24, -22, 50, 40], svg: `
<defs><radialGradient id="${g}" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#7FE0D0"/><stop offset=".35" stop-color="#2E8C8E"/><stop offset=".75" stop-color="#1A4F5E"/><stop offset="1" stop-color="#102E3A"/></radialGradient></defs>
<path d="M-20 8C-22 -10 -6 -20 6 -19C20 -18 26 -6 22 8Q0 14 -20 8Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<path d="M2 -18Q0 -2 2 10" stroke="${INK}" stroke-width="2.4" stroke-opacity=".7" fill="none"/>
<path d="M-12 -8Q-6 -16 4 -16" stroke="#E7A6FF" stroke-width="3" stroke-opacity=".55" fill="none" stroke-linecap="round"/>
<path d="M-10 -10Q-4 -15 2 -15" stroke="#fff" stroke-width="1.8" stroke-opacity=".7" fill="none" stroke-linecap="round"/>
<path d="M-18 6Q0 12 20 6" stroke="#E0B04A" stroke-width="3" fill="none"/>` };
}

/* ---------- ESPINA DE ROSA (Especial) ---------- */
function pEspina(simple) {
  const b = uid('eb'), gr = uid('eg'), lf = uid('el'), bd = uid('ed');
  const blade = 'M-11 -14C-13 -52 -6 -92 13 -122C5 -90 11 -50 12 -14Z';
  return { vb: [-28, -132, 58, 172], svg: `
<defs>
 <linearGradient id="${b}" x1="0" y1="1" x2=".25" y2="0"><stop offset="0" stop-color="#8E1F4A"/><stop offset=".35" stop-color="#D9467E"/><stop offset=".75" stop-color="#FF8DB5"/><stop offset="1" stop-color="#FFE0EC"/></linearGradient>
 <linearGradient id="${gr}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2E5A22"/><stop offset=".5" stop-color="#5E9A3C"/><stop offset="1" stop-color="#2E5A22"/></linearGradient>
 <linearGradient id="${lf}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD45E"/><stop offset="1" stop-color="#3E7A2A"/></linearGradient>
 <radialGradient id="${bd}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFB3CE"/><stop offset=".6" stop-color="#E0457E"/><stop offset="1" stop-color="#8E1F4A"/></radialGradient>
</defs>
<path d="${blade}" fill="url(#${b})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
${simple ? '' : `<path d="M8 -20C9 -54 6 -88 11 -112" stroke="#FFE3EE" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>
<path d="M0 -18C-2 -52 1 -86 9 -110" stroke="#6E1236" stroke-width="2" fill="none" opacity=".55"/>
<path d="M-6 -40l-6 -4M-5 -64l-5 -5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M14 -104l2 -4 2 4-4 2Z" fill="#fff"/>`}
<rect x="-5.5" y="-8" width="11" height="25" rx="4" fill="url(#${gr})" stroke="${INK}" stroke-width="3.2"/>
${simple ? '' : `<path d="M-5 -3L5 -7M-5 3L5 -1M-5 9L5 5M-5 15L5 11" stroke="#F4D9C2" stroke-width="2.2"/>`}
<path d="M0 -14C-10 -24 -24 -22 -26 -12C-18 -12 -8 -10 0 -10Z" fill="url(#${lf})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M0 -14C10 -24 24 -22 26 -12C18 -12 8 -10 0 -10Z" fill="url(#${lf})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
${simple ? '' : `<path d="M0 -12C-6 -20 -12 -24 -18 -20M0 -12C6 -20 12 -24 18 -20" fill="none" stroke="#2E5A22" stroke-width="1.6"/>`}
<rect x="-8" y="-12" width="16" height="6" rx="3" fill="#E0B04A" stroke="${INK}" stroke-width="2.6"/>
<path d="M0 17C-9 19 -11 31 0 36C11 31 9 19 0 17Z" fill="url(#${bd})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-6 19Q-9 14 -4 15M6 19Q9 14 4 15" stroke="#3E7A2A" stroke-width="3" fill="none" stroke-linecap="round"/>
${simple ? '' : `<path d="M-3 24q3 4 6 0" stroke="#8E1F4A" stroke-width="1.6" fill="none"/>`}` };
}

/* ---------- MANTIS (compañera, Mítica) ---------- */
function pMantisBody() {
  const g = uid('mb'), lf = uid('ml'), c = uid('mc');
  const leaf = 'M-4 -86C-30 -102 -100 -92 -134 -58C-112 -52 -96 -46 -84 -40C-58 -44 -24 -56 -4 -86Z';
  return { vb: [-142, -110, 156, 92], svg: `
<defs>
 <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8E47A"/><stop offset=".5" stop-color="#7DBE48"/><stop offset="1" stop-color="#3E7A2A"/></linearGradient>
 <linearGradient id="${lf}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B25A"/><stop offset=".55" stop-color="#C9772E"/><stop offset="1" stop-color="#7A3E16"/></linearGradient>
 <clipPath id="${c}"><path d="${leaf}"/></clipPath>
</defs>
<path d="M2 -78C-18 -70 -66 -62 -110 -42C-118 -36 -112 -28 -100 -30C-64 -34 -20 -44 6 -60Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<path d="M-30 -60l-4 14M-52 -54l-4 14M-74 -48l-4 13" stroke="${INK}" stroke-opacity=".35" stroke-width="2.4"/>
<path d="${leaf}" fill="url(#${lf})"/>
<g clip-path="url(#${c})" fill="none" stroke-linecap="round">
 <path d="M-6 -84C-40 -78 -90 -64 -130 -58" stroke="#5E2A0E" stroke-width="3"/>
 <path d="M-30 -80Q-36 -92 -48 -96M-56 -74Q-64 -88 -78 -92M-82 -66Q-92 -78 -104 -82M-40 -76Q-46 -62 -58 -56M-70 -70Q-76 -56 -88 -50" stroke="#5E2A0E" stroke-width="1.8" stroke-opacity=".75"/>
 <path d="M-20 -94C-50 -100 -94 -88 -126 -64" stroke="${RIM}" stroke-width="5"/>
</g>
<path d="${leaf}" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<circle cx="-60" cy="-80" r="5.5" fill="#BFF4FF" stroke="${INK}" stroke-width="2.2"/><circle cx="-62" cy="-82" r="1.8" fill="#fff"/>` };
}
function pMantisThorax() {
  const g = uid('mt');
  return { vb: [-14, -86, 34, 96], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E9A2E"/><stop offset=".5" stop-color="#A6DA6A"/><stop offset="1" stop-color="#4E8A2A"/></linearGradient></defs>
<path d="M-8 4C-6 -26 2 -56 12 -78L19 -74C12 -52 6 -24 7 4Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M-2 -2C0 -24 6 -50 14 -70" stroke="#E6FFB8" stroke-width="2" stroke-opacity=".6" fill="none"/>` };
}
function pMantisHead() {
  const g = uid('mh');
  return { vb: [-50, -82, 92, 94], svg: `
<defs><radialGradient id="${g}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#C6EE8C"/><stop offset=".6" stop-color="#86C450"/><stop offset="1" stop-color="#4E8A2A"/></radialGradient></defs>
<path d="M-18 -34C-30 -26 -24 -2 -6 4L10 8Q16 6 18 0L30 -12C36 -24 28 -38 14 -38Q0 -40 -18 -34Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
<path d="M-12 -36C-18 -52 -30 -62 -44 -66M2 -38C2 -56 -6 -68 -16 -76" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="-12" cy="-24" rx="11" ry="12.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
<circle cx="18" cy="-24" r="13" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
<ellipse cx="-9" cy="-23" rx="7" ry="8.6" fill="${INK}"/><circle cx="21" cy="-23" r="9" fill="${INK}"/>
<circle cx="-6" cy="-27" r="3.2" fill="#fff"/><circle cx="25" cy="-28" r="3.8" fill="#fff"/><circle cx="17" cy="-18" r="1.6" fill="#fff"/>
<path d="M-24 -40L-4 -32M8 -33L32 -42" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M4 2l3 6 3 -6" fill="#E9B48E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<ellipse cx="30" cy="-8" rx="5" ry="3.4" fill="#F58B85" opacity=".6"/>` };
}
function pMantisFemur(far) {
  const g = uid('mf');
  const c0 = far ? '#6E9E3E' : '#A6DA6A', c1 = far ? '#3E6A22' : '#5E9A2E';
  return { vb: [-10, -12, 58, 30], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
<path d="M-6 -6C10 -10 30 -6 44 -2L42 8C28 8 10 8 -6 6Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M6 8l2 6 3 -6M16 8l2 6 3 -6M26 8l2 6 3 -6" fill="#F2F7D0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` };
}
function pMantisTibia(far) {
  const g = uid('mtb');
  const c0 = far ? '#6E9E3E' : '#B8E47A', c1 = far ? '#3E6A22' : '#6EAA3A';
  return { vb: [-10, -56, 30, 66], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c0}"/></linearGradient></defs>
<path d="M-5 4C-6 -16 -2 -34 6 -46Q12 -52 14 -44Q8 -40 6 -34C3 -20 4 -6 5 4Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M5 -8l5 -1-4 -4M5 -18l5 -1-4 -4M6 -28l5 -1-4 -4" fill="#F2F7D0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
${far ? '' : `<path d="M8 -42Q4 -30 4 -14" stroke="#fff" stroke-width="1.6" stroke-opacity=".75" fill="none"/>`}` };
}
function pMantisLeg(far, len) {
  const c = far ? '#3E6A22' : '#6EAA3A', L = len || 1;
  return { vb: [-40, -8, 80, 70], svg: `
<path d="M0 0L${-18 * L} ${26 * L}L${-26 * L} ${58 * L}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M0 0L${-18 * L} ${26 * L}L${-26 * L} ${58 * L}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` };
}

/* ---------- ícono: la pieza centrada, inclinada a 45° ---------- */
function iconSvg(part, size, rot, sil) {
  const [x, y, w, h] = part.vb, cx = x + w / 2, cy = y + h / 2, R = Math.max(w, h) * .62;
  const body = `<g transform="rotate(${rot || 0} ${cx} ${cy})">${part.svg}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${cx - R} ${cy - R} ${R * 2} ${R * 2}">` +
    (sil ? `<defs><filter id="sil"><feFlood flood-color="#07110C"/><feComposite operator="in" in2="SourceAlpha"/></filter></defs><g filter="url(#sil)">${body}</g>` : body) + `</svg>`;
}

/* ---------- LAS OTRAS 8 ARMAS (empuñadura en 0,0; hoja o cabeza hacia arriba) ---------- */
const BRONCE = ['#F2CF7A', '#C9902E', '#7A5216'];
function bronceDef(id) { return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRONCE[0]}"/><stop offset=".5" stop-color="${BRONCE[1]}"/><stop offset="1" stop-color="${BRONCE[2]}"/></linearGradient>`;}
function wrap(y0, y1, col) { let s = ''; for (let y = y0; y < y1; y += 6) s += `<path d="M-5.5 ${y + 4}L5.5 ${y}" stroke="${col}" stroke-width="2.2"/>`; return s; }

/* Ramita · bastón (Poco común): rama pulida con nudos, hojitas vivas y cinta de seda */
function pRamita(simple) {
  const g = uid('rm'), lf = uid('rl');
  return { vb: [-34, -150, 70, 226], svg: `
<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E3A1E"/><stop offset=".45" stop-color="#B98A5A"/><stop offset="1" stop-color="#6E4626"/></linearGradient>
<linearGradient id="${lf}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9BE36A"/><stop offset="1" stop-color="#3E8A2E"/></linearGradient></defs>
<path d="M-4 66C-6 30 -7 -20 -5 -60C-4 -96 -1 -118 2 -134L8 -132C7 -112 6 -92 6 -60C7 -20 6 30 5 66Q0 70 -4 66Z" fill="url(#${g})" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
${simple ? '' : `<path d="M-1 60C-2 20 -3 -30 -1 -70C0 -100 2 -118 4 -128" stroke="#E8C79A" stroke-width="1.8" fill="none" opacity=".75"/>
<ellipse cx="-4" cy="-30" rx="5" ry="3" fill="#5E3A1E" stroke="${INK}" stroke-width="2"/><ellipse cx="5" cy="24" rx="4" ry="2.6" fill="#5E3A1E" stroke="${INK}" stroke-width="2"/>`}
<path d="M3 -120C14 -132 28 -130 30 -120C20 -116 10 -116 3 -120Z" fill="url(#${lf})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M2 -104C-10 -118 -26 -116 -28 -106C-18 -100 -8 -100 2 -104Z" fill="url(#${lf})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M4 -132C2 -146 8 -152 14 -148C14 -140 10 -134 4 -132Z" fill="url(#${lf})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
<rect x="-7" y="-12" width="14" height="26" rx="3" fill="#F4E3C8" stroke="${INK}" stroke-width="3"/>
${simple ? '' : `${wrap(-10, 12, '#C9A06A')}<path d="M6 10q10 6 6 18q-4 -8 -8 -10Z" fill="#F4E3C8" stroke="${INK}" stroke-width="2.2"/>`}` };
}

/* Pluma · estoque (Poco común): pluma rígida como hoja fina, guarda de cáscara de semilla */
function pPluma(simple) {
  const v = uid('pv'), q = uid('pq');
  let barbs = ''; if (!simple) for (let i = 0; i < 9; i++) { const y = -30 - i * 11; barbs += `<path d="M1 ${y}L-9 ${y + 6}M2 ${y}L12 ${y + 5}" stroke="#9FB8D0" stroke-width="1.4" opacity=".8"/>`; }
  return { vb: [-26, -142, 52, 182], svg: `
<defs><linearGradient id="${v}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9DDF2"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#B9D2EC"/></linearGradient>
<linearGradient id="${q}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5A2E"/><stop offset=".5" stop-color="#D9A86A"/><stop offset="1" stop-color="#7A4A22"/></linearGradient></defs>
<path d="M0 -18C-12 -40 -14 -80 -8 -110C-4 -126 2 -136 6 -138C12 -128 15 -110 13 -84C11 -56 8 -34 2 -18Z" fill="url(#${v})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
${barbs}
<path d="M1 -14C1 -50 3 -100 6 -136" stroke="#7A8EA8" stroke-width="2.2" fill="none"/>
${simple ? '' : `<path d="M-8 -90q-6 4 -10 2M10 -70q6 3 9 1" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7 -128l2 -4 2 4-4 2Z" fill="#fff"/>`}
<path d="M-12 -12C-10 -20 10 -20 12 -12C10 -6 -10 -6 -12 -12Z" fill="url(#${q})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="-4.5" y="-8" width="9" height="24" rx="3.5" fill="#3E5A7A" stroke="${INK}" stroke-width="3"/>
${simple ? '' : wrap(-6, 12, '#9FC2E6')}
<circle cx="0" cy="20" r="5.5" fill="url(#${q})" stroke="${INK}" stroke-width="2.6"/>` };
}

/* Pétalo escudo (Especial): pétalo grueso con nervaduras, borde de bronce y gota de rocío */
function pPetalo(simple) {
  const p = uid('pp'), b = uid('pb'), d = uid('pd'), c = uid('pc');
  const sh = 'M0 -74C26 -72 40 -46 38 -16C36 10 18 26 0 30C-18 26 -36 10 -38 -16C-40 -46 -26 -72 0 -74Z';
  return { vb: [-48, -84, 96, 124], svg: `
<defs><radialGradient id="${p}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFE0EC"/><stop offset=".5" stop-color="#FF9AC0"/><stop offset="1" stop-color="#C2457A"/></radialGradient>${bronceDef(b)}
<radialGradient id="${d}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#BFF0FF"/><stop offset="1" stop-color="#4FB6CC"/></radialGradient><clipPath id="${c}"><path d="${sh}"/></clipPath></defs>
<path d="${sh}" fill="url(#${p})"/>
<g clip-path="url(#${c})" fill="none" stroke-linecap="round">
 <path d="M0 -70V26M0 -40Q-16 -46 -28 -60M0 -40Q16 -46 28 -60M0 -10Q-20 -16 -34 -28M0 -10Q20 -16 34 -28M0 14Q-14 8 -26 2M0 14Q14 8 26 2" stroke="#C2457A" stroke-width="2" opacity=".55"/>
 ${simple ? '' : `<path d="M-30 -50C-36 -30 -34 -6 -24 12" stroke="rgba(196,232,255,.6)" stroke-width="6"/>`}
</g>
<path d="${sh}" fill="none" stroke="url(#${b})" stroke-width="7"/>
<path d="${sh}" fill="none" stroke="${INK}" stroke-width="3.4"/>
<path d="M0 -36C8 -26 10 -18 0 -10C-10 -18 -8 -26 0 -36Z" fill="url(#${d})" stroke="${INK}" stroke-width="2.6"/>
<circle cx="-3" cy="-24" r="2.4" fill="#fff"/>
${simple ? '' : `<circle cx="0" cy="-74" r="4" fill="url(#${b})" stroke="${INK}" stroke-width="2"/><circle cx="36" cy="-16" r="3.4" fill="url(#${b})" stroke="${INK}" stroke-width="1.8"/><circle cx="-36" cy="-16" r="3.4" fill="url(#${b})" stroke="${INK}" stroke-width="1.8"/>`}` };
}

/* Gota de rocío · honda (Especial): gota que refleja la luna, sostenida por seda de araña */
function pGota(simple, sinGota) {
  const d = uid('gd'), h = uid('gh');
  return { vb: [-30, -100, 60, 124], svg: `
<defs><radialGradient id="${d}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#C9F2FF"/><stop offset=".8" stop-color="#5FB8E6"/><stop offset="1" stop-color="#2E6EA0"/></radialGradient>
<linearGradient id="${h}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E3A1E"/><stop offset=".5" stop-color="#A9784A"/><stop offset="1" stop-color="#5E3A1E"/></linearGradient></defs>
<path d="M-4 -8C-14 -30 -16 -46 -10 -56M4 -8C14 -30 16 -46 10 -56" fill="none" stroke="#EAF6FF" stroke-width="2" opacity=".95"/>
<path d="M-4 -8C-14 -30 -16 -46 -10 -56M4 -8C14 -30 16 -46 10 -56" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>
${sinGota ? '' : `<path d="M0 -94C14 -78 20 -66 18 -56C16 -44 8 -38 0 -38C-8 -38 -16 -44 -18 -56C-20 -66 -14 -78 0 -94Z" fill="url(#${d})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
${simple ? '' : `<path d="M6 -60a6 6 0 1 1 -4 -10a4.6 4.6 0 1 0 4 10Z" fill="#FFF6C8" opacity=".9"/><ellipse cx="-7" cy="-66" rx="4" ry="7" fill="#fff" opacity=".7" transform="rotate(20 -7 -66)"/>`}`}
<rect x="-6" y="-12" width="12" height="28" rx="4" fill="url(#${h})" stroke="${INK}" stroke-width="3"/>
${simple ? '' : wrap(-10, 12, '#EAD7B0')}
<circle cx="0" cy="18" r="5" fill="#C9902E" stroke="${INK}" stroke-width="2.4"/>` };
}

/* Piedrita · martillo (Especial): canto rodado atado con fibra a un mango de tallo */
function pPiedra(simple) {
  const s = uid('ps'), h = uid('ph');
  let dots = ''; if (!simple) [[-10, -78, 2.2], [8, -86, 1.6], [12, -70, 2], [-4, -66, 1.4], [-14, -88, 1.4]].forEach(([x, y, r]) => dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="#6E7A80" opacity=".7"/>`);
  return { vb: [-34, -106, 68, 132], svg: `
<defs><radialGradient id="${s}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#E6ECEC"/><stop offset=".55" stop-color="#A2B0B4"/><stop offset="1" stop-color="#5E6A70"/></radialGradient>
<linearGradient id="${h}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E6A22"/><stop offset=".5" stop-color="#8FB84E"/><stop offset="1" stop-color="#3E6A22"/></linearGradient></defs>
<path d="M-5 20L-4 -62L5 -62L5 20Q0 24 -5 20Z" fill="url(#${h})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M-24 -74C-26 -92 -10 -100 6 -98C22 -96 30 -84 28 -70C26 -58 12 -52 -2 -52C-16 -52 -22 -62 -24 -74Z" fill="url(#${s})" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
${dots}
<path d="M-12 -90C-4 -96 8 -96 14 -90" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
<path d="M-8 -54L8 -68M-8 -68L8 -54M-9 -60H9" stroke="#C9A06A" stroke-width="3" stroke-linecap="round"/>
<path d="M-8 -54L8 -68M-8 -68L8 -54" stroke="${INK}" stroke-width="1" opacity=".6"/>
${simple ? '' : wrap(-2, 16, '#2E4A18')}` };
}

/* Aguijón · lanza (Rara): aguijón de quitina dorada en un asta de junco, anillos de bronce */
function pAguijon(simple) {
  const q = uid('aq'), j = uid('aj'), b = uid('ab');
  let seg = ''; if (!simple) for (let y = -80; y < 50; y += 26) seg += `<path d="M-4.5 ${y}H4.5" stroke="#7A8A4A" stroke-width="2"/>`;
  return { vb: [-26, -178, 52, 240], svg: `
<defs><linearGradient id="${q}" x1="0" y1="1" x2=".2" y2="0"><stop offset="0" stop-color="#8A4A0E"/><stop offset=".4" stop-color="#E89A2A"/><stop offset=".8" stop-color="#FFD86A"/><stop offset="1" stop-color="#FFF6D0"/></linearGradient>
<linearGradient id="${j}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A9A5A"/><stop offset=".5" stop-color="#DCE6A6"/><stop offset="1" stop-color="#7A8A4A"/></linearGradient>${bronceDef(b)}</defs>
<rect x="-4.5" y="-108" width="9" height="164" rx="4" fill="url(#${j})" stroke="${INK}" stroke-width="3.2"/>
${seg}
<path d="M-10 -108C-10 -132 -4 -156 2 -172C8 -156 12 -132 10 -108Z" fill="url(#${q})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
${simple ? '' : `<path d="M-6 -114C-6 -130 -2 -148 1 -160M5 -114C6 -130 4 -148 2 -160" stroke="#8A4A0E" stroke-width="1.6" fill="none" opacity=".6"/><path d="M4 -150C6 -138 7 -124 6 -114" stroke="#FFF6D0" stroke-width="2" fill="none"/><path d="M2 -168l2 -4 2 4-4 2Z" fill="#fff"/>`}
<rect x="-9" y="-112" width="18" height="8" rx="3" fill="url(#${b})" stroke="${INK}" stroke-width="2.6"/>
<rect x="-7" y="-14" width="14" height="6" rx="2.5" fill="url(#${b})" stroke="${INK}" stroke-width="2.4"/><rect x="-7" y="10" width="14" height="6" rx="2.5" fill="url(#${b})" stroke="${INK}" stroke-width="2.4"/>
<path d="M0 56l-5 6h10Z" fill="url(#${b})" stroke="${INK}" stroke-width="2.2"/>` };
}

/* Bellota · maza (Rara): bellota con su capuchón como cabeza, mango de rama nudosa y clavos de bronce */
function pBellota(simple) {
  const n = uid('bn'), c = uid('bc'), h = uid('bh'), b = uid('bb'), k = uid('bk');
  const cap = 'M-26 -78C-28 -96 -12 -104 0 -104C12 -104 28 -96 26 -78Q0 -70 -26 -78Z';
  let esc = ''; if (!simple) for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -22 + i * 9 + (r % 2) * 4.5, y = -82 - r * 7; esc += `<path d="M${x} ${y}q4.5 -6 9 0" fill="none" stroke="#3E2410" stroke-width="1.8" opacity=".6"/>`; }
  return { vb: [-36, -118, 72, 146], svg: `
<defs><radialGradient id="${n}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#F2C98A"/><stop offset=".55" stop-color="#C9925A"/><stop offset="1" stop-color="#7A4A22"/></radialGradient>
<linearGradient id="${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9744A"/><stop offset="1" stop-color="#5E3A1E"/></linearGradient>
<linearGradient id="${h}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4E2E16"/><stop offset=".5" stop-color="#8A5A32"/><stop offset="1" stop-color="#4E2E16"/></linearGradient>${bronceDef(b)}<clipPath id="${k}"><path d="${cap}"/></clipPath></defs>
<path d="M-6 22C-8 0 -4 -24 -6 -50L6 -50C5 -26 8 0 6 22Q0 26 -6 22Z" fill="url(#${h})" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
${simple ? '' : `<ellipse cx="-5" cy="2" rx="3.4" ry="2.4" fill="#3E2410" stroke="${INK}" stroke-width="1.6"/>`}
<path d="M-22 -76C-24 -56 -12 -42 0 -38C12 -42 24 -56 22 -76Z" fill="url(#${n})" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M-12 -68C-12 -56 -6 -46 0 -42" stroke="#FFF0D6" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="${cap}" fill="url(#${c})"/><g clip-path="url(#${k})">${esc}</g>
<path d="${cap}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M0 -104Q2 -114 8 -116" stroke="#5E3A1E" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M-26 -78L-34 -82L-27 -86ZM26 -78L34 -82L27 -86ZM-12 -101L-14 -110L-6 -104ZM12 -101L14 -110L6 -104Z" fill="url(#${b})" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<rect x="-24" y="-80" width="48" height="5" rx="2.5" fill="url(#${b})" stroke="${INK}" stroke-width="2"/>
<rect x="-7" y="-36" width="14" height="6" rx="2.5" fill="url(#${b})" stroke="${INK}" stroke-width="2.2"/>` };
}

/* Pinza de escarabajo · tenaza (Épica): quitina azul tornasol, dientes, guantelete y gema */
function pPinza(simple) {
  const q = uid('zq'), t = uid('zt'), b = uid('zb'), gm = uid('zg');
  return { vb: [-34, -128, 74, 160], svg: `
<defs><linearGradient id="${q}" x1="0" y1="1" x2=".3" y2="0"><stop offset="0" stop-color="#102E4A"/><stop offset=".45" stop-color="#2E6EB8"/><stop offset=".8" stop-color="#7FC4FF"/><stop offset="1" stop-color="#D6B8FF"/></linearGradient>
<linearGradient id="${t}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7A6FF"/><stop offset=".5" stop-color="#7FE0D0"/><stop offset="1" stop-color="#2E6EB8"/></linearGradient>${bronceDef(b)}
<radialGradient id="${gm}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE6FF"/><stop offset=".5" stop-color="#C97BFF"/><stop offset="1" stop-color="#6A2EA0"/></radialGradient></defs>
<path d="M-14 -20C-24 -50 -22 -88 -8 -116Q-2 -124 2 -116C-6 -90 -6 -60 -2 -30Z" fill="url(#${q})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M12 -20C26 -44 30 -74 22 -100Q18 -108 14 -100C16 -78 10 -52 2 -30Z" fill="url(#${q})" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M-4 -40l6 -2-5 -5M-6 -58l6 -2-5 -5M-5 -76l6 -2-5 -5M4 -46l-5 -3 5 -4M8 -64l-5 -3 5 -4" fill="#EAF2FF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
${simple ? '' : `<path d="M-12 -40C-14 -66 -10 -92 -4 -108" stroke="url(#${t})" stroke-width="3" fill="none" opacity=".8"/><path d="M18 -50C22 -68 22 -84 18 -96" stroke="url(#${t})" stroke-width="2.6" fill="none" opacity=".8"/>`}
<path d="M-18 -26C-20 -10 -16 14 -10 22L10 22C16 14 20 -10 18 -26Q0 -34 -18 -26Z" fill="url(#${q})" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M-16 -8Q0 -2 16 -8M-14 8Q0 14 14 8" stroke="url(#${b})" stroke-width="3" fill="none"/>
<circle cx="0" cy="-20" r="6" fill="url(#${gm})" stroke="${INK}" stroke-width="2.4"/><circle cx="-2" cy="-22" r="1.8" fill="#fff"/>
${simple ? '' : `<path d="M-12 -18C-14 -6 -12 8 -8 16" stroke="#fff" stroke-width="2" opacity=".45" fill="none"/>`}` };
}
const ARMAS_PZ = { espina: pEspina, ramita: pRamita, pluma: pPluma, petalo: pPetalo, gota: pGota, piedra: pPiedra, aguijon: pAguijon, bellota: pBellota, pinza: pPinza };
/* punta y base de cada arma (para la estela), y cómo se presenta en el ícono */
const ARMA_TIP = { espina: [[13, -122], [0, -16]], ramita: [[3, -134], [-2, -40]], pluma: [[6, -136], [1, -20]], petalo: [[0, -74], [0, 10]], gota: [[0, -90], [0, -40]], piedra: [[2, -98], [0, -52]], aguijon: [[2, -172], [0, -100]], bellota: [[0, -104], [0, -40]], pinza: [[-6, -118], [0, -30]] };
const ARMA_ICO = { espina: 40, ramita: 40, pluma: 40, petalo: 0, gota: 20, piedra: 35, aguijon: 42, bellota: 30, pinza: 25 };

window.NWPZ = { ARMAS_PZ, ARMA_TIP, ARMA_ICO, pRamita, pPluma, pPetalo, pGota, pPiedra, pAguijon, pBellota, pPinza, INK, shade, pHead, pFace, pAntenna, pTorso, pAbdomen, pUpperArm, pForearm, pThigh, pShin, pWing, pAcc,
  pCasco, pPeto, pHombrera, pEspina, pMantisBody, pMantisThorax, pMantisHead, pMantisFemur, pMantisTibia, pMantisLeg, iconSvg };
})();
