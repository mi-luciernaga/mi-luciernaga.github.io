/* Mi Luciérnaga · Etapa G · Entrada a las Arenas (entrega 2).
   - Pestaña propia «Arenas» en el menú (teléfono: Aprender · Juegos · Mi luciérnaga · Arenas · Amigos; «Más» pasa al botón ≡ de arriba.
     PC: debajo de Juegos).
   - Las Arenas (arenas/index.html) viven en un iframe dentro de la sección <main id="arenas">; en los duelos y en El Canto
     ocupan toda la pantalla.
   - Puente de mensajes: el iframe pide datos y arte (js/arenas-datos.js y js/arenas-arte.js, que se descargan recién al entrar). */
(function () {
  'use strict';
  var D = document, H = D.documentElement, BOX = null, IF = null, CARGA = null, MOV = matchMedia('(max-width:760px)');
  function $(id) { return D.getElementById(id); }
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  var VER = 'g104';  /* subir este número en cada entrega: así el navegador no usa archivos viejos guardados */
  function cargar(src) {
    src += (src.indexOf('?') < 0 ? '?' : '&') + 'v=' + VER;
    return new Promise(function (ok, no) { var s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('carga ' + src)); }; D.head.appendChild(s); });
  }
  function listo() {
    if (!CARGA) CARGA = Promise.all([window.NW_ARENA_ART ? 0 : cargar('js/arenas-arte.js'), window.NW_ARENA ? 0 : cargar('js/arenas-datos.js'), window.NW_TORNEO ? 0 : cargar('js/torneo-datos.js')]).catch(function (e) { CARGA = null; throw e; });
    return CARGA;
  }
  function visto() { try { return !!(JSON.parse(localStorage.getItem('a1:nw:arena') || '{}') || {}).visto; } catch (e) { return false; } }

  /* ---------- sección y ventana ---------- */
  function seccion() {
    if ($('arenas')) return $('arenas');
    var m = D.createElement('main'); m.id = 'arenas'; m.hidden = true; m.setAttribute('aria-label', 'Arenas');
    m.innerHTML = '<div id="nwa-box"><button type="button" class="nwa-x" data-nw-close aria-label="Salir de la batalla" tabindex="-1"></button><iframe id="nwa-if" title="Arenas" allow="vibrate; autoplay"></iframe></div>';
    var hub = $('hub'); if (hub && hub.parentNode) hub.parentNode.insertBefore(m, hub.nextSibling); else (D.querySelector('.v34-center') || D.body).appendChild(m);
    BOX = $('nwa-box'); IF = $('nwa-if');
    BOX.querySelector('[data-nw-close]').addEventListener('click', function () { a('nw-arenas-atras'); });
    try { if (typeof SCR !== 'undefined' && SCR.indexOf('arenas') < 0) SCR.push('arenas'); } catch (e) {}
    try { if (typeof RENDER !== 'undefined') RENDER.arenas = entrar; } catch (e) {}
    try { if (typeof LEAVE !== 'undefined') LEAVE.arenas = function () { full(false); mundo(false); a({ nwa: 'pausa' }); }; } catch (e) {}
    return m;
  }
  function a(msg) { try { if (IF && IF.contentWindow) IF.contentWindow.postMessage(msg, '*'); } catch (e) {} }
  function medir() {
    if (!BOX || BOX.classList.contains('full') || BOX.classList.contains('mundo') || $('arenas').hidden) return;
    var r = BOX.getBoundingClientRect(), nv = $('v34-nav'), nb = 0;
    if (MOV.matches && nv) { var q = nv.getBoundingClientRect(); if (q.top > innerHeight / 2) nb = innerHeight - q.top; }
    BOX.style.height = Math.max(460, Math.round(innerHeight - Math.max(0, r.top + (window.scrollY || 0) - (window.scrollY || 0)) - nb - (MOV.matches ? 6 : 18))) + 'px';
  }
  function entrar() {
    seccion(); marcar(true); mundo(true);
    if (!IF.getAttribute('src')) IF.setAttribute('src', 'arenas/index.html?emb=1&v=' + VER);
    else a({ nwa: 'vuelve' });
    requestAnimationFrame(medir); setTimeout(medir, 120);
    listo().catch(function () {});
  }
  /* g104 · DOS MUNDOS (pedido de Pablo 20/12): las Arenas ocupan toda la página, sin los menús de estudio. «Estudiar» vuelve a donde estabas. */
  var DESDE = 'aprender', K_M = 'nw:mundo';
  function mundo(on) {
    if (!BOX) return; BOX.classList.toggle('mundo', !!on); D.body.classList.toggle('nwa-mundo', !!on);
    if (on) { BOX.style.height = ''; BOX.setAttribute('data-nw-ov', '1'); } else BOX.removeAttribute('data-nw-ov');
    D.body.classList.toggle('nwa-lock', !!on || BOX.classList.contains('full'));
    try { if (on) sessionStorage.setItem(K_M, 'arenas'); else sessionStorage.removeItem(K_M); } catch (e) {}
  }
  function volver() { full(false); mundo(false); try { v34Go(DESDE); } catch (e) {} try { scrollTo(0, 0); } catch (e) {} }
  function abrir() { seccion(); var n = nav(); if (n && n !== 'arenas') DESDE = n; try { show('arenas'); } catch (e) { entrar(); } }
  function full(on) {
    if (!BOX) return Promise.resolve(false);
    BOX.classList.toggle('full', !!on);
    var mu = BOX.classList.contains('mundo');
    if (on || mu) BOX.setAttribute('data-nw-ov', '1'); else BOX.removeAttribute('data-nw-ov');
    D.body.classList.toggle('nwa-lock', !!on || mu);
    if (!on) medir();
    return new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(function () { ok(true); }); }); });
  }

  /* ---------- puente con el iframe ---------- */
  var M = {
    estado: function () { return NW_ARENA.abrir(); },
    bonoVisto: function () { return NW_ARENA.bonoVisto(); },
    rivales: function (f) { return NW_ARENA.rivales(!!f); },
    /* luciérnaga nueva de espaldas (Duelo y El Canto), con su luz y su accesorio */
    espalda: function (av) {
      if (!window.NW_FF2) return null;
      var a = String(av || '').split('|'), lz = ''; try { lz = window.NW_LUZ ? NW_LUZ.from(a[2] || '') : ''; } catch (e) {}
      var wc = (String(a[4] || '').split('~')[1] || '').split('^')[0];
      return NW_FF2.ready().then(function () { return NW_FF2.ok ? NW_FF2.embed(NW_FF2.espalda(a[0] || '', lz, true)) : null; });
    },
    arte: function (av, mood, giro) {
      /* luciérnaga nueva: las piezas son imágenes y viajan adentro del dibujo (de frente: el giro de tres cuartos era para el dibujo de antes) */
      if (window.NW_FF2) return NW_FF2.ready().then(function () { var r = NW_ARENA.arte(av, mood, 0); return NW_FF2.embedDeep(r); });
      return NW_ARENA.arte(av, mood, giro);
    },
    look: function (av) { try { return window.NW_ARENA_ART ? NW_ARENA_ART.look(av) : null; } catch (e) { return null; } },
    resultado: function (o) { return NW_ARENA.resultado(o); },
    gg: function (k) { return NW_ARENA.gg(k); },
    listo: function () { return NW_ARENA.listo(); },
    cofre: function () { return NW_ARENA.cofre(); },
    caja: function () { return NW_ARENA.caja(); },
    abrirCaja: function () { return NW_ARENA.abrirCaja(); },
    cofreComprar: function () { return NW_ARENA.cofreComprar(); },
    cofreTienda: function () { return NW_ARENA.cofreTienda(); },
    canto: function (p) { return NW_ARENA.canto(p); },
    guardar: function (o) { return NW_ARENA.guardar(o); },
    comprar: function (id) { return NW_ARENA.comprar(id); },
    pocion: function () { return NW_ARENA.pocion(); },
    mision: function (k, n) { return NW_ARENA.mision(k, n); },
    reclamar: function (k) { return NW_ARENA.reclamar(k); },
    unirse: function () { return NW_ARENA.unirse(); },
    salir: function () { return NW_ARENA.salir(); },
    full: function (on) { return full(on); },
    cuenta: function () { volver(); try { window.NWACC && NWACC.open(); } catch (e) {} return true; },
    tienda: function () { volver(); try { window.NWACC && NWACC.shop(); } catch (e) {} return true; },
    torneo: function (m, x, y) { var T = window.NW_TORNEO; if (!T || typeof T[m] !== 'function' || m.charAt(0) === '_') throw new Error('torneo'); return T[m](x, y); },
    estudiar: function () { DESDE = 'aprender'; volver(); return true; }
  };
  addEventListener('message', function (e) {
    if (!IF || e.source !== IF.contentWindow) return;
    var d = e.data; if (!d || d.nwa !== 1 || !M[d.m]) return;
    var src = e.source;
    listo().then(function () { return M[d.m].apply(null, d.a || []); })
      .then(function (r) { src.postMessage({ nwa: 1, id: d.id, r: r === undefined ? null : r }, '*'); },
        function (err) { src.postMessage({ nwa: 1, id: d.id, err: String((err && err.message) || err) }, '*'); });
  });
  /* compatibilidad con la entrega 1 */
  addEventListener('message', function (e) { if (e.data === 'nw-arenas-cerrar' && IF && e.source === IF.contentWindow) volver(); });

  /* ---------- menú ---------- */
  var ICO = '<svg class="v41-nav-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M4 10h16M5 10V20M19 10V20M4 10l8-6 8 6M9.5 20v-4a2.5 2.5 0 0 1 5 0v4M12 7.2v.1"/></svg>';
  function marcar(on) {
    var nv = $('v34-nav'), b = $('nwarena'); if (!nv || !b) return;
    if (on) { nv.querySelectorAll('.v34-ni').forEach(function (x) { if (x !== b) { x.classList.remove('on'); x.removeAttribute('aria-current'); } }); b.classList.add('on'); b.setAttribute('aria-current', 'page'); }
    else { b.classList.remove('on'); b.removeAttribute('aria-current'); }
  }
  function menu() {
    var nv = $('v34-nav');
    if (nv && !$('nwarena')) {
      var b = D.createElement('button'); b.type = 'button'; b.id = 'nwarena'; b.className = 'v34-ni'; b.setAttribute('aria-label', 'Arenas: ir al mundo recreativo');
      b.innerHTML = '<img class="nwa-po" src="img/portal/arenas.webp?v=g104" alt="">' + ICO + '<span>Arenas<small>Recreo</small></span><i class="nwa-new" aria-hidden="true">Nuevo</i><i class="nwa-dot" aria-hidden="true"></i>';
      b.addEventListener('click', abrir);
      var j = nv.querySelector('[data-nav="juegos"]'); if (j && j.nextSibling) nv.insertBefore(b, j.nextSibling); else nv.appendChild(b);
    }
    var nb = $('nwarena'); if (nb) nb.classList.toggle('visto', visto());
    var bar = $('bar');
    if (bar && !$('nwmenu')) {
      var m = D.createElement('button'); m.type = 'button'; m.id = 'nwmenu'; m.className = 'nwmenu';
      m.setAttribute('aria-label', 'Más: Tienda, Ranking, Progreso y Ajustes');
      m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      m.addEventListener('click', function () { var x = $('nwmas'); if (x) x.click(); });
      bar.appendChild(m);
    }
  }
  /* Juegos = estudio; las Arenas viven en su pestaña. El cartel de la entrega 1 ya no se muestra (si quedó, se saca) */
  function cartel() { var b = $('nwa-ban'); if (b) b.remove(); }
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#nwa-ban')) abrir(); });
  var _s = window.show;
  if (typeof _s === 'function') window.show = function (id) { var r = _s.apply(this, arguments); try { marcar(id === 'arenas'); if (id === 'arenas') entrar(); } catch (e) {} return r; };
  addEventListener('resize', function () { requestAnimationFrame(medir); });

  var st = D.createElement('style'); st.id = 'nwa-css';
  st.textContent =
    '#nwa-ban{position:relative;display:block;width:100%;height:170px;margin:6px 0 18px;padding:0;border-radius:26px;overflow:hidden;cursor:pointer;border:1px solid #B48BFF66;background:radial-gradient(circle at 80% 40%,#FF8A5B33,transparent 50%),radial-gradient(circle at 20% 60%,#6FE3C133,transparent 50%),linear-gradient(135deg,#2A1E5E,#14243A);color:#EDF4F0;font-family:inherit;transition:transform .15s}' +
    '#nwa-ban:active{transform:scale(.98)}#nwa-ban img{position:absolute;bottom:-6px;width:150px}.nwa-r{right:-14px;transform:scaleX(-1)}.nwa-l{left:-14px}' +
    '.nwa-t{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;width:210px;text-align:center;text-shadow:0 2px 10px #000}' +
    '.nwa-t i{font-style:normal;padding:2px 10px;border-radius:999px;background:#FFCB3D;color:#0E1A1F;font-size:11px;font-weight:800;text-shadow:none}.nwa-t b{font:800 28px "Bricolage Grotesque",system-ui}.nwa-t small{font-size:13px;line-height:1.3}' +
    '.nwa-t em{margin-top:4px;font-style:normal;padding:8px 22px;border-radius:14px;background:#FFCB3D;color:#0E1A1F;font:800 15px "Bricolage Grotesque",system-ui;text-shadow:none}' +
    /* sección */
    'html .v34-center>main#arenas{padding:0!important;margin:0 auto!important;max-width:none!important}' +
    '#nwa-box{position:relative;width:100%;height:640px;border-radius:24px;overflow:hidden;background:#0E1A1F}' +
    '#nwa-box iframe{display:block;width:100%;height:100%;border:0;background:#0E1A1F}' +
    '#nwa-box.full{position:fixed;inset:0;z-index:9000;height:auto!important;border-radius:0;background:#070D10;margin:0!important;width:auto!important}' +
    '.nwa-x{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}' +
    'body.nwa-lock{overflow:hidden!important}' +
    '@media(max-width:760px){#nwa-box{border-radius:0;margin:0 -16px;width:calc(100% + 32px)}html .v34-center>main#arenas{padding-bottom:0!important}}' +
    /* botón del menú */
    '#nwarena{position:relative}#nwarena .nwa-new{position:absolute;top:50%;right:12px;transform:translateY(-50%);font-style:normal;padding:2px 8px;border-radius:999px;background:#FFCB3D;color:#0E1A1F;font-size:10px;font-weight:800;letter-spacing:.02em}' +
    '#nwarena .nwa-dot{display:none}#nwarena.visto .nwa-new{display:none}' +
    '@media(min-width:761px){html nav#v34-nav>[data-nav="aprender"]{order:1}html nav#v34-nav>[data-nav="juegos"]{order:2}html nav#v34-nav>#nwarena{order:3}html nav#v34-nav>[data-nav="aventuras"]{order:4}html nav#v34-nav>#nwnav{order:5}html nav#v34-nav>#nwrank{order:6}html nav#v34-nav>#nwshop{order:7}html nav#v34-nav>[data-nav="recompensas"]{order:8}html nav#v34-nav>#nwmas{order:9}#nwmenu{display:none!important}}' +
    '@media(max-width:760px){html nav#v34-nav>#nwmas#nwmas#nwmas{display:none!important}html nav#v34-nav>#nwarena{display:flex!important;order:4}html nav#v34-nav>#nwnav{order:5}html nav#v34-nav>[data-nav="recompensas"]{order:3}' +
    '#nwarena .nwa-new{display:none}#nwarena .nwa-dot{display:block;position:absolute;top:6px;right:calc(50% - 20px);width:9px;height:9px;border-radius:50%;background:#FF85B4;box-shadow:0 0 0 2px #0B151A}#nwarena.visto .nwa-dot{display:none}' +
    '#nwmenu{flex:none;width:44px;height:44px;margin-left:6px;border-radius:50%;display:grid;place-items:center;padding:0;cursor:pointer;color:#EDF4F0;background:#15242B;border:1px solid #2B434D}#nwmenu svg{width:22px;height:22px}#nwmenu:active{transform:scale(.94)}}';
  st.textContent += 'html body .v77-tabs,html body #nw-pshop .v77-tabs{flex-wrap:wrap!important;overflow:visible!important;row-gap:8px!important}@media(max-width:760px){html body #nw-pshop .v77-tabs>button,html body .v77-tabs>button{flex:1 1 auto!important;justify-content:center}}';
  (D.body || D.head).appendChild(st);

  var tick = function () { try { menu(); cartel(); var ar = $('arenas'); if (ar && !ar.hidden) { var j = D.querySelector('#v34-nav .v34-ni.on:not(#nwarena)'); if (j || !$('nwarena').classList.contains('on')) marcar(true); } } catch (e) {} };
    /* misión «Estudia 10 minutos»: se cuenta aquí (este archivo siempre está cargado) */
  function hoyS() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()); }
  try { if (window.NW_BUS) NW_BUS.on('estudio:minuto', function () { var k = 'a1:nw:arena:est', o = {}; try { o = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {} if (o.d !== hoyS()) o = { d: hoyS(), n: 0 }; o.n++; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }); } catch (e) {}
  /* acceso desde la Tienda: desde la etapa 3, «Hechizos para regalar» abre esa pestaña (el Grimorio se paga con puntos de batalla, dentro de la Arena) */
  function enTienda() {
    var am = $('amigos'), t = am && !am.hidden ? am.querySelector('.v77-tabs') : null, b = $('nwa-grim');
    if (!t) { if (b && !(am && am.contains(b))) b.remove(); return; }
    /* 10/12: va antes de la barra pegajosa (saldo + pestañas), no adentro: así en el teléfono no ocupa media pantalla mientras bajas */
    var ref = t.closest('.nw-pstick') || t;
    if (b && b.nextElementSibling === ref) return;
    if (!b) { b = D.createElement('button'); b.type = 'button'; b.id = 'nwa-grim'; b.innerHTML = '<span class="g-ic">✦</span><span class="g-t"><b>Hechizos para regalar</b><small>Regálale a un amigo o amiga un hechizo para su Arena</small></span><span class="g-go">›</span>'; b.addEventListener('click', function () { var t = D.querySelector('#nw-pshop [data-tab="h"]'); if (t) { t.click(); setTimeout(function () { var g = D.querySelector('#nw-pshop .nwh'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); } else { PEND = 'grimorio'; abrir(); } }); }
    ref.parentNode.insertBefore(b, ref);
  }
  var PEND = '';
  st.textContent += '#nwa-grim{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:12px 14px;border-radius:18px;cursor:pointer;text-align:left;color:#EDF4F0;font-family:inherit;background:linear-gradient(120deg,#2A1E5E,#15242B 70%);border:1px solid #B48BFF66}#nwa-grim .g-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#B48BFF;color:#0E1A1F;font-size:20px}#nwa-grim .g-t{flex:1;display:flex;flex-direction:column;gap:2px}#nwa-grim b{font:800 16px "Bricolage Grotesque",system-ui}#nwa-grim small{font-size:13px;color:#B1C4BC}#nwa-grim .g-go{font-size:22px;color:#B1C4BC}';
  M.pendiente = function () { var p = PEND; PEND = ''; return p; };
  var tick0 = tick; tick = function () { tick0(); try { enTienda(); } catch (e) {} };
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('arenas', function () { tick(); }, { delay: 150 }); else setInterval(function () { tick(); }, 1200);
  tick(); setTimeout(function () { tick(); }, 600); setTimeout(function () { tick(); }, 1800);
  /* g104 · la puerta a las Arenas no es una pestaña más: foto redonda, al final y separada */
  st.textContent += '#nwa-box.mundo{position:fixed;inset:0;z-index:8990;height:auto!important;width:auto!important;margin:0!important;border-radius:0;background:#0B1714}#nwarena .nwa-po{display:block;object-fit:cover;border-radius:50%;flex:none}html body nav#v34-nav>#nwarena>.v41-nav-icon{display:none!important}#nwarena small{display:block}' +
    '@media(min-width:761px){html body nav#v34-nav>#nwarena#nwarena{order:6!important;margin:16px 0 4px!important;height:auto!important;min-height:78px!important;padding:9px 10px!important;gap:11px;border-radius:20px!important;border:1px solid #FF9A4D66!important;background:linear-gradient(120deg,#3A2416,#1A2420 75%)!important;color:#FFF1DC!important;text-align:left;align-items:center}html body nav#v34-nav>#nwarena#nwarena:hover{border-color:#FF9A4D!important}#nwarena .nwa-po{width:56px;height:56px;box-shadow:0 0 0 3px #FF9A4D}#nwarena>span{font:800 18px/1.1 "Bricolage Grotesque",system-ui}#nwarena small{margin-top:3px;font:700 12.5px/1 "Atkinson Hyperlegible Next",system-ui;color:#FFB67A}#nwarena .nwa-new{top:-8px!important;transform:none!important;right:10px!important}html body nav#v34-nav>.v34-brand.v34-brand{font-size:21px!important;gap:8px;padding-left:4px!important;padding-right:0!important}}' +
    '@media(max-width:760px){html body nav#v34-nav>#nwarena#nwarena{order:9!important}#nwarena .nwa-po{width:34px;height:34px;box-shadow:0 0 0 2px #FF9A4D;margin:-4px 0 1px}#nwarena small{display:none}#nwarena>span{color:#FFC08A}html body .v34-center #bar#bar{width:calc(100% + 22px)!important}}';
  var rec = ''; try { rec = sessionStorage.getItem(K_M) || ''; } catch (e) {}
  if (/[?&]arenas\b/.test(location.search) || (rec === 'arenas' && !/[?&#]portal\b/.test(location.href))) setTimeout(abrir, 900);
  window.NW_ARENAS = { grimorio: function () { PEND = 'grimorio'; abrir(); }, abrir: abrir, cerrar: function () { full(false); }, full: full, listo: listo };
})();
