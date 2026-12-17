'use strict';
/* =====================================================================
   g83 · MI LUCIÉRNAGA DE BATALLA (como El Bruto): cada luciérnaga de la Copa tiene su propio diseño al azar.
   El diseño es un código corto (9 letras, base 36) que viaja en el código público: así cada rival se ve distinta.
   Se aplica sobre los dibujos pintados de las poses (PELEA) con modos de mezcla del canvas: no hace falta arte nuevo
   y funciona igual en todas las poses (camina, pega, esquiva, cae…).
     DISENO.azar(rnd) → código nuevo · DISENO.de(semilla) → código fijo para una rival sin diseño
     DISENO.leer(dz) → { h, f, wh, wa, luz, tam, br } · DISENO.nombre(rnd) → nombre al azar
     DISENO.capa(g) / DISENO.vuelca(g, D, caja) → dibujar una luciérnaga y teñirla · DISENO.lienzo(dz, w, h, t) → vista previa
   ===================================================================== */
const DISENO = (() => {
  const LUZ = ['#FFD27A', '#FFB347', '#FF8C69', '#9BE36A', '#BFD9FF', '#FF6A3D', '#7DF0C8', '#E6A8FF', '#FFF3B0', '#8FB8FF', '#C77DFF'];
  const LUZN = ['de siempre', 'de vela', 'de amanecer', 'de bosque', 'de luna', 'de brasa', 'de aurora', 'de prisma', 'de faro', 'de estrella', 'de nebulosa'];
  const b36 = (n, k) => Math.max(0, Math.round(n)).toString(36).padStart(k, '0').slice(-k);
  const hs = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const az = seed => { let x = seed >>> 0 || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; };
  /* h: tono del cuerpo y la armadura (0-359) · f: cuánto se tiñe · wh/wa: tono y fuerza en las alas · luz: color de la panza · tam: tamaño · br: oscura / normal / clara */
  function azar(rnd) {
    rnd = rnd || Math.random;
    const nat = rnd() < .12, h = rnd() * 360, f = nat ? 0 : 12 + rnd() * 23, wh = rnd() * 360, wa = rnd() < .25 ? 0 : 3 + rnd() * 32, luz = Math.floor(rnd() * LUZ.length), tam = Math.floor(rnd() * 36), br = rnd() < .2 ? 0 : rnd() < .8 ? 1 : 2;
    return b36(h, 2) + b36(f, 1) + b36(wh, 2) + b36(wa, 1) + b36(luz, 1) + b36(tam, 1) + b36(br, 1);
  }
  const de = semilla => azar(az(hs('dz:' + semilla)));
  function leer(dz) {
    if (!/^[0-9a-z]{9}$/.test(dz || '')) return null; const n = (i, k) => parseInt(dz.substr(i, k), 36);
    return { h: n(0, 2) % 360, f: Math.min(35, n(2, 1)) / 35 * .55 + (n(2, 1) ? .3 : 0), wh: n(3, 2) % 360, wa: Math.min(35, n(5, 1)) / 35 * .38, luz: LUZ[n(6, 1) % LUZ.length], luzN: LUZN[n(6, 1) % LUZ.length], tam: .93 + Math.min(35, n(7, 1)) / 35 * .14, br: n(8, 1) - 1, dz };
  }
  const S1 = ['Chis', 'Lu', 'Bri', 'Des', 'Fa', 'Cen', 'Ti', 'Ra', 'Bru', 'Co', 'Ne', 'Sol', 'Lun', 'Ce', 'Fu', 'Ka', 'Mi', 'Zi', 'Pi', 'Ám', 'Lo', 'Va', 'Re', 'Ye', 'Nu', 'Ta', 'Bo', 'Fli', 'Gli', 'Tre'];
  const S2 = ['pita', 'llo', 'tella', 'cuyo', 'rita', 'na', 'lux', 'ra', 'lla', 'dín', 'zel', 'mina', 'bel', 'ruca', 'cha', 'fi', 'tón', 'nita', 'yo', 'ris', 'quín', 'via', 'lín', 'ka'];
  function nombre(rnd) { rnd = rnd || Math.random; const a = S1[Math.floor(rnd() * S1.length)], b = S2[Math.floor(rnd() * S2.length)]; let n = a + b; if (rnd() < .18) n += ' ' + ['la Brava', 'Veloz', 'del Pantano', 'de Fuego', 'Luz', 'Chispa', 'la Grande', 'Trueno'][Math.floor(rnd() * 8)]; return n.slice(0, 16); }

  /* capas: la luciérnaga se dibuja en A; B guarda su silueta para recortar después */
  let A = null, B = null;
  function lienzos(w, h) { if (!A) { A = document.createElement('canvas'); B = document.createElement('canvas'); } if (A.width !== w || A.height !== h) { A.width = B.width = w; A.height = B.height = h; } }
  function capa(g) { const c = g.canvas; lienzos(c.width, c.height); const x = A.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, A.width, A.height); x.setTransform(g.getTransform()); return x; }
  const TINTE = false;   /* g84 · a Pablo no le gustó el recoloreo entero: queda apagado hasta tener piezas (alas, armaduras, antenas) */
  function tinte(x, D, X, Y, W, H) {   /* tiñe la caja (en píxeles) de la capa x y respeta su silueta */
    if (!TINTE) return;
    const y = B.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'copy'; y.drawImage(x.canvas, X, Y, W, H, X, Y, W, H);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    if (D.f > .01) { x.globalCompositeOperation = 'hue'; x.globalAlpha = D.f; x.fillStyle = `hsl(${D.h},85%,50%)`; x.fillRect(X, Y, W, H); x.globalCompositeOperation = 'saturation'; x.globalAlpha = D.f * .35; x.fillStyle = 'hsl(0,75%,50%)'; x.fillRect(X, Y, W, H); }
    if (D.wa > .01) { x.globalCompositeOperation = 'color'; x.globalAlpha = D.wa; x.fillStyle = `hsl(${D.wh},80%,62%)`; x.fillRect(X, Y, W, H); }
    if (D.br < 0) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = .28; x.fillStyle = '#5A5470'; x.fillRect(X, Y, W, H); }
    else if (D.br > 0) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .45; x.fillStyle = '#FFF4E0'; x.fillRect(X, Y, W, H); }
    x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(B, X, Y, W, H, X, Y, W, H); x.restore();
  }
  /* pasa la capa teñida al lienzo de verdad; caja en coordenadas de dibujo: [x0, y0, x1, y1] */
  function vuelca(g, D, caja) {
    const x = A.getContext('2d'), m = g.getTransform(), p = [[caja[0], caja[1]], [caja[2], caja[1]], [caja[0], caja[3]], [caja[2], caja[3]]].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]);
    const X = Math.max(0, Math.floor(Math.min(...p.map(q => q[0])))), Y = Math.max(0, Math.floor(Math.min(...p.map(q => q[1])))), X1 = Math.min(A.width, Math.ceil(Math.max(...p.map(q => q[0])))), Y1 = Math.min(A.height, Math.ceil(Math.max(...p.map(q => q[1]))));
    if (X1 - X < 2 || Y1 - Y < 2) return; tinte(x, D, X, Y, X1 - X, Y1 - Y);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, X, Y, X1 - X, Y1 - Y, X, Y, X1 - X, Y1 - Y); g.restore();
  }
  /* la panza encendida con su color */
  function panza(g, D, x, y, r, a) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, D.luz + 'CC'); gr.addColorStop(.45, D.luz + '55'); gr.addColorStop(1, D.luz + '00'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  /* vista previa (creador, tarjeta, cuadro): la pose quieta, respirando */
  function lienzo(c, dz, t, o) {
    o = o || {}; const D = leer(dz), w = c.width, h = c.height, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    if (typeof PELEA === 'undefined' || !PELEA || !PELEA.im('c_quieta0')) return false;
    const k = Math.floor(t / .55) % 2 ? "c_quieta1" : "c_quieta0", hh = h * (o.alto || .74), y = h * (o.pie || .93) + Math.sin(t * 2.2) * h * .012, xc = w / 2;
    if (!D) { PELEA.pies(g, k, xc, y, hh, { flip: !!o.flip }); return true; }
    const x = capa(g); PELEA.pies(x, k, xc, y, hh, { flip: !!o.flip }); vuelca(g, D, [0, 0, w, h]);
    panza(g, D, xc + (o.flip ? -1 : 1) * hh * .124, y - hh * .252, hh * (.15 + .04 * Math.sin(t * 2.6)), .7);
    return true;
  }
  return { azar, de, leer, nombre, capa, vuelca, panza, lienzo, LUZ };
})();
