/* Mi Luciérnaga · pantalla de carga (etapa 1 · 10/12/2026)
   - El estilo mínimo, la clase html.nw-carga y el cartel #nw-carga están escritos en index.html
     (en el <head> y al principio del <body>) para que se pinten en el primer instante.
   - Este archivo decide cuándo sacar el cartel: cuando la página terminó de leerse, la identidad
     (css/identidad.css) ya está puesta, el portal (si corresponde) está listo y la pantalla dejó
     de cambiar. No agrega espera: tope duro a los 8 s, por si algo falla.
   - Al salir de la app guarda una «foto» de tu luciérnaga (ropa, accesorio y alas) en el equipo,
     para que la próxima carga muestre la tuya. Nada de esto va a la nube. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KEY = 'nw:carga:ff', T0 = Date.now(), fuera = false;
  if (!H.classList.contains('nw-carga')) return;

  function quitar() {
    if (fuera) return; fuera = true;
    var c = D.getElementById('nw-carga');
    H.classList.remove('nw-carga');
    if (!c) return;
    c.classList.add('nw-carga-fin');
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 320);
    try { window.NW_BUS && NW_BUS.emit && NW_BUS.emit('carga:lista', { ms: Date.now() - T0 }); } catch (e) {}
  }
  window.NW_CARGA_FIN = quitar;
  setTimeout(quitar, 8000);

  /* ¿ya cargó la identidad? (la pone js/identidad.js como <link id="nwi-css"> al final) */
  function identidadLista() {
    var l = D.getElementById('nwi-css');
    if (!l) return false;
    try { return !!(l.sheet && l.sheet.cssRules); } catch (e) { return !!l.sheet; }
  }
  function portalListo() { return !H.classList.contains('nw-pw'); }

  /* la pantalla «se quedó quieta»: 180 ms sin cambios grandes en el body */
  function quieta(cb) {
    var t = 0, mo, tope = setTimeout(fin, 1400);
    function fin() { clearTimeout(t); clearTimeout(tope); if (mo) mo.disconnect(); cb(); }
    function pedir() { clearTimeout(t); t = setTimeout(fin, 180); }
    if (window.MutationObserver) {
      mo = new MutationObserver(function (rs) {
        for (var i = 0; i < rs.length; i++) { var n = rs[i].target; if (n && n.id !== 'nw-carga' && !(n.closest && n.closest('#nw-carga'))) { pedir(); return; } }
      });
      mo.observe(D.body, { childList: true, subtree: true });
    }
    pedir();
  }

  function esperar() {
    var tope = Date.now() + 2500;
    (function mirar() {
      if (fuera) return;
      if ((identidadLista() && portalListo()) || Date.now() > tope) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { quieta(quitar); }); });
        return;
      }
      setTimeout(mirar, 40);
    })();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', esperar); else esperar();

  /* ---------- foto de tu luciérnaga para la próxima carga ---------- */
  /* Copia sola: cada <svg> de la luciérnaga en su lugar (posición y tamaño medidos en pantalla),
     con los degradados que usa (que viven en otros <defs> de la página). */
  function refs(html) {
    var out = {}, re = /url\(#([A-Za-z0-9_\-:.]+)\)|href="#([A-Za-z0-9_\-:.]+)"/g, m;
    while ((m = re.exec(html))) out[m[1] || m[2]] = 1;
    return Object.keys(out);
  }
  function conDefs(html, cont) {
    var hechos = {}, defs = '', pend = refs(html), vueltas = 0;
    while (pend.length && vueltas++ < 4) {
      var nuevos = [];
      pend.forEach(function (id) {
        if (hechos[id]) return; hechos[id] = 1;
        if (cont.querySelector('[id="' + id + '"]')) return;
        var e = D.getElementById(id); if (!e) return;
        var s = e.outerHTML; defs += s; nuevos = nuevos.concat(refs(s));
      });
      pend = nuevos;
    }
    return defs;
  }
  window.NW_CARGA_FOTO = function (html, px) {
    px = px || 170;
    var box = D.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:-4000px;top:0;width:' + px + 'px;height:' + px + 'px;visibility:visible;pointer-events:none';
    box.innerHTML = html;
    D.body.appendChild(box);
    var st = D.createElement('style');
    st.textContent = '#nw-foto-tmp *{animation:none!important;transition:none!important}';
    box.id = 'nw-foto-tmp'; D.head.appendChild(st);
    /* el marco (v77-fr) no va: en la carga la luciérnaga se ve sola y grande */
    var capas = '', svgs = box.querySelectorAll('svg'), L = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i < svgs.length; i++) {
      var s = svgs[i];
      if (s.parentNode && s.parentNode.closest && s.parentNode.closest('svg')) continue;
      if (s.classList && s.classList.contains('v77-fr')) continue;
      var cs = getComputedStyle(s);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      var r = s.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      L.push([s, r, cs.opacity]);
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
      /* g57i · lo que se dibuja fuera de la caja (alas premium, brillos) también cuenta para el encuadre */
      try { var bb = s.getBBox(), vb = s.viewBox && s.viewBox.baseVal; if (bb && vb && vb.width > 0 && vb.height > 0) { var sc = Math.min(r.width / vb.width, r.height / vb.height), ox0 = r.left + (r.width - vb.width * sc) / 2, oy0 = r.top + (r.height - vb.height * sc) / 2;
        x0 = Math.min(x0, ox0 + (bb.x - vb.x) * sc); y0 = Math.min(y0, oy0 + (bb.y - vb.y) * sc); x1 = Math.max(x1, ox0 + (bb.x + bb.width - vb.x) * sc); y1 = Math.max(y1, oy0 + (bb.y + bb.height - vb.y) * sc); } } catch (e) {}
    }
    var k = L.length ? px / Math.max(x1 - x0, y1 - y0) : 1, ox = (px - (x1 - x0) * k) / 2, oy = (px - (y1 - y0) * k) / 2;
    L.forEach(function (q) {
      var r = q[1], c = q[0].cloneNode(true);
      c.removeAttribute('class');
      c.setAttribute('width', (r.width * k).toFixed(1)); c.setAttribute('height', (r.height * k).toFixed(1));
      c.setAttribute('style', 'position:absolute;left:' + (ox + (r.left - x0) * k).toFixed(1) + 'px;top:' + (oy + (r.top - y0) * k).toFixed(1) + 'px;overflow:visible' + (+q[2] < 1 ? ';opacity:' + q[2] : ''));
      capas += c.outerHTML;
    });
    var defs = conDefs(capas, box);
    D.body.removeChild(box); st.parentNode.removeChild(st);
    if (!capas) return '';
    var out = '<div style="position:relative;width:' + px + 'px;height:' + px + 'px">' + (defs ? '<svg width="0" height="0" style="position:absolute"><defs>' + defs + '</defs></svg>' : '') + capas + '</div>';
    /* ids propios (nwcg-…) para no chocar con los dibujos de la app mientras la carga sigue a la vista */
    return out.replace(/ id="([^"]+)"/g, ' id="nwcg-$1"').replace(/url\(#([^)]+)\)/g, 'url(#nwcg-$1)').replace(/href="#([^"]+)"/g, 'href="#nwcg-$1"')
      .replace(/ (role|aria-label)="[^"]*"/g, '');
  };
  /* En el equipo se guarda como imagen (PNG): unas alas premium en SVG pesan más de 200 KB. */
  function aPng(html, px, cb) {
    /* luciérnaga nueva: sus piezas son imágenes; se meten adentro del dibujo antes de pasarlo a PNG */
    if (window.NW_FF2 && !NW_FF2.listo) { NW_FF2.ready().then(function () { aPng(html, px, cb); }); return; }
    if (window.NW_FF2 && !NW_FF2.ok) return cb('');   /* sin las piezas (por ejemplo, por file://) no se guarda una foto incompleta */
    var vec = window.NW_CARGA_FOTO(html, px);
    if (!vec) return cb('');
    var tmp = D.createElement('div'); tmp.innerHTML = vec;
    var defsEl = tmp.querySelector('defs'), defs = defsEl ? defsEl.innerHTML : '';
    var capas = [].filter.call(tmp.firstChild.children, function (e) { return e.tagName.toLowerCase() === 'svg' && e.getAttribute('width') !== '0'; });
    var esc = 2, cv = D.createElement('canvas'); cv.width = cv.height = px * esc;
    var g = cv.getContext('2d'), pend = capas.length, imgs = [];
    if (!pend) return cb('');
    capas.forEach(function (c, i) {
      var st = c.getAttribute('style') || '', x = parseFloat((/left:([\d.\-]+)px/.exec(st) || [0, 0])[1]), y = parseFloat((/top:([\d.\-]+)px/.exec(st) || [0, 0])[1]);
      var op = parseFloat((/opacity:([\d.]+)/.exec(st) || [0, 1])[1]);
      var cl = c.cloneNode(true); cl.removeAttribute('style'); cl.setAttribute('overflow', 'visible');
      /* g57i · una imagen SVG no dibuja nada fuera de su caja (aunque diga overflow:visible): las alas premium
         y sus brillos salen de la caja y quedaban cortadas en un rectángulo. Se agranda la caja un 40 % por lado. */
      var W0 = +c.getAttribute('width'), H0 = +c.getAttribute('height'), vb = (cl.getAttribute('viewBox') || ('0 0 ' + W0 + ' ' + H0)).split(/[\s,]+/).map(Number), PAD = .4;
      if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) { cl.setAttribute('viewBox', (vb[0] - vb[2] * PAD) + ' ' + (vb[1] - vb[3] * PAD) + ' ' + vb[2] * (1 + 2 * PAD) + ' ' + vb[3] * (1 + 2 * PAD)); cl.setAttribute('width', W0 * (1 + 2 * PAD)); cl.setAttribute('height', H0 * (1 + 2 * PAD)); x -= W0 * PAD; y -= H0 * PAD; } else PAD = 0;
      var xml = new XMLSerializer().serializeToString(cl);
      if (xml.indexOf('xmlns="http://www.w3.org/2000/svg"') < 0) xml = xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      if (xml.indexOf('xmlns:xlink') < 0) xml = xml.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
      var k = xml.indexOf('>') + 1; xml = xml.slice(0, k) + '<defs>' + defs + '</defs>' + xml.slice(k);
      if (window.NW_FF2) xml = NW_FF2.embed(xml);
      var im = new Image();
      imgs[i] = [im, x, y, W0 * (1 + 2 * PAD), H0 * (1 + 2 * PAD), op];
      im.onload = im.onerror = function () { if (--pend) return;
        try {
          g.translate(px * esc * .04, px * esc * .04); g.scale(.92, .92);   /* g57i · aire alrededor para que no se corten las alas en el borde */
          imgs.forEach(function (q) { if (!q[0].naturalWidth && !q[0].width) return; g.globalAlpha = q[5]; g.drawImage(q[0], q[1] * esc, q[2] * esc, q[3] * esc, q[4] * esc); });
          var u = cv.toDataURL('image/webp', 0.9); if (u.indexOf('data:image/webp') !== 0) u = cv.toDataURL('image/png');
          cb('<img src="' + u + '" width="' + px + '" height="' + px + '" alt="">');
        } catch (e) { cb(''); }
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    });
  }
  window.NW_CARGA_PNG = aPng;
  function guardarFoto() {
    try {
      if (!window.NW_SOCIAL || !NW_SOCIAL.me) return;
      /* solo si cambió el look (ropa, accesorio, marco, luz, alas): si no, no gasta nada */
      var firma = ''; try { firma = JSON.stringify(NW_SOCIAL.base().av); } catch (e) {}
      if (firma && firma === localStorage.getItem(KEY + 'k') && localStorage.getItem(KEY)) return;
      aPng(NW_SOCIAL.me(170), 170, function (foto) {
        try { if (foto && foto.length < 260000) { localStorage.setItem(KEY, foto); if (firma) localStorage.setItem(KEY + 'k', firma); } } catch (e) {}
      });
    } catch (e) {}
  }
  var ult = 0;
  function quizas() { var t = Date.now(); if (t - ult < 30000) return; ult = t; guardarFoto(); }
  addEventListener('pagehide', guardarFoto);
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') quizas(); });
  /* y una vez al rato de entrar, por si el navegador cierra sin avisar (iPhone) */
  addEventListener('load', function () { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(guardarFoto, { timeout: 3000 }); else guardarFoto(); }, 6000); });
})();
