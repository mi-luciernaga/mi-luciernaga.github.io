'use strict';
/* =====================================================================
   Arenas · la Copa del Tocón usa el mismo motor (VFX) · 13/12/2026 · g32
   Se engancha sobre FXH (efectos.js, H3): si el hechizo tiene receta, lo
   dibuja el motor nuevo; si no, sigue con FXH como antes.
   g32: los 50 hechizos, aletazos de los 4 elementos y choques en el aire.
   Los choques de la Copa SOLO se dibujan: la Copa ya decidió el turno, así
   que el ataque que iba a pegar igual pega (no cambia daño ni probabilidades).
   Tiempos de la Copa (no cambian): el evento dura 1,75 s, el impacto es al 60 %.
   ===================================================================== */
(function () {
  if (typeof FXH === 'undefined' || typeof VFX === 'undefined' || typeof VFXR === 'undefined') return;
  const O = { nuevo: FXH.nuevo, fin: FXH.fin, paso: FXH.paso, fondo: FXH.fondo, frente: FXH.frente, impacto: FXH.impacto };
  let mio = false;
  /* azar de los choques (las pruebas pueden fijarlo con window.__nwChqCopa = [números]) */
  const azar = () => (window.__nwChqCopa && window.__nwChqCopa.length ? window.__nwChqCopa.shift() : Math.random());
  let ultimo = -9, reloj = 0;
  function host(inf) {
    const hh = inf.hh, d = inf.dir || 1, base = hh / 300 * 1.9 * 1.25;
    const A = { x: inf.F.x, h: hh, mano: inf.A, pecho: { x: inf.F.x + d * hh * .05, y: inf.F.y - hh * .5 }, pie: inf.F, alaI: { x: inf.F.x - d * hh * .22, y: inf.F.y - hh * .72 }, alaD: { x: inf.F.x - d * hh * .1, y: inf.F.y - hh * .82 } };
    const B = { x: inf.BF.x, h: hh, mano: { x: inf.B.x - d * hh * .28, y: inf.B.y - hh * .05 }, pecho: inf.B, pie: inf.BF, alaI: inf.B, alaD: inf.B };
    return { an: l => l === 'el' ? B : A, u: () => base, flat: () => .2, temblor() {}, pausa() {}, destello() {} };
  }
  /* la rival contesta con una bola de luz que se rompe contra el hechizo; el hechizo sigue y pega */
  function choque(inf, sp, r, t) {
    if (!VFXR.viaja(sp) || inf.esq || !inf.bMain || !r || !r.proy || !r.proy.length) return;
    if (reloj - ultimo < 6 || azar() >= .35) return;
    ultimo = reloj;
    const h = r.proy[0], f = .55, tm = t * f, M = h.pos(h.k(f));
    VFX.salida('el', '#FFE9A0');
    VFX.proyectil({ de: VFX.an('el').mano, a: M, dur: tm, look: 'luz', estilo: { s: 56, ancho: 30, halo: 60 }, curva: .1, lado: -1,
      alLlegar: p => { VFX.choque('parcial', p); VFX.texto(p.x, p.y - inf.hh * .35, '¡Choque!', '#FFE9A0'); h.escala = .78; } });
  }
  FXH.nuevo = function (e, inf) {
    if (!inf || !VFXR.tiene(inf.sp)) { mio = false; return O.nuevo(e, inf); }
    mio = true; O.fin(); VFX.conectar(host(inf));
    const sp = inf.sp, lado = (inf.dir || 1) > 0 ? -1 : 1;
    if (VFXR.PROPIO[sp]) { VFX.en(sp === 'aire' ? .25 : .45, () => VFXR.lanzar(sp, { de: 'yo', a: 'el', hits: [.5], lado })); if (sp !== 'aire') VFXR.carga(sp, 'yo', .45); return; }
    VFXR.carga(sp, 'yo', .45);
    const hits = VFXR.tiemposCopa(sp);
    VFX.en(.49, () => { const r = VFXR.lanzar(sp, { de: 'yo', a: 'el', hits, lado, esquiva: () => !!inf.esq }); choque(inf, sp, r, hits[0]); });
  };
  /* aletazo con las alas (lo llama torneo.js si existe): sale a los 0,2 s y pega a los 0,425 s como siempre */
  FXH.aletazo = function (e, inf) {
    if (!inf || !VFXR.aletazoTiene || !VFXR.aletazoTiene(e.el)) return false;
    mio = true; O.fin(); VFX.conectar(host(inf));
    const falla = !!(e.esq || e.clon || e.falla);
    VFX.en(.2, () => VFXR.aletazo(e.el, 'yo', 'el', .225, () => falla));
    return true;
  };
  FXH.paso = function (dt, k) { reloj += dt; VFX.paso(dt); if (!mio) O.paso(dt, k); };
  FXH.fondo = function (g, k) { VFX.dibujar(g, 'piso'); if (!mio) O.fondo(g, k); };
  FXH.frente = function (g, k) { VFX.dibujar(g, 'frente'); if (!mio) O.frente(g, k); };
  FXH.impacto = function () { return mio ? { shake: 8, stop: .06 } : O.impacto(); };
  FXH.fin = function () { if (!mio) O.fin(); };
})();
