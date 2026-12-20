/* Mi Luciérnaga · Etapa D2 · Juegos con tu materia.  window.NW_CJUEGOS
   Estudiar · Cadena de parejas · Preguntas · Lluvia de cartas · pantalla "Tu ritmo".
   - Leen la materia elegida (NW_CUAD) y se adaptan con NW_RITMO (ritmo 1–5, modo tranquilo).
   - Alemán A1 no se toca: con A1 elegido, Juegos queda igual que siempre.
   - Ventana propia [data-nw-ov] (el Volver del celular la cierra). Sonidos y "Uff" con snd.ok/snd.bad de siempre.
   - ◆: al terminar una ronda bien jugada (60 % o más a la primera) se suma según el ritmo, +5 si no hubo errores.
     Tope diario de ◆ con materias (TOPE), para que nadie arme materias para juntar puntos. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!C || !R) return;
  var OV = null, J = {}, TOPE = 60, KP = 'a1:nwj:pay', timers = [];
  var VOZ = { de: 'de-DE', es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', it: 'it-IT' };
  var GJ = {
    est: { n: 'Estudiar', d: 'Tus tarjetas, con más repaso de lo que te cuesta.', c: '#B79BFF', i: '≡' },
    par: { n: 'Cadena de parejas', d: 'Une cada palabra con lo que significa.', c: '#5AD594', i: '⇄' },
    pre: { n: 'Preguntas', d: 'Las preguntas de tu materia, una a una.', c: '#FFCB3D', i: '?' },
    llu: { n: 'Lluvia de cartas', d: 'Atrapa la respuesta antes de que caiga.', c: '#6CCBFF', i: '↓' }
  };
  /* Etapa D3: los juegos nuevos viven en sus propios archivos y se descargan recién al abrirlos (f = archivo) */
  var J3 = 'js/cuaderno-juegos3.js';
  GJ.car = { n: 'Cartas misteriosas', d: 'Dalas vuelta y encuentra los pares.', c: '#FF85B4', i: '?', f: J3 };
  GJ.esc = { n: 'Escucha tus apuntes', d: 'La luciérnaga te lee la pregunta y tú respondes.', c: '#6CCBFF', i: '♪', f: J3 };
  GJ.due = { n: 'Duelo de preguntas', d: 'Verdadero o falso y opción múltiple contra Chispa.', c: '#FF8576', i: '⚡', f: J3 };
  GJ.ord = { n: 'Ordena la idea', d: 'Arma una definición o los pasos de un proceso.', c: '#5AD594', i: '↕', f: J3 };
  GJ.rom = { n: 'Rompecabezas del tema', d: 'Ubica cada concepto en su tema y gana una lámina.', c: '#FF85B4', i: '◧', f: J3 };
  GJ.dec = { n: 'Dilo en voz alta', d: 'Explica, pronuncia o grábate como en un oral.', c: '#6CCBFF', i: '◉', f: 'js/cuaderno-voz.js' };
  GJ.ave = { n: 'Aventuras', d: 'Misiones con tu luciérnaga, armadas con tus temas.', c: '#B79BFF', i: '★', f: 'js/aventuras.js' };
  var ORDEN = ['est', 'par', 'pre', 'llu'];
  var GRUPOS = [['Memoria y repaso', ['est', 'par', 'car', 'esc']], ['Rapidez', ['llu', 'due']], ['Entender', ['pre', 'ord', 'rom']], ['En voz alta', ['dec']], ['Historias', ['ave']]];
  var EXT = {}, CARGA = {};
  /* carga diferida de un archivo de juegos (script clásico: anda también por file://) */
  function cargar(f) {
    if (CARGA[f]) return CARGA[f];
    CARGA[f] = new Promise(function (ok, no) {
      var sc = D.createElement('script'); sc.src = f + (/\?/.test(f) ? '' : '?v=g110'); sc.async = true;
      sc.onload = function () { ok(); }; sc.onerror = function () { delete CARGA[f]; no(new Error('carga')); };
      D.head.appendChild(sc);
    });
    return CARGA[f];
  }
  /* sus estilos también se descargan recién al abrir (css/cuaderno-juegos3.css) */
  function cargarCss(f) {
    if (CARGA[f]) return CARGA[f];
    CARGA[f] = new Promise(function (ok) {
      var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = f; l.onload = function () { ok(); }; l.onerror = function () { delete CARGA[f]; ok(); };
      D.head.appendChild(l); setTimeout(ok, 4000);
    });
    return CARGA[f];
  }
  var CSS3 = 'css/cuaderno-juegos3.css?v=g110';
  function ext(k, def) { EXT[k] = def; if (def.v) V[k] = def.v; if (def.vistas) for (var n in def.vistas) V[n] = def.vistas[n]; if (def.meta) Object.assign(GJ[k] = GJ[k] || {}, def.meta); }
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function S() { try { return typeof snd !== 'undefined' ? snd : null; } catch (e) { return null; } }
  function son(k) { var s = S(); try { if (s && s[k]) s[k](); } catch (e) {} }
  function ff(mood, cls) { var s = ''; try { s = window.NW_firefly ? NW_firefly(0, { mood: mood || 'happy' }) : ''; } catch (e) {} return '<span class="nwj-ff ' + (cls || '') + '" aria-hidden="true">' + s + '</span>'; }
  function hablar(t, lang) { try { var u = new SpeechSynthesisUtterance(t); u.lang = VOZ[lang] || 'es-ES'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  /* TMP: jugar con una materia sin cambiar lo que tienes elegido (desde «Con tus materias» con Alemán A1 elegido) */
  var TMP = '';
  function actReal() { var id = C.active(); return id && id !== 'a1' ? C.get(id) : null; }
  function act() { if (TMP) { var t = C.get(TMP); if (t) return t; TMP = ''; } return actReal(); }
  function barras(lv, cls) { var h = '<span class="nwj-bars ' + (cls || '') + '" aria-hidden="true">'; for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= lv ? 'on' : '') + '" style="height:' + (4 + i * 2) + 'px"></i>'; return h + '</span>'; }
  var I = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>'
  };

  /* ================= Juegos: la pantalla de siempre, con tu materia arriba ================= */
  function secH(c) {
    var e = R.estado(c.id), h = '<button type="button" class="nwj-chip" data-nwj="sel" style="--cc:' + esc(c.col) + '" aria-label="Jugando con ' + esc(c.n) + '. Cambiar"><i></i>Con ' + esc(c.n) + I.down + '</button>';
    var pv = R.practica(c.id), TT = (c.temas || []).filter(function (t) { return (t.cards || []).length; });
    h += '<div class="nwj-prac"><label for="nwj-prac">¿Qué practicas?</label><select id="nwj-prac" data-nwj-sel="prac"><option value="todo"' + (pv === 'todo' ? ' selected' : '') + '>Toda la materia</option><option value="visto"' + (pv === 'visto' ? ' selected' : '') + '>Lo que ya viste en Aprender</option>' +
      TT.map(function (t) { return '<option value="' + esc(t.id) + '"' + (pv === t.id ? ' selected' : '') + '>Solo: ' + esc(t.n) + '</option>'; }).join('') + '</select></div>';
    h += '<button type="button" class="nwj-rcard" data-nwj="rit">' + ff('happy') + '<span><b>Se adaptan solos · ritmo ' + e.lv + ' de 5</b><small>Primero sale lo que te cuesta y lo que hace días no repasas. Si aciertas seguido, el ritmo sube (más opciones, más parecidas, más rápido); si te cuesta, baja. Ver tu ritmo →</small></span></button>';
    GRUPOS.forEach(function (gr) {
      /* g110 · «Escucha tus apuntes» es para idiomas: en las demás materias no suma nada */
      var ks = gr[1].filter(function (k) { return k !== 'esc' || R.esIdioma(c); }); if (!ks.length) return;
      h += '<h3 class="nwj-gh">' + gr[0] + '</h3><div class="nwj-grid">' + ks.map(function (k) { var g = GJ[k]; return '<button type="button" class="nwj-gc" data-nwj="go" data-g="' + k + '"><span class="nwj-tile" style="background:' + g.c + '">' + g.i + '</span><span class="nwj-gt"><b>' + g.n + '</b><small>' + g.d + '</small></span><span class="nwj-gl">' + barras(e.lv) + '<small>' + (e.calm ? 'Tranquilo' : 'Ritmo ' + e.lv) + '</small></span></button>'; }).join('') + '</div>';
    });
    h += '<p class="nwj-more">Vienen más juegos: cada uno nuevo va a funcionar con cualquier materia.</p>';
    h += '<p class="nwj-a1">Los de abajo son solo de <b>Alemán A1</b> (verbos y frases en alemán). Para volver al curso, elige «Alemán A1» arriba.</p>';
    return h;
  }
  function pintar() {
    var v = $('v34-view'), c = actReal(), on = !!(c && nav() === 'juegos' && v);
    try { conA1(v, !on && nav() === 'juegos'); } catch (e) {}
    H.classList.toggle('nwj-on', on);
    var s = $('nwj-sec');
    if (!on) { if (s) s.remove(); return; }
    var head = v.querySelector('.v34-head'), html = secH(c);
    if (!s) { s = D.createElement('section'); s.id = 'nwj-sec'; s.setAttribute('aria-label', 'Juegos con ' + c.n); }
    var ban = $('nwa-ban'); if (ban && ban.parentNode === v) head = ban;
    if (head && s.previousElementSibling !== head) head.insertAdjacentElement('afterend', s);
    else if (!head && s.parentNode !== v) v.insertBefore(s, v.firstChild);
    if (s.dataset.h !== html) { s.innerHTML = html; s.dataset.h = html; }
  }
  function repintar() { var s = $('nwj-sec'); if (s) s.dataset.h = ''; pintar(); }

  /* ================= Ventana ================= */
  function ov() {
    if (!OV) {
      OV = D.createElement('div'); OV.id = 'nwj-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
      OV.addEventListener('click', clic); OV.addEventListener('keydown', tecla); OV.addEventListener('submit', function (e) { e.preventDefault(); });
      D.body.appendChild(OV); D.body.classList.add('nwj-lock'); window.__NWJ_ON = 1;
    }
    return OV;
  }
  function limpiar() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; if (J.anims) J.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); J.anims = []; for (var k in EXT) if (EXT[k].limpiar) try { EXT[k].limpiar(); } catch (e) {} }
  function cerrar() {
    limpiar(); try { speechSynthesis.cancel(); } catch (e) {}
    if (J.cid) R.ahora(J.cid);
    if (OV) { OV.remove(); OV = null; } D.body.classList.remove('nwj-lock'); window.__NWJ_ON = 0; J = {}; TMP = ''; repintar();
  }
  function render() {
    var o = ov(), f = V[J.v]; if (!f) return cerrar();
    o.setAttribute('aria-label', J.v === 'rit' ? 'Tu ritmo' : J.v === 'fin' ? 'Ronda completa' : (GJ[J.g] || {}).n || 'Juego');
    o.setAttribute('data-g', J.g || J.v || '');
    /* g110b · misma pantalla del mismo juego (y misma pregunta): se queda donde estabas, no salta arriba */
    var clave = (J.v || '') + ':' + (J.g || '') + ':' + (J.r ? J.r.i : ''), mismo = o.dataset.k === clave, sc0 = o.querySelector('.nwj-sc'), y0 = sc0 && mismo ? sc0.scrollTop : 0;
    o.innerHTML = '<div class="nwj-pn">' + f() + '</div><div class="nwj-live" aria-live="polite">' + esc(J.live || '') + '</div>'; o.dataset.k = clave;
    if (mismo && y0) { var sc1 = o.querySelector('.nwj-sc'); if (sc1) sc1.scrollTop = y0; }
    var fo = o.querySelector('[autofocus]'); if (fo) try { fo.focus({ preventScroll: true }); } catch (e) {}
    if (J.v === 'llu' && J.r && !J.r.fin) caer();
    var xe = EXT[J.v] || EXT[J.g]; if (xe && xe.despues) try { xe.despues(o); } catch (e) {}
  }
  function topJ(n, de) {
    return '<div class="nwj-top"><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Salir del juego">' + I.x + '</button>' +
      '<div class="nwj-pbar" role="progressbar" aria-label="Avance de la ronda" aria-valuemin="0" aria-valuemax="' + de + '" aria-valuenow="' + n + '"><i style="width:' + Math.round(n / Math.max(1, de) * 100) + '%"></i></div><span class="nwj-cnt">' + n + '/' + de + '</span></div>';
  }
  function capJ() {
    var c = C.get(J.cid), e = R.estado(J.cid);
    return '<div class="nwj-cap"><span style="color:' + esc(c ? c.col : '#5AD594') + '">' + esc(c ? c.n : '') + ' · ' + esc(GJ[J.g].n) + '</span><span class="nwj-rb">' + (e.calm ? 'Tranquilo' : 'Ritmo ' + e.lv) + barras(e.calm ? 0 : e.lv) + '</span></div>';
  }
  function msgJ() {
    var m = J.m || {};
    return '<div class="nwj-msg">' + ff(m.mood || 'happy') + '<div><b>' + esc(m.t || '') + '</b><span>' + esc(m.s || '') + '</span></div></div>';
  }
  function decir(t, s, mood) { J.m = { t: t, s: s, mood: mood }; J.live = t + '. ' + (s || ''); }

  /* ---------- respuesta común a todos los juegos ---------- */
  function responder(k, ok, primera) {
    /* el sonido de siempre ya avisa la respuesta (estudio:respuesta) y activa el "Uff"; si no hay sonido, avisamos a mano */
    if (S()) son(ok ? 'ok' : 'bad'); else emit('estudio:respuesta', { ok: ok, juego: 'cuaderno-' + J.g });
    var r = R.registrar(J.cid, k && k.id, ok);
    if (primera !== false && k) { if (!J.r.vistas[k.id]) { J.r.vistas[k.id] = 1; J.r.res.push({ id: k.id, ok: ok }); if (!ok) J.r.malas.push(k); } }
    if (ok) {
      J.racha = (J.racha || 0) + 1;
      if (r.sube) decir('¡Vienes de racha!', 'Sube al ritmo ' + r.lv + ': ' + queCambia(r.lv), 'cheer');
      else decir(['¡Eso!', '¡Muy bien!', '¡Así se hace!', '¡Me haces brillar!'][J.racha % 4], r.run === 2 ? 'Una más seguida y subo el ritmo.' : 'Seguimos.', 'happy');
    } else {
      J.racha = 0;
      decir('Uff, esta costó', (r.baja ? 'Bajo un poco el ritmo. ' : '') + 'La guardo para repasar. Nadie más la ve.', 'frustrated');
    }
    return r;
  }
  function queCambia(lv) { var p = R.TAB[lv]; return p.op + ' opciones' + (p.pa >= .5 ? ', más parecidas' : '') + (p.es ? ' y a veces vas a escribir' : '') + '.'; }
  function nuevaRonda(g, extra) {
    var c = act() || C.get(J.cid); if (!c) return false;
    var p = R.params(c.id);
    J = { v: g, g: g, cid: c.id, p: p, m: null, racha: 0, anims: [], r: { i: 0, res: [], malas: [], vistas: {}, err: 0, fin: false } };
    Object.assign(J.r, extra || {});
    return c;
  }
  function pocas(c, min) {
    var n = R.todas(c).length; if (n >= min) return false;
    abrirAviso('Tu materia necesita al menos ' + min + ' tarjetas completas para este juego (tiene ' + n + ').');
    return true;
  }
  function abrirAviso(t) { J = { v: 'aviso', txt: t, g: 'est' }; render(); }

  /* ================= Estudiar ================= */
  function iniEst(solo) {
    var c = nuevaRonda('est'); if (!c || pocas(c, 1)) return;
    var q = R.elegir(c, solo ? solo.length : J.p.n, solo ? { solo: solo } : null);
    J.r.q = q.map(function (k) { var d = (c.prog.k || {})[k.id]; return { k: k, esc: !!(J.p.es && d && d.ok >= 2 && Math.random() < J.p.es) }; });
    J.r.de = J.r.q.length; J.r.repaso = !!solo;
    decir(solo ? 'Repasamos lo que te cuesta' : 'Toca la tarjeta para darla vuelta', solo ? 'Sin prisa: una a una.' : 'Después me cuentas si la sabías.', 'happy');
    render();
  }
  function vEst() {
    var r = J.r, it = r.q[r.i], c = C.get(J.cid); if (!it) return '';
    var k = it.k, lang = c.lang || { f: 'es', b: 'es' }, h = topJ(Math.min(r.i, r.de), r.de) + '<div class="nwj-sc">' + capJ();
    if (it.esc) {
      h += '<div class="nwj-flash is-w"><b lang="' + lang.f + '">' + esc(k.f) + '</b>' + (r.vis ? '<span lang="' + lang.b + '">' + esc(k.b) + '</span>' + (k.x ? '<small>' + esc(k.x) + '</small>' : '') : '<small>Escribe lo que significa</small>') + '</div>';
      if (!r.vis) h += '<form class="nwj-wr" data-nwj-f="est"><label class="nwj-sr" for="nwj-in">Tu respuesta</label><input id="nwj-in" class="nwj-in" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + lang.b + '" placeholder="Tu respuesta" autofocus>' +
        (r.pista ? '<p class="nwj-hint">' + I.bulb + '<span><b>Pista:</b> empieza con «' + esc(pistaDe(k.b)) + '»</span></p>' : '') + '</form>';
      else h += '<p class="nwj-res ' + (r.ok ? 'is-ok' : 'is-no') + '">' + (r.ok ? (r.casi ? '¡Bien! (con un detalle de tipeo)' : '¡Bien escrita!') : 'Era: «' + esc(k.b) + '»') + '</p>';
    } else {
      h += '<button type="button" class="nwj-flash' + (r.vis ? ' is-v' : '') + '" data-nwj="flip" aria-label="' + (r.vis ? 'Tarjeta dada vuelta' : 'Toca para ver lo que significa') + '"><b lang="' + lang.f + '">' + esc(k.f) + '</b>' +
        (r.vis ? '<span lang="' + lang.b + '">' + esc(k.b) + '</span>' + (k.x ? '<small>' + esc(k.x) + '</small>' : '') : '<small>Toca para ver lo que significa</small>') + '</button>';
    }
    h += (R.esIdioma(C.get(J.cid)) ? '<button type="button" class="nwj-sm" data-nwj="voz">' + I.vol + 'Escuchar</button>' : '') + msgJ() + '</div><div class="nwj-ft">';
    if (it.esc) h += r.vis ? '<button type="button" class="nwj-btn" data-nwj="sig" autofocus>Seguir</button>' : '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="pista"' + (r.pista ? ' disabled' : '') + '>' + I.bulb + 'Pista</button><button type="button" class="nwj-btn" data-nwj="comp">Comprobar</button></div>';
    else h += r.vis ? '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="ans" data-ok="0">Todavía no</button><button type="button" class="nwj-btn nwj-go" data-nwj="ans" data-ok="1">¡La sé!</button></div>' : '<button type="button" class="nwj-btn" data-nwj="flip">Ver lo que significa</button>';
    return h + '</div>';
  }
  function pistaDe(s) { s = String(s || ''); var n = Math.max(1, Math.min(4, Math.ceil(s.length / 4))); return s.slice(0, n) + '…'; }
  function estSig(ok) {
    var r = J.r, it = r.q[r.i];
    if (ok === false && !it.vuelta) { it = { k: it.k, esc: false, vuelta: 1 }; r.q.push(it); }
    r.i++; r.vis = false; r.pista = false; r.ok = null; r.casi = false;
    if (r.i >= r.q.length) return terminar();
    render();
  }

  /* ================= Cadena de parejas ================= */
  function iniPar() {
    var c = nuevaRonda('par'); if (!c || pocas(c, 3)) return;
    var n = Math.min(J.p.pj, R.todas(c).length), base = R.elegir(c, Math.min(R.todas(c).length, n * 2)), sel = [];
    if (J.p.pa >= .5 && base.length > n) { /* con más ritmo: parejas que se parecen entre sí */
      sel.push(base[0]); var resto = base.slice(1);
      while (sel.length < n && resto.length) { resto.sort(function (a, b) { return R.parecido(b.b, sel[0].b) - R.parecido(a.b, sel[0].b); }); sel.push(resto.shift()); }
    } else sel = base.slice(0, n);
    J.r.k = sel; J.r.izq = R.mezclar(sel); J.r.der = R.mezclar(sel); J.r.ok = {}; J.r.sel = null; J.r.mal = null; J.r.fallos = {}; J.r.de = sel.length;
    decir('Toca una palabra', 'Después, lo que significa a la derecha.', 'happy');
    render();
  }
  function vPar() {
    var r = J.r, c = C.get(J.cid), lang = c.lang || { f: 'es', b: 'es' }, n = Object.keys(r.ok).length;
    var h = topJ(n, r.de) + '<div class="nwj-sc">' + capJ() + '<h2 class="nwj-h">Une cada palabra con lo que significa</h2><div class="nwj-pairs"><div>';
    r.izq.forEach(function (k) { var st = r.ok[k.id] ? 'is-ok' : r.sel === k.id ? 'is-sel' : ''; h += '<button type="button" class="nwj-pc ' + st + '" data-nwj="pi" data-id="' + k.id + '" aria-pressed="' + (r.sel === k.id) + '"' + (r.ok[k.id] ? ' disabled' : '') + ' lang="' + lang.f + '">' + esc(k.f) + '</button>'; });
    h += '</div><div>';
    r.der.forEach(function (k) { var st = r.ok[k.id] ? 'is-ok' : r.mal === k.id ? 'is-no' : ''; h += '<button type="button" class="nwj-pc ' + st + '" data-nwj="pd" data-id="' + k.id + '"' + (r.ok[k.id] ? ' disabled' : '') + ' lang="' + lang.b + '">' + esc(k.b) + '</button>'; });
    h += '</div></div>';
    if (r.pista) h += '<p class="nwj-hint">' + I.bulb + '<span><b>Pista:</b> ' + esc(r.pista) + '</span></p>';
    return h + msgJ() + '</div><div class="nwj-ft"><button type="button" class="nwj-btn nwj-alt" data-nwj="otra">Empezar de nuevo</button></div>';
  }
  function parDer(id) {
    var r = J.r; if (!r.sel || r.ok[id]) return;
    var k = r.k.filter(function (x) { return x.id === r.sel; })[0];
    if (id === r.sel) { r.ok[id] = 1; r.sel = null; r.mal = null; r.pista = ''; responder(k, true); if (Object.keys(r.ok).length >= r.de) return timers.push(setTimeout(terminar, 700)), render(); }
    else {
      r.mal = id; r.err++; r.fallos[k.id] = (r.fallos[k.id] || 0) + 1; responder(k, false);
      if (r.fallos[k.id] >= J.p.pi) r.pista = '«' + k.f + '» ' + (k.x ? '→ ' + k.x : 'empieza con «' + pistaDe(k.b) + '»');
    }
    render();
  }

  /* ================= Preguntas ================= */
  function preguntasDe(c) {
    var out = [];
    (c.temas || []).forEach(function (t) { (t.preguntas || []).forEach(function (q, i) { if (q.q && q.a) out.push({ id: 'q:' + t.id + ':' + i, q: q.q, a: q.a, mal: q.mal || [], por: q.por || '', tema: t.id, tipo: 'q' }); }); });
    return out;
  }
  function iniPre() {
    var c = nuevaRonda('pre'); if (!c || pocas(c, 3)) return;
    var p = J.p, n = p.n, propias = R.mezclar(preguntasDe(c)).slice(0, Math.ceil(n / 3)), ks = R.elegir(c, n - propias.length), Q = [];
    ks.forEach(function (k, i) {
      var inv = p.lv >= 3 && i % 3 === 2, d = (c.prog.k || {})[k.id], es = !!(p.es && d && d.ok >= 2 && Math.random() < p.es);
      Q.push(inv ? { k: k, q: R.pregunta(c, k, 'f'), a: k.f, lado: 'f', esc: es } : { k: k, q: R.pregunta(c, k, 'b'), a: k.b, lado: 'b', esc: es });
    });
    var otras = preguntasDe(c);
    propias.forEach(function (q) {
      var dis = (q.mal || []).concat(otras.filter(function (x) { return x.id !== q.id && R.norm(x.a) !== R.norm(q.a); }).map(function (x) { return x.a; }));
      dis = dis.concat(R.distractores(c, { id: '', b: q.a, f: q.q, tema: q.tema }, p.op, p.pa, 'b'));
      Q.push({ k: { id: q.id, f: q.q, b: q.a }, q: q.q, a: q.a, lado: 'b', esc: false, dis: dis, por: q.por || '' });
    });
    Q = R.mezclar(Q);
    Q.forEach(function (x) {
      var dis = (x.dis || R.distractores(c, x.k, p.op - 1, p.pa, x.lado));
      var vis = {}, op = [x.a]; vis[R.norm(x.a)] = 1;
      dis.forEach(function (d) { if (op.length < p.op && !vis[R.norm(d)]) { vis[R.norm(d)] = 1; op.push(d); } });
      x.op = R.mezclar(op); x.fuera = {}; x.int = 0;
      if (x.op.length < 2) x.esc = true;
    });
    J.r.q = Q; J.r.de = Q.length;
    decir('Elige la respuesta', p.lv >= 3 ? 'Ojo: algunas se parecen.' : 'Sin prisa.', 'happy');
    render();
  }
  function vPre() {
    var r = J.r, x = r.q[r.i], c = C.get(J.cid), lang = c.lang || { f: 'es', b: 'es' }; if (!x) return '';
    var h = topJ(r.i, r.de) + '<div class="nwj-sc">' + capJ() + '<h2 class="nwj-q">' + esc(x.q) + '</h2>';
    if (x.esc) {
      if (!x.hecha) h += '<form class="nwj-wr" data-nwj-f="pre"><label class="nwj-sr" for="nwj-in">Tu respuesta</label><input id="nwj-in" class="nwj-in" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + (x.lado === 'f' ? lang.f : lang.b) + '" placeholder="Escribe la respuesta" autofocus>' + (x.pista ? '<p class="nwj-hint">' + I.bulb + '<span><b>Pista:</b> empieza con «' + esc(pistaDe(x.a)) + '»</span></p>' : '') + '</form>';
      else h += '<p class="nwj-res ' + (x.bien ? 'is-ok' : 'is-no') + '">' + (x.bien ? '¡Bien escrita!' : 'Era: «' + esc(x.a) + '»') + '</p>';
    } else {
      h += '<div class="nwj-ops n' + x.op.length + '">' + x.op.map(function (o, i) {
        var st = x.hecha && o === x.a ? 'is-ok' : x.fuera[i] === 'mal' ? 'is-no' : x.fuera[i] === 'pista' ? 'is-off' : '';
        return '<button type="button" class="nwj-op ' + st + '" data-nwj="op" data-i="' + i + '"' + (x.hecha || x.fuera[i] ? ' disabled' : '') + ' lang="' + (x.lado === 'f' ? lang.f : lang.b) + '">' + esc(o) + '</button>';
      }).join('') + '</div>';
    }
    h += msgJ() + '</div><div class="nwj-ft">';
    if (x.hecha) h += '<button type="button" class="nwj-btn" data-nwj="psig" autofocus>' + (r.i + 1 >= r.de ? 'Ver cómo me fue' : 'Siguiente') + '</button>';
    else if (x.esc) h += '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="ppista"' + (x.pista ? ' disabled' : '') + '>' + I.bulb + 'Pista</button><button type="button" class="nwj-btn" data-nwj="pcomp">Comprobar</button></div>';
    else h += '<button type="button" class="nwj-btn nwj-alt" data-nwj="ppista"' + (x.op.length <= 2 || x.pista ? ' disabled' : '') + '>' + I.bulb + 'Pista: sacar opciones</button>';
    return h + '</div>';
  }
  function preOp(i) {
    var x = J.r.q[J.r.i]; if (!x || x.hecha || x.fuera[i]) return;
    var ok = x.op[i] === x.a, primera = !x.int; x.int++;
    if (ok) { x.hecha = 1; responder(x.k, primera ? true : false, true); if (!primera) decir('¡Ahora sí!', (x.por ? x.por + ' ' : '') + 'La guardo para repasar igual.', 'proud'); else if (x.por) decir('¡Eso!', x.por, 'happy'); }
    else { x.fuera[i] = 'mal'; J.r.err++; responder(x.k, false); if (x.int >= J.p.pi && !x.pista) quitar(x); }
    render();
  }
  function quitar(x) { var malas = []; x.op.forEach(function (o, i) { if (o !== x.a && !x.fuera[i]) malas.push(i); }); R.mezclar(malas).slice(0, Math.ceil(malas.length / 2)).forEach(function (i) { x.fuera[i] = 'pista'; }); x.pista = 1; }

  /* ================= Lluvia de cartas ================= */
  function iniLlu() {
    var c = nuevaRonda('llu'); if (!c || pocas(c, 3)) return;
    var p = J.p, ks = R.elegir(c, p.n), no = Math.max(3, Math.min(4, p.op));
    J.r.q = ks.map(function (k) { var vis = {}, op = [k.b]; vis[R.norm(k.b)] = 1; R.distractores(c, k, no + 2, p.pa, 'b').forEach(function (d) { if (op.length < no && !vis[R.norm(d)]) { vis[R.norm(d)] = 1; op.push(d); } }); return { k: k, op: R.mezclar(op), fuera: {}, int: 0 }; });
    J.r.de = ks.length; J.r.vidas = p.calm ? 0 : 3; vigilarUff();
    decir(p.calm ? 'Modo tranquilo' : 'Atrapa la que va', p.calm ? 'Las cartas no caen: elige con calma.' : 'Antes de que llegue abajo.', 'happy');
    render();
  }
  function vLlu() {
    var r = J.r, x = r.q[r.i], c = C.get(J.cid), lang = c.lang || { f: 'es', b: 'es' }; if (!x) return '';
    var h = topJ(r.i, r.de) + '<div class="nwj-sc nwj-llsc">' + capJ();
    if (!J.p.calm) { var vv = llVel(); h += '<div class="nwj-llbar"><div class="nwj-lives" aria-label="Te quedan ' + r.vidas + ' vidas">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= r.vidas ? 'on' : '') + '">' + I.heart + '</span>'; }).join('') + '</div>' +
      '<div class="nwj-vel" role="group" aria-label="Velocidad">' + [['lenta', 'Lenta'], ['normal', 'Normal'], ['rapida', 'Rápida']].map(function (v) { return '<button type="button" data-nwj="llvel" data-v="' + v[0] + '" aria-pressed="' + (vv === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div></div>'; }
    h += '<h2 class="nwj-q nwj-llq" lang="' + lang.f + '">' + esc(x.k.f) + '</h2><div class="nwj-field' + (J.p.calm ? ' is-calm' : '') + '" style="--n:' + (x.op.length === 4 ? 2 : x.op.length) + '">';
    x.op.forEach(function (o, i) { var st = x.hecha && o === x.k.b ? 'is-ok' : x.fuera[i] ? 'is-no' : ''; h += '<button type="button" class="nwj-drop ' + st + '" data-nwj="lo" data-i="' + i + '" style="--i:' + i + '"' + (x.hecha || x.fuera[i] ? ' disabled' : '') + ' lang="' + lang.b + '">' + esc(o) + '</button>'; });
    h += '<i class="nwj-floor"></i></div>' + msgJ() + '</div>';
    return h;
  }
  function caer() {
    var x = J.r.q[J.r.i]; if (!x || x.hecha || J.p.calm || !OV) return;
    var f = OV.querySelector('.nwj-field'); if (!f) return;
    var hgt = f.clientHeight, dur = J.p.ll * 1000 * ({ lenta: 1.6, normal: 1, rapida: .65 }[llVel()] || 1);
    J.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); J.anims = [];
    OV.querySelectorAll('.nwj-drop:not([disabled])').forEach(function (b, i) {
      var t0 = x.t0 || 0, desde = 0;
      try {
        var a = b.animate([{ transform: 'translateY(' + desde + 'px)' }, { transform: 'translateY(' + Math.max(0, hgt - b.offsetHeight - 8) + 'px)' }], { duration: dur, easing: 'linear', fill: 'forwards' });
        if (t0) a.currentTime = Math.min(dur - 50, t0);
        if (D.hidden) a.pause();
        J.anims.push(a);
        if (i === 0) a.onfinish = function () { if (!x.hecha && J.v === 'llu') llTarde(x); };
      } catch (e) {}
    });
  }
  /* g110 · tres velocidades que elige cada uno (se recuerda); el ritmo igual la ajusta un poco */
  function llVel() { try { return localStorage.getItem('nwj:llvel') || 'normal'; } catch (e) { return 'normal'; } }
  function llSetVel(v) { try { localStorage.setItem('nwj:llvel', v); } catch (e) {} var x = J.r.q[J.r.i]; if (x) x.t0 = 0; render(); }
  function llTarde(x) {
    x.hecha = 1; J.r.err++; J.r.vidas = Math.max(0, J.r.vidas - 1); responder(x.k, false); decir('¡Se cayó!', 'Era «' + x.k.b + '». La guardo para repasar.', 'frustrated');
    render(); timers.push(setTimeout(llSig, 1300));
  }
  function llOp(i) {
    var r = J.r, x = r.q[r.i]; if (!x || x.hecha || x.fuera[i]) return;
    var ok = x.op[i] === x.k.b, primera = !x.int; x.int++;
    if (J.anims[0]) try { x.t0 = J.anims[0].currentTime; } catch (e) {}
    if (ok) { x.hecha = 1; J.anims.forEach(function (a) { try { a.pause(); } catch (e) {} }); responder(x.k, primera); render(); timers.push(setTimeout(llSig, 750)); }
    else { x.fuera[i] = 1; r.err++; if (!J.p.calm) r.vidas = Math.max(0, r.vidas - 1); responder(x.k, false); if (r.vidas === 0 && !J.p.calm) { x.hecha = 1; render(); timers.push(setTimeout(function () { terminar(true); }, 900)); return; } render(); }
  }
  function llSig() { if (J.v !== 'llu') return; var r = J.r; if (!J.p.calm && r.vidas <= 0) return terminar(true); r.i++; if (r.i >= r.de) return terminar(); render(); }

  /* ================= Fin de ronda ================= */
  function hoy() { var t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); }
  function pagar(n, why) {
    var o = {}; try { o = JSON.parse(localStorage.getItem(KP) || '{}') || {}; } catch (e) {}
    if (o.d !== hoy()) o = { d: hoy(), n: 0 };
    var dar = Math.max(0, Math.min(n, TOPE - o.n)); if (!dar) return 0;
    o.n += dar; try { localStorage.setItem(KP, JSON.stringify(o)); } catch (e) {}
    try { if (typeof window.walletAdd === 'function') window.walletAdd(dar, why); } catch (e) {}
    return dar;
  }
  function terminar(perdio) {
    limpiar();
    var r = J.r, bien = r.res.filter(function (x) { return x.ok; }).length, n = r.res.length || 1, gano = !perdio && bien / n >= .6, perfecta = gano && bien === r.res.length && !r.err;
    var lv = R.estado(J.cid).lv, base = [0, 8, 10, 12, 14, 16][lv] || 8, pts = 0, tope = false;
    if (gano && !r.repaso) { pts = pagar(base + (perfecta ? 5 : 0), perfecta ? 'Ronda perfecta con tu materia' : 'Ronda completa con tu materia'); tope = !pts; }
    son(gano ? 'done' : 'bad');
    R.ahora(J.cid);
    emit('estudio:ronda', { juego: 'cuaderno-' + J.g, materia: J.cid, ok: bien, n: r.res.length, gano: gano, perfecta: perfecta, pts: pts });
    var cc = C.get(J.cid), ids = {}; R.todas(cc).forEach(function (k) { ids[k.id] = 1; });
    J.fin = { g: J.g, bien: bien, n: r.res.length, gano: gano, perfecta: perfecta, pts: pts, tope: tope, perdio: !!perdio, malas: r.malas.map(function (k) { return k.id; }).filter(function (id) { return ids[id]; }), lv: lv };
    var xe = EXT[J.g]; if (xe && xe.alTerminar) try { xe.alTerminar(J.fin, J); } catch (e) {}
    J.v = 'fin'; render();
  }
  function vFin() {
    var f = J.fin, c = C.get(J.cid);
    var xe = EXT[f.g] && EXT[f.g].fin ? (EXT[f.g].fin(f, J) || {}) : {};
    var t = xe.t || (f.perdio ? 'Se terminaron las vidas' : f.perfecta ? '¡Ronda perfecta!' : f.gano ? '¡Ronda completa!' : 'Ronda terminada');
    var s = xe.s || (f.bien + ' de ' + f.n + ' a la primera.');
    var h = '<div class="nwj-top"><span></span><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Cerrar">' + I.x + '</button></div><div class="nwj-sc nwj-c"><div class="nwj-end">' + (xe.arte || ff(f.perfecta ? 'cheer' : f.gano ? 'proud' : 'sad', 'nwj-big')) + '<h2>' + t + '</h2><p>' + s + '</p>' + (xe.top || '');
    if (f.pts) h += '<p class="nwj-pts">+' + f.pts + ' ◆</p>';
    else if (f.tope) h += '<p class="nwj-mute">Hoy ya sumaste los ◆ de tus materias. Mañana vuelven. Lo que aprendiste, queda.</p>';
    else if (!f.gano && !J.r.repaso) h += '<p class="nwj-mute">Con 6 de cada 10 a la primera, la ronda suma ◆.</p>';
    h += f.malas.length ? '<p class="nwj-mute">Lo que te costó vuelve en tu repaso. Nadie más lo ve.</p>' : '';
    h += '<p class="nwj-mute">Tu ritmo en «' + esc(c ? c.n : '') + '»: ' + (R.estado(J.cid).calm ? 'tranquilo' : 'ritmo ' + R.estado(J.cid).lv) + '.</p></div></div>';
    h += '<div class="nwj-ft">' + (xe.ft || '') + (f.malas.length && !xe.sinRep ? '<button type="button" class="nwj-btn' + (xe.ft ? ' nwj-alt' : '') + '" data-nwj="rep">Repasar lo que costó</button>' : '') + '<button type="button" class="nwj-btn' + (f.malas.length || xe.ft ? ' nwj-alt' : '') + '" data-nwj="otra">' + (xe.otra || 'Otra ronda') + '</button><div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="rit">Ver tu ritmo</button><button type="button" class="nwj-btn nwj-alt" data-nwj="salir">Volver</button></div></div>';
    return h;
  }

  /* ================= Tu ritmo ================= */
  function vRit() {
    var c = C.get(J.cid); if (!c) return '';
    var e = R.estado(c.id), rs = R.resumen(c), cu = R.cuesta(c, 3), ex = R.explicar(c.id), a1 = R.estado('a1');
    var h = '<div class="nwj-top"><button type="button" class="nwj-ib" data-nwj="' + (J.volver ? 'volver' : 'salir') + '" aria-label="Volver">' + I.back + '</button><button type="button" class="nwj-chip is-s" data-nwj="sel" style="--cc:' + esc(c.col) + '"><i></i>' + esc(c.n) + I.down + '</button></div><div class="nwj-sc">';
    h += '<div class="nwj-rhd">' + ff('happy') + '<div><h2>Tu ritmo</h2><p>Cuanto más aciertas, más desafío. Si algo cuesta, voy más despacio.</p></div></div>';
    var tot = Math.max(1, rs.total);
    h += '<div class="nwj-box"><div class="nwj-bh"><b>Tus ' + rs.total + ' tarjetas</b><small>cambia cada vez que juegas</small></div><div class="nwj-stack" role="img" aria-label="' + rs.dominadas + ' dominadas, ' + rs.aprendiendo + ' aprendiendo, ' + rs.nuevas + ' nuevas"><i style="flex:' + rs.dominadas + ';background:var(--nwj-hoja)"></i><i style="flex:' + rs.aprendiendo + ';background:var(--nwj-luz)"></i><i style="flex:' + rs.nuevas + ';background:var(--nwj-line)"></i>' + (rs.total ? '' : '<i style="flex:1;background:var(--nwj-line)"></i>') + '</div>' +
      '<div class="nwj-3"><span><b style="color:var(--nwj-hoja)">' + rs.dominadas + '</b>Dominadas</span><span><b style="color:var(--nwj-luz)">' + rs.aprendiendo + '</b>Aprendiendo</span><span><b style="color:var(--nwj-ink2)">' + rs.nuevas + '</b>Nuevas</span></div></div>';
    h += '<div class="nwj-box"><div class="nwj-bh"><b>Lo que ajusto ahora</b><small>' + (e.calm ? 'modo tranquilo' : 'ritmo ' + e.lv + ' de 5') + '</small></div>' + ex.map(function (x) {
      var d = ''; for (var i = 1; i <= 5; i++) d += '<i class="' + (i <= x.n ? 'on' : '') + '"></i>';
      return '<div class="nwj-row"><span><b>' + x.t + '</b><small>' + x.v + '</small></span><span class="nwj-dots" aria-label="' + x.n + ' de 5">' + d + '</span></div>';
    }).join('') + '</div>';
    h += '<div class="nwj-box nwj-sw"><span><b>Modo tranquilo</b><small>Sin reloj ni velocidad. Igual se adapta, pero a tu tiempo.</small></span><button type="button" role="switch" class="nwj-switch" aria-checked="' + e.calm + '" aria-label="Modo tranquilo" data-nwj="calm"><i></i></button></div>';
    if (cu.length) h += '<div class="nwj-box nwj-cuesta"><div class="nwj-bh"><b>Lo que te cuesta</b><small>solo lo ves tú</small></div>' + cu.map(function (k) { return '<span class="nwj-ck">' + esc(k.f) + '</span>'; }).join('') + '<button type="button" class="nwj-btn nwj-pink" data-nwj="repc">Repasar ahora</button></div>';
    else h += '<div class="nwj-box"><div class="nwj-bh"><b>Lo que te cuesta</b><small>solo lo ves tú</small></div><p class="nwj-mute">Todavía nada. Cuando algo te cueste, aparece aquí para repasarlo.</p></div>';
    h += '<p class="nwj-mute nwj-c">El ritmo es de cada materia.</p></div>';
    return h;
  }
  function vCarga() { return '<div class="nwj-top"><span></span><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Cerrar">' + I.x + '</button></div><div class="nwj-sc nwj-c"><div class="nwj-end">' + ff('happy', 'nwj-big') + '<p>Preparando «' + esc((GJ[J.g] || {}).n || 'el juego') + '»…</p></div></div>'; }
  function vAviso() { return '<div class="nwj-top"><span></span><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Cerrar">' + I.x + '</button></div><div class="nwj-sc nwj-c"><div class="nwj-end">' + ff('sad', 'nwj-big') + '<p>' + esc(J.txt) + '</p></div></div><div class="nwj-ft"><button type="button" class="nwj-btn" data-nwj="editar">Agregar tarjetas</button><button type="button" class="nwj-btn nwj-alt" data-nwj="salir">Volver</button></div>'; }
  var V = { est: vEst, par: vPar, pre: vPre, llu: vLlu, fin: vFin, rit: vRit, aviso: vAviso, carga: vCarga };

  /* ================= Abrir ================= */
  function abrir(g, o) {
    o = o || {}; limpiar();
    if (o.cid) TMP = o.cid;
    var c = act(); if (!c) return false;
    if (g === 'rit') { J = { v: 'rit', cid: c.id, volver: o.volver || null }; render(); emit('nav:pantalla', { de: 'hub:' + (nav() || ''), a: 'cuaderno:ritmo', juego: false }); return true; }
    var base = { est: function () { iniEst(o.solo); }, par: iniPar, pre: iniPre, llu: iniLlu }[g];
    if (!base && !EXT[g]) {
      var gj = GJ[g]; if (!gj || !gj.f) return false;
      J = { v: 'carga', g: g }; render();
      Promise.all([cargar(gj.f), cargarCss(CSS3)]).then(function () { if (OV && J.v === 'carga' && J.g === g && EXT[g]) abrir(g, o); }, function () { if (OV && J.v === 'carga') abrirAviso('No pude abrir el juego. Revisa la conexión y prueba de nuevo.'); });
      return true;
    }
    emit('nav:pantalla', { de: 'hub:' + (nav() || ''), a: 'cuaderno:' + g, juego: true });
    if (base) base(); else EXT[g].ini(o);
    return true;
  }
  function clic(ev) {
    var b = ev.target.closest('[data-nwj]'); if (!b || !OV || !OV.contains(b)) return;
    var a = b.getAttribute('data-nwj'), r = J.r;
    switch (a) {
      case 'salir': cerrar(); return;
      case 'volver': var vv = J.volver; J.volver = null; if (vv && vv.v) { J = vv; render(); } else cerrar(); return;
      case 'sel': cerrar(); try { window.NW_CUADUI && NW_CUADUI.abrir(); } catch (e) {} return;
      case 'rit': var prev = J.v === 'fin' ? null : null; J = { v: 'rit', cid: J.cid || (act() || {}).id, volver: prev }; render(); return;
      case 'calm': R.setCalm(J.cid, !R.estado(J.cid).calm); render(); return;
      case 'repc': var cu = R.cuesta(C.get(J.cid), 6).map(function (k) { return k.id; }); if (cu.length) iniEst(cu); return;
      case 'rep': var ml = J.fin && J.fin.malas || []; if (ml.length) iniEst(ml); return;
      case 'otra': var gg = J.g || (J.fin && J.fin.g) || 'est'; if (EXT[gg]) { EXT[gg].ini(EXT[gg].otra ? EXT[gg].otra(J) : {}); return; } ({ est: function () { iniEst(); }, par: iniPar, pre: iniPre, llu: iniLlu })[gg](); return;
      case 'editar': cerrar(); D.dispatchEvent(new CustomEvent('nwj-editar')); var ed = D.querySelector('[data-nwc="edit"]'); if (ed) ed.click(); return;
      case 'voz': var c = C.get(J.cid), it = r && r.q && r.q[r.i]; if (c && it) { var k = it.k; hablar(r.vis ? k.b : k.f, r.vis ? (c.lang || {}).b : (c.lang || {}).f); } return;
      case 'flip': r.vis = true; son('flip'); render(); return;
      case 'ans': var ok = b.dataset.ok === '1', it2 = r.q[r.i]; responder(it2.k, ok, !it2.vuelta); estSig(ok); return;
      case 'pista': r.pista = true; render(); return;
      case 'comp': compEst(); return;
      case 'sig': estSig(r.ok); return;
      case 'pi': if (!r.ok[b.dataset.id]) { r.sel = b.dataset.id; r.mal = null; son('tap'); render(); } return;
      case 'pd': parDer(b.dataset.id); return;
      case 'op': preOp(+b.dataset.i); return;
      case 'ppista': var x = r.q[r.i]; if (x.esc) x.pista = 1; else quitar(x); render(); return;
      case 'pcomp': compPre(); return;
      case 'psig': r.i++; if (r.i >= r.de) terminar(); else render(); return;
      case 'lo': llOp(+b.dataset.i); return;
      case 'llvel': llSetVel(b.dataset.v); return;
      default: var xe = EXT[J.v] || EXT[J.g]; if (xe && xe.clic) xe.clic(a, b, ev);
    }
  }
  function compEst() {
    var r = J.r, it = r.q[r.i], inp = OV.querySelector('#nwj-in'); if (!inp) return;
    if (!inp.value.trim()) { inp.focus(); return; }
    var res = R.corregir(inp.value, it.k.b); r.vis = true; r.ok = res.ok; r.casi = res.casi;
    responder(it.k, res.ok, !it.vuelta); render();
  }
  function compPre() {
    var r = J.r, x = r.q[r.i], inp = OV.querySelector('#nwj-in'); if (!inp) return;
    if (!inp.value.trim()) { inp.focus(); return; }
    var res = R.corregir(inp.value, x.a); x.hecha = 1; x.bien = res.ok; if (!res.ok) r.err++;
    responder(x.k, res.ok); render();
  }
  function tecla(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); cerrar(); return; }
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'nwj-in') { ev.preventDefault(); if (J.v === 'est') compEst(); else if (J.v === 'pre') compPre(); else { var xe = EXT[J.v] || EXT[J.g]; if (xe && xe.enter) xe.enter(ev); } }
  }
  /* si aparece el cartel "Uff" (3 errores seguidos) la lluvia espera a que se cierre */
  function vigilarUff() {
    var t = setInterval(function () {
      if (!OV || J.v !== 'llu') { clearInterval(t); return; }
      var u = !!D.getElementById('nw-uff');
      (J.anims || []).forEach(function (a) { try { if (u && a.playState === 'running') a.pause(); else if (!u && !D.hidden && a.playState === 'paused' && !J.r.q[J.r.i].hecha) a.play(); } catch (e) {} });
    }, 300);
    timers.push(t);
  }
  /* pestaña oculta: la lluvia se pausa */
  D.addEventListener('visibilitychange', function () { if (!J.anims) return; var x = J.r && J.r.q && J.r.q[J.r.i]; if (!D.hidden && (!x || x.hecha)) return; J.anims.forEach(function (a) { try { D.hidden ? a.pause() : a.play(); } catch (e) {} }); });
  D.addEventListener('change', function (ev) { var t = ev.target; if (!t || t.getAttribute('data-nwj-sel') !== 'prac') return; var c = actReal() || act(); if (!c) return; R.practica(c.id, t.value); repintar(); });
  /* clics fuera de la ventana: tarjetas de Juegos y botón "Tu ritmo" del camino */
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-nwj]'); if (!b || (OV && OV.contains(b))) return;
    var a = b.getAttribute('data-nwj');
    if (a === 'go') abrir(b.dataset.g);
    else if (a === 'rit') abrir('rit');
    else if (a === 'sel' || a === 'nuevo') { try { window.NW_CUADUI && NW_CUADUI.abrir(); } catch (e) {} }
    else if (a === 'goc') abrir(b.dataset.g, { cid: b.dataset.cid });
    else if (a === 'pick') cambiarPick();
    else if (a === 'todos') { try { C.setActive(b.dataset.cid); } catch (e) {} repintar(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }
  });


  /* ================= Con Alemán A1 elegido: «Con tus materias» siempre a la vista ================= */
  var DEST = ['car', 'due', 'rom', 'ave'], KPICK = 'nwj:pick';
  function elegido() { var L = C.list(), id = ''; try { id = localStorage.getItem(KPICK) || ''; } catch (e) {} var c = id && C.get(id); return c || (L[0] ? C.get(L[0].id) : null); }
  function a1H() {
    var L = C.list(), c = elegido(), h = '<div class="nwj-a1h"><h3 class="nwj-gh">Con tus materias</h3>';
    if (!c) return h + '</div><button type="button" class="nwj-rcard" data-nwj="nuevo">' + ff('happy') + '<span><b>Estudia tus propios apuntes, jugando</b><small>Sube un PDF o pega texto y todos estos juegos lo usan: cartas, duelo de preguntas, rompecabezas, aventuras y más →</small></span></button>';
    h += '<button type="button" class="nwj-vlos" data-nwj="todos" data-cid="' + esc(c.id) + '">Ver los ' + Object.keys(GJ).filter(function (k) { return GJ[k] && GJ[k].n && k !== 'rit'; }).length + '</button></div>';
    h += '<button type="button" class="nwj-chip" data-nwj="pick" style="--cc:' + esc(c.col) + '" aria-label="Materia: ' + esc(c.n) + '. Cambiar"' + (L.length > 1 ? '' : ' disabled') + '><i></i>' + esc(c.n) + (L.length > 1 ? I.down : '') + '</button>';
    h += '<div class="nwj-grid nwj-dest">' + DEST.filter(function (k) { return GJ[k]; }).map(function (k) { var g = GJ[k]; return '<button type="button" class="nwj-gc" data-nwj="goc" data-g="' + k + '" data-cid="' + esc(c.id) + '"><span class="nwj-tile" style="background:' + g.c + '">' + g.i + '</span><span class="nwj-gt"><b>' + g.n + '</b><small>' + g.d + '</small></span></button>'; }).join('') + '</div>';
    if (!D.documentElement.classList.contains('nw-sin-a1')) h += '<p class="nwj-a1row"><b>Alemán A1 · Nicos Weg</b> · Duelo de verbos, frases y los de siempre, aquí abajo.</p>';
    return h;
  }
  function conA1(v, on) {
    var s = $('nwj-a1sec');
    if (!on || !v || ($('hub') && $('hub').hidden)) { if (s) s.remove(); return; }
    var html = a1H();
    if (!s) { s = D.createElement('section'); s.id = 'nwj-a1sec'; s.setAttribute('aria-label', 'Juegos con tus materias'); }
    var ref = $('nwa-ban'); if (!ref || ref.parentNode !== v) ref = v.querySelector('.v34-head');
    if (ref) { if (s.previousElementSibling !== ref) ref.insertAdjacentElement('afterend', s); } else if (s.parentNode !== v) v.insertBefore(s, v.firstChild);
    if (s.dataset.h !== html) { s.innerHTML = html; s.dataset.h = html; }
  }
  function cambiarPick() { var L = C.list(); if (L.length < 2) return; var c = elegido(), i = L.findIndex(function (x) { return x.id === (c && c.id); }), n = L[(i + 1) % L.length]; try { localStorage.setItem(KPICK, n.id); } catch (e) {} repintar(); }
  var st3 = D.createElement('style');
  st3.textContent = '#nwj-a1sec{display:flex;flex-direction:column;gap:12px;margin:0 0 22px}.nwj-a1h{display:flex;align-items:center;justify-content:space-between;gap:10px}.nwj-a1h .nwj-gh{margin:0}' +
    '.nwj-vlos{min-height:40px;padding:0 6px;border:0;background:none;color:#FFCB3D;font:700 14px inherit;font-family:inherit;cursor:pointer}' +
    '#nwj-a1sec .nwj-chip{align-self:flex-start}#nwj-a1sec .nwj-chip[disabled]{cursor:default;opacity:1}' +
    '.nwj-a1row{margin:0;padding:12px 14px;border-radius:16px;background:#15242B;border:1px solid #2B434D;font-size:13px;color:#B1C4BC;line-height:1.4}.nwj-a1row b{color:#EDF4F0}';
  D.head.appendChild(st3);
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('cjuegos', pintar, { delay: 120 }); else setInterval(pintar, 1500);
  if (window.NW_BUS) ['cuaderno:sync', 'cuaderno:activo', 'cuaderno:borra', 'cuaderno:guarda', 'ritmo:cambia'].forEach(function (n) { NW_BUS.on(n, function () { if (!OV) repintar(); }); });
  pintar();
  /* Voces y frases → «Dilo en voz alta» con una materia elegida (Alemán A1 no cambia) */
  function vocesAviso() {
    var m = $('voces'), c = actReal(), on = !!(c && m && !m.hidden), a = $('nwj-voz');
    if (!on) { if (a) a.remove(); return; }
    var html = '<span class="nwj-tile" style="background:#6CCBFF">◉</span><span class="nwj-gt"><b>Con «' + esc(c.n) + '»: Dilo en voz alta</b><small>Explica con tus palabras, pronuncia o grábate como en un oral.</small></span>';
    if (!a) { a = D.createElement('button'); a.type = 'button'; a.id = 'nwj-voz'; a.className = 'nwj-gc nwj-vozb'; a.setAttribute('data-nwj', 'go'); a.setAttribute('data-g', 'dec'); }
    if (a.parentNode !== m || m.firstElementChild !== a) m.insertBefore(a, m.firstChild);
    if (a.dataset.h !== html) { a.innerHTML = html; a.dataset.h = html; }
  }
  /* Aventuras (las de Alemán A1) con una materia elegida: arriba, la entrada a las Aventuras de tu materia */
  function aventurasAviso() {
    var v = $('v34-view'), c = actReal(), on = !!(c && v && nav() === 'aventuras'), a = $('nwj-avb');
    if (!on) { if (a) a.remove(); return; }
    var head = v.querySelector('.v34-head'), html = '<span class="nwj-tile" style="background:#B79BFF">★</span><span class="nwj-gt"><b>Aventuras con «' + esc(c.n) + '»</b><small>Cada tema es un lugar del mapa, con misiones e historia.</small></span>';
    if (!a) { a = D.createElement('button'); a.type = 'button'; a.id = 'nwj-avb'; a.className = 'nwj-gc nwj-vozb'; a.setAttribute('data-nwj', 'go'); a.setAttribute('data-g', 'ave'); }
    if (head) { if (a.previousElementSibling !== head) head.insertAdjacentElement('afterend', a); } else if (a.parentNode !== v) v.insertBefore(a, v.firstChild);
    if (a.dataset.h !== html) { a.innerHTML = html; a.dataset.h = html; }
  }
  /* Colección › Láminas: el álbum se descarga recién cuando se abre la Colección y hay materias */
  function laminas() {
    if (window.NW_LAM) return;
    var col = $('nw-col'); if (!col || !col.innerHTML || !C.list().length) return;
    cargarCss(CSS3); cargar('js/laminas.js').catch(function () {});
  }
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('cjuegos-d3', function () { vocesAviso(); aventurasAviso(); laminas(); }, { delay: 200 });
  window.NW_CJUEGOS = { abrir: abrir, cerrar: cerrar, pintar: repintar, estado: function () { return J; }, TOPE: TOPE, GJ: GJ, cargar: cargar, cargarCss: cargarCss, CSS3: CSS3, ext: ext,
    h: { J: function () { return J; }, setJ: function (o) { J = o; return J; }, nuevaRonda: nuevaRonda, pocas: pocas, aviso: abrirAviso, render: render, topJ: topJ, capJ: capJ, msgJ: msgJ, decir: decir,
      responder: responder, terminar: terminar, ff: ff, esc: esc, barras: barras, I: I, hablar: hablar, VOZ: VOZ, son: son, S: S, emit: emit, pagar: pagar, act: act, ov: function () { return OV; },
      timer: function (fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }, every: function (fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }, pistaDe: pistaDe, abrir: abrir, cerrar: cerrar } };
})();
