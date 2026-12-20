/* Mi Luciérnaga · navegación cómoda (10/12/2026).  window.NW_NAV
   - Al cambiar de sección (menú de abajo, menú de la PC, ≡) la pantalla arranca arriba, siempre (antes Aprender quedaba a mitad de camino).
   - En Mi luciérnaga, al cambiar de pestaña (Hoy · Armario · Colección · Logros) las pestañas quedan justo debajo del encabezado,
     a la vista (antes «Hoy» podía quedar con las pestañas fuera de la pantalla).
   - Tienda: el probador («Probándote: …») queda flotando abajo (celu) o abajo a la derecha (PC): probás una cosa tras otra
     sin que la pantalla salte para arriba. Se cierra con ✕ y vuelve con el próximo «Probar».
   - Armario: cuando bajás por la lista, aparece un espejito con tu luciérnaga tal como está vestida; se actualiza al ponerte algo.
   Todo en este archivo y en css/navegacion.css: si se saca su línea de index.html, la app queda como antes. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- 1 · cambiar de sección = arriba de todo ---------- */
  function arriba() {
    try { window.scrollTo(0, 0); } catch (e) {}
    [D.querySelector('.v34-center'), D.scrollingElement].forEach(function (el) { try { if (el && el.scrollTop) el.scrollTop = 0; } catch (e) {} });
  }
  var SECCION = '#v34-nav [data-nav],#nwbnav [data-nav],nav [data-nav],#nwnav,#nwarena,#nwrank,#nwshop,[data-k="progreso"],[data-k="nwshop"],[data-k="nwrank"],[data-k="estudiar"],[data-k="voces"],[data-k="aventuras"],[data-k="desafios"]';  /* g110b: las pestañas dentro de una pantalla (.nwo-seg) ya no mandan arriba */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(SECCION); if (!b || b.closest('#nwd4-ov,#nwj-ov,#nwc-ov,#nw-fest')) return;
    /* después de que la app cambie de pantalla (y otra vez cuando terminó de dibujarla) */
    setTimeout(arriba, 0); setTimeout(arriba, 120);
  }, true);

  /* ---------- 2 · pestañas de Mi luciérnaga siempre a la vista ---------- */
  function altoEncabezado() {
    var bar = D.getElementById('bar'); if (!bar) return 0;
    var cs = getComputedStyle(bar); if (cs.position !== 'fixed' && cs.position !== 'sticky') return 0;
    return Math.max(0, bar.getBoundingClientRect().bottom);
  }
  function acomodarPestanas() {
    var v = D.getElementById('v34-view'), t = v && v.querySelector('.nw-ltabs'), ban = v && v.querySelector('.v34-banner.v77');
    if (!t || !ban || !t.offsetParent) return;
    var tope = ban.getBoundingClientRect().bottom + (window.scrollY || 0) + 4 - altoEncabezado();
    if ((window.scrollY || 0) > tope) window.scrollTo(0, Math.max(0, Math.round(tope)));
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.nw-ltabs [data-ltab]'); if (!b) return;
    /* la app hace scrollIntoView de las pestañas y cambia el tamaño del encabezado: se acomoda después */
    requestAnimationFrame(function () { requestAnimationFrame(acomodarPestanas); });
    setTimeout(acomodarPestanas, 160);
  });

  /* ---------- 3 · Tienda: probador flotante ----------
     El probador («Probándote: …») lo arma la Tienda de siempre adentro de la lista. Acá se lo MUEVE (no se copia: así no se duplican
     los dibujos) a una cajita propia, fija en la pantalla. Los botones (Comprar, Ponérmelo) siguen andando igual. */
  var PROBAR = '[data-gt],[data-rt],[data-wgt],[data-lzt]', FLOT = null, firmaShop = '';
  var guarda = 0, guardaY = 0;
  function quedarse(y) {
    /* la Tienda se vuelve a dibujar entera al probar algo: durante un ratito, si la pantalla se mueve sola, vuelve a donde estabas */
    guarda = Date.now() + 900; guardaY = y;
  }
  addEventListener('scroll', function () { if (guarda && Date.now() < guarda && Math.abs((window.scrollY || 0) - guardaY) > 2) window.scrollTo(0, guardaY); }, { passive: true });
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { guarda = 0; }, { passive: true, capture: true }); });
  D.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest(PROBAR);
    if (t && t.closest('#nw-pshop,#nwpr-flot')) { H.classList.remove('nwpr-off'); quedarse(window.scrollY || 0); return; }
    var x = e.target.closest && e.target.closest('.nwpr-x');
    if (x) { e.preventDefault(); e.stopPropagation(); H.classList.add('nwpr-off'); }
  }, true);
  function sacarFlot() { if (FLOT) { FLOT.remove(); FLOT = null; } H.classList.remove('nwpr-on'); }
  function probador() {
    var ps = D.getElementById('nw-pshop'), am = D.getElementById('amigos');
    /* la Tienda vive en la sección de Amigos: si esa sección no está a la vista, no hay probador */
    if (!ps || !ps.isConnected || (am && (am.hidden || !am.contains(ps)))) { sacarFlot(); return; }
    var src = ps.querySelector('.nw-try');
    if (src) {
      if (!FLOT) { FLOT = D.createElement('div'); FLOT.id = 'nwpr-flot'; FLOT.setAttribute('role', 'region'); FLOT.setAttribute('aria-label', 'Probador'); D.body.appendChild(FLOT); }
      FLOT.innerHTML = '';
      FLOT.appendChild(src);
      firmaShop = ps.dataset.v77r || '';
    } else if (FLOT && (ps.dataset.v77r || '') !== firmaShop) { sacarFlot(); return; } /* la Tienda se redibujó entera sin probador (otra pestaña) */
    if (!FLOT) return;
    /* el probador puede cambiar solo (la Tienda ahora cambia únicamente el probador al probar otra cosa): se le vuelve a poner la ✕ */
    var t = FLOT.querySelector('.nw-try:not([data-nwpr])');
    if (t) {
      t.setAttribute('data-nwpr', '1');
      var x = D.createElement('button'); x.type = 'button'; x.className = 'nwpr-x'; x.setAttribute('aria-label', 'Cerrar el probador');
      x.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      t.appendChild(x);
    }
    if (!FLOT.querySelector('.nw-try')) { sacarFlot(); return; }
    H.classList.add('nwpr-on');
  }

  /* ---------- 4 · Armario: espejito ---------- */
  var ESP = null, espOn = false;
  function espejo() {
    var v = D.getElementById('v34-view'), arm = !!(v && v.classList.contains('nw-luci') && v.getAttribute('data-lt') === 'arm' && D.getElementById('hub') && !D.getElementById('hub').hidden);
    if (!arm) { if (ESP) { ESP.remove(); ESP = null; espOn = false; } return; }
    if (!ESP) {
      ESP = D.createElement('button'); ESP.type = 'button'; ESP.id = 'nwpr-esp'; ESP.setAttribute('aria-label', 'Ver cómo te queda (subir)');
      /* .v76-me lo completa y lo mantiene al día el módulo de siempre (v77) con tu luciérnaga tal como está vestida */
      ESP.innerHTML = '<span class="v76-me" aria-hidden="true"></span><b>Así te queda</b>';
      ESP.addEventListener('click', function () { try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); } });
      try { if (window.NW_EQUIPPED) ESP.firstChild.innerHTML = NW_EQUIPPED(); } catch (e) {}
      D.body.appendChild(ESP);
    }
    mirar();
  }
  function mirar() {
    if (!ESP) return;
    var ban = D.querySelector('#v34-view .v34-banner.v77'), sale = !ban || ban.getBoundingClientRect().bottom < altoEncabezado() + 20;
    if (sale !== espOn) { espOn = sale; ESP.classList.toggle('is-on', sale); }
  }
  addEventListener('scroll', function () { if (ESP) mirar(); }, { passive: true });
  /* al ponerte algo en el Armario, el espejito titila para que mires */
  D.addEventListener('click', function (e) {
    if (!ESP || !espOn) return;
    var b = e.target.closest && e.target.closest('#nw-arm .nwk-it'); if (!b) return;
    ESP.classList.remove('is-pop'); void ESP.offsetWidth; ESP.classList.add('is-pop');
  });

  /* en el iPhone, :active (el brillo al apretar) solo funciona si la página escucha toques */
  D.addEventListener('touchstart', function () {}, { passive: true });

  /* ---------- vigía liviano ---------- */
  function run() { try { probador(); } catch (e) {} try { espejo(); } catch (e) {} }
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('navegacion', run); else setInterval(run, 500);
  run();
  window.NW_NAV = { arriba: arriba, pestanas: acomodarPestanas };
})();
