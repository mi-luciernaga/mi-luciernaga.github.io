/* Mi Luciérnaga · Etapa G · Copa del Tocón (modo tipo El Bruto).  window.NW_TORNEO
   - Lo propio va en localStorage «a1:nw:torneo» (prefijo a1: → viaja a la nube con el resto del progreso).
   - Lo público: un código corto («tz», ≤ 120 letras) dentro de arena/{uid}, que ya se publica para la liga: 0 escrituras extra.
   - Las peleas se calculan en el celu con una semilla; acá solo se guarda el resultado, la experiencia y los premios.
   - Armas, compañeros y talentos existen solo en este modo. Los hechizos son los del Grimorio (los mismos del Duelo). */
(function () {
  'use strict';
  var K = 'a1:nw:torneo', DIA_XP = 6, DIA_EST = 2, COPA_DIAM = 30;
  /* catálogo (los nombres y dibujos viven en arenas/torneo.js; acá, ids y códigos de 2 letras para el código público) */
  var ARMAS = { espina: 'es', aguijon: 'ag', bellota: 'be', ramita: 'ra', petalo: 'pe', gota: 'go', pluma: 'pl', piedra: 'pi', pinza: 'pz' };
  var MASC = { abeja: 'ab', mariquita: 'ma', hormigas: 'ho', escarabajo: 'ec', avispon: 'av', libelula: 'li', mantis: 'mn', grillo: 'gr' };
  var TAL = { contra: 'co', corteza: 'cr', aire: 'ai', furia: 'fu', hechicera: 'he', lince: 'lx', desarme: 'de', manada: 'mp' };
  var RARAS = { avispon: 1, mantis: 1, aire: 1, manada: 1 };
  var STATS = ['fu', 'ag', 'ra', 'vi'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hoy() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function int(v, a, b) { return clamp(Math.round(+v || 0), a, b); }
  function rj(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  /* azar con semilla: la misma pelea da lo mismo en cualquier celu */
  function hash(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azar(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  var st = null;
  function base() { return { v: 1, lv: 1, xp: 0, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], pet: [], tal: [], pend: null, dia: { d: '', n: 0 }, copa: { d: '', r: 0, out: 0, gano: 0, riv: [] }, copas: 0, w: 0, l: 0, hist: [], riv: { d: '', n: 0 }, visto: 0 }; }
  function cargar() {
    if (st) return st;
    var b = base(), x = rj(K, null);
    st = x && typeof x === 'object' ? x : b;
    Object.keys(b).forEach(function (k) { if (st[k] === undefined) st[k] = b[k]; });
    st.lv = int(st.lv, 1, 50); STATS.forEach(function (k) { st[k] = int(st[k], 1, 99); });
    ['arm', 'pet', 'tal'].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
    st.arm = st.arm.filter(function (k) { return ARMAS[k]; }); st.pet = st.pet.filter(function (k) { return MASC[k]; }); st.tal = st.tal.filter(function (k) { return TAL[k]; });
    return st;
  }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  function dia(o) { var d = hoy(); if (o.d !== d) { o.d = d; o.n = 0; } return o; }
  function necesita(lv) { return 3 + lv * 2; } /* lento a propósito: llegar a 50 lleva meses */
  function estudio() { var e = rj('a1:nw:arena:est', null); return !!(e && e.d === hoy() && (+e.n || 0) >= 10); }
  function tope() { return DIA_XP + (estudio() ? DIA_EST : 0); }

  /* ---------- código público (tz) ---------- */
  function inv(o) { var r = {}; Object.keys(o).forEach(function (k) { r[o[k]] = k; }); return r; }
  var iARM = inv(ARMAS), iMASC = inv(MASC), iTAL = inv(TAL);
  function codigo() {
    cargar();
    return [st.lv, st.fu, st.ag, st.ra, st.vi].join('.') + '|' + st.arm.map(function (k) { return ARMAS[k]; }).join(',') + '|' + st.pet.map(function (k) { return MASC[k]; }).join(',') + '|' + st.tal.map(function (k) { return TAL[k]; }).join(',');
  }
  function leer(tz) {
    if (typeof tz !== 'string' || tz.length > 120) return null;
    var p = tz.split('|'), n = (p[0] || '').split('.').map(Number);
    if (n.length !== 5 || n.some(function (v) { return !isFinite(v); })) return null;
    var dec = function (s, m) { return (s || '').split(',').map(function (c) { return m[c]; }).filter(Boolean); };
    return { lv: int(n[0], 1, 50), fu: int(n[1], 1, 99), ag: int(n[2], 1, 99), ra: int(n[3], 1, 99), vi: int(n[4], 1, 99), arm: dec(p[1], iARM), pet: dec(p[2], iMASC), tal: dec(p[3], iTAL) };
  }
  /* luciérnagas que todavía no jugaron el Torneo: se arman solas (siempre igual para la misma) con tu nivel ±1 */
  function armar(seed, lv) {
    var r = azar(seed), o = { lv: lv, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], pet: [], tal: [] };
    var A = Object.keys(ARMAS), M = Object.keys(MASC).filter(function (k) { return !RARAS[k]; }), T = Object.keys(TAL).filter(function (k) { return !RARAS[k]; });
    for (var i = 1; i < lv; i++) {
      var x = r();
      if (x < .45) { var s = STATS[Math.floor(r() * 4)]; o[s] += 2; o[STATS[Math.floor(r() * 4)]] += 1; }
      else if (x < .7) { var a = A[Math.floor(r() * A.length)]; if (o.arm.indexOf(a) < 0) o.arm.push(a); else o.fu += 2; }
      else if (x < .85) { var m = M[Math.floor(r() * M.length)]; if (o.pet.indexOf(m) < 0 && o.pet.length < 3) o.pet.push(m); else o.vi += 2; }
      else { var t = T[Math.floor(r() * T.length)]; if (o.tal.indexOf(t) < 0) o.tal.push(t); else o.ag += 2; }
    }
    return o;
  }
  function yoFicha() { cargar(); return { lv: st.lv, fu: st.fu, ag: st.ag, ra: st.ra, vi: st.vi, arm: st.arm.slice(), pet: st.pet.slice(), tal: st.tal.slice() }; }

  /* ---------- rivales: los mismos de la liga (sin consultas nuevas) ---------- */
  function pool() {
    var A = window.NW_ARENA; if (!A) return Promise.resolve([]);
    return A.rivales(false).then(function (r) {
      var L = [];
      (r.grupos || []).forEach(function (g) { (g.l || []).forEach(function (x) { L.push(x); }); });
      var raw = A._st ? A._st() : null, tzDe = {};
      if (raw && raw.rv) raw.rv.l.concat(raw.rv.fr || []).forEach(function (d) { if (d && d.tz) tzDe[d.uid] = d.tz; });
      cargar();
      return L.map(function (x) {
        var t = x.uid && tzDe[x.uid] ? leer(tzDe[x.uid]) : null;
        if (!t) { var hs = hash(x.key + ':tz'); t = armar(hs, clamp(st.lv + (hs % 3) - 1, 1, 50)); }
        return { key: x.key, ln: x.ln, p: x.p, av: x.av, b: x.b, u: x.u, tipo: x.tipo, f: t, real: !!(x.uid && tzDe[x.uid]) };
      });
    });
  }
  function rivales(otros) {
    cargar(); var r = dia(st.riv);
    if (otros) { if (r.n >= 2) return pool().then(function () { return { l: [], sinCambios: true }; }); r.n++; guardar(); }
    return pool().then(function (L) {
      var rnd = azar(hash(hoy() + ':' + r.n + ':' + st.lv));
      L.sort(function (a, b) { return Math.abs(a.f.lv - st.lv) - Math.abs(b.f.lv - st.lv) + (rnd() - .5) * 2.2; });
      return { l: L.slice(0, 3), cambios: Math.max(0, 2 - r.n) };
    });
  }

  /* ---------- premios al subir de nivel: 1 de 2 ---------- */
  function hechizosQueFaltan() {
    var A = window.NW_ARENA; if (!A) return [];
    var e = A.estado(), tengo = {}; (e.h || []).forEach(function (k) { tengo[k] = 1; });
    return (e.hech || []).filter(function (h) { return !h.def && !tengo[h.id] && h.q <= 5; }).map(function (h) { return h.id; });
  }
  function opciones() {
    var r = azar(hash(hoy() + ':' + st.lv + ':' + st.xp + ':' + st.w)), out = [], usados = {};
    var faltan = { arma: Object.keys(ARMAS).filter(function (k) { return st.arm.indexOf(k) < 0; }), masc: st.pet.length < 3 ? Object.keys(MASC).filter(function (k) { return st.pet.indexOf(k) < 0; }) : [], tal: Object.keys(TAL).filter(function (k) { return st.tal.indexOf(k) < 0; }), hech: hechizosQueFaltan() };
    var tipos = [['stat', 30], ['arma', faltan.arma.length ? 24 : 0], ['masc', faltan.masc.length ? 18 : 0], ['tal', faltan.tal.length ? 18 : 0], ['hech', faltan.hech.length ? 10 : 0]];
    var pick = function (L) { var R = L.filter(function (k) { return !RARAS[k] || r() < .35; }); R = R.length ? R : L; return R[Math.floor(r() * R.length)]; };
    for (var i = 0; i < 12 && out.length < 2; i++) {
      var tot = tipos.reduce(function (a, t) { return a + t[1]; }, 0), x = r() * tot, t = 'stat';
      for (var j = 0; j < tipos.length; j++) { x -= tipos[j][1]; if (x <= 0) { t = tipos[j][0]; break; } }
      var o = null;
      if (t === 'stat') { var s = STATS[Math.floor(r() * 4)], s2 = STATS[Math.floor(r() * 4)]; o = s === s2 ? { t: 'stat', s: s, n: 3 } : { t: 'stat', s: s, n: 2, s2: s2, n2: 1 }; }
      else if (t === 'arma') o = { t: 'arma', id: pick(faltan.arma) };
      else if (t === 'masc') o = { t: 'masc', id: pick(faltan.masc) };
      else if (t === 'tal') o = { t: 'tal', id: pick(faltan.tal) };
      else o = { t: 'hech', id: faltan.hech[Math.floor(r() * faltan.hech.length)] };
      var k = o.t + ':' + (o.id || o.s);
      if (!usados[k]) { usados[k] = 1; out.push(o); }
    }
    while (out.length < 2) out.push({ t: 'stat', s: STATS[out.length], n: 3 });
    return out;
  }
  function elegir(i) {
    cargar(); var p = st.pend; if (!p || !p[i]) return estado();
    var o = p[i];
    if (o.t === 'stat') { st[o.s] += o.n; if (o.s2) st[o.s2] += o.n2; }
    else if (o.t === 'arma' && st.arm.indexOf(o.id) < 0) st.arm.push(o.id);
    else if (o.t === 'masc' && st.pet.indexOf(o.id) < 0 && st.pet.length < 3) st.pet.push(o.id);
    else if (o.t === 'tal' && st.tal.indexOf(o.id) < 0) st.tal.push(o.id);
    else if (o.t === 'hech' && window.NW_ARENA && NW_ARENA.dar) NW_ARENA.dar(o.id);
    st.pend = null; guardar(); publicar();
    emit('torneo:premio', { t: o.t, id: o.id || o.s });
    return estado();
  }

  /* ---------- resultado de una pelea ---------- */
  function resultado(o) {
    cargar(); o = o || {};
    var gano = !!o.gano, d = dia(st.dia), cuenta = d.n < tope(), res = { xp: 0, sube: false, lv: st.lv, copa: null, diam: 0 };
    if (cuenta) { d.n++; res.xp = gano ? 2 : 1; st.xp += res.xp; }
    if (gano) st.w++; else st.l++;
    st.hist.unshift({ ln: String(o.ln || '').slice(0, 20), g: gano ? 1 : 0, t: Date.now(), c: o.copa ? 1 : 0 }); st.hist = st.hist.slice(0, 8);
    if (st.xp >= necesita(st.lv) && st.lv < 50) { st.xp -= necesita(st.lv); st.lv++; res.sube = true; st.pend = opciones(); }
    res.lv = st.lv;
    if (o.copa) {
      var c = st.copa;
      if (c.d === hoy() && !c.out && !c.gano) {
        if (!gano) c.out = 1;
        else { c.r++; if (c.r >= 3) { c.gano = 1; st.copas++; res.diam = NW_ARENA && NW_ARENA.pagar ? NW_ARENA.pagar(COPA_DIAM, 'Ganaste la Copa del Tocón') : 0; } }
      }
      res.copa = { r: c.r, out: c.out, gano: c.gano };
    }
    guardar(); if (res.sube) publicar();
    emit('torneo:pelea', { gano: gano, xp: res.xp });
    return Object.assign(res, { estado: estado() });
  }

  /* ---------- Copa del día: 8 luciérnagas, 3 rondas ---------- */
  function copa(entrar) {
    cargar(); var c = st.copa;
    if (c.d !== hoy()) { c.d = hoy(); c.r = 0; c.out = 0; c.gano = 0; c.riv = []; c.on = 0; }
    var listo = function () { guardar(); return { r: c.r, out: c.out, gano: c.gano, on: c.on, riv: c.riv }; };
    if (!entrar || c.on) return pool().then(function (L) { if (c.on && !c.riv.length) { c.riv = elegirCopa(L); } return listo(); });
    return pool().then(function (L) { c.on = 1; c.riv = elegirCopa(L); return listo(); });
  }
  function elegirCopa(L) {
    var r = azar(hash('copa:' + hoy())), R = L.slice().sort(function (a, b) { return (Math.abs(a.f.lv - st.lv) - Math.abs(b.f.lv - st.lv)) + (r() - .5) * 3; }).slice(0, 7);
    while (R.length < 7 && L.length) R.push(L[R.length % L.length]);
    return R.map(function (x) { return x.key; });
  }
  function porKey(keys) { return pool().then(function (L) { return keys.map(function (k) { return L.filter(function (x) { return x.key === k; })[0] || null; }); }); }

  /* ---------- publicar (dentro de la foto de la liga) ---------- */
  function publicar() { try { window.NW_ARENA && NW_ARENA.publicar && NW_ARENA.publicar(false); } catch (e) {} }

  function estado() {
    cargar(); var d = dia(st.dia), t = tope();
    return { lv: st.lv, xp: st.xp, need: necesita(st.lv), fu: st.fu, ag: st.ag, ra: st.ra, vi: st.vi, arm: st.arm, pet: st.pet, tal: st.tal, pend: st.pend,
      hoy: { n: d.n, de: t, quedan: Math.max(0, t - d.n), estudio: estudio(), extra: DIA_EST }, copa: { d: st.copa.d === hoy(), r: st.copa.r, out: st.copa.out, gano: st.copa.gano, on: st.copa.d === hoy() ? st.copa.on || 0 : 0 },
      copas: st.copas, w: st.w, l: st.l, hist: st.hist, visto: st.visto, ficha: yoFicha() };
  }
  function visto() { cargar(); st.visto = Date.now(); guardar(); return true; }
  window.NW_TORNEO = { estado: estado, rivales: rivales, resultado: resultado, elegir: elegir, copa: copa, porKey: porKey, codigo: codigo, leer: leer, visto: visto, hash: hash, _st: function () { return cargar(); } };
})();
