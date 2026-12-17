/* g58 · ULTIS — poderes "Ultimate" pintados de la Copa del Tocón (hojas de GPT con la luciérnaga de hojas ya dibujada).
   Cada poder sigue el mismo guion de 7 partes (pedido de Pablo, 16/12):
     1 preparación (quieta, todo se oscurece) · 2 carga (se eleva, espiral dorada, partículas que suben, rayos de las manos, viento)
     3 casteo (sello gigante arriba, se forma el arma) · 4 lanzamiento (explosión de luz detrás, onda de las alas, retroceso)
     5 trayectoria (estela gigante, rayos, chispas, ondas, grietas en el aire, fragmentos) · 6 impacto (esfera blanca, rayos, onda,
     columnas, chispas, rocas, grietas, polvo, relámpagos) · 7 final (se disipa, polvo dorado que cae, baja despacio, chispitas).
   torneo.js le pasa una API (lugar, pose, tamaño…) y le pide: cuánto dura, qué cuadro poner, cuánto moverla y que dibuje.
   Si las hojas todavía no cargaron, tiene() dice que no y el poder sale con su efecto de siempre. */
(function () {
  'use strict';
  const PI2 = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = x => 1 - Math.pow(1 - cl(x, 0, 1), 3), eio = x => { x = cl(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* ---------- guion de cada poder ----------
     pre: [preparación, carga, casteo] en segundos · P: lo que dura después de la carga (el golpe cae al 60 %, lo decide torneo.js)
     V: viaje del arma · LD: lo que dura el lanzamiento · F: cuadros de la hoja de la luciérnaga por parte */
  const CONF = {
    celestial: { c: '#FFD27A', c2: '#FFF6D0', ray: '#FFE14D', pz: 'ccel', kh: 1.884, pre: [.3, 1.1, .6], P: 2.3, V: .14, LD: .26, sube: .34,
      F: { prep: [0], carga: [1, 2, 3], cast: [4], apunta: [5], lanza: [6] }, arma: { tipo: 'lanza', pz: 'cel_lanza', n: 1, largo: 2.6 }, boom: { pz: 'cel_boom', n: 2, w: 3.1 }, sello: 1,
      piezas: ['ccel', 'cel_lanza', 'cel_boom'] },
    odin: { c: '#FFE14D', c2: '#FFFBE0', ray: '#FFF2A0', pz: 'codin', kh: 1.929, pre: [.3, 3.1, .6], P: 2.1, V: .13, LD: .24, sube: .3,
      F: { prep: [0], carga: [1, 2, 3], cast: [4], apunta: [5], lanza: [6] }, arma: { tipo: 'lanza', pz: 'odin_lanza', n: 2, largo: 2.5, add: 1 }, boom: { pz: 'odin_boom', n: 2, w: 2.9, luz: 'odin_luz' }, sello: 0,
      piezas: ['codin', 'odin_lanza', 'odin_boom', 'odin_luz'] },
    martillo: { c: '#FFCB3D', c2: '#FFF3C4', ray: '#FFE14D', pz: 'mart_carga', kh: 2.179, pz2: 'mart_golpe', kh2: 1.715, pre: [.3, 1.0, .6], P: 2.3, V: .38, LD: .55, sube: 0,
      F: { prep: [0], carga: [1, 2], cast: [3], apunta: [3], lanza: [2, 3, 4, 5] }, arma: { tipo: 'grieta' }, boom: { pz: 'mart_boom', n: 5, w: 2.6, pz2: 'mart_boom2' }, sello: 0, tierra: 1,
      piezas: ['mart_carga', 'mart_golpe', 'mart_boom', 'mart_boom2'] },
    sagrado: { c: '#C8F07A', c2: '#FFF6C8', ray: '#FFE88A', pz: 'arbol_sag', kh: 2.186, pre: [.3, 1.0, 1.2], P: 2.6, V: .55, LD: .5, sube: 0,
      F: { prep: [0], carga: [1, 2, 3, 4], cast: [5, 6, 7, 8], apunta: [8], lanza: [9, 10] }, arma: { tipo: 'salto' }, boom: { pz: 'mart_boom', n: 5, w: 3.0, hojas: 1 }, sello: 0, tierra: 1,
      piezas: ['arbol_sag', 'mart_boom', 'cvuelo3'] },
    fantasma: { c: '#FF4D6A', c2: '#FFD0D8', ray: '#FF6B80', pz: 'cfant', kh: 2.175, pre: [.3, 1.0, .5], P: 2.5, V: .5, LD: .3, sube: .1, oscuro: '#1A0008',
      F: { prep: [0], carga: [1, 2, 3], cast: [3], apunta: [3], lanza: [4, 5], chupa: [6, 7, 8], fin: [9, 10, 11] }, arma: { tipo: 'fantasmas', pz: 'fantasma' }, boom: { rojo: 1, w: 2.2 }, sello: 0,
      piezas: ['cfant', 'fantasma'] },
    espejo: { c: '#DDE6F0', c2: '#FFFFFF', ray: '#BFE6FF', pz: 'cespejo', kh: 1.944, pre: [0, .45, 0], P: 2.0, V: .4, LD: .1, sube: 0, F: {}, arma: { tipo: 'espejo' }, boom: { w: 1.8 }, sello: 0,
      piezas: ['cespejo'] }
  };
  let S = null, API = null, PART = [], RESTOS = [];   /* S = el poder que se está viendo · PART = partículas · RESTOS = lo que queda en el escenario después */
  const listo = L => typeof VFX !== 'undefined' && VFX.okSQ && L.every(n => VFX.okSQ(n));
  function confDe(e) { if (!e || e.k !== 'hech' || e.apagado) return null; if (e.espejo) return CONF.espejo; return CONF[e.sp] || null; }
  function tiene(e) { const c = confDe(e); return !!(c && listo(c.piezas)); }
  function precarga(ids) { if (typeof VFX === 'undefined' || !VFX.pedirSQ) return; const L = []; for (const id of ids || []) if (CONF[id]) L.push(...CONF[id].piezas); if ((ids || []).indexOf('espejo') >= 0) L.push(...CONF.espejo.piezas); if (L.length) VFX.pedirSQ([...new Set(L)]); }
  /* empieza un poder: devuelve cuánto dura la carga (pre) y el resto (post) */
  function empieza(e, api) {
    const c = confDe(e); API = api; const pre = c.pre[0] + c.pre[1] + c.pre[2];
    const I = c.P * .6, L = Math.max(.05, I - c.V - c.LD);
    S = { e, c, pre, P: c.P, I: pre + I, L: pre + L, a: e.a, b: e.espejo ? e.b : e.b, ref: !!e.espejo, golpe: false, lanzo: false, rayos: [], seed: Math.random() * 1000, t: 0,
      falla: !!(e.esq || e.clon || e.anula || e.muro2 || e.tp || e.suerte), quien: e.espejo ? e.b : e.a };
    return { pre, post: c.P };
  }
  function fin() { S = null; }
  /* ---------- posiciones ---------- */
  const tam = () => API.HL();
  function cuerpo(id) { const o = API.pose(id), l = API.lugar(id), hh = tam(), fy = l.y + 55 * (l.s / .361) + (o.y - l.y); return { x: o.x, y: fy - hh * .45, fy, pie: l.y + 55 * (l.s / .361), dir: l.dir, hh }; }
  const mano = id => { const B = cuerpo(id); return { x: B.x + B.dir * B.hh * .42, y: B.y - B.hh * .08, dir: B.dir, hh: B.hh }; };
  /* ---------- en qué parte va ---------- */
  function parte(t) {
    if (!S) return ''; const c = S.c, p1 = c.pre[0], p2 = p1 + c.pre[1], p3 = S.pre;
    if (t < p1) return 'prep'; if (t < p2) return 'carga'; if (t < p3) return 'cast'; if (t < S.L) return 'apunta'; if (t < S.L + c.LD) return 'lanza'; if (t < S.I) return 'viaje'; return 'final';
  }
  const qDe = (t, a, b) => cl((t - a) / Math.max(1e-3, b - a), 0, 1);
  /* ---------- 1 · qué cuadro de la hoja va (null = el de siempre) ---------- */
  function cuadro(id, t) {
    if (!S) return null; const c = S.c, F = c.F, ps = parte(t);
    if (S.ref) {   /* espejo: la que lo tiene levanta el espejo y lo hace estallar */
      if (id !== S.b) return null; const tc = S.pre + c.V * .55, tb = S.pre + c.V;
      if (t < S.pre - .1) return null; if (t < tb) return 'p:cespejo:1'; if (t < tb + .38) return 'p:cespejo:2'; if (t < tb + .9) return 'p:cespejo:3'; return null; }
    if (id !== S.a) return null;
    const sec = (L, q) => L[Math.min(L.length - 1, Math.floor(q * L.length))];
    const P = (pz, n) => 'p:' + pz + ':' + n;
    if (ps === 'prep') return P(c.pz, F.prep[0]);
    if (ps === 'carga') { const q = qDe(t, c.pre[0], c.pre[0] + c.pre[1]); if (c.pre[1] > 2) { const L = F.carga, n = L.length, i = Math.floor(t * 7) % 2; return P(c.pz, q < .25 ? L[0] : L[Math.min(n - 1, n - 2 + i)]); } return P(c.pz, sec(F.carga, q)); }
    if (ps === 'cast') return P(c.pz, sec(F.cast, qDe(t, c.pre[0] + c.pre[1], S.pre)));
    if (ps === 'apunta') return P(c.pz, sec(F.apunta, qDe(t, S.pre, S.L)));
    if (ps === 'lanza') { const q = qDe(t, S.L, S.L + c.LD); return c.pz2 ? P(c.pz2, sec(F.lanza, q)) : P(c.pz, sec(F.lanza, q)); }
    if (ps === 'viaje') { if (c.arma.tipo === 'salto') { const q = qDe(t, S.L + c.LD, S.I); return q < .45 ? 'x:7' : 'x:9'; } return c.pz2 ? P(c.pz2, F.lanza[F.lanza.length - 1]) : P(c.pz, F.lanza[F.lanza.length - 1]); }
    /* final */
    const q = qDe(t, S.I, S.pre + S.P);
    if (F.chupa) { if (q < .62) return P(c.pz, sec(F.chupa, q / .62)); return P(c.pz, sec(F.fin, (q - .62) / .38)); }
    if (c.arma.tipo === 'salto') return q < .18 ? 'x:9' : q < .5 ? 'w:2' : q < .7 ? 'w:3' : null;
    if (c.pz2) return q < .25 ? P(c.pz2, 5) : null;
    if (q < .2) return P(c.pz, F.lanza[F.lanza.length - 1]);
    return null;
  }
  /* ---------- 2 · cuánto se mueve (se eleva, retrocede, salta, baja despacio) ---------- */
  function mueve(id, o, t) {
    if (!S || S.ref || id !== S.a) return; const c = S.c, ps = parte(t), l = API.lugar(id), hh = tam();
    const alto = c.sube * hh;
    if (ps === 'prep') { o.x = l.x; o.y = l.y; o.tilt = 0; o.rot = 0; return; }   /* completamente inmóvil */
    let up = 0;
    if (ps === 'carga') up = alto * eio(qDe(t, c.pre[0], c.pre[0] + c.pre[1]));
    else if (ps === 'cast' || ps === 'apunta') up = alto + Math.sin(t * 3) * hh * .02;
    else if (ps === 'lanza') { up = alto; const q = qDe(t, S.L, S.L + c.LD); if (q > .55) o.x -= l.dir * hh * .22 * Math.sin((q - .55) / .45 * Math.PI * .5); if (c.pz2) { o.x += l.dir * hh * .3 * Math.sin(q * Math.PI); up += hh * .35 * Math.sin(q * Math.PI); } }
    else if (ps === 'viaje') {
      if (c.arma.tipo === 'salto') {   /* el Árbol: sube en arco y cae encima de la rival */
        const B = cuerpo(S.b), q = qDe(t, S.L + c.LD, S.I), x0 = l.x, y0 = l.y, ex = B.x - l.dir * hh * .15, ey = B.y - hh * .25, ax = x0 + (ex - x0) * .45, ay = Math.min(y0, ey) - hh * 1.6, u = 1 - q * q;
        const qq = q * q; o.x = u * u * x0 + 2 * u * qq * ax + qq * qq * ex; o.y = u * u * y0 + 2 * u * qq * ay + qq * qq * ey; o.rot = 0; o.tilt = 0; o.vuela = 1; return; }
      up = alto; o.x -= l.dir * hh * .22;
    } else {   /* final: baja despacio (y si saltó, vuelve a su lugar de una voltereta) */
      const q = qDe(t, S.I, S.pre + S.P);
      if (c.arma.tipo === 'salto') { const B = cuerpo(S.b), ex = B.x - l.dir * hh * .15, ey = B.y - hh * .25, qq = eio(cl((q - .12) / .7, 0, 1)); o.x = ex + (l.x - ex) * qq; o.y = ey + (l.y - ey) * qq - Math.sin(qq * Math.PI) * hh * .9; o.rot = 0; return; }
      up = alto * (1 - eio(q)); o.x -= l.dir * hh * .22 * (1 - ease(q * 1.5)); o.y += Math.sin(t * 9) * hh * .012 * (1 - q);   /* respira con dificultad */
    }
    o.y -= up; o.tilt *= .3;
  }
  /* ---------- partículas propias ---------- */
  function add(p) { if (PART.length > 520) PART.shift(); p.t = 0; PART.push(p); }
  function paso(dt, t) {
    for (const p of PART) { p.t += dt; p.vx *= p.dr || 1; p.vy = p.vy * (p.dr || 1) + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.giro) { p.an = (p.an || 0) + p.giro * dt; } if (p.rot) p.r += p.rot * dt; }
    PART = PART.filter(p => p.t < p.vida);
    for (const r of RESTOS) r.t += dt; RESTOS = RESTOS.filter(r => r.t < r.d);
    if (!S) return; S.t = t; const c = S.c, ps = parte(t), hh = tam();
    if (S.ref) { pasoEspejo(dt, t); return; }
    const B = cuerpo(S.a), M = mano(S.a);
    /* carga: partículas que suben, hojas y luz girando como un tornado, rayos de las manos */
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta') {
      const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1; S.acc = (S.acc || 0) + (14 + q * 46) * dt;   /* motas que suben: muchas, pero chiquitas y alrededor (que se vea la luciérnaga) */
      while (S.acc >= 1) { S.acc--; const a = rnd(0, PI2), r = hh * rnd(.55, 1.35); add({ x: B.x + Math.cos(a) * r, y: B.fy - rnd(0, .2) * hh, vx: rnd(-14, 14), vy: -rnd(70, 200) * (1 + q * .6), vida: rnd(.7, 1.4), s: rnd(.9, 2.1), c: Math.random() < .2 ? '#FFFFFF' : c.c, add: 1, a: .8, fijo: 1, dr: .99 }); }
      if (Math.random() < dt * (6 + q * 18)) { const a = rnd(0, PI2), r = hh * (.7 + q * .5); add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r * .5, vx: 0, vy: 0, vida: rnd(.8, 1.4), s: rnd(5, 9), c: c.hojas || c.pz === 'arbol_sag' ? '#9BD45A' : '#C9A85A', hoja: 1, orb: { cx: B.x, cy: B.y, r, a, w: rnd(4, 7) * (Math.random() < .5 ? 1 : -1), up: -rnd(10, 40) }, r: rnd(0, 6), rot: rnd(-8, 8) }); }
      if (Math.random() < dt * (3 + q * 22)) S.rayos.push({ x: M.x, y: M.y, a: (M.dir > 0 ? 0 : Math.PI) + rnd(-1.6, 1.6), L: hh * rnd(.4, .95) * (.6 + q * .7), t: 0, d: rnd(.07, .14), w: rnd(1.4, 3) });
      if (Math.random() < dt * (2 + q * 14)) S.rayos.push({ cuerpo: 1, x: B.x + rnd(-.3, .3) * hh, y: B.y + rnd(-.45, .35) * hh, a: rnd(0, PI2), L: hh * rnd(.12, .3), t: 0, d: rnd(.05, .1), w: rnd(1, 1.8) });
      if (q > .3 && Math.random() < dt * q * 6) API.shake(2 + q * 5);
    }
    /* viaje del arma: chispas y fragmentos que quedan atrás */
    if (ps === 'viaje' && (c.arma.tipo === 'lanza' || c.arma.tipo === 'fantasmas')) {
      const p = puntaArma(t); if (p) for (let i = 0; i < Math.round(30 * dt * 60 / 4); i++) add({ x: p.x - p.dir * rnd(0, hh * 1.2), y: p.y + rnd(-hh * .12, hh * .12), vx: -p.dir * rnd(20, 160), vy: rnd(-90, 90), vida: rnd(.35, .9), s: rnd(1.5, 3.5), c: Math.random() < .3 ? '#FFFFFF' : c.c, add: 1, dr: .94, frag: Math.random() < .25 ? 1 : 0, r: rnd(0, 6), rot: rnd(-10, 10) });
    }
    if (ps === 'viaje' && c.arma.tipo === 'grieta') { const p = puntaArma(t); if (p) for (let i = 0; i < 3; i++) add({ x: p.x + rnd(-14, 14), y: p.y, vx: rnd(-80, 80), vy: -rnd(160, 420), g: 900, vida: rnd(.5, 1), s: rnd(4, 9), c: Math.random() < .5 ? '#8A6A44' : '#C9A57A', roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) }); }
    if (ps === 'viaje' && c.arma.tipo === 'salto') { const o = cuerpo(S.a); for (let i = 0; i < 3; i++) add({ x: o.x + rnd(-10, 10), y: o.y + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-40, 40), vida: rnd(.3, .7), s: rnd(2, 4), c: Math.random() < .5 ? c.c : '#FFFFFF', add: 1, dr: .92 }); }
    /* el golpe: torneo.js pone los números; acá, la explosión */
    if (!S.lanzo && t >= S.L + c.LD * .55) { S.lanzo = true; lanzamiento(); }
    if (!S.golpe && t >= S.I) { S.golpe = true; impacto(); }
    for (const r of S.rayos) r.t += dt; S.rayos = S.rayos.filter(r => r.t < r.d);
  }
  /* ---------- 4 · lanzamiento: luz detrás, onda de las alas, retroceso ---------- */
  function lanzamiento() {
    const c = S.c, B = cuerpo(S.a), hh = tam();
    RESTOS.push({ k: 'luzAtras', x: B.x - B.dir * hh * .3, y: B.y, r: hh * 1.4, c: c.c2, t: 0, d: .35 });
    RESTOS.push({ k: 'ondaAlas', x: B.x - B.dir * hh * .2, y: B.y - hh * .1, r: hh * 1.6, c: c.c, t: 0, d: .45, dir: B.dir });
    API.shake(c.arma.tipo === 'lanza' ? 16 : 10); API.cam(-B.dir * 14, 0, .25); API.vib([30, 20, 50]);
    for (let i = 0; i < 40; i++) { const a = rnd(0, PI2), v = rnd(200, 620); add({ x: B.x, y: B.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vida: rnd(.25, .6), s: rnd(1.5, 3.2), c: i % 3 ? c.c : '#FFFFFF', add: 1, dr: .9 }); }
    if (c.arma.tipo === 'grieta') { RESTOS.push({ k: 'polvo', x: B.x + B.dir * hh * .3, y: B.pie, r: hh * 1.1, c: '#C9A57A', t: 0, d: 1.2 }); API.shake(22); API.cam(0, 16, .3); }
    if (c.arma.tipo === 'salto') RESTOS.push({ k: 'esfera', x: B.x, y: B.y - hh * .3, r: hh * 1.6, c: c.c, t: 0, d: .5 });
  }
  /* ---------- 6 · impacto ---------- */
  function impacto() {
    const c = S.c, hh = tam(), T = cuerpo(S.ref ? S.a : S.b), x = T.x, y = T.y, piso = T.pie, chico = S.falla, k = chico ? .55 : 1, roj = !!c.boom.rojo;
    API.shake(chico ? 10 : 30); API.cam(0, chico ? 8 : 22, .4); API.vib(chico ? [20] : [60, 30, 90, 30, 60]);
    RESTOS.push({ k: 'blanco', t: 0, d: chico ? .18 : .42, a: chico ? .5 : 1, c: roj ? '#FFD0D8' : '#FFFFFF' });
    RESTOS.push({ k: 'esfera', x, y, r: hh * 1.5 * k * (c.boom.w || 2.5) / 2.5, c: roj ? '#FF4D6A' : c.c2, t: 0, d: .65 });
    RESTOS.push({ k: 'rayosR', x, y, n: 22, L: hh * 3.2 * k, c: roj ? '#FF6B80' : c.ray, t: 0, d: .55, s: Math.random() * 6 });
    RESTOS.push({ k: 'onda', x, y: piso, r: hh * 3.4 * k, c: roj ? '#FF4D6A' : c.c, t: 0, d: .7 });
    RESTOS.push({ k: 'onda2', x, y, r: hh * 2.2 * k, c: '#FFFFFF', t: 0, d: .45 });
    if (!chico) for (let i = 0; i < 4; i++) RESTOS.push({ k: 'pilar', x: x + rnd(-1, 1) * hh * .9, y: piso, w: hh * rnd(.18, .4), h: hh * rnd(3, 5.5), c: roj ? '#FF6B80' : c.c2, t: -i * .06, d: .9 });
    if (!roj) RESTOS.push({ k: 'grietas', x, y: piso, n: 9, L: hh * 1.9 * k, c: c.ray, t: 0, d: 2.2, s: Math.random() * 6 });
    RESTOS.push({ k: 'rayitos', x, y, r: hh * 1.3 * k, c: roj ? '#FF8A9A' : c.ray, t: 0, d: .8 });
    if (c.boom.pz && typeof VFX !== 'undefined') RESTOS.push({ k: 'pieza', pz: c.boom.pz, n: c.boom.n, x, y: piso + hh * .05, w: hh * (c.boom.w || 2.6) * k, t: 0, d: .95, dir: T.dir });
    if (c.boom.pz2) RESTOS.push({ k: 'pieza', pz: c.boom.pz2, n: 1, x, y: piso + hh * .05, w: hh * 2.4 * k, t: -.05, d: .5, dir: T.dir, add: 1 });
    if (c.boom.luz) RESTOS.push({ k: 'pieza', pz: c.boom.luz, n: 1, x, y: piso, w: hh * 3.4 * k, t: 0, d: .6, add: 1, dir: T.dir });
    const N = chico ? 50 : 140;
    for (let i = 0; i < N; i++) { const a = rnd(0, PI2), v = rnd(180, 900) * k; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 - 120, g: 420, vida: rnd(.5, 1.3), s: rnd(1.4, 3.6), c: i % 4 ? (roj ? '#FF4D6A' : c.c) : '#FFFFFF', add: 1, dr: .96 }); }
    if (!roj) for (let i = 0; i < (chico ? 8 : 26); i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(250, 760) * k; add({ x: x + rnd(-20, 20), y: piso - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1300, vida: rnd(.7, 1.4), s: rnd(4, 11), c: c.boom.hojas && i % 2 ? '#8CC850' : ['#7A5A3A', '#A47C52', '#5E4630'][i % 3], roca: !(c.boom.hojas && i % 2), hoja: c.boom.hojas && i % 2, r: rnd(0, 6), rot: rnd(-14, 14) }); }
    for (let i = 0; i < (chico ? 6 : 16); i++) RESTOS.push({ k: 'polvo1', x: x + rnd(-1.4, 1.4) * hh, y: piso - rnd(0, .3) * hh, r: hh * rnd(.35, .8), c: roj ? '#5A1020' : '#C9A57A', t: -rnd(0, .2), d: rnd(1.4, 2.2), vx: rnd(-60, 60) });
    /* 7 · polvo dorado que cae y chispitas que quedan unos segundos */
    RESTOS.push({ k: 'lluvia', x, y, w: hh * 3, c: roj ? '#FF8A9A' : c.c, t: 0, d: 3.2 });
    if (S.e.drena && !S.ref) RESTOS.push({ k: 'chupa', de: S.b, a: S.a, c: '#FF4D6A', t: 0, d: 1.1 });
    if (S.e.robaT && !chico) RESTOS.push({ k: 'aturde', id: S.b, t: 0, d: 1.6 });
    if (S.ref) API.ref(S.e);
    else if (S.e.drena) API.num(S.b, '¡Sangrando!', '#FF4D6A', 1);
    else if (S.e.robaT && !chico) API.num(S.b, '¡Aturdida!', '#FFCB3D', 1);
  }
  /* ---------- dónde va el arma ---------- */
  function puntaArma(t) {
    if (!S) return null; const c = S.c, hh = tam();
    if (c.arma.tipo === 'lanza' || c.arma.tipo === 'fantasmas') { const M = mano(S.a), T = cuerpo(S.b), q = qDe(t, S.L + c.LD * .55, S.I); const ex = T.x - M.dir * hh * .1; return { x: M.x + (ex - M.x) * (c.arma.tipo === 'lanza' ? q * q : ease(q)), y: M.y + (T.y - M.y) * q, q, dir: M.dir, x0: M.x, y0: M.y }; }
    if (c.arma.tipo === 'grieta') { const B = cuerpo(S.a), T = cuerpo(S.b), q = qDe(t, S.L + c.LD * .85, S.I); return { x: B.x + B.dir * hh * .4 + (T.x - B.x - B.dir * hh * .4) * q, y: B.pie + (T.pie - B.pie) * q, q, dir: B.dir, x0: B.x + B.dir * hh * .4, y0: B.pie }; }
    return null;
  }
  /* ---------- espejo: va un orbe, el espejo lo frena y vuelve más grande ---------- */
  function pasoEspejo(dt, t) {
    const c = S.c, ps = t < S.pre ? 'carga' : t < S.pre + c.V ? 'ida' : t < S.I ? 'vuelta' : 'final';
    if (ps === 'carga') { const M = mano(S.a); if (Math.random() < dt * 30) add({ x: M.x + rnd(-20, 20), y: M.y + rnd(-20, 20), vx: rnd(-30, 30), vy: -rnd(30, 90), vida: .5, s: rnd(1.5, 3), c: S.col, add: 1 }); }
    if (!S.choco && t >= S.pre + c.V) { S.choco = true; const B = cuerpo(S.b), mx = B.x + B.dir * B.hh * .55; RESTOS.push({ k: 'esfera', x: mx, y: B.y, r: B.hh * 1.1, c: '#FFFFFF', t: 0, d: .4 }); RESTOS.push({ k: 'rayosR', x: mx, y: B.y, n: 14, L: B.hh * 1.8, c: '#DDE6F0', t: 0, d: .4, s: 1 }); API.shake(14); API.cam(B.dir * 10, 0, .2); API.num(S.b, '¡Espejo de luna!', '#DDE6F0', 1); for (let i = 0; i < 30; i++) { const a = rnd(0, PI2); add({ x: mx, y: B.y, vx: Math.cos(a) * rnd(150, 500), vy: Math.sin(a) * rnd(150, 500), vida: rnd(.3, .7), s: rnd(2, 5), c: i % 2 ? '#FFFFFF' : '#BFE6FF', frag: 1, r: 0, rot: rnd(-10, 10), dr: .93 }); } }
    if (!S.golpe && t >= S.I) { S.golpe = true; impacto(); }
  }
  function orbeEspejo(t) {
    const c = S.c, A = mano(S.a), B = cuerpo(S.b), mx = B.x + B.dir * B.hh * .55;
    if (t < S.pre || t >= S.I) return null;
    if (t < S.pre + c.V) { const q = ease(qDe(t, S.pre, S.pre + c.V)); return { x: A.x + (mx - A.x) * q, y: A.y + (B.y - A.y) * q, r: B.hh * .16, k: 1 }; }
    const T = cuerpo(S.a), q = qDe(t, S.pre + c.V + .12, S.I); if (t < S.pre + c.V + .12) return { x: mx, y: B.y, r: B.hh * (.16 + .1 * qDe(t, S.pre + c.V, S.pre + c.V + .12)), k: 1 };
    return { x: mx + (T.x - mx) * q * q, y: B.y + (T.y - B.y) * q, r: B.hh * .28, k: 2 };
  }
  /* ---------- dibujo ---------- */
  function rayo(g, x, y, a, L, w, col, seg) {   /* relámpago quebrado */
    seg = seg || 7; g.beginPath(); g.moveTo(x, y); let px = x, py = y; const ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 1; i <= seg; i++) { const d = L * i / seg, j = (i < seg ? rnd(-1, 1) * L * .14 : 0); px = x + ca * d - sa * j; py = y + sa * d + ca * j; g.lineTo(px, py); }
    g.strokeStyle = col; g.lineWidth = w * 3; g.globalAlpha *= .35; g.stroke(); g.globalAlpha /= .35; g.strokeStyle = '#FFFFFF'; g.lineWidth = w; g.stroke();
  }
  function rayoA(g, x0, y0, x1, y1, w, col) { rayo(g, x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), w, col, 9); }
  function glow(g, x, y, r, col, a) { if (r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
  /* lo de atrás: el cielo se oscurece y el aura crece detrás del cuerpo */
  function fondo(g, W, H, t) {
    if (!S) return; const c = S.c, ps = parte(t); let a = 0;
    if (S.ref) a = t < S.I + .3 ? .22 : 0;
    else if (ps === 'prep') a = .45 * qDe(t, 0, c.pre[0]); else if (ps !== 'final') a = .45; else a = .45 * (1 - qDe(t, S.I + .2, S.pre + S.P));
    if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = c.oscuro || '#05070F'; g.fillRect(0, 0, W, H); g.restore(); }
    if (!S.ref && (ps === 'carga' || ps === 'cast' || ps === 'apunta' || ps === 'lanza')) { const B = cuerpo(S.a), q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1, hh = B.hh;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.y, hh * (.9 + q * 1.1 + Math.sin(t * 13) * .06), c.c, .55 * (.4 + q * .6)); g.restore(); }
  }
  function frente(g, W, H, t) {
    const hh = API ? tam() : 60;
    g.save();
    /* partículas */
    for (const p of PART) { const q = p.t / p.vida, a = (1 - q) * (p.a || 1);
      if (p.orb) { p.orb.a += p.orb.w * .016; p.orb.r *= .995; p.x = p.orb.cx + Math.cos(p.orb.a) * p.orb.r; p.y = p.orb.cy + Math.sin(p.orb.a) * p.orb.r * .45 + p.orb.up * p.t; }
      g.globalAlpha = cl(a, 0, 1); g.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; g.fillStyle = p.c;
      if (p.roca || p.hoja || p.frag) { g.save(); g.translate(p.x, p.y); g.rotate(p.r || 0); g.beginPath(); if (p.hoja) { g.ellipse(0, 0, p.s, p.s * .45, 0, 0, PI2); } else if (p.frag) { g.moveTo(0, -p.s); g.lineTo(p.s * .5, 0); g.lineTo(0, p.s); g.lineTo(-p.s * .5, 0); } else { g.moveTo(-p.s, -p.s * .6); g.lineTo(p.s * .7, -p.s); g.lineTo(p.s, p.s * .5); g.lineTo(-p.s * .4, p.s); } g.closePath(); g.fill(); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.s * (p.add && !p.fijo ? 1 + (1 - q) * .6 : 1), 0, PI2); g.fill(); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (S) dibujaPoder(g, W, H, t, hh);
    for (const r of RESTOS) dibResto(g, W, H, r, hh);
    g.restore();
  }
  function dibujaPoder(g, W, H, t, hh) {
    const c = S.c, ps = parte(t);
    if (S.ref) {   /* el orbe del hechizo que vuelve */
      const o = orbeEspejo(t); if (o) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, o.x, o.y, o.r * 3, S.col || '#FFE9A0', .9); glow(g, o.x, o.y, o.r * 1.4, '#FFFFFF', 1); if (o.k === 2) for (let i = 0; i < 2; i++) rayo(g, o.x, o.y, rnd(0, PI2), o.r * 2.4, 1.5, '#BFE6FF', 5); g.restore(); }
      return; }
    const B = cuerpo(S.a), M = mano(S.a);
    g.save(); g.globalCompositeOperation = 'lighter';
    /* 2 · espiral de energía alrededor del cuerpo, más grande cada vez */
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta') {
      const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1, R0 = hh * (.55 + q * .55);
      for (let k = 0; k < 3; k++) { const ph = t * (5 + k * 1.7) + k * 2.1, ry = R0 * (.28 + k * .05), yy = B.y + hh * (.35 - k * .32);
        g.globalAlpha = .3 + q * .35; g.strokeStyle = k === 1 ? c.c2 : c.c; g.lineWidth = (1.5 + q * 3) * (k === 1 ? .6 : 1); g.beginPath(); g.ellipse(B.x, yy, R0 * (1 - k * .12), ry, 0, ph, ph + Math.PI * (1.1 + q * .5)); g.stroke(); }
      g.globalAlpha = 1;
      /* viento hacia afuera */
      if (q > .2) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI2 + t * 1.3, r1 = hh * (1 + ((t * 2 + i * .37) % 1) * 1.6); g.globalAlpha = .18 * q; g.strokeStyle = c.c2; g.lineWidth = 2; g.beginPath(); g.arc(B.x, B.y, r1, a, a + .5); g.stroke(); }
      g.globalAlpha = 1;
      /* abdomen al máximo y ojos que brillan */
      glow(g, B.x - B.dir * hh * .05, B.y + hh * .12, hh * (.25 + q * .25), '#FFB030', .8); glow(g, B.x + B.dir * hh * .12, B.y - hh * .3, hh * .16 * q, '#FFF6B0', q);
    }
    for (const r of S.rayos) { g.globalAlpha = 1 - r.t / r.d; rayo(g, r.x, r.y, r.a, r.L, r.w, c.ray, r.cuerpo ? 4 : 7); }
    g.globalAlpha = 1;
    /* 3 · el sello gigante arriba y el arma que se forma */
    if (c.sello && (ps === 'cast' || ps === 'apunta' || ps === 'lanza')) { const q = ease(qDe(t, c.pre[0] + c.pre[1], S.pre)), fa = ps === 'lanza' ? 1 - qDe(t, S.L, S.L + c.LD) : 1; sello(g, B.x, B.y - hh * 1.45, hh * 1.05 * q, t, c, fa); }
    if (c.arma.tipo === 'lanza' && (ps === 'cast' || ps === 'apunta')) {   /* la lanza aparece sobre la mano, viva */
      const q = ease(qDe(t, c.pre[0] + c.pre[1] + c.pre[2] * .3, S.L)), w = hh * c.arma.largo * (.4 + .6 * q), x = M.x + M.dir * w * .55, y = M.y - hh * (c.sello ? .7 : .25) * (1 - q * .6);
      for (let i = 0; i < 2; i++) { const u = Math.random(); g.globalAlpha = .9; rayo(g, x - M.dir * w * (1 - u), y + rnd(-8, 8), rnd(0, PI2), hh * rnd(.15, .35), 1.2, c.ray, 4); }
      g.globalAlpha = 1; }
    if (c.arma.tipo === 'grieta' && (ps === 'cast' || ps === 'apunta')) { glow(g, B.x, B.y - hh * 1.1, hh * .9, c.c, .5); for (let i = 0; i < 2; i++) rayo(g, B.x + rnd(-.3, .3) * hh, B.y - hh * 1.6, Math.PI / 2 + rnd(-.3, .3), hh * 1.1, 1.6, c.ray, 6); }
    if (c.arma.tipo === 'salto' && ps === 'cast') { const q = qDe(t, c.pre[0] + c.pre[1], S.pre); for (let i = 0; i < 2; i++) { g.globalAlpha = q; rayo(g, B.x + rnd(-.4, .4) * hh, B.y - hh * 1.4, Math.PI / 2, hh * 1.3, 1.4, '#FFF6C8', 6); } g.globalAlpha = 1; }
    /* 5 · trayectoria */
    if (ps === 'viaje' || (ps === 'lanza' && t > S.L + c.LD * .55)) {
      const p = puntaArma(t);
      if (p && c.arma.tipo === 'lanza') { const w = hh * c.arma.largo, x0 = p.x0;
        /* estela gigante */
        const gr = g.createLinearGradient(x0, p.y0, p.x, p.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.7, c.c); gr.addColorStop(1, '#FFFFFF');
        g.strokeStyle = gr; g.lineCap = 'round'; for (const [lw, a] of [[hh * .55, .25], [hh * .26, .55], [hh * .08, 1]]) { g.globalAlpha = a; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, p.y0); g.lineTo(p.x, p.y); g.stroke(); }
        g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const u = Math.random(); rayoA(g, x0 + (p.x - x0) * u, p.y0 + (p.y - p.y0) * u, x0 + (p.x - x0) * Math.min(1, u + .2), p.y0 + (p.y - p.y0) * Math.min(1, u + .2) + rnd(-hh * .3, hh * .3), 1.6, c.ray); }
        /* ondas de energía y grietas en el aire */
        for (let i = 0; i < 4; i++) { const u = (i + .5) / 4, xx = x0 + (p.x - x0) * u * p.q, yy = p.y0 + (p.y - p.y0) * u * p.q; g.globalAlpha = .5 * (1 - u * .5); g.strokeStyle = c.c2; g.lineWidth = 2; g.beginPath(); g.ellipse(xx, yy, hh * .1, hh * (.4 + u * .25), 0, 0, PI2); g.stroke(); }
        g.globalAlpha = 1; if (typeof VFX !== 'undefined') VFX.piezaSQ(c.arma.pz, Math.floor(t * 20) % c.arma.n, p.x, p.y, w, { ctx: g, esp: p.dir < 0, add: c.arma.add ? 1 : 0 });
        glow(g, p.x, p.y, hh * .7, '#FFFFFF', .8); }
      if (p && c.arma.tipo === 'grieta') { const n = 16; g.globalAlpha = 1; g.strokeStyle = c.ray; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x0, p.y0); let px = p.x0; const L = p.x - p.x0;
        for (let i = 1; i <= n; i++) { const xx = p.x0 + L * i / n, yy = p.y0 + (p.y - p.y0) * i / n + Math.sin(i * 7.3 + S.seed) * 7; g.lineTo(xx, yy); px = xx; }
        g.globalAlpha = .45; g.lineWidth = 14; g.stroke(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#FFFFFF'; g.stroke();
        glow(g, p.x, p.y - hh * .2, hh * .8, c.c, .9); for (let i = 0; i < 3; i++) rayo(g, p.x + rnd(-hh * .3, hh * .3), p.y, -Math.PI / 2 + rnd(-.5, .5), hh * rnd(.4, 1), 1.6, c.ray, 5);
        if (typeof VFX !== 'undefined' && Math.floor(p.q * 5) !== S.gk) { S.gk = Math.floor(p.q * 5); RESTOS.push({ k: 'pieza', pz: 'mart_boom', n: 5, x: p.x, y: p.y + 4, w: hh * 1.1, t: 0, d: .5, dir: p.dir }); API.shake(9); } }
      if (c.arma.tipo === 'fantasmas') { const T = cuerpo(S.b), q0 = qDe(t, S.L + c.LD * .4, S.I);
        for (let i = 0; i < 6; i++) { const q = cl(q0 * 1.25 - i * .05, 0, 1); if (q <= 0) continue; const x = M.x + (T.x - M.x) * ease(q), y = M.y + (T.y - M.y) * q + Math.sin(q * 9 + i * 1.7) * hh * .35 * (1 - q) - Math.sin(q * Math.PI) * hh * (.2 + i * .06);
          g.globalCompositeOperation = 'source-over'; for (let j = 1; j < 5; j++) { g.globalAlpha = .18 * (1 - j / 5); g.fillStyle = j % 2 ? '#3A0010' : '#FF4D6A'; g.beginPath(); g.arc(x - M.dir * j * hh * .1, y + Math.sin(t * 20 + j + i) * 4, hh * (.18 - j * .02), 0, PI2); g.fill(); }
          g.globalAlpha = 1; if (typeof VFX !== 'undefined') VFX.piezaSQ(c.arma.pz, i % 2, x, y, hh * (.55 + (i % 3) * .1), { ctx: g, esp: M.dir < 0, rot: Math.sin(t * 8 + i) * .2 }); g.globalCompositeOperation = 'lighter'; glow(g, x, y, hh * .35, '#FF2040', .5); } }
    }
    g.restore();
  }
  function sello(g, x, y, r, t, c, a) {   /* sello mágico dorado: anillos, runas que giran, rayos de luz */
    if (r <= 2) return; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, .42); g.globalAlpha = a;
    glow(g, 0, 0, r * 1.5, c.c, .5 * a); g.globalAlpha = a; g.strokeStyle = c.c2; g.lineWidth = 3;
    for (const [rr, w, sp] of [[1, 3, .6], [.82, 1.5, -.9], [.55, 2.5, 1.4], [.3, 1.5, -2]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * rr, 0, PI2); g.stroke();
      g.save(); g.rotate(t * sp); const n = rr > .6 ? 16 : 8; for (let i = 0; i < n; i++) { g.rotate(PI2 / n); g.beginPath(); g.moveTo(r * rr * .9, 0); g.lineTo(r * rr * 1.04, -r * .03); g.lineTo(r * rr * 1.04, r * .03); g.closePath(); g.fillStyle = c.c; g.fill(); } g.restore(); }
    g.save(); g.rotate(-t * .8); for (let i = 0; i < 2; i++) { g.rotate(Math.PI / 4); g.strokeRect(-r * .58, -r * .58, r * 1.16, r * 1.16); } g.restore();
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x, y + r * 2.2); gr.addColorStop(0, c.c2); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .35 * a; g.fillStyle = gr; g.fillRect(x - r * .25, y, r * .5, r * 2.2); g.restore();
  }
  function dibResto(g, W, H, r, hh) {
    if (r.t < 0) return; const q = cl(r.t / r.d, 0, 1); g.save();
    switch (r.k) {
      case 'blanco': g.globalAlpha = r.a * .85 * (q < .12 ? 1 : Math.pow(1 - (q - .12) / .88, 2)); g.fillStyle = r.c; g.fillRect(-50, -50, W + 100, H + 100); break;
      case 'esfera': g.globalCompositeOperation = 'lighter'; glow(g, r.x, r.y, r.r * (.5 + ease(q) * 1.1), r.c, 1 - q); glow(g, r.x, r.y, r.r * .55 * (1 - q * .6), '#FFFFFF', (1 - q) * (q < .25 ? 1 : .8)); break;
      case 'rayosR': g.globalCompositeOperation = 'lighter'; g.strokeStyle = r.c; for (let i = 0; i < r.n; i++) { const a = r.s + i / r.n * PI2 + Math.sin(i * 3.1) * .2, L = r.L * (.5 + .5 * Math.abs(Math.sin(i * 1.7))) * ease(q * 2); g.globalAlpha = (1 - q); g.lineWidth = 2 + (i % 3) * 2; g.beginPath(); g.moveTo(r.x + Math.cos(a) * L * .15, r.y + Math.sin(a) * L * .15); g.lineTo(r.x + Math.cos(a) * L, r.y + Math.sin(a) * L * .8); g.stroke(); } break;
      case 'onda': g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .9; g.strokeStyle = r.c; g.lineWidth = 10 * (1 - q) + 2; g.beginPath(); g.ellipse(r.x, r.y, r.r * ease(q), r.r * ease(q) * .22, 0, 0, PI2); g.stroke(); g.globalAlpha = (1 - q) * .4; g.lineWidth = 26 * (1 - q); g.stroke(); break;
      case 'onda2': g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .8; g.strokeStyle = r.c; g.lineWidth = 6 * (1 - q) + 1; g.beginPath(); g.arc(r.x, r.y, r.r * ease(q), 0, PI2); g.stroke(); break;
      case 'pilar': { g.globalCompositeOperation = 'lighter'; const a = q < .2 ? q / .2 : 1 - (q - .2) / .8, w = r.w * (q < .2 ? .4 + q * 3 : 1); const gr = g.createLinearGradient(r.x, r.y, r.x, r.y - r.h); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.4, r.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a * .8; g.fillStyle = gr; g.fillRect(r.x - w / 2, r.y - r.h, w, r.h); break; }
      case 'grietas': { g.globalCompositeOperation = 'lighter'; const a = q < .1 ? 1 : 1 - (q - .1) / .9; g.strokeStyle = r.c; for (let i = 0; i < r.n; i++) { const an = r.s + i / r.n * PI2; let x = r.x, y = r.y; g.globalAlpha = a * .9; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); const L = r.L * (.6 + .4 * Math.abs(Math.sin(i * 2.3))) * Math.min(1, q * 8); for (let j = 1; j <= 5; j++) { x = r.x + Math.cos(an + Math.sin(j * 5 + i) * .3) * L * j / 5; y = r.y + Math.sin(an + Math.sin(j * 5 + i) * .3) * L * j / 5 * .22; g.lineTo(x, y); } g.stroke(); g.globalAlpha = a * .3; g.lineWidth = 9; g.stroke(); } break; }
      case 'rayitos': g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; for (let i = 0; i < 3; i++) { const a = rnd(0, PI2); rayo(g, r.x + Math.cos(a) * r.r * .2, r.y + Math.sin(a) * r.r * .2, a, r.r * rnd(.6, 1.2), 1.8, r.c, 6); } break;
      case 'polvo1': { const a = q < .15 ? q / .15 : 1 - (q - .15) / .85; g.globalAlpha = a * .35; const gr = g.createRadialGradient(r.x + r.vx * r.t, r.y - r.t * 20, 0, r.x + r.vx * r.t, r.y - r.t * 20, r.r * (1 + q)); gr.addColorStop(0, r.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(r.x + r.vx * r.t - r.r * 2, r.y - r.t * 20 - r.r * 2, r.r * 4, r.r * 4); break; }
      case 'polvo': { g.globalAlpha = (1 - q) * .5; const gr = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.r * (.5 + q)); gr.addColorStop(0, r.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(r.x - r.r * 2, r.y - r.r * 2, r.r * 4, r.r * 4); break; }
      case 'pieza': if (typeof VFX !== 'undefined') { const i = Math.min(r.n - 1, Math.floor(q * r.n)); VFX.piezaSQ(r.pz, i, r.x, r.y, r.w, { ctx: g, esp: r.dir < 0, add: r.add ? 1 : 0, a: q > .75 ? 1 - (q - .75) / .25 : 1 }); } break;
      case 'luzAtras': g.globalCompositeOperation = 'lighter'; glow(g, r.x, r.y, r.r * (.6 + q), r.c, 1 - q); break;
      case 'ondaAlas': g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .8; g.strokeStyle = r.c; g.lineWidth = 8 * (1 - q) + 1; g.beginPath(); g.ellipse(r.x, r.y, r.r * ease(q) * .5, r.r * ease(q), 0, r.dir > 0 ? Math.PI * .5 : -Math.PI * .5, r.dir > 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); break;
      case 'lluvia': if (Math.random() < (1 - q) * .9) add({ x: r.x + rnd(-.5, .5) * r.w, y: r.y - rnd(.4, 1.6) * hh, vx: rnd(-15, 15), vy: rnd(20, 60), vida: rnd(1, 1.8), s: rnd(1.2, 2.4), c: r.c, add: 1, dr: .995 });
        if (Math.random() < (1 - q) * .35) add({ x: rnd(0, W), y: rnd(H * .3, H * .85), vx: 0, vy: rnd(-20, -5), vida: rnd(.4, .9), s: rnd(1, 2), c: '#FFFFFF', add: 1 }); break;
      case 'chupa': if (API) { const D = cuerpo(r.de), A = cuerpo(r.a); for (let i = 0; i < 3; i++) { const u = Math.random(); add({ x: D.x + rnd(-15, 15), y: D.y + rnd(-15, 15), vx: (A.x - D.x) * rnd(1.1, 1.6), vy: (A.y - D.y) * 1.2 - rnd(40, 120), g: rnd(-20, 60), vida: .75, s: rnd(2, 4.5), c: i % 2 ? '#FF4D6A' : '#FF9AAA', add: 1, dr: .985 }); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .5; g.strokeStyle = '#FF4D6A'; g.lineWidth = 6; g.beginPath(); g.moveTo(D.x, D.y); g.quadraticCurveTo((D.x + A.x) / 2, Math.min(D.y, A.y) - hh, A.x, A.y); g.stroke(); } break;
      case 'aturde': if (API) { const B = cuerpo(r.id); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = r.t * 5 + i / 4 * PI2, x = B.x + Math.cos(a) * hh * .35, y = B.y - hh * .62 + Math.sin(a) * hh * .1; g.globalAlpha = 1 - q; g.fillStyle = '#FFE14D'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? hh * .04 : hh * .1, aa = k / 10 * PI2 + r.t * 3; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); }
        if (Math.random() < .3) { g.globalAlpha = 1 - q; rayo(g, B.x + rnd(-.3, .3) * hh, B.y - hh * .5, rnd(0, PI2), hh * .3, 1.2, '#FFE14D', 4); } } break;
    }
    g.restore();
  }
  window.ULTIS = { tiene, empieza, fin, cuadro, mueve, paso, fondo, frente, precarga, conf: CONF, activo: () => !!S, quien: () => S && S.quien,
    color: c => { if (S) S.col = c; } };
})();
