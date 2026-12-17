/* g70 · SENSA — la «sensación de golpe» del combate (Copa del Tocón).
   Sistema propio de partículas con objetos reutilizados (pool fijo: no crea basura en cada golpe) y deltaTime.
   Cada partícula controla: posición, velocidad, aceleración (gravedad), freno, tamaño (crece/achica), opacidad,
   rotación, vida, color (de un tono a otro) y forma (chispa estirada, brasa, humo, esquirla, hoja, anillo, destello,
   arco eléctrico, polvo, estrellita). Los golpes usan la identidad de cada elemento y su fuerza crece con el daño:
   un básico es limpio y rápido; un crítico suma destello, anillo y más esquirlas; un golpe grande, polvo en el piso.
   Lo usa torneo.js: SENSA.golpe(...) en cada impacto, SENSA.estela(...) detrás de los disparos, SENSA.paso(dt) y
   SENSA.dib(g) cada cuadro, SENSA.limpia() al empezar/terminar una pelea. No toca daño, tiempos ni mecánicas. */
(function () {
  'use strict';
  const N = 720, P = new Array(N), TAU = Math.PI * 2;
  for (let i = 0; i < N; i++) P[i] = { v: 0 };
  let cur = 0, vivas = 0, KC = 1;   /* g78 · KC: menos luz sumada en escenarios claros (que no se queme a blanco) */
  const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* colores por elemento: [brillo, medio, borde] */
  const PAL = {
    fuego: ['#FFF1C0', '#FFB040', '#FF5A14'], rayo: ['#FFFFFF', '#CFEFFF', '#6CC4FF'], agua: ['#FFFFFF', '#BFF0FF', '#4FB3FF'], hielo: ['#FFFFFF', '#D6F6FF', '#7FD8FF'],
    nat: ['#F4FFC8', '#A8E860', '#5FBF3A'], viento: ['#FFFFFF', '#C8FFEC', '#6FE3C1'], magia: ['#FFFFFF', '#E6C8FF', '#A070FF'], luz: ['#FFFFFF', '#FFF1B8', '#FFC93A'],
    roca: ['#F2E2C8', '#C9A57A', '#7A5A3A'], vacio: ['#F0DCFF', '#B57CFF', '#5A2AA0']
  };
  const ALIAS = { planta: 'nat', hoja: 'nat', tierra: 'roca', luzS: 'luz', oscuro: 'vacio', sombra: 'vacio' };
  const pal = el => PAL[el] || PAL[ALIAS[el]] || PAL.luz;
  function sale(o) {   /* toma una partícula libre (si están todas ocupadas, reemplaza la más vieja del recorrido) */
    let p = null; for (let k = 0; k < N; k++) { const q = P[(cur + k) % N]; if (!q.v) { p = q; cur = (cur + k + 1) % N; break; } }
    if (!p) { p = P[cur]; cur = (cur + 1) % N; vivas--; }
    p.v = 1; vivas++; p.t = 0; p.x = 0; p.y = 0; p.vx = 0; p.vy = 0; p.g = 0; p.fr = 0; p.vida = .5; p.s = 3; p.s1 = null; p.a = 1; p.r = 0; p.vr = 0;
    p.c = '#FFFFFF'; p.c2 = null; p.f = 'punto'; p.add = 1; p.piso = null; p.bota = 0; p.ond = 0; p.ph = Math.random() * 6; p.L = 0; p.plano = 0; p.sem = Math.random() * 1e4;
    return Object.assign(p, o);
  }
  /* ---------- formas ---------- */
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const CACHE = {};
  function mezcla(c1, c2, k) { if (!c2) return c1; const key = c1 + c2 + ((k * 8) | 0); if (CACHE[key]) return CACHE[key]; const a = hex(c1), b = hex(c2), q = ((k * 8) | 0) / 8; return (CACHE[key] = `rgb(${Math.round(a[0] + (b[0] - a[0]) * q)},${Math.round(a[1] + (b[1] - a[1]) * q)},${Math.round(a[2] + (b[2] - a[2]) * q)})`); }
  function dibuja(g, p) {
    const q = p.t / p.vida; if (q < 0) return;
    const s = p.s1 == null ? p.s : p.s + (p.s1 - p.s) * q, col = mezcla(p.c, p.c2, q);
    let al = p.a * (p.f === 'humo' ? (q < .15 ? q / .15 : 1 - (q - .15) / .85) : p.f === 'destello' || p.f === 'anillo' ? 1 - q : q < .7 ? 1 : 1 - (q - .7) / .3);
    if (p.f === 'brasa' || p.f === 'estrellita') al *= .65 + .35 * Math.sin(p.t * 22 + p.ph);   /* titilan */
    if (al <= .01 || s <= .05) return;
    g.globalAlpha = cl(al * (p.add ? KC : 1), 0, 1); g.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; g.fillStyle = col; g.strokeStyle = col;
    switch (p.f) {
      case 'chispa': { const sp = Math.hypot(p.vx, p.vy), L = Math.max(s * 1.5, Math.min(s * 9, sp * .035)) * (1 - q * .5), ux = p.vx / (sp || 1), uy = p.vy / (sp || 1);
        g.lineCap = 'round'; g.lineWidth = s; g.beginPath(); g.moveTo(p.x - ux * L, p.y - uy * L); g.lineTo(p.x, p.y); g.stroke(); break; }
      case 'brasa': case 'punto': case 'estrellita': { g.beginPath(); g.arc(p.x, p.y, s, 0, TAU); g.fill(); if (p.f !== 'punto') { g.globalAlpha *= .35; g.beginPath(); g.arc(p.x, p.y, s * 2.6, 0, TAU); g.fill(); }
        if (p.f === 'estrellita') { g.globalAlpha = cl(al, 0, 1); g.lineWidth = Math.max(1, s * .4); g.beginPath(); g.moveTo(p.x - s * 3, p.y); g.lineTo(p.x + s * 3, p.y); g.moveTo(p.x, p.y - s * 3); g.lineTo(p.x, p.y + s * 3); g.stroke(); } break; }
      case 'humo': { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(p.x - s, p.y - s, s * 2, s * 2); break; }
      case 'esquirla': { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .45, s * .2); g.lineTo(0, s * .7); g.lineTo(-s * .4, 0); g.closePath(); g.fill(); g.restore(); break; }
      case 'roca': { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.beginPath(); g.moveTo(-s, -s * .5); g.lineTo(s * .6, -s * .8); g.lineTo(s, s * .4); g.lineTo(-s * .3, s * .9); g.closePath(); g.fill(); g.restore(); break; }
      case 'hoja': { g.save(); g.translate(p.x + Math.sin(p.t * 7 + p.ph) * s * .8, p.y); g.rotate(p.r); g.beginPath(); g.ellipse(0, 0, s, s * .42, 0, 0, TAU); g.fill(); g.restore(); break; }
      case 'anillo': { const R = s; g.lineWidth = Math.max(1, (p.L || 4) * (1 - q)); g.beginPath(); g.ellipse(p.x, p.y, R, R * (p.plano || 1), 0, 0, TAU); g.stroke(); break; }
      case 'destello': { g.lineCap = 'round'; for (const [w, k] of [[s * .28, 1], [s * .1, 1.7]]) { g.lineWidth = Math.max(1, w); const L = s * k; g.beginPath(); g.moveTo(p.x - L, p.y); g.lineTo(p.x + L, p.y); g.moveTo(p.x, p.y - L * .7); g.lineTo(p.x, p.y + L * .7); g.stroke(); }
        const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * .9); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(p.x - s, p.y - s, s * 2, s * 2); break; }
      case 'arco': { let x = p.x, y = p.y; const n = 6, seed = p.sem + ((p.t * 40) | 0); g.lineWidth = Math.max(1, s); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
        for (let i = 1; i <= n; i++) { const k = i / n, j = (Math.sin(seed * (i + 1) * 12.9898) * 43758.5453 % 1) * p.L * .28; x = p.x + Math.cos(p.r) * p.L * k - Math.sin(p.r) * j; y = p.y + Math.sin(p.r) * p.L * k + Math.cos(p.r) * j; g.lineTo(x, y); }
        g.stroke(); g.globalAlpha *= .5; g.lineWidth = s * 3; g.stroke(); break; }
    }
  }
  /* ---------- un paso de física ---------- */
  function paso(dt) {
    if (!vivas || !(dt > 0)) return; dt = Math.min(dt, .05);
    for (let i = 0; i < N; i++) { const p = P[i]; if (!p.v) continue; p.t += dt; if (p.t >= p.vida) { p.v = 0; vivas--; continue; } if (p.t < 0) continue;
      const fr = p.fr ? Math.exp(-p.fr * dt) : 1; p.vx *= fr; p.vy = p.vy * fr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.ond) p.x += Math.sin(p.t * 6 + p.ph) * p.ond * dt;
      if (p.piso != null && p.y > p.piso && p.vy > 0) { p.y = p.piso; if (p.bota) { p.vy = -p.vy * p.bota; p.vx *= .6; p.bota *= .4; p.vr *= .5; } else { p.vy = 0; p.vx *= .5; } } }
  }
  function dib(g) { if (!vivas) return; g.save(); for (let i = 0; i < N; i++) { const p = P[i]; if (p.v && p.t >= 0) dibuja(g, p); } g.restore(); }
  function limpia() { for (let i = 0; i < N; i++) P[i].v = 0; vivas = 0; }
  /* ---------- golpes ---------- */
  /* x, y: punto del golpe · el: elemento · f: fuerza 0..1 (proporcional al daño) · dir: hacia dónde iba el golpe (1 / -1)
     o: { crit, piso (y del suelo), esc (escala, 1 = luciérnaga), tipo: 'basico' | 'arma' | 'hechizo' } */
  function golpe(x, y, el, f, dir, o) {
    o = o || {}; f = cl(f || .3, .1, 1); const C = pal(el), k = o.esc || 1, cr = !!o.crit, d = dir || 1, n0 = Math.round((7 + f * 16) * (cr ? 1.5 : 1) * rnd(.8, 1.2));
    const base = Math.atan2(rnd(-.35, .15), d), abre = cr ? 1.5 : 1.05;   /* las chispas salen hacia adelante (del lado del golpe), con un abanico */
    sale({ f: 'destello', x, y, vida: cr ? .22 : .14, s: (14 + 26 * f) * k * (cr ? 1.5 : 1), c: C[0], a: cr ? 1 : .85 });   /* el destello del contacto */
    sale({ f: 'anillo', x, y, vida: .26 + f * .12, s: 6 * k, s1: (26 + 46 * f) * k * (cr ? 1.35 : 1), L: 5 * k, c: C[1], c2: C[2], a: .9, plano: .8 });
    for (let i = 0; i < n0; i++) { const a = base + rnd(-abre, abre) + (Math.random() < .25 ? Math.PI : 0), v = rnd(220, 760) * (.7 + f * .6) * k;
      sale({ f: 'chispa', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * k, g: 900 * k, fr: 2.2, vida: rnd(.22, .5), s: rnd(1.3, 2.6) * k, c: C[0], c2: C[2], piso: o.piso }); }
    switch (ALIAS[el] || el) {
      case 'fuego': for (let i = 0; i < 4 + f * 8; i++) sale({ f: 'brasa', x: x + rnd(-8, 8) * k, y: y + rnd(-6, 6) * k, vx: rnd(-90, 90) * k, vy: -rnd(60, 220) * k, g: -40 * k, fr: 1.4, vida: rnd(.6, 1.2), s: rnd(1.2, 2.4) * k, c: '#FFE2A0', c2: '#FF5A14', ond: 40 * k, t: -rnd(0, .12) });
        for (let i = 0; i < 2 + f * 2; i++) sale({ f: 'humo', add: 0, x: x + rnd(-10, 10) * k, y: y + rnd(-8, 4) * k, vx: rnd(-20, 20) * k, vy: -rnd(25, 60) * k, fr: .8, vida: rnd(.9, 1.4), s: 10 * k, s1: rnd(30, 46) * k * (.7 + f * .5), c: '#5A4A44', a: .32, t: -rnd(.05, .18) }); break;   /* humo que se disipa */
      case 'rayo': for (let i = 0; i < 2 + f * 3 + (cr ? 2 : 0); i++) sale({ f: 'arco', x, y, r: rnd(0, TAU), L: rnd(18, 46) * k * (.8 + f), vida: rnd(.08, .16), s: 1.4 * k, c: i % 2 ? C[0] : C[1], t: -rnd(0, .1) });
        for (let i = 0; i < 4; i++) sale({ f: 'estrellita', x: x + rnd(-20, 20) * k, y: y + rnd(-20, 20) * k, vida: rnd(.15, .3), s: rnd(1, 1.8) * k, c: '#FFFFFF', t: -rnd(0, .12) }); break;
      case 'agua': case 'hielo': for (let i = 0; i < 4 + f * 6; i++) { const a = rnd(0, TAU), v = rnd(120, 420) * k; sale({ f: 'esquirla', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * k, g: 1100 * k, fr: .6, vida: rnd(.45, .8), s: rnd(3, 6) * k, r: rnd(0, TAU), vr: rnd(-14, 14), c: '#FFFFFF', c2: C[2], piso: o.piso, bota: .3 }); }
        sale({ f: 'humo', x, y, vida: .5, s: 8 * k, s1: 34 * k, c: '#DFF6FF', a: .28, add: 1 }); break;   /* escarcha */
      case 'nat': for (let i = 0; i < 3 + f * 6; i++) { const a = rnd(0, TAU), v = rnd(90, 300) * k; sale({ f: 'hoja', add: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140 * k, g: 260 * k, fr: 1.6, vida: rnd(.8, 1.3), s: rnd(3, 5) * k, r: rnd(0, TAU), vr: rnd(-8, 8), c: i % 3 ? '#8BD45A' : '#D8F08A', ph: rnd(0, 6) }); }
        for (let i = 0; i < 6; i++) sale({ f: 'estrellita', x: x + rnd(-14, 14) * k, y: y + rnd(-14, 14) * k, vx: rnd(-30, 30) * k, vy: -rnd(20, 70) * k, fr: 1, vida: rnd(.5, .9), s: rnd(.8, 1.4) * k, c: '#FFF1B8', t: -rnd(0, .15) }); break;   /* polen */
      case 'viento': for (let i = 0; i < 2; i++) sale({ f: 'anillo', x: x + d * i * 10 * k, y, vida: .3 + i * .06, s: 8 * k, s1: (34 + 20 * f + i * 14) * k, L: 3 * k, c: '#E8FFF6', c2: C[2], a: .75, plano: .45, t: -i * .05 });
        for (let i = 0; i < 6; i++) sale({ f: 'chispa', x, y: y + rnd(-14, 14) * k, vx: d * rnd(300, 600) * k, vy: rnd(-40, 40) * k, fr: 3, vida: rnd(.2, .35), s: 1.4 * k, c: '#FFFFFF', c2: C[2] }); break;
      case 'magia': case 'vacio': sale({ f: 'anillo', x, y, vida: .4, s: 4 * k, s1: (40 + 30 * f) * k, L: 2.5 * k, c: C[1], c2: C[2], a: .8, plano: 1, t: -.04 });
        for (let i = 0; i < 5 + f * 5; i++) { const a = rnd(0, TAU), v = rnd(60, 200) * k; sale({ f: 'estrellita', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fr: 2.4, vida: rnd(.4, .8), s: rnd(1, 1.8) * k, c: C[0], c2: C[1], t: -rnd(0, .1) }); } break;
      case 'roca': for (let i = 0; i < 4 + f * 6; i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(150, 450) * k; sale({ f: 'roca', add: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1300 * k, vida: rnd(.6, 1), s: rnd(2.5, 5) * k, r: rnd(0, TAU), vr: rnd(-12, 12), c: i % 2 ? '#8A7058' : '#5E4A38', piso: o.piso, bota: .35 }); } break;
      default: for (let i = 0; i < 5; i++) { const a = rnd(0, TAU), v = rnd(60, 180) * k; sale({ f: 'estrellita', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fr: 2, vida: rnd(.35, .6), s: rnd(1, 1.6) * k, c: '#FFFFFF', c2: C[1], t: -rnd(0, .08) }); }
    }
    if (cr) { sale({ f: 'anillo', x, y, vida: .34, s: 10 * k, s1: 80 * k, L: 3 * k, c: '#FFFFFF', c2: '#FFE14D', a: .9, plano: 1, t: -.03 });   /* crítico: anillo blanco-dorado y esquirlas de luz */
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rnd(-.2, .2), v = rnd(380, 620) * k; sale({ f: 'chispa', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fr: 3.2, vida: .3, s: 2.6 * k, c: '#FFFFFF', c2: '#FFE14D' }); } }
    if (o.piso != null && (f > .45 || cr)) for (let i = 0; i < 3 + f * 4; i++) sale({ f: 'humo', add: 0, x: x + rnd(-30, 30) * k, y: o.piso - 4 * k, vx: rnd(-70, 70) * k, vy: -rnd(8, 30) * k, fr: 1.5, vida: rnd(.6, 1), s: 8 * k, s1: rnd(22, 34) * k, c: '#B8A288', a: .28, t: -rnd(.02, .1) });   /* polvo del piso en los golpes fuertes */
  }
  /* estela de un proyectil: un poco de luz y polvito detrás, que se apaga solo */
  function estela(x, y, el, vx, vy, k) {
    k = k || 1; const C = pal(el); if (Math.random() < .8) sale({ f: 'punto', x: x + rnd(-2, 2) * k, y: y + rnd(-2, 2) * k, vx: -vx * .05 + rnd(-20, 20) * k, vy: -vy * .05 + rnd(-20, 20) * k, fr: 3, vida: rnd(.16, .3), s: rnd(1.2, 2.4) * k, s1: .3, c: C[0], c2: C[2] });
    if ((ALIAS[el] || el) === 'fuego' && Math.random() < .35) sale({ f: 'brasa', x, y, vx: rnd(-30, 30) * k, vy: -rnd(20, 60) * k, fr: 1.5, vida: rnd(.3, .5), s: 1.2 * k, c: '#FFE2A0', c2: '#FF5A14' });
    if ((ALIAS[el] || el) === 'nat' && Math.random() < .2) sale({ f: 'hoja', add: 0, x, y, vx: rnd(-40, 40) * k, vy: rnd(-20, 30) * k, g: 120 * k, fr: 1.5, vida: .6, s: 2.6 * k, r: rnd(0, TAU), vr: rnd(-8, 8), c: '#8BD45A' });
    if ((ALIAS[el] || el) === 'rayo' && Math.random() < .25) sale({ f: 'arco', x, y, r: rnd(0, TAU), L: rnd(8, 18) * k, vida: .06, s: 1 * k, c: '#FFFFFF' });
  }
  /* anticipación: un brillito que se junta en la mano un instante antes del golpe o el disparo */
  function junta(x, y, el, k) { k = k || 1; const C = pal(el); for (let i = 0; i < 6; i++) { const a = rnd(0, TAU), r = rnd(16, 30) * k; sale({ f: 'punto', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r * 5, vy: -Math.sin(a) * r * 5, vida: .18, s: 1.6 * k, s1: .6, c: C[0], c2: C[1] }); } }
  window.SENSA = { golpe, estela, junta, paso, dib, limpia, vivas: () => vivas, claro: k => { KC = 1 - .45 * (k || 0); } };
})();
