/* Mi Luciérnaga · Arenas · motor de esqueleto: piezas SVG → imágenes (una vez), huesos, cuadros clave y dibujo en canvas. */
(function () {
'use strict';
/* =====================================================================
   RIG · esqueleto, animaciones por cuadros clave y dibujo en canvas
   Las piezas SVG se pasan a imagen una sola vez (al tamaño justo de la
   pantalla) y cada cuadro solo se acomodan con la matriz de su hueso.
   ===================================================================== */
let DPR = Math.min(2, window.devicePixelRatio || 1);

/* ---------- piezas → imágenes ---------- */
function svgImage(part, scale) {
  const [x, y, w, h] = part.vb, W = Math.max(2, Math.ceil(w * scale)), H = Math.max(2, Math.ceil(h * scale));
  const src = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}">${part.svg}</svg>`;
  return new Promise((res, rej) => {
    const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H); res(c);
    }; im.onerror = rej; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
}
function whiteOf(c) {
  const w = document.createElement('canvas'); w.width = c.width; w.height = c.height; const g = w.getContext('2d');
  g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w.width, w.height); return w;
}

/* ---------- matrices 2D [a b c d e f] ---------- */
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const RAD = Math.PI / 180;
function local(x, y, r, sx, sy) { const c = Math.cos(r * RAD), s = Math.sin(r * RAD); return [c * sx, s * sx, -s * sy, c * sy, x, y]; }
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/* ---------- definiciones de personajes ---------- */
function defLuchadora(look) {
  const P_ = window.NWPZ, eq = look.equipo || {};
  const bones = [
    ['root', null, 0, 0, 0], ['hip', 'root', 0, -74, 0], ['torso', 'hip', 0, 0, 0], ['head', 'torso', 6, -70, 0],
    ['antF', 'head', -6, -96, 8], ['antN', 'head', 20, -100, -2], ['abd', 'hip', -18, -10, 0],
    ['wingF', 'torso', -22, -50, -10], ['wingN', 'torso', -14, -56, 6],
    ['armFu', 'torso', -10, -60, 0], ['armFl', 'armFu', 0, 30, 0],
    ['armNu', 'torso', 18, -58, 0], ['armNl', 'armNu', 0, 30, 0], ['weapon', 'armNl', 0, 32, 90],
    ['legFu', 'hip', -10, -2, 0], ['legFl', 'legFu', 0, 36, 0], ['legNu', 'hip', 10, -2, 0], ['legNl', 'legNu', 0, 36, 0]
  ];
  const P = [];
  if (look.wing) P.push(['wingF', 'wingF', P_.pWing(look.wing, true)]);
  P.push(['antF', 'antF', P_.pAntenna(true)], ['armFu', 'armFu', P_.pUpperArm(look, true)], ['armFl', 'armFl', P_.pForearm(true, !!eq.guante)],
    ['legFu', 'legFu', P_.pThigh(look, true)], ['legFl', 'legFl', P_.pShin(look, true)]);
  if (look.wing) P.push(['wingN', 'wingN', P_.pWing(look.wing)]);
  P.push(['abd', 'abd', P_.pAbdomen(look)], ['legNu', 'legNu', P_.pThigh(look)], ['legNl', 'legNl', P_.pShin(look)], ['torso', 'torso', P_.pTorso(look)]);
  if (eq.peto) P.push(['peto', 'torso', P_.pPeto()]);
  P.push(['head', 'head', P_.pHead()], ['face', 'head', null], ['antN', 'antN', P_.pAntenna()]);
  if (look.acc) P.push(['acc', 'head', P_.pAcc(look.acc)]);
  if (eq.casco) P.push(['casco', 'head', P_.pCasco()]);
  for (const id in P_.ARMAS_PZ) P.push(['w:' + id, 'weapon', P_.ARMAS_PZ[id]()]);
  P.push(['w:gota0', 'weapon', P_.pGota(false, true)], ['arma', 'weapon', null], ['armNu', 'armNu', P_.pUpperArm(look)]);
  if (eq.hombrera) P.push(['hombrera', 'armNu', P_.pHombrera()]);
  P.push(['armNl', 'armNl', P_.pForearm(false, !!eq.guante)]);
  const faces = {}; ['neutra', 'fiera', 'grito', 'dolor', 'feliz', 'ko', 'triste'].forEach(m => faces[m] = P_.pFace(m));
  return { kind: 'ff', look, bones, parts: P, faces, tip: [13, -122], base: [0, -16], tipBone: 'weapon', glowBone: 'abd', glowAt: [-28, 8] };
}
function defMantis() {
  const bones = [
    ['root', null, 0, 0, 0], ['body', 'root', 0, 0, 0], ['thorax', 'body', 2, -74, 0], ['head', 'thorax', 16, -80, 0],
    ['femF', 'thorax', 8, -58, 0], ['tibF', 'femF', 42, 2, 0], ['femN', 'thorax', 12, -60, 0], ['tibN', 'femN', 42, 2, 0],
    ['legF1', 'body', -8, -64, -34], ['legF2', 'body', -40, -54, 8], ['legN1', 'body', -14, -62, -30], ['legN2', 'body', -46, -52, 12]
  ];
  const P = [
    ['legF2', 'legF2', NWPZ.pMantisLeg(true, .92)], ['legF1', 'legF1', NWPZ.pMantisLeg(true, 1.05)],
    ['femF', 'femF', NWPZ.pMantisFemur(true)], ['tibF', 'tibF', NWPZ.pMantisTibia(true)],
    ['body', 'body', NWPZ.pMantisBody()], ['legN2', 'legN2', NWPZ.pMantisLeg(false, .92)], ['legN1', 'legN1', NWPZ.pMantisLeg(false, 1.05)],
    ['thorax', 'thorax', NWPZ.pMantisThorax()], ['head', 'head', NWPZ.pMantisHead()],
    ['femN', 'femN', NWPZ.pMantisFemur()], ['tibN', 'tibN', NWPZ.pMantisTibia()]
  ];
  return { kind: 'mantis', bones, parts: P, faces: null, tip: [14, -48], base: [0, -8], tipBone: 'tibN' };
}

