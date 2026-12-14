'use strict';
/* =====================================================================
   Arenas · recetas de efectos (VFXR) · 13/12/2026 · versión g30
   Qué dibuja cada hechizo con el motor VFX. No decide nada del combate:
   recibe los tiempos en que el juego ya aplica el daño (hits, en segundos
   desde que se suelta) y llega justo ahí. Un hechizo sin receta sigue con
   sus efectos de antes.
   ===================================================================== */
const VFXR = (() => {
  const TIPO = {
    fuego: 'proy', viento: 'rafaga', vendaval: 'rafaga', tornado: 'rafaga', semilla: 'hojas', ortigas: 'hojas', zarza: 'hojas', enjambre: 'enjambre', girasol: 'haz',
    brasas: 'lluviaFuego', meteoros: 'lluviaFuego', estrellas: 'lluviaEstrella', petalos: 'lluviaPetalo', rayo: 'rayo', chispa: 'rayo', relampago: 'rayo', trueno: 'rayo',
    raices: 'suelo', burbuja: 'burbuja', abrazo: 'cura', farol: 'cura', hada: 'cura', rocio: 'cura', aire: 'cura', cometa: 'cometa'
  };
  /* los que viajan por el aire y pueden chocar con otro */
  const VUELA = { proy: 1, rafaga: 1, hojas: 1, enjambre: 1 };
  const COL = { proy: '#FF8A3C', rafaga: '#7BE36A', hojas: '#7BE36A', enjambre: '#FFCB3D', haz: '#FFCB3D', lluviaFuego: '#FF8A3C', lluviaEstrella: '#FFE9A0', lluviaPetalo: '#FF9AC0', rayo: '#7CC8FF', suelo: '#A8E05A', burbuja: '#8FD4FF', cura: '#FFCB3D', cometa: '#FFCB3D' };
  const CURA = { abrazo: '#FF85B4', farol: '#FFCB3D', hada: '#FFC2F0', rocio: '#8FD4FF', aire: '#7BE3A6' };
  const tiene = id => !!TIPO[id] && typeof VFX !== 'undefined';
  const viaja = id => !!VUELA[TIPO[id]];
  const color = id => CURA[id] || COL[TIPO[id]] || '#FFCB3D';
  /* barra de preparación = carga (círculo mágico y luz en la mano) */
  function carga(id, de, dur) { if (!tiene(id)) return false; VFX.carga(de, color(id), dur); return true; }
  /* ctx = { de, a, hits: [s…], esquiva(a) → bool, lado: ±1 (hacia dónde se curva) }
     devuelve los proyectiles (para desviarlos si hay choque) */
  function lanzar(id, ctx) {
    const tipo = TIPO[id], c = color(id), de = ctx.de, a = ctx.a, hits = ctx.hits && ctx.hits.length ? ctx.hits : [.42], t = hits[0], lado = ctx.lado || (de === 'yo' ? -1 : 1), out = [];
    const pasa = p => ctx.esquiva && ctx.esquiva(a);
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
      case 'haz': VFX.salida(de, c); VFX.haz(de, a, t, c); VFX.en(t, () => { if (!pasa()) { const B = VFX.an(a).pecho; VFX.impacto('luz', B.x, B.y, 1.2); } }); break;
      case 'lluviaFuego': VFX.salida(de, c); VFX.lluvia(a, 'fuego', hits, c); break;
      case 'lluviaEstrella': VFX.salida(de, c); VFX.lluvia(a, 'estrella', hits, c); break;
      case 'lluviaPetalo': VFX.salida(de, c); VFX.lluvia(a, 'petalo', hits, c); break;
      case 'rayo': VFX.salida(de, c); VFX.rayo(a, hits, c); break;
      case 'suelo': VFX.suelo(de, a, t, c); break;
      case 'burbuja': return { burbuja: VFX.burbuja(de, ctx.fija ? 0 : 1.7), proy: out };
      case 'cura': VFX.cura(de, c, 1.2); break;
      case 'cometa': {
        const B = VFX.an(a), arr = { x: B.x - B.h * 2.2, y: B.pecho.y - B.h * 3.2 };
        out.push(VFX.proyectil({ de: arr, a: () => VFX.an(a).pecho, dur: t, look: 'fuego', curva: .05, lado: 1, estilo: { s: 190, ancho: 130, halo: 170 },
          alLlegar: p => { VFX.impacto('fuego', p.x, p.y, 1.9); VFX.onda(p.x, VFX.an(a).pie.y, B.h * 1.4, '#FFD27A', .3, .7); VFX.quemadura(a); } }));
        break; }
    }
    return { proy: out };
  }
  /* ataque básico (aletazo) de viento o de fuego: chiquito y rápido */
  function aletazo(el, de, a, t, esquiva) {
    if (typeof VFX === 'undefined' || (el !== 'viento' && el !== 'fuego')) return false;
    const look = el === 'fuego' ? 'fuegoChico' : 'vientoChico', c = el === 'fuego' ? '#FFB13D' : '#B8FFD0', A = VFX.an(de), ala = Math.random() < .5 ? A.alaI : A.alaD;
    VFX.proyectil({ de: ala, a: () => VFX.an(a).pecho, dur: t, look, curva: .12, lado: Math.random() < .5 ? 1 : -1, alLlegar: p => { if (esquiva && esquiva(a)) return; VFX.impacto('chico', p.x, p.y, 1.2, c); } });
    return true;
  }
  return { tiene, viaja, color, carga, lanzar, aletazo, TIPO };
})();
