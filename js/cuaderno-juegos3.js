/* Mi Luciérnaga · Etapa D3 · Más juegos con tu materia.  window.NW_CJ3
   Cartas misteriosas · Duelo de preguntas (contra Chispa y tu récord) · Ordena la idea · Rompecabezas del tema · Escucha tus apuntes.
   - Usan la ventana, el ritmo, los ◆ y el fin de ronda de la D2 (NW_CJUEGOS.h). Se descarga recién al abrir uno de estos juegos.
   - Sirven para cualquier materia: con materias de idiomas cambian solo los textos y la voz.
   - Lo que guardan va dentro de la materia (c.prog): viaja a la nube con él, sin tocar las reglas de Firestore. */
(function () {
  'use strict';
  var CJ = window.NW_CJUEGOS, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!CJ || !CJ.h || !C || !R || window.NW_CJ3) return;
  var X = CJ.h, D = document, esc = X.esc, I = X.I;
  function J() { return X.J(); }
  function cuad() { return C.get(J().cid); }
  function lng(c) { return (c && c.lang) || { f: 'es', b: 'es' }; }
  function idioma(c) { var l = lng(c); return l.f !== l.b; }
  function lv() { var p = J().p || {}; return p.lv || 2; }
  function calma() { return !!(J().p && J().p.calm); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function corto(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function tam(s) { var n = String(s || '').length; return n <= 12 ? 'is-l' : n <= 28 ? 'is-m' : 'is-s'; }
  function ok2(o) { return R.norm(o); }
  function ret(fn, ms) { return X.timer(fn, ms); }
  var REDUCIR = false; try { REDUCIR = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var IC = {
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    rep: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>',
    lento: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
    ojo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };

  /* ---------- voz (leer en voz alta) y escucha (reconocimiento) ---------- */
  var VOZ = X.VOZ || { de: 'de-DE', es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', it: 'it-IT' };
  var hayVoz = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  function hablar(t, lang, rate, on, off) {
    if (!hayVoz) { if (off) off(); return false; }
    try {
      var u = new SpeechSynthesisUtterance(t); u.lang = VOZ[lang] || 'es-ES'; u.rate = rate || .92;
      u.onstart = function () { if (on) on(); }; u.onend = u.onerror = function () { if (off) off(); };
      speechSynthesis.cancel(); speechSynthesis.speak(u); return true;
    } catch (e) { if (off) off(); return false; }
  }
  var REC = null;
  function escuchar(lang, cb) {
    callar();
    if (!SR) { cb.error && cb.error('no'); return null; }
    var r; try { r = new SR(); } catch (e) { cb.error && cb.error('no'); return null; }
    r.lang = VOZ[lang] || 'es-ES'; r.interimResults = true; r.continuous = !!cb.continuo; r.maxAlternatives = 3;
    var fin = '', parcial = '';
    r.onresult = function (ev) {
      parcial = ''; fin = '';
      for (var i = 0; i < ev.results.length; i++) { var x = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += x + ' '; else parcial += x + ' '; }
      cb.texto && cb.texto((fin + parcial).trim(), !parcial);
    };
    r.onerror = function (e) { cb.error && cb.error(e.error || 'error'); };
    r.onend = function () { if (REC === r) REC = null; cb.fin && cb.fin((fin + parcial).trim()); };
    try { r.start(); REC = r; } catch (e) { cb.error && cb.error('no'); return null; }
    return r;
  }
  function callar() { if (REC) { var r = REC; REC = null; try { r.abort(); } catch (e) {} } }
  function parar() { if (REC) try { REC.stop(); } catch (e) {} }

  /* ---------- ayudas comunes ---------- */
  function cabecera(n, de) { return X.topJ(n, de) + '<div class="nwj-sc">' + X.capJ(); }
  function opcionesDe(c, k, lado, cant, pa) {
    var a = k[lado], vis = {}, op = [a]; vis[ok2(a)] = 1;
    R.distractores(c, k, cant + 3, pa, lado).forEach(function (d) { if (op.length < cant && !vis[ok2(d)]) { vis[ok2(d)] = 1; op.push(d); } });
    return R.mezclar(op);
  }
  function preguntasDe(c) {
    var out = [];
    (c.temas || []).forEach(function (t) { (t.preguntas || []).forEach(function (q, i) { if (q.q && q.a) out.push({ id: 'q:' + t.id + ':' + i, q: q.q, a: q.a, mal: q.mal || [], por: q.por || '', tema: t.id }); }); });
    return out;
  }
  function opsPregunta(c, q, cant, pa) {
    var otras = preguntasDe(c).filter(function (x) { return x.id !== q.id && ok2(x.a) !== ok2(q.a); }).map(function (x) { return x.a; });
    var dis = (q.mal || []).concat(R.mezclar(otras)).concat(R.distractores(c, { id: '', b: q.a, f: q.q, tema: q.tema }, cant + 2, pa, 'b'));
    var vis = {}, op = [q.a]; vis[ok2(q.a)] = 1;
    dis.forEach(function (d) { if (op.length < cant && !vis[ok2(d)]) { vis[ok2(d)] = 1; op.push(d); } });
    return R.mezclar(op);
  }

  /* =====================================================================
     CARTAS MISTERIOSAS: memoria con palabra ↔ significado
     Ritmo: más pares (4→8), menos tiempo para mirar (1,8→0,8 s), textos parecidos y, en ritmo 5, dos cartas que se mezclan.
     Modo tranquilo: las cartas quedan dadas vuelta hasta que tocas otra. Equivocarse de lugar no es un error de estudio. */
  var CAR = { 1: [4, 1800], 2: [6, 1500], 3: [6, 1200], 4: [8, 1000], 5: [8, 800] };
  /* g110 · corazones de vida, iguales en todos los juegos que los usan */
  function vidasH(r) { if (!r.vmax) return ''; var h = '<div class="nwj-lives nw3-vidas" aria-label="Te quedan ' + r.vidas + ' vidas">'; for (var i = 1; i <= r.vmax; i++) h += '<span class="' + (i <= r.vidas ? 'on' : '') + '">' + X.I.heart + '</span>'; return h + '</div>'; }
  function iniCar() {
    var c = X.nuevaRonda('car'); if (!c || X.pocas(c, 3)) return;
    var L = lv(), cfg = CAR[L] || CAR[2], todas = R.todas(c), n = Math.min(cfg[0], todas.length);
    var base = R.elegir(c, Math.min(todas.length, n * 3)), cortas = base.filter(function (k) { return k.b.length <= 70 && k.f.length <= 50; });
    if (cortas.length >= n) base = cortas.concat(base.filter(function (k) { return cortas.indexOf(k) < 0; }));
    var sel = [];
    if (L >= 3 && base.length > n) { sel.push(base[0]); var resto = base.slice(1); while (sel.length < n && resto.length) { resto.sort(function (a, b) { return R.parecido(b.b, sel[0].b) - R.parecido(a.b, sel[0].b); }); sel.push(resto.shift()); } }
    else sel = base.slice(0, n);
    var deck = []; sel.forEach(function (k) { deck.push({ k: k, l: 'f' }); deck.push({ k: k, l: 'b' }); });
    var r = J().r; r.deck = R.mezclar(deck); r.up = []; r.done = {}; r.seen = {}; r.miss = {}; r.vueltas = 0; r.de = sel.length; r.ver = cfg[1]; r.vidas = calma() ? 0 : (L >= 4 ? 4 : 5); r.vmax = r.vidas; r.anim = {}; r.cierra = {}; r.mx = {};
    X.decir('Dalas vuelta de a dos', idioma(c) ? 'Una palabra y lo que significa. Si no son pareja, se vuelven a dar vuelta.' : 'Un concepto y lo que significa. Si no son pareja, se vuelven a dar vuelta.', 'happy');
    X.render();
  }
  function vCar() {
    var r = J().r, c = cuad(), lg = lng(c), n = Object.keys(r.done).length, cols = r.deck.length <= 8 ? 2 : r.deck.length <= 12 ? 3 : 4, L = lv();
    var h = cabecera(n, r.de) + vidasH(r) + '<h2 class="nwj-h">Encuentra cada palabra con su pareja</h2><div class="nw3-mem c' + cols + '">';
    r.deck.forEach(function (d, i) {
      var hecha = r.done[d.k.id], abierta = hecha || r.up.indexOf(i) >= 0, t = d.l === 'f' ? d.k.f : d.k.b;
      var vis = abierta && !r.anim[i] || r.cierra[i];
      h += '<button type="button" class="nw3-cm' + (r.mx[i] ? ' is-mx' : '') + '" data-nwj="c-flip" data-i="' + i + '" aria-label="' + (abierta ? esc(t) : 'Carta ' + (i + 1) + ', boca abajo') + '"' + (hecha ? ' disabled' : '') + '>' +
        '<span class="nw3-ci' + (vis ? ' is-up' : '') + '" data-ci="' + i + '"><span class="nw3-cf" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" class="nw3-cg"/><text x="22" y="30" text-anchor="middle">?</text></svg></span>' +
        '<span class="nw3-cb ' + (hecha ? 'is-ok ' : d.l === 'f' ? 'is-w ' : 'is-d ') + tam(t) + '" lang="' + (d.l === 'f' ? lg.f : lg.b) + '">' + esc(abierta || r.cierra[i] ? t : '') + '</span></span></button>';
    });
    h += '</div><p class="nwj-mute">' + (calma() ? 'Modo tranquilo: las cartas quedan a la vista hasta que tocas otra.' : 'Ritmo ' + L + ': ' + r.de + ' pares' + (L >= 3 ? ', textos parecidos' : '') + (L >= 5 ? ' y cada tanto se mezclan dos cartas' : '') + '.') + '</p>';
    h += X.msgJ() + '</div><div class="nwj-ft"><button type="button" class="nwj-btn nwj-alt" data-nwj="otra">Mezclar de nuevo</button></div>';
    return h;
  }
  function despuesCar(o) {
    var r = J().r; if (!r || !r.deck) return;
    var ab = Object.keys(r.anim), ci = Object.keys(r.cierra), mx = Object.keys(r.mx); if (!ab.length && !ci.length && !mx.length) return;
    r.anim = {}; r.cierra = {}; var mxs = r.mx; r.mx = {};
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ab.forEach(function (i) { var e = o.querySelector('[data-ci="' + i + '"]'); if (e) e.classList.add('is-up'); });
      ci.forEach(function (i) { var e = o.querySelector('[data-ci="' + i + '"]'); if (e) e.classList.remove('is-up'); });
    }); });
    if (mx.length) ret(function () { Object.keys(mxs).forEach(function (i) { var e = o.querySelector('.nw3-cm[data-i="' + i + '"]'); if (e) e.classList.remove('is-mx'); }); }, 900);
    if (ci.length) ret(function () { var rr = J().r; if (rr === r) { ci.forEach(function (i) { var e = o.querySelector('[data-ci="' + i + '"] .nw3-cb'); if (e && r.up.indexOf(+i) < 0 && !r.done[r.deck[i].k.id]) e.textContent = ''; }); } }, REDUCIR ? 0 : 460);
  }
  function cerrarPar(r) { r.up.forEach(function (i) { r.cierra[i] = 1; }); r.up = []; clearTimeout(r.tv); r.tv = 0; }
  function flipCar(i) {
    var r = J().r, d = r.deck[i]; if (!d || r.done[d.k.id] || r.up.indexOf(i) >= 0) return;
    if (r.up.length === 2) cerrarPar(r);
    r.up.push(i); r.anim[i] = 1; X.son('flip');
    if (r.up.length < 2) { X.render(); return; }
    r.vueltas++;
    var a = r.deck[r.up[0]], b = d;
    if (a.k.id === b.k.id) {
      r.done[a.k.id] = 1; var k = a.k; r.up = []; r.seen[i] = 1; r.seen[r.deck.indexOf(a)] = 1;
      var bien = (r.miss[k.id] || 0) <= 1;
      X.responder(k, true, false); J().r.res.push({ id: k.id, ok: bien }); if (!bien) J().r.malas.push(k);
      var n = Object.keys(r.done).length, vr = R.estado(J().cid);
      if (n >= r.de) { X.decir('¡Tablero limpio!', 'Lo hiciste en ' + r.vueltas + ' vueltas.', 'cheer'); X.render(); ret(function () { if (J().r === r) X.terminar(); }, 1100); return; }
      if (J().m && /racha/.test(J().m.t || '')) X.decir('¡Qué memoria!', 'Sube al ritmo ' + vr.lv + ': la próxima ronda, más cartas.', 'cheer');
      else X.decir(['¡Pareja!', '¡Eso es!', '¡Te acordaste!'][n % 3], 'Quedan ' + (r.de - n) + ' pares.', 'happy');
      X.render(); return;
    }
    /* no son pareja: si la pareja de alguna de las dos ya se había visto, «se sabía dónde estaba»:
       cuenta para el repaso de esa tarjeta (no baja el ritmo: es memoria, no un error de estudio) */
    var falla = false;
    [r.up[0], i].forEach(function (j) {
      var d0 = r.deck[j], pj = -1; r.deck.forEach(function (e, q) { if (q !== j && e.k.id === d0.k.id) pj = q; });
      if (pj >= 0 && r.seen[pj]) { r.miss[d0.k.id] = (r.miss[d0.k.id] || 0) + 1; falla = true; }
    });
    if (falla) { J().r.err++; if (r.vmax) r.vidas = Math.max(0, r.vidas - 1); }
    r.seen[i] = 1; r.seen[r.up[0]] = 1;
    X.son('tick');
    /* g110 · vidas: solo se pierde una si su pareja ya se había visto (al principio, explorar no cuesta) */
    if (r.vmax && !r.vidas) { X.decir('Se acabaron las vidas', 'Las que se te mezclaron van a tu repaso. ¡La próxima sale!', 'frustrated'); X.render(); ret(function () { if (J().r === r) X.terminar(true); }, 1400); return; }
    X.decir(falla ? 'Esa ya la habías visto' : 'Casi', falla ? (r.vidas === 1 ? 'Te queda una vida: mira bien antes de tocar.' : 'Pierdes una vida. Mira bien dónde quedaron.') : 'Mira bien dónde quedaron: van a seguir ahí.', falla ? 'frustrated' : 'happy');
    if (lv() >= 5 && !calma() && r.vueltas % 6 === 0) mezclarDos(r);
    X.render();
    if (!calma()) r.tv = ret(function () { if (J().r !== r || r.up.length !== 2) return; cerrarPar(r); X.render(); }, r.ver);
  }
  function mezclarDos(r) {
    var libres = []; r.deck.forEach(function (d, j) { if (!r.done[d.k.id] && r.up.indexOf(j) < 0 && r.seen[j]) libres.push(j); });
    if (libres.length < 2) return;
    libres = R.mezclar(libres); var a = libres[0], b = libres[1], t = r.deck[a]; r.deck[a] = r.deck[b]; r.deck[b] = t;
    var sa = r.seen[a]; r.seen[a] = r.seen[b]; r.seen[b] = sa; r.mx[a] = 1; r.mx[b] = 1;
    X.decir('¡Se mezclaron dos cartas!', 'Mira cuáles se movieron.', 'happy');
  }
  function finCar(f) {
    var r = J().r;
    if (r && r.vueltas > r.de * 3) { R.paso(J().cid, false); }
    return { s: 'Encontraste los ' + r.de + ' pares en ' + r.vueltas + ' vueltas.' };
  }

  /* =====================================================================
     DUELO DE PREGUNTAS: contra Chispa (luciérnaga de práctica que juega a tu ritmo) y contra tu propio récord.
     Al mejor de 7: gana quien llega a 4. Si aciertas antes que Chispa, el punto es tuyo; si te equivocas, es de Chispa.
     Modo tranquilo: sin reloj; Chispa responde después que tú y pueden sumar los dos. */
  var DUE = { 1: [14000, .5], 2: [12000, .58], 3: [10000, .66], 4: [8000, .74], 5: [6500, .82] };
  function iniDue() {
    var c = X.nuevaRonda('due'); if (!c || X.pocas(c, 3)) return;
    var p = J().p, L = p.lv, cfg = DUE[L] || DUE[2], ks = R.elegir(c, 9), prs = R.mezclar(preguntasDe(c)).slice(0, 2), Q = [], nop = Math.min(4, Math.max(3, p.op));
    ks.forEach(function (k, i) {
      var vf = Math.random() < (L <= 2 ? .55 : L <= 3 ? .4 : .3);
      if (vf) {
        var cierto = Math.random() < .5, otra = cierto ? k.b : (R.distractores(c, k, 1, p.pa, 'b')[0] || k.b); if (otra === k.b) cierto = true;
        Q.push({ k: k, t: 'vf', kind: 'Verdadero o falso', txt: k.f, sub: otra, op: ['Verdadero', 'Falso'], a: cierto ? 'Verdadero' : 'Falso', por: cierto ? '' : '«' + k.f + '» es: ' + k.b });
      } else if (L >= 3 && i % 3 === 2) Q.push({ k: k, t: 'mc', kind: 'Elige la correcta', txt: R.pregunta(c, k, 'f'), op: opcionesDe(c, k, 'f', nop, p.pa), a: k.f, lado: 'f' });
      else Q.push({ k: k, t: 'mc', kind: 'Elige la correcta', txt: R.pregunta(c, k, 'b'), op: opcionesDe(c, k, 'b', nop, p.pa), a: k.b, lado: 'b' });
    });
    prs.forEach(function (q) { Q.splice(1 + rnd(Q.length), 0, { k: { id: q.id, f: q.q, b: q.a }, t: 'mc', kind: 'Pregunta de tu materia', txt: q.q, op: opsPregunta(c, q, nop, p.pa), a: q.a, lado: 'b', por: q.por || '' }); });
    /* g109: afirmaciones de verdadero o falso armadas por la IA (dicen algo real del tema, no solo «concepto → definición») */
    var vfs = []; (c.temas || []).forEach(function (t) { (t.vf || []).forEach(function (v, i) { if (v.s) vfs.push({ id: 'vf:' + t.id + ':' + i, s: v.s, v: !!v.v, por: v.por || '' }); }); });
    R.mezclar(vfs).slice(0, 2).forEach(function (v) { Q.splice(rnd(Q.length + 1), 0, { k: { id: v.id, f: v.s, b: v.v ? 'Verdadero' : 'Falso' }, t: 'vf', kind: 'Verdadero o falso', txt: v.s, sub: '', op: ['Verdadero', 'Falso'], a: v.v ? 'Verdadero' : 'Falso', por: v.por }); });
    Q = Q.filter(function (x) { return x.op.length >= 2; }).slice(0, 7);
    var r = J().r; r.q = Q; r.de = Q.length; r.yo = 0; r.el = 0; r.T = cfg[0]; r.pc = cfg[1]; r.ms = []; r.t0 = 0;
    var rec = ((c.prog || {}).du || {}).rec;
    X.decir('¡Rápido, pero con calma!', p.calm ? 'Sin reloj: Chispa responde después que tú.' : 'Si aciertas antes que Chispa, el punto es tuyo.' + (rec ? ' Tu récord: ' + rec.yo + '–' + rec.el + '.' : ''), 'happy');
    X.render();
  }
  function chispa(cls) { return '<span class="nw3-chispa ' + (cls || '') + '">' + X.ff('happy') + '</span>'; }
  function vDue() {
    var r = J().r, x = r.q[r.i], c = cuad(), lg = lng(c); if (!x) return '';
    var h = '<div class="nwj-top"><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Salir del juego">' + I.x + '</button><span class="nw3-dt">Duelo de preguntas · ' + esc(c ? c.n : '') + '</span></div><div class="nwj-sc">';
    h += '<div class="nw3-sb" role="group" aria-label="Marcador: tú ' + r.yo + ', Chispa ' + r.el + '"><div class="nw3-pl">' + X.ff(x.hecha && x.gane ? 'cheer' : 'happy') + '<b>Tú</b></div><div class="nw3-sc2"><span class="is-yo">' + r.yo + '</span><i>–</i><span class="is-el">' + r.el + '</span></div><div class="nw3-pl">' + chispa(x.hecha && x.chispa ? 'is-win' : '') + '<b>Chispa</b></div></div>';
    h += '<div class="nw3-dm"><span>Pregunta ' + (r.i + 1) + ' de ' + r.de + ' · gana quien llega a 4</span><span>' + (calma() ? 'Sin reloj' : x.hecha ? 'Listo' : 'Chispa está pensando<i class="nw3-dot"></i>') + '</span></div>';
    if (!calma()) h += '<div class="nw3-tm"><i class="nw3-tmi"' + (x.hecha ? ' style="transform:scaleX(' + (x.resto || 0).toFixed(3) + ')"' : '') + '></i></div>';
    h += '<div class="nw3-qc"><span>' + esc(x.kind) + '</span><b lang="' + (x.t === 'vf' ? lg.f : x.lado === 'f' ? lg.b : lg.f) + '">' + esc(x.txt) + '</b>' + (x.sub ? '<em lang="' + lg.b + '">→ ' + esc(x.sub) + '</em>' : '') + '</div>';
    h += '<div class="nwj-ops n' + (x.op.length > 2 ? 4 : 2) + ' nw3-dops">' + x.op.map(function (o, i) {
      var st = x.hecha ? (o === x.a ? 'is-ok' : i === x.elegi ? 'is-no' : 'is-off') : '';
      return '<button type="button" class="nwj-op ' + st + '" data-nwj="d-op" data-i="' + i + '"' + (x.hecha ? ' disabled' : '') + (x.t === 'vf' ? '' : ' lang="' + (x.lado === 'f' ? lg.f : lg.b) + '"') + '>' + esc(o) + '</button>';
    }).join('') + '</div>';
    h += X.msgJ() + '<p class="nwj-mute">Chispa es una luciérnaga de práctica que juega a tu ritmo. Retar a la luciérnaga de un amigo llega con las Arenas.</p></div>';
    h += '<div class="nwj-ft">' + (x.hecha ? '<button type="button" class="nwj-btn" data-nwj="d-sig" autofocus>' + (finDuelo(r) ? 'Ver el resultado' : 'Siguiente') + '</button>' : '<button type="button" class="nwj-btn nwj-alt" data-nwj="salir">Salir del duelo</button>') + '</div>';
    return h;
  }
  function finDuelo(r) { return r.yo >= 4 || r.el >= 4 || r.i + 1 >= r.de; }
  function despuesDue(o) {
    var r = J().r, x = r && r.q && r.q[r.i]; if (!x || x.hecha || calma()) return;
    var bar = o.querySelector('.nw3-tmi'); if (!bar) return;
    if (!x.t0) x.t0 = Date.now();
    var J0 = J(); J0.anims = J0.anims || [];
    try {
      var a = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: r.T, easing: 'linear', fill: 'forwards' });
      a.currentTime = Math.min(r.T - 30, Date.now() - x.t0);
      if (D.hidden || D.getElementById('nw-uff')) a.pause();
      J0.anims.push(a); x.anim = a;
      a.onfinish = function () { if (J().r === r && !x.hecha) chispaGana(x); };
    } catch (e) { ret(function () { if (J().r === r && !x.hecha) chispaGana(x); }, r.T); }
  }
  function resto(x) { try { return x.anim ? Math.max(0, 1 - x.anim.currentTime / J().r.T) : 0; } catch (e) { return 0; } }
  function chispaGana(x) {
    var r = J().r; x.hecha = 1; x.elegi = -1; x.resto = 0; r.err++;
    X.responder(x.k, false);
    if (Math.random() < r.pc) { r.el++; x.chispa = 1; X.decir('Chispa llegó primero', 'Era «' + x.a + '». La guardo para tu repaso.', 'frustrated'); }
    else X.decir('Chispa también dudó', 'Nadie suma. Era «' + x.a + '».', 'happy');
    X.render();
  }
  function opDue(i) {
    var r = J().r, x = r.q[r.i]; if (!x || x.hecha) return;
    x.resto = resto(x); if (x.anim) try { x.anim.onfinish = null; x.anim.cancel(); } catch (e) {}
    var bien = x.op[i] === x.a, ms = Date.now() - (x.t0 || Date.now()); x.hecha = 1; x.elegi = i;
    X.responder(x.k, bien);
    if (bien) {
      r.yo++; x.gane = 1; r.ms.push(ms);
      if (calma()) { var ch = Math.random() < r.pc; if (ch) { r.el++; x.chispa = 1; } X.decir('¡Punto para ti!', ch ? 'Chispa también acertó: suman los dos.' : 'Chispa se equivocó en esta.', 'cheer'); }
      else X.decir('¡Punto para ti!', 'Le ganaste por ' + (Math.max(.1, (r.T - ms) / 1000)).toFixed(1).replace('.', ',') + ' s.', 'cheer');
    } else {
      r.err++; r.el++; x.chispa = 1; X.decir('Punto para Chispa', x.por || 'La correcta queda marcada en verde. Va a tu repaso.', 'frustrated');
    }
    X.render();
    if (bien && !finDuelo(r)) ret(function () { if (J().r === r && r.q[r.i] === x) sigDue(); }, 2200);
  }
  function sigDue() { var r = J().r; if (finDuelo(r)) return X.terminar(); r.i++; X.render(); }
  function alTerminarDue(f) {
    var r = J().r, c = cuad(); if (!c) return;
    var prom = r.ms.length ? Math.round(r.ms.reduce(function (a, b) { return a + b; }, 0) / r.ms.length) : 0;
    c.prog = c.prog || { lec: {}, k: {} }; var du = c.prog.du || (c.prog.du = { j: 0, g: 0 });
    du.j++; var gano = r.yo > r.el || (r.yo === r.el && r.yo >= 4); if (gano) du.g++;
    var rec = du.rec, nuevo = !calma() && r.yo > 0 && (!rec || (r.yo - r.el) > (rec.yo - rec.el) || ((r.yo - r.el) === (rec.yo - rec.el) && prom && prom < rec.ms));
    f.duelo = { yo: r.yo, el: r.el, gano: gano, empate: r.yo === r.el, prom: prom, nuevo: nuevo, antes: rec || null };
    if (nuevo) du.rec = { yo: r.yo, el: r.el, ms: prom, t: Date.now() };
    try { C.guardar(c); } catch (e) {}
  }
  function seg(ms) { return (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }
  function finDue(f) {
    var d = f.duelo || {}, c = cuad(), du = (c && c.prog && c.prog.du) || {};
    var t = d.empate ? 'Empate ' + d.yo + '–' + d.el : d.gano ? '¡Le ganaste a Chispa ' + d.yo + '–' + d.el + '!' : 'Ganó Chispa ' + d.el + '–' + d.yo;
    var top = '<div class="nw3-res">' + (d.nuevo ? '<span class="nw3-rec">¡Nuevo récord!</span>' : '') +
      '<p>' + (d.prom ? 'Respondiste bien en ' + seg(d.prom) + ' en promedio.' : '') + '</p>' +
      (du.rec ? '<p class="nwj-mute">Tu récord en esta materia: ' + du.rec.yo + '–' + du.rec.el + (du.rec.ms ? ' · ' + seg(du.rec.ms) : '') + '. Duelos ganados: ' + (du.g || 0) + ' de ' + (du.j || 0) + '.</p>' : '<p class="nwj-mute">En modo tranquilo no se cuentan récords.</p>') + '</div>';
    return { t: t, arte: d.gano ? X.ff('cheer', 'nwj-big') : '<span class="nw3-chispa is-big">' + X.ff('happy', 'nwj-big') + '</span>', top: top, otra: 'Revancha' };
  }

  /* =====================================================================
     ORDENA LA IDEA: pasos de un proceso (salen de las listas numeradas de la materia) o armar una idea
     (una definición en partes; en materias de idiomas, una frase). Ritmo: más partes y, desde el 4, se cuela una que no va. */
  var PART = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7 }, VENT = { 1: 4, 2: 4, 3: 5, 4: 6, 5: 6 };
  function fuentesOrd(c) {
    var pasos = [], ideas = [];
    (c.temas || []).forEach(function (t) {
      (t.pasos || []).forEach(function (p, i) { var it = (p.items || []).filter(function (s) { return String(s).trim(); }); if (it.length >= 3) pasos.push({ id: 'o:' + t.id + ':p' + i, n: p.n || t.n, items: it, tema: t.id }); });
    });
    var l = lng(c);
    if (idioma(c)) {
      (c.temas || []).forEach(function (t) { (t.frases || []).forEach(function (fr, i) { var w = String(fr.s || '').split(/\s+/).filter(Boolean); if (w.length >= 3 && w.length <= 14 && (!fr.lang || fr.lang === l.f)) ideas.push({ id: 'o:' + t.id + ':f' + i, s: fr.s, frase: 1, tema: t.id }); }); });
      R.todas(c).forEach(function (k) { if (k.f.split(/\s+/).length >= 3) ideas.push({ id: k.id, s: k.f, frase: 1, k: k, sub: k.b }); });
    } else R.todas(c).forEach(function (k) { if (k.b.split(/\s+/).length >= 2 && k.b.length <= 160) ideas.push({ id: k.id, k: k, s: k.b }); });
    return { pasos: pasos, ideas: ideas };
  }
  function partir(txt, n) {
    var w = String(txt).split(/\s+/).filter(Boolean); n = Math.max(2, Math.min(n, w.length));
    var out = [], per = w.length / n, a = 0;
    for (var i = 0; i < n; i++) { var b = Math.round((i + 1) * per); if (b <= a) b = a + 1; out.push(w.slice(a, b).join(' ')); a = b; }
    return out.filter(Boolean);
  }
  function itemOrd(c, modo, src, L) {
    if (modo === 'pasos') {
      var p = src, W = Math.min(VENT[L] || 4, p.items.length), ini = p.items.length > W ? rnd(p.items.length - W + 1) : 0;
      return { id: p.id + ':' + ini, k: { id: p.id, f: p.n, b: p.items.join(' → ') }, h: 'Ordena: ' + p.n, sub: 'Del primero al último.', partes: p.items.slice(ini, ini + W), modo: 'pasos', tema: p.tema };
    }
    var it = src, partes;
    if (it.frase) partes = partir(it.s, Math.min(8, (PART[L] || 4) + 1));
    else partes = [it.k.f].concat(partir(it.s, (PART[L] || 4) - 1));
    return { id: it.id, k: it.k || { id: it.id, f: it.s, b: it.s }, h: it.frase ? 'Arma la frase' : 'Arma la idea', sub: it.frase ? (it.sub ? 'Quiere decir: «' + it.sub + '»' : 'En el orden correcto.') : 'El concepto y lo que significa, en orden.', partes: partes, modo: 'idea', lang: it.frase ? lng(c).f : lng(c).b };
  }
  function iniOrd(o) {
    var c = X.nuevaRonda('ord'); if (!c) return;
    var F = fuentesOrd(c), L = lv();
    if (!F.pasos.length && !F.ideas.length) return X.aviso(idioma(c) ? 'Para «Ordena la idea» tu materia necesita frases de 3 palabras o más, o pasos numerados.' : 'Para «Ordena la idea» tu materia necesita definiciones de 2 palabras o más, o pasos numerados (1., 2., 3.…).');
    var modo = (o && o.modo) || J().r.modo || (F.pasos.length ? 'pasos' : 'idea');
    if (modo === 'pasos' && !F.pasos.length) modo = 'idea'; if (modo === 'idea' && !F.ideas.length) modo = 'pasos';
    var pool = R.mezclar(modo === 'pasos' ? F.pasos : F.ideas), n = Math.min(3, pool.length), Q = [];
    if (modo === 'idea') { /* primero lo que más cuesta */ var pri = R.elegir(c, 12).map(function (k) { return k.id; }); pool.sort(function (a, b) { return (pri.indexOf(b.id) >= 0) - (pri.indexOf(a.id) >= 0); }); }
    for (var i = 0; i < n; i++) Q.push(itemOrd(c, modo, pool[i], L));
    Q.forEach(function (x) {
      x.chips = x.partes.map(function (t, j) { return { id: 'c' + j, t: t, pos: j }; });
      if (L >= 4) { /* se cuela una parte que no va */
        var otro = R.mezclar((modo === 'pasos' ? F.pasos : F.ideas).filter(function (y) { return y.id !== x.id.split(':').slice(0, 3).join(':') && y.id !== x.id; }))[0];
        if (otro) { var pz = modo === 'pasos' ? otro.items[rnd(otro.items.length)] : partir(otro.s, 3)[rnd(2)]; if (pz && x.partes.map(ok2).indexOf(ok2(pz)) < 0) x.chips.push({ id: 'x', t: pz, pos: -1 }); }
      }
      x.mix = R.mezclar(x.chips.map(function (ch) { return ch.id; }));
      if (x.mix.join() === x.chips.filter(function (ch) { return ch.pos >= 0; }).map(function (ch) { return ch.id; }).join()) x.mix.reverse();
      x.slots = x.partes.map(function () { return null; }); x.pila = []; x.res = null; x.int = 0;
    });
    var r = J().r; r.q = Q; r.de = Q.length; r.modo = modo; r.hay = { pasos: F.pasos.length, idea: F.ideas.length }; r.vidas = calma() ? 0 : 3; r.vmax = r.vidas;
    X.decir('Toca en orden', modo === 'pasos' ? 'Sale de los pasos numerados de tu materia.' : idioma(c) ? 'Sale de las frases de tu materia.' : 'Sale de una definición de tu materia.', 'happy');
    X.render();
  }
  function vOrd() {
    var r = J().r, x = r.q[r.i], c = cuad(); if (!x) return '';
    var lleno = x.slots.every(function (s) { return s !== null; });
    var h = cabecera(r.i + (x.res === 'ok' ? 1 : 0), r.de); h += vidasH(r);
    if (r.hay.pasos && r.hay.idea) h += '<div class="nw3-modes" role="group" aria-label="Qué ordenar">' + [['pasos', 'Pasos de un proceso'], ['idea', idioma(c) ? 'Armar una frase' : 'Armar una idea']].map(function (m) { return '<button type="button" data-nwj="o-modo" data-m="' + m[0] + '" aria-pressed="' + (r.modo === m[0]) + '" class="' + (r.modo === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>';
    h += '<h2 class="nwj-h">' + esc(x.h) + '</h2><p class="nwj-mute nw3-osub">' + esc(x.sub) + '</p><ol class="nw3-slots">';
    x.slots.forEach(function (s, i) {
      var ch = s !== null ? x.chips.filter(function (q) { return q.id === s; })[0] : null, cls = !ch ? 'is-empty' : x.res && x.res !== 'ok' ? (ok2(ch.t) === ok2(x.partes[i]) ? 'is-ok' : 'is-no') : x.res === 'ok' ? 'is-ok' : 'is-in';
      h += '<li><button type="button" class="nw3-slot ' + cls + '" data-nwj="o-out" data-i="' + i + '"' + (!ch || x.res === 'ok' ? ' disabled' : '') + (x.lang ? ' lang="' + x.lang + '"' : '') + ' aria-label="Lugar ' + (i + 1) + (ch ? ': ' + esc(ch.t) + '. Toca para sacarla' : ', vacío') + '"><span class="nw3-sn">' + (i + 1) + '</span><span class="nw3-st">' + (ch ? esc(ch.t) : '') + '</span></button></li>';
    });
    h += '</ol><div class="nw3-chips">';
    x.mix.forEach(function (id) { if (x.slots.indexOf(id) >= 0) return; var ch = x.chips.filter(function (q) { return q.id === id; })[0]; h += '<button type="button" class="nw3-chip" data-nwj="o-in" data-id="' + id + '"' + (x.res === 'ok' ? ' disabled' : '') + (x.lang ? ' lang="' + x.lang + '"' : '') + '>' + esc(ch.t) + '</button>'; });
    h += '</div>' + (x.pista ? '<p class="nwj-hint">' + I.bulb + '<span><b>Pista:</b> ' + esc(x.pista) + '</span></p>' : '') + X.msgJ() + '</div><div class="nwj-ft">';
    if (x.res === 'ok') h += '<button type="button" class="nwj-btn" data-nwj="o-sig" autofocus>' + (r.i + 1 >= r.de ? 'Ver cómo me fue' : 'Siguiente') + '</button>';
    else h += '<div class="nw3-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="o-undo"' + (x.pila.length ? '' : ' disabled') + '>' + IC.undo + 'Deshacer</button><button type="button" class="nwj-btn" data-nwj="o-rev"' + (lleno ? '' : ' disabled') + '>Revisar</button></div>' +
      (x.int >= J().p.pi && !x.pistaUsada ? '<button type="button" class="nwj-btn nwj-alt" data-nwj="o-pista">' + I.bulb + 'Pista: ubicar una</button>' : '');
    return h + '</div>';
  }
  function ordIn(id) { var x = J().r.q[J().r.i], i = x.slots.indexOf(null); if (i < 0 || x.slots.indexOf(id) >= 0) return; x.slots[i] = id; x.pila.push(i); if (x.res) x.res = 'mal'; X.son('tap'); X.render(); }
  function ordOut(i) { var x = J().r.q[J().r.i]; if (x.slots[i] === null) return; x.slots[i] = null; x.pila = x.pila.filter(function (j) { return j !== i; }); X.render(); }
  function ordRev() {
    var r = J().r, x = r.q[r.i]; if (x.slots.indexOf(null) >= 0) return;
    var bien = x.slots.every(function (s, i) { var ch = x.chips.filter(function (q) { return q.id === s; })[0]; return ch && ok2(ch.t) === ok2(x.partes[i]); });
    x.int++;
    if (bien) { x.res = 'ok'; X.responder(x.k, true, x.int === 1); if (x.int > 1) X.decir('¡Ahora sí!', 'Todo en su lugar.', 'proud'); else X.decir('¡Perfecto!', 'Todo en su lugar a la primera.', 'cheer'); }
    else {
      x.res = 'mal'; r.err++; X.responder(x.k, false, x.int === 1 ? undefined : false);
      var malas = x.slots.filter(function (s, i) { var ch = x.chips.filter(function (q) { return q.id === s; })[0]; return !ch || ok2(ch.t) !== ok2(x.partes[i]); }).length;
      if (r.vmax) r.vidas = Math.max(0, r.vidas - 1);
      if (r.vmax && !r.vidas) { X.decir('Se acabaron las vidas', 'Lo que se te mezcló va a tu repaso. ¡Vuelve a intentarlo!', 'frustrated'); X.render(); ret(function () { if (J().r === r) X.terminar(true); }, 1400); return; }
      X.decir(malas === 1 ? 'Casi: hay una fuera de lugar' : 'Casi: hay ' + malas + ' fuera de lugar', 'Las verdes ya están bien. Toca una roja para sacarla.' + (r.vmax ? (r.vidas === 1 ? ' Te queda una vida.' : ' Te quedan ' + r.vidas + ' vidas.') : ''), 'frustrated');
    }
    X.render();
  }
  function ordPista() {
    var x = J().r.q[J().r.i];
    for (var i = 0; i < x.partes.length; i++) {
      var s = x.slots[i], ch = s !== null ? x.chips.filter(function (q) { return q.id === s; })[0] : null;
      if (ch && ok2(ch.t) === ok2(x.partes[i])) continue;
      var buena = x.chips.filter(function (q) { return ok2(q.t) === ok2(x.partes[i]) && x.slots.indexOf(q.id) < 0; })[0] || x.chips.filter(function (q) { return ok2(q.t) === ok2(x.partes[i]); })[0];
      var donde = x.slots.indexOf(buena.id); if (donde >= 0) x.slots[donde] = null;
      x.slots[i] = buena.id; x.pistaUsada = 1; x.res = null; x.pista = 'el lugar ' + (i + 1) + ' es «' + buena.t + '».'; break;
    }
    X.render();
  }
  function ordSig() { var r = J().r; r.i++; if (r.i >= r.de) return X.terminar(); X.decir('Toca en orden', 'Otra más.', 'happy'); X.render(); }

  /* =====================================================================
     ROMPECABEZAS DEL TEMA: cada concepto a su tema (o a su grupo); cada acierto pone una pieza del dibujo.
     El dibujo es una lámina: si la ronda sale bien, queda en Colección › Láminas, en el álbum de esa materia. */
  function fuentesRom(c) {
    var temas = (c.temas || []).filter(function (t) { return R.todas(c, t.id).length >= 2; });
    if (temas.length >= 2) return { tipo: 'temas', g: temas.map(function (t, i) { return { id: t.id, n: t.n, items: R.todas(c, t.id) }; }) };
    var gs = [];
    (c.temas || []).forEach(function (t) { (t.grupos || []).forEach(function (g, i) { var it = (g.items || []).filter(function (s) { return String(s).trim(); }); if (it.length >= 2 && g.n) gs.push({ id: t.id + ':g' + i, n: g.n, items: it.map(function (s, j) { return { id: 'g:' + t.id + ':' + i + ':' + j, f: s, b: '' }; }) }); }); });
    if (gs.length >= 2) return { tipo: 'grupos', g: gs };
    return null;
  }
  var COLG = ['#B79BFF', '#5AD594', '#FFCB3D', '#6CCBFF'];
  function iniRom() {
    var c = X.nuevaRonda('rom'); if (!c) return;
    var F = fuentesRom(c);
    if (!F) return X.aviso('Para el rompecabezas tu materia necesita al menos 2 temas con 2 tarjetas cada uno (o dos listas con nombre).');
    var L = lv(), G = Math.min(F.g.length, L <= 1 ? 2 : L <= 3 ? 3 : 4), grupos = R.mezclar(F.g).slice(0, G), per = Math.ceil(9 / G), items = [];
    grupos.forEach(function (g, gi) {
      g.col = COLG[gi % 4];
      var sel = F.tipo === 'temas' ? R.elegir(c, per, { tema: g.id }) : R.mezclar(g.items).slice(0, per);
      g.usa = {}; sel.forEach(function (k) { g.usa[k.id] = 1; items.push({ k: k, g: gi, def: F.tipo === 'temas' && L >= 4 && k.b && k.b.length <= 90 }); });
      g.ej = g.items.filter(function (k) { return !g.usa[k.id]; }).slice(0, 2).map(function (k) { return k.f; });
    });
    items = R.mezclar(items).slice(0, 9);
    var r = J().r; r.q = items; r.de = items.length; r.g = grupos; r.cnt = grupos.map(function () { return 0; }); r.ok = 0; r.orden = R.mezclar([0, 1, 2, 3, 4, 5, 6, 7, 8]); r.tipo = F.tipo;
    r.lam = window.NW_LAM ? NW_LAM.proxima(c.id) : null;
    X.decir('Ubica cada concepto', F.tipo === 'temas' ? 'Los grupos son los temas de tu materia.' : 'Los grupos son las listas de tu materia.', 'happy');
    X.render();
  }
  function lamArte(r, cls) { return window.NW_LAM && r.lam ? NW_LAM.svg(r.lam, cls) : '<svg viewBox="0 0 120 120" class="' + (cls || '') + '"><rect width="120" height="120" fill="#1C2F37"/></svg>'; }
  function vRom() {
    var r = J().r, x = r.q[r.i], c = cuad(), lg = lng(c), fin = !x, piezas = Math.round(r.ok / Math.max(1, r.de) * 9);
    var h = cabecera(r.ok, r.de) + '<div class="nw3-rp"><div class="nw3-pic" role="img" aria-label="Rompecabezas: ' + piezas + ' de 9 piezas">' + lamArte(r, 'nw3-lam') + '<div class="nw3-tiles">';
    for (var t = 0; t < 9; t++) h += '<i class="' + (r.orden.indexOf(t) < piezas ? 'is-out' : '') + '"></i>';
    h += '</div></div><div class="nw3-rq">' + (fin ? '<b class="nw3-rw">¡Listo!</b>' : '<small>¿A qué ' + (r.tipo === 'temas' ? 'tema' : 'grupo') + ' va?</small><b class="nw3-rw ' + tam(x.def ? x.k.b : x.k.f) + '" lang="' + (x.def ? lg.b : lg.f) + '">' + esc(x.def ? x.k.b : x.k.f) + '</b>' + (x.def ? '<small>(es lo que significa un concepto)</small>' : '<small>Cada acierto pone una pieza.</small>')) + '</div></div>';
    h += '<div class="nw3-grps">' + r.g.map(function (g, gi) {
      var verde = x && r.mal && x.g === gi;
      return '<button type="button" class="nw3-grp' + (verde ? ' is-ok' : r.mal === gi + 1 ? ' is-no' : '') + '" data-nwj="r-g" data-g="' + gi + '"' + (fin ? ' disabled' : '') + '><i style="background:' + g.col + '"></i><span><b>' + esc(g.n) + '</b>' + (g.ej.length ? '<small>' + esc(g.ej.join(', ')) + '…</small>' : '') + '</span><em>' + r.cnt[gi] + '</em></button>';
    }).join('') + '</div>' + X.msgJ() + '</div>';
    return h;
  }
  function romG(gi) {
    var r = J().r, x = r.q[r.i]; if (!x || r.mal) return;
    if (gi === x.g) {
      r.cnt[gi]++; r.ok++; r.mal = 0; X.responder(x.k, true, !x.vuelta);
      X.decir(r.ok >= r.de ? '¡Rompecabezas completo!' : '¡Una pieza más!', r.ok >= r.de ? 'Mira el dibujo.' : 'Ya se va viendo el dibujo.', 'happy');
      r.i++;
      if (r.i >= r.q.length) { X.render(); ret(function () { if (J().r === r) X.terminar(); }, 1300); return; }
    } else {
      r.err++; X.responder(x.k, false, !x.vuelta ? undefined : false); r.mal = gi + 1;
      X.decir('Ese va en otro ' + (r.tipo === 'temas' ? 'tema' : 'grupo'), 'Te lo marco en verde. Vuelve al final.', 'frustrated');
      if (!x.vuelta) r.q.push({ k: x.k, g: x.g, def: x.def, vuelta: 1 });
      X.render(); var xx = x;
      ret(function () { if (J().r === r && r.q[r.i] === xx) { r.mal = 0; r.i++; X.render(); } }, 1500);
      return;
    }
    X.render();
  }
  function alTerminarRom(f) {
    var r = J().r, c = cuad(); f.lam = null;
    if (f.gano && window.NW_LAM && c) f.lam = NW_LAM.ganar(c.id, r.lam);
    f.lamProx = r.lam;
  }
  function finRom(f) {
    var r = J().r;
    if (f.lam) return { t: '¡Rompecabezas completo!', arte: '<span class="nw3-lamfin">' + NW_LAM.svg(f.lam, 'nw3-lamb') + '</span>', s: 'Ganaste la lámina «' + NW_LAM.nombre(f.lam) + '».', top: '<p class="nwj-mute">Queda en tu Colección › Láminas, en el álbum de esta materia.</p>', otra: 'Otro rompecabezas' };
    if (f.gano) return { t: '¡Rompecabezas completo!', arte: '<span class="nw3-lamfin">' + lamArte(r, 'nw3-lamb') + '</span>', s: 'Ya tienes todas las láminas de esta materia.', otra: 'Otro rompecabezas' };
    return { t: 'Casi lo completas', arte: '<span class="nw3-lamfin is-dim">' + lamArte(r, 'nw3-lamb') + '</span>', s: f.bien + ' de ' + f.n + ' a la primera.', top: '<p class="nwj-mute">Con 6 de cada 10 a la primera, la lámina es tuya.</p>', otra: 'Probar de nuevo' };
  }

  /* =====================================================================
     ESCUCHA TUS APUNTES: la luciérnaga lee en voz alta (en el idioma de la materia) y respondes tocando o diciéndolo.
     Ritmo: más opciones y, desde el 3, el texto queda oculto (puedes mostrarlo como pista). */
  function iniEsc() {
    var c = X.nuevaRonda('esc'); if (!c || X.pocas(c, 3)) return;
    var p = J().p, l = lng(c), nop = Math.min(4, Math.max(2, p.op)), ks = R.elegir(c, p.n), prs = R.mezclar(preguntasDe(c)).slice(0, Math.ceil(p.n / 4)), Q = [];
    ks.forEach(function (k) {
      if (idioma(c)) Q.push({ k: k, voz: k.f, vl: l.f, txt: k.f, pre: '¿Qué significa?', op: opcionesDe(c, k, 'b', nop, p.pa), a: k.b, ol: l.b });
      else Q.push({ k: k, voz: k.b, vl: l.b, txt: k.b, pre: '¿De qué concepto habla?', op: opcionesDe(c, k, 'f', nop, p.pa), a: k.f, ol: l.f });
    });
    prs.forEach(function (q) { Q.splice(rnd(Q.length + 1), 0, { k: { id: q.id, f: q.q, b: q.a }, voz: q.q, vl: l.b, txt: q.q, pre: 'Pregunta de tu materia', op: opsPregunta(c, q, nop, p.pa), a: q.a, ol: l.b }); });
    Q = Q.filter(function (x) { return x.op.length >= 2; }).slice(0, p.n);
    Q.forEach(function (x) { x.fuera = {}; x.int = 0; });
    var r = J().r; r.q = Q; r.de = Q.length; r.oculto = p.lv >= 3 && !p.calm; r.habla = -1;
    X.decir(hayVoz ? 'Escucha y elige' : 'Este navegador no tiene voz', hayVoz ? (r.oculto ? 'Con tu ritmo, el texto queda oculto. Si lo necesitas, toca «Ver el texto».' : 'Toca «Repetir» las veces que quieras.') : 'Te muestro el texto para que igual puedas jugar.', 'happy');
    X.render();
  }
  function vEsc() {
    var r = J().r, x = r.q[r.i]; if (!x) return '';
    var ver = !r.oculto || x.ver || x.hecha || !hayVoz;
    var h = cabecera(r.i, r.de) + '<div class="nw3-ec"><div class="nw3-wave' + (r.hablando ? ' is-on' : '') + '" aria-hidden="true">';
    for (var b = 0; b < 12; b++) h += '<i style="--d:' + (-(b * .13)).toFixed(2) + 's;--s:' + (.6 + ((b * 7) % 5) / 8).toFixed(2) + 's"></i>';
    h += '</div><small>' + esc(x.pre) + '</small>' + (ver ? '<p class="nw3-et" lang="' + x.vl + '">«' + esc(x.txt) + '»</p>' : '<p class="nw3-et is-h">El texto está oculto</p>') +
      '<div class="nw3-eb">' + (hayVoz ? '<button type="button" class="nwj-sm" data-nwj="e-rep">' + IC.rep + 'Repetir</button><button type="button" class="nwj-sm" data-nwj="e-lento">' + IC.lento + 'Más lento</button>' : '') + (!ver ? '<button type="button" class="nwj-sm" data-nwj="e-ver">' + IC.ojo + 'Ver el texto</button>' : '') + '</div></div>';
    h += '<div class="nwj-ops n' + (x.op.length >= 4 ? 4 : 2) + '">' + x.op.map(function (o, i) {
      var st = x.hecha && o === x.a ? 'is-ok' : x.fuera[i] ? 'is-no' : '';
      return '<button type="button" class="nwj-op ' + st + '" data-nwj="e-op" data-i="' + i + '"' + (x.hecha || x.fuera[i] ? ' disabled' : '') + ' lang="' + x.ol + '">' + esc(o) + '</button>';
    }).join('') + '</div>';
    if (SR && !x.hecha) h += '<button type="button" class="nw3-mic' + (r.oyendo ? ' is-on' : '') + '" data-nwj="e-mic" aria-pressed="' + !!r.oyendo + '">' + IC.mic + (r.oyendo ? 'Te escucho… toca para terminar' : 'O dilo en voz alta') + '</button>';
    if (r.oido) h += '<p class="nwj-mute nw3-oido">Escuché: «' + esc(r.oido) + '»</p>';
    h += X.msgJ() + '<p class="nwj-mute">' + (idioma(cuad()) ? 'La voz habla en el idioma de tu materia.' : 'La voz lee tus apuntes con la voz del navegador.') + '</p></div><div class="nwj-ft">';
    h += x.hecha ? '<button type="button" class="nwj-btn" data-nwj="e-sig" autofocus>' + (r.i + 1 >= r.de ? 'Ver cómo me fue' : 'Siguiente') + '</button>' : '<button type="button" class="nwj-btn nwj-alt" data-nwj="e-pista"' + (x.op.length <= 2 || x.pista ? ' disabled' : '') + '>' + I.bulb + 'Pista: sacar opciones</button>';
    return h + '</div>';
  }
  function leerEsc(rate) {
    var r = J().r, x = r.q[r.i]; if (!x) return;
    hablar(x.voz, x.vl, rate || .92, function () { if (J().r !== r) return; r.hablando = 1; var w = X.ov() && X.ov().querySelector('.nw3-wave'); if (w) w.classList.add('is-on'); },
      function () { if (J().r !== r) return; r.hablando = 0; var w = X.ov() && X.ov().querySelector('.nw3-wave'); if (w) w.classList.remove('is-on'); });
  }
  function despuesEsc() { var r = J().r; if (!r || !r.q || r.habla === r.i) return; r.habla = r.i; leerEsc(); }
  function opEsc(i) {
    var r = J().r, x = r.q[r.i]; if (!x || x.hecha || x.fuera[i]) return;
    callar(); r.oyendo = 0;
    var bien = x.op[i] === x.a, primera = !x.int; x.int++;
    if (bien) { x.hecha = 1; X.responder(x.k, primera, true); if (!primera) X.decir('¡Ahora sí!', 'La guardo para repasar igual.', 'proud'); }
    else { x.fuera[i] = 1; r.err++; X.responder(x.k, false); if (x.int >= J().p.pi && !x.pista) quitarEsc(x); }
    X.render();
  }
  function quitarEsc(x) { var m = []; x.op.forEach(function (o, i) { if (o !== x.a && !x.fuera[i]) m.push(i); }); R.mezclar(m).slice(0, Math.ceil(m.length / 2)).forEach(function (i) { x.fuera[i] = 1; }); x.pista = 1; }
  function micEsc() {
    var r = J().r, x = r.q[r.i]; if (!x) return;
    if (r.oyendo) { parar(); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    r.oyendo = 1; r.oido = ''; X.render();
    escuchar(x.ol, {
      texto: function (t) { if (J().r !== r) return; r.oido = t; var e = X.ov() && X.ov().querySelector('.nw3-oido'); if (e) e.textContent = 'Escuché: «' + t + '»'; },
      error: function (e) { if (J().r !== r) return; r.oyendo = 0; X.decir(e === 'not-allowed' || e === 'service-not-allowed' ? 'No tengo permiso para el micrófono' : 'No te pude escuchar', e === 'not-allowed' || e === 'service-not-allowed' ? 'Puedes darlo en la configuración del navegador. Mientras, toca la respuesta.' : 'Prueba de nuevo o toca la respuesta.', 'happy'); X.render(); },
      fin: function (t) {
        if (J().r !== r || r.q[r.i] !== x || x.hecha) return; r.oyendo = 0;
        if (!t) { X.render(); return; }
        var best = -1, sc = 0; x.op.forEach(function (o, i) { if (x.fuera[i]) return; var s = R.corregir(t, o).ok ? 1 : Math.max(R.parecido(t, o), ok2(t).indexOf(ok2(o)) >= 0 && ok2(o).length > 2 ? .9 : 0); if (s > sc) { sc = s; best = i; } });
        if (best >= 0 && sc >= .55) opEsc(best); else { X.decir('No te entendí del todo', 'Escuché «' + t + '». Prueba de nuevo o toca la respuesta.', 'happy'); X.render(); }
      }
    });
  }

  /* ---------- registro en el motor de la D2 ---------- */
  function clic(a, b) {
    var r = J().r;
    switch (a) {
      case 'c-flip': flipCar(+b.dataset.i); return;
      case 'd-op': opDue(+b.dataset.i); return;
      case 'd-sig': sigDue(); return;
      case 'o-in': ordIn(b.dataset.id); return;
      case 'o-out': ordOut(+b.dataset.i); return;
      case 'o-undo': var x = r.q[r.i], j = x.pila.pop(); if (j !== undefined) { x.slots[j] = null; if (x.res) x.res = 'mal'; } X.render(); return;
      case 'o-rev': ordRev(); return;
      case 'o-pista': ordPista(); return;
      case 'o-sig': ordSig(); return;
      case 'o-modo': if (r.modo !== b.dataset.m) iniOrd({ modo: b.dataset.m }); return;
      case 'r-g': romG(+b.dataset.g); return;
      case 'e-rep': leerEsc(); return;
      case 'e-lento': leerEsc(.6); return;
      case 'e-ver': r.q[r.i].ver = 1; X.render(); return;
      case 'e-op': opEsc(+b.dataset.i); return;
      case 'e-mic': micEsc(); return;
      case 'e-pista': quitarEsc(r.q[r.i]); X.render(); return;
      case 'e-sig': callar(); r.oido = ''; r.i++; if (r.i >= r.de) X.terminar(); else X.render(); return;
    }
  }
  function limpiar() { callar(); try { if (hayVoz) speechSynthesis.cancel(); } catch (e) {} }
  /* el cartel «Uff» y la pestaña oculta pausan el reloj del duelo (la D2 ya pausa las animaciones con la pestaña oculta) */
  setInterval(function () {
    var j = J(); if (!X.ov() || j.v !== 'due' || !j.anims) return;
    var u = !!D.getElementById('nw-uff');
    j.anims.forEach(function (a) { try { if (u && a.playState === 'running') a.pause(); else if (!u && !D.hidden && a.playState === 'paused') { var x = j.r.q[j.r.i]; if (x && !x.hecha) a.play(); } } catch (e) {} });
  }, 400);
  CJ.ext('car', { ini: iniCar, v: vCar, clic: clic, despues: despuesCar, fin: finCar, limpiar: limpiar });
  CJ.ext('due', { ini: iniDue, v: vDue, clic: clic, despues: despuesDue, alTerminar: alTerminarDue, fin: finDue, limpiar: limpiar });
  CJ.ext('ord', { ini: function (o) { iniOrd(o); }, otra: function (j) { return { modo: j.r && j.r.modo }; }, v: vOrd, clic: clic });
  CJ.ext('rom', { ini: function () { if (window.NW_LAM) return iniRom(); X.setJ({ v: 'carga', g: 'rom' }); X.render(); CJ.cargar('js/laminas.js').then(iniRom, iniRom); }, v: vRom, clic: clic, alTerminar: alTerminarRom, fin: finRom });
  CJ.ext('esc', { ini: iniEsc, v: vEsc, clic: clic, despues: despuesEsc, limpiar: limpiar });
  window.NW_CJ3 = { hablar: hablar, escuchar: escuchar, callar: callar, parar: parar, SR: !!SR, voz: hayVoz, fuentesOrd: fuentesOrd, fuentesRom: fuentesRom };
})();
