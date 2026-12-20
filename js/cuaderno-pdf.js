/* Mi Luciérnaga · Etapa D · Abre un PDF en el celu y devuelve sus renglones para NW_LECTOR.
   pdf.js (Mozilla, licencia Apache 2.0) está en js/vendor/pdfjs y se descarga recién la primera vez que alguien sube un PDF.
   NW_PDF.lineas(archivo|ArrayBuffer, {alAvanzar(pag, total)}) -> Promise<[[{t,h}]]>
   Por file:// el navegador no deja cargar módulos: ahí avisa (texto, planilla y dictado sí andan). */
(function () {
  'use strict';
  var lib = null, MAX_PAG = 60, MAX_MB = 20; /* g109: por archivo (se pueden subir 10 juntos) */
  function base() { var s = document.getElementById('nw-cpdf'); return s ? s.src.replace(/cuaderno-pdf\.js.*$/, '') : 'js/'; }
  function cargar() {
    if (lib) return lib;
    if (location.protocol === 'file:') return Promise.reject(Object.assign(new Error('file'), { code: 'file' }));
    var b = base() + 'vendor/pdfjs/';
    lib = import(b + 'pdf.min.mjs').then(function (m) { m.GlobalWorkerOptions.workerSrc = b + 'pdf.worker.min.mjs'; return m; })
      .catch(function (e) { lib = null; throw e; });
    return lib;
  }
  function datos(x) {
    if (x instanceof ArrayBuffer) return Promise.resolve(x);
    if (x && x.arrayBuffer) return x.arrayBuffer();
    return Promise.reject(new Error('archivo'));
  }
  function lineas(x, o) {
    o = o || {};
    if (x && x.size > MAX_MB * 1048576) return Promise.reject(Object.assign(new Error('grande'), { code: 'grande' }));
    return Promise.all([cargar(), datos(x)]).then(function (r) {
      var pdfjs = r[0];
      return pdfjs.getDocument({ data: new Uint8Array(r[1]), isEvalSupported: false, disableFontFace: true, useSystemFonts: false }).promise.then(function (doc) {
        if (doc.numPages > MAX_PAG) { doc.destroy(); throw Object.assign(new Error('largo'), { code: 'largo', pags: doc.numPages }); }
        var out = [], p = 0;
        function una() {
          p++;
          if (p > doc.numPages) { doc.destroy(); return out; }
          return doc.getPage(p).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
            var rows = [];
            tc.items.forEach(function (it) {
              if (!it.str) return;
              var y = Math.round(it.transform[5]), h = Math.round(Math.abs(it.transform[3])), r = null;
              for (var i = 0; i < rows.length; i++) if (Math.abs(rows[i].y - y) <= 2) { r = rows[i]; break; }
              if (!r) { r = { y: y, parts: [], h: 0 }; rows.push(r); }
              r.parts.push({ x: it.transform[4], s: it.str }); if (h > r.h) r.h = h;
            });
            rows.sort(function (a, b) { return b.y - a.y; });
            out.push(rows.map(function (r) { return { t: r.parts.sort(function (a, b) { return a.x - b.x; }).map(function (q) { return q.s; }).join('').replace(/\s+/g, ' ').trim(), h: r.h }; }).filter(function (l) { return l.t; }));
            if (o.alAvanzar) try { o.alAvanzar(p, doc.numPages); } catch (e) {}
            return una();
          });
        }
        return una().then(function (pags) {
          var n = pags.reduce(function (s, pg) { return s + pg.length; }, 0);
          if (!n) throw Object.assign(new Error('sin texto'), { code: 'imagen' }); /* PDF escaneado: es una foto, hay que leer letras */
          return pags;
        });
      });
    });
  }
  window.NW_PDF = { lineas: lineas, cargar: cargar, MAX_PAG: MAX_PAG, MAX_MB: MAX_MB };
})();
