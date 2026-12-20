/* Mi Luciérnaga · Etapa D3 · «Dilo en voz alta» con tu materia.  window.NW_CVOZ
   Reemplaza a «Voces y frases» cuando hay una materia elegida (Alemán A1 no cambia). Tres modos:
   - Explicar (cualquier materia): la luciérnaga dice un concepto y lo explicas con tus palabras; la app busca las palabras clave
     de la tarjeta y te dice cuáles nombraste y cuáles faltaron. Si el navegador no reconoce la voz, lo puedes escribir.
   - Pronunciar (materias de idiomas): escuchas, repites y te marca qué palabras se entendieron.
   - Modo oral: te grabas contando un tema entero y te escuchas. La grabación queda SOLO en este teléfono (IndexedDB), nadie más la ve.
   El micrófono se usa solo mientras el botón está prendido. Nada de lo que dices sale del teléfono, salvo el reconocimiento de voz
   del navegador (en Chrome y Safari lo hace el servicio de voz del propio navegador). */
(function () {
  'use strict';
  var CJ = window.NW_CJUEGOS, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!CJ || !CJ.h || !C || !R || window.NW_CVOZ) return;
  var X = CJ.h, D = document, esc = X.esc, I = X.I;
  function J() { return X.J(); }
  function cuad() { return C.get(J().cid); }
  function render() { if (X.ov()) X.render(); } /* nunca reabre la ventana desde algo que llega tarde (voz, grabación) */
  function lng(c) { return (c && c.lang) || { f: 'es', b: 'es' }; }
  function idioma(c) { var l = lng(c); return l.f !== l.b; }
  var VOZ = X.VOZ || { de: 'de-DE', es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', it: 'it-IT' };
  var hayVoz = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var GRABA = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  var IC = {
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>'
  };
  function hablar(t, lang, rate) { if (!hayVoz) return; try { var u = new SpeechSynthesisUtterance(t); u.lang = VOZ[lang] || 'es-ES'; u.rate = rate || .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  var REC = null;
  function escuchar(lang, cb) {
    callar(); if (!SR) { cb.error && cb.error('no'); return null; }
    var r; try { r = new SR(); } catch (e) { cb.error && cb.error('no'); return null; }
    r.lang = VOZ[lang] || 'es-ES'; r.interimResults = true; r.continuous = !!cb.continuo;
    var acum = '';
    r.onresult = function (ev) {
      var fin = '', par = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) { var x = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += x + ' '; else par += x + ' '; }
      acum += fin; cb.texto && cb.texto((acum + par).replace(/\s+/g, ' ').trim());
    };
    r.onerror = function (e) { cb.error && cb.error(e.error || 'error'); };
    r.onend = function () {
      if (REC === r && cb.continuo && cb.seguir && cb.seguir()) { try { r.start(); return; } catch (e) {} } /* Chrome corta solo a los ~60 s: sigo escuchando mientras grabas */
      if (REC === r) REC = null; cb.fin && cb.fin(acum.replace(/\s+/g, ' ').trim());
    };
    try { r.start(); REC = r; } catch (e) { cb.error && cb.error('no'); return null; }
    return r;
  }
  function callar() { if (REC) { var r = REC; REC = null; try { r.abort(); } catch (e) {} } }
  function parar() { if (REC) try { REC.stop(); } catch (e) {} }

  /* ---------- palabras clave de una tarjeta ---------- */
  var VACIAS = {};
  ('el la los las un una unos unas de del al y o u e ni que qué en con por para sin sobre entre como cómo es son ser está están se su sus lo le les ya muy más menos pero si no mi tu este esta estos estas ese esa eso cual cuál donde dónde cuando cuándo hay tiene tienen hace hacen otro otra otros otras todo toda todos todas cada parte forma tipo ' +
   'the a an of and or to in on for with by is are be it its this that from as at ' +
   'der die das den dem des ein eine einen einem einer und oder zu im in an auf mit von für ist sind sein es sie er wir ihr ich du nicht ' +
   'o a os as um uma de do da dos das e em no na com por para é são ' +
   'le la les un une des de du et ou à en dans avec pour est sont ce cette ' +
   'il lo la gli le un una di del della e o in con per è sono').split(' ').forEach(function (w) { VACIAS[w] = 1; });
  function palabras(s) { return R.norm(s).split(/[^a-z0-9ñüß]+/i).filter(Boolean); }
  function raiz(w) { return w.slice(0, Math.min(5, Math.max(3, w.length - 2))); }
  function claves(k) {
    var out = [], vistas = {}, txt = String(k.b || '') + ' ' + String(k.x || '');
    String(txt).split(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñÄÖäöß0-9]+/).forEach(function (w0) {
      if (!w0) return; var w = R.norm(w0), sigla = /^[A-ZÄÖÜ0-9]{2,6}$/.test(w0);
      if (!sigla && (w.length < 4 || VACIAS[w])) return;
      var r = raiz(w); if (vistas[r]) return; vistas[r] = 1; out.push({ t: w0.length > 2 && !sigla ? w0.toLowerCase() : w0, r: r, w: w });
    });
    if (!out.length) palabras(k.b).forEach(function (w) { if (!VACIAS[w] && out.length < 2) out.push({ t: w, r: raiz(w), w: w }); });
    return out.slice(0, 5);
  }
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 0; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function nombra(dicho, cl) {
    var ws = palabras(dicho);
    return ws.some(function (w) { return w === cl.w || (w.length >= 4 && raiz(w) === cl.r) || (cl.w.length >= 5 && w.length >= 4 && lev(w, cl.w) <= 1); });
  }
  function marcar(dicho, cls) {
    return esc(dicho).replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñÄÖäöß0-9]+/g, function (w) { var n = R.norm(w); return cls.some(function (c) { return n === c.w || (n.length >= 4 && raiz(n) === c.r); }) ? '<mark>' + w + '</mark>' : w; });
  }
  var NEC = { 1: .34, 2: .5, 3: .5, 4: .67, 5: .75 }, PRO = { 1: .6, 2: .7, 3: .8, 4: .85, 5: .9 };

  /* ---------- armar la ronda ---------- */
  function ini(o) {
    o = o || {};
    var c = X.nuevaRonda('dec'); if (!c) return;
    var tab = o.tab || (idioma(c) ? 'pro' : 'exp'), r = J().r, p = J().p, L = p.lv;
    r.tab = tab;
    if (tab === 'exp') {
      if (X.pocas(c, 1)) return;
      r.q = R.elegir(c, L <= 2 ? 4 : L <= 3 ? 5 : 6).map(function (k) { return { k: k, cl: claves(k), int: 0 }; }); r.de = r.q.length;
      X.decir('Explícalo con tus palabras', SR ? 'Toca el micrófono y cuenta qué es. Te digo qué palabras clave nombraste.' : 'Este navegador no reconoce la voz: escríbelo y te digo qué palabras clave nombraste.', 'happy');
    } else if (tab === 'pro') {
      if (idioma(c)) {
        var l = lng(c), fr = [];
        (c.temas || []).forEach(function (t) { (t.frases || []).forEach(function (f) { var n = String(f.s || '').split(/\s+/).length; if (n >= 2 && n <= 12 && (!f.lang || f.lang === l.f)) fr.push({ id: 'v:' + t.id + ':' + n + ':' + R.norm(f.s).slice(0, 12), t: f.s, sub: '' }); }); });
        var ks = R.elegir(c, 8).map(function (k) { return { id: k.id, t: k.f, sub: k.b, k: k }; });
        r.q = R.mezclar(fr).slice(0, 2).concat(ks).slice(0, L <= 2 ? 4 : 5).map(function (x) { return { k: x.k || { id: x.id, f: x.t, b: x.sub }, t: x.t, sub: x.sub, int: 0 }; });
        r.q = R.mezclar(r.q); r.de = r.q.length;
        X.decir('Escucha y repite', SR ? 'Toca ▶ para escuchar y después el micrófono para decirlo.' : 'Escúchalo y repítelo en voz alta. Este navegador no puede corregirte la pronunciación.', 'happy');
      } else { r.q = []; r.de = 0; X.decir('Pronunciar es para materias de idiomas', 'Con «' + c.n + '» prueba Explicar o el Modo oral.', 'happy'); }
    } else {
      var temas = (c.temas || []).filter(function (t) { return R.todas(c, t.id).length; });
      r.temas = temas.map(function (t) { return { id: t.id, n: t.n }; }); r.tema = o.tema || (temas[0] && temas[0].id); r.de = 0; r.q = [];
      r.lista = null; leerLista(c.id);
      X.decir('Cuéntalo como si fuera un oral', 'Te dejo una ayudita con los conceptos del tema. La grabación queda solo en tu teléfono.', 'happy');
    }
    X.render(); /* g109: abrir el juego sí crea la ventana (antes, desde la 2.ª materia no se abría) */
  }

  /* ---------- vistas ---------- */
  function tabs(r, c) {
    return '<div class="nwv-tabs" role="tablist" aria-label="Modo">' + [['exp', 'Explicar'], ['pro', 'Pronunciar'], ['oral', 'Modo oral']].filter(function (t) { return t[0] !== 'pro' || idioma(c); }).map(function (t) {
      return '<button type="button" role="tab" aria-selected="' + (r.tab === t[0]) + '" class="' + (r.tab === t[0] ? 'on' : '') + '" data-nwj="v-tab" data-t="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div><span class="nwv-cu">Con ' + esc(c.n) + (idioma(c) ? ' (materia de idioma)' : '') + '</span>';
  }
  function micBtn(r, lbl) {
    return '<button type="button" class="nwv-mic' + (r.oyendo ? ' is-on' : '') + '" data-nwj="v-mic" aria-pressed="' + !!r.oyendo + '" aria-label="' + (r.oyendo ? 'Terminar' : lbl) + '">' + IC.mic + '</button>';
  }
  function v() {
    var r = J().r, c = cuad(); if (!c) return '';
    var top = r.tab === 'oral' || !r.de ? '<div class="nwj-top"><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Salir">' + I.x + '</button><span class="nwv-tt">Dilo en voz alta</span></div><div class="nwj-sc">'
      : X.topJ(Math.min(r.i, r.de), r.de) + '<div class="nwj-sc">';
    var h = top + tabs(r, c);
    if (r.tab === 'exp') h += vExp(r, c); else if (r.tab === 'pro') h += vPro(r, c); else h += vOral(r, c);
    return h;
  }
  function vExp(r, c) {
    var x = r.q[r.i]; if (!x) return '</div>';
    var l = lng(c), h = '<div class="nwv-say">' + X.ff('happy') + '<span><small>La luciérnaga dice:</small><b lang="' + l.f + '">' + esc(x.k.f) + '</b><small>' + (idioma(c) ? 'Di qué significa, con tus palabras.' : 'Explica con tus palabras qué es.') + '</small></span></div>';
    if (!x.hecha) {
      if (SR && !r.escribir) h += micBtn(r, 'Grabar tu explicación') + '<p class="nwv-st">' + (r.oyendo ? 'Te escucho… toca de nuevo para terminar' : x.int ? 'Toca para intentar otra vez' : 'Toca y habla') + '</p>' + (r.dicho ? '<p class="nwv-live">«' + esc(r.dicho) + '»</p>' : '') + (r.oyendo ? '' : '<button type="button" class="nwv-lnk" data-nwj="v-esc">' + IC.pen + 'Prefiero escribirlo</button>');
      else h += '<form class="nwj-wr" data-nwj-f="v"><label class="nwj-sr" for="nwj-in">Tu explicación</label><textarea id="nwj-in" class="nwj-in nwv-ta" rows="3" lang="' + l.b + '" placeholder="Escribe con tus palabras qué es" autofocus>' + esc(r.dicho || '') + '</textarea></form>';
    } else if (x.esperaIA) {
      h += '<div class="nwv-res nwv-ia"><small>' + (x.escrito ? 'Lo que escribiste:' : 'Lo que entendí:') + '</small><p lang="' + l.b + '">«' + esc(x.dicho) + '»</p><p class="nwv-wait"><span class="nwv-dots"><i></i><i></i><i></i></span>La IA está leyendo tu explicación…</p></div>';
    } else if (x.ia) {
      var ia = x.ia;
      h += '<div class="nwv-res nwv-ia"><small>' + (x.escrito ? 'Lo que escribiste:' : 'Lo que entendí:') + '</small><p lang="' + l.b + '">«' + esc(x.dicho) + '»</p>' +
        '<div class="nwv-nota ' + (ia.ok ? 'is-ok' : 'is-no') + '"><b>' + ia.nota + '</b><span>' + (ia.ok ? (ia.nota >= 85 ? 'Completa' : 'Correcta') : 'Todavía no') + '</span></div>' +
        (ia.bien ? '<p class="nwv-fb is-ok"><b>Bien:</b> ' + esc(ia.bien) + '</p>' : '') + (ia.falta ? '<p class="nwv-fb is-no"><b>' + (ia.ok ? 'Para que quede completa:' : 'Te faltó:') + '</b> ' + esc(ia.falta) + '</p>' : '') +
        (ia.modelo ? '<p class="nwv-card"><b>Una forma de decirlo:</b> ' + esc(ia.modelo) + '</p>' : '') + '<p class="nwv-iac">Corregido por IA (Gemini). Puede equivocarse.</p></div>';
    } else {
      var n = x.cl.filter(function (cl) { return x.ok[cl.r]; }).length;
      h += '<div class="nwv-res"><small>' + (x.escrito ? 'Lo que escribiste:' : 'Lo que entendí:') + '</small><p lang="' + l.b + '">«' + marcar(x.dicho, x.cl) + '»</p><small>Palabras clave de tu tarjeta:</small><div class="nwv-keys">' +
        x.cl.map(function (cl) { return x.ok[cl.r] ? '<span class="is-ok">✓ ' + esc(cl.t) + '</span>' : '<span class="is-no">Te faltó: ' + esc(cl.t) + '</span>'; }).join('') + '</div>' +
        '<b>' + (n === x.cl.length ? '¡Completa! Nombraste todo.' : x.bien ? '¡Muy bien! ' + n + ' de ' + x.cl.length + '.' : n + ' de ' + x.cl.length + '. Suma lo que faltó y queda completa.') + '</b>' +
        (x.ver ? '<p class="nwv-card"><b>Tu tarjeta:</b> ' + esc(x.k.b) + (x.k.x ? ' · ' + esc(x.k.x) : '') + '</p>' : '') + '</div>';
    }
    h += X.msgJ() + '<p class="nwj-mute">Nadie más escucha ni ve lo que dices. El micrófono se usa solo mientras está prendido el botón.</p></div><div class="nwj-ft">';
    if (x.esperaIA) h += '<button type="button" class="nwj-btn" disabled>Corrigiendo…</button>';
    else if (x.hecha) h += '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="v-otra">Otra vez</button><button type="button" class="nwj-btn" data-nwj="v-sig" autofocus>' + (r.i + 1 >= r.de ? 'Ver cómo me fue' : 'Siguiente') + '</button></div>' + (x.ver ? '' : '<button type="button" class="nwj-btn nwj-alt" data-nwj="v-ver">Ver la tarjeta</button>');
    else if (!SR || r.escribir) h += '<button type="button" class="nwj-btn" data-nwj="v-rev">Revisar</button>' + (SR ? '<button type="button" class="nwj-btn nwj-alt" data-nwj="v-voz">Mejor lo digo en voz alta</button>' : '');
    else h += '<button type="button" class="nwj-btn nwj-alt" data-nwj="v-salto">No me la sé: ver la tarjeta</button>';
    return h + '</div>';
  }
  function vPro(r, c) {
    var l = lng(c);
    if (!idioma(c)) return '<div class="nwv-empty">' + X.ff('happy', 'nwj-big') + '<p>Pronunciar es para materias de idiomas (por ejemplo, alemán con traducción al español).</p><p class="nwj-mute">Con «' + esc(c.n) + '» prueba <b>Explicar</b> o el <b>Modo oral</b>. Las Voces de Alemán A1 siguen como siempre.</p></div></div>';
    var x = r.q[r.i]; if (!x) return '</div>';
    var h = '<div class="nwv-pro"><small>Escucha y repite</small><b lang="' + l.f + '">' + (x.hecha && x.pal ? x.pal.map(function (p) { return '<span class="' + (p.ok ? 'is-ok' : 'is-no') + '">' + esc(p.t) + '</span>'; }).join(' ') : esc(x.t)) + '</b>' + (x.sub ? '<span lang="' + l.b + '">' + esc(x.sub) + '</span>' : '') +
      (hayVoz ? '<div class="nw3-eb"><button type="button" class="nwj-sm" data-nwj="v-oir">' + IC.play + 'Escuchar</button><button type="button" class="nwj-sm" data-nwj="v-oir" data-lento="1">Más lento</button></div>' : '') + '</div>';
    if (!x.hecha) {
      if (SR) h += micBtn(r, 'Grabar') + '<p class="nwv-st">' + (r.oyendo ? 'Te escucho…' : x.int ? 'Prueba otra vez' : 'Toca y dilo') + '</p>' + (r.dicho ? '<p class="nwv-live" lang="' + l.f + '">«' + esc(r.dicho) + '»</p>' : '');
      else h += '<p class="nwj-mute nwv-st">Dilo en voz alta y cuéntame: ¿te salió?</p>';
    } else h += '<p class="nwv-st nwv-fb">' + esc(x.fb) + '</p>' + (x.dicho ? '<p class="nwj-mute nwv-st">Entendí: «' + esc(x.dicho) + '»</p>' : '');
    h += X.msgJ() + '<p class="nwj-mute">La corrección marca qué palabras se entendieron. No es un profesor de pronunciación: si una palabra queda en amarillo, escúchala de nuevo y repítela más despacio.</p></div><div class="nwj-ft">';
    if (x.esperaIA) h += '<button type="button" class="nwj-btn" disabled>Corrigiendo…</button>';
    else if (x.hecha) h += '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="v-otra">Otra vez</button><button type="button" class="nwj-btn" data-nwj="v-sig" autofocus>' + (r.i + 1 >= r.de ? 'Ver cómo me fue' : 'Siguiente') + '</button></div>';
    else if (!SR) h += '<div class="nwj-two"><button type="button" class="nwj-btn nwj-alt" data-nwj="v-auto" data-ok="0">Todavía no</button><button type="button" class="nwj-btn nwj-go" data-nwj="v-auto" data-ok="1">¡Me salió!</button></div>';
    else h += '<button type="button" class="nwj-btn nwj-alt" data-nwj="v-saltp">Saltar esta</button>';
    return h + '</div>';
  }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function vOral(r, c) {
    var tema = (c.temas || []).filter(function (t) { return t.id === r.tema; })[0];
    if (!tema) return '<p class="nwj-mute">Tu materia todavía no tiene temas con tarjetas.</p></div>';
    var con = R.todas(c, tema.id).slice(0, 12);
    var h = '<div class="nwv-temas">' + r.temas.map(function (t) { return '<button type="button" class="nwv-tchip' + (t.id === r.tema ? ' on' : '') + '" data-nwj="v-tema" data-t="' + t.id + '"' + (r.grab ? ' disabled' : '') + '>' + esc(t.n) + '</button>'; }).join('') + '</div>';
    h += '<div class="nwv-oral"><small>Tema</small><b>' + esc(tema.n) + '</b><span>Cuéntalo como si fuera un oral. Te dejo una ayudita con los conceptos del tema' + (SR ? ': se marcan cuando los nombras.' : '.') + '</span><div class="nwv-ay">' +
      con.map(function (k) { return '<span class="' + (r.nom && r.nom[k.id] ? 'is-ok' : '') + '" data-k="' + k.id + '">' + esc(k.f) + '</span>'; }).join('') + '</div></div>';
    if (GRABA) h += '<button type="button" class="nwv-recb' + (r.grab ? ' is-on' : '') + '" data-nwj="v-grab" aria-pressed="' + !!r.grab + '"><span class="nwv-dot" aria-hidden="true"></span><b class="nwv-rt">' + (r.grab ? 'Grabando ' + fmt((Date.now() - r.grab.t0) / 1000) : 'Empezar a grabar') + '</b></button>' + (r.grab ? '<p class="nwv-st">Toca para terminar. Máximo 5 minutos.</p>' : '');
    else h += '<p class="nwj-hint">' + I.bulb + '<span>Este navegador no deja grabar audio. ' + (SR ? 'Igual puedes contarlo en voz alta: te marco los conceptos que nombras.' : 'Puedes contarlo en voz alta mirando los conceptos.') + '</span></p>' + (SR ? micBtn(r, 'Contar el tema') : '');
    if (r.aviso) h += '<p class="nwj-mute nwv-st">' + esc(r.aviso) + '</p>';
    var oi = r.oralIA;
    if (oi && oi.espera) h += '<div class="nwv-res nwv-ia"><p class="nwv-wait"><span class="nwv-dots"><i></i><i></i><i></i></span>La IA está corrigiendo tu oral de «' + esc(oi.tema) + '»…</p></div>';
    else if (oi) h += '<div class="nwv-res nwv-ia"><small>Tu oral de «' + esc(oi.tema) + '»</small><div class="nwv-nota ' + (oi.ok ? 'is-ok' : 'is-no') + '"><b>' + oi.nota + '</b><span>' + (oi.nota >= 85 ? '¡Excelente!' : oi.ok ? 'Aprobado' : 'Todavía no') + '</span></div>' +
      (oi.bien ? '<p class="nwv-fb is-ok"><b>Bien:</b> ' + esc(oi.bien) + '</p>' : '') + (oi.falta ? '<p class="nwv-fb is-no"><b>Para la próxima:</b> ' + esc(oi.falta) + '</p>' : '') + '<p class="nwv-iac">Corregido por IA (Gemini) con lo que el navegador entendió de tu voz. Puede equivocarse.</p></div>';
    var L = (r.lista || []);
    h += '<div class="nwv-list"><small>Tus grabaciones (quedan solo en tu teléfono):</small>' + (r.lista === null ? '<p class="nwj-mute">Buscando…</p>' : !L.length ? '<p class="nwj-mute">Todavía no grabaste ninguna.</p>' : L.map(function (g) {
      return '<div class="nwv-g"><button type="button" class="nwv-pl" data-nwj="v-play" data-id="' + g.id + '" aria-label="' + (r.suena === g.id ? 'Pausar' : 'Escuchar') + ' ' + esc(g.n) + '">' + (r.suena === g.id ? IC.pause : IC.play) + '</button><span><b>' + esc(g.n) + ' · ' + cuando(g.t) + '</b><small>' + fmt(g.dur) + (g.de ? ' · nombraste ' + g.nom + ' de ' + g.de + ' conceptos' : '') + '</small></span><button type="button" class="nwv-del" data-nwj="v-del" data-id="' + g.id + '" aria-label="Borrar grabación">' + IC.trash + '</button></div>';
    }).join('')) + '</div>';
    h += X.msgJ() + '<p class="nwj-mute">Nadie más escucha ni ve lo que dices. Se guardan las últimas 8 grabaciones de cada materia; si borras los datos del navegador, se borran.</p></div>';
    return h;
  }
  function cuando(t) { var d = Math.floor((Date.now() - t) / 864e5); if (d <= 0) return 'hoy'; if (d === 1) return 'ayer'; return 'hace ' + d + ' días'; }

  /* ---------- Explicar ---------- */
  function revisar(dicho, escrito) {
    var r = J().r, x = r.q[r.i]; if (!x || x.hecha) return;
    dicho = String(dicho || '').trim();
    if (!dicho) { X.decir('No escuché nada', escrito ? 'Escribe tu explicación y toca Revisar.' : 'Prueba de nuevo, un poco más cerca del micrófono.', 'happy'); render(); return; }
    x.int++; x.dicho = dicho; x.escrito = !!escrito; x.ok = {};
    x.cl.forEach(function (cl) { if (nombra(dicho, cl)) x.ok[cl.r] = 1; });
    var n = Object.keys(x.ok).length, nec = Math.max(1, Math.ceil(x.cl.length * (NEC[J().p.lv] || .5)));
    x.bien = n >= nec; x.hecha = 1; x.ia = null;
    /* g110 · con internet, la IA (Gemini) lee tu explicación como un profesor: acepta otras palabras y te dice qué faltó */
    if (window.NW_IA && NW_IA.disponible()) {
      var r0 = r, listo = false, c0 = cuad();
      x.esperaIA = 1; X.decir('Leyendo tu explicación…', 'La IA la compara con tu tarjeta, como un profesor.', 'happy'); render();
      var fin = function (ia) {
        if (listo) return; listo = true; x.esperaIA = 0; if (J().r !== r0) return;
        if (ia) { x.ia = ia; x.bien = !!ia.ok; }
        X.responder(x.k, x.bien, x.int === 1);
        if (ia) X.decir(ia.ok ? (ia.nota >= 85 ? '¡Explicación completa!' : '¡Bien explicado!') : 'Vas bien', ia.ok ? (ia.falta ? 'Mira el detalle que te sumo abajo.' : 'Lo dijiste como en un examen.') : 'Mira lo que faltó y prueba otra vez.', ia.ok ? 'cheer' : 'happy');
        else finClaves(x, n);
        render();
      };
      NW_IA.evaluar({ concepto: x.k.f, correcta: x.k.b, extra: x.k.x, dicho: dicho, materia: c0 && c0.n }).then(fin, function () { fin(null); });
      setTimeout(function () { fin(null); }, 12000);
      return;
    }
    X.responder(x.k, x.bien, x.int === 1);
    finClaves(x, n); render();
  }
  function finClaves(x, n) {
    if (x.bien) X.decir(n === x.cl.length ? '¡Explicación completa!' : '¡Muy bien!', n === x.cl.length ? 'Nombraste todas las palabras clave.' : 'Nombraste lo importante.', 'cheer');
    else X.decir('Vas bien', 'Mira lo que faltó y prueba otra vez.', 'happy');
  }
  function micExp() {
    var r = J().r, x = r.q[r.i], c = cuad(); if (!x) return;
    if (r.oyendo) { parar(); return; }
    r.oyendo = 1; r.dicho = ''; render();
    escuchar(lng(c).b, { continuo: true, seguir: function () { return J().r === r && r.oyendo && r.q[r.i] === x; },
      texto: function (t) { if (J().r !== r) return; r.dicho = t; var e = X.ov() && X.ov().querySelector('.nwv-live'); if (e) e.textContent = '«' + t + '»'; else render(); },
      error: function (e) { if (J().r !== r) return; r.oyendo = 0; errMic(e); },
      fin: function (t) { if (J().r !== r || r.q[r.i] !== x) return; r.oyendo = 0; var d = t || r.dicho; r.dicho = ''; if (d) revisar(d, false); else render(); } });
  }
  function errMic(e) {
    var perm = e === 'not-allowed', sinServ = e === 'network' || e === 'service-not-allowed' || e === 'language-not-supported';
    /* g110 · Brave y algunos navegadores no traen el reconocimiento de voz de Google: se pasa a escribir y se explica por qué */
    X.decir(perm ? 'No tengo permiso para el micrófono' : sinServ ? 'Este navegador no reconoce la voz' : e === 'no-speech' ? 'No escuché nada' : 'No te pude escuchar',
      perm ? 'Toca el candado junto a la dirección de la página → Micrófono → Permitir. Mientras, escríbelo.' : sinServ ? 'Pasa en Brave y otros navegadores. En Chrome o Edge sí anda. Mientras, escríbelo y te corrijo igual.' : 'Prueba de nuevo o escríbelo.', 'happy');
    if (perm || sinServ) J().r.escribir = 1;
    render();
  }

  /* ---------- Pronunciar ---------- */
  function micPro() {
    var r = J().r, x = r.q[r.i], c = cuad(); if (!x) return;
    if (r.oyendo) { parar(); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    r.oyendo = 1; r.dicho = ''; render();
    escuchar(lng(c).f, {
      texto: function (t) { if (J().r !== r) return; r.dicho = t; var e = X.ov() && X.ov().querySelector('.nwv-live'); if (e) e.textContent = '«' + t + '»'; else render(); },
      error: function (e) { if (J().r !== r) return; r.oyendo = 0; errMic(e); },
      fin: function (t) { if (J().r !== r || r.q[r.i] !== x) return; r.oyendo = 0; var d = t || r.dicho; r.dicho = ''; if (d) corregirPro(x, d); else render(); } });
  }
  function corregirPro(x, dicho) {
    var ws = palabras(dicho), usadas = {};
    x.pal = String(x.t).split(/\s+/).filter(Boolean).map(function (t) {
      var n = R.norm(t).replace(/[^a-z0-9ñüß]/g, ''); if (!n) return { t: t, ok: true };
      var tol = n.length >= 6 ? 2 : n.length >= 4 ? 1 : 0, ok = false;
      for (var i = 0; i < ws.length; i++) { if (usadas[i]) continue; if (ws[i] === n || lev(ws[i], n) <= tol) { usadas[i] = 1; ok = true; break; } }
      return { t: t, ok: ok };
    });
    var n = x.pal.filter(function (p) { return p.ok; }).length, tot = x.pal.length, s = n / Math.max(1, tot);
    x.int++; x.dicho = dicho; x.hecha = 1; x.bien = s >= (PRO[J().p.lv] || .7);
    X.responder(x.k, x.bien, x.int === 1);
    x.fb = s === 1 ? '¡Perfecto! Se entendió todo.' : x.bien ? 'Casi perfecto. Las palabras en amarillo no se entendieron bien.' : 'Se entendieron ' + n + ' de ' + tot + ' palabras. Escúchala otra vez y repítela más despacio.';
    X.decir(s === 1 ? '¡Perfecto!' : x.bien ? '¡Muy bien!' : 'Vamos de nuevo', x.bien ? 'Seguimos.' : 'Sin prisa: escucha y repite.', x.bien ? 'cheer' : 'happy');
    render();
  }

  /* ---------- Modo oral: grabar (MediaRecorder) y guardar solo en el teléfono (IndexedDB) ---------- */
  var DBN = 'nw-oral', db = null;
  function abrirDB() {
    if (db) return Promise.resolve(db);
    return new Promise(function (ok, no) {
      if (!window.indexedDB) return no(new Error('sin idb'));
      var q = indexedDB.open(DBN, 1);
      q.onupgradeneeded = function () { var s = q.result.createObjectStore('g', { keyPath: 'id' }); s.createIndex('cid', 'cid'); };
      q.onsuccess = function () { db = q.result; ok(db); }; q.onerror = function () { no(q.error); };
    });
  }
  function tx(modo, fn) { return abrirDB().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('g', modo), s = t.objectStore('g'), res = fn(s); t.oncomplete = function () { ok(res && res.result !== undefined ? res.result : res); }; t.onerror = function () { no(t.error); }; }); }); }
  function listar(cid) { return tx('readonly', function (s) { return s.index('cid').getAll(cid); }).then(function (a) { return (a || []).sort(function (x, y) { return y.t - x.t; }); }); }
  function leerLista(cid) {
    listar(cid).then(function (L) { var r = J().r; if (J().cid !== cid || !r || r.tab !== 'oral') return; r.lista = L.map(function (g) { return { id: g.id, n: g.n, t: g.t, dur: g.dur, nom: g.nom, de: g.de }; }); render(); },
      function () { var r = J().r; if (r && r.tab === 'oral') { r.lista = []; r.aviso = 'No puedo guardar grabaciones en este navegador (modo privado o sin espacio).'; render(); } });
  }
  function guardarG(g) {
    return listar(g.cid).then(function (L) {
      return tx('readwrite', function (s) { s.put(g); L.slice(7).forEach(function (v) { s.delete(v.id); }); });
    });
  }
  var MR = null, PISTAS = null, AUD = null, AURL = '';
  function tipo() { var t = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg']; for (var i = 0; i < t.length; i++) try { if (MediaRecorder.isTypeSupported(t[i])) return t[i]; } catch (e) {} return ''; }
  function grabar() {
    var r = J().r, c = cuad(); if (!c) return;
    if (r.grab) { terminarGrab(); return; }
    pararAudio();
    r.aviso = ''; render();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      if (J().r !== r || r.tab !== 'oral') { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      PISTAS = st; var tp = tipo(), partes = [];
      try { MR = tp ? new MediaRecorder(st, { mimeType: tp }) : new MediaRecorder(st); } catch (e) { MR = new MediaRecorder(st); }
      var tema = (c.temas || []).filter(function (t) { return t.id === r.tema; })[0] || { n: 'Tema' }, con = R.todas(c, r.tema).slice(0, 12);
      r.grab = { t0: Date.now(), tema: tema.n, con: con }; r.nom = {};
      MR.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
      MR.onstop = function () {
        var dur = (Date.now() - r.grab.t0) / 1000, mime = (MR && MR.mimeType) || tp || 'audio/webm', blob = new Blob(partes, { type: mime });
        if (PISTAS) PISTAS.getTracks().forEach(function (t) { t.stop(); }); PISTAS = null; MR = null;
        var dicho = r.grab.txt || '', temaN = r.grab.tema, conA = r.grab.con;
        /* g110 · con internet, la IA corrige el oral entero como un profesor (con lo que el navegador entendió de tu voz) */
        if (dicho.split(/\s+/).length >= 8 && window.NW_IA && NW_IA.disponible()) {
          r.oralIA = { espera: 1, tema: temaN };
          NW_IA.evaluar({ concepto: 'Exposición oral del tema «' + temaN + '»', correcta: conA.map(function (k) { return k.f + ': ' + k.b; }).join('; ').slice(0, 2500), dicho: dicho, materia: c.n })
            .then(function (ia) { if (J().r === r) { r.oralIA = ia; r.oralIA.tema = temaN; render(); } }, function () { if (J().r === r) { r.oralIA = null; render(); } });
        } else r.oralIA = null;
        var nom = Object.keys(r.nom || {}).length, g = { id: 'g' + Date.now(), cid: c.id, n: r.grab.tema, t: Date.now(), dur: dur, nom: nom, de: SR ? r.grab.con.length : 0, blob: blob, mime: mime };
        r.grab = null; callar();
        if (dur < 1.5 || !blob.size) { r.aviso = 'La grabación fue muy cortita: no la guardé.'; render(); return; }
        guardarG(g).then(function () { X.decir('¡Grabado!', 'Escúchate: te vas a sorprender de todo lo que sabes.', 'proud'); leerLista(c.id); },
          function () { r.aviso = 'No pude guardar la grabación en este navegador.'; render(); });
        X.emit('estudio:oral', { materia: c.id, dur: Math.round(dur), nom: nom });
      };
      MR.start(1000);
      X.every(function () { if (!r.grab || J().r !== r) return; var e = X.ov() && X.ov().querySelector('.nwv-rt'); if (e) e.textContent = 'Grabando ' + fmt((Date.now() - r.grab.t0) / 1000); if (Date.now() - r.grab.t0 > 300000) terminarGrab(); }, 1000);
      if (SR) escuchar(lng(c).b, { continuo: true, seguir: function () { return J().r === r && !!r.grab; },
        texto: function (t) { if (!r.grab) return; if (t && t.length >= (r.grab.txt || '').length) r.grab.txt = t; r.grab.con.forEach(function (k) { if (!r.nom[k.id] && conceptoDicho(t, k.f)) { r.nom[k.id] = 1; var e = X.ov() && X.ov().querySelector('.nwv-ay [data-k="' + k.id + '"]'); if (e) e.classList.add('is-ok'); } }); },
        error: function (e) { if (r.grab && e !== 'no-speech' && e !== 'aborted') r.aviso = 'Mientras grabas, este navegador no me deja marcar los conceptos. La grabación sigue igual.'; } });
      render();
    }, function (e) {
      r.aviso = e && e.name === 'NotAllowedError' ? 'No tengo permiso para usar el micrófono. Puedes darlo en la configuración del navegador.' : 'No pude usar el micrófono en este navegador.'; render();
    });
  }
  function conceptoDicho(t, f) {
    var dichas = palabras(t), ws = palabras(f).filter(function (w) { return !VACIAS[w]; }); if (!ws.length) return false;
    return ws.every(function (w) { return dichas.some(function (d) { return d === w || (w.length >= 5 && d.length >= 4 && raiz(d) === raiz(w)); }); });
  }
  function terminarGrab() { try { if (MR && MR.state !== 'inactive') MR.stop(); } catch (e) {} callar(); }
  function micOral() {
    var r = J().r, c = cuad(); if (r.oyendo) { parar(); return; }
    var con = R.todas(c, r.tema).slice(0, 12); r.oyendo = 1; r.nom = {}; render();
    escuchar(lng(c).b, { continuo: true, seguir: function () { return J().r === r && r.oyendo; },
      texto: function (t) { con.forEach(function (k) { if (!r.nom[k.id] && conceptoDicho(t, k.f)) { r.nom[k.id] = 1; var e = X.ov() && X.ov().querySelector('.nwv-ay [data-k="' + k.id + '"]'); if (e) e.classList.add('is-ok'); } }); },
      error: function (e) { r.oyendo = 0; errMic(e); }, fin: function () { r.oyendo = 0; var n = Object.keys(r.nom).length; X.decir('¡Bien contado!', 'Nombraste ' + n + ' de ' + con.length + ' conceptos.', n >= con.length / 2 ? 'cheer' : 'happy'); render(); } });
  }
  function pararAudio() { if (AUD) { try { AUD.pause(); } catch (e) {} AUD = null; } if (AURL) { try { URL.revokeObjectURL(AURL); } catch (e) {} AURL = ''; } var r = J().r; if (r) r.suena = null; }
  function play(id) {
    var r = J().r; if (r.suena === id) { pararAudio(); render(); return; }
    pararAudio();
    tx('readonly', function (s) { return s.get(id); }).then(function (g) {
      if (!g || !g.blob) return;
      AURL = URL.createObjectURL(g.blob); AUD = new Audio(AURL); r.suena = id;
      AUD.onended = function () { pararAudio(); render(); };
      AUD.play().catch(function () { pararAudio(); r.aviso = 'Este navegador no pudo reproducir la grabación.'; render(); });
      render();
    });
  }
  function borrarG(id) { var c = cuad(); pararAudio(); tx('readwrite', function (s) { s.delete(id); }).then(function () { leerLista(c.id); }); }

  /* ---------- acciones ---------- */
  function sig() { var r = J().r; callar(); r.oyendo = 0; r.dicho = ''; r.i++; if (r.i >= r.de) return X.terminar(); render(); }
  function otra() { var r = J().r, x = r.q[r.i]; x.hecha = 0; x.ok = {}; x.pal = null; r.dicho = r.escribir ? x.dicho || '' : ''; render(); }
  function clic(a, b) {
    var r = J().r, x = r && r.q && r.q[r.i];
    switch (a) {
      case 'v-tab': if (r.grab) return; callar(); pararAudio(); ini({ tab: b.dataset.t }); return;
      case 'v-mic': if (r.tab === 'exp') micExp(); else if (r.tab === 'pro') micPro(); else micOral(); return;
      case 'v-esc': callar(); r.oyendo = 0; r.escribir = 1; render(); return;
      case 'v-voz': r.escribir = 0; render(); return;
      case 'v-rev': var ta = X.ov().querySelector('#nwj-in'); if (ta) r.dicho = ta.value; revisar(r.dicho, true); return;
      case 'v-ver': if (x) { x.ver = 1; render(); } return;
      case 'v-salto': if (x) { callar(); r.oyendo = 0; x.int++; x.dicho = '(no me la sabía)'; x.ok = {}; x.hecha = 1; x.bien = false; x.ver = 1; X.responder(x.k, false); X.decir('Está bien no saberla', 'Leela, y después prueba explicarla.', 'happy'); render(); } return;
      case 'v-sig': sig(); return;
      case 'v-otra': otra(); return;
      case 'v-oir': if (x) hablar(x.t, lng(cuad()).f, b.dataset.lento ? .55 : .9); return;
      case 'v-auto': if (x) { x.int++; x.hecha = 1; x.bien = b.dataset.ok === '1'; x.fb = x.bien ? '¡Bien!' : 'Escúchala de nuevo y repítela despacio.'; X.responder(x.k, x.bien, x.int === 1); render(); } return;
      case 'v-saltp': if (x) { callar(); r.oyendo = 0; x.int++; x.hecha = 1; x.bien = false; x.fb = 'La dejamos para otra vuelta.'; X.responder(x.k, false); render(); } return;
      case 'v-tema': if (!r.grab) { r.tema = b.dataset.t; r.nom = {}; render(); } return;
      case 'v-grab': grabar(); return;
      case 'v-play': play(b.dataset.id); return;
      case 'v-del': borrarG(b.dataset.id); return;
    }
  }
  function limpiar() { callar(); terminarGrab(); pararAudio(); try { if (hayVoz) speechSynthesis.cancel(); } catch (e) {} }
  CJ.ext('dec', { ini: ini, otra: function (j) { return { tab: j.r && j.r.tab }; }, v: v, clic: clic, limpiar: limpiar,
    enter: function () { if (J().r && J().r.tab === 'exp') clic('v-rev'); },
    fin: function () { return { otra: 'Otra ronda' }; } });
  window.NW_CVOZ = { claves: claves, nombra: nombra, SR: !!SR, graba: GRABA, listar: listar };
})();
