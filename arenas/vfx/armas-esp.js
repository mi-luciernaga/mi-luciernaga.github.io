'use strict';
/* =====================================================================
   g82 · ARMAS ESPIRITUALES en la Copa del Tocón (arte de GPT: img/vfx/seq/ae_*.webp, una tira por arma).
   Aparecen junto a su dueña, flotan mientras les quedan cargas, atacan y se esfuman con chispas.
   torneo.js llama:  AESP.reset() al empezar · AESP.empieza(e, api) en cada evento k:'ae' (devuelve { dur, k, golpes:[{at, fn}] })
                     AESP.paso(dt) · AESP.dib(g, t) encima de las luciérnagas.
   api = { cuerpo(id), lugar(id), mano(id), HL(), golpe(h), num(id, txt, color), chispas(x, y, c, n), temblor(f), vfx: VFX }
   ===================================================================== */
const AESP = (() => {
  /* cuadros de cada tira: ap (aparece), w (el arma quieta), fin (se esfuma); el resto, en cada ataque */
  const F = {
    martillo: { s: 'ae_martillo', ap: [0, 1, 2], w: 3, fin: [7, 8], c: '#FFD45A' },
    lanza: { s: 'ae_lanza', ap: [0, 1, 2], w: 2, fin: [7, 8], c: '#AFCBFF' },
    espada: { s: 'ae_espada', ap: [4], w: 4, fin: [], c: '#A98BFF' },
    guadana: { s: 'ae_guadana', ap: [0], w: 0, fin: [3], c: '#B05CFF' },
    escudo: { s: 'ae_escudo', ap: [0, 1, 2], w: 2, fin: [7, 8], c: '#FFC23D' },
    boomer: { s: 'ae_boomer', ap: [0], w: 0, fin: [8], c: '#7BE36A' },
    tridente: { s: 'ae_tridente', ap: [0, 1], w: 1, fin: [8], c: '#5FC8FF' }
  };
  let A = null, V = {}, AN = [], T = 0;   /* V: armas flotando por luciérnaga · AN: animaciones en curso */
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => 1 - Math.pow(1 - cl(x, 0, 1), 3), lerp = (a, b, k) => a + (b - a) * k;
  function reset() { V = {}; AN = []; T = 0; }
  function pedir(L) { try { if (typeof VFX !== 'undefined' && VFX.pedirSQ) VFX.pedirSQ(L.filter(k => F[k]).map(k => F[k].s)); } catch (e) {} }
  function pz(g, k, i, x, y, w, o) {   /* una pieza de la tira, sumada a la luz (el negro no se ve) */
    o = o || {}; const f = F[k]; if (typeof VFX === 'undefined' || !VFX.okSQ || !VFX.okSQ(f.s)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (o.a == null ? 1 : o.a) * .6; const gr = g.createRadialGradient(x, y, 0, x, y, w * .3); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, f.c); gr.addColorStop(1, f.c + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, w * .3, 0, 6.283); g.fill(); g.restore(); return; }
    const cl0 = A && A.claro ? A.claro() : 0, al = o.a == null ? 1 : o.a;
    if (cl0 > .12) { g.save(); g.globalAlpha = al * Math.min(.7, .3 + cl0 * .5); const rr = w * .4, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(8,6,20,.9)'); gr.addColorStop(.6, 'rgba(8,6,20,.45)'); gr.addColorStop(1, 'rgba(8,6,20,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * .75, 0, 0, 6.283); g.fill(); g.restore(); }   /* en escenarios claros, una sombra detrás para que la luz no se lave */
    VFX.piezaSQ(f.s, i, x, y, w, { ctx: g, add: true, a: al, rot: o.rot, esp: o.esp });
    if (k === 'guadana' || k === 'espada') VFX.piezaSQ(f.s, i, x, y, w, { ctx: g, add: true, a: al * .7, rot: o.rot, esp: o.esp });   /* el arte oscuro necesita doble luz */
  }
  function halo(g, x, y, r, c, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + 'AA'); gr.addColorStop(.5, c + '33'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.restore(); }
  /* dónde flota el arma: al costado de su dueña, a la altura del hombro */
  function sitio(id) { const q = A.cuerpo(id), l = A.lugar(id), hh = A.HL(); return { x: q.x - l.dir * hh * .42, y: q.y - hh * .28, dir: l.dir, hh }; }

  function empieza(e, api) {
    A = api; const k = e.ae, f = F[k]; if (!f) return { dur: .6, k: .5, golpes: [] };
    pedir([k]); const hh = api.HL(), G = [], an = { e, k, t: 0, d: 1 };
    if (e.t === 'saca') { an.d = 1.05; AN.push(an); G.push({ at: .7, fn: () => { V[e.a] = { k, t0: T }; const p = sitio(e.a); api.chispas(p.x, p.y, f.c, 18); } }); return { dur: 1.05, k: .7, golpes: G }; }
    if (e.t === 'fin') { const p = V[e.a] ? sitio(e.a) : A.cuerpo(e.a); an.p = { x: p.x, y: p.y }; delete V[e.a]; an.d = .95; AN.push(an); api.chispas(an.p.x, an.p.y, f.c, 26); return { dur: .95, k: .3, golpes: G }; }
    /* ataque: cada golpe a su tiempo */
    const H = e.h || [], n = H.length || 1, hit = (i, at) => { const h = H[i]; if (h) G.push({ at, fn: () => { api.golpe({ id: h[0], d: h[1], cr: h[2], r: h[1] ? '' : 'esq' }); if (h[1]) { const q = api.cuerpo(h[0]); api.chispas(q.x, q.y, f.c, h[2] ? 22 : 12); api.temblor(h[2] ? 12 : 7); } } }); };
    let dur = 1.3, kk = .7;
    if (k === 'martillo') { for (let i = 0; i < n; i++) hit(i, .3 + i * .3 + .22); dur = .3 + n * .3 + .55; kk = (.3 + (n - 1) * .3 + .22) / dur + .02; }
    else if (k === 'lanza') { hit(0, .48); dur = 1.35; kk = .38; }
    else if (k === 'espada') { for (let i = 0; i < n; i++) hit(i, .25 + i * .13); dur = .25 + n * .13 + .5; kk = (.25 + (n - 1) * .13) / dur + .02; }
    else if (k === 'guadana') { hit(0, .5); if (e.cura) G.push({ at: 1.25, fn: () => { api.num(e.a, '+' + e.cura, '#C9A0FF'); const q = api.cuerpo(e.a); api.chispas(q.x, q.y, '#C9A0FF', 14); } }); dur = 1.55; kk = .34; }
    else if (k === 'escudo') { hit(0, .85); dur = 1.3; kk = .68; }
    else if (k === 'boomer') { hit(0, .15 + 1.2 * .295); hit(1, .15 + 1.2 * .705); dur = 1.5; kk = .72; }
    else if (k === 'tridente') { hit(0, .95); dur = 1.55; kk = .63; }
    an.d = dur; AN.push(an); return { dur, k: kk, golpes: G };
  }
  function paso(dt) { T += dt; for (const a of AN) a.t += dt; AN = AN.filter(a => a.t < a.d + .05); }

  function dibAtaque(g, an) {
    const e = an.e, k = an.k, f = F[k], t = an.t, hh = A.HL(), o = sitio(e.a), ql = e.b ? A.cuerpo(e.b) : o, lb = e.b ? A.lugar(e.b) : null, dir = o.dir, esp = dir < 0;
    const pieY = ql.y + hh * .5;
    if (k === 'martillo') { const n = (e.h || []).length || 1;
      for (let i = 0; i < n; i++) { const t0 = .3 + i * .3, u = (t - t0) / .22, sx = ql.x + (i % 2 ? 1 : -1) * hh * .12 * (i % 3);
        if (u > -.6 && u < 1) { const y = lerp(ql.y - hh * 1.9, ql.y - hh * .25, ease(Math.max(0, u))); halo(g, sx, y, hh * .5, f.c, .5); pz(g, k, 4, sx, y, hh * 1.05, { rot: 1.9 - Math.max(0, u) * 1.4, esp, a: cl(u + .6, 0, 1) }); }
        const v = (t - t0 - .22) / .4; if (v >= 0 && v < 1) pz(g, k, (e.h[i] && e.h[i][2]) ? 5 : 6, sx, pieY - hh * .12, hh * (1.1 + v * .35), { a: 1 - v * v }); }
      return; }
    if (k === 'lanza') { const u = t / .48;
      if (u < 1) { const x = lerp(o.x, ql.x, ease(u)), y = lerp(o.y, ql.y - hh * .1, ease(u)) - Math.sin(u * Math.PI) * hh * .35; halo(g, x, y, hh * .4, f.c, .6); pz(g, k, Math.floor(t * 18) % 3, x, y, hh * 1.25, { esp, rot: (esp ? 1 : -1) * (Math.cos(u * Math.PI) * .35) }); }
      const v = (t - .48) / .8; if (v >= 0 && v < 1) { pz(g, k, 3 + Math.min(2, Math.floor(v * 3)), ql.x, pieY - hh * .35, hh * 1.55, { a: 1 - Math.max(0, v - .7) / .3 }); if (v < .3) pz(g, k, 6, ql.x, ql.y, hh * 1.3 * (1 + v), { a: 1 - v / .3 }); }
      return; }
    if (k === 'espada') { const n = (e.h || []).length || 1;
      for (let i = 0; i < n; i++) { const u = (t - .25 - i * .13 + .06) / .28; if (u < 0 || u > 1) continue; const rr = [-.4, .5, -.1, .9, 0][i % 5]; pz(g, k, i % 5, ql.x + (i % 2 ? 1 : -1) * hh * .06, ql.y, hh * (1.2 + u * .5), { rot: rr, esp: i % 2 === 1, a: Math.sin(u * Math.PI) }); }
      return; }
    if (k === 'guadana') {
      const u = (t - .12) / .45; if (u >= 0 && u < 1) pz(g, k, u < .5 ? 0 : 1, ql.x - dir * hh * .1, ql.y - hh * .15, hh * 1.6, { esp, a: Math.sin(Math.min(1, u * 1.3) * Math.PI) * .9 + .1 });
      const v = (t - .5) / .4; if (v >= 0 && v < 1) { pz(g, k, 2, ql.x, pieY - hh * .3, hh * 1.2, { a: 1 - v }); pz(g, k, 3, ql.x, ql.y + hh * .1, hh * 1.4, { a: Math.sin(v * Math.PI) * .8 }); }
      const w = (t - .8) / .45; if (e.cura && w >= 0 && w < 1) { const qa = A.cuerpo(e.a), x = lerp(ql.x, qa.x, ease(w)), y = lerp(ql.y, qa.y, ease(w)) - Math.sin(w * Math.PI) * hh * .5; pz(g, k, 4, x, y, hh * .7, { a: 1 - w * .4 }); }
      return; }
    if (k === 'escudo') { const fx = o.x + dir * hh * .55, fy = o.y + hh * .25;
      const u = t / .3; pz(g, k, u < 1 ? 2 : 3 + (e.h && e.h[0] ? (e.h[0][1] % 3) : 0), fx, fy, hh * (u < 1 ? .6 + .5 * ease(u) : 1.3), { esp, a: t > 1.05 ? 1 - (t - 1.05) / .25 : 1 });
      const v = (t - .55) / .3; if (v >= 0 && v < 1.3) { const x = lerp(fx + dir * hh * .3, ql.x, ease(Math.min(1, v))); pz(g, k, 6, x, ql.y, hh * 1.2, { esp, a: v > 1 ? 1 - (v - 1) / .3 : 1 }); halo(g, x, ql.y, hh * .5, f.c, .5); }
      return; }
    if (k === 'boomer') { const u = (t - .15) / 1.2; if (u < 0 || u > 1) return; const far = ql.x + dir * hh * .7, s = Math.sin(u * Math.PI), x = lerp(o.x, far, s), y = lerp(o.y, ql.y, s) - Math.sin(u * 2 * Math.PI) * hh * .35;
      halo(g, x, y, hh * .45, f.c, .55); pz(g, k, 1 + Math.floor(t * 16) % 7, x, y, hh * 1.05, { esp: u > .5 ? !esp : esp }); return; }
    if (k === 'tridente') { const mx = lerp(o.x, ql.x, .3), u = t / .35;
      if (u < 1) { const x = lerp(o.x, mx, ease(u)), y = lerp(o.y, pieY - hh * .1, ease(u)); pz(g, k, 2, x, y, hh * 1.15, { esp, rot: (esp ? -1 : 1) * .5 * u }); }
      const v = (t - .35) / .6; if (v >= 0 && v < 1) { const x = lerp(mx, ql.x, ease(v)); pz(g, k, v < .5 ? 3 : 4, x, pieY - hh * .45, hh * (1.3 + v * .5), { esp }); }
      const w = (t - .95) / .55; if (w >= 0 && w < 1) pz(g, k, w < .45 ? 6 : 7, ql.x, pieY - hh * .4, hh * 1.6, { a: 1 - Math.max(0, w - .5) * 2 });
      return; }
  }
  function dib(g, t) {
    if (!A) return;
    const ocupada = {}; for (const an of AN) if (an.e.t === 'golpe' && !(an.k === 'escudo')) ocupada[an.e.a] = 1;
    /* armas flotando: respiran, giran apenas y largan chispitas */
    for (const id in V) { const v = V[id], f = F[v.k]; if (!f || ocupada[id]) continue; let p; try { p = sitio(id); } catch (er) { continue; } const b = Math.sin(T * 2.4 + id.length) * p.hh * .05, x = p.x, y = p.y + b;
      halo(g, x, y, p.hh * .42, f.c, .45 + .15 * Math.sin(T * 5)); pz(g, v.k, f.w, x, y, p.hh * (v.k === 'lanza' || v.k === 'tridente' ? 1.35 : 1.05), { esp: p.dir < 0, rot: Math.sin(T * 1.7) * .12 }); }
    for (const an of AN) { const e = an.e, k = an.k, f = F[k], t2 = an.t;
      if (e.t === 'saca') { const p = sitio(e.a), u = t2 / .9, fr = f.ap[Math.min(f.ap.length - 1, Math.floor(u * f.ap.length))]; halo(g, p.x, p.y, p.hh * (.3 + .4 * ease(u)), f.c, .7 * (1 - Math.max(0, u - .8) * 4)); if (u < 1) pz(g, k, fr, p.x, p.y, p.hh * (.55 + .7 * ease(u)), { esp: p.dir < 0, a: Math.min(1, u * 3) }); continue; }
      if (e.t === 'fin') { const u = t2 / .9, p = an.p; if (f.fin.length) pz(g, k, f.fin[Math.min(f.fin.length - 1, Math.floor(u * f.fin.length))], p.x, p.y, A.HL() * (1.1 + u * .5), { a: 1 - u * u }); else halo(g, p.x, p.y, A.HL() * .5, f.c, 1 - u); continue; }
      try { dibAtaque(g, an); } catch (er) {} }
  }
  return { reset, empieza, paso, dib, pedir, F };
})();
