'use strict';
/* =====================================================================
   g85 · LA LUCIÉRNAGA POR PIEZAS (marioneta 2D, como El Bruto).
   Arte de GPT recortado en img/luci/*.webp (base, pelo, arm1, arm2, acc) + img/luci/piezas.json (cajas de cada pieza).
   Diseño = código «l» + 11 letras base 36 (viaja en el código público de la Copa):
     pelo · casco · antenas · alas · pechera · hombrera · brazal · muslera · bota · luz · tono de alas
   LUCI.azar() · LUCI.de(semilla) · LUCI.leer(dz) · LUCI.dib(g, D, pose, x, pies, alto, dir, t, est) · LUCI.lienzo(canvas, dz, t, pose)
   Las poses son ángulos de cada hueso; se pasa de una a otra suavemente (est guarda los ángulos de cada luciérnaga).
   ===================================================================== */
const LUCI = (() => {
  const RUTA = (() => { try { return new URL('../img/luci/', document.currentScript.src).href; } catch (e) { return '../img/luci/'; } })(), V = '?v=g85';
  let J = null, pedido = false; const IM = {};
  const HOJAS = ['base', 'pelo', 'arm1', 'arm2', 'acc'];
  function cargar() { if (pedido) return; pedido = true; fetch(RUTA + 'piezas.json' + V).then(r => r.json()).then(j => { J = j; }).catch(() => { pedido = false; }); for (const h of HOJAS) { const i = new Image(); i.decoding = 'async'; i.src = RUTA + h + '.webp' + V; IM[h] = i; } }
  const ok = () => { cargar(); return !!J && HOJAS.every(h => IM[h] && IM[h].complete && IM[h].naturalWidth); };
  /* índices de cada pieza en piezas.json */
  const B = { ojo: [0, 1, 2, 3], cabeza: 4, torso: 5, cuello: 6, brazo: [7, 8], ante: [9, 10], muslo: [11, 12], puno: [13, 14], mano: [15, 16], pierna: [17, 18], pie: [19, 20] };
  const ANT = [[6, 7], [8, 9], [10], [11, 12], [13, 14], [15, 16]];   /* rulo, hoja, pluma, rayo, estrella, cuerno */
  const OJO_BASE = [.757, .571], OJO_PELO = [[.842, .683, .84], [.757, .689, .84], [.792, .683, .82], [.789, .65, .82], [.76, .627, .8], [.789, .65, .8]];
  const ARMN = ['Hojas', 'Corteza', 'Cristal', 'Oro', 'Hoja fina', 'Raíz', 'Amatista', 'Sol'];
  const PELON = ['Hojas en punta', 'Flequillo rebelde', 'Pétalos', 'Rodete', 'Musgo', 'Chispas doradas'];
  const ALAN = ['Libélula', 'Mariposa', 'Hoja', 'Cristal', 'Pluma', 'Murciélago'], ANTN = ['Rulo', 'Hoja', 'Pluma', 'Rayo', 'Estrella', 'Cuerno'], CASN = ['Capucha de hoja', 'Bellota', 'Corona de flores', 'Tiara de cristal', 'Yelmo dorado', 'Melena de hojas'];
  const LUZ = ['#FFD27A', '#FFB347', '#FF8C69', '#9BE36A', '#BFD9FF', '#FF6A3D', '#7DF0C8', '#E6A8FF', '#FFF3B0', '#8FB8FF', '#C77DFF'];
  const LUZN = ['de siempre', 'de vela', 'de amanecer', 'de bosque', 'de luna', 'de brasa', 'de aurora', 'de prisma', 'de faro', 'de estrella', 'de nebulosa'];

  /* ---------- diseño ---------- */
  const b36 = n => Math.max(0, Math.min(35, Math.round(n))).toString(36);
  const hs = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const az = seed => { let x = seed >>> 0 || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; };
  function azar(rnd) {
    rnd = rnd || Math.random; const ri = n => Math.floor(rnd() * n);
    const set = 1 + ri(8), mezcla = rnd() < .45, pz = () => mezcla && rnd() < .5 ? 1 + ri(8) : set, quita = p => rnd() < p ? 0 : pz();
    const casco = rnd() < .38 ? 1 + ri(6) : 0, pelo = casco && [1, 2, 5, 6].includes(casco) ? 0 : ri(6) + 1;   /* capucha, bellota, yelmo y melena van sin pelo */
    return 'l' + [pelo, casco, ri(6), ri(6), pz(), quita(.25), quita(.3), quita(.35), pz(), ri(LUZ.length), ri(36)].map(b36).join('');
  }
  const de = semilla => azar(az(hs('luci:' + semilla)));
  function leer(dz) {
    if (!/^l[0-9a-z]{11}$/.test(dz || '')) return null; const n = i => parseInt(dz[i + 1], 36);
    return { pelo: Math.min(6, n(0)), casco: Math.min(6, n(1)), ant: n(2) % 6, ala: n(3) % 6, pecho: Math.min(8, n(4)), hombro: Math.min(8, n(5)), brazal: Math.min(8, n(6)), muslo: Math.min(8, n(7)), bota: Math.min(8, n(8)), luz: LUZ[n(9) % LUZ.length], luzN: LUZN[n(9) % LUZ.length], ton: n(10), dz };
  }
  function describe(D) { if (!D) return ''; const L = []; L.push(D.pelo ? PELON[D.pelo - 1] : CASN[D.casco - 1] || 'Sin pelo'); if (D.casco && D.pelo) L.push(CASN[D.casco - 1]); L.push('alas de ' + ALAN[D.ala].toLowerCase()); L.push('armadura de ' + (ARMN[D.pecho - 1] || 'tela').toLowerCase()); L.push('luz ' + D.luzN); return L.join(' · '); }

  /* ---------- piezas ---------- */
  function rect(h, i) { return J[h][i]; }
  /* dibuja la pieza i de la hoja h con su punto de agarre (px, py: 0..1 de la pieza) en el origen, alto hh (o ancho ww) */
  function pz(g, h, i, px, py, alto, o) {
    const r = rect(h, i); if (!r) return; o = o || {}; const s = alto / r[3], w = r[2] * s; g.save(); if (o.a != null) g.globalAlpha *= o.a; if (o.f) g.filter = o.f;
    g.drawImage(IM[h], r[0], r[1], r[2], r[3], -px * w, -py * alto, w, alto); g.restore(); return w;
  }
  const armH = s => s <= 4 ? 'arm1' : 'arm2', armI = (s, c) => ((s - 1) % 4) * 5 + c;

  /* ---------- poses (grados; positivo = hacia adelante) ----------
     tr torso · hd cabeza · s/e hombro/codo (f adelante, b atrás) · h/k cadera/rodilla · y salto (en altos) · x corrimiento · r giro de todo · ojo · mano (p puño / m abierta) */
  const P = {
    quieta: { tr: 0, hd: 0, fs: 14, fe: 38, bs: -12, be: 30, fh: 8, fk: -6, bh: -8, bk: -4, y: 0, x: 0, r: 0, ojo: 0, fm: 'p', bm: 'p' },
    paso: { tr: 6, hd: 0, fs: 30, fe: 40, bs: -30, be: 40, fh: 28, fk: -10, bh: -26, bk: -24, y: .015, x: 0, r: 0, ojo: 0, fm: 'p', bm: 'p' },
    prepara: { tr: -10, hd: 4, fs: -45, fe: 110, bs: 30, be: 70, fh: 22, fk: -20, bh: -24, bk: -10, y: 0, x: -.04, r: 0, ojo: 1, fm: 'p', bm: 'p' },
    golpe: { tr: 14, hd: -4, fs: 88, fe: 4, bs: -40, be: 70, fh: 30, fk: -8, bh: -30, bk: -14, y: 0, x: .06, r: 0, ojo: 1, fm: 'p', bm: 'p' },
    duele: { tr: -22, hd: -18, fs: 45, fe: 30, bs: 70, be: 40, fh: 18, fk: -30, bh: -6, bk: -20, y: .01, x: -.06, r: 0, ojo: 2, fm: 'm', bm: 'm' },
    esquiva: { tr: -26, hd: -8, fs: 20, fe: 90, bs: -20, be: 80, fh: 60, fk: -100, bh: 30, bk: -95, y: .16, x: -.08, r: 0, ojo: 1, fm: 'p', bm: 'p' },
    hechizo: { tr: -6, hd: -6, fs: 125, fe: 15, bs: 100, be: 30, fh: 12, fk: -6, bh: -16, bk: -8, y: .02, x: 0, r: 0, ojo: 1, fm: 'm', bm: 'm' },
    lanza: { tr: 8, hd: 0, fs: 92, fe: -4, bs: -30, be: 50, fh: 26, fk: -6, bh: -26, bk: -10, y: 0, x: .03, r: 0, ojo: 1, fm: 'm', bm: 'p' },
    defensa: { tr: -8, hd: -6, fs: 60, fe: 120, bs: 50, be: 115, fh: 14, fk: -18, bh: -14, bk: -16, y: 0, x: -.02, r: 0, ojo: 1, fm: 'p', bm: 'p' },
    cae: { tr: -10, hd: -20, fs: 140, fe: 20, bs: 160, be: 10, fh: 50, fk: -20, bh: 70, bk: -10, y: -.02, x: -.12, r: -82, ojo: 2, fm: 'm', bm: 'm' },
    festeja: { tr: -4, hd: -12, fs: 165, fe: 10, bs: 150, be: 20, fh: 10, fk: -30, bh: -10, bk: -40, y: .1, x: 0, r: 0, ojo: 3, fm: 'p', bm: 'p' },
    vuela: { tr: 34, hd: -14, fs: -30, fe: 30, bs: -55, be: 20, fh: -30, fk: -50, bh: -45, bk: -40, y: .2, x: .05, r: 0, ojo: 1, fm: 'p', bm: 'p' }
  };
  const NUM = ['tr', 'hd', 'fs', 'fe', 'bs', 'be', 'fh', 'fk', 'bh', 'bk', 'y', 'x', 'r'];
  /* cuadro pintado de la pelea → pose de la marioneta */
  const YPOSE = { 8: 'hechizo', 9: 'lanza', 10: 'golpe', 11: 'lanza', 16: 'defensa', 17: 'defensa', 18: 'defensa', 22: 'duele', 23: 'duele', 6: 'duele', 7: 'duele' };
  function poseDe(k) {
    k = String(k || 'c_quieta0');
    if (k[1] === ':') { if (k[0] === 'y') { const n = +k.slice(2); return YPOSE[n] || 'esquiva'; } if (k[0] === 'v' || k[0] === 'w' || k[0] === 'x') { const n = +k.slice(2); return n === 0 || n === 3 ? 'vuela' : n === 6 || n === 7 ? 'hechizo' : n === 5 ? 'golpe' : 'vuela'; } return 'hechizo'; }
    if (/quieta/.test(k)) return 'quieta'; if (/paso/.test(k)) return 'paso'; if (/prepara/.test(k)) return 'prepara'; if (/golpe|_ale/.test(k)) return 'golpe';
    if (/duele|aliento/.test(k)) return 'duele'; if (/esquiva/.test(k)) return 'esquiva'; if (/hlanza/.test(k)) return 'lanza'; if (/hdef/.test(k)) return 'defensa'; if (/cae/.test(k)) return 'cae'; if (/fest/.test(k)) return 'festeja';
    if (/^c_h|hechizo/.test(k)) return 'hechizo'; return 'quieta';
  }
  /* la pose de cada luciérnaga se mueve hacia la nueva (est = { a: ángulos actuales, t: último tiempo }) */
  function anima(est, pose, t) {
    const Q = P[pose] || P.quieta; if (!est.a) { est.a = Object.assign({}, Q); est.t = t; }
    const dt = Math.max(0, Math.min(.1, t - est.t)); est.t = t; const k = 1 - Math.exp(-dt * (pose === 'golpe' || pose === 'duele' ? 26 : 15));
    for (const n of NUM) est.a[n] += (Q[n] - est.a[n]) * k; est.a.ojo = Q.ojo; est.a.fm = Q.fm; est.a.bm = Q.bm; est.a.pose = pose; return est.a;
  }

  /* ---------- la marioneta ----------
     unidades: el alto de la pieza de la cabeza = .36 del alto total (estilo chibi) */
  const rad = d => d * Math.PI / 180;
  function dib(g, D, pose, x, pies, alto, dir, t, est, o) {
    if (!ok() || !D) return false; o = o || {}; est = est || {}; const A = anima(est, pose, t), U = alto, flap = Math.sin(t * 15), resp = Math.sin(t * 2.4), quieto = pose === 'quieta';
    const sw = pose === 'paso' ? Math.sin(t * 9) : 0;
    const L = { torso: U * .34, cabeza: U * .36, brazo: U * .19, ante: U * .19, muslo: U * .2, pierna: U * .2, pie: U * .09, mano: U * .085, cuello: U * .07 };
    g.save(); g.translate(x, pies); if (o.rot) { g.translate(0, -U * .45); g.rotate(o.rot); g.translate(0, U * .45); } if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1); g.scale(dir < 0 ? -1 : 1, 1);
    if (o.a != null) g.globalAlpha *= o.a;
    g.translate(A.x * U, -A.y * U - (quieto ? resp * U * .006 : 0));
    if (A.r) { g.translate(0, -U * .3); g.rotate(rad(A.r)); g.translate(0, U * .3); }
    const cad = [0, -U * .37];   /* cadera */
    g.translate(cad[0], cad[1]);
    /* piernas: muslo, pierna y pie (o bota) */
    const pierna = (fr, h, k) => { const s = fr ? 0 : 1; g.save(); g.rotate(-rad(h)); pz(g, 'base', B.muslo[s], .5, .08, L.muslo, { f: fr ? null : 'brightness(.72)' });
      if (D.muslo) pz(g, armH(D.muslo), armI(D.muslo, 3), .5, .14, L.muslo * .95, { f: fr ? null : 'brightness(.72)' });
      g.translate(0, L.muslo * .86); g.rotate(-rad(k));
      if (D.bota) pz(g, armH(D.bota), armI(D.bota, 4), .42, .06, L.pierna * 1.28, { f: fr ? null : 'brightness(.72)' });
      else { pz(g, 'base', B.pierna[s], .5, .05, L.pierna, { f: fr ? null : 'brightness(.72)' }); g.translate(0, L.pierna * .86); pz(g, 'base', B.pie[s], .28, .3, L.pie, { f: fr ? null : 'brightness(.72)' }); }
      g.restore(); };
    /* brazos: brazo, antebrazo, mano */
    const brazo = (fr, s0, e0, mano) => { const s = fr ? 0 : 1, f = fr ? null : 'brightness(.72)'; g.save(); g.rotate(-rad(s0)); pz(g, 'base', B.brazo[s], .5, .1, L.brazo, { f });
      if (D.hombro) pz(g, armH(D.hombro), armI(D.hombro, 1), .5, .3, L.brazo * .82, { f });
      g.translate(0, L.brazo * .84); g.rotate(-rad(e0)); pz(g, 'base', B.ante[s], .5, .06, L.ante, { f });
      if (D.brazal) pz(g, armH(D.brazal), armI(D.brazal, 2), .5, .12, L.ante * .9, { f });
      g.translate(0, L.ante * .9); pz(g, 'base', mano === 'm' ? B.mano[s] : B.puno[s], .5, .2, L.mano, { f }); g.restore(); };
    /* alas (detrás de todo) */
    const torsoTop = -L.torso * .92;
    g.save(); g.rotate(rad(A.tr)); g.translate(-U * .03, torsoTop + L.torso * .28);
    { const ap = quieto ? .5 + .5 * flap : .3 + .7 * Math.abs(flap); g.save(); g.rotate(rad(-8 + flap * 14)); g.scale(1, .82 + .18 * ap);
      const r = rect('acc', D.ala), al = U * .5, w = r[2] * al / r[3]; g.globalAlpha *= .97; g.drawImage(IM.acc, r[0], r[1], r[2], r[3], -w * .92, -al * .62, w, al); g.restore(); }
    g.restore();
    /* brazo y pierna de atrás */
    g.save(); g.rotate(rad(A.tr)); g.translate(-U * .01, torsoTop + L.torso * .2); brazo(false, A.bs + sw * -25, A.be, A.bm); g.restore();
    pierna(false, A.bh - sw * 25, A.bk);
    /* torso + pechera + luz */
    g.save(); g.rotate(rad(A.tr)); pz(g, 'base', B.torso, .46, .95, L.torso);
    if (D.pecho) { g.save(); g.translate(L.torso * .03, -L.torso * .64); pz(g, armH(D.pecho), armI(D.pecho, 0), .5, .45, L.torso * .62, {}); g.restore(); }
    { const lx = L.torso * .2, ly = -L.torso * .42, rr = L.torso * (.42 + .06 * resp); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(lx, ly, 0, lx, ly, rr); gr.addColorStop(0, D.luz + 'AA'); gr.addColorStop(.5, D.luz + '33'); gr.addColorStop(1, D.luz + '00'); g.fillStyle = gr; g.fillRect(lx - rr, ly - rr, rr * 2, rr * 2); g.restore(); }
    g.restore();
    /* pierna de adelante */
    pierna(true, A.fh + sw * 25, A.fk);
    /* cuello y cabeza */
    g.save(); g.rotate(rad(A.tr)); g.translate(U * .01, torsoTop + U * .01); pz(g, 'base', B.cuello, .5, .7, L.cuello); g.rotate(rad(A.hd + (quieto ? resp * 2 : 0)));
    { const hh = L.cabeza, hx = .44, hy = .9;   /* la cabeza calva: el cuello abajo a la izquierda */
      /* antenas de atrás */
      const an = ANT[D.ant], antena = (i, dx, a0, sc) => { const r = rect('acc', i); g.save(); g.translate(dx * hh, -hh * .86); g.rotate(rad(a0 + Math.sin(t * 3 + dx * 9) * 5)); pz(g, 'acc', i, .5, .97, hh * .55 * (sc || 1)); g.restore(); };
      if (an.length > 1) antena(an[1], -.02, -14, .92);
      if (D.pelo) { const r = rect('pelo', D.pelo - 1), aj = OJO_PELO[D.pelo - 1], k = 1 / aj[2], rb = rect('base', B.cabeza), sB = hh / rb[3];
        /* que el ojo del peinado caiga justo donde está el de la cabeza calva */
        const ex = (OJO_BASE[0] - hx) * rb[2] * sB, ey = (OJO_BASE[1] - hy) * hh, ph = r[3] * sB * k, pw = r[2] * sB * k;
        pz(g, 'base', B.cabeza, hx, hy, hh); g.drawImage(IM.pelo, r[0], r[1], r[2], r[3], ex - aj[0] * pw, ey - aj[1] * ph, pw, ph); }
      else pz(g, 'base', B.cabeza, hx, hy, hh);
      /* ojos según el momento */
      if (A.ojo) { const rb = rect('base', B.cabeza), sB = hh / rb[3], ex = (OJO_BASE[0] - hx) * rb[2] * sB, ey = (OJO_BASE[1] - hy) * hh; g.save(); g.translate(ex, ey); pz(g, 'base', B.ojo[A.ojo], .5, .5, hh * .3); g.restore(); }
      if (D.casco) { const i = 16 + D.casco, r = rect('acc', i), ch = hh * [.95, .62, .42, .42, .6, .95][D.casco - 1], cy = [-.5, -.68, -.86, -.88, -.72, -.55][D.casco - 1], cx = [-.06, -.02, 0, 0, -.02, -.1][D.casco - 1]; g.save(); g.translate(cx * hh, cy * hh); pz(g, 'acc', i, .5, .5, ch); g.restore(); }
      if (an.length > 0) antena(an[0], .1, 10, 1); }
    g.restore();
    /* brazo de adelante */
    g.save(); g.rotate(rad(A.tr)); g.translate(U * .02, torsoTop + L.torso * .2); brazo(true, A.fs + sw * 25, A.fe, A.fm); g.restore();
    g.restore(); return true;
  }
  /* vista previa en un canvas (creador, tarjetas, cuadro) */
  function lienzo(c, dz, t, o) {
    o = o || {}; const D = typeof dz === 'string' ? leer(dz) : dz, w = c.width, h = c.height, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    if (!ok() || !D) return false; c._est = c._est || {}; return dib(g, D, o.pose || 'quieta', w * (o.cx || .5), h * (o.pie || .95), h * (o.alto || .8), o.flip ? -1 : 1, t, c._est, {});
  }
  return { azar, de, leer, describe, dib, lienzo, poseDe, ok, cargar, P, LUZ };
})();
