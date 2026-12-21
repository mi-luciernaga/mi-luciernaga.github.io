/* g132 · SONIDO de las Arenas. Efectos de Kenney (CC0, kenney.nl: Impact Sounds, Sci-Fi Sounds, Digital Audio, RPG Audio, Interface Sounds),
   mezclados y recortados en docs/herramientas/kit/hace_sonidos.py → snd/*.mp3. Se cargan solos la primera vez que suenan. */
window.SND = (function () {
  const B = '../snd/', V = '?v=g132', VAR = { tiro: 3, impacto: 3, golpe: 3, tajo: 2, esq: 3, chasq: 3, choque: 2, aletazo: 1 }, buf = {}, ult = {};
  let ctx = null, master = null, on = true, vivos = 0;
  try { on = localStorage.getItem('a1:nw:son') !== '0'; } catch (e) {}
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = .55; const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; master.connect(cp); cp.connect(ctx.destination); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  function archivo(n) { const k = VAR[n]; return n + (k ? Math.floor(Math.random() * k) : '') ; }
  function carga(f) { if (buf[f]) return buf[f]; const c = ac(); if (!c) return Promise.resolve(null); buf[f] = fetch(B + f + '.mp3' + V).then(r => r.ok ? r.arrayBuffer() : null).then(a => a ? new Promise(ok => c.decodeAudioData(a, ok, () => ok(null))) : null).catch(() => null); return buf[f]; }
  function play(n, o) { if (!on || !n) return; o = o || {}; const now = performance.now(); if (now - (ult[n] || 0) < (o.gap || 40) || vivos > 14) return; ult[n] = now; const c = ac(); if (!c) return;
    carga(archivo(n)).then(b => { if (!b || !on) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.r || 1) * (1 + (Math.random() - .5) * (o.var == null ? .1 : o.var)); const g = c.createGain(); g.gain.value = o.v == null ? 1 : o.v;
      let nodo = g; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); nodo = p; } s.connect(g); nodo.connect(master); vivos++; s.onended = () => { vivos--; }; s.start(); }); }
  function precarga(L) { if (!ac()) return; L.forEach(n => { const k = VAR[n]; if (k) for (let i = 0; i < k; i++) carga(n + i); else carga(n); }); }
  function set(v) { on = !!v; try { localStorage.setItem('a1:nw:son', on ? '1' : '0'); } catch (e) {} if (on) ac(); }
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { ac(); }, { once: true, capture: true }));
  return { play, precarga, set, on: () => on };
})();
