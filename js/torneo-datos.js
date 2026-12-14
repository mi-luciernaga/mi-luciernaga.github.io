/* Mi Luciérnaga · Etapa G · Copa del Tocón (modo tipo El Bruto).  window.NW_TORNEO
   - Lo propio va en localStorage «a1:nw:torneo» (prefijo a1: → viaja a la nube con el resto del progreso).
   - Lo público: un código corto («tz», ≤ 120 letras) dentro de arena/{uid}, que ya se publica para la liga: 0 escrituras extra.
   - Las peleas se calculan en el celu con una semilla; acá solo se guarda el resultado, la experiencia y los premios.
   - Armas, compañeros y talentos existen solo en este modo. Los hechizos son los del Grimorio (los mismos del Duelo). */
(function () {
  'use strict';
  var K = 'a1:nw:torneo', DIA_XP = 12,   /* g39b: 12 por ahora (pedido de Pablo para probar; antes 6) */
    DIA_CAMBIOS = 10, DIA_EST = 2, COPA_DIAM = 30;
  /* catálogo (los nombres y dibujos viven en arenas/torneo.js; acá, ids y códigos de 2 letras para el código público) */
  var ARMAS = { espina: 'es', aguijon: 'ag', bellota: 'be', ramita: 'ra', petalo: 'pe', gota: 'go', pluma: 'pl', piedra: 'pi', pinza: 'pz' };
  var MASC = { abeja: 'ab', mariquita: 'ma', hormigas: 'ho', escarabajo: 'ec', avispon: 'av', libelula: 'li', mantis: 'mn', grillo: 'gr', raton: 'rt', arana: 'ar', lagarto: 'lg', escorpion: 'sc', oruga: 'or', dorado: 'do' };   /* g36: 5 nuevos (códigos al final) · g38: escarabajo dorado */
  var TAL = { contra: 'co', corteza: 'cr', aire: 'ai', furia: 'fu', hechicera: 'he', lince: 'lx', desarme: 'de', manada: 'mp', parpadeo: 'pp', manos: 'mu' };   /* g45 · Parpadeo y Manos de urraca (códigos al final) */
  var RARAS = { avispon: 1, mantis: 1, dorado: 1, aire: 1, manada: 1 };
  /* rareza de cada cosa (1 común … 7 mítica): cuanto más rara, menos sale al subir de nivel; nunca es imposible */
  var Q = { espina: 3, aguijon: 4, bellota: 4, ramita: 2, petalo: 3, gota: 3, pluma: 2, piedra: 3, pinza: 5,
    abeja: 3, mariquita: 4, hormigas: 4, escarabajo: 5, avispon: 6, libelula: 5, mantis: 7, grillo: 5, raton: 4, arana: 5, lagarto: 4, escorpion: 6, oruga: 4, dorado: 7,
    contra: 4, corteza: 3, aire: 6, furia: 4, hechicera: 5, lince: 4, desarme: 4, manada: 6, parpadeo: 4, manos: 5 };
  var PESO = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2.2, 6: 1, 7: .45 };
  /* tienda de la Arena (todo con puntos de batalla desde la etapa 3) */
  var TIENDA = { peleas: { p: 25, n: 3, dia: 2 }, revancha: { p: 40, dia: 1 }, otros: { p: 30 } };
  /* H1 · en la Copa los hechizos no se equipan: salen solos, al azar entre TODOS los que tiene la luciérnaga.
     Para que la rival los use, viajan en el código público como 50 bits (9 letras). ORDEN FIJO: no cambiarlo;
     los hechizos nuevos se agregan al final. */
  var HB = ['confeti', 'abrazo', 'rayo', 'burbuja', 'hongo', 'hielo', 'fuego', 'avispitas', 'iman', 'estrellas', 'tornado', 'risa', 'siesta', 'clones', 'espejo', 'sapo',
    'cometa', 'luna', 'fenix', 'dragon', 'chispa', 'petalos', 'rocio', 'polen', 'semilla', 'zarza', 'viento', 'brasas', 'granizo', 'enjambre', 'campana', 'relampago', 'niebla',
    'raices', 'ola', 'musgo', 'farol', 'meteoros', 'vendaval', 'ortigas', 'telarana', 'prisma', 'trueno', 'girasol', 'sombra', 'hada', 'arcoiris', 'cristal', 'aurora', 'arbol',
    'chasquido', 'esponja', 'pasoluz', 'atrapadora', 'urraca',
    'tormenta', 'canon', 'roca', 'muro', 'planta', 'torreta', 'supernova', 'vortice', 'reloj', 'caldero', 'prision', 'hojas', 'pluma'];   /* g46 · poderes nuevos (al final: 68 bits = 12 letras) */   /* g45 · habilidades especiales (al final: 55 bits = 10 letras) */
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function bitsDe(ids) { var on = {}; (ids || []).forEach(function (k) { on[k] = 1; }); var s = ''; for (var i = 0; i < HB.length; i += 6) { var v = 0; for (var j = 0; j < 6; j++) if (on[HB[i + j]]) v |= 1 << j; s += B64[v]; } return s.replace(/A+$/, ''); }
  function deBits(s) { var L = []; String(s || '').split('').forEach(function (ch, i) { var v = B64.indexOf(ch); if (v < 0) return; for (var j = 0; j < 6; j++) if (v & (1 << j) && HB[i * 6 + j]) L.push(HB[i * 6 + j]); }); return L; }
  function misHech() { try { var A = window.NW_ARENA; if (A && A.estado) return (A.estado().h || []).slice(); } catch (e) {} try { var o = JSON.parse(localStorage.getItem('a1:nw:arena') || '{}') || {}; return Object.keys(o.h || {}); } catch (e) { return []; } }
  var STATS = ['fu', 'ag', 'ra', 'vi'];
  /* compañeros con dibujo nuevo (los demás quedan bloqueados hasta que lleguen sus hojas): tortuga = escarabajo, rana = grillo */
  var PET_OK = ['escarabajo', 'grillo', 'abeja', 'raton', 'arana', 'lagarto', 'escorpion', 'oruga', 'mariquita', 'hormigas', 'avispon', 'libelula', 'mantis', 'dorado'];   /* g38: todos tienen dibujo */
  function petOk(k) { return !window.NW_FF2 || PET_OK.indexOf(k) >= 0; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hoy() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function int(v, a, b) { return clamp(Math.round(+v || 0), a, b); }
  function rj(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  /* azar con semilla: la misma pelea da lo mismo en cualquier celu */
  function hash(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azar(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* g39 · la Copa tiene sus PROPIOS hechizos (como las habilidades de El Bruto): se ganan subiendo de nivel en la Copa.
     El Grimorio queda para el Duelo. Reseteo de la Copa para todas (pedido de Pablo, 14/12): V_COPA. */
  var V_COPA = 2;
  var NO_COPA = { cometa: 1, luna: 1, fenix: 1, dragon: 1, aurora: 1, arbol: 1 };   /* los Definitivos no salen en la Copa */
  var INICIO_COPA = ['rayo', 'fuego', 'viento', 'semilla', 'chispa', 'hielo', 'confeti', 'petalos'];
  var QH = { confeti: 2, abrazo: 2, rayo: 3, burbuja: 2, hongo: 4, hielo: 4, fuego: 4, avispitas: 4, iman: 3, estrellas: 5, tornado: 5, risa: 3, siesta: 5, clones: 5, espejo: 4, sapo: 6,
    chispa: 1, petalos: 2, rocio: 1, polen: 2, semilla: 2, zarza: 3, viento: 3, brasas: 3, granizo: 4, enjambre: 3, campana: 3, relampago: 4, niebla: 4, raices: 4, ola: 4, musgo: 4,
    farol: 3, meteoros: 6, vendaval: 5, ortigas: 5, telarana: 5, prisma: 6, trueno: 6, girasol: 6, sombra: 6, hada: 5, arcoiris: 7, cristal: 7,
    chasquido: 2, esponja: 4, pasoluz: 5, atrapadora: 5, urraca: 4,
    tormenta: 6, canon: 6, roca: 5, muro: 5, planta: 5, torreta: 6, supernova: 7, vortice: 6, reloj: 6, caldero: 4, prision: 6, hojas: 4, pluma: 3 };   /* g46 */   /* g45 */
  function qh(id) { try { var A = window.NW_ARENA; if (A && A.estado) { var h = (A.estado().hech || []).filter(function (x) { return x.id === id; })[0]; if (h) return int(h.q, 1, 7); } } catch (e) {} return QH[id] || 3; }
  function hechCopa() { return HB.filter(function (k) { return !NO_COPA[k]; }); }
  var st = null;
  var TY = { agil: 'a', fuerte: 'f', maga: 'm', domadora: 'd', guardiana: 'g', sanadora: 's' }, iTY = { a: 'agil', f: 'fuerte', m: 'maga', d: 'domadora', g: 'guardiana', s: 'sanadora' };   /* g42 · tipos de luciérnaga */
  function base() { return { v: V_COPA, hs: [], ty: '', tyT: 0, lv: 1, xp: 0, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], pet: [], tal: [], pend: null, dia: { d: '', n: 0 }, copa: { d: '', r: 0, out: 0, gano: 0, riv: [] }, copas: 0, w: 0, l: 0, hist: [], riv: { d: '', n: 0 }, visto: 0 }; }
  function cargar() {
    if (st) return st;
    var b = base(), x = rj(K, null);
    if (x && typeof x === 'object' && x.v !== V_COPA) { b.dia = x.dia || b.dia; b.riv = x.riv || b.riv; b.reset = 1; x = null; }   /* g39 · reseteo (una vez) */
    st = x && typeof x === 'object' ? x : b;
    if (!Array.isArray(st.hs)) st.hs = [];
    st.hs = st.hs.filter(function (k) { return HB.indexOf(k) >= 0 && !NO_COPA[k]; });
    /* g40 · se empieza con 3 hechizos al azar (y quien tenía menos, se completa hasta 3) */
    if (st.hs.length < 3) { var HC = hechCopa().filter(function (k) { return qh(k) <= 4 && st.hs.indexOf(k) < 0; }); while (st.hs.length < 3 && HC.length) st.hs.push(HC.splice(Math.floor(Math.random() * HC.length), 1)[0]); try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
    Object.keys(b).forEach(function (k) { if (st[k] === undefined) st[k] = b[k]; });
    st.lv = int(st.lv, 1, 50); STATS.forEach(function (k) { st[k] = int(st[k], 1, 99); });
    st.xp = int(st.xp, 0, 9999); if (st.xp >= necesita(st.lv)) st.xp = necesita(st.lv) - 1;
    ['arm', 'pet', 'tal'].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
    st.arm = st.arm.filter(function (k) { return ARMAS[k]; }); st.pet = st.pet.filter(function (k) { return MASC[k]; }); st.tal = st.tal.filter(function (k) { return TAL[k]; });
    return st;
  }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  function dia(o) { var d = hoy(); if (o.d !== d) { o.d = d; o.n = 0; o.c = 0; o.rv = 0; } return o; }
  /* niveles 1 a 3: se suben ganando 3 peleas cada uno (las derrotas no cuentan).
     Desde el 4: experiencia como en El Bruto (ganar 2, perder 1) y cada nivel pide más: llegar a 50 lleva meses */
  function porVictorias(lv) { return lv <= 3; }
  function necesita(lv) { return porVictorias(lv) ? 3 : 5 + lv * 2; }
  function estudio() { var e = rj('a1:nw:arena:est', null); return !!(e && e.d === hoy() && (+e.n || 0) >= 10); }
  function tope() { var d = dia(st.dia); return DIA_XP + (estudio() ? DIA_EST : 0) + TIENDA.peleas.n * (d.c || 0); }

  /* ---------- código público (tz) ---------- */
  function inv(o) { var r = {}; Object.keys(o).forEach(function (k) { r[o[k]] = k; }); return r; }
  var iARM = inv(ARMAS), iMASC = inv(MASC), iTAL = inv(TAL);
  function codigo() {
    cargar();
    return [st.lv, st.fu, st.ag, st.ra, st.vi].join('.') + '|' + st.arm.map(function (k) { return ARMAS[k]; }).join(',') + '|' + st.pet.map(function (k) { return MASC[k]; }).join(',') + '|' + st.tal.map(function (k) { return TAL[k]; }).join(',') + '|' + bitsDe(st.hs) + '|' + (TY[st.ty] || '');   /* g39: los hechizos de la Copa */
  }
  function leer(tz) {
    if (typeof tz !== 'string' || tz.length > 120) return null;
    var p = tz.split('|'), n = (p[0] || '').split('.').map(Number);
    if (n.length !== 5 || n.some(function (v) { return !isFinite(v); })) return null;
    var dec = function (s, m) { return (s || '').split(',').map(function (c) { return m[c]; }).filter(Boolean); };
    return { lv: int(n[0], 1, 50), fu: int(n[1], 1, 99), ag: int(n[2], 1, 99), ra: int(n[3], 1, 99), vi: int(n[4], 1, 99), arm: dec(p[1], iARM), pet: dec(p[2], iMASC), tal: dec(p[3], iTAL), h: p.length > 4 ? deBits(p[4]) : null, ty: iTY[p[5]] || '' };
  }
  /* luciérnagas que todavía no jugaron el Torneo: se arman solas (siempre igual para la misma) con tu nivel ±1 */
  function armar(seed, lv) {
    var r = azar(seed), o = { lv: lv, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], pet: [], tal: [] };
    var A = Object.keys(ARMAS), M = Object.keys(MASC).filter(function (k) { return !RARAS[k] && petOk(k); }), T = Object.keys(TAL).filter(function (k) { return !RARAS[k]; });
    for (var i = 1; i < lv; i++) {
      var x = r();
      if (x < .45) { var s = STATS[Math.floor(r() * 4)]; o[s] += 2; o[STATS[Math.floor(r() * 4)]] += 1; }
      else if (x < .7) { var a = A[Math.floor(r() * A.length)]; if (o.arm.indexOf(a) < 0) o.arm.push(a); else o.fu += 2; }
      else if (x < .85) { var m = M[Math.floor(r() * M.length)]; if (o.pet.indexOf(m) < 0 && o.pet.length < 3) o.pet.push(m); else o.vi += 2; }
      else { var t = T[Math.floor(r() * T.length)]; if (o.tal.indexOf(t) < 0) o.tal.push(t); else o.ag += 2; }
    }
    /* g39 · como una luciérnaga de verdad: compañero desde el nivel 2 y hechizos de la Copa según su nivel */
    if (lv >= 2 && !o.pet.length && M.length) o.pet.push(M[Math.floor(r() * M.length)]);
    o.ty = ['agil', 'fuerte', 'maga', 'domadora', 'guardiana', 'sanadora'][Math.floor(r() * 6)];   /* g42 */
    var H = hechCopa(), nh = Math.min(14, 3 + (lv >= 5) + Math.floor(Math.max(0, lv - 5) / 3));   /* g40 */ o.h = [];
    while (o.h.length < nh) { var hx = H[Math.floor(r() * H.length)]; if (o.h.indexOf(hx) < 0) o.h.push(hx); }
    return o;
  }
  function yoFicha() { cargar(); return { lv: st.lv, fu: st.fu, ag: st.ag, ra: st.ra, vi: st.vi, arm: st.arm.slice(), pet: st.pet.slice(), tal: st.tal.slice(), hs: st.hs.slice(), ty: st.ty || '' }; }

  /* ---------- rivales: los mismos de la liga (sin consultas nuevas) ---------- */
  function pool() {
    var A = window.NW_ARENA; if (!A) return Promise.resolve([]);
    return A.rivales(false).then(function (r) {
      var L = [];
      (r.grupos || []).forEach(function (g) { (g.l || []).forEach(function (x) { L.push(x); }); });
      var raw = A._st ? A._st() : null, tzDe = {};
      if (raw && raw.rv) raw.rv.l.concat(raw.rv.fr || []).forEach(function (d) { if (d && d.tz) tzDe[d.uid] = d.tz; });
      cargar();
      /* g39b · más luciérnagas de práctica para la Copa (no son personas): nivel parecido al tuyo */
      var LOOK = ['cap||vela||buzo', 'horns||brasa||dragon~dr', 'ice||luna||nordico~cr', 'stars||nebulosa||galactica~ec', '', 'cap||luna||nordico', 'horns||vela||galactica~cr', 'stars||brasa||buzo~dr'];
      ['Lumi', 'Farolita', 'Destello', 'Candil', 'Brillito', 'Lucero', 'Centella', 'Rayita', 'Bruma', 'Pabilo', 'Ámbar', 'Cocuyo'].forEach(function (n, i) { L.push({ key: 'bot:' + n, ln: n, p: '', av: LOOK[i % LOOK.length], b: [], u: ['cometa', 'luna', 'dragon', 'fenix'][i % 4], tipo: 'practica' }); });
      return L.map(function (x) {
        var t = x.uid && tzDe[x.uid] ? leer(tzDe[x.uid]) : null;
        if (!t) { var hs = hash(x.key + ':tz'); t = armar(hs, clamp(st.lv + (hs % 3) - 1, 1, 50)); }
        return { key: x.key, ln: x.ln, p: x.p, av: x.av, b: x.b, u: x.u, hs: t.h && t.h.length ? t.h : null, tipo: x.tipo, f: t, real: !!(x.uid && tzDe[x.uid]) };
      });
    });
  }
  function rivales(otros) {
    cargar(); var r = dia(st.riv);
    if (otros) { if (r.n >= DIA_CAMBIOS) return pool().then(function () { return { l: [], sinCambios: true }; }); r.n++; guardar(); }
    return pool().then(function (L) {
      var rnd = azar(hash(hoy() + ':' + r.n + ':' + st.lv));
      L.sort(function (a, b) { return Math.abs(a.f.lv - st.lv) - Math.abs(b.f.lv - st.lv) + (rnd() - .5) * 2.2; });
      return { l: L.slice(0, 3), cambios: Math.max(0, DIA_CAMBIOS - r.n) };
    });
  }

  /* ---------- premios al subir de nivel: 1 de 2 ---------- */
  function hechizosQueFaltan() { return hechCopa().filter(function (k) { return st.hs.indexOf(k) < 0; }).map(function (k) { return { id: k, q: qh(k) }; }); }   /* g39: los de la Copa */
  /* g39 · cofre de compañero al llegar al nivel 2 (todas tienen uno para pelear): sale uno al azar según su rareza */
  function cofrePet(r) { var L = Object.keys(MASC).filter(function (k) { return petOk(k) && st.pet.indexOf(k) < 0; }), tot = 0; L.forEach(function (k) { tot += PESO[Q[k]]; }); var x = r() * tot; for (var i = 0; i < L.length; i++) { x -= PESO[Q[L[i]]]; if (x <= 0) return L[i]; } return L[L.length - 1]; }
  function opciones(otra) {
    /* dos premios al azar entre TODO lo que te falta: mejoras, armas, compañeros, talentos y hechizos.
       Cada cosa pesa según su rareza (lo legendario y lo mítico sale poco, pero puede salir) */
    var r = azar(hash('nivel:' + st.lv + ':' + st.w + ':' + st.l + ':' + hoy() + (otra ? ':otros' : ''))), L = [], antes = {};
    if (otra && st.pend) st.pend.forEach(function (o) { antes[o.t + ':' + (o.id || o.s + (o.s2 || ''))] = 1; });
    if (st.lv === 2 && !st.pet.length) return [{ t: 'cofre', id: cofrePet(r), q: 0 }];   /* g39 · nivel 2: cofre de compañero */
    var falta = st.lv === 5 ? 4 - st.hs.length : 0;   /* g40 · a nivel 5, mínimo 4 hechizos: si le falta, los dos premios son hechizos */
    if (falta > 0) { var HH = hechizosQueFaltan(), o2 = []; while (o2.length < 2 && HH.length) { var tt = 0; HH.forEach(function (h) { tt += PESO[h.q]; }); var y = r() * tt, j = 0; for (; j < HH.length - 1; j++) { y -= PESO[HH[j].q]; if (y <= 0) break; } var hh = HH.splice(j, 1)[0]; if (!antes['hech:' + hh.id]) o2.push({ t: 'hech', id: hh.id, q: hh.q }); } if (o2.length) return o2; }
    STATS.forEach(function (k) { L.push({ o: { t: 'stat', s: k, n: 3 }, w: 7 }); });
    for (var a = 0; a < STATS.length; a++) for (var b = 0; b < STATS.length; b++) if (a !== b) L.push({ o: { t: 'stat', s: STATS[a], n: 2, s2: STATS[b], n2: 1 }, w: 1.6 });
    Object.keys(ARMAS).forEach(function (k) { if (st.arm.indexOf(k) < 0) L.push({ o: { t: 'arma', id: k, q: Q[k] }, w: PESO[Q[k]] * 1.3 }); });
    if (st.pet.length < 3) Object.keys(MASC).forEach(function (k) { if (st.pet.indexOf(k) < 0 && petOk(k)) L.push({ o: { t: 'masc', id: k, q: Q[k] }, w: PESO[Q[k]] * .8 }); });
    Object.keys(TAL).forEach(function (k) { if (st.tal.indexOf(k) < 0) L.push({ o: { t: 'tal', id: k, q: Q[k] }, w: PESO[Q[k]] }); });
    hechizosQueFaltan().forEach(function (h) { L.push({ o: { t: 'hech', id: h.id, q: h.q }, w: PESO[h.q] * .9 }); });   /* g39: hay más poderes que armas */
    var out = [], tom = function () { var tot = 0; L.forEach(function (x) { tot += x.w; }); var x = r() * tot; for (var i = 0; i < L.length; i++) { x -= L[i].w; if (x <= 0) return i; } return L.length - 1; };
    if (otra) L = L.filter(function (x) { return !antes[x.o.t + ':' + (x.o.id || x.o.s + (x.o.s2 || ''))]; });
    while (out.length < 2 && L.length) {
      var i = tom(), o = L[i].o; L.splice(i, 1);
      if (o.t === 'stat') L = L.filter(function (x) { return x.o.t !== 'stat'; }); /* nunca dos mejoras de atributo juntas */
      out.push(o);
    }
    while (out.length < 2) out.push({ t: 'stat', s: STATS[out.length], n: 3 });
    return out;
  }
  function elegir(i) {
    cargar(); var p = st.pend; if (!p || !p[i]) return estado();
    var o = p[i];
    if (o.t === 'stat') { st[o.s] += o.n; if (o.s2) st[o.s2] += o.n2; }
    else if (o.t === 'arma' && st.arm.indexOf(o.id) < 0) st.arm.push(o.id);
    else if ((o.t === 'masc' || o.t === 'cofre') && st.pet.indexOf(o.id) < 0 && st.pet.length < 3) st.pet.push(o.id);
    else if (o.t === 'tal' && st.tal.indexOf(o.id) < 0) st.tal.push(o.id);
    else if (o.t === 'hech' && st.hs.indexOf(o.id) < 0) st.hs.push(o.id);   /* g39: a los hechizos de la Copa */
    st.pend = null; st.pendR = 0; guardar(); publicar();
    emit('torneo:premio', { t: o.t, id: o.id || o.s });
    return estado();
  }

  /* ---------- resultado de una pelea ---------- */
  function resultado(o) {
    cargar(); o = o || {};
    var gano = !!o.gano, d = dia(st.dia), cuenta = d.n < tope(), res = { xp: 0, sube: false, lv: st.lv, copa: null, diam: 0 };
    if (cuenta) { d.n++; res.xp = porVictorias(st.lv) ? (gano ? 1 : 0) : (gano ? 2 : 1); st.xp += res.xp; res.vic = porVictorias(st.lv); }
    if (gano) st.w++; else st.l++;
    st.hist.unshift({ ln: String(o.ln || '').slice(0, 20), g: gano ? 1 : 0, t: Date.now(), c: o.copa ? 1 : 0 }); st.hist = st.hist.slice(0, 8);
    if (st.xp >= necesita(st.lv) && st.lv < 50) { st.xp -= necesita(st.lv); st.lv++; res.sube = true; st.pend = opciones(); st.pendR = 0; }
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

  /* ---------- tienda de la Arena: peleas extra y segunda oportunidad en la Copa ---------- */
  function saldo() { try { return window.NW_ARENA && NW_ARENA.pb ? NW_ARENA.pb() : 0; } catch (e) { return 0; } }
  function cobrar(p) { var bal = saldo(); if (bal < p) return { ok: false, falta: Math.max(0, p - bal) }; if (!(window.NW_ARENA && NW_ARENA.pbSpend && NW_ARENA.pbSpend(p))) return { ok: false, falta: 0 }; return { ok: true, bal: bal - p }; }
  function comprar(que) {
    cargar(); var d = dia(st.dia), x = TIENDA[que]; if (!x) return { ok: false, no: 'nada' };
    if (que === 'peleas') { if ((d.c || 0) >= x.dia) return { ok: false, no: 'hoy' }; var r = cobrar(x.p); if (!r.ok) return r; d.c = (d.c || 0) + 1; guardar(); return Object.assign(r, { estado: estado() }); }
    if (que === 'revancha') {
      var c = st.copa; if (c.d !== hoy() || !c.out || c.gano) return { ok: false, no: 'nada' }; if ((d.rv || 0) >= x.dia) return { ok: false, no: 'hoy' };
      var r2 = cobrar(x.p); if (!r2.ok) return r2; d.rv = 1; c.out = 0; guardar(); return Object.assign(r2, { estado: estado() });
    }
    if (que === 'otros') {
      if (!st.pend) return { ok: false, no: 'nada' }; if (st.pendR || st.pend[0].t === 'cofre') return { ok: false, no: 'ya' };
      var r3 = cobrar(x.p); if (!r3.ok) return r3; st.pend = opciones(true); st.pendR = 1; guardar();
      return Object.assign(r3, { pend: st.pend, estado: estado() });
    }
    return { ok: false };
  }
  /* H1 · la caja del día y los cofres de la Arena suman atributos de la Copa */
  function sumar(k, n) { cargar(); if (STATS.indexOf(k) < 0) return false; st[k] = int(st[k] + (+n || 1), 1, 99); guardar(); publicar(); return true; }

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
      vic: porVictorias(st.lv),
      hoy: { n: d.n, de: t, quedan: Math.max(0, t - d.n), estudio: estudio(), extra: DIA_EST },
      tienda: { peleas: { p: TIENDA.peleas.p, n: TIENDA.peleas.n, hoy: d.c || 0, de: TIENDA.peleas.dia }, revancha: { p: TIENDA.revancha.p, hoy: d.rv || 0, puede: st.copa.d === hoy() && !!st.copa.out && !st.copa.gano }, otros: { p: TIENDA.otros.p, puede: !!st.pend && !st.pendR && st.pend[0].t !== 'cofre', pend: !!st.pend, usado: !!st.pendR }, saldo: saldo() }, copa: { d: st.copa.d === hoy(), r: st.copa.r, out: st.copa.out, gano: st.copa.gano, on: st.copa.d === hoy() ? st.copa.on || 0 : 0 },
      copas: st.copas, w: st.w, l: st.l, hist: st.hist, visto: st.visto, ficha: yoFicha(), hs: st.hs.slice(), reset: st.reset || 0, ty: st.ty || '', tyCambio: !st.ty || Date.now() - (st.tyT || 0) > 7 * 864e5 };
  }
  function visto() { cargar(); st.visto = Date.now(); guardar(); return true; }
  /* g42 · elegir el tipo (la primera vez, o cambiarlo una vez por semana) */
  function elegirTipo(t) { cargar(); if (!iTY[TY[t]]) return { ok: false }; if (st.ty && Date.now() - (st.tyT || 0) < 7 * 864e5) return { ok: false, no: 'semana' }; st.ty = t; st.tyT = Date.now(); guardar(); return { ok: true, estado: estado() }; }
  function resetVisto() { cargar(); delete st.reset; guardar(); return true; }   /* g39 */
  window.NW_TORNEO = { sumar: sumar, bits: bitsDe, deBits: deBits, HB: HB, petOk: petOk, estado: estado, rivales: rivales, resultado: resultado, elegir: elegir, comprar: comprar, copa: copa, porKey: porKey, codigo: codigo, leer: leer, visto: visto, resetVisto: resetVisto, elegirTipo: elegirTipo, hash: hash, _st: function () { return cargar(); } };
})();
