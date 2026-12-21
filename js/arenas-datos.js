/* Mi Luciérnaga · Datos de las Arenas.  window.NW_ARENA  (g105, 20/12/2026: UN SOLO PROGRESO)
   Hasta g104 acá vivía también el Duelo (trofeos, mano, Grimorio, pociones, cofre y misiones aparte). Pablo lo mandó borrar entero:
   confundía tener dos progresos. Ahora todo lo que se juega en las Arenas suma en js/torneo-datos.js (el Tocón) y este archivo guarda
   solo lo compartido:
   - Puntos de batalla (st.pb): la moneda de las Arenas. Se ganan y se gastan solo ahí. Los ◆ son de la Tienda de estudio.
   - La caja del día (gratis, una por día): atributos, puntos, farolitos y hechizos DEL TOCÓN. Hechizo seguro a las 9.
   - La Defensa del Tocón (antes «El Canto»): estrellas por nivel y desafío del día. La experiencia, las llaves y los cofres los da el Tocón.
   - La «foto» pública arena/{uid} (mismas reglas de Firestore de g48: los campos b, u y tr se siguen mandando porque la regla los pide;
     tr ahora lleva las hojas del Tocón, así la consulta trae gente de tu liga).
   Todo va en localStorage «a1:nw:arena» (prefijo a1: → viaja a la nube con el resto del progreso). */
