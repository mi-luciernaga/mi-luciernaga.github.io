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
    celestial: { c: '#FFD27A', c2: '#FFF6D0', ray: '#FFE14D', pz: 'ccel', kh: 1.696, pre: [.3, 1.1, .6], P: 2.3, V: .14, LD: .26, sube: .34,
      F: { prep: [0], carga: [1, 2, 3], cast: [4], apunta: [5], lanza: [6] }, arma: { tipo: 'lanza', pz: 'cel_lanza', n: 1, largo: 2.6 }, boom: { pz: 'cel_boom', n: 2, w: 3.1 }, sello: 1,
      piezas: ['ccel', 'cel_lanza', 'cel_boom'] },
    odin: { c: '#FFE14D', c2: '#FFFBE0', ray: '#FFF2A0', pz: 'codin', kh: 1.582, pre: [.3, 3.1, .6], P: 2.1, V: .13, LD: .24, sube: .3,
      F: { prep: [0], carga: [1, 2, 3], cast: [4], apunta: [5], lanza: [6] }, arma: { tipo: 'lanza', pz: 'odin_lanza', n: 2, largo: 2.5, add: 1 }, boom: { pz: 'odin_boom', n: 2, w: 2.9, luz: 'odin_luz' }, sello: 0,
      piezas: ['codin', 'odin_lanza', 'odin_boom', 'odin_luz'] },
    martillo: { c: '#FFCB3D', c2: '#FFF3C4', ray: '#FFE14D', pz: 'mart_carga', kh: 1.787, pz2: 'mart_golpe', kh2: 1.561, pre: [.3, 1.0, .6], P: 2.3, V: .38, LD: .55, sube: 0,
      F: { prep: [0], carga: [1, 2], cast: [3], apunta: [3], lanza: [2, 3, 4, 5] }, arma: { tipo: 'grieta' }, boom: { pz: 'mart_boom', n: 5, w: 2.6, pz2: 'mart_boom2' }, sello: 0, tierra: 1,
      piezas: ['mart_carga', 'mart_golpe', 'mart_boom', 'mart_boom2'] },
    sagrado: { c: '#C8F07A', c2: '#FFF6C8', ray: '#FFE88A', pz: 'arbol_sag', kh: 1.771, pre: [.3, 1.0, 1.2], P: 2.6, V: .55, LD: .5, sube: 0,
      F: { prep: [0], carga: [1, 2, 3, 4], cast: [5, 6, 7, 8], apunta: [8], lanza: [9, 10] }, arma: { tipo: 'salto' }, boom: { pz: 'mart_boom', n: 5, w: 3.0, hojas: 1 }, sello: 0, tierra: 1,
      piezas: ['arbol_sag', 'mart_boom', 'cvuelo3'] },
    fantasma: { c: '#FF4D6A', c2: '#FFD0D8', ray: '#FF6B80', pz: 'cfant', kh: 1.74, pre: [.3, 1.0, .5], P: 2.5, V: .5, LD: .3, sube: .1, oscuro: '#1A0008',
      F: { prep: [0], carga: [1, 2, 3], cast: [3], apunta: [3], lanza: [4, 5], chupa: [6, 7, 8], fin: [9, 10, 11] }, arma: { tipo: 'fantasmas', pz: 'fantasma' }, boom: { rojo: 1, w: 2.2 }, sello: 0, motas: .25, espiral: 0,
      piezas: ['cfant', 'fantasma'] },
    /* g59 · Latigazo infernal: 5 latigazos (horizontal, ascendente, descendente, diagonal y uno gigante de arriba), cada uno más fuerte; el fuego queda 10 s */
    latigo: { c: '#FF7A1A', c2: '#FFD08A', ray: '#FFB040', ojo: '#FF6A2A', pz: 'clat', kh: 1.527, pre: [.25, .75, .5], P: 2.3, gk: .15 / 2.3, off: [0, .27, .54, .81, 1.15], V: 0, LD: 0, sube: 0, oscuro: '#170400', espiral: 0,
      F: { prep: [0], carga: [0], cast: [1], latigo: [2, 3, 4, 5, 7], fin: [8] }, arma: { tipo: 'latigo' }, boom: { fuego: 1, w: 2.6 }, sello: 0, piezas: ['clat'] },
    /* g59 · Nova celestial: silencio, ascensión, nace un sol, se comprime, sale disparado, queda suspendido, se apaga todo… y NOVA */
    nova: { c: '#FFD54A', c2: '#FFFBE6', ray: '#FFE88A', pz: 'cvuelo3', kh: 1.67, pre: [.45, 1.0, 1.5], P: 2.7, V: .2, LD: .16, espera: .5, sube: .45, silencio: 1, oscuro: '#05060F',
      F: { prep: ['x:0'], carga: ['x:16'], cast: ['x:16', 'x:12'], apunta: ['x:12'], lanza: ['x:11'] }, arma: { tipo: 'sol' }, boom: { w: 3.3, nova: 1 }, sello: 0, piezas: ['cvuelo3'] },
    /* g62 · Sombras vivientes: 3 sombras, cada una con su preparación, su movimiento, su velocidad y su estela; la tercera es enorme y deja la maldición */
    sombra: { c: '#9B5CFF', c2: '#E2CCFF', ray: '#B98CFF', ojo: '#C77DFF', pz: 'cvuelo3', kh: 1.67, pre: [.25, .55, 0], P: 2.25, gk: .2 / 2.25, off: [0, .48, 1.02], disp: { v: [.16, .12, .1], p: [.14, .2, .32] }, V: 0, LD: 0, sube: 0, oscuro: '#0A0012', espiral: 0, motas: .45,
      F: { prep: ['x:5'], carga: ['x:5'], cast: ['x:5'] }, arma: { tipo: 'sombras' }, boom: { sombra: 1, w: 2.6 }, sello: 0, piezas: ['cvuelo3'] },
    /* g63 · Vórtice del vacío: un agujero negro chiquito que nace en la palma, se lanza como un disco y se queda pegado al pecho 5 s */
    vortice: { c: '#B48BFF', c2: '#E9DAFF', ray: '#C99BFF', ojo: '#C77DFF', pz: 'cvuelo3', kh: 1.67, pre: [.2, .55, .35], P: 1.45, V: .45, LD: .2, sube: 0, oscuro: '#08000F', espiral: 0, motas: .3,
      F: { prep: ['x:0'], carga: ['x:5'], cast: ['x:12', 'x:16'], apunta: ['x:16'], lanza: ['x:11'] }, arma: { tipo: 'vortice' }, boom: { w: 1 }, sello: 0, piezas: ['cvuelo3'] },
    espejo: { c: '#DDE6F0', c2: '#FFFFFF', ray: '#BFE6FF', pz: 'cespejo', kh: 1.575, pre: [0, .45, 0], P: 2.0, V: .4, LD: .1, sube: 0, F: {}, arma: { tipo: 'espejo' }, boom: { w: 1.8 }, sello: 0,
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
    const I = c.P * (c.gk == null ? .6 : c.gk), L = Math.max(.05, I - c.V - c.LD - (c.espera || 0));
    S = { e, c, pre, P: c.P, I: pre + I, L: pre + L, a: e.a, b: e.espejo ? e.b : e.b, ref: !!e.espejo, golpe: false, lanzo: false, rayos: [], seed: Math.random() * 1000, t: 0,
      falla: !!(e.esq || e.clon || e.anula || e.muro2 || e.tp || e.suerte), quien: e.espejo ? e.b : e.a, lat: -1, latG: -1 };
    if (c.off) { S.T = c.off.map(o => S.I + o); S.W = S.T.map((T, i) => c.disp ? T - c.disp.v[i] - c.disp.p[i] : T - (i === 4 ? .32 : .2)); S.Lz = c.disp ? S.T.map((T, i) => T - c.disp.v[i]) : null; S.fin = S.T[S.T.length - 1] + (c.disp ? .2 : .3); }
    return { pre, post: c.P };
  }
  function fin() { S = null; }
  function limpia() { S = null; PART = []; RESTOS = []; }   /* g59 · otra pelea: no queda nada de la anterior */
  /* ---------- posiciones ---------- */
  const tam = () => API.HL();
  function cuerpo(id) { const o = API.pose(id), l = API.lugar(id), hh = tam(), fy = l.y + 55 * (l.s / .361) + (o.y - l.y); return { x: o.x, y: fy - hh * .45, fy, pie: l.y + 55 * (l.s / .361), dir: l.dir, hh }; }
  const mano = id => { const B = cuerpo(id); return { x: B.x + B.dir * B.hh * .42, y: B.y - B.hh * .08, dir: B.dir, hh: B.hh }; };
  /* ---------- en qué parte va ---------- */
  function parte(t) {
    if (!S) return ''; const c = S.c, p1 = c.pre[0], p2 = p1 + c.pre[1], p3 = S.pre;
    if (t < p1) return 'prep'; if (t < p2) return 'carga'; if (t < p3) return 'cast';
    if (c.off) return t < S.fin ? 'latigo' : 'final';
    if (t < S.L) return 'apunta'; if (t < S.L + c.LD) return 'lanza'; if (t < S.I) return 'viaje'; return 'final';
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
    const P = (pz, n) => typeof n === 'string' ? n : 'p:' + pz + ':' + n;
    if (ps === 'prep') return P(c.pz, F.prep[0]);
    if (ps === 'carga') { const q = qDe(t, c.pre[0], c.pre[0] + c.pre[1]); if (c.pre[1] > 2) { const L = F.carga, n = L.length, i = Math.floor(t * 7) % 2; return P(c.pz, q < .25 ? L[0] : L[Math.min(n - 1, n - 2 + i)]); } return P(c.pz, sec(F.carga, q)); }
    if (ps === 'cast') return P(c.pz, sec(F.cast, qDe(t, c.pre[0] + c.pre[1], S.pre)));
    if (ps === 'latigo' && c.disp) { let i = -1; for (let j = 0; j < S.W.length; j++) if (t >= S.W[j]) i = j; if (i < 0) return 'x:5';
      const L = S.Lz[i]; if (t < L) { if (i === 0) return 'x:5'; if (i === 1) return 'x:8'; return t < (S.W[i] + L) / 2 ? 'x:12' : 'x:16'; }
      if (t < L + .2) return i === 1 ? 'x:14' : 'x:11'; return 'x:0'; }
    if (ps === 'latigo') { let i = -1; for (let j = 0; j < S.W.length; j++) if (t >= S.W[j]) i = j; return P(c.pz, i < 0 ? F.cast[F.cast.length - 1] : F.latigo[i]); }
    if (ps === 'apunta') return P(c.pz, sec(F.apunta, qDe(t, S.pre, S.L)));
    if (ps === 'lanza') { const q = qDe(t, S.L, S.L + c.LD); return c.pz2 ? P(c.pz2, sec(F.lanza, q)) : P(c.pz, sec(F.lanza, q)); }
    if (ps === 'viaje' && c.arma.tipo === 'sol') return 'x:11';
    if (ps === 'viaje') { if (c.arma.tipo === 'salto') { const q = qDe(t, S.L + c.LD, S.I); return q < .45 ? 'x:7' : 'x:9'; } return c.pz2 ? P(c.pz2, F.lanza[F.lanza.length - 1]) : P(c.pz, F.lanza[F.lanza.length - 1]); }
    /* final */
    if (c.off && c.disp) { const q = qDe(t, S.fin, S.pre + S.P); return q < .5 ? 'x:0' : null; }
    if (c.off) { const q = qDe(t, S.fin, S.pre + S.P); return q < .6 ? P(c.pz, F.fin[0]) : null; }
    if (c.arma.tipo === 'sol') { const q = qDe(t, S.I, S.pre + S.P); return q < .55 ? 'x:0' : null; }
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
    if (c.off && c.disp) {
      if (ps === 'carga' || ps === 'cast') { const q = eio(qDe(t, c.pre[0], c.pre[0] + c.pre[1])); o.y += hh * .06 * q; o.x -= l.dir * hh * .05 * q; o.tilt *= .3; return; }
      if (ps === 'latigo') { let i = -1; for (let j = 0; j < S.W.length; j++) if (t >= S.W[j]) i = j; if (i < 0) { o.y += hh * .06; return; }
        const W0 = S.W[i], L = S.Lz[i], u = qDe(t, W0, L), v = qDe(t, L, L + .25);
        const atras = [.08, .05, .22][i], adel = [.2, .14, .34][i];
        o.x += l.dir * hh * (-atras * eio(u) * (1 - v) + adel * Math.sin(Math.min(1, v * 1.6) * Math.PI * .5) * (1 - v) - (i === 2 ? .12 * Math.sin(v * Math.PI) : 0));
        if (i === 1 && t < L) o.rot = l.dir * eio(u) * Math.PI * 2;   /* gira todo el cuerpo */
        if (i === 0) o.y += hh * .06 * (1 - v); if (i === 2) o.y -= hh * .1 * eio(u) * (1 - v);
        o.tilt *= .3; return; }
      const q = eio(qDe(t, S.fin, S.fin + .5)); o.y += 0; o.x -= l.dir * hh * .05 * (1 - q); return; }
    if (c.off) {   /* látigo: retrocede y flexiona; cada latigazo la empuja un poquito; al final vuelve */
      const atras = hh * .16; let dx = 0;
      if (ps === 'carga') dx = -atras * eio(qDe(t, c.pre[0], c.pre[0] + c.pre[1])); else if (ps === 'cast') dx = -atras;
      else if (ps === 'latigo') { dx = -atras; for (let j = 0; j < S.T.length; j++) { const u = (t - S.T[j]) / .18; if (u > -1 && u < 1) dx += hh * (.05 + j * .02) * Math.max(0, 1 - Math.abs(u)); } }
      else dx = -atras * (1 - eio(qDe(t, S.fin, S.fin + .5)));
      o.x += l.dir * dx; o.tilt *= .3; if (ps === 'latigo' || ps === 'cast') o.y += Math.sin(t * 30) * hh * .004; return; }
    let up = 0;
    if (ps === 'carga') up = alto * eio(qDe(t, c.pre[0], c.pre[0] + c.pre[1]));
    else if (ps === 'cast' || ps === 'apunta') up = alto + Math.sin(t * 3) * hh * .02;
    else if (ps === 'lanza') { up = alto; const q = qDe(t, S.L, S.L + c.LD); if (q > .55) o.x -= l.dir * hh * .22 * Math.sin((q - .55) / .45 * Math.PI * .5); if (c.pz2) { o.x += l.dir * hh * .3 * Math.sin(q * Math.PI); up += hh * .35 * Math.sin(q * Math.PI); } }
    else if (ps === 'viaje') {
      if (c.arma.tipo === 'salto') {   /* el Árbol: sube en arco y cae encima de la rival */
        const B = cuerpo(S.b), q = qDe(t, S.L + c.LD, S.I), x0 = l.x, y0 = l.y, ex = B.x - l.dir * hh * .15, ey = B.y - hh * .25, ax = x0 + (ex - x0) * .45, ay = Math.min(y0, ey) - hh * 1.6, u = 1 - q * q;
        const qq = q * q; o.x = u * u * x0 + 2 * u * qq * ax + qq * qq * ex; o.y = u * u * y0 + 2 * u * qq * ay + qq * qq * ey; o.rot = 0; o.tilt = 0; o.vuela = 1; return; }
      up = alto; if (c.arma.tipo !== 'sol') o.x -= l.dir * hh * .22; else o.x -= l.dir * hh * .1;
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
    const quieto = S && S.c.silencio && parte(t) === 'prep';   /* Nova: el tiempo se congela, las partículas quedan en el aire */
    if (!quieto) for (const p of PART) { p.t += dt; p.vx *= p.dr || 1; p.vy = p.vy * (p.dr || 1) + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.giro) { p.an = (p.an || 0) + p.giro * dt; } if (p.rot) p.r += p.rot * dt; }
    PART = PART.filter(p => p.t < p.vida);
    for (const r of RESTOS) r.t += dt; RESTOS = RESTOS.filter(r => r.t < r.d);
    if (!S) return; S.t = t; const c = S.c, ps = parte(t), hh = tam();
    if (S.ref) { pasoEspejo(dt, t); return; }
    const B = cuerpo(S.a), M = mano(S.a);
    /* carga: partículas que suben, hojas y luz girando como un tornado, rayos de las manos */
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta') {
      const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1; S.acc = (S.acc || 0) + (14 + q * 46) * dt * (c.motas == null ? 1 : c.motas);   /* motas que suben: muchas, pero chiquitas y alrededor (que se vea la luciérnaga) */
      while (S.acc >= 1) { S.acc--; const a = rnd(0, PI2), r = hh * rnd(.55, 1.35); add({ x: B.x + Math.cos(a) * r, y: B.fy - rnd(0, .2) * hh, vx: rnd(-14, 14), vy: -rnd(70, 200) * (1 + q * .6), vida: rnd(.7, 1.4), s: rnd(.9, 2.1), c: Math.random() < .2 ? '#FFFFFF' : c.c, add: 1, a: .8, fijo: 1, dr: .99 }); }
      if (Math.random() < dt * (6 + q * 18)) { const a = rnd(0, PI2), r = hh * (.7 + q * .5); add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r * .5, vx: 0, vy: 0, vida: rnd(.8, 1.4), s: rnd(5, 9), c: c.hojas || c.pz === 'arbol_sag' ? '#9BD45A' : '#C9A85A', hoja: 1, orb: { cx: B.x, cy: B.y, r, a, w: rnd(4, 7) * (Math.random() < .5 ? 1 : -1), up: -rnd(10, 40) }, r: rnd(0, 6), rot: rnd(-8, 8) }); }
      if (c.off && !c.disp && !S.raices) { S.raices = 1; for (let i = 0; i < 8; i++) RESTOS.push({ k: 'raiz', x: B.x + rnd(-1, 1) * hh * .7, y: B.pie + rnd(-4, 6), h: hh * rnd(.25, .55), lado: Math.random() < .5 ? -1 : 1, t: -i * .08, d: 1.7, s: rnd(0, 6) }); }
      if (c.arma.tipo === 'sol' && !S.grieta0) { S.grieta0 = 1; RESTOS.push({ k: 'grietas', x: B.x, y: B.pie, n: 10, L: hh * 1.3, c: c.ray, t: 0, d: 3.2, s: Math.random() * 6 }); }
      if (!c.off && Math.random() < dt * (3 + q * 22)) S.rayos.push({ x: M.x, y: M.y, a: (M.dir > 0 ? 0 : Math.PI) + rnd(-1.6, 1.6), L: hh * rnd(.4, .95) * (.6 + q * .7), t: 0, d: rnd(.07, .14), w: rnd(1.4, 3) });
      if (c.off && !c.disp && Math.random() < dt * 30) add({ x: B.x + rnd(-.5, .5) * hh, y: B.y + rnd(-.4, .4) * hh, vx: rnd(-10, 10), vy: -rnd(20, 60), vida: rnd(.4, .8), s: rnd(2, 4), c: Math.random() < .5 ? '#FF8A2A' : '#FFD08A', llama: 1, add: 1 });   /* las hojas de la armadura se encienden */
      if (!c.off && Math.random() < dt * (2 + q * 14)) S.rayos.push({ cuerpo: 1, x: B.x + rnd(-.3, .3) * hh, y: B.y + rnd(-.45, .35) * hh, a: rnd(0, PI2), L: hh * rnd(.12, .3), t: 0, d: rnd(.05, .1), w: rnd(1, 1.8) });
      if (q > .3 && Math.random() < dt * q * 6) API.shake(2 + q * 5);
    }
    /* viaje del arma: chispas y fragmentos que quedan atrás */
    if (c.arma.tipo === 'fantasmas') for (let i = 0; i < NF; i++) { const f = fantasma(i, t); if (!f || f.a < .3 || Math.random() > .55) continue;
      add({ x: f.x - f.vx * .02, y: f.y + rnd(-4, 4), vx: -f.vx * .15 + rnd(-10, 10), vy: rnd(-25, 5), vida: rnd(.4, .8), s: f.s * rnd(.18, .28), c: Math.random() < .6 ? '#2A0610' : '#5A0A1C', a: .32, humo: 1, dr: .95 });
      if (Math.random() < .5) add({ x: f.x, y: f.y, vx: rnd(-40, 40), vy: rnd(-40, 20), vida: rnd(.25, .5), s: rnd(1.2, 2.2), c: '#FF4D6A', add: 1 }); }
    if (ps === 'viaje' && c.arma.tipo === 'lanza') {
      const p = puntaArma(t); if (p) for (let i = 0; i < Math.round(30 * dt * 60 / 4); i++) add({ x: p.x - p.dir * rnd(0, hh * 1.2), y: p.y + rnd(-hh * .12, hh * .12), vx: -p.dir * rnd(20, 160), vy: rnd(-90, 90), vida: rnd(.35, .9), s: rnd(1.5, 3.5), c: Math.random() < .3 ? '#FFFFFF' : c.c, add: 1, dr: .94, frag: Math.random() < .25 ? 1 : 0, r: rnd(0, 6), rot: rnd(-10, 10) });
    }
    if (ps === 'viaje' && c.arma.tipo === 'grieta') { const p = puntaArma(t); if (p) for (let i = 0; i < 3; i++) add({ x: p.x + rnd(-14, 14), y: p.y, vx: rnd(-80, 80), vy: -rnd(160, 420), g: 900, vida: rnd(.5, 1), s: rnd(4, 9), c: Math.random() < .5 ? '#8A6A44' : '#C9A57A', roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) }); }
    if (ps === 'viaje' && c.arma.tipo === 'salto') { const o = cuerpo(S.a); for (let i = 0; i < 3; i++) add({ x: o.x + rnd(-10, 10), y: o.y + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-40, 40), vida: rnd(.3, .7), s: rnd(2, 4), c: Math.random() < .5 ? c.c : '#FFFFFF', add: 1, dr: .92 }); }
    /* g59 · latigazos: la grieta sale un poquito antes y el golpe cae en su momento */
    if (c.off) {
      for (let j = 0; j < S.T.length; j++) {
        if (c.disp) { if (S.lat < j && t >= S.T[j]) { S.lat = j; sombraGolpe(j); } if (S.lan === undefined) S.lan = -1; if (S.lan < j && t >= S.Lz[j]) { S.lan = j; sombraSale(j); } continue; }
        if (S.latG < j && t >= S.T[j] - .16) { S.latG = j; const A = cuerpo(S.a), T2 = cuerpo(S.b); RESTOS.push({ k: 'grietaV', x0: A.x + A.dir * hh * .5, y0: A.pie, x1: T2.x, y1: T2.pie, dur: .16, t: 0, d: 1.6 + j * .2, w: 1 + j * .25, s: Math.random() * 9 }); }
        if (S.lat < j && t >= S.T[j]) { S.lat = j; latigazo(j); } }
      if (c.disp) pasoSombras(dt, t, ps, hh);
      if (S.vine && !c.disp && (ps === 'latigo' || ps === 'cast')) for (let i = 0; i < 4; i++) { const v = S.vine[Math.floor(Math.random() * S.vine.length)]; if (v) add({ x: v[0] + rnd(-4, 4), y: v[1] + rnd(-4, 4), vx: rnd(-25, 25), vy: -rnd(40, 120), vida: rnd(.25, .55), s: rnd(2.5, 5.5) * (S.lat >= 3 ? 1.3 : 1), c: Math.random() < .35 ? '#FFE2A0' : '#FF7A1A', llama: 1, add: 1, dr: .97 }); }
      for (const r of RESTOS) if (r.k === 'grietaV' && r.t < r.dur) { const q = r.t / r.dur, x = r.x0 + (r.x1 - r.x0) * q, y = r.y0 + (r.y1 - r.y0) * q; for (let i = 0; i < 3; i++) add({ x: x + rnd(-8, 8), y, vx: rnd(-40, 40), vy: -rnd(80, 220), vida: rnd(.3, .6), s: rnd(3, 6), c: i ? '#FF7A1A' : '#FFD08A', llama: 1, add: 1 }); add({ x, y: y - 4, vx: (r.x1 - r.x0) * rnd(.2, .6), vy: -rnd(200, 420), g: 1200, vida: rnd(.5, .9), s: rnd(3, 7), c: '#6A4428', roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) }); }
    } else {
    if (ps === 'viaje' && c.arma.tipo === 'sol' && Math.random() < dt * 28) { const p2 = puntaArma(t); if (p2) RESTOS.push({ k: 'esfera', x: p2.x - p2.dir * rnd(.2, 1) * hh, y: p2.y + rnd(-.2, .2) * hh, r: hh * rnd(.25, .45), c: c.c, t: 0, d: .35 }); }
    if (c.arma.tipo === 'vortice') pasoVortice(dt, t, ps, hh);
    if (!S.lanzo && t >= S.L + c.LD * .55) { S.lanzo = true; lanzamiento(); }
    if (!S.golpe && t >= S.I) { S.golpe = true; impacto(); }
    }
    if (c.arma.tipo === 'sol' && !S.pulsos) S.pulsos = 0;
    if (c.arma.tipo === 'sol' && ps === 'cast') { const q = qDe(t, c.pre[0] + c.pre[1], S.pre), n = q < .6 ? 0 : Math.min(3, 1 + Math.floor((q - .6) / .4 * 3)); while (S.pulsos < n) { S.pulsos++; const p0 = solPos(t); RESTOS.push({ k: 'onda2', x: p0.x, y: p0.y, r: hh * (1.2 + S.pulsos * .5), c: '#FFF6C0', t: 0, d: .45 }); RESTOS.push({ k: 'rayosR', x: p0.x, y: p0.y, n: 16, L: hh * (1.4 + S.pulsos * .4), c: c.ray, t: 0, d: .35, s: Math.random() * 6 }); API.shake(5 + S.pulsos * 3); } }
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
    if (S.c.arma.tipo === 'vortice') return pegaVortice();
    const c = S.c, hh = tam(), T = cuerpo(S.ref ? S.a : S.b), x = T.x, y = T.y, piso = T.pie, chico = S.falla, k = chico ? .55 : 1, roj = !!c.boom.rojo || !!c.boom.fuego;
    API.shake(chico ? 10 : 30); API.cam(0, chico ? 8 : 22, .4); API.vib(chico ? [20] : [60, 30, 90, 30, 60]); if (API.stop) API.stop(chico ? .05 : .16);   /* hit stop */
    const fu = !!c.boom.fuego, nv = !!c.boom.nova;
    RESTOS.push({ k: 'blanco', t: 0, d: chico ? .18 : nv ? .6 : .42, a: chico ? .5 : fu ? .55 : 1, c: fu ? '#FFE0B0' : roj ? '#FFD0D8' : '#FFFFFF' });
    if (nv && !chico) { RESTOS.push({ k: 'crater', x, y: piso, r: hh * 1.5, t: 0, d: 4 }); RESTOS.push({ k: 'rayosR', x, y, n: 14, L: Math.max(API.lugar(S.a).x, 2000), c: '#FFF6C0', t: 0, d: .7, s: Math.random() * 6 }); for (let i = 0; i < 40; i++) { const a = rnd(0, PI2), v = rnd(300, 1100); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vida: rnd(.5, 1.1), s: rnd(2, 5), c: '#FFF6C0', frag: 1, r: 0, rot: rnd(-10, 10), add: 1, dr: .95 }); } }
    if (fu && !chico) { RESTOS.push({ k: 'fuegoQueda', id: S.b, t: 0, d: 10, s: 0 }); for (let i = 0; i < 70; i++) add({ x: x + rnd(-.8, .8) * hh, y: piso - rnd(0, .3) * hh, vx: rnd(-90, 90), vy: -rnd(160, 520), vida: rnd(.5, 1.1), s: rnd(5, 11), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1, dr: .97 }); }
    RESTOS.push({ k: 'esfera', x, y, r: hh * 1.5 * k * (c.boom.w || 2.5) / 2.5, c: fu ? '#FF9A3A' : roj ? '#FF4D6A' : c.c2, t: 0, d: nv ? .9 : .65 });
    RESTOS.push({ k: 'rayosR', x, y, n: 22, L: hh * 3.2 * k, c: roj ? '#FF6B80' : c.ray, t: 0, d: .55, s: Math.random() * 6 });
    RESTOS.push({ k: 'onda', x, y: piso, r: hh * 3.4 * k, c: roj ? '#FF4D6A' : c.c, t: 0, d: .7 });
    RESTOS.push({ k: 'onda2', x, y, r: hh * 2.2 * k, c: '#FFFFFF', t: 0, d: .45 });
    if (!chico) for (let i = 0; i < (nv ? 7 : 4); i++) RESTOS.push({ k: 'pilar', x: x + rnd(-1, 1) * hh * (nv ? 1.4 : .9), y: piso, w: hh * rnd(.18, .4), h: hh * rnd(3, 5.5) * (nv ? 1.4 : 1), c: fu ? '#FF8A2A' : roj ? '#FF6B80' : c.c2, t: -i * .06, d: .9 });
    if (!roj || fu) RESTOS.push({ k: 'grietas', x, y: piso, n: 9, L: hh * 1.9 * k, c: c.ray, t: 0, d: 2.2, s: Math.random() * 6 });
    RESTOS.push({ k: 'rayitos', x, y, r: hh * 1.3 * k, c: roj ? '#FF8A9A' : c.ray, t: 0, d: .8 });
    if (c.boom.pz && typeof VFX !== 'undefined') RESTOS.push({ k: 'pieza', pz: c.boom.pz, n: c.boom.n, x, y: piso + hh * .05, w: hh * (c.boom.w || 2.6) * k, t: 0, d: .95, dir: T.dir });
    if (c.boom.pz2) RESTOS.push({ k: 'pieza', pz: c.boom.pz2, n: 1, x, y: piso + hh * .05, w: hh * 2.4 * k, t: -.05, d: .5, dir: T.dir, add: 1 });
    if (c.boom.luz) RESTOS.push({ k: 'pieza', pz: c.boom.luz, n: 1, x, y: piso, w: hh * 3.4 * k, t: 0, d: .6, add: 1, dir: T.dir });
    const N = chico ? 50 : 140;
    for (let i = 0; i < N; i++) { const a = rnd(0, PI2), v = rnd(180, 900) * k; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 - 120, g: 420, vida: rnd(.5, 1.3), s: rnd(1.4, 3.6), c: i % 4 ? (roj ? '#FF4D6A' : c.c) : '#FFFFFF', add: 1, dr: .96 }); }
    if (!roj) for (let i = 0; i < (chico ? 8 : 26); i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(250, 760) * k; add({ x: x + rnd(-20, 20), y: piso - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1300, vida: rnd(.7, 1.4), s: rnd(4, 11), c: c.boom.hojas && i % 2 ? '#8CC850' : ['#7A5A3A', '#A47C52', '#5E4630'][i % 3], roca: !(c.boom.hojas && i % 2), hoja: c.boom.hojas && i % 2, r: rnd(0, 6), rot: rnd(-14, 14) }); }
    for (let i = 0; i < (chico ? 6 : 16); i++) RESTOS.push({ k: 'polvo1', x: x + rnd(-1.4, 1.4) * hh, y: piso - rnd(0, .3) * hh, r: hh * rnd(.35, .8), c: fu ? '#3A2A22' : roj ? '#5A1020' : nv ? '#FFE9B0' : '#C9A57A', t: -rnd(0, .2), d: rnd(1.4, 2.2), vx: rnd(-60, 60) });
    /* 7 · polvo dorado que cae y chispitas que quedan unos segundos */
    RESTOS.push({ k: 'lluvia', x, y, w: hh * (nv ? 5 : 3), c: fu ? '#FF9A3A' : roj ? '#FF8A9A' : c.c, t: 0, d: nv ? 4.5 : 3.2 });
    if (S.e.drena && !S.ref) RESTOS.push({ k: 'chupa', de: S.b, a: S.a, c: '#FF4D6A', t: 0, d: 1.1 });
    if (S.e.robaT && !chico) RESTOS.push({ k: 'aturde', id: S.b, t: 0, d: 1.6 });
    if (S.ref) API.ref(S.e);
    else if (S.e.drena) API.num(S.b, '¡Sangrando!', '#FF4D6A', 1);
    else if (S.e.robaT && !chico) API.num(S.b, '¡Aturdida!', '#FFCB3D', 1);
  }
  /* ---------- g59 · un latigazo que pega ---------- */
  function latigazo(j) {
    const c = S.c, hh = tam(), T = cuerpo(S.b), pega = S.e.hits ? S.e.hits[j] > 0 : true, k = (.55 + j * .16) * (pega ? 1 : .6), x = T.x + (pega ? 0 : -T.dir * hh * .35), piso = T.pie;
    API.shake(5 + j * 4 * (pega ? 1 : .6)); API.cam(T.dir * (4 + j * 2), 6 + j * 4, .22 + j * .03); API.vib([15 + j * 10]); if (API.stop && pega && j < 4) API.stop(.035 + j * .012);
    RESTOS.push({ k: 'esfera', x, y: piso - hh * .25, r: hh * 1.1 * k, c: '#FF8A2A', t: 0, d: .45 });
    RESTOS.push({ k: 'onda', x, y: piso, r: hh * 2.4 * k, c: '#FF7A1A', t: 0, d: .55 });
    RESTOS.push({ k: 'grietas', x, y: piso, n: 6 + j, L: hh * 1.3 * k, c: '#FF9A3A', t: 0, d: 2.4, s: Math.random() * 6 });
    for (let i = 0; i < 10 + j * 6; i++) { const a = rnd(-Math.PI * .92, -Math.PI * .08), v = rnd(260, 700) * k; add({ x: x + rnd(-20, 20), y: piso - 6, vx: Math.cos(a) * v - T.dir * rnd(0, 120), vy: Math.sin(a) * v, g: 1300, vida: rnd(.6, 1.2), s: rnd(4, 9) * (.8 + k * .4), c: ['#6A4428', '#8A6A44', '#4A3020'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) }); }
    for (let i = 0; i < 18 + j * 10; i++) add({ x: x + rnd(-.5, .5) * hh * k, y: piso - rnd(0, .2) * hh, vx: rnd(-120, 120) * k, vy: -rnd(140, 460) * k, vida: rnd(.35, .8), s: rnd(4, 9) * k, c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1, dr: .96 });
    for (let i = 0; i < 12; i++) add({ x, y: piso - hh * .2, vx: rnd(-300, 300), vy: -rnd(100, 400), g: 300, vida: rnd(.8, 1.6), s: rnd(1.2, 2.4), c: '#FFB040', add: 1, dr: .98 });   /* brasas */
    for (let i = 0; i < 3 + j; i++) RESTOS.push({ k: 'polvo1', x: x + rnd(-1, 1) * hh * k, y: piso - rnd(0, .3) * hh, r: hh * rnd(.3, .6) * k, c: i % 2 ? '#3A2A22' : '#7A5A3A', t: 0, d: rnd(1.2, 2), vx: rnd(-50, 50) });
    if (j === S.T.length - 1) impacto();   /* el quinto: explosión gigante de fuego y queda ardiendo */
  }
  /* ---------- g59 · la enredadera de fuego: dónde está la punta en cada momento ---------- */
  function puntaLatigo(t) {
    const hh = tam(), M = mano(S.a), B = cuerpo(S.a), T = cuerpo(S.b), d = M.dir, reposo = { x: M.x + d * hh * .55 + Math.sin(t * 5) * hh * .08, y: M.y - hh * .75 + Math.cos(t * 4) * hh * .06 };
    let j = -1; for (let i = 0; i < S.W.length; i++) if (t >= S.W[i]) j = i;
    if (j < 0) return reposo;
    const W0 = S.W[j], T0 = S.T[j], fin = { x: T.x - d * hh * .1, y: T.pie };
    const K = [   /* [inicio de la carga (relativo a la mano), control] en alturas · horizontal · ascendente · descendente · diagonal · gigante */
      [[-1.3, -.15], [.5, -.25]], [[-.8, .55], [.5, .7]], [[-.2, -2.0], [.45, -2.4]], [[-1.1, -1.5], [.3, -1.5]], [[-.5, -3.0], [.5, -3.6]]][j];
    const P0 = { x: M.x + d * K[0][0] * hh, y: M.y + K[0][1] * hh }, mx = M.x + (fin.x - M.x) * K[1][0], P1 = { x: mx, y: M.y + K[1][1] * hh };
    if (t < T0) { const u = (t - W0) / (T0 - W0);
      if (u < .4) { const q = eio(u / .4); return { x: reposo.x + (P0.x - reposo.x) * q, y: reposo.y + (P0.y - reposo.y) * q }; }
      const q = Math.pow((u - .4) / .6, 1.7), a = 1 - q; return { x: a * a * P0.x + 2 * a * q * P1.x + q * q * fin.x, y: a * a * P0.y + 2 * a * q * P1.y + q * q * fin.y }; }
    const nxt = j + 1 < S.W.length ? S.W[j + 1] : S.fin, q = eio(cl((t - T0) / Math.max(.1, Math.min(.24, nxt - T0)), 0, 1));
    return { x: fin.x + (reposo.x - fin.x) * q, y: fin.y + (reposo.y - fin.y) * q - Math.sin(q * Math.PI) * hh * .4 };
  }
  /* ---------- dónde va el arma ---------- */
  function puntaArma(t) {
    if (!S) return null; const c = S.c, hh = tam();
    if (c.arma.tipo === 'sol') { const M = mano(S.a), T = cuerpo(S.b), sx = M.x - M.dir * hh * .15, sy = M.y - hh * .9, q = qDe(t, S.L + c.LD * .55, S.I - c.espera); return { x: sx + (T.x - sx) * q * q, y: sy + (T.y - sy) * q, q, dir: M.dir, x0: sx, y0: sy }; }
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
    if (c.arma.tipo === 'sol' && t >= S.I - c.espera * .5 && t < S.I) a = Math.max(a, .45 + .4 * qDe(t, S.I - c.espera * .5, S.I));   /* silencio antes de la nova */
    if (c.disp && S.W && t >= S.W[2] && t < S.T[2] + .1) a = Math.max(a, .45 + .3 * Math.sin(qDe(t, S.W[2], S.T[2] + .1) * Math.PI));   /* el escenario se oscurece antes de la tercera */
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
      if (p.humo) { const r2 = p.s * (1 + q * .8), gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r2); gr.addColorStop(0, p.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = cl(a, 0, 1); g.fillStyle = gr; g.fillRect(p.x - r2, p.y - r2, r2 * 2, r2 * 2); continue; }   /* humo suave (sin bolitas) */
      if (p.llama) { const r2 = p.s * (1 - q * .55); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2); g.globalAlpha = cl(a * .9, 0, 1); g.fillStyle = q < .3 ? '#FFE9B0' : q < .6 ? p.c : '#C8320A'; g.beginPath(); g.ellipse(0, r2 * .5, r2 * .7, r2 * 1.6, 0, 0, PI2); g.fill(); g.restore(); continue; }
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
      for (let k = 0; k < (c.espiral === 0 ? 0 : 3); k++) { const ph = t * (5 + k * 1.7) + k * 2.1, ry = R0 * (.28 + k * .05), yy = B.y + hh * (.35 - k * .32);
        g.globalAlpha = .3 + q * .35; g.strokeStyle = k === 1 ? c.c2 : c.c; g.lineWidth = (1.5 + q * 3) * (k === 1 ? .6 : 1); g.beginPath(); g.ellipse(B.x, yy, R0 * (1 - k * .12), ry, 0, ph, ph + Math.PI * (1.1 + q * .5)); g.stroke(); }
      g.globalAlpha = 1;
      /* viento hacia afuera */
      if (q > .2) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI2 + t * 1.3, r1 = hh * (1 + ((t * 2 + i * .37) % 1) * 1.6); g.globalAlpha = .18 * q; g.strokeStyle = c.c2; g.lineWidth = 2; g.beginPath(); g.arc(B.x, B.y, r1, a, a + .5); g.stroke(); }
      g.globalAlpha = 1;
      /* abdomen al máximo y ojos que brillan */
      glow(g, B.x - B.dir * hh * .05, B.y + hh * .12, hh * (.25 + q * .25), '#FFB030', .8); glow(g, B.x + B.dir * hh * .12, B.y - hh * .3, hh * .16 * q, c.ojo || '#FFF6B0', q);
      if (c.off && !c.disp) for (let i = 0; i < 3; i++) { const yy = B.y - hh * (.2 + i * .25) - ((t * 60 + i * 23) % (hh * .5)); g.globalAlpha = .12 * q; g.strokeStyle = '#FFB070'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= 10; k++) { const xx = B.x - hh * .5 + k * hh * .1; g.lineTo(xx, yy + Math.sin(k * 1.3 + t * 9 + i) * 3); } g.stroke(); }   /* el aire vibra por el calor */
      g.globalAlpha = 1;
    }
    for (const r of S.rayos) { g.globalAlpha = 1 - r.t / r.d; rayo(g, r.x, r.y, r.a, r.L, r.w, c.ray, r.cuerpo ? 4 : 7); }
    g.globalAlpha = 1;
    if (c.off && !c.disp) dibLatigo(g, t, ps, hh);
    if (c.disp) dibSombras(g, t, ps, hh);
    if (c.arma.tipo === 'vortice') dibVortice(g, t, ps, hh);
    if (c.arma.tipo === 'fantasmas') dibFantasmas(g, t, hh);
    if (c.arma.tipo === 'sol') dibSol(g, t, ps, hh);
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
      /* (los fantasmas se dibujan en dibFantasmas) */
    }
    g.restore();
  }
  /* ---------- g59 · la enredadera de fuego: viva, con espinas, hojas quemadas y fuego que la recorre ---------- */
  function dibLatigo(g, t, ps, hh) {
    const c = S.c, M = mano(S.a), B = cuerpo(S.a), d = M.dir; let al = 1, raiz = M, tip;
    if (ps === 'carga') { S.vine = null; return; }
    if (ps === 'cast') { const q = eio(qDe(t, c.pre[0] + c.pre[1], S.pre)), G = { x: B.x - d * hh * .7, y: B.pie }; raiz = G; tip = { x: G.x + (M.x + d * hh * .4 - G.x) * q, y: G.y + (M.y - hh * .9 - G.y) * q }; }
    else if (ps === 'latigo') tip = puntaLatigo(t);
    else { const q = qDe(t, S.fin, S.fin + .45); if (q >= 1) { S.vine = null; return; } al = 1 - q; tip = { x: M.x + d * hh * .4, y: M.y - hh * .5 + q * hh * .5 }; }
    const prev = ps === 'latigo' ? puntaLatigo(t - .06) : tip, N = 30, pts = [];
    const cx = raiz.x + (prev.x - raiz.x) * .55 - (prev.y - raiz.y) * .12 * d, cy = raiz.y + (prev.y - raiz.y) * .55 + Math.abs(prev.x - raiz.x) * .1;
    for (let i = 0; i <= N; i++) { const u = i / N, a = 1 - u; let x = a * a * raiz.x + 2 * a * u * cx + u * u * tip.x, y = a * a * raiz.y + 2 * a * u * cy + u * u * tip.y;
      const dx = 2 * a * (cx - raiz.x) + 2 * u * (tip.x - cx), dy = 2 * a * (cy - raiz.y) + 2 * u * (tip.y - cy), L = Math.hypot(dx, dy) || 1, w = Math.sin(u * 9 - t * 16) * hh * .09 * u * (1 - u) * 2.2;
      x += -dy / L * w; y += dx / L * w; pts.push([x, y, -dy / L, dx / L]); }
    S.vine = pts; const big = S.lat >= 3 || (S.W && t >= S.W[4]) ? 1.35 : 1, W0 = hh * .1 * big;
    const linea = (lw, col, a, comp) => { g.globalCompositeOperation = comp; g.globalAlpha = a * al; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < N; i++) { g.lineWidth = Math.max(1, lw * (1 - i / N * .7)); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); } };
    linea(W0 * 3.6, '#FF5A12', .3, 'lighter'); linea(W0 * 1.05, '#3A1E0C', 1, 'source-over'); linea(W0 * .75, '#7A3A12', 1, 'source-over'); linea(W0 * .6, '#FF6A12', .9, 'lighter'); linea(W0 * .22, '#FFE2A0', .9, 'lighter');
    g.globalCompositeOperation = 'source-over';
    for (let i = 2; i < N; i += 2) { const [x, y, nx, ny] = pts[i], sd = i % 4 ? 1 : -1, ln = W0 * (1 - i / N * .6) * .8, tx = -ny, ty = nx;   /* espinas */
      g.globalAlpha = al; g.fillStyle = '#3A1808'; g.beginPath(); g.moveTo(x + tx * ln * .3, y + ty * ln * .3); g.lineTo(x - tx * ln * .3, y - ty * ln * .3); g.lineTo(x + nx * sd * ln * 1.2, y + ny * sd * ln * 1.2); g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FF9A3A'; g.beginPath(); g.arc(x + nx * sd * ln * 1.1, y + ny * sd * ln * 1.1, 1.4, 0, PI2); g.fill(); g.globalCompositeOperation = 'source-over';
      if (i % 6 === 0) { g.save(); g.translate(x + nx * -sd * ln, y + ny * -sd * ln); g.rotate(Math.atan2(ny, nx) * -sd + Math.sin(t * 6 + i) * .3); g.fillStyle = '#2E1A0A'; g.beginPath(); g.ellipse(0, 0, ln * 1.1, ln * .45, 0, 0, PI2); g.fill(); g.strokeStyle = '#FF7A1A'; g.lineWidth = 1; g.globalCompositeOperation = 'lighter'; g.stroke(); g.restore(); } }
    g.globalCompositeOperation = 'lighter'; glow(g, tip.x, tip.y, hh * .35 * big, '#FF8A2A', .7 * al); g.globalAlpha = 1;
  }
  /* ---------- g59 · Lanza fantasma: aparecen alrededor, la rodean, salen en oleadas, rodean a la rival mordiendo y vuelven con la vida ---------- */
  const NF = 7;
  function fantasma(i, t) {
    const c = S.c, hh = tam(), B = cuerpo(S.a), d = B.dir, ap = c.pre[0] + .15 + i * .11, sale = S.L + i * .06, llega = S.I - .1 + i * .02, fin = S.I + .5;
    if (t < ap || t > fin) return null;
    const s0 = hh * (.78 + (i % 3) * .1), aIn = cl((t - ap) / .25, 0, 1), pop = 1 + Math.sin(aIn * Math.PI) * .25 * (1 - aIn);
    const orb = tt => { const an = tt * (1.9 + i * .08) + i * (PI2 / NF), rx = hh * (1.05 + (i % 2) * .25), ry = hh * .55; return { x: B.x - d * hh * .15 + Math.cos(an) * rx, y: B.y - hh * .25 + Math.sin(an) * ry + Math.sin(tt * 5 + i) * hh * .06, vx: -Math.sin(an) * rx * 1.9 }; };
    if (t < sale) { const o = orb(t); return { x: o.x, y: o.y, s: s0 * pop, a: aIn, vx: o.vx, rot: Math.sin(t * 6 + i) * .25 }; }
    const T = cuerpo(S.b);
    if (t < llega) { const o0 = orb(sale), q = eio(qDe(t, sale, llega)), cxp = (o0.x + T.x) / 2, cyp = Math.min(o0.y, T.y) - hh * (.8 + (i % 3) * .35) * (i % 2 ? 1 : -.4), u = 1 - q;
      const x = u * u * o0.x + 2 * u * q * cxp + q * q * T.x + Math.sin(q * 14 + i) * hh * .12 * (1 - q), y = u * u * o0.y + 2 * u * q * cyp + q * q * T.y;
      return { x, y, s: s0 * (1 + .15 * Math.sin(q * Math.PI)), a: 1, vx: (T.x - o0.x) * 2, rot: (T.x > o0.x ? 1 : -1) * .25 }; }
    const q = qDe(t, llega, fin), an = t * 9 + i * (PI2 / NF), r = hh * (.6 - .25 * q);   /* la rodean mordiendo */
    return { x: T.x + Math.cos(an) * r, y: T.y - hh * .1 + Math.sin(an) * r * .55, s: s0 * (1 - .45 * q), a: 1 - q * q, vx: -Math.sin(an) * r * 9, rot: Math.sin(an) * .3, muerde: 1 };
  }
  function dibFantasmas(g, t, hh) {
    const L = []; for (let i = 0; i < NF; i++) { const f = fantasma(i, t); if (f && f.a > .02) L.push(f); }
    L.sort((a, b) => a.y - b.y);
    for (const f of L) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, f.x, f.y, f.s * .6, '#FF1A3A', .18 * f.a); g.restore();   /* resplandor rojo detrás (suave: que se vea la cara) */
      g.save(); g.globalAlpha = f.a; if (typeof VFX !== 'undefined') VFX.piezaSQ('fantasma', f.muerde ? 0 : (Math.floor(t * 6 + f.s) % 2), f.x, f.y, f.s, { ctx: g, esp: f.vx < 0, rot: f.rot }); g.restore(); }
    /* después del golpe: fantasmitas que vuelven con la vida robada */
    const B = cuerpo(S.a), T = cuerpo(S.b);
    for (let i = 0; i < 4; i++) { const q = qDe(t, S.I + .35 + i * .1, S.I + 1.05 + i * .1); if (q <= 0 || q >= 1) continue; const u = 1 - q, cx = (T.x + B.x) / 2, cy = Math.min(T.y, B.y) - hh * (1 + i * .2), x = u * u * T.x + 2 * u * q * cx + q * q * B.x, y = u * u * T.y + 2 * u * q * cy + q * q * B.y;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, hh * .35, '#FF4D6A', .8 * Math.sin(q * Math.PI)); g.restore();
      g.save(); g.globalAlpha = Math.sin(q * Math.PI); if (typeof VFX !== 'undefined') VFX.piezaSQ('fantasma', 1, x, y, hh * .38, { ctx: g, esp: B.x < T.x }); g.restore(); }
  }
  /* ---------- g63 · Vórtice del vacío ---------- */
  function disco(g, x, y, r, t, giro, k, plano) {   /* centro negro absoluto, disco de acreción violeta, runas, electricidad */
    if (r < .5) return; const ry = plano == null ? .42 : plano; g.save();
    g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 2.6, '#7A2AE0', .45 * k); glow(g, x, y, r * 1.5, '#B48BFF', .5 * k);
    g.translate(x, y); g.scale(1, ry);
    for (let i = 0; i < 4; i++) { const rr = r * (1.25 - i * .18); g.lineWidth = r * (.16 - i * .025); g.strokeStyle = i % 2 ? '#E9DAFF' : '#9B5CFF'; for (let j = 0; j < 3; j++) { const a0 = giro * (1 + i * .35) + j * 2.1; g.globalAlpha = (.75 - i * .12) * k; g.beginPath(); g.arc(0, 0, rr, a0, a0 + 1.3); g.stroke(); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = .7 * k; g.strokeStyle = '#12041C'; g.lineWidth = r * .12; for (let j = 0; j < 3; j++) { const a0 = -giro * 1.4 + j * 2.1; g.beginPath(); g.arc(0, 0, r * 1.05, a0, a0 + .9); g.stroke(); }   /* humo negro girando */
    g.globalAlpha = k; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * .62); gr.addColorStop(0, '#000000'); gr.addColorStop(.78, '#000000'); gr.addColorStop(1, 'rgba(20,0,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * .62, 0, PI2); g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#E9DAFF'; g.lineWidth = Math.max(1, r * .05); g.beginPath(); g.arc(0, 0, r * .5, 0, PI2); g.stroke();   /* borde violeta brillante */
    g.fillStyle = '#C99BFF'; for (let i = 0; i < 10; i++) { const a = -giro * .5 + i / 10 * PI2, rr = r * 1.45; g.save(); g.translate(Math.cos(a) * rr, Math.sin(a) * rr); g.rotate(a); g.globalAlpha = .7 * k; g.fillRect(-r * .05, -r * .015, r * .1, r * .03); g.fillRect(-r * .015, -r * .06, r * .03, r * .07); g.restore(); }   /* runas */
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; for (let i = 0; i < 2; i++) { const a = rnd(0, PI2); rayo(g, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9 * ry, a, r * rnd(.6, 1.2), 1.2, '#C99BFF', 5); } g.restore();   /* electricidad púrpura */
  }
  function vortPos(t) {
    const c = S.c, hh = tam(), M = mano(S.a), B = cuerpo(S.a), ps = parte(t);
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta' || (ps === 'lanza' && t < S.L + c.LD * .55)) { const q = qDe(t, c.pre[0], c.pre[0] + c.pre[1]); return { x: M.x + M.dir * hh * .15, y: M.y - hh * .05, r: hh * (.05 + .3 * ease(q)) * (ps === 'carga' ? 1 : 1.1), giro: Math.pow(Math.max(0, t - c.pre[0]), 2) * 22 }; }
    if (ps === 'lanza' || ps === 'viaje') { const T = cuerpo(S.b), q = qDe(t, S.L + c.LD * .55, S.I), x0 = M.x + M.dir * hh * .15, y0 = M.y - hh * .05, ex = T.x, ey = T.y - hh * .05;
      return { x: x0 + (ex - x0) * ease(q), y: y0 + (ey - y0) * q - Math.sin(q * Math.PI) * hh * .45 + Math.sin(q * 14) * hh * .06 * (1 - q), r: hh * .4, giro: t * 60, q }; }
    return null;
  }
  function pasoVortice(dt, t, ps, hh) {
    const c = S.c, B = cuerpo(S.a), p = vortPos(t);
    if (ps === 'carga' || ps === 'cast') { if (Math.random() < dt * 8) add({ x: B.x + rnd(-1.2, 1.2) * hh, y: B.pie - 3, vx: rnd(-10, 10), vy: -rnd(20, 60), g: -10, vida: rnd(.9, 1.5), s: rnd(3, 6), c: '#6A5A4A', roca: 1, r: rnd(0, 6), rot: rnd(-2, 2), dr: .97 }); }   /* piedritas que flotan */
    if (p) { const n = ps === 'viaje' ? 5 : 3; for (let i = 0; i < n; i++) { const a = rnd(0, PI2), r = p.r * rnd(1.8, 3.4); add({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * .6, vx: -Math.cos(a) * r * 3.2 + (ps === 'viaje' ? (cuerpo(S.b).x - p.x) * 2 : 0), vy: -Math.sin(a) * r * 2, vida: .3, s: rnd(1.2, 2.6), c: i % 2 ? '#C99BFF' : '#2A0A40', add: i % 2, dr: 1 }); }   /* lo que absorbe */
      if (Math.random() < dt * (ps === 'viaje' ? 12 : 6)) { const sd = Math.random() < .5 ? -1 : 1; add({ x: p.x + sd * hh * rnd(1, 1.8), y: p.y + rnd(-.5, .8) * hh, vx: -sd * hh * 2.4, vy: rnd(-40, 40), vida: .45, s: rnd(4, 7), c: Math.random() < .5 ? '#7FAF4A' : '#A88A3A', hoja: 1, r: rnd(0, 6), rot: rnd(-12, 12), dr: .98 }); }   /* hojas arrastradas */
      if (ps === 'viaje') for (let i = 0; i < 4; i++) { const a = t * 40 + i * 1.57, rr = p.r * 1.1; add({ x: p.x + Math.cos(a) * rr * .4, y: p.y + Math.sin(a) * rr, vx: 0, vy: 0, vida: .55, s: p.r * .25, c: i % 2 ? '#3A1060' : '#12041C', a: .45, humo: 1 }); }   /* estela espiral */ }
  }
  function dibVortice(g, t, ps, hh) {
    const c = S.c, B = cuerpo(S.a), p = vortPos(t);
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25 * q; g.strokeStyle = '#B48BFF'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const rr = hh * (2.2 - ((t * 1.4 + i / 3) % 1) * 1.8); g.beginPath(); g.ellipse(p ? p.x : B.x, p ? p.y : B.y, rr, rr * .5, 0, 0, PI2); g.stroke(); } g.restore();   /* ondas que se cierran: el escenario se comprime */
      if (ps !== 'carga') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, B.x + B.dir * hh * .12, B.y - hh * .3, hh * .14, '#C77DFF', 1); g.restore(); } }   /* abre los ojos: violeta */
    if (ps === 'lanza' && t >= S.L + c.LD * .55 && !S.grV) { S.grV = 1; RESTOS.push({ k: 'grietas', x: B.x, y: B.pie, n: 6, L: hh * .9, c: '#9B5CFF', t: 0, d: 1.6, s: Math.random() * 6 }); RESTOS.push({ k: 'polvo', x: B.x, y: B.pie, r: hh * .9, c: '#B49A80', t: 0, d: .8 }); }   /* el suelo se rompe bajo sus pies */
    if (p) { if (p.q != null) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25; g.strokeStyle = '#9B5CFF'; g.lineWidth = hh * .22; g.beginPath(); const M = mano(S.a); g.moveTo(M.x, M.y); g.quadraticCurveTo((M.x + p.x) / 2, Math.min(M.y, p.y) - hh * .5, p.x, p.y); g.stroke(); g.restore(); }
      disco(g, p.x, p.y, p.r, t, p.giro, 1, p.q != null ? .42 : .55); }
  }
  function pegaVortice() {   /* no explota: lo atraviesa y queda pegado al pecho */
    const hh = tam(), T = cuerpo(S.b), chico = S.falla;
    API.shake(chico ? 5 : 12); API.cam(T.dir * 8, 4, .25); API.vib([30, 20, 40]); if (API.stop && !chico) API.stop(.08);
    RESTOS.push({ k: 'onda2', x: T.x, y: T.y, r: hh * 1.6, c: '#B48BFF', t: 0, d: .45 });
    RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * .7, c: '#7A2AE0', t: 0, d: .3 });
    if (!chico) { RESTOS.push({ k: 'portal', id: S.b, t: 0, d: 5.2, ph: Math.random() * 6 }); }
  }
  /* ---------- g62 · Sombras vivientes ---------- */
  function sombraPos(i, t) {   /* dónde va la sombra i (null si todavía no salió o ya pegó) */
    const L = S.Lz[i], T0 = S.T[i]; if (t < L || t > T0) return null;
    const M = mano(S.a), Tb = cuerpo(S.b), q = qDe(t, L, T0), hh = tam(), pega = S.e.hits ? S.e.hits[i] > 0 : true, ex = Tb.x + (pega ? 0 : -Tb.dir * hh * .3);
    const qq = i === 2 ? q * q * (3 - 2 * q) * .3 + q * .7 : q, ey = Tb.y + (i === 1 ? Math.sin(q * Math.PI) * -hh * .25 : 0);
    return { x: M.x + (ex - M.x) * qq, y: M.y + (ey - M.y) * qq + (i === 0 ? Math.sin(q * Math.PI) * -hh * .12 : 0), q, dir: M.dir, x0: M.x, y0: M.y };
  }
  function sombraSale(i) {   /* el disparo: onda que rompe el aire, retroceso, alas */
    const hh = tam(), M = mano(S.a), B = cuerpo(S.a);
    RESTOS.push({ k: 'onda2', x: M.x, y: M.y, r: hh * (.8 + i * .5), c: S.c.c, t: 0, d: .3 });
    RESTOS.push({ k: 'ondaAlas', x: B.x - B.dir * hh * .2, y: B.y, r: hh * (1 + i * .4), c: S.c.c2, t: 0, d: .35, dir: B.dir });
    if (i === 2) { RESTOS.push({ k: 'luzAtras', x: B.x - B.dir * hh * .4, y: B.y, r: hh * 1.6, c: '#6A2AC8', t: 0, d: .4 }); API.num(S.a, '¡Haa!', '#C77DFF', 1); }
    API.shake(4 + i * 6); API.cam(-B.dir * (6 + i * 8), 0, .2); API.vib([10 + i * 20]);
    for (let k = 0; k < 14 + i * 14; k++) { const a = (B.dir > 0 ? Math.PI : 0) + rnd(-1.2, 1.2), v = rnd(150, 420) * (1 + i * .3); add({ x: M.x, y: M.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vida: rnd(.25, .55), s: rnd(1.5, 3), c: k % 2 ? '#B98CFF' : '#FFFFFF', add: 1, dr: .9 }); }   /* las partículas vuelan hacia atrás */
  }
  function sombraGolpe(i) {
    const hh = tam(), T = cuerpo(S.b), pega = S.e.hits ? S.e.hits[i] > 0 : true, k = (.6 + i * .35) * (pega ? 1 : .6), x = T.x + (pega ? 0 : -T.dir * hh * .3), y = T.y, fin = i === 2;
    API.shake(6 + i * 9); API.cam(T.dir * (6 + i * 6), 4 + i * 6, .25 + i * .08); API.vib(fin ? [50, 30, 90] : [20 + i * 15]); if (API.stop && pega) API.stop(fin ? .15 : .04 + i * .02);
    RESTOS.push({ k: 'esfera', x, y, r: hh * 1.1 * k, c: '#9B5CFF', t: 0, d: .5 + i * .15 });
    for (let n = 0; n < 10 + i * 10; n++) add({ x: x + rnd(-.3, .3) * hh * k, y: y + rnd(-.3, .3) * hh * k, vx: rnd(-120, 120) * k, vy: rnd(-140, 60) * k, vida: rnd(.6, 1.3), s: hh * rnd(.16, .3) * k, c: n % 3 ? '#14051E' : '#3A1060', a: .55, humo: 1, dr: .95 });   /* humo negro */
    for (let n = 0; n < 16 + i * 14; n++) { const a = rnd(0, PI2), v = rnd(200, 650) * k; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, g: 200, vida: rnd(.4, .9), s: rnd(2, 5), c: n % 3 ? '#B98CFF' : '#2A0A40', frag: 1, r: rnd(0, 6), rot: rnd(-12, 12), add: n % 3 ? 1 : 0, dr: .95 }); }   /* fragmentos morados y negros */
    for (let n = 0; n < 8 + i * 6; n++) add({ x, y, vx: rnd(-260, 260) * k, vy: -rnd(100, 340) * k, g: 900, vida: rnd(.6, 1), s: rnd(3, 6), c: '#1A0528', dr: .99 });   /* sombras líquidas */
    if (i >= 1) { RESTOS.push({ k: 'rayosR', x, y, n: 10 + i * 6, L: hh * (1.6 + i * .8), c: '#B98CFF', t: 0, d: .45, s: Math.random() * 6 }); RESTOS.push({ k: 'onda2', x, y, r: hh * (1.3 + i * .6), c: '#C77DFF', t: 0, d: .45 }); }
    if (fin) {
      RESTOS.push({ k: 'blanco', t: 0, d: .3, a: .5, c: '#D9B8FF' });
      RESTOS.push({ k: 'onda', x, y: T.pie, r: hh * 3.2, c: '#9B5CFF', t: 0, d: .7 });
      RESTOS.push({ k: 'grietas', x, y: T.pie, n: 9, L: hh * 1.8, c: '#8A3CFF', t: 0, d: 2.6, s: Math.random() * 6 });
      RESTOS.push({ k: 'rayitos', x, y, r: hh * 1.3, c: '#C77DFF', t: 0, d: .8 });
      for (let n = 0; n < 10; n++) { const a = rnd(0, PI2); add({ x, y, vx: Math.cos(a) * rnd(500, 900), vy: Math.sin(a) * rnd(300, 600), vida: rnd(.35, .6), s: hh * .12, c: '#14051E', a: .8, humo: 1, dr: .9 }); }   /* sombras que salen disparadas */
      if (pega && S.e.maldita) { RESTOS.push({ k: 'runas', id: S.b, t: .25, d: 2.2 }); RESTOS.push({ k: 'maldicion', id: S.b, t: .9, d: 9 }); }
    }
  }
  function pasoSombras(dt, t, ps, hh) {
    const M = mano(S.a), B = cuerpo(S.a);
    let carga = ps === 'carga' || ps === 'cast', i = -1; if (S.W) for (let j = 0; j < S.W.length; j++) if (t >= S.W[j] && t < S.Lz[j]) i = j;
    if (carga || i >= 0) {   /* la oscuridad se junta en la mano; las hojas del suelo son absorbidas */
      const f = carga ? 1 : 1.6 + i; for (let n = 0; n < Math.round(3 * f); n++) { const a = rnd(0, PI2), r = hh * rnd(.5, 1.2) * (1 + (i === 2 ? .6 : 0)); add({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r * .7, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 2.1, vida: .33, s: rnd(1.4, 3), c: n % 3 ? '#9B5CFF' : '#1A0528', add: n % 3 ? 1 : 0, dr: 1 }); }
      if (Math.random() < dt * 10 * f) { const sd = Math.random() < .5 ? -1 : 1, x0 = B.x + sd * hh * rnd(.8, 1.6); add({ x: x0, y: B.pie - 4, vx: (M.x - x0) * 1.6, vy: (M.y - B.pie) * 1.6, vida: .6, s: rnd(4, 7), c: Math.random() < .5 ? '#7FAF4A' : '#A88A3A', hoja: 1, r: rnd(0, 6), rot: rnd(-10, 10), dr: .99 }); }
    }
    for (let j = 0; j < 3; j++) { const p = sombraPos(j, t); if (!p) continue; const sz = hh * [.55, .7, 1.5][j];   /* estelas: negra, torbellino, enorme con viento a los costados */
      for (let n = 0; n < 2 + j * 2; n++) add({ x: p.x - p.dir * sz * rnd(.3, .8), y: p.y + rnd(-.2, .2) * sz, vx: -p.dir * rnd(40, 160), vy: rnd(-30, 30) + (j === 1 ? Math.sin(t * 40 + n) * 120 : 0), vida: rnd(.35, .7), s: sz * rnd(.2, .35), c: n % 2 ? '#12041C' : '#2E0B48', a: .5, humo: 1, dr: .94 });
      for (let n = 0; n < 2 + j; n++) add({ x: p.x - p.dir * sz * rnd(0, .6), y: p.y + rnd(-.25, .25) * sz, vx: -p.dir * rnd(100, 300), vy: rnd(-60, 60), vida: rnd(.2, .45), s: rnd(1.2, 2.6), c: '#C77DFF', add: 1, dr: .92 });
      if (j === 2) for (const sd of [-1, 1]) add({ x: p.x - p.dir * sz * .3, y: p.y + sd * sz * .3, vx: -p.dir * 200, vy: sd * rnd(200, 420), vida: .3, s: rnd(1.5, 2.5), c: '#E2CCFF', add: 1, dr: .9 }); }
  }
  function criatura(g, x, y, sz, dir, t, j, q) {   /* criatura de humo oscuro con ojos violetas (la 3ª con mandíbula) */
    g.save(); g.translate(x, y); g.scale(dir, 1); if (j === 1) g.rotate(Math.sin(t * 30) * .25);
    g.globalCompositeOperation = 'lighter'; glow(g, -sz * .2, 0, sz * .9, '#7A2AE0', .35);
    g.globalCompositeOperation = 'source-over';
    for (let k = 6; k >= 0; k--) { const u = k / 6, xx = -sz * (.15 + u * 1.15), yy = Math.sin(t * 22 - u * 5 + j) * sz * .12 * u, r = sz * (.36 - u * .26) * (j === 2 ? 1.1 : 1);   /* cuerpo alargado que se deshace en humo */
      const gr = g.createRadialGradient(xx, yy, 0, xx, yy, r * 1.3); gr.addColorStop(0, '#12041C'); gr.addColorStop(.6, 'rgba(30,6,48,.85)'); gr.addColorStop(1, 'rgba(30,6,48,0)'); g.globalAlpha = .95 - u * .4; g.fillStyle = gr; g.beginPath(); g.arc(xx, yy, r * 1.3, 0, PI2); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#10031A'; g.beginPath(); g.ellipse(0, 0, sz * .42, sz * .26, 0, 0, PI2); g.fill();   /* cabeza */
    for (let k = 0; k < 5; k++) { const bx = -sz * (.05 + k * .17), h = sz * (.28 + .1 * Math.sin(t * 18 + k)) * (1 - k * .12); g.beginPath(); g.moveTo(bx + sz * .08, -sz * .18); g.quadraticCurveTo(bx - sz * .05, -sz * .18 - h, bx - sz * .2, -sz * .2 - h * .6); g.lineTo(bx - sz * .08, -sz * .12); g.closePath(); g.fill(); }   /* melena de espinas */
    if (j === 1) { g.strokeStyle = '#1A0528'; g.lineWidth = sz * .05; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-sz * .2, sz * .08 * (k - 1)); for (let u = 1; u <= 6; u++) g.lineTo(-sz * (.2 + u * .18), sz * .08 * (k - 1) + Math.sin(t * 25 + u + k * 2) * sz * .14); g.stroke(); } }   /* tentáculos */
    if (j === 2) { g.fillStyle = '#E8D8FF'; const ab = sz * (.12 + .05 * Math.sin(t * 20)); g.beginPath(); for (let k = 0; k < 6; k++) { const xx = sz * (.38 - k * .07); g.moveTo(xx, ab * .2); g.lineTo(xx - sz * .03, ab); g.lineTo(xx - sz * .06, ab * .2); } g.fill(); g.globalCompositeOperation = 'lighter'; glow(g, sz * .3, ab * .6, sz * .22, '#C77DFF', .8); g.globalCompositeOperation = 'source-over'; }   /* mandíbula abierta */
    g.globalCompositeOperation = 'lighter'; for (const yy of [-sz * .06, sz * .04]) { glow(g, sz * .2, yy, sz * .12, '#C77DFF', 1); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(sz * .2, yy, sz * .045, sz * .02, -.2, 0, PI2); g.fill(); }   /* ojos violetas */
    g.strokeStyle = '#B98CFF'; g.lineWidth = 1.5; g.globalAlpha = .6; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(sz * .1, rnd(-.2, .2) * sz); for (let u = 1; u <= 5; u++) g.lineTo(-sz * u * .25, rnd(-.25, .25) * sz); g.stroke(); }   /* venas de luz */
    g.restore();
  }
  function dibSombras(g, t, ps, hh) {
    const M = mano(S.a), B = cuerpo(S.a); let carga = ps === 'carga' || ps === 'cast', i = -1; if (S.W) for (let j = 0; j < S.W.length; j++) if (t >= S.W[j] && t < S.Lz[j] + .05) i = j;
    if (carga || i >= 0) { const f = carga ? qDe(t, S.c.pre[0], S.pre) : 1 + i * .5, r0 = hh * (.22 + .18 * f);   /* la oscuridad gira alrededor del brazo */
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, M.x, M.y, r0 * 2.2, '#7A2AE0', .55 * Math.min(1, f));
      g.strokeStyle = '#B98CFF'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const ph = t * (9 + k * 3) + k * 2; g.globalAlpha = .7; g.beginPath(); g.ellipse(M.x - M.dir * hh * .1, M.y, r0 * (1.2 + k * .3), r0 * .5, M.dir * .4, ph, ph + 2.2); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; glow(g, M.x, M.y, r0 * .9, '#12041C', .8); g.globalCompositeOperation = 'lighter'; glow(g, B.x + B.dir * hh * .12, B.y - hh * .3, hh * .13, '#C77DFF', .9); g.restore(); }   /* ojos violetas */
    for (let j = 0; j < 3; j++) { const p = sombraPos(j, t); if (!p) continue; const sz = hh * [.55, .7, 1.5][j];
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(p.x0, p.y0, p.x, p.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#6A2AC8'); g.strokeStyle = gr; g.lineCap = 'round'; g.globalAlpha = .35; g.lineWidth = sz * .5; g.beginPath(); g.moveTo(p.x0, p.y0); g.lineTo(p.x, p.y); g.stroke(); g.restore();
      if (j === 2) { g.save(); g.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) { g.globalAlpha = .5; g.strokeStyle = '#E2CCFF'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y + sd * sz * .25); g.quadraticCurveTo(p.x - p.dir * sz * .6, p.y + sd * sz * .7, p.x - p.dir * sz * 1.4, p.y + sd * sz * .9); g.stroke(); } g.restore(); }   /* el viento se abre a los costados */
      criatura(g, p.x, p.y, sz, p.dir, t, j, p.q); }
  }
  /* ---------- g59 · el pequeño sol: núcleo blanco, rayos dorados girando adentro, erupciones en la superficie ---------- */
  function solPos(t) { const B = cuerpo(S.a); return { x: B.x + B.dir * B.hh * .08, y: B.y - B.hh * .98 }; }
  function solRadio(t, ps, hh) {
    const c = S.c;
    if (ps === 'cast') { const u = qDe(t, c.pre[0] + c.pre[1], S.pre); if (u < .6) return hh * .55 * ease(u / .6); const v = (u - .6) / .4; return hh * .55 * (1 - .62 * eio(v)) * (1 + .07 * Math.sin(v * 22)); }
    if (ps === 'apunta') return hh * .21 * (1 + .1 * Math.sin(t * 30));
    if (ps === 'lanza' || ps === 'viaje') return hh * .24;
    return 0;
  }
  function estrella(g, x, y, r, t, k) {
    if (r <= .5) return; g.save(); g.globalCompositeOperation = 'lighter';
    glow(g, x, y, r * 3.4, '#FFB830', .45 * k); glow(g, x, y, r * 1.8, '#FFF3C0', .85 * k);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.55, '#FFF8DA'); gr.addColorStop(.88, '#FFC93A'); gr.addColorStop(1, 'rgba(255,170,40,0)');
    g.globalAlpha = k; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
    g.strokeStyle = '#FFD54A'; g.lineWidth = Math.max(1, r * .06); for (let i = 0; i < 8; i++) { const a = t * 3 + i / 8 * PI2; g.globalAlpha = .55 * k; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15); g.lineTo(x + Math.cos(a + .5) * r * .85, y + Math.sin(a + .5) * r * .85); g.stroke(); }
    g.strokeStyle = '#FFB830'; g.lineWidth = Math.max(1, r * .08); for (let i = 0; i < 5; i++) { const a = t * .8 + i * 1.257, h = r * (1.35 + .35 * Math.sin(t * 3.3 + i * 2)), a2 = a + .55; g.globalAlpha = .7 * k;   /* erupciones */
      g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.quadraticCurveTo(x + Math.cos(a + .27) * h, y + Math.sin(a + .27) * h, x + Math.cos(a2) * r, y + Math.sin(a2) * r); g.stroke(); }
    g.restore();
  }
  function dibSol(g, t, ps, hh) {
    const c = S.c; let p = null, r = 0;
    if (ps === 'cast' || ps === 'apunta' || ps === 'lanza') { p = solPos(t); r = solRadio(t, ps, hh); }
    else if (ps === 'viaje') { const a = puntaArma(t); if (a && t < S.I - c.espera) { p = a; r = hh * .24;
        const gr = g.createLinearGradient(a.x0, a.y0, a.x, a.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.6, '#FFC93A'); gr.addColorStop(1, '#FFFFFF');   /* cola gigante */
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = gr; g.lineCap = 'round'; for (const [lw, al] of [[hh * .9, .22], [hh * .45, .45], [hh * .14, 1]]) { g.globalAlpha = al; g.lineWidth = lw; g.beginPath(); g.moveTo(a.x0, a.y0); g.lineTo(a.x, a.y); g.stroke(); }
        g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const u = Math.random(); rayoA(g, a.x0 + (a.x - a.x0) * u, a.y0 + (a.y - a.y0) * u, a.x0 + (a.x - a.x0) * Math.min(1, u + .15), a.y0 + (a.y - a.y0) * Math.min(1, u + .15) + rnd(-hh * .4, hh * .4), 1.6, c.ray); }
        for (let i = 0; i < 3; i++) { const u = (i + .5) / 3 * a.q; g.globalAlpha = .45; g.strokeStyle = '#FFF6C0'; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x0 + (a.x - a.x0) * u, a.y0 + (a.y - a.y0) * u, hh * .12, hh * .55, 0, 0, PI2); g.stroke(); }
        g.restore(); } }
    if (ps === 'viaje' && t >= S.I - c.espera) { const T = cuerpo(S.b), q = qDe(t, S.I - c.espera, S.I); p = { x: T.x, y: T.y }; r = q < .5 ? hh * (.24 + .06 * Math.sin(q * 40)) : hh * .24 * (1 - eio((q - .5) / .5)) + 1; }   /* queda suspendida… y se apaga */
    if (!p || r <= 0) return;
    const k = ps === 'cast' ? .6 + .4 * qDe(t, c.pre[0] + c.pre[1], S.pre) : 1;
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y, hh * 5.5, '#FFD27A', .16 * k + (ps === 'apunta' ? .08 : 0)); g.restore();   /* ilumina todo el escenario */
    estrella(g, p.x, p.y, r, t, k);
    if (ps === 'cast' || ps === 'apunta') { const B = cuerpo(S.a); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; rayoA(g, B.x + B.dir * hh * .3, B.y - hh * .1, p.x, p.y, 1.4, c.ray); g.restore(); }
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
      case 'pilar': { g.globalCompositeOperation = 'lighter'; const a = q < .2 ? q / .2 : 1 - (q - .2) / .8, w = r.w * (q < .2 ? .4 + q * 3 : 1);   /* g59 · columna de luz con bordes suaves (sin rectángulo) */
        g.translate(r.x, r.y - r.h * .45); g.scale(w / r.h, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r.h * .55); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.25, r.c); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = a * .75; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r.h * .55, 0, PI2); g.fill(); break; }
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
      case 'raiz': { const u = ease(Math.min(1, q * 2.2)), a = q < .7 ? 1 : 1 - (q - .7) / .3; g.globalAlpha = a; g.lineCap = 'round';   /* raíces ardientes que salen del suelo */
        g.beginPath(); g.moveTo(r.x, r.y); const tx = r.x + r.lado * r.h * .35 * u, ty = r.y - r.h * u; g.quadraticCurveTo(r.x + r.lado * r.h * .4 * Math.sin(r.s), r.y - r.h * .5 * u, tx, ty);
        g.strokeStyle = '#2A1206'; g.lineWidth = 4; g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FF7A1A'; g.lineWidth = 2; g.stroke(); glow(g, tx, ty, 8, '#FFB040', .7 * a); break; }
      case 'grietaV': { const pr = Math.min(1, r.t / r.dur), a = q < .2 ? 1 : 1 - (q - .2) / .8, n = 18; g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';   /* la grieta avanza por el suelo junto con el golpe */
        g.beginPath(); g.moveTo(r.x0, r.y0); for (let i = 1; i <= n * pr; i++) { const u = i / n; g.lineTo(r.x0 + (r.x1 - r.x0) * u, r.y0 + (r.y1 - r.y0) * u + Math.sin(i * 2.7 + r.s) * 4 * r.w); }
        g.globalAlpha = a * .4; g.strokeStyle = '#FF5A12'; g.lineWidth = 12 * r.w; g.stroke(); g.globalAlpha = a; g.strokeStyle = '#FF9A3A'; g.lineWidth = 3 * r.w; g.stroke(); g.strokeStyle = '#FFE2A0'; g.lineWidth = 1.2; g.stroke(); break; }
      case 'fuegoQueda': if (API) { const B = cuerpo(r.id), hh2 = B.hh, a = q < .85 ? 1 : 1 - (q - .85) / .15;   /* el fuego queda ~10 s: llamas vivas, chispas, brasas, humo, pequeñas explosiones */
        g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.pie, hh2 * .9, '#FF6A1A', .35 * a);
        g.save(); g.translate(B.x, B.pie); g.scale(1, .25); glow(g, 0, 0, hh2 * .8, '#FF9A3A', .4 * a); g.restore();
        if (Math.random() < a * .9) add({ x: B.x + rnd(-.45, .45) * hh2, y: B.pie - rnd(0, .1) * hh2, vx: rnd(-15, 15), vy: -rnd(50, 150), vida: rnd(.4, .9), s: rnd(4, 9), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][Math.floor(Math.random() * 3)], llama: 1, add: 1, dr: .98 });
        if (Math.random() < a * .4) add({ x: B.x + rnd(-.4, .4) * hh2, y: B.pie - rnd(.1, .6) * hh2, vx: rnd(-40, 40), vy: -rnd(60, 160), g: 40, vida: rnd(.6, 1.2), s: rnd(1, 2), c: '#FFB040', add: 1 });
        if (Math.random() < a * .05) RESTOS.push({ k: 'polvo1', x: B.x + rnd(-.3, .3) * hh2, y: B.pie - hh2 * .4, r: hh2 * rnd(.25, .45), c: '#3A2E28', t: 0, d: 1.6, vx: rnd(-20, 20) });
        if (Math.random() < a * .012) { RESTOS.push({ k: 'esfera', x: B.x + rnd(-.35, .35) * hh2, y: B.pie - rnd(.1, .5) * hh2, r: hh2 * .35, c: '#FF8A2A', t: 0, d: .3 }); for (let i = 0; i < 10; i++) add({ x: B.x, y: B.pie - hh2 * .3, vx: rnd(-200, 200), vy: -rnd(80, 300), g: 500, vida: .6, s: rnd(1.5, 3), c: '#FFD08A', add: 1 }); }
        g.globalAlpha = .5 * a; g.strokeStyle = '#FF7A1A'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = i / 6 * PI2 + .4; g.beginPath(); g.moveTo(B.x, B.pie); g.lineTo(B.x + Math.cos(an) * hh2 * .6, B.pie + Math.sin(an) * hh2 * .12); g.stroke(); } } break;
      case 'crater': { const a = q < .1 ? q / .1 : 1 - Math.max(0, (q - .6) / .4); g.globalAlpha = a * .55; g.save(); g.translate(r.x, r.y); g.scale(1, .22); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r.r); gr.addColorStop(0, '#1A1008'); gr.addColorStop(.7, '#3A2A18'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r.r, 0, PI2); g.fill();
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .7; g.strokeStyle = '#FFD54A'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r.r * .8, 0, PI2); g.stroke(); g.restore(); break; }
      case 'runas': if (API) { const B = cuerpo(r.id), hh2 = B.hh;   /* símbolos oscuros salen del humo y se vuelven energía maldita */
        for (let k = 0; k < 4; k++) { const qq = cl(q * 1.3 - k * .1, 0, 1), x = B.x + (k - 1.5) * hh2 * .35, y = B.y - hh2 * (.2 + qq * .9), a = Math.sin(qq * Math.PI);
          g.save(); g.translate(x, y); g.rotate(Math.sin(r.t * 2 + k) * .3); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, hh2 * .22, '#9B5CFF', a * .7); g.globalAlpha = a; g.strokeStyle = '#E2CCFF'; g.lineWidth = 2; const R2 = hh2 * .1;
          g.beginPath(); g.arc(0, 0, R2, 0, PI2); g.moveTo(0, -R2 * 1.5); g.lineTo(0, R2 * 1.5); g.moveTo(-R2, -R2 * .4); g.lineTo(R2, R2 * .6); if (k % 2) { g.moveTo(-R2 * .8, R2); g.lineTo(0, R2 * .2); g.lineTo(R2 * .8, R2); } g.stroke(); g.restore(); } } break;
      case 'maldicion': if (API) { const B = cuerpo(r.id), hh2 = B.hh, a = (q < .1 ? q / .1 : q > .85 ? 1 - (q - .85) / .15 : 1) * (.8 + .2 * Math.sin(r.t * 4));   /* queda rodeada por un aura morada oscura */
        g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.y, hh2 * .95, '#6A2AC8', .32 * a); g.globalCompositeOperation = 'source-over';
        g.globalAlpha = .5 * a; g.strokeStyle = '#2A0A40'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { const an = r.t * (1.5 + k * .4) + k * 2.1; g.beginPath(); g.ellipse(B.x, B.y + hh2 * (.1 - k * .15), hh2 * (.55 - k * .08), hh2 * .14, 0, an, an + 2.4); g.stroke(); }
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#B98CFF'; g.lineWidth = 1.2; g.globalAlpha = .6 * a; for (let k = 0; k < 2; k++) { const an = r.t * 2 + k * 3; g.beginPath(); g.ellipse(B.x, B.y, hh2 * .6, hh2 * .16, 0, an, an + 1.5); g.stroke(); }
        if (Math.random() < .35 * a) add({ x: B.x + rnd(-.4, .4) * hh2, y: B.y + rnd(-.1, .4) * hh2, vx: rnd(-10, 10), vy: -rnd(30, 70), vida: rnd(.6, 1.1), s: hh2 * rnd(.06, .12), c: '#1A0528', a: .5, humo: 1 });
        if (Math.random() < .15 * a) add({ x: B.x + rnd(-.4, .4) * hh2, y: B.y + rnd(-.3, .3) * hh2, vx: 0, vy: -rnd(20, 50), vida: .8, s: rnd(1.2, 2), c: '#C77DFF', add: 1 }); } break;
      case 'portal': if (API) { const B = cuerpo(r.id), hh2 = B.hh, fin = r.d - .7, col = r.t > fin ? qDe(r.t, fin, r.d) : 0, vel = 1 - col * .85;   /* gira 5 s sobre el pecho, se frena y colapsa */
        r.g = (r.g || 0) + .016 * 26 * vel; const x = B.x + Math.sin(r.t * 40) * 1.5, y = B.y - hh2 * .05, rr = hh2 * .26 * (1 - eio(col)) * (r.t < .15 ? r.t / .15 : 1);
        if (rr > .5) disco(g, x, y, rr, r.t, r.g, 1 - col * .3, .8);
        if (col < 1) { if (Math.random() < .5 * vel) add({ x: x + rnd(-.4, .4) * hh2, y: y + rnd(-.4, .4) * hh2, vx: rnd(-20, 20), vy: -rnd(20, 50), vida: rnd(.6, 1), s: hh2 * rnd(.06, .12), c: '#4A1A7A', a: .4, humo: 1 });
          if (Math.random() < .35 * vel) { const a = rnd(0, PI2), d2 = hh2 * rnd(.5, .9); add({ x: x + Math.cos(a) * d2, y: y + Math.sin(a) * d2, vx: -Math.cos(a) * d2 * 2.5, vy: -Math.sin(a) * d2 * 2.5, vida: .4, s: rnd(1.4, 2.4), c: '#C99BFF', add: 1 }); }
          if (Math.random() < .25 * vel) add({ x: B.x + rnd(-.3, .3) * hh2, y: B.y + rnd(-.3, .4) * hh2, vx: rnd(-40, 40), vy: -rnd(10, 60), g: 60, vida: rnd(.6, 1.1), s: rnd(2, 3.5), c: Math.random() < .5 ? '#4A5A2A' : '#2E3A1A', frag: 1, r: rnd(0, 6), rot: rnd(-8, 8) });   /* la armadura se desintegra */
          if (Math.floor(r.g / PI2) !== r.vuelta) { r.vuelta = Math.floor(r.g / PI2); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, hh2 * .5, '#E9DAFF', .6); g.restore(); }   /* destello por cada vuelta */
          if (Math.random() < .03) RESTOS.push({ k: 'onda2', x, y, r: hh2 * 1.1, c: '#9B5CFF', t: 0, d: .5 }); }
        if (col >= 1 && !r.boom) { r.boom = 1; RESTOS.push({ k: 'onda2', x, y, r: hh2 * 1.6, c: '#C99BFF', t: 0, d: .5 }); for (let i = 0; i < 12; i++) add({ x, y, vx: rnd(-60, 60), vy: rnd(-60, 30), vida: rnd(.8, 1.4), s: rnd(1.5, 3), c: '#2A0A40', dr: .97 }); }   /* colapso: una última onda */
        if (col > .6 && col < 1) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, hh2 * .2 * (1 - col), '#E9DAFF', 1); g.restore(); } } break;
      case 'aturde': if (API) { const B = cuerpo(r.id); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = r.t * 5 + i / 4 * PI2, x = B.x + Math.cos(a) * hh * .35, y = B.y - hh * .62 + Math.sin(a) * hh * .1; g.globalAlpha = 1 - q; g.fillStyle = '#FFE14D'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? hh * .04 : hh * .1, aa = k / 10 * PI2 + r.t * 3; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); }
        if (Math.random() < .3) { g.globalAlpha = 1 - q; rayo(g, B.x + rnd(-.3, .3) * hh, B.y - hh * .5, rnd(0, PI2), hh * .3, 1.2, '#FFE14D', 4); } } break;
    }
    g.restore();
  }
  window.ULTIS = { limpia, tiene, empieza, fin, cuadro, mueve, paso, fondo, frente, precarga, conf: CONF, activo: () => !!S, quien: () => S && S.quien, golpeK: () => S ? (S.c.gk == null ? .6 : S.c.gk) : .6,
    color: c => { if (S) S.col = c; } };
})();
