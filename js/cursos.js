/* Mi Luciérnaga · Orden nuevo, paso 3 (10/12/2026) · window.NW_CURSOS
   Biblioteca «Cursos listos»: elegir un curso y la app se transforma (se crea una materia con sus temas, tarjetas y preguntas).
   - Hechos por Mi Luciérnaga: js/cursos-oficiales.js (se carga al abrir; funciona sin cuenta y sin internet).
   - Hechos por otros usuarios: Firestore (NWACC.cursos; solo con sesión). Ficha chica en cursos/{uid}_{n}, contenido en cursos/{id}/c/d.
     Se lee la lista (hasta 40 fichas, guardada 10 min en la sesión) y el contenido solo al elegir un curso.
   - Compartir: desde Aprender › Estudiar, «Compartir como curso» (con el aviso de derechos). Denunciar: una vez por persona y curso.
   Sin datos personales: en la ficha va el nombre visible de quien comparte, como en el ranking. */
(function () {
  'use strict';
  var D = document, C = window.NW_CUAD;
  if (!C) return;
  var OV = null, VISTA = 'lista', CAT = 'Todos', BUSCA = '', COM = null, COMERR = '', MIOS = null, SEL = null, CARGANDO = false;
  var CATS = ['Todos', 'Ciencias', 'Salud', 'Idiomas', 'Derecho', 'Arte', 'Otros'];
  var CAT_OK = CATS.slice(1);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function toast(m) { try { var t = D.createElement('div'); t.className = 'nwtoast'; t.textContent = m; D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3600); } catch (e) {} }
  function svg(p, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = { x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 18l-6-6 6-6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>' };
  function nube() { try { return window.NWACC && NWACC.cursos && NWACC.cursos.ok() ? NWACC.cursos : null; } catch (e) { return null; } }
  function oficiales() { return window.NW_CURSOS_OF || []; }
  function cargarOficiales(cb) {
    if (window.NW_CURSOS_OF) return cb();
    var s = D.createElement('script'); s.src = 'js/cursos-oficiales.js?v=o3'; s.onload = cb; s.onerror = function () { cb(); }; D.head.appendChild(s);
  }
  function lecs(nc) { return Math.max(1, Math.ceil(nc / 8)); }
  function resumen(o) { /* oficial: o.temas; comunidad: ficha */
    if (o.temas) { var nc = 0, nl = 0; o.temas.forEach(function (t) { nc += t.c.length; nl += lecs(t.c.length); }); return { nt: o.temas.length, nc: nc, nl: nl }; }
    return { nt: o.nt || 0, nc: o.nc || 0, nl: Math.max(o.nt || 0, Math.ceil((o.nc || 0) / 8)) };
  }
  function yaTiene(id) { return C.list().some(function (x) { var c = C.get(x.id); return c && c.curso === id; }); }

  /* ---------- hoja ---------- */
  function abrir() {
    cargarOficiales(function () {
      VISTA = 'lista'; SEL = null;
      if (!OV) {
        OV = D.createElement('div'); OV.id = 'nwcu-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true'); OV.setAttribute('aria-label', 'Cursos listos');
        OV.innerHTML = '<div class="nwcm-scrim" data-nwcu="x"></div><div class="nwcm-sh nwcu-sh"></div>';
        OV.addEventListener('click', clic); OV.addEventListener('input', escribe);
        D.body.appendChild(OV); D.body.classList.add('nwcm-lock');
      }
      pintar(); comunidad();
    });
  }
  function cerrar() { if (OV) { OV.remove(); OV = null; } D.body.classList.remove('nwcm-lock'); }
  function pintar(keepFocus) {
    if (!OV) return;
    var sh = OV.querySelector('.nwcu-sh');
    sh.innerHTML = VISTA === 'det' ? detalleH() : VISTA === 'pub' ? publicarH() : listaH();
    var h = sh.querySelector('h2'); if (h && !keepFocus) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
    if (!keepFocus) sh.scrollTop = 0;
  }
  function cab(t, s, back) {
    return '<i class="nwcm-grab" aria-hidden="true"></i><div class="nwcu-hd">' + (back ? '<button type="button" class="nwcm-x" data-nwcu="lista" aria-label="Volver">' + svg(I.back, 18) + '</button>' : '') +
      '<div><h2>' + esc(t) + '</h2>' + (s ? '<p>' + esc(s) + '</p>' : '') + '</div><button type="button" class="nwcm-x" data-nwcu="x" data-nw-close aria-label="Cerrar">' + svg(I.x, 18) + '</button></div>';
  }
  function tarjeta(o, oficial) {
    var r = resumen(o), cat = o.cat || 'Otros', idi = oficial ? !!(o.lang && o.lang.f !== 'es') : !!(o.lang && o.lang !== 'es');
    return '<button type="button" class="nwcu-card" data-nwcu="ver" data-id="' + esc(o.id) + '"><span class="nwcu-sq" style="background:' + esc(o.col || '#FFCB3D') + '" aria-hidden="true"></span><span class="nwcu-ct"><b>' + esc(o.n) + '</b><small>' + r.nt + (r.nt === 1 ? ' unidad' : ' unidades') + ' · ' + r.nl + ' lecciones · ' + esc(cat) + '</small><span class="nwcu-tags">' +
      (oficial ? '<i class="is-of">Hecho por Mi Luciérnaga</i>' : '<i class="is-us">' + esc(o.name || 'Un usuario') + '</i>') + (idi ? '<i class="is-id">Idioma · con pronunciación</i>' : '') + (yaTiene(o.id) ? '<i class="is-ya">Ya lo tienes</i>' : '') + '</span></span></button>';
  }
  function filtra(L, oficial) {
    var q = norm(BUSCA);
    return L.filter(function (o) { return (CAT === 'Todos' || (o.cat || 'Otros') === CAT) && (!q || norm(o.n + ' ' + (o.desc || '') + ' ' + (o.cat || '')).indexOf(q) > -1); });
  }
  function listaH() {
    var of = filtra(oficiales(), true), h = cab('Cursos listos', 'Elige uno y la app se transforma: camino, juegos y exámenes de esa materia.');
    h += '<label class="nwcu-search">' + svg(I.search, 20) + '<span class="nwcm-sr">Buscar un curso</span><input type="search" data-nwcu="busca" value="' + esc(BUSCA) + '" placeholder="Buscar: anatomía, inglés, derecho…" autocomplete="off"></label>';
    h += '<div class="nwcu-cats" role="tablist" aria-label="Categorías">' + CATS.map(function (c) { return '<button type="button" role="tab" aria-selected="' + (CAT === c) + '" data-nwcu="cat" data-c="' + c + '">' + c + '</button>'; }).join('') + '</div>';
    h += '<p class="nwcu-sec">Hechos por Mi Luciérnaga</p>' + (of.length ? of.map(function (o) { return tarjeta(o, true); }).join('') : '<p class="nwcu-mute">No hay cursos de Mi Luciérnaga con ese filtro.</p>');
    h += '<p class="nwcu-sec">Hechos por otros usuarios</p>';
    if (!nube()) h += '<div class="nwcu-note"><p>Para ver y compartir cursos de otros usuarios, crea tu cuenta o inicia sesión.</p><button type="button" class="nwcm-btn is-gh is-s" data-nwcu="cuenta">Cuenta</button></div>';
    else if (COMERR) h += '<p class="nwcu-mute">' + esc(COMERR) + '</p>';
    else if (!COM) h += '<p class="nwcu-mute">Cargando cursos de la comunidad…</p>';
    else { var co = filtra(COM, false); h += co.length ? co.map(function (o) { return tarjeta(o, false); }).join('') : '<p class="nwcu-mute">' + (COM.length ? 'Ningún curso de la comunidad con ese filtro.' : 'Todavía nadie compartió un curso. ¡Puedes ser la primera persona!') + '</p>'; }
    h += '<p class="nwcu-mute">¿Armaste una buena materia con tus apuntes? Compártela desde Aprender › Estudiar › «Compartir como curso».</p>';
    if (MIOS && MIOS.length) h += '<p class="nwcu-sec">Tus cursos compartidos</p>' + MIOS.map(function (o) { return '<div class="nwcu-mio"><b>' + esc(o.n) + '</b><button type="button" class="nwcm-btn is-gh is-s" data-nwcu="quitar" data-id="' + esc(o.id) + '">Dejar de compartir</button></div>'; }).join('');
    return h;
  }
  function comunidad(force) {
    var n = nube(); if (!n || CARGANDO) return;
    try { var k = JSON.parse(sessionStorage.getItem('nwcu:lista') || 'null'); if (!force && k && Date.now() - k.t < 6e5) { COM = k.l; MIOS = k.m; pintar(true); return; } } catch (e) {}
    CARGANDO = true; COMERR = '';
    Promise.all([n.list(40), n.mios().catch(function () { return []; })]).then(function (r) {
      COM = r[0]; MIOS = r[1]; CARGANDO = false;
      try { sessionStorage.setItem('nwcu:lista', JSON.stringify({ t: Date.now(), l: COM, m: MIOS })); } catch (e) {}
      if (VISTA === 'lista') pintar(true);
    }).catch(function () { CARGANDO = false; COMERR = 'No se pudieron cargar los cursos de la comunidad. Revisa tu conexión y vuelve a abrir.'; if (VISTA === 'lista') pintar(true); });
  }
  function buscar(id) {
    var o = oficiales().filter(function (x) { return x.id === id; })[0]; if (o) return { o: o, of: true };
    o = (COM || []).filter(function (x) { return x.id === id; })[0]; return o ? { o: o, of: false } : null;
  }
  function detalleH() {
    var s = SEL, o = s.o, r = resumen(o), h = cab(o.n, s.of ? 'Hecho por Mi Luciérnaga' : 'Compartido por ' + (o.name || 'un usuario'), true);
    h += '<p class="nwcu-desc">' + esc(o.desc || '') + '</p><div class="nwcu-stats"><span><b>' + r.nt + '</b> unidades</span><span><b>' + r.nl + '</b> lecciones</span><span><b>' + r.nc + '</b> conceptos</span></div>';
    if (s.of) h += '<ol class="nwcu-units">' + o.temas.map(function (t, i) { return '<li><span>' + (i + 1) + '</span><div><b>' + esc(t.n) + '</b><small>' + t.c.length + ' conceptos · ' + lecs(t.c.length) + (lecs(t.c.length) === 1 ? ' lección' : ' lecciones') + ' + desafío</small></div></li>'; }).join('') + '</ol>';
    h += '<div class="nwcu-hint"><b>Cómo es</b><p>Cada unidad tiene lecciones de 3 pasos (Aprende, Practica, Comprueba con 80 %), un desafío y, al final, un examen de todo el curso. Todos los juegos usan estos temas.</p></div>';
    h += '<div class="nwcm-ft">' + (yaTiene(o.id) ? '<button type="button" class="nwcm-btn is-w" data-nwcu="ir" data-id="' + esc(o.id) + '">Ir a esta materia</button>' : '<button type="button" class="nwcm-btn is-w" data-nwcu="usar" data-id="' + esc(o.id) + '">Estudiar este curso</button>') + '</div>';
    if (!s.of) h += '<div class="nwcu-den"><p class="nwcu-sec">¿Algo está mal?</p><div class="nwcu-dbtn">' + [['copia', 'Copia material con derechos'], ['inapropiado', 'Contenido inapropiado'], ['errores', 'Tiene errores'], ['otro', 'Otro motivo']].map(function (x) { return '<button type="button" data-nwcu="den" data-m="' + x[0] + '" data-id="' + esc(o.id) + '">' + svg(I.flag, 16) + x[1] + '</button>'; }).join('') + '</div></div>';
    return h;
  }

  /* ---------- usar un curso: se crea una materia ---------- */
  function aTemas(lista) {
    return lista.map(function (t) {
      return { n: String(t.n).slice(0, 80), cards: (t.c || []).map(function (x) { return { f: String(x[0]), b: String(x[1]) }; }), preguntas: (t.q || []).map(function (x) { return { q: String(x[0]), a: String(x[1]) }; }) };
    });
  }
  function crear(o, temas, lang, id) {
    if (!C.libre()) { toast('Ya tienes ' + C.MAX + ' materias. Borra una para sumar otra.'); return; }
    var c; try { c = C.nuevo({ n: o.n, col: o.col, src: 'curso', lang: lang, temas: temas }); } catch (e) { toast('No se pudo crear la materia.'); return; }
    c = C.get(c.id); c.curso = id; C.guardar(c); C.setActive(c.id);
    cerrar(); try { window.v34Go && v34Go('aprender'); } catch (e) {}
    try { window.NW_BUS && NW_BUS.emit('cuaderno:activo', { id: c.id }); } catch (e) {}
    toast('¡Listo! «' + o.n + '» ya está en tu camino.');
  }
  function usar(id) {
    var s = buscar(id); if (!s) return;
    if (s.of) { crear(s.o, aTemas(s.o.temas), s.o.lang || { f: 'es', b: 'es' }, s.o.id); return; }
    var n = nube(); if (!n) return;
    var b = OV && OV.querySelector('[data-nwcu="usar"]'); if (b) { b.disabled = true; b.textContent = 'Descargando…'; }
    n.get(id).then(function (x) {
      if (!x || !x.d) throw new Error('vacío');
      var d = JSON.parse(x.d); crear(s.o, aTemas(d.temas || []), d.lang || { f: s.o.lang || 'es', b: 'es' }, id);
    }).catch(function () { if (b) { b.disabled = false; b.textContent = 'Estudiar este curso'; } toast('No se pudo descargar el curso. Prueba de nuevo.'); });
  }
  function irA(id) { var x = C.list().filter(function (k) { var c = C.get(k.id); return c && c.curso === id; })[0]; if (x) { C.setActive(x.id); cerrar(); try { v34Go('aprender'); } catch (e) {} } }

  /* ---------- compartir una materia como curso ---------- */
  var PUB = null;
  function publicar(cid) {
    var n = nube(); if (!n) { toast('Para compartir un curso necesitas iniciar sesión.'); return; }
    var c = C.get(cid || C.active()); if (!c) return;
    var nc = 0, nq = 0; (c.temas || []).forEach(function (t) { nc += t.cards.length; nq += (t.preguntas || []).length; });
    if (nc < 6) { toast('Para compartir, la materia necesita al menos 6 conceptos.'); return; }
    PUB = { cid: c.id, n: c.n, cat: '', desc: '', ok: false, err: '' };
    cargarOficiales(function () {
      VISTA = 'pub'; if (!OV) { abrirVacio(); } pintar();
      n.mios().then(function (m) {
        MIOS = m || [];
        var ya = c.pub && MIOS.filter(function (o) { return o.id === n.me().uid + '_' + c.pub; })[0];
        if (ya && PUB && PUB.cid === c.id) { PUB.n = ya.n; PUB.cat = ya.cat; PUB.desc = ya.desc || ''; if (OV && VISTA === 'pub') pintar(true); }
      }).catch(function () {});
    });
  }
  function abrirVacio() {
    OV = D.createElement('div'); OV.id = 'nwcu-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
    OV.innerHTML = '<div class="nwcm-scrim" data-nwcu="x"></div><div class="nwcm-sh nwcu-sh"></div>';
    OV.addEventListener('click', clic); OV.addEventListener('input', escribe); D.body.appendChild(OV); D.body.classList.add('nwcm-lock');
  }
  function publicarH() {
    var p = PUB, c = C.get(p.cid), h = cab('Compartir como curso', 'Otras personas van a poder estudiar con tu materia «' + (c ? c.n : '') + '».');
    h += '<label class="nwcu-lab" for="nwcu-n">Nombre del curso</label><input id="nwcu-n" class="nwcu-in" data-nwcu="pn" maxlength="50" value="' + esc(p.n) + '">';
    h += '<p class="nwcu-lab">Categoría</p><div class="nwcu-cats is-wrap">' + CAT_OK.map(function (x) { return '<button type="button" aria-pressed="' + (p.cat === x) + '" data-nwcu="pcat" data-c="' + x + '">' + x + '</button>'; }).join('') + '</div>';
    h += '<label class="nwcu-lab" for="nwcu-d">De qué trata (opcional)</label><textarea id="nwcu-d" class="nwcu-in" data-nwcu="pd" maxlength="300" rows="3" placeholder="Por ejemplo: resumen de la unidad 1 a 4 de Derecho Civil I.">' + esc(p.desc) + '</textarea>';
    h += '<label class="nwcu-chk"><input type="checkbox" data-nwcu="pok"' + (p.ok ? ' checked' : '') + '><span>Son <b>mis propios apuntes o resúmenes</b>. No copié libros, apuntes de otras personas ni material con derechos de autor.</span></label>';
    h += '<p class="nwcu-mute">Se comparten los temas, las tarjetas y las preguntas, con tu nombre visible. Tu progreso y tus errores no se comparten. Puedes dejar de compartirlo cuando quieras.</p>';
    if (p.err) h += '<p class="nwcu-err" role="alert">' + esc(p.err) + '</p>';
    h += '<div class="nwcm-ft"><button type="button" class="nwcm-btn is-w" data-nwcu="pgo">Compartir</button><button type="button" class="nwcm-btn is-gh is-w" data-nwcu="x">Cancelar</button></div>';
    return h;
  }
  function enviar() {
    var p = PUB, n = nube(), c = C.get(p.cid); if (!n || !c) return;
    if (MIOS === null) { n.mios().then(function (m) { MIOS = m || []; enviar(); }).catch(function () { p.err = 'No se pudo conectar. Revisa tu conexión y prueba de nuevo.'; pintar(true); }); return; }
    p.n = (p.n || '').trim();
    if (p.n.length < 3) p.err = 'Ponle un nombre de al menos 3 letras.';
    else if (!p.cat) p.err = 'Elige una categoría.';
    else if (!p.ok) p.err = 'Para compartir, confirma que son tus propios apuntes.';
    else p.err = '';
    if (p.err) { pintar(true); return; }
    var temas = (c.temas || []).filter(function (t) { return t.cards.length; }).map(function (t) { return { n: t.n, c: t.cards.map(function (k) { return [k.f, k.b]; }), q: (t.preguntas || []).map(function (x) { return [x.q, x.a]; }) }; });
    var d = JSON.stringify({ v: 1, lang: c.lang || { f: 'es', b: 'es' }, temas: temas });
    if (d.length >= 600000) { p.err = 'La materia es muy grande para compartir (más de 600.000 letras). Comparte una parte.'; pintar(true); return; }
    var nc = 0, nq = 0; temas.forEach(function (t) { nc += t.c.length; nq += t.q.length; });
    /* el lugar: el mismo si esta materia ya estaba compartida; si no, el primero libre de 1 a 5 */
    var usados = (MIOS || []).map(function (o) { return o.id.split('_').pop(); }), slot = c.pub || '';
    if (!slot) for (var i = 1; i <= 5; i++) if (usados.indexOf(String(i)) < 0) { slot = String(i); break; }
    if (!slot) { p.err = 'Ya compartiste 5 cursos. Deja de compartir uno para sumar otro.'; pintar(true); return; }
    var meta = { n: p.n.slice(0, 50), cat: p.cat, desc: (p.desc || '').slice(0, 300), nt: Math.min(60, temas.length), nc: Math.min(3000, nc), nq: Math.min(3000, nq), lang: ((c.lang && c.lang.f) || 'es').slice(0, 5), t: Date.now(), dr: true };
    var b = OV.querySelector('[data-nwcu="pgo"]'); if (b) { b.disabled = true; b.textContent = 'Compartiendo…'; }
    n.put(slot, meta, d).then(function (id) {
      c = C.get(p.cid); c.pub = slot; C.guardar(c);
      try { sessionStorage.removeItem('nwcu:lista'); } catch (e) {}
      cerrar(); toast('¡Compartido! «' + meta.n + '» ya está en Cursos listos.');
    }).catch(function () { p.err = 'No se pudo compartir. Revisa tu conexión y prueba de nuevo.'; pintar(true); });
  }

  /* ---------- clics ---------- */
  function clic(e) {
    var b = e.target.closest && e.target.closest('[data-nwcu]'); if (!b || b.disabled) return;
    var k = b.getAttribute('data-nwcu'), id = b.getAttribute('data-id');
    if (k === 'x') { cerrar(); return; }
    if (k === 'lista') { VISTA = 'lista'; pintar(); return; }
    if (k === 'cat') { CAT = b.getAttribute('data-c'); pintar(true); return; }
    if (k === 'ver') { SEL = buscar(id); if (SEL) { VISTA = 'det'; pintar(); } return; }
    if (k === 'usar') { usar(id); return; }
    if (k === 'ir') { irA(id); return; }
    if (k === 'cuenta') { cerrar(); var a = D.getElementById('nwnav'); if (a) a.click(); return; }
    if (k === 'den') { var n = nube(); if (!n) return; n.den(id, b.getAttribute('data-m')).then(function () { toast('Gracias por avisar. Lo vamos a revisar.'); }).catch(function () { toast('Ya habías avisado sobre este curso, o no hay conexión.'); }); return; }
    if (k === 'quitar') { var n2 = nube(); if (!n2) return; n2.del(id).then(function () { MIOS = (MIOS || []).filter(function (o) { return o.id !== id; }); COM = (COM || []).filter(function (o) { return o.id !== id; }); C.list().forEach(function (x) { var c = C.get(x.id); if (c && c.pub && id === (n2.me().uid + '_' + c.pub)) { delete c.pub; C.guardar(c); } }); try { sessionStorage.removeItem('nwcu:lista'); } catch (e) {} pintar(true); toast('Dejaste de compartir ese curso.'); }).catch(function () { toast('No se pudo. Prueba de nuevo.'); }); return; }
    if (k === 'pcat') { PUB.cat = b.getAttribute('data-c'); pintar(true); return; }
    if (k === 'pok') { PUB.ok = b.checked; return; }
    if (k === 'pgo') { enviar(); return; }
  }
  function escribe(e) {
    var t = e.target, k = t && t.getAttribute('data-nwcu');
    if (k === 'busca') {
      BUSCA = t.value; var pos = t.selectionStart; pintar(true);
      var n = OV.querySelector('[data-nwcu="busca"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
    } else if (k === 'pn') PUB.n = t.value; else if (k === 'pd') PUB.desc = t.value;
  }
  window.NW_CURSOS = { abrir: abrir, cerrar: cerrar, publicar: publicar, oficiales: oficiales };
})();
