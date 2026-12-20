/* Mi Luciérnaga · MODO LIVIANO (g104, 20/12/2026 · Pablo: «en Chrome se ve todo a 10 cuadros»).
   Si el navegador dibuja sin placa de video, o la página va por debajo de 36 cuadros por segundo dos veces seguidas,
   pone html.nw-liv: sin desenfoques de fondo ni adornos que se mueven para siempre. Nada cambia de lugar ni deja de funcionar.
   Para probar: ?liviano=1 (siempre) · ?liviano=0 (nunca). Las Arenas (iframe) copian la clase de la app.
   window.NW_LIV() → true si está puesto. */
(function () {
  'use strict';
  var H = document.documentElement, K = 'nw:liv', q = (/[?&]liviano=([01])/.exec(location.search) || [])[1];
  var st = document.createElement('style'); st.id = 'nw-liv-css';
  st.textContent = 'html.nw-liv *,html.nw-liv *::before,html.nw-liv *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;animation-iteration-count:1!important}' +
    'html.nw-liv .pw-rim,html.nw-liv .pw-n{display:none!important}';
  (document.head || H).appendChild(st);
  function pon(por) { if (H.classList.contains('nw-liv')) return; H.classList.add('nw-liv'); H.setAttribute('data-liv', por); try { sessionStorage.setItem(K, por); } catch (e) {} }
  window.NW_LIV = function () { return H.classList.contains('nw-liv'); };
  if (q === '0') { try { sessionStorage.removeItem(K); } catch (e) {} return; }
  if (q === '1') { pon('pedido'); return; }
  if (window.parent !== window) {   /* dentro de las Arenas: lo que diga la app */
    try { var P = parent.document.documentElement, c = function () { if (P.classList.contains('nw-liv')) pon('app'); }; c(); new MutationObserver(c).observe(P, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    return;
  }
  try { var v = sessionStorage.getItem(K); if (v) { pon(v); return; } } catch (e) {}
  /* sin aceleración por hardware, el navegador no da WebGL «sin gran pérdida de velocidad» */
  try { var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { failIfMajorPerformanceCaveat: true }); if (!gl) { pon('sin placa'); return; } var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {}
  var malas = 0, veces = 0;
  function mide() {
    if (NW_LIV() || veces > 9) return; if (document.hidden) { setTimeout(mide, 4000); return; } veces++;
    var n = 0, t0 = performance.now(), ant = t0, hueco = 0;
    requestAnimationFrame(function f(t) { if (t - ant > 400) hueco = 1; ant = t; n++; if (t - t0 < 1500) { requestAnimationFrame(f); return; }
      var cps = n / ((t - t0) / 1000); if (!hueco && !document.hidden) malas = cps < 36 ? malas + 1 : 0; if (malas >= 2) { pon('lento'); return; } setTimeout(mide, malas ? 2500 : 15000); });
  }
  addEventListener('load', function () { setTimeout(mide, 4000); });
})();
