/* Mi Luciérnaga · Etapa G (entrega 2) · Datos de las Arenas.  window.NW_ARENA
   - Lo propio (trofeos, hechizos, builds, cofres, récord del Canto) va en localStorage «a1:nw:arena»
     (prefijo a1: → viaja a la nube dentro de saves, como el resto del progreso).
   - Con cuenta y si la persona entra a la liga: arena/{uid} = «foto» pública de su luciérnaga (look + build que defiende + trofeos).
   - Rivales: 1 consulta por día (hasta 16 luciérnagas cerca de tus trofeos) + amigas y amigos (hasta 8), guardados en caché.
   - Avisos al defensor: arena/{rival}/ev/e_{yo}_{AAAAMMDD}_{0-9} (máximo 10 por día y por rival).
   - H1 (13/12/2026): los hechizos no se compran. Se empieza con Rayo, Burbuja, Abrazo y Cometa; el resto sale en la CAJA DEL DÍA
     (gratis, una por día, seguro a las 9), en los cofres (misma tabla, hechizo al 6 %) y subiendo de nivel en la Copa.
   - Premios en PUNTOS DE BATALLA (st.pb, etapa 3 · 10/12/2026), con tope de 60 por día; se gastan solo en la Arena. Los ◆ quedan para la Tienda y los regalos. Trofeos: 3 veces por día contra la misma luciérnaga. Defender nunca resta. */
