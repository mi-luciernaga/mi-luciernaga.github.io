/* Mi Luciérnaga · identidad «jardín de luciérnagas» (etapa I1).
   - Carga css/identidad.css al final de todo, para que quede por encima de los estilos de siempre
     (algunos se agregan mientras la app arranca).
   - Sobre pergamino, el texto que venía claro (pensado para fondo oscuro) se pasa a tinta oscura.
     Solo toca el color del texto, y nunca el de los chips o botones que tienen su propio fondo. */
(function () {
  'use strict';
  var V = 'i1', D = document, L = null;
  function poner() {
    if (!L) { L = D.createElement('link'); L.id = 'nwi-css'; L.rel = 'stylesheet'; L.href = 'css/identidad.css?v=' + V; }
    var b = D.body || D.head; if (b && b.lastElementChild !== L) b.appendChild(L);
  }
  poner();
  D.addEventListener('DOMContentLoaded', poner);
  addEventListener('load', function () { poner(); setTimeout(poner, 1200); setTimeout(poner, 4000); });

  /* contenedores de pergamino (los mismos que en css/identidad.css) */
  var PAP = '.nwi-pap,.nwo-intro,.v71-plan.nw-plan2,.v38-path-progress,.v34-gc,.nwj-rcard,.nwp-card,.nw-lvc,.nw-avrow,.am-row,.am-note,.am-fc,.am-me2,.am-more,.nw-mis2,.card.rec,.card.insight';
  /* tablas de madera con clavitos de luz (texto claro): el cartel de la luciérnaga y los de cada unidad */
  var MAD = '.v34-banner.v77,.course-unit-head';
  var MADV = { background: 'repeating-linear-gradient(180deg,#7A4A22 0 26px,#6A3F1C 26px 28px,#82512A 28px 54px,#673C1A 54px 56px)', border: '3px solid #3E2410', 'box-shadow': 'inset 0 2px 0 rgba(255,220,170,.22),0 4px 0 #2A170A,0 10px 20px rgba(0,0,0,.3)', color: '#FFF2D0' };
  function madera(box) { if (box.dataset.nwiM) return; box.dataset.nwiM = 1; for (var k in MADV) box.style.setProperty(k, MADV[k], 'important'); box.classList.add('nwi-clv'); if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; }
  function rgb(s) { var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(s || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function lum(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function tieneFondo(el, tope) {
    for (var e = el; e && e !== tope; e = e.parentElement) {
      if (e.dataset && e.dataset.nwiF) continue;
      var cs = getComputedStyle(e), b = rgb(cs.backgroundColor);
      if ((b && b[3] > .35) || (cs.backgroundImage && cs.backgroundImage !== 'none' && !/url\(/.test(cs.backgroundImage))) return true;
    }
    return false;
  }
  function tinta(box) {
    var els = box.querySelectorAll('*');
    /* si no cambió nada adentro desde la última pasada, no se vuelve a mirar (la app actualiza seguido) */
    var firma = els.length + ':' + box.textContent.length; if (box.dataset.nwiS === firma) return; box.dataset.nwiS = firma;
    /* lo de adentro que tenía su propio fondo oscuro (globos, filas, barras con texto) pasa a pergamino claro;
       los recuadros que solo tienen un dibujo quedan como estaban (de noche, como un farolito) */
    for (var j = 0; j < els.length; j++) {
      var x = els[j]; if (x.dataset.nwiF) continue;
      var bx = rgb(getComputedStyle(x).backgroundColor);
      if (!bx || bx[3] < .5 || lum(bx) > .3) continue;
      if (!x.textContent.trim()) continue;
      x.dataset.nwiF = 1; x.style.setProperty('background-color', '#F3E6C4', 'important'); x.style.setProperty('border-color', '#D8BE8A', 'important');
    }
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.classList.contains('nwi-osc') || el.classList.contains('nwi-osc2') || el.classList.contains('nwi-tenue')) continue;
      var tiene = false; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { tiene = true; break; }
      if (!tiene || /^(svg|path|canvas|img)$/i.test(el.tagName)) continue;
      var c = rgb(getComputedStyle(el).color); if (!c || lum(c) < .55) continue;
      if (tieneFondo(el, box)) continue;
      var fuerte = /^(H1|H2|H3|H4|B|STRONG)$/.test(el.tagName) || +getComputedStyle(el).fontWeight >= 700;
      var cl = fuerte ? 'nwi-osc2' : (lum(c) < .8 ? 'nwi-tenue' : 'nwi-osc');
      el.classList.add(cl); el.style.setProperty('color', { 'nwi-osc2': '#33190A', 'nwi-tenue': '#6A4A26', 'nwi-osc': '#4A2C14' }[cl], 'important');
    }
  }
  /* el pergamino y los botones verdes se ponen en línea (con !important) porque varios estilos viejos
     usan selectores muy fuertes; así ganan siempre, sin tocar cómo están armadas las pantallas */
  var PAPV = { '--ink': '#3E2410', '--mute': '#6A4A26', '--line': '#C9A66B', '--panel': '#F1E2B8', '--accent': '#9A6200', '--link': '#2C6A14',
    background: 'linear-gradient(175deg,#FFF8E4,#F6E6BE)', border: '2px solid #C9A66B', 'box-shadow': '0 3px 0 #9C7440,0 8px 18px rgba(0,0,0,.28)', color: '#3E2410' };
  function pergamino(box) {
    if (box.dataset.nwiP) return; box.dataset.nwiP = 1;
    for (var k in PAPV) box.style.setProperty(k, PAPV[k], 'important');
  }
  var AMA = /^rgba?\((255, (203|212|216|210|209|200|205), (61|97|77|90|80|74|60)|255, 2[01]\d, [3-9]\d)/;
  var VERDE = { background: 'linear-gradient(180deg,#A6E066,#5FAE2E)', color: '#173008', border: '2px solid #3E7A1E', 'box-shadow': 'inset 0 2px 0 rgba(255,255,255,.35),0 4px 0 #2E5E14', 'text-shadow': '0 1px 0 rgba(255,255,255,.3)' };
  function verdes(root) {
    var bs = root.querySelectorAll('button,a,[role=button]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i]; if (b.dataset.nwiV || b.dataset.nwiC) continue; b.dataset.nwiC = 1;
      var cs = getComputedStyle(b); if (cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) continue;
      var bc = rgb(cs.backgroundColor), gi = /rgb\((2[4-5]\d), (1[89]\d|2[0-2]\d), (\d{1,2}|1[01]\d)\)/.test(cs.backgroundImage);
      var amarillo = bc && bc[3] > .8 && bc[0] >= 240 && bc[1] >= 180 && bc[1] <= 226 && bc[2] <= 120;
      if (!amarillo && !gi) continue;
      b.dataset.nwiV = 1; for (var k in VERDE) b.style.setProperty(k, VERDE[k], 'important');
      [].forEach.call(b.querySelectorAll('*'), function (x) { if (!/^(svg|path|circle|rect|g|line|polyline|polygon)$/i.test(x.tagName)) x.style.setProperty('color', '#173008', 'important'); });
    }
  }
  var pend = 0;
  function pasar() {
    pend = 0;
    try { D.querySelectorAll(PAP).forEach(function (b) { pergamino(b); tinta(b); }); } catch (e) {}
    try { D.querySelectorAll(MAD).forEach(madera); } catch (e) {}
    try { verdes(D.body); } catch (e) {}
  }
  function pedir() { if (!pend) pend = setTimeout(pasar, 120); }
  function vigilar() {
    var v = D.body; if (!v || !window.MutationObserver) return;
    new MutationObserver(pedir).observe(v, { childList: true, subtree: true });
    pedir();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', vigilar); else vigilar();
})();
