/* Mi Luciérnaga · Etapa G (entrega 2) · Arte real de cada luciérnaga para las Arenas.
   Dibuja la luciérnaga con el mismo código de la app (ropa, accesorio, luz, capa y alas) en una
   caja escondida, y la convierte en dibujos SVG sueltos que las Arenas pasan a su lienzo:
   - body: todo menos las alas (cuerpo, ropa, accesorio, luz, capa)
   - wl / wr: ala izquierda y derecha (para que aleteen)
   - acc: solo el accesorio (para la vista de espaldas)
   Se hace una sola vez por luciérnaga y por sesión (caché en memoria). */
(function () {
  'use strict';
  var D = document, NS = 'http://www.w3.org/2000/svg', CACHE = {}, HOST = null, PX = 240, ESC = 2; /* ESC: tamaño propio del SVG (×2), así se ve nítido en pantallas de alta densidad */
  var PROPS = ['fill', 'stroke', 'opacity', 'fill-opacity', 'stroke-opacity', 'stroke-width', 'visibility', 'mix-blend-mode', 'stop-color', 'stop-opacity'];

  function host() {
    if (HOST) return HOST;
    var st = D.createElement('style');
    st.textContent = '#nwar-host{position:fixed;left:-4000px;top:0;width:600px;height:600px;pointer-events:none;contain:layout paint;z-index:-1}' +
      '#nwar-host,#nwar-host *{animation:none!important;transition:none!important}';
    D.head.appendChild(st);
    HOST = D.createElement('div'); HOST.id = 'nwar-host'; HOST.setAttribute('aria-hidden', 'true');
    D.body.appendChild(HOST); return HOST;
  }

  /* copia un <svg> de la página con los estilos que le pone el CSS de la app escritos adentro */
  function copia(svg) {
    var cl = svg.cloneNode(true), a = [svg].concat([].slice.call(svg.querySelectorAll('*'))), b = [cl].concat([].slice.call(cl.querySelectorAll('*')));
    var fuera = [];
    for (var i = 0; i < a.length; i++) {
      var o = a[i], c = b[i];
      if (!c) continue;
      var cs = getComputedStyle(o);
      var tag = o.tagName.toLowerCase();
      if (cs.display === 'none' && tag !== 'svg' && !/^(defs|lineargradient|radialgradient|stop|clippath|mask|filter|pattern|symbol)$/.test(tag) && !o.closest('defs,clipPath,mask,pattern,symbol,filter')) { fuera.push(c); continue; }
      if (o.closest('defs') && tag !== 'stop') continue;
      var s = '';
      for (var k = 0; k < PROPS.length; k++) {
        var p = PROPS[k], v = cs.getPropertyValue(p);
        if (!v) continue;
        if (p === 'mix-blend-mode' && v === 'normal') continue;
        if (p === 'visibility' && v === 'visible') continue;
        if ((p === 'stop-color' || p === 'stop-opacity') && tag !== 'stop') continue;
        if (p === 'opacity' && v === '1') continue;
        s += p + ':' + v + ';';
      }
      if (cs.filter && cs.filter !== 'none') s += 'filter:' + cs.filter + ';';
      if (!o.hasAttribute('transform') && cs.transform && cs.transform !== 'none' && i > 0) s += 'transform:' + cs.transform + ';transform-origin:' + cs.transformOrigin + ';transform-box:' + cs.transformBox + ';';
      c.setAttribute('style', s);
      c.removeAttribute('class');
    }
    fuera.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    return cl;
  }

  /* agrega las definiciones (degradados, recortes) que el dibujo usa pero viven en otra parte de la página */
  function conDefs(svg) {
    var txt = new XMLSerializer().serializeToString(svg), faltan = {}, re = /url\(["']?#([^"')]+)["']?\)|href="#([^"]+)"/g, m;
    var tiene = {}; [].forEach.call(svg.querySelectorAll('[id]'), function (e) { tiene[e.id] = 1; });
    var defs = D.createElementNS(NS, 'defs'), n = 0;
    function buscar(t) { var r; re.lastIndex = 0; while ((r = re.exec(t))) { var id = r[1] || r[2]; if (tiene[id] || faltan[id]) continue; var e = D.getElementById(id); if (!e) continue; faltan[id] = 1; var c = e.cloneNode(true); defs.appendChild(c); n++; tiene[id] = 1; buscar(new XMLSerializer().serializeToString(c)); } }
    buscar(txt);
    if (n) svg.insertBefore(defs, svg.firstChild);
    return svg;
  }

  function rel(el, c) { var r = el.getBoundingClientRect(); return { x: r.left - c.x, y: r.top - c.y, w: r.width, h: r.height }; }
  function caja(svg, R) {
    var o = D.createElementNS(NS, 'svg');
    o.setAttribute('x', R.x.toFixed(2)); o.setAttribute('y', R.y.toFixed(2)); o.setAttribute('width', R.w.toFixed(2)); o.setAttribute('height', R.h.toFixed(2));
    o.setAttribute('viewBox', svg.getAttribute('viewBox') || ('0 0 ' + R.w + ' ' + R.h)); o.setAttribute('overflow', 'visible');
    var pa = svg.getAttribute('preserveAspectRatio'); if (pa) o.setAttribute('preserveAspectRatio', pa);
    var c = copia(svg); while (c.firstChild) o.appendChild(c.firstChild);
    var st = c.getAttribute('style'); if (st) o.setAttribute('style', st);
    return o;
  }
  function doc(kids, B) {
    var s = D.createElementNS(NS, 'svg');
    s.setAttribute('xmlns', NS); s.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    s.setAttribute('viewBox', B.x.toFixed(1) + ' ' + B.y.toFixed(1) + ' ' + B.w.toFixed(1) + ' ' + B.h.toFixed(1));
    s.setAttribute('width', Math.ceil(B.w * ESC)); s.setAttribute('height', Math.ceil(B.h * ESC));
    kids.forEach(function (k) { s.appendChild(k); });
    conDefs(s);
    return new XMLSerializer().serializeToString(s);
  }
  function union(rs) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; rs.forEach(function (r) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }

  /* tres cuartos: la misma luciérnaga, girada hacia la derecha (para pelear de costado, como en El Bruto).
     Se toca el dibujo real: la cara se corre hacia el costado, el ojo de atrás se achica, el cachete
     y la mano de atrás se esconden, las antenas acompañan, y todo el cuerpo se angosta un poco. */
  function girar(avEl) {
    var ffp = avEl.querySelector('svg.ffp'); if (!ffp) return;
    var ojos = ffp.querySelector('g.ffp-eyes'), cara = ojos && ojos.parentNode;
    if (cara && cara !== ffp) {
      cara.setAttribute('transform', 'translate(10 2)');
      [].forEach.call(cara.querySelectorAll('circle'), function (c) { var cx = +c.getAttribute('cx'); if (cx && cx < 60) { c.setAttribute('r', (+c.getAttribute('r') * .78).toFixed(2)); c.setAttribute('cx', (cx + 2.4).toFixed(2)); } });
      [].forEach.call(cara.querySelectorAll('ellipse'), function (e) { var cx = +e.getAttribute('cx'); if (cx && cx < 48) e.setAttribute('opacity', '0'); });
    }
    [].forEach.call(ffp.querySelectorAll('circle.ffp-tip'), function (c) { c.setAttribute('transform', 'translate(5 0)'); });
    [].forEach.call(ffp.querySelectorAll('path'), function (p) { if (/^M52 21Q46/.test(p.getAttribute('d') || '')) p.setAttribute('transform', 'translate(5 0)'); });
    [].forEach.call(ffp.querySelectorAll('circle'), function (c) { if (+c.getAttribute('cx') < 36 && +c.getAttribute('cy') > 80) c.setAttribute('opacity', '0'); });
  }
  function torcer(o, corre) {
    var vb = (o.getAttribute('viewBox') || '0 0 120 120').split(/[ ,]+/).map(Number), cx = vb[0] + vb[2] / 2, sh = corre ? 5 * vb[2] / 120 : 0;
    var g = D.createElementNS(NS, 'g'); g.setAttribute('transform', 'translate(' + (cx + sh).toFixed(2) + ' 0) scale(.84 1) translate(' + (-cx).toFixed(2) + ' 0)');
    [].slice.call(o.childNodes).forEach(function (n) { if (n.nodeName.toLowerCase() !== 'defs') g.appendChild(n); });
    o.appendChild(g); return o;
  }
  /* av = «accesorio|marco|luz|espalda|ropa~alas^escalón» (lo mismo que viaja en el ranking) */
  function partes(av, mood, giro) {
    av = String(av || ''); mood = mood || 'determined'; giro = giro ? 1 : 0; var ck = av + '#' + mood + (giro ? '#34' : ''); if (CACHE[ck]) return CACHE[ck];
    var a = av.split('|'), h = host(), out = null;
    try {
      /* en los modos de juego se ve la ropa, el accesorio y las alas; lo Premium (capas, auras, mascotas de adorno) es solo para el perfil */
      h.innerHTML = NW_SOCIAL.avatar(PX, a[0] || '', a[1] || '', mood, a[2] || '', '', a[4] || '');
      var avEl = h.querySelector('.v77-av'); if (!avEl) return null;
      var fig = avEl.querySelector('.v65-fig'), fr = fig.getBoundingClientRect(), C = { x: fr.left + fr.width / 2, y: fr.top + fr.height / 2 };
      /* alas comunes (sin alas compradas): vienen dentro del dibujo del cuerpo; las sacamos aparte para que aleteen y se vean de espaldas */
      var base = null;
      if (!avEl.querySelector('x-wg.nwwg-o')) {
        var ffp = avEl.querySelector('svg.ffp'), gl = ffp && ffp.querySelector('g.ffp-w.l'), gr = ffp && ffp.querySelector('g.ffp-w.r');
        if (gl && gr && getComputedStyle(gl).display !== 'none') {
          var Rf = rel(ffp, C), pg = gl.parentNode;
          var ala = function (g, vb) {
            var k = Rf.w / 120, R = { x: Rf.x + vb[0] * k, y: Rf.y + vb[1] * k, w: vb[2] * k, h: vb[3] * k };
            var o = D.createElementNS(NS, 'svg'); o.setAttribute('x', 0); o.setAttribute('y', 0); o.setAttribute('width', R.w.toFixed(2)); o.setAttribute('height', R.h.toFixed(2)); o.setAttribute('viewBox', vb.join(' ')); o.setAttribute('overflow', 'visible');
            var w = D.createElementNS(NS, 'g'); ['stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap'].forEach(function (a) { var v = pg.getAttribute && pg.getAttribute(a); if (v) w.setAttribute(a, v); });
            if (!w.getAttribute('stroke')) { w.setAttribute('stroke', '#1F2D1E'); w.setAttribute('stroke-width', '2.4'); w.setAttribute('stroke-linejoin', 'round'); }
            var cg = g.cloneNode(true); cg.removeAttribute('class'); w.appendChild(cg); o.appendChild(w);
            return { svg: doc([o], { x: 0, y: 0, w: R.w, h: R.h }), bb: [R.x, R.y, R.w, R.h] };
          };
          base = { l: ala(gl, [4, 18, 50, 50]), r: ala(gr, [66, 18, 50, 50]) }; base.l.pv = [.92, .9]; base.r.pv = [.08, .9];
          gl.parentNode.removeChild(gl); gr.parentNode.removeChild(gr);
        }
      }
      /* luciérnaga nueva (piezas): sus alas base también van aparte, para que aleteen (de frente detrás del cuerpo, de espaldas por delante) */
      if (!base && window.NW_FF2 && !avEl.querySelector('x-wg.nwwg-o')) {
        var f2 = avEl.querySelector('svg.ff2');
        if (f2 && f2.querySelector('g.ff2-w')) {
          try {
            var R2 = rel(f2, C), E2 = { x: R2.x - R2.w * .6, y: R2.y - R2.h * .4, w: R2.w * 2.2, h: R2.h * 1.8 };
            var ala2 = function (lado) {
              var ks = lado === 'l' ? ['ud', 'ld'] : ['ui', 'li'], piv = f2.querySelector('g.ff2-w' + ks[0]).parentNode.getScreenCTM();
              [].forEach.call(f2.querySelectorAll('g.ff2-w'), function (w) { w.setAttribute('data-ala', ks.some(function (k) { return w.classList.contains('ff2-w' + k); }) ? 'si' : 'no'); });
              var o = caja(f2, R2);                                                  /* (la copia pierde las clases: las alas se marcan antes) */
              [].slice.call(o.querySelectorAll('image,path,ellipse,circle,rect,use')).forEach(function (el) {
                var w = el.closest('[data-ala]'); if (!w || w.getAttribute('data-ala') !== 'si') el.parentNode.removeChild(el);
              });
              var px = piv.e - C.x, py = piv.f - C.y;
              return { svg: doc([o], E2), bb: [E2.x, E2.y, E2.w, E2.h], pv: [(px - E2.x) / E2.w, (py - E2.y) / E2.h] };
            };
            base = { l: ala2('l'), r: ala2('r') };
            [].slice.call(f2.querySelectorAll('g.ff2-w')).forEach(function (w) { var p = w.parentNode; p.parentNode.removeChild(p); });
          } catch (e3) { base = null; }
        }
      }
      if (giro) girar(avEl);
      /* capas del cuerpo, en el orden en que se pintan */
      var cuerpo = [], rects = [], acc = null, accR = null, capa = null, capaR = null;
      [].forEach.call(avEl.querySelectorAll('svg'), function (s) {
        if (s.parentNode.closest && s.parentNode.closest('svg')) return;           /* solo los <svg> de afuera */
        if (s.closest('x-wg') || s.classList.contains('v77-fr')) return;          /* alas aparte, sin marco */
        var cs = getComputedStyle(s); if (cs.display === 'none' || cs.visibility === 'hidden') return;
        var R = rel(s, C); if (R.w < 2 || R.h < 2) return;
        if (s.classList.contains('nwfxs')) return;                                 /* destellos de tarjeta: las Arenas dibujan los suyos */
        if (s.classList.contains('nwbk')) { capa = caja(s, { x: 0, y: 0, w: R.w, h: R.h }); capaR = R; return; } /* la capa va aparte: en las Arenas flamea */
        var esAcc = s.classList.contains('v65-prop'), cj = caja(s, R); if (giro) torcer(cj, esAcc);
        cuerpo.push(cj); rects.push(R);
        if (esAcc) { acc = caja(s, R); if (giro) torcer(acc, 1); accR = R; }
      });
      var B = rects.length ? union(rects) : { x: -10, y: -10, w: 20, h: 20 };
      out = { px: PX, esc: ESC, F: fr.width, body: doc(cuerpo, B), bb: [B.x, B.y, B.w, B.h] };
      if (acc) out.acc = { svg: doc([acc], accR), bb: [accR.x, accR.y, accR.w, accR.h] };
      if (capa) out.capa = { svg: doc([capa], { x: 0, y: 0, w: capaR.w, h: capaR.h }), bb: [capaR.x, capaR.y, capaR.w, capaR.h] };
      /* alas de afuera (las de adentro del disco son una copia recortada) */
      var wg = avEl.querySelector('x-wg.nwwg-o');
      if (wg) {
        ['l', 'r'].forEach(function (lado) {
          var s = wg.querySelector('x-wgs.' + lado + ' > svg'); if (!s) return;
          var R = rel(s, C), E = { x: 0, y: 0, w: R.w, h: R.h };
          /* las alas compradas se salen de su caja (se dibujan con overflow visible): medimos todo el dibujo para que no queden recortadas */
          try {
            var vb = (s.getAttribute('viewBox') || '').split(/[ ,]+/).map(Number), bx = s.getBBox();
            if (vb.length === 4 && vb[2] > 0 && bx.width > 0) {
              var k = R.w / vb[2], ky = R.h / vb[3], x0 = (bx.x - vb[0]) * k, y0 = (bx.y - vb[1]) * ky, x1 = x0 + bx.width * k, y1 = y0 + bx.height * ky, m = 6;
              E = { x: Math.min(0, x0) - m, y: Math.min(0, y0) - m, w: 0, h: 0 }; E.w = Math.max(R.w, x1) + m - E.x; E.h = Math.max(R.h, y1) + m - E.y;
            }
          } catch (e2) {}
          /* el giro del ala sigue en el mismo punto de siempre (cerca del cuerpo) */
          var pv0 = lado === 'l' ? [.9, .62] : [.1, .62], px = R.w * pv0[0], py = R.h * pv0[1];
          out['w' + lado] = { svg: doc([caja(s, { x: 0, y: 0, w: R.w, h: R.h })], E), bb: [R.x + E.x, R.y + E.y, E.w, E.h], pv: [(px - E.x) / E.w, (py - E.y) / E.h], grande: 1 };
        });
        var ga = wg.querySelector('x-wga'); if (ga) { out.aura = (ga.style.getPropertyValue('--g') || '').trim(); out.aura2 = (ga.style.getPropertyValue('--g2') || '').trim(); }
      }
      if (window.NW_FF2 && out.wl && typeof out.body === 'string') out.body = out.body.replace(/<g class="ff2-w[^"]*">(?:(?!<\/g>)[\s\S])*<\/g>/g, ''); /* con alas de la tienda se le sacan las alas base */
      if (base && !out.wl) { out.wl = base.l; out.wr = base.r; }
      out.acc0 = a[0] || '';
    } catch (e) { out = null; }
    h.innerHTML = '';
    if (out) CACHE[ck] = out;
    return out;
  }

  /* Arte nuevo de las Arenas (luchadora con esqueleto): el look de cada luciérnaga en piezas sueltas.
     - ropa: la prenda tal como la guarda la app ([defs, torso, detalles, capucha, cuello, encima])
     - wing: el ala izquierda (comprada o común) en el dibujo de 120 de la app, con su raíz
     - acc: el accesorio de frente, en el dibujo de 120 (centro de la cabeza en 60,41)
     Nada cambia en la app ni en lo que se guarda: se lee lo que la persona ya tiene puesto. */
  var LOOKC = {};
  function look(av) {
    av = String(av || ''); if (LOOKC[av]) return LOOKC[av];
    var a = av.split('|'), rw = (a[4] || '').split('~'), rid = rw[0] || '', wc = (rw[1] || '').split('^')[0], out = { acc0: a[0] || '' }, h = host();
    /* el ala viaja como código de 2 letras (lu = luna, fe = fénix…), igual que en el resto de la app */
    var WC = window.WGC || { rocio: 'rc', brisa: 'br', vitral: 'vi', luna: 'lu', ocaso: 'oc', espiritu: 'es', aurora: 'au', cristal: 'cr', sol: 'so', dragon: 'dr', palabras: 'pa', fenix: 'fe', eclipse: 'ec', fragmento: 'fg', constelacion: 'co' }, wid = '';
    for (var wk in WC) if (WC[wk] === wc.slice(0, 2)) wid = wk;
    if (!wid && window.NW_WINGS && NW_WINGS.W && NW_WINGS.W[wc]) wid = wc;
    try {
      var A = window.NWART3, sid = rid;
      if (!sid || sid === 'alemania' || !(A && A.shirt && A.shirt[sid])) sid = window.NW_ROPA_DEF || 'atardecer';
      if (A && A.shirt && A.shirt[sid]) { out.ropa = A.shirt[sid].slice(); out.rid = sid; }
      if (wid && window.NW_WINGS && NW_WINGS.W && NW_WINGS.W[wid]) { var sd = NW_WINGS.sides(wid, 240, { lod: 2 }); if (sd && sd.l) out.wing = { svg: sd.l, root: [46, 63], buy: 1, id: wid }; }
      h.innerHTML = NW_SOCIAL.avatar(PX, a[0] || '', a[1] || '', 'determined', a[2] || '', '', a[4] || '');
      var avEl = h.querySelector('.v77-av'), fig = avEl && avEl.querySelector('.v65-fig');
      if (fig) {
        var fr = fig.getBoundingClientRect(), C = { x: fr.left + fr.width / 2, y: fr.top + fr.height / 2 }, F = fr.width;
        /* alas comunes: el ala izquierda del dibujo de siempre */
        if (!out.wing) {
          var ffp = avEl.querySelector('svg.ffp'), gl = ffp && ffp.querySelector('g.ffp-w.l');
          if (gl && getComputedStyle(gl).display !== 'none') {
            gl.setAttribute('data-nwk', '1'); var c = copia(ffp), g2 = c.querySelector('[data-nwk]');
            if (g2) {
              g2.removeAttribute('data-nwk'); var tmp = D.createElementNS(NS, 'svg'), w = D.createElementNS(NS, 'g');
              w.setAttribute('stroke', '#1F2D1E'); w.setAttribute('stroke-width', '2.4'); w.setAttribute('stroke-linejoin', 'round'); w.setAttribute('stroke-linecap', 'round');
              var dfs = c.querySelector('defs'); if (dfs) tmp.appendChild(dfs.cloneNode(true));
              w.appendChild(g2); tmp.appendChild(w); conDefs(tmp);
              out.wing = { svg: [].map.call(tmp.childNodes, function (n) { return new XMLSerializer().serializeToString(n); }).join(''), root: [50, 64], buy: 0 };
            }
          }
        }
        /* accesorio de frente (los anteojos no: en tres cuartos quedarían corridos de los ojos) */
        var pr = avEl.querySelector('svg.v65-prop');
        if (pr && !/^(glass|sun)$/.test(out.acc0) && getComputedStyle(pr).display !== 'none') {
          var R = rel(pr, C), k = 120 / F, cj = caja(pr, { x: 0, y: 0, w: R.w, h: R.h }), s = D.createElementNS(NS, 'svg');
          s.appendChild(cj); conDefs(s);
          var inner = [].map.call(s.childNodes, function (n) { return new XMLSerializer().serializeToString(n); }).join('');
          out.acc = { svg: inner, bb: [R.x * k + 60, R.y * k + 60, R.w * k, R.h * k], px: [R.w, R.h] };
        }
      }
    } catch (e) { out.err = String(e && e.message || e); }
    h.innerHTML = '';
    LOOKC[av] = out; return out;
  }

  window.NW_ARENA_ART = { partes: partes, look: look, PX: PX, ESC: ESC };
})();
