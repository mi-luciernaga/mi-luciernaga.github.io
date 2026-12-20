/* Mi Luciérnaga · Etapa D1 · Tus materias (pantallas).
   - Botón "Alemán A1 ▾" / "<cuaderno> ▾" debajo de "Tu camino" -> hoja "¿Qué estudias hoy?"
   - Sumar apuntes (PDF, pegar texto, escribir o dictar tarjeta por tarjeta, copiar de una planilla) -> Leyendo -> Revisa y completa
   - Con una materia elegida, Aprender muestra SU camino (temas = unidades, lecciones de hasta 8 tarjetas) y Estudiar tarjetas.
   Todo en ventanas [data-nw-ov]: el botón/gesto Volver las cierra (NW_HIST). Nada de esto toca el guardado de Alemán A1. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, C = window.NW_CUAD;
  if (!C) return;
  var ST = {}, OV = null, BASE = (function () { var s = D.getElementById('nw-cuadui'); return s ? s.src.replace(/cuadernos-ui\.js.*$/, '') : 'js/'; })();
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var VOZ = { de: 'de-DE', es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', it: 'it-IT' };

  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  /* snd es global (const en index.html), no window.snd. Sus sonidos ya avisan cada respuesta por NW_BUS. */
  function S() { try { return typeof snd !== 'undefined' ? snd : null; } catch (e) { return null; } }
  function sonido(ok) { var s = S(); try { if (s) (ok ? s.ok : s.bad)(); } catch (e) {} return !!s; }
  function ff(mood, cls) { var s = ''; try { s = window.NW_firefly ? NW_firefly(0, { mood: mood || 'happy' }) : ''; } catch (e) {} return '<span class="nwc-ff ' + (cls || '') + '" aria-hidden="true">' + s + '</span>'; }
  var I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    bars: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19v-4M10 19v-8M15 19v-11M20 19V5"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
  };
  function cargar(id, file) {
    if ($(id)) return Promise.resolve();
    return new Promise(function (ok, no) { var s = D.createElement('script'); s.id = id; s.src = BASE + file + '?v=g110'; s.onload = ok; s.onerror = no; D.head.appendChild(s); });
  }
  function aviso(t) { var a = $('nwc-msg'); if (!a) { a = D.createElement('div'); a.id = 'nwc-msg'; a.setAttribute('role', 'status'); D.body.appendChild(a); } a.textContent = t; a.classList.add('is-on'); clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('is-on'); }, 3200); }
  function hablar(t, lang) { try { var u = new SpeechSynthesisUtterance(t); u.lang = VOZ[lang] || 'es-ES'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ================= Aprender: botón para elegir y camino de la materia ================= */
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  function chipH(c) {
    return c ? '<i style="background:' + esc(c.col) + '"></i>' + esc(c.n) : '<i class="nwc-a1">A1</i>Alemán A1 · Nicos Weg';
  }
  function pathH(c) {
    if (window.NW_CAMINO) return NW_CAMINO.pathH(c);
    var ls = C.lecciones(c), st = C.stats(c), dom = C.dominadas(c), cur = ls.filter(function (l) { return !l.hecha; })[0];
    var pct = st.lec ? Math.round(st.hechas / st.lec * 100) : 0;
    var h = '<div class="nwc-prog"><div><b>' + st.hechas + ' de ' + st.lec + ' lecciones</b><span>' + dom + ' de ' + st.tarjetas + ' tarjetas aprendidas</span></div><div class="nwc-bar"><i style="width:' + pct + '%"></i></div></div>';
    h += '<div class="nwc-tools"><button type="button" data-nwc="edit">' + I.pen + 'Revisar y completar</button><button type="button" data-nwc="sumar">' + I.plus + 'Sumar apuntes</button>' + (window.NW_RITMO ? '<button type="button" data-nwj="rit">' + I.bars + 'Tu ritmo</button>' : '') + '</div>';
    (c.temas || []).forEach(function (t, ti) {
      var mine = ls.filter(function (l) { return l.tema === t.id; });
      if (!mine.length) return;
      h += '<section class="nwc-unit"><div class="nwc-ubn"><span class="nwc-n">' + (ti + 1) + '</span><div><small>Tema ' + (ti + 1) + ' · ' + mine.length + (mine.length > 1 ? ' lecciones' : ' lección') + '</small><b>' + esc(t.n) + '</b><small>' + t.cards.length + ' tarjetas</small></div></div><div class="nwc-nodes">';
      mine.forEach(function (l, k) {
        var idx = ls.indexOf(l), done = l.hecha, now = cur && cur.id === l.id, lock = !done && !now;
        var dx = [0, 56, 0, -56][(idx) % 4];
        h += '<div class="nwc-nd' + (now ? ' is-now' : '') + '" style="--dx:' + dx + 'px">' + (now ? '<span class="nwc-here">Sigue aquí</span>' : '') +
          '<button type="button" class="nwc-node ' + (done ? 'is-done' : now ? 'is-cur' : 'is-lock') + '" data-nwc="lec" data-l="' + l.id + '" aria-label="' + esc(l.n) + (done ? ', hecha' : lock ? ', bloqueada' : '') + '">' +
          (done ? I.check : lock ? I.lock : '<span>' + (k + 1) + '</span>') + '</button><b>' + esc(l.n) + '</b>' + (now ? ff('cheer', 'nwc-side') : '') + '</div>';
      });
      h += '</div></section>';
    });
    if (!ls.length) h += '<div class="nwc-empty">' + ff('sad') + '<p>Esta materia todavía no tiene tarjetas.</p><button type="button" class="nwc-btn" data-nwc="edit">Agregar tarjetas</button></div>';
    return h;
  }
  function pintar() {
    var v = $('v34-view'), n = nav(), act = C.active(), c = C.get(act);
    var head = v && v.querySelector('.course-heading');
    var on = !!(c && n === 'aprender' && head);
    H.classList.toggle('nwc-on', on);
    if (head) {
      var hd = head.querySelector('.v34-head') || head, chip = head.querySelector('.nwc-chip'), ch = chipH(c);
      if (!chip) { chip = D.createElement('button'); chip.type = 'button'; chip.className = 'nwc-chip'; chip.setAttribute('data-nwc', 'sel'); chip.setAttribute('aria-haspopup', 'dialog'); hd.appendChild(chip); }
      if (chip.dataset.h !== ch) { chip.innerHTML = ch + I.down; chip.dataset.h = ch; chip.setAttribute('aria-label', 'Estudiando: ' + (c ? c.n : 'Alemán A1') + '. Cambiar'); }
      if (c) chip.style.setProperty('--cc', c.col); else chip.style.removeProperty('--cc');
    }
    var p = $('nwc-path');
    if (on) {
      var html = pathH(c);
      if (!p) { p = D.createElement('section'); p.id = 'nwc-path'; p.setAttribute('aria-label', 'Camino de ' + c.n); }
      if (p.previousElementSibling !== head) head.insertAdjacentElement('afterend', p);
      p.style.setProperty('--cc', c.col);
      if (p.dataset.h !== html) { p.innerHTML = html; p.dataset.h = html; }
    } else if (p) p.remove();
    /* En Juegos: aviso honesto mientras los juegos no usen materias (D2) */
    var j = $('nwc-jnote');
    if (c && n === 'juegos' && v && !window.NW_CJUEGOS) {
      if (!j) { j = D.createElement('div'); j.id = 'nwc-jnote'; j.className = 'nwc-jnote'; j.innerHTML = ff('wink') + '<p><b>Estás con «' + esc(c.n) + '»</b><span>Muy pronto todos estos juegos van a usar tu materia. Por ahora son de Alemán A1.</span></p>'; }
      if (v.firstElementChild !== j && !v.contains(j)) v.insertBefore(j, v.firstChild);
    } else if (j) j.remove();
  }
  function repintar() { var p = $('nwc-path'); if (p) p.dataset.h = ''; var ch = D.querySelector('.nwc-chip'); if (ch) ch.dataset.h = ''; pintar(); }

  /* ================= Ventana ================= */
  function abrir(v, o) { ST = Object.assign({ v: v }, o || {}); render(); }
  function cerrar() { if (rec) try { rec.stop(); } catch (e) {} if (OV) { OV.remove(); OV = null; } D.body.classList.remove('nwc-lock'); ST = {}; try { speechSynthesis.cancel(); } catch (e) {} }
  function ov() {
    if (!OV) {
      OV = D.createElement('div'); OV.id = 'nwc-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
      OV.addEventListener('click', clic); OV.addEventListener('input', escribir); OV.addEventListener('change', cambio); OV.addEventListener('keydown', tecla);
      D.body.appendChild(OV); D.body.classList.add('nwc-lock');
    }
    return OV;
  }
  function render() {
    var o = ov(), f = VIEWS[ST.v]; if (!f) return cerrar();
    o.className = ST.v === 'sel' || ST.v === 'conf' ? 'nwc-sheet' : 'nwc-full';
    o.setAttribute('aria-label', TIT[ST.v] || 'Tus materias');
    /* g110b · si sigues en la misma pantalla (tocaste un botón, una pestaña o un interruptor), no se vuelve arriba */
    var mismo = ST._keep || o.dataset.v === ST.v, sc = o.querySelector('.nwc-sc'), y = sc && mismo ? sc.scrollTop : 0;
    o.innerHTML = '<div class="nwc-bk" data-nwc="close"></div><div class="nwc-pn">' + f() + '</div>'; o.dataset.v = ST.v;
    if (mismo) { var s2 = o.querySelector('.nwc-sc'); if (s2) s2.scrollTop = y; }
    ST._keep = false;
    if (ST.err) { var er = o.querySelector('.nwc-err'), s3 = o.querySelector('.nwc-sc'); if (er && s3) s3.scrollTop = 0; }
    var fo = o.querySelector('[autofocus]'); if (fo) try { fo.focus({ preventScroll: true }); } catch (e) {}
  }
  var TIT = { sel: '¿Qué estudias hoy?', sumar: 'Sumar lo que estudias', ley: 'Leyendo tus apuntes', rev: 'Revisa y completa', est: 'Estudiar', conf: 'Borrar materia' };
  function top(back, label) {
    return '<div class="nwc-top">' + (back ? '<button type="button" class="nwc-ib" data-nwc="' + back + '" aria-label="Volver">' + I.back + '</button>' : '') +
      (label ? '<span class="nwc-step">' + label + '</span>' : '') + '<button type="button" class="nwc-ib nwc-x" data-nwc="close" data-nw-close aria-label="Cerrar">' + I.x + '</button></div>';
  }

  /* ---------- ¿Qué estudias hoy? ---------- */
  function vSel() {
    var a = C.active(), L = C.list(), cuenta = !!(window.NWACC && NWACC.me && NWACC.me());
    var h = '<div class="nwc-grab"></div><div class="nwc-hd"><div><h2>¿Qué estudias hoy?</h2><p>Tu luciérnaga, tus ◆ y tus amigos son los mismos en todos.</p></div><button type="button" class="nwc-ib nwc-x" data-nwc="close" data-nw-close aria-label="Cerrar">' + I.x + '</button></div><div class="nwc-list">';
    h += '<button type="button" class="nwc-row' + (a === 'a1' ? ' is-on' : '') + '" data-nwc="pick" data-id="a1"><span class="nwc-tile nwc-a1">A1</span><span class="nwc-tx"><b>Alemán A1</b><small>Nicos Weg · curso</small></span>' + (a === 'a1' ? '<em>Ahora</em>' : '') + '</button>';
    L.forEach(function (x) {
      var st = x.st || {}, on = a === x.id;
      h += '<div class="nwc-rw"><button type="button" class="nwc-row' + (on ? ' is-on' : '') + '" data-nwc="pick" data-id="' + x.id + '" style="--cc:' + esc(x.col) + '"><span class="nwc-tile" style="background:' + esc(x.col) + '"></span><span class="nwc-tx"><b>' + esc(x.n) + '</b><small>' + (st.hechas || 0) + ' de ' + (st.lec || 0) + (st.lec === 1 ? ' lección · ' : ' lecciones · ') + (st.tarjetas || 0) + ' tarjetas</small></span>' + (on ? '<em>Ahora</em>' : '') + '</button>' +
        '<button type="button" class="nwc-ib" data-nwc="menu" data-id="' + x.id + '" aria-label="Opciones de ' + esc(x.n) + '" aria-expanded="' + (ST.menu === x.id) + '">' + I.more + '</button></div>';
      if (ST.menu === x.id) h += '<div class="nwc-menu"><button type="button" data-nwc="edit" data-id="' + x.id + '">' + I.pen + 'Revisar y completar</button><button type="button" data-nwc="sumar" data-id="' + x.id + '">' + I.plus + 'Sumar apuntes</button><button type="button" class="nwc-no" data-nwc="conf" data-id="' + x.id + '">Borrar</button></div>';
    });
    h += '</div>';
    if (ST.cargando) h += '<p class="nwc-mute">Buscando tus materias en la nube…</p>';
    var libre = C.libre();
    h += libre ? '<div class="nwc-two"><button type="button" class="nwc-btn" data-nwc="sumar" data-new="1">' + I.plus + 'Con mis apuntes</button><button type="button" class="nwc-btn nwc-alt" data-nwc="cursos">Curso listo</button></div>' : '<p class="nwc-mute">Llegaste a ' + C.MAX + ' materias. Borra una para sumar otra.</p>';
    h += '<p class="nwc-mute nwc-c">' + L.length + ' de ' + C.MAX + ' materias propias' + (cuenta ? ' · se guardan en tu cuenta' : ' · se guardan en este teléfono') + '</p>';
    return h;
  }
  function vConf() {
    var c = C.get(ST.id);
    return '<div class="nwc-grab"></div><div class="nwc-hd"><div><h2>¿Borrar «' + esc(c ? c.n : '') + '»?</h2><p>Se borran sus tarjetas y su progreso' + (window.NWACC && NWACC.me && NWACC.me() ? ', también de la nube' : '') + '. Tu luciérnaga, tus ◆ y tu racha no cambian.</p></div></div>' +
      '<div class="nwc-two"><button type="button" class="nwc-btn nwc-alt" data-nwc="sel">Cancelar</button><button type="button" class="nwc-btn nwc-no" data-nwc="borrar" data-id="' + esc(ST.id) + '">Borrar</button></div>';
  }

  /* ---------- Sumar ---------- */
  var WAYS = [
    ['pdf', 'PDF', 'Apuntes, resúmenes o fotocopias con texto.', '#FF8576', 'PDF'],
    ['texto', 'Pegar texto', 'De un mensaje, una página o tus notas.', '#B79BFF', 'Aa'],
    ['escribir', SR ? 'Escribir o dictar' : 'Escribir tarjeta por tarjeta', SR ? 'Palabra y lo que significa. Puedes hablar en vez de escribir.' : 'Palabra y lo que significa, rapidito.', '#FFCB3D', '+'],
    ['lista', 'Copiar de una planilla', 'Dos columnas de Excel o Google Sheets, de una vez.', '#5AD594', '▦'],
    ['foto', 'Fotos', 'Tu carpeta, el pizarrón o el libro.', '#6CCBFF', '▣', 1]
  ];
  function vSumar() {
    var a = ST.dest === 'sumar' ? C.get(ST.id) : null, h = top('sel', '');
    h += '<div class="nwc-sc"><div class="nwc-hero">' + ff('happy') + '<div><h2>' + (a ? 'Sumar a «' + esc(a.n) + '»' : '¿Cómo lo quieres sumar?') + '</h2><p>' + (window.NW_IA && NW_IA.disponible() ? 'Como te quede más cómodo. Con internet, la IA (Gemini, de Google) arma tarjetas y preguntas con tu texto; sin internet se lee en tu teléfono.' : 'Como te quede más cómodo. Tus apuntes se leen en tu teléfono: no salen de aquí.') + '</p></div></div>';
    if (ST.err) h += '<p class="nwc-err" role="alert">' + esc(ST.err) + '</p>';
    h += '<div class="nwc-ways">';
    WAYS.forEach(function (w) {
      var on = ST.way === w[0];
      h += '<div class="nwc-way' + (on ? ' is-on' : '') + (w[5] ? ' is-off' : '') + '" style="--wc:' + w[3] + '"><button type="button" data-nwc="way" data-w="' + w[0] + '" aria-expanded="' + on + '"' + (w[5] ? ' disabled' : '') + '><span class="nwc-tile">' + w[4] + '</span><span class="nwc-tx"><b>' + w[1] + (w[5] ? ' <em>Muy pronto</em>' : '') + '</b><small>' + w[2] + '</small></span></button>';
      if (on) h += '<div class="nwc-wb">' + WAYB[w[0]]() + '</div>';
      h += '</div>';
    });
    h += '</div>';
    if (!a) {
      h += '<label class="nwc-lab" for="nwc-n">Nombre de la materia</label><input id="nwc-n" class="nwc-in" maxlength="40" placeholder="Ej.: La célula, Fracciones, Inglés" value="' + esc(ST.n || '') + '" data-f="n">';
      h += '<p class="nwc-lab">Color</p><div class="nwc-cols" role="radiogroup" aria-label="Color">' + C.COLS.map(function (c, i) { return '<button type="button" role="radio" aria-checked="' + ((ST.col || C.COLS[0]) === c) + '" aria-label="Color ' + (i + 1) + '" data-nwc="col" data-c="' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div>';
    }
    h += '</div><div class="nwc-ft"><button type="button" class="nwc-btn" data-nwc="leer">' + (a ? 'Sumar a mi materia' : 'Armar mi materia') + '</button><p class="nwc-mute nwc-c">' + (ST.way === 'pdf' ? 'Hasta ' + MAXF + ' PDF de una vez, de hasta 60 páginas y 20 MB cada uno. ¿Word o PowerPoint? Guárdalo como PDF.' : 'No necesita internet.') + '</p></div>';
    return h;
  }
  /* g109 · nombres desde el archivo: «apuntes_anatomia-2024.pdf» -> «Apuntes anatomia 2024» */
  var MAXF = 10;
  function nombreArchivo(n) {
    var s = String(n || '').replace(/\.pdf$/i, '').replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(scan|escaneo|img|image|doc|documento|archivo|untitled|download|descarga|sin t[ií]tulo|nuevo)\s*\d*$/i.test(s) || !/[a-záéíóúñ]{3}/i.test(s)) return '';
    return (s.charAt(0).toUpperCase() + s.slice(1)).slice(0, 40);
  }
  function nombreMateria(ns) {
    var L = ns.map(nombreArchivo).filter(Boolean); if (!L.length) return '';
    if (L.length === 1) return L[0];
    var y = L.length <= 3 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : '';
    var w = L[0].split(' '), k = w.length;
    L.forEach(function (x) { var y = x.toLowerCase().split(' '), i = 0; while (i < k && y[i] === w[i].toLowerCase()) i++; k = i; });
    var com = w.slice(0, k).join(' ').replace(/\s+(\d+|tema|parte|unidad|cap|clase)$/i, '').trim();
    return com.length >= 4 ? com : y && y.length <= 40 ? y : (L[0] + ' y más').slice(0, 40);
  }
  var WAYB = {
    pdf: function () {
      var F = ST.files || [];
      var h = '<label class="nwc-file"><input type="file" accept="application/pdf,.pdf" multiple data-f="file" title=""><span>' + (F.length ? '<b>' + (F.length === 1 ? esc(F[0].name) : F.length + ' PDF elegidos') + '</b><small>' + (F.reduce(function (s, f) { return s + f.size; }, 0) / 1048576).toFixed(1).replace('.', ',') + ' MB · toca para cambiarlos</small>' : '<b>Elegir PDF</b><small>Hasta ' + MAXF + ' de una vez, desde tu teléfono o tu computadora</small>') + '</span></label>';
      if (F.length > 1) h += '<ol class="nwc-flist">' + F.map(function (f, i) { return '<li><span>' + (i + 1) + '</span><b>' + esc(nombreArchivo(f.name)) + '</b><button type="button" class="nwc-ib" data-nwc="qfile" data-i="' + i + '" aria-label="Quitar ' + esc(f.name) + '">' + I.x + '</button></li>'; }).join('') + '</ol><p class="nwc-mute">Cada PDF queda como uno o más temas de la misma materia.</p>';
      return h;
    },
    texto: function () { return '<label class="nwc-lab" for="nwc-t">Pega o escribe lo que estudias</label><textarea id="nwc-t" class="nwc-in" rows="7" data-f="txt" placeholder="Mitocondria: produce la energía de la célula.&#10;Ribosoma: fabrica proteínas.">' + esc(ST.txt || '') + '</textarea><p class="nwc-mute">Tip: «palabra: lo que significa», una por renglón, y queda perfecto. También sirven títulos, listas y preguntas con su respuesta.</p>'; },
    lista: function () { return '<label class="nwc-lab" for="nwc-l">Pega las dos columnas</label><textarea id="nwc-l" class="nwc-in" rows="6" data-f="tab" placeholder="Hund&#9;perro&#10;Katze&#9;gato">' + esc(ST.tab || '') + '</textarea><p class="nwc-mute">Copia dos columnas de Excel o Google Sheets: a la izquierda la palabra, a la derecha lo que significa.</p>'; },
    escribir: function () {
      var rows = ST.rows || (ST.rows = [{ f: '', b: '' }]);
      return rows.map(function (r, i) {
        return '<div class="nwc-pair"><label><span>Palabra o pregunta</span><span class="nwc-inw"><input class="nwc-in" data-f="rf" data-i="' + i + '" value="' + esc(r.f) + '"' + (i === rows.length - 1 && i ? ' autofocus' : '') + '>' + (SR ? '<button type="button" class="nwc-mic" data-nwc="mic" data-i="' + i + '" data-k="f" aria-label="Dictar la palabra">' + I.mic + '</button>' : '') + '</span></label>' +
          '<label><span>Lo que significa</span><span class="nwc-inw"><input class="nwc-in" data-f="rb" data-i="' + i + '" value="' + esc(r.b) + '" enterkeyhint="next">' + (SR ? '<button type="button" class="nwc-mic" data-nwc="mic" data-i="' + i + '" data-k="b" aria-label="Dictar lo que significa">' + I.mic + '</button>' : '') + '</span></label></div>';
      }).join('') + '<button type="button" class="nwc-btn nwc-alt" data-nwc="fila">' + I.plus + 'Otra tarjeta</button><p class="nwc-mute">Enter en «lo que significa» y pasas a la siguiente. Llevas ' + rows.filter(function (r) { return r.f && r.b; }).length + '.</p>';
    },
    foto: function () { return ''; }
  };

  /* ---------- Leyendo ---------- */
  function vLey() {
    var p = ST.prog || { pag: 0, de: 0, paso: 0 }, P = ['Sacando el texto', 'Buscando títulos y definiciones', p.ia ? 'La IA arma tarjetas y preguntas' : 'Armando tarjetas', 'Preparando el camino'];
    var fr = p.fn > 1 ? ((p.fi - 1) + Math.min(1, (p.paso + (p.de ? p.pag / p.de : 0)) / 3)) / p.fn : 0;
    var pct = p.fn > 1 && p.paso < 3 ? Math.round(fr * 75) : Math.round(((p.paso) + (p.de ? p.pag / p.de : 0)) / P.length * 100);
    var h = top('', 'Leyendo en tu teléfono') + '<div class="nwc-sc nwc-c"><div class="nwc-read">' + ff('happy', 'nwc-big nwc-bob') + '<h2>' + (ST.fin ? '¡Listo! Encontré ' + ST.fin + ' tarjetas' : 'Leyendo tus apuntes…') + '</h2><p>' + (p.fn > 1 && !ST.fin ? 'PDF ' + p.fi + ' de ' + p.fn + ' · ' + esc(p.nom || '') : esc(ST.fname || '')) + '</p>' +
      '<div class="nwc-bar nwc-bigbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div><ol class="nwc-steps">';
    P.forEach(function (t, i) { var ok = i < p.paso, now = i === p.paso; h += '<li class="' + (ok ? 'is-ok' : now ? 'is-now' : '') + '"><span>' + (ok ? '✓' : '') + '</span>' + t + (i === 0 && p.de ? '<em>' + p.pag + ' de ' + p.de + ' págs.</em>' : '') + '</li>'; });
    h += '</ol><p class="nwc-mute">' + (p.ia || ST.iaUso ? 'El texto se envía a Gemini (Google) solo para armar tus tarjetas.' : 'Tus apuntes no salen de tu teléfono.') + '</p></div></div>';
    return h;
  }

  /* ---------- Revisa y completa ---------- */
  function vRev() {
    var d = ST.doc, tab = ST.tab || 'cards', T = d.temas, tot = 0;
    ST.dseq = ST.dseq || 0; T.forEach(function (t) { t.cards.forEach(function (k) { if (!k.id) k.id = 'd' + (++ST.dseq); }); });
    T.forEach(function (t) { tot += t.cards.length; });
    var nq = T.reduce(function (s, t) { return s + (t.preguntas || []).length; }, 0);
    var h = top(ST.edit ? 'close' : 'sumar', ST.edit ? '' : 'Paso final') + '<div class="nwc-sc"><div class="nwc-hero">' + ff('proud') + '<div><h2>' + (ST.edit ? 'Revisa y completa' : 'Esto es lo que encontré') + '</h2><p>' + (ST.edit ? esc(d.n) : 'Completa las que quedaron a medias, corrige o suma lo que quieras.') + '</p></div></div>';
    if (!ST.edit && ST.iaUso) h += '<p class="nwc-iab"><span>IA</span>Gemini armó las tarjetas, preguntas con explicación y verdadero o falso. Revísalas: puede equivocarse.</p>';
    if (!ST.edit && d.avisos && d.avisos.length) h += '<div class="nwc-avs">' + d.avisos.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
    if (!tot && !ST.edit) h += '<div class="nwc-empty">' + ff('sad') + '<p>No encontré tarjetas en esto. Prueba escribirlas como «palabra: significado», o ármalas una por una.</p><button type="button" class="nwc-btn nwc-alt" data-nwc="way" data-w="escribir" data-go="1">Escribir tarjetas</button></div>';
    h += '<div class="nwc-tabs" role="tablist">' + [['temas', 'Temas', T.length], ['cards', 'Tarjetas', tot], ['preg', 'Preguntas', nq]].map(function (x) { return '<button type="button" role="tab" aria-selected="' + (tab === x[0]) + '" data-nwc="tab" data-t="' + x[0] + '"><b>' + x[2] + '</b>' + x[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'temas') {
      h += '<p class="nwc-mute">Cada tema es una unidad del camino.</p>' + T.map(function (t, i) {
        return '<div class="nwc-tema"><span class="nwc-n">' + (i + 1) + '</span><label class="nwc-sr" for="nwc-tm' + i + '">Nombre del tema ' + (i + 1) + '</label><input id="nwc-tm' + i + '" class="nwc-in" data-f="tema" data-i="' + i + '" value="' + esc(t.n) + '" maxlength="60"><small>' + t.cards.length + ' tarj.</small>' +
          (T.length > 1 ? '<button type="button" class="nwc-ib" data-nwc="deltema" data-i="' + i + '" aria-label="Borrar el tema ' + esc(t.n) + '">' + I.x + '</button>' : '') + '</div>';
      }).join('') + '<button type="button" class="nwc-btn nwc-alt" data-nwc="addtema">' + I.plus + 'Agregar un tema</button>';
    } else if (tab === 'preg') {
      h += '<p class="nwc-mute">Además de estas, los juegos arman preguntas con tus tarjetas: la respuesta correcta y otras de tu misma materia.</p>';
      var any = false;
      T.forEach(function (t, ti) { (t.preguntas || []).forEach(function (q, qi) { any = true; h += '<div class="nwc-card"><b>' + esc(q.q) + '</b><span>' + esc(q.a) + '</span><div class="nwc-ca"><small>' + esc(t.n) + '</small><button type="button" class="nwc-sm nwc-no" data-nwc="delq" data-t="' + ti + '" data-i="' + qi + '">Borrar</button></div></div>'; }); });
      if (!any) h += '<p class="nwc-mute">No encontré preguntas con respuesta en tus apuntes.</p>';
    } else {
      var tf = Math.min(ST.tf || 0, T.length - 1); ST.tf = tf;
      if (T.length > 1) h += '<div class="nwc-chips">' + T.map(function (t, i) { return '<button type="button" aria-pressed="' + (i === tf) + '" data-nwc="tf" data-i="' + i + '">' + esc(t.n) + ' · ' + t.cards.length + '</button>'; }).join('') + '</div>';
      var t = T[tf];
      if (t) {
        t.cards.forEach(function (k, ki) {
          var ed = ST.ed === k.id, bad = !k.b || k.revisar;
          h += '<div class="nwc-card' + (bad ? ' is-warn' : '') + (ed ? ' is-ed' : '') + '">' + (bad && !ed ? '<em class="nwc-flag">' + (!k.b ? 'Falta lo que significa: complétala' : 'Revisa esta: quedó muy larga') + '</em>' : '');
          if (ed) h += '<label class="nwc-lab" for="nwc-cf">Frente</label><input id="nwc-cf" class="nwc-in" data-f="cf" data-i="' + ki + '" value="' + esc(k.f) + '" autofocus><label class="nwc-lab" for="nwc-cb">Dorso</label><input id="nwc-cb" class="nwc-in" data-f="cb" data-i="' + ki + '" value="' + esc(k.b) + '"><label class="nwc-lab" for="nwc-cx">Detalle (opcional)</label><input id="nwc-cx" class="nwc-in" data-f="cx" data-i="' + ki + '" value="' + esc(k.x || '') + '">';
          else h += '<b>' + esc(k.f || '(sin frente)') + '</b><span>' + esc(k.b || 'Toca Editar para completarla') + '</span>' + (k.x ? '<small>' + esc(k.x) + '</small>' : '');
          h += '<div class="nwc-ca"><button type="button" class="nwc-sm" data-nwc="ed" data-k="' + k.id + '">' + (ed ? 'Listo' : 'Editar') + '</button><button type="button" class="nwc-sm nwc-no" data-nwc="delk" data-i="' + ki + '">Borrar</button></div></div>';
        });
        h += '<button type="button" class="nwc-btn nwc-alt" data-nwc="addk">' + I.plus + 'Agregar una tarjeta</button>';
      }
    }
    h += '</div><div class="nwc-ft"><button type="button" class="nwc-btn" data-nwc="listo"' + (tot ? '' : ' disabled') + '>' + (ST.edit ? 'Guardar cambios' : ST.dest === 'sumar' ? 'Sumar a mi materia' : 'Listo, armar mi camino') + '</button></div>';
    return h;
  }

  /* ---------- Estudiar ---------- */
  function vEst() {
    var e = ST.e, c = C.get(ST.id), k = e.q[e.i];
    if (!c) return '';
    if (!k) {
      var ok = e.res.filter(function (r) { return r.ok; }).length, n = e.res.length;
      return top('', '') + '<div class="nwc-sc nwc-c"><div class="nwc-read">' + ff(ok >= n * 0.7 ? 'cheer' : 'proud', 'nwc-big') + '<h2>' + (ST.camino ? '¡Paso 1 listo!' : '¡Lección completa!') + '</h2><p>' + ok + ' de ' + n + ' respuestas bien' + (e.rep ? ' · lo que te costó lo repasamos al final' : '') + '.</p>' +
        (ok < n ? '<p class="nwc-mute">Lo que te costó vuelve en tus repasos. Nadie más lo ve.</p>' : '') + '</div></div>' +
        '<div class="nwc-ft">' + (ST.camino ? '<button type="button" class="nwc-btn" data-nwc="cvolver">Seguir con la lección</button>' : (ST.next ? '<button type="button" class="nwc-btn" data-nwc="lec" data-l="' + ST.next + '">Seguir con la próxima</button>' : '') + '<button type="button" class="nwc-btn ' + (ST.next ? 'nwc-alt' : '') + '" data-nwc="close">Volver al camino</button>') + '</div>';
    }
    var lang = c.lang || { f: 'es', b: 'es' };
    var h = top('', '') + '<div class="nwc-sc nwc-c"><div class="nwc-ebar"><div class="nwc-bar"><i style="width:' + Math.round(e.i / e.q.length * 100) + '%"></i></div><span>' + (e.i + 1) + '/' + e.q.length + '</span></div><p class="nwc-cap" style="color:' + esc(c.col) + '">' + esc(c.n) + ' · ' + esc(ST.ln) + '</p>' +
      '<button type="button" class="nwc-flash' + (e.v ? ' is-v' : '') + '" data-nwc="flip" aria-label="' + (e.v ? 'Tarjeta dada vuelta' : 'Toca para ver lo que significa') + '"><b lang="' + lang.f + '">' + esc(k.f) + '</b>' +
      (e.v ? '<span lang="' + lang.b + '">' + esc(k.b) + '</span>' + (k.x ? '<small>' + esc(k.x) + '</small>' : '') : '<small>Toca para ver lo que significa</small>') + '</button>' +
      (lang.f !== lang.b ? '<button type="button" class="nwc-sm nwc-vol" data-nwc="voz" aria-label="Escuchar">' + I.vol + 'Escuchar</button>' : '') + '</div>';
    h += '<div class="nwc-ft">' + (e.v ? '<div class="nwc-two"><button type="button" class="nwc-btn nwc-alt" data-nwc="ans" data-ok="0">Todavía no</button><button type="button" class="nwc-btn nwc-go" data-nwc="ans" data-ok="1">¡La sé!</button></div>' : '<button type="button" class="nwc-btn" data-nwc="flip">Ver lo que significa</button>') + '</div>';
    return h;
  }
  var VIEWS = { sel: vSel, conf: vConf, sumar: vSumar, ley: vLey, rev: vRev, est: vEst };

  /* ================= Acciones ================= */
  function irSel() {
    abrir('sel');
    if (window.NWACC && NWACC.me && NWACC.me()) {
      var p = C.sync(); ST.cargando = true; render();
      p.then(function () { if (ST.v === 'sel') { ST.cargando = false; render(); } repintar(); });
      setTimeout(function () { if (ST.v === 'sel' && ST.cargando) { ST.cargando = false; render(); } }, 8000);
    }
  }
  function leer() {
    var w = ST.way, nombre = (ST.n || '').trim();
    ST.err = '';
    function seguir(pags, src, fname) {
      return Promise.all([cargar('nw-clec', 'cuaderno-lector.js'), cargar('nw-ia', 'ia.js').catch(function () {})]).then(function () {
        ST.prog = { paso: 1, pag: 0, de: 0 }; render();
        return new Promise(function (r) { setTimeout(r, 250); });
      }).then(function () {
        var d0 = NW_LECTOR.leer(pags, { nombre: nombre || fname || 'Mis apuntes' });
        /* g109: con internet, Gemini arma tarjetas y preguntas mejores; si falla, quedan las reglas */
        if (!(window.NW_IA && NW_IA.disponible()) || src === 'lista') return d0;
        ST.prog = { paso: 2, pag: 0, de: 0, ia: 1 }; render();
        var txt = pags.map(function (pg) { return pg.map(function (l) { return typeof l === 'string' ? l : l.t; }).join('\n'); }).join('\n\n');
        return NW_IA.armar(txt, { nombre: nombre || fname || '', reglas: d0 }).then(function (x) { ST.iaUso = 1; return x; }, function () { return d0; });
      }).then(function (d) {
        ST.prog = { paso: 3, pag: 0, de: 0 }; render();
        var n = 0; d.temas.forEach(function (t) { n += t.cards.length; });
        ST.fin = n; ST.src = src;
        ST.doc = { n: nombre || (d.titulo || fname || 'Mis apuntes').replace(/^\(?\d{1,2}\)\s*/, '').slice(0, 40), col: ST.col || C.COLS[0], lang: d.lang, titulo: d.titulo, temas: d.temas };
        ST.prog = { paso: 4, pag: 0, de: 0 }; render();
        setTimeout(function () { if (ST.v === 'ley') { ST.v = 'rev'; ST.tab = 'cards'; ST.tf = 0; render(); } }, 900);
      });
    }
    if (w === 'pdf') {
      var FS = (ST.files && ST.files.length ? ST.files : ST.file ? [ST.file] : []).slice(0, MAXF);
      if (!FS.length) { ST.err = 'Elige un PDF primero.'; return render(); }
      ST.v = 'ley'; ST.fname = FS.length === 1 ? FS[0].name : FS.length + ' PDF'; ST.prog = { paso: 0, pag: 0, de: 0, fi: 1, fn: FS.length }; ST.fin = 0; ST.iaUso = 0; render();
      var temas = [], fallos = [], langs = [], titulo = '', usoIA = 0;
      function errTxt(e, f) {
        var c = e && e.code, n = f ? '«' + f.name + '»' : 'Ese PDF';
        return c === 'largo' ? n + ' tiene ' + e.pags + ' páginas: el máximo es 60. Súbelo por partes.' : c === 'grande' ? n + ' pesa más de 20 MB. Prueba con uno más liviano o por partes.' :
          c === 'imagen' ? n + ' es un escaneo (fotos de páginas)' + (window.NW_IA && NW_IA.disponible() ? ' y la IA tampoco pudo leerlo.' : ': para leer letras de fotos hace falta la IA con internet.') + ' Mientras, pega el texto o escribe las tarjetas.' :
          c === 'file' ? 'Abriendo la app desde un archivo de la computadora no puedo leer PDF. Entra desde la web.' : 'No pude abrir ' + n + '. Prueba con otro o pega el texto.';
      }
      var cadena = Promise.all([cargar('nw-cpdf', 'cuaderno-pdf.js'), cargar('nw-clec', 'cuaderno-lector.js'), cargar('nw-ia', 'ia.js').catch(function () {})]);
      FS.forEach(function (f, i) {
        cadena = cadena.then(function () {
          ST.prog = { paso: 0, pag: 0, de: 0, fi: i + 1, fn: FS.length, nom: f.name }; if (ST.v === 'ley') render();
          var nom = nombreArchivo(f.name);
          return NW_PDF.lineas(f, { alAvanzar: function (p, de) { ST.prog = { paso: 0, pag: p, de: de, fi: i + 1, fn: FS.length, nom: f.name }; if (ST.v === 'ley') render(); } }).then(function (pags) {
            ST.prog = { paso: 1, pag: 0, de: 0, fi: i + 1, fn: FS.length, nom: f.name }; if (ST.v === 'ley') render();
            var d = NW_LECTOR.leer(pags, { nombre: nom || 'Mis apuntes' });
            if (!titulo) titulo = d.titulo;
            if (!(window.NW_IA && NW_IA.disponible())) return d;
            ST.prog = { paso: 2, pag: 0, de: 0, fi: i + 1, fn: FS.length, nom: f.name, ia: 1 }; if (ST.v === 'ley') render();
            var txt = pags.map(function (pg) { return pg.map(function (l) { return l.t; }).join('\n'); }).join('\n\n');
            return NW_IA.armar(txt, { nombre: nom || d.titulo || '', reglas: d }).then(function (x) { if (x && x.temas && x.temas.length) { usoIA++; return x; } return d; }, function () { return d; });
          }, function (e) {
            if (e && e.code === 'imagen' && window.NW_IA && NW_IA.disponible()) {
              ST.prog = { paso: 2, pag: 0, de: 0, fi: i + 1, fn: FS.length, nom: f.name, ia: 1 }; if (ST.v === 'ley') render();
              return NW_IA.armarPdf(f, { nombre: nom }).then(function (x) { if (x && x.temas && x.temas.length) { usoIA++; return x; } throw e; });
            }
            throw e;
          }).then(function (d) {
            (d.temas || []).forEach(function (t) { if (FS.length > 1 && d.temas.length === 1 && nom && /^mis apuntes$/i.test(t.n)) t.n = nom; temas.push(t); });
            if (d.lang) langs.push(d.lang);
          }).catch(function (e) { fallos.push({ f: f, e: e }); });
        });
      });
      cadena.then(function () {
        if (!temas.length) {
          ST.v = 'sumar'; ST.err = fallos.length ? errTxt(fallos[0].e, FS.length > 1 ? fallos[0].f : null) + (fallos.length > 1 ? ' (y ' + (fallos.length - 1) + ' más)' : '') : 'No encontré nada para estudiar en esos PDF. Prueba pegando el texto.';
          return render();
        }
        ST.prog = { paso: 3, pag: 0, de: 0 }; render();
        var n = 0; temas.forEach(function (t) { n += t.cards.length; });
        var lg = langs[0] || { f: 'es', b: 'es' };
        ST.fin = n; ST.src = 'pdf'; ST.iaUso = usoIA;
        ST.doc = { n: nombre || nombreMateria(FS.map(function (f) { return f.name; })) || String(titulo || 'Mis apuntes').replace(/^\(?\d{1,2}\)\s*/, '').slice(0, 40), col: ST.col || C.COLS[0], lang: lg, titulo: titulo, temas: temas,
          avisos: fallos.map(function (x) { return errTxt(x.e, x.f); }) };
        ST.prog = { paso: 4, pag: 0, de: 0 }; render();
        setTimeout(function () { if (ST.v === 'ley') { ST.v = 'rev'; ST.tab = 'cards'; ST.tf = 0; render(); } }, 900);
      }).catch(function () { ST.v = 'sumar'; ST.err = 'No pude abrir esos PDF. Prueba con otro o pega el texto.'; render(); });
      return;
    }
    var pags = null, fname = '';
    if (w === 'texto') { if (!(ST.txt || '').trim()) { ST.err = 'Pega o escribe algo primero.'; return render(); } }
    if (w === 'lista') { if (!(ST.tab || '').trim()) { ST.err = 'Pega las dos columnas primero.'; return render(); } }
    if (w === 'escribir') {
      var rows = (ST.rows || []).filter(function (r) { return r.f.trim() || r.b.trim(); });
      if (!rows.length) { ST.err = 'Escribe al menos una tarjeta.'; return render(); }
      ST.src = 'escribir';
      ST.doc = { n: nombre || 'Mis tarjetas', col: ST.col || C.COLS[0], lang: { f: 'es', b: 'es' }, titulo: '', temas: [{ n: nombre || 'Mis tarjetas', cards: rows.map(function (r) { return { f: r.f.trim(), b: r.b.trim(), x: '' }; }), frases: [], pasos: [], grupos: [], preguntas: [], huecos: [] }] };
      cargar('nw-clec', 'cuaderno-lector.js').then(function () { var t = ST.doc.temas[0].cards; ST.doc.lang = { f: NW_LECTOR.lang(t.map(function (k) { return k.f; }).join(' ')) || 'es', b: NW_LECTOR.lang(t.map(function (k) { return k.b; }).join(' ')) || 'es' }; }).catch(function () {});
      ST.v = 'rev'; ST.tab = 'cards'; ST.tf = 0; return render();
    }
    ST.v = 'ley'; ST.fname = ''; ST.prog = { paso: 0, pag: 0, de: 0 }; ST.fin = 0; render();
    cargar('nw-clec', 'cuaderno-lector.js').then(function () {
      pags = w === 'lista' ? NW_LECTOR.desdePlanilla(ST.tab) : NW_LECTOR.desdeTexto(ST.txt);
      return seguir(pags, w === 'lista' ? 'lista' : 'texto', fname);
    }).catch(function () { ST.v = 'sumar'; ST.err = 'Algo falló al leer. Prueba de nuevo.'; render(); });
  }
  function listo() {
    var d = ST.doc;
    d.temas.forEach(function (t) { t.cards = t.cards.filter(function (k) { return (k.f || '').trim() || (k.b || '').trim(); }); });
    d.temas = d.temas.filter(function (t) { return t.cards.length || (t.preguntas || []).length || (t.pasos || []).length || (t.huecos || []).length || (t.vf || []).length; });
    d.temas.forEach(function (t) { t.cards.forEach(function (k) { if (/^[dn]/.test(k.id || '')) delete k.id; }); });
    if (!d.temas.length) { aviso('Tu materia necesita al menos una tarjeta.'); return; }
    var id;
    try {
      if (ST.edit) { var c = C.get(ST.id); c.temas = d.temas; c.n = d.n; C.guardar(c); id = c.id; aviso('Guardado'); }
      else if (ST.dest === 'sumar' && ST.id) { C.sumar(ST.id, d); id = ST.id; aviso('Sumado a «' + C.get(id).n + '»'); }
      else { var nc = C.nuevo({ n: d.n, col: d.col, src: ST.src || 'texto', lang: d.lang, titulo: d.titulo, temas: d.temas }); id = nc.id; aviso('¡Tu materia está lista!'); }
    } catch (e) { if (e.code === 'lleno') aviso('Llegaste a ' + C.MAX + ' materias. Borra una para sumar otra.'); return; }
    C.setActive(id); cerrar();
    try { if (window.v34Go && nav() !== 'aprender') v34Go('aprender'); } catch (e) {}
    repintar(); setTimeout(function () { var p = $('nwc-path'); if (p) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120);
  }
  function estudiar(lid, o) {
    o = o || {};
    var c = C.get(C.active()); if (!c) return;
    var ls = C.lecciones(c), l = ls.filter(function (x) { return x.id === lid; })[0]; if (!l) return;
    var cur = ls.filter(function (x) { return !x.hecha; })[0];
    if (!o.camino && !l.hecha && cur && cur.id !== l.id) { aviso('Primero completa «' + cur.n + '».'); return; }
    var all = {}; c.temas.forEach(function (t) { t.cards.forEach(function (k) { all[k.id] = k; }); });
    var q = l.cards.map(function (id) { return all[id]; }).filter(Boolean);
    var nx = ls[ls.indexOf(l) + 1];
    abrir('est', { id: c.id, lec: l.id, ln: l.n, camino: !!o.camino, next: !o.camino && nx && !nx.hecha ? nx.id : '', e: { q: q, i: 0, v: false, res: [], rep: 0, malos: {} } });
    emit('nav:pantalla', { de: 'hub:aprender', a: 'cuaderno:estudiar', juego: 'estudiar-cuaderno' });
  }
  function responder(ok) {
    var e = ST.e, k = e.q[e.i];
    if (!sonido(ok)) emit('estudio:respuesta', { ok: ok, juego: 'cuaderno' });
    try { if (window.NW_RITMO) NW_RITMO.paso(ST.id, ok); } catch (x) {}
    if (!e.malos[k.id]) e.res.push({ id: k.id, ok: ok });
    if (!ok && !e.malos[k.id]) { e.malos[k.id] = 1; e.q.push(k); e.rep++; }
    e.i++; e.v = false;
    if (!e.q[e.i]) {
      var good = e.res.filter(function (r) { return r.ok; }).length;
      /* en el camino nuevo, «Aprende» es el paso 1: la lección se aprueba en «Comprueba» */
      if (ST.camino && window.NW_CAMINO) NW_CAMINO.aprendido(ST.id, ST.lec, { ok: good, n: e.res.length, cards: e.res });
      else C.marcarLeccion(ST.id, ST.lec, { ok: good, n: e.res.length, cards: e.res });
      try { var s0 = S(); if (s0 && s0.done) s0.done(); } catch (x) {}
      repintar();
    }
    render();
  }
  var rec = null;
  function dictar(i, k, b) {
    if (!SR) return;
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; return; }
    try {
      rec = new SR(); rec.lang = navigator.language || 'es-AR'; rec.interimResults = false; rec.maxAlternatives = 1;
      b.classList.add('is-on'); b.setAttribute('aria-label', 'Escuchando… toca para parar');
      rec.onresult = function (ev) { var t = ev.results[0][0].transcript || ''; ST.rows[i][k] = (ST.rows[i][k] ? ST.rows[i][k] + ' ' : '') + t; ST._keep = true; render(); };
      rec.onend = function () { rec = null; var m = OV && OV.querySelector('.nwc-mic.is-on'); if (m) m.classList.remove('is-on'); };
      rec.onerror = function () { aviso('No pude escucharte. Revisa el permiso del micrófono.'); };
      rec.start();
    } catch (e) { rec = null; aviso('Tu navegador no deja dictar aquí.'); }
  }

  function clic(ev) {
    ev.nwcHecho = true;
    var b = ev.target.closest('[data-nwc]'); if (!b || !OV || !OV.contains(b)) return;
    var a = b.getAttribute('data-nwc'), d = ST.doc;
    switch (a) {
      case 'close': if (ST.v === 'rev' && !ST.edit && ST.doc && !confirmarSalida()) return; cerrar(); return;
      case 'sel': irSel(); return;
      case 'menu': ST.menu = ST.menu === b.dataset.id ? '' : b.dataset.id; render(); return;
      case 'pick': C.setActive(b.dataset.id); cerrar(); try { if (window.v34Go && nav() !== 'aprender') v34Go('aprender'); } catch (e) {} repintar(); aviso(b.dataset.id === 'a1' ? 'Estudiando Alemán A1' : 'Estudiando «' + (C.get(b.dataset.id) || {}).n + '»'); return;
      case 'conf': abrir('conf', { id: b.dataset.id }); return;
      case 'borrar': C.borrar(b.dataset.id); repintar(); aviso('Materia borrada'); irSel(); return;
      case 'cursos': cerrar(); if (window.NW_CURSOS) NW_CURSOS.abrir(); return;
      case 'sumar':
        var sid = b.dataset.id || (b.dataset.new ? '' : (C.active() !== 'a1' ? C.active() : ''));
        if (!sid && !C.libre()) { aviso('Llegaste a ' + C.MAX + ' materias. Borra una para sumar otra.'); return; }
        if (ST.v === 'rev' && !ST.edit) { ST.v = 'sumar'; render(); return; }
        abrir('sumar', { dest: sid ? 'sumar' : 'nuevo', id: sid, way: 'pdf', col: C.COLS[C.list().length % C.COLS.length] }); return;
      case 'edit': var eid = b.dataset.id || C.active(), ce = C.get(eid); if (!ce) return; abrir('rev', { edit: 1, id: eid, doc: clone({ n: ce.n, col: ce.col, temas: ce.temas, lang: ce.lang }), tab: 'cards', tf: 0 }); return;
      case 'way': ST.way = b.dataset.w; ST.err = ''; if (b.dataset.go) { ST.v = 'sumar'; ST.rows = [{ f: '', b: '' }]; } ST._keep = true; render(); return;
      case 'col': ST.col = b.dataset.c; ST._keep = true; render(); return;
      case 'fila': ST.rows.push({ f: '', b: '' }); ST._keep = true; render(); return;
      case 'mic': dictar(+b.dataset.i, b.dataset.k, b); return;
      case 'leer': leer(); return;
      case 'qfile': if (ST.files) { ST.files.splice(+b.dataset.i, 1); ST.file = ST.files[0] || null; } render(); return;
      case 'tab': ST.tab = b.dataset.t; ST.ed = ''; render(); return;
      case 'tf': ST.tf = +b.dataset.i; ST.ed = ''; ST._keep = true; render(); return;
      case 'ed': ST.ed = ST.ed === b.dataset.k ? '' : b.dataset.k; ST._keep = true; render(); return;
      case 'delk': d.temas[ST.tf].cards.splice(+b.dataset.i, 1); ST._keep = true; render(); return;
      case 'addk': var nk = { f: '', b: '', x: '', id: 'n' + Date.now().toString(36) }; d.temas[ST.tf].cards.push(nk); ST.ed = nk.id; ST._keep = true; render(); return;
      case 'deltema': d.temas.splice(+b.dataset.i, 1); ST.tf = 0; ST._keep = true; render(); return;
      case 'addtema': d.temas.push({ n: 'Tema ' + (d.temas.length + 1), cards: [], frases: [], pasos: [], grupos: [], preguntas: [], huecos: [] }); ST._keep = true; render(); return;
      case 'delq': d.temas[+b.dataset.t].preguntas.splice(+b.dataset.i, 1); ST._keep = true; render(); return;
      case 'listo': listo(); return;
      case 'lec': if (window.NW_CAMINO) { cerrar(); NW_CAMINO.leccion(b.dataset.l); } else estudiar(b.dataset.l); return;
      case 'cvolver': var lv = ST.lec; cerrar(); repintar(); if (window.NW_CAMINO) NW_CAMINO.leccion(lv); return;
      case 'flip': ST.e.v = true; sonidoFlip(); render(); return;
      case 'ans': responder(b.dataset.ok === '1'); return;
      case 'voz': var c = C.get(ST.id), k = ST.e.q[ST.e.i]; if (c && k) hablar(ST.e.v ? k.b : k.f, ST.e.v ? (c.lang || {}).b : (c.lang || {}).f); return;
    }
  }
  function sonidoFlip() { var s = S(); try { if (s && s.flip) s.flip(); } catch (e) {} }
  function confirmarSalida() { return window.confirm ? window.confirm('¿Salir sin guardar esta materia?') : true; }
  function escribir(ev) {
    var t = ev.target, f = t.getAttribute && t.getAttribute('data-f'); if (!f) return;
    var i = +t.getAttribute('data-i'), d = ST.doc;
    if (f === 'n') ST.n = t.value;
    else if (f === 'txt') ST.txt = t.value;
    else if (f === 'tab') ST.tab = t.value;
    else if (f === 'rf') ST.rows[i].f = t.value;
    else if (f === 'rb') ST.rows[i].b = t.value;
    else if (f === 'tema') d.temas[i].n = t.value;
    else if (f === 'cf' || f === 'cb' || f === 'cx') { var k = d.temas[ST.tf].cards[i]; k[{ cf: 'f', cb: 'b', cx: 'x' }[f]] = t.value; if (f === 'cb' && t.value) delete k.revisar; }
  }
  function cambio(ev) {
    var t = ev.target; if (t.getAttribute('data-f') !== 'file') return;
    var F = [].slice.call(t.files || []).filter(function (f) { return /\.pdf$/i.test(f.name) || f.type === 'application/pdf'; });
    ST.err = F.length > MAXF ? 'Elegiste ' + F.length + ' PDF: tomo los primeros ' + MAXF + '. Los demás súmalos después.' : '';
    ST.files = F.slice(0, MAXF); ST.file = ST.files[0] || null; ST._keep = true;
    if (ST.files.length && !(ST.n || '').trim() && !ST.id) ST.n = nombreMateria(ST.files.map(function (f) { return f.name; }));
    render();
  }
  function tecla(ev) {
    var t = ev.target;
    if (ev.key === 'Escape') { cerrar(); return; }
    if (ev.key === 'Enter' && t.getAttribute && t.getAttribute('data-f') === 'rb') { ev.preventDefault(); var i = +t.getAttribute('data-i'); if (i === ST.rows.length - 1) ST.rows.push({ f: '', b: '' }); ST._keep = true; render(); var n = OV.querySelector('[data-f="rf"][data-i="' + (i + 1) + '"]'); if (n) n.focus(); }
    if (ev.key === 'Enter' && t.getAttribute && t.getAttribute('data-f') === 'rf') { ev.preventDefault(); var n2 = OV.querySelector('[data-f="rb"][data-i="' + t.getAttribute('data-i') + '"]'); if (n2) n2.focus(); }
  }
  /* Clics fuera de la ventana: el botón de elegir y el camino */
  D.addEventListener('click', function (ev) {
    if (ev.nwcHecho) return;
    var b = ev.target.closest && ev.target.closest('[data-nwc]'); if (!b || (OV && OV.contains(b))) return;
    var a = b.getAttribute('data-nwc');
    if (a === 'sel') { ev.preventDefault(); irSel(); }
    else if (a === 'lec') estudiar(b.dataset.l);
    else if (a === 'edit') { var ce = C.get(C.active()); if (ce) abrir('rev', { edit: 1, id: ce.id, doc: clone({ n: ce.n, col: ce.col, temas: ce.temas, lang: ce.lang }), tab: 'cards', tf: 0 }); }
    else if (a === 'sumar') abrir('sumar', { dest: 'sumar', id: C.active(), way: 'pdf' });
  });

  /* ================= Arranque ================= */
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('cuadernos', pintar); else setInterval(pintar, 1500);
  if (window.NW_BUS) ['cuaderno:sync', 'cuaderno:activo', 'cuaderno:borra'].forEach(function (n) { NW_BUS.on(n, repintar); });
  pintar();
  window.NW_CUADUI = { abrir: irSel, estudiar: estudiar, sumar: function () { abrir('sumar', { dest: 'nuevo', way: 'pdf', col: C.COLS[C.list().length % C.COLS.length] }); }, pintar: repintar, estado: function () { return ST; } };
})();
