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
      F: { prep: [0], carga: [0], cast: [1], latigo: [2, 3, 4, 5, 7], fin: [8] }, arma: { tipo: 'latigo' }, boom: { fuego: 1, w: 2.6 }, sello: 0, piezas: ['clat', 'lat_a', 'lat_b', 'lat_c', 'lat_d', 'lat_e', 'lat_f', 'lat_fuego'] },
    /* g59 · Nova celestial: silencio, ascensión, nace un sol, se comprime, sale disparado, queda suspendido, se apaga todo… y NOVA */
    nova: { c: '#FFD54A', c2: '#FFFBE6', ray: '#FFE88A', pz: 'cvuelo3', kh: 1.67, pre: [.45, 1.0, 1.5], P: 2.7, V: .2, LD: .16, espera: .5, sube: .45, silencio: 1, oscuro: '#05060F',
      F: { prep: ['x:0'], carga: ['x:16'], cast: ['x:16', 'x:12'], apunta: ['x:12'], lanza: ['x:11'] }, arma: { tipo: 'sol' }, boom: { w: 3.3, nova: 1 }, sello: 0, piezas: ['cvuelo3'] },
    /* g62 · Sombras vivientes: 3 sombras, cada una con su preparación, su movimiento, su velocidad y su estela; la tercera es enorme y deja la maldición */
    sombra: { c: '#9B5CFF', c2: '#E2CCFF', ray: '#B98CFF', ojo: '#C77DFF', pz: 'cvuelo3', kh: 1.67, pre: [.25, .55, 0], P: 2.25, gk: .2 / 2.25, off: [0, .48, 1.02], disp: { v: [.16, .12, .1], p: [.14, .2, .32] }, V: 0, LD: 0, sube: 0, oscuro: '#0A0012', espiral: 0, motas: .45,
      F: { prep: ['x:5'], carga: ['x:5'], cast: ['x:5'] }, arma: { tipo: 'sombras' }, boom: { sombra: 1, w: 2.6 }, sello: 0, piezas: ['cvuelo3'] },
    /* g63 · Vórtice del vacío: un agujero negro chiquito que nace en la palma, se lanza como un disco y se queda pegado al pecho 5 s */
    vortice: { c: '#B48BFF', c2: '#E9DAFF', ray: '#C99BFF', ojo: '#C77DFF', pz: 'cvuelo3', kh: 1.67, pre: [.2, .55, .35], P: 1.45, V: .45, LD: .2, sube: 0, oscuro: '#08000F', espiral: 0, motas: .3,
      F: { prep: ['x:0'], carga: ['x:5'], cast: ['x:12', 'x:16'], apunta: ['x:16'], lanza: ['x:11'] }, arma: { tipo: 'vortice' }, boom: { w: 1 }, sello: 0, piezas: ['cvuelo3'] },
    /* g64 · Haz de los Eones · Enjambre real · Chasquido · Triple juicio (con las poses de la hoja cpose; los efectos, en código) */
    pluma: { c: '#FFE58A', c2: '#FFFBE8', ray: '#FFF0A8', ojo: '#FFF6C0', pz: 'cpose', kh: 1.328, pre: [.25, 1.15, .45], P: 2.2, gk: .26, V: .1, LD: .16, sube: .32, oscuro: '#05060F', espiral: 1, motas: .8, F: {}, arma: { tipo: 'laser' }, boom: { w: 2.4 }, sello: 0, piezas: ['cpose'] },
    avispitas: { c: '#FFC21A', c2: '#FFF1B0', ray: '#FFD860', ojo: '#FFE58A', pz: 'cpose', kh: 1.328, pre: [.15, .55, .25], P: 5.1, gk: .38 / 5.1, off: [0, .5, .97, 1.4, 1.81, 2.18, 2.52, 2.83, 3.1, 3.35, 3.56, 3.74],   /* g68 · más rápido */ V: 0, LD: 0, sube: 0, oscuro: '#0A0700', espiral: 0, motas: .35, F: {}, arma: { tipo: 'abejas' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'abejas', 'panal'] },
    chasquido: { c: '#FFD45A', c2: '#FFF6D0', ray: '#FFE88A', ojo: '#FFF6B0', pz: 'cpose', kh: 1.328, pre: [.2, .45, .25], P: 3.4, gk: .2 / 3.4, off: [0, .85, 2.0], V: 0, LD: 0, sube: 0, oscuro: '#080610', espiral: 0, motas: .3, F: {}, arma: { tipo: 'chasquido' }, boom: { w: 1 }, sello: 0, piezas: ['cpose'] },
    /* g65 · Lluvia de meteoros · Cataclismo ígneo · Espada sagrada (arte de GPT + efectos en código) */
    meteoros: { c: '#FF7A2A', c2: '#FFE2A0', ray: '#FFB060', ojo: '#FFB060', pz: 'cpose', kh: 1.328, pre: [.2, .9, .3], P: 3.6, gk: .55 / 3.6, off: [0, .42, .8, 1.15, 1.48, 2.35], V: 0, LD: 0, sube: 0, oscuro: '#120400', espiral: 0, motas: .3, F: {}, arma: { tipo: 'meteoros' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'meteoro1', 'meteoro_roca', 'fuego_suelo', 'meteoB2'] },
    /* g69 · Lluvia de estrellas · Danza celestial (Trascendental): se eleva, abre el círculo celeste y el cielo se vuelve cósmico */
    estrellas: { c: '#7FE8FF', c2: '#FFF1B8', ray: '#C9A8FF', ojo: '#FFF6C0', pz: 'cpose', kh: 1.328, pre: [.35, 1.8, .6], P: 1.5, gk: .3, V: 0, LD: 0, sube: 0, oscuro: '#030414', osc: .5, rayos: 0, aura: .35, espiral: 0, motas: .5, F: {}, arma: { tipo: 'estrellas' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'est_circulo', 'est_fugaz', 'est_nova', 'est_cae', 'est_piso', 'est_piso2', 'est_fondo'] },
    /* g77 · Ortigas explosivas: 5 ortigas a ras del suelo, se pegan (a la rival o al piso), brillan 5 s y ella las detona con la mano */
    ortigas: { c: '#A8E05A', c2: '#FFE58A', ray: '#C8FF9A', ojo: '#E8FFB0', pz: 'cpose', kh: 1.328, pre: [.1, .4, .15], P: 6.25, gk: .97, V: 0, LD: 0, sube: 0, oscuro: '#020803', osc: .12, rayos: 0, aura: .25, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .2, F: {}, arma: { tipo: 'ortigas' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'ort_carga', 'ort_proy', 'ort_bomba', 'ort_boom'] },
    /* g76 · Bombas saltarinas de luz: carga dorada en las dos manos, 10 bombas azules que rebotan, titilan 3 s y explotan */
    bombas: { c: '#6CC8FF', c2: '#FFE9A0', ray: '#BFE6FF', ojo: '#FFE9A0', pz: 'cpose', kh: 1.328, pre: [.1, .5, .2], P: 5.7, gk: .97, V: 0, LD: 0, sube: 0, oscuro: '#020610', osc: .15, rayos: 0, aura: .25, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .2, F: {}, arma: { tipo: 'bombas' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'bom_carga', 'bom_orbe', 'bom_boom', 'bom_suelo'] },
    /* g75 · Ola devastadora: invoca agua delante suyo y una ola gigante (de GPT) cruza TODA la arena; golpea a la rival y a sus mascotas cuando las alcanza */
    oleada: { c: '#4FB3FF', c2: '#CFEFFF', ray: '#8FD4FF', ojo: '#CFEFFF', pz: 'cpose', kh: 1.328, pre: [.15, .6, .35], P: 2.1, gk: .75, V: 0, LD: 0, sube: 0, oscuro: '#020814', osc: .18, rayos: 0, aura: .3, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .2, F: {}, arma: { tipo: 'ola' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'ola_gpt', 'ola_inv', 'ola_spl'] },
    /* g74 · Entrada al infierno (Trascendental): portal de fuego y dimensión volcánica (mismo motor que la Danza celestial) */
    infierno: { c: '#FF6A1A', c2: '#FFE2A0', ray: '#FFB040', ojo: '#FFB060', pz: 'cpose', kh: 1.328, pre: [.3, 1.4, .7], P: 1.6, gk: .3, V: 0, LD: 0, sube: 0, oscuro: '#140200', osc: .45, rayos: 0, aura: .35, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .3, F: {}, arma: { tipo: 'infierno' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'inf_fondo', 'inf_met1', 'inf_met2', 'inf_boom', 'inf_crater', 'inf_portal'] },
    /* g71 · Rodamiento espinoso: ella misma se enrolla y gira (su dibujo de siempre), embiste y arrastra */
    rodamiento: { c: '#7BE36A', c2: '#E8FFB0', ray: '#C8FF9A', ojo: '#E8FFB0', pz: 'cpose', kh: 1.328, pre: [.1, .55, .3], P: 1.9, gk: .35 / 1.9, V: .3, LD: .03, sube: 0, oscuro: '#020803', osc: .1, rayos: 0, aura: .3, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .15, F: {}, arma: { tipo: 'rodamiento' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'rod_aro'] },
    /* g70 · Agujero negro: se abre frente a la rival y la mueve de verdad (mueveB / cuadroB) */
    agujero: { c: '#B57CFF', c2: '#E6C8FF', ray: '#C9A0FF', ojo: '#E6C8FF', pz: 'cpose', kh: 1.328, pre: [.15, .55, .2], P: 2.9, gk: 2.2 / 2.9, V: 0, LD: 0, sube: 0, oscuro: '#06020E', osc: .2, rayos: 0, aura: .25, sinBoom: 1, sinLanza: 1, espiral: 0, motas: .15, F: {}, arma: { tipo: 'agujero' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'agj_vortice', 'agj_suelo', 'agj_boom'] },
    /* g69 · Semilla solar: junta la luz en la mano y la dispara; la semilla vuela en curva y florece al pegar */
    solar: { c: '#FFE58A', c2: '#9FD8FF', ray: '#BFF4FF', ojo: '#FFF6C0', pz: 'cpose', kh: 1.328, pre: [.12, .55, .2], P: 1.45, gk: .4, V: .42, LD: .1, sube: 0, oscuro: '#05070F', osc: .12, rayos: 0, aura: .18, sinBoom: 1, espiral: 0, motas: .2, F: {}, arma: { tipo: 'solar' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'sol_semilla', 'sol_flor'] },
    espada: { c: '#FFE9A0', c2: '#FFFBE8', ray: '#BFE6FF', ojo: '#FFF6C0', pz: 'cpose', kh: 1.328, pre: [.25, 1.05, .35], P: 2.3, gk: .2, V: .12, LD: .14, sube: 0, oscuro: '#04050C', espiral: 1, motas: .6, F: {}, arma: { tipo: 'espada' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'esp_carga', 'esp_corte', 'esp_boom'] },
    /* g66 · Raíces · Abrazo de la naturaleza (raíces de GPT + efectos en código) */
    raices: { c: '#9BF05A', c2: '#E8FFB0', ray: '#C8FF8A', ojo: '#C8FF8A', pz: 'cpose', kh: 1.328, pre: [.2, .6, .25], P: 3.4, gk: .22, V: .38, LD: .1, sube: 0, oscuro: '#040A02', espiral: 0, motas: .4, F: {}, arma: { tipo: 'raices' }, boom: { w: 1 }, sello: 0, piezas: ['cpose', 'raices_gpt'] },
    espejo: { c: '#DDE6F0', c2: '#FFFFFF', ray: '#BFE6FF', pz: 'cespejo', kh: 1.575, pre: [0, .45, 0], P: 2.0, V: .4, LD: .1, sube: 0, F: {}, arma: { tipo: 'espejo' }, boom: { w: 1.8 }, sello: 0,
      piezas: ['cespejo'] }
  };
  let S = null, API = null, PART = [], RESTOS = [], VW = 800, VH = 500;   /* S = el poder que se está viendo · PART = partículas · RESTOS = lo que queda en el escenario después */
  const listo = L => typeof VFX !== 'undefined' && VFX.okSQ && L.every(n => VFX.okSQ(n));
  function confDe(e) { if (!e || e.k !== 'hech' || e.apagado) return null; if (e.espejo) return CONF.espejo; return CONF[e.sp] || null; }
  function tiene(e) { const c = confDe(e); return !!(c && listo(c.piezas)); }
  const PIDE = {}; function falta(e) { const c = confDe(e); if (!c || listo(c.piezas)) return false; const k = c.piezas.join(','), now = performance.now(); if (!PIDE[k]) PIDE[k] = now; if (now - PIDE[k] > 8000) return false; if (typeof VFX !== 'undefined' && VFX.pedirSQ) VFX.pedirSQ(c.piezas); return true; }   /* g66 · si no baja en 8 s (sin red), sigue igual */
  function precarga(ids) { if (typeof VFX === 'undefined' || !VFX.pedirSQ) return; const L = [], EXTRA = { torreta: ['torreta_gpt'], muro: ['muro_gpt'] }; for (const id of ids || []) { if (CONF[id]) L.push(...CONF[id].piezas); if (EXTRA[id]) L.push(...EXTRA[id]); }   /* g65 */ if ((ids || []).indexOf('espejo') >= 0) L.push(...CONF.espejo.piezas); if (L.length) VFX.pedirSQ([...new Set(L)]); }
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
  const ULTPOS = {};
  function cuerpo(id) {   /* g67 · si la que recibe ya cayó (una mascota que murió), se usa el último lugar donde estaba: el efecto no se rompe */
    try { const o = API.pose(id), l = API.lugar(id), pet = API.esMain && !API.esMain(id), hh = tam() * (pet ? .45 : 1), off = pet ? 0 : 55 * (l.s / .361), fy = l.y + off + (o.y - l.y), r = { x: o.x, y: fy - hh * .45, fy, pie: l.y + off, dir: l.dir, hh };   /* g67 · las mascotas tienen los pies en l.y (como cuerpoDe de torneo) */
      if (isFinite(r.x) && isFinite(r.y)) { ULTPOS[id] = r; return r; } } catch (e) {}
    return ULTPOS[id] || { x: 0, y: 0, fy: 0, pie: 0, dir: 1, hh: tam() }; }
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
    if (id !== S.a) { const hb = HK[c.arma.tipo]; return id === S.b && hb && hb.cuadroB ? hb.cuadroB(t, ps) : null; }   /* g70 · poderes que mueven a la rival (Agujero negro) */
    if (HK[c.arma.tipo] && HK[c.arma.tipo].cuadro) return HK[c.arma.tipo].cuadro(t, ps);   /* g64 */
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
    if (!S || S.ref) return; if (id !== S.a) { const hb = HK[S.c.arma.tipo]; if (id === S.b && hb && hb.mueveB) hb.mueveB(o, t, parte(t), API.lugar(id), tam()); return; }   /* g70 */
    const c = S.c, ps = parte(t), l = API.lugar(id), hh = tam();
    if (HK[c.arma.tipo] && HK[c.arma.tipo].mueve) return HK[c.arma.tipo].mueve(o, t, ps, l, hh);   /* g64 */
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
    for (const r of RESTOS) r.t += dt; pasoCielo(dt); RESTOS = RESTOS.filter(r => r.t < r.d);
    if (!S) return; S.t = t; const c = S.c, ps = parte(t), hh = tam();
    if (S.ref) { pasoEspejo(dt, t); return; }
    const B = cuerpo(S.a), M = mano(S.a);
    /* carga: partículas que suben, hojas y luz girando como un tornado, rayos de las manos */
    if (ps === 'carga' || ps === 'cast' || ps === 'apunta') {
      const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1; S.acc = (S.acc || 0) + (14 + q * 46) * dt * (c.motas == null ? 1 : c.motas);   /* motas que suben: muchas, pero chiquitas y alrededor (que se vea la luciérnaga) */
      while (S.acc >= 1) { S.acc--; const a = rnd(0, PI2), r = hh * rnd(.55, 1.35); add({ x: B.x + Math.cos(a) * r, y: B.fy - rnd(0, .2) * hh, vx: rnd(-14, 14), vy: -rnd(70, 200) * (1 + q * .6), vida: rnd(.7, 1.4), s: rnd(.9, 2.1), c: Math.random() < .2 ? '#FFFFFF' : c.c, add: 1, a: .8, fijo: 1, dr: .99 }); }
      if (Math.random() < dt * (6 + q * 18)) { const a = rnd(0, PI2), r = hh * (.7 + q * .5); add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r * .5, vx: 0, vy: 0, vida: rnd(.8, 1.4), s: rnd(5, 9), c: c.hojas || c.pz === 'arbol_sag' ? '#9BD45A' : '#C9A85A', hoja: 1, orb: { cx: B.x, cy: B.y, r, a, w: rnd(4, 7) * (Math.random() < .5 ? 1 : -1), up: -rnd(10, 40) }, r: rnd(0, 6), rot: rnd(-8, 8) }); }
      if (c.off && !c.disp && !HK[c.arma.tipo] && !S.raices) { S.raices = 1; for (let i = 0; i < 8; i++) RESTOS.push({ k: 'raiz', x: B.x + rnd(-1, 1) * hh * .7, y: B.pie + rnd(-4, 6), h: hh * rnd(.25, .55), lado: Math.random() < .5 ? -1 : 1, t: -i * .08, d: 1.7, s: rnd(0, 6) }); }
      if (c.arma.tipo === 'sol' && !S.grieta0) { S.grieta0 = 1; RESTOS.push({ k: 'grietas', x: B.x, y: B.pie, n: 10, L: hh * 1.3, c: c.ray, t: 0, d: 3.2, s: Math.random() * 6 }); }
      if (!c.off && c.rayos !== 0 && Math.random() < dt * (3 + q * 22)) S.rayos.push({ x: M.x, y: M.y, a: (M.dir > 0 ? 0 : Math.PI) + rnd(-1.6, 1.6), L: hh * rnd(.4, .95) * (.6 + q * .7), t: 0, d: rnd(.07, .14), w: rnd(1.4, 3) });
      if (c.off && !c.disp && !HK[c.arma.tipo] && Math.random() < dt * 30) add({ x: B.x + rnd(-.5, .5) * hh, y: B.y + rnd(-.4, .4) * hh, vx: rnd(-10, 10), vy: -rnd(20, 60), vida: rnd(.4, .8), s: rnd(2, 4), c: Math.random() < .5 ? '#FF8A2A' : '#FFD08A', llama: 1, add: 1 });   /* las hojas de la armadura se encienden */
      if (!c.off && c.rayos !== 0 && Math.random() < dt * (2 + q * 14)) S.rayos.push({ cuerpo: 1, x: B.x + rnd(-.3, .3) * hh, y: B.y + rnd(-.45, .35) * hh, a: rnd(0, PI2), L: hh * rnd(.12, .3), t: 0, d: rnd(.05, .1), w: rnd(1, 1.8) });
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
    const hk = HK[c.arma.tipo];
    if (hk && c.off) { for (let j = 0; j < S.T.length; j++) if (S.lat < j && t >= S.T[j]) { S.lat = j; hk.golpe(j); } if (hk.paso) hk.paso(dt, t, ps, hh); }   /* g64 · poderes con guion propio */
    else if (c.off) {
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
    if (hk && hk.paso) hk.paso(dt, t, ps, hh);
    if (!S.lanzo && t >= S.L + c.LD * .55) { S.lanzo = true; if (!c.sinLanza) lanzamiento(); }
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
    if (HK[S.c.arma.tipo] && HK[S.c.arma.tipo].impacto) return HK[S.c.arma.tipo].impacto();   /* g64 */
    const c = S.c, hh = tam(), T0 = cuerpo(S.ref ? S.a : S.b), mw = S.e.muro2 && API.muro && API.muro(S.b), T = mw ? { x: mw.x, y: mw.y, pie: mw.y + hh * .6, dir: T0.dir } : T0, x = T.x, y = T.y, piso = T.pie, chico = S.falla, k = chico ? .55 : 1, roj = !!c.boom.rojo || !!c.boom.fuego;   /* g64 · si lo frena el muro, explota contra el muro */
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
  let GLK = 1;   /* g78 · en escenarios claros la luz sumada se modera (los efectos no se queman a blanco) */
  function glow(g, x, y, r, col, a) { if (r <= 0) return; a *= GLK; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
  /* lo de atrás: el cielo se oscurece y el aura crece detrás del cuerpo */
  function fondo(g, W, H, t) {
    VW = W; VH = H; for (const r of RESTOS) if (r.bg && r.t >= 0) { g.save(); dibFondoR(g, W, H, r); g.restore(); }   /* g69 · lo que va detrás de las luciérnagas (el cielo cósmico) */
    if (!S) return; const c = S.c, ps = parte(t), cl0 = API && API.claro ? API.claro() : 0, A0 = (c.osc == null ? .45 : c.osc) * (1 + .7 * cl0); let a = 0;
    if (S.ref) a = t < S.I + .3 ? .22 : 0;
    else if (ps === 'prep') a = A0 * qDe(t, 0, c.pre[0]); else if (ps !== 'final') a = A0; else a = A0 * (1 - qDe(t, S.I + .2, S.pre + S.P));
    if (c.arma.tipo === 'sol' && t >= S.I - c.espera * .5 && t < S.I) a = Math.max(a, .45 + .4 * qDe(t, S.I - c.espera * .5, S.I));   /* silencio antes de la nova */
    if (c.disp && S.W && t >= S.W[2] && t < S.T[2] + .1) a = Math.max(a, .45 + .3 * Math.sin(qDe(t, S.W[2], S.T[2] + .1) * Math.PI));   /* el escenario se oscurece antes de la tercera */
    if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = c.oscuro || '#05070F'; g.fillRect(0, 0, W, H); g.restore(); }
    if (!S.ref && (ps === 'carga' || ps === 'cast' || ps === 'apunta' || ps === 'lanza')) { const B = cuerpo(S.a), q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1, hh = B.hh;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.y, hh * (.9 + q * 1.1 + Math.sin(t * 13) * .06), c.c, (c.aura == null ? .55 : c.aura) * (.4 + q * .6)); g.restore(); }
  }
  function frente(g, W, H, t) {
    const hh = API ? tam() : 60; GLK = 1 - .45 * (API && API.claro ? API.claro() : 0);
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
    VW = W; VH = H; for (const r of RESTOS) if (!r.bg) dibResto(g, W, H, r, hh);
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
      if (c.off && !c.disp && !HK[c.arma.tipo]) for (let i = 0; i < 3; i++) { const yy = B.y - hh * (.2 + i * .25) - ((t * 60 + i * 23) % (hh * .5)); g.globalAlpha = .12 * q; g.strokeStyle = '#FFB070'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k <= 10; k++) { const xx = B.x - hh * .5 + k * hh * .1; g.lineTo(xx, yy + Math.sin(k * 1.3 + t * 9 + i) * 3); } g.stroke(); }   /* el aire vibra por el calor */
      g.globalAlpha = 1;
    }
    for (const r of S.rayos) { g.globalAlpha = 1 - r.t / r.d; rayo(g, r.x, r.y, r.a, r.L, r.w, c.ray, r.cuerpo ? 4 : 7); }
    g.globalAlpha = 1;
    if (c.off && !c.disp && !HK[c.arma.tipo]) dibLatigo(g, t, ps, hh);
    if (HK[c.arma.tipo] && HK[c.arma.tipo].dib) HK[c.arma.tipo].dib(g, t, ps, hh);   /* g64 */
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
  /* g72 · el látigo es el de GPT (enredadera de espinas en llamas, distinta en cada latigazo): se despliega desde la mano hacia la rival,
     queda un instante ardiendo y se recoge; encima, código: calor que tiembla, cabeza de fuego en la punta que avanza, brasas y llamas a lo largo */
  const LATP = { lat_a: [700, 214, .008, .724, .963, .293], lat_b: [340, 217, .017, .682, .951, .567], lat_c: [407, 217, .009, .727, .933, .567], lat_d: [435, 217, .013, .695, .968, .663], lat_e: [563, 187, .006, .503, .959, .354], lat_f: [700, 171, .006, .503, .745, .466] };
  const LATJ = ['lat_b', 'lat_c', 'lat_e', 'lat_d', 'lat_f'];
  function latPieza(g, n, M, aim, L, rev, a, dir, t, hh) {
    const P = LATP[n], im = typeof VFX !== 'undefined' && VFX.imgSQ ? VFX.imgSQ(n) : null; if (!P || !im || a <= 0 || rev <= 0) return null;
    const [w, h, hx, hy, tx, ty] = P, sc = L / Math.max(1, (tx - hx) * w), a0 = Math.atan2((ty - hy) * h, (tx - hx) * w), x0 = -hx * w, rv = cl(hx + (tx - hx) * rev + .04, 0, 1);
    g.save(); g.translate(M.x, M.y); let aimL = aim; if (dir < 0) { g.scale(-1, 1); aimL = Math.PI - aim; } g.rotate(aimL - a0); g.scale(sc, sc);
    g.beginPath(); g.rect(x0, -h * 2, w * rv, h * 4); g.clip();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(a, 0, 1); g.drawImage(im, x0, -hy * h);
    g.globalAlpha = cl(a * (.18 + .14 * Math.sin(t * 31)), 0, 1); g.drawImage(im, x0 - 3, -hy * h - 4, w * 1.012, h * 1.03);   /* calor que tiembla */
    g.restore();
    const f = cl((rv - hx) / Math.max(.01, tx - hx), 0, 1), fx = M.x + Math.cos(aim) * L * f, fy = M.y + Math.sin(aim) * L * f;
    return { fx, fy, ex: M.x + Math.cos(aim) * L, ey: M.y + Math.sin(aim) * L }; }
  function dibLatigoGPT(g, t, ps, hh) {
    const c = S.c, M = mano(S.a), d = M.dir, T = cuerpo(S.b); S.vine = null;
    if (ps === 'cast') { const q = eio(qDe(t, c.pre[0] + c.pre[1], S.pre)), aim = -Math.PI / 2 - d * .55 + Math.sin(t * 3) * .1;   /* nace en la mano y se enrosca hacia arriba */
      const r = latPieza(g, 'lat_a', M, aim, hh * (.6 + 1.1 * q), q, .5 + .5 * q, d, t, hh); if (r) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, r.fx, r.fy, hh * .35, '#FF8A2A', .8); g.restore(); } return; }
    if (ps !== 'latigo' && ps !== 'final') return;
    for (let j = 0; j < S.W.length; j++) {
      const W0 = S.W[j], T0 = S.T[j], fin = T0 + .34; if (t < W0 || t > fin) continue;
      const pega = S.e.hits ? S.e.hits[j] > 0 : true, tx = T.x - (pega ? 0 : T.dir * hh * .4), ty = T.y + hh * (j === 4 ? .15 : .08) + [0, .12, -.18, .05, 0][j] * hh;
      const aim = Math.atan2(ty - M.y, tx - M.x), L = Math.hypot(tx - M.x, ty - M.y) * (j === 4 ? 1.25 : 1.04);
      let rev, a; if (t < T0) { rev = .12 + .88 * Math.pow(qDe(t, W0, T0), 1.6); a = .7 + .3 * qDe(t, W0, T0); } else { const q = qDe(t, T0 + .07, fin); rev = 1 - .7 * eio(q); a = 1 - q; }
      const r = latPieza(g, LATJ[j], M, aim, L, rev, a, d, t, hh); if (!r) continue;
      g.save(); g.globalCompositeOperation = 'lighter'; if (t < T0) { glow(g, r.fx, r.fy, hh * (.3 + j * .05), '#FFB040', .9); glow(g, r.fx, r.fy, hh * .12, '#FFF1C0', 1); } g.restore();   /* la cabeza de fuego que avanza */
      const n = Math.random() < .5 ? 2 : 3; for (let i = 0; i < n; i++) { const u = Math.random() * rev, x = M.x + (r.ex - M.x) * u + rnd(-.15, .15) * hh, y = M.y + (r.ey - M.y) * u + rnd(-.2, .2) * hh;
        add({ x, y, vx: rnd(-30, 30), vy: -rnd(60, 200), vida: rnd(.3, .6), s: rnd(3, 7), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1, dr: .95 }); }   /* llamas y brasas a lo largo */
    }
  }
  function dibLatigo(g, t, ps, hh) {
    if (LATJ.concat('lat_a').every(n => SQok(n))) return dibLatigoGPT(g, t, ps, hh);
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
  /* ====================================================================================
     g64 · CUATRO PODERES NUEVOS (pedidos de Pablo 17/12), todos con las poses de SU luciérnaga de la Copa (hoja cpose):
     Haz de los Eones (láser estilo Lux + marca que explota) · Enjambre real (12 abejas-proyectil, cada vez más rápido) ·
     Chasquido · Triple juicio (Destello, Ruptura, Cataclismo) · Torreta de cristal · Pulso de la vida (10 ondas que pegan y curan)
     ==================================================================================== */
  const HK = {};
  /* ---------- Haz de los Eones ---------- */
  function lazOrigen() { const M = mano(S.a); return { x: M.x + M.dir * M.hh * .06, y: M.y - M.hh * .02, dir: M.dir, hh: M.hh }; }
  function lazFin(t) {   /* hasta dónde llega el haz (null si no hay) */
    const c = S.c, t0 = S.L + c.LD * .35; if (t < t0) return null; const O = lazOrigen(), T = cuerpo(S.b), hh = O.hh;
    const mw = S.e.muro2 && API.muro && API.muro(S.b); if (mw) { T.x = mw.x; T.y = mw.y; }   /* el muro lo frena */
    const q = qDe(t, t0, S.I), x1 = t < S.I ? O.x + (T.x - O.x) * ease(q) : mw ? T.x : T.x + O.dir * hh * 14 * ease(qDe(t, S.I, S.I + .12)), y1 = t < S.I ? O.y + (T.y - O.y) * ease(q) : T.y;
    const ap = t < S.I + .5 ? 1 : 1 - qDe(t, S.I + .5, S.I + .85); if (ap <= 0) return null; return { O, x1, y1, T, ap, q };
  }
  HK.laser = {
    cuadro(t, ps) { const c = S.c; if (ps === 'prep') return 'y:8'; if (ps === 'carga') return qDe(t, c.pre[0], c.pre[0] + c.pre[1]) < .45 ? 'y:15' : 'y:7'; if (ps === 'cast') return 'y:7'; if (ps === 'apunta') return 'y:9';
      if (ps === 'lanza' || ps === 'viaje') return 'y:10'; const q = qDe(t, S.I, S.pre + S.P); return q < .38 ? 'y:10' : q < .58 ? 'y:11' : null; },
    paso(dt, t, ps, hh) {
      const c = S.c, B = cuerpo(S.a);
      if (ps === 'carga' || ps === 'cast') { const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1;
        if (Math.random() < dt * (2 + q * 6)) RESTOS.push({ k: 'pilar', x: B.x + rnd(-1.6, 1.6) * hh, y: B.pie, w: hh * rnd(.08, .16), h: hh * rnd(2, 3.4), c: Math.random() < .3 ? '#BFE6FF' : c.c, t: 0, d: rnd(.5, .8) });   /* columnas de luz alrededor */
        if (!S.anilloT || t - S.anilloT > .32) { S.anilloT = t; RESTOS.push({ k: 'onda', x: B.x, y: B.pie, r: hh * (1.2 + q), c: q > .6 ? '#FFFFFF' : c.c, t: 0, d: .6 }); }
        if (ps === 'cast' && Math.random() < dt * 40) { const a = rnd(0, PI2), r = hh * rnd(.8, 1.6); add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r * .7, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 2.1, vida: .33, s: rnd(1.4, 2.6), c: Math.random() < .4 ? '#FFFFFF' : '#BFE6FF', add: 1, dr: 1 }); } }   /* la luz entra al pecho */
      const f = lazFin(t); if (f) { const n = Math.round(dt * 160 * f.ap); for (let i = 0; i < n; i++) { const u = Math.random(), x = f.O.x + (f.x1 - f.O.x) * u, y = f.O.y + (f.y1 - f.O.y) * u;
        add({ x, y: y + rnd(-.18, .18) * hh, vx: f.O.dir * rnd(200, 900), vy: rnd(-90, 90), vida: rnd(.2, .5), s: rnd(1.2, 3), c: ['#FFFFFF', '#FFF0A8', '#9FD8FF', '#FFE58A'][i % 4], add: 1, dr: .93 }); }
        if (t >= S.I && Math.random() < dt * 30) { const T = f.T; add({ x: T.x, y: T.y, vx: -f.O.dir * rnd(100, 500), vy: rnd(-300, 200), g: 500, vida: rnd(.4, .8), s: rnd(3, 6), c: Math.random() < .5 ? '#BFE8FF' : '#FFF6C0', frag: 1, r: rnd(0, 6), rot: rnd(-10, 10), add: 1 }); } }
    },
    impacto() {
      const hh = tam(), T0 = cuerpo(S.b), mw = S.e.muro2 && API.muro && API.muro(S.b), T = mw ? { x: mw.x, y: mw.y, pie: mw.y + hh * .6 } : T0, chico = S.falla, k = chico ? .5 : 1; API.shake(chico ? 8 : 26); API.cam(cuerpo(S.a).dir * (chico ? 6 : 18), 6, .35); API.vib(chico ? [20] : [50, 30, 80]); if (API.stop && !chico) API.stop(.12);
      RESTOS.push({ k: 'blanco', t: 0, d: chico ? .15 : .35, a: chico ? .3 : .5, c: '#FFF8E0' });
      RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * 1.6 * k, c: '#FFE58A', t: 0, d: .7 }); RESTOS.push({ k: 'rayosR', x: T.x, y: T.y, n: 18, L: hh * 3 * k, c: '#FFF0A8', t: 0, d: .6, s: Math.random() * 6 });
      RESTOS.push({ k: 'onda2', x: T.x, y: T.y, r: hh * 2 * k, c: '#BFE6FF', t: 0, d: .5 }); RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 3 * k, c: '#FFE58A', t: 0, d: .7 });
      for (let i = 0; i < (chico ? 25 : 70); i++) { const a = rnd(0, PI2), v = rnd(200, 900) * k; add({ x: T.x, y: T.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 80, g: 300, vida: rnd(.5, 1.1), s: rnd(1.5, 3.5), c: i % 3 ? '#FFE58A' : '#FFFFFF', add: 1, dr: .95 }); }
      if (!chico && S.e.marca) RESTOS.push({ k: 'marcaL', id: S.b, t: 0, d: 90, s: Math.random() * 6 });
    },
    dib(g, t, ps, hh) {
      const c = S.c, B = cuerpo(S.a);
      if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : 1;   /* el pecho se abre: núcleo de luz y halo prismático */
        glow(g, B.x + B.dir * hh * .08, B.y - hh * .02, hh * (.12 + q * .22), '#FFFFFF', .35 + q * .3); glow(g, B.x, B.y, hh * (.8 + q * 1.2), '#9FD8FF', .12 * q);
        g.strokeStyle = '#FFF0A8'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.globalAlpha = .5 * q; g.beginPath(); g.ellipse(B.x, B.y - hh * .05, hh * (.5 + i * .22) * q, hh * (.18 + i * .07) * q, t * (1 + i * .6), 0, PI2); g.stroke(); } g.globalAlpha = 1; }
      const f = lazFin(t); if (!f) return; const { O, x1, y1, ap } = f, w = hh * .22 * ap * (1 + .1 * Math.sin(t * 47)), ang = Math.atan2(y1 - O.y, x1 - O.x), L = Math.hypot(x1 - O.x, y1 - O.y);
      g.save(); g.translate(O.x, O.y); g.rotate(ang); g.lineCap = 'round';
      for (const [lw, col, a] of [[w * 3, '#FFB830', .1], [w * 1.7, '#FFE58A', .24], [w * 1.05, '#FFE9A0', .42], [w * .4, '#FFFFFF', .9]]) { g.globalAlpha = a * ap; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); }
      for (let k = 0; k < 3; k++) { g.globalAlpha = .75 * ap; g.strokeStyle = ['#9FD8FF', '#FFF0A8', '#E9DAFF'][k]; g.lineWidth = 2.2; g.beginPath();   /* cintas de luz que se enroscan alrededor del haz */
        for (let x = 0; x <= L; x += 10) g.lineTo(x, Math.sin(x / hh * 3.2 - t * 34 + k * 2.1) * w * (.75 + k * .12)); g.stroke(); }
      g.globalAlpha = ap; for (let i = 0; i < 3; i++) { const xr = hh * (.15 + i * .28), rr = w * (1.3 + i * .35) * (1 + .1 * Math.sin(t * 20 + i)); g.strokeStyle = i ? '#FFF0A8' : '#FFFFFF'; g.lineWidth = 2.5 - i * .6; g.beginPath(); g.ellipse(xr, 0, rr * .3, rr, 0, 0, PI2); g.stroke(); }   /* anillos en la boca del disparo */
      g.restore();
      glow(g, O.x, O.y, hh * .5 * ap, '#FFFFFF', .7); glow(g, O.x, O.y, hh * 1.1 * ap, '#FFE58A', .3);
      if (t >= S.I) { const T = f.T; glow(g, T.x, T.y, hh * (.6 + .15 * Math.sin(t * 40)) * ap, '#FFFFFF', .55); glow(g, T.x, T.y, hh * 1.5 * ap, '#FFE58A', .25); }
    }
  };
  function dibMarca(g, r, hh) {   /* la marca de luz en el pecho: un loto dorado que late cada vez más rápido */
    if (!API) return; const B = cuerpo(r.id), x = B.x, y = B.y - hh * .02, ap = Math.min(1, r.t / .3), late = .5 + .5 * Math.sin(r.t * (5 + Math.min(14, r.t * 3)));
    g.globalCompositeOperation = 'lighter'; glow(g, x, y, hh * (.36 + .1 * late), '#FFE58A', .32 * ap); glow(g, x, y, hh * .12, '#FFFFFF', .5 * ap);
    g.save(); g.translate(x, y); g.scale(.8, .8); g.rotate(r.t * .9 + r.s); g.globalAlpha = .9 * ap; g.fillStyle = '#FFF0A8'; g.strokeStyle = '#FFD45A'; g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { g.rotate(PI2 / 6); g.beginPath(); g.ellipse(hh * .16, 0, hh * .13, hh * .045, 0, 0, PI2); g.globalAlpha = (.35 + .4 * late) * ap; g.fill(); g.globalAlpha = .9 * ap; g.stroke(); }
    g.rotate(-r.t * 2.2); g.globalAlpha = .7 * ap; g.beginPath(); g.arc(0, 0, hh * .34, 0, PI2); g.stroke(); for (let i = 0; i < 12; i++) { g.rotate(PI2 / 12); g.fillRect(hh * .31, -1, hh * .06, 2); } g.restore();
    if (Math.random() < .25) add({ x: x + rnd(-.25, .25) * hh, y: y + rnd(-.2, .2) * hh, vx: rnd(-10, 10), vy: -rnd(30, 70), vida: rnd(.5, .9), s: rnd(1, 2), c: '#FFF0A8', add: 1, fijo: 1 });
  }
  function explotaMarca(id, api) {
    if (api) API = api; if (!API) return; const hh = tam(), B = cuerpo(id); RESTOS = RESTOS.filter(r => !(r.k === 'marcaL' && r.id === id));
    API.shake(22); API.vib([40, 30, 70]); if (API.stop) API.stop(.08);
    RESTOS.push({ k: 'blanco', t: 0, d: .35, a: .6, c: '#FFF6D0' }); RESTOS.push({ k: 'esfera', x: B.x, y: B.y, r: hh * 1.7, c: '#FFE58A', t: 0, d: .7 }); RESTOS.push({ k: 'rayosR', x: B.x, y: B.y, n: 16, L: hh * 2.6, c: '#FFF0A8', t: 0, d: .55, s: Math.random() * 6 });
    RESTOS.push({ k: 'onda2', x: B.x, y: B.y, r: hh * 1.8, c: '#FFFFFF', t: 0, d: .45 }); RESTOS.push({ k: 'onda', x: B.x, y: B.pie, r: hh * 2.6, c: '#FFE58A', t: 0, d: .6 });
    for (let i = 0; i < 3; i++) RESTOS.push({ k: 'pilar', x: B.x + rnd(-.4, .4) * hh, y: B.pie, w: hh * rnd(.3, .5), h: hh * rnd(3.5, 5), c: '#FFF0A8', t: -i * .05, d: .8 });
    for (let i = 0; i < 45; i++) { const a = rnd(0, PI2), v = rnd(250, 800); add({ x: B.x, y: B.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 150, g: 700, vida: rnd(.6, 1.2), s: rnd(3, 7), c: i % 3 ? '#BFE8FF' : '#FFF6C0', frag: 1, r: rnd(0, 6), rot: rnd(-12, 12), add: 1 }); }   /* cristales de luz */
    for (let i = 0; i < 14; i++) add({ x: B.x, y: B.y, vx: rnd(-300, 300), vy: -rnd(200, 600), g: 500, vida: rnd(.8, 1.4), s: rnd(4, 7), c: '#9BD45A', hoja: 1, r: rnd(0, 6), rot: rnd(-10, 10) });
  }
  /* ---------- Enjambre real ---------- */
  const OFF_ENJ = (() => { const L = [0]; for (let i = 0; i < 11; i++) L.push(L[i] + .95 - .62 * i / 10); return L.map(v => Math.round(v * 100) / 100); })();
  function colmena() { const B = cuerpo(S.a); return { x: B.x + B.dir * B.hh * .78, y: B.y - B.hh * .42, dir: B.dir, hh: B.hh }; }
  function abejaIni() {
    if (S.ab) return; S.ab = S.T.map((T, j) => { const v = .38 - .17 * j / 11; return { j, T, Lz: T - v, v, s1: rnd(.6, 1.3) * (Math.random() < .5 ? -1 : 1), s2: rnd(-.5, .5), h: [], ok: !S.e.hits || S.e.hits[j] > 0, fue: 0, pego: 0 }; });
  }
  function abejaPos(b, t) {   /* curva rápida que persigue al blanco */
    const C = colmena(), T = cuerpo(S.b), hh = C.hh, u = Math.pow(qDe(t, b.Lz, b.T), 1.35), x0 = C.x, y0 = C.y + b.s2 * hh * .3, d = C.dir;
    const x3 = T.x + (b.ok ? 0 : d * hh * .2), y3 = T.y - hh * .05 + (b.ok ? 0 : -hh * .55), x1 = x0 + d * hh * 1.1, y1 = y0 + b.s1 * hh * 1.1, x2 = x3 - d * hh * 1.3, y2 = y3 - b.s1 * hh * .7, m = 1 - u;
    return { x: m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3, y: m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3 };
  }
  function abeja(g, x, y, s, ang, t, a) {   /* abejita dorada (dibujada en código): cuerpo a rayas, alas que zumban, aguijón */
    g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;
    g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, s * 2.4, '#FFC21A', .45); g.globalCompositeOperation = 'source-over';
    const fl = Math.sin(t * 90) * .5 + .5; g.fillStyle = 'rgba(235,248,255,.8)'; g.strokeStyle = 'rgba(160,200,230,.9)'; g.lineWidth = .8;
    g.beginPath(); g.ellipse(-s * .1, -s * .55, s * .55, s * (.22 + .2 * fl), -.4, 0, PI2); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-s * .35, -s * .45, s * .45, s * (.18 + .16 * fl), -.9, 0, PI2); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-s * 1.05, 0); g.lineTo(-s * 1.35, -s * .05); g.lineTo(-s * 1.05, s * .12); g.fillStyle = '#3A2208'; g.fill();
    const gr = g.createLinearGradient(0, -s * .6, 0, s * .6); gr.addColorStop(0, '#FFE680'); gr.addColorStop(1, '#E8A010'); g.fillStyle = gr; g.beginPath(); g.ellipse(-s * .25, 0, s * .82, s * .55, 0, 0, PI2); g.fill();
    g.save(); g.clip(); g.fillStyle = '#2A1806'; for (const xx of [-.62, -.25, .12]) g.fillRect(s * (xx - .1), -s, s * .19, s * 2); g.restore();
    g.strokeStyle = '#5A3A08'; g.lineWidth = 1; g.beginPath(); g.ellipse(-s * .25, 0, s * .82, s * .55, 0, 0, PI2); g.stroke();
    g.fillStyle = '#3A2208'; g.beginPath(); g.arc(s * .62, 0, s * .36, 0, PI2); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(s * .74, -s * .1, s * .1, 0, PI2); g.fill();
    g.strokeStyle = '#3A2208'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * .7, -s * .28); g.quadraticCurveTo(s * .95, -s * .7, s * 1.1, -s * .6); g.stroke();
    g.restore();
  }
  function panal(g, x, y, r, t, a) {   /* colmena de luz: panal hexagonal que late */
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 1.6, '#FFB830', .35 * a); g.translate(x, y); g.scale(.55, 1); g.lineWidth = 2;
    for (let q = -2; q <= 2; q++) for (let rr = -2; rr <= 2; rr++) { const cx = r * .33 * (q * 1.5), cy = r * .33 * Math.sqrt(3) * (rr + q / 2); if (Math.hypot(cx, cy) > r) continue; const p = .5 + .5 * Math.sin(t * 5 - Math.hypot(cx, cy) / r * 4);
      g.globalAlpha = a * (.35 + .5 * p); g.strokeStyle = p > .7 ? '#FFFFFF' : '#FFD860'; g.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * PI2; g.lineTo(cx + Math.cos(an) * r * .17, cy + Math.sin(an) * r * .17); } g.closePath(); g.stroke();
      g.globalAlpha = a * .12 * p; g.fillStyle = '#FFC21A'; g.fill(); }
    g.restore();
  }
  HK.abejas = {
    cuadro(t, ps) { const c = S.c; if (ps === 'prep') return 'y:8'; if (ps === 'carga') return qDe(t, c.pre[0], c.pre[0] + c.pre[1]) < .5 ? 'y:9' : 'y:15'; if (ps === 'cast') return 'y:15';
      if (ps === 'latigo') { abejaIni(); const b = S.ab.find(b => t >= b.Lz && t < b.Lz + .14 && b.j < 7); return b ? 'y:10' : 'y:4'; } const q = qDe(t, S.fin, S.pre + S.P); return q < .45 ? 'y:7' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'prep') { o.x = l.x; o.y = l.y; return; } o.y += Math.sin(t * 6) * hh * .012; if (ps === 'latigo' && S.ab) { for (const b of S.ab) { const u = (t - b.Lz) / .16; if (u > 0 && u < 1) o.x -= l.dir * hh * .035 * (1 - u); } } },
    paso(dt, t, ps, hh) {
      abejaIni(); const C = colmena();
      if ((ps === 'carga' || ps === 'cast') && Math.random() < dt * 22) { const a = rnd(0, PI2), r = hh * rnd(.6, 1.1); add({ x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.5, vy: -Math.sin(a) * r * 2.5, vida: .4, s: rnd(1.2, 2.4), c: '#FFD860', add: 1, dr: 1 }); }
      for (const b of S.ab) {
        if (!b.fue && t >= b.Lz) { b.fue = 1; RESTOS.push({ k: 'onda2', x: C.x, y: C.y, r: hh * .45, c: '#FFE680', t: 0, d: .25 }); for (let i = 0; i < 6; i++) add({ x: C.x, y: C.y, vx: C.dir * rnd(60, 260), vy: rnd(-120, 120), vida: .3, s: rnd(1.4, 2.6), c: '#FFF1B0', add: 1, dr: .9 }); }
        if (b.fue && (!b.pego || t < b.T + .35)) { const p = t < b.T ? abejaPos(b, t) : (b.ok ? null : { x: (b.h[b.h.length - 1] || [0, 0])[0] + C.dir * hh * 7 * dt * 1.4, y: (b.h[b.h.length - 1] || [0, 0])[1] - hh * dt * .8 });   /* las que fallan siguen de largo */
          if (p) { b.h.push([p.x, p.y]); if (b.h.length > 14) b.h.shift(); if (Math.random() < .6) add({ x: p.x, y: p.y, vx: rnd(-20, 20), vy: rnd(-20, 20), vida: rnd(.25, .45), s: rnd(1, 2), c: '#FFD860', add: 1 }); } else if (b.h.length) b.h.shift(); }
      }
      if (ps === 'final' && !S.desh) { S.desh = 1; RESTOS.push({ k: 'esfera', x: C.x, y: C.y, r: hh * 1.1, c: '#FFC21A', t: 0, d: .5 }); RESTOS.push({ k: 'onda2', x: C.x, y: C.y, r: hh * 1.2, c: '#FFF1B0', t: 0, d: .4 });
        for (let i = 0; i < 40; i++) { const a = rnd(0, PI2), v = rnd(80, 380); add({ x: C.x, y: C.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 120, vida: rnd(.6, 1.2), s: rnd(1.4, 3.4), c: i % 3 ? '#FFD860' : '#FFFFFF', add: 1, dr: .95, frag: i % 4 === 0 ? 1 : 0, r: rnd(0, 6), rot: rnd(-8, 8) }); } }   /* el enjambre se deshace en chispas */
    },
    golpe(j) {
      const b = S.ab && S.ab[j], T = cuerpo(S.b), hh = tam(), d = cuerpo(S.a).dir, fuerte = j >= 9; if (b) b.pego = 1; if (b && !b.ok) return;
      const ex = T.x + rnd(-.18, .18) * hh, ey = T.y + rnd(-.2, .15) * hh;   /* g68 · cada abeja explota */
      RESTOS.push({ k: 'esfera', x: ex, y: ey, r: hh * (.75 + j * .05), c: '#FFB21A', t: 0, d: .35 }); RESTOS.push({ k: 'onda2', x: ex, y: ey, r: hh * (.8 + j * .04), c: '#FFF1B0', t: 0, d: .3 }); RESTOS.push({ k: 'rayosR', x: ex, y: ey, n: 10, L: hh * (.9 + j * .05), c: '#FFD860', t: 0, d: .28, s: Math.random() * 6 });
      RESTOS.push({ k: 'escudoRoto', x: T.x, y: T.y - hh * .15, n: (S.ab ? S.ab.filter(b => b.ok && b.j <= j).length : j + 1), t: 0, d: .7, dir: d });   /* la defensa se rompe un poco más */
      for (let i = 0; i < 26 + j * 2; i++) { const a = rnd(-1.4, 1.4) + (d > 0 ? 0 : Math.PI), v = rnd(180, 640); add({ x: T.x, y: T.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 350, vida: rnd(.3, .7), s: rnd(1.2, 2.8), c: i % 4 ? '#FFD860' : '#FFFFFF', add: 1, dr: .93 }); }
      for (let i = 0; i < 3; i++) add({ x: T.x, y: T.y, vx: d * rnd(80, 240), vy: -rnd(60, 220), g: 500, vida: rnd(.5, .8), s: rnd(2.5, 4), c: '#FFC21A', frag: 1, r: rnd(0, 6), rot: rnd(-10, 10), add: 1 });   /* pedacitos de panal */
      API.shake(5 + j * .7 + (fuerte ? 5 : 0)); API.cam(d * (5 + j * .5), 0, .08); API.vib([12 + j * 2]); if (API.stop) API.stop(fuerte ? .05 : .025);
      const db = RESTOS.find(r => r.k === 'defB' && r.id === S.b); if (db) { db.n++; db.t = Math.min(db.t, .5); db.d = Math.max(db.d, db.t + 4); db.pop = 0; } else RESTOS.push({ k: 'defB', id: S.b, n: 1, pct: 5, t: 0, d: 9, pop: 0, c: '#FFC21A' });
    },
    dib(g, t, ps, hh) {
      abejaIni(); const c = S.c, C = colmena(); let ap = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : ps === 'final' ? 1 - qDe(t, S.fin, S.fin + .35) : ps === 'prep' ? 0 : 1;
      if (ap > 0) { const e2 = ease(Math.min(1, ap * 1.4)); if (!spr(g, 'panal', 0, C.x, C.y, hh * 1.55 * e2 * (1 + .04 * Math.sin(t * 5)), { add: 1, a: ap, esp: C.dir < 0 })) panal(g, C.x, C.y, hh * .62 * e2, t, ap); else { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, C.x, C.y, hh * .8 * e2, '#FFB830', .3 * ap); g.restore(); } }   /* la colmena de GPT, que late */
      const quedan = S.ab.filter(b => !b.fue); g.globalCompositeOperation = 'source-over';
      quedan.forEach((b, i) => { if (ps === 'prep' || (ps === 'carga' && i / 12 > qDe(t, c.pre[0], c.pre[0] + c.pre[1]))) return; const a = i * 2.39 + t * 2.2, x = C.x + Math.cos(a) * hh * (.22 + .1 * Math.sin(i)) + rnd(-1.5, 1.5), y = C.y + Math.sin(a) * hh * .3 + rnd(-1.5, 1.5);
        abejaS(g, x, y, hh * .26, C.dir > 0 ? 0 : Math.PI, t, 1, i); });   /* las que esperan zumban en la colmena, junto a ella */
      for (const b of S.ab) { if (b.h.length < 2) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (let i = 1; i < b.h.length; i++) { const q = i / b.h.length; g.globalAlpha = q * .8; g.strokeStyle = q > .7 ? '#FFF6C8' : '#FFB830'; g.lineWidth = hh * .07 * q; g.beginPath(); g.moveTo(b.h[i - 1][0], b.h[i - 1][1]); g.lineTo(b.h[i][0], b.h[i][1]); g.stroke(); }   /* estela dorada */
        g.restore(); if (!b.pego || !b.ok) { const p = b.h[b.h.length - 1], p0 = b.h[b.h.length - 2]; abejaS(g, p[0], p[1], hh * (.3 + b.j * .008), Math.atan2(p[1] - p0[1], p[0] - p0[0]), t, b.pego ? Math.max(0, 1 - (t - b.T) / .35) : 1, b.j); } }
    }
  };
  /* ---------- Chasquido · Triple juicio ---------- */
  HK.chasquido = {
    W(j) { return S.T[j] - (j === 2 ? .55 : .24); },
    cuadro(t, ps) { if (ps === 'prep' || ps === 'carga') return 'y:6'; if (ps === 'cast') return 'y:4';
      if (ps === 'latigo') { let j = -1; for (let i = 0; i < 3; i++) if (t >= this.W(i)) j = i; if (j < 0) return 'y:4'; if (t < S.T[j]) return 'y:6'; return j === 2 && t > S.T[2] + .4 ? 'y:7' : 'y:4'; }
      const q = qDe(t, S.fin, S.pre + S.P); return q < .6 ? 'y:7' : null; },   /* al final abre los brazos tranquila: «¿eso fue todo?» */
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'prep') { o.x = l.x; o.y = l.y; return; } if (S.T) for (let j = 0; j < 3; j++) { const u = (t - S.T[j]) / .2; if (u > 0 && u < 1) o.x -= l.dir * hh * (.02 + j * .015) * (1 - u); } },
    paso(dt, t, ps, hh) {
      if (ps !== 'latigo' && ps !== 'cast') return; const M = mano(S.a);
      for (let j = 0; j < 3; j++) if (t >= this.W(j) && t < S.T[j] && Math.random() < dt * 40) add({ x: M.x + rnd(-6, 6), y: M.y - hh * .05 + rnd(-6, 6), vx: rnd(-40, 40), vy: -rnd(30, 90), vida: .3, s: rnd(1.2, 2.2), c: '#FFF0A8', add: 1 });   /* chispitas en los dedos */
      if (!S.sel && t >= this.W(2)) { S.sel = 1; const T = cuerpo(S.b); RESTOS.push({ k: 'selloS', x: T.x, y: T.pie, r: hh * 1.5, t: 0, d: .55 + .9, sube: .55 }); }   /* el sello aparece debajo antes del Cataclismo */
    },
    golpe(j) {
      const T = cuerpo(S.b), M = mano(S.a), hh = tam(), ok = !S.e.hits || S.e.hits[j] > 0, k = ok ? 1 : .45;
      RESTOS.push({ k: 'onda2', x: M.x, y: M.y - hh * .05, r: hh * .5, c: '#FFFFFF', t: 0, d: .22 }); add({ x: M.x, y: M.y, vx: 0, vy: 0, vida: .15, s: hh * .12, c: '#FFFFFF', add: 1, fijo: 1 });   /* ¡chas! en la mano */
      API.num(S.b, '¡Paf!', '#FFD45A', j === 2 ? 1 : 0);
      if (j === 0) { RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * .75 * k, c: '#FFD45A', t: 0, d: .4 }); RESTOS.push({ k: 'rayosR', x: T.x, y: T.y, n: 10, L: hh * 1.3 * k, c: '#FFF0A8', t: 0, d: .35, s: Math.random() * 6 }); RESTOS.push({ k: 'onda2', x: T.x, y: T.y, r: hh * .9 * k, c: '#FFE88A', t: 0, d: .3 });
        for (let i = 0; i < 28; i++) { const a = rnd(0, PI2), v = rnd(150, 500) * k; add({ x: T.x, y: T.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.25, .5), s: rnd(1.2, 2.6), c: i % 3 ? '#FFD45A' : '#FFFFFF', add: 1, dr: .9 }); } API.shake(6); }
      if (j === 1) { for (let i = 0; i < 3; i++) RESTOS.push({ k: 'onda2', x: T.x, y: T.y, r: hh * (1.2 + i * .5) * k, c: i === 1 ? '#FFFFFF' : '#FFD45A', t: -i * .07, d: .45 }); RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 2.4 * k, c: '#FFD45A', t: 0, d: .55 });
        RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * 1.15 * k, c: '#FFC85A', t: 0, d: .5 }); RESTOS.push({ k: 'rayitos', x: T.x, y: T.y, r: hh * 1.1, c: '#FFF0A8', t: 0, d: .5 });
        for (let i = 0; i < 18; i++) add({ x: T.x + rnd(-15, 15), y: T.y, vx: rnd(-420, 420), vy: -rnd(120, 520), g: 1000, vida: rnd(.6, 1.1), s: rnd(3, 7), c: i % 2 ? '#BFE8FF' : '#A47C52', frag: i % 2, roca: !(i % 2), r: rnd(0, 6), rot: rnd(-12, 12), add: i % 2 });
        API.shake(14); API.cam(cuerpo(S.a).dir * 10, 4, .2); API.vib([25, 20, 40]); }
      if (j === 2) { RESTOS.push({ k: 'blanco', t: 0, d: ok ? .4 : .2, a: ok ? .5 : .3, c: '#FFF6D0' });
        for (let i = 0; i < (ok ? 6 : 2); i++) RESTOS.push({ k: 'pilar', x: T.x + rnd(-.5, .5) * hh, y: T.pie, w: hh * rnd(.4, .9) * k, h: hh * rnd(4.5, 7) * k, c: i % 2 ? '#FFF0A8' : '#FFD45A', t: -i * .04, d: 1.1 });   /* columna de luz que sube */
        RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * 1.9 * k, c: '#FFD45A', t: 0, d: .8 }); RESTOS.push({ k: 'rayosR', x: T.x, y: T.y, n: 22, L: hh * 3.6 * k, c: '#FFF0A8', t: 0, d: .65, s: Math.random() * 6 });
        RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 3.8 * k, c: '#FFD45A', t: 0, d: .8 }); RESTOS.push({ k: 'grietas', x: T.x, y: T.pie, n: 10, L: hh * 2 * k, c: '#FFE88A', t: 0, d: 2.2, s: Math.random() * 6 });
        for (let i = 0; i < (ok ? 55 : 15); i++) add({ x: T.x + rnd(-.6, .6) * hh, y: T.pie - 4, vx: rnd(-160, 160), vy: -rnd(400, 1100) * k, g: 900, vida: rnd(.8, 1.5), s: rnd(3, 8), c: ['#BFE8FF', '#FFF6C0', '#FFD45A'][i % 3], frag: 1, r: rnd(0, 6), rot: rnd(-12, 12), add: 1 });   /* cristales luminosos */
        for (let i = 0; i < (ok ? 22 : 6); i++) add({ x: T.x + rnd(-.5, .5) * hh, y: T.pie - 4, vx: rnd(-220, 220), vy: -rnd(300, 800), g: 600, vida: rnd(.9, 1.6), s: rnd(4, 7), c: '#9BD45A', hoja: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
        RESTOS.push({ k: 'lluvia', x: T.x, y: T.y, w: hh * 3, c: '#FFD45A', t: 0, d: 2.6 });
        API.shake(ok ? 32 : 10); API.cam(0, ok ? 22 : 6, .4); API.vib(ok ? [60, 30, 100, 30, 60] : [20]); if (API.stop && ok) API.stop(.15); }
    },
    dib(g, t, ps, hh) {
      if (ps !== 'latigo' && ps !== 'cast') return; const M = mano(S.a);
      for (let j = 0; j < 3; j++) if (t >= this.W(j) && t < S.T[j] + .05) { const q = qDe(t, this.W(j), S.T[j]); glow(g, M.x, M.y - hh * .04, hh * (.18 + .25 * q) * (1 + j * .3), '#FFF0A8', .8); estrella(g, M.x, M.y - hh * .04, hh * .05 * (1 + q), t, q); }
    }
  };
  /* ---------- Torreta de cristal · Pulso de la vida ---------- */
  function cristal(g, x, y, w, h, c1, c2, a, rot) {   /* un cristal facetado (octaedro alargado) */
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.globalAlpha = a;
    const gr = g.createLinearGradient(-w, -h, w, h); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.35, c1); gr.addColorStop(1, c2); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, -h); g.lineTo(w, -h * .15); g.lineTo(w * .55, h); g.lineTo(-w * .55, h); g.lineTo(-w, -h * .15); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = a * .5; g.beginPath(); g.moveTo(0, -h); g.lineTo(0, h); g.moveTo(-w, -h * .15); g.lineTo(w * .2, -h * .05); g.lineTo(w, -h * .15); g.stroke();
    g.restore();
  }
  function dibTorre(g, x, y, s, t, st) {
    if (SQok('torreta_gpt')) return dibTorreGPT(g, x, y, s, t, st);   /* g65 · la torreta de GPT es la base */
    const fin = st.fin, nace = Math.min(1, st.nace / .8), at = st.ataca, bob = Math.sin(t * 2.2) * s * .05, sube = ease(nace);
    if (fin >= 0) {   /* desintegración cristalina */
      const q = Math.min(1, fin / 1.2); g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const a = i * 2.4, v = s * (.4 + (i % 5) * .25) * ease(q), px = x + Math.cos(a) * v, py = y - s * .9 + Math.sin(a) * v * .8 - q * s * .6 * (i % 3);
        cristal(g, px, py, s * .05, s * .11, i % 2 ? '#BFE8FF' : '#9FD8FF', '#3A7FC0', (1 - q) * .9, a + q * 6); }
      glow(g, x, y - s * .9, s * 1.4 * (1 - q * .6), '#BFE8FF', (1 - q) * .7); g.restore(); return; }
    g.save();
    if (nace < 1) { g.globalCompositeOperation = 'lighter'; glow(g, x, y - s * .9, s * 1.6, '#BFE8FF', 1 - nace); g.globalCompositeOperation = 'source-over'; }
    g.beginPath(); g.rect(x - s * 3, y - s * 4, s * 6, s * 4 + 4); g.clip(); g.translate(0, s * 1.6 * (1 - sube));
    /* base dorada con alas */
    g.fillStyle = '#5A4630'; g.beginPath(); g.ellipse(x, y, s * .62, s * .14, 0, 0, PI2); g.fill();
    const gb = g.createLinearGradient(x, y - s * .45, x, y); gb.addColorStop(0, '#FFE9A0'); gb.addColorStop(1, '#B07A20'); g.fillStyle = gb;
    g.beginPath(); g.moveTo(x - s * .5, y); g.lineTo(x - s * .32, y - s * .38); g.lineTo(x + s * .32, y - s * .38); g.lineTo(x + s * .5, y); g.closePath(); g.fill(); g.strokeStyle = '#FFF3C4'; g.lineWidth = 1.2; g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * s * .3, y - s * .36); g.quadraticCurveTo(x + sd * s * .85, y - s * .75, x + sd * s * .78, y - s * 1.05); g.quadraticCurveTo(x + sd * s * .6, y - s * .6, x + sd * s * .2, y - s * .5); g.closePath(); g.fill(); g.stroke(); }   /* alas doradas */
    /* racimo de cristales en la base */
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; cristal(g, x + u * s * .42, y - s * .3 - (1 - Math.abs(u)) * s * .12, s * (.06 + .03 * (1 - Math.abs(u))), s * (.14 + .1 * (1 - Math.abs(u))), '#BFE8FF', '#3A7FC0', .95, u * .35); }
    /* cristal mayor que flota */
    const cy = y - s * 1.35 + bob, fl = at < 1 ? 1 - at : 0;
    g.globalCompositeOperation = 'lighter'; glow(g, x, cy, s * (.9 + .5 * fl), '#9FD8FF', .5 + .4 * fl); glow(g, x, cy, s * .45, '#FFFFFF', .35 + .6 * fl); g.globalCompositeOperation = 'source-over';
    cristal(g, x, cy, s * .2, s * .48, fl > .3 ? '#FFFFFF' : '#CFEFFF', '#4A8FD0', 1, 0);
    /* cristalitos que orbitan y anillo */
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FFE58A'; g.lineWidth = 1.5; g.globalAlpha = .6; g.beginPath(); g.ellipse(x, cy + s * .1, s * .55, s * .14, 0, 0, PI2); g.stroke(); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.09, px = x + Math.cos(a) * s * .55, py = cy + s * .1 + Math.sin(a) * s * .14; cristal(g, px, py - s * .05, s * .05, s * .1, '#BFE8FF', '#5A9FE0', Math.sin(a) > 0 ? 1 : .6, 0); }
    /* las ondas que le quedan: 10 gemas en el anillo de la base */
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.12 + .76 * i / 9), px = x - Math.cos(a) * s * .5, py = y - s * .05 + Math.sin(a) * s * .08, on = i < st.olas; glow(g, px, py, s * .06, on ? '#9FE8FF' : '#334455', on ? .9 : .3); }
    if (fl > 0) { g.globalAlpha = fl; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, s * (.6 + (1 - fl) * 1.4), s * (.14 + (1 - fl) * .3), 0, 0, PI2); g.stroke(); }
    g.restore();
    if (Math.random() < .2) add({ x: x + rnd(-.4, .4) * s, y: cy + rnd(-.3, .3) * s, vx: rnd(-10, 10), vy: -rnd(20, 50), vida: rnd(.5, .9), s: rnd(1, 2), c: Math.random() < .5 ? '#BFE8FF' : '#FFF0A8', add: 1 });
  }
  function dibTorreGPT(g, x, y, s, t, st) {
    const fin = st.fin, nace = Math.min(1, st.nace / .8), sube = ease(nace), at = st.ataca, fl = at < 1 ? 1 - at : 0, H = s * 1.9, W = H * 217 / 260, cy = y - H * .8;
    if (fin >= 0) {   /* desintegración cristalina: la torreta se apaga y se rompe en cristales que suben */
      const q = Math.min(1, fin / 1.2); g.save(); spr(g, 'torreta_gpt', 0, x, y, W, { a: Math.max(0, 1 - q * 1.6) }); g.globalCompositeOperation = 'lighter'; spr(g, 'torreta_gpt', 0, x, y, W, { a: Math.max(0, .8 - q), add: 1 });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, v = s * (.3 + (i % 5) * .22) * ease(q), px = x + Math.cos(a) * v, py = y - H * (.2 + (i % 7) * .11) + Math.sin(a) * v * .6 - q * s * .8 * (i % 3);
        cristal(g, px, py, s * .05, s * .11, i % 2 ? '#BFE8FF' : '#C8B8FF', '#3A7FC0', (1 - q) * .9, a + q * 6); }
      glow(g, x, cy, s * 1.3 * (1 - q * .6), '#BFE8FF', (1 - q) * .6); g.restore(); return; }
    g.save();
    g.globalCompositeOperation = 'lighter'; glow(g, x, y - H * .05, s * 1.1, '#9FD8FF', .25 + .15 * Math.sin(t * 2)); glow(g, x, cy, s * (.6 + .3 * fl + .06 * Math.sin(t * 3)), '#C8D8FF', .45 + .45 * fl);
    if (nace < 1) glow(g, x, cy, s * 1.8, '#FFFFFF', 1 - nace);
    g.globalCompositeOperation = 'source-over'; g.beginPath(); g.rect(x - s * 3, y - s * 5, s * 6, s * 5 + 2); g.clip();
    spr(g, 'torreta_gpt', 0, x, y + H * (1 - sube), W);   /* sube desde el suelo */
    g.globalCompositeOperation = 'lighter'; spr(g, 'torreta_gpt', 0, x, y + H * (1 - sube), W, { add: 1, a: .12 + .1 * Math.sin(t * 2.4) + fl * .55 });   /* late y brilla al soltar la onda */
    g.restore(); g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = '#FFE58A'; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { g.globalAlpha = .5; const ry = cy + s * (.15 + i * .55); g.beginPath(); g.ellipse(x, ry, s * (.55 + i * .1), s * .13, 0, t * (1.5 - i * 2.5), t * (1.5 - i * 2.5) + 4.6); g.stroke(); }   /* anillos que giran */
    g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.09, px = x + Math.cos(a) * s * .62, py = cy + s * .2 + Math.sin(a) * s * .16; cristal(g, px, py, s * .045, s * .09, '#BFE8FF', '#5A9FE0', Math.sin(a) > 0 ? 1 : .55, 0); }
    for (let i = 0; i < 10; i++) { const a = Math.PI * (.12 + .76 * i / 9), px = x - Math.cos(a) * s * .55, py = y + s * .02 + Math.sin(a) * s * .08, on = i < st.olas; glow(g, px, py, s * .07, on ? '#9FE8FF' : '#334455', on ? .9 : .3); }   /* las ondas que le quedan */
    if (fl > 0) { g.globalAlpha = fl; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, s * (.6 + (1 - fl) * 1.4), s * (.12 + (1 - fl) * .25), 0, 0, PI2); g.stroke(); }
    g.restore();
    if (Math.random() < .25) add({ x: x + rnd(-.4, .4) * s, y: cy + rnd(-.5, .5) * s, vx: rnd(-10, 10), vy: -rnd(20, 50), vida: rnd(.5, 1), s: rnd(1, 2.2), c: Math.random() < .5 ? '#BFE8FF' : '#FFF0A8', add: 1 });
  }
  function pulso(api, iv, e) {   /* una onda: anillos que barren el escenario (celeste, blanco y dorado) y la onda verde que cura */
    API = api; const hh = tam(), x = iv.x, y = iv.y, cy = y - hh * .82 * (SQok('torreta_gpt') ? 1.5 : 1.35);
    RESTOS.push({ k: 'esfera', x, y: cy, r: hh * 1.2, c: '#9FD8FF', t: 0, d: .45 }); RESTOS.push({ k: 'rayosR', x, y: cy, n: 12, L: hh * 1.6, c: '#BFE8FF', t: 0, d: .4, s: Math.random() * 6 });
    RESTOS.push({ k: 'ondaP', x, y, r: hh * 9, c: '#9FE8FF', t: 0, d: .9 }); RESTOS.push({ k: 'ondaP', x, y, r: hh * 9, c: '#FFFFFF', t: -.06, d: .9 }); RESTOS.push({ k: 'ondaP', x, y, r: hh * 9, c: '#FFE58A', t: -.12, d: .95 });
    RESTOS.push({ k: 'ondaP', x, y, r: hh * 6, c: '#7DF07A', t: -.2, d: 1 }); RESTOS.push({ k: 'onda2', x, y: cy, r: hh * 2.2, c: '#FFFFFF', t: 0, d: .4 });
    for (let i = 0; i < 18; i++) { const a = rnd(0, PI2); add({ x, y: cy, vx: Math.cos(a) * rnd(200, 520), vy: Math.sin(a) * rnd(80, 260), vida: rnd(.4, .8), s: rnd(2.5, 4.5), c: i % 2 ? '#BFE8FF' : '#FFF0A8', frag: 1, r: rnd(0, 6), rot: rnd(-10, 10), add: 1, dr: .95 }); }
    for (const [id, d] of e.hitsP || []) { if (!(d > 0)) continue; const B = cuerpo(id), dx = Math.abs(B.x - x) / (hh * 9), dl = .9 * (1 - Math.pow(1 - dx, 3)) * .6;
      RESTOS.push({ k: 'esfera', x: B.x, y: B.y, r: hh * .7, c: '#9FD8FF', t: -dl, d: .35 }); RESTOS.push({ k: 'rayitos', x: B.x, y: B.y, r: hh * .7, c: '#BFE8FF', t: -dl, d: .35 }); }
    for (const [id] of e.curas || []) { const B = cuerpo(id); RESTOS.push({ k: 'cura', x: B.x, y: B.pie, hh, t: -.25, d: 1.1 }); }
    if (e.def) { const db = RESTOS.find(r => r.k === 'defB' && r.id === e.b); if (db) { db.n = e.def; db.d = 999; db.pop = 0; db.t = Math.min(db.t, .5); } else RESTOS.push({ k: 'defB', id: e.b, n: e.def, pct: 3, t: 0, d: 999, pop: 0, c: '#9FE8FF', torre: 1 }); }
    if (e.fin) RESTOS = RESTOS.filter(r => !(r.k === 'defB' && r.torre));
    API.shake(6);
  }
  /* ---------- g64 · Muro de piedra: clavado en el escenario (no sigue a nadie), lajas de roca con grietas de luz, raíces y tierra ---------- */
  function lajas(mv, hh) {
    if (mv.L && mv.Lh === hh) return mv.L; let sd = (mv.x * 7.31 + mv.y * 3.17) % 1000; const R0 = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    const W = hh * 1.05, H = hh * 1.75, L = [];
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, back = i % 2 === 0, cx = mv.x + u * W * .5 + (R0() - .5) * hh * .08, w = W * (.2 + R0() * .1), h = H * (.5 + .5 * (1 - Math.abs(u) * .7)) * (.8 + R0() * .25) * (back ? 1.05 : .9);
      const pk = (R0() - .5) * w * .5, P = [[-w * .55, 0], [-w * .5, -h * .45], [-w * .3 + pk * .3, -h * .82], [pk, -h], [w * .32 + pk * .3, -h * .78], [w * .52, -h * .4], [w * .55, 0]];
      const cr = []; let cx2 = (R0() - .5) * w * .3, cy2 = -h * .15; for (let k = 0; k < 5; k++) { cr.push([cx2, cy2]); cx2 += (R0() - .5) * w * .35; cy2 -= h * (.12 + R0() * .08); }
      L.push({ cx, w, h, P, cr, back, rot: (R0() - .5) * .12, ph: R0() * 6, cae: (R0() - .5) * 2 }); }
    L.sort((a, b) => (b.back ? 1 : 0) - (a.back ? 1 : 0)); mv.L = L; mv.Lh = hh; return L;
  }
  function dibMuro(g, mv, hh, t, st) {
    if (SQok('muro_gpt') && VFX.imgSQ) return dibMuroGPT(g, mv, hh, t, st);   /* g65 · el muro de GPT es la base */
    const L = lajas(mv, hh), y = mv.y, sube = ease(Math.min(1, st.nace / .55)), fin = st.fin, fq = fin >= 0 ? Math.min(1, fin / 1.2) : 0, sh = st.hit > 0 ? Math.sin(t * 70) * 3 * st.hit : 0;
    g.save();
    /* tierra removida y rocas en la base (se quedan un poco después de que se hunde) */
    g.globalAlpha = 1 - fq * .8; g.fillStyle = 'rgba(70,50,34,.85)'; g.beginPath(); g.ellipse(mv.x, y + 2, hh * .78, hh * .13, 0, 0, PI2); g.fill();
    g.fillStyle = 'rgba(110,84,58,.9)'; g.beginPath(); g.ellipse(mv.x, y - 1, hh * .62, hh * .08, 0, Math.PI, PI2); g.fill();
    g.save(); g.beginPath(); g.rect(mv.x - hh * 2, y - hh * 3, hh * 4, hh * 3 + hh * .02); g.clip();   /* lo de abajo del suelo no se ve: sale de la tierra y se hunde en ella */
    for (const s of L) { const dy = hh * 1.9 * (1 - sube) + fq * fq * s.h * (1.05 + s.cae * .15), rot = s.rot + fq * s.cae * .5, a = fq > .75 ? 1 - (fq - .75) / .25 : 1;
      g.save(); g.translate(s.cx + sh + fq * s.cae * hh * .15, y + dy); g.rotate(rot); g.globalAlpha = a;
      const gr = g.createLinearGradient(0, -s.h, 0, 0); gr.addColorStop(0, s.back ? '#8E8072' : '#A89886'); gr.addColorStop(.55, s.back ? '#6A5C50' : '#7E6E5E'); gr.addColorStop(1, '#3E3228'); g.fillStyle = gr;
      g.beginPath(); s.P.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.strokeStyle = '#231A12'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = 'rgba(255,240,220,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s.P[3][0], s.P[3][1]); g.lineTo(s.P[3][0] * .3, -s.h * .35); g.lineTo(s.P[1][0] * .4, -s.h * .05); g.stroke();   /* facetas */
      g.globalCompositeOperation = 'lighter'; const lu = .45 + .35 * Math.sin(t * 2.4 + s.ph) + st.hit * .6; g.strokeStyle = '#FFC85A'; g.lineWidth = 1.6; g.globalAlpha = a * Math.min(1, lu) * (1 - fq * .5);   /* grietas de luz dorada */
      g.beginPath(); s.cr.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); g.globalAlpha = a * .25 * lu; g.lineWidth = 5; g.stroke();
      g.restore(); }
    g.restore();
    /* raíces y piedritas sueltas */
    g.globalAlpha = 1 - fq; g.strokeStyle = '#3A2A1A'; g.lineWidth = 2.5; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const sx = mv.x + (i - 2.5) * hh * .2, d = i < 3 ? -1 : 1; g.beginPath(); g.moveTo(sx, y - hh * .05 * sube); g.quadraticCurveTo(sx + d * hh * .15, y + hh * .02, sx + d * hh * (.28 + (i % 2) * .1), y + hh * .07); g.stroke(); }
    g.fillStyle = '#6E6052'; for (let i = 0; i < 7; i++) { const rx = mv.x + (i - 3) * hh * .2 + Math.sin(i * 3.1) * hh * .05; g.beginPath(); g.ellipse(rx, y + hh * .015, hh * (.05 + (i % 3) * .02), hh * .035, 0, 0, PI2); g.fill(); }
    g.restore();
    if (fin < 0 && sube >= 1) { if (Math.random() < .08) add({ x: mv.x + rnd(-.45, .45) * hh, y: y - hh * rnd(.6, 1.5), vx: rnd(-8, 8), vy: rnd(10, 40), g: 500, vida: rnd(.5, 1), s: rnd(1.5, 3), c: '#7E6E5E', roca: 1, r: rnd(0, 6), rot: rnd(-6, 6) });   /* piedritas que caen */
      if (Math.random() < .05) add({ x: mv.x + rnd(-.6, .6) * hh, y: y - 4, vx: rnd(-14, 14), vy: -rnd(5, 18), vida: rnd(1, 1.8), s: hh * rnd(.08, .14), c: '#8A7660', a: .25, humo: 1 }); }   /* polvo en la base */
    if (fin >= 0 && !mv.cayo) { mv.cayo = 1; API && API.shake(10); for (let i = 0; i < 40; i++) add({ x: mv.x + rnd(-.6, .6) * hh, y: y - hh * rnd(0, 1.3), vx: rnd(-160, 160), vy: -rnd(40, 260), g: 900, vida: rnd(.6, 1.2), s: rnd(3, 8), c: ['#7E6E5E', '#A89886', '#5A4A3C'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-10, 10) });
      for (let i = 0; i < 10; i++) add({ x: mv.x + rnd(-.7, .7) * hh, y: y - rnd(0, .4) * hh, vx: rnd(-40, 40), vy: -rnd(10, 40), vida: rnd(1.2, 2), s: hh * rnd(.2, .35), c: '#8A7660', a: .35, humo: 1 }); }   /* se desmorona */
  }
  function dibMuroGPT(g, mv, hh, t, st) {
    const im = VFX.imgSQ('muro_gpt'), y = mv.y, Hh = hh * 1.5, Ww = Hh * 369 / 266 * .78, sube = ease(Math.min(1, st.nace / .55)), fin = st.fin, fq = fin >= 0 ? Math.min(1, fin / 1.2) : 0, sh = st.hit > 0 ? Math.sin(t * 70) * 3 * st.hit : 0, esp = mv.dir < 0;
    g.save();
    g.globalAlpha = 1 - fq * .7; g.fillStyle = 'rgba(70,50,34,.85)'; g.beginPath(); g.ellipse(mv.x, y + 2, Ww * .6, hh * .13, 0, 0, PI2); g.fill();   /* tierra removida */
    g.save(); g.beginPath(); g.rect(mv.x - Ww, y - Hh * 2, Ww * 2, Hh * 2 + hh * .03); g.clip();
    const N = 5;   /* en lajas: así se puede desmoronar de verdad */
    for (let i = 0; i < N; i++) { const u0 = i / N, sw = im.width / N, dw = Ww / N, cae = (i % 2 ? 1 : -1) * (.4 + (i * 37 % 10) / 20), dy = Hh * 1.2 * (1 - sube) + fq * fq * Hh * (.9 + i * .08), rot = fq * cae * .35, a = fq > .7 ? 1 - (fq - .7) / .3 : 1;
      g.save(); const cx = mv.x - Ww / 2 + dw * (i + .5) + sh + fq * cae * hh * .2; g.translate(cx, y + dy); g.rotate(rot); if (esp) g.scale(-1, 1); g.globalAlpha = a;
      const sx = esp ? im.width - sw * (i + 1) : sw * i; g.drawImage(im, sx, 0, sw, im.height, -dw / 2 - .5, -Hh, dw + 1, Hh);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (.12 + .1 * Math.sin(t * 2.2 + i) + st.hit * .5); g.drawImage(im, sx, 0, sw, im.height, -dw / 2 - .5, -Hh, dw + 1, Hh);   /* las grietas doradas laten */
      g.restore(); }
    g.restore();
    g.globalAlpha = 1 - fq; g.strokeStyle = '#3A2A1A'; g.lineWidth = 2.5; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const sx = mv.x + (i - 2.5) * Ww * .17, d = i < 3 ? -1 : 1; g.beginPath(); g.moveTo(sx, y - hh * .03 * sube); g.quadraticCurveTo(sx + d * hh * .15, y + hh * .02, sx + d * hh * (.28 + (i % 2) * .1), y + hh * .07); g.stroke(); }   /* raíces */
    g.fillStyle = '#6E6052'; for (let i = 0; i < 8; i++) { const rx = mv.x + (i - 3.5) * Ww * .14 + Math.sin(i * 3.1) * hh * .04; g.beginPath(); g.ellipse(rx, y + hh * .015, hh * (.05 + (i % 3) * .02), hh * .035, 0, 0, PI2); g.fill(); }   /* rocas en la base */
    g.restore();
    if (fin < 0 && sube >= 1) { if (Math.random() < .1) add({ x: mv.x + rnd(-.45, .45) * Ww, y: y - Hh * rnd(.4, .95), vx: rnd(-8, 8), vy: rnd(10, 40), g: 500, vida: rnd(.5, 1), s: rnd(1.5, 3), c: '#7E6E5E', roca: 1, r: rnd(0, 6), rot: rnd(-6, 6) });
      if (Math.random() < .06) add({ x: mv.x + rnd(-.6, .6) * Ww, y: y - 4, vx: rnd(-14, 14), vy: -rnd(5, 18), vida: rnd(1, 1.8), s: hh * rnd(.08, .14), c: '#8A7660', a: .25, humo: 1 }); }
    if (fin >= 0 && !mv.cayo) { mv.cayo = 1; if (API) API.shake(12); for (let i = 0; i < 45; i++) add({ x: mv.x + rnd(-.5, .5) * Ww, y: y - Hh * rnd(0, .9), vx: rnd(-160, 160), vy: -rnd(40, 260), g: 900, vida: rnd(.6, 1.2), s: rnd(3, 8), c: ['#7E6E5E', '#A89886', '#5A4A3C'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-10, 10) });
      for (let i = 0; i < 12; i++) add({ x: mv.x + rnd(-.6, .6) * Ww, y: y - rnd(0, .4) * hh, vx: rnd(-40, 40), vy: -rnd(10, 40), vida: rnd(1.2, 2), s: hh * rnd(.2, .35), c: '#8A7660', a: .35, humo: 1 }); }
  }
  function muroNace(api, mv) {   /* sale del suelo con una explosión de tierra, piedras y polvo */
    API = api; const hh = tam(); API.shake(16); API.vib([40, 20, 60]);
    RESTOS.push({ k: 'onda', x: mv.x, y: mv.y, r: hh * 2.2, c: '#C9A57A', t: 0, d: .6 }); RESTOS.push({ k: 'polvo', x: mv.x, y: mv.y, r: hh * 1.3, c: '#B49A80', t: 0, d: 1.2 }); RESTOS.push({ k: 'grietas', x: mv.x, y: mv.y, n: 8, L: hh * 1.1, c: '#FFC85A', t: 0, d: 1.6, s: Math.random() * 6 });
    for (let i = 0; i < 46; i++) add({ x: mv.x + rnd(-.6, .6) * hh, y: mv.y - 4, vx: rnd(-260, 260), vy: -rnd(250, 760), g: 1300, vida: rnd(.7, 1.3), s: rnd(3, 9), c: ['#7E6E5E', '#A89886', '#5A4A3C', '#6A4A2A'][i % 4], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) });
    for (let i = 0; i < 14; i++) add({ x: mv.x + rnd(-.8, .8) * hh, y: mv.y - rnd(0, .3) * hh, vx: rnd(-60, 60), vy: -rnd(20, 70), vida: rnd(1.2, 2.2), s: hh * rnd(.25, .45), c: '#8A7660', a: .4, humo: 1 });
    for (let i = 0; i < 10; i++) add({ x: mv.x + rnd(-.4, .4) * hh, y: mv.y - 6, vx: rnd(-200, 200), vy: -rnd(200, 500), g: 700, vida: rnd(.8, 1.3), s: rnd(4, 7), c: '#8CC850', hoja: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
  }
  function muroGolpe(api, mv, rompe) {   /* lo que choca contra el muro: chispas, polvo y pedacitos de roca */
    API = api; const hh = tam(), x = mv.x - mv.dir * -hh * .0, y = mv.y - hh * .6; API.shake(rompe ? 14 : 6);
    RESTOS.push({ k: 'esfera', x, y, r: hh * .5, c: '#FFC85A', t: 0, d: .3 }); RESTOS.push({ k: 'rayitos', x, y, r: hh * .5, c: '#FFE0A0', t: 0, d: .3 });
    for (let i = 0; i < (rompe ? 30 : 14); i++) add({ x: x - mv.dir * hh * .3 * -1 * 0, y: y + rnd(-.3, .3) * hh, vx: -mv.dir * -1 * rnd(60, 320) * (Math.random() < .5 ? 1 : -1), vy: -rnd(60, 320), g: 1000, vida: rnd(.5, 1), s: rnd(2, 6), c: ['#7E6E5E', '#A89886'][i % 2], roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
    for (let i = 0; i < 12; i++) { const a = rnd(0, PI2), v = rnd(120, 420); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.2, .45), s: rnd(1.2, 2.4), c: i % 2 ? '#FFE0A0' : '#FFFFFF', add: 1, dr: .9 }); }
  }
  /* ====================================================================================
     g65 · pedido de Pablo: el arte de GPT es la base (abejas, colmena, torreta, muro, meteoros, fuego, espada);
     encima, efectos en código para que se mueva y no parezca sticker. Siempre su luciérnaga de la Copa (hoja cpose).
     ==================================================================================== */
  const SQok = n => typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ(n);
  function spr(g, n, i, x, y, w, o) { if (!SQok(n)) return false; o = Object.assign({ ctx: g }, o || {}); if (o.add || (g.globalCompositeOperation === 'lighter')) o.a = (o.a == null ? 1 : o.a) * (.35 + .65 * GLK); return VFX.piezaSQ(n, i, x, y, w, o); }
  function abejaS(g, x, y, w, ang, t, a, i) {   /* abeja de GPT: gira hacia donde vuela, zumba (alas) y brilla */
    if (!SQok('abejas')) return abeja(g, x, y, w * .28, ang, t, a); const izq = Math.cos(ang) < 0, rot = izq ? ang - Math.PI : ang;
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, w * .55, '#FFC21A', .35 * a); g.restore();
    spr(g, 'abejas', i % 5, x, y, w, { esp: izq, rot, a, sy: 1 + Math.sin(t * 70 + i) * .05 });
  }
  /* ---------- Lluvia de meteoros · Cataclismo ígneo ---------- */
  function metPos(j, t) {   /* null si todavía no aparece; trayectoria desde arriba de la pantalla */
    const T = cuerpo(S.b), hh = T.hh, v = j === 5 ? .85 : .5, t1 = S.T[j], t0 = t1 - v; if (t < t0) return null;
    const sd = S.mS[j], ex = T.x + sd.dx * hh, ey = T.pie - hh * .15, sx = ex + sd.sx * hh * 3.2, sy = -hh * (j === 5 ? 2.2 : 1.2), q = Math.min(1, (t - t0) / v), u = q * q * (.4 + .6 * q);
    return { x: sx + (ex - sx) * u, y: sy + (ey - sy) * u, ang: Math.atan2(ey - sy, ex - sx), q, fue: t >= t1, ex, ey };
  }
  HK.meteoros = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:8'; if (ps === 'carga' || ps === 'cast') return 'y:15'; if (ps === 'latigo') return S.T && t > S.T[5] ? 'y:7' : 'y:4'; const q = qDe(t, S.fin, S.pre + S.P); return q < .5 ? 'y:7' : null; },
    paso(dt, t, ps, hh) {
      if (!S.mS) S.mS = [0, 1, 2, 3, 4, 5].map(j => ({ dx: j === 5 ? 0 : [-.55, .5, -.2, .65, .15][j], sx: (cuerpo(S.a).dir > 0 ? -1 : 1) * (j === 5 ? .7 : rnd(.4, 1.1)) }));
      if (ps === 'carga' || ps === 'cast') { const B = cuerpo(S.a); if (Math.random() < dt * 14) add({ x: B.x + rnd(-1, 1) * hh, y: B.pie - 2, vx: rnd(-20, 20), vy: -rnd(60, 160), vida: rnd(.6, 1.1), s: rnd(3, 6), c: Math.random() < .5 ? '#FF9A3A' : '#FFE2A0', llama: 1, add: 1 }); }
      for (let j = 0; j < 6; j++) { const p = metPos(j, t); if (!p || p.fue) continue; const big = j === 5 ? 2.4 : 1 + j * .12;
        for (let i = 0; i < 3; i++) add({ x: p.x + rnd(-8, 8) * big, y: p.y + rnd(-8, 8) * big, vx: -Math.cos(p.ang) * rnd(40, 160), vy: -Math.sin(p.ang) * rnd(40, 160), vida: rnd(.25, .55), s: rnd(3, 7) * big, c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i], llama: 1, add: 1, dr: .95 });   /* estela de fuego */
        if (Math.random() < .5) add({ x: p.x, y: p.y, vx: rnd(-20, 20), vy: rnd(-20, 10), vida: rnd(.6, 1.1), s: hh * .12 * big, c: '#3A2A22', a: .35, humo: 1 }); }
    },
    golpe(j) {
      const p = metPos(j, S.T[j] + .001) || { ex: cuerpo(S.b).x, ey: cuerpo(S.b).pie }, hh = tam(), x = p.ex, piso = cuerpo(S.b).pie, big = j === 5, k = big ? 2.4 : .7 + j * .12;
      RESTOS.push({ k: 'esfera', x, y: piso - hh * .3 * k, r: hh * 1.1 * k, c: '#FF9A3A', t: 0, d: big ? .9 : .5 }); RESTOS.push({ k: 'onda', x, y: piso, r: hh * 2.4 * k, c: '#FF7A2A', t: 0, d: .6 });
      RESTOS.push({ k: 'onda2', x, y: piso - hh * .3, r: hh * 1.5 * k, c: '#FFE2A0', t: 0, d: .4 });
      if (SQok('meteoB2')) RESTOS.push({ k: 'pieza', pz: 'meteoB2', n: 9, x, y: piso + hh * .05, w: hh * (1.6 + j * .3) * (big ? 1.8 : 1), t: 0, d: big ? 1.1 : .8, dir: 1 });
      for (let i = 0; i < (big ? 70 : 18 + j * 4); i++) add({ x: x + rnd(-.4, .4) * hh * k, y: piso - 4, vx: rnd(-320, 320) * k * .6, vy: -rnd(200, 700) * Math.min(1.6, k), g: 1300, vida: rnd(.6, 1.3), s: rnd(3, 8) * Math.min(1.6, k), c: ['#5E4630', '#7A5A3A', '#3A2A22'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) });
      for (let i = 0; i < (big ? 60 : 16); i++) add({ x: x + rnd(-.6, .6) * hh * k, y: piso - rnd(0, .4) * hh, vx: rnd(-90, 90), vy: -rnd(120, 420), vida: rnd(.5, 1.1), s: rnd(4, 10), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1, dr: .97 });
      for (let i = 0; i < (big ? 12 : 4); i++) RESTOS.push({ k: 'polvo1', x: x + rnd(-1.2, 1.2) * hh * k * .6, y: piso - rnd(0, .3) * hh, r: hh * rnd(.35, .8) * Math.min(1.6, k), c: '#3A2A22', t: -rnd(0, .2), d: rnd(1.4, 2.4), vx: rnd(-50, 50) });
      API.shake(big ? 36 : 8 + j * 3); API.cam(0, big ? 26 : 6 + j * 2, big ? .5 : .2); API.vib(big ? [80, 30, 120, 30, 80] : [20 + j * 6]); if (API.stop) API.stop(big ? .18 : .03);
      if (big) { RESTOS.push({ k: 'blanco', t: 0, d: .5, a: .55, c: '#FFD8A0' }); RESTOS.push({ k: 'crater', x, y: piso + ((API.lugar(S.b) || {}).alt || 0), r: hh * 1.6, t: 0, d: 10 });   /* g132 · el piso quemado queda en el piso aunque la pelea sea en el aire */ RESTOS.push({ k: 'rayosR', x, y: piso - hh * .4, n: 20, L: hh * 4, c: '#FFB060', t: 0, d: .7, s: Math.random() * 6 });
        for (let i = 0; i < 4; i++) RESTOS.push({ k: 'pilar', x: x + rnd(-.8, .8) * hh, y: piso, w: hh * rnd(.4, .8), h: hh * rnd(4, 6), c: '#FF9A3A', t: -i * .05, d: 1 });
        if (S.e.lava) RESTOS.push({ k: 'lavaS', x, y: piso + ((API.lugar(S.b) || {}).alt || 0), w: hh * 3, t: -.3, d: 10.3, s: Math.random() * 6 }); }   /* el suelo queda ardiendo 10 s */
      else RESTOS.push({ k: 'grietas', x, y: piso, n: 6, L: hh * (.8 + j * .15), c: '#FF9A3A', t: 0, d: 1.8, s: Math.random() * 6 });
    },
    dib(g, t, ps, hh) {
      if (ps === 'carga' || ps === 'cast') { const B = cuerpo(S.a), q = ps === 'carga' ? qDe(t, S.c.pre[0], S.c.pre[0] + S.c.pre[1]) : 1; g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.y - hh * 1.1, hh * (.4 + q * .8), '#FF9A3A', .6 * q);
        g.strokeStyle = '#FFB060'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.globalAlpha = .5 * q; g.beginPath(); g.ellipse(B.x, B.y - hh * (.9 + i * .3), hh * (.5 + i * .2) * q, hh * .1 * q, 0, t * (2 + i), t * (2 + i) + 5); g.stroke(); } g.globalAlpha = 1; }
      if (!S.T) return;
      for (let j = 0; j < 6; j++) { const p = metPos(j, t); if (!p || p.fue) continue; const big = j === 5, w = hh * (big ? 2.3 : .55 + j * .13);
        g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y, w * (big ? .9 : 1.1), '#FF7A2A', .55); g.restore();
        if (big) { spr(g, 'meteoro1', 0, p.x, p.y, w * 1.25, { rot: p.ang - 2.36, a: .85 }); spr(g, 'meteoro_roca', 0, p.x, p.y, w * .78, { rot: t * 1.6 }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, p.x, p.y, w * .55, '#FFB060', .4); g.strokeStyle = '#FFD08A'; g.lineWidth = 3;
          for (let i = 0; i < 3; i++) { g.globalAlpha = .6; g.beginPath(); g.ellipse(p.x, p.y, w * (.55 + i * .12), w * .14, p.ang + .5, t * 6 + i, t * 6 + i + 4); g.stroke(); } g.restore(); }   /* anillos de fuego alrededor del gigante */
        else if (!spr(g, 'meteoro1', 0, p.x, p.y, w * 1.6, { rot: p.ang - 2.36 })) { glow(g, p.x, p.y, w * .5, '#FFE2A0', 1); }
      }
    }
  };
  function dibLava(g, r, hh) {   /* suelo en llamas (fuego de GPT que respira) + grietas de lava y brasas */
    const a = Math.min(1, r.t / .4) * (r.t > r.d - 1.2 ? Math.max(0, (r.d - r.t) / 1.2) : 1), fl = 1 + .06 * Math.sin(r.t * 9) + .04 * Math.sin(r.t * 23 + 1);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .5; const gr = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.w * .5); gr.addColorStop(0, '#FF7A1A'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.save(); g.translate(r.x, r.y); g.scale(1, .16); g.beginPath(); g.arc(0, 0, r.w * .5, 0, PI2); g.fill(); g.restore();
    /* g69 · ya no es un rectángulo: lava en código (charco que respira y grietas) + 3 fuegos de GPT más chicos, superpuestos, espejados y con su propio parpadeo */
    g.globalCompositeOperation = 'lighter'; g.save(); g.translate(r.x, r.y); g.scale(1, .13); for (const [rr, c, al] of [[.55, '#FF5A12', .5], [.38, '#FF9A2A', .45], [.2, '#FFE2A0', .35]]) { const gr2 = g.createRadialGradient(0, 0, 0, 0, 0, r.w * rr); gr2.addColorStop(0, c); gr2.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr2; g.globalAlpha = a * al * fl; g.beginPath(); g.arc(0, 0, r.w * rr, 0, PI2); g.fill(); } g.restore();
    g.strokeStyle = '#FFB060'; g.lineWidth = 1.6; g.globalAlpha = a * (.5 + .3 * Math.sin(r.t * 4)); for (let i = 0; i < 7; i++) { const an = r.s + i * .9, L = r.w * (.15 + (i % 3) * .1); g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + Math.cos(an) * L * .5, r.y + Math.sin(an) * L * .06); g.lineTo(r.x + Math.cos(an + .2) * L, r.y + Math.sin(an + .2) * L * .1); g.stroke(); }   /* grietas incandescentes */
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) { const ox = (i - 1) * r.w * .26, f2 = 1 + .08 * Math.sin(r.t * (8 + i * 3) + i * 2), w2 = r.w * (i === 1 ? .62 : .48); spr(g, 'fuego_suelo', 0, r.x + ox, r.y + hh * .06, w2, { a: a * (i === 1 ? .9 : .75), sy: f2 * (i === 1 ? .55 : .42), esp: i === 2 }); }
    g.globalCompositeOperation = 'lighter'; spr(g, 'fuego_suelo', 0, r.x, r.y + hh * .06, r.w * .62, { a: a * (.15 + .12 * Math.sin(r.t * 7)), sy: fl * .55, add: 1 });
    if (Math.random() < .7 * a) add({ x: r.x + rnd(-.45, .45) * r.w, y: r.y - rnd(0, .3) * hh, vx: rnd(-20, 20), vy: -rnd(60, 180), vida: rnd(.6, 1.2), s: rnd(1.5, 3), c: Math.random() < .5 ? '#FFB060' : '#FFE2A0', add: 1 });
    if (Math.random() < .25 * a) add({ x: r.x + rnd(-.4, .4) * r.w, y: r.y - hh * .6, vx: rnd(-10, 10), vy: -rnd(20, 50), vida: rnd(1.2, 2), s: hh * rnd(.15, .3), c: '#2A1A14', a: .3, humo: 1 });
  }
  /* ---------- Espada sagrada ---------- */
  function espadaDib(g, x, y, ang, L, a, t) {   /* espada de luz: hoja blanca y dorada que vibra, guarda con alas, gema */
    g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;
    g.globalCompositeOperation = 'lighter'; glow(g, L * .55, 0, L * .55, '#FFE58A', .5); for (let i = 0; i < 2; i++) rayo(g, L * rnd(.2, .9), 0, rnd(0, PI2), L * rnd(.12, .3), 1.2, '#BFE6FF', 4);
    g.globalCompositeOperation = 'source-over'; const gr = g.createLinearGradient(0, -L * .05, 0, L * .05); gr.addColorStop(0, '#FFF6D0'); gr.addColorStop(.5, '#FFFFFF'); gr.addColorStop(1, '#FFD45A'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(L * .12, -L * .045); g.lineTo(L * .92, -L * .028); g.lineTo(L * 1.04, 0); g.lineTo(L * .92, L * .028); g.lineTo(L * .12, L * .045); g.closePath(); g.fill(); g.strokeStyle = '#C8961E'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = '#E8B83B'; g.beginPath(); g.moveTo(L * .12, 0); g.lineTo(L * .07, -L * .17); g.lineTo(L * .14, -L * .06); g.lineTo(L * .14, L * .06); g.lineTo(L * .07, L * .17); g.closePath(); g.fill(); g.stroke();   /* guarda con alas */
    g.fillStyle = '#8A6A3A'; g.fillRect(-L * .1, -L * .025, L * .17, L * .05); g.fillStyle = '#9FE8FF'; g.beginPath(); g.arc(L * .12, 0, L * .03, 0, PI2); g.fill(); g.beginPath(); g.arc(-L * .11, 0, L * .028, 0, PI2); g.fillStyle = '#FFE58A'; g.fill();
    g.restore();
  }
  HK.espada = {
    cuadro(t, ps) { const c = S.c; if (ps === 'prep') return 'y:8'; if (ps === 'carga') return 'y:15'; if (ps === 'cast') return 'y:6'; if (ps === 'apunta') return 'y:8'; if (ps === 'lanza' || ps === 'viaje') return 'y:28';
      const q = qDe(t, S.I, S.pre + S.P); return q < .22 ? 'y:13' : q < .5 ? 'y:27' : q < .65 ? 'y:31' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'prep') { o.x = l.x; o.y = l.y; return; } const T = cuerpo(S.b), ex = T.x - l.dir * hh * .6, d = ex - l.x;
      if (ps === 'carga') o.y -= hh * .1 * eio(qDe(t, S.c.pre[0], S.c.pre[0] + S.c.pre[1]));
      else if (ps === 'cast') o.y -= hh * .1; else if (ps === 'apunta') { o.y -= hh * .05; o.x -= l.dir * hh * .08; }
      else if (ps === 'lanza' || ps === 'viaje') { const q = qDe(t, S.L, S.I); o.x += d * eio(q); o.y -= hh * .05 * (1 - q); o.vuela = 1; }
      else { const q = qDe(t, S.I, S.pre + S.P); o.x += d * (q < .22 ? 1 : 1 - eio((q - .22) / .43)); o.y -= Math.sin(Math.min(1, Math.max(0, (q - .22) / .43)) * Math.PI) * hh * .5; } },
    paso(dt, t, ps, hh) {
      const B = cuerpo(S.a); if (ps === 'carga' && !S.cae) { S.cae = 1; RESTOS.push({ k: 'pilar', x: B.x, y: B.pie, w: hh * .5, h: hh * 7, c: '#FFF0A8', t: 0, d: 1.2 }); }
      if ((ps === 'carga' || ps === 'cast') && Math.random() < dt * 30) { const a = rnd(0, PI2), r = hh * rnd(.8, 1.5); add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r * .5, vx: -Math.sin(a) * r * 3, vy: Math.cos(a) * r * 1.4, vida: .4, s: rnd(1.4, 2.6), c: Math.random() < .5 ? '#FFF0A8' : '#BFE6FF', add: 1, dr: .98 }); }   /* viento que gira */
      if ((ps === 'lanza' || ps === 'viaje') && Math.random() < dt * 60) add({ x: B.x - B.dir * hh * rnd(.2, .8), y: B.y + rnd(-.3, .3) * hh, vx: -B.dir * rnd(200, 500), vy: rnd(-40, 40), vida: rnd(.2, .4), s: rnd(1.4, 2.8), c: '#FFF0A8', add: 1, dr: .9 });
    },
    impacto() {
      const hh = tam(), T0 = cuerpo(S.b), mw = S.e.muro2 && API.muro && API.muro(S.b), T = mw ? { x: mw.x, y: mw.y, pie: mw.y + hh * .6, dir: T0.dir } : T0, chico = S.falla, k = chico ? .5 : 1, d = cuerpo(S.a).dir;
      API.shake(chico ? 10 : 34); API.cam(d * (chico ? 8 : 24), 10, .4); API.vib(chico ? [25] : [70, 30, 110, 30, 70]); if (API.stop && !chico) API.stop(.2);
      RESTOS.push({ k: 'blanco', t: 0, d: chico ? .15 : .3, a: chico ? .2 : .32, c: '#FFF8E0' });
      RESTOS.push({ k: 'corteGPT', x: T.x, y: T.y - hh * .2, w: hh * 3 * k, dir: d, t: 0, d: .75 });   /* el corte gigante (de la imagen de GPT) */
      RESTOS.push({ k: 'pieza', pz: 'esp_boom', n: 1, x: T.x, y: T.pie + hh * .05, w: hh * 3 * k, t: .02, d: 1.1, add: 1, dir: d, a: .7 });
      RESTOS.push({ k: 'esfera', x: T.x, y: T.y, r: hh * .9 * k, c: '#FFE9A0', t: 0, d: .5 }); RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 3.2 * k, c: '#FFE58A', t: 0, d: .7 });
      RESTOS.push({ k: 'grietas', x: T.x, y: T.pie, n: 10, L: hh * 2 * k, c: '#FFE58A', t: 0, d: 2.4, s: Math.random() * 6 }); RESTOS.push({ k: 'rayitos', x: T.x, y: T.y, r: hh * 1.5, c: '#BFE6FF', t: 0, d: .9 });
      for (let i = 0; i < 5; i++) RESTOS.push({ k: 'ondaAlas', x: T.x - d * hh * .2, y: T.y - hh * .1, r: hh * (1.4 + i * .4) * k, c: i % 2 ? '#BFE6FF' : '#FFF0A8', t: -i * .05, d: .5, dir: d });   /* viento del corte */
      for (let i = 0; i < (chico ? 20 : 55); i++) add({ x: T.x + rnd(-.5, .5) * hh, y: T.pie - 4, vx: d * rnd(60, 520), vy: -rnd(200, 800), g: 1200, vida: rnd(.7, 1.4), s: rnd(3, 9), c: ['#6A5A4A', '#8A7660', '#4A3A2A'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) });   /* tierra */
      for (let i = 0; i < (chico ? 25 : 70); i++) { const a = rnd(-1, 1) + (d > 0 ? -.4 : Math.PI + .4), v = rnd(250, 950) * k; add({ x: T.x, y: T.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.4, .9), s: rnd(1.5, 3.5), c: i % 3 ? '#FFE9A0' : '#BFE6FF', add: 1, dr: .94 }); }
    },
    dib(g, t, ps, hh) {
      const c = S.c, B = cuerpo(S.a), M = mano(S.a), L = hh * 1.15;
      if (ps === 'carga') { const q = qDe(t, c.pre[0], c.pre[0] + c.pre[1]); g.globalCompositeOperation = 'lighter'; spr(g, 'esp_carga', 0, B.x, B.y - hh * .7, hh * 3.2, { add: 1, a: Math.min(1, q * 1.6) * .95, esp: B.dir < 0 });   /* el remolino de luz de GPT */
        const sy = -hh * 2 + (B.y - hh * 1.1 + hh * 2) * ease(Math.min(1, q * 1.3)); g.globalCompositeOperation = 'source-over'; espadaDib(g, M.x, sy, -Math.PI / 2, L, 1, t); }   /* la espada baja del cielo a la mano */
      else if (ps === 'cast' || ps === 'apunta') espadaDib(g, M.x, M.y, -Math.PI / 2 + B.dir * (ps === 'cast' ? .35 : 1.1), L, 1, t);
      else if (ps === 'lanza' || ps === 'viaje') { espadaDib(g, M.x - B.dir * hh * .1, M.y, B.dir > 0 ? -.15 : Math.PI + .15, L * 1.1, 1, t); g.globalCompositeOperation = 'lighter'; glow(g, B.x, B.y, hh * 1.2, '#FFE58A', .3); }
      else if (ps === 'final') { const q = qDe(t, S.I, S.pre + S.P); if (q < .5) espadaDib(g, M.x, M.y, (B.dir > 0 ? 0 : Math.PI) + B.dir * (q < .22 ? .6 * (1 - q / .22) - .3 : -.3), L * 1.1, 1 - Math.max(0, (q - .35) / .15), t);
        if (q < .2) { const a = 1 - q / .2; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FFF6D0'; g.lineCap = 'round'; for (const [lw, al] of [[hh * .35, .2], [hh * .14, .5], [hh * .05, 1]]) { g.globalAlpha = a * al; g.lineWidth = lw; g.beginPath(); g.arc(M.x, M.y, hh * 1.1, B.dir > 0 ? -1.2 : Math.PI - .6, B.dir > 0 ? .6 : Math.PI + 1.2); g.stroke(); } g.globalAlpha = 1; } }   /* media luna del corte */
    }
  };
  /* ================= g69 · LLUVIA DE ESTRELLAS · DANZA CELESTIAL (Trascendental) =================
     El lanzamiento (evento 'hech') la eleva y abre el círculo celeste. Desde ahí, el cielo cósmico queda como fondo
     (RESTO 'cieloEst', detrás de las luciérnagas) mientras la pelea sigue. Cada turno suyo llega un evento 'estrellas'
     de la Copa: estrellas que caen desde arriba con trayectoria visible y explotan al tocar (cielo() devuelve los
     momentos de cada golpe para que torneo.js ponga el número justo cuando pega). El último es 'novaC': las estrellas
     convergen en un núcleo y estalla la Nova celestial; el cielo se apaga y no queda nada. */
  const EST_C = ['#FFE58A', '#7FE8FF', '#C9A8FF', '#FFFFFF', '#FFB8F0'];
  function estrellaC(g, x, y, r, col, rot, a) {   /* estrella de 5 puntas que brilla (cualquier color) */
    if (r <= .5 || a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
    glow(g, x, y, r * 3.4, col, .42 * a); glow(g, x, y, r * 1.5, '#FFFFFF', .5 * a);
    g.translate(x, y); g.rotate(rot); g.globalAlpha = cl(a, 0, 1); g.fillStyle = '#FFFFFF'; g.beginPath();
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .44 : r, an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = Math.max(1, r * .2); g.lineJoin = 'round'; g.stroke(); g.restore(); }
  function destello(g, x, y, r, col, a) {   /* brillo en cruz */
    if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 1.6, col, .55 * a); g.globalAlpha = cl(a, 0, 1); g.strokeStyle = '#FFFFFF'; g.lineCap = 'round';
    for (const [w, L] of [[r * .22, r * 2.1], [r * .09, r * 3.4]]) { g.lineWidth = Math.max(1, w); g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L * .75); g.lineTo(x, y + L * .75); g.stroke(); }
    g.restore(); }
  function cieloAbre(id, dim) {   /* el cielo cósmico (o el infierno): uno solo a la vez; si había otra dimensión abierta, se cierra */
    dim = dim || 1; let ya = null; for (const r of RESTOS) if (r.k === 'cieloEst' && r.fin < 0) { if (r.a === id && r.dim === dim) ya = r; else r.fin = r.t; } if (ya) return ya;
    const st = [], cons = [];
    for (let i = 0; i < 90; i++) st.push({ x: Math.random(), y: Math.random() * .66, r: rnd(.5, 1.9), w: rnd(.8, 3.5), ph: rnd(0, 6) });
    for (const [cx, cy, t0] of [[.17, .14, .6], [.8, .1, 1.4], [.5, .3, 2.2], [.3, .42, 3.4], [.72, .38, 4.6]]) { const p = []; let x = cx, y = cy; for (let i = 0; i < 5; i++) { p.push([x, y]); x += rnd(-.06, .07); y += rnd(-.05, .05); } cons.push({ p, t0 }); }
    const r = { k: 'cieloEst', bg: 1, a: id, dim, t: 0, d: 1e9, fin: -1, st, cons }; RESTOS.push(r); return r; }
  function dibFondoR(g, W, H, r) { if (r.k === 'cieloEst') dibCielo(g, W, H, r); else if (r.k === 'agjV') dibAgujero(g, W, H, r); }
  /* g73 · DIMENSIÓN ESTELAR: el escenario de GPT reemplaza a la arena. Se abre en un círculo que crece desde ella (borde de luz) y se cierra al final.
     Vida en código: estrellas que titilan, la galaxia y la nebulosa que respiran, luces que recorren el círculo mágico del piso, brillos en los cristales
     y la lluvia de estrellas de GPT a lo lejos. El piso de la imagen queda alineado con los pies de las luciérnagas. */
  function dibCieloGPT(g, W, H, r, B, piso, hh) {
    const im = VFX.imgSQ('est_fondo'), t = r.t, iw = 1600, ih = 900, sc = Math.max(W / iw, H / ih) * 1.05, dw = iw * sc, dh = ih * sc;
    const dy = cl(piso - .74 * dh, H - dh, 0), dx = (W - dw) / 2 + Math.sin(t * .08) * W * .012, X = u => dx + u * dw, Y = v => dy + v * dh;
    const abre = ease(Math.min(1, t / 1.3)), cierra = r.fin >= 0 ? ease(Math.min(1, (r.t - r.fin) / 1.1)) : 0, Rm = Math.hypot(W, H) * 1.1, R = Math.max(0, Rm * abre * (1 - cierra));
    if (R <= 1) { if (r.fin >= 0 && cierra >= 1) r.d = 0; return; }
    g.save(); g.beginPath(); g.arc(B.x, B.y, R, 0, PI2); g.clip(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(im, dx, dy, dw, dh);
    g.globalCompositeOperation = 'lighter';
    glow(g, X(.27), Y(.27), dw * .16, '#8A4AE0', .14 + .06 * Math.sin(t * .9));   /* la nebulosa respira */
    glow(g, X(.765), Y(.19), dw * .07, '#FFC870', .22 + .12 * Math.sin(t * 1.3));   /* la galaxia late */
    if (!r.tw) { r.tw = []; for (let i = 0; i < 46; i++) r.tw.push({ u: Math.random(), v: Math.random() * .55, s: rnd(.6, 1.6), w: rnd(1.5, 4), ph: rnd(0, 6), c: ['#FFFFFF', '#BFE6FF', '#FFE9A0', '#D8B8FF'][i % 4] }); }
    for (const o of r.tw) { const a = Math.pow(Math.max(0, Math.sin(t * o.w + o.ph)), 3); if (a < .05) continue; const x = X(o.u), y = Y(o.v), L = hh * .09 * o.s;
      g.globalAlpha = a; g.strokeStyle = o.c; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L); g.lineTo(x, y + L); g.stroke(); glow(g, x, y, L * .8, o.c, a * .8); }   /* destellos de estrellas */
    const cx = X(.5), cy = Y(.725), rx = dw * .283, ry = dh * .095;
    for (let i = 0; i < 8; i++) { const an = t * .55 + i / 8 * PI2, x = cx + Math.cos(an) * rx, y = cy + Math.sin(an) * ry; glow(g, x, y, hh * .16, i % 2 ? '#FFE9A0' : '#9FE8FF', .55 + .25 * Math.sin(t * 5 + i)); }   /* luces que recorren el círculo del piso */
    glow(g, cx, cy, hh * .5, '#FFE9A0', .18 + .1 * Math.sin(t * 2.4));
    for (const [u, v] of [[.06, .5], [.17, .55], [.8, .53], [.93, .48], [.21, .6], [.75, .6]]) { const a = Math.pow(Math.max(0, Math.sin(t * 1.7 + u * 40)), 6); if (a > .05) { glow(g, X(u), Y(v), hh * .22, '#BFE6FF', a * .8); } }   /* brillos en los cristales */
    r.dec = r.dec || []; if (r.t - (r.decT || 0) > .3 && r.dec.length < 6) { r.decT = r.t; r.dec.push({ x: Math.random() * W * 1.1, t0: r.t, v: rnd(.55, .9), s: rnd(.5, .9), i: (Math.random() * 4) | 0 }); }
    r.dec = r.dec.filter(o => r.t - o.t0 < 1.4);
    for (const o of r.dec) { const u = (r.t - o.t0) / 1.4, x = o.x - u * W * .18, y = -H * .05 + u * H * .45 * o.v; spr(g, 'est_cae', o.i, x, y, hh * o.s * .85, { add: 1, a: Math.sin(u * Math.PI) * .6, rot: Math.atan2(H * .45 * o.v, -W * .18) - 1.16 }); }   /* lluvia de estrellas a lo lejos */
    g.restore();
    if (abre < 1 || cierra > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [lw, a, c] of [[hh * .5, .18, '#7FE8FF'], [hh * .16, .55, '#FFE9A0'], [hh * .05, 1, '#FFFFFF']]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(B.x, B.y, R, 0, PI2); g.stroke(); } g.restore(); }   /* el borde del portal */
  }
  /* g74 · ENTRADA AL INFIERNO: el escenario volcánico de GPT reemplaza a la arena; se abre con un borde de fuego desde el portal.
     Vida en código: la lava de las grietas y del círculo late, los volcanes brillan, brasas y ceniza suben todo el tiempo, y a lo lejos caen meteoritos que revientan en el horizonte. */
  function dibInfierno(g, W, H, r, B, piso, hh) {
    const im = typeof VFX !== 'undefined' && VFX.imgSQ ? VFX.imgSQ('inf_fondo') : null, t = r.t;
    const abre = ease(Math.min(1, t / 1.2)), cierra = r.fin >= 0 ? ease(Math.min(1, (r.t - r.fin) / 1.1)) : 0, R = Math.max(0, Math.hypot(W, H) * 1.1 * abre * (1 - cierra));
    if (r.fin >= 0 && cierra >= 1) { r.d = 0; return; } if (R <= 1) return;
    const ox = r.px != null ? r.px : B.x, oy = r.py != null ? r.py : B.y;
    g.save(); g.beginPath(); g.arc(ox, oy, R, 0, PI2); g.clip();
    if (!im) { g.fillStyle = '#2A0804'; g.fillRect(0, 0, W, H); g.restore(); return; }
    const iw = 1600, ih = 900, sc = Math.max(W / iw, H / ih) * 1.05, dw = iw * sc, dh = ih * sc, dy = cl(piso - .74 * dh, H - dh, 0), dx = (W - dw) / 2 + Math.sin(t * .06) * W * .01, X = u => dx + u * dw, Y = v => dy + v * dh;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(im, dx, dy, dw, dh);
    g.globalCompositeOperation = 'lighter';
    for (const [u, v, rr] of [[.29, .28, .07], [.73, .37, .05]]) glow(g, X(u), Y(v), dw * rr, '#FF7A1A', .25 + .2 * Math.abs(Math.sin(t * 1.4 + u * 9)));   /* los volcanes laten */
    glow(g, X(.5), Y(.735), dw * .2, '#FF5A14', .16 + .12 * Math.sin(t * 2.2));   /* el círculo de runas respira */
    for (let i = 0; i < 9; i++) { const an = -t * .4 + i / 9 * PI2; glow(g, X(.5) + Math.cos(an) * dw * .28, Y(.735) + Math.sin(an) * dh * .09, hh * .14, '#FFB040', .5 + .3 * Math.sin(t * 6 + i)); }
    for (const [u, v] of [[.08, .55], [.13, .52], [.94, .5], [.83, .5], [.23, .72], [.7, .84], [.4, .9], [.88, .78]]) glow(g, X(u), Y(v), hh * .3, '#FF6A1A', .25 + .25 * Math.abs(Math.sin(t * 2.6 + u * 30)));   /* lava que fluye */
    if (Math.random() < .5) add({ x: rnd(0, W), y: piso + rnd(-10, 40), vx: rnd(-30, 30), vy: -rnd(40, 140), vida: rnd(1.2, 2.4), s: rnd(1.2, 2.6), c: Math.random() < .7 ? '#FFB040' : '#FF5A14', add: 1, dr: .99 });   /* brasas que suben */
    if (Math.random() < .12) add({ x: rnd(0, W), y: piso - rnd(0, H * .4), vx: rnd(10, 40), vy: rnd(10, 30), vida: rnd(2, 3), s: rnd(1, 2), c: '#8A7A74', add: 0, dr: 1 });   /* ceniza que cae */
    r.dec = r.dec || []; if (r.t - (r.decT || 0) > .45 && r.dec.length < 4) { r.decT = r.t; r.dec.push({ x: Math.random() * W * 1.1, t0: r.t, v: rnd(.5, .8), s: rnd(.4, .7), n: Math.random() < .5 ? 'inf_met1' : 'inf_met2' }); }
    r.dec = r.dec.filter(o => r.t - o.t0 < 1.2);
    for (const o of r.dec) { const u = (r.t - o.t0) / 1.2, x = o.x - u * W * .2, y = -H * .05 + u * (Y(.6) + H * .05) * o.v, a = u < .85 ? 1 : 1 - (u - .85) / .15; spr(g, o.n, 0, x, y, hh * o.s, { add: 1, a: a * .75, esp: true, rot: Math.atan2(Y(.6) * o.v, -W * .2) - Math.PI + .72 }); if (u > .97 && !o.b) { o.b = 1; glow(g, x, y, hh * .6, '#FFB040', .7); } }   /* meteoritos que caen a lo lejos */
    g.restore();
    if (abre < 1 || cierra > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [lw, a, c] of [[hh * .6, .25, '#FF5A14'], [hh * .2, .6, '#FFB040'], [hh * .06, 1, '#FFF1C0']]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(ox, oy, R, 0, PI2); g.stroke(); } g.restore(); }   /* el borde de fuego que se abre */
  }
  function dibCielo(g, W, H, r) {
    if (API && API.vivo && !API.vivo(r.a) && r.fin < 0) r.fin = r.t;   /* si ella cae, el cielo se va */
    let A = Math.min(1, r.t / 1.8); if (r.fin >= 0) { const f = (r.t - r.fin) / 2.2; if (f >= 1) { r.d = 0; return; } A *= 1 - f; }
    if (A <= 0) return; const t = r.t, hh = tam(), B = cuerpo(r.a), piso = B.pie;
    if (r.dim === 'inf') return dibInfierno(g, W, H, r, B, piso, hh);   /* g74 */
    if (typeof VFX !== 'undefined' && VFX.imgSQ && VFX.imgSQ('est_fondo')) return dibCieloGPT(g, W, H, r, B, piso, hh);   /* g73 · el escenario estelar de GPT */
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(4,2,22,.93)'); gr.addColorStop(.5, 'rgba(16,9,52,.84)'); gr.addColorStop(.78, 'rgba(24,13,66,.6)'); gr.addColorStop(1, 'rgba(10,6,30,.48)');
    g.globalAlpha = A; g.fillStyle = gr; g.fillRect(-60, -60, W + 120, H + 120);
    g.globalCompositeOperation = 'lighter';
    /* g72 · sin manchas borrosas: cielo nítido; lluvia de estrellas de GPT a lo lejos (caen y se apagan en el horizonte, sin tocar a nadie) */
    r.dec = r.dec || []; if (r.t - (r.decT || 0) > .35 && r.dec.length < 6) { r.decT = r.t; r.dec.push({ x: Math.random() * W * 1.1, t0: r.t, v: rnd(.55, .9), s: rnd(.5, .9), i: (Math.random() * 4) | 0 }); }
    r.dec = r.dec.filter(o => r.t - o.t0 < 1.4);
    for (const o of r.dec) { const u = (r.t - o.t0) / 1.4, x = o.x - u * W * .18, y = -H * .05 + u * H * .5 * o.v, al = A * Math.sin(u * Math.PI) * .75; spr(g, 'est_cae', o.i, x, y, tam() * o.s * 1.4, { add: 1, a: al, rot: Math.atan2(H * .5 * o.v, -W * .18) - 1.16 }); }
    spr(g, 'est_circulo', 0, W * .5, H * .06, W * .52, { add: 1, a: .26 * A * (.8 + .2 * Math.sin(t * 2)) });   /* el portal de donde caen */
    g.fillStyle = '#FFFFFF';
    for (const s of r.st) { g.globalAlpha = A * (.3 + .7 * Math.abs(Math.sin(t * s.w + s.ph))); g.beginPath(); g.arc(s.x * W, s.y * H, s.r, 0, PI2); g.fill(); }
    g.lineWidth = 1.2; g.strokeStyle = '#BFE6FF';
    for (const C of r.cons) { const k = cl((t - C.t0) / 2.4, 0, 1); if (k <= 0) continue; const n = C.p.length, m = k * (n - 1);
      g.globalAlpha = .42 * A; g.beginPath(); g.moveTo(C.p[0][0] * W, C.p[0][1] * H);
      for (let i = 1; i < n; i++) { if (i - 1 >= m) break; const f = Math.min(1, m - (i - 1)), a0 = C.p[i - 1], a1 = C.p[i]; g.lineTo((a0[0] + (a1[0] - a0[0]) * f) * W, (a0[1] + (a1[1] - a0[1]) * f) * H); }
      g.stroke(); for (let i = 0; i < n; i++) if (i <= m + .01) glow(g, C.p[i][0] * W, C.p[i][1] * H, 6 + 2 * Math.sin(t * 3 + i), '#CFF6FF', A * .95); }
    /* el suelo cósmico: anillos que giran y rayos de constelación sobre el piso */
    const cx = W * .5, fy = piso + hh * .02;   /* el piso: el círculo estelar de GPT (respira y titila) */
    spr(g, 'est_piso2', 0, cx, fy + hh * .05, W * 1.3 * (1 + .012 * Math.sin(t * 1.1)), { add: 1, sy: .55, a: A * (.6 + .1 * Math.sin(t * 1.7)) });   /* g72 · dos círculos estelares de GPT, uno dentro del otro */
    spr(g, 'est_piso', 0, cx, fy, W * .82 * (1 + .015 * Math.sin(t * 1.3 + 1)), { add: 1, sy: .62, a: A * (.75 + .15 * Math.sin(t * 2.1)) });
    for (let i = 0; i < 6; i++) { const an = t * .5 + i / 6 * PI2, R0 = W * .38; glow(g, cx + Math.cos(an) * R0, fy + Math.sin(an) * R0 * .14, hh * .12, '#FFF1B8', A * (.35 + .3 * Math.sin(t * 4 + i))); }   /* luces que recorren el círculo */
    g.globalAlpha = 1;
  }
  function estPos(r, t) {   /* dónde va la estrella que cae (acelera al bajar) */
    const q = cl(t / r.fall, 0, 1), u = q * (.45 + .55 * q); return { x: r.x0 + (r.x1 - r.x0) * u, y: r.y0 + (r.y1 - r.y0) * u, q, ang: Math.atan2(r.y1 - r.y0, r.x1 - r.x0) }; }
  function dibEstCae(g, r, hh) {
    if (r.t < 0 || r.boom) return; const p = estPos(r, r.t), L = r.sz * (r.gig ? 5 : 8) * (.5 + p.q * .7), ca = Math.cos(p.ang), sa = Math.sin(p.ang);
    g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(p.x - ca * L, p.y - sa * L, p.x, p.y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.7, r.col); gr.addColorStop(1, '#FFFFFF');
    g.strokeStyle = gr; g.lineCap = 'round'; if (r.gig || !SQok('est_cae')) for (const [w, a] of [[r.sz * 1.3, .22], [r.sz * .55, .55], [r.sz * .18, 1]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(p.x - ca * L, p.y - sa * L); g.lineTo(p.x, p.y); g.stroke(); }
    g.globalAlpha = 1;
    if (r.inf && SQok('inf_met1')) { const n = r.gig ? 'inf_met1' : (r.rot * 10 | 0) % 2 ? 'inf_met1' : 'inf_met2', izq = ca < 0; glow(g, p.x, p.y, r.sz * 3, '#FF6A1A', .5); spr(g, n, 0, p.x, p.y, r.sz * (r.gig ? 7.5 : 6.5), { add: 1, esp: izq, rot: izq ? p.ang - Math.PI + .72 : p.ang - .72 }); return; }   /* g74 · meteorito de GPT, girado según su caída */
    if (r.gig && SQok('est_fugaz')) { const izq = ca < 0; spr(g, 'est_fugaz', 0, p.x, p.y, r.sz * 9, { add: 1, esp: izq, rot: izq ? p.ang + Math.PI - .3 : p.ang + .3, a: .95 }); glow(g, p.x, p.y, r.sz * 2.4, '#FFF1B8', .6); }
    else if (SQok('est_cae')) { glow(g, p.x, p.y, r.sz * 2.6, r.col, .45); spr(g, 'est_cae', ((r.rot * 10) | 0) % 4, p.x, p.y, r.sz * 7.5, { add: 1, rot: p.ang - 1.16 }); }   /* g71 · estrellas de GPT, orientadas a su caída */
    else estrellaC(g, p.x, p.y, r.sz, r.col, r.rot + r.t * 7, 1);
  }
  function dibEstTri(g, r, q) {   /* tres estrellas que caen juntas: se unen en un triángulo de luz */
    const P = r.L.filter(x => !x.boom && x.t >= 0).map(x => estPos(x, x.t)); if (P.length < 3) return;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FFF1B8'; g.lineJoin = 'round';
    for (const [w, a] of [[9, .18], [3.5, .5], [1.4, 1]]) { g.globalAlpha = a * Math.min(1, q * 2.5); g.lineWidth = w; g.beginPath(); g.moveTo(P[0].x, P[0].y); g.lineTo(P[1].x, P[1].y); g.lineTo(P[2].x, P[2].y); g.closePath(); g.stroke(); }
    g.globalAlpha = 1; }
  function estBoom(r) {   /* la estrella pega: explosión, onda en el piso, chispas y esquirlas */
    if (r.inf) return infBoom(r);
    const hh = tam(), k = r.gig ? 2.1 : r.cr ? 1.35 : 1, x = r.x1, y = r.y1, T = cuerpo(r.tid), piso = T.pie;
    API.shake(r.gig ? 24 : r.cr ? 13 : 7); if (r.gig) { API.vib([45, 30, 80]); RESTOS.push({ k: 'blanco', t: 0, d: .2, a: .12, c: '#FFF6D8' }); }
    RESTOS.push({ k: 'esfera', x, y, r: hh * .5 * k, c: r.col, t: 0, d: .4 });
    RESTOS.push({ k: 'estFlash', x, y, r: hh * .2 * k, c: r.col, t: 0, d: .4, a: .8 });
    RESTOS.push({ k: 'onda', x, y: piso, r: hh * 1.7 * k, c: r.col, t: 0, d: .6 });
    if (r.gig || r.cr) RESTOS.push({ k: 'onda', x, y: piso, r: hh * 2.3 * k, c: '#BFF4FF', t: -.08, d: .65 });
    if (r.gig) { RESTOS.push({ k: 'grietas', x, y: piso, n: 9, L: hh * 1.7, c: '#7FE8FF', t: 0, d: 1.8, s: Math.random() * 6 }); RESTOS.push({ k: 'pilar', x, y: piso, w: hh * .55, h: hh * 5, c: '#FFF1B8', t: 0, d: .7 }); }
    for (let i = 0; i < (r.gig ? 44 : 20); i++) { const a = rnd(0, PI2), v = rnd(140, 600) * (r.gig ? 1.4 : 1); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 650, vida: rnd(.4, .9), s: rnd(1.4, 3.2), c: i % 3 ? r.col : '#FFFFFF', add: 1, dr: .95 }); }
    for (let i = 0; i < (r.gig ? 14 : 5); i++) { const a = rnd(-Math.PI, 0), v = rnd(200, 520); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, vida: rnd(.6, 1.1), s: rnd(3, 6), c: i % 2 ? '#BFF4FF' : '#FFE58A', frag: 1, add: 1, r: rnd(0, 6), rot: rnd(-10, 10) }); }   /* esquirlas de estrella */
  }
  function infBoom(r) {   /* g74 · el meteorito pega: explosión de GPT, cráter de lava que queda un rato, rocas, brasas y humo */
    const hh = tam(), k = r.gig ? 1.8 : r.cr ? 1.3 : 1, x = r.x1, T = cuerpo(r.tid), piso = T.pie;
    API.shake(r.gig ? 26 : r.cr ? 15 : 9); if (r.gig) API.vib([50, 30, 90]);
    RESTOS.push({ k: 'pieza', pz: 'inf_boom', n: 1, x, y: piso + hh * .05, w: hh * 2.4 * k, t: 0, d: .8, add: 1, a: .95 });
    RESTOS.push({ k: 'pieza', pz: 'inf_crater', n: 1, x, y: piso + hh * .02, w: hh * 2 * k, t: -.05, d: 2.6, add: 1, a: .8 });
    RESTOS.push({ k: 'onda', x, y: piso, r: hh * 1.8 * k, c: '#FF7A2A', t: 0, d: .6 });
    if (typeof SENSA !== 'undefined') SENSA.golpe(x, r.y1, 'fuego', r.gig ? 1 : .6, Math.sign(r.x1 - r.x0) || 1, { piso, crit: r.cr });
    for (let i = 0; i < (r.gig ? 22 : 10); i++) add({ x: x + rnd(-.4, .4) * hh, y: piso - 4, vx: rnd(-1, 1) * 420, vy: -rnd(220, 620), g: 1300, vida: rnd(.6, 1.1), s: rnd(3, 7) * k, c: ['#3A2A22', '#5A3A2A', '#2A1A14'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
    for (let i = 0; i < 4; i++) add({ x: x + rnd(-.5, .5) * hh, y: piso - rnd(0, .3) * hh, vx: rnd(-50, 50), vy: -rnd(30, 80), vida: rnd(1, 1.6), s: rnd(16, 26) * k, c: 'rgba(60,40,36,.55)', humo: 1, a: .55 }); }
  function triBoom(r) {   /* la explosión combinada del triángulo, en el centro */
    const hh = tam(), x = (r.L[0].x1 + r.L[1].x1 + r.L[2].x1) / 3, y = (r.L[0].y1 + r.L[1].y1 + r.L[2].y1) / 3, T = cuerpo(r.L[0].tid);
    API.shake(20); API.vib([40, 30, 60]); if (API.num) API.num(r.L[0].tid, r.L[0].inf ? '¡Tríada de fuego!' : '¡Tríada estelar!', r.L[0].inf ? '#FFB060' : '#FFF1B8', true);
    RESTOS.push({ k: 'esfera', x, y, r: hh * 1.05, c: '#FFF1B8', t: 0, d: .5 }); RESTOS.push({ k: 'estFlash', x, y, r: hh * .32, c: '#7FE8FF', t: 0, d: .55, a: .85 });
    for (let i = 0; i < 3; i++) RESTOS.push({ k: 'onda', x, y: T.pie, r: hh * (1.9 + i * .7), c: ['#BFF4FF', '#FFE58A', '#C9A8FF'][i], t: -i * .07, d: .75 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI2; add({ x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 - 60, g: 200, vida: .7, s: hh * .07, c: '#FFF1B8', frag: 1, add: 1, r: a, rot: 6 }); }
  }
  function pasoCielo(dt) {
    for (const r of RESTOS) {
      if (r.k === 'estCae' && r.t >= 0 && !r.boom) { if (r.t >= r.fall) { r.boom = 1; r.d = r.t + .01; if (API) { if (r.deco) RESTOS.push({ k: 'estFlash', x: r.x1, y: r.y1, r: tam() * .16, c: r.col, t: 0, d: .25 }); else estBoom(r); } }
        else if (Math.random() < dt * (r.gig ? 70 : 34)) { const p = estPos(r, r.t); add({ x: p.x + rnd(-3, 3), y: p.y + rnd(-3, 3), vx: rnd(-30, 30), vy: rnd(-30, 30), vida: rnd(.25, .5), s: rnd(1, 2.4), c: Math.random() < .5 ? r.col : '#FFFFFF', add: 1, dr: .9 }); } }   /* polvo de la estela */
      if (r.k === 'estTri' && !r.boom && r.t >= r.d - .03) { r.boom = 1; if (API) triBoom(r); }
      if (r.k === 'novaCel') pasoNova(r, dt);
    }
  }
  /* ---------- el final: las estrellas convergen y estalla la NOVA CELESTIAL ---------- */
  function pasoNova(r, dt) {
    if (!API) return; const hh = tam();
    if (r.inf && r.t < r.tC) { const q = r.t / r.tC, piso = cuerpo(r.b).pie; API.shake(3 + q * 9); if (Math.random() < dt * (40 + q * 140)) add({ x: rnd(0, VW), y: piso - rnd(0, 10), vx: rnd(-30, 30), vy: -rnd(120, 420) * (1 + q), vida: rnd(.4, .8), s: rnd(3, 8), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][(Math.random() * 3) | 0], llama: 1, add: 1 }); return; }   /* g74 · el infierno ruge antes de la erupción */
    if (r.t < r.tC) { const q = r.t / r.tC;
      if (Math.random() < dt * (30 + q * 110)) { const lado = (Math.random() * 4) | 0, ex = lado === 0 ? -20 : lado === 1 ? VW + 20 : rnd(0, VW), ey = lado < 2 ? rnd(0, VH * .8) : -20, T = rnd(.35, .6);
        add({ x: ex, y: ey, vx: (r.x - ex) / T, vy: (r.y - ey) / T, vida: T, s: rnd(1.6, 3.4) * (1 + q), c: EST_C[(Math.random() * 5) | 0], add: 1 }); }   /* polvo de estrellas que entra al núcleo */
      if (r.t - (r.uS || 0) > .2) { r.uS = r.t; const an = rnd(0, PI2), d0 = VW * rnd(.45, .7), x0 = r.x + Math.cos(an) * d0, y0 = Math.min(r.y + Math.sin(an) * d0 * .6, VH * .8);
        RESTOS.push({ k: 'estCae', x0, y0, x1: r.x, y1: r.y, t: 0, d: .5, fall: .45, sz: hh * rnd(.1, .2), col: EST_C[(Math.random() * 5) | 0], gig: false, cr: false, tid: r.a, rot: rnd(0, 6), deco: 1 }); }   /* estrellas que vuelan al núcleo */
      if (q > .5) API.shake(3 + q * 6);
      return; }
    if (r.boom) return; r.boom = 1;
    if (r.inf) return infErupcion(r);
    const piso = cuerpo(r.b).pie;
    API.shake(46); API.vib([90, 40, 140, 40, 220]); if (API.stop) API.stop(.28);
    RESTOS.push({ k: 'blanco', t: 0, d: .6, a: .55, c: '#FFFFFF' });
    RESTOS.push({ k: 'novaSpr', x: r.x, y: r.y, t: 0, d: 2.3 });
    RESTOS.push({ k: 'pilar', x: r.x, y: piso + hh * .1, w: VW * .08, h: VH * 2.2, c: '#FFF6D8', t: 0, d: 1.7 });
    RESTOS.push({ k: 'pilar', x: r.x, y: piso + hh * .1, w: VW * .06, h: VH * 2.2, c: '#7FE8FF', t: .05, d: 1.5 });
    RESTOS.push({ k: 'pilar', x: r.x, y: piso + hh * .1, w: VW * .14, h: VH * 2.2, c: '#C9A8FF', t: .02, d: 1.4 });
    for (let i = 0; i < 5; i++) RESTOS.push({ k: 'onda', x: r.x, y: piso, r: VW * (.55 + i * .17), c: ['#FFFFFF', '#FFE58A', '#7FE8FF', '#C9A8FF', '#FFFFFF'][i], t: -i * .08, d: 1.25 });
    RESTOS.push({ k: 'onda2', x: r.x, y: r.y, r: VW * .9, c: '#FFFFFF', t: 0, d: .9 });
    RESTOS.push({ k: 'grietas', x: r.x, y: piso, n: 18, L: VW * .46, c: '#BFF4FF', t: 0, d: 3.2, s: Math.random() * 6 });
    RESTOS.push({ k: 'grietas', x: r.tx, y: piso, n: 10, L: hh * 2.2, c: '#FFE58A', t: 0, d: 2.6, s: Math.random() * 6 });
    RESTOS.push({ k: 'esfera', x: r.tx, y: r.ty, r: hh * 2.2, c: '#FFF1B8', t: 0, d: .8 }); RESTOS.push({ k: 'rayitos', x: r.tx, y: r.ty, r: hh * 2.4, c: '#BFF4FF', t: 0, d: 1 });
    for (let i = 0; i < 150; i++) { const a = rnd(0, PI2), v = rnd(300, 1400); add({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75, g: 260, vida: rnd(.6, 1.5), s: rnd(2, 6), c: EST_C[i % 5], frag: i % 3 === 0 ? 1 : 0, add: 1, r: rnd(0, 6), rot: rnd(-12, 12), dr: .97 }); }   /* esquirlas por todo el mapa */
    for (let i = 0; i < 40; i++) add({ x: rnd(0, VW), y: piso + rnd(-4, 8), vx: rnd(-30, 30), vy: -rnd(120, 420), vida: rnd(.6, 1.3), s: rnd(1.5, 3), c: i % 2 ? '#BFF4FF' : '#FFE58A', add: 1 });   /* el piso suelta chispas */
    for (const c of RESTOS) if (c.k === 'cieloEst' && c.a === r.a && c.fin < 0) c.fin = c.t + .6;   /* después de la Nova, el cielo vuelve a la normalidad */
  }
  function infErupcion(r) {   /* g74 · el final del infierno: el suelo revienta en una erupción que arrasa el mapa */
    const hh = tam(), piso = cuerpo(r.b).pie;
    API.shake(46); API.vib([90, 40, 140, 40, 220]); if (API.stop) API.stop(.25);
    RESTOS.push({ k: 'blanco', t: 0, d: .55, a: .45, c: '#FFB060' });
    for (let i = 0; i < 7; i++) { const x = VW * (.08 + i * .14) + rnd(-20, 20); RESTOS.push({ k: 'pieza', pz: 'inf_boom', n: 1, x, y: piso + hh * .06, w: hh * rnd(2.4, 3.6), t: -i * .07 * (i % 2 ? 1 : .5), d: 1.1, add: 1, a: .95 }); RESTOS.push({ k: 'pieza', pz: 'inf_crater', n: 1, x, y: piso, w: hh * 2.4, t: -i * .05, d: 3, add: 1, a: .8 }); }
    RESTOS.push({ k: 'pieza', pz: 'inf_boom', n: 1, x: r.tx, y: piso + hh * .1, w: hh * 5, t: 0, d: 1.3, add: 1, a: 1 });
    RESTOS.push({ k: 'pilar', x: r.tx, y: piso + hh * .1, w: VW * .12, h: VH * 2.2, c: '#FF8A2A', t: 0, d: 1.5 }); RESTOS.push({ k: 'pilar', x: r.tx, y: piso + hh * .1, w: VW * .05, h: VH * 2.2, c: '#FFE2A0', t: .04, d: 1.3 });
    for (let i = 0; i < 4; i++) RESTOS.push({ k: 'onda', x: r.tx, y: piso, r: VW * (.5 + i * .2), c: ['#FFE2A0', '#FF8A2A', '#FF5A14', '#FFB040'][i], t: -i * .08, d: 1.2 });
    RESTOS.push({ k: 'grietas', x: r.tx, y: piso, n: 18, L: VW * .45, c: '#FF7A2A', t: 0, d: 3.2, s: Math.random() * 6 });
    for (let i = 0; i < 90; i++) add({ x: rnd(0, VW), y: piso - 4, vx: rnd(-200, 200), vy: -rnd(400, 1100), g: 1300, vida: rnd(.8, 1.6), s: rnd(3, 9), c: ['#3A2A22', '#5A3A2A', '#2A1A14'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
    for (let i = 0; i < 120; i++) add({ x: rnd(0, VW), y: piso - rnd(0, 20), vx: rnd(-80, 80), vy: -rnd(200, 700), vida: rnd(.5, 1.2), s: rnd(4, 10), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1, dr: .95 });
    for (const c of RESTOS) if (c.k === 'cieloEst' && c.a === r.a && c.fin < 0) c.fin = c.t + .8;
  }
  function dibNova(g, W, H, r, hh) {
    if (r.inf) { g.globalCompositeOperation = 'lighter'; if (r.t < r.tC) { const q = r.t / r.tC; g.globalAlpha = .2 * q * q; g.fillStyle = '#FF5A14'; g.fillRect(-60, -60, W + 120, H + 120); g.globalAlpha = 1;   /* el suelo ruge y se pone al rojo */
        const piso = cuerpo(r.b).pie; for (let i = 0; i < 6; i++) glow(g, W * (.1 + i * .16), piso, hh * (.6 + q * 1.6), '#FF6A1A', .35 + .4 * q * Math.abs(Math.sin(r.t * 9 + i))); }
      else { const q = (r.t - r.tC) / (r.d - r.tC); glow(g, r.tx, cuerpo(r.b).pie, W * .5 * (1 + q), '#FF8A2A', .45 * (1 - q)); } g.globalAlpha = 1; return; }
    g.globalCompositeOperation = 'lighter';
    if (r.t < r.tC) { const q = r.t / r.tC, q2 = q * q;
      g.globalAlpha = .24 * q2; g.fillStyle = '#EAF6FF'; g.fillRect(-60, -60, W + 120, H + 120); g.globalAlpha = 1;   /* la pantalla se ilumina */
      spr(g, 'est_circulo', 0, r.x, r.y, hh * (2 + q * 4), { add: 1, a: .55 + .45 * q });
      for (let i = 0; i < 10; i++) { const an = i / 10 * PI2 + r.t * (1 + q * 3); g.globalAlpha = .25 + .5 * q; g.strokeStyle = i % 2 ? '#7FE8FF' : '#FFF1B8'; g.lineWidth = 1 + q * 3; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + Math.cos(an) * W * (.15 + q * .6), r.y + Math.sin(an) * W * (.15 + q * .6) * .5); g.stroke(); }
      for (const [rr, c, a] of [[.9, '#6A3AFF', .5], [.55, '#7FE8FF', .65], [.3, '#FFF1B8', .9], [.14, '#FFFFFF', 1]]) glow(g, r.x, r.y, hh * rr * (1 + q * 2.4) * (1 + .05 * Math.sin(r.t * 30)), c, a * .85);
      estrellaC(g, r.x, r.y, hh * (.15 + q * .35), '#FFF1B8', r.t * 4, 1); g.globalAlpha = 1; return; }
    const q = (r.t - r.tC) / (r.d - r.tC); glow(g, r.x, r.y, W * .6 * (1 + q), '#FFF1B8', .5 * (1 - q)); glow(g, r.x, r.y, W * .2, '#FFFFFF', .5 * Math.max(0, 1 - q * 2.5)); g.globalAlpha = 1;
  }
  /* lo llama torneo.js al empezar cada evento del cielo: arma las estrellas y devuelve cuándo pega cada una */
  function cielo(api, e) {
    API = api; if (!API) return null; const hh = tam(), out = []; cieloAbre(e.a, e.dim || 1); const inf = e.dim === 'inf';
    if (e.k === 'estrellas') { const k = (e.ola || 1) / (e.n || 12), hits = e.hits || [], com = e.combo && hits.length >= 3 ? hits.slice(-3) : [], tri = [];
      hits.forEach((h, i) => { const id = h[0], d = h[1], cr = h[2], gig = h[3], T = cuerpo(id), enC = com.indexOf(h) >= 0;
        const at = enC ? .8 : .42 + i * .15, fall = gig ? .72 : rnd(.48, .56), lado = Math.random() < .5 ? -1 : 1;
        const x1 = d ? T.x + rnd(-.15, .15) * T.hh : T.x + lado * T.hh * rnd(.8, 1.1), y1 = d ? T.y + T.hh * .05 : T.pie - 4;   /* si esquiva, cae al lado */
        const x0 = x1 - lado * VW * rnd(.22, .4) * (gig ? 1.15 : 1), y0 = -hh * rnd(.3, 1.2);   /* nace arriba, fuera de la pantalla */
        const sz = hh * (gig ? .5 : .12 + k * .09 + Math.random() * .05), col = gig ? '#FFE58A' : EST_C[(Math.random() * 5) | 0];
        const r = { k: 'estCae', x0, y0, x1, y1, t: -(at - fall), d: 99, fall, sz: inf ? sz * 1.15 : sz, col: inf ? (gig ? '#FFB040' : ['#FF8A2A', '#FFB040', '#FF5A14'][i % 3]) : col, gig: !!gig, cr: !!cr, tid: id, rot: rnd(0, 6), inf };
        RESTOS.push(r); if (enC) tri.push(r); out.push({ at, id, d, cr, gig }); });
      if (tri.length === 3) RESTOS.push({ k: 'estTri', L: tri, t: -(.8 - .52), d: .52 }); }
    if (e.k === 'novaC') { const T = cuerpo(e.b); RESTOS.push({ k: 'novaCel', x: VW * .5, y: VH * .36, tx: T.x, ty: T.y, a: e.a, b: e.b, t: 0, d: 4.4, tC: 1.75, inf }); for (const h of e.hits || []) out.push({ at: 1.8, id: h[0], d: h[1], cr: 0, gig: 1, nova: 1, inf }); }
    return out;
  }
  HK.infierno = {   /* g74 · abre un portal de fuego delante suyo; por ahí entra el infierno */
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga') return 'y:9'; if (ps === 'cast' || ps === 'apunta') return 'y:15'; const q = qDe(t, S.I, S.pre + S.P); return q < .5 ? 'y:15' : q < .8 ? 'y:31' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'carga') o.x -= l.dir * hh * .06 * eio(qDe(t, S.c.pre[0], S.c.pre[0] + S.c.pre[1])); else if (ps === 'cast' || ps === 'apunta') { o.x -= l.dir * hh * .06; o.y -= hh * .04; } },
    paso(dt, t, ps, hh) { const B = cuerpo(S.a), px = B.x + B.dir * hh * 1.1, py = B.y - hh * .1;
      if ((ps === 'carga' || ps === 'cast') && Math.random() < dt * 50) { const a = rnd(0, PI2), r = hh * rnd(.6, 1.2); add({ x: px + Math.cos(a) * r * .5, y: py + Math.sin(a) * r, vx: -Math.cos(a) * r, vy: -Math.sin(a) * r * 2, vida: .5, s: rnd(3, 6), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][(Math.random() * 3) | 0], llama: 1, add: 1 }); }
      if (ps === 'cast' && !S.infAbre) { S.infAbre = 1; const r = cieloAbre(S.a, 'inf'); r.px = px; r.py = py; API.shake(14); API.vib([40, 30, 70]); if (API.num) API.num(S.a, '🔥 Entrada al infierno 🔥', '#FFB060', true); } },
    impacto() {},
    dib(g, t, ps, hh) { const c = S.c, B = cuerpo(S.a), px = B.x + B.dir * hh * 1.1, py = B.y - hh * .1; let q = 0;
      if (ps === 'carga') q = .6 * ease(qDe(t, c.pre[0], c.pre[0] + c.pre[1])); else if (ps === 'cast' || ps === 'apunta') q = .6 + .4 * ease(qDe(t, c.pre[0] + c.pre[1], S.pre)); else if (ps === 'final') q = 1 - qDe(t, S.I, S.pre + S.P); if (q <= 0) return;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, px, py, hh * 1.2 * q, '#FF5A14', .5 * q); spr(g, 'inf_portal', 0, px, py, hh * 1.6 * q * (1 + .04 * Math.sin(t * 14)), { add: 1, a: Math.min(1, q * 1.5), sy: 1 + .05 * Math.sin(t * 9) }); g.restore(); }   /* el desgarro de fuego */
  };
  /* ---------- g76 · BOMBAS SALTARINAS DE LUZ: 10 proyectiles independientes con su propia física (arco, 2 rebotes, titileo, explosión) ---------- */
  function bomPlan(e) {   /* dónde cae cada bomba y cuándo explota: si alcanza a alguien, cae cerca de ella; si no, en un lugar libre del lado rival */
    if (e._plan) return e._plan; const c = CONF.bombas, pre = c.pre[0] + c.pre[1] + c.pre[2], hh = tam(), A = cuerpo(e.a), d = A.dir, ids = Object.create(null);
    for (const h of e.bombH || []) (ids[h[0]] = ids[h[0]] || []).push(h[1]);
    const lejos = [cuerpo(e.b)].concat(((e.bombH || []).map(h => h[1])).map(id => cuerpo(id)));
    const plan = []; for (let i = 0; i < 10; i++) { const L = ids[i] || [], t0 = pre + i * .15, sz = rnd(.85, 1.2); let x;
      if (L.length) { const T = cuerpo(L.find(id => API.esMain && API.esMain(id)) || L[0]); x = T.x + rnd(-.35, .35) * hh; }
      else { let k = 0; do { x = A.x + d * rnd(.35, .98) * Math.abs((d > 0 ? VW : 0) - A.x); k++; } while (k < 12 && lejos.some(T => Math.abs(T.x - x) < hh * 1.25)); }
      x = cl(x, hh * .4, VW - hh * .4); plan.push({ i, t0, x, sz, tl: t0 + .88, tE: t0 + .88 + 3 + (i % 3) * .05, ids: L }); }
    return (e._plan = plan); }
  function bombasTiempos(api, e) { API = api; if (!API) return null; const P = bomPlan(e); return (e.bombH || []).map(h => ({ at: P[h[0]].tE + .03, id: h[1], d: h[2], cr: h[3], r: '' })); }
  function bomPos(b, t, M0, piso, hh, d) {   /* arco desde la mano, rebote, rebote, quieta */
    const c0 = b.x - d * hh * 1.05, c1 = b.x - d * hh * .32, segs = [[M0.x, M0.y, c0, b.t0, b.t0 + .42, hh * 1.1], [c0, piso, c1, b.t0 + .42, b.t0 + .7, hh * .55], [c1, piso, b.x, b.t0 + .7, b.t0 + .88, hh * .22]];
    for (const [x0, y0, x1, ta, tb, alto] of segs) if (t < tb) { const q = cl((t - ta) / (tb - ta), 0, 1); return { x: x0 + (x1 - x0) * q, y: y0 + (piso - y0) * q - Math.sin(q * Math.PI) * alto, vuela: 1 }; }
    return { x: b.x, y: piso, vuela: 0 }; }
  HK.bombas = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga' || ps === 'cast') return 'y:15'; const u = t - S.pre; if (u < 1.5) return Math.floor(u / .15) % 2 ? 'y:10' : 'y:9'; return u < 1.8 ? 'y:11' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; const u = t - S.pre; if (u > 0 && u < 1.5) o.x -= l.dir * hh * .02 * Math.abs(Math.sin(u / .15 * Math.PI)); },   /* retroceso en cada disparo */
    paso(dt, t, ps, hh) { const B = cuerpo(S.a), d = B.dir, piso = B.pie, P = bomPlan(S.e), M = mano(S.a);
      if (ps === 'carga' || ps === 'cast') { for (const sd of [-1, 1]) if (Math.random() < dt * 30) { const hx = B.x + sd * hh * .22, hy = B.y - hh * .62, a = rnd(0, PI2), r = hh * rnd(.3, .6); add({ x: hx + Math.cos(a) * r, y: hy + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, vida: .3, s: rnd(1, 2.2), c: Math.random() < .5 ? '#FFE9A0' : '#FFD45A', add: 1 }); } return; }
      S.bom = S.bom || {}; S.bomM = S.bomM || {};
      for (const b of P) { const st = S.bom[b.i] = S.bom[b.i] || {};
        if (!st.sal && t >= b.t0) { st.sal = 1; S.bomM[b.i] = { x: M.x, y: M.y }; RESTOS.push({ k: 'estFlash', x: M.x, y: M.y, r: hh * .1, c: '#BFE6FF', t: 0, d: .15, a: .8 }); }   /* sale de la mano */
        if (st.sal && t < b.tl && Math.random() < .7) { const p = bomPos(b, t, S.bomM[b.i], piso, hh, d); add({ x: p.x + rnd(-3, 3), y: p.y - hh * .14 * b.sz + rnd(-3, 3), vx: -d * rnd(20, 80), vy: rnd(-20, 20), vida: rnd(.18, .35), s: rnd(1.2, 2.6), c: Math.random() < .6 ? '#8FD4FF' : '#FFFFFF', add: 1, dr: .9 }); }   /* estela */
        for (const [k, tc, x] of [['c0', b.t0 + .42, b.x - d * hh * 1.05], ['c1', b.t0 + .7, b.x - d * hh * .32], ['c2', b.t0 + .88, b.x]]) if (!st[k] && t >= tc) { st[k] = 1; RESTOS.push({ k: 'onda', x, y: piso, r: hh * (k === 'c2' ? .55 : .75), c: '#6CC8FF', t: 0, d: .35 }); for (let i = 0; i < 6; i++) add({ x, y: piso - 3, vx: rnd(-120, 120), vy: -rnd(80, 260), g: 900, vida: rnd(.25, .45), s: rnd(1.2, 2.2), c: i % 2 ? '#FFE9A0' : '#BFE6FF', add: 1 }); }   /* ondas en cada contacto */
        if (st.c2 && !st.boom && t < b.tE && Math.random() < dt * 14) { const a = rnd(0, PI2), r = hh * .3 * b.sz; add({ x: b.x + Math.cos(a) * r, y: piso - hh * .14 + Math.sin(a) * r * .6, vx: -Math.cos(a) * r * 2.5, vy: -Math.sin(a) * r * 1.5, vida: .3, s: rnd(1, 1.8), c: '#BFE6FF', add: 1 }); }   /* la energía se acumula */
        if (!st.boom && t >= b.tE) { st.boom = 1; const k = b.sz; API.shake(b.ids.length ? 10 : 5); if (b.ids.length) API.vib([16]);   /* explota */
          RESTOS.push({ k: 'pieza', pz: 'bom_boom', n: 1, x: b.x, y: piso + hh * .04, w: hh * 1.6 * k, t: 0, d: .5, add: 1, a: .7 }); RESTOS.push({ k: 'pieza', pz: 'bom_suelo', n: 1, x: b.x, y: piso, w: hh * 1.5 * k, t: 0, d: .6, add: 1, a: .5 });
          RESTOS.push({ k: 'onda', x: b.x, y: piso, r: hh * 1.4 * k, c: '#BFE6FF', t: 0, d: .45 }); if (typeof SENSA !== 'undefined') SENSA.golpe(b.x, piso - hh * .2, 'rayo', .55 * k, Math.random() < .5 ? 1 : -1, { piso }); } }
    },
    impacto() {},
    dib(g, t, ps, hh) { const B = cuerpo(S.a), d = B.dir, piso = B.pie;
      if (ps === 'carga' || ps === 'cast') { const q = qDe(t, S.c.pre[0], S.pre); for (const sd of [-1, 1]) { const hx = B.x + sd * hh * .22, hy = B.y - hh * .62; spr(g, 'bom_carga', 0, hx, hy, hh * (.4 + .5 * q) * (1 + .06 * Math.sin(t * 20 + sd)), { add: 1, a: Math.min(1, q * 1.5), rot: t * 2 * sd }); } return; }   /* dos esferas doradas que crecen en las manos */
      const P = bomPlan(S.e); if (!S.bomM) return; g.save(); g.globalCompositeOperation = 'lighter';
      for (const b of P) { if (t < b.t0 || (S.bom[b.i] && S.bom[b.i].boom)) continue; const M0 = S.bomM[b.i]; if (!M0) continue; const p = bomPos(b, t, M0, piso, hh, d), r = hh * .14 * b.sz, y = p.y - r;
        let blink = 1, col = '#6CC8FF'; if (!p.vuela) { const f = 4 + 14 * cl((t - b.tl) / 3, 0, 1); blink = Math.sin(t * f * Math.PI + b.i) > 0 ? 1 : 0; col = blink ? '#FFFFFF' : '#6CC8FF'; }   /* titila azul y blanco, cada vez más rápido */
        glow(g, p.x, y, r * (p.vuela ? 2.6 : 2.2), p.vuela ? '#6CC8FF' : '#3A8AFF', p.vuela ? .45 : .3 + .15 * blink); spr(g, 'bom_orbe', 0, p.x, y, r * 3.6, { add: 1, rot: t * 6 + b.i, a: p.vuela ? 1 : .75 + .25 * blink }); if (!p.vuela && blink) glow(g, p.x, y, r * .9, '#FFFFFF', .7);
        if (!p.vuela) { g.globalAlpha = .5; g.strokeStyle = '#BFE6FF'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(p.x, piso, r * (1.6 + .4 * Math.sin(t * 8 + b.i)), r * .35, 0, 0, PI2); g.stroke(); g.globalAlpha = 1; } }   /* aro de energía en el piso */
      g.restore(); }
  };
  /* ---------- g77 · ORTIGAS EXPLOSIVAS ---------- */
  function ortPlan(e) {
    if (e._plan) return e._plan; const c = CONF.ortigas, pre = c.pre[0] + c.pre[1] + c.pre[2], hh = tam(), A = cuerpo(e.a), d = A.dir, ids = Object.create(null);
    for (const h of e.ortH || []) (ids[h[0]] = ids[h[0]] || []).push(h[1]);
    const tD = pre + .5 + .16 + 5, plan = [];
    for (let i = 0; i < 5; i++) { const L = ids[i] || [], t0 = pre + i * .1, main = L.find(id => API.esMain && API.esMain(id)); let pega = null, x, y;
      if (main && Math.random() < .6) { pega = main; x = rnd(-.25, .25); y = rnd(-.35, .15); }   /* se pega al cuerpo (desplazamiento relativo) */
      else if (L.length) { const T = cuerpo(main || L[0]); x = T.x + rnd(-.4, .4) * hh; y = 0; }
      else { const T = cuerpo(e.b); x = cl(T.x + d * rnd(1.2, 1.8) * hh, hh * .4, VW - hh * .4); if (Math.abs(x - T.x) < hh * 1.1) x = T.x - d * hh * 1.25; y = 0; }   /* detrás de la rival, lejos de quien lanza */
      plan.push({ i, t0, tl: t0 + .16, pega, x, y, tB: tD + i * .06, ids: L, h0: rnd(.1, .45) }); }
    return (e._plan = plan); }
  function ortPos(b, piso, hh) { if (b.pega) { const T = cuerpo(b.pega); return { x: T.x + b.x * T.hh, y: T.y + b.y * T.hh }; } return { x: b.x, y: piso - hh * .04 }; }
  function ortigasTiempos(api, e) { API = api; if (!API) return null; const P = ortPlan(e); return (e.ortH || []).map(h => ({ at: P[h[0]].tB + .03, id: h[1], d: h[2], cr: h[3], r: '' })); }
  HK.ortigas = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga' || ps === 'cast') return 'y:8'; const u = t - S.pre, P = ortPlan(S.e), tD = P[0].tB; if (u < .55) return Math.floor(u / .1) % 2 ? 'y:10' : 'y:9'; if (t > tD - .35 && t < tD + .45) return 'y:9'; return u < .8 ? 'y:11' : null; },   /* al final extiende la mano: ella da la señal */
    mueve(o, t, ps, l, hh) { o.tilt *= .3; const P = ortPlan(S.e), tD = P[0].tB; if (t > tD - .35 && t < tD + .45) o.x += l.dir * hh * .07 * Math.sin(qDe(t, tD - .35, tD + .45) * Math.PI); },
    paso(dt, t, ps, hh) { const B = cuerpo(S.a), d = B.dir, piso = B.pie, P = ortPlan(S.e), M = mano(S.a);
      if (ps === 'carga' || ps === 'cast') { if (Math.random() < dt * 30) { const a = rnd(0, PI2), r = hh * rnd(.4, .8); add({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, vida: .35, s: rnd(2.5, 4.5), c: Math.random() < .5 ? '#7BE36A' : '#C8FF9A', hoja: 1, add: 0, r: a, rot: 9 }); } return; }
      S.ort = S.ort || {}; S.ortM = S.ortM || {};
      for (const b of P) { const st = S.ort[b.i] = S.ort[b.i] || {};
        if (!st.sal && t >= b.t0) { st.sal = 1; S.ortM[b.i] = { x: M.x, y: M.y }; RESTOS.push({ k: 'estFlash', x: M.x, y: M.y, r: hh * .1, c: '#C8FF9A', t: 0, d: .14, a: .8 }); }
        if (!st.clava && t >= b.tl) { st.clava = 1; const p = ortPos(b, piso, hh); for (let i = 0; i < 8; i++) add({ x: p.x, y: p.y, vx: rnd(-140, 140), vy: -rnd(40, 200), g: 700, vida: rnd(.3, .5), s: rnd(2, 3.5), c: '#8BD45A', hoja: 1, r: rnd(0, 6), rot: rnd(-10, 10) }); API.shake(3); }   /* se clava */
        if (st.clava && !st.boom && Math.random() < dt * (3 + 10 * qDe(t, b.tl, b.tB))) { const p = ortPos(b, piso, hh); add({ x: p.x + rnd(-8, 8), y: p.y - rnd(0, 12), vx: rnd(-15, 15), vy: -rnd(30, 90), vida: rnd(.4, .7), s: rnd(1.2, 2.2), c: Math.random() < .5 ? '#C8FF9A' : '#FFE58A', add: 1 }); }   /* polen que sube, cada vez más */
        if (!st.boom && t >= b.tB) { st.boom = 1; const p = ortPos(b, piso, hh); API.shake(b.ids.length ? 12 : 6); if (b.ids.length) API.vib([18]);
          RESTOS.push({ k: 'pieza', pz: 'ort_boom', n: 1, x: p.x, y: (b.pega ? p.y + hh * .25 : piso), w: hh * 3.2, t: 0, d: .6, add: 0, a: .95 });
          RESTOS.push({ k: 'onda', x: p.x, y: piso, r: hh * 1.6, c: '#A8E05A', t: 0, d: .5 }); RESTOS.push({ k: 'estFlash', x: p.x, y: p.y, r: hh * .2, c: '#FFE58A', t: 0, d: .2, a: .8 });
          for (let i = 0; i < 14; i++) { const a = rnd(-Math.PI, 0), v = rnd(220, 560); add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, vida: rnd(.6, 1.1), s: rnd(3.5, 6), c: i % 3 ? '#7BE36A' : '#D8F08A', hoja: 1, r: a, rot: rnd(-14, 14), dr: .97 }); }   /* hojas afiladas */
          if (typeof SENSA !== 'undefined') SENSA.golpe(p.x, p.y, 'nat', .6, d, { piso }); } }
      const tD = P[0].tB; if (!S.ortSen && t >= tD - .3) { S.ortSen = 1; RESTOS.push({ k: 'estFlash', x: M.x, y: M.y, r: hh * .22, c: '#C8FF9A', t: 0, d: .3, a: .9 }); RESTOS.push({ k: 'onda2', x: M.x, y: M.y, r: hh * .8, c: '#C8FF9A', t: 0, d: .35 }); }   /* la señal sale de su mano */
    },
    impacto() {},
    dib(g, t, ps, hh) { const B = cuerpo(S.a), piso = B.pie, M = mano(S.a);
      if (ps === 'carga' || ps === 'cast') { const q = qDe(t, S.c.pre[0], S.pre); spr(g, 'ort_carga', 0, M.x, M.y, hh * (.45 + .45 * q), { esp: B.dir < 0, a: Math.min(1, q * 1.6) }); return; }
      const P = ortPlan(S.e); if (!S.ortM) return; g.save();
      for (const b of P) { if (t < b.t0 || (S.ort[b.i] && S.ort[b.i].boom)) continue; const M0 = S.ortM[b.i]; if (!M0) continue; const dst = ortPos(b, piso, hh);
        if (t < b.tl) { const q = (t - b.t0) / (b.tl - b.t0), x = M0.x + (dst.x - M0.x) * q, y = M0.y + (dst.y - M0.y) * q - Math.sin(q * Math.PI) * hh * .08, ang = Math.atan2(dst.y - M0.y, dst.x - M0.x), izq = Math.cos(ang) < 0;   /* vuela casi horizontal, rapidísimo */
          spr(g, 'ort_proy', 0, x, y, hh * .9, { esp: izq, rot: izq ? ang - Math.PI : ang }); continue; }
        const q = qDe(t, b.tl, b.tB), f = 2 + 10 * q, on = Math.sin(t * f * Math.PI + b.i) > 0;   /* titila verde y amarillo, cada vez más */
        g.globalCompositeOperation = 'lighter'; glow(g, dst.x, dst.y - hh * .12, hh * (.3 + .25 * q), on ? '#FFE58A' : '#7BE36A', .3 + .35 * q); g.globalCompositeOperation = 'source-over';
        spr(g, 'ort_bomba', Math.min(4, Math.floor(q * 5)), dst.x, dst.y + (b.pega ? hh * .12 : hh * .03), hh * (b.pega ? .55 : .75) * (1 + .06 * Math.sin(t * 12 + b.i))); }
      g.restore(); }
  };
  /* ---------- g75 · OLA DEVASTADORA ---------- */
  const OLA_T = 1.7;
  function olaGeo(aId, hh) { const A = cuerpo(aId), d = A.dir, ww = hh * 5.2, xs = A.x + d * hh * .45, xe = d > 0 ? VW + ww : -ww; return { A, d, ww, wh: ww * 603 / 1100, xs, xe, pie: A.pie }; }
  const olaF = q => q * (.7 + .3 * q);
  function olaQ(G, x) { const c = cl((x - G.xs) / (G.xe - G.xs), 0, 1); return (-.7 + Math.sqrt(.49 + 1.2 * c)) / .6; }
  function olaTiempos(api, e) {   /* cuándo alcanza la ola a cada una (lo usa torneo.js para poner el número justo ahí) */
    API = api; if (!API) return null; const c = CONF.oleada, pre = c.pre[0] + c.pre[1] + c.pre[2], hh = tam(), G = olaGeo(e.a, hh);
    return (e.olaH || []).map(h => { const T = cuerpo(h[0]); return { at: pre + OLA_T * olaQ(G, T.x) + .04, id: h[0], d: h[1], cr: h[2], r: h[3] }; }); }
  HK.ola = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga' || ps === 'cast') return 'y:9'; const u = t - S.pre; return u < .25 ? 'y:10' : u < .6 ? 'y:11' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'carga' || ps === 'cast') o.x -= l.dir * hh * .05 * eio(qDe(t, S.c.pre[0], S.pre)); else { const u = t - S.pre; if (u < .3) o.x += l.dir * hh * .06 * Math.sin(u / .3 * Math.PI); } },
    mueveB(o, t, ps, l, hh) { if (!S.olaT || S.e.olaH == null) return; const h = S.e.olaH.find(x => x[0] === S.b); if (!h || !h[1]) return; const u = t - S.olaT[S.b]; if (u < -.05 || u > .55) return; const k = Math.sin(cl((u + .05) / .6, 0, 1) * Math.PI); o.x += API.lugar(S.a).dir * hh * .5 * k; o.y -= hh * .28 * k; o.rot = (o.rot || 0) + API.lugar(S.a).dir * .25 * k; },   /* la ola la levanta y la arrastra un poco */
    paso(dt, t, ps, hh) { const G = olaGeo(S.a, hh), fx = G.A.x + G.d * hh * .8;
      if (!S.olaT) { S.olaT = {}; for (const h of S.e.olaH || []) S.olaT[h[0]] = S.pre + OLA_T * olaQ(G, cuerpo(h[0]).x); }
      if (ps === 'carga' || ps === 'cast') { if (Math.random() < dt * 50) { const a = rnd(0, PI2), r = hh * rnd(.5, 1); add({ x: fx + Math.cos(a) * r, y: G.pie - hh * .3 + Math.sin(a) * r * .5, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 1.1, vida: .4, s: rnd(1.4, 3), c: Math.random() < .5 ? '#CFEFFF' : '#4FB3FF', add: 1 }); }   /* el agua se junta delante suyo */
        if (Math.random() < dt * 8) add({ x: fx + rnd(-.4, .4) * hh, y: G.pie - rnd(0, .3) * hh, vx: rnd(-10, 10), vy: -rnd(40, 110), vida: rnd(.6, 1), s: rnd(2, 4), c: '#BFEFFF', add: 1 }); return; }   /* burbujas */
      const u = t - S.pre; if (u < 0 || u > OLA_T) return; const xf = G.xs + (G.xe - G.xs) * olaF(u / OLA_T);
      for (let i = 0; i < 3; i++) add({ x: xf - G.d * rnd(0, .25) * G.ww, y: G.pie - G.wh * rnd(.35, .75), vx: G.d * rnd(120, 380), vy: -rnd(80, 300), g: 700, vida: rnd(.35, .7), s: rnd(1.6, 3.6), c: Math.random() < .55 ? '#FFFFFF' : '#8FD4FF', add: 1, dr: .97 });   /* espuma y gotas de la cresta */
      if (Math.random() < .4) add({ x: xf - G.d * rnd(.1, .7) * G.ww, y: G.pie - rnd(0, 8), vx: G.d * rnd(20, 80), vy: -rnd(10, 40), vida: rnd(.7, 1.2), s: rnd(14, 24), c: 'rgba(200,235,255,.45)', humo: 1, a: .45 });   /* bruma al ras del piso */
      API.shake(2.5);
      for (const id in S.olaT) { if (S.olaHit && S.olaHit[id]) continue; if (t >= S.olaT[id]) { (S.olaHit = S.olaHit || {})[id] = 1; const h = (S.e.olaH || []).find(x => x[0] === id), T = cuerpo(id), pega = h && h[1] > 0, k = (API.esMain && API.esMain(id)) ? 1 : .6;
          RESTOS.push({ k: 'pieza', pz: 'ola_spl', n: 2, x: T.x, y: T.pie + hh * .05, w: hh * (pega ? 2.2 : 1.4) * k, t: 0, d: .55, a: .95 });   /* salpicadura de GPT */
          RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 1.6 * k, c: '#8FD4FF', t: 0, d: .5 }); RESTOS.push({ k: 'estFlash', x: T.x, y: T.y, r: hh * .16 * k, c: '#CFEFFF', t: 0, d: .25, a: .7 });
          if (pega && typeof SENSA !== 'undefined') SENSA.golpe(T.x, T.y, 'agua', .7 * k, G.d, { piso: T.pie, crit: !!h[2], esc: k }); } }
    },
    impacto() {},
    dib(g, t, ps, hh) { const G = olaGeo(S.a, hh), fx = G.A.x + G.d * hh * .8;
      if (ps === 'carga' || ps === 'cast') { const q = qDe(t, S.c.pre[0], S.pre), i = Math.min(2, Math.floor(q * 3)); spr(g, 'ola_inv', i, fx, G.pie + hh * .04, hh * (1 + q * .9), { esp: G.d < 0, a: Math.min(1, q * 3) }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, fx, G.pie - hh * .35, hh * (.5 + q * .6), '#4FB3FF', .35 * q); g.restore(); return; }
      const u = t - S.pre; if (u < 0 || u > OLA_T + .1) return; const q = cl(u / OLA_T, 0, 1), xf = G.xs + (G.xe - G.xs) * olaF(q), sube = Math.min(1, .3 + u * 2.6), al = u > OLA_T - .1 ? Math.max(0, (OLA_T + .1 - u) / .2) : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(G.xs, 0, xf, 0); gr.addColorStop(0, 'rgba(79,179,255,0)'); gr.addColorStop(1, 'rgba(143,212,255,.35)'); g.fillStyle = gr; g.globalAlpha = al * .8; g.fillRect(Math.min(G.xs, xf), G.pie - hh * .06, Math.abs(xf - G.xs), hh * .14); g.restore();   /* el piso mojado detrás de la ola */
      spr(g, 'ola_gpt', 0, xf, G.pie + hh * .06, G.ww, { esp: G.d < 0, sy: sube * (1 + .04 * Math.sin(t * 9)), a: .95 * al }); }   /* la ola de GPT, que crece al salir y avanza */
  };
  const circY = (B, hh) => Math.max(B.y - hh * 1.55, hh * .75);   /* el círculo, arriba de ella pero dentro de la pantalla */
  HK.estrellas = {   /* el lanzamiento: se eleva despacio, abre las alas, levanta los brazos y abre el cielo */
    cuadro(t, ps) { const c = S.c; if (ps === 'prep') return 'y:24'; if (ps === 'carga') return qDe(t, c.pre[0], c.pre[0] + c.pre[1]) < .3 ? 'y:25' : 'y:15'; if (ps === 'cast' || ps === 'apunta') return 'y:15'; const q = qDe(t, S.I, S.pre + S.P); return q < .55 ? 'y:24' : q < .85 ? 'y:31' : null; },
    mueve(o, t, ps, l, hh) { const c = S.c, alto = hh * .62; let up = 0; o.tilt *= .3;
      if (ps === 'prep') up = alto * .1 * qDe(t, 0, c.pre[0]); else if (ps === 'carga') up = alto * (.1 + .9 * eio(qDe(t, c.pre[0], c.pre[0] + c.pre[1])));
      else if (ps === 'final') { const q = qDe(t, S.I, S.pre + S.P); up = alto * (1 - eio(cl((q - .25) / .6, 0, 1))); } else up = alto + Math.sin(t * 2.2) * hh * .03;
      o.y -= up; if (up > hh * .05) o.vuela = 1; },
    paso(dt, t, ps, hh) { const B = cuerpo(S.a);
      if (ps === 'carga' && !S.cielo0) { S.cielo0 = 1; cieloAbre(S.a, 1); }
      if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const cx = B.x, cy = circY(B, hh);
        if (Math.random() < dt * 42) { const a = rnd(0, PI2), r = hh * rnd(1, 2.4); add({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * .4, vx: -Math.cos(a) * r * 1.6, vy: -Math.sin(a) * r * .65, vida: .6, s: rnd(1.2, 2.6), c: EST_C[(Math.random() * 5) | 0], add: 1, dr: .97 }); }   /* polvo de estrellas que entra al círculo */
        if (Math.random() < dt * 18) add({ x: B.x + rnd(-.5, .5) * hh, y: B.y + rnd(-.3, .6) * hh, vx: rnd(-10, 10), vy: -rnd(60, 160), vida: rnd(.6, 1.1), s: rnd(1.2, 2.4), c: Math.random() < .5 ? '#7FE8FF' : '#FFF1B8', add: 1 }); }
    },
    impacto() { const B = cuerpo(S.a), hh = tam(), cy = circY(B, hh); API.shake(14); API.vib([30, 40, 60]);
      RESTOS.push({ k: 'blanco', t: 0, d: .35, a: .2, c: '#BFF4FF' }); RESTOS.push({ k: 'pilar', x: B.x, y: cy, w: hh * .5, h: hh * 9, c: '#BFF4FF', t: 0, d: 1 });
      for (let i = 0; i < 3; i++) RESTOS.push({ k: 'onda2', x: B.x, y: cy, r: hh * (2.2 + i * .8), c: i % 2 ? '#FFE58A' : '#7FE8FF', t: -i * .1, d: .8 });
      if (API.num) API.num(S.a, '✦ Danza celestial ✦', '#7FE8FF', true); },
    dib(g, t, ps, hh) { const B = cuerpo(S.a), c = S.c; if (ps === 'prep') return;
      const q = ps === 'carga' ? qDe(t, c.pre[0], c.pre[0] + c.pre[1]) : ps === 'final' ? 1 - qDe(t, S.I, S.pre + S.P) : 1, cx = B.x, cy = circY(B, hh);
      g.save(); g.globalCompositeOperation = 'lighter';
      spr(g, 'est_circulo', 0, cx, cy, hh * (2.2 + 2.4 * ease(q)), { add: 1, a: Math.min(1, q * 1.4) * (.75 + .25 * Math.sin(t * 6)) });   /* el círculo celeste de GPT */
      for (let k = 0; k < 3; k++) { const R0 = hh * (1.2 + k * .55) * ease(q), ph = t * (k % 2 ? -1.3 : 1.7) + k; g.globalAlpha = .55 * q; g.strokeStyle = k === 1 ? '#FFE58A' : '#7FE8FF'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, R0, R0 * .3, 0, ph, ph + Math.PI * 1.4); g.stroke();
        for (let j = 0; j < 4; j++) { const an = ph + j * Math.PI / 2; estrellaC(g, cx + Math.cos(an) * R0, cy + Math.sin(an) * R0 * .3, hh * .055, '#FFF1B8', t * 2, q); } }
      const My = B.y - hh * .78, gr = g.createLinearGradient(cx, My, cx, cy); gr.addColorStop(0, 'rgba(127,232,255,0)'); gr.addColorStop(1, 'rgba(255,241,184,.9)');
      g.globalAlpha = .55 * q; g.strokeStyle = gr; g.lineWidth = hh * .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, My); g.lineTo(cx, cy); g.stroke();   /* la luz sube de las manos al círculo */
      glow(g, cx, My, hh * .42, '#BFF4FF', .7 * q); g.restore(); }
  };
  /* ================= g69 · SEMILLA SOLAR: concentra la luz en la mano, la semilla vuela en curva (polen y pétalos) y florece al pegar ================= */
  function solBlanco() { const T = cuerpo(S.b), hh = tam();
    if (S.e.muro2 && API.muro) { const mw = API.muro(S.b); if (mw) return { x: mw.x, y: mw.y }; }
    if (S.falla && S.m0) { const sd = Math.sign(T.x - S.m0.x) || 1; return { x: T.x + sd * hh * .9, y: T.y - hh * .35 }; }   /* esquiva: pasa de largo */
    return { x: T.x, y: T.y }; }
  function semPos(t) {
    if (!S || !S.m0) return null; const c = S.c, t0 = S.L + c.LD * .55, q = qDe(t, t0, S.I), u = q * (.4 + .6 * q), hh = tam(), T = solBlanco();
    const x0 = S.m0.x, y0 = S.m0.y, cx = (x0 + T.x) / 2, cy = Math.min(y0, T.y) - hh * (.3 + (S.seed % 1) * .25), a = 1 - u;
    const x = a * a * x0 + 2 * a * u * cx + u * u * T.x, y = a * a * y0 + 2 * a * u * cy + u * u * T.y + Math.sin(u * Math.PI * 3 + S.seed) * hh * .05 * (1 - u);
    const dx = 2 * a * (cx - x0) + 2 * u * (T.x - cx), dy = 2 * a * (cy - y0) + 2 * u * (T.y - cy);
    return { x, y, q, ang: Math.atan2(dy, dx), vx: dx * 2.4, vy: dy * 2.4 }; }
  function orbeSol(g, x, y, r, t, a) {   /* la esfera blanca, dorada y celeste */
    glow(g, x, y, r * 4.5, '#FFE58A', .26 * a); glow(g, x, y, r * 2.4, '#BFF4FF', .36 * a); glow(g, x, y, r * 1.2, '#FFFFFF', .85 * a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8 * a; g.strokeStyle = '#FFFFFF'; g.lineWidth = Math.max(1, r * .18); g.lineCap = 'round';
    for (let i = 0; i < 2; i++) { const an = t * 3 + i * Math.PI / 2, L = r * (2.2 + .4 * Math.sin(t * 9 + i)); g.beginPath(); g.moveTo(x - Math.cos(an) * L, y - Math.sin(an) * L); g.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); g.stroke(); }
    g.restore(); }
  function dibFlorSol(g, r, q) {   /* la flor de luz se abre (flor de GPT + pétalos en código) */
    const gq = ease(Math.min(1, q / .32)), fa = q < .4 ? 1 : 1 - (q - .4) / .6;
    g.globalCompositeOperation = 'screen'; spr(g, 'sol_flor', 0, r.x, (r.pie || r.y) + r.w * .04, r.w * (.5 + .5 * gq), { a: fa * .55 });   /* la flor de GPT nace del suelo (screen: ilumina sin quemar a la rival) */
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < r.n; i++) { const an = r.s + i / r.n * PI2 + q * .5, L = r.w * .46 * gq; g.save(); g.translate(r.x, r.y); g.rotate(an); g.globalAlpha = fa * .38;
      const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.5, 'rgba(255,241,184,.8)'); gr.addColorStop(1, 'rgba(255,229,138,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(L * .5, 0, L * .5, L * .15, 0, 0, PI2); g.fill(); g.restore(); }
    g.globalAlpha = 1; }
  HK.solar = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga' || ps === 'cast' || ps === 'apunta') return 'y:9'; if (ps === 'lanza') return 'y:10'; if (ps === 'viaje') return 'y:11'; const q = qDe(t, S.I, S.pre + S.P); return q < .3 ? 'y:11' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'prep') return; if (ps === 'carga' || ps === 'cast' || ps === 'apunta') o.x -= l.dir * hh * .04 * eio(qDe(t, S.c.pre[0], S.pre)); else if (ps === 'lanza') o.x += l.dir * hh * .05; else if (ps === 'viaje') o.x += l.dir * hh * .03; else o.x += l.dir * hh * .03 * (1 - eio(qDe(t, S.I, S.I + .4))); },
    paso(dt, t, ps, hh) { const c = S.c, M = mano(S.a);
      if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const q = qDe(t, c.pre[0], S.pre);
        if (Math.random() < dt * (30 + q * 40)) { const a = rnd(0, PI2), r = hh * rnd(.35, .8); add({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, vida: .36, s: rnd(1, 2.2), c: ['#FFFFFF', '#FFE58A', '#BFF4FF'][(Math.random() * 3) | 0], add: 1 }); }   /* la luz entra a la mano */
        if (Math.random() < dt * 7) { const a = rnd(0, PI2), r = hh * .6; add({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.8 - Math.sin(a) * r * 2, vy: -Math.sin(a) * r * 1.8 + Math.cos(a) * r * 2, vida: .45, s: rnd(3, 5), c: '#FFE9A0', hoja: 1, add: 1, r: a, rot: 8 }); } }   /* pétalos que giran hacia la mano */
      if ((ps === 'lanza' || ps === 'viaje') && !S.m0) { S.m0 = { x: M.x, y: M.y };   /* sale disparada: aro y chispas en la mano */
        RESTOS.push({ k: 'onda2', x: M.x, y: M.y, r: hh * .5, c: '#FFE58A', t: 0, d: .3 }); RESTOS.push({ k: 'estFlash', x: M.x, y: M.y, r: hh * .14, c: '#FFE58A', t: 0, d: .22 });
        for (let i = 0; i < 14; i++) { const a = rnd(-.7, .7) + (M.dir > 0 ? 0 : Math.PI), v = rnd(120, 420); add({ x: M.x, y: M.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.2, .45), s: rnd(1.2, 2.6), c: i % 2 ? '#FFFFFF' : '#FFE58A', add: 1, dr: .9 }); } }
      if (S.m0 && (ps === 'lanza' || ps === 'viaje')) { const p = semPos(t); if (p) {
        if (Math.random() < dt * (50 + p.q * 40)) add({ x: p.x + rnd(-4, 4), y: p.y + rnd(-4, 4), vx: -p.vx * rnd(.02, .08) + rnd(-20, 20), vy: rnd(-30, 30), vida: rnd(.35, .7), s: rnd(1, 2.2), c: Math.random() < .5 ? '#FFE58A' : '#FFFFFF', add: 1, dr: .95 });   /* polen */
        if (Math.random() < dt * 14) add({ x: p.x, y: p.y, vx: -p.vx * .06 + rnd(-40, 40), vy: rnd(-60, 20), g: 120, vida: rnd(.5, .9), s: rnd(3, 5), c: Math.random() < .6 ? '#FFF1B8' : '#C8FF9A', hoja: 1, add: 1, r: rnd(0, 6), rot: rnd(-8, 8), dr: .97 }); } }   /* pétalos */
    },
    impacto() { const hh = tam(), T0 = cuerpo(S.b), p = semPos(S.I) || T0, x = p.x, y = p.y, chico = S.falla, k = chico ? .5 : 1;
      API.shake(chico ? 4 : 11); API.vib(chico ? [15] : [30, 20, 40]); if (API.stop && !chico) API.stop(.07);
      RESTOS.push({ k: 'luzAtras', x, y, r: hh * .55 * k, c: '#FFE58A', t: 0, d: .35 }); RESTOS.push({ k: 'estFlash', x, y, r: hh * .14 * k, c: '#FFF1B8', t: 0, d: .28, a: .7 });
      RESTOS.push({ k: 'florSol', x, y, pie: chico ? null : T0.pie, w: hh * 1.9 * k, t: 0, d: .95, s: Math.random() * 6, n: 8 });
      RESTOS.push({ k: 'onda', x, y: T0.pie, r: hh * 1.9 * k, c: '#FFE58A', t: 0, d: .7 }); RESTOS.push({ k: 'onda', x, y: T0.pie, r: hh * 1.2 * k, c: '#FFF1B8', t: -.08, d: .6 });
      for (let i = 0; i < (chico ? 14 : 34); i++) { const a = rnd(0, PI2), v = rnd(100, 460) * k; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 300, vida: rnd(.5, 1.1), s: rnd(1.2, 3), c: i % 3 ? '#FFE58A' : '#FFFFFF', add: 1, dr: .94 }); }
      for (let i = 0; i < (chico ? 5 : 12); i++) { const a = rnd(0, PI2), v = rnd(120, 340) * k; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 260, vida: rnd(.8, 1.4), s: rnd(3.5, 6), c: i % 3 ? '#FFF1B8' : '#C8FF9A', hoja: 1, add: 1, r: a, rot: rnd(-6, 6), dr: .96 }); }
      if (!chico) RESTOS.push({ k: 'lentoSol', x: T0.x, y: T0.pie, r: hh * .8, t: 0, d: 1.7 }); },
    dib(g, t, ps, hh) { const c = S.c, M = mano(S.a); g.save(); g.globalCompositeOperation = 'lighter';
      if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const q = qDe(t, c.pre[0], S.pre), pul = ps === 'cast' ? Math.sin(qDe(t, c.pre[0] + c.pre[1], S.pre) * Math.PI) : 0, r0 = hh * (.06 + .08 * ease(q) + .04 * pul);
        orbeSol(g, M.x, M.y, r0, t, Math.min(1, .3 + q));
        for (let k = 0; k < 2; k++) { const R0 = hh * (.42 - q * .2 + k * .12), ph = t * (k ? -5 : 7); g.globalAlpha = .5 * q; g.strokeStyle = k ? '#BFF4FF' : '#FFE58A'; g.lineWidth = 1.5; g.beginPath(); g.arc(M.x, M.y, R0, ph, ph + 4); g.stroke(); } }
      if (S.m0 && (ps === 'lanza' || ps === 'viaje')) { const p = semPos(t); if (p) {
        S.hist = S.hist || []; S.hist.push([p.x, p.y]); if (S.hist.length > 16) S.hist.shift();
        g.lineCap = 'round'; g.lineJoin = 'round';
        for (const [lw, a, col] of [[hh * .2, .16, '#FFE58A'], [hh * .08, .42, '#FFF6D8'], [hh * .028, .9, '#FFFFFF']]) { g.strokeStyle = col; g.lineWidth = lw; g.globalAlpha = a * (.6 + p.q * .4); g.beginPath(); S.hist.forEach((h, i) => i ? g.lineTo(h[0], h[1]) : g.moveTo(h[0], h[1])); g.stroke(); }   /* estela curva */
        const br = .7 + p.q * .6; glow(g, p.x, p.y, hh * .55 * br, '#FFE58A', .3); glow(g, p.x, p.y, hh * .2 * br, '#FFFFFF', .5);   /* brilla más mientras vuela */
        const izq = Math.cos(p.ang) < 0; spr(g, 'sol_semilla', 0, p.x, p.y, hh * (.7 + p.q * .2), { add: 1, esp: izq, rot: izq ? p.ang - Math.PI : p.ang });
        orbeSol(g, p.x, p.y, hh * .06 * br, t, 1); } }
      g.restore(); }
  };
  /* ================= g70 · AGUJERO NEGRO: se abre frente a la rival, la arrastra por el suelo, la levanta, la escupe hacia arriba y cae de golpe =================
     El agujero es un RESTO de fondo ('agjV', bg:1) anclado al campo: nunca sigue a nadie. A la rival la mueve mueveB() (la luciérnaga se desplaza de verdad,
     con sus poses de siempre: frena, sale despedida, cae en picada y aterriza). Tiempos (u = t − pre): 0 se abre · .3–1 la arrastra · 1 la atrapa (1.er daño)
     · 1–1.55 la levanta girando · 1.55 la escupe y el agujero desaparece · 1.7–2.2 cae · 2.2 se estrella (2.º daño) · después se levanta y vuelve a su lugar. */
  const AGJ = { abre: .3, atrapa: 1, sube: 1.55, cima: 1.7, cae: 2.2 };
  function agjU(t) { return t - S.pre; }
  function agjPos() {   /* el lugar del agujero: delante de la rival (entre ella y quien lo lanza), a la altura del pecho; se fija una sola vez */
    if (S.agj) return S.agj; const l = API.lugar(S.b), T = cuerpo(S.b), hh = T.hh;
    S.agj = { x: l.x + l.dir * hh * 1.05, y: T.pie - hh * .62, pie: T.pie, lx: l.x, hh }; return S.agj; }
  function dibAgujero(g, W, H, r) {   /* el agujero negro (de GPT, girando) con el centro bien oscuro y anillos de gravedad en el piso */
    const u = r.t, hh = r.hh, sc = u < .3 ? ease(u / .3) : r.fin != null ? Math.max(0, 1 - (u - r.fin) / .14) : 1;
    if (sc <= 0) return; const w = hh * 1.9 * sc * (1 + .04 * Math.sin(u * 9));
    g.globalCompositeOperation = 'lighter'; spr(g, 'agj_suelo', 0, r.x, r.pie + hh * .05, hh * 3.4 * sc, { add: 1, a: .75 });
    glow(g, r.x, r.y, w * .9, '#7A3AE0', .35);
    g.globalCompositeOperation = 'source-over'; const gr = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, w * .3); gr.addColorStop(0, 'rgba(2,0,8,.98)'); gr.addColorStop(.75, 'rgba(8,2,22,.9)'); gr.addColorStop(1, 'rgba(20,6,40,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(r.x, r.y, w * .3, 0, PI2); g.fill();   /* el centro, completamente oscuro */
    g.globalCompositeOperation = 'lighter'; spr(g, 'agj_vortice', 0, r.x, r.y, w, { add: 1, rot: -u * 5.5, a: .95 });
    spr(g, 'agj_vortice', 0, r.x, r.y, w * .72, { add: 1, rot: -u * 8 + 1.7, a: .45 });
    for (let k = 0; k < 3; k++) { const R0 = w * (.62 + k * .16), ph = -u * (4 + k * 1.5) + k * 2; g.globalAlpha = .45; g.strokeStyle = k === 1 ? '#FFD27A' : '#C9A0FF'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(r.x, r.y, R0, R0 * .34, -.25, ph, ph + 2.2); g.stroke(); }   /* anillos gravitacionales */
    g.globalAlpha = 1; }
  HK.agujero = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:6'; if (ps === 'carga') return 'y:9'; if (ps === 'cast') return 'y:4'; if (ps === 'apunta' || ps === 'lanza' || ps === 'viaje') return 'y:9'; const q = qDe(t, S.I, S.pre + S.P); return q < .3 ? 'y:9' : null; },
    cuadroB(t, ps) { if (!API.esMain || !API.esMain(S.b)) return null; const u = agjU(t);
      if (S.falla) return u > .3 && u < 1.1 ? 'y:29' : null;
      if (u < .3) return null; if (u < AGJ.atrapa) return 'y:29'; if (u < AGJ.sube) return 'y:23'; if (u < AGJ.cima) return 'y:27'; if (u < AGJ.cae) return 'y:26';
      const q = qDe(t, S.I, S.pre + S.P); return q < .3 ? 'y:21' : q < .6 ? 'y:31' : null; },
    mueve(o, t, ps, l, hh) { o.tilt *= .3; if (ps === 'carga' || ps === 'cast') o.x -= l.dir * hh * .04; },
    mueveB(o, t, ps, l, hh0) { const u = agjU(t); if (u < AGJ.abre) return; const P = agjPos(), hh = P.hh;
      if (S.falla) { const k = u < AGJ.atrapa ? .22 * eio(qDe(u, AGJ.abre, AGJ.atrapa)) : .22 * (1 - eio(qDe(u, AGJ.atrapa, AGJ.atrapa + .4))); o.x = l.x + (P.x - l.x) * k; o.y = l.y; o.tilt = 0; return; }
      let k = 1, up = 0;
      if (u < AGJ.atrapa) { const q = qDe(u, AGJ.abre, AGJ.atrapa); k = q * q * (.3 + .7 * q); o.x = l.x + (P.x - l.x) * k + Math.sin(u * 60) * hh * .012; o.y = l.y; o.rot = -l.dir * .12 * q; o.tilt = 0; return; }   /* se resiste, pero la arrastra por el suelo */
      if (u < AGJ.sube) { const q = qDe(u, AGJ.atrapa, AGJ.sube); up = hh * 1.1 * eio(q); o.rot = Math.sin(u * 18) * .35; }   /* la gravedad la levanta, girando */
      else if (u < AGJ.cima) { const q = qDe(u, AGJ.sube, AGJ.cima); up = hh * (1.1 + .55 * ease(q)); o.rot = Math.sin(u * 10) * .2 * (1 - q); }   /* la escupe hacia arriba */
      else if (u < AGJ.cae) { const q = qDe(u, AGJ.cima, AGJ.cae); up = hh * 1.65 * (1 - q * q); o.rot = l.dir * .25 * q; }   /* cae de golpe */
      else { const q = qDe(t, S.I, S.pre + S.P); k = 1 - eio(cl((q - .35) / .6, 0, 1)); up = 0; o.rot = 0; if (q < .12) o.y += hh * .05 * (1 - q / .12); }   /* se levanta y vuelve a su lugar */
      o.x = l.x + (P.x - l.x) * k; o.y = (u < AGJ.cae ? l.y : o.y) - up; o.tilt = 0; if (up > hh * .05) o.vuela = 1; },
    paso(dt, t, ps, hh) { const u = agjU(t), M = mano(S.a);
      if (ps === 'carga' || ps === 'cast') { if (Math.random() < dt * 30) { const a = rnd(0, PI2), r = hh * rnd(.3, .6); add({ x: M.x + Math.cos(a) * r, y: M.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, vida: .35, s: rnd(1, 2.2), c: Math.random() < .5 ? '#C9A0FF' : '#FFD27A', add: 1 }); } return; }
      if (u < 0) return; const P = agjPos();
      if (!S.agjR) { S.agjR = { k: 'agjV', bg: 1, x: P.x, y: P.y, pie: P.pie, hh: P.hh, t: 0, d: 2.2, fin: null }; RESTOS.push(S.agjR); API.shake(8); RESTOS.push({ k: 'onda2', x: P.x, y: P.y, r: P.hh * 1.3, c: '#C9A0FF', t: 0, d: .4 }); }
      const R = S.agjR, B = cuerpo(S.b);
      if (u >= AGJ.abre && u < AGJ.atrapa && Math.random() < dt * 60) { const sx = P.x + rnd(-1, 1) * P.hh * 2.6, sy = P.pie - rnd(0, 6); add({ x: sx, y: sy, vx: (P.x - sx) * 2.2, vy: (P.y - sy) * 2.2, vida: .45, s: rnd(2, 4), c: ['#8A7058', '#5E4A38', '#C9A0FF'][(Math.random() * 3) | 0], roca: Math.random() < .5 ? 1 : 0, add: Math.random() < .5 ? 0 : 1, r: rnd(0, 6), rot: rnd(-8, 8) }); }   /* el suelo es arrastrado */
      if (u >= AGJ.abre && u < AGJ.atrapa) API.shake(2 + 4 * qDe(u, AGJ.abre, AGJ.atrapa));
      if (!S.agj1 && u >= AGJ.atrapa) { S.agj1 = 1; if (API.baja) API.baja(S.b); API.shake(S.falla ? 6 : 14); API.vib(S.falla ? [15] : [40, 20, 40]);
        if (!S.falla && S.e.agj && API.num) API.num(S.b, '−' + S.e.agj[0], '#D7B8FF', false);
        RESTOS.push({ k: 'esfera', x: P.x, y: P.y, r: P.hh * .7, c: '#B57CFF', t: 0, d: .35 });
        if (S.falla) { R.fin = R.t; R.d = R.t + .2; RESTOS.push({ k: 'onda2', x: P.x, y: P.y, r: P.hh * 1.6, c: '#E6C8FF', t: 0, d: .35 }); }
        else for (let i = 0; i < 14; i++) add({ x: P.x, y: P.y, vx: 0, vy: 0, vida: rnd(.6, .9), s: rnd(3, 6), c: i % 3 ? '#6E5A48' : '#C9A0FF', roca: i % 3 ? 1 : 0, add: i % 3 ? 0 : 1, r: rnd(0, 6), rot: rnd(-10, 10), orb: { cx: P.x, cy: P.y - P.hh * .4, a: rnd(0, PI2), r: P.hh * rnd(.7, 1.1), w: rnd(8, 13), up: -P.hh * 1.2 } }); }   /* fragmentos de roca que giran con ella */
      if (S.falla) return;
      if (u >= AGJ.atrapa && u < AGJ.sube && Math.random() < dt * 40) add({ x: B.x + rnd(-.6, .6) * P.hh, y: B.y + rnd(-.3, .6) * P.hh, vx: rnd(-40, 40), vy: -rnd(80, 220), vida: rnd(.3, .6), s: rnd(1.4, 2.8), c: Math.random() < .5 ? '#C9A0FF' : '#FFFFFF', add: 1 });
      if (!S.agj2 && u >= AGJ.sube) { S.agj2 = 1; R.fin = R.t; R.d = R.t + .16; API.shake(12); RESTOS.push({ k: 'blanco', t: 0, d: .16, a: .14, c: '#D7B8FF' }); RESTOS.push({ k: 'onda2', x: P.x, y: P.y, r: P.hh * 2.2, c: '#C9A0FF', t: 0, d: .4 }); RESTOS.push({ k: 'estFlash', x: P.x, y: P.y, r: P.hh * .25, c: '#C9A0FF', t: 0, d: .25, a: .8 });
        for (let i = 0; i < 18; i++) { const a = rnd(-Math.PI * .9, -Math.PI * .1), v = rnd(250, 650); add({ x: P.x, y: P.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, vida: rnd(.4, .8), s: rnd(1.5, 3), c: i % 2 ? '#C9A0FF' : '#FFFFFF', add: 1, dr: .97 }); } }   /* la escupe y el agujero desaparece de golpe */
      if (u >= AGJ.cima && u < AGJ.cae && Math.random() < dt * 50) add({ x: B.x + rnd(-.25, .25) * P.hh, y: B.y - P.hh * .3, vx: rnd(-20, 20), vy: -rnd(40, 120), vida: .3, s: rnd(1.4, 2.6), c: '#C9A0FF', add: 1 });   /* estela de la caída */
    },
    impacto() { const P = agjPos(), hh = P.hh, x = P.x, piso = P.pie; if (S.falla) return;   /* se estrella contra el suelo */
      API.shake(28); API.vib([70, 30, 100]); if (API.stop) API.stop(.12);
      RESTOS.push({ k: 'pieza', pz: 'agj_boom', n: 1, x, y: piso + hh * .08, w: hh * 3.6, t: 0, d: 1, add: 1, a: .9 });
      RESTOS.push({ k: 'onda', x, y: piso, r: hh * 3.2, c: '#B57CFF', t: 0, d: .7 }); RESTOS.push({ k: 'onda', x, y: piso, r: hh * 2.2, c: '#FFD27A', t: -.06, d: .6 });
      RESTOS.push({ k: 'grietas', x, y: piso, n: 9, L: hh * 1.8, c: '#C9A0FF', t: 0, d: 2, s: Math.random() * 6 });
      for (let i = 0; i < 26; i++) add({ x: x + rnd(-.5, .5) * hh, y: piso - 4, vx: rnd(-1, 1) * 480, vy: -rnd(250, 760), g: 1300, vida: rnd(.7, 1.3), s: rnd(3, 8), c: ['#6A5A4A', '#8A7660', '#4A3A2A'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) });   /* tierra y piedras */
      for (let i = 0; i < 30; i++) { const a = rnd(-Math.PI, 0), v = rnd(200, 700); add({ x, y: piso - hh * .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, vida: rnd(.4, .9), s: rnd(1.5, 3.5), c: i % 3 ? '#C9A0FF' : '#FFD27A', add: 1, dr: .95 }); }
      for (let i = 0; i < 6; i++) add({ x: x + rnd(-.8, .8) * hh, y: piso - rnd(0, 10), vx: rnd(-60, 60), vy: -rnd(10, 40), vida: rnd(.8, 1.3), s: rnd(14, 24), c: 'rgba(120,100,80,.5)', humo: 1, a: .5 }); },   /* polvo que se disipa */
    dib(g, t, ps, hh) { const M = mano(S.a), u = agjU(t); g.save(); g.globalCompositeOperation = 'lighter';
      if (ps === 'carga' || ps === 'cast') { const q = qDe(t, S.c.pre[0], S.pre); glow(g, M.x, M.y, hh * (.25 + .2 * q), '#9A5AF0', .6); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,0,14,.9)'; g.beginPath(); g.arc(M.x, M.y, hh * .05 * (.5 + q), 0, PI2); g.fill(); }   /* un agujerito en la mano */
      if (!S.falla && u >= AGJ.atrapa && u < AGJ.cima) { const B = cuerpo(S.b), q = qDe(u, AGJ.atrapa, AGJ.cima); g.globalCompositeOperation = 'lighter';   /* espirales violetas alrededor de ella */
        for (let k = 0; k < 3; k++) { const R0 = hh * (.55 + k * .22), ph = u * (9 + k * 3) + k * 2.1, yy = B.y + hh * (.3 - k * .3); g.globalAlpha = .65 * (1 - q * .4); g.strokeStyle = k === 1 ? '#FFD27A' : '#B57CFF'; g.lineWidth = 2.2 - k * .4; g.beginPath(); g.ellipse(B.x, yy, R0, R0 * .3, 0, ph, ph + Math.PI * 1.3); g.stroke(); } }
      g.restore(); }
  };
  /* ================= g71 · RODAMIENTO ESPINOSO: se enrolla (su propio dibujo, con las alas) y gira cada vez más rápido, embiste, arrastra a la rival
     con varios golpes, derrapa, se desenrolla y vuelve volando. Todo en código sobre la luciérnaga de siempre: giro real del sprite, copias de
     movimiento (motion blur), esfera de energía, círculos de velocidad, líneas de velocidad, hojas y espinas despedidas. Solo el aro del piso es de GPT. ---------- */
  const ROD = { empuja: .56, frena: .9, vuelve: 1.55, golpes: [0, .15, .3, .45] };
  function rodW(t) {   /* velocidad de giro (vueltas por segundo × 2π) */
    const c = S.c, ps = parte(t);
    if (ps === 'prep') return 0; if (ps === 'carga') return 6 + 30 * qDe(t, c.pre[0], c.pre[0] + c.pre[1]); if (ps === 'cast' || ps === 'apunta' || ps === 'lanza' || ps === 'viaje') return 42;
    const u = t - S.I; if (u < ROD.empuja) return 42; if (u < ROD.frena) return 42 * (1 - qDe(u, ROD.empuja, ROD.frena)) + 4; return 0; }
  function rodEmpuje(hh, d) {   /* cuánto la arrastra: nunca fuera de la pantalla */
    if (S.falla) return 0; if (S.rodP != null) return S.rodP; const T = cuerpo(S.b), lib = d > 0 ? VW - hh * .75 - T.x : T.x - hh * .75; return (S.rodP = Math.max(0, Math.min(hh * 1.25, lib))); }
  function rodRueda(t) { const ps = parte(t), u = t - S.I; return ps === 'carga' || ps === 'cast' || ps === 'apunta' || ps === 'lanza' || ps === 'viaje' || (ps === 'final' && u < ROD.frena); }
  function rodPos(t, l, hh) {   /* dónde está la bola (x del centro y cuánto baja) */
    const c = S.c, ps = parte(t), d = l.dir, T = S.rodT || (S.rodT = { x: cuerpo(S.b).x, pie: cuerpo(S.b).pie }), push = rodEmpuje(hh, d), tx = T.x - d * hh * .62, atras = hh * .14;
    if (ps === 'prep') return { x: l.x, baja: hh * .05 * qDe(t, 0, c.pre[0]) };
    if (ps === 'carga' || ps === 'cast') return { x: l.x - d * atras * eio(qDe(t, c.pre[0], S.pre)), baja: hh * .16 };
    if (ps === 'apunta' || ps === 'lanza' || ps === 'viaje') { const q = qDe(t, S.L, S.I); return { x: l.x - d * atras + (tx - l.x + d * atras) * Math.pow(q, 1.4), baja: hh * .16 }; }
    const u = t - S.I;
    if (u < ROD.empuja) return { x: tx + d * push * ease(u / ROD.empuja), baja: hh * .16 };
    if (u < ROD.frena) { const q = qDe(u, ROD.empuja, ROD.frena); return { x: tx + d * (push + hh * .22 * ease(q)), baja: hh * .16 }; }   /* derrapa */
    const q = qDe(u, ROD.frena, ROD.vuelve), x0 = tx + d * (push + hh * .22); return { x: x0 + (l.x - x0) * eio(q), baja: -Math.sin(q * Math.PI) * hh * .55 }; }   /* vuelve volando, en arco */
  HK.rodamiento = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:21'; if (rodRueda(t)) return 'y:5'; const q = qDe(t - S.I, ROD.frena, ROD.vuelve); return q < .25 ? 'y:30' : q < .75 ? 'y:27' : q < 1 ? 'y:31' : null; },   /* agachada → bola → se desenrolla y vuela de vuelta */
    cuadroB(t, ps) { if (!API.esMain || !API.esMain(S.b) || S.falla) return null; const u = t - S.I; if (u < 0) return null; return u < ROD.empuja ? 'y:23' : u < ROD.frena + .2 ? 'y:22' : null; },
    mueve(o, t, ps, l, hh) { const P = rodPos(t, l, hh); o.x = P.x; o.y = l.y + P.baja; o.tilt = 0; S.rodAng = S.rodAng || 0; o.rot = rodRueda(t) ? S.rodAng : 0; if (P.baja < -hh * .05) o.vuela = 1; },
    mueveB(o, t, ps, l, hh) { if (S.falla) return; const u = t - S.I; if (u < 0) return; const d = API.lugar(S.a).dir, push = rodEmpuje(tam(), d);
      const k = u < ROD.empuja ? ease(u / ROD.empuja) : u < ROD.frena + .15 ? 1 : 1 - eio(qDe(u, ROD.frena + .15, ROD.vuelve)); o.x = l.x + d * push * k; if (u < ROD.empuja) o.y += Math.sin(u * 50) * hh * .015; },   /* la arrastra hacia atrás y después vuelve */
    paso(dt, t, ps, hh) { const c = S.c, B = cuerpo(S.a), d = B.dir, w = rodW(t); S.rodAng = (S.rodAng || 0) + w * dt * d;
      if (ps === 'carga' && !S.rodAro) { S.rodAro = 1; RESTOS.push({ k: 'pieza', pz: 'rod_aro', n: 1, x: B.x, y: B.pie, w: hh * 2.6, t: 0, d: c.pre[1] + c.pre[2] + .3, add: 1, a: .85 }); RESTOS.push({ k: 'estFlash', x: B.x, y: B.y, r: hh * .2, c: '#9BF05A', t: 0, d: .25, a: .8 }); }   /* destello verde al enrollarse */
      if (rodRueda(t) && w > 8) { const n = dt * w * 1.6;   /* hojas y espinas despedidas por el giro (salen tangentes) */
        for (let i = 0; i < n; i++) { const a = rnd(0, PI2), r = hh * .36, tx = -Math.sin(a) * d, ty = Math.cos(a) * d, v = rnd(160, 380), hoja = Math.random() < .6;
          add({ x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r, vx: tx * v - (ps === 'viaje' ? d * 200 : 0), vy: ty * v - 40, g: 500, vida: rnd(.35, .7), s: hoja ? rnd(3, 5) : rnd(2, 3.5), c: hoja ? (Math.random() < .5 ? '#7BE36A' : '#C8FF9A') : '#E8FFB0', hoja: hoja ? 1 : 0, frag: hoja ? 0 : 1, add: hoja ? 0 : 1, r: a, rot: rnd(-12, 12), dr: .96 }); }
        if (ps === 'viaje' || (ps === 'final' && t - S.I < ROD.frena)) for (let i = 0; i < 2; i++) add({ x: B.x - d * hh * rnd(.2, .5), y: B.pie - rnd(0, 6), vx: -d * rnd(40, 160), vy: -rnd(20, 90), vida: rnd(.4, .8), s: rnd(10, 18), c: 'rgba(200,180,140,.5)', humo: 1, a: .45 }); }   /* polvo del suelo */
      if (ps === 'final' && !S.falla) { const u = t - S.I; S.rodG = S.rodG == null ? -1 : S.rodG;   /* los golpes del arrastre */
        for (let j = 0; j < ROD.golpes.length; j++) if (S.rodG < j && u >= ROD.golpes[j]) { S.rodG = j; const T = cuerpo(S.b), x = (B.x + T.x) / 2, y = T.y + hh * .05;
          API.shake(j === 0 ? 16 : 8); API.vib(j === 0 ? [40, 20, 30] : [18]); if (API.stop && j === 0) API.stop(.09);
          if (typeof SENSA !== 'undefined') SENSA.golpe(x, y, 'nat', j === 0 ? .8 : .45, d, { piso: T.pie, crit: false });
          RESTOS.push({ k: 'estFlash', x, y, r: hh * (j === 0 ? .26 : .15), c: '#C8FF9A', t: 0, d: .2, a: .85 }); if (j === 0) RESTOS.push({ k: 'onda', x: T.x, y: T.pie, r: hh * 1.8, c: '#9BF05A', t: 0, d: .5 }); } }
      if (ps === 'final' && S.falla && !S.rodF) { S.rodF = 1; const T = cuerpo(S.b); RESTOS.push({ k: 'onda2', x: B.x + d * hh * .4, y: B.y, r: hh * .9, c: '#C8FF9A', t: 0, d: .3 }); API.shake(6); }
      if (ps === 'final') { const u = t - S.I; if (u >= ROD.empuja && u < ROD.frena && Math.random() < dt * 40) add({ x: B.x + d * hh * .3, y: B.pie - 2, vx: d * rnd(80, 260), vy: -rnd(80, 260), g: 900, vida: rnd(.25, .5), s: rnd(1.4, 2.6), c: '#FFE58A', add: 1 });   /* chispas del derrape */
        if (u >= ROD.frena && !S.rodAbre) { S.rodAbre = 1; for (let i = 0; i < 10; i++) add({ x: B.x + rnd(-.4, .4) * hh, y: B.y + rnd(-.3, .3) * hh, vx: rnd(-60, 60), vy: rnd(-80, 20), g: 140, vida: rnd(.9, 1.5), s: rnd(3, 5), c: Math.random() < .5 ? '#7BE36A' : '#C8FF9A', hoja: 1, r: rnd(0, 6), rot: rnd(-5, 5), dr: .97 }); } }   /* se desenrolla: caen hojas */
    },
    impacto() {},
    dib(g, t, ps, hh) { if (!rodRueda(t) || ps === 'prep') return; const B = cuerpo(S.a), d = B.dir, w = rodW(t), k = Math.min(1, w / 42), c = S.c;
      g.save(); g.globalCompositeOperation = 'lighter';
      glow(g, B.x, B.y, hh * (.55 + .15 * k), '#5FD04A', .35 + .2 * k); glow(g, B.x, B.y, hh * .3, '#E8FFB0', .25 * k);   /* esfera de energía verde */
      if (typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cpose')) { g.globalCompositeOperation = 'source-over';   /* copias de movimiento: el giro se ve como un borrón */
        for (let i = 1; i <= 3; i++) { const oc = { ctx: g, esp: d < 0, rot: (S.rodAng || 0) - d * i * .38 * k, a: .2 * k / i }; if (!(API.copia && API.copia(S.a, B.x, B.y, hh, oc))) VFX.piezaSQ('cpose', 5, B.x, B.y, hh * c.kh, oc); }   /* g103 */ g.globalCompositeOperation = 'lighter'; }
      for (let i = 0; i < 3; i++) { const R0 = hh * (.42 + i * .08), ph = (S.rodAng || 0) * (1 + i * .3) + i * 2; g.globalAlpha = (.5 - i * .12) * k; g.strokeStyle = i === 1 ? '#FFE58A' : '#9BF05A'; g.lineWidth = 3 - i * .7; g.lineCap = 'round'; g.beginPath(); g.arc(B.x, B.y, R0, ph, ph + 2.4); g.stroke(); }   /* círculos de velocidad */
      if (ps === 'viaje' || ps === 'lanza') { const q = qDe(t, S.L, S.I); for (let i = 0; i < 7; i++) { const yy = B.y + (i - 3) * hh * .1, L = hh * (.8 + ((i * 37) % 5) * .2) * (.5 + q); g.globalAlpha = .45 - Math.abs(i - 3) * .06; g.strokeStyle = i % 2 ? '#C8FF9A' : '#7BE36A'; g.lineWidth = 2.4 - Math.abs(i - 3) * .3; g.beginPath(); g.moveTo(B.x - d * hh * .35, yy); g.lineTo(B.x - d * (hh * .35 + L), yy); g.stroke(); } }   /* líneas de velocidad */
      g.restore(); }
  };
  function tick(api, e) { API = api; if (!API) return; const hh = tam(), B = cuerpo(e.a);
    if (e.k === 'lava') { for (let i = 0; i < 20; i++) add({ x: B.x + rnd(-.4, .4) * hh, y: B.pie - 2, vx: rnd(-40, 40), vy: -rnd(150, 400), vida: rnd(.4, .8), s: rnd(4, 8), c: ['#FFE2A0', '#FF9A2A', '#FF5A12'][i % 3], llama: 1, add: 1 }); RESTOS.push({ k: 'pilar', x: B.x, y: B.pie, w: hh * .5, h: hh * 2.4, c: '#FF7A2A', t: 0, d: .6 }); }
    if (e.k === 'corte') { RESTOS.push({ k: 'corteGPT', x: B.x, y: B.y - hh * .1, w: hh * 1.6, dir: 1, t: 0, d: .45 }); RESTOS.push({ k: 'rayitos', x: B.x, y: B.y, r: hh * .8, c: '#FFF0A8', t: 0, d: .4 }); }
  }
  /* ---------- g66 · Raíces · Abrazo de la naturaleza: corren bajo tierra (ancladas al escenario, nunca siguen a la luciérnaga), persiguen a la rival y la atrapan ---------- */
  function vinea(g, x0, y0, x1, y1, w, t, s, k) {   /* una raíz viva: curva, marrón, con vetas verdes que brillan */
    const mx = (x0 + x1) / 2 + Math.sin(s) * w * 6, my = (y0 + y1) / 2 - Math.cos(s * 1.3) * w * 4;
    g.lineCap = 'round'; g.strokeStyle = '#3A2614'; g.lineWidth = w * 1.25; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); g.stroke();
    g.strokeStyle = '#6E4A2A'; g.lineWidth = w * .8; g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#9BF05A'; g.lineWidth = Math.max(1, w * .22); g.globalAlpha = .55 + .35 * Math.sin(t * 6 + s); g.setLineDash([w * 1.2, w * 1.8]); g.lineDashOffset = -t * 40; g.stroke(); g.restore();
  }
  HK.raices = {
    cuadro(t, ps) { if (ps === 'prep') return 'y:8'; if (ps === 'carga') return 'y:15'; if (ps === 'cast' || ps === 'apunta') return 'y:9'; if (ps === 'lanza' || ps === 'viaje') return 'y:4'; const q = qDe(t, S.I, S.pre + S.P); return q < .7 ? 'y:9' : null; },
    paso(dt, t, ps, hh) {
      const c = S.c, A = cuerpo(S.a);
      if (!S.rz && t >= S.L) { const T = cuerpo(S.b); S.rz = { x0: A.x + A.dir * hh * .45, x1: T.x, y0: A.pie, y1: T.pie, t0: t }; RESTOS.push({ k: 'raizCamino', x0: S.rz.x0, y0: S.rz.y0, x1: S.rz.x1, y1: S.rz.y1, dur: S.I - t, t: 0, d: S.I - t + 1.8, s: Math.random() * 6 });   /* fijo en el suelo */
        for (let i = 0; i < 16; i++) add({ x: S.rz.x0 + rnd(-.3, .3) * hh, y: S.rz.y0 - 4, vx: rnd(-120, 120), vy: -rnd(150, 400), g: 1100, vida: rnd(.6, 1), s: rnd(3, 6), c: ['#6A4A2A', '#8A6A44'][i % 2], roca: 1, r: rnd(0, 6), rot: rnd(-10, 10) }); }
      if (S.rz && t < S.I) { const q = qDe(t, S.rz.t0, S.I), x = S.rz.x0 + (S.rz.x1 - S.rz.x0) * q, y = S.rz.y0 + (S.rz.y1 - S.rz.y0) * q;   /* polvo, piedras y hojas por donde pasa */
        for (let i = 0; i < 2; i++) add({ x: x + rnd(-10, 10), y: y - 2, vx: rnd(-60, 60), vy: -rnd(80, 260), g: 900, vida: rnd(.4, .8), s: rnd(2.5, 5), c: ['#6A4A2A', '#8A6A44', '#5A4A3C'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-10, 10) });
        if (Math.random() < .5) add({ x, y: y - 4, vx: rnd(-40, 40), vy: -rnd(60, 180), g: 300, vida: rnd(.6, 1), s: rnd(4, 6), c: '#7BC84A', hoja: 1, r: rnd(0, 6), rot: rnd(-10, 10) });
        if (Math.random() < .4) add({ x, y: y - 6, vx: rnd(-20, 20), vy: -rnd(10, 30), vida: rnd(.8, 1.4), s: hh * rnd(.1, .18), c: '#8A7660', a: .3, humo: 1 }); }
    },
    impacto() {
      const hh = tam(), T = cuerpo(S.b), chico = S.falla, x = S.rz ? S.rz.x1 : T.x, piso = S.rz ? S.rz.y1 : T.pie;
      if (!chico && API.vuela && API.vuela(S.b)) { API.baja(S.b); API.num(S.b, '¡La bajan al suelo!', '#9BF05A', 0); }   /* si vuela, la arrastran al suelo */
      API.shake(chico ? 8 : 20); API.cam(0, chico ? 6 : 14, .3); API.vib(chico ? [20] : [40, 30, 60]); if (API.stop && !chico) API.stop(.08);
      RESTOS.push({ k: 'raizG', x, y: piso, id: S.b, a: S.a, t: 0, d: chico ? 1.4 : 3.4, ok: !chico, s: Math.random() * 6 });   /* clavadas donde aparecieron */
      RESTOS.push({ k: 'onda', x, y: piso, r: hh * 2, c: '#9BF05A', t: 0, d: .6 }); RESTOS.push({ k: 'grietas', x, y: piso, n: 8, L: hh * 1.2, c: '#9BF05A', t: 0, d: 3, s: Math.random() * 6 }); RESTOS.push({ k: 'polvo', x, y: piso, r: hh * 1.1, c: '#8A7660', t: 0, d: 1 });
      for (let i = 0; i < 40; i++) add({ x: x + rnd(-.6, .6) * hh, y: piso - 4, vx: rnd(-260, 260), vy: -rnd(250, 700), g: 1300, vida: rnd(.6, 1.2), s: rnd(3, 8), c: ['#6A4A2A', '#8A6A44', '#5A4A3C'][i % 3], roca: 1, r: rnd(0, 6), rot: rnd(-14, 14) });
      for (let i = 0; i < 18; i++) add({ x: x + rnd(-.5, .5) * hh, y: piso - 6, vx: rnd(-200, 200), vy: -rnd(200, 500), g: 600, vida: rnd(.8, 1.4), s: rnd(4, 7), c: i % 2 ? '#7BC84A' : '#9BF05A', hoja: 1, r: rnd(0, 6), rot: rnd(-12, 12) });
      if (!chico && S.e.veneno) RESTOS.push({ k: 'venB', id: S.b, t: 0, d: 9 });
    },
    dib(g, t, ps, hh) {
      if (ps === 'carga' || ps === 'cast' || ps === 'apunta') { const A = cuerpo(S.a), q = ps === 'carga' ? qDe(t, S.c.pre[0], S.c.pre[0] + S.c.pre[1]) : 1; g.globalCompositeOperation = 'lighter'; glow(g, A.x + A.dir * hh * .4, A.pie, hh * (.5 + q * .6), '#9BF05A', .45 * q);
        g.strokeStyle = '#C8FF8A'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.globalAlpha = .5 * q; g.beginPath(); g.ellipse(A.x + A.dir * hh * .4, A.pie, hh * (.4 + i * .25) * q, hh * .08 * q, 0, 0, PI2); g.stroke(); } g.globalAlpha = 1; }
    }
  };
  function dibRaizCamino(g, r, hh) {   /* la raíz corre bajo tierra: surco que se abre y puntas que asoman */
    const pr = Math.min(1, r.t / r.dur), a = r.t > r.d - .6 ? (r.d - r.t) / .6 : 1, n = 14, xe = r.x0 + (r.x1 - r.x0) * pr; g.globalAlpha = a;
    g.strokeStyle = 'rgba(40,26,14,.9)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(r.x0, r.y0); for (let i = 1; i <= n; i++) { const u = i / n * pr; g.lineTo(r.x0 + (r.x1 - r.x0) * u, r.y0 + (r.y1 - r.y0) * u + Math.sin(u * 20 + r.s) * 3); } g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#9BF05A'; g.lineWidth = 2; g.globalAlpha = a * .7; g.stroke(); g.restore();
    for (let i = 0; i < 7; i++) { const u = (i + .5) / 7; if (u > pr) break; const x = r.x0 + (r.x1 - r.x0) * u, y = r.y0 + (r.y1 - r.y0) * u, h = hh * (.18 + .12 * Math.sin(i * 2.7 + r.s)) * Math.min(1, (pr - u) * 6); vinea(g, x, y + 2, x + Math.sin(i + r.s) * hh * .12, y - h, hh * .05, r.t, i + r.s, 1); }
    glow(g, xe, r.y0 + (r.y1 - r.y0) * pr, hh * .3, '#9BF05A', .5 * a * (pr < 1 ? 1 : 0));
  }
  function dibRaizG(g, r, hh) {   /* las raíces de GPT salen de la tierra, se enroscan en la rival, le chupan la vida y al final se meten de nuevo */
    if (!API) return; const q = r.t, sube = ease(Math.min(1, q / .35)), baja = r.t > r.d - .7 ? ease((r.t - (r.d - .7)) / .7) : 0, alto = sube * (1 - baja), B = cuerpo(r.id);
    g.save(); g.beginPath(); g.rect(r.x - hh * 3, r.y - hh * 4, hh * 6, hh * 4 + hh * .04); g.clip();
    const sw = Math.sin(r.t * 2.6 + r.s) * .04; g.translate(r.x, r.y + hh * 1.6 * (1 - alto)); g.rotate(sw); g.translate(-r.x, -r.y);
    spr(g, 'raices_gpt', 0, r.x, r.y + hh * .05, hh * 1.6 * (r.ok ? 1 : .7), { a: Math.min(1, alto * 1.3) });
    g.globalCompositeOperation = 'lighter'; spr(g, 'raices_gpt', 0, r.x, r.y + hh * .05, hh * 1.6 * (r.ok ? 1 : .7), { a: alto * (.12 + .1 * Math.sin(r.t * 5)), add: 1 }); g.restore();
    if (r.ok && alto > .2) {   /* se enroscan en las piernas y el cuerpo */
      const top = B.y - hh * .1, k = Math.min(1, (q - .2) / .6) * (1 - baja); g.save();
      for (let i = 0; i < 3; i++) { const ph = i * 2.1, y0 = r.y, h = (r.y - top) * k; g.beginPath(); g.lineCap = 'round';
        for (let j = 0; j <= 24; j++) { const u = j / 24, yy = y0 - h * u, xx = B.x + Math.sin(u * 9 + ph + r.t * 1.5) * hh * (.24 - u * .06); j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
        g.strokeStyle = '#3A2614'; g.lineWidth = hh * .075; g.stroke(); g.strokeStyle = '#7A5230'; g.lineWidth = hh * .045; g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#9BF05A'; g.lineWidth = 1.5; g.globalAlpha = .7; g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      g.restore();
      if (q > .5 && q < r.d - .8) { const A = cuerpo(r.a); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.strokeStyle = '#9BF05A'; g.lineWidth = 5; g.beginPath(); g.moveTo(B.x, B.y); g.quadraticCurveTo((B.x + A.x) / 2, Math.min(B.y, A.y) - hh * .9, A.x, A.y); g.stroke(); g.restore();   /* la vida que se va hacia ella */
        if (Math.random() < .6) { const u = Math.random(); add({ x: B.x + (A.x - B.x) * u, y: B.y + (A.y - B.y) * u - Math.sin(u * Math.PI) * hh * .9 * .5, vx: (A.x - B.x) * .8, vy: rnd(-30, 30), vida: rnd(.3, .6), s: rnd(2, 3.5), c: Math.random() < .5 ? '#9BF05A' : '#E8FFB0', add: 1 }); } }
    }
    if (baja > 0 && Math.random() < .6) add({ x: r.x + rnd(-.6, .6) * hh, y: r.y - rnd(0, .4) * hh, vx: rnd(-30, 30), vy: -rnd(30, 90), vida: rnd(.5, 1), s: rnd(1.5, 3), c: '#9BF05A', add: 1 });   /* se van dejando partículas verdes */
  }
  function dibVenB(g, r, hh) {   /* calavera verde: envenenada */
    if (!API) return; const B = cuerpo(r.id), x = B.x - hh * .5, y = B.y - hh * 1.05, a = Math.min(1, r.t / .2) * (r.t > r.d - .5 ? (r.d - r.t) / .5 : 1), p = 1 + .06 * Math.sin(r.t * 6);
    g.translate(x, y); g.scale(p, p); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, hh * .22, '#9BF05A', .5); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#B8F05A'; g.beginPath(); g.arc(0, -hh * .02, hh * .085, 0, PI2); g.fill(); g.fillRect(-hh * .05, hh * .03, hh * .1, hh * .05);
    g.fillStyle = '#1A2A0A'; g.beginPath(); g.arc(-hh * .032, -hh * .02, hh * .022, 0, PI2); g.arc(hh * .032, -hh * .02, hh * .022, 0, PI2); g.fill();
    g.font = 'bold ' + Math.round(hh * .12) + 'px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText('Envenenada', hh * .12, 0); g.fillStyle = '#B8F05A'; g.fillText('Envenenada', hh * .12, 0);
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
      case 'blanco': g.globalAlpha = r.a * GLK * .85 * (q < .12 ? 1 : Math.pow(1 - (q - .12) / .88, 2)); g.fillStyle = r.c; g.fillRect(-50, -50, W + 100, H + 100); break;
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
      case 'pieza': if (typeof VFX !== 'undefined') { const i = Math.min(r.n - 1, Math.floor(q * r.n)); VFX.piezaSQ(r.pz, i, r.x, r.y, r.w, { ctx: g, esp: r.dir < 0, add: r.add ? 1 : 0, a: (r.add ? .35 + .65 * GLK : 1) * (r.a || 1) * (q > .75 ? 1 - (q - .75) / .25 : 1) }); } break;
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
        if (SQok('lat_fuego')) { const f1 = 1 + .06 * Math.sin(r.t * 9), f2 = 1 + .07 * Math.sin(r.t * 11 + 2); spr(g, 'lat_fuego', 0, B.x - hh2 * .25, B.pie + hh2 * .08, hh2 * 1.9, { add: 1, a: .7 * a, sy: f1 }); spr(g, 'lat_fuego', 0, B.x + hh2 * .3, B.pie + hh2 * .08, hh2 * 1.6, { add: 1, a: .55 * a, sy: f2, esp: true }); }   /* g72 · el fuego de GPT que queda ardiendo */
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
      case 'marcaL': dibMarca(g, r, hh); break;   /* g64 */
      case 'escudoRoto': { const a = q < .15 ? q / .15 : 1 - (q - .15) / .85, sc = 1 + (1 - Math.min(1, q * 4)) * .5, sp = ease(Math.min(1, q * 1.6)) * hh * .22;   /* g68 · escudo que se parte: la defensa baja */
        g.translate(r.x, r.y - q * hh * .25); g.scale(sc, sc); g.globalAlpha = a;
        for (const sd of [-1, 1]) { g.save(); g.translate(sd * sp, sp * .3); g.rotate(sd * q * .6); g.beginPath(); g.moveTo(0, -hh * .17); g.lineTo(sd * hh * .14, -hh * .12); g.lineTo(sd * hh * .13, hh * .05); g.lineTo(0, hh * .17); g.lineTo(sd * hh * .02, 0); g.closePath();
          g.fillStyle = 'rgba(40,24,8,.8)'; g.fill(); g.strokeStyle = '#FFC21A'; g.lineWidth = 2.5; g.stroke(); g.restore(); }
        g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, hh * .3 * (1 - q), '#FFC21A', .7);
        g.globalCompositeOperation = 'source-over'; g.font = '900 ' + Math.round(hh * .16) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; const tx = '−DEF'; g.strokeText(tx, 0, -hh * .26); g.fillStyle = '#FFC21A'; g.fillText(tx, 0, -hh * .26); break; }
      case 'lavaS': dibLava(g, r, hh); break;   /* g65 */
      case 'estCae': dibEstCae(g, r, hh); break;   /* g69 */
      case 'estFlash': destello(g, r.x, r.y, r.r * (.8 + q * .6), r.c, (1 - q) * (r.a || 1)); break;
      case 'estTri': dibEstTri(g, r, q); break;
      case 'novaCel': dibNova(g, W, H, r, hh); break;
      case 'novaSpr': { g.globalCompositeOperation = 'lighter'; const a = (q < .08 ? 1 : Math.pow(1 - (q - .08) / .92, 1.8)) * .85; spr(g, 'est_nova', 0, r.x, r.y, W * (1 + .45 * ease(q)), { add: 1, a }); glow(g, r.x, r.y, W * .35 * (1 + q), '#BFF4FF', .35 * a); break; }
      case 'florSol': dibFlorSol(g, r, q); break;
      case 'lentoSol': { g.globalCompositeOperation = 'lighter'; const a = q < .15 ? q / .15 : 1 - Math.max(0, (q - .55) / .45); for (let k = 0; k < 3; k++) { const ph = r.t * (1.4 - k * .35) + k * 2.1; g.globalAlpha = a * (.65 - k * .12); g.strokeStyle = k % 2 ? '#BFF4FF' : '#FFE58A'; g.lineWidth = 2.2 - k * .4; g.beginPath(); g.ellipse(r.x, r.y - k * r.r * .22, r.r * (1 - k * .18), r.r * .2 * (1 - k * .18), 0, ph, ph + 3.8); g.stroke(); } g.globalAlpha = 1; break; }
      case 'raizCamino': dibRaizCamino(g, r, hh); break; case 'raizG': dibRaizG(g, r, hh); break; case 'venB': dibVenB(g, r, hh); break;   /* g66 */
      case 'corteGPT': { const a = q < .15 ? q / .15 : 1 - (q - .15) / .85; g.globalCompositeOperation = 'lighter'; spr(g, 'esp_corte', 0, r.x, r.y, r.w * (1 + q * .15), { add: 1, a: a, esp: r.dir < 0 }); break; }
      case 'ondaP': { const rr = r.r * ease(q); g.globalCompositeOperation = 'lighter'; g.strokeStyle = r.c; for (const [lw, al] of [[14, .18], [5, .5], [2, .95]]) { g.globalAlpha = (1 - q) * al; g.lineWidth = lw * (1 - q * .5); g.beginPath(); g.ellipse(r.x, r.y, rr, rr * .09, 0, 0, PI2); g.stroke(); } break; }   /* onda de choque pegada al piso */
      case 'defB': if (API) { const B = cuerpo(r.id), x = B.x, y = B.y - hh * 1.02, pop = 1 + .35 * Math.max(0, 1 - (r.pop = (r.pop || 0) + .016) / .25), a = Math.min(1, r.t / .2) * (r.d < 100 && q > .85 ? (1 - q) / .15 : 1);   /* escudo con flecha abajo: defensa que baja */
        g.translate(x, y); g.scale(pop, pop); g.globalAlpha = a; g.fillStyle = 'rgba(20,10,30,.75)'; g.beginPath(); g.moveTo(0, -hh * .13); g.lineTo(hh * .11, -hh * .09); g.lineTo(hh * .1, hh * .04); g.lineTo(0, hh * .13); g.lineTo(-hh * .1, hh * .04); g.lineTo(-hh * .11, -hh * .09); g.closePath(); g.fill();
        g.strokeStyle = r.c; g.lineWidth = 2; g.stroke(); g.fillStyle = '#FF6B6B'; g.beginPath(); g.moveTo(-hh * .045, -hh * .03); g.lineTo(hh * .045, -hh * .03); g.lineTo(hh * .045, 0); g.lineTo(hh * .075, 0); g.lineTo(0, hh * .08); g.lineTo(-hh * .075, 0); g.lineTo(-hh * .045, 0); g.closePath(); g.fill();
        g.font = 'bold ' + Math.round(hh * .13) + 'px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; const tx = 'Defensa −' + Math.min(r.n * r.pct, 60) + ' %'; g.strokeText(tx, hh * .15, 0); g.fillStyle = r.c; g.fillText(tx, hh * .15, 0); } break;
      case 'selloS': { const T = r, u = ease(Math.min(1, r.t / r.sube)), a = r.t < r.sube ? 1 : 1 - (r.t - r.sube) / (r.d - r.sube); sello(g, T.x, T.y, T.r * u, r.t * 2, { c: '#FFD45A', c2: '#FFF6D0' }, a); break; }
      case 'cura': { const a = q < .2 ? q / .2 : 1 - (q - .2) / .8; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.strokeStyle = '#7DF07A'; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, r.hh * (.4 + q * .5), r.hh * (.1 + q * .12), 0, 0, PI2); g.stroke();   /* onda verde que cura y crucecitas que suben */
        glow(g, r.x, r.y - r.hh * .5, r.hh * .8, '#7DF07A', a * .35); g.fillStyle = '#B8FFB0'; for (let i = 0; i < 4; i++) { const xx = r.x + Math.sin(i * 2.3 + r.x) * r.hh * .35, yy = r.y - r.hh * (.3 + q * .9 + i * .12), z = r.hh * .05; g.globalAlpha = a; g.fillRect(xx - z, yy - z * .3, z * 2, z * .6); g.fillRect(xx - z * .3, yy - z, z * .6, z * 2); } break; }
      case 'aturde': if (API) { const B = cuerpo(r.id); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = r.t * 5 + i / 4 * PI2, x = B.x + Math.cos(a) * hh * .35, y = B.y - hh * .62 + Math.sin(a) * hh * .1; g.globalAlpha = 1 - q; g.fillStyle = '#FFE14D'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? hh * .04 : hh * .1, aa = k / 10 * PI2 + r.t * 3; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); }
        if (Math.random() < .3) { g.globalAlpha = 1 - q; rayo(g, B.x + rnd(-.3, .3) * hh, B.y - hh * .5, rnd(0, PI2), hh * .3, 1.2, '#FFE14D', 4); } } break;
    }
    g.restore();
  }
  window.ULTIS = { _restos: () => RESTOS.map(r => r.k + (r.k === 'raizG' ? '@' + Math.round(r.x) + ',' + Math.round(r.y) + ' t' + r.t.toFixed(2) : '')).join(' '), falta, tick, cielo, olaTiempos, bombasTiempos, ortigasTiempos, dibMuro, muroNace, muroGolpe, explotaMarca, dibTorre, pulso, limpia, tiene, empieza, fin, cuadro, mueve, paso, fondo, frente, precarga, conf: CONF, activo: () => !!S, quien: () => S && S.quien, golpeK: () => S ? (S.c.gk == null ? .6 : S.c.gk) : .6, sinBoom: () => !!(S && S.c.sinBoom),
    color: c => { if (S) S.col = c; } };
})();
