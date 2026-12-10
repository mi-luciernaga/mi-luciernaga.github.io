/* Orden de la app (9/12/2026): las mismas 5 secciones en teléfono y PC, nada escondido, nada repetido.
   Aprender = Camino · Estudiar · Voces  |  Juegos  |  Mi luciérnaga  |  Arenas  |  Amigos = Amigos · Ranking
   Menú ≡ (teléfono) y abajo del menú (PC): Tienda, Mi progreso y Más (Desafíos, tu cuenta, sonido).
   Arriba de Aprender: «de qué va» la app, con 3 botones redondos (tus apuntes · corazón · recreo).
   No cambia nada adentro de los juegos: solo el orden de afuera. Todo en este archivo; si se borra, la app queda como antes. */
(function () {
  'use strict';
  var D = document, $ = function (id) { return D.getElementById(id); };
  var K_INTRO = 'a1:nw:orden:intro';
  function rj(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function wj(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function vis(e) { return !!e && !e.hidden && e.offsetParent !== null; }
  function go(n) { try { window.v34Go && window.v34Go(n); } catch (e) {} try { scrollTo(0, 0); } catch (e) {} }
  function amigos(v) { try { window.NW_AMNAV && NW_AMNAV.open(v); } catch (e) {} try { scrollTo(0, 0); } catch (e) {} }
  function navActual() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  function ff(px) { try { return window.NW_firefly ? NW_firefly(px, { cls: 'stk' }) : ''; } catch (e) { return ''; } }

  /* ---------- estilos ---------- */
  var st = D.createElement('style'); st.id = 'nwo-css';
  st.textContent = [
    /* PC: menú corto. 5 secciones, una línea, y Tienda · Mi progreso · Más */
    '@media(min-width:761px){',
    'html nav#v34-nav>[data-nav="aprender"]{order:1!important}html nav#v34-nav>[data-nav="juegos"]{order:2!important}html nav#v34-nav>[data-nav="recompensas"]{order:3!important}',
    'html nav#v34-nav>#nwarena{order:4!important}html nav#v34-nav>#nwnav{order:5!important}',
    'html nav#v34-nav>#nwshop{order:7!important}html nav#v34-nav>#nwrank{order:8!important;display:flex!important}html nav#v34-nav>[data-nav="progreso"]{order:9!important;display:flex!important}html nav#v34-nav>#nwmas{order:10!important}',
    'html body nav#v34-nav>.v34-ni.nw-hid[data-nav="aventuras"]{display:none!important}',
    'html nav#v34-nav>#nwshop{margin-top:18px!important;position:relative}html nav#v34-nav>#nwshop::before{content:"";position:absolute;left:10px;right:10px;top:-10px;height:1px;background:rgba(255,255,255,.08)}',
    /* la columna derecha («Para hoy») solo en Aprender: en el resto, más lugar */
    'html.nwo-sinrail #v34-right{display:none!important}html.nwo-sinrail .v34-app{grid-template-columns:210px minmax(0,1fr)!important}',
    '}',
    /* sin «Volver» en las pestañas principales */
    'html.nwo-raiz.nwo-raiz #bar#bar>#homeb.quit{display:none!important}',
    /* Más: solo lo que no está en otra pestaña */
    '#amigos .am-more[data-k="estudiar"],#amigos .am-more[data-k="voces"],#amigos .am-more[data-k="aventuras"]{display:none!important}',
    /* pestañas de arriba (Camino · Estudiar · Voces, Amigos · Ranking) */
    '.nwo-seg{display:flex;gap:4px;padding:4px;margin:0 0 16px;border-radius:16px;background:var(--card,#15242B);border:1px solid var(--line,#2B434D);max-width:560px}',
    '.nwo-seg button{flex:1;min-height:42px;border:0;border-radius:12px;background:transparent;color:var(--ink-2,#B1C4BC);font:800 15px/1 var(--font-display,"Bricolage Grotesque",system-ui);cursor:pointer;position:relative}',
    '.nwo-seg button[aria-selected="true"]{background:var(--ink,#EDF4F0);color:var(--bg,#0E1A1F)}',
    '.nwo-seg button:focus-visible{outline:3px solid #FFCB3D;outline-offset:2px}',
    '.nwo-seg .nwo-n{display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:6px;padding:0 5px;border-radius:9px;background:#FF6B6B;color:#fff;font-size:11px}',
    /* «de qué va»: tarjeta con 3 botones redondos */
    '.nwo-intro{position:relative;margin:0 0 18px;padding:16px 16px 14px;border-radius:24px;background:linear-gradient(150deg,#1D3540,#15242B 62%);border:1px solid var(--line,#2B434D);color:var(--ink,#EDF4F0)}',
    '.nwo-intro h2{margin:0 36px 4px 0;font:800 20px/1.15 var(--font-display,"Bricolage Grotesque",system-ui)}',
    '.nwo-intro>p{margin:0 0 14px;font-size:14.5px;line-height:1.45;color:var(--ink-2,#B1C4BC)}',
    '.nwo-intro.chica>p,.nwo-intro.chica .nwo-d{display:none}.nwo-intro.chica{padding:12px 14px}.nwo-intro.chica h2{font-size:16px;margin-bottom:10px}',
    '.nwo-tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
    '.nwo-c{display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:inherit;cursor:pointer;font-family:inherit;text-align:center}',
    '.nwo-c .nwo-o{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 38% 32%,color-mix(in srgb,var(--c) 55%,#fff 0%),color-mix(in srgb,var(--c) 70%,#0E1A1F));box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 22%,transparent),0 8px 18px rgba(0,0,0,.35);transition:transform .12s}',
    '.nwo-c:active .nwo-o{transform:scale(.93)}.nwo-c:focus-visible .nwo-o{outline:3px solid #FFCB3D;outline-offset:3px}',
    '.nwo-c .nwo-o svg{width:30px;height:30px}',
    '.nwo-c b{font:800 14.5px/1.1 var(--font-display,"Bricolage Grotesque",system-ui)}',
    '.nwo-c .nwo-d{font-size:12px;line-height:1.3;color:var(--ink-2,#B1C4BC)}',
    '.nwo-x{position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:50%;border:1px solid var(--line,#2B434D);background:transparent;color:var(--ink-2,#B1C4BC);font:800 13px/1 system-ui;cursor:pointer;display:grid;place-items:center}',
    '@media(min-width:761px){.nwo-intro{padding:20px 22px}.nwo-tres{max-width:640px}.nwo-c .nwo-o{width:72px;height:72px}}',
    /* Mi luciérnaga: la tarjeta grande solo en «Hoy»; en Armario, Colección y Logros, cabecera chica */
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77{min-height:0!important;padding:24px 18px 30px!important;overflow:hidden!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v77-stage{display:grid!important;grid-template-columns:150px minmax(0,1fr);grid-template-areas:"av nm" "av ow";align-items:center;column-gap:18px;row-gap:2px;min-height:0!important;padding:0!important;text-align:left!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v77-av{grid-area:av;justify-self:center;width:104px!important;height:104px!important;margin:6px 0!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v77-av svg{width:104px!important;height:104px!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v77-disc{width:84px!important;height:84px!important;top:10px!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v79-name{grid-area:nm;justify-content:flex-start!important;margin:0!important}html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v79-name b{font-size:26px!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .nw-owner{grid-area:ow;margin:0!important;text-align:left!important}',
    'html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v77-title,html.nwo-lchica #v34-view#v34-view .v34-banner.v77 .v79-strong{display:none!important}',
    'html.nwo-lchica .nw-ltabs{position:sticky;top:64px;z-index:5;background:var(--bg,#0E1A1F);padding-top:6px;padding-bottom:6px}',
    'html.nwo-lchica #nw-arm .nwk-try{display:none!important}',
    /* Juegos: la explicación de puntos pasa a un botón «?» */
    '.nwo-q{display:inline-grid;place-items:center;width:34px;height:34px;margin-left:10px;border-radius:50%;border:1px solid var(--line,#2B434D);background:transparent;color:var(--ink-2,#B1C4BC);font:800 15px/1 var(--font-display,"Bricolage Grotesque",system-ui);cursor:pointer;vertical-align:middle}',
    'html.nwo-qcerr .nwo-qcard{display:none!important}'
  ].join('');
  (D.head || D.documentElement).appendChild(st);

  /* ---------- íconos ---------- */
  var IC = {
    apuntes: '<svg viewBox="0 0 24 24" fill="none" stroke="#0E1A1F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3"/></svg>',
    corazon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z" fill="#0E1A1F"/></svg>',
    recreo: '<svg viewBox="0 0 24 24" fill="none" stroke="#0E1A1F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M14 5h5v5M5 5l14 14M5 14v5h5"/></svg>'
  };

  /* ---------- «de qué va» ---------- */
  function intro() {
    var v = $('v34-view'); if (!v || navActual() !== 'aprender') return;
    var ya = v.querySelector('.nwo-intro'), chica = !!rj(K_INTRO, 0);
    if (ya) return;
    var c = D.createElement('section'); c.className = 'nwo-intro' + (chica ? ' chica' : ''); c.setAttribute('aria-label', 'De qué va Mi Luciérnaga');
    c.innerHTML = '<h2>Estudia lo que quieras, jugando</h2>' +
      '<p>Sube tus apuntes (un PDF o un texto) y la app los convierte en juegos: cartas, duelos, preguntas y aventuras con <b>tu</b> contenido. Ya viene con el curso de alemán A1.</p>' +
      '<div class="nwo-tres">' +
      '<button type="button" class="nwo-c" data-o="apuntes" style="--c:#FFCB3D"><span class="nwo-o">' + IC.apuntes + '</span><b>Tus apuntes</b><span class="nwo-d">Sube un PDF y se vuelve juego</span></button>' +
      '<button type="button" class="nwo-c" data-o="corazon" style="--c:#FF85B4"><span class="nwo-o">' + IC.corazon + '</span><b>Corazón</b><span class="nwo-d">Tus amigos te regalan marcos y ropa para alentarte</span></button>' +
      '<button type="button" class="nwo-c" data-o="recreo" style="--c:#6CCBFF"><span class="nwo-o">' + IC.recreo + '</span><b>Recreo</b><span class="nwo-d">Las Arenas: pelea con tu luciérnaga</span></button>' +
      '</div>' +
      '<button type="button" class="nwo-x" data-o="chica" aria-label="' + (chica ? 'Ver la explicación' : 'Achicar la explicación') + '">' + (chica ? '?' : '–') + '</button>';
    c.addEventListener('click', function (e) {
      var b = e.target.closest('[data-o]'); if (!b) return; var o = b.dataset.o;
      if (o === 'chica') { var n = !c.classList.contains('chica'); c.classList.toggle('chica', n); wj(K_INTRO, n ? 1 : 0); b.textContent = n ? '?' : '–'; b.setAttribute('aria-label', n ? 'Ver la explicación' : 'Achicar la explicación'); return; }
      if (o === 'apuntes') { try { if (window.NW_CUADUI && NW_CUADUI.abrir) { NW_CUADUI.abrir(); return; } } catch (x) {} go('juegos'); return; }
      if (o === 'corazon') { amigos('home'); return; }
      if (o === 'recreo') { try { window.NW_ARENAS && NW_ARENAS.abrir(); } catch (x) {} }
    });
    var seg = v.querySelector(':scope > .nwo-seg');
    v.insertBefore(c, seg ? seg.nextSibling : v.firstChild);
  }

  /* ---------- pestañas de arriba ---------- */
  function seg(host, items, act, ref) {
    if (!host) return;
    var s = host.querySelector(':scope > .nwo-seg');
    if (!s) {
      s = D.createElement('div'); s.className = 'nwo-seg'; s.setAttribute('role', 'tablist');
      s.innerHTML = items.map(function (it) { return '<button type="button" role="tab" data-s="' + it[0] + '">' + it[1] + '</button>'; }).join('');
      s.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; var it = items.filter(function (x) { return x[0] === b.dataset.s; })[0]; if (it && b.getAttribute('aria-selected') !== 'true') it[2](); });
      host.insertBefore(s, ref && ref.parentNode === host ? ref : host.firstChild);
    }
    [].forEach.call(s.children, function (b) { var on = b.dataset.s === act; if (b.getAttribute('aria-selected') !== String(on)) b.setAttribute('aria-selected', String(on)); });
  }
  var APR = [['camino', 'Camino', function () { go('aprender'); }], ['estudiar', 'Estudiar', function () { go('estudiar'); }], ['voces', 'Voces', function () { go('voces'); }]];
  var AMI = [['home', 'Amigos', function () { amigos('home'); }], ['rank', 'Ranking', function () { amigos('rank'); }]];

  /* ---------- Juegos: «Cómo ganas puntos» → botón «?» ---------- */
  function juegosQ() {
    var v = $('v34-view'); if (!v || navActual() !== 'juegos') return;
    /* 10/12: si ya está armado no se vuelve a buscar (antes leía el texto de todos los recuadros cada 350 ms) */
    var h0 = v.querySelector('h1'); if (h0 && h0.querySelector('.nwo-q') && v.querySelector('.nwo-qcard')) return;
    var card = [].filter.call(v.querySelectorAll('div,section,details'), function (e) { return !e.classList.contains('nwo-qcard') && e.children.length < 6 && /^\s*◆?\s*Cómo gan(?:á|a)s puntos/.test(e.innerText || '') && (e.innerText || '').length < 400; }).pop();
    if (card) card.classList.add('nwo-qcard');
    var h = v.querySelector('h1'); if (!h || h.querySelector('.nwo-q') || !v.querySelector('.nwo-qcard')) return;
    D.documentElement.classList.add('nwo-qcerr');
    var q = D.createElement('button'); q.type = 'button'; q.className = 'nwo-q'; q.textContent = '?'; q.setAttribute('aria-label', 'Cómo ganas puntos'); q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', function () { var on = D.documentElement.classList.toggle('nwo-qcerr'); q.setAttribute('aria-expanded', String(!on)); });
    h.appendChild(q);
  }

  /* ---------- cada momento: qué pestaña, qué mostrar ---------- */
  function tick() {
    try {
      var html = D.documentElement, hub = $('hub'), am = $('amigos'), es = $('estudiar'), vo = $('voces'), ar = $('arenas');
      var n = navActual(), enHub = vis(hub), enAm = vis(am), enAr = ar && !ar.hidden;
      var amv = enAm && window.NW_AMNAV ? NW_AMNAV.v() : '', amd = enAm && window.NW_AMNAV ? NW_AMNAV.d() : 0;
      /* raíz: no hay «Volver» */
      var raiz = (enHub && /^(aprender|juegos|recompensas)$/.test(n)) || (enAm && amd === 0 && (amv === 'home' || amv === 'rank' || amv === 'shop' || amv === 'mas')) || enAr || vis(es) || vis(vo) || vis($('progreso'));
      html.classList.toggle('nwo-raiz', !!raiz);
      html.classList.toggle('nwo-sinrail', !(enHub && n === 'aprender'));
      /* Aprender: Camino · Estudiar · Voces */
      /* 10/12 (orden nuevo): sin curso de alemán no hay Camino · Estudiar · Voces ni la tarjeta «de qué va» */
      var a1 = !html.classList.contains('nw-sin-a1');
      if (a1 && enHub && n === 'aprender') { seg($('v34-view'), APR, 'camino'); intro(); }
      if (a1 && vis(es)) seg(es, APR, 'estudiar');
      if (a1 && vis(vo)) seg(vo, APR, 'voces');
      if (vis(es) || vis(vo)) { var ap = D.querySelector('#v34-nav [data-nav="aprender"]'); if (ap && !ap.classList.contains('on')) { [].forEach.call(D.querySelectorAll('#v34-nav .v34-ni.on'), function (x) { x.classList.remove('on'); }); ap.classList.add('on'); } }
      /* Amigos · Ranking */
      if (enAm && amd === 0 && (amv === 'home' || amv === 'rank')) {
        /* 10/12: el Ranking tiene su propia entrada en el menú; Amigos ya no lleva pestañas */
        var sg = am.querySelector('.nwo-seg'); if (sg) sg.remove();
        if (amv === 'rank') { var a2 = $('nwrank') || $('nwnav'); if (a2 && !a2.classList.contains('on')) { [].forEach.call(D.querySelectorAll('#v34-nav .v34-ni.on'), function (x) { x.classList.remove('on'); }); a2.classList.add('on'); } }
      }
      /* Mi luciérnaga: cabecera chica fuera de «Hoy» */
      var chica = false;
      if (enHub && n === 'recompensas') { var sel = [].filter.call(D.querySelectorAll('.nw-ltabs [data-ltab][aria-selected="true"]'), vis)[0]; chica = !!sel && sel.dataset.ltab !== 'hoy'; }
      html.classList.toggle('nwo-lchica', chica);
      juegosQ();
    } catch (e) {}
  }
  setInterval(tick, 350);
  /* 10/12: al cambiar de sección se acomoda en el mismo cuadro (antes, la columna derecha aparecía un instante después y la página «titilaba») */
  (function () { var g = window.v34Go; if (typeof g === 'function' && !g.__nwo) { window.v34Go = function () { entra(); var r = g.apply(this, arguments); try { tick(); } catch (e) {} return r; }; window.v34Go.__nwo = 1; } })();
  function entra() { var h = D.documentElement; h.classList.add('nw-entra'); clearTimeout(window.__nwEntra); window.__nwEntra = setTimeout(function () { h.classList.remove('nw-entra'); }, 170); }
  D.addEventListener('click', function (e) {
    /* 10/12: al tocar una sección del menú, la pantalla se muestra recién armada (sin el «titileo» de los módulos acomodándola) */
    try { var b = e.target.closest && e.target.closest('#v34-nav .v34-ni, nav [data-nav]'); if (b && !b.classList.contains('on') && b.getAttribute('aria-current') !== 'page') entra(); } catch (x) {}
    setTimeout(tick, 30); setTimeout(tick, 200);
  }, true);
  window.NW_ORDEN = { tick: tick, intro: function (on) { wj(K_INTRO, on ? 0 : 1); var c = D.querySelector('.nwo-intro'); if (c) c.remove(); tick(); } };
})();
