'use strict';
/* =====================================================================
   Arenas · g97 · el COMETA (ULT) nuevo, con la hoja de GPT (img/vfx/cometa/).
   Pedido de Pablo (17/12): «se ve muy mal… metele muchos efectos de fuego y brasas».
   Guion: 1 el cielo se abre (destello con anillos) · 2 la roca cae girando con su cola de fuego,
   llamas, brasas y chispas · 3 un instante en cámara lenta justo antes del golpe ·
   4 flash, estallido pintado, onda en el suelo, rocas y una fuente de brasas ·
   5 el cráter queda ardiendo y humeando en el escenario (lugar fijo) y las brasas se apagan.
   El arte de GPT es la base; el movimiento, la luz y las partículas van por código.
   Usa las piezas internas del motor (VFX._k). Si las imágenes no bajaron, VFXR sigue con el Cometa de antes.
   ===================================================================== */
const COMETA = (() => {
  if (typeof VFX === 'undefined' || !VFX._k) return null;
  const K = VFX._k, RUTA = '../img/vfx/cometa/cmt_', V = '?v=g97', TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), eo = t => 1 - Math.pow(1 - cl(t, 0, 1), 3);
  /* piezas: w×h de la imagen y su punto de apoyo (ax, ay) */
  const PZ = { portal: [442, 290, .53, .46], c3: [429, 296, .8, .78], cabeza: [501, 353, .77, .68], cola: [493, 287, .935, .88], boom: [508, 340, .5, .91], onda: [514, 252, .5, .61], crater: [496, 302, .5, .8], brasas: [437, 263, .5, .5] };
  const IM = {};
  for (const n in PZ) { const i = new Image(); i.decoding = 'async'; i.src = RUTA + n + '.webp' + V; IM[n] = i; }
  const listo = () => Object.keys(PZ).every(n => IM[n].complete && IM[n].naturalWidth > 0);
  const EJE = .48;   /* ángulo de la cola en el dibujo de GPT (de arriba-izquierda a abajo-derecha) */
  /* dibuja la pieza n con su apoyo en (x, y), ancho w; o = { a, rot, esp (espejo), sy (aplastar alto), sx (estirar largo) } */
  function pieza(n, x, y, w, o) {
    const g = K.ctx(), im = IM[n], P = PZ[n]; if (!g || !im || !im.naturalWidth) return; o = o || {};
    const h = w * P[1] / P[0] * (o.sy || 1), ww = w * (o.sx || 1);
    g.save(); g.translate(x, y); if (o.esp) g.scale(-1, 1); if (o.rot) g.rotate(o.rot); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(o.a == null ? 1 : o.a, 0, 1);
    g.drawImage(im, -ww * P[2], -h * P[3], ww, h); g.restore();
  }
  /* luz de pantalla completa (flash) o un velo oscuro, sin importar la cámara */
  function pantalla(c, a, oscuro) { const g = K.ctx(); if (!g || a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = cl(a, 0, 1); g.globalCompositeOperation = oscuro ? 'source-over' : 'lighter'; g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
  /* resplandor plano sobre el piso (elipse) */
  function piso(x, y, r, c, a, fl) { const g = K.ctx(); if (!g || a <= 0) return; g.save(); g.translate(x, y); g.scale(1, fl || .28); K.brillo(0, 0, r, c, a); g.restore(); }
  /* tierra quemada: mancha oscura en el piso para que el cráter se lea sobre un escenario claro */
  function quemado(x, y, r, a) { const g = K.ctx(); if (!g || a <= 0) return; g.save(); g.translate(x, y); g.scale(1, .3); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(20,8,4,1)'); gr.addColorStop(.55, 'rgba(30,12,6,.85)'); gr.addColorStop(1, 'rgba(30,12,6,0)'); g.globalAlpha = cl(a, 0, 1); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  const FUEGO = ['#FFF3C0', '#FFD27A', '#FFA43A', '#FF6A1A'];
  /* brasa: puntito brillante con gravedad suave que sube y se apaga */
  function brasa(x, y, k, o) { o = o || {}; K.pa({ x, y, vx: (o.vx || 0) + rnd(-1, 1) * (o.dv || 60) * k, vy: (o.vy || -rnd(60, 220)) * k, g: (o.g == null ? -30 : o.g) * k, drag: o.drag || .8, life: rnd(.6, 1.4) * (o.vida || 1), s: rnd(1.6, 3.6) * k * (o.s || 1), c: FUEGO[(Math.random() * (o.frio ? 4 : 3)) | 0], capa: o.capa }); }
  function llama(x, y, k, o) { o = o || {}; K.pa({ im: 'llama', x, y, vx: (o.vx || 0) + rnd(-40, 40) * k, vy: (o.vy == null ? -rnd(40, 140) : o.vy) * k, drag: 1.2, life: rnd(.25, .5) * (o.vida || 1), s: rnd(10, 20) * k * (o.s || 1), grow: o.grow == null ? -.4 : o.grow, rot: rnd(0, TAU), vr: rnd(-4, 4), capa: o.capa }); }
  function roca(x, y, k, o) { o = o || {}; const a = rnd(Math.PI * 1.08, Math.PI * 1.92), v = rnd(220, 620) * k * (o.f || 1); K.pa({ roca: 1, add: false, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1300 * k, drag: .3, life: rnd(.6, 1.1), s: rnd(3, 8) * k }); }
  /* ---------- el Cometa ----------
     de = lado que lo tira · a = blanco · t = segundos hasta el golpe (el combate ya decidió ese momento) · pasa() = esquivó */
  function lanzar(de, a, t, pasa) {
    if (!listo()) return false;
    const H = K.host(); if (!H) return false;
    const A0 = VFX.an(de), B0 = VFX.an(a), h = B0.h, dir = B0.x >= A0.x ? 1 : -1, k = K.u(B0.pie.y);
    /* todo queda clavado en el escenario: el punto del golpe es el piso donde estaba la rival al soltarlo */
    const I = { x: B0.x, y: B0.pie.y }, Hd = { x: B0.x, y: B0.pie.y - h * .32 }, S = { x: B0.x - dir * h * 2.1, y: B0.pie.y - h * 3.05 };
    const dx = () => Hd.x - S.x, dy = () => Hd.y - S.y, esp = Hd.x < S.x, rot = () => Math.atan2(dy(), Math.abs(dx())) - EJE;   /* el portal puede bajar para entrar en pantalla: se recalcula */
    const tP = Math.min(.34, t * .34), tC = t - tP;   /* el portal se abre; después la roca cae */
    /* avance de la caída: rápido, se frena justo antes (cámara lenta) y remata */
    const avance = q => q < .72 ? .88 * eo(q / .72) * .98 + .02 * q : q < .93 ? .882 + .06 * (q - .72) / .21 : .942 + .058 * Math.pow((q - .93) / .07, 2);
    const pos = q => { const m = avance(q); return { x: S.x + dx() * m, y: S.y + dy() * m, m }; };
    const est = { x: S.x, y: S.y, q: 0, vivo: true };
    /* 1 · el cielo se abre: velo, destello y anillos donde nace el cometa */
    let tope = false;
    K.fx({ d: t + .1, capa: 'piso', draw(e) { const q = e.t / t; if (!tope) { tope = true; try { const g = K.ctx(), m = g.getTransform().inverse(), y0 = new DOMPoint(0, g.canvas.height * .26).matrixTransform(m).y; if (S.y < y0) S.y = Math.min(y0, B0.pie.y - h * 1.6); } catch (x) {} } pantalla('#120604', .32 * Math.min(1, e.t / .25) * (q > .96 ? Math.max(0, 1 - (e.t - t * .96) / .14) : 1), true); } });   /* se oscurece el escenario */
    K.fx({ d: t * .9, draw(e) { const q = e.t / (t * .9), ab = eo(e.t / tP), a = q < .7 ? 1 : 1 - (q - .7) / .3, w = h * 1.9 * (.35 + .65 * ab);
      pieza('portal', S.x, S.y, w, { a: a * .95, sy: .9 + .1 * Math.sin(e.t * 18), rot: Math.sin(e.t * 2) * .05 }); K.brillo(S.x, S.y, w * .45, '#FFB347', .5 * a);
      if (Math.random() < .5 * a) brasa(S.x + rnd(-.4, .4) * w, S.y + rnd(-.1, .1) * w, k, { vy: rnd(-40, 80), g: 60, frio: 1 }); } });
    K.en(tP * .4, () => K.chispas(S.x, S.y, '#FFE2A0', 18, 320, 1.2));
    /* 2 · la caída: luz que crece sobre el piso, la roca girando con su cola y una lluvia de fuego detrás */
    K.fx({ d: t + .02, capa: 'piso', draw(e) { const q = cl(e.t / t, 0, 1); piso(I.x, I.y, h * (.4 + 1.3 * q * q), '#FF8A2A', .15 + .75 * q * q, .26); piso(I.x, I.y, h * .5 * q, '#FFF0C0', .6 * q * q * q, .26); } });
    let em = 0;
    K.en(tP, () => K.fx({ d: tC + .01, draw(e) {
      const q = cl(e.t / tC, 0, 1), p = pos(q), sc = .5 + .5 * p.m, w = h * 2 * sc, lento = q > .72 && q < .93;
      est.x = p.x; est.y = p.y; est.q = q;
      /* la cola larga, estirada detrás de la cabeza, con un temblor de fuego */
      pieza('cola', p.x, p.y, w * 1.05, { esp, rot: rot(), a: .75, sx: 1.25 + .12 * Math.sin(e.t * 31), sy: .95 + .1 * Math.sin(e.t * 23) });
      if (q < .3) pieza('c3', p.x, p.y, w * .86, { esp, rot: rot(), a: 1 - q / .3 });   /* recién sale: más llama que roca */
      K.brillo(p.x, p.y, w * (lento ? .42 : .3), '#FF9A2A', .55); K.brillo(p.x, p.y, w * .14, '#FFF6D0', lento ? .9 : .6);
      pieza('cabeza', p.x, p.y, w, { esp, rot: rot() + Math.sin(e.t * 40) * .02, a: Math.min(1, q / .12 + .3), sy: 1 + .04 * Math.sin(e.t * 37) });
      if (lento) pantalla('#FFB060', .05 + .07 * Math.sin(e.t * 50), false);   /* el instante antes del golpe: todo vibra de calor */
      /* partículas: llamas pegadas a la roca, brasas que se desprenden, chispas celestes y piedritas */
      em += 1; const kk = k * sc, tx = -Math.cos(Math.atan2(dy(), dx())), ty = -Math.sin(Math.atan2(dy(), dx()));
      for (let i = 0; i < 3; i++) llama(p.x + tx * rnd(0, .5) * w + rnd(-.08, .08) * w, p.y + ty * rnd(0, .5) * w + rnd(-.08, .08) * w, kk * 1.4, { vx: tx * 160, vy: ty * 160 - 30, vida: 1.2 });
      for (let i = 0; i < 4; i++) brasa(p.x + tx * rnd(0, 1.1) * w, p.y + ty * rnd(0, 1.1) * w + rnd(-.12, .12) * w, kk, { vx: tx * 90, vy: -rnd(20, 160), g: 120, dv: 80 });
      if (em % 2) K.pa({ x: p.x + rnd(-.1, .1) * w, y: p.y + rnd(-.1, .1) * w, vx: tx * rnd(80, 240) * kk, vy: ty * rnd(80, 240) * kk, drag: 1.5, life: rnd(.3, .6), s: rnd(1.5, 3) * kk, c: '#8FD8FF' });
      if (em % 5 === 0) K.pa({ roca: 1, add: false, x: p.x, y: p.y, vx: tx * rnd(60, 200) * kk, vy: rnd(-60, 60) * kk, g: 600 * kk, life: .6, s: rnd(2, 4) * kk });
    } }));
    /* 3 · el golpe */
    K.en(t, () => {
      est.vivo = false; const fal = !!(pasa && pasa()), W = h * 2.7;
      try { H.temblor(24); H.pausa(.14); H.destello(.25, '#FFE2A0'); } catch (x) {}
      K.fx({ d: .5, draw(e) { const q = e.t / .5; pantalla(q < .12 ? '#FFFFFF' : '#FFB04A', (q < .12 ? .72 : .5) * (1 - q), false); } });   /* flash */
      K.fx({ d: .9, draw(e) { const q = e.t / .9, s = .82 + .3 * eo(Math.min(1, e.t / .18)); pieza('boom', I.x, I.y + h * .05, W * s, { a: q < .55 ? 1 : 1 - (q - .55) / .45 }); K.brillo(I.x, I.y - h * .35, W * .5 * (1 - q * .5), '#FFE6A0', .9 * (1 - q)); } });
      K.fx({ d: .75, capa: 'piso', draw(e) { const q = eo(e.t / .75); pieza('onda', I.x, I.y, W * (.35 + 1.25 * q), { a: 1 - e.t / .75, sy: .7 }); } });
      K.fx({ d: .6, capa: 'piso', draw(e) { const q = eo(e.t / .6); pieza('onda', I.x, I.y, W * (.2 + 2.1 * q), { a: .55 * (1 - e.t / .6), sy: .45 }); } });
      K.onda(I.x, I.y, h * 2.4, '#FFB13D', .28, .6); K.luz(I.x, I.y - h * .4, h * 1.6, '#FFD27A', .5, .8);
      for (let i = 0; i < 22; i++) roca(I.x + rnd(-.3, .3) * h, I.y - h * .05, k);
      for (let i = 0; i < 60; i++) brasa(I.x + rnd(-.4, .4) * h, I.y - rnd(0, .4) * h, k, { vy: -rnd(200, 720), g: 520, dv: 330, s: 1.2, vida: 1.2 });
      for (let i = 0; i < 26; i++) llama(I.x + rnd(-.7, .7) * h, I.y - rnd(0, .3) * h, k * 2, { vy: -rnd(90, 300), vida: 1.6, grow: .3 });
      K.chispas(I.x, I.y - h * .3, '#FFF0C0', 30, 700, 1.3); K.chispas(I.x, I.y - h * .3, '#8FD8FF', 10, 520, .9);
      /* 4 · el cráter: aparece con el humo y queda ardiendo en el piso un rato */
      const D = 4.2;
      K.fx({ d: D, capa: 'piso', draw(e) { const a = Math.min(1, e.t / .2) * (e.t > D - 1.2 ? Math.max(0, (D - e.t) / 1.2) : 1), lat = .82 + .18 * Math.sin(e.t * 7) * Math.sin(e.t * 3.1);
        quemado(I.x, I.y + h * .02, h * 1.15, .78 * a); piso(I.x, I.y, h * 1.25, '#FF5A12', .45 * a * lat, .3); pieza('crater', I.x, I.y + h * .04, h * 2.05, { a: a * (.85 + .15 * lat), sy: .9 });
        if (Math.random() < .55 * a) brasa(I.x + rnd(-.8, .8) * h, I.y - rnd(0, .1) * h, k, { vy: -rnd(40, 160), g: -20, vida: 1.3, capa: 'piso' });
        if (Math.random() < .25 * a) llama(I.x + rnd(-.6, .6) * h, I.y - h * .02, k * 1.2, { vy: -rnd(30, 90), vida: 1.4, grow: .2, capa: 'piso' });
        } });
      /* 5 · brasas que flotan y se apagan */
      K.fx({ d: 1.8, draw(e) { const q = e.t / 1.8; pieza('brasas', I.x, I.y - h * (.6 + .5 * q), h * 2.3 * (1 + .25 * q), { a: (q < .2 ? q / .2 : 1 - (q - .2) / .8) * .9 }); } });
      if (fal) K.en(.1, () => K.chispas(I.x, I.y - h * .2, '#FFD27A', 10, 300, 1));
    });
    return true;
  }
  return { lanzar, listo };
})();
