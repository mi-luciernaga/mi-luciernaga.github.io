/* Mi Luciérnaga · Orden nuevo, paso 2 (10/12/2026) · window.NW_CAMINO
   El camino de cada materia: cada tema (un PDF o un bloque de apuntes) es una UNIDAD.
   - Unidad = lecciones de ~8 conceptos + «Desafío de la unidad». La siguiente unidad se abre al pasar el desafío
     (o al aprobar el «Examen para saltar» la unidad, si ya la sabes). Al final, «Examen final» de toda la materia.
   - Lección = 3 pasos: 1 Aprende (tarjetas) · 2 Practica (2 juegos con esos conceptos) · 3 Comprueba (preguntas; se aprueba con 80 %).
     Al aprobar se marca hecha (NW_CUAD.marcarLeccion) y se abre la siguiente.
   - Aprender tiene dos pestañas: Camino · Estudiar (Temas, Tarjetas, Preguntas, Errores y, en idiomas, Pronunciación).
   Progreso en c.prog.cam = { l: {lec: {a, p: {juego: 1}, c: mejor %}}, u: {tema: {d: mejor %, s: 1}}, f: mejor % }.
   La lección hecha sigue en c.prog.lec (igual que antes). */
(function () {
  'use strict';
  var D = document, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!C || !R) return;
  var PASA = 80, TAB = 'camino', ETAB = 'temas', BUSCA = '', CTX = null, OV = null, Q = null;
  function $(id) { return D.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  function toast(m) { try { var t = D.createElement('div'); t.className = 'nwtoast'; t.textContent = m; D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3400); } catch (e) {} }
  function ff(px, mood) { var h = ''; try { var r = ''; try { r = NW_SOCIAL.base().av.r || ''; } catch (e) {} h = NW_firefly(px, { mood: mood || 'happy', shirt: r, delay: 0 }); } catch (e) {} return '<span class="nwcm-ff" style="width:' + px + 'px;height:' + px + 'px" aria-hidden="true">' + h + '</span>'; }
  function svg(p, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', vol: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    rep: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10A8 8 0 0 0 6 6l-2 4M4 14a8 8 0 0 0 14 4l2-4"/>'
  };
  var GN = { par: 'Cadena de parejas', pre: 'Preguntas', llu: 'Lluvia de cartas', car: 'Cartas misteriosas', due: 'Duelo de preguntas' };

  /* ---------------- datos ---------------- */
  function cam(c) { c.prog = c.prog || { lec: {}, k: {} }; var m = c.prog.cam = c.prog.cam || {}; m.l = m.l || {}; m.u = m.u || {}; return m; }
  function cards(c) { var o = {}; (c.temas || []).forEach(function (t) { t.cards.forEach(function (k) { o[k.id] = Object.assign({ tema: t.id }, k); }); }); return o; }
  function unidades(c) {
    var ls = C.lecciones(c), out = [];
    (c.temas || []).forEach(function (t) { var mine = ls.filter(function (l) { return l.tema === t.id; }); if (mine.length) out.push({ t: t, ls: mine }); });
    return out;
  }
  function uHecha(c, u) { var x = cam(c).u[u.t.id] || {}; return (x.d || 0) >= PASA || !!x.s; }
  /* qué toca ahora: la primera lección sin hacer de la primera unidad sin terminar, o su desafío, o el examen final */
  function siguiente(c) {
    var us = unidades(c);
    for (var i = 0; i < us.length; i++) {
      var u = us[i], l = u.ls.filter(function (x) { return !x.hecha; })[0];
      if (l) return { k: 'lec', l: l, u: u, ui: i };
      if (!uHecha(c, u)) return { k: 'des', u: u, ui: i };
    }
    if (us.length && (cam(c).f || 0) < PASA) return { k: 'fin' };
    return { k: 'listo' };
  }
  function numLec(c, l) { return C.lecciones(c).map(function (x) { return x.id; }).indexOf(l.id) + 1; }
  function guardar(c) { try { C.guardar(c); } catch (e) {} }
  function pintarYa() { try { if (window.NW_CUADUI) NW_CUADUI.pintar(); } catch (e) {} try { if (window.NW_D4 && NW_D4.pintar) NW_D4.pintar(); } catch (e) {} }

  /* ---------------- Aprender › Camino ---------------- */
  function seg() {
    return '<div class="nwcm-seg" role="tablist" aria-label="Aprender">' + [['camino', 'Camino'], ['estudiar', 'Estudiar']].map(function (x) {
      return '<button type="button" role="tab" aria-selected="' + (TAB === x[0]) + '" data-nwcm="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function nodo(cls, inner, lbl, attrs, here) {
    return '<div class="nwcm-nd' + (here ? ' is-now' : '') + '">' + (here ? '<span class="nwcm-here">Sigue aquí</span>' : '') +
      '<button type="button" class="nwcm-node ' + cls + '" ' + attrs + ' aria-label="' + esc(lbl) + '">' + inner + '</button><b>' + esc(lbl) + '</b></div>';
  }
  function caminoH(c) {
    var us = unidades(c), sg = siguiente(c), st = C.stats(c), m = cam(c);
    if (!us.length) return '<div class="nwcm-empty">' + ff(90, 'sad') + '<p>Esta materia todavía no tiene conceptos.</p><button type="button" class="nwcm-btn" data-nwc="edit">Agregar tarjetas</button></div>';
    var hechasU = us.filter(function (u) { return uHecha(c, u); }).length, pct = st.lec ? Math.round(st.hechas / st.lec * 100) : 0;
    var h = '<div class="nwcm-prog"><div><b>' + st.hechas + ' de ' + st.lec + ' lecciones</b><span>Unidad ' + Math.min(us.length, hechasU + 1) + ' de ' + us.length + '</span></div><div class="nwcm-bar"><i style="width:' + pct + '%"></i></div></div>';
    us.forEach(function (u, i) {
      var abierta = i === 0 || uHecha(c, us[i - 1]), hecha = uHecha(c, u), actual = sg.u && sg.u.t.id === u.t.id;
      h += '<section class="nwcm-unit' + (abierta ? '' : ' is-lock') + '"><div class="nwcm-ubn"><span class="nwcm-un">' + (hecha ? svg(I.ok, 22) : i + 1) + '</span><div><small>Unidad ' + (i + 1) + ' · ' + u.ls.length + (u.ls.length === 1 ? ' lección' : ' lecciones') + ' + desafío</small><b>' + esc(u.t.n) + '</b></div></div>';
      if (actual && !hecha) h += '<div class="nwcm-salto"><span>' + svg(I.star, 22) + '</span><div><b>¿Ya sabes esta unidad?</b><small>Rinde el examen y sáltala (' + PASA + ' % para aprobar).</small></div><button type="button" class="nwcm-btn is-gh" data-nwcm="salto" data-t="' + u.t.id + '">Examen</button></div>';
      h += '<div class="nwcm-nodes">';
      u.ls.forEach(function (l) {
        var n = numLec(c, l), now = sg.k === 'lec' && sg.l.id === l.id;
        if (l.hecha) h += nodo('is-done', svg(I.ok, 26), 'Lección ' + n + ' · ' + l.n, 'data-nwcm="lec" data-l="' + l.id + '"');
        else if (now) h += nodo('is-cur', '<span>' + n + '</span>', 'Lección ' + n + ' · ' + l.n, 'data-nwcm="lec" data-l="' + l.id + '"', true);
        else h += nodo('is-lock', svg(I.lock, 22), 'Lección ' + n + ' · ' + l.n, 'data-nwcm="lock"');
      });
      var dnow = sg.k === 'des' && sg.u.t.id === u.t.id, dd = (m.u[u.t.id] || {});
      h += nodo(hecha ? 'is-done is-des' : dnow ? 'is-cur is-des' : 'is-lock is-des', hecha ? svg(I.star, 26) : dnow ? svg(I.star, 30) : svg(I.lock, 22), 'Desafío de la unidad' + (dd.s ? ' (saltada)' : ''), hecha || dnow ? 'data-nwcm="des" data-t="' + u.t.id + '"' : 'data-nwcm="lock"', dnow);
      h += '</div></section>';
    });
    var fnow = sg.k === 'fin', fok = (m.f || 0) >= PASA;
    h += '<section class="nwcm-unit is-fin"><div class="nwcm-nodes">' + nodo(fok ? 'is-done is-fin' : fnow ? 'is-cur is-fin' : 'is-lock is-fin', fok || fnow ? svg(I.crown, 30) : svg(I.lock, 22), 'Examen final' + (fok ? ' · ' + m.f + ' %' : ''), fok || fnow ? 'data-nwcm="fin"' : 'data-nwcm="lock"', fnow) + '</div></section>';
    h += '<div class="nwcm-tools"><button type="button" data-nwc="edit">Revisar y completar</button><button type="button" data-nwc="sumar">Sumar apuntes</button>' + (window.NW_RITMO ? '<button type="button" data-nwj="rit">Tu ritmo</button>' : '') + '</div>';
    return h;
  }

  /* ---------------- Aprender › Estudiar ---------------- */
  function idioma(c) { return !!(c.lang && c.lang.f && c.lang.f !== 'es'); }
  function estudiarH(c) {
    var T = c.temas || [], all = [], nq = 0; T.forEach(function (t) { t.cards.forEach(function (k) { all.push({ k: k, t: t }); }); nq += (t.preguntas || []).length; });
    var cu = R.cuesta(c, 60), tabs = [['temas', 'Temas'], ['tarjetas', 'Tarjetas'], ['preguntas', 'Preguntas'], ['errores', 'Errores']];
    if (idioma(c)) tabs.push(['pron', 'Pronunciación']);
    if (!tabs.some(function (x) { return x[0] === ETAB; })) ETAB = 'temas';
    var h = '<p class="nwcm-lead">Tu material de «' + esc(c.n) + '», ordenado. Aquí no se suma ni se pierde nada.</p><div class="nwcm-etabs" role="tablist">' + tabs.map(function (x) {
      var n = x[0] === 'temas' ? T.length : x[0] === 'tarjetas' ? all.length : x[0] === 'preguntas' ? nq : x[0] === 'errores' ? cu.length : 0;
      return '<button type="button" role="tab" aria-selected="' + (ETAB === x[0]) + '" data-nwcm="etab" data-t="' + x[0] + '">' + x[1] + (x[0] !== 'pron' ? '<small>' + n + '</small>' : '') + '</button>'; }).join('') + '</div>';
    if (ETAB === 'temas') {
      h += T.map(function (t, i) {
        var dom = t.cards.filter(function (k) { return R.estadoK(c, k.id) === 'dominada'; }).length, p = t.cards.length ? Math.round(dom / t.cards.length * 100) : 0;
        return '<div class="nwcm-row"><span class="nwcm-rn">' + (i + 1) + '</span><div class="nwcm-rt"><b>' + esc(t.n) + '</b><small>' + t.cards.length + ' tarjetas · ' + dom + ' dominadas' + ((t.preguntas || []).length ? ' · ' + t.preguntas.length + ' preguntas' : '') + '</small><div class="nwcm-bar is-s"><i style="width:' + p + '%"></i></div></div>' +
          (t.cards.length ? '<button type="button" class="nwcm-btn is-gh is-s" data-nwcm="est" data-t="' + t.id + '">Repasar</button>' : '') + '</div>';
      }).join('') || '<p class="nwcm-mute">Todavía no hay temas.</p>';
    } else if (ETAB === 'tarjetas') {
      /* la búsqueda no entra en el HTML (si entrara, cada letra redibujaría la lista y se cerraría el teclado) */
      h += '<label class="nwcm-search"><span class="nwcm-sr">Buscar</span><input type="search" data-nwcm="busca" placeholder="Buscar un concepto…" autocomplete="off"></label>';
      /* el filtro se aplica sin redibujar (así el teclado no se cierra): cada tarjeta lleva su texto en data-s */
      h += all.slice(0, 600).map(function (x) { var s = R.norm(x.k.f + ' ' + x.k.b); return '<div class="nwcm-card" data-s="' + esc(s) + '"><b>' + esc(x.k.f) + '</b><span>' + esc(x.k.b) + '</span><small>' + esc(x.t.n) + ' · ' + ({ nueva: 'nueva', aprendiendo: 'aprendiendo', dominada: 'dominada' })[R.estadoK(c, x.k.id)] + '</small></div>'; }).join('') +
        '<p class="nwcm-mute" data-nwcm-nada hidden>No hay tarjetas con esa búsqueda.</p>';
    } else if (ETAB === 'preguntas') {
      var any = false;
      T.forEach(function (t) { (t.preguntas || []).forEach(function (p) { any = true; h += '<div class="nwcm-card"><b>' + esc(p.q) + '</b><span>' + esc(p.a) + '</span><small>' + esc(t.n) + '</small></div>'; }); });
      if (!any) h += '<p class="nwcm-mute">Tus apuntes no traían preguntas con respuesta. Los juegos igual arman preguntas con tus tarjetas.</p>';
    } else if (ETAB === 'errores') {
      h += cu.length ? '<button type="button" class="nwcm-btn is-w" data-nwcm="esterr">Repasar ' + Math.min(cu.length, 12) + ' de estas</button>' + cu.map(function (k) { return '<div class="nwcm-card is-err"><b>' + esc(k.f) + '</b><span>' + esc(k.b) + '</span></div>'; }).join('') :
        '<div class="nwcm-empty is-s">' + ff(80, 'cheer') + '<p>No hay nada que te cueste por ahora. Lo que falles en juegos y lecciones aparece aquí, solo para ti.</p></div>';
    } else if (ETAB === 'pron') {
      h += '<p class="nwcm-mute">Escucha cada palabra y repítela en voz alta. Usa la voz del navegador en el idioma de tu materia.</p>' + all.slice(0, 200).map(function (x) {
        return '<div class="nwcm-card is-pr"><button type="button" class="nwcm-play" data-nwcm="voz" data-k="' + x.k.id + '" aria-label="Escuchar ' + esc(x.k.f) + '">' + svg(I.vol, 20) + '</button><div><b lang="' + esc(c.lang.f) + '">' + esc(x.k.f) + '</b><span>' + esc(x.k.b) + '</span></div></div>'; }).join('');
    }
    if (ETAB === 'temas' && window.NW_CURSOS && !c.curso && all.length >= 6) h += '<div class="nwcm-share"><div><b>' + (c.pub ? 'Compartida como curso' : '¿Te quedó buena esta materia?') + '</b><small>' + (c.pub ? 'Otras personas la ven en Cursos listos. Puedes actualizarla con lo nuevo.' : 'Compártela en Cursos listos para que otras personas estudien con ella.') + '</small></div><button type="button" class="nwcm-btn is-gh is-s" data-nwcm="compartir">' + (c.pub ? 'Actualizar' : 'Compartir como curso') + '</button></div>';
    return h;
  }
  function pathH(c) { return seg() + '<div class="nwcm-body">' + (TAB === 'estudiar' ? estudiarH(c) : caminoH(c)) + '</div>'; }

  /* ---------------- hoja de una lección ---------------- */
  function ov(html) {
    cerrar(true);
    OV = D.createElement('div'); OV.id = 'nwcm-ov'; OV.setAttribute('data-nw-ov', '1'); OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
    OV.innerHTML = '<div class="nwcm-scrim" data-nwcm="x"></div><div class="nwcm-sh">' + html + '</div>';
    OV.addEventListener('click', clic); D.body.appendChild(OV); D.body.classList.add('nwcm-lock');
    var f = OV.querySelector('.nwcm-sh h2'); if (f) { f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) {} }
  }
  function cerrar(sinPintar) { if (OV) { OV.remove(); OV = null; } D.body.classList.remove('nwcm-lock'); Q = null; if (!sinPintar) pintarYa(); }
  function cab(t, s, mood) { return '<i class="nwcm-grab" aria-hidden="true"></i><div class="nwcm-hd">' + ff(70, mood || 'think') + '<div><h2>' + esc(t) + '</h2><p>' + esc(s) + '</p></div><button type="button" class="nwcm-x" data-nwcm="x" data-nw-close aria-label="Cerrar">' + svg(I.x, 18) + '</button></div>'; }
  function practicas(c, l) {
    var n = l.cards.length, out = ['par', 'pre'];
    if (n >= 6) out = ['par', 'llu'];
    if ((c.temas || []).some(function (t) { return (t.preguntas || []).length; })) out[1] = 'pre';
    if (n < 4) out = ['pre'];
    return out;
  }
  function paso(n, t, s, st, right) {
    return '<div class="nwcm-step' + (st === 'on' ? ' is-on' : st === 'done' ? ' is-done' : '') + '"><span class="nwcm-sn">' + (st === 'done' ? svg(I.ok, 18) : n) + '</span><div><b>' + t + '</b><small>' + s + '</small></div>' + (right || '') + '</div>';
  }
  function leccion(lid) {
    var c = C.get(C.active()); if (!c) return;
    var ls = C.lecciones(c), l = ls.filter(function (x) { return x.id === lid; })[0]; if (!l) return;
    var sg = siguiente(c);
    if (!l.hecha && !(sg.k === 'lec' && sg.l.id === l.id)) { toast('Primero termina lo que está marcado con «Sigue aquí».'); return; }
    var m = cam(c), e = m.l[l.id] = m.l[l.id] || {}, P = practicas(c, l), pd = P.filter(function (g) { return e.p && e.p[g]; }).length;
    var u = unidades(c).filter(function (x) { return x.t.id === l.tema; })[0];
    var aOk = !!e.a || l.hecha, pOk = pd >= P.length || l.hecha, cOk = l.hecha;
    var s1 = aOk ? 'done' : 'on', s2 = pOk ? 'done' : aOk ? 'on' : '', s3 = cOk ? 'done' : aOk && pOk ? 'on' : '';
    var jb = P.map(function (g) { var ok = e.p && e.p[g]; return '<button type="button" class="nwcm-btn is-s' + (ok ? ' is-gh' : '') + '" data-nwcm="jugar" data-g="' + g + '" data-l="' + l.id + '">' + (ok ? '✓ ' : '') + GN[g] + '</button>'; }).join('');
    var ui = unidades(c).map(function (x) { return x.t.id; }).indexOf(l.tema);
    var h = cab('Lección ' + numLec(c, l) + ' · ' + l.n, 'Unidad ' + (ui + 1) + ' · ' + u.t.n, l.hecha ? 'cheer' : 'think') + '<div class="nwcm-steps">' +
      paso(1, 'Aprende', l.cards.length + ' conceptos de esta lección, con su significado', s1, '<button type="button" class="nwcm-btn is-s' + (aOk ? ' is-gh' : '') + '" data-nwcm="aprende" data-l="' + l.id + '">' + (aOk ? 'Repasar' : 'Empezar') + '</button>') +
      paso(2, 'Practica', (P.length === 1 ? '1 juego' : P.length + ' juegos') + ' con estos conceptos · ' + pd + ' de ' + P.length, s2, '') + (s2 === 'on' || s2 === 'done' ? '<div class="nwcm-jg">' + jb + '</div>' : '') +
      paso(3, 'Comprueba', 'Preguntas de esta lección. Apruebas con ' + PASA + ' % y se abre la siguiente', s3, '<button type="button" class="nwcm-btn is-s' + (cOk ? ' is-gh' : '') + '" data-nwcm="comprueba" data-l="' + l.id + '"' + (aOk && pOk ? '' : ' disabled') + '>' + (cOk ? 'Otra vez' : 'Comprobar') + '</button>') +
      '</div><div class="nwcm-chips"><b>Al aprobar:</b><span class="is-cielo">◆ +10</span><span class="is-hoja">experiencia para tu luciérnaga</span></div>' +
      '<p class="nwcm-mute">Si no llegas al ' + PASA + ' %, repasas lo que fallaste y vuelves a intentarlo. Lo que te cuesta vuelve en los repasos de los días siguientes.</p>';
    ov(h); OV.dataset.l = l.id;
  }
  function aprendido(cid, lid, res) {
    var c = C.get(cid); if (!c) return;
    var e = cam(c).l[lid] = cam(c).l[lid] || {}; e.a = 1;
    (res.cards || []).forEach(function (r) { var k = c.prog.k[r.id] || { n: 0, ok: 0 }; k.n++; if (r.ok) k.ok = Math.min(5, k.ok + 1); else k.ok = Math.max(0, k.ok - 1); k.t = Date.now(); c.prog.k[r.id] = k; });
    guardar(c);
  }
  function jugar(g, lid) {
    var c = C.get(C.active()); if (!c) return;
    var l = C.lecciones(c).filter(function (x) { return x.id === lid; })[0]; if (!l) return;
    CTX = { cid: c.id, l: lid, g: g, vol: 1 }; foco(c.id, l.cards);
    cerrar(true);
    try { NW_CJUEGOS.abrir(g, { cid: c.id }); } catch (e) { CTX = null; foco(); }
  }
  function foco(cid, ids) { try { if (R.foco) R.foco(cid, ids); } catch (e) {} }

  /* ---------------- preguntas: lección, desafío, salto y examen final ---------------- */
  function preguntaCard(c, k, dir) {
    var lado = dir === 'f' ? 'f' : 'b', otro = lado === 'f' ? 'b' : 'f', ops = R.distractores(c, k, 3, .6, lado);
    if (ops.length < 1) return null;
    ops = R.mezclar(ops.concat([k[lado]]));
    return { p: R.rotulo(c, k, lado), t: k[otro], ops: ops, ok: k[lado], id: k.id, lang: lado === 'b' ? 'f' : 'b', ex: lado === 'f' ? '«' + k.f + '»: ' + k.b : (k.x || '') };
  }
  function preguntaPreg(c, t, p, pool) {
    var vis = {}; vis[R.norm(p.a)] = 1;
    var otras = (p.mal || []).concat(R.mezclar(pool)).filter(function (x) { var k = R.norm(x); if (!k || vis[k]) return false; vis[k] = 1; return true; }).slice(0, 3);
    if (!otras.length) return null;
    return { p: 'Pregunta', t: p.q, ops: R.mezclar(otras.concat([p.a])), ok: p.a, id: '', ex: p.por || '' };
  }
  function armar(c, ids, n, temas) {
    var all = cards(c), ks = R.mezclar(ids.map(function (id) { return all[id]; }).filter(Boolean)), out = [], i = 0;
    var pool = []; (c.temas || []).forEach(function (t) { (t.preguntas || []).forEach(function (p) { pool.push(p.a); }); });
    var pr = []; (c.temas || []).forEach(function (t) { if (!temas || temas.indexOf(t.id) > -1) (t.preguntas || []).forEach(function (p) { pr.push({ t: t, p: p }); }); });
    pr = R.mezclar(pr).slice(0, Math.floor(n / 3));
    pr.forEach(function (x) { var q = preguntaPreg(c, x.t, x.p, pool.length > 3 ? pool : pool.concat(Object.keys(all).map(function (id) { return all[id].b; }))); if (q) out.push(q); });
    var guard = 0;
    while (out.length < n && ks.length && guard++ < n * 4) { var k = ks[i % ks.length], q = preguntaCard(c, k, (Math.floor(i / ks.length) + i) % 2 ? 'f' : 'b'); if (q) out.push(q); i++; if (i >= ks.length * 2) break; }
    return R.mezclar(out).slice(0, n);
  }
  function examen(tipo, extra) {
    var c = C.get(C.active()); if (!c) return;
    var us = unidades(c), q, titulo, sub;
    if (tipo === 'lec') {
      var l = C.lecciones(c).filter(function (x) { return x.id === extra; })[0]; if (!l) return;
      q = armar(c, l.cards, Math.min(10, Math.max(4, l.cards.length * 2)), [l.tema]); titulo = 'Comprueba · Lección ' + numLec(c, l); sub = l.n;
    } else if (tipo === 'des' || tipo === 'salto') {
      var u = us.filter(function (x) { return x.t.id === extra; })[0]; if (!u) return;
      q = armar(c, u.t.cards.map(function (k) { return k.id; }), 12, [u.t.id]); titulo = (tipo === 'des' ? 'Desafío de la unidad' : 'Examen para saltar la unidad'); sub = u.t.n;
    } else {
      var ids = []; us.forEach(function (u) { u.t.cards.forEach(function (k) { ids.push(k.id); }); });
      q = armar(c, ids, 20, null); titulo = 'Examen final'; sub = c.n;
    }
    if (!q || q.length < 2) { toast('Hacen falta al menos 3 conceptos distintos para armar preguntas. Suma apuntes a esta materia.'); return; }
    Q = { tipo: tipo, extra: extra, cid: c.id, q: q, i: 0, res: [], elegida: null, titulo: titulo, sub: sub };
    pintarQ();
  }
  function pintarQ() {
    var z = Q, c = C.get(z.cid); if (!c) return;
    var it = z.q[z.i];
    if (!it) return finQ();
    var lang = c.lang || { f: 'es', b: 'es' }, el = z.elegida;
    var h = '<i class="nwcm-grab" aria-hidden="true"></i><div class="nwcm-qtop"><button type="button" class="nwcm-x" data-nwcm="x" data-nw-close aria-label="Salir">' + svg(I.x, 18) + '</button><div class="nwcm-bar"><i style="width:' + Math.round(z.i / z.q.length * 100) + '%"></i></div><b>' + (z.i + 1) + '/' + z.q.length + '</b></div>' +
      '<p class="nwcm-cap">' + esc(z.titulo) + ' · ' + esc(z.sub) + '</p><p class="nwcm-qp">' + esc(it.p) + '</p><h2 class="nwcm-qt" lang="' + esc(lang[it.lang] || 'es') + '">' + esc(it.t) + '</h2><div class="nwcm-ops">' +
      it.ops.map(function (o, i) {
        var cls = el == null ? '' : o === it.ok ? ' is-ok' : i === el ? ' is-bad' : ' is-off';
        return '<button type="button" class="nwcm-op' + cls + '" data-nwcm="op" data-i="' + i + '"' + (el != null ? ' aria-disabled="true"' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>' +
      (el != null ? '<div class="nwcm-fb ' + (it.ops[el] === it.ok ? 'is-ok' : 'is-bad') + '" role="status"><b>' + (it.ops[el] === it.ok ? '¡Bien!' : 'Era: ' + esc(it.ok)) + '</b>' + (it.ex ? '<small class="nwcm-ex">' + esc(it.ex) + '</small>' : '') + '</div><button type="button" class="nwcm-btn is-w" data-nwcm="sig">' + (z.i + 1 < z.q.length ? 'Siguiente' : 'Ver resultado') + '</button>' : '');
    if (OV && OV.dataset.q) { OV.querySelector('.nwcm-sh').innerHTML = h; } else { ov(h); Q = z; OV.dataset.q = '1'; }
    OV.querySelector('.nwcm-sh').scrollTop = 0;
  }
  function elegir(i) {
    var z = Q, it = z && z.q[z.i]; if (!it || z.elegida != null) return;
    z.elegida = i; var ok = it.ops[i] === it.ok; z.res.push({ id: it.id, ok: ok });
    try { if (typeof snd !== 'undefined') (ok ? snd.ok : snd.bad)(); } catch (e) {}
    if (it.id) try { R.paso(z.cid, ok); } catch (e) {}
    pintarQ();
  }
  function finQ() {
    var z = Q, c = C.get(z.cid); if (!c) return;
    var ok = z.res.filter(function (r) { return r.ok; }).length, n = z.res.length, pct = n ? Math.round(ok / n * 100) : 0, pasa = pct >= PASA, m = cam(c), premio = 0, primera = false;
    /* el dominio de cada concepto también aprende de estas preguntas */
    z.res.forEach(function (r) { if (!r.id) return; var k = c.prog.k[r.id] || { n: 0, ok: 0 }; k.n++; if (r.ok) k.ok = Math.min(5, k.ok + 1); else { k.ok = Math.max(0, k.ok - 1); k.e = (k.e || 0) + 1; } k.t = Date.now(); c.prog.k[r.id] = k; });
    if (z.tipo === 'lec') {
      var e = m.l[z.extra] = m.l[z.extra] || {}; primera = !(c.prog.lec && c.prog.lec[z.extra]); e.c = Math.max(e.c || 0, pct);
      guardar(c);
      if (pasa) { if (primera) premio = 10; C.marcarLeccion(c.id, z.extra, { ok: ok, n: n, cards: [] }); c = C.get(z.cid); }
    } else if (z.tipo === 'des' || z.tipo === 'salto') {
      var u = m.u[z.extra] = m.u[z.extra] || {}; primera = !uHecha(c, { t: { id: z.extra } });
      if (z.tipo === 'des') u.d = Math.max(u.d || 0, pct);
      if (pasa && z.tipo === 'salto') { u.s = 1; u.d = Math.max(u.d || 0, pct); C.lecciones(c).filter(function (l) { return l.tema === z.extra && !l.hecha; }).forEach(function (l) { c.prog.lec[l.id] = { t: Date.now(), ok: ok, n: n, salto: 1 }; }); }
      guardar(c); if (pasa && primera) premio = 25;
    } else { primera = (m.f || 0) < PASA; m.f = Math.max(m.f || 0, pct); guardar(c); if (pasa && primera) premio = 60; }
    if (premio) { try { walletAdd(premio); } catch (e) {} }
    emit('estudio:ronda', { juego: 'cuaderno-examen', materia: c.id, ok: ok, n: n, gano: pasa, perfecta: ok === n });
    var mal = z.q.filter(function (it, i) { return z.res[i] && !z.res[i].ok; });
    var tit = pasa ? (z.tipo === 'fin' ? '¡Terminaste la materia!' : z.tipo === 'lec' ? '¡Lección aprobada!' : z.tipo === 'salto' ? '¡Unidad saltada!' : '¡Desafío superado!') : 'Casi: vuelve a intentarlo';
    var sg = siguiente(c), sigBtn = '';
    if (pasa) {
      if (sg.k === 'lec') sigBtn = '<button type="button" class="nwcm-btn is-w" data-nwcm="lec" data-l="' + sg.l.id + '">Seguir: Lección ' + numLec(c, sg.l) + '</button>';
      else if (sg.k === 'des') sigBtn = '<button type="button" class="nwcm-btn is-w" data-nwcm="des" data-t="' + sg.u.t.id + '">Seguir: Desafío de la unidad</button>';
      else if (sg.k === 'fin') sigBtn = '<button type="button" class="nwcm-btn is-w" data-nwcm="fin">Seguir: Examen final</button>';
    }
    var h = cab(tit, ok + ' de ' + n + ' bien · ' + pct + ' %' + (pasa ? '' : ' (hace falta ' + PASA + ' %)'), pasa ? 'cheer' : 'proud') +
      (premio ? '<div class="nwcm-chips"><b>Ganaste:</b><span class="is-cielo">◆ +' + premio + '</span></div>' : '') +
      (mal.length ? '<p class="nwcm-sub">Para repasar</p>' + mal.slice(0, 8).map(function (it) { return '<div class="nwcm-card is-err"><b>' + esc(it.t) + '</b><span>' + esc(it.ok) + '</span></div>'; }).join('') : '') +
      '<div class="nwcm-ft">' + (pasa ? sigBtn : '<button type="button" class="nwcm-btn is-w" data-nwcm="otra">Intentar de nuevo</button>') + '<button type="button" class="nwcm-btn is-gh is-w" data-nwcm="x">Volver al camino</button></div>';
    Q.fin = { tipo: z.tipo, extra: z.extra };
    OV.dataset.q = ''; ov(h); Q = z;
    pintarYa();
  }

  /* ---------------- clics ---------------- */
  function clic(e) {
    var b = e.target.closest && e.target.closest('[data-nwcm]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    var k = b.getAttribute('data-nwcm');
    if (k === 'x') { cerrar(); return; }
    if (k === 'op') { elegir(+b.getAttribute('data-i')); return; }
    if (k === 'sig') { Q.i++; Q.elegida = null; pintarQ(); return; }
    if (k === 'otra') { var f = Q && Q.fin; if (f) examen(f.tipo, f.extra); return; }
    accion(k, b);
  }
  function accion(k, b) {
    var c = C.get(C.active());
    if (k === 'lec') { leccion(b.getAttribute('data-l')); return; }
    if (k === 'lock') { toast('Primero termina lo que está marcado con «Sigue aquí».'); return; }
    if (k === 'aprende') { var lid = b.getAttribute('data-l'); cerrar(true); try { NW_CUADUI.estudiar(lid, { camino: 1 }); } catch (x) {} return; }
    if (k === 'jugar') { jugar(b.getAttribute('data-g'), b.getAttribute('data-l')); return; }
    if (k === 'comprueba') { examen('lec', b.getAttribute('data-l')); return; }
    if (k === 'des' || k === 'salto') { examen(k, b.getAttribute('data-t')); return; }
    if (k === 'fin') { examen('fin'); return; }
    if (k === 'tab') { TAB = b.getAttribute('data-t'); pintarYa(); return; }
    if (k === 'compartir') { if (window.NW_CURSOS) NW_CURSOS.publicar(C.active()); return; }
    if (k === 'etab') { ETAB = b.getAttribute('data-t'); pintarYa(); return; }
    if (k === 'est' && c) { var t = b.getAttribute('data-t'); try { NW_CJUEGOS.abrir('est', { cid: c.id, solo: R.todas(c, t).map(function (x) { return x.id; }) }); } catch (x) {} return; }
    if (k === 'esterr' && c) { try { NW_CJUEGOS.abrir('est', { cid: c.id, solo: R.cuesta(c, 12).map(function (x) { return x.id; }) }); } catch (x) {} return; }
    if (k === 'voz' && c) { var kk = cards(c)[b.getAttribute('data-k')]; if (kk) try { var u = new SpeechSynthesisUtterance(kk.f); u.lang = c.lang.f; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) {} return; }
  }
  /* los botones del camino viven en Aprender (fuera de la hoja) */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#nwc-path [data-nwcm]'); if (!b) return;
    e.preventDefault(); accion(b.getAttribute('data-nwcm'), b);
  });
  D.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.getAttribute('data-nwcm') !== 'busca') return;
    BUSCA = t.value; var q = R.norm(BUSCA), hay = false;
    [].forEach.call(D.querySelectorAll('#nwc-path .nwcm-card[data-s]'), function (el) { var ok = !q || el.getAttribute('data-s').indexOf(q) > -1; el.hidden = !ok; if (ok) hay = true; });
    var nada = D.querySelector('#nwc-path [data-nwcm-nada]'); if (nada) nada.hidden = hay;
  });

  /* práctica de una lección: cada ronda terminada con esos conceptos cuenta; al cerrar el juego vuelve la hoja */
  try {
    NW_BUS.on('estudio:ronda', function (d) {
      if (!CTX || !d || d.cuaderno !== CTX.cid || d.juego !== 'cuaderno-' + CTX.g) return;
      var c = C.get(CTX.cid); if (!c) return;
      var e = cam(c).l[CTX.l] = cam(c).l[CTX.l] || {}; e.p = e.p || {}; e.p[CTX.g] = 1; guardar(c); CTX.hecho = 1;
    });
  } catch (e) {}
  setInterval(function () {
    if (!CTX || window.__NWJ_ON) return;
    var x = CTX; CTX = null; foco();
    if (C.active() === x.cid) { leccion(x.l); if (x.hecho) toast('¡Práctica hecha!'); }
  }, 400);

  window.NW_CAMINO = { pathH: pathH, leccion: leccion, aprendido: aprendido, siguiente: siguiente, numLec: numLec, unidades: unidades, examen: examen, cerrar: cerrar,
    seguir: function () { var c = C.get(C.active()); if (!c) return; var s = siguiente(c); if (s.k === 'lec') leccion(s.l.id); else if (s.k === 'des') examen('des', s.u.t.id); else if (s.k === 'fin') examen('fin'); },
    tab: function (t) { if (t) TAB = t; return TAB; } };
})();