(function () {
  'use strict';
  var K = 'a1:nw:arena', TOPE = 60, COF_N = 3, COF_DIA = 5, VS_DIA = 3, GG_DIA = 3, GGR_DIA = 5, REFRESCOS = 2;
  var LIGAS = [[0, 'Chispa', '#FFE14D'], [200, 'Farol', '#FFCB3D'], [500, 'Linterna', '#FF8A5B'], [900, 'Luna', '#DDE6FF'], [1400, 'Estrella', '#6CCBFF'], [2000, 'Aurora', '#6FE3C1'], [2800, 'Constelación', '#B48BFF']];
  /* H1 (13/12/2026): se empieza con 3 hechizos + Cometa; los demás salen en la caja del día, en cofres y subiendo de nivel en la Copa.
     Quien ya tenía hechizos los conserva todos (también los comprados). */
  var INICIO = ['rayo', 'burbuja', 'abrazo', 'cometa'];
  var RESPALDO = [['confeti', 'Tormenta de confeti', 2], ['abrazo', 'Abrazo de luz', 2], ['rayo', 'Rayo del cielo', 3], ['oleada', 'Ola devastadora', 3], ['hongo', 'Hongo gigante', 3], ['hielo', 'Ráfaga de hielo', 4], ['fuego', 'Ráfaga de fuego', 4], ['avispitas', 'Enjambre real', 7], ['celestial', 'Lanza celestial', 7], ['estrellas', 'Lluvia de estrellas · Danza celestial', 8], ['tornado', 'Tornado de alas', 5], ['risa', 'Polvo de risa', 5], ['siesta', 'Canción de cuna', 5], ['clones', 'Clones de luz', 5], ['espejo', 'Espejo de luna', 6], ['sapo', '¡Sapo!', 6], ['cometa', 'Cometa', 6, 'u'], ['luna', 'Luna llena', 6, 'u'], ['fenix', 'Renacer de Fénix', 7, 'u'], ['dragon', 'Dragón de papel', 7, 'u']];
  /* luciérnagas de práctica (no son personas): siempre están, sin trofeos */
  var BOTS = [
    { k: 'p1', ln: 'Titila', av: 'cap||vela||buzo', lv: 2, b: ['confeti', 'abrazo', 'rayo', 'hongo'], u: 'cometa' },
    { k: 'p2', ln: 'Brasita', av: 'horns||brasa||dragon~dr', lv: 7, b: ['fuego', 'avispitas', 'tornado', 'burbuja'], u: 'dragon' },
    { k: 'p3', ln: 'Escarchita', av: 'ice||luna||nordico~cr', lv: 9, b: ['hielo', 'siesta', 'espejo', 'abrazo'], u: 'luna' },
    { k: 'p4', ln: 'Nebulita', av: 'stars||nebulosa||galactica~ec', lv: 12, b: ['rayo', 'sapo', 'clones', 'estrellas'], u: 'cometa' }
  ];
  var st = null, tPub = 0, tFlush = 0, lastEv = 0, ocupado = {};

  function hech() {
    var L = [];
    try { L = (window.NW_CAT && NW_CAT.byType('h')) || []; } catch (e) {}
    if (L.length) return L.map(function (x) { return { id: x.id, n: x.n, q: x.q, def: !!x.def }; });
    return RESPALDO.map(function (x) { return { id: x[0], n: x[1], q: x[2], def: x[3] === 'u' }; });
  }
  function hx(id) { var L = hech(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hoy() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function int(v, a, b) { v = Math.round(+v || 0); return clamp(v, a, b); }
  function clip(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) : s; }
  function first(s) { return String(s || '').trim().split(/\s+/)[0] || ''; }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function A() { return window.NWACC && NWACC.arena ? NWACC.arena : null; }
  function cuenta() { var a = A(); return !!(a && a.ok()); }

  function base() {
    return { v: 1, tr: 0, mx: 0, w: 0, l: 0, dw: 0, h: INICIO.reduce(function (o, k) { o[k] = 1; return o; }, {}),
      b: [{ s: ['rayo', 'burbuja', 'abrazo'], u: 'cometa' }, { s: ['rayo', 'burbuja', 'abrazo'], u: 'cometa' }, { s: ['rayo', 'burbuja', 'abrazo'], u: 'cometa' }],
      sel: 0, def: 0, cof: 0, cofd: { d: '', n: 0 }, pay: { d: '', n: 0 }, vs: { d: '', m: {} }, evn: { d: '', m: {} }, gg: { d: '', n: 0 }, ggr: { d: '', n: 0 },
      feed: [], evd: [], out: [], liga: 0, rv: { d: '', n: 0, l: [], fr: [] }, pubh: '', canto: 0, visto: 0, poc: 5, pb: 0, cs: {}, csd: { d: '', ok: 0 }, caja: { d: '', n: 0, sin: 0, r: null } };
  }
  function cargar() {
    if (st) return st;
    var o = null; try { o = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    var b = base(); st = o && typeof o === 'object' ? o : b;
    for (var k in b) if (!(k in st)) st[k] = b[k];
    sanear(); return st;
  }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  /* ---------- puntos de batalla (etapa 3): la moneda de la Arena ----------
     Viven en st.pb (se guardan en la nube con la partida, como los ◆). Se ganan solo en la Arena y se
     gastan solo en la Arena. st.pbh = total ganado (para Desafíos). */
  function pbGet() { cargar(); return Math.max(0, Math.floor(+st.pb || 0)); }
  function pbAdd(n, why) { cargar(); n = Math.max(0, Math.round(+n || 0)); if (!n) return 0; st.pb = pbGet() + n; st.pbh = (+st.pbh || 0) + n; guardar(); emit('arena:pb', { n: n, why: why || '', saldo: st.pb }); return n; }
  function pbSpend(n) { cargar(); n = Math.max(0, Math.round(+n || 0)); if (pbGet() < n) return false; st.pb = pbGet() - n; guardar(); emit('arena:pb', { n: -n, saldo: st.pb }); return true; }
  /* bono de bienvenida, una sola vez: 50 + 1 por cada 4 trofeos + 15 por nivel de Copa (desde el 2), máximo 500.
     Nadie pierde nada: los ◆, hechizos, pociones y cofres se quedan. */
  function bono() {
    cargar(); if (st.pbb) return st.pbb;
    var lv = 1; try { lv = Math.max(1, +(JSON.parse(localStorage.getItem('a1:nw:torneo') || '{}') || {}).lv || 1); } catch (e) {}
    var tr = Math.max(0, +st.mx || +st.tr || 0), ptr = Math.floor(tr / 4), plv = 15 * (lv - 1), n = Math.min(500, 50 + ptr + plv);
    st.pbb = { n: n, base: 50, tr: tr, ptr: ptr, lv: lv, plv: plv, visto: 0, t: Date.now() };
    st.pb = pbGet() + n; guardar(); emit('arena:pb', { n: n, why: 'Bono de bienvenida', saldo: st.pb });
    return st.pbb;
  }
  function bonoVisto() { cargar(); if (st.pbb) { st.pbb.visto = 1; guardar(); } return true; }
  function dia(o) { var d = hoy(); if (o.d !== d) { o.d = d; if ('n' in o) o.n = 0; if ('m' in o) o.m = {}; } return o; }
  /* que ninguna build use hechizos que no tiene */
  function sanear() {
    var REN = { campana: 'martillo', chispa: 'fantasma', iman: 'celestial', girasol: 'latigo', pasoluz: 'espada', hojas: 'solar', farol: 'agujero', burbuja: 'oleada', urraca: 'bombas' };   /* g65 · Paso de luciérnaga → Espada sagrada */   /* g58 · poderes reemplazados: quien los tenía se queda con el nuevo */
    Object.keys(REN).forEach(function (k) { if (st.h && st.h[k]) { st.h[REN[k]] = st.h[k]; delete st.h[k]; } (Array.isArray(st.b) ? st.b : []).forEach(function (b) { if (b && Array.isArray(b.s)) b.s = b.s.map(function (x) { return REN[x] || x; }); }); });
    var tiene = st.h, hs = Object.keys(tiene).filter(function (k) { var x = hx(k); return x && !x.def; }), us = Object.keys(tiene).filter(function (k) { var x = hx(k); return x && x.def; });
    if (!us.length) { st.h.cometa = 1; us = ['cometa']; }
    st.b = (Array.isArray(st.b) ? st.b : []).slice(0, 3);
    while (st.b.length < 3) st.b.push({ s: hs.slice(0, 4), u: us[0] });
    st.b.forEach(function (b) {
      var s = (Array.isArray(b.s) ? b.s : []).filter(function (k, i, a) { return tiene[k] && hx(k) && !hx(k).def && a.indexOf(k) === i; });
      hs.forEach(function (k) { if (s.length < 4 && s.indexOf(k) < 0) s.push(k); });
      b.s = s.slice(0, 4); if (!tiene[b.u] || !hx(b.u) || !hx(b.u).def) b.u = us[0];
    });
    st.sel = int(st.sel, 0, 2); st.def = int(st.def, 0, 2);
  }
  function liga(tr) {
    var i = 0; for (var j = 0; j < LIGAS.length; j++) if (tr >= LIGAS[j][0]) i = j;
    var a = LIGAS[i][0], b = LIGAS[i + 1] ? LIGAS[i + 1][0] : null;
    return { i: i, n: LIGAS[i][1], c: LIGAS[i][2], min: a, max: b, sig: b != null ? LIGAS[i + 1][1] : '', p: b != null ? (tr - a) / (b - a) : 1 };
  }
  function trGana(a, b) { return int(20 + (b - a) / 20, 8, 32); }
  function trPierde(a, b) { return int(10 + (a - b) / 40, 4, 16); }

  /* ---------- mi luciérnaga ---------- */
  function miAv() {
    var b = {}; try { b = NW_SOCIAL.base().av || {}; } catch (e) {}
    var av = (b.i || '') + '|' + (b.f || '') + '|' + (b.b || '') + '|' + (b.k || '') + '|' + (b.r || '') + (b.w ? '~' + b.w : '');
    if (av.length > 60) av = av.replace(/~[^|]*$/, '');
    return av;
  }
  function miLn() { var n = ''; try { n = JSON.parse(localStorage.getItem('a1:v80:name') || '""'); } catch (e) {} return clip(String(n || '').trim() || 'Tu luciérnaga', 20); }
  function miLv() { try { return int(window.NW_LV ? NW_LV().lv : 1, 1, 99); } catch (e) { return 1; } }
  function yo() {
    cargar(); var a = A(), me = a && a.ok() ? a.me() : null;
    return { ln: miLn(), av: miAv(), lv: miLv(), tr: st.tr, mx: st.mx, w: st.w, l: st.l, dw: st.dw, liga: liga(st.tr), name: me ? first(me.name) : '', cuenta: !!me };
  }

  /* ---------- rivales ---------- */
  function sanoDoc(x) {
    if (!x || typeof x !== 'object') return null;
    var b = Array.isArray(x.b) ? x.b.filter(function (k) { var h = hx(k); return h && !h.def; }).slice(0, 4) : [];
    var u = hx(x.u) && hx(x.u).def ? x.u : 'cometa';
    if (!b.length) b = ['rayo', 'hongo', 'confeti', 'abrazo'];
    return { uid: String(x.uid || ''), name: clip(x.name, 30), ln: clip(x.ln || 'Luciérnaga', 20), av: clip(x.av || '', 60), lv: int(x.lv, 1, 99), b: b, u: u, tr: int(x.tr, 0, 100000), tz: typeof x.tz === 'string' ? clip(x.tz, 120) : '' };
  }
  function rivalDe(x, tipo) {
    var vs = dia(st.vs).m[x.uid] || 0, cuentan = tipo === 'liga' && vs < VS_DIA;
    return { key: 'u:' + x.uid, uid: x.uid, tipo: tipo, ln: x.ln, p: first(x.name), lv: x.lv, tr: x.tr, b: x.b, u: x.u, av: x.av,
      gana: cuentan ? trGana(st.tr, x.tr) : 0, pierde: cuentan ? trPierde(st.tr, x.tr) : 0, vs: vs };
  }
  function bots() {
    var tr = st.tr;
    return BOTS.map(function (b, i) { return { key: 'p:' + b.k, uid: '', tipo: 'practica', ln: b.ln, p: '', lv: b.lv, tr: Math.max(0, tr - 60 + i * 40), b: b.b, u: b.u, av: b.av, gana: 0, pierde: 0 }; });
  }
  function rivales(forzar) {
    cargar(); var a = A();
    var fin = function () {
      var me = a && a.ok() ? a.me().uid : '', amigos = st.rv.fr.filter(function (x) { return x.uid !== me; }), au = {};
      amigos.forEach(function (x) { au[x.uid] = 1; });
      var lg = st.rv.l.filter(function (x) { return x.uid !== me && !au[x.uid]; }).sort(function (x, y) { return Math.abs(x.tr - st.tr) - Math.abs(y.tr - st.tr); });
      return { cuenta: cuenta(), liga: !!st.liga, refrescos: Math.max(0, REFRESCOS - (st.rv.d === hoy() ? st.rv.n : 0)),
        grupos: [{ k: 'liga', t: 'Tu liga', l: lg.map(function (x) { return rivalDe(x, 'liga'); }) },
          { k: 'amigo', t: 'Entrenar con tus amigos', l: amigos.map(function (x) { return rivalDe(x, 'amigo'); }) },
          { k: 'practica', t: 'Luciérnagas de práctica', l: bots() }] };
    };
    if (!cuenta() || !st.liga) return Promise.resolve(fin());
    var d = hoy();
    if (st.rv.d === d && !forzar) return Promise.resolve(fin());
    if (forzar && st.rv.d === d && st.rv.n >= REFRESCOS) return Promise.resolve(fin());
    var amigos = a.friends().slice(0, 8).map(function (f) { return f.uid; });
    /* al refrescar, se busca un poco más arriba o más abajo para traer otras */
    var corr = forzar ? (st.rv.n % 2 ? -120 : 120) * (st.rv.n + 1) : 0;
    return Promise.all([a.list(Math.max(0, st.tr + corr), 8), st.rv.d === d && forzar ? Promise.resolve(null) : (amigos.length ? a.many(amigos) : Promise.resolve([]))]).then(function (r) {
      var n = st.rv.d === d ? st.rv.n + (forzar ? 1 : 0) : 0;
      st.rv = { d: d, n: n, l: (r[0] || []).map(sanoDoc).filter(Boolean), fr: r[1] ? r[1].map(sanoDoc).filter(Boolean) : st.rv.fr };
      guardar(); return fin();
    }, function () { return fin(); });
  }
  function buscar(key) {
    if (!key) return null;
    if (key.indexOf('p:') === 0) { var k = key.slice(2); return bots().filter(function (b) { return b.key === key; })[0] || null; }
    var uid = key.slice(2), x = st.rv.l.concat(st.rv.fr).filter(function (y) { return y.uid === uid; })[0];
    if (!x) return null;
    var esAmigo = st.rv.fr.some(function (y) { return y.uid === uid; });
    return rivalDe(x, esAmigo ? 'amigo' : 'liga');
  }

  /* ---------- publicar mi foto ---------- */
  function docMio() {
    var a = A(), me = a && a.ok() ? a.me() : null; if (!me) return null;
    var b = st.b[st.def];
    var d = { name: me.name, ln: miLn(), av: miAv(), lv: miLv(), b: b.s.slice(0, 4), u: b.u, tr: int(st.tr, 0, 100000), w: int(st.w, 0, 1000000), t: Date.now() };
    try { if (window.NW_TORNEO) { var tz = NW_TORNEO.codigo(); if (tz && tz.length <= 120) d.tz = tz; } } catch (e) {}
    try { if (window.NW_TORNEO && NW_TORNEO.hojasPub && !(st.sinTH && Date.now() - st.sinTH < 864e5)) d.th = int(NW_TORNEO.hojasPub(), 0, 100000); } catch (e) {}   /* g48 · hojas del Tocón para las posiciones */
    return d;
  }
  function publicar(forzar) {
    cargar(); if (!cuenta() || !st.liga) return Promise.resolve(false);
    var d = docMio(); if (!d) return Promise.resolve(false);
    var h = JSON.stringify([d.name, d.ln, d.av, d.lv, d.b, d.u, d.tr, d.w, d.tz || '', d.th == null ? -1 : d.th]);
    if (!forzar && h === st.pubh) return Promise.resolve(true);
    return A().put(d).then(function () { st.pubh = h; guardar(); return true; }, function (e) {
      /* g48 · si las reglas de Firestore todavía no aceptan «th», se publica sin las hojas y se reintenta mañana */
      if (d.th != null && e && e.code === 'permission-denied') { st.sinTH = Date.now(); delete d.th; guardar(); return A().put(d).then(function () { st.pubh = ''; guardar(); return true; }, function () { return false; }); }
      return false; });
  }
  function luego() { clearTimeout(tPub); tPub = setTimeout(function () { publicar(false); }, 3000); }

  /* ---------- avisos al defensor ---------- */
  function encolar(r, gano, stake) {
    if (!cuenta() || !st.liga || !r.uid) return;
    st.out.push({ to: r.uid, k: r.tipo === 'liga' ? 'liga' : 'entreno', g: gano ? 'a' : 'd', tr: int(stake, 0, 40), gg: false, d: hoy(), t: Date.now(), n: 0, key: r.key });
    if (st.out.length > 20) st.out = st.out.slice(-20);
    clearTimeout(tFlush); tFlush = setTimeout(enviar, 30000);
  }
  function enviar() {
    clearTimeout(tFlush); cargar();
    if (!cuenta() || !st.out.length || ocupado.env) return Promise.resolve();
    ocupado.env = 1;
    var a = A(), me = a.me(), ln = miLn(), av = miAv(), lista = st.out.slice();
    return Promise.all(lista.map(function (o) {
      var c = dia(st.evn), n = c.m[o.to] || 0;
      if (o.d !== hoy() || n > 9) { o.fuera = 1; return null; }
      c.m[o.to] = n + 1;
      var id = 'e_' + me.uid + '_' + o.d + '_' + n;
      return a.send(o.to, id, { from: me.uid, name: me.name, ln: ln, av: av, g: o.g, tr: o.tr, gg: !!o.gg, t: o.t, d: o.d, k: o.k })
        .then(function () { o.fuera = 1; }, function (e) { o.n++; if (o.n >= 3 || (e && e.code === 'permission-denied')) o.fuera = 1; });
    })).then(function () { st.out = st.out.filter(function (o) { return !o.fuera; }); guardar(); ocupado.env = 0; }, function () { ocupado.env = 0; });
  }
  function eventos() {
    cargar(); if (!cuenta() || !st.liga) return Promise.resolve(st.feed);
    if (Date.now() - lastEv < 120000 || ocupado.ev) return Promise.resolve(st.feed);
    ocupado.ev = 1; lastEv = Date.now();
    var a = A();
    return a.ev().then(function (l) {
      var ids = [], suma = 0, gg = dia(st.ggr);
      (l || []).forEach(function (e) {
        ids.push(e.id);
        if (st.evd.indexOf(e.id) >= 0) return;
        st.evd.push(e.id);
        var gan = 0, h = 0;
        if (e.k === 'liga' && e.g === 'd') { gan = int((+e.tr || 0) / 3, 3, 10); suma += gan; st.dw++; }
        if (e.gg === true && gg.n < GGR_DIA) { gg.n++; h = 1; try { a.hadd(1); } catch (x) {} }
        st.feed.unshift({ n: first(e.name), ln: clip(e.ln, 20), av: clip(e.av, 60), g: e.g === 'd' ? 'd' : 'a', k: e.k === 'entreno' ? 'entreno' : 'liga', gan: gan, h: h, t: +e.t || Date.now() });
      });
      st.evd = st.evd.slice(-80); st.feed = st.feed.slice(0, 12);
      if (suma) { st.tr += suma; st.mx = Math.max(st.mx, st.tr); }
      guardar(); ocupado.ev = 0;
      if (ids.length) a.delEv(ids).catch(function () {});
      if (suma) luego();
      if (ids.length) emit('arena:avisos', { n: ids.length, tr: suma });
      return st.feed;
    }, function () { ocupado.ev = 0; return st.feed; });
  }

  /* ---------- premios ---------- */
  function pagar(n, why) {
    var p = dia(st.pay), dar = Math.max(0, Math.min(n, TOPE - p.n)); if (!dar) return 0;
    p.n += dar; pbAdd(dar, why); /* puntos de batalla: las Arenas muestran su propio premio */
    return dar;
  }
  function resultado(o) {
    cargar(); o = o || {};
    var r = buscar(o.key); if (!r) return { tr: 0, dia: 0 };
    var gano = !!o.gano, res = { tr: 0, dia: 0, tope: false, cofre: false, nota: '', tipo: r.tipo, p: r.p, ln: r.ln };
    if (r.tipo === 'liga') {
      var m = dia(st.vs).m, n = m[r.uid] || 0, stake = trGana(st.tr, r.tr);
      m[r.uid] = n + 1;
      if (n < VS_DIA) res.tr = gano ? stake : -Math.min(st.tr, trPierde(st.tr, r.tr));
      else res.nota = 'Contra la misma luciérnaga, los trofeos cuentan 3 veces por día.';
      st.tr = Math.max(0, st.tr + res.tr); st.mx = Math.max(st.mx, st.tr);
      encolar(r, gano, n < VS_DIA ? stake : 0);
    } else if (r.tipo === 'amigo') encolar(r, gano, 0);
    if (gano) { st.w++; misHoy().gan++; } else st.l++;
    if (o.poc) st.poc = Math.max(0, (st.poc || 0) - int(o.poc, 0, 2));
    res.dia = pagar(gano ? (r.tipo === 'liga' ? 6 : 3) : 1, gano ? 'Ganaste un duelo en las Arenas' : 'Peleaste en las Arenas');
    res.tope = !res.dia;
    if (gano) st.cof = Math.min(COF_N * 3, st.cof + 1);
    res.cof = st.cof; res.cofN = COF_N; res.cofre = st.cof >= COF_N && dia(st.cofd).n < COF_DIA; res.mis = misiones();
    res.trTotal = st.tr; res.liga = liga(st.tr);
    guardar(); if (r.tipo === 'liga') luego();
    emit('arena:duelo', { gano: gano, tipo: r.tipo, tr: res.tr, dia: res.dia });
    return res;
  }
  function gg(key) {
    cargar(); var o = null;
    for (var i = st.out.length - 1; i >= 0; i--) if (st.out[i].key === key) { o = st.out[i]; break; }
    if (!o) return { ok: false };
    o.gg = true; var c = dia(st.gg), h = 0;
    if (c.n < GG_DIA) { c.n++; h = 1; try { A().hadd(1); } catch (e) {} }
    guardar(); return { ok: true, h: h };
  }
  function abrirCofre() {
    cargar(); var c = dia(st.cofd);
    if (st.cof < COF_N) return { no: 'falta', cof: st.cof, de: COF_N };
    if (c.n >= COF_DIA) return { no: 'hoy' };
    st.cof -= COF_N; c.n++;
    return sacarDelCofre();
  }
  /* H1: la Tienda de la Arena ya no vende cofres (se dejan las funciones para versiones viejas de las pantallas) */
  function cofreComprar() { return { no: 'cerrado' }; }
  function cofreTienda() { cargar(); return { p: 0, hoy: 0, de: 0, cerrado: 1, poc: st.poc || 0, pocP: POC_P, saldo: saldo() }; }

  /* ---------- H1 · premios al azar: la caja del día y los cofres usan la misma tabla ----------
     Caja:   atributo 45 · puntos de batalla 22 · poción 12 · dos atributos 7 · hechizo 12 · Definitivo 2 (%).
     Cofre:  atributo 48 · puntos 26 · poción 14 · dos atributos 6 · hechizo 5 · Definitivo 1 (hay varios cofres por día).
     Seguro: si pasan 8 cajas sin hechizo, la novena trae uno sí o sí. La primera caja de la vida también.
     Los hechizos se eligen entre los que faltan, con peso por rareza (lo raro sale menos, nunca es imposible). */
  var TAB_CAJA = [['stat', 45], ['pb', 22], ['poc', 12], ['stat2', 7], ['hech', 12], ['ult', 2]];
  var TAB_COFRE = [['stat', 48], ['pb', 26], ['poc', 14], ['stat2', 6], ['hech', 5], ['ult', 1]];
  var SEGURO = 9, PESO_Q = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2.2, 6: 1, 7: .45 };
  var STATS = { fu: 'Fuerza', ag: 'Agilidad', ra: 'Rapidez', vi: 'Vida' }, SK = ['fu', 'ag', 'ra', 'vi'];
  function sortear(tab) { var tot = 0; tab.forEach(function (x) { tot += x[1]; }); var r = Math.random() * tot; for (var i = 0; i < tab.length; i++) { r -= tab[i][1]; if (r <= 0) return tab[i][0]; } return tab[0][0]; }
  function faltan(def) { return hech().filter(function (x) { return !st.h[x.id] && !!x.def === !!def; }); }
  function elegirHech(def) {
    var L = faltan(def); if (!L.length) return null;
    var tot = 0; L.forEach(function (x) { x.w = PESO_Q[x.q] || 1; tot += x.w; });
    var r = Math.random() * tot; for (var i = 0; i < L.length; i++) { r -= L[i].w; if (r <= 0) return L[i]; } return L[L.length - 1];
  }
  /* atributos de la Copa del Tocón (viven en js/torneo-datos.js; si todavía no cargó, se escribe en su guardado) */
  function sumarStat(k, n) {
    if (window.NW_TORNEO && NW_TORNEO.sumar) return NW_TORNEO.sumar(k, n);
    try { var o = JSON.parse(localStorage.getItem('a1:nw:torneo') || 'null') || { lv: 1, xp: 0, fu: 3, ag: 3, ra: 3, vi: 3 }; o[k] = Math.min(99, (+o[k] || 3) + n); localStorage.setItem('a1:nw:torneo', JSON.stringify(o)); } catch (e) {}
    return true;
  }
  function premioAzar(tab, forzar) {
    /* forzar: 1 = seguro (hechizo o Definitivo, 12 a 2); 'hech' = la primera caja: un hechizo para completar la mano del Duelo */
    var k = forzar === 'hech' ? 'hech' : forzar ? (Math.random() < 12 / 14 ? 'hech' : 'ult') : sortear(tab), r = null;
    if (k === 'hech' || k === 'ult') {
      var x = elegirHech(k === 'ult') || elegirHech(k !== 'ult');
      if (x) { st.h[x.id] = 1; sanear(); r = { t: x.def ? 'ult' : 'hech', id: x.id, n: x.n, q: x.q, def: !!x.def }; }   /* sanear: si la mano tenía un lugar cerrado, se llena */
      else k = 'pb'; /* ya tiene los 50: puntos de batalla */
    }
    if (!r && k === 'stat') { var s = SK[Math.floor(Math.random() * 4)]; sumarStat(s, 1); r = { t: 'stat', s: s, n: '+1 ' + STATS[s], q: 2, v: 1 }; }
    if (!r && k === 'stat2') { var a = SK[Math.floor(Math.random() * 4)], b = SK[Math.floor(Math.random() * 4)]; sumarStat(a, 1); sumarStat(b, 1);
      r = { t: 'stat2', s: a, s2: b, n: a === b ? '+2 ' + STATS[a] : '+1 ' + STATS[a] + ' · +1 ' + STATS[b], q: 6, v: 2 }; }
    if (!r && k === 'poc') { st.poc = (st.poc || 0) + 1; r = { t: 'poc', n: 'Poción de luz', q: 3, v: 1, poc: st.poc }; }
    if (!r) { var v = forzar ? 40 : 15 + Math.floor(Math.random() * 26); pbAdd(v, 'Premio de la Arena'); r = { t: 'pb', n: '+' + v + ' de batalla', q: 4, v: v }; }
    return r;
  }
  function sacarDelCofre() {
    var r = premioAzar(TAB_COFRE, false); r.de = 'cofre';
    guardar(); emit('arena:cofre', r); if (st.liga && (r.t === 'hech' || r.t === 'ult')) luego();
    return r;
  }
  function caja() {
    cargar(); var c = st.caja || (st.caja = { d: '', n: 0, sin: 0, r: null });
    return { hoy: c.d === hoy(), n: c.n || 0, sin: c.sin || 0, quedan: Math.max(1, SEGURO - (c.sin || 0)), de: SEGURO, primera: !c.n, r: c.d === hoy() ? c.r : null, todos: !faltan(false).length && !faltan(true).length };
  }
  function abrirCaja() {
    cargar(); var c = st.caja || (st.caja = { d: '', n: 0, sin: 0, r: null });
    if (c.d === hoy()) return { no: 'hoy', r: c.r };
    var seguro = !c.n || (c.sin || 0) >= SEGURO - 1, r = premioAzar(TAB_CAJA, !c.n ? 'hech' : seguro);
    r.seguro = seguro && (r.t === 'hech' || r.t === 'ult'); r.de = 'caja';
    c.d = hoy(); c.n = (c.n || 0) + 1; c.sin = r.t === 'hech' || r.t === 'ult' ? 0 : (c.sin || 0) + 1; c.r = r;
    guardar(); emit('arena:caja', r); if (st.liga && (r.t === 'hech' || r.t === 'ult' || r.t === 'stat' || r.t === 'stat2')) luego();
    return Object.assign({}, r, { caja: caja() });
  }
  /* El Canto: niveles de la Senda (18), desafío del día y sin fin. o = {pts, nivel, est, gano, des, fin} */
  function silencioso(n, why) { if (!n) return 0; return pbAdd(n, why); }
  function canto(o) {
    cargar(); if (typeof o !== 'object' || !o) o = { pts: o };
    var pts = int(o.pts, 0, 10000000), rec = st.canto, nuevo = pts > rec; if (nuevo) st.canto = pts;
    var r = { rec: rec, nuevo: nuevo, dia: 0, extra: 0, cofre: 0, est: 0 };
    r.dia = pagar(Math.min(10, Math.round(pts / 1500)), 'Jugaste El Canto en las Arenas');
    r.tope = !r.dia && pts >= 750;
    if (o.nivel && o.gano) {
      var k = String(int(o.nivel, 1, 99)), antes = st.cs[k] || 0, est = int(o.est, 1, 3);
      if (est > antes) { st.cs[k] = est; r.extra += silencioso((est - antes) * 4, 'Estrellas en El Canto'); r.est = est - antes; }
      if (!antes && +k % 6 === 0) { st.cof += COF_N; r.cofre = 1; }
    }
    if (o.des && o.gano) { var d = hoy(); if (st.csd.d !== d) { st.csd = { d: d, ok: 1 }; r.extra += silencioso(15, 'Desafío del día de El Canto'); st.cof += 1; r.des = 1; } }
    guardar(); return r;
  }
  function guardarBuilds(o) {
    cargar(); if (!o || !Array.isArray(o.b)) return estado();
    var defAntes = JSON.stringify(st.b[st.def]);
    st.b = o.b; st.sel = o.sel; st.def = o.def; sanear(); guardar();
    if (JSON.stringify(st.b[st.def]) !== defAntes) luego();
    return estado();
  }
  function unirse() { cargar(); if (!cuenta()) return Promise.resolve({ ok: false, no: 'cuenta' }); st.liga = 1; st.rv.d = ''; guardar(); return publicar(true).then(function (ok) { if (!ok) { st.liga = 0; guardar(); } return { ok: ok }; }); }
  function salir() { cargar(); if (!cuenta()) { st.liga = 0; guardar(); return Promise.resolve({ ok: true }); } return A().del().then(function () { st.liga = 0; st.pubh = ''; guardar(); return { ok: true }; }, function () { return { ok: false }; }); }


  /* ---------- Grimorio = tu colección (H1): los hechizos ya no se compran.
     Los precios quedan solo para regalarlos con ◆ desde la Tienda común (js/hechizos-regalo.js). ---------- */
  var PRECIO = { 1: 30, 2: 40, 3: 70, 4: 120, 5: 200, 6: 320, 7: 480 };
  function precio(id) { var x = hx(id); return x ? PRECIO[x.q] || 200 : 0; }
  function comprar() { return { ok: false, no: 'cerrado' }; }
  /* pociones de luz: se usan en el Duelo (2 por duelo como máximo) */
  var POC_P = 25;
  function pocion() {
    cargar(); var bal = saldo();
    if (bal < POC_P || !pbSpend(POC_P)) return { ok: false, falta: Math.max(0, POC_P - bal) };
    st.poc = (st.poc || 0) + 1; guardar(); return { ok: true, poc: st.poc, bal: bal - POC_P };
  }
  function saldo() { return pbGet(); }

  /* ---------- misiones del día (mezclan estudio y Arenas) ---------- */
  var MIS = [
    { k: 'est', n: 'Estudia 10 minutos', d: 'En cualquier juego o lección', de: 10, p: { cofre: 1 } },
    { k: 'gan', n: 'Gana 2 duelos', d: 'Contra quien quieras', de: 2, p: { dia: 20 } },
    { k: 'combo', n: 'Haz un combo de 3', d: 'Encadena 3 hechizos seguidos', de: 3, p: { cofre: 1 } }
  ];
  function misHoy() {
    cargar(); var d = hoy();
    if (!st.mis || st.mis.d !== d) st.mis = { d: d, gan: 0, combo: 0, ok: {} };
    var e = {}; try { e = JSON.parse(localStorage.getItem('a1:nw:arena:est') || '{}') || {}; } catch (x) {}
    st.mis.est = e.d === d ? (+e.n || 0) : 0;
    return st.mis;
  }
  function misiones() {
    var m = misHoy();
    return MIS.map(function (x) { var v = Math.min(x.de, m[x.k] || 0); return { k: x.k, n: x.n, d: x.d, v: v, de: x.de, hecha: v >= x.de, cobrada: !!m.ok[x.k], p: x.p }; });
  }
  function mision(k, n) { var m = misHoy(); if (k === 'gan') m.gan += 1; else if (k === 'combo') m.combo = Math.max(m.combo, +n || 0); guardar(); return misiones(); }
  function reclamar(k) {
    var m = misHoy(), x = MIS.filter(function (y) { return y.k === k; })[0]; if (!x) return { ok: false };
    if (m.ok[k] || (m[k] || 0) < x.de) return { ok: false };
    m.ok[k] = 1; var r = { ok: true };
    if (x.p.cofre) { st.cof += COF_N; st.cofd = dia(st.cofd); r.cofre = 1; }
    if (x.p.dia) { r.dia = pbAdd(x.p.dia, 'Misión de las Arenas'); }
    guardar(); return r;
  }
  function estado() {
    cargar();
    var c = dia(st.cofd), bb = bono();
    return { bono: bb && !bb.visto ? bb : null, pbHoy: dia(st.pay).n, pbTope: TOPE, cuenta: cuenta(), liga: !!st.liga, yo: yo(), b: st.b, sel: st.sel, def: st.def, h: Object.keys(st.h).filter(function (k) { return hx(k); }), hech: hech(),
      cof: { n: st.cof, de: COF_N, listo: st.cof >= COF_N && c.n < COF_DIA, hoyNo: st.cof >= COF_N && c.n >= COF_DIA }, caja: caja(),
      feed: st.feed, canto: st.canto, cs: st.cs, csd: st.csd.d === hoy() ? 1 : 0, poc: st.poc || 0, pocP: POC_P, mis: misiones(), saldo: saldo(), precios: PRECIO, pay: { n: dia(st.pay).n, de: TOPE }, ligas: LIGAS.map(function (l) { return { min: l[0], n: l[1], c: l[2] }; }), visto: st.visto };
  }
  /* al abrir las Arenas: avisos nuevos, mi foto al día y avisos pendientes */
  function abrir() {
    cargar(); st.visto = Date.now(); guardar();
    if (cuenta() && st.liga) { publicar(false); enviar(); }
    return eventos().then(function () { return estado(); });
  }
  function arte(av, mood, giro) { try { return window.NW_ARENA_ART ? NW_ARENA_ART.partes(av, mood, giro) : null; } catch (e) { return null; } }

  window.addEventListener('pagehide', function () { if (st && st.out && st.out.length) enviar(); });
  /* el Torneo regala hechizos al subir de nivel */
  function dar(id) { cargar(); var x = hx(id); if (!x) return false; st.h[id] = 1; sanear(); guardar(); if (st.liga) luego(); return true; }
  window.NW_ARENA = { caja: caja, abrirCaja: abrirCaja, pb: pbGet, pbAdd: pbAdd, pbSpend: pbSpend, bono: bono, bonoVisto: bonoVisto, precio: precio, tiene: function (id) { cargar(); return !!st.h[id]; }, TOPE: TOPE, cofreComprar: cofreComprar, cofreTienda: cofreTienda, dar: dar, pagar: function (n, why) { cargar(); var r = pagar(n, why); guardar(); return r; }, estado: estado, abrir: abrir, rivales: rivales, arte: arte, resultado: resultado, gg: gg, listo: enviar, cofre: abrirCofre, canto: canto, comprar: comprar, pocion: pocion, mision: mision, reclamar: reclamar, misiones: misiones,
    guardar: guardarBuilds, unirse: unirse, salir: salir, publicar: publicar, eventos: eventos, liga: liga, K: K, _st: function () { return cargar(); } };
})();

window.NW_PB = { get: function () { return NW_ARENA.pb(); }, add: function (n, w) { return NW_ARENA.pbAdd(n, w); }, spend: function (n) { return NW_ARENA.pbSpend(n); } };
