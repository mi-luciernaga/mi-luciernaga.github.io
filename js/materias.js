/* Mi Luciérnaga · Orden nuevo, paso 1 (10/12/2026) · window.NW_MAT
   - La app ya no trae el curso de alemán por defecto: arranca vacía y espera la materia de cada persona.
   - Sin materia: Aprender muestra «¿Qué quieres aprender?» (curso listo o subir apuntes),
     «Tus amigos te apoyan · Nunca estudias solo» y el Recreo. Juegos pide elegir una materia primero.
   - Con materia: debajo de «Hoy» va la tarjeta «Tus amigos te apoyan» (metas de amigos y regalos nuevos).
   - Si quedó elegido «Alemán A1» y hay materias, se pasa sola a la primera.
   Lo que era solo del curso de alemán lo esconde css/materias.css (html.nw-sin-a1), desde el primer pintado. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  function C() { return window.NW_CUAD || null; }
  function lista() { try { return C() ? C().list() : []; } catch (e) { return []; } }
  function vacio() { return !lista().length; }
  function ff(px, mood) { var h = ''; try { var r = ''; try { r = NW_SOCIAL.base().av.r || ''; } catch (e) {} h = NW_firefly(px, { mood: mood || 'joy', shirt: r, delay: 0 }); } catch (e) {} return '<span class="nwmt-ff' + (px < 80 ? ' is-s' : '') + '" aria-hidden="true">' + h + '</span>'; }
  function ir(n) { try { if (window.v34Go) v34Go(n); } catch (e) {} }
  function toast(m) { try { var t = D.createElement('div'); t.className = 'nwtoast'; t.textContent = m; D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3400); } catch (e) {} }
  function svg(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    libros: '<path d="M4 4h5v16H4zM10 4h5v16h-5zM16 5l4 1-3 14-4-1z"/>',
    subir: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    cor: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    est: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    meta: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    esp: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
    regalo: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/>'
  };

  /* ---------- la materia elegida ---------- */
  function corregirActiva() {
    var c = C(); if (!c) return;
    var l = lista();
    if (l.length && c.active() === 'a1') { try { c.setActive(l[0].id); } catch (e) {} }
  }
  function marcar() {
    var v = vacio();
    if (H.classList.contains('nw-vacio') !== v) H.classList.toggle('nw-vacio', v);
  }

  /* ---------- «Tus amigos te apoyan» ---------- */
  function apoyoLista() {
    return '<ul class="nwmt-ul">' +
      li(I.cor, '#9A2D57', '#FDE1EC', '¿Mala racha? Te mandan ánimo.', 'Ven cuando algo no te sale y te escriben una frase de apoyo.') +
      li(I.est, '#8A5A0E', '#FCEFC8', '¿Lograste algo grande? Te felicitan.', 'Alas, marcos, accesorios: regalos pagados con sus propios puntos.') +
      li(I.meta, '#1F4F7A', '#D9EEFB', 'Te ponen una meta.', '«Si apruebas estos 3 temas, estas alas son tuyas.»') + '</ul>';
  }
  function li(ic, c, bg, t, s) { return '<li><span class="nwmt-li" style="background:' + bg + ';color:' + c + '">' + svg(ic) + '</span><div><b>' + t + '</b><span>' + s + '</span></div></li>'; }
  function apoyoGrande() {
    return '<section class="nwmt-pap"><div class="nwmt-head">' + ff(64, 'happy') + '<div><span class="nwmt-ey">' + svg(I.cor).replace('<svg', '<svg width="15" height="15"') + 'TUS AMIGOS Y LA COMUNIDAD</span><h2>Nunca estudias solo</h2></div></div>' +
      '<p>Tus amigos y la comunidad gastan sus puntos para que tú, sí, tú, aprendas eso que no te sale.</p>' + apoyoLista() + '</section>';
  }
  function recreo() {
    return '<button type="button" class="nwmt-rec" data-nwm="arenas"><span class="nwmt-li">' + svg(I.esp) + '</span><span><b>Recreo</b><span>Cuando terminas de estudiar, tu luciérnaga pelea en las Arenas.</span></span></button>';
  }
  /* datos reales: metas que te pusieron tus amigos y regalos nuevos */
  function metas() {
    var out = [];
    try {
      var g = NW_GV.state(), now = Date.now();
      (g.a || []).filter(function (c) { return c.end > now; }).forEach(function (c) {
        var f = String(c.name || 'Un amigo').split(' ')[0], que = '';
        try { que = NW_GV.goal ? NW_GV.goal(c) : 'Supera ' + NW_GV.what(c); } catch (e) {}
        var pct = 0; try { var v = NW_GV.cur ? NW_GV.cur(c) : c.b; pct = c.goal > c.b ? Math.max(0, Math.min(100, Math.round((v - c.b) / (c.goal - c.b) * 100))) : 0; } catch (e) {}
        out.push({ f: f, que: que, gift: c.gift || '', pct: pct, dias: Math.max(1, Math.ceil((c.end - now) / 864e5)) });
      });
    } catch (e) {}
    return out;
  }
  function nuevos() { var b = D.querySelector('#nwbell .bd'); var n = b ? parseInt(b.textContent, 10) : 0; return isNaN(n) ? 0 : n; }
  function apoyoChico() {
    var m = metas(), n = nuevos(), h = '';
    m.slice(0, 2).forEach(function (x) {
      h += '<div class="nwmt-row"><span class="nwmt-li" style="background:#D9EEFB;color:#1F4F7A">' + svg(I.meta) + '</span><div><b>' + esc(x.f) + ' te puso una meta</b><small>' + esc(x.que) + (x.gift ? ' · te regaló ' + esc(x.gift) : '') + ' · quedan ' + x.dias + (x.dias === 1 ? ' día' : ' días') + '</small><div class="nwmt-bar"><i style="width:' + x.pct + '%"></i></div></div></div>';
    });
    if (n) h += '<div class="nwmt-row"><span class="nwmt-li" style="background:#FDE1EC;color:#9A2D57">' + svg(I.regalo) + '</span><div><b>' + (n === 1 ? 'Tienes 1 aviso nuevo' : 'Tienes ' + n + ' avisos nuevos') + '</b><small>Regalos, frases y felicitaciones de tus amigos</small></div><button type="button" class="nwmt-btn" data-nwm="avisos">Abrir</button></div>';
    if (!h) h = '<div class="nwmt-row"><span class="nwmt-li" style="background:#FDE1EC;color:#9A2D57">' + svg(I.cor) + '</span><div><b>Nunca estudias solo</b><small>Si algo no te sale o logras algo grande, tus amigos lo ven y te regalan alas, marcos y frases.</small></div><button type="button" class="nwmt-btn" data-nwm="amigos">Amigos</button></div>';
    return '<div class="nwmt-tit"><b>' + svg(I.cor).replace('<svg', '<svg width="18" height="18"') + 'Tus amigos te apoyan</b>' + (m.length || n ? '<button type="button" class="nwmt-link" data-nwm="amigos">Ver todo</button>' : '') + '</div>' + h;
  }

  /* ---------- pantallas ---------- */
  function vacioH() {
    return '<div class="nwmt-top">' + ff(84, 'joy') + '<div><h1>¿Qué quieres aprender?</h1><p>La app se adapta a cualquier materia.</p></div></div>' +
      '<div class="nwmt-elige">' +
      '<button type="button" class="nwmt-op" data-nwm="cursos"><span class="nwmt-ic" style="background:#E4F2D2;color:#2E5E14">' + svg(I.libros) + '</span><span><b>Elegir un curso listo<span class="nwmt-tag">PRONTO</span></b><small>Biología, Psicología, Inglés… Empiezas ya, sin subir nada.</small></span></button>' +
      '<button type="button" class="nwmt-op" data-nwm="subir"><span class="nwmt-ic" style="background:#FDE1EC;color:#9A2D57">' + svg(I.subir) + '</span><span><b>Subir mis apuntes</b><small>PDF, fotos o texto. Cada tema se vuelve parte de tu camino.</small></span></button>' +
      '</div>' + apoyoGrande() + recreo() + '<p class="nwmt-foot">Puedes tener hasta 5 materias y cambiar entre ellas cuando quieras.</p>';
  }
  var pronto = 0;
  function pintarAprender(v) {
    var s = v.querySelector(':scope > #nwmt-vacio');
    if (vacio()) {
      var a = v.querySelector(':scope > .nwmt-apoyo'); if (a) a.remove();
      if (!s) { s = D.createElement('section'); s.id = 'nwmt-vacio'; s.className = 'nwmt'; s.innerHTML = vacioH(); v.insertBefore(s, v.firstChild); }
      return;
    }
    if (s) s.remove();
    /* con materia: la tarjeta de los amigos va debajo de «Hoy», antes del camino */
    var path = v.querySelector(':scope > #nwc-path');
    if (!path) { if (!pronto) { pronto = 1; [60, 140, 260, 420].forEach(function (t) { setTimeout(run, t); }); setTimeout(function () { pronto = 0; }, 450); } return; }
    var c = v.querySelector(':scope > .nwmt-apoyo'), h = apoyoChico();
    if (!c) { c = D.createElement('section'); c.id = 'nwmt-apoyo'; c.className = 'nwmt nwmt-pap nwmt-apoyo'; c.setAttribute('aria-label', 'Tus amigos te apoyan'); }
    if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h; }
    if (c.nextElementSibling !== path || c.parentNode !== v) v.insertBefore(c, path);
  }
  function pintarJuegos(v) {
    var s = v.querySelector(':scope > #nwmt-jv');
    if (!vacio()) { if (s) s.remove(); return; }
    if (s) return;
    s = D.createElement('section'); s.id = 'nwmt-jv'; s.className = 'nwmt nwmt-pap nwmt-jv';
    s.innerHTML = '<div class="nwmt-ey" style="justify-content:center">' + svg(I.libros).replace('<svg', '<svg width="15" height="15"') + 'TODOS LOS JUEGOS USAN TU MATERIA</div><h2>Primero elige qué estudiar</h2><p>Con una materia, cada juego se arma con tus temas: tarjetas, parejas, preguntas, duelos y aventuras.</p><button type="button" class="nwmt-btn is-v" data-nwm="aprender">Elegir qué estudiar</button>';
    var h = v.querySelector(':scope > .v34-head'); v.insertBefore(s, h ? h.nextSibling : v.firstChild);
  }
  function run() {
    try {
      corregirActiva(); marcar();
      var pg = $('progreso');
      if (pg && !pg.hidden) {
        var nt = pg.querySelector(':scope > .nwmt-pnote');
        if (vacio() && !nt) { nt = D.createElement('section'); nt.className = 'nwmt nwmt-pap nwmt-pnote'; nt.innerHTML = '<h2>Todavía no hay avance</h2><p>Cuando elijas qué estudiar, aquí vas a ver cuánto llevas, tus fuertes y lo que te cuesta.</p><button type="button" class="nwmt-btn is-v" data-nwm="aprender">Elegir qué estudiar</button>'; var h1 = pg.querySelector(':scope > h1'); if (h1) h1.after(nt); else pg.insertBefore(nt, pg.firstChild); }
        else if (!vacio() && nt) nt.remove();
      }
      var v = $('v34-view'), hub = $('hub'); if (!v || !hub || hub.hidden) return;
      var n = nav();
      if (n === 'aprender') pintarAprender(v);
      else if (n === 'juegos') pintarJuegos(v);
    } catch (e) {}
  }

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nwm]'); if (!b) return;
    var k = b.getAttribute('data-nwm');
    if (k === 'subir') { try { NW_CUADUI.sumar(); } catch (x) { try { NW_CUADUI.abrir(); } catch (y) {} } }
    else if (k === 'cursos') toast('Muy pronto: cursos listos de Biología, Psicología, Inglés y más. Por ahora, sube tus apuntes.');
    else if (k === 'arenas') { var a = $('nwarena'); if (a) a.click(); }
    else if (k === 'amigos') { var m = $('nwnav'); if (m) m.click(); }
    else if (k === 'avisos') { var bl = $('nwbell'); if (bl) bl.click(); }
    else if (k === 'aprender') ir('aprender');
  });
  try { if (window.NW_BUS) ['cuaderno:nuevo', 'cuaderno:borra', 'cuaderno:activo', 'cuaderno:sync'].forEach(function (n) { NW_BUS.on(n, function () { setTimeout(run, 0); }); }); } catch (e) {}
  if (window.NWDOM) NWDOM.watch('materias', run);
  /* el camino de la materia lo arma otro módulo (eso no despierta a los vigilantes): un repaso liviano cada 0,8 s */
  setInterval(function () { if (!D.hidden) run(); }, 800);
  run();
  window.NW_MAT = { run: run, vacio: vacio };
})();
