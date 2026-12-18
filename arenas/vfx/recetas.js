'use strict';
/* =====================================================================
   Arenas · recetas de efectos (VFXR) · 13/12/2026 · versión g46 (los 50 hechizos + habilidades especiales + poderes nuevos)
   Qué dibuja cada hechizo con el motor VFX. No decide nada del combate:
   recibe los tiempos en que el juego ya aplica el daño (hits, en segundos
   desde que se suelta) y llega justo ahí. Un hechizo sin receta sigue con
   sus efectos de antes.
   ===================================================================== */
const VFXR = (() => {
  const TIPO = {
    fuego: 'proy', viento: 'rafaga', vendaval: 'rafaga', tornado: 'tornado', semilla: 'semilla', solar: 'semilla', agujero: 'vortice', rodamiento: 'rafaga', infierno: 'lluviaFuego', ortigas: 'hojas', zarza: 'hojas', enjambre: 'enjambre', girasol: 'haz',
    brasas: 'lluviaFuego', meteoros: 'lluviaMeteoro', estrellas: 'lluviaEstrella', petalos: 'lluviaPetalo', rayo: 'rayo', chispa: 'rayo', relampago: 'rayo', trueno: 'rayo',
    raices: 'suelo', burbuja: 'burbuja', abrazo: 'cura', farol: 'cura', hada: 'cura', rocio: 'cura', aire: 'cura', cometa: 'cometa',
    /* g32: el resto */
    hielo: 'hielo', cristal: 'cristal', polen: 'polen', campana: 'eco', telarana: 'tela', ola: 'ola', granizo: 'lluviaHielo',
    confeti: 'confeti', hongo: 'hongo', avispitas: 'avispas', iman: 'iman', risa: 'risa', siesta: 'notas', niebla: 'niebla', sapo: 'sapo',
    clones: 'clones', sombra: 'canon',   /* g62 · Sombras vivientes: en el Duelo, 3 disparos */ espejo: 'espejo', prisma: 'prisma', musgo: 'manto', arcoiris: 'arcoiris',
    luna: 'luna', fenix: 'fenix', dragon: 'dragon', aurora: 'aurora', arbol: 'arbol',
    /* g45 · habilidades especiales */
    chasquido: 'chasquido', esponja: 'esponja', pasoluz: 'pasoluz', atrapadora: 'atrapadora', urraca: 'urraca',
    /* g46 · poderes nuevos */
    flechas: 'flechas', abanico: 'abanico',   /* g51 */
    martillo: 'roca', fantasma: 'iman', sagrado: 'lluviaMeteoro', odin: 'supernova', celestial: 'supernova', latigo: 'canon', nova: 'supernova', espada: 'canon',   /* g58 · en el Duelo, con efectos que ya existen (en la Copa van pintados, arenas/vfx/ultis.js) */
    tormenta: 'tormenta', canon: 'canon', roca: 'roca', muro: 'muro', planta: 'planta', torreta: 'torreta', supernova: 'supernova', vortice: 'vortice', reloj: 'reloj', caldero: 'caldero', prision: 'prision', hojas: 'hojasE', pluma: 'arcoiris'
  };
  /* los que viajan por el aire y pueden chocar con otro */
  const VUELA = { proy: 1, rafaga: 1, hojas: 1, enjambre: 1, hielo: 1, cristal: 1, polen: 1, eco: 1, tela: 1, tornado: 1, semilla: 1 };
  const COL = { proy: '#FF8A3C', rafaga: '#7BE36A', hojas: '#7BE36A', enjambre: '#FFCB3D', haz: '#FFCB3D', lluviaFuego: '#FF8A3C', lluviaEstrella: '#FFE9A0', lluviaPetalo: '#FF9AC0', rayo: '#7CC8FF', suelo: '#A8E05A', burbuja: '#8FD4FF', cura: '#FFCB3D', cometa: '#FFCB3D',
    tornado: '#B8FFD0', semilla: '#9BF0BF', lluviaMeteoro: '#FF8A3C', hielo: '#9FDFFF', cristal: '#B8D2FF', polen: '#FFE9A0', eco: '#DDE6F0', tela: '#E6E6F0', ola: '#4FB3FF', lluviaHielo: '#BFEFFF', confeti: '#FF85B4', hongo: '#FF6B6B', avispas: '#FFCB3D', iman: '#FFE14D',
    risa: '#FF85B4', notas: '#B79BFF', niebla: '#CFE3FF', sapo: '#5AD594', clones: '#6CCBFF', sombra: '#9B5CFF', espejo: '#DDE6F0', prisma: '#DCC8FF', manto: '#6FBF5A', arcoiris: '#FF85B4',
    luna: '#DDE6FF', fenix: '#FFB13D', dragon: '#FF6B6B', aurora: '#6FE3C1', arbol: '#5AD594',
    chasquido: '#FFD45A', esponja: '#FFD27A', pasoluz: '#9FF0E0', atrapadora: '#8FD4FF', urraca: '#FFE9A0',
    flechas: '#FFE38A', abanico: '#9BE07A',
    tormenta: '#9FD8FF', canon: '#FFE38A', roca: '#C9A57A', muro: '#B8A48A', planta: '#6FD05A', torreta: '#9FE8FF', supernova: '#FFE14D', vortice: '#B48BFF', reloj: '#FFD27A', caldero: '#9BE05A', prision: '#B8D2FF', hojasE: '#7BE36A', pluma: '#FFE58A' };
  /* escudos que quedan puestos mientras duran (color de la burbuja) */
  const ESCUDO = { burbuja: '', musgo: '#6FBF5A', prisma: '#DCC8FF', arbol: '#5AD594' };
  /* hechizos que se tira a sí misma (en la Copa salen sin viaje) */
  const PROPIO = { burbuja: 1, abrazo: 1, farol: 1, hada: 1, rocio: 1, aire: 1, clones: 1, espejo: 1, prisma: 1, musgo: 1, esponja: 1, pasoluz: 1, muro: 1, planta: 1, torreta: 1, hojas: 1 };
  /* tiempos de llegada en la Copa (desde que se suelta; el golpe de la Copa cae a los 0,56 s) */
  function tiemposCopa(id) { if (id === 'meteoros') return [0, .42, .8, 1.15, 1.48, 2.35]; if (id === 'avispitas') return [0, .5, .97, 1.4, 1.81, 2.18, 2.52, 2.83, 3.1, 3.35, 3.56, 3.74]; if (id === 'chasquido') return [0, .85, 2.0]; if (id === 'rodamiento') return [0, .15, .3, .45];   /* g64 · mismo ritmo que ULTIS */ if (id === 'sombra') return [.2, .68, 1.22]; if (id === 'latigo') return [.15, .42, .69, .96, 1.3]; const t = TIPO[id] || '';   /* g59 · los 5 latigazos (mismo ritmo que ULTIS) */ if (t === 'flechas') return [.38, .46, .54, .62, .7, .78]; if (t === 'abanico') return [.4, .44, .48, .52, .56]; if (t === 'tormenta' || t === 'canon') return [.4, .5, .6, .7, .8]; if (t === 'vortice') return [.5, .75, 1]; if (t === 'lluviaMeteoro') return [.44, .56, .68]; if (t.indexOf('lluvia') === 0) return [.5, .56, .62]; if (t === 'avispas') return [.42, .49, .56]; if (t === 'fenix' || t === 'aurora') return [.22, .56]; return [.56]; }
  /* g54 · rayos que bajan de la nube de tormenta pintada (color de sus rayos) */
  const NUBE = { relampago: '#B9A4FF', trueno: '#C2AEFF', tormenta: '#B9A4FF' };
  const CURA = { abrazo: '#FF85B4', farol: '#FFCB3D', hada: '#FFC2F0', rocio: '#8FD4FF', aire: '#7BE3A6' };
  const tiene = id => !!TIPO[id] && typeof VFX !== 'undefined';
  const viaja = id => !!VUELA[TIPO[id]];
  const color = id => CURA[id] || COL[TIPO[id]] || '#FFCB3D';
  /* barra de preparación = carga (círculo mágico y luz en la mano) */
  /* g56c · la Supernova carga larga: en la Copa la carga previa (4 s) la dibuja precarga(); después la esfera queda llena */
  let superLlena = -1e9;
  function precarga(id, de, dur) { if (id === 'supernova' && listo('supernova') && VFX.cargaSuper && VFX.cargaSuper(de, dur)) { superLlena = performance.now() + dur * 1000; return true; } return false; }
  function carga(id, de, dur) { if (!tiene(id)) return false; if (id === 'arcoiris' && VFX.cargaArco && VFX.cargaArco(de, dur)) return true;
    if (id === 'supernova' && listo('supernova') && VFX.cargaSuper && VFX.cargaSuper(de, dur, Math.abs(performance.now() - superLlena) < 2500)) return true; VFX.carga(de, color(id), dur); return true; }   /* g56: el arcoíris carga con su círculo multicolor */
  /* ---------- g56 · hojas de GPT por poder (se usan si ya bajaron; si no, sigue el efecto de antes) ---------- */
  const PIEZAS = { granizo: ['granizo'], tormenta: ['tormenta', 'rayo_resto'], relampago: ['tormenta', 'rayo_resto'], trueno: ['trueno2', 'rayo_resto'], rayo: ['rayo_cielo', 'rayo_cielo2', 'rayo_resto'], chispa: ['rayo_resto'], burbuja: ['burbuja_forma', 'burbuja_vuela', 'burbuja_boom'], meteoros: ['meteoV', 'meteoB', 'meteoF', 'meteoS'], cometa: ['meteoro1'], tornado: ['tornado_forma', 'tornado_vuela', 'tornado_boom'], supernova: ['super_forma', 'super_vuela', 'super_boom'], risa: ['risa_forma', 'risa_vuela', 'risa_boom'],
    petalos: ['petalos'], confeti: ['confeti'], polen: ['polen'], caldero: ['caldero'], hongo: ['hongo'], brasas: ['brasaV', 'brasaB', 'brasaF'], semilla: ['semilla_forma', 'semilla_vuela', 'semilla_boom'],
    cristal: ['cristal_forma', 'cristal_vuela', 'cristal_boom'], roca: ['roca_forma', 'roca_vuela', 'roca_boom'], clones: ['clones'], prision: ['prision'], arcoiris: ['arco_carga', 'arco_luz', 'arco_haz', 'arco_boom', 'arco_extra'], planta: ['planta'] };
  function pedir(ids) { if (typeof VFX === 'undefined' || !VFX.pedirSQ) return; const L = []; for (const id of ids || []) if (PIEZAS[id]) L.push.apply(L, PIEZAS[id]); VFX.pedirSQ(L); }
  const listo = id => !!(VFX.okSQ && PIEZAS[id] && PIEZAS[id].every(n => VFX.okSQ(n)));
  const pega = (a, hits, c, f, resto, pasa) => hits.forEach((ti, i) => VFX.en(ti, () => { if (pasa && pasa()) return; const B = VFX.an(a); VFX.golpe(a, B.pecho, c, (f || 1) * (i ? .55 : 1), resto); }));
  /* g56b · cuánto antes arranca cada poder pintado en la Copa (durante la carga), para que se vea toda su transición y el golpe caiga en el mismo momento */
  const ADEL = { rayo: .35, burbuja: .25, petalos: .45, confeti: .45, polen: .45, trueno: .4, caldero: .45, hongo: .45, semilla: .3, cristal: .3, roca: .3, risa: .3, meteoros: .2, brasas: .2, tornado: .3 };
  const adelanto = id => id === 'cometa' ? (typeof COMETA !== 'undefined' && COMETA && COMETA.listo() ? .45 : 0) : ADEL[id] && listo(id) ? ADEL[id] : 0;   /* g97 · el Cometa empieza antes: se abre el cielo y cae */
  const rep = (n, v) => { const a = []; for (let i = 0; i < n; i++) a.push(v); return a; };
  const gotas = (B, x, y, w, col, n, sube) => { for (let j = 0; j < n; j++) VFX.chispas(x + (Math.random() - .5) * w * .5, sube ? y - B.h * .2 : y - B.h * (1.1 + Math.random() * .4), col, 1, sube ? 120 : 60, 1.4); };
  const PINTADO = {
    petalos: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.encimaSQ('petalos', a, { imp: 5, tImp: h[0], w: 2.2, durs: [].concat(rep(4, .1), [.12], rep(5, .13), rep(3, .15), [.2, .25]), adelante: [5, 9], aFrente: .9, frente: [10, 12] }); pega(a, h, '#FF8AC8', .8, 'petalo', pasa); },
    confeti: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.encimaSQ('confeti', a, { imp: 4, tImp: t, w: 2.1, durs: [.08, .08, .09, .1].concat(rep(6, .12), [.14, .14, .16, .18, .2]), adelante: [4, 10], aFrente: .95,
        cada: (i, tt, B, x, y, w) => { if (i >= 4 && i <= 9 && Math.random() < .5) VFX.confetiCae && VFX.confetiCae(x, y - B.h * 1.6, w * .7, B); } }); pega(a, [t], '#FFCB3D', 1, 'confeti', pasa); },
    polen: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.encimaSQ('polen', a, { imp: 5, tImp: t, w: 2.6, durs: [.1, .1, .1, .12, .14, .16, .16, .16, .1, .2, .22, .25], adelante: [5, 8], aFrente: .85,
        cada: (i, tt, B, x, y, w) => { if (i >= 3 && Math.random() < .35) gotas(B, x, y, w, '#FFE98A', 1, true); } }); pega(a, [t], '#FFE14D', .8, 'hoja', pasa); },
    trueno: (de, a, h, t, c, pasa) => { VFX.salida(de, '#FFE14D'); const fal = !!(pasa && pasa()); VFX.encimaSQ('trueno2', a, { imp: 3, tImp: t, w: 1.75, durs: [.16, .14, .1, .1, .1, .14, .14, .18, .22], adelante: [3, 5], aFrente: .95, dx: fal ? .7 : 0 });
      VFX.en(t, () => { const B = VFX.an(a); if (fal) return VFX.onda(B.x + B.h * .7, B.pie.y, B.h * .8, '#FFE14D', .3, .4); VFX.golpe(a, B.pecho, '#FFE14D', 1.4, 'luz'); if (VFX.restoSQ) VFX.en(.22, () => VFX.restoSQ('rayo_resto', a, { w: 1.9 })); }); },   /* g57 */
    caldero: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.encimaSQ('caldero', a, { imp: 3, tImp: t, w: 2.3, sy: 1.2, durs: [.3, .25, .3, .25, .4, .4, .4], adelante: [2, 5], aFrente: .9,
        cada: (i, tt, B, x, y, w) => { if (i === 2 || i === 3) { if (Math.random() < .8) gotas(B, x, y, w * .4, '#B6FF5A', 2, false); } else if (i >= 4 && Math.random() < .5) gotas(B, x, y, w, '#9BF05A', 1, true); } }); pega(a, [t], '#9BF05A', 1, 'veneno', pasa); },
    hongo: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.encimaSQ('hongo', a, { imp: 5, tImp: t, w: 2.2, sy: 1.15, durs: [.12, .12, .12, .1, .1, .12, .12, .14, .14, .14, .16, .18, .2], adelante: [3, 8], aFrente: .9,
        cada: (i, tt, B, x, y, w) => { if (i >= 6 && Math.random() < .45) gotas(B, x, y, w, '#9BF05A', 1, true); } }); pega(a, [t], '#9BF05A', 1.2, 'veneno', pasa); },
    meteoros: (de, a, h, t, c, pasa) => { VFX.salida(de, '#C26BFF'); VFX.formaSQ('meteoF', de, Math.max(.3, h[0] - .45), 1.1); VFX.lluviaSQ(a, de, h, { look: 'meteoV', boom: 'meteoB', suelo: 'meteoS', c: '#D58BFF', resto: 'roca', caida: .45, wBoom: 1.8 }); VFX.en(h[h.length - 1] + .05, () => VFX.quemadura(a)); },
    brasas: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.formaSQ('brasaF', de, Math.max(.3, h[0] - .42), 1.0); VFX.lluviaSQ(a, de, h, { look: 'brasaV', boom: 'brasaB', c: '#FF7A3C', resto: 'fuego', caida: .42, wBoom: 1.4, escs: [.9, .7, .75] }); VFX.en(h[h.length - 1], () => VFX.quemadura(a)); },
    semilla: (de, a, h, t, c, pasa) => VFX.lanzaSQ('semilla', de, a, t, { look: 'semillaV', c: '#B8F05A', pasa, resto: 'hoja', wBoom: 1.9, curva: .3, alPegar: () => VFX.raices(a, 1) }),
    cristal: (de, a, h, t, c, pasa) => VFX.lanzaSQ('cristal', de, a, t, { look: 'cristalV', c: '#8FB8FF', pasa, resto: 'cristal', wBoom: 2.3, fuerza: 1.6, curva: .03, wForma: .95, alPegar: () => { const B = VFX.an(a); VFX.onda(B.pecho.x, B.pecho.y, B.h * 1.2, '#BFD8FF', 1, .5); } }),
    roca: (de, a, h, t, c, pasa) => VFX.lanzaSQ('roca', de, a, t, { look: 'rocaV', c: '#FFB13D', pasa, resto: 'roca', wBoom: 2.5, fuerza: 1.5, curva: .28, wForma: .85, alPegar: () => VFX.quemadura(a) }),
    clones: (de, a, h, t, c) => { const A = VFX.an(de), B = VFX.an(a); VFX.encimaSQ('clones', de, { imp: 0, tImp: 0, w: 2.1, esp: A.x > B.x, durs: [].concat(rep(3, .1), rep(6, .12), rep(4, .16)), adelante: [2, 8], aFrente: .9 }); VFX.clones(de, c, 2); },
    prision: (de, a, h, t, c, pasa) => { VFX.salida(de, c); VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'cristal', curva: .1, lado: 1, alLlegar: p => { if (pasa && pasa()) return; VFX.golpe(a, p, '#BFD8FF', 1, 'cristal'); VFX.prisionSQ(a, 2.4); } }); },
    arcoiris: (de, a, h, t, c, pasa) => VFX.arcoiris(de, a, t, pasa),
    /* g56c · Tornado de alas (hoja de GPT) y Supernova mítica (carga larga + disparo + explosión) */
    tornado: (de, a, h, t, c, pasa) => VFX.lanzaSQ('tornado', de, a, t, { look: 'tornadoV', c: '#B8F05A', pasa, resto: 'hoja', wBoom: 2.1, fuerza: 1.2, curva: .12, wForma: .9, alPegar: p => { const B = VFX.an(a); VFX.impacto('viento', B.pecho.x, B.pecho.y, 1.3); } }),
    supernova: (de, a, h, t, c, pasa) => ({ proy: VFX.superLanza(de, a, t, pasa) }),
    /* g57 · RAYO DEL CIELO: la nube se arma sobre la rival, carga, baja el rayo, revienta el piso con cristales y quedan chispas (2 hojas que se alternan) */
    rayo: (de, a, h, t, c, pasa) => { VFX.salida(de, '#FFE14D'); const fal = !!(pasa && pasa()), n = Math.random() < .5 ? 'rayo_cielo2' : 'rayo_cielo';
      VFX.encimaSQ(n, a, { imp: 3, tImp: t, w: 1.95, durs: [.16, .14, .09, .08, .1, .11, .12, .14, .15, .17, .2, .24], adelante: [2, 5], aFrente: .8, dx: fal ? .7 : 0,
        cada: (i, tt, B, x, y, w) => { if (i >= 2 && i <= 5 && Math.random() < .3) VFX.chispazo(x + (Math.random() - .5) * w * .5, y - Math.random() * B.h * .9, '#FFE14D', .5); } });
      VFX.en(t, () => { const B = VFX.an(a); if (fal) return VFX.onda(B.x + B.h * .7, B.pie.y, B.h * .8, '#FFE14D', .3, .4); VFX.golpe(a, B.pecho, '#FFE14D', .8, 'cristal'); }); },
    /* g57 · BURBUJA: la burbuja te cubre; en la mano se arma una bola de agua tornasolada, vuela y salpica a la rival (queda mojada) */
    burbuja: (de, a, h, t, c, pasa, ctx) => { const bu = VFX.burbuja(de, ctx && ctx.fija ? 0 : 1.7); if (!a || a === de) return { burbuja: bu };
      const r = VFX.lanzaSQ('burbuja', de, a, t, { look: 'burbujaV', c: '#8FD4FF', pasa, wBoom: 1.45, fuerza: .7, curva: .1, wForma: .75, resto: 'agua' }); return { burbuja: bu, proy: r && r.proy };
    }
  };
  /* ctx = { de, a, hits: [s…], esquiva(a) → bool, lado: ±1 (hacia dónde se curva) }
     devuelve los proyectiles (para desviarlos si hay choque) */
  function lanzar(id, ctx) {
    const tipo = TIPO[id], c = color(id), de = ctx.de, a = ctx.a, hits = ctx.hits && ctx.hits.length ? ctx.hits : [.42], t = hits[0], lado = ctx.lado || (de === 'yo' ? -1 : 1), out = [];
    const pasa = p => ctx.esquiva && ctx.esquiva(a);
    if (PINTADO[id] && listo(id)) { const r = PINTADO[id](de, a, hits, t, c, pasa, ctx); const sal = { proy: r && r.proy ? [r.proy] : out }; if (r && r.burbuja) sal.burbuja = r.burbuja; return sal; }   /* g56 */
    switch (tipo) {
      case 'proy': {
        VFX.salida(de, c);
        out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'fuego', lado, alLlegar: p => { if (pasa()) return VFX.impacto('chico', p.x, p.y, 1, '#FFB13D'); VFX.impacto('fuego', p.x, p.y, 1, c); VFX.quemadura(a); } }));
        break; }
      case 'rafaga': {
        VFX.salida(de, c);
        out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'viento', curva: .1, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('viento', p.x, p.y, 1); } }));
        break; }
      case 'hojas': {
        const A = VFX.an(de), n = id === 'zarza' ? 5 : 4;
        for (let i = 0; i < n; i++) { const ala = i % 2 ? A.alaD : A.alaI, d = Math.max(.18, t - (n - 1 - i) * .05);
          out.push(VFX.proyectil({ de: ala, a: () => { const B = VFX.an(a).pecho; return { x: B.x + (i - n / 2) * 4, y: B.y + (i % 2 ? 6 : -6) }; }, dur: d, look: 'hoja', img: 'hoja' + (i % 4), curva: .18 + i * .03, lado: i % 2 ? 1 : -1,
            alLlegar: p => { if (pasa()) return; VFX.impacto(i === n - 1 ? 'hojas' : 'chico', p.x, p.y, 1, '#C8FF9A'); } })); }
        break; }
      case 'enjambre': {
        VFX.salida(de, c);
        for (let i = 0; i < 8; i++) out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: Math.max(.2, t - .1 + i * .015), look: 'luz', curva: .1 + (i % 4) * .08, lado: i % 2 ? 1 : -1, estilo: { s: 26, ancho: 14 },
          alLlegar: p => { if (pasa()) return; VFX.impacto(i === 7 ? 'luz' : 'chico', p.x, p.y, 1); } }));
        break; }
      case 'haz': VFX.salida(de, c); VFX.girasol(de, t); VFX.haz(de, a, t, c); VFX.en(t, () => { if (!pasa()) { const B = VFX.an(a).pecho; VFX.impacto('luz', B.x, B.y, 1.2); } }); break;
      case 'lluviaFuego': VFX.salida(de, c); VFX.lluvia(a, 'fuego', hits, c); break;
      case 'lluviaMeteoro': VFX.salida(de, c);
        if (VFX.okSQ && VFX.okSQ('meteoro1') && VFX.okSQ('meteoro2')) { hits.forEach((ti, i) => VFX.meteoroSQ(a, ti, { n: i % 2 ? 'meteoro2' : 'meteoro1', off: [0, -.42, .42][i % 3], esc: i ? .78 : 1.05, caida: .36, de, pasa: i ? null : pasa })); VFX.en(hits[hits.length - 1] + .05, () => VFX.quemadura(a)); }   /* g54 · meteoritos pintados */
        else VFX.lluvia(a, 'meteoro', hits, c);
        break;
      /* g34: tornado y semilla con su dibujo */
      case 'tornado': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: VFX.ok('o_tornado') ? 'tornadoO' : 'viento', curva: .12, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('viento', p.x, p.y, 1.3); } })); break;
      case 'semilla': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: VFX.ok('o_semilla') ? 'semillaO' : 'hoja', img: VFX.ok('o_semilla') ? null : 'hoja8', curva: .28, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('hojas', p.x, p.y, 1.1, '#C8FF9A'); VFX.raices(a, 1); } })); break;
      case 'lluviaEstrella': VFX.salida(de, c); VFX.lluvia(a, 'estrella', hits, c); break;
      case 'lluviaPetalo': VFX.salida(de, c); VFX.lluvia(a, 'petalo', hits, c); break;
      case 'rayo': VFX.salida(de, c);
        if (NUBE[id] && VFX.okSQ && VFX.okSQ('tormenta')) { const geo = VFX.tormentaSQ(a, hits, NUBE[id], () => pasa()); VFX.rayo(a, hits, NUBE[id], () => pasa(), id === 'trueno' ? 1.2 : 1, { sinNube: 1, suave: 1, top: B => { const G = geo(B); return G.top + G.hh * .55; } }); }   /* g54 · nube de tormenta pintada */
        else VFX.rayo(a, hits, c);
        if (VFX.restoSQ) VFX.en(hits[hits.length - 1] + .05, () => { if (!pasa()) VFX.restoSQ('rayo_resto', a, { w: id === 'chispa' ? 1.2 : 1.6, a: id === 'chispa' ? .6 : .8 }); });   /* g57 */
        break;
      case 'suelo': VFX.suelo(de, a, t, c); break;
      case 'burbuja': return { burbuja: VFX.burbuja(de, ctx.fija ? 0 : 1.7), proy: out };
      case 'cura': VFX.cura(de, c, 1.2); break;
      /* ---------- g32 ---------- */
      case 'hielo': case 'cristal': {
        VFX.salida(de, c);
        out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: tipo === 'cristal' ? (VFX.ok('o_lanza') ? 'lanzaO' : 'cristal') : (VFX.ok('o_hielo') ? 'hieloO' : 'hielo'), curva: tipo === 'cristal' ? .06 : .14, lado, alLlegar: p => { if (pasa()) return VFX.impacto('chico', p.x, p.y, 1, c); VFX.impacto('hielo', p.x, p.y, tipo === 'cristal' ? 1.35 : 1); if (tipo === 'hielo') VFX.escarcha(a); } }));
        break; }
      case 'polen': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'nube', curva: .2, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('chico', p.x, p.y, 1.2, '#FFE14D'); VFX.nube(a, '#FFE9A0', 1.4); } })); break;
      case 'eco': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'eco', curva: .08, lado, alLlegar: p => { if (pasa()) return; const k = VFX.an(a).h; for (let i = 0; i < 3; i++) VFX.en(i * .1, () => VFX.onda(p.x, p.y, k * (.5 + i * .25), '#DDE6F0', 1, .45)); VFX.impacto('luz', p.x, p.y, .9); } })); VFX.campana(a, t); break;
      case 'tela': VFX.salida(de, '#FFFFFF'); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'tela', curva: .1, lado, alLlegar: () => { if (pasa()) return; VFX.tela(a, 0, 2.2); } })); break;
      case 'ola': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: VFX.ok('o_gota') ? 'gotaO' : 'agua', curva: .18, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('agua', p.x, p.y, 1.2); } })); break;
      case 'lluviaHielo': VFX.salida(de, c);
        if (VFX.okSQ && VFX.okSQ('granizo')) { VFX.granizoSQ(a, hits, c); VFX.lluvia(a, 'hielo', hits, c, { vertical: 1 }); }   /* g54 · tormenta de hielo pintada */
        else VFX.lluvia(a, 'hielo', hits, c);
        VFX.en(hits[hits.length - 1], () => VFX.escarcha(a)); break;
      case 'confeti': VFX.salida(de, c); VFX.confeti(a, t); break;
      case 'hongo': VFX.salida(de, c); VFX.hongo(a, t); break;
      case 'avispas': VFX.salida(de, c); hits.slice(0, 3).forEach((ti, i) => out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: Math.max(.2, ti), look: VFX.ok('o_avispa') ? 'avispaO' : 'chispa', estilo: VFX.ok('o_avispa') ? null : { s: 40, ancho: 16 }, curva: .3 + i * .08, lado: i % 2 ? 1 : -1, alLlegar: p => { if (!pasa()) VFX.impacto('chico', p.x, p.y, 1.1, '#FFCB3D'); } }))); break;
      case 'iman': VFX.salida(de, c); VFX.drenar(de, a, t, c); break;
      case 'risa': if (VFX.okSQ && VFX.okSQ('risa_vuela') && VFX.okSQ('risa_boom')) { VFX.lanzaSQ('risa', de, a, t, { look: 'risaV', c: '#E46BFF', pasa, alPegar: () => VFX.nube(a, '#FFC2DC', 1.3) }); break; }   /* g55 · flor de la risa pintada: se forma, vuela y estalla */
        VFX.salida(de, c); for (let i = 0; i < 10; i++) out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: Math.max(.2, t - .12 + i * .012), look: 'chispa', c: i % 2 ? '#FF85B4' : '#FFE9A0', estilo: { s: 24, ancho: 10 }, curva: .12 + (i % 5) * .07, lado: i % 2 ? 1 : -1, alLlegar: i === 9 ? () => { if (!pasa()) VFX.nube(a, '#FFC2DC', 1); } : null })); break;
      case 'notas': VFX.notas(de, a, t, c); break;
      case 'niebla': VFX.salida(de, c); VFX.en(Math.max(0, t - .2), () => VFX.nube(a, '#CFE3FF', 2.4, true)); break;
      case 'sapo': VFX.salida(de, c); VFX.en(Math.max(0, t - .1), () => { VFX.nube(a, '#5AD594', .9, true); const B = VFX.an(a).pecho; VFX.chispas(B.x, B.y, '#9BF0BF', 18, 320); VFX.onda(B.x, B.y, VFX.an(a).h * .7, '#5AD594', .8, .45); }); break;
      case 'clones': VFX.clones(de, c, 2); break;
      case 'sombra': VFX.clones(de, c, 3, true); break;
      case 'espejo': VFX.espejo(de, c); break;
      case 'prisma': VFX.espejo(de, c, true); return { burbuja: VFX.burbuja(de, ctx.fija ? 0 : 1.7, ESCUDO.prisma), proy: out };
      case 'manto': { const A = VFX.an(de); VFX.salida(de, c, A.pecho); return { burbuja: VFX.burbuja(de, ctx.fija ? 0 : 1.7, ESCUDO.musgo), proy: out }; }
      case 'arcoiris': VFX.salida(de, c); ['#FF6B6B', '#FFCB3D', '#6FE3C1', '#4FB3FF', '#B48BFF'].forEach((cc, i) => VFX.haz(de, a, t, cc, 'tira_oro@' + cc, (i - 2) * 7, .5)); VFX.en(t, () => { if (!pasa()) { const B = VFX.an(a).pecho; VFX.impacto('chico', B.x, B.y, 1.6, '#FFE9A0'); VFX.confeti(a, 0); } }); break;
      case 'luna': VFX.luna(a, t, c); break;
      case 'fenix': VFX.fenix(de, a, hits.length > 1 ? hits[0] : t * .5, hits[hits.length - 1]); break;
      case 'dragon': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: VFX.ok('o_dragon') ? 'dragonO' : 'dragon', curva: .38, lado, alLlegar: p => { VFX.impacto('fuego', p.x, p.y, 1.7); VFX.quemadura(a); } })); break;
      case 'aurora': { const tl = hits[hits.length - 1]; VFX.aurora(a, tl); VFX.en(hits.length > 1 ? hits[0] : tl, () => VFX.cura(de, '#6FE3C1', 1)); break; }
      case 'arbol': VFX.arbol(de, t + 1.2); VFX.suelo(de, a, t, c); VFX.en(.1, () => VFX.salida(de, c, VFX.an(de).pecho)); return { burbuja: VFX.burbuja(de, ctx.fija ? 0 : 1.7, ESCUDO.arbol), proy: out };
      /* ---------- g45 · habilidades especiales. ctx.info trae lo que decidió el combate (Duelo: se llena al llegar; Copa: ya viene) ---------- */
      case 'chasquido': { const inf = ctx.info || {}; VFX.chasquear(de, c);
        if (inf.corta) VFX.en(.05, () => VFX.romper(a, inf.col || c));
        else out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'chispa', c, estilo: { s: 36, ancho: 14, halo: 40 }, curva: .05, lado,
          alLlegar: p => { if (pasa()) return; VFX.impacto('chico', p.x, p.y, 1.2, c); if (inf.apaga) VFX.romper(a, c); } }));
        break; }
      case 'esponja': return { esponja: VFX.esponja(de, ctx.dur || 3, c), proy: out };
      case 'pasoluz': VFX.parpadeo(de, ctx.dur || 1.2, ctx.info && ctx.info.lejos); break;
      case 'atrapadora': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'aguaL', estilo: { s: 58, halo: 70 }, curva: .2, lado,
          alLlegar: p => { if (pasa()) return VFX.impacto('chico', p.x, p.y, 1, c); VFX.impacto('agua', p.x, p.y, .8); } })); break;
      case 'urraca': VFX.urraca(de, a, t, ctx.info || {}, pasa); break;
      /* ---------- g46 · poderes nuevos (ctx.info.fal[i] = ese golpe se esquivó) ---------- */
      case 'tormenta': { const inf = ctx.info || {}, fal = i => !!(inf.fal && inf.fal[i]); VFX.salida(de, c);
        if (VFX.okSQ && VFX.okSQ('tormenta')) { const geo = VFX.tormentaSQ(a, hits, NUBE.tormenta, fal); VFX.rayo(a, hits, NUBE.tormenta, fal, 1.05, { sinNube: 1, suave: 1, top: B => { const G = geo(B); return G.top + G.hh * .55; } }); }   /* g54 */
        else VFX.rayo(a, hits, c, fal, 1.45); hits.forEach((ti, i) => VFX.en(ti, () => { if (!(inf.fal && inf.fal[i])) { const B = VFX.an(a).pecho; VFX.chispazo(B.x, B.y, VFX.okSQ && VFX.okSQ('tormenta') ? NUBE.tormenta : c, VFX.okSQ && VFX.okSQ('tormenta') ? .85 : 1.3); } })); if (VFX.restoSQ) { let k = hits.length - 1; while (k >= 0 && fal(k)) k--; if (k >= 0) VFX.en(hits[k] + .05, () => VFX.restoSQ('rayo_resto', a, { w: 1.8 })); } break; }   /* g57: al final, lo que queda del rayo */
      case 'flechas': { const inf = ctx.info || {}; hits.forEach((ti, i) => VFX.en(Math.max(0, ti - .34), () => { if (i === 0) VFX.salida(de, c); out.push(VFX.proyectil({ de: () => { const M = VFX.an(de).mano; return { x: M.x, y: M.y - 20 }; }, a: () => { const B = VFX.an(a).pecho; return { x: B.x + (i - 2.5) * 9, y: B.y + (i % 2 ? 10 : -6) }; }, dur: .34, look: 'flechaOro', curva: .55 + (i % 3) * .08, lado: -1,
          alLlegar: p => { if (inf.fal && inf.fal[i]) return VFX.impacto('chico', p.x + 26, p.y + 36, .7, c); VFX.chispazo(p.x, p.y, c, .9); VFX.impacto('luz', p.x, p.y, .8); } })); })); break; }
      case 'abanico': { const inf = ctx.info || {}; VFX.salida(de, c); hits.forEach((ti, i) => VFX.en(Math.max(0, ti - .3), () => { out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => { const B = VFX.an(a).pecho; return { x: B.x, y: B.y + (i - 2) * 14 }; }, dur: .3, look: 'flechaHoja', curva: (i - 2) * .18, lado: 1,
          alLlegar: p => { if (inf.fal && inf.fal[i]) return VFX.impacto('chico', p.x + 26, p.y + 36, .7, c); VFX.chispazo(p.x, p.y, c, .85); } })); })); break; }
      case 'canon': { const inf = ctx.info || {}; hits.forEach((ti, i) => VFX.en(Math.max(0, ti - .3), () => { VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => { const B = VFX.an(a).pecho; return { x: B.x + (i - 2) * 6, y: B.y + (i % 2 ? 8 : -8) }; }, dur: .3, look: 'canon', curva: .12 + i * .04, lado: i % 2 ? 1 : -1,
          alLlegar: p => { if (inf.fal && inf.fal[i]) return VFX.impacto('chico', p.x + 30, p.y + 40, .8, c); VFX.explosion(p.x, p.y, c, i === 4 ? 6 : 4); VFX.impacto('luz', p.x, p.y, 1.1); } })); })); break; }
      case 'roca': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'rocaG', curva: .38, lado, alLlegar: p => { if (pasa()) return VFX.impacto('chico', p.x, p.y, 1, c); VFX.explosion(p.x, p.y, '#E0C49A', 5); VFX.quemadura(a); VFX.humo(p.x, p.y, 6, 1.2, .45); } })); break;
      case 'muro': { VFX.salida(de, c, VFX.an(de).pie); if (ctx.copa) break; return { muro: VFX.muro(de, ctx.dur || 5), proy: out }; }
      case 'planta': case 'torreta': { VFX.salida(de, c, VFX.an(de).pie); if (ctx.copa) break; return { inv: VFX.invocacion(tipo, de, ctx.dur || 6), proy: out }; }
      case 'supernova': VFX.salida(de, c); VFX.nova(a, t, c); break;
      case 'vortice': { const inf = ctx.info || {}; VFX.salida(de, c); VFX.vortice(a, hits[hits.length - 1] + .45, c); hits.forEach((ti, i) => VFX.en(ti, () => { if (!(inf.fal && inf.fal[i])) { const B = VFX.an(a).pecho; VFX.chispazo(B.x, B.y, c, 1); } })); break; }
      case 'reloj': VFX.salida(de, c); VFX.sobre('o_xreloj', a, 1.8, { gira: 2.5, alto: 92, brillo: c }); VFX.en(t, () => { if (pasa()) return; const B = VFX.an(a).pecho; VFX.chispazo(B.x, B.y, c, 1.2); VFX.onda(B.x, B.y, VFX.an(a).h * .9, c, 1, .6); }); break;
      case 'caldero': VFX.salida(de, c); VFX.sobre('o_xcaldero', a, 1.5, { hamaca: .5, alto: 84, alto0: 1.15, brillo: c }); VFX.en(t, () => { if (pasa()) return; const B = VFX.an(a).pecho; VFX.impacto('agua', B.x, B.y, .9); VFX.nube(a, '#9BE05A', 1.3); VFX.chispazo(B.x, B.y, c, 1); }); break;
      case 'prision': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).mano, a: () => VFX.an(a).pecho, dur: t, look: 'cristal', curva: .1, lado, alLlegar: p => { if (pasa()) return; VFX.impacto('hielo', p.x, p.y, 1.2); VFX.sobre('o_xcristal', a, 2.6, { alto: 150, alto0: -.35, alpha: .82, base: 1, crece: 1, brillo: c }); } })); break;
      case 'hojasE': { const A = VFX.an(de); VFX.objeto({ im: 'o_xhojas', en: () => VFX.an(de).pecho, d: 1.7, alto: 140, gira: .6, alpha: .85, brillo: c }); VFX.cura(de, c, 1.2); break; }
      case 'pluma': VFX.salida(de, c); out.push(VFX.proyectil({ de: VFX.an(de).alaD, a: () => VFX.an(a).pecho, dur: t, look: 'plumaO', curva: .3, lado, alLlegar: p => { if (pasa()) return; VFX.chispazo(p.x, p.y, c, 1); VFX.impacto('viento', p.x, p.y, .8); } })); break;
      case 'cometa': {
        if (typeof COMETA !== 'undefined' && COMETA && COMETA.lanzar(de, a, t, pasa)) break;   /* g97 · Cometa nuevo con la hoja de GPT (vfx/cometa.js) */
        if (VFX.okSQ && VFX.okSQ('meteoro1')) { VFX.meteoroSQ(a, t, { n: 'meteoro1', esc: 2.1, caida: Math.min(t, .6), de }); VFX.en(t, () => { const B = VFX.an(a); VFX.quemadura(a); VFX.onda(B.x, B.pie.y, B.h * 1.6, '#FFD27A', .3, .7); VFX.explosion(B.pecho.x, B.pecho.y, '#FFB13D', 6); }); break; }   /* g54 · el Cometa es un meteorito gigante pintado */
        const B = VFX.an(a), arr = { x: B.x - B.h * 2.2, y: B.pecho.y - B.h * 3.2 };
        out.push(VFX.proyectil({ de: arr, a: () => VFX.an(a).pecho, dur: t, look: 'fuego', curva: .05, lado: 1, estilo: { s: 190, ancho: 130, halo: 170 },
          alLlegar: p => { VFX.impacto('fuego', p.x, p.y, 1.9); VFX.onda(p.x, VFX.an(a).pie.y, B.h * 1.4, '#FFD27A', .3, .7); VFX.quemadura(a); } }));
        break; }
    }
    return { proy: out };
  }
  /* ataque básico (aletazo) de viento o de fuego: chiquito y rápido */
  const ALE = { viento: ['vientoChico', '#B8FFD0'], fuego: ['fuegoChico', '#FFB13D'], rayo: ['rayito', '#FFF6B0'], hielo: ['hieloChico', '#DFF6FF'] };
  function aletazo(el, de, a, t, esquiva) {
    if (typeof VFX === 'undefined' || !ALE[el]) return false;
    const [look, c] = ALE[el], A = VFX.an(de), ala = Math.random() < .5 ? A.alaI : A.alaD;
    VFX.proyectil({ de: ala, a: () => VFX.an(a).pecho, dur: t, look, curva: .12, lado: Math.random() < .5 ? 1 : -1, alLlegar: p => { if (esquiva && esquiva(a)) return; if (el === 'rayo') { VFX.impacto('chico', p.x, p.y, 1.3, c); VFX.chispas(p.x, p.y, '#FFE14D', 8, 300); } else VFX.impacto('chico', p.x, p.y, 1.2, c); } });
    return true;
  }
  const aletazoTiene = el => !!ALE[el];
  return { precarga, pedir, adelanto, PIEZAS, tiene, viaja, color, carga, lanzar, aletazo, aletazoTiene, tiemposCopa, ESCUDO, PROPIO, TIPO };
})();
