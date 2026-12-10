/* Mi Luciérnaga · Etapa D3 · Aventuras con tu cuaderno.  window.NW_AVENT
   - Sin IA: 8 mundos escritos a mano (plantillas). Cada tema del cuaderno es un lugar del mapa; cada misión mezcla preguntas del tema
     con una historia corta. Al final, el desafío del guardián mezcla todos los temas (+40 ◆ una sola vez y una lámina).
   - Funciona sin internet, es gratis, para todas las edades y sin gastar cuota.
   - El avance va en c.prog.av = {m: mundo, h: {tema: 1}, g: guardián vencido} (viaja con el cuaderno; sin cambios de reglas). */
(function () {
  'use strict';
  var CJ = window.NW_CJUEGOS, C = window.NW_CUAD, R = window.NW_RITMO;
  if (!CJ || !CJ.h || !C || !R || window.NW_AVENT) return;
  var X = CJ.h, D = document, esc = X.esc, I = X.I;
  function J() { return X.J(); }
  function cuad() { return C.get(J().cid); }
  function lng(c) { return (c && c.lang) || { f: 'es', b: 'es' }; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function may(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function t(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  /* ---------- los mundos (plantillas escritas a mano) ---------- */
  var M = [
    { id: 'faroles', n: 'El pueblo de los faroles', s1: '#1B1440', s2: '#3A2A5A', luz: '#FFCB3D', ay: 'un farolero', obj: 'un farol', deco: 'casas',
      intro: 'El pueblo se quedó a oscuras. Cada tema que repasas vuelve a encender un barrio.',
      L: ['La entrada del pueblo', 'La plaza del reloj', 'El taller del farolero', 'El puente de piedra', 'La fábrica sin luz', 'El mercado nocturno'],
      g: 'El guardián de la torre', gi: 'En lo alto de la torre espera {g}. Solo deja pasar a quien se acuerda de todo el pueblo.', win: '¡Se prendieron las luces de {l}!' },
    { id: 'bosque', n: 'El bosque que susurra', s1: '#0C2A22', s2: '#1E4A3A', luz: '#5AD594', ay: 'una ardilla curiosa', obj: 'un hongo de luz', deco: 'arboles',
      intro: 'Los árboles cuentan secretos, pero solo a quien los escucha. Cada tema es un rincón del bosque.',
      L: ['El claro de los hongos', 'El arroyo cantor', 'El roble anciano', 'La cueva de las raíces', 'El puente de lianas', 'La laguna escondida'],
      g: 'El búho del bosque', gi: '{g} mira desde la rama más alta: «¿Te acuerdas de todo lo que te contaron los árboles?».', win: 'El bosque de {l} vuelve a susurrar.' },
    { id: 'mar', n: 'La isla de las mareas', s1: '#0A1E3A', s2: '#1E4A7A', luz: '#6CCBFF', ay: 'un cangrejo charlatán', obj: 'un caracol brillante', deco: 'olas',
      intro: 'La marea se llevó los caminos de la isla. Cada respuesta los hace aparecer de nuevo.',
      L: ['El muelle', 'La playa de caracoles', 'El faro viejo', 'La cueva del eco', 'El barco hundido', 'El arrecife'],
      g: 'La tortuga sabia', gi: '{g} sale del agua despacito: «Antes de dejarte ver la cima, cuéntame lo que aprendiste».', win: 'La marea bajó y apareció el camino de {l}.' },
    { id: 'nubes', n: 'El castillo en las nubes', s1: '#2A2A6E', s2: '#7A5AAA', luz: '#FF85B4', ay: 'un pájaro del viento', obj: 'una nube dormida', deco: 'nubes',
      intro: 'El castillo flota tan alto que solo se llega saltando de nube en nube. Cada tema es un escalón.',
      L: ['La escalera de nubes', 'El jardín flotante', 'La sala de los vientos', 'La biblioteca del cielo', 'El puente de arcoíris', 'La torre de la brújula'],
      g: 'La reina de los vientos', gi: '{g} te espera en el salón del trono: «Muéstrame que las nubes no te marearon».', win: 'Las nubes de {l} quedaron firmes como piedra.' },
    { id: 'relojes', n: 'La ciudad de los relojes', s1: '#2A1A10', s2: '#5A3A24', luz: '#FFB86A', ay: 'un engranaje parlante', obj: 'un engranaje', deco: 'engranajes',
      intro: 'Debajo de la tierra hay una ciudad donde todos los relojes se pararon. Cada tema los pone en marcha.',
      L: ['La estación de engranajes', 'El túnel de cristal', 'El taller del relojero', 'La plaza de las campanas', 'El laberinto de péndulos', 'La fuente del tiempo'],
      g: 'El relojero mayor', gi: '{g} ajusta su lupa: «Un buen reloj no olvida ningún segundo. ¿Y tú?».', win: 'Tic, tac: los relojes de {l} volvieron a andar.' },
    { id: 'desierto', n: 'El desierto de las estrellas', s1: '#120A2A', s2: '#6A3A3A', luz: '#FFE07A', ay: 'un camello curioso', obj: 'una estrella caída', deco: 'dunas',
      intro: 'Las estrellas del desierto se cayeron a la arena. Cada tema devuelve algunas al cielo.',
      L: ['El oasis', 'Las dunas cantoras', 'El campamento', 'El templo de arena', 'El cañón rojo', 'El observatorio'],
      g: 'La esfinge de la noche', gi: '{g} abre un ojo: «Responde mis preguntas y te abro la puerta de las estrellas».', win: 'Las estrellas de {l} volvieron al cielo.' },
    { id: 'puerto', n: 'El puerto de los barcos de papel', s1: '#14263A', s2: '#3A5A6E', luz: '#F4EBD8', ay: 'una gaviota de papel', obj: 'un barquito de papel', deco: 'barcos',
      intro: 'En este puerto todo es de papel, y cada respuesta es un pliegue que lo hace más fuerte.',
      L: ['El muelle de papel', 'La tienda de mapas', 'El barco del capitán', 'La isla de los libros', 'El remolino', 'La bahía de las cartas'],
      g: 'El capitán de papel', gi: '{g} despliega su mapa: «Solo navega conmigo quien conoce todas las islas».', win: 'Los barquitos de {l} ya pueden navegar.' },
    { id: 'montana', n: 'La montaña del eco', s1: '#14243A', s2: '#4A6A8A', luz: '#B79BFF', ay: 'una cabra montañesa', obj: 'un cristal', deco: 'picos',
      intro: 'En esta montaña, todo lo que dices vuelve como un eco. Cada tema te acerca a la cumbre.',
      L: ['El pie de la montaña', 'El puente colgante', 'El refugio', 'El lago helado', 'La cueva de cristales', 'El paso del viento'],
      g: 'El yeti del eco', gi: '{g} se asoma en la cumbre: «Si de verdad sabes, el eco te lo va a repetir».', win: 'El eco de {l} repite tus respuestas.' }
  ];
  var BEATS = [
    'En {l}, {ay} te frena: «Para seguir, responde esto».',
    'Tu luciérnaga ilumina {obj} en {l} y aparece una pregunta.',
    'Alguien de {l} necesita ayuda con esto. ¿Le das una mano?',
    'Para despertar {obj}, hace falta la respuesta correcta.',
    'Un cartel de {l} se borró con el tiempo. ¿Qué decía?',
    'Antes de dejarte pasar, {ay} quiere saber si te acuerdas de esto.',
    'Un susurro recorre {l}: alguien hace una pregunta en voz baja.',
    'Falta una pieza para seguir el camino. ¿Cuál es?'
  ];
  var MP = {}; M.forEach(function (m, i) { m.i = i; MP[m.id] = m; });
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function av(c) { c.prog = c.prog || { lec: {}, k: {} }; var a = c.prog.av || (c.prog.av = {}); if (!a.m || !MP[a.m]) a.m = M[hash(c.id + (c.creado || '')) % M.length].id; a.h = a.h || {}; return a; }
  function lugares(c) {
    var a = av(c), m = MP[a.m], temas = (c.temas || []).filter(function (tm) { return R.todas(c, tm.id).length >= 2 || (tm.preguntas || []).length >= 2; }).slice(0, 6);
    return temas.map(function (tm, i) { return { id: tm.id, tema: tm.n, n: m.L[i % m.L.length], hecho: !!a.h[tm.id] }; });
  }

  /* ---------- mapa ---------- */
  var POS = [[22, 88], [76, 72], [28, 54], [72, 38], [30, 22], [70, 10]];
  function iniMapa(o) {
    var c = X.nuevaRonda('ave'); if (!c) return;
    var ls = lugares(c), r = J().r;
    if (!ls.length || R.todas(c).length < 3) return X.aviso('Para las Aventuras tu cuaderno necesita al menos un tema con 3 tarjetas (o preguntas).');
    J().v = 'ave'; r.modo = 'mapa'; r.ls = ls;
    var hoy = ls.map(function (l) { return !l.hecho; }).indexOf(true);
    r.sel = o && o.sel != null ? o.sel : hoy < 0 ? ls.length : hoy;
    X.render();
  }
  function abierto(r, i) { if (i >= r.ls.length) return r.ls.every(function (l) { return l.hecho; }); return i === 0 || r.ls[i - 1].hecho || r.ls[i].hecho; }
  function deco(m) {
    var d = '';
    if (m.deco === 'casas') d = '<g fill="#0E0A20" opacity=".8"><path d="M0 100V88l8-6 8 6v-4l7-5 7 5v16z"/><path d="M78 100V86l7-5 7 5v-3l8-6 8 6v17z"/></g>';
    else if (m.deco === 'arboles') d = '<g fill="#08201A" opacity=".85"><path d="M4 100l6-20 6 20zM12 100l5-14 5 14zM84 100l6-22 6 22zM92 100l5-15 5 15z"/></g>';
    else if (m.deco === 'olas') d = '<path d="M0 94q6-3 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0 12 0V100H0z" fill="#0A2A4A" opacity=".8"/>';
    else if (m.deco === 'nubes') d = '<g fill="#fff" opacity=".18"><ellipse cx="12" cy="92" rx="16" ry="6"/><ellipse cx="86" cy="96" rx="20" ry="6"/><ellipse cx="60" cy="6" rx="14" ry="4"/></g>';
    else if (m.deco === 'engranajes') d = '<g fill="none" stroke="#FFB86A" stroke-width="1.6" opacity=".25"><circle cx="8" cy="92" r="9" stroke-dasharray="3 2"/><circle cx="92" cy="12" r="7" stroke-dasharray="3 2"/></g>';
    else if (m.deco === 'dunas') d = '<path d="M0 96q20-8 40 0t40-2 20 2V100H0z" fill="#4A2A2A" opacity=".8"/>';
    else if (m.deco === 'barcos') d = '<g fill="#F4EBD8" opacity=".3"><path d="M6 94h12l-3 4H9z M12 94V86l5 8z"/><path d="M80 96h14l-3 4h-8z M87 96V87l6 9z"/></g>';
    else d = '<path d="M0 100L14 80L26 92L40 72L56 96L70 78L86 94L100 76V100z" fill="#0A1626" opacity=".8"/>';
    return d;
  }
  function vMapa(r, c) {
    var a = av(c), m = MP[a.m], n = r.ls.length, sel = r.sel, todos = r.ls.every(function (l) { return l.hecho; });
    var pts = r.ls.map(function (l, i) { return POS[i]; }); pts.push([50, 6]);
    var h = '<div class="nwj-top"><button type="button" class="nwj-ib" data-nwj="salir" data-nw-close aria-label="Salir">' + I.x + '</button><span class="nwa-tt">Aventuras · ' + esc(c.n) + '</span></div><div class="nwj-sc">';
    h += '<h2 class="nwj-h">' + esc(m.n) + '</h2><p class="nwj-mute nwa-in">' + esc(m.intro) + '</p>';
    h += '<div class="nwa-map" style="--s1:' + m.s1 + ';--s2:' + m.s2 + ';--lz:' + m.luz + '"><svg class="nwa-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      [[8, 6], [20, 18], [88, 22], [94, 50], [6, 44], [60, 30], [40, 66], [92, 80]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".5" fill="#fff" opacity=".6"/>'; }).join('') + deco(m) +
      '<polyline points="' + pts.map(function (p) { return p[0] + ',' + (p[1] + 4); }).join(' ') + '" fill="none" stroke="' + m.luz + '" stroke-width="1.2" stroke-dasharray=".4 3" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".75"/></svg>';
    r.ls.forEach(function (l, i) {
      var p = POS[i], ok = abierto(r, i), cls = l.hecho ? 'is-done' : ok ? 'is-now' : 'is-lock';
      h += '<button type="button" class="nwa-node ' + cls + (sel === i ? ' is-sel' : '') + '" style="left:' + p[0] + '%;top:' + p[1] + '%" data-nwj="a-sel" data-i="' + i + '" aria-label="' + esc(l.n) + (l.hecho ? ', cumplida' : ok ? '' : ', cerrada') + '"><span class="nwa-dot">' + (l.hecho ? '✓' : ok ? '★' : i + 1) + '</span><span class="nwa-lb">' + esc(l.n) + '</span></button>';
    });
    h += '<button type="button" class="nwa-node is-boss' + (todos ? ' is-now' : ' is-lock') + (a.g ? ' is-done' : '') + (sel === n ? ' is-sel' : '') + '" style="left:50%;top:6%" data-nwj="a-sel" data-i="' + n + '" aria-label="' + esc(m.g) + (todos ? '' : ', se abre al terminar todos los lugares') + '"><span class="nwa-dot">♛</span><span class="nwa-lb">' + esc(m.g) + '</span></button>';
    var me = sel <= n ? (sel === n ? [50, 6] : POS[sel]) : POS[0];
    h += '<span class="nwa-me" style="left:' + me[0] + '%;top:' + me[1] + '%">' + X.ff('happy') + '</span></div>';
    var es = sel === n, l = r.ls[sel], ok = es ? todos : abierto(r, sel);
    h += '<div class="nwa-card"><span><b>' + esc(es ? m.g : l.n) + '</b><small>' + esc(es ? 'Desafío final: mezcla todos los temas · ' + (a.g ? 'ya lo venciste' : '+40 ◆ y una lámina') : 'Tema: ' + l.tema + (l.hecho ? ' · cumplida' : '')) + (ok ? '' : ' · se abre al terminar ' + (es ? 'todos los lugares' : 'el anterior')) + '</small></span>' +
      '<button type="button" class="nwj-btn nwa-go" data-nwj="a-jugar"' + (ok ? '' : ' disabled') + '>' + (es ? 'Desafiar' : l.hecho ? 'Repetir' : 'Jugar') + '</button></div>';
    h += '<button type="button" class="nwj-sm nwa-mundo" data-nwj="a-mundo">Cambiar de mundo</button><p class="nwj-mute">El mundo y la luciérnaga son los de siempre; las misiones salen de tu cuaderno. Las historias están escritas a mano: no usan IA ni internet.</p></div>';
    return h;
  }

  /* ---------- misión ---------- */
  function preguntas(c, tema, n, nop, pa, L) {
    var ks = R.elegir(c, n, tema ? { tema: tema } : null), Q = [];
    ks.forEach(function (k, i) {
      var inv = L >= 3 && i % 2 === 1, lado = inv ? 'f' : 'b', a = k[lado], vis = {}, op = [a]; vis[R.norm(a)] = 1;
      R.distractores(c, k, nop + 3, pa, lado).forEach(function (d) { if (op.length < nop && !vis[R.norm(d)]) { vis[R.norm(d)] = 1; op.push(d); } });
      Q.push({ k: k, q: inv ? '¿Qué concepto es «' + k.b + '»?' : '¿Qué significa «' + k.f + '»?', op: R.mezclar(op), a: a, lado: lado, fuera: {}, int: 0 });
    });
    (c.temas || []).forEach(function (tm) {
      if (tema && tm.id !== tema) return;
      (tm.preguntas || []).forEach(function (pq, i) { if (Q.length < n + 1 && pq.q && pq.a && Math.random() < .5) {
        var vis = {}, op = [pq.a]; vis[R.norm(pq.a)] = 1;
        R.distractores(c, { id: '', b: pq.a, f: pq.q, tema: tm.id }, nop + 2, pa, 'b').forEach(function (d) { if (op.length < nop && !vis[R.norm(d)]) { vis[R.norm(d)] = 1; op.push(d); } });
        if (op.length >= 2) Q.splice(rnd(Q.length + 1), 0, { k: { id: 'q:' + tm.id + ':' + i, f: pq.q, b: pq.a }, q: pq.q, op: R.mezclar(op), a: pq.a, lado: 'b', fuera: {}, int: 0 });
      } });
    });
    return Q.filter(function (x) { return x.op.length >= 2; }).slice(0, n);
  }
  function iniMision(i) {
    var c = cuad(), r0 = J().r, ls = r0.ls, a = av(c), m = MP[a.m], boss = i >= ls.length;
    var nc = X.nuevaRonda('ave'); if (!nc) return;
    var p = J().p, L = p.lv, nop = L <= 2 ? 3 : 4, n = boss ? 7 : L <= 1 ? 3 : L <= 2 ? 4 : 5;
    var Q = preguntas(c, boss ? null : ls[i].id, n, nop, p.pa, L);
    if (Q.length < 2) return X.aviso('Este tema tiene pocas tarjetas para una misión. Suma algunas más.');
    var beats = R.mezclar(BEATS.slice());
    Q.forEach(function (x, j) { x.b = t(beats[j % beats.length], { l: boss ? 'la torre final' : ls[i].n, ay: m.ay, obj: m.obj }); });
    var r = J().r; J().v = 'ave'; r.modo = 'mision'; r.ls = ls; r.sel = i; r.boss = boss; r.q = Q; r.de = Q.length; r.lugar = boss ? m.g : ls[i].n; r.mundo = m.id;
    X.decir(boss ? m.g : r.lugar, boss ? t(m.gi, { g: m.g }) : 'Misión ' + (i + 1) + ' de ' + ls.length + ' · ' + ls[i].tema, 'happy');
    X.render();
  }
  function escena(r, m) {
    var n = r.de, on = r.q.filter(function (x) { return x.hecha; }).length, w = 340, h = '<svg class="nwa-esc" viewBox="0 0 ' + w + ' 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="nwa-eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m.s1 + '"/><stop offset="1" stop-color="' + m.s2 + '"/></linearGradient><radialGradient id="nwa-gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + m.luz + '"/><stop offset="1" stop-color="' + m.luz + '" stop-opacity="0"/></radialGradient></defs><rect width="' + w + '" height="130" fill="url(#nwa-eg)"/>';
    h += [[20, 14], [60, 30], [120, 10], [200, 24], [260, 12], [310, 34], [160, 40]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#fff" opacity=".6"/>'; }).join('');
    h += '<path d="M0 104q40-14 85-4t85-2 85 4 85-6V130H0z" fill="#000" opacity=".35"/>';
    for (var i = 0; i < n; i++) {
      var x = 30 + i * ((w - 60) / Math.max(1, n - 1)), y = 84 - (i % 2) * 14, lit = i < on;
      h += '<path d="M' + x + ' ' + (y + 6) + 'V104" stroke="#000" stroke-opacity=".4" stroke-width="2"/>' + (lit ? '<circle cx="' + x + '" cy="' + y + '" r="18" fill="url(#nwa-gl)" opacity=".8"/>' : '') + '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + (lit ? m.luz : '#3A4048') + '" stroke="#000" stroke-opacity=".3"/>';
    }
    return h + '</svg>';
  }
  function vMision(r, c) {
    var m = MP[r.mundo] || M[0], x = r.q[r.i], lg = lng(c); if (!x) return '';
    var h = X.topJ(r.q.filter(function (y) { return y.hecha; }).length, r.de) + '<div class="nwj-sc"><span class="nwa-tt2" style="color:' + m.luz + '">Aventura · ' + esc(c.n) + ' · ' + (r.boss ? 'Desafío final' : 'Misión ' + (r.sel + 1) + ' de ' + r.ls.length) + '</span>';
    h += '<div class="nwa-scn">' + escena(r, m) + '<span class="nwa-scff">' + X.ff(x.hecha ? 'cheer' : 'happy') + '</span></div>';
    h += '<div class="nwa-story"><b>' + esc(r.lugar) + '</b><p>' + esc(x.b) + '</p><strong lang="' + (x.lado === 'f' ? lg.b : lg.f) + '">' + esc(x.q) + '</strong></div>';
    h += '<div class="nwj-ops n' + (x.op.length >= 4 ? 4 : 2) + '">' + x.op.map(function (o, i) {
      var st = x.hecha && o === x.a ? 'is-ok' : x.fuera[i] ? 'is-no' : '';
      return '<button type="button" class="nwj-op ' + st + '" data-nwj="a-op" data-i="' + i + '"' + (x.hecha || x.fuera[i] ? ' disabled' : '') + ' lang="' + (x.lado === 'f' ? lg.f : lg.b) + '">' + esc(o) + '</button>';
    }).join('') + '</div>' + X.msgJ() + '</div><div class="nwj-ft">';
    h += x.hecha ? '<button type="button" class="nwj-btn" data-nwj="a-sig" autofocus>' + (r.i + 1 >= r.de ? (r.boss ? 'Ver si lo vencí' : 'Terminar la misión') : 'Seguir la historia') + '</button>' : '<button type="button" class="nwj-btn nwj-alt" data-nwj="a-mapa">Volver al mapa</button>';
    return h + '</div>';
  }
  function opMision(i) {
    var r = J().r, x = r.q[r.i]; if (!x || x.hecha || x.fuera[i]) return;
    var bien = x.op[i] === x.a, primera = !x.int; x.int++;
    if (bien) { x.hecha = 1; X.responder(x.k, primera, true); X.decir(primera ? ['¡Eso!', '¡Muy bien!', '¡Brillas!'][r.i % 3] : '¡Ahora sí!', primera ? 'Se prendió una luz más.' : 'La luz se prendió igual. La guardo para tu repaso.', primera ? 'cheer' : 'proud'); }
    else { x.fuera[i] = 1; J().r.err++; X.responder(x.k, false); X.decir('Tu luciérnaga lo intenta de nuevo', 'Esa no era. Prueba con otra.', 'frustrated'); }
    X.render();
  }
  function alTerminar(f) {
    var r = J().r, c = cuad(); if (!c || r.modo !== 'mision') return;
    var a = av(c), m = MP[a.m]; f.av = { boss: r.boss, lugar: r.lugar, sel: r.sel, mundo: m.id, gano: f.gano, extra: 0, lam: null, sig: null };
    if (f.gano) {
      if (r.boss) {
        if (!a.g) { a.g = Date.now(); f.av.extra = 40; try { if (typeof window.walletAdd === 'function') window.walletAdd(40, 'Venciste al guardián de tu aventura'); } catch (e) {}
          if (window.NW_LAM) f.av.lam = NW_LAM.ganar(c.id); }
      } else { a.h[r.ls[r.sel].id] = Date.now(); r.ls[r.sel].hecho = true; }
      var nx = r.ls.map(function (l) { return !l.hecho; }).indexOf(true); f.av.sig = r.boss ? null : nx >= 0 ? nx : (a.g ? null : r.ls.length);
    }
    a.t = Date.now(); try { C.guardar(c); } catch (e) {}
    X.emit('aventura:mision', { cuaderno: c.id, boss: r.boss, gano: f.gano });
  }
  function fin(f) {
    var a = f.av; if (!a) return {};
    var m = MP[a.mundo] || M[0], l = a.lugar;
    if (!a.gano) return { t: '¡Casi!', s: 'Con 6 de cada 10 a la primera, la misión queda cumplida.', ft: '<button type="button" class="nwj-btn" data-nwj="a-rep">Intentar de nuevo</button>', otra: 'Volver al mapa', sinRep: true };
    if (a.boss) return { t: '¡Venciste ' + m.g.replace(/^El /, 'al ').replace(/^La /, 'a la ') + '!', s: a.extra ? 'Te llevas +40 ◆' + (a.lam && window.NW_LAM ? ' y la lámina «' + NW_LAM.nombre(a.lam) + '»' : '') + '.' : 'Ya lo habías vencido: igual fue un gran repaso.',
      arte: a.lam && window.NW_LAM ? '<span class="nw3-lamfin">' + NW_LAM.svg(a.lam, 'nw3-lamb') + '</span>' : null, top: '<p class="nwj-mute">Completaste ' + esc(m.n) + '. Puedes cambiar de mundo y jugarlo con otra historia.</p>', otra: 'Volver al mapa', sinRep: true };
    return { t: '¡Misión cumplida!', s: t(m.win, { l: l }), ft: a.sig != null ? '<button type="button" class="nwj-btn" data-nwj="a-next" data-i="' + a.sig + '">' + (a.sig >= (J().r.ls || []).length ? 'Ir al desafío final' : 'Siguiente misión') + '</button>' : '', otra: 'Volver al mapa', sinRep: true };
  }
  function v() { var r = J().r, c = cuad(); if (!c || !r) return ''; return r.modo === 'mapa' ? vMapa(r, c) : vMision(r, c); }
  function clic(a, b) {
    var r = J().r, c = cuad();
    switch (a) {
      case 'a-sel': r.sel = +b.dataset.i; X.render(); return;
      case 'a-jugar': if (r.sel >= r.ls.length ? r.ls.every(function (l) { return l.hecho; }) : abierto(r, r.sel)) iniMision(r.sel); return;
      case 'a-op': opMision(+b.dataset.i); return;
      case 'a-sig': r.i++; if (r.i >= r.de) X.terminar(); else { X.decir(r.lugar, 'La historia sigue…', 'happy'); X.render(); } return;
      case 'a-mapa': iniMapa({ sel: r.sel }); return;
      case 'a-mundo': var aa = av(c); aa.m = M[(MP[aa.m].i + 1) % M.length].id; try { C.guardar(c); } catch (e) {} iniMapa({ sel: r.sel }); return;
      case 'a-rep': var s0 = J().fin && J().fin.av ? J().fin.av.sel : 0; iniMapa({ sel: s0 }); iniMision(s0); return;
      case 'a-next': var nx = +b.dataset.i; iniMapa({ sel: nx }); iniMision(nx); return;
    }
  }
  CJ.ext('ave', { ini: function (o) { if (window.NW_LAM) iniMapa(o); else CJ.cargar('js/laminas.js').then(function () { iniMapa(o); }, function () { iniMapa(o); }); },
    otra: function (j) { return { sel: j.fin && j.fin.av ? (j.fin.av.sig != null ? j.fin.av.sig : j.fin.av.sel) : 0 }; },
    v: v, clic: clic, alTerminar: alTerminar, fin: fin });
  window.NW_AVENT = { M: M, BEATS: BEATS, lugares: lugares };
})();
