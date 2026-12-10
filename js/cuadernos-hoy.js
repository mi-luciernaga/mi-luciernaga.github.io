/* Mi Luciérnaga · Etapa D4 · Tus materias conectados con toda la app.  window.NW_D4
   - Aprender: «Plan de hoy» con la materia elegida (lo que te cuesta, la próxima lección, la misión).
   - Misión de hoy: 3 actividades con los juegos de materias. Una sola misión por día en toda la app:
     ◆ 15 y ♥ 3 (con cuenta), igual que la de Alemán A1; si ya cobraste la de A1, esta no vuelve a pagar (y al revés).
   - Consejos de Chispa (tocándola), Mi progreso con selector A1 / materia, «Lo que hiciste hoy» en Mi luciérnaga,
     columna derecha de la PC, avisos, logros nuevos, desafío de regalo con materia, láminas y números en el perfil.
   - Lo de estudiar con materias ya cuenta como estudio para el resto de la app: regalo del día, minutos (♥ cada 10 min,
     misión de las Arenas) y racha.
   Datos: a1:nw:d4 (viaja en saves, chiquito). Firestore: sin reglas nuevas (las láminas van en el resumen para amigos, pub). */
(function () {
  'use strict';
  var D = document, H = D.documentElement, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!C || !R) return;
  var K = 'a1:nw:d4', OV = null, VIEW = null, PSEL = null;

  /* ---------------- utilidades ---------------- */
  function rj(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function p2(n) { return String(n).padStart(2, '0'); }
  function dk(d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function dn(d) { d = d || new Date(); return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()); }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function nm() { return (window.NW_NAME && NW_NAME()) || 'Tu luciérnaga'; }
  function shirt() { try { return (window.NW_SOCIAL && NW_SOCIAL.base().av.r) || ''; } catch (e) { return ''; } }
  function ff(px, mood) { try { return NW_firefly(px, { mood: mood || 'joy', shirt: shirt(), delay: 0 }); } catch (e) { return ''; } }
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  function cuenta() { try { return !!(window.NWACC && NWACC.me && NWACC.me()); } catch (e) { return false; } }
  function act() { var a = C.active(); return a && a !== 'a1' ? C.get(a) : null; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function toast(m) { try { var t = D.createElement('div'); t.className = 'nwtoast'; t.setAttribute('role', 'status'); t.textContent = m; D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3400); } catch (e) {} }
  var I = {
    x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    est: '<rect x="4" y="5" width="12" height="15" rx="2"/><path d="M8 3h11v15"/>',
    pre: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.5V14M12 17h.01"/>',
    dec: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    car: '<rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/>',
    par: '<rect x="3" y="8" width="9" height="8" rx="4"/><rect x="12" y="8" width="9" height="8" rx="4"/>',
    llu: '<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>',
    due: '<path d="M13 3 6 13h5l-1 8 7-10h-5z"/>',
    esc: '<path d="M9 18V6l10-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
    ord: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    rom: '<path d="M9 4h6v4a2 2 0 1 1 0 4v8H4v-6a2 2 0 1 0 0-4V4z"/>',
    ave: '<path d="M12 3l2.6 5.6L20 9.4l-4 4.1.9 5.8L12 16.6 7.1 19.3l.9-5.8-4-4.1 5.4-.8z"/>',
    rel: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    lam: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M20 15l-5-5L5 20"/>',
    hoja: '<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14zM5 19l7-7"/>'
  };
  function ic(k, tono) { return '<span class="nwd4-ic' + (tono ? ' t-' + tono : '') + '" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (I[k] || I.est) + '</svg></span>'; }
  function bar(p, tono) { return '<span class="nwd4-bar' + (tono ? ' t-' + tono : '') + '"><i style="width:' + Math.max(0, Math.min(100, Math.round(p))) + '%"></i></span>'; }

  /* ---------------- estado propio ---------------- */
  function S() {
    var s = rj(K, null); if (!s || typeof s !== 'object') s = {};
    s.mis = s.mis && typeof s.mis === 'object' ? s.mis : {}; s.c = s.c || {}; s.day = s.day || {}; s.wk = s.wk || {}; s.av = s.av || {};
    s.sh = s.sh || { l: 1, n: 0, e: 1 }; s.lm = Array.isArray(s.lm) ? s.lm : null; s.lg = s.lg || {};
    if (s.mis.d !== dk()) s.mis = { d: dk(), by: {}, paid: 0 };
    s.mis.by = s.mis.by || {};
    if (s.day.d !== dk()) s.day = { d: dk(), r: 0, dom0: {} };
    return s;
  }
  function save(s) {
    /* minutos: solo las últimas dos semanas */
    var ks = Object.keys(s.wk).sort(); while (ks.length > 15) delete s.wk[ks.shift()];
    wj(K, s); kick();
  }
  var kt = 0; function kick() { if (kt) return; kt = setTimeout(function () { kt = 0; firma = ''; pintar(); }, 60); }

  /* ---------------- materias: números ---------------- */
  function temasDe(c) { return (c && c.temas || []).filter(function (t) { return R.todas(c, t.id).length; }); }
  function domTema(c, t) { var L = R.todas(c, t.id), n = 0; L.forEach(function (k) { if (R.estadoK(c, k.id) === 'dominada') n++; }); return { d: n, n: L.length }; }
  function visto(c, t) { var m = 0; R.todas(c, t.id).forEach(function (k) { var x = c.prog && c.prog.k && c.prog.k[k.id]; if (x && x.t > m) m = x.t; }); return m; }
  function resumenTodos() {
    var o = { d: 0, t: 0, g: 0, lam: [], n: 0 };
    C.list().forEach(function (x) {
      var c = C.get(x.id); if (!c) return; o.n++;
      o.d += R.resumen(c).dominadas;
      temasDe(c).forEach(function (t) { var q = domTema(c, t); if (q.n && q.d === q.n) o.t++; });
      if (c.prog && c.prog.av && c.prog.av.g) o.g++;
      ((c.prog && c.prog.lam) || []).forEach(function (id) { if (o.lam.indexOf(id) < 0) o.lam.push(id); });
    });
    return o;
  }
  function domHoy(s) {
    var n = 0, ch = false;
    C.list().forEach(function (x) { var c = C.get(x.id); if (!c) return; var d = R.resumen(c).dominadas; if (s.day.dom0[x.id] == null) { s.day.dom0[x.id] = d; ch = true; } n += Math.max(0, d - s.day.dom0[x.id]); });
    return { n: n, ch: ch };
  }
  function minHoy(s, cid) { var w = s.wk[dn()] || {}; if (cid) return w[cid] || 0; var t = 0; for (var k in w) t += w[k]; return t; }

  /* ---------------- Misión de hoy ---------------- */
  var ACT = {
    est: ['Estudia tus tarjetas', 'Con lo que hace rato no ves', 'est'],
    par: ['Una Cadena de parejas', 'Une cada concepto con lo suyo', 'par'],
    pre: ['Una ronda de Preguntas', 'Las de tu materia y otras armadas con tus tarjetas', 'pre'],
    car: ['Cartas misteriosas', 'Encuentra los pares', 'car'],
    llu: ['Lluvia de cartas', 'Atrapa la respuesta antes de que caiga', 'llu'],
    due: ['Duelo de preguntas', 'Contra Chispa, a tu ritmo', 'due'],
    dec: ['Explica en voz alta', 'Si no tienes micrófono, puedes escribirlo', 'dec'],
    esc: ['Escucha tus apuntes', 'La luciérnaga te lee y tú respondes', 'esc']
  };
  function posibles(c) {
    var n = R.todas(c).length, o = ['pre', 'dec', 'esc'];
    if (n >= 4) o = o.concat(['par', 'car', 'llu', 'due']);
    return o;
  }
  function misDe(s, c) {
    if (!c) return null;
    var m = s.mis.by[c.id];
    if (!m || !Array.isArray(m.a) || m.a.length !== 3) {
      var P = posibles(c), seed = hash(dk() + c.id), a = ['est'];
      while (a.length < 3 && P.length) { seed = (seed * 9301 + 49297) % 233280; var i = Math.floor(seed / 233280 * P.length); a.push(P.splice(i, 1)[0]); }
      while (a.length < 3) a.push('pre');
      m = s.mis.by[c.id] = { a: a, h: {}, sw: 0 };
    }
    return m;
  }
  function hechas(m) { return m ? m.a.filter(function (k) { return m.h[k]; }).length : 0; }
  /* ¿ya se cobró la misión de hoy en algún lado? (la de A1 marca a1:v82:daily) */
  function a1Cobrada() { var o = rj('a1:v82:daily', null); return !!(o && o.date === dk() && o.got && o.got.daily); }
  function cobrada(s) { return !!s.mis.paid || a1Cobrada(); }
  function pagarMision(s, c) {
    if (cobrada(s)) { s.mis.a1 = 1; return 0; }   /* ya se cobró hoy con Alemán A1: no paga dos veces */
    s.mis.paid = 1;
    var o = rj('a1:v82:daily', null); if (!o || o.date !== dk() || !o.got) o = { date: dk(), got: {} }; o.got.daily = 1; wj('a1:v82:daily', o);
    try { window.walletAdd && walletAdd(15, 'Misión de hoy con tu materia'); } catch (e) {}
    if (cuenta()) { try { NWACC.hadd(3); } catch (e) {} }
    emit('mision:fin', { materia: c && c.id, pts: 15 });
    return 15;
  }
  function cambiarAct(cid, k) {
    var s = S(), c = C.get(cid), m = misDe(s, c); if (!m || m.sw || m.h[k]) return;
    var P = posibles(c).filter(function (x) { return m.a.indexOf(x) < 0; }); if (!P.length) return;
    var i = m.a.indexOf(k); m.a[i] = P[hash(dk() + k) % P.length]; m.sw = 1; save(s); VIEW && render();
  }

  /* ---------------- lo que pasa al estudiar ---------------- */
  function marcarDia() {
    /* así cuentan el regalo del día, «Constancia» y la racha (mismo formato que la app de siempre) */
    var a = rj('a1:days', []); if (!Array.isArray(a)) a = []; var t = dk();
    if (a.indexOf(t) < 0) { a.push(t); wj('a1:days', a.slice(-120)); }
  }
  function alTerminarRonda(d) {
    if (!d || !d.cuaderno || !/^cuaderno-/.test(d.juego || '')) return;
    var g = d.juego.slice(9), s = S(), c = C.get(d.cuaderno);
    marcarDia();
    s.day.r = (s.day.r || 0) + 1;
    s.c.ok = (s.c.ok || 0) + (d.ok || 0);
    if (g === 'dec') { s.c.dec = (s.c.dec || 0) + (d.ok || 0); s.c.decBy = s.c.decBy || {}; s.c.decBy[d.cuaderno] = (s.c.decBy[d.cuaderno] || 0) + (d.ok || 0); }
    s.c.last = s.c.last || {}; s.c.last[g] = Date.now();
    var m = c && misDe(s, c), pts = 0;
    if (m && m.a.indexOf(g) >= 0 && !m.h[g] && d.n > 0) {
      m.h[g] = Date.now();
      if (hechas(m) >= 3) pts = pagarMision(s, c);
      setTimeout(function () { toast(hechas(m) >= 3 ? (pts ? '¡Misión de hoy lista! ◆ +15' + (cuenta() ? ' · ♥ +3' : '') : '¡Misión de hoy lista!') : 'Misión de hoy: ' + hechas(m) + ' de 3'); }, 900);
    }
    if (c) temaDominado(s, c);
    save(s);
  }
  function temaDominado(s, c) {
    s.av.dom = s.av.dom || {};
    temasDe(c).forEach(function (t) {
      var q = domTema(c, t), key = c.id + ':' + t.id;
      if (q.n >= 3 && q.d === q.n && !s.av.dom[key]) { s.av.dom[key] = 1; aviso({ s: 'tema', tn: t.n, cn: c.n, n: q.n }); }
    });
  }
  function aviso(e) { if (!window.NW_AVISOS) return; e.k = 'cu'; try { NW_AVISOS.push(e); } catch (x) {} }
  function alGanarLamina(d) {
    var c = d && C.get(d.cuaderno); if (!c) return;
    aviso({ s: 'lam', id: d.id, cn: c.n });
    var s = S(); if (s.lm && s.lm.length < 6 && s.lm.indexOf(d.id) < 0) { s.lm.push(d.id); save(s); }
  }
  function alCambiarRitmo(d) {
    if (!d || !d.id || d.id === 'a1' || d.antes == null || d.lv <= d.antes) return;
    var c = C.get(d.id); if (!c) return;
    var s = S(), key = d.id + ':' + dk(); s.av.rit = s.av.rit || {};
    if (s.av.rit[key]) return; s.av.rit = {}; s.av.rit[key] = 1; save(s);
    aviso({ s: 'rit', lv: d.lv, cn: c.n });
  }
  function alMinuto() {
    if (!enEstudio()) return;
    var c = cuadEnUso(); if (!c) return;
    var s = S(), w = s.wk[dn()] = s.wk[dn()] || {}; w[c.id] = (w[c.id] || 0) + 1; save(s);
  }
  /* «te espera»: como mucho uno por día, solo si estudiaste esa materia en la última semana */
  function teEspera() {
    var s = S(); if (s.av.esp === dk()) return;
    var c = act(); if (!c) return;
    var now = Date.now(), best = null;
    temasDe(c).forEach(function (t) { var v = visto(c, t); if (!v) return; var dias = Math.floor((now - v) / 864e5); if (dias >= 3 && (!best || dias > best.dias)) best = { t: t, dias: dias }; });
    var ult = 0; temasDe(c).forEach(function (t) { ult = Math.max(ult, visto(c, t)); });
    if (!best || now - ult > 7 * 864e5) return;
    var porRepasar = R.todas(c, best.t.id).filter(function (k) { return R.estadoK(c, k.id) !== 'nueva'; }).length;
    if (!porRepasar) return;
    s.av.esp = dk(); save(s);
    aviso({ s: 'esp', tn: best.t.n, cn: c.n, d: best.dias, n: porRepasar });
  }

  /* ¿se está estudiando con una materia ahora? (para el «modo foco»: minutos, ♥ cada 10 min, misión de las Arenas) */
  function enEstudio() {
    try {
      if (D.getElementById('nwj-ov') && window.NW_CJUEGOS) { var j = NW_CJUEGOS.estado() || {}; if (j.v && ['rit', 'aviso', 'carga', 'menu'].indexOf(j.v) < 0 && !j.fin) return true; }
      if (D.getElementById('nwc-ov') && window.NW_CUADUI) { var u = NW_CUADUI.estado() || {}; if (u.v === 'est') return true; }
    } catch (e) {}
    return false;
  }
  function cuadEnUso() {
    try { var j = window.NW_CJUEGOS && NW_CJUEGOS.estado(); if (j && j.cid) return C.get(j.cid); } catch (e) {}
    try { var u = window.NW_CUADUI && NW_CUADUI.estado(); if (u && u.id) return C.get(u.id); } catch (e) {}
    return act();
  }

  /* ---------------- abrir cosas ---------------- */
  function jugar(g, cid, o) {
    cerrar();
    o = o || {}; o.cid = cid;
    try { if (window.NW_CJUEGOS) return NW_CJUEGOS.abrir(g, o); } catch (e) {}
  }
  function repasar(cid, ids) { if (!ids || !ids.length) return jugar('est', cid); jugar('est', cid, { solo: ids }); }
  function irLeccion(lid) {
    cerrar();
    if (window.NW_CAMINO) { NW_CAMINO.leccion(lid); return; }
    var b = D.querySelector('#nwc-path [data-nwc="lec"][data-l="' + lid + '"]');
    if (b) { b.click(); return; }
    try { v34Go('aprender'); } catch (e) {}
    setTimeout(function () { var b2 = D.querySelector('#nwc-path [data-nwc="lec"][data-l="' + lid + '"]'); if (b2) b2.click(); }, 300);
  }
  function proxLeccion(c) { var ls = C.lecciones(c); return ls.filter(function (l) { return !l.hecha; })[0] || null; }

  /* ---------------- ventana propia ---------------- */
  function abrir(v, o) { VIEW = Object.assign({ v: v }, o || {}); render(); }
  function cerrar() { if (OV) { OV.remove(); OV = null; } VIEW = null; D.body.classList.remove('nwd4-lock'); }
  function render() {
    if (!VIEW) return;
    var f = VW[VIEW.v]; if (!f) return cerrar();
    if (!OV) {
      OV = D.createElement('div'); OV.id = 'nwd4-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
      D.body.appendChild(OV); D.body.classList.add('nwd4-lock');
      OV.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } });
    }
    var r = f(); if (!r) return cerrar();
    OV.setAttribute('aria-label', r.t);
    OV.innerHTML = '<div class="nwd4-bk" data-nwd4="x"></div><section class="nwd4-sheet"><i class="nwd4-grab" aria-hidden="true"></i><div class="nwd4-sh"><span class="nwd4-shff" aria-hidden="true">' + ff(72, r.m) + '</span><div><h2>' + esc(r.t) + '</h2><p>' + r.s + '</p></div><button type="button" class="nwd4-x" data-nwd4="x" data-nw-close aria-label="Cerrar">' + I.x + '</button></div><div class="nwd4-sb">' + r.h + '</div></section>';
    var x = OV.querySelector('.nwd4-x'); try { x && x.focus({ preventScroll: true }); } catch (e) {}
  }
  var VW = {};
  VW.mis = function () {
    var s = S(), c = C.get(VIEW.cid) || act(); if (!c) return null;
    var m = misDe(s, c), n = hechas(m), on = null, cob = cobrada(s), paidHere = !!s.mis.paid && n >= 3;
    var rows = m.a.map(function (k) {
      var a = ACT[k] || ACT.est, done = !!m.h[k], isOn = !done && !on; if (isOn) on = k;
      var right = done ? '<span class="nwd4-done" aria-label="Hecha">' + I.ok + '</span>' : isOn ? '<button type="button" class="nwd4-go is-sm" data-nwd4="jugar" data-g="' + k + '" data-c="' + c.id + '">Jugar</button>' : '<button type="button" class="nwd4-gh is-sm" data-nwd4="jugar" data-g="' + k + '" data-c="' + c.id + '">Jugar</button>';
      return '<div class="nwd4-row' + (isOn ? ' is-on' : '') + (done ? ' is-done' : '') + '">' + ic(a[2]) + '<div class="nwd4-tx"><b>' + esc(a[0]) + '</b><small>' + esc(a[1]) + '</small></div>' + right + '</div>';
    }).join('');
    var premio = cob && !paidHere ? '<p class="nwd4-note">Hoy ya cobraste la misión. Esta igual cuenta para tu racha y tu ritmo.</p>' :
      '<div class="nwd4-chips"><b>' + (n >= 3 ? 'Cobraste:' : 'Al terminar:') + '</b><span class="nwd4-chip t-cielo">◆ +15</span>' + (cuenta() ? '<span class="nwd4-chip t-rosa">♥ +3</span>' : '') + '<span class="nwd4-chip t-hoja">cuenta para tu racha</span></div>';
    var sw = !m.sw && n < 3 ? '<button type="button" class="nwd4-lnk" data-nwd4="swap" data-c="' + c.id + '" data-g="' + (on || '') + '">Cambiar una actividad (1 por día)</button>' : '';
    var h = '<div class="nwd4-prog"><span class="nwd4-bar is-l"><i style="width:' + Math.round(n / 3 * 100) + '%"></i></span><b>' + n + ' de 3</b></div>' + rows + premio + sw +
      '<p class="nwd4-note">La misión sigue lo que estás estudiando. Se cobra <b>una vez por día</b>.</p>';
    return { t: n >= 3 ? '¡Misión de hoy lista!' : 'Misión de hoy', s: 'Con «' + esc(c.n) + '» · se renueva a medianoche', m: n >= 3 ? 'proud' : 'joy', h: h };
  };
  VW.con = function () {
    var c = C.get(VIEW.cid) || act(); if (!c) return null;
    var cu = R.cuesta(c, 6), st = R.estado(c.id), h = '';
    h += '<div class="nwd4-card"><b class="nwd4-ct">Lo que te cuesta<small>solo lo ves tú</small></b>' + (cu.length ?
      '<div class="nwd4-tags">' + cu.map(function (k) { return '<span>' + esc(k.f) + '</span>'; }).join('') + '</div><button type="button" class="nwd4-go" data-nwd4="rep" data-c="' + c.id + '">Repasar ' + (cu.length === 1 ? 'esta' : 'estas ' + cu.length) + '</button>' :
      '<p class="nwd4-p">Ahora nada te está costando. ¡Bien!</p>') + '</div>';
    var TX = ['', 'empezamos con calma', 'vas tomando ritmo', 'vas constante', 'vas rápido', 'vas a toda luz'];
    h += '<div class="nwd4-card"><b class="nwd4-ct">Tu ritmo: ' + st.lv + ' de 5 · ' + TX[st.lv] + '</b><span class="nwd4-dots">' + [1, 2, 3, 4, 5].map(function (i) { return '<i' + (i <= st.lv ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span><p class="nwd4-p">' +
      (st.calm ? 'Tienes el Modo tranquilo: sin reloj ni prisa. Igual me voy adaptando.' : 'Con 3 aciertos seguidos subo un poco la dificultad; con un error, bajo. Si prefieres sin reloj, activa el Modo tranquilo.') + '</p><button type="button" class="nwd4-gh" data-nwd4="rit" data-c="' + c.id + '">Ver tu ritmo</button></div>';
    var now = Date.now(), best = null;
    temasDe(c).forEach(function (t) { var v = visto(c, t); if (!v) return; var d = Math.floor((now - v) / 864e5); if (d >= 3 && (!best || d > best.d)) best = { t: t, d: d }; });
    if (best) {
      var ids = R.todas(c, best.t.id).filter(function (k) { return R.estadoK(c, k.id) !== 'nueva'; }).map(function (k) { return k.id; });
      h += '<div class="nwd4-card nwd4-flex">' + '<span class="nwd4-days">' + best.d + 'd</span><div class="nwd4-tx"><b>Hace ' + best.d + ' días que no ves «' + esc(best.t.n) + '»</b><small>' + ids.length + (ids.length === 1 ? ' tarjeta se te puede olvidar' : ' tarjetas se te pueden olvidar') + '</small></div><button type="button" class="nwd4-gh is-sm" data-nwd4="rept" data-c="' + c.id + '" data-t="' + esc(best.t.id) + '">Repasar</button></div>';
    }
    var sg = sugerencia(c);
    h += '<div class="nwd4-card nwd4-flex">' + ic(sg.g, 'hoja') + '<div class="nwd4-tx"><b>' + esc(sg.t) + '</b><small>' + esc(sg.s) + '</small></div><button type="button" class="nwd4-gh is-sm" data-nwd4="jugar" data-g="' + sg.g + '" data-c="' + c.id + '">Jugar</button></div>';
    h += '<p class="nwd4-note is-c">Lo que te cuesta nunca lo ve nadie más: ni amigos ni comunidad.</p>';
    return { t: 'Consejos de ' + nm(), s: 'Para «' + esc(c.n) + '», según cómo vienes', m: 'thinking', h: h };
  };
  VW.lam = function () {
    var s = S(), tod = resumenTodos().lam, sel = s.lm || tod.slice(-6);
    if (!window.NW_LAM) { cargarLam(render); return { t: 'Mis láminas', s: 'Preparando…', m: 'wink', h: '<p class="nwd4-p">Un segundo…</p>' }; }
    var h = tod.length ? '<p class="nwd4-p">Toca para elegir cuáles se ven en tu perfil (hasta 6).</p><div class="nwd4-lg">' + tod.map(function (id) {
      var on = sel.indexOf(id) >= 0;
      return '<button type="button" class="nwd4-lb' + (on ? ' is-on' : '') + '" data-nwd4="lsel" data-id="' + esc(id) + '" aria-pressed="' + on + '">' + NW_LAM.svg(id, 'nwd4-lsvg') + '<span>' + esc(NW_LAM.nombre(id)) + '</span>' + (on ? '<em>' + I.ok + '</em>' : '') + '</button>';
    }).join('') + '</div><p class="nwd4-note">' + sel.length + ' de 6 elegidas.</p>' : '<p class="nwd4-p">Todavía no ganaste láminas. Salen al terminar un Rompecabezas del tema o al vencer al guardián de las Aventuras.</p>';
    return { t: 'Mis láminas', s: 'Las que se ven en tu perfil', m: 'wink', h: h };
  };
  function sugerencia(c) {
    var s = S(), last = (s.c && s.c.last) || {}, du = c.prog && c.prog.du, opts = ['due', 'car', 'par', 'llu', 'esc'];
    if (R.todas(c).length < 4) opts = ['pre', 'esc', 'dec'];
    opts.sort(function (a, b) { return (last[a] || 0) - (last[b] || 0); });
    var g = opts[0];
    if (g === 'due') return { g: g, t: 'Duelo de preguntas contra Chispa', s: du && du.rec && du.rec.yo != null ? 'Tu récord: ' + du.rec.yo + ' a ' + du.rec.el + '.' : 'Para cambiar de juego.' };
    return { g: g, t: 'Para cambiar de juego: ' + ACT[g][0].replace(/^Una /, ''), s: ACT[g][1] };
  }

  /* ---------------- Aprender: Plan de hoy ---------------- */
  /* 10/12 (orden nuevo, paso 2): «Hoy» en una sola tarjeta, con lo que toca en el camino */
  function planH2(c) {
    var s = S(), cu = R.cuesta(c, 8), m = misDe(s, c), n = hechas(m), sg = NW_CAMINO.siguiente(c), t, sub, go, k = 'cam';
    if (sg.k === 'lec') { t = 'Lección ' + NW_CAMINO.numLec(c, sg.l) + ' · ' + sg.l.n; sub = 'Unidad ' + (sg.ui + 1) + ' · ' + sg.u.t.n + ' · unos 10 minutos'; go = 'Seguir'; }
    else if (sg.k === 'des') { t = 'Desafío de la unidad ' + (sg.ui + 1); sub = sg.u.t.n + ' · 12 preguntas'; go = 'Empezar el desafío'; }
    else if (sg.k === 'fin') { t = 'Examen final'; sub = 'Toda la materia · 20 preguntas'; go = 'Empezar el examen'; }
    else { t = '¡Terminaste la materia!'; sub = 'Repasa lo que te cuesta o juega para no olvidar.'; go = cu.length ? 'Repasar ' + cu.length + (cu.length === 1 ? ' tarjeta' : ' tarjetas') : 'Ir a Juegos'; k = cu.length ? 'rep' : 'jue'; }
    var ad = [];
    if (cu.length && k !== 'rep') ad.push('<button type="button" class="nwd4-lk" data-nwd4="plan" data-k="rep" data-c="' + c.id + '">' + cu.length + (cu.length === 1 ? ' tarjeta' : ' tarjetas') + ' para repasar</button>');
    ad.push('<button type="button" class="nwd4-lk" data-nwd4="plan" data-k="mis" data-c="' + c.id + '">misión del día ' + n + ' de 3</button>');
    return '<div class="nwd4-hoy1"><button type="button" class="nwd4-pff" data-nwd4="con" data-c="' + c.id + '" aria-label="Consejos de ' + esc(nm()) + '">' + ff(70, sg.k === 'listo' ? 'cheer' : 'joy') + '</button><div><b class="nwd4-ey">HOY</b><b class="nwd4-ht">' + esc(t) + '</b><small>' + esc(sub) + '</small></div></div>' +
      '<button type="button" class="nwd4-go is-wide" data-nwd4="plan" data-k="' + k + '" data-c="' + c.id + '">' + esc(go) + '</button><p class="nwd4-adem">Además: ' + ad.join(' · ') + '</p>';
  }
  function planH(c) {
    if (window.NW_CAMINO) return planH2(c);
    var s = S(), cu = R.cuesta(c, 8), l = proxLeccion(c), m = misDe(s, c), n = hechas(m), cob = cobrada(s), st = [];
    if (cu.length) st.push({ k: 'rep', b: 'Repasar lo que te cuesta', s: cu.length + (cu.length === 1 ? ' tarjeta' : ' tarjetas') + ' · unos minutos', go: 'Repasar ' + cu.length + (cu.length === 1 ? ' tarjeta' : ' tarjetas') });
    if (l) { var ti = 0; (c.temas || []).forEach(function (t, i) { if (t.id === l.tema) ti = i; }); st.push({ k: 'lec', id: l.id, b: 'Lección · ' + l.n, s: 'Sigues donde quedaste', go: 'Seguir con ' + l.n }); }
    st.push({ k: 'mis', b: 'Misión de hoy con «' + c.n + '»', s: n + ' de 3 actividades' + (cob && !(s.mis.paid && n >= 3) ? ' · ya cobraste la de hoy' : ' · ◆ +15' + (cuenta() ? ' · ♥ +3' : '')), go: n ? 'Seguir la misión' : 'Hacer la misión', done: n >= 3 });
    var first = st.filter(function (x) { return !x.done; })[0] || null;
    var hi = cu.length && l ? 'Antes de seguir con <b>' + esc(l.n) + '</b>, repasemos ' + cu.length + (cu.length === 1 ? ' tarjeta que te costó' : ' tarjetas que te costaron') + '. Es un ratito.' :
      cu.length ? 'Repasemos ' + cu.length + (cu.length === 1 ? ' tarjeta que te costó.' : ' tarjetas que te costaron.') :
      l ? 'Hoy seguimos con <b>' + esc(l.n) + '</b>. Yo te acompaño.' : n >= 3 ? 'Ya hiciste todo lo de hoy. ¡Brillo de orgullo!' : 'Terminaste todas las lecciones: hoy, una misión cortita para no olvidarte.';
    var li = st.map(function (x, i) { var on = x === first; return '<li class="nwd4-st' + (on ? ' is-on' : '') + (x.done ? ' is-done' : '') + '"><span class="nwd4-n" aria-hidden="true">' + (x.done ? I.ok : (i + 1)) + '</span><span class="nwd4-tx"><b>' + esc(x.b) + '</b><small>' + esc(x.s) + '</small></span></li>'; }).join('');
    var go = first ? '<button type="button" class="nwd4-go is-wide" data-nwd4="plan" data-k="' + first.k + '" data-c="' + c.id + '"' + (first.id ? ' data-l="' + esc(first.id) + '"' : '') + '>' + esc(first.go) + '</button>' : '<button type="button" class="nwd4-gh is-wide" data-nwd4="con" data-c="' + c.id + '">Ver consejos de ' + esc(nm()) + '</button>';
    return '<div class="nwd4-ph"><button type="button" class="nwd4-pff" data-nwd4="con" data-c="' + c.id + '" aria-label="Consejos de ' + esc(nm()) + '">' + ff(78, 'wink') + '</button><div class="nwd4-bub"><b>Plan de hoy</b><p>¡Hola! Soy ' + esc(nm()) + '. ' + hi + '</p></div></div><ol class="nwd4-pl">' + li + '</ol>' + go;
  }

  /* ---------------- Mi luciérnaga: tarjeta de la misión y «Lo que hiciste hoy» ---------------- */
  function misCard() {
    var c = act(); if (!c) return null;
    var s = S(), m = misDe(s, c), n = hechas(m);
    return '<span class="nw-mis-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="nw-mis-tx"><b>Misión de hoy · «' + esc(c.n) + '»</b><small>' + n + ' de 3 actividades · ' + (cobrada(s) && !(s.mis.paid && n >= 3) ? 'ya cobraste la de hoy' : '◆ +15' + (cuenta() ? ' · +3 ♥' : '')) + '</small><span class="nw-mis-bar g"><i style="width:' + Math.round(n / 3 * 100) + '%"></i></span></span><span class="nw-mis-go">' + (n >= 3 ? 'Lista' : 'Seguir') + '</span>';
  }
  function hoyH() {
    if (!C.list().length) return '';
    var s = S(), dh = domHoy(s); if (dh.ch) wj(K, s);
    var mins = minHoy(s), r = s.day.r || 0;
    return '<h2 class="nwp-h nwd4-h">Lo que hiciste hoy con tus materias</h2><div class="nwd4-pap nwd4-g3">' +
      [[mins + ' min', 'estudiando', ''], ['+' + dh.n, dh.n === 1 ? 'tarjeta dominada' : 'tarjetas dominadas', 'hoja'], [r, r === 1 ? 'ronda' : 'rondas', 'cielo']].map(function (x) { return '<div class="nwd4-num' + (x[2] ? ' t-' + x[2] : '') + '"><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div>';
  }

  /* ---------------- Mi progreso ---------------- */
  function progSel() {
    var L = C.list(); if (!L.length) return '';
    /* 10/12 (orden nuevo): sin curso de alemán; se ve la materia elegida */
    var cur = PSEL && PSEL !== 'a1' ? PSEL : (C.active() !== 'a1' ? C.active() : L[0].id);
    return '<div class="nwd4-psel" role="tablist" aria-label="Qué progreso ver">' +
      L.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (cur === x.id) + '" data-nwd4="psel" data-c="' + x.id + '"><i style="background:' + esc(x.col) + '"></i>' + esc(x.n) + '</button>'; }).join('') + '</div>';
  }
  function progH(c) {
    var s = S(), rs = R.resumen(c), st = C.stats(c), pct = rs.total ? Math.round(rs.dominadas / rs.total * 100) : 0, h = '';
    h += '<section class="nwd4-pap"><div class="nwd4-av"><b>Avance de «' + esc(c.n) + '»</b><strong>' + pct + '%</strong></div>' + bar(pct, 'hoja') + '<small class="nwd4-sm">' + rs.dominadas + ' de ' + rs.total + ' tarjetas dominadas · ' + st.hechas + ' de ' + st.lec + ' lecciones</small></section>';
    var T = temasDe(c).map(function (t) { var q = domTema(c, t), r = q.n ? q.d / q.n : 0, vis = visto(c, t); return { t: t, q: q, r: r, s: q.d === q.n ? ['Dominado', 'hoja'] : r >= .5 ? ['Lo vas dominando', 'hoja'] : vis ? ['Recién empiezas', 'luz'] : ['Sin empezar', 'gris'] }; });
    h += '<section class="nwd4-pap"><b class="nwd4-ct">Por tema</b>' + T.map(function (x) { return '<div class="nwd4-tema"><div><b>' + esc(x.t.n) + '</b><span>' + x.q.d + ' de ' + x.q.n + '</span></div>' + bar(x.r * 100, x.s[1]) + '<small class="t-' + x.s[1] + '">' + x.s[0] + '</small></div>'; }).join('') + '</section>';
    var fu = T.filter(function (x) { return x.r >= .5; }), cu = R.cuesta(c, 5);
    h += '<section class="nwd4-pap"><b class="nwd4-ct">Mis fuertes</b><p class="nwd4-p">' + (fu.length ? fu.map(function (x) { return esc(x.t.n) + ': ' + x.q.d + ' de ' + x.q.n; }).join(' · ') : 'Todavía no hay: juega unas rondas y vas a ver aquí lo que mejor te sale.') + '</p>' +
      '<b class="nwd4-ct">Qué falta mejorar<small>solo lo ves tú</small></b><p class="nwd4-p">' + (cu.length ? cu.map(function (k) { return esc(k.f); }).join(', ') + '.' : 'Nada por ahora.') + '</p>';
    var flojo = T.filter(function (x) { return x.r < 1; }).sort(function (a, b) { return a.r - b.r; })[0];
    h += cu.length ? '<button type="button" class="nwd4-go is-wide" data-nwd4="rep" data-c="' + c.id + '">Qué jugar ahora: repasar lo que te cuesta</button>' :
      flojo ? '<button type="button" class="nwd4-go is-wide" data-nwd4="jugar" data-g="par" data-c="' + c.id + '">Qué jugar ahora: Cadena de parejas</button>' : '';
    h += '</section>';
    /* semana: lunes a domingo */
    var d0 = new Date(); d0.setHours(12, 0, 0, 0); var wd = (d0.getDay() + 6) % 7; d0.setDate(d0.getDate() - wd);
    var cols = [], tot = 0, mx = 1;
    for (var i = 0; i < 7; i++) { var d = new Date(d0); d.setDate(d0.getDate() + i); var v = (s.wk[dn(d)] || {})[c.id] || 0; tot += v; mx = Math.max(mx, v); cols.push({ l: 'LMMJVSD'[i], v: v, hoy: i === wd }); }
    h += '<section class="nwd4-pap"><b class="nwd4-ct">Esta semana · ' + tot + ' min</b><div class="nwd4-wk">' + cols.map(function (x) { return '<div' + (x.hoy ? ' class="is-hoy"' : '') + '><span><i style="height:' + (x.v ? Math.max(8, Math.round(x.v / mx * 100)) : 0) + '%"></i></span><small>' + x.l + '</small></div>'; }).join('') + '</div><small class="nwd4-sm">Cuenta el tiempo jugando con esta materia.</small></section>';
    var du = c.prog && c.prog.du, av = c.prog && c.prog.av, nt = temasDe(c).length, lam = (c.prog && c.prog.lam) || [], dec = (s.c.decBy || {})[c.id] || 0;
    var G = [[du && du.rec && du.rec.yo != null ? du.rec.yo + ' a ' + du.rec.el : '—', 'récord en el Duelo de preguntas'], [(av && av.h ? Object.keys(av.h).length : 0) + ' de ' + Math.min(6, nt), 'lugares en Aventuras' + (av && av.g ? ' · guardián vencido' : '')], [lam.length + ' de 12', 'láminas del álbum'], [dec, 'explicaciones en voz alta']];
    h += '<section class="nwd4-pap"><b class="nwd4-ct">Tus juegos con esta materia</b><div class="nwd4-g2">' + G.map(function (x) { return '<div class="nwd4-num"><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>'; }).join('') + '</div><button type="button" class="nwd4-gh is-wide" data-nwd4="rit" data-c="' + c.id + '">Ver tu ritmo</button></section>';
    return h;
  }

  /* ---------------- PC: columna derecha ---------------- */
  function rightH(c) {
    var s = S(), m = misDe(s, c), n = hechas(m), cu = R.cuesta(c, 8), rs = R.resumen(c), st = C.stats(c), l = proxLeccion(c), lam = (c.prog && c.prog.lam) || [], rit = R.estado(c.id).lv;
    /* 10/12 (orden nuevo): «Para hoy» ya está en el plan de la izquierda; aquí no se repite */
    var h = '';
    h += '<section class="nwd4-pap nwd4-rp"><b class="nwd4-ct">Tu materia</b><div class="nwd4-big"><strong>' + rs.dominadas + '</strong><span>de ' + rs.total + ' tarjetas dominadas</span></div>' + bar(rs.total ? rs.dominadas / rs.total * 100 : 0, 'hoja') +
      '<small class="nwd4-sm">' + st.hechas + ' de ' + st.lec + ' lecciones · ritmo ' + rit + ' de 5</small>' + (l ? '<button type="button" class="nwd4-go" data-nwd4="plan" data-k="lec" data-l="' + esc(l.id) + '" data-c="' + c.id + '">Seguir con ' + esc(l.n) + '</button>' : '') + '</section>';
    if (lam.length) h += '<section class="nwd4-pap nwd4-rp"><b class="nwd4-ct">Láminas · ' + lam.length + ' de 12</b><div class="nwd4-lams" data-l="' + esc(lam.slice(-3).join(',')) + '"></div></section>';
    return h;
  }

  /* ---------------- perfil: láminas y números ---------------- */
  var LAMP = null;
  function cargarLam(fn) {
    if (window.NW_LAM) { fn && fn(); return; }
    if (!LAMP) LAMP = new Promise(function (ok) {
      var go = function () { var sc = D.createElement('script'); sc.src = 'js/laminas.js'; sc.onload = ok; sc.onerror = ok; D.head.appendChild(sc); };
      try { if (window.NW_CJUEGOS && NW_CJUEGOS.cargar) { NW_CJUEGOS.cargar('js/laminas.js').then(ok, ok); return; } } catch (e) {}
      go();
    });
    LAMP.then(function () { firma = ''; pintar(); fn && fn(); });
  }
  function lamsFill() {
    var L = D.querySelectorAll('.nwd4-lams:not([data-ok])'); if (!L.length) return;
    if (!window.NW_LAM) { cargarLam(); return; }
    [].forEach.call(L, function (b) {
      var ids = (b.getAttribute('data-l') || '').split(',').filter(Boolean), sil = +(b.getAttribute('data-sil') || 0);
      b.setAttribute('data-ok', '1');
      b.innerHTML = ids.map(function (id) { return '<span class="nwd4-lt" title="' + esc(NW_LAM.nombre(id)) + '">' + NW_LAM.svg(id, 'nwd4-lsvg') + '</span>'; }).join('') +
        (sil > 0 ? new Array(sil + 1).join('<span class="nwd4-lt is-sil" aria-hidden="true"><b>?</b></span>') : '');
    });
  }
  /* lo que va al resumen para amigos (pub.sm.cu): nunca lo que cuesta ni el contenido */
  function smMas(sm) {
    if (!sm || !C.list().length) return;
    var s = S(), o = resumenTodos(), cu = {};
    if (s.sh.e) { cu.d = o.d; cu.t = o.t; cu.g = o.g; }
    if (s.sh.l) { var sel = (s.lm || o.lam.slice(-6)).filter(function (id) { return o.lam.indexOf(id) >= 0; }).slice(0, 6); if (sel.length) cu.l = sel; }
    if (s.sh.n) { var c = act(); if (c) cu.n = String(c.n).slice(0, 30); }
    if (Object.keys(cu).length) sm.cu = cu;
  }
  function profH(sm, self) {
    var h = '';
    if (self) {
      if (!C.list().length) return '';
      var s = S(), o = resumenTodos(), sel = (s.lm || o.lam.slice(-6)).filter(function (id) { return o.lam.indexOf(id) >= 0; }).slice(0, 6);
      h += '<h3 class="nw-h2">Mis láminas</h3><div class="nwd4-pap nwd4-prof">' + (o.lam.length ? '<p class="nwd4-p">Elige hasta 6 para mostrar. Tus amigos las ven en tu perfil.</p><div class="nwd4-lams is-g3" data-l="' + esc(sel.join(',')) + '" data-sil="' + (6 - sel.length) + '"></div>' : '<p class="nwd4-p">Todavía no ganaste láminas: salen al terminar un Rompecabezas del tema o al vencer al guardián de las Aventuras.</p>') +
        '<div class="nwd4-flex"><small class="nwd4-sm">' + o.lam.length + ' de 12 ganadas · ' + sel.length + ' a la vista</small>' + (o.lam.length ? '<button type="button" class="nwd4-gh is-sm" data-nwd4="lam">Elegir</button>' : '') + '</div></div>';
      h += '<h3 class="nw-h2">Qué ven tus amigos de tus apuntes</h3><div class="nwd4-pap nwd4-prof">' + [['l', 'Mis láminas', 'Las que elegiste arriba'], ['n', 'Qué estudio', 'El nombre de la materia elegida. Si está apagado, ven «sus apuntes».'], ['e', 'Cuánto estudio', 'Tarjetas dominadas, temas terminados y guardianes. Nunca tus errores.']].map(function (x) {
        var on = !!s.sh[x[0]];
        return '<div class="nwd4-sw"><div class="nwd4-tx"><b>' + x[1] + '</b><small>' + x[2] + '</small></div><button type="button" role="switch" aria-checked="' + on + '" aria-label="' + x[1] + '" class="nwd4-tg' + (on ? ' is-on' : '') + '" data-nwd4="sh" data-k="' + x[0] + '"><i></i></button></div>';
      }).join('') + '</div><p class="am-calm">Nunca se comparte lo que te cuesta ni el contenido de tus apuntes.</p>';
      return h;
    }
    var cu = sm && sm.cu; if (!cu) return '';
    if (cu.n) h += '<p class="nwd4-estudia"><span>Estudia: ' + esc(cu.n) + '</span></p>';
    if (cu.l && cu.l.length) h += '<h3 class="nw-h2">Sus láminas</h3><div class="nwd4-pap nwd4-prof"><div class="nwd4-lams is-g4" data-l="' + esc(cu.l.slice(0, 6).join(',')) + '"></div></div>';
    if (cu.d != null) h += '<h3 class="nw-h2">Con sus apuntes</h3><div class="nwd4-pap nwd4-g3">' + [[cu.d, 'tarjetas dominadas'], [cu.t || 0, 'temas terminados'], [cu.g || 0, cu.g === 1 ? 'guardián' : 'guardianes']].map(function (x) { return '<div class="nwd4-num"><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div>';
    return h;
  }

  /* ---------------- avisos (los dibuja la ventana de Avisos de la cuenta) ---------------- */
  function avH(e) {
    var n = nm();
    if (e.s === 'lam') return { ic: window.NW_LAM ? '<span class="nwd4-avl">' + NW_LAM.svg(e.id, 'nwd4-lsvg') + '</span>' : ic('lam', 'luz'), t: 'Ganaste la lámina <b>«' + esc(window.NW_LAM ? NW_LAM.nombre(e.id) : 'nueva') + '»</b>', s: 'Con «' + esc(e.cn) + '» · ya está en tu álbum', a: '<button type="button" class="amb sm ghost" data-nwd4="lam">Mostrar en mi perfil</button>' };
    if (e.s === 'tema') return { ic: ic('hoja', 'hoja'), t: 'Dominaste todo <b>«' + esc(e.tn) + '»</b>', s: e.n + ' de ' + e.n + ' tarjetas de «' + esc(e.cn) + '» · ' + esc(n) + ' está orgullosa', a: '' };
    if (e.s === 'rit') return { ic: ic('due', 'cielo'), t: 'Tu ritmo subió a <b>' + e.lv + '</b> en «' + esc(e.cn) + '»', s: 'Ahora hay un poco más de desafío', a: '' };
    if (e.s === 'esp') return { ic: ic('rel', 'luz'), t: '<b>«' + esc(e.tn) + '»</b> te espera', s: 'Hace ' + e.d + ' días que no lo repasas: ' + e.n + (e.n === 1 ? ' tarjeta' : ' tarjetas') + ' por repasar', a: '<button type="button" class="amb sm ghost" data-nwd4="aprender">Repasar</button>' };
    return null;
  }

  /* ---------------- logros nuevos (se suman a los de siempre) ---------------- */
  function logros() {
    var M = window.NW_PREM_M; if (!M || M.__d4) return; M.__d4 = 1;
    M.push(
      { id: 'cap', sec: 'Con tus materias', secs: 'Suman todos tus materias juntos.', n: 'Tus apuntes', d: 'Tarjetas dominadas en tus materias', g: [10, 50, 200], r: [{ p: 15 }, { p: 40 }, { p: 100 }], v: function () { return resumenTodos().d; }, ic: I.est },
      { id: 'lam', n: 'Álbum de láminas', d: 'Láminas ganadas', g: [1, 6, 12], r: [{ p: 15 }, { p: 40 }, { p: 100 }], v: function () { return resumenTodos().lam.length; }, ic: I.lam },
      { id: 'gua', n: 'Aventurera/o', d: 'Guardianes vencidos en Aventuras', g: [1, 3, 5], r: [{ p: 15 }, { p: 40 }, { p: 100 }], v: function () { return resumenTodos().g; }, ic: I.ave },
      { id: 'voz', n: 'Lo digo en voz alta', d: 'Explicaciones aprobadas', g: [5, 25, 100], r: [{ p: 15 }, { p: 40 }, { p: 100 }], v: function () { return S().c.dec || 0; }, ic: I.dec }
    );
    /* «Buena puntería» también cuenta lo que aciertas con tus materias */
    M.forEach(function (m) { if (m.id === 'pun' && !m.__d4) { var v0 = m.v; m.v = function () { var a = 0; try { a = +v0() || 0; } catch (e) {} return a + (S().c.ok || 0); }; m.__d4 = 1; } });
  }

  /* ---------------- desafío de regalo con materia («Gracias a ti») ---------------- */
  var GV = {
    pick: function () {
      var c = act(); if (!c) return null;
      var T = temasDe(c).map(function (t) { var q = domTema(c, t); return { t: t, q: q, r: q.n ? q.d / q.n : 1 }; }).filter(function (x) { return x.q.d < x.q.n; }).sort(function (a, b) { return a.r - b.r; });
      var x = T[0]; if (!x) return null;
      var falta = x.q.n - x.q.d, meta = Math.max(1, Math.min(falta, Math.max(2, Math.min(5, Math.ceil(falta / 2)))));
      return { k: 'C', g: 0, cid: c.id, tema: x.t.id, tn: String(x.t.n).slice(0, 40), b: x.q.d, goal: x.q.d + meta };
    },
    cur: function (c2) { var c = C.get(c2.cid); if (!c) return c2.b; var t = (c.temas || []).filter(function (x) { return x.id === c2.tema; })[0]; return t ? domTema(c, t).d : c2.b; },
    what: function (c2) { return '«' + c2.tn + '»'; },
    goal: function (c2) { var n = c2.goal - c2.b; return 'Domina ' + n + (n === 1 ? ' tarjeta más' : ' tarjetas más') + ' de «' + c2.tn + '»'; },
    won: function (c2) { var n = (c2.now == null ? c2.goal : c2.now) - c2.b; return 'Dominaste ' + n + (n === 1 ? ' tarjeta más' : ' tarjetas más') + ' de «' + c2.tn + '»'; },
    go: function (c2) {
      var c = C.get(c2.cid); if (!c) { try { v34Go('aprender'); } catch (e) {} return; }
      var ids = R.todas(c, c2.tema).filter(function (k) { return R.estadoK(c, k.id) !== 'dominada'; }).map(function (k) { return k.id; });
      repasar(c.id, ids);
    }
  };

  /* ---------------- pintar en la app ---------------- */
  var firma = '', reint = 0, HZ = null;
  /* «Premios de hoy» se vuelve a dibujar entero cada vez que corre su módulo: este vigía liviano (sin demora,
     corre después de él en el mismo cuadro) solo vuelve a poner «Lo que hiciste hoy» adentro; el contenido lo arma pintar() */
  function hoyLugar() {
    if (!HZ || !HZ.innerHTML) return;
    var v = D.getElementById('v34-view'), an = D.getElementById('nwp-hoy');
    if (!v || !an || !v.classList.contains('nw-luci')) return;
    if (an.lastElementChild !== HZ) an.appendChild(HZ);
  }
  function pintar() {
    var c = act(), n = nav(), v = D.getElementById('v34-view');
    /* 1 · Aprender: Plan de hoy, al final del encabezado del camino */
    var on = !!(c && H.classList.contains('nwc-on') && n === 'aprender');
    var head = on && v && v.querySelector('.course-heading'), pl = D.getElementById('nwd4-plan');
    if (head) {
      var h = planH(c);
      if (!pl) { pl = D.createElement('section'); pl.id = 'nwd4-plan'; pl.className = 'nwd4-pap nwd4-plan'; pl.setAttribute('aria-label', 'Plan de hoy'); }
      if (pl.parentNode !== head || head.lastElementChild !== pl) head.appendChild(pl);
      if (pl.dataset.h !== h) { pl.innerHTML = h; pl.dataset.h = h; }
    } else if (pl) pl.remove();
    /* 2 · PC: columna derecha con la materia */
    var rt = D.getElementById('v34-right'), rc = D.getElementById('nwd4-right');
    H.classList.toggle('nwd4-pc', !!(on && rt));
    if (on && rt) {
      var rh = rightH(c);
      if (!rc) { rc = D.createElement('div'); rc.id = 'nwd4-right'; }
      if (rc.parentNode !== rt) rt.appendChild(rc);
      if (rc.dataset.h !== rh) { rc.innerHTML = rh; rc.dataset.h = rh; }
    } else if (rc) rc.remove();
    /* 3 · Mi luciérnaga › Hoy: «Lo que hiciste hoy» */
    var hz = D.getElementById('nwd4-hoy');
    if (v && v.classList.contains('nw-luci')) {
      /* va adentro de «Premios de hoy» (al final): así no pelea con el orden que arma Mi luciérnaga */
      var an = D.getElementById('nwp-hoy'), hh = hoyH();
      /* «Premios de hoy» lo arma otro módulo y puede llegar un poco después: se vuelve a mirar */
      if (!an && hh && reint < 6) { reint++; setTimeout(function () { pintar(); }, 400); } else if (an) reint = 0;
      if (an && hh) {
        if (!hz) hz = HZ || (HZ = D.createElement('div')); hz.id = 'nwd4-hoy';
        if (hz.parentNode !== an || an.lastElementChild !== hz) an.appendChild(hz);
        if (hz.dataset.h !== hh) { hz.innerHTML = hh; hz.dataset.h = hh; }
      } else if (HZ) { HZ.remove(); HZ.innerHTML = ''; HZ.dataset.h = ''; }
    } else if (hz) hz.remove();
    /* 4 · Mi progreso: selector y vista de la materia */
    var pg = D.getElementById('progreso');
    if (pg && !pg.hidden) {
      var sel = progSel(), ps = D.getElementById('nwd4-psel'), h1 = pg.querySelector(':scope > h1');
      if (sel && h1) {
        if (!ps) { ps = D.createElement('div'); ps.id = 'nwd4-psel'; }
        if (h1.nextElementSibling !== ps) h1.after(ps);
        if (ps.dataset.h !== sel) { ps.innerHTML = sel; ps.dataset.h = sel; }
        var cid = PSEL && PSEL !== 'a1' ? PSEL : (C.active() !== 'a1' ? C.active() : (C.list()[0] || {}).id), cc = cid && C.get(cid), pv = D.getElementById('nwd4-prog');
        pg.classList.toggle('nwd4-pcu', !!cc);
        if (cc) {
          var ph = progH(cc);
          if (!pv) { pv = D.createElement('div'); pv.id = 'nwd4-prog'; }
          if (ps.nextElementSibling !== pv) ps.after(pv);
          if (pv.dataset.h !== ph) { pv.innerHTML = ph; pv.dataset.h = ph; }
        } else if (pv) pv.remove();
      } else { if (ps) ps.remove(); pg.classList.remove('nwd4-pcu'); }
    }
    lamsFill();
  }

  /* ---------------- clics ---------------- */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nwd4]'); if (!b) return;
    var a = b.getAttribute('data-nwd4'), cid = b.getAttribute('data-c'), g = b.getAttribute('data-g');
    switch (a) {
      case 'x': cerrar(); return;
      case 'mis': abrir('mis', { cid: cid || (act() && act().id) }); return;
      case 'con': abrir('con', { cid: cid || (act() && act().id) }); return;
      case 'lam': abrir('lam'); return;
      case 'jugar': jugar(g, cid); return;
      case 'swap': var ms = S().mis.by[cid]; if (!g && ms) g = ms.a.filter(function (k) { return !ms.h[k]; })[0]; if (g) cambiarAct(cid, g); return;
      case 'rep': var c1 = C.get(cid); if (c1) repasar(cid, R.cuesta(c1, 8).map(function (k) { return k.id; })); return;
      case 'rept': var c2 = C.get(cid), t = b.getAttribute('data-t'); if (c2) repasar(cid, R.todas(c2, t).filter(function (k) { return R.estadoK(c2, k.id) !== 'nueva'; }).map(function (k) { return k.id; })); return;
      case 'rit': jugar('rit', cid); return;
      case 'plan':
        var k = b.getAttribute('data-k');
        if (k === 'rep') { var c3 = C.get(cid); if (c3) repasar(cid, R.cuesta(c3, 8).map(function (x) { return x.id; })); }
        else if (k === 'lec') irLeccion(b.getAttribute('data-l'));
        else if (k === 'cam') { try { NW_CAMINO.seguir(); } catch (x) {} }
        else if (k === 'jue') { try { v34Go('juegos'); } catch (x) {} }
        else abrir('mis', { cid: cid });
        return;
      case 'psel': PSEL = cid; firma = ''; var pv = D.getElementById('nwd4-prog'); if (pv) pv.dataset.h = ''; pintar(); return;
      case 'a1': try { C.setActive('a1'); if (window.NW_CUADUI) NW_CUADUI.pintar(); } catch (x) {} kick(); return;
      case 'aprender': cerrarCuenta(); try { v34Go('aprender'); } catch (x) {} return;
      case 'lsel':
        var s = S(), id = b.getAttribute('data-id'), o = resumenTodos(), sel = (s.lm || o.lam.slice(-6)).slice(), i = sel.indexOf(id);
        if (i >= 0) sel.splice(i, 1); else { if (sel.length >= 6) { toast('Puedes mostrar hasta 6. Saca una para sumar otra.'); return; } sel.push(id); }
        s.lm = sel; save(s); render(); publicar();
        [].forEach.call(D.querySelectorAll('.nwd4-lams.is-g3'), function (x) { x.setAttribute('data-l', sel.join(',')); x.setAttribute('data-sil', String(6 - sel.length)); x.removeAttribute('data-ok'); });
        [].forEach.call(D.querySelectorAll('.nwd4-prof .nwd4-sm'), function (x) { if (/a la vista/.test(x.textContent)) x.textContent = x.textContent.replace(/\d+ a la vista/, sel.length + ' a la vista'); });
        lamsFill(); return;
      case 'sh':
        var s2 = S(), kk = b.getAttribute('data-k'); s2.sh[kk] = s2.sh[kk] ? 0 : 1; save(s2);
        b.classList.toggle('is-on', !!s2.sh[kk]); b.setAttribute('aria-checked', String(!!s2.sh[kk])); publicar(); return;
    }
  });
  /* cierra la ventana de la cuenta (Avisos, perfil) si está abierta */
  function cerrarCuenta() { try { var q = D.querySelector('[data-nw-ov] [data-nw-close]'); var ov = q && q.closest('[data-nw-ov]'); if (ov && ov.id !== 'nwd4-ov') q.click(); } catch (e) {} }
  var pubT = 0; function publicar() { clearTimeout(pubT); pubT = setTimeout(function () { try { if (cuenta() && NWACC.publish) NWACC.publish(); } catch (e) {} }, 2500); }
  /* la tarjeta de la misión de Mi luciérnaga abre la de tu materia cuando hay uno elegido */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.nw-mis2[data-nwd4m]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); abrir('mis', { cid: b.getAttribute('data-nwd4m') });
  }, true);

  /* ---------------- eventos ---------------- */
  if (window.NW_BUS) {
    NW_BUS.on('estudio:ronda', alTerminarRonda);
    NW_BUS.on('lamina:gana', alGanarLamina);
    NW_BUS.on('ritmo:cambia', alCambiarRitmo);
    NW_BUS.on('estudio:minuto', alMinuto);
    NW_BUS.on('nav:pantalla', function () { setTimeout(pintar, 450); });
    ['cuaderno:activo', 'cuaderno:sync', 'cuaderno:borra', 'cuaderno:nuevo', 'cuaderno:leccion', 'aventura:mision'].forEach(function (x) { NW_BUS.on(x, function () { firma = ''; kick(); }); });
  }
  if (window.NWDOM && NWDOM.watch) { NWDOM.watch('d4', pintar); NWDOM.watch('d4-hoy', hoyLugar); }
  logros();
  setTimeout(function () { logros(); teEspera(); }, 4000);
  pintar();

  window.NW_D4 = {
    estado: S, mision: function () { var c = act(); return c ? misDe(S(), c) : null; }, abrir: abrir, cerrar: cerrar, pintar: function () { firma = ''; pintar(); },
    misCard: misCard, focus: enEstudio, sm: smMas, profH: profH, av: avH, gv: GV, plan: planH, resumen: resumenTodos
  };
})();