(function () {
  'use strict';
  var K = 'a1:nw:arena', TOPE = 60;
  var RESPALDO = [['confeti', 'Tormenta de confeti', 2], ['abrazo', 'Abrazo de luz', 2], ['rayo', 'Rayo del cielo', 3], ['oleada', 'Ola devastadora', 3], ['hongo', 'Hongo gigante', 3], ['hielo', 'Ráfaga de hielo', 4], ['fuego', 'Ráfaga de fuego', 4], ['avispitas', 'Enjambre real', 7], ['celestial', 'Lanza celestial', 7], ['estrellas', 'Lluvia de estrellas · Danza celestial', 8], ['tornado', 'Tornado de alas', 5], ['risa', 'Polvo de risa', 5], ['siesta', 'Canción de cuna', 5], ['clones', 'Clones de luz', 5], ['espejo', 'Espejo de luna', 6], ['sapo', '¡Sapo!', 6], ['cometa', 'Cometa', 6, 'u'], ['luna', 'Luna llena', 6, 'u'], ['fenix', 'Renacer de Fénix', 7, 'u'], ['dragon', 'Dragón de papel', 7, 'u']];
  var BOTS = [
    { k: 'p1', ln: 'Titila', av: 'cap||vela||buzo', lv: 2, b: ['confeti', 'abrazo', 'rayo', 'hongo'], u: 'cometa' },
    { k: 'p2', ln: 'Brasita', av: 'horns||brasa||dragon~dr', lv: 7, b: ['fuego', 'avispitas', 'tornado', 'burbuja'], u: 'dragon' },
    { k: 'p3', ln: 'Escarchita', av: 'ice||luna||nordico~cr', lv: 9, b: ['hielo', 'siesta', 'espejo', 'abrazo'], u: 'luna' },
    { k: 'p4', ln: 'Nebulita', av: 'stars||nebulosa||galactica~ec', lv: 12, b: ['rayo', 'sapo', 'clones', 'estrellas'], u: 'cometa' }
  ];
  var st = null, tPub = 0;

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
  function TZ() { return window.NW_TORNEO || null; }
  function cuenta() { var a = A(); return !!(a && a.ok()); }

  function base() { return { v: 2, liga: 0, rv: { d: '', l: [], fr: [] }, pubh: '', pb: 0, pay: { d: '', n: 0 }, canto: 0, cs: {}, csd: { d: '', ok: 0 }, caja: { d: '', n: 0, sin: 0, r: null }, visto: 0 }; }
  function cargar() {
    if (st) return st;
    var o = null; try { o = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    var b = base(); st = o && typeof o === 'object' ? o : b;
    for (var k in b) if (!(k in st)) st[k] = b[k];
    return st;
  }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  function dia(o) { var d = hoy(); if (o.d !== d) { o.d = d; if ('n' in o) o.n = 0; } return o; }

  /* ---------- g105 · mudanza (una sola vez): lo que había del Duelo se cambia por cosas del Tocón ----------
     Cada hechizo ganado en el Grimorio = 10 puntos por rareza (tope 600) · pociones de más = lo que costaban (25) · cada 3 victorias del cofre = una caja de madera. */
  var VIEJO = ['h', 'b', 'sel', 'def', 'cof', 'cofd', 'vs', 'evn', 'gg', 'ggr', 'feed', 'evd', 'out', 'mis', 'poc', 'w', 'l', 'dw', 'tr', 'mx'];
  function mudanza() {
    cargar(); if (st.uni || !TZ()) return;
    var h = st.h && typeof st.h === 'object' ? st.h : {}, ini = { rayo: 1, burbuja: 1, oleada: 1, abrazo: 1, cometa: 1 }, n = 0, pb = 0;
    Object.keys(h).forEach(function (k) { if (ini[k]) return; var x = hx(k); n++; pb += 10 * ((x && x.q) || 3); });
    pb = Math.min(600, pb) + 25 * Math.max(0, int(st.poc, 0, 60) - 5);
    var cj = Math.min(9, Math.floor((+st.cof || 0) / 3)), b = Array.isArray(st.b) && st.b[st.def | 0], u = b && b.u;
    if (u && hx(u) && hx(u).def) st.u = u;   /* el Definitivo que cargan tus compañeros en la pelea */
    var jugo = !!((+st.w || 0) + (+st.l || 0) || n);
    if (st.rv) st.rv = { d: '', l: [], fr: [] };
    VIEJO.forEach(function (k) { delete st[k]; });
    if (cj) TZ().darCajas('madera', cj); if (pb) { st.pb = pbGet() + pb; st.pbh = (+st.pbh || 0) + pb; }
    st.uni = { n: n, pb: pb, cj: cj, visto: jugo ? 0 : 1, t: Date.now() }; st.pubh = ''; guardar();
  }

  /* ---------- puntos de batalla ---------- */
  function pbGet() { cargar(); return Math.max(0, Math.floor(+st.pb || 0)); }
  function pbAdd(n, why) { cargar(); n = Math.max(0, Math.round(+n || 0)); if (!n) return 0; st.pb = pbGet() + n; st.pbh = (+st.pbh || 0) + n; guardar(); emit('arena:pb', { n: n, why: why || '', saldo: st.pb }); return n; }
  function pbSpend(n) { cargar(); n = Math.max(0, Math.round(+n || 0)); if (pbGet() < n) return false; st.pb = pbGet() - n; guardar(); emit('arena:pb', { n: -n, saldo: st.pb }); return true; }
  function pagar(n, why) { var p = dia(st.pay), dar = Math.max(0, Math.min(n, TOPE - p.n)); if (!dar) return 0; p.n += dar; pbAdd(dar, why); return dar; }
  /* bono de bienvenida, una sola vez: 50 puntos para estrenar la tienda (sin cartel: g105, menos interrupciones al entrar) */
  function bono() { cargar(); if (st.pbb) return; st.pbb = { n: 50, visto: 1, t: Date.now() }; st.pb = pbGet() + 50; st.pbh = (+st.pbh || 0) + 50; guardar(); }

  /* ---------- tu nombre y tu imagen ---------- */
  function miAv() {
    var b = {}; try { b = NW_SOCIAL.base().av || {}; } catch (e) {}
    var av = (b.i || '') + '|' + (b.f || '') + '|' + (b.b || '') + '|' + (b.k || '') + '|' + (b.r || '') + (b.w ? '~' + b.w : '');
    if (av.length > 60) av = av.replace(/~[^|]*$/, '');
    return av;
  }
  function miLn() { var n = ''; try { n = JSON.parse(localStorage.getItem('a1:v80:name') || '""'); } catch (e) {} return clip(String(n || '').trim() || 'Tu luciérnaga', 20); }
  function miLv() { try { return int(window.NW_LV ? NW_LV().lv : 1, 1, 99); } catch (e) { return 1; } }
  function yo() { var a = A(), me = a && a.ok() ? a.me() : null; return { ln: miLn(), av: miAv(), lv: miLv(), name: me ? first(me.name) : '', cuenta: !!me }; }

  /* ---------- otras personas: 1 consulta por día (hasta 8 de tu liga) + amigas y amigos (hasta 8) ---------- */
  function sanoDoc(x) {
    if (!x || typeof x !== 'object') return null;
    return { uid: String(x.uid || ''), name: clip(x.name, 30), ln: clip(x.ln || 'Luciérnaga', 20), av: clip(x.av || '', 60), lv: int(x.lv, 1, 99), u: hx(x.u) && hx(x.u).def ? x.u : 'cometa', tz: typeof x.tz === 'string' ? clip(x.tz, 120) : '', th: x.th == null ? null : int(x.th, 0, 100000) };
  }
  function rivalDe(x, tipo) { return { key: 'u:' + x.uid, uid: x.uid, tipo: tipo, ln: x.ln, p: first(x.name), lv: x.lv, th: x.th, b: [], u: x.u, av: x.av }; }
  function bots() { return BOTS.map(function (b) { return { key: 'p:' + b.k, uid: '', tipo: 'practica', ln: b.ln, p: '', lv: b.lv, b: b.b, u: b.u, av: b.av }; }); }
  function hojas() { try { return TZ() && TZ().hojasPub ? int(TZ().hojasPub(), 0, 100000) : 0; } catch (e) { return 0; } }
  function rivales() {
    cargar(); var a = A();
    var fin = function () {
      var me = a && a.ok() ? a.me().uid : '', fr = (st.rv.fr || []).filter(function (x) { return x.uid !== me; }), au = {}; fr.forEach(function (x) { au[x.uid] = 1; });
      var lg = (st.rv.l || []).filter(function (x) { return x.uid !== me && !au[x.uid]; });
      return { cuenta: cuenta(), liga: !!st.liga, grupos: [{ k: 'liga', l: lg.map(function (x) { return rivalDe(x, 'liga'); }) }, { k: 'amigo', l: fr.map(function (x) { return rivalDe(x, 'amigo'); }) }, { k: 'practica', l: bots() }] };
    };
    if (!cuenta() || !st.liga || st.rv.d === hoy()) return Promise.resolve(fin());
    var amigos = a.friends().slice(0, 8).map(function (f) { return f.uid; });
    return Promise.all([a.list(hojas(), 8), amigos.length ? a.many(amigos) : Promise.resolve([])]).then(function (r) {
      st.rv = { d: hoy(), l: (r[0] || []).map(sanoDoc).filter(Boolean), fr: (r[1] || []).map(sanoDoc).filter(Boolean) }; guardar(); return fin();
    }, function () { return fin(); });
  }

  /* ---------- publicar mi foto ---------- */
  function docMio() {
    var a = A(), me = a && a.ok() ? a.me() : null; if (!me) return null; var th = hojas(), e = null; try { e = TZ() && TZ().estado(); } catch (x) {}
    var d = { name: me.name, ln: miLn(), av: miAv(), lv: miLv(), b: ['rayo', 'hongo', 'confeti', 'abrazo'], u: st.u || 'cometa', tr: th, w: int(e && e.w, 0, 1000000), t: Date.now() };
    try { var tz = TZ() && TZ().codigo(); if (tz && tz.length <= 120) d.tz = tz; } catch (x) {}
    if (TZ() && !(st.sinTH && Date.now() - st.sinTH < 864e5)) d.th = th;
    if (TZ() && e && !(st.sinCR && Date.now() - st.sinCR < 864e5)) { d.cp = int(e.copas, 0, 100000); d.rm = int(e.rmax, 0, 100000); }   /* g114 · para los rankings de copas y rachas (reglas g114) */
    return d;
  }
  function publicar(forzar) {
    cargar(); if (!cuenta() || !st.liga) return Promise.resolve(false);
    var d = docMio(); if (!d) return Promise.resolve(false);
    var h = JSON.stringify([d.name, d.ln, d.av, d.lv, d.u, d.tr, d.w, d.tz || '', d.th == null ? -1 : d.th, d.cp == null ? -1 : d.cp, d.rm == null ? -1 : d.rm]);
    if (!forzar && h === st.pubh) return Promise.resolve(true);
    return A().put(d).then(function () { st.pubh = h; guardar(); return true; }, function (e) {
      /* si las reglas de Firestore todavía no aceptan «th», se publica sin las hojas y se reintenta mañana */
      /* g114 · si las reglas todavía no aceptan «cp» y «rm» (copas y racha), se publica sin ellas y se reintenta mañana */
      if (d.cp != null && e && e.code === 'permission-denied') { st.sinCR = Date.now(); delete d.cp; delete d.rm; guardar(); return A().put(d).then(function () { st.pubh = ''; guardar(); return true; }, function (e2) {
        if (d.th != null && e2 && e2.code === 'permission-denied') { st.sinTH = Date.now(); delete d.th; guardar(); return A().put(d).then(function () { st.pubh = ''; guardar(); return true; }, function () { return false; }); } return false; }); }
      if (d.th != null && e && e.code === 'permission-denied') { st.sinTH = Date.now(); delete d.th; guardar(); return A().put(d).then(function () { st.pubh = ''; guardar(); return true; }, function () { return false; }); }
      return false; });
  }
  function luego() { clearTimeout(tPub); tPub = setTimeout(function () { publicar(false); }, 3000); }
  function unirse() { cargar(); if (!cuenta()) return Promise.resolve({ ok: false, no: 'cuenta' }); st.liga = 1; st.rv.d = ''; guardar(); return publicar(true).then(function (ok) { if (!ok) { st.liga = 0; guardar(); } return { ok: ok }; }); }
  function salir() { cargar(); if (!cuenta()) { st.liga = 0; guardar(); return Promise.resolve({ ok: true }); } return A().del().then(function () { st.liga = 0; st.pubh = ''; guardar(); return { ok: true }; }, function () { return { ok: false }; }); }

  /* ---------- caja del día: atributo 48 · puntos 24 · farolitos 12 · dos atributos 9 · hechizo 7 (%).
     Si pasan 13 cajas sin hechizo, la 14.ª trae uno sí o sí. La primera de la vida también. ---------- */
  var TAB = [['stat', 48], ['pb', 24], ['far', 12], ['stat2', 9], ['hech', 7]], SEGURO = 14, FAR = 3;   /* g119 · pedido de Pablo: salían demasiados hechizos (lo más fuerte del juego): 14 % → 7 %, seguro cada 14 */
  var STATS = { fu: 'Fuerza', ag: 'Agilidad', ra: 'Rapidez', vi: 'Vida' }, SK = ['fu', 'ag', 'ra', 'vi'];
  function sortear(tab) { var tot = 0; tab.forEach(function (x) { tot += x[1]; }); var r = Math.random() * tot; for (var i = 0; i < tab.length; i++) { r -= tab[i][1]; if (r <= 0) return tab[i][0]; } return tab[0][0]; }
  function uno() { return SK[Math.floor(Math.random() * 4)]; }
  function premioAzar(forzar) {
    var k = forzar ? 'hech' : sortear(TAB), r = null, T = TZ();
    if (k === 'hech') { var id = T && T.hechAzar(); if (id) { var x = hx(id) || { n: id, q: 3 }; r = { t: 'hech', id: id, n: x.n, q: x.q }; } else k = 'pb'; }
    if (!r && k === 'stat') { var s = uno(); T && T.sumar(s, 1); r = { t: 'stat', s: s, n: '+1 ' + STATS[s], q: 2, v: 1 }; }
    if (!r && k === 'stat2') { var a = uno(), b = uno(); if (T) { T.sumar(a, 1); T.sumar(b, 1); } r = { t: 'stat2', s: a, s2: b, n: a === b ? '+2 ' + STATS[a] : '+1 ' + STATS[a] + ' · +1 ' + STATS[b], q: 6, v: 2 }; }
    if (!r && k === 'far') { T && T.darFarol(FAR); r = { t: 'far', n: '+' + FAR + ' farolitos', q: 3, v: FAR }; }
    if (!r) { var v = forzar ? 40 : 15 + Math.floor(Math.random() * 26); pbAdd(v, 'Caja del día'); r = { t: 'pb', n: '+' + v + ' de batalla', q: 4, v: v }; }
    return r;
  }
  function caja() { cargar(); var c = st.caja; return { hoy: c.d === hoy(), n: c.n || 0, sin: c.sin || 0, quedan: Math.max(1, SEGURO - (c.sin || 0)), de: SEGURO, primera: !c.n, r: c.d === hoy() ? c.r : null, todos: !!(TZ() && !TZ().faltanHech()) }; }
  function abrirCaja() {
    cargar(); var c = st.caja; if (c.d === hoy()) return { no: 'hoy', r: c.r };
    var seguro = !c.n || (c.sin || 0) >= SEGURO - 1, r = premioAzar(seguro);
    r.seguro = seguro && r.t === 'hech'; r.de = 'caja';
    c.d = hoy(); c.n = (c.n || 0) + 1; c.sin = r.t === 'hech' ? 0 : (c.sin || 0) + 1; c.r = r;
    guardar(); emit('arena:caja', r); if (st.liga) luego();
    return Object.assign({}, r, { caja: caja() });
  }

  /* ---------- Defensa del Tocón: 18 niveles, desafío del día y sin fin. o = {pts, nivel, est, gano, des, fin}
     Cada nivel nuevo suma experiencia y una llave en el Tocón; los jefes de mundo (6, 12 y 18), una caja. ---------- */
  function canto(o) {
    cargar(); o = o && typeof o === 'object' ? o : { pts: o };
    var pts = int(o.pts, 0, 10000000), r = { rec: st.canto, nuevo: pts > st.canto, dia: 0, extra: 0, est: 0 }; if (r.nuevo) st.canto = pts;
    r.dia = pagar(Math.min(10, Math.round(pts / 1500)), 'Defendiste el Tocón'); r.tope = !r.dia && pts >= 750;
    var nuevoNv = 0, des = 0;
    if (o.nivel && o.gano) { var k = String(int(o.nivel, 1, 99)), antes = st.cs[k] || 0, est = int(o.est, 1, 3); if (est > antes) { st.cs[k] = est; r.extra += pbAdd((est - antes) * 4, 'Estrellas de la Defensa'); r.est = est - antes; } if (!antes) nuevoNv = +k; }
    if (o.des && o.gano && st.csd.d !== hoy()) { st.csd = { d: hoy(), ok: 1 }; r.extra += pbAdd(15, 'Desafío del día de la Defensa'); des = r.des = 1; }
    guardar(); if ((nuevoNv || des) && TZ()) r.tz = TZ().defensa({ nivel: nuevoNv, des: des });
    return r;
  }

  function estado() {
    cargar(); bono(); mudanza();
    return { uni: st.uni && !st.uni.visto ? st.uni : null, pbHoy: dia(st.pay).n, pbTope: TOPE, cuenta: cuenta(), liga: !!st.liga, yo: yo(), u: st.u || 'cometa', hech: hech(), caja: caja(), canto: st.canto, cs: st.cs, csd: st.csd.d === hoy() ? 1 : 0, saldo: pbGet(), visto: st.visto };
  }
  function uniVisto() { cargar(); if (st.uni) { st.uni.visto = 1; guardar(); } return true; }
  function abrir() { cargar(); st.visto = Date.now(); guardar(); regalos(); var e = estado(); if (cuenta() && st.liga) publicar(false); return e; }
  function arte(av, mood, giro) { try { return window.NW_ARENA_ART ? NW_ARENA_ART.partes(av, mood, giro) : null; } catch (e) { return null; } }

  /* ---------- hechizos que llegan de regalo (js/hechizos-regalo.js): van a los hechizos del luchador ---------- */
  function regalos() { if (!TZ() || !Array.isArray(st.reg) || !st.reg.length) return; st.reg.forEach(function (id) { TZ().darHech(id); }); delete st.reg; guardar(); }
  function tiene(id) { cargar(); return !!((TZ() && TZ().tieneHech(id)) || (st.reg || []).indexOf(id) >= 0); }
  function dar(id) { cargar(); if (!hx(id)) return false; if (TZ()) return TZ().darHech(id); st.reg = (st.reg || []).concat(id); guardar(); return true; }

  window.NW_ARENA = { K: K, TOPE: TOPE, hech: hech, estado: estado, abrir: abrir, uniVisto: uniVisto, caja: caja, abrirCaja: abrirCaja, canto: canto, pb: pbGet, pbAdd: pbAdd, pbSpend: pbSpend,
    pagar: function (n, why) { cargar(); var r = pagar(n, why); guardar(); return r; }, rivales: rivales, arte: arte, tiene: tiene, dar: dar, unirse: unirse, salir: salir, publicar: publicar, _st: function () { return cargar(); } };
})();

window.NW_PB = { get: function () { return NW_ARENA.pb(); }, add: function (n, w) { return NW_ARENA.pbAdd(n, w); }, spend: function (n) { return NW_ARENA.pbSpend(n); } };