/* ---------- personaje en escena ---------- */
async function buildChar(def, scale, prev) {
  const rs = scale * DPR, imgs = {};
  const jobs = def.parts.filter(p => p[2]).map(async ([n, , part]) => { const c = await svgImage(part, rs); imgs[n] = { c, w: whiteOf(c), vb: part.vb }; });
  if (def.faces) for (const m in def.faces) jobs.push(svgImage(def.faces[m], rs).then(c => imgs['face:' + m] = { c, vb: def.faces[m].vb }));
  await Promise.all(jobs);
  /* cabeza + cara + accesorio comparten hueso: se juntan en una sola imagen por expresión (menos dibujos por cuadro) */
  if (imgs.head && def.faces) {
    const L = [imgs.head.vb].concat(Object.keys(def.faces).map(m => imgs['face:' + m].vb), imgs.acc ? [imgs.acc.vb] : []);
    const x0 = Math.min(...L.map(v => v[0])), y0 = Math.min(...L.map(v => v[1])), x1 = Math.max(...L.map(v => v[0] + v[2])), y1 = Math.max(...L.map(v => v[1] + v[3]));
    const U = [x0, y0, x1 - x0, y1 - y0];
    for (const m in def.faces) {
      const c = document.createElement('canvas'); c.width = Math.ceil(U[2] * rs); c.height = Math.ceil(U[3] * rs); const x = c.getContext('2d');
      for (const k of ['head', 'face:' + m, 'acc']) { const im = imgs[k]; if (!im) continue; x.drawImage(im.c, (im.vb[0] - x0) * rs, (im.vb[1] - y0) * rs, im.vb[2] * rs, im.vb[3] * rs); }
      imgs['headc:' + m] = { c, vb: U };
    }
  }
  const ch = prev || { x: 0, y: 0, dir: 1, clip: null, t: 0, blend: 0, from: null, flash: 0, mood: 'neutra', trail: [], hp: 50, max: 50, tw: [], lift: 0, flapPh: Math.random() * 6 };
  ch.def = def; ch.s = scale; ch.imgs = imgs;
  ch.rest = {}; def.bones.forEach(b => ch.rest[b[0]] = b);
  return ch;
}

