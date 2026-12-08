/* Mi Luciérnaga · Etapa D1 · Tus cuadernos (datos).
   window.NW_CUAD
   - En el celu: localStorage con prefijo "nwc:" (NO "a1:", así no entran en saves, que tiene tope de 700.000 caracteres).
       nwc:idx  -> [{id,n,col,src,t,st}]   nwc:c:<id> -> cuaderno completo   nwc:act -> 'a1' o id   nwc:own -> uid
   - En la nube (con cuenta): cuadernos/{uid}/c/{c1..c5}  {n,col,v,t,d,src}  (d = JSON, < 300.000 caracteres)
     Se lee la nube UNA vez por sesión, cuando se abre "¿Qué estudiás hoy?" (máx. 5 lecturas). Se escribe 2 s después del último cambio.
   - Máximo 5 cuadernos propios (c1..c5). */
(function () {
  'use strict';
  var L = window.localStorage, MAX = 5, V = 1, CACHE = {}, timers = {}, synced = false, syncing = null;
  var COLS = ['#5AD594', '#6CCBFF', '#FF85B4', '#FFCB3D', '#FF8576', '#B79BFF'];

  function rd(k, d) { try { var v = L.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function wr(k, v) { try { L.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function me() { try { return window.NWACC && NWACC.me && NWACC.me(); } catch (e) { return null; } }
  function cloud() { return window.NWACC && NWACC.cuad && me() ? NWACC.cuad : null; }

  function idx() { return rd('nwc:idx', []); }
  function setIdx(a) { wr('nwc:idx', a); }
  function list() { return idx().slice(); }
  function get(id) {
    if (!id || id === 'a1') return null;
    if (CACHE[id]) return CACHE[id];
    var c = rd('nwc:c:' + id, null); if (c) CACHE[id] = c; return c;
  }
  function active() { var a = rd('nwc:act', 'a1'); return a !== 'a1' && !get(a) ? 'a1' : a; }
  function setActive(id) { if (id !== 'a1' && !get(id)) id = 'a1'; wr('nwc:act', id); emit('cuaderno:activo', { id: id }); }
  function libre() { var u = idx().map(function (x) { return x.id; }); for (var i = 1; i <= MAX; i++) if (u.indexOf('c' + i) < 0) return 'c' + i; return null; }

  function stats(c) {
    var s = { temas: 0, tarjetas: 0, preguntas: 0, frases: 0, lec: 0, hechas: 0 };
    (c.temas || []).forEach(function (t) { s.temas++; s.tarjetas += t.cards.length; s.preguntas += (t.preguntas || []).length; s.frases += (t.frases || []).length; });
    var ls = lecciones(c); s.lec = ls.length; s.hechas = ls.filter(function (l) { return l.hecha; }).length;
    return s;
  }
  function resumen(c) { return { id: c.id, n: c.n, col: c.col, src: c.src, t: c.t, st: stats(c) }; }

  /* Ids estables para temas y tarjetas (sirven para el progreso y, en D2, para el ritmo) */
  function asignarIds(c) {
    c.seq = c.seq || 0;
    (c.temas || []).forEach(function (t) {
      if (!t.id) t.id = 't' + (++c.seq);
      t.cards = (t.cards || []).filter(Boolean);
      t.cards.forEach(function (k) { if (!k.id) k.id = 'k' + (++c.seq); });
      ['frases', 'pasos', 'grupos', 'preguntas', 'huecos'].forEach(function (p) { if (!t[p]) t[p] = []; });
    });
    return c;
  }
  /* Lecciones: cada tema se parte en grupos de hasta 8 tarjetas */
  function lecciones(c) {
    var out = [], P = (c.prog && c.prog.lec) || {};
    (c.temas || []).forEach(function (t, ti) {
      if (!t.cards.length) return; /* un tema sin tarjetas (solo preguntas o frases) no es lección: lo usan los juegos */
      var n = Math.max(1, Math.ceil(t.cards.length / 8)), per = Math.ceil(t.cards.length / n) || 0;
      for (var i = 0; i < n; i++) {
        var ks = t.cards.slice(i * per, (i + 1) * per);
        if (!ks.length) continue;
        var id = t.id + '-' + (i + 1);
        out.push({ id: id, tema: t.id, ti: ti, n: t.n + (n > 1 ? ' ' + (['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][i] || (i + 1)) : ''), num: i + 1, de: n, cards: ks.map(function (k) { return k.id; }), hecha: !!P[id] });
      }
    });
    return out;
  }
  function dominadas(c) { var K = (c.prog && c.prog.k) || {}, n = 0; for (var k in K) if (K[k].ok >= 2) n++; return n; }

  function guardarLocal(c) {
    c.t = Math.max(Date.now(), (c.t || 0) + 1);
    CACHE[c.id] = c;
    if (!wr('nwc:c:' + c.id, c)) return false;
    var a = idx(), r = resumen(c), i = a.map(function (x) { return x.id; }).indexOf(c.id);
    if (i < 0) a.push(r); else a[i] = r; setIdx(a);
    return true;
  }
  function guardar(c, sinNube) {
    asignarIds(c);
    if (!guardarLocal(c)) return false;
    emit('cuaderno:guarda', { id: c.id });
    if (!sinNube) subir(c.id);
    return true;
  }
  function nuevo(o) {
    var id = libre(); if (!id) { var e = new Error('lleno'); e.code = 'lleno'; throw e; }
    var c = { id: id, v: V, n: (o.n || 'Mis apuntes').slice(0, 40), col: o.col || COLS[(parseInt(id.slice(1), 10) - 1) % COLS.length], src: o.src || 'texto', t: 0,
      lang: o.lang || { f: 'es', b: 'es' }, titulo: o.titulo || '', temas: o.temas || [], prog: { lec: {}, k: {} }, creado: Date.now() };
    guardar(c); emit('cuaderno:nuevo', { id: id, src: c.src });
    return c;
  }
  /* Sumar lo leído a un cuaderno existente: temas con el mismo nombre se juntan */
  function sumar(id, doc) {
    var c = get(id); if (!c) return null;
    (doc.temas || []).forEach(function (t) {
      var m = c.temas.filter(function (x) { return x.n.toLowerCase() === String(t.n).toLowerCase(); })[0];
      if (m) { ['cards', 'frases', 'pasos', 'grupos', 'preguntas', 'huecos'].forEach(function (p) { m[p] = (m[p] || []).concat(t[p] || []); }); }
      else c.temas.push(t);
    });
    guardar(c); return c;
  }
  function borrar(id) {
    delete CACHE[id];
    try { L.removeItem('nwc:c:' + id); } catch (e) {}
    setIdx(idx().filter(function (x) { return x.id !== id; }));
    if (active() === id) setActive('a1');
    var cl = cloud(); if (cl) cl.del(id).catch(function () { var d = rd('nwc:del', []); if (d.indexOf(id) < 0) d.push(id); wr('nwc:del', d); });
    emit('cuaderno:borra', { id: id });
  }
  function marcarLeccion(id, lec, res) {
    var c = get(id); if (!c) return;
    c.prog = c.prog || { lec: {}, k: {} };
    c.prog.lec[lec] = { t: Date.now(), ok: res.ok, n: res.n };
    (res.cards || []).forEach(function (r) { var k = c.prog.k[r.id] || { n: 0, ok: 0 }; k.n++; if (r.ok) k.ok++; else k.ok = Math.max(0, k.ok - 1); c.prog.k[r.id] = k; });
    guardar(c);
    emit('cuaderno:leccion', { id: id, lec: lec, ok: res.ok, n: res.n });
  }

  /* ---------- Nube (solo con cuenta) ---------- */
  function paraNube(c) {
    var d = JSON.stringify({ lang: c.lang, titulo: c.titulo, temas: c.temas, prog: c.prog, seq: c.seq, creado: c.creado });
    return { n: c.n, col: c.col, v: V, t: c.t, d: d, src: c.src };
  }
  function subir(id) {
    if (!cloud()) return;
    clearTimeout(timers[id]);
    timers[id] = setTimeout(function () {
      var c = get(id), cl = cloud(); if (!c || !cl) return;
      var doc = paraNube(c);
      if (doc.d.length >= 300000) { c.soloCelu = 1; wr('nwc:c:' + id, c); emit('cuaderno:grande', { id: id }); return; }
      cl.put(id, doc).then(function () { c.nube = c.t; wr('nwc:c:' + id, c); }).catch(function () {});
    }, 2000);
  }
  function deNube(id, r) {
    var d = {}; try { d = JSON.parse(r.d || '{}'); } catch (e) {}
    return asignarIds({ id: id, v: r.v || V, n: r.n, col: r.col, src: r.src, t: r.t, nube: r.t, lang: d.lang || { f: 'es', b: 'es' }, titulo: d.titulo || '', temas: d.temas || [], prog: d.prog || { lec: {}, k: {} }, seq: d.seq || 0, creado: d.creado || r.t });
  }
  /* Una lectura por sesión: junta lo de la nube con lo del celu (gana el más nuevo) */
  function sync(forzar) {
    var cl = cloud(), u = me();
    if (!cl || !u) return Promise.resolve(false);
    if (synced && !forzar) return Promise.resolve(false);
    if (syncing) return syncing;
    var own = rd('nwc:own', null);
    if (own && own !== u.uid) { /* otra cuenta en este celu: sus cuadernos no se mezclan */
      idx().forEach(function (x) { try { L.removeItem('nwc:c:' + x.id); } catch (e) {} }); setIdx([]); wr('nwc:act', 'a1'); CACHE = {};
    }
    wr('nwc:own', u.uid);
    syncing = cl.list().then(function (rem) {
      synced = true; syncing = null;
      var pend = rd('nwc:del', []);
      pend.forEach(function (id) { cl.del(id).catch(function () {}); }); wr('nwc:del', []);
      var R = {}; (rem || []).forEach(function (r) { if (pend.indexOf(r.id) < 0) R[r.id] = r; });
      var cambio = false;
      idx().forEach(function (x) {
        var c = get(x.id), r = R[x.id];
        if (!r) { if (c && c.nube) { delete CACHE[x.id]; try { L.removeItem('nwc:c:' + x.id); } catch (e) {} setIdx(idx().filter(function (y) { return y.id !== x.id; })); cambio = true; } else if (c) subir(x.id); return; }
        if (!c || r.t > c.t) { var n = deNube(x.id, r); CACHE[x.id] = n; wr('nwc:c:' + x.id, n); cambio = true; }
        else if (c.t > (c.nube || 0)) subir(x.id);
        delete R[x.id];
      });
      Object.keys(R).forEach(function (id) { var n = deNube(id, R[id]); CACHE[id] = n; wr('nwc:c:' + id, n); var a = idx(); a.push(resumen(n)); setIdx(a); cambio = true; });
      if (cambio) { setIdx(idx().map(function (x) { var c = get(x.id); return c ? resumen(c) : x; })); emit('cuaderno:sync', {}); }
      return cambio;
    }).catch(function () { syncing = null; return false; });
    return syncing;
  }

  window.NW_CUAD = { MAX: MAX, COLS: COLS, list: list, get: get, active: active, setActive: setActive, libre: libre, nuevo: nuevo, sumar: sumar, guardar: guardar, borrar: borrar,
    lecciones: lecciones, stats: stats, dominadas: dominadas, marcarLeccion: marcarLeccion, sync: sync, asignarIds: asignarIds };
})();
