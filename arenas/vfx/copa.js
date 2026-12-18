'use strict';
/* =====================================================================
   Arenas · la Copa del Tocón usa el mismo motor (VFX) · 13/12/2026 · g32
   Se engancha sobre FXH (efectos.js, H3): si el hechizo tiene receta, lo
   dibuja el motor nuevo; si no, sigue con FXH como antes.
   g32: los 50 hechizos, aletazos de los 4 elementos y choques en el aire.
   g37: los choques de la Copa son de verdad (evento «choque» de simular):
   aquí solo se dibujan con el resultado que ya decidió la pelea.
   Tiempos de la Copa (no cambian): el evento dura 1,75 s, el impacto es al 60 %.
   ===================================================================== */
(function () {
  if (typeof FXH === 'undefined' || typeof VFX === 'undefined' || typeof VFXR === 'undefined') return;
  const O = { nuevo: FXH.nuevo, fin: FXH.fin, paso: FXH.paso, fondo: FXH.fondo, frente: FXH.frente, impacto: FXH.impacto };
  let mio = false, spAct = '';   /* g97 · el Cometa golpea más fuerte (temblor y parada) */
  /* azar de los choques (las pruebas pueden fijarlo con window.__nwChqCopa = [números]) */
  const azar = () => (window.__nwChqCopa && window.__nwChqCopa.length ? window.__nwChqCopa.shift() : Math.random());
  let ultimo = -9, reloj = 0;
  function host(inf) {
    const hh = inf.hh, d = inf.dir || 1, base = hh / 300 * 1.9 * 1.25;
    const A = { x: inf.F.x, h: hh, mano: inf.A, pecho: { x: inf.F.x + d * hh * .05, y: inf.F.y - hh * .5 }, pie: inf.F, alaI: { x: inf.F.x - d * hh * .22, y: inf.F.y - hh * .72 }, alaD: { x: inf.F.x - d * hh * .1, y: inf.F.y - hh * .82 } };
    const B = { x: inf.BF.x, h: hh, mano: { x: inf.B.x - d * hh * .28, y: inf.B.y - hh * .05 }, pecho: inf.B, pie: inf.BF, alaI: inf.B, alaD: inf.B };
    /* g56b · si la rival es un compañero en el borde de la pantalla, el efecto se corre para que no quede cortado */
    if (inf.W && inf.H) { const ox = Math.max(inf.W * .14, Math.min(inf.W * .86, B.x)) - B.x, oy = Math.min(0, inf.H * .9 - B.pie.y);
      if (ox || oy) { B.x += ox; for (const k of ['mano', 'pecho', 'pie', 'alaI', 'alaD']) B[k] = { x: B[k].x + ox, y: B[k].y + oy }; } }
    /* g54 · si la Copa pasa vivo(), las anclas se corren con el vuelo de cada una */
    const corre = (o, d) => { if (!d) return o; const r = { x: o.x, h: o.h }; for (const k of ['mano', 'pecho', 'pie', 'alaI', 'alaD']) r[k] = { x: o[k].x, y: o[k].y + d }; return r; };
    return { an: l => { const d = inf.vivo ? inf.vivo() : null; return l === 'el' ? corre(B, d && d[1]) : corre(A, d && d[0]); }, u: () => base, flat: () => .2, temblor() {}, pausa() {}, destello() {} };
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
    mio = true; O.fin(); VFX.conectar(host(inf)); spAct = inf.sp;
    const sp = inf.sp, lado = (inf.dir || 1) > 0 ? -1 : 1;
    if (VFXR.PROPIO[sp]) { VFX.en(sp === 'aire' ? .25 : .45, () => VFXR.lanzar(sp, { de: 'yo', a: 'el', hits: [.5], lado, info: e, copa: 1, dur: sp === 'esponja' ? 1.3 : 1.2 })); if (sp !== 'aire') VFXR.carga(sp, 'yo', .45); return; }
    VFXR.carga(sp, 'yo', .45);
    const ad = VFXR.adelanto ? VFXR.adelanto(sp) : 0, hits = VFXR.tiemposCopa(sp).map(x => x + ad);   /* g56b */
    VFX.en(.49 - ad, () => VFXR.lanzar(sp, { de: 'yo', a: 'el', hits, lado, esquiva: () => !!inf.esq, info: Object.assign({}, e, e.fal ? { fal: e.fal.map(x => !!x) } : {}), copa: 1 }));   /* g45: info = el evento (robo, apaga, burbuja…) */
  };
  /* g37 · CHOQUE de verdad: las dos lanzan, los hechizos se encuentran en el medio y pasa lo que decidió simular()
     e = { a, b, sp, sp2, t: kaboom|cruzan|anulan|parcial|rebote, gana, esqA, esqB, clonA, clonB } */
  const CT = { kaboom: ['¡Kaboom!', '#FFCB3D'], cruzan: ['¡Se cruzaron!', '#FFE9A0'], anulan: ['¡Se anularon!', '#FFE9A0'], parcial: ['¡Choque!', '#FFE9A0'], rebote: ['¡Rebotó!', '#FFE9A0'] };
  FXH.choque = function (e, inf) {
    if (!VFXR.tiene(e.sp) || !VFXR.tiene(e.sp2)) { mio = false; return O.nuevo({ k: 'hech', sp: e.sp }, inf); }
    mio = true; O.fin(); VFX.conectar(host(inf)); spAct = '';
    const lado = (inf.dir || 1) > 0 ? -1 : 1;
    VFXR.carga(e.sp, 'yo', .45); VFXR.carga(e.sp2, 'el', .45);
    const h1 = VFXR.tiemposCopa(e.sp), h2 = VFXR.tiemposCopa(e.sp2), t = h1[0], fM = .55, tm = t * fM;
    VFX.en(.49, () => {
      const ra = VFXR.lanzar(e.sp, { de: 'yo', a: 'el', hits: h1, lado, esquiva: () => !!(e.esqB || e.clonB) }) || {};
      const rb = VFXR.lanzar(e.sp2, { de: 'el', a: 'yo', hits: h2, lado: -lado, esquiva: () => !!(e.esqA || e.clonA) }) || {};
      const pa = ra.proy || [], pb = rb.proy || [];
      const A = VFX.an('yo').mano, Bm = VFX.an('el').mano;
      const M = pa.length ? pa[0].pos(pa[0].k(fM)) : { x: (A.x + Bm.x) / 2, y: (A.y + Bm.y) / 2 };
      const ir = L => { for (const h of L) h.desviar({ x: M.x + (Math.random() - .5) * 12, y: M.y + (Math.random() - .5) * 12 }, tm, null); };
      const yoGana = e.gana === e.a, fuerte = yoGana ? pa : pb, debil = yoGana ? pb : pa, ladoDeb = yoGana ? 'el' : 'yo';
      if (e.t === 'kaboom' || e.t === 'anulan') { ir(pa); ir(pb); }
      else if (e.t === 'parcial' || e.t === 'rebote') { ir(debil); if (e.t === 'parcial') for (const h of fuerte) h.escala = .78; }
      VFX.en(tm, () => {
        VFX.choque(e.t, M); const [tx, c] = CT[e.t] || CT.parcial; VFX.texto(M.x, M.y - inf.hh * .8, tx, c);
        if (e.t === 'kaboom' || e.t === 'anulan') for (const h of pa.concat(pb)) h.cortar();
        if (e.t === 'parcial' || e.t === 'rebote') for (const h of debil) h.cortar();
        if (e.t === 'rebote') VFX.proyectil({ de: M, a: () => VFX.an(ladoDeb).pecho, dur: Math.max(.2, t - tm - .02), look: 'luz', curva: .15, lado: 1, alLlegar: p => VFX.impacto('chico', p.x, p.y, 1.3, '#FFE9A0') });
      });
    });
  };
  /* g56c · carga previa (la Copa la llama al empezar el casteo): la Supernova dibuja su carga larga */
  FXH.precarga = function (e, inf, dur) { if (!inf || !VFXR.precarga) return false; mio = true; VFX.conectar(host(inf)); return VFXR.precarga(e.sp, 'yo', dur); };
  /* aletazo con las alas (lo llama torneo.js si existe): sale a los 0,2 s y pega a los 0,425 s como siempre */
  FXH.aletazo = function (e, inf) {
    if (!inf || !VFXR.aletazoTiene || !VFXR.aletazoTiene(e.el)) return false;
    mio = true; O.fin(); VFX.conectar(host(inf)); spAct = '';
    const falla = !!(e.esq || e.clon || e.falla);
    const C2 = { viento: '#B8FFD0', fuego: '#FFB13D', rayo: '#FFF6B0', hielo: '#DFF6FF' }[e.el] || '#FFE9A0';   /* g46 · media luna de viento que corta */
    VFX.en(.2, () => { if (VFX.cuchilla) VFX.cuchilla('yo', 'el', .225, C2, () => falla); else VFXR.aletazo(e.el, 'yo', 'el', .225, () => falla); });
    return true;
  };
  /* g36 · compañeros que atacan de lejos (Zumbi, Bellotín, Tejedora): el golpe de la Copa cae a los 0,315 s */
  FXH.mascota = function (e, o) {
    const base = o.hh / 300 * 1.9 * 1.25 * .7, B = o.a;
    VFX.conectar({ an: () => ({ x: B.x, h: o.hh * .8, mano: B, pecho: B, pie: { x: B.x, y: B.y + o.hh * .45 }, alaI: B, alaD: B }), u: () => base, flat: () => .2, temblor() {}, pausa() {}, destello() {} });
    const P = e.roca ? ['rocaO', '#C9A57A'] : e.rayo ? ['rayito', '#FFCB3D'] : { abeja: ['chispa', '#FFE14D'], raton: ['escudoO', '#9BF0BF'], arana: ['tela', '#E6D6FF'], mariquita: ['fuegoChico', '#FF8A3C'], libelula: ['aguaL', '#4FB3FF'] }[o.pet] || ['chispa', '#FFE9A0'];   /* g38 */
    VFX.en(.1, () => VFX.proyectil({ de: o.de, a: B, dur: .21, look: P[0], c: P[1], curva: .16, lado: -1, estilo: o.pet === 'abeja' ? { s: 30, ancho: 14 } : e.rayo ? { s: 90, largo: 2.2, ancho: 40, halo: 90 } : null,
      alLlegar: p => { if (o.esq) return; VFX.impacto(e.rayo ? 'luz' : o.pet === 'mariquita' ? 'fuego' : o.pet === 'libelula' ? 'agua' : 'chico', p.x, p.y, e.rayo ? 1.3 : o.pet === 'mariquita' || o.pet === 'libelula' ? .55 : .9, P[1]); if (o.pet === 'arana' && e.atrapa) VFX.tela('el', 0, 1.1); } }));
    if (o.pet === 'raton') VFX.en(.34, () => VFX.proyectil({ de: B, a: o.de, dur: .26, look: 'escudoO', curva: .22, lado: 1 }));   /* el bumerán vuelve */
  };
  FXH.paso = function (dt, k) { reloj += dt; VFX.paso(dt); if (!mio) O.paso(dt, k); };
  FXH.fondo = function (g, k) { VFX.dibujar(g, 'piso'); if (!mio) O.fondo(g, k); };
  FXH.frente = function (g, k) { VFX.dibujar(g, 'frente'); if (!mio) O.frente(g, k); };
  FXH.impacto = function () { return mio ? (spAct === 'cometa' ? { shake: 24, stop: .16 } : { shake: 8, stop: .06 }) : O.impacto(); };
  FXH.fin = function () { if (!mio) O.fin(); };
})();