/* ---------- animaciones ---------- */
const EASE = {
  lin: t => t, io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
};
function sample(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * (EASE[b[2] || 'io'])(u); }
  }
  return keys[keys.length - 1][1];
}
function poseOf(clip, t) {
  const P = {}; if (!clip) return P;
  const tt = clip.loop ? t % clip.dur : Math.min(t, clip.dur);
  for (const b in clip.k) { const o = clip.k[b], q = P[b] = {}; for (const prop in o) q[prop] = sample(o[prop], tt); }
  return P;
}
function play(ch, name, opt) {
  const clip = NWCLIPS[name]; if (!clip) return;
  ch.from = ch.cur || {}; ch.blend = opt && opt.cut ? 0 : .12; ch.clip = clip; ch.clipName = name; ch.t = 0; ch.fired = {};
  ch.onEv = (opt && opt.ev) || null; ch.onEnd = (opt && opt.end) || null; ch.trail = []; ch._pt = null;
}
function stepChar(ch, dt) {
  if (!ch.clip) return;
  ch.t += dt; ch.clock = (ch.clock || 0) + dt; if (ch.blend > 0) ch.blend = Math.max(0, ch.blend - dt);
  const c = ch.clip, tt = c.loop ? ch.t % c.dur : ch.t;
  (c.ev || []).forEach(([te, name]) => { if (!ch.fired[te + name] && tt >= te && (!c.loop || ch.t < c.dur * 50)) { ch.fired[te + name] = 1; ch.onEv && ch.onEv(name, ch); } });
  if (c.loop && ch.t >= c.dur) { ch.fired = {}; ch.t -= c.dur; }
  if (c.face) { let m = c.face[0][1]; c.face.forEach(([tf, mm]) => { if (tt >= tf) m = mm; }); ch.mood = m; }
  if (!c.loop && ch.t >= c.dur && ch.onEnd) { const f = ch.onEnd; ch.onEnd = null; f(ch); }
  // tweens de posición
  ch.tw = ch.tw.filter(w => { w.t += dt; const u = Math.min(1, w.t / w.d); ch[w.p] = w.a + (w.b - w.a) * EASE[w.e || 'io'](u); if (u >= 1 && w.done) w.done(); return u < 1; });
  ch.flash = Math.max(0, ch.flash - dt * 5);
  ch.flapPh += dt * 6.283 * (c.flap || 2.2);
}
function tween(ch, p, b, d, e, done) { ch.tw.push({ p, a: ch[p], b, d, e, t: 0, done }); }

/* matrices del mundo de cada hueso */
function solve(ch) {
  const pose = poseOf(ch.clip, ch.t), k = ch.blend > 0 ? ch.blend / .12 : 0, from = ch.from || {};
  const get = (b, p, d) => { const v = pose[b] && pose[b][p] != null ? pose[b][p] : d; if (!k) return v; let f = from[b] && from[b][p] != null ? from[b][p] : d; if (p === 'r') f = v + ((((f - v) % 360) + 540) % 360 - 180); return v + (f - v) * k; };
  const cur = {}, M = {}, flap = Math.sin(ch.flapPh), c = ch.clip || {};
  for (const [n, par, x, y, r] of ch.def.bones) {
    let dx = get(n, 'x', 0), dy = get(n, 'y', 0), dr = get(n, 'r', 0), sx = get(n, 'sx', 1), sy = get(n, 'sy', 1);
    cur[n] = { x: dx, y: dy, r: dr, sx, sy };
    // movimiento secundario: alas que aletean, antenas que siguen la cabeza
    if (n === 'wingN' || n === 'wingF') { const a = (c.flapAmp || 14) * (n === 'wingF' ? .85 : 1); dr += flap * a; sx *= .9 + .1 * Math.cos(ch.flapPh); }
    if (n === 'antN' || n === 'antF') dr += Math.sin(ch.flapPh * .35 + (n === 'antF' ? 1 : 0)) * 6 - (cur.head ? cur.head.r : 0) * .6;
    const L = local(x + dx, y + dy, r + dr, sx, sy);
    M[n] = par ? mul(M[par], L) : L;
  }
  ch.cur = cur; ch.M = M; return M;
}
function baseMatrix(ch) { return [ch.dir * ch.s * DPR, 0, 0, ch.s * DPR, ch.x * DPR, ch.y * DPR]; }

