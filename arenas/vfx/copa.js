'use strict';
/* =====================================================================
   Arenas · la Copa del Tocón usa el mismo motor (VFX) · 13/12/2026 · g30
   Se engancha sobre FXH (efectos.js, H3) sin tocar torneo.js: si el hechizo
   tiene receta, lo dibuja el motor nuevo; si no, sigue con FXH como antes.
   Tiempos de la Copa (no cambian): el evento dura 1,75 s, el impacto es al 60 %.
   ===================================================================== */
(function () {
  if (typeof FXH === 'undefined' || typeof VFX === 'undefined' || typeof VFXR === 'undefined') return;
  const O = { nuevo: FXH.nuevo, fin: FXH.fin, paso: FXH.paso, fondo: FXH.fondo, frente: FXH.frente, impacto: FXH.impacto };
  let mio = false;
  function host(inf) {
    const hh = inf.hh, d = inf.dir || 1, base = hh / 300 * 1.9 * 1.25;
    const A = { x: inf.F.x, h: hh, mano: inf.A, pecho: { x: inf.F.x + d * hh * .05, y: inf.F.y - hh * .5 }, pie: inf.F, alaI: { x: inf.F.x - d * hh * .22, y: inf.F.y - hh * .72 }, alaD: { x: inf.F.x - d * hh * .1, y: inf.F.y - hh * .82 } };
    const B = { x: inf.BF.x, h: hh, mano: inf.B, pecho: inf.B, pie: inf.BF, alaI: inf.B, alaD: inf.B };
    return { an: l => l === 'el' ? B : A, u: () => base, flat: () => .2, temblor() {}, pausa() {}, destello() {} };
  }
  FXH.nuevo = function (e, inf) {
    if (!inf || !VFXR.tiene(inf.sp)) { mio = false; return O.nuevo(e, inf); }
    mio = true; O.fin(); VFX.conectar(host(inf));
    const sp = inf.sp, propio = ['burbuja', 'abrazo', 'farol', 'hada', 'rocio', 'aire'].includes(sp), lado = (inf.dir || 1) > 0 ? -1 : 1;
    if (propio) { VFX.en(sp === 'aire' ? .25 : .45, () => VFXR.lanzar(sp, { de: 'yo', a: 'el', hits: [.5], lado })); if (sp !== 'aire') VFXR.carga(sp, 'yo', .45); return; }
    VFXR.carga(sp, 'yo', .45);
    const lluvia = VFXR.TIPO[sp] && VFXR.TIPO[sp].indexOf('lluvia') === 0, hits = lluvia ? [.5, .56, .62] : [.56];
    VFX.en(.49, () => VFXR.lanzar(sp, { de: 'yo', a: 'el', hits, lado, esquiva: () => !!inf.esq }));
  };
  FXH.paso = function (dt, k) { VFX.paso(dt); if (!mio) O.paso(dt, k); };
  FXH.fondo = function (g, k) { VFX.dibujar(g, 'piso'); if (!mio) O.fondo(g, k); };
  FXH.frente = function (g, k) { VFX.dibujar(g, 'frente'); if (!mio) O.frente(g, k); };
  FXH.impacto = function () { return mio ? { shake: 8, stop: .06 } : O.impacto(); };
  FXH.fin = function () { if (!mio) O.fin(); };
})();
