'use strict';
/* =====================================================================
   Arenas · H3 · efectos de los hechizos (13/12/2026)
   Un efecto propio por familia (fuego, hielo, agua, viento, rayo, lluvias, suelo, escudos, cura…).
   Cada hechizo tiene 3 tiempos: CARGA (círculo mágico y luz que se junta en las manos), ACCIÓN
   (viaje, invocación o erupción) e IMPACTO (destello, onda, chispas, temblor y un instante de cámara lenta).
   Todo se dibuja en el mismo lienzo de la pelea con mezcla aditiva y luces pre-dibujadas (sprites):
   sin filtros por cuadro, así anda fluido en el teléfono. Se pausa solo con la pelea.
   Uso (torneo.js):  FXH.nuevo(e, info) · FXH.paso(dt) · FXH.fondo(g, k) · FXH.frente(g, k) · FXH.impacto()
   ===================================================================== */
const FXH = (() => {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eo = t => 1 - Math.pow(1 - t, 3), ei = t => t * t * t, eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  /* familia de efecto de cada hechizo */
  const FAM = { fuego: 'fuego', brasas: 'lluviaFuego', meteoros: 'lluviaFuego', hielo: 'hielo', granizo: 'lluviaHielo', ola: 'ola', rocio: 'gota', viento: 'viento', tornado: 'viento', vendaval: 'viento',
    rayo: 'rayo', trueno: 'rayo', relampago: 'rayo', chispa: 'chispa', estrellas: 'lluviaEstrellas', petalos: 'lluviaPetalos', enjambre: 'enjambre', arcoiris: 'arcoiris', confeti: 'confeti',
    avispitas: 'avispas', iman: 'orbe', risa: 'orbe', sapo: 'orbe', siesta: 'notas', campana: 'notas', polen: 'nube', niebla: 'nube', telarana: 'red', girasol: 'sol', cristal: 'cristal',
    hongo: 'hongo', raices: 'raices', zarza: 'zarza', ortigas: 'zarza', semilla: 'semilla', burbuja: 'burbuja', espejo: 'espejo', prisma: 'espejo', musgo: 'musgo', clones: 'clones', sombra: 'clones',
    abrazo: 'cura', farol: 'cura', hada: 'cura', aire: 'cura' };
  const ESCUDO = { burbuja: 1, espejo: 1, musgo: 1, clones: 1 }, CURA = { cura: 1 };

  /* ---------- luces pre-dibujadas ---------- */
  const CACHE = {};
  function luz(c, r, dura) {
    const k = c + r + (dura || 0); if (CACHE[k]) return CACHE[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = r * 2; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(r, r, 0, r, r, r);
    if (dura) { gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.18, c); gr.addColorStop(.45, hexA(c, .35)); gr.addColorStop(1, hexA(c, 0)); }
    else { gr.addColorStop(0, hexA(c, .9)); gr.addColorStop(.35, hexA(c, .35)); gr.addColorStop(1, hexA(c, 0)); }
    x.fillStyle = gr; x.fillRect(0, 0, r * 2, r * 2); return CACHE[k] = cv;
  }
  function hexA(c, a) { const m = /^#?([0-9a-f]{6})$/i.exec(c); if (!m) return c; const n = parseInt(m[1], 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
  function mezcla(c1, c2, t) { const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const a = p(c1), b = p(c2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }

  /* ---------- partículas ---------- */
  let PS = [];
  function pa(o) { if (PS.length > 520) PS.shift(); o.t = 0; o.life = o.life || .6; o.size = o.size || 6; o.vx = o.vx || 0; o.vy = o.vy || 0; o.g = o.g || 0; o.drag = o.drag || 0; o.rot = o.rot || rnd(0, TAU); o.vr = o.vr || 0; PS.push(o); return o; }
  function pasoP(dt) {
    for (const p of PS) { p.t += dt; p.vy += p.g * dt; const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.wob) p.x += Math.sin(p.t * p.wob[0] + p.wob[1]) * p.wob[2] * dt; }
    PS = PS.filter(p => p.t < p.life);
  }
  function dibP(g, capa) {
    for (const p of PS) {
      if ((p.capa || 'f') !== capa) continue;
      const q = p.t / p.life, a = (p.a == null ? 1 : p.a) * (p.fin ? 1 - q : q < .15 ? q / .15 : 1 - Math.pow(q, 2)), s = p.size * (p.crece ? 1 + q * p.crece : p.encoge ? 1 - q * .7 : 1);
      if (a <= .01) continue;
      g.globalAlpha = a;
      if (p.sh === 'luz' || !p.sh) { g.globalCompositeOperation = 'lighter'; const sp = luz(p.c, 32, p.dura); g.drawImage(sp, p.x - s, p.y - s, s * 2, s * 2); continue; }
      g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.strokeStyle = p.c;
      if (p.sh === 'rect') g.fillRect(-s, -s * .45, s * 2, s * .9);
      else if (p.sh === 'estrella') { estrella(g, s); g.fill(); }
      else if (p.sh === 'petalo') { g.beginPath(); g.ellipse(0, 0, s, s * .45, 0, 0, TAU); g.fill(); }
      else if (p.sh === 'hoja') { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .8, s, 0); g.quadraticCurveTo(0, s * .8, -s, 0); g.fill(); }
      else if (p.sh === 'astilla') { g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .35, 0); g.lineTo(0, s); g.lineTo(-s * .35, 0); g.closePath(); g.fill(); g.globalAlpha *= .7; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); }
      else if (p.sh === 'gota') { g.beginPath(); g.arc(0, s * .3, s * .6, 0, TAU); g.moveTo(-s * .55, s * .1); g.lineTo(0, -s); g.lineTo(s * .55, s * .1); g.fill(); }
      else if (p.sh === 'humo') { g.globalCompositeOperation = 'source-over'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, s); gr.addColorStop(0, hexA(p.c, .55)); gr.addColorStop(1, hexA(p.c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); }
      else if (p.sh === 'nota') { g.font = `800 ${s * 2}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.n || '♪', 0, 0); }
      else if (p.sh === 'corazon') { g.beginPath(); g.moveTo(0, s * .7); g.bezierCurveTo(-s * 1.2, -s * .2, -s * .5, -s * 1.1, 0, -s * .35); g.bezierCurveTo(s * .5, -s * 1.1, s * 1.2, -s * .2, 0, s * .7); g.fill(); }
      else if (p.sh === 'chispa') { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineWidth = Math.max(1, s * .35); const v = Math.hypot(p.vx, p.vy) || 1; g.rotate(-p.rot + Math.atan2(p.vy, p.vx)); g.beginPath(); g.moveTo(-s * 2.2 * Math.min(1, v / 300), 0); g.lineTo(0, 0); g.stroke(); }
      else if (p.sh === 'roca') { g.beginPath(); for (let i = 0; i < 6; i++) { const r = s * (.7 + (i % 2) * .3), an = i / 6 * TAU; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(s * .2, s * .2, s * .4, 0, TAU); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function estrella(g, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .42 : s, an = i / 10 * TAU - Math.PI / 2; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); }

  /* ---------- dibujo de piezas ---------- */
  function brillo(g, x, y, r, c, a, dura) { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(luz(c, 64, dura), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  function onda(g, x, y, r, c, a, plano, ancho) { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.strokeStyle = c; g.lineWidth = ancho || 4; g.beginPath(); g.ellipse(x, y, r, r * (plano || 1), 0, 0, TAU); g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = (ancho || 4) * .35; g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  /* círculo mágico en el piso: dos anillos, runas que giran y una estrella de 6 puntas */
  function circulo(g, x, y, r, c, a, t) {
    if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, .3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    g.drawImage(luz(c, 64), -r * 1.5, -r * 1.5, r * 3, r * 3);
    g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r * .78, 0, TAU); g.stroke();
    g.rotate(t * 1.4); g.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU, an2 = (i + 2) / 6 * TAU; g.moveTo(Math.cos(an) * r * .78, Math.sin(an) * r * .78); g.lineTo(Math.cos(an2) * r * .78, Math.sin(an2) * r * .78); } g.stroke();
    g.rotate(-t * 2.6); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; g.save(); g.rotate(an); g.translate(r * .89, 0); g.fillRect(-1.5, -4, 3, i % 4 ? 5 : 8); g.restore(); }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function rayo(g, x1, y1, x2, y2, c, ancho, sem, ramas) {
    let r = sem; const R = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const pts = [[x1, y1]], n = 12; for (let i = 1; i < n; i++) { const q = i / n; pts.push([lerp(x1, x2, q) + (R() - .5) * 46 * Math.sin(q * Math.PI), lerp(y1, y2, q)]); } pts.push([x2, y2]);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    [[ancho * 5, hexA(c, .18)], [ancho * 2.4, hexA(c, .55)], [ancho, '#FFFFFF']].forEach(([w, col]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); });
    if (ramas) for (let k = 0; k < ramas; k++) { const i = 2 + Math.floor(R() * (n - 4)), p = pts[i]; let x = p[0], y = p[1]; g.strokeStyle = hexA(c, .7); g.lineWidth = ancho * .6; g.beginPath(); g.moveTo(x, y); const dx = (R() - .5) * 2; for (let j = 0; j < 4; j++) { x += dx * 18 + (R() - .5) * 14; y += 14 + R() * 10; g.lineTo(x, y); } g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  function hongo(g, x, y, s, a) { /* sombrero rojo con lunares y tallo */
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#F2E6CC'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-18, -40, -10, -62); g.lineTo(10, -62); g.quadraticCurveTo(18, -40, 14, 0); g.closePath(); g.fill(); g.strokeStyle = '#8A6A44'; g.lineWidth = 2.5; g.stroke();
    const gr = g.createLinearGradient(0, -110, 0, -55); gr.addColorStop(0, '#FF6A5A'); gr.addColorStop(1, '#B8262E'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-58, -56); g.quadraticCurveTo(-56, -112, 0, -114); g.quadraticCurveTo(56, -112, 58, -56); g.quadraticCurveTo(0, -46, -58, -56); g.fill(); g.strokeStyle = '#5A1418'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#FFF6E8'; [[-30, -84, 9], [6, -98, 11], [32, -76, 8], [-8, -72, 6], [-44, -66, 5]].forEach(([cx, cy, r]) => { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); });
    g.globalAlpha = a * .35; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-18, -100, 20, 6, -.3, 0, TAU); g.fill();
    g.restore();
  }
  function raiz(g, x, y, h, lado, a, c1, c2, espinas) {
    /* raíz o enredadera afinada: gruesa abajo, punta filosa arriba, con raicillas y luz en el borde */
    g.save(); g.globalAlpha = a; g.translate(x, y);
    const P = q => { const s = 1 - q; return [lado * (Math.sin(q * 3.2) * 14 + q * q * 20), -h * q, s]; }, N = 16, w0 = Math.max(7, h * .11);
    const izq = [], der = [];
    for (let i = 0; i <= N; i++) { const q = i / N, [px, py] = P(q), q2 = Math.min(1, q + .02), [nx, ny] = P(q2), an = Math.atan2(ny - py, nx - px) + Math.PI / 2, w = w0 * Math.pow(1 - q, .8) + .6; izq.push([px + Math.cos(an) * w, py + Math.sin(an) * w]); der.push([px - Math.cos(an) * w, py - Math.sin(an) * w]); }
    const gr = g.createLinearGradient(0, 0, 0, -h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.beginPath(); izq.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); der.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(20,10,4,.55)'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = 'rgba(255,236,180,.55)'; g.lineWidth = 1.4; g.beginPath(); izq.slice(2, -2).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = c1; g.lineCap = 'round';
    for (let i = 3; i < N - 3; i += 3) { const [px, py] = P(i / N), s = (i % 2 ? 1 : -1); g.lineWidth = Math.max(1.5, w0 * .35 * (1 - i / N)); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + s * 10, py - 4, px + s * 16, py - 12); g.stroke(); }
    if (espinas) { g.fillStyle = '#E8F5C8'; for (let i = 2; i < N - 1; i += 2) { const [px, py] = P(i / N), s = i % 4 ? 1 : -1, w = w0 * (1 - i / N) + 2; g.beginPath(); g.moveTo(px + s * w * .8, py); g.lineTo(px + s * (w + 9), py - 5); g.lineTo(px + s * w * .8, py - 7); g.fill(); } }
    g.restore();
  }


  /* ---------- estado del hechizo en curso ---------- */
  let S = null;
  /* info: { sp, c (color), A (mano), F (pies de quien lanza), B (pecho del blanco), BF (pies del blanco), dir, u (escala), yo (true si es la luciérnaga de la izquierda), W, H, golpe (true si pega), esq } */
  function nuevo(e, info) { S = Object.assign({ fam: FAM[info.sp] || 'orbe', t: 0, sem: Math.floor(Math.random() * 1e5), em: 0, imp: false }, info); S.c2 = mezcla(S.c, '#FFFFFF', .55); return S; }
  function fin() { S = null; }
  function familia(sp) { return FAM[sp] || 'orbe'; }
  /* posición del proyectil según k (0..1 dentro de la fase de viaje) */
  function viaje(q, arco) { const x = lerp(S.A.x, S.B.x, q), y = lerp(S.A.y, S.B.y, q) - Math.sin(q * Math.PI) * (arco == null ? 18 : arco) * S.u; return { x, y }; }
  /* emisión continua según el tiempo */
  function cada(dt, porSeg, fn) { S.em += dt * porSeg; while (S.em >= 1) { S.em -= 1; fn(); } }

  const K_CARGA = .28, K_IMP = .6;   /* tiempos dentro del hechizo (dura 1,75 s) */
  function paso(dt, k) {
    pasoP(dt); if (!S) return;
    S.t += dt; const u = S.u, f = S.fam, c = S.c;
    /* CARGA: la luz se junta en las manos en espiral */
    if (k < K_CARGA && !ESCUDO[f]) cada(dt, 60, () => { const an = rnd(0, TAU), r = rnd(40, 90) * u; pa({ x: S.A.x + Math.cos(an) * r, y: S.A.y + Math.sin(an) * r, vx: -Math.cos(an) * r * 3, vy: -Math.sin(an) * r * 3, life: .32, size: rnd(3, 7) * u, c: Math.random() < .5 ? c : S.c2, fin: 1 }); });
    if (k < K_CARGA) cada(dt, 18, () => pa({ x: S.F.x + rnd(-60, 60) * u, y: S.F.y + rnd(-6, 6) * u, vy: rnd(-120, -60) * u, life: rnd(.5, .9), size: rnd(2, 4) * u, c, sh: 'luz', capa: 'f' }));
    if (k >= K_CARGA && k < K_IMP) accion(dt, seg(k, K_CARGA, K_IMP));
    if (k >= K_IMP) despues(dt, seg(k, K_IMP, 1));
  }
  /* rastro mientras viaja */
  function accion(dt, q) {
    const f = S.fam, u = S.u, c = S.c, p = viaje(eio(q), f === 'ola' ? 0 : null);
    if (f === 'fuego') cada(dt, 90, () => { pa({ x: p.x + rnd(-6, 6) * u, y: p.y + rnd(-6, 6) * u, vx: -S.dir * rnd(40, 120) * u, vy: rnd(-90, -30) * u, life: rnd(.35, .6), size: rnd(8, 16) * u, c: ['#FFE38A', '#FFA040', '#FF5A2A'][Math.floor(rnd(0, 3))], crece: .4 }); if (Math.random() < .3) pa({ x: p.x, y: p.y, vx: -S.dir * 30 * u, vy: -40 * u, life: .9, size: 14 * u, c: '#3A2A28', sh: 'humo', crece: 1.4, a: .5 }); });
    else if (f === 'hielo' || f === 'cristal') cada(dt, 50, () => pa({ x: p.x, y: p.y, vx: rnd(-40, 40) * u, vy: rnd(-40, 40) * u, life: rnd(.4, .7), size: rnd(3, 6) * u, c: '#DFF6FF', sh: 'estrella', add: 1, vr: rnd(-6, 6) }));
    else if (f === 'viento') cada(dt, 40, () => pa({ x: p.x + rnd(-30, 30) * u, y: p.y + rnd(-40, 40) * u, vx: S.dir * rnd(80, 200) * u, vy: rnd(-60, 60) * u, life: rnd(.5, .8), size: rnd(5, 9) * u, c: Math.random() < .5 ? '#7CC243' : '#B8E07A', sh: 'hoja', vr: rnd(-12, 12) }));
    else if (f === 'confeti') cada(dt, 60, () => pa({ x: p.x, y: p.y, vx: rnd(-80, 80) * u, vy: rnd(-80, 40) * u, g: 300 * u, life: rnd(.6, 1), size: rnd(3, 5) * u, c: ['#FF85B4', '#FFCB3D', '#6CCBFF', '#7CC243', '#B48BFF'][Math.floor(rnd(0, 5))], sh: 'rect', vr: rnd(-14, 14) }));
    else if (f === 'notas') cada(dt, 14, () => pa({ x: p.x, y: p.y, vx: rnd(-40, 40) * u, vy: rnd(-90, -40) * u, life: 1, size: rnd(7, 10) * u, c: S.c2, sh: 'nota', n: Math.random() < .5 ? '♪' : '♫', add: 1, wob: [6, rnd(0, 6), 30] }));
    else if (f === 'chispa' || f === 'orbe' || f === 'gota' || f === 'avispas' || f === 'sol' || f === 'red' || f === 'enjambre' || f === 'nube') cada(dt, 70, () => pa({ x: p.x + rnd(-5, 5) * u, y: p.y + rnd(-5, 5) * u, vx: rnd(-30, 30) * u, vy: rnd(-30, 30) * u, life: rnd(.25, .45), size: rnd(5, 10) * u, c: Math.random() < .6 ? c : S.c2, encoge: 1 }));
    else if (f === 'ola') cada(dt, 70, () => pa({ x: p.x + rnd(-30, 10) * u * S.dir, y: S.F.y + lerp(0, S.BF.y - S.F.y, q) - rnd(10, 60) * u, vx: rnd(-40, 40) * u, vy: rnd(-180, -60) * u, g: 600 * u, life: rnd(.4, .7), size: rnd(3, 6) * u, c: '#CFF0FF', sh: 'gota', add: 1 }));
    else if (f === 'hongo' || f === 'raices' || f === 'zarza' || f === 'semilla') cada(dt, 50, () => { const x = lerp(S.F.x, S.BF.x, eo(q)); pa({ x: x + rnd(-10, 10) * u, y: lerp(S.F.y, S.BF.y, eo(q)), vx: rnd(-60, 60) * u, vy: rnd(-200, -80) * u, g: 700 * u, life: rnd(.4, .7), size: rnd(3, 6) * u, c: ['#7A5230', '#5A3A1C', '#9C7444'][Math.floor(rnd(0, 3))], sh: 'roca', vr: rnd(-8, 8) }); });
    else if (f === 'lluviaFuego' || f === 'lluviaHielo' || f === 'lluviaEstrellas' || f === 'lluviaPetalos') lluvia(dt, q);
    else if (CURA[f]) cada(dt, 40, () => pa({ x: S.F.x + rnd(-50, 50) * u, y: S.F.y - rnd(0, 20) * u, vy: rnd(-160, -80) * u, life: rnd(.7, 1.1), size: rnd(5, 9) * u, c: Math.random() < .5 ? '#7BE3A6' : '#FFE9A0', sh: S.sp === 'abrazo' ? 'corazon' : 'luz', add: 1, wob: [4, rnd(0, 6), 30] }));
  }
  /* lluvias: proyectiles que caen en diagonal sobre el blanco, uno detrás de otro */
  function lluvia(dt, q) {
    const f = S.fam, u = S.u; if (!S.gotas) { S.gotas = []; const n = f === 'lluviaPetalos' ? 9 : 5; for (let i = 0; i < n; i++) S.gotas.push({ d: i / n * .55, x: S.B.x + rnd(-50, 50) * u, ok: false }); }
    for (const d of S.gotas) {
      const qq = (q - d.d) / .45; if (qq < 0 || d.ok) continue;
      const x0 = d.x - S.dir * 160 * u, y0 = S.B.y - 380 * u, x = lerp(x0, d.x, Math.min(1, qq)), y = lerp(y0, S.BF.y - 10 * u, Math.min(1, ei(Math.min(1, qq)) * .4 + Math.min(1, qq) * .6));
      d.px = x; d.py = y;
      if (f === 'lluviaPetalos') { if (Math.random() < .5) pa({ x, y, vx: rnd(-20, 20), vy: 10, life: .5, size: 6 * u, c: '#FF85B4', sh: 'petalo', vr: 6 }); }
      else if (Math.random() < .7) pa({ x, y, vx: rnd(-20, 20) * u, vy: rnd(-30, 0) * u, life: .35, size: (f === 'lluviaFuego' ? 6 : 4) * u, c: f === 'lluviaFuego' ? '#FFA040' : f === 'lluviaHielo' ? '#DFF6FF' : '#FFF1B0', encoge: 1 });
      if (qq >= 1) { d.ok = true; chispas(x, S.BF.y - 6 * u, f === 'lluviaFuego' ? '#FF8A3C' : f === 'lluviaHielo' ? '#DFF6FF' : f === 'lluviaPetalos' ? '#FF85B4' : '#FFE9A0', 10, 220); onda0(x, S.BF.y, 30); S.miniShake = 3; }
    }
  }
  function chispas(x, y, c, n, v) { const u = S ? S.u : 1; for (let i = 0; i < n; i++) { const an = rnd(0, TAU), sp = rnd(.4, 1) * v * u; pa({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 60 * u, g: 400 * u, drag: 1.5, life: rnd(.35, .7), size: rnd(3, 6) * u, c, sh: 'chispa' }); } }
  const ONDAS = []; function onda0(x, y, r) { ONDAS.push({ x, y, r: r * (S ? S.u : 1), t: 0, c: S ? S.c : '#fff' }); }

  /* IMPACTO: lo llama torneo.js en el momento en que el hechizo pega */
  function impacto() {
    if (!S || S.imp) return null; S.imp = true; const f = S.fam, u = S.u, c = S.c, x = S.B.x, y = S.B.y;
    let shake = 9, stop = .08, flash = .22;
    if (ESCUDO[f] || CURA[f]) { shake = 2; stop = 0; flash = 0; for (let i = 0; i < 26; i++) { const an = rnd(0, TAU), sp = rnd(60, 160) * u; pa({ x: S.A.x, y: S.A.y + 20 * u, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, drag: 2.4, life: rnd(.5, .9), size: rnd(4, 8) * u, c: i % 2 ? c : S.c2 }); } return { shake, stop, flash }; }
    if (S.esq) { chispas(x - S.dir * 30 * u, y, '#CFE9FF', 8, 160); return { shake: 2, stop: 0, flash: 0 }; }
    if (f === 'rayo') { shake = 14; stop = .11; flash = .5; }
    if (f === 'hongo' || f === 'raices' || f === 'zarza' || f === 'semilla') { shake = 12; flash = .12; }
    if (f === 'lluviaFuego' || f === 'lluviaEstrellas' || f === 'lluviaHielo' || f === 'lluviaPetalos') { shake = 6; stop = .05; flash = .1; }
    /* estallido principal: brillo, chispas, humo y onda en el piso */
    const n = f === 'rayo' ? 34 : 26; chispas(x, y, c, n, 380); chispas(x, y, '#FFFFFF', 10, 300);
    for (let i = 0; i < 14; i++) { const an = rnd(0, TAU), sp = rnd(40, 160) * u; pa({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, drag: 2, life: rnd(.4, .8), size: rnd(10, 22) * u, c, crece: .6 }); }
    if (f === 'fuego' || f === 'lluviaFuego' || f === 'sol') for (let i = 0; i < 10; i++) pa({ x: x + rnd(-20, 20) * u, y: y + rnd(-20, 20) * u, vx: rnd(-60, 60) * u, vy: rnd(-110, -40) * u, life: rnd(.8, 1.3), size: rnd(14, 26) * u, c: '#2E2320', sh: 'humo', crece: 1.6, a: .55 });
    if (f === 'hielo' || f === 'cristal' || f === 'lluviaHielo') for (let i = 0; i < 16; i++) { const an = rnd(0, TAU), sp = rnd(120, 320) * u; pa({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 80 * u, g: 600 * u, drag: 1, life: rnd(.5, .9), size: rnd(5, 10) * u, c: i % 3 ? '#BFEFFF' : '#FFFFFF', sh: 'astilla', vr: rnd(-10, 10) }); }
    if (f === 'ola' || f === 'gota') for (let i = 0; i < 26; i++) pa({ x: x + rnd(-30, 30) * u, y: S.BF.y - rnd(10, 40) * u, vx: rnd(-160, 160) * u, vy: rnd(-420, -160) * u, g: 900 * u, life: rnd(.6, 1), size: rnd(4, 8) * u, c: i % 3 ? '#8FD6FF' : '#FFFFFF', sh: 'gota', add: 1 });
    if (f === 'confeti') for (let i = 0; i < 40; i++) pa({ x, y, vx: rnd(-260, 260) * u, vy: rnd(-380, -80) * u, g: 520 * u, drag: 1, life: rnd(.8, 1.4), size: rnd(3, 6) * u, c: ['#FF85B4', '#FFCB3D', '#6CCBFF', '#7CC243', '#B48BFF'][i % 5], sh: 'rect', vr: rnd(-16, 16) });
    if (f === 'viento') for (let i = 0; i < 20; i++) pa({ x, y, vx: S.dir * rnd(100, 300) * u, vy: rnd(-200, 60) * u, drag: 1.2, life: rnd(.6, 1), size: rnd(5, 9) * u, c: i % 2 ? '#7CC243' : '#B8E07A', sh: 'hoja', vr: rnd(-14, 14) });
    if (f === 'lluviaPetalos') for (let i = 0; i < 24; i++) pa({ x, y, vx: rnd(-200, 200) * u, vy: rnd(-260, -40) * u, g: 160 * u, drag: 1.2, life: rnd(1, 1.6), size: rnd(5, 8) * u, c: i % 2 ? '#FFB3CF' : '#FF85B4', sh: 'petalo', vr: rnd(-8, 8), wob: [5, rnd(0, 6), 40] });
    if (f === 'notas') for (let i = 0; i < 8; i++) pa({ x: x + rnd(-30, 30) * u, y, vy: rnd(-120, -60) * u, life: 1.3, size: rnd(8, 12) * u, c: S.c2, sh: 'nota', n: i % 2 ? '♪' : '♫', add: 1, wob: [5, rnd(0, 6), 40] });
    onda0(x, S.BF.y, f === 'rayo' ? 120 : 90);
    S.flashT = 0; S.flash = flash;
    return { shake, stop, flash };
  }
  function despues(dt, q) {
    const f = S.fam, u = S.u;
    if (CURA[f] && q < .6) cada(dt, 30, () => pa({ x: S.F.x + rnd(-40, 40) * u, y: S.F.y - rnd(20, 120) * u, vy: rnd(-90, -40) * u, life: rnd(.6, 1), size: rnd(4, 8) * u, c: '#7BE3A6', sh: 'estrella', add: 1, vr: 3 }));
    if ((f === 'fuego' || f === 'lluviaFuego') && q < .5 && !S.esq) cada(dt, 30, () => pa({ x: S.B.x + rnd(-30, 30) * u, y: S.BF.y - rnd(0, 30) * u, vy: rnd(-140, -60) * u, life: rnd(.4, .7), size: rnd(4, 8) * u, c: '#FF8A3C', encoge: 1 }));
  }

  /* ---------- capa de atrás (piso: círculo mágico, grietas, sombras) ---------- */
  function fondo(g, k) {
    for (const o of ONDAS) { o.t += 1 / 60; } for (let i = ONDAS.length - 1; i >= 0; i--) if (ONDAS[i].t > .55) ONDAS.splice(i, 1);
    for (const o of ONDAS) { const q = o.t / .55; onda(g, o.x, o.y, o.r * (.3 + eo(q) * 1.3), o.c, (1 - q) * .55, .28, 3 * (1 - q) + .8); brillo(g, o.x, o.y, o.r * .9, o.c, (1 - q) * .35); }
    dibP(g, 'f');
    if (!S) return; const u = S.u, f = S.fam, c = S.c;
    /* círculo mágico bajo quien lanza */
    const aC = k < K_CARGA ? eo(seg(k, 0, .12)) : k < K_IMP + .1 ? 1 : 1 - seg(k, K_IMP + .1, .9);
    circulo(g, S.F.x, S.F.y + 4 * u, (70 + 14 * Math.sin(S.t * 6)) * u * (k < K_CARGA ? .6 + .4 * eo(seg(k, 0, K_CARGA)) : 1), c, aC * .95, S.t);
    /* suelo: grieta que corre de una a otra luciérnaga */
    if ((f === 'hongo' || f === 'raices' || f === 'zarza' || f === 'semilla') && k >= K_CARGA) {
      const q = eo(seg(k, K_CARGA, K_IMP)), a = 1 - seg(k, .85, 1); let r = S.sem; const R = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      const x1 = S.F.x + S.dir * 30 * u, x2 = lerp(x1, S.BF.x, q), y1 = S.F.y + 2 * u, y2 = lerp(y1, S.BF.y + 2 * u, q);
      [[10 * u, hexA(c, .25 * a)], [4 * u, hexA(c, .8 * a)], [1.5 * u, `rgba(255,255,255,${a})`]].forEach(([w, col]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); for (let i = 1; i <= 14; i++) { const qq = i / 14; g.lineTo(lerp(x1, x2, qq), lerp(y1, y2, qq) + (R() - .5) * 10 * u); } g.stroke(); r = S.sem; });
      g.globalCompositeOperation = 'source-over';
      if (k >= K_IMP - .05) brillo(g, S.BF.x, S.BF.y, 70 * u, c, .45 * (1 - seg(k, K_IMP, 1)));
    }
    /* ola: pared de agua en capas, con cresta que se enrosca y espuma */
    if (f === 'ola' && k >= K_CARGA && k < K_IMP + .1) {
      const q = eio(seg(k, K_CARGA, K_IMP)), x = lerp(S.F.x + S.dir * 40 * u, S.BF.x - S.dir * 10 * u, q), y = lerp(S.F.y, S.BF.y, q) + 6 * u, h = (70 + 50 * Math.sin(q * Math.PI)) * u, a = 1 - seg(k, K_IMP, K_IMP + .1), tt = S.t;
      g.save(); g.translate(x, y); g.scale(S.dir, 1);
      const capa = (off, hh, col1, col2, al) => {
        const gr = g.createLinearGradient(0, -hh, 0, 0); gr.addColorStop(0, col1); gr.addColorStop(1, col2); g.fillStyle = gr; g.globalAlpha = al * a;
        g.beginPath(); g.moveTo(-130 * u + off, 0);
        for (let i = 0; i <= 10; i++) { const s = i / 10, px = lerp(-130 * u, -10 * u, s) + off, py = -hh * Math.pow(s, 1.6) + Math.sin(s * 9 + tt * 10) * 3 * u; g.lineTo(px, py); }
        g.bezierCurveTo(10 * u + off, -hh * 1.12, 46 * u + off, -hh * .98, 44 * u + off, -hh * .62);
        g.bezierCurveTo(40 * u + off, -hh * .42, 22 * u + off, -hh * .5, 20 * u + off, -hh * .66);
        g.bezierCurveTo(28 * u + off, -hh * .3, 50 * u + off, -hh * .12, 60 * u + off, 0); g.closePath(); g.fill();
      };
      capa(-26 * u, h * .8, 'rgba(120,200,255,.9)', 'rgba(20,80,160,.85)', .55);
      capa(0, h, 'rgba(210,244,255,.95)', 'rgba(40,140,220,.9)', .82);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9 * a; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.5 * u; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-10 * u, -h * .95); g.bezierCurveTo(10 * u, -h * 1.12, 46 * u, -h * .98, 44 * u, -h * .62); g.stroke();
      g.lineWidth = 1.6 * u; g.globalAlpha = .55 * a; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-110 * u + i * 26 * u, -h * .15 * (i + 1) * .5); g.quadraticCurveTo(-96 * u + i * 26 * u, -h * .2 * (i + 1) * .5 - 6 * u, -84 * u + i * 26 * u, -h * .15 * (i + 1) * .5); g.stroke(); }
      g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      brillo(g, x, y - h * .5, 80 * u, '#5CC3FF', .3 * a);
      if (Math.random() < .9) pa({ x: x + S.dir * rnd(10, 50) * u, y: y - h * rnd(.6, 1), vx: S.dir * rnd(40, 160) * u, vy: rnd(-120, -20) * u, g: 600 * u, life: rnd(.3, .6), size: rnd(3, 5) * u, c: '#FFFFFF', sh: 'gota', add: 1, capa: 'n' });
    }
  }

  /* ---------- capa de adelante (proyectiles, rayos, escudos, erupciones) ---------- */
  function frente(g, k) {
    if (S) {
      const u = S.u, f = S.fam, c = S.c, q = seg(k, K_CARGA, K_IMP), t = S.t;
      /* luz en las manos durante la carga */
      if (k < K_CARGA + .04) { const a = eo(seg(k, 0, K_CARGA)); brillo(g, S.A.x, S.A.y, (26 + 26 * a + 4 * Math.sin(t * 30)) * u, c, .5 + .5 * a, 1); }
      if (k >= K_CARGA && k < K_IMP) proyectil(g, f, q, u, c, t);
      if (k >= K_IMP - .02) erupcion(g, f, seg(k, K_IMP - .02, 1), u, c, t);
      if (ESCUDO[f] && k >= K_CARGA) escudo(g, f, seg(k, K_CARGA, 1), u, c, t);
      if (CURA[f] && k >= K_CARGA * .6) cura(g, seg(k, K_CARGA * .6, 1), u, c, t);
      if (S.flash > 0) { S.flashT = (S.flashT || 0) + 1 / 60; const a = S.flash * (1 - S.flashT / .18); if (a > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, S.W, S.H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } else S.flash = 0; }
    }
    dibP(g, 'n');
  }
  function proyectil(g, f, q, u, c, t) {
    if (ESCUDO[f] || CURA[f] || f === 'ola' || f === 'hongo' || f === 'raices' || f === 'zarza' || f === 'semilla' || /^lluvia/.test(f)) {
      if (/^lluvia/.test(f)) { if (f !== 'lluviaPetalos') nubes(g, q, u, t); caen(g, f, u, t); }
      return;
    }
    if (f === 'rayo') { nubes(g, q, u, t); return; }
    const p = viaje(eio(q)), ang = Math.atan2(S.B.y - S.A.y, S.B.x - S.A.x);
    if (f === 'fuego') { { const pp = viaje(eio(Math.max(0, q - .12))), dx = p.x - pp.x, dy = p.y - pp.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, larga = Math.max(60 * u, L * 1.4), w = 16 * u; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(p.x, p.y, p.x - ux * larga, p.y - uy * larga); gr.addColorStop(0, 'rgba(255,230,140,.95)'); gr.addColorStop(.35, 'rgba(255,120,40,.6)'); gr.addColorStop(1, 'rgba(200,40,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(p.x + uy * w, p.y - ux * w); g.quadraticCurveTo(p.x - ux * larga * .5 + uy * w * 1.4 * Math.sin(t * 30), p.y - uy * larga * .5, p.x - ux * larga, p.y - uy * larga); g.quadraticCurveTo(p.x - ux * larga * .5 - uy * w * 1.2, p.y - uy * larga * .5 + ux * w, p.x - uy * w, p.y + ux * w); g.closePath(); g.fill(); g.restore(); }
      brillo(g, p.x, p.y, 54 * u, '#FF7A2E', .9); brillo(g, p.x, p.y, 26 * u, '#FFE38A', 1, 1); for (let i = 1; i < 6; i++) { const pp = viaje(eio(Math.max(0, q - i * .035))); brillo(g, pp.x, pp.y, (34 - i * 4) * u, i < 3 ? '#FFA040' : '#FF5A2A', .6 - i * .08); } return; }
    if (f === 'hielo' || f === 'cristal') { for (let j = 0; j < (f === 'cristal' ? 1 : 3); j++) { const qq = Math.max(0, eio(q) - j * .06), pp = viaje(qq, 20 + j * 14); g.save(); g.translate(pp.x, pp.y + (j - 1) * 14 * u); g.rotate(ang + (S.dir < 0 ? Math.PI : 0)); g.scale(S.dir < 0 ? -1 : 1, 1); brillo(g, 0, 0, 36 * u, '#9FDFFF', .6); const L = (f === 'cristal' ? 56 : 30) * u, Hh = (f === 'cristal' ? 12 : 8) * u; const gr = g.createLinearGradient(-L, 0, L, 0); gr.addColorStop(0, 'rgba(160,220,255,.2)'); gr.addColorStop(.6, '#DFF6FF'); gr.addColorStop(1, '#FFFFFF'); g.fillStyle = gr; g.beginPath(); g.moveTo(L, 0); g.lineTo(0, -Hh); g.lineTo(-L * .7, 0); g.lineTo(0, Hh); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.stroke(); g.restore(); } return; }
    if (f === 'viento') { g.save(); g.translate(p.x, p.y); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const r = (16 + i * 7) * u, sp = t * 14 + i; g.globalAlpha = .7 - i * .09; g.strokeStyle = i % 2 ? '#DFFFF4' : c; g.lineWidth = (3.4 - i * .4) * u; g.beginPath(); g.ellipse(0, -i * 9 * u + 20 * u, r, r * .32, 0, sp, sp + 4.4); g.stroke(); } g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return; }
    if (f === 'avispas') { for (let j = 0; j < 3; j++) { const pp = viaje(Math.max(0, eio(q) - j * .05), 30 + j * 25), x = pp.x, y = pp.y + Math.sin(t * 22 + j * 2) * 12 * u; brillo(g, x, y, 18 * u, '#FFCB3D', .7); g.save(); g.translate(x, y); g.scale(S.dir, 1); g.fillStyle = '#FFCB3D'; g.beginPath(); g.ellipse(0, 0, 7 * u, 4.5 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#2A2050'; g.fillRect(-2 * u, -4.5 * u, 2 * u, 9 * u); g.fillRect(2.5 * u, -4.5 * u, 1.6 * u, 9 * u); g.fillStyle = 'rgba(230,246,255,.85)'; const fl = Math.sin(t * 60) * 3 * u; g.beginPath(); g.ellipse(-1 * u, -6 * u - fl * .3, 4 * u, 2.6 * u + fl * .4, -.5, 0, TAU); g.fill(); g.restore(); } return; }
    if (f === 'red') { g.save(); g.translate(p.x, p.y); g.rotate(t * 3); g.globalAlpha = .9; g.strokeStyle = '#F2F2FF'; g.lineWidth = 1.4 * u; const r = (14 + 22 * q) * u; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); g.stroke(); } for (let j = 1; j <= 3; j++) { g.beginPath(); for (let i = 0; i <= 8; i++) { const an = i / 8 * TAU, rr = r * j / 3; i ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.stroke(); } g.restore(); g.globalAlpha = 1; brillo(g, p.x, p.y, 30 * u, '#E6E6F0', .35); return; }
    if (f === 'arcoiris') { const cols = ['#FF6B6B', '#FFA040', '#FFE14D', '#7CC243', '#4FB3FF', '#B48BFF']; const mx = (S.A.x + S.B.x) / 2, R0 = Math.abs(S.B.x - S.A.x) / 2, cy = Math.max(S.A.y, S.B.y) + 20 * u; g.globalCompositeOperation = 'lighter'; cols.forEach((col, i) => { g.strokeStyle = hexA(col, .75); g.lineWidth = 7 * u; g.beginPath(); g.ellipse(mx, cy, R0 - i * 7 * u, (R0 - i * 7 * u) * .7, 0, Math.PI, Math.PI + Math.PI * eo(q) * (S.dir > 0 ? 1 : 1)); g.stroke(); }); g.globalCompositeOperation = 'source-over'; return; }
    if (f === 'sol') { brillo(g, p.x, p.y, 60 * u, '#FFCB3D', .9); g.save(); g.translate(p.x, p.y); g.rotate(t * 4); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,140,.8)'; for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(14 * u, -3 * u); g.lineTo(30 * u, 0); g.lineTo(14 * u, 3 * u); g.fill(); } g.restore(); g.globalCompositeOperation = 'source-over'; brillo(g, p.x, p.y, 18 * u, '#FFFFFF', 1, 1); return; }
    if (f === 'nube') { for (let i = 0; i < 6; i++) { const pp = viaje(Math.max(0, eio(q) - i * .03)); g.globalAlpha = .45; g.drawImage(luz(c, 64), pp.x - (40 + i * 6) * u, pp.y - (40 + i * 6) * u, (80 + i * 12) * u, (80 + i * 12) * u); } g.globalAlpha = 1; return; }
    if (f === 'confeti') { brillo(g, p.x, p.y, 34 * u, '#FF85B4', .7); brillo(g, p.x, p.y, 14 * u, '#FFFFFF', 1, 1); return; }
    if (f === 'notas') { brillo(g, p.x, p.y, 30 * u, c, .8); return; }
    /* orbe (lo demás): núcleo blanco, halo del color y cola */
    for (let i = 6; i >= 1; i--) { const pp = viaje(eio(Math.max(0, q - i * .03))); brillo(g, pp.x, pp.y, (28 - i * 3) * u, c, .5 - i * .06); }
    brillo(g, p.x, p.y, 40 * u, c, .9); brillo(g, p.x, p.y, 16 * u, '#FFFFFF', 1, 1);
    if (f === 'chispa') { g.strokeStyle = '#FFF6B0'; g.lineWidth = 2 * u; g.globalCompositeOperation = 'lighter'; g.beginPath(); let x = p.x, y = p.y; g.moveTo(x, y); for (let i = 0; i < 4; i++) { x += rnd(-14, 14) * u; y += rnd(-14, 14) * u; g.lineTo(x, y); } g.stroke(); g.globalCompositeOperation = 'source-over'; }
  }
  /* lluvias: meteoros con cola de fuego, estrellas fugaces, granizo y pétalos que caen sobre el blanco */
  function caen(g, f, u, t) {
    if (!S.gotas) return;
    for (const d of S.gotas) {
      if (d.ok || d.px == null) continue;
      const dx = S.dir * 160 * u, dy = 380 * u, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, x = d.px, y = d.py;
      if (f === 'lluviaPetalos') { g.save(); g.translate(x, y); g.rotate(t * 6 + d.d * 20); g.fillStyle = '#FFB3CF'; g.beginPath(); g.ellipse(0, 0, 9 * u, 4 * u, 0, 0, TAU); g.fill(); g.restore(); continue; }
      const col = f === 'lluviaFuego' ? ['#FFE38A', '#FF8A3C', '#C8341E'] : f === 'lluviaHielo' ? ['#FFFFFF', '#BFEFFF', '#5CC3FF'] : ['#FFFFFF', '#FFE9A0', '#FFCB3D'];
      const larga = (f === 'lluviaFuego' ? 120 : 90) * u, ancho = (f === 'lluviaFuego' ? 13 : 8) * u;
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createLinearGradient(x, y, x - ux * larga, y - uy * larga); gr.addColorStop(0, hexA(col[1], .95)); gr.addColorStop(.4, hexA(col[2], .5)); gr.addColorStop(1, hexA(col[2], 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + uy * ancho, y - ux * ancho); g.lineTo(x - ux * larga, y - uy * larga); g.lineTo(x - uy * ancho, y + ux * ancho); g.closePath(); g.fill();
      g.restore();
      brillo(g, x, y, (f === 'lluviaFuego' ? 34 : 24) * u, col[1], .9); brillo(g, x, y, (f === 'lluviaFuego' ? 12 : 9) * u, col[0], 1, 1);
      if (f === 'lluviaFuego') { g.save(); g.translate(x, y); g.rotate(t * 8); g.fillStyle = '#5A3A2A'; g.beginPath(); for (let i = 0; i < 7; i++) { const r = (i % 2 ? 7 : 9) * u, an = i / 7 * TAU; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.fillStyle = 'rgba(255,160,60,.8)'; g.beginPath(); g.arc(-2 * u, -2 * u, 3.5 * u, 0, TAU); g.fill(); g.restore(); }
      if (f === 'lluviaEstrellas') { g.save(); g.translate(x, y); g.rotate(t * 5); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FFF6D0'; estrella(g, 10 * u); g.fill(); g.restore(); }
      if (f === 'lluviaHielo') { g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux) + Math.PI / 2); g.fillStyle = '#E8FAFF'; g.beginPath(); g.moveTo(0, 10 * u); g.lineTo(6 * u, 0); g.lineTo(0, -10 * u); g.lineTo(-6 * u, 0); g.closePath(); g.fill(); g.restore(); }
    }
  }
  /* nubes de tormenta que se juntan sobre el blanco */
  function nubes(g, q, u, t) {
    const a = eo(Math.min(1, q * 1.6)), cx = S.B.x, cy = S.B.y - 165 * u;
    g.save(); g.globalAlpha = .82 * a;
    for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * 26 * u + Math.sin(t * 1.5 + i) * 4 * u, y = cy + Math.sin(i * 1.7) * 10 * u, r = (34 + (i % 3) * 10) * u * (.6 + .4 * a); const gr = g.createRadialGradient(x, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#5A5E7A'); gr.addColorStop(.7, '#2A2C40'); gr.addColorStop(1, 'rgba(20,22,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.restore();
    if (S.fam === 'rayo' && Math.random() < .25) brillo(g, cx + rnd(-60, 60) * u, cy + rnd(-10, 10) * u, 50 * u, '#B8C8FF', .5 * a);
  }
  /* lo que pasa en el blanco desde el impacto */
  function erupcion(g, f, q, u, c, t) {
    const x = S.B.x, by = S.BF.y;
    if (f === 'rayo' && !S.esq) {
      const vivo = q < .35; if (vivo) { const n = S.sp === 'relampago' ? 2 : 1; for (let j = 0; j < n; j++) rayo(g, x + (j - .5) * 40 * u * (n - 1) + rnd(-4, 4), S.B.y - 175 * u, x + (j - .5) * 20 * u * (n - 1), S.B.y, c, (S.sp === 'trueno' ? 5 : 3.5) * u, S.sem + Math.floor(t * 30) + j * 7, 3); }
      nubes(g, 1 - q, u, t); brillo(g, x, S.B.y, (110 - 60 * q) * u, c, .9 * (1 - q)); brillo(g, x, by, 80 * u, '#FFFFFF', .6 * (1 - q * 2));
    }
    if (f === 'hongo' && !S.esq) { const s = q < .25 ? eo(q / .25) * 1.15 : q < .4 ? 1.15 - .15 * eo((q - .25) / .15) : 1, a = 1 - seg(q, .75, 1), sy = q < .25 ? .6 + .4 * eo(q / .25) : 1; g.save(); g.translate(x, by); g.scale(1, sy); hongo(g, 0, 0, s * u * .95, a); g.restore(); }
    if ((f === 'raices' || f === 'zarza' || f === 'semilla') && !S.esq) {
      const n = f === 'semilla' ? 3 : 6, a = 1 - seg(q, .7, 1), crece = q < .22 ? eo(q / .22) * 1.08 : q < .32 ? 1.08 - .08 * eo((q - .22) / .1) : 1;
      for (let i = 0; i < n; i++) { const lado = i % 2 ? 1 : -1, ox = (i - (n - 1) / 2) * 16 * u, h = (f === 'semilla' ? 70 : 130 - Math.abs(i - (n - 1) / 2) * 18 + (i * 37 % 11)) * u * crece; raiz(g, x + ox, by + 4 * u, h, lado, a, f === 'zarza' ? '#24561A' : f === 'semilla' ? '#3E8A2A' : '#3E2410', f === 'zarza' ? '#9BDB62' : f === 'semilla' ? '#A6E066' : '#B07A44', f === 'zarza'); }
      if (f === 'semilla') { g.save(); g.globalAlpha = a; g.fillStyle = '#7CC243'; g.translate(x, by - 70 * u * crece); for (let i = 0; i < 2; i++) { g.save(); g.scale(i ? -1 : 1, 1); g.beginPath(); g.ellipse(14 * u, -4 * u, 16 * u, 7 * u, -.5, 0, TAU); g.fill(); g.restore(); } g.restore(); }
    }
    if (f === 'arcoiris' && !S.esq) brillo(g, x, S.B.y, 120 * u * (1 - q * .5), '#FFFFFF', .7 * (1 - q));
    const suelo = f === 'hongo' || f === 'raices' || f === 'zarza' || f === 'semilla';
    if (!ESCUDO[f] && !CURA[f] && q < .3 && !S.esq) { brillo(g, x, suelo ? by : S.B.y, (suelo ? 50 : 70 + 60 * q) * u, c, (1 - q / .3) * (suelo ? .5 : .9)); if (!suelo) brillo(g, x, S.B.y, 30 * u, '#FFFFFF', (1 - q / .3), 1); }
  }
  /* escudos alrededor de quien lanza */
  function escudo(g, f, q, u, c, t) {
    const x = S.A.x - S.dir * 20 * u, y = S.F.y - 70 * u, r = 82 * u * (q < .2 ? eo(q / .2) * 1.1 : q < .3 ? 1.1 - .1 * eo((q - .2) / .1) : 1), a = 1 - seg(q, .78, 1);
    if (a <= 0) return;
    if (f === 'burbuja') { g.save(); g.globalAlpha = a; const gr = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(.7, 'rgba(120,200,255,.10)'); gr.addColorStop(.92, hexA(c, .45)); gr.addColorStop(1, 'rgba(255,255,255,.75)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = `hsla(${(t * 120) % 360},90%,75%,.55)`; g.lineWidth = 3 * u; g.beginPath(); g.arc(x, y, r * .97, t * 2, t * 2 + 2.2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4 * u; g.beginPath(); g.arc(x, y, r * .78, 3.6, 4.3); g.stroke(); g.restore(); return; }
    if (f === 'espejo') { g.save(); g.globalAlpha = a; g.translate(x + S.dir * 30 * u, y); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const an = (i - 3) * .32, rr = r * 1.05; g.save(); g.rotate(an * S.dir); g.translate(S.dir * rr * .55, 0); const hx = 16 * u; g.beginPath(); for (let j = 0; j < 6; j++) { const aa = j / 6 * TAU; j ? g.lineTo(Math.cos(aa) * hx * .55, Math.sin(aa) * hx) : g.moveTo(Math.cos(aa) * hx * .55, Math.sin(aa) * hx); } g.closePath(); g.fillStyle = hexA(S.sp === 'prisma' ? '#DCC8FF' : '#DDE6F0', .28); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5 * u; g.stroke(); g.restore(); } g.restore(); brillo(g, x + S.dir * 50 * u, y, 60 * u, c, .3 * a + .2 * Math.sin(t * 9) * a); return; }
    if (f === 'musgo') { g.save(); g.globalAlpha = a; g.translate(x, S.F.y); for (let i = 0; i < 18; i++) { const an = Math.PI + i / 17 * Math.PI, rr = r * 1.05; g.save(); g.translate(Math.cos(an) * rr, Math.sin(an) * rr * .95); g.rotate(an + Math.PI / 2); g.fillStyle = i % 2 ? '#4E9A2E' : '#7CC243'; g.beginPath(); g.ellipse(0, 0, 14 * u, 7 * u, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); brillo(g, x, y, r, '#6FBF5A', .25 * a); return; }
    if (f === 'clones') { for (let i = 1; i <= (S.sp === 'sombra' ? 3 : 2); i++) { const ox = -S.dir * i * 34 * u, a2 = a * (.5 - i * .1) * (.7 + .3 * Math.sin(t * 8 + i)); if (window.PELEA && S.frame) { g.save(); g.globalAlpha = a2; g.globalCompositeOperation = S.sp === 'sombra' ? 'source-over' : 'lighter'; PELEA.pies(g, S.frame, S.F.x + ox, S.F.y, S.hh, { flip: S.dir < 0, a: a2 }); g.restore(); } brillo(g, S.F.x + ox, y, 50 * u, S.sp === 'sombra' ? '#6A5AA8' : '#6CCBFF', a2 * .6); } }
  }
  function cura(g, q, u, c, t) {
    const x = S.F.x, y = S.F.y, a = q < .15 ? q / .15 : 1 - seg(q, .7, 1); if (a <= 0) return;
    /* columna de luz desde arriba */
    g.save(); g.globalCompositeOperation = 'lighter'; const w = 70 * u; const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,240,170,0)'); gr.addColorStop(.5, `rgba(255,240,190,${.35 * a})`); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(x - w, 0, w * 2, y); g.restore();
    onda(g, x, y + 2 * u, (60 + 30 * Math.sin(q * Math.PI)) * u, '#7BE3A6', a * .8, .3, 3 * u); onda(g, x, y + 2 * u, (90 * eo(q % .5 * 2)) * u, '#FFE9A0', a * (1 - (q % .5) * 2) * .7, .3, 2 * u);
    brillo(g, x, y - 60 * u, 90 * u, '#7BE3A6', .35 * a);
  }
  return { nuevo, fin, paso, fondo, frente, impacto, familia, activo: () => !!S, estado: () => S, _ps: () => PS.length, limpiar: () => { PS = []; S = null; ONDAS.length = 0; } };
})();
