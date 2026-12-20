'use strict';
/* =====================================================================
   Arenas · g100 · portada nueva (pedido de Pablo 18/12): el Tocón de noche pintado por GPT
   (img/arenas/portada_noche.webp) y encima TU LUCIÉRNAGA DE BATALLA (la de la Copa, no la de estudio),
   parada sobre el tocón, respirando. Por código: luz del foco que respira, farolitos que titilan,
   hongos que brillan, luciérnagas y brasas flotando, un poco de niebla, y oscuro abajo para leer el texto.
   La llama el Hero de index.html: si devuelve false (todavía no bajó la imagen), sigue la portada de antes.
   ===================================================================== */
window.PORTADA = (() => {
  const IMG = new Image(); IMG.decoding = 'async'; IMG.src = '../img/arenas/portada_noche.webp?v=g100';
  const ok = () => IMG.complete && IMG.naturalWidth > 0;
  /* puntos del dibujo (0..1): centro del tocón, farolitos, hongos */
  const TOC = [.635, .625], FAR = [[.062, .262], [.103, .285], [.409, .265], [.839, .24], [.86, .4], [.96, .36]], HON = [[.077, .64], [.947, .645], [.33, .69], [.407, .82], [.11, .71]];
  const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  let P = [], cache = null, cW = 0, cH = 0;
  /* recorte tipo «cover» con el tocón como foco: en el celular (angosto) se ve el centro-derecha */
  function geo(W, H) { const iw = IMG.naturalWidth, ih = IMG.naturalHeight, s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
    const angosto = W / w < .7; let x = angosto ? W * .56 - TOC[0] * w : (W - w) / 2; x = Math.min(0, Math.max(W - w, x));
    let y = (H - h) * .62; y = Math.min(0, Math.max(H - h, y)); return { x, y, w, h, p: (u, v) => ({ x: x + u * w, y: y + v * h }), s }; }
  function glow(g, x, y, r, c, a) { if (a <= 0 || r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function fondo(W, H, G) { if (cache && cW === W && cH === H) return cache; const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = Math.ceil(W * d); c.height = Math.ceil(H * d); const x = c.getContext('2d'); x.scale(d, d);
    x.drawImage(IMG, G.x, G.y, G.w, G.h);
    const gb = x.createLinearGradient(0, H * .55, 0, H); gb.addColorStop(0, 'rgba(6,10,14,0)'); gb.addColorStop(1, 'rgba(6,10,14,.78)'); x.fillStyle = gb; x.fillRect(0, 0, W, H);   /* oscuro abajo: el nombre y la liga se leen */
    const gl = x.createLinearGradient(0, 0, W * .5, 0); gl.addColorStop(0, 'rgba(6,10,14,.35)'); gl.addColorStop(1, 'rgba(6,10,14,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
    cache = c; cW = W; cH = H; return c; }
  function dibujar(g, W, H, t, dt) {
    if (!ok() || typeof PELEA === 'undefined' || !PELEA || !PELEA.im('c_quieta0')) return false;
    const G = geo(W, H); g.drawImage(fondo(W, H, G), 0, 0, W, H);
    const T = G.p(TOC[0], TOC[1]), sc = G.s * IMG.naturalWidth / 1942;
    /* el foco dorado sobre el tocón respira; farolitos y hongos titilan */
    glow(g, T.x, T.y - H * .05, 150 * sc + 40, 'rgba(255,214,120,.55)', .35 + .12 * Math.sin(t * 1.7));
    FAR.forEach(([u, v], i) => { const p = G.p(u, v); glow(g, p.x, p.y, 34 * sc + 10, 'rgba(255,190,90,.9)', .32 + .18 * Math.sin(t * (5 + i) + i * 2) * Math.sin(t * 2.3 + i)); });
    HON.forEach(([u, v], i) => { const p = G.p(u, v); glow(g, p.x, p.y, 40 * sc + 8, 'rgba(255,120,80,.8)', .18 + .1 * Math.sin(t * 1.3 + i * 1.7)); });
    /* partículas: luciérnagas que pasean y brasas que suben del tocón */
    if (Math.random() < dt * 9) P.push({ k: 'l', x: rnd(0, W), y: rnd(H * .2, H * .85), vx: rnd(-12, 12), vy: rnd(-10, 6), f: rnd(0, TAU), v: rnd(4, 7), s: rnd(1.6, 3), c: Math.random() < .2 ? '#BDF5FF' : '#FFE9A0' });
    if (Math.random() < dt * 7) P.push({ k: 'b', x: T.x + rnd(-.28, .28) * G.w * .3, y: T.y + rnd(-4, 8), vx: rnd(-8, 8), vy: rnd(-46, -22), f: 0, v: rnd(2.5, 4), s: rnd(1.2, 2.4), c: Math.random() < .5 ? '#FFB14A' : '#FFDD88' });
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.f += dt; if (p.f > p.v) { P.splice(i, 1); continue; } p.x += (p.vx + Math.sin(p.f * 1.7 + i) * 9) * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.f / .6, (p.v - p.f) / 1) * (p.k === 'l' ? .5 + .5 * Math.sin(p.f * 5 + i) : 1); glow(g, p.x, p.y, p.s * 5, p.c, a * .7); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.s * .55, 0, TAU); g.fill(); g.restore(); }
    if (P.length > 90) P.splice(0, P.length - 90);
    /* tu luciérnaga de batalla, parada en el centro del tocón, mirando hacia el texto */
    const hh = Math.min(H * .5, W * .5, 330), fy = T.y + hh * .02;
    g.save(); g.globalAlpha = .45; g.fillStyle = '#1A0E06'; g.beginPath(); g.ellipse(T.x, T.y + hh * .03, hh * .3 * (1 - .025 * Math.sin(t * 1.25)), hh * .06, 0, 0, TAU); g.fill(); g.restore();   /* sombra en el tocón */
    if (window.CAMP && CAMP.ok(CAMP.mio())) { const r = Math.sin(t * 1.25) * .85 + Math.sin(t * 2.5 - .7) * .15; CAMP.dib(g, CAMP.mio(), 'quieta', T.x, fy, hh, { flip: true, sx: 1 - .01 * r, sy: 1 + .02 * r }); return true; }   /* g103 · tu campeón */
    luci(g, T.x, fy, hh, t, true);
    glow(g, T.x - hh * .124, fy - hh * .252, hh * (.17 + .03 * Math.sin(t * 1.25)), 'rgba(255,220,110,.85)', .55);   /* la luz de la panza */
    return true;
  }
  /* g101 · tu luciérnaga de batalla viva: UNA sola pose (sin saltar de dibujo en dibujo), respira despacio
     (el cuerpo se estira apenas, sube y baja) y las alas se mueven lentas desde su raíz, como respiración natural */
  const ALAP = [.539, .548];
  function luci(g, x, y, hh, t, flip) {
    const k = 'c_quieta0', S = PELEA.S; if (S && S[k] && !S[k + '_alas']) { S[k + '_alas'] = S[k]; S[k + '_cuerpo'] = S[k]; }
    const ph0 = t * 1.25, resp = Math.sin(ph0) * .85 + Math.sin(ph0 * 2 - .7) * .15, sy = 1 + .026 * resp, sx = 1 - .012 * resp, sg = flip ? -1 : 1;   /* inspira (se estira) y exhala (se aplasta apenas), suave como El Bruto */
    if (PELEA.im(k + '_alas') && PELEA.im(k + '_cuerpo')) {
      const S0 = S[k], f = hh / 330, px = (ALAP[0] - .5) * S0[0] * f * sg, py = -(1 - ALAP[1]) * S0[1] * f * sy;
      const ph = ph0 - .5, th = (Math.sin(ph) * .1 + Math.sin(t * .41) * .025) * sg;   /* lento: un respiro cada ~5 s */
      g.save(); g.translate(x + px, y + py); g.rotate(th); g.scale(1 - .03 * (.5 + .5 * Math.sin(ph)), 1 - .04 * (.5 + .5 * Math.sin(ph))); g.translate(-(x + px), -(y + py));
      PELEA.pies(g, k + '_alas', x, y, hh, { flip, sx, sy }); g.restore();
      PELEA.pies(g, k + '_cuerpo', x, y, hh, { flip, sx, sy }); return; }
    PELEA.pies(g, k, x, y, hh, { flip, sx, sy });
  }
  return { dibujar, ok, luci };
})();