function drawChar(g, ch, opt) {
  const M = solve(ch), B = baseMatrix(ch);
  for (const [n, bone] of ch.def.parts) {
    if (n.charCodeAt(0) === 119 && n.charCodeAt(1) === 58) { /* 'w:' = un arma: solo la que tiene en la mano (la gota, sin gota después de tirarla) */
      const id = n.slice(2), want = ch.arma === 'gota' && ch.sinGota ? 'gota0' : ch.arma; if (id !== want) continue;
    }
    if (n === 'arma') { if (ch.arma && !ch.imgs['w:' + ch.arma] && ch.armaDraw) { const m = mul(B, M[bone]); g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); ch.armaDraw(g, ch.arma); } continue; }
    const md = ch.mood === 'neutra' && ch.cara ? ch.cara : (ch.mood || 'neutra');
    if ((n === 'face' || n === 'acc') && ch.imgs['headc:' + md]) continue;
    const key = n === 'face' ? 'face:' + md : n === 'head' && ch.imgs['headc:' + md] ? 'headc:' + md : n, im = ch.imgs[key]; if (!im) continue;
    if (ch.flash > 0 && !im.w) im.w = whiteOf(im.c);
    const m = mul(B, M[bone]); g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const [x, y, w, h] = im.vb; g.drawImage(im.c, x, y, w, h);
    if (ch.flash > 0 && im.w) { g.globalAlpha = Math.min(1, ch.flash) * .55; g.drawImage(im.w, x, y, w, h); g.globalAlpha = 1; }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (opt && opt.bones) drawBones(g, ch, M, B);
  // estela del arma: se toman puntos intermedios del golpe para que el arco salga curvo
  const tb = ch.def.tipBone;
  if (M[tb] && ch.clip && ch.clip.trail && (ch.def.kind !== 'ff' || ch.arma)) {
    const [a, b] = ch.clip.trail, t1 = ch._pt == null || ch._pt > ch.t ? ch.t : ch._pt, now = ch.t;
    if (now >= a && t1 <= b) {
      for (let k = 1; k <= 6; k++) {
        const tt = t1 + (now - t1) * k / 6; if (tt < a || tt > b) continue;
        ch.t = tt; const Mi = solve(ch), m = mul(B, Mi[tb]);
        const TB = ch.def.kind === 'ff' ? (NWPZ.ARMA_TIP[ch.arma] || [[0, -100], [0, -20]]) : [ch.def.tip, ch.def.base];
        ch.trail.push({ tip: apply(m, ...TB[0]), base: apply(m, ...TB[1]), t: ch.clock });
      }
      ch.t = now; solve(ch);
    }
  }
  ch._pt = ch.t;
}
function drawBones(g, ch, M, B) {
  g.save(); g.lineWidth = 2 * DPR; g.strokeStyle = 'rgba(120,255,220,.95)'; g.fillStyle = '#0E1A1F';
  for (const [n, par] of ch.def.bones) {
    const p = apply(mul(B, M[n]), 0, 0);
    if (par) { const q = apply(mul(B, M[par]), 0, 0); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.stroke(); }
    g.beginPath(); g.arc(p[0], p[1], 3.2 * DPR, 0, 6.283); g.fill(); g.stroke();
  }
  g.restore();
}
function worldPoint(ch, bone, x, y) { const m = mul(baseMatrix(ch), ch.M[bone]); const p = apply(m, x, y); return [p[0] / DPR, p[1] / DPR]; }

window.NWRIG = { buildChar, defLuchadora, defMantis, play, stepChar, drawChar, solve, worldPoint, baseMatrix, apply, mul, get DPR() { return DPR; } };
})();
