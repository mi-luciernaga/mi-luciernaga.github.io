/* Mi Luciérnaga · Etapa D2 · Tu ritmo (motor de dificultad).  window.NW_RITMO
   Un ritmo por persona y por materia (también uno para Alemán A1, que solo se mide: los juegos de A1 no cambian).
   - Ritmo 1 a 5. Sube con 3 aciertos seguidos y baja con un error. Modo tranquilo: sin reloj ni velocidad.
   - Cada tarjeta lleva su dominio en c.prog.k[id] = {n: veces vista, ok: fuerza 0..5, e: errores, t: última vez}
     (es lo mismo que ya guardaba la D1: ok >= 2 = dominada).
   - El ritmo de una materia va en c.prog.r = {lv, run, calm, t}: viaja con la materia a la nube (cuadernos/{uid}/c/..).
   - El de Alemán A1 va en localStorage 'a1:nw:ritmo' (entra en el guardado de siempre: es chiquito).
   Qué cambia con el ritmo (params): cuántas opciones (2–6), qué tan parecidas son las incorrectas, si a veces hay que
   escribir la respuesta (solo en lo que ya dominas), cuándo aparece una pista, el tiempo de la Lluvia y cuántas tarjetas por ronda. */
(function () {
  'use strict';
  var C = window.NW_CUAD, KA = 'a1:nw:ritmo', timers = {};
  var TAB = {
    /*      opciones parecido escribir  pista(errores)  lluvia(s)  parejas  ronda */
    1: { op: 2, pa: 0,   es: 0,   pi: 1, ll: 12, pj: 4, n: 6 },
    2: { op: 3, pa: .25, es: 0,   pi: 1, ll: 10, pj: 4, n: 8 },
    3: { op: 4, pa: .5,  es: .2,  pi: 2, ll: 8.5, pj: 5, n: 8 },
    4: { op: 5, pa: .72, es: .4,  pi: 2, ll: 7, pj: 6, n: 10 },
    5: { op: 6, pa: .9,  es: .6,  pi: 3, ll: 5.5, pj: 6, n: 10 }
  };
  function rd(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function cuad(cid) { return cid && cid !== 'a1' && C ? C.get(cid) : null; }
  function nuevoR() { return { lv: 2, run: 0, calm: false, t: 0 }; }
  function leer(cid) {
    if (!cid || cid === 'a1') { var a = rd(KA, null); return a && a.lv ? a : nuevoR(); }
    var c = cuad(cid); if (!c) return nuevoR();
    c.prog = c.prog || { lec: {}, k: {} };
    if (!c.prog.r || !c.prog.r.lv) c.prog.r = nuevoR();
    return c.prog.r;
  }
  /* guardar sin apuro: un solo guardado 1,5 s después del último cambio (y la materia sube a la nube 2 s después) */
  function guardar(cid) {
    clearTimeout(timers[cid]);
    timers[cid] = setTimeout(function () {
      if (!cid || cid === 'a1') return;
      var c = cuad(cid); if (c) try { C.guardar(c); } catch (e) {}
    }, 1500);
  }
  function ahora(cid) {
    var c = cuad(cid); clearTimeout(timers[cid]); if (c) try { C.guardar(c); } catch (e) {}
  }
  function estado(cid) { var r = leer(cid); return { lv: r.lv, run: r.run, calm: !!r.calm }; }
  function params(cid) {
    var r = leer(cid), p = Object.assign({}, TAB[r.lv] || TAB[2]);
    p.lv = r.lv; p.calm = !!r.calm;
    if (p.calm) p.ll = 0; /* sin reloj */
    return p;
  }
  function setCalm(cid, on) {
    var r = leer(cid); r.calm = !!on; r.t = Date.now();
    if (!cid || cid === 'a1') wr(KA, r); else guardar(cid);
    emit('ritmo:cambia', { id: cid || 'a1', lv: r.lv, calm: r.calm });
  }
  /* un paso del ritmo (sin tarjeta): 3 seguidas suben, un error baja */
  function paso(cid, ok) {
    var r = leer(cid), antes = r.lv;
    if (ok) { r.run = (r.run || 0) + 1; if (r.run >= 3) { r.run = 0; if (r.lv < 5) r.lv++; } }
    else { r.run = 0; if (r.lv > 1) r.lv--; }
    r.t = Date.now();
    if (!cid || cid === 'a1') wr(KA, r); else guardar(cid);
    if (r.lv !== antes) emit('ritmo:cambia', { id: cid || 'a1', lv: r.lv, antes: antes, calm: !!r.calm });
    return { lv: r.lv, antes: antes, sube: r.lv > antes, baja: r.lv < antes, run: r.run };
  }
  /* registrar una respuesta sobre una tarjeta */
  function registrar(cid, kid, ok) {
    var c = cuad(cid);
    if (c && kid) {
      var K = c.prog.k || (c.prog.k = {}), k = K[kid] || { n: 0, ok: 0 };
      k.n = (k.n || 0) + 1; k.t = Date.now();
      if (ok) k.ok = Math.min(5, (k.ok || 0) + 1); else { k.ok = Math.max(0, (k.ok || 0) - 2); k.e = (k.e || 0) + 1; }
      K[kid] = k;
    }
    return paso(cid, ok);
  }
  /* ---------- tarjetas ---------- */
  function todas(c, tema) {
    var out = [];
    (c && c.temas || []).forEach(function (t) { if (tema && t.id !== tema) return; t.cards.forEach(function (k) { if ((k.f || '').trim() && (k.b || '').trim()) out.push({ id: k.id, f: k.f, b: k.b, x: k.x || '', tema: t.id, tn: t.n, tp: k.tp || '', g: k.g || '' }); }); });
    return out;
  }
  function dom(c, kid) { var k = c && c.prog && c.prog.k && c.prog.k[kid]; return k || { n: 0, ok: 0 }; }
  function estadoK(c, kid) { var k = dom(c, kid); return !k.n ? 'nueva' : k.ok >= 2 ? 'dominada' : 'aprendiendo'; }
  function resumen(c) {
    var s = { total: 0, dominadas: 0, aprendiendo: 0, nuevas: 0 };
    todas(c).forEach(function (k) { s.total++; s[{ nueva: 'nuevas', dominada: 'dominadas', aprendiendo: 'aprendiendo' }[estadoK(c, k.id)]]++; });
    return s;
  }
  function mezclar(a, R) { R = R || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* Qué tarjetas toca: primero lo que cuesta y lo que hace rato no ves, después lo nuevo; un poco de lo dominado para no olvidarlo */
  /* 10/12 · foco de una lección: mientras se practica una lección del camino, los juegos eligen primero sus conceptos */
  var FOCO = null;
  function foco(cid, ids) { if (!cid || !ids || !ids.length) { FOCO = null; return; } var S = {}; ids.forEach(function (id) { S[id] = 1; }); FOCO = { cid: cid, S: S }; }
  /* g110 · «¿Qué practicas?»: todo, lo que ya viste en Aprender o un tema. Se guarda por materia y lo usan todos los juegos. */
  function practica(cid, v) {
    var k = 'nwj:prac:' + cid;
    if (v !== undefined) { try { if (v && v !== 'todo') localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} return v || 'todo'; }
    try { return localStorage.getItem(k) || 'todo'; } catch (e) { return 'todo'; }
  }
  function temasPractica(c) {
    var v = practica(c.id), T = (c.temas || []).filter(function (t) { return (t.cards || []).length; });
    if (v === 'todo') return null;
    if (v === 'visto') {
      var L = (c.prog && c.prog.lec) || {}, vistos = {};
      Object.keys(L).forEach(function (id) { vistos[id.split('-')[0]] = 1; });
      var sal = T.filter(function (t) { return vistos[t.id]; }), sig = T.filter(function (t) { return !vistos[t.id]; })[0];
      if (sig) sal.push(sig); /* lo que ya viste y el tema que sigue */
      return sal.length ? sal.map(function (t) { return t.id; }) : null;
    }
    return T.some(function (t) { return t.id === v; }) ? [v] : null;
  }
  function elegir(c, n, o) {
    o = o || {}; var A = todas(c, o.tema), now = Date.now(), F = FOCO && c && FOCO.cid === c.id ? FOCO.S : null;
    if (!o.tema && !o.solo && !F && c) { var tp = temasPractica(c); if (tp) { var B = A.filter(function (k) { return tp.indexOf(k.tema) >= 0; }); if (B.length >= 3) A = B; } }
    if (o.solo) { var S = {}; o.solo.forEach(function (id) { S[id] = 1; }); A = A.filter(function (k) { return S[k.id]; }); }
    var puntos = A.map(function (k) {
      var d = dom(c, k.id), dias = d.t ? (now - d.t) / 864e5 : 0, p;
      if (!d.n) p = 40;                                        /* nueva */
      else if (d.ok < 2) p = 70 + (d.e || 0) * 6 + Math.min(20, dias * 4); /* aprendiendo / le cuesta */
      else p = 10 + Math.min(40, dias * (6 - d.ok) * 3);       /* dominada: vuelve de a poco */
      return { k: k, p: p + Math.random() * 18 + (F && F[k.id] ? 500 : 0) };
    }).sort(function (a, b) { return b.p - a.p; });
    var sel = puntos.slice(0, n).map(function (x) { return x.k; });
    return mezclar(sel);
  }
  /* parecido entre dos textos (0..1): letras en común en pares, largo y comienzo/fin */
  function bigr(s) { s = ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + ' '; var o = {}; for (var i = 0; i < s.length - 1; i++) { var g = s.substr(i, 2); o[g] = (o[g] || 0) + 1; } return o; }
  function parecido(a, b) {
    if (!a || !b) return 0;
    var A = bigr(a), B = bigr(b), inter = 0, na = 0, nb = 0, g;
    for (g in A) { na += A[g]; if (B[g]) inter += Math.min(A[g], B[g]); }
    for (g in B) nb += B[g];
    var dice = 2 * inter / ((na + nb) || 1), la = String(a).length, lb = String(b).length, lar = 1 - Math.abs(la - lb) / Math.max(la, lb, 1);
    var pre = String(a).slice(0, 3).toLowerCase() === String(b).slice(0, 3).toLowerCase() ? .15 : 0;
    return Math.min(1, dice * .65 + lar * .25 + pre);
  }
  /* respuestas incorrectas para una tarjeta: del misma materia; con más ritmo, más parecidas (y del mismo tema) */
  function distractores(c, k, cant, pa, lado) {
    lado = lado || 'b';
    var A = todas(c).filter(function (x) { return x.id !== k.id && norm(x[lado]) !== norm(k[lado]); }), visto = {};
    visto[norm(k[lado])] = 1;
    var sc = A.map(function (x) {
      var s = parecido(k[lado], x[lado]) * pa + (x.tema === k.tema ? .25 * pa : 0) + Math.random() * (1.05 - pa);
      return { x: x, s: s };
    }).sort(function (a, b) { return b.s - a.s; });
    var out = [];
    for (var i = 0; i < sc.length && out.length < cant; i++) { var v = norm(sc[i].x[lado]); if (visto[v]) continue; visto[v] = 1; out.push(sc[i].x[lado]); }
    return out;
  }
  /* g109 · la pregunta según lo que es la tarjeta: palabra de otro idioma, concepto, fórmula o lista */
  function esIdioma(c) { var l = c && c.lang; return !!(l && l.f && l.b && l.f !== l.b); }
  function corta(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function esLista(b) { var p = String(b || '').replace(/[.;]$/, '').split(/,\s*|\s+y\s+|\s+e\s+/); return p.length >= 2 && p.length <= 8 && p.every(function (x) { return x.trim().split(/\s+/).length <= 3; }); }
  function plural(f) { var w = String(f || '').trim().split(/\s+/)[0].toLowerCase(); return /([aeiouáéíóú]s|[lrndzj]es)$/.test(w) && !/(sis|us|ís|ás)$/.test(w); }
  function pregunta(c, k, lado) {
    lado = lado || 'b';
    if (k.tp === 'formula') return lado === 'b' ? (/[.…:]$/.test(k.f) ? k.f : k.f + '…') + ' ¿Cuál es la fórmula?' : '¿Qué expresa «' + corta(k.b, 80) + '»?';
    if (esIdioma(c)) return lado === 'b' ? '¿Qué significa «' + k.f + '»?' : '¿Cómo se dice «' + corta(k.b, 90) + '»?';
    var ctx = k.g || '';
    if (esLista(k.b) && String(k.f).split(/\s+/).length <= 4) return lado === 'b' ? '«' + k.f + '»' + (ctx ? ' (' + ctx + ')' : '') + ': ¿cuáles son?' : '¿A qué grupo pertenecen: ' + corta(k.b, 80) + '?';
    if (String(k.f).split(/\s+/).length > 4) return lado === 'b' ? (/[:…]$/.test(k.f) ? k.f : k.f + '…') + ' ¿Cómo sigue?' : '¿De qué habla esto: «' + corta(k.b, 80) + '»?';
    return lado === 'b' ? '«' + k.f + '»: ' + (plural(k.f) ? '¿qué son?' : '¿qué es?') + (ctx ? ' (' + ctx + ')' : '') : '¿Qué concepto es: «' + corta(k.b, 90) + '»?';
  }
  /* rótulo chico para cuando la pregunta va arriba y la tarjeta abajo (camino) */
  function rotulo(c, k, lado) {
    if (k.tp === 'formula') return lado === 'b' ? '¿Cuál es la fórmula?' : '¿Qué expresa esta fórmula?';
    if (esIdioma(c)) return lado === 'b' ? '¿Qué significa?' : '¿Cómo se dice?';
    if (esLista(k.b)) return lado === 'b' ? '¿Cuáles son?' : '¿A qué grupo pertenecen?';
    return lado === 'b' ? (plural(k.f) ? '¿Qué son?' : '¿Qué es?') : '¿Qué concepto es?';
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:()"'«»]/g, '').replace(/\s+/g, ' ').trim(); }
  /* corregir lo escrito: perdona tildes, mayúsculas, signos y un error de tipeo cada 6 letras; vale si coincide con una parte (a, b / c) */
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 0; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function corregir(escrito, correcta) {
    var e = norm(escrito); if (!e) return { ok: false, casi: false };
    var ops = [correcta].concat(String(correcta).split(/[,;/]| o /)).map(norm).filter(Boolean);
    for (var i = 0; i < ops.length; i++) { var o = ops[i], tol = Math.floor(o.length / 6); var L = lev(e, o); if (L <= tol) return { ok: true, casi: L > 0 }; }
    return { ok: false, casi: false };
  }
  /* lo que más cuesta (para "Lo que te cuesta" y "Repasar ahora") */
  function cuesta(c, n) {
    return todas(c).map(function (k) { var d = dom(c, k.id); return { k: k, e: d.e || 0, s: (d.e || 0) * 3 + (2 - Math.min(2, d.ok || 0)) * 2 }; })
      .filter(function (x) { return x.e > 0 && x.s >= 4; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n || 3).map(function (x) { return x.k; });
  }
  /* lo que ajusta ahora, en palabras (pantalla Tu ritmo) */
  function explicar(cid) {
    var p = params(cid);
    return [
      { t: 'Velocidad', v: p.calm ? 'Apagada: sin prisa' : 'Las cartas caen en ' + String(p.ll).replace('.', ',') + ' segundos', n: p.calm ? 0 : p.lv },
      { t: 'Opciones', v: p.op + ' para elegir', n: Math.max(1, p.op - 1) },
      { t: 'Opciones parecidas', v: p.pa < .2 ? 'No: bien distintas' : p.pa < .6 ? 'A veces, para que pienses' : 'Sí: muy parecidas', n: Math.round(p.pa * 5) },
      { t: 'Escribir la respuesta', v: !p.es ? 'Todavía no: eliges' : 'A veces, en lo que ya dominas', n: Math.round(p.es * 5) + (p.es ? 1 : 0) },
      { t: 'Pistas', v: p.pi === 1 ? 'En cuanto te equivocas' : p.pi === 2 ? 'Solo si te trabas' : 'Solo si te trabas mucho', n: 6 - p.pi * 2 + 1 }
    ].map(function (r) { r.n = Math.max(0, Math.min(5, r.n)); return r; });
  }
  /* Alemán A1: solo se mide (escucha las respuestas de sus juegos; no los cambia) */
  var A1G = { duelo: 1, frases: 1, quiz: 1, parejas: 1, puzzle: 1, cartas: 1, lluvia: 1, maestro: 1, final: 1, voces: 1, estudiar: 1 };
  if (window.NW_BUS) NW_BUS.on('estudio:respuesta', function (d) {
    if (!d || !A1G[d.juego] || window.__NWJ_ON || document.getElementById('nwc-ov')) return; /* solo juegos de A1, nunca una materia */
    paso('a1', !!d.ok);
  });
  window.NW_RITMO = { TAB: TAB, estado: estado, params: params, setCalm: setCalm, paso: paso, registrar: registrar, ahora: ahora, todas: todas, elegir: elegir,
    distractores: distractores, foco: foco, parecido: parecido, corregir: corregir, norm: norm, mezclar: mezclar, resumen: resumen, estadoK: estadoK, cuesta: cuesta, explicar: explicar, pregunta: pregunta, rotulo: rotulo, esIdioma: esIdioma, practica: practica, temasPractica: temasPractica };
})();
