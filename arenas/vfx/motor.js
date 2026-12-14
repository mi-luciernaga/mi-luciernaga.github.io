'use strict';
/* =====================================================================
   Arenas · motor de efectos único (VFX) · 13/12/2026 · versión g30
   Lo usan el Duelo y la Copa. No toca vida, marcas ni cargas: solo dibuja.
   El combate decide qué pasa y cuándo; el motor llega justo a esos tiempos.
   Piezas pintadas (ChatGPT, lote 1) en ../img/vfx/; trayectorias, estelas,
   luces, partículas y cámara por código.
   Uso:
     VFX.conectar(host)  host = { an(lado) → anclas, u(y) → escala, flat(lado), temblor(n), pausa(s), destello(a, c) }
       anclas = { mano, pecho, pie, alaI, alaD, x, h }  (puntos {x, y} en píxeles del lienzo)
     VFX.paso(dt) · VFX.dibujar(g, 'piso' | 'frente') · VFX.limpiar()
     Piezas: carga, salida, proyectil, impacto, lluvia, rayo, haz, suelo, burbuja, cura, choque, texto…
   ===================================================================== */
const VFX = (() => {
  const RUTA = '../img/vfx/', V = '?v=g30';
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- imágenes (se bajan al abrir la primera pelea) ---------- */
  const N = ['bola', 'bola_anim', 'explosion', 'circulo', 'burbuja', 'llama', 'destello', 'rafaga', 'humo0', 'humo1', 'humo2', 'humo3', 'hoja0', 'hoja1', 'hoja2', 'hoja3', 'hoja4', 'hoja5', 'hoja6', 'hoja7', 'hoja8',
    'sello_nat', 'sello_est', 'grieta', 'crater', 'tira_oro', 'tira_humo', 'tira_rayo', 'tira_fuego', 'impacto_luz', 'impacto_rayo'];
  const I = {}; let pedidas = false;
  function precargar() { if (pedidas) return; pedidas = true; for (const n of N) { const i = new Image(); i.decoding = 'async'; i.src = RUTA + n + '.webp' + V; I[n] = i; } }
  const ok = n => { const i = I[n]; return i && i.complete && i.naturalWidth > 0; };
  function listo() { return N.every(ok); }
  /* ---------- luces y tintes pre-armados (una vez) ---------- */
  const GC = {};
  function hex(c) { return c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c; }
  function glow(c) { c = hex(c); if (GC[c]) return GC[c]; const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c); gr.addColorStop(.35, c + 'aa'); gr.addColorStop(1, c + '00'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return GC[c] = k; }
  const TC = {};
  function tinte(n, c, a) { const key = n + c + a; if (TC[key]) return TC[key]; if (!ok(n)) return null; const im = I[n], k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = c; x.fillRect(0, 0, k.width, k.height); return TC[key] = k; }
  /* ---------- estado ---------- */
  let H = null, g = null, T = 0, FX = [], AG = [], P = [];
  const vacio = { an: () => ({ mano: { x: 0, y: 0 }, pecho: { x: 0, y: 0 }, pie: { x: 0, y: 0 }, alaI: { x: 0, y: 0 }, alaD: { x: 0, y: 0 }, x: 0, h: 100 }), u: () => 1, flat: () => .3, temblor() {}, pausa() {}, destello() {} };
  function conectar(h) { H = Object.assign({}, vacio, h); precargar(); }
  function limpiar() { FX = []; AG = []; P.length = 0; }
  function en(t, fn) { const e = { at: T + t, fn }; AG.push(e); return e; }
  function fx(o) { const e = Object.assign({ t: 0, d: 1, capa: 'frente' }, o); FX.push(e); return e; }
  const an = l => H.an(l), u = y => H.u(y);
  /* ---------- dibujo básico ---------- */
  function img(im, x, y, w, h, rot, alpha, add, sx) { if (!im || !(im.width || im.naturalWidth)) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx) g.scale(sx, 1); g.globalAlpha = alpha == null ? 1 : alpha; if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  function brillo(x, y, r, c, a) { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); g.restore(); }
  function cuadro(n, cols, rows, i, x, y, s, rot, alpha, add) { if (!ok(n)) return; const im = I[n], cw = im.naturalWidth / cols, ch = im.naturalHeight / rows; i = Math.max(0, Math.min(cols * rows - 1, i | 0)); g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.globalAlpha = alpha == null ? 1 : alpha; if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(im, (i % cols) * cw, ((i / cols) | 0) * ch, cw, ch, -s / 2, -s / 2, s, s); g.restore(); }
  /* ---------- partículas ---------- */
  function pa(o) { if (P.length > 380) P.shift(); P.push(Object.assign({ t: 0, life: .6, vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, s: 6, grow: 0, a: 1, add: true, c: '#FFCB3D' }, o)); }
  function chispas(x, y, c, n, v, s) { const k = u(y); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), sp = rnd(.3, 1) * v * k; pa({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40 * k, g: 500 * k, drag: 1.6, life: rnd(.35, .8), s: rnd(3, 7) * k * (s || 1), c }); } }
  function humo(x, y, n, s, a) { const k = u(y); for (let i = 0; i < n; i++) pa({ im: 'humo' + (i % 4), x: x + rnd(-20, 20) * k, y: y + rnd(-10, 10) * k, vx: rnd(-60, 60) * k, vy: rnd(-70, -20) * k, drag: 1.2, life: rnd(1, 1.6), s: rnd(28, 40) * k * (s || 1), grow: .8, a: a || .42, add: false, rot: rnd(0, TAU), vr: rnd(-.5, .5) }); }
  function pasoP(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.home) { const h = p.home(); p.x = lerp(p.x, h.x, cl(dt * p.hk, 0, 1)); p.y = lerp(p.y, h.y, cl(dt * p.hk, 0, 1)); } } }
  function dibP(capa) { for (const p of P) { if ((p.capa || 'frente') !== capa) continue; const k = p.t / p.life, a = p.a * (k < .15 ? k / .15 : 1 - Math.max(0, (k - .5) / .5)), s = p.s * (1 + p.grow * k);
    if (p.roca) { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 6); g.globalAlpha = a; g.fillStyle = '#6B4A2E'; g.beginPath(); g.moveTo(-s, -s * .4); g.lineTo(-s * .2, -s); g.lineTo(s, -s * .3); g.lineTo(s * .6, s * .8); g.lineTo(-s * .7, s * .6); g.closePath(); g.fill(); g.restore(); }
    else if (p.im) { if (ok(p.im)) { const im = I[p.im]; img(im, p.x, p.y, s * 2, s * 2 * im.naturalHeight / im.naturalWidth, p.rot, a, p.add); } }
    else brillo(p.x, p.y, s * 2.2, p.c, a); } }
  /* ---------- piezas animadas ---------- */
  function anim(n, cols, rows, frames, fps, x, y, s, o) { return fx(Object.assign({ d: frames / fps, draw(e) { cuadro(n, cols, rows, Math.floor(e.t * fps), x, y, s, e.rot || 0, e.a == null ? 1 : e.a, e.add); } }, o || {})); }
  function luz(x, y, r, c, d, a) { fx({ d: d || .35, draw(e) { const k = e.t / e.d; brillo(x, y, r * (1 + k * .3), c, (a || .6) * (1 - k)); } }); }
  function onda(x, y, r, c, flat, d) { fx({ d: d || .5, draw(e) { const k = eo(e.t / e.d); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - e.t / e.d) * .9; g.strokeStyle = c; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.ellipse(x, y, r * k, r * k * (flat || 1), 0, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2 * (1 - k) + .5; g.stroke(); g.restore(); } }); }
  /* círculo mágico de carga bajo los pies + luz que se junta en la mano */
  function carga(lado, c, dur) {
    const A0 = an(lado), r = A0.h * .55, fl = H.flat(lado);
    fx({ d: dur + .25, capa: 'piso', draw(e) { const A = an(lado), k = e.t / e.d, a2 = k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1, sc = .6 + .4 * eo(Math.min(1, e.t / dur)), im = tinte('circulo', c, .45); if (!im) return;
      g.save(); g.translate(A.x, A.pie.y); g.scale(1, fl); g.rotate(e.t * 1.4 * (lado === 'yo' ? 1 : -1)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a2 * .9; g.drawImage(im, -r * sc, -r * sc, r * 2 * sc, r * 2 * sc); g.restore(); brillo(A.x, A.pie.y, r * sc * .9, c, a2 * .25); } });
    const k = u(A0.pecho.y), n = Math.round(dur * 40);
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), rr = r * rnd(.6, 1.1); en(rnd(0, dur * .85), () => { const A = an(lado); pa({ x: A.x + Math.cos(a) * rr, y: A.pie.y + Math.sin(a) * rr * fl, s: rnd(3, 6) * k, c, life: rnd(.35, .6), home: () => an(lado).mano, hk: 5, vy: -60 * k }); }); }
    fx({ d: dur, draw(e) { const m = an(lado).mano, q = e.t / e.d; brillo(m.x, m.y, (20 + 40 * q) * k, c, .4 + .6 * q); brillo(m.x, m.y, (8 + 14 * q) * k, '#FFFFFF', .5 + .5 * q); } });
  }
  /* destello de salida en la mano */
  function salida(lado, c, punto) { const m = punto || an(lado).mano, k = u(m.y); fx({ d: .25, draw(e) { const q = e.t / e.d; if (ok('destello')) img(I.destello, m.x, m.y, (40 + 60 * q) * k, (40 + 60 * q) * k, q, .9 * (1 - q), true); } }); chispas(m.x, m.y, c, 8, 260); }
  /* ---------- proyectil: pieza suelta en una curva, estela por código ---------- */
  function bezier(A, B, curva, lado) { const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o = curva * l * (lado || 1); return { A, B, C1: { x: A.x + dx * .3 + nx * o, y: A.y + dy * .3 + ny * o }, C2: { x: A.x + dx * .7 + nx * o * .6, y: A.y + dy * .7 + ny * o * .6 } }; }
  function bz(q, t) { const v = 1 - t; return { x: v * v * v * q.A.x + 3 * v * v * t * q.C1.x + 3 * v * t * t * q.C2.x + t * t * t * q.B.x, y: v * v * v * q.A.y + 3 * v * v * t * q.C1.y + 3 * v * t * t * q.C2.y + t * t * t * q.B.y }; }
  function cinta(pts, n, ancho, alpha) { if (!ok(n) || pts.length < 2) return; const im = I[n], W = im.naturalWidth, Hh = im.naturalHeight, m = pts.length; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 1; i < m; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < .5) continue; const k = i / m, w = ancho * Math.pow(k, .8) * (b.z || 1);
      g.globalAlpha = alpha * Math.pow(k, .6); g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(dy, dx)); const sx = ((1 - k) * W * .85) % W; g.drawImage(im, sx, 0, Math.max(2, W / m * 1.6), Hh, 0, -w / 2, l + 1.5, w); g.restore(); }
    g.restore(); }
  /* aspecto de cada proyectil */
  const LOOK = {
    fuego: { anim: 'bola_anim', s: 78, c: '#FF8A3C', tira: 'tira_fuego', ancho: 52, halo: 80, emit: (p, k) => pa({ x: p.x + rnd(-8, 8) * k, y: p.y + rnd(-8, 8) * k, vx: rnd(-30, 30) * k, vy: rnd(-80, -30) * k, s: rnd(3, 6) * k, c: Math.random() < .5 ? '#FFB13D' : '#FF6A2A', life: rnd(.3, .6), drag: 1 }) },
    fuegoChico: { anim: 'bola_anim', s: 46, c: '#FF8A3C', tira: 'tira_fuego', ancho: 30, halo: 50 },
    viento: { img: 'rafaga', s: 92, c: '#7BE36A', halo: 60, emit: (p, k) => { if (Math.random() < .35) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x, y: p.y, vx: rnd(-60, 60) * k, vy: rnd(-60, 40) * k, s: rnd(6, 9) * k, life: .7, rot: rnd(0, TAU), vr: rnd(-8, 8), add: false, drag: 1 }); } },
    vientoChico: { img: 'rafaga', s: 56, c: '#7BE36A', halo: 36 },
    hoja: { s: 36, c: '#7BE36A', halo: 26, add: false, emit: (p, k) => { if (Math.random() < .6) pa({ x: p.x, y: p.y, s: rnd(2, 4) * k, c: '#C8FF9A', life: .3 }); } },
    luz: { img: 'destello', s: 40, c: '#FFD27A', halo: 40, add: true, spin: 6, tira: 'tira_oro', ancho: 22, emit: (p, k) => { if (Math.random() < .5) pa({ x: p.x, y: p.y, s: rnd(2, 4) * k, c: '#FFE9A0', life: .35 }); } }
  };
  function proyectil(o) {
    const L = Object.assign({}, LOOK[o.look] || LOOK.luz, o.estilo || {}), c = o.c || L.c;
    const A = typeof o.de === 'function' ? o.de() : o.de, dest = typeof o.a === 'function' ? o.a : () => o.a;
    const h = { pts: [], t0: T, dur: o.dur, q: bezier(A, dest(), o.curva == null ? .14 : o.curva, o.lado || 1), viva: true, alLlegar: o.alLlegar || null, dest, img: o.img || L.img, escala: 1 };
    h.pos = k => bz(h.q, k);
    h.k = t => { const x = cl(t, 0, 1); return x < .08 ? -.02 * Math.sin(x / .08 * Math.PI) : .15 * x + .85 * eio(x); };
    /* cambiar de destino (choque en el aire): sigue desde donde está y llega en «dur» */
    h.desviar = (B, dur, alLlegar) => { const k = h.k((T - h.t0) / h.dur), p = h.pos(k); h.q = bezier(p, B, .05, o.lado || 1); h.t0 = T; h.dur = Math.max(.05, dur); h.dest = () => B; h.alLlegar = alLlegar || null; };
    h.cortar = () => { h.viva = false; };
    const e = fx({ d: 99, draw(e) {
      if (!h.viva) { e.d = 0; return; }
      const tt = (T - h.t0) / h.dur;
      /* el blanco se mueve: la curva se corrige sola (seguimiento suave) */
      if (tt < .92) { const B = h.dest(); h.q.B = { x: lerp(h.q.B.x, B.x, .25), y: lerp(h.q.B.y, B.y, .25) }; }
      const k = h.k(tt), p = h.pos(Math.min(1, k)), p2 = h.pos(Math.min(1, k + .02)), ang = Math.atan2(p2.y - p.y, p2.x - p.x), s = u(p.y) * h.escala;
      for (let j = 0; j < 3; j++) { const pk = h.k(((T - j * .006) - h.t0) / h.dur), pp = h.pos(cl(pk, 0, 1)); h.pts.push({ x: pp.x, y: pp.y, z: 1 }); } if (h.pts.length > 26) h.pts.splice(0, h.pts.length - 26);
      if (L.tira) cinta(h.pts, L.tira, (L.ancho || 46) * s, .9);
      brillo(p.x, p.y, (L.halo || 70) * s * .7, c, .75);
      const vel = Math.min(1.35, 1 + Math.hypot(p2.x - p.x, p2.y - p.y) / (30 * s) * .15);
      if (L.anim && ok(L.anim)) { const im = I[L.anim]; g.save(); g.translate(p.x, p.y); g.rotate(ang); g.scale(vel, 1 / vel); const fr = Math.floor(T * 14) % 8, cw = im.naturalWidth / 4, ch = im.naturalHeight / 2, ss = (L.s || 70) * s; g.drawImage(im, (fr % 4) * cw, ((fr / 4) | 0) * ch, cw, ch, -ss / 2, -ss / 2, ss, ss); g.restore(); }
      else if (h.img && ok(h.img)) { const im = I[h.img], ss = (L.s || 60) * s; img(im, p.x, p.y, ss * vel, ss / vel * im.naturalHeight / im.naturalWidth, ang + (L.spin ? T * L.spin : 0), 1, L.add); }
      brillo(p.x, p.y, (L.halo || 70) * s * .35, '#FFFFFF', .6);
      if (L.emit && !RM) L.emit(p, s, ang);
      if (tt >= 1) { h.viva = false; e.d = 0; if (h.alLlegar) h.alLlegar(p); }
    } });
    return h;
  }
  /* ---------- impactos ---------- */
  function quemadura(lado) { const A = an(lado), fl = H.flat(lado), x = A.x, y = A.pie.y, r = A.h * .42; fx({ d: 2.4, capa: 'piso', draw(e) { const k = e.t / e.d, al = k < .1 ? k / .1 : 1 - Math.max(0, (k - .5) / .5); if (!ok('crater')) return; g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al * .85; g.drawImage(I.crater, -r, -r, r * 2, r * 2); g.restore(); } }); }
  function impacto(tipo, x, y, s, c) {
    const k = u(y) * (s || 1);
    if (tipo === 'fuego') { anim('explosion', 4, 4, 16, 26, x, y, 150 * k); anim('impacto_luz', 4, 2, 8, 22, x, y, 165 * k, { add: true }); luz(x, y, 120 * k, c || '#FF9A3C', .4); chispas(x, y, '#FFD27A', 18, 420, 1); humo(x, y, 5, 1.1 * (s || 1)); H.temblor(9); H.pausa(.06); H.destello(.14, '#FFD9A0'); }
    else if (tipo === 'rayo') { anim('impacto_rayo', 4, 2, 8, 18, x, y, 200 * k, { add: true }); luz(x, y, 110 * k, c || '#7CC8FF', .35); chispas(x, y, '#BFE6FF', 18, 460, 1); H.temblor(9); H.pausa(.06); H.destello(.18, '#E6F4FF'); }
    else if (tipo === 'hojas') { anim('impacto_luz', 4, 2, 8, 28, x, y, 110 * k, { add: true, a: .8 }); chispas(x, y, '#C8FF9A', 10, 300, .9); for (let i = 0; i < 6; i++) pa({ im: 'hoja' + (i % 4), x, y, vx: rnd(-180, 180) * k, vy: rnd(-200, 40) * k, g: 260 * k, s: rnd(6, 9) * k, life: .9, rot: rnd(0, TAU), vr: rnd(-9, 9), add: false, drag: 1 }); H.temblor(4); }
    else if (tipo === 'viento') { anim('impacto_luz', 4, 2, 8, 24, x, y, 150 * k, { add: true, a: .6 }); onda(x, y, 90 * k, '#B8FFD0', .7, .4); for (let i = 0; i < 9; i++) pa({ im: 'hoja' + (i % 4), x, y, vx: rnd(-260, 260) * k, vy: rnd(-240, 60) * k, g: 260 * k, s: rnd(6, 10) * k, life: 1, rot: rnd(0, TAU), vr: rnd(-10, 10), add: false, drag: .9 }); H.temblor(6); H.pausa(.04); }
    else if (tipo === 'luz') { anim('impacto_luz', 4, 2, 8, 24, x, y, 150 * k, { add: true }); luz(x, y, 90 * k, c || '#FFD27A', .3); chispas(x, y, '#FFE9A0', 12, 360, .9); H.temblor(5); }
    else if (tipo === 'chico') { anim('impacto_luz', 4, 2, 8, 30, x, y, 80 * k, { add: true, a: .8 }); chispas(x, y, c || '#FFE9A0', 6, 240, .8); }
  }
  /* ---------- lluvias desde el cielo (cada pieza con su impacto) ---------- */
  function lluvia(objetivo, tipo, tiempos, c) {
    tiempos.forEach((tf, i) => {
      const caida = Math.min(.42, Math.max(.22, tf - .05)), t0 = Math.max(0, tf - caida);
      en(t0, () => { const B = an(objetivo), k = u(B.pecho.y), off = (i % 2 ? 1 : -1) * rnd(.1, .35) * B.h, de = { x: B.x + off - B.h * .9, y: B.pecho.y - B.h * 1.8 }, a = { x: B.x + off * .4 + rnd(-.08, .08) * B.h, y: B.pecho.y + rnd(-.1, .15) * B.h };
        const look = tipo === 'fuego' ? 'fuegoChico' : tipo === 'petalo' ? 'hoja' : 'luz';
        proyectil({ de, a, dur: caida, look, curva: .02, lado: 1, img: tipo === 'petalo' ? 'hoja' + (4 + i % 4) : null, estilo: tipo === 'estrella' ? { tira: 'tira_oro', ancho: 30, s: 46 } : null,
          alLlegar: p => { if (tipo === 'fuego') { anim('explosion', 4, 4, 16, 30, p.x, p.y, 90 * k); chispas(p.x, p.y, '#FFB13D', 10, 320); humo(p.x, p.y, 2, .7); H.temblor(5); } else if (tipo === 'petalo') impacto('chico', p.x, p.y, 1, '#FFB6D6'); else { impacto('chico', p.x, p.y, 1.2, '#FFE9A0'); luz(p.x, p.y, 50 * k, '#FFE9A0', .25); } } });
      });
    });
    if (tipo === 'fuego') en(tiempos[tiempos.length - 1], () => quemadura(objetivo));
  }
  /* ---------- rayo del cielo (ramas por código, distintas cada vez) ---------- */
  function rayo(objetivo, tiempos, c) {
    c = c || '#7CC8FF';
    const tNube = Math.max(0, tiempos[0] - .45);
    en(tNube, () => { const B0 = an(objetivo), k = u(B0.pecho.y), d = tiempos[tiempos.length - 1] - tNube + .5;
      fx({ d, draw(e) { const B = an(objetivo), q = e.t / e.d, a = q < .3 ? q / .3 : q > .75 ? (1 - q) / .25 : 1, top = B.pecho.y - B.h * 1.15;
        for (let i = 0; i < 4; i++) if (ok('humo' + i)) img(I['humo' + i], B.x + (i - 1.5) * 40 * k, top + Math.sin(T * 2 + i) * 4, 120 * k, 80 * k, 0, a * .55, false);
        brillo(B.x, top, 110 * k, c, a * .6); } }); });
    tiempos.forEach(tf => en(tf, () => { const B = an(objetivo), k = u(B.pecho.y), top = B.pecho.y - B.h * 1.15, sem = Math.random() * 1e4;
      fx({ d: .35, draw(e) { const q = e.t / e.d; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; let r = sem; const rr = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; }; const pts = [[B.x, top]]; let x = B.x, y = top;
        while (y < B.pecho.y) { y += (18 + rr() * 12) * k; x += (rr() - .5) * 40 * k; pts.push([x, Math.min(y, B.pecho.y)]); }
        for (const [w, col] of [[14 * k, c], [6 * k, '#FFFFFF']]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
        g.lineWidth = 2.5 * k; g.strokeStyle = '#CFEAFF'; for (let j = 2; j < pts.length - 1; j += 2) { g.beginPath(); g.moveTo(pts[j][0], pts[j][1]); g.lineTo(pts[j][0] + (rr() - .5) * 70 * k, pts[j][1] + rr() * 40 * k); g.stroke(); } g.restore(); } });
      impacto('rayo', B.pecho.x, B.pecho.y, 1, c); }));
  }
  /* ---------- haz (rayo de luz continuo de la mano al blanco) ---------- */
  function haz(lado, objetivo, dur, c) {
    c = c || '#FFD27A';
    fx({ d: dur + .25, draw(e) { const A = an(lado).mano, B = an(objetivo).pecho, q = e.t / dur, crece = cl(q * 2.2, 0, 1), fin = e.t > dur ? 1 - (e.t - dur) / .25 : 1, dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), k = u(lerp(A.y, B.y, .5));
      if (!ok('tira_oro')) return; g.save(); g.translate(A.x, A.y); g.rotate(Math.atan2(dy, dx)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fin; const w = (34 + 8 * Math.sin(T * 30)) * k * fin, im = I.tira_oro;
      g.drawImage(im, (T * 300) % (im.naturalWidth / 2), 0, im.naturalWidth / 2, im.naturalHeight, 0, -w / 2, l * crece, w); g.restore();
      brillo(A.x, A.y, 40 * k, c, fin); if (crece >= 1) { brillo(B.x, B.y, 60 * k, c, fin); if (Math.random() < .6) chispas(B.x, B.y, '#FFE9A0', 2, 260, .7); } } });
  }
  /* ---------- golpe al suelo: grieta que corre y la tierra que estalla ---------- */
  function suelo(lado, objetivo, t, c) {
    const A = an(lado), B = an(objetivo), n = 7, fA = H.flat(lado);
    H.temblor(5); onda(A.x, A.pie.y, A.h * .6, '#FFE9A0', fA, .4);
    for (let i = 1; i <= n; i++) en(t * .85 * i / n, () => { const q = i / (n + 1), x = lerp(A.x, B.x, q), y = lerp(A.pie.y, B.pie.y, q), k = u(y), fl = lerp(fA, H.flat(objetivo), q);
      fx({ d: 1.6, capa: 'piso', draw(e) { const al = e.t < .08 ? e.t / .08 : 1 - Math.max(0, (e.t - 1) / .6); if (!ok('grieta')) return; g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al; g.drawImage(I.grieta, -55 * k, -55 * k, 110 * k, 110 * k); g.restore(); } });
      pa({ im: 'humo' + (i % 4), x, y, vy: -30 * k, s: 16 * k, life: .8, a: .4, add: false, grow: 1 }); H.temblor(2); });
    en(t, () => { const P2 = an(objetivo), k = u(P2.pecho.y), x = P2.x, y = P2.pie.y, h = P2.h, fl = H.flat(objetivo);
      fx({ d: 2, capa: 'piso', draw(e) { const al = e.t < .1 ? e.t / .1 : 1 - Math.max(0, (e.t - 1.3) / .7); g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al; if (ok('grieta')) g.drawImage(I.grieta, -h * .6, -h * .6, h * 1.2, h * 1.2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .7; if (ok('sello_nat')) g.drawImage(I.sello_nat, -h * .75, -h * .75, h * 1.5, h * 1.5); g.restore(); } });
      luz(x, y - h * .1, h * .8, '#FFD27A', .5);
      for (let i = 0; i < 16; i++) pa({ roca: 1, x: x + rnd(-.3, .3) * h, y, vx: rnd(-160, 160) * k, vy: rnd(-520, -260) * k, g: 1100 * k, drag: .3, life: rnd(.6, 1), s: rnd(4, 8) * k, add: false });
      humo(x, y - h * .05, 6, 1.1); H.temblor(12); H.pausa(.07); H.destello(.12, '#FFE9A0'); });
  }
  /* ---------- defensas y curas ---------- */
  function burbuja(lado, dur) {
    const b = { golpe: -9 }, fija = !dur;
    const ent = fx({ d: fija ? 1e9 : dur, draw(e) { const A = an(lado).pecho, h = an(lado).h, q = e.t, ap = Math.min(1, q / .22), sc = q < .22 ? eo(ap) * 1.12 : 1 + .12 * Math.exp(-(q - .22) * 9) * Math.cos((q - .22) * 30), w = h * 1.12 * sc, hit = T - b.golpe;
      const wob = hit < .6 ? Math.sin(hit * 40) * .08 * (1 - hit / .6) : 0; if (!ok('burbuja')) return; g.save(); g.translate(A.x, A.y); g.scale(1 + wob, 1 - wob); g.globalAlpha = e.t > e.d - .15 ? Math.max(0, (e.d - e.t) / .15) : .92; g.drawImage(I.burbuja, -w / 2, -w / 2, w, w);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .3 + (hit < .4 ? .6 * (1 - hit / .4) : 0); g.drawImage(glow('#BFE9FF'), -w * .55, -w * .55, w * 1.1, w * 1.1); g.restore();
      if (e.t > e.d - .02 && !b.fin) { b.fin = 1; reventar(lado); } } });
    return { golpe() { b.golpe = T; }, cerrar() { if (b.fin || b.cierra) return; b.cierra = 1; ent.d = ent.t + .16; } };
  }
  function reventar(lado) { const A = an(lado).pecho, h = an(lado).h, k = u(A.y); for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), r = h * .5; pa({ im: 'hoja' + (4 + (i % 4)), x: A.x + Math.cos(a) * r, y: A.y + Math.sin(a) * r, vx: Math.cos(a) * rnd(80, 200) * k, vy: Math.sin(a) * rnd(80, 200) * k - 60 * k, g: 260 * k, drag: .9, life: 1.3, s: rnd(7, 10) * k, rot: rnd(0, TAU), vr: rnd(-6, 6), add: false }); } chispas(A.x, A.y, '#D8F4FF', 24, 380, 1.1); onda(A.x, A.y, h * .7, '#D8F4FF', .9, .4); }
  function cura(lado, c, dur) {
    c = c || '#FFD27A'; const A0 = an(lado), k = u(A0.pecho.y), fl = H.flat(lado);
    fx({ d: dur, capa: 'piso', draw(e) { const A = an(lado), q = e.t / e.d, a = q < .2 ? q / .2 : 1 - Math.max(0, (q - .6) / .4), im = tinte('circulo', c, .25); if (!im) return; const r = A.h * .6 * (.8 + .2 * q); g.save(); g.translate(A.x, A.pie.y); g.scale(1, fl); g.rotate(-e.t); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); } });
    fx({ d: dur, draw(e) { const A = an(lado), q = e.t / e.d, a = q < .2 ? q / .2 : 1 - Math.max(0, (q - .5) / .5); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, A.pie.y, 0, A.pie.y - A.h * 1.6); gr.addColorStop(0, c); gr.addColorStop(1, c + '00'); g.globalAlpha = a * .45; g.fillStyle = gr; g.fillRect(A.x - A.h * .28, A.pie.y - A.h * 1.6, A.h * .56, A.h * 1.6); g.restore(); brillo(A.pecho.x, A.pecho.y, A.h * .5, c, a * .5);
      if (Math.random() < .7) pa({ x: A.x + rnd(-.25, .25) * A.h, y: A.pie.y - rnd(0, .3) * A.h, vy: rnd(-160, -90) * k, s: rnd(3, 6) * k, c: Math.random() < .5 ? '#FFE9A0' : '#FFB6D6', life: rnd(.6, 1) }); } });
    salida(lado, c, A0.pecho);
  }
  /* ---------- choques en el aire ---------- */
  function choque(tipo, M) {
    const k = u(M.y);
    if (tipo === 'kaboom') { anim('explosion', 4, 4, 16, 26, M.x, M.y, 200 * k); anim('impacto_rayo', 4, 2, 8, 20, M.x, M.y, 170 * k, { add: true, a: .55 }); anim('impacto_luz', 4, 2, 8, 22, M.x, M.y, 220 * k, { add: true }); onda(M.x, M.y, 190 * k, '#FFE9A0', .6, .55); luz(M.x, M.y, 150 * k, '#FFD27A', .45, .7); chispas(M.x, M.y, '#FFD27A', 26, 520, 1.1); humo(M.x, M.y, 6, 1.3, .5);
      for (let i = 0; i < 10; i++) pa({ im: 'hoja' + (i % 4), x: M.x, y: M.y, vx: rnd(-260, 260) * k, vy: rnd(-260, 80) * k, g: 300 * k, s: rnd(7, 11) * k, life: 1.1, rot: rnd(0, TAU), vr: rnd(-10, 10), add: false, drag: .8 });
      H.temblor(14); H.pausa(.11); H.destello(.16, '#FFF3D0'); }
    else if (tipo === 'anulan') { luz(M.x, M.y, 70 * k, '#FFFFFF', .3, .9); anim('impacto_luz', 4, 2, 8, 24, M.x, M.y, 200 * k, { add: true }); onda(M.x, M.y, 220 * k, '#FFD27A', .55, .7); onda(M.x, M.y, 150 * k, '#FFFFFF', .55, .45);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; pa({ x: M.x, y: M.y, vx: Math.cos(a) * 300 * k, vy: Math.sin(a) * 300 * k * .6, drag: 2.2, life: .8, s: 5 * k, c: '#FFD27A' }); }
      H.destello(.12, '#FFF7E0'); H.pausa(.06); H.temblor(5); }
    else if (tipo === 'parcial' || tipo === 'rebote') { anim('impacto_luz', 4, 2, 8, 26, M.x, M.y, 150 * k, { add: true }); onda(M.x, M.y, 120 * k, '#FFE9A0', .6, .4); chispas(M.x, M.y, '#FFE9A0', 16, 420); H.temblor(7); H.pausa(.05); }
    else if (tipo === 'cruzan') { chispas(M.x, M.y, '#FFFFFF', 14, 380, .8); luz(M.x, M.y, 60 * k, '#FFFFFF', .2, .8); }
  }
  /* ---------- bucle ---------- */
  function paso(dt) { T += dt; for (let i = AG.length - 1; i >= 0; i--) if (AG[i].at <= T) { const a = AG[i]; AG.splice(i, 1); try { a.fn(); } catch (e) {} } for (const e of FX) e.t += dt; pasoP(dt); }
  function dibujar(ctx, capa) { if (!H) return; g = ctx; for (const e of FX) if (e.capa === capa) { try { e.draw(e); } catch (err) {} } dibP(capa); if (capa === 'frente') FX = FX.filter(e => e.t < e.d); }
  function activo() { return FX.length > 0 || P.length > 0 || AG.length > 0; }
  return { an: l => H.an(l), conectar, precargar, listo, limpiar, paso, dibujar, activo, en, carga, salida, proyectil, impacto, quemadura, lluvia, rayo, haz, suelo, burbuja, cura, choque, onda, luz, chispas, humo, LOOK };
})();
