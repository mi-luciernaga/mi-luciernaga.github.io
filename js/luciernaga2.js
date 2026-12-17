/* Mi Luciérnaga · la luciérnaga nueva (pintada, en piezas) en toda la app.
   - Reemplaza el dibujo de NW_firefly por piezas WebP (img/ff/): cuerpo, cuello, cabeza, cara según el ánimo,
     panza con la luz puesta (11 colores), 4 alas que aletean y el accesorio, si ya tiene dibujo nuevo.
   - Lo comprado no cambia: ropa y alas viejas quedan guardadas y vuelven cuando tengan su dibujo nuevo.
   - Interruptor: localStorage 'nw:ff' = 'viejo' (o ?ff=viejo) deja la luciérnaga de antes. */
(function () {
  'use strict';
  var off = false;
  try { off = /[?&]ff=viejo/.test(location.search) || localStorage.getItem('nw:ff') === 'viejo'; } catch (e) {}
  if (off) return;
  /* la foto guardada de la pantalla de carga tiene la luciérnaga de antes: se vuelve a sacar */
  try { if (localStorage.getItem('nw:carga:ffv') !== 'l2') { localStorage.removeItem('nw:carga:ff'); localStorage.removeItem('nw:carga:ffk'); localStorage.setItem('nw:carga:ffv', 'l2'); }   /* g57i · l2: se rehace la foto sin cortes */ } catch (e) {}
  var D = {"cuerpo":[0,0,309.7,779.0],"cuello":[104.5,282,104.5,100],"cabeza":[2,-16,294,369],"panza":[68.7,440,166.6,247.3],"caras":{"feliz":[5.0,77.8,294.0,268.2,152.0,213.3,142.6,101.9],"picara":[5.0,85.6,294.0,260.4,152.0,217.3,142.6,98.9],"cerrados":[5.0,89.3,294.0,256.7,152.0,216.9,142.6,97.5],"sorpresa":[5.0,87.2,294.0,258.8,152.0,221.3,142.6,98.4],"triste":[5.0,88.4,294.0,257.6,152.0,222.3,142.6,97.9],"cansada":[5.0,98.8,294.0,247.2,152.0,220.2,142.6,93.9]},"alas":{"ui":{"at":[168,352],"base":-8,"s":0.62,"img":[-2.5,-220.1,366.4,244.3]},"ud":{"at":[136,352],"base":8,"s":0.62,"img":[-363.9,-218.2,365.2,244.3]},"li":{"at":[164,372],"base":4,"s":0.6,"img":[-4.8,-37.8,295.2,178.2]},"ld":{"at":[140,372],"base":-4,"s":0.6,"img":[-289.2,-38.4,292.8,178.2]}},"acc":{"horns":[2.0,27.2,300,205.8,""],"faroles":[37.0,36.8,230,151.2,""],"cometa":[27.0,12.8,290,175.2,""],"galera":[-8.0,-13.5,320,235.5,"h"],"fire":[27.0,10.7,250,182.3,""],"crystal":[27.0,17.3,250,175.7,""],"stars":[32.0,38.1,240,149.9,""],"ffcrown":[17.0,44.6,270,148.4,""],"laurel":[-3.0,46.5,310,181.5,""],"pirate":[-13.0,-76.2,350,308.2,"h"],"flowers":[7.0,29.9,290,173.1,""],"ice":[22.0,10.6,260,185.4,""],"magic":[-8.0,-34.1,320,260.1,"h"],"halo":[47.0,14.9,210,125.1,""],"helm":[-8.0,-8.1,320,246.1,"h"],"crown":[37.0,30.8,230,167.2,""],"moon":[27.0,40.9,250,167.1,""],"night":[7.0,-17.1,330,255.1,"h"],"ninja":[7.0,0.4,310,239.6,""],"scarf":[52.0,298,200,202.4,"n"],"beret":[-3.0,12.3,300,192.7,"h"],"chef":[17.0,-7.7,270,212.7,"h"],"cowboy":[-28.0,5.0,360,215.0,"h"],"grad":[-13.0,-18.9,330,236.9,"h"],"cat":[17.0,-9.1,270,212.1,""],"phones":[-13.0,18.3,330,293.7,""],"bellota":[-3.0,-19.4,310,259.4,"h"]}};
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = new URL('../img/ff/', SRC).href, V = '?v=l1';
  var url = function (n) { return BASE + n + '.webp' + V; };
  /* ánimos de la app → cara */
  var CARA = { happy: 'feliz', joy: 'cerrados', wink: 'picara', loved: 'cerrados', proud: 'picara', determined: 'picara', thinking: 'feliz',
    surprised: 'sorpresa', frustrated: 'cansada', disappointed: 'triste', sad: 'triste', serene: 'cerrados', tired: 'cansada', uff: 'cansada' };
  var LUCES = ['siempre', 'vela', 'amanecer', 'bosque', 'luna', 'brasa', 'aurora', 'prisma', 'faro', 'constelacion', 'nebulosa'];
  function luzDe(o) {
    var k = o && o.luz != null ? o.luz : window.__NW_LZ;
    if (k == null) { try { k = window.NW_LUZ ? NW_LUZ.mia() : ''; } catch (e) { k = ''; } }
    try { if (window.NW_LUZ) k = NW_LUZ.from(k); } catch (e) {}
    return LUCES.indexOf(k) > 0 ? k : 'siempre';
  }
  var n = 0, S = 0.136, TX = 60 - 152 * S, TY = 80 * S;
  /* en los discos (avatares) se ve más de cerca: de las antenas a la luz */
  var CAJA = { cuerpo: [S, TX, TY], retrato: [0.18, 60 - 152 * 0.18, 50 * 0.18] };
  var img = function (name, r, ex) { return '<image href="' + url(name) + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" preserveAspectRatio="none"' + (ex || '') + '/>'; };
  function ala(k) {
    var A = D.alas[k];
    return '<g transform="translate(' + A.at[0] + ' ' + A.at[1] + ') rotate(' + A.base + ')"><g class="ff2-w ff2-w' + k + '">' + img('ala_' + k, A.img) + '</g></g>';
  }
  /* la figura entera en una caja de 120 (igual que el dibujo de antes) */
  function figura(size, o) {
    o = o || {}; var u = 'ff2c' + (++n), cara = CARA[o.mood] || 'feliz', F = D.caras[cara], acc = o.acc && D.acc[o.acc] ? o.acc : '', A = acc ? D.acc[acc] : null;
    var dim = size ? ' width="' + size + '" height="' + size + '"' : '', d = (o.delay || 0) % 4, K = CAJA[o.caja] || CAJA.cuerpo;
    var clip = '<clipPath id="' + u + '"><rect x="-600" y="-600" width="1500" height="' + (600 + F[5]) + '"/><ellipse cx="' + F[4] + '" cy="' + F[5] + '" rx="' + F[6] + '" ry="' + F[7] + '"/></clipPath>';
    var hat = A && A[4] === 'h' ? '<clipPath id="' + u + 'h"><rect x="-600" y="' + (D.cabeza[1] + 150) + '" width="1500" height="900"/></clipPath>' : '';
    var accImg = A ? img('acc_' + acc, A) : '';
    var s = '<svg class="ffp ff2 ' + (o.cls || '') + '"' + dim + ' viewBox="0 0 120 120" role="img" aria-label="Luciérnaga" data-m="' + (o.mood || 'happy') + '" data-caja="' + (o.caja || 'cuerpo') + '" style="--ff2d:-' + d.toFixed(2) + 's"><defs>' + clip + hat + '</defs>' +
      '<g transform="translate(' + K[1].toFixed(2) + ' ' + K[2].toFixed(2) + ') scale(' + K[0] + ')"><g class="ff2-b">' +
      (o.sinAlas ? '' : ala('ld') + ala('li') + ala('ud') + ala('ui')) +
      img('cuello', D.cuello) + img('cuerpo', D.cuerpo) + img('luz_' + luzDe(o), D.panza, ' class="ff2-luz"') +
      (A && A[4] === 'n' ? accImg : '') +
      '<g class="ff2-h">' + (hat ? '<g clip-path="url(#' + u + 'h)">' : '') + '<g clip-path="url(#' + u + ')">' + img('cabeza', D.cabeza) + '</g>' + (hat ? '</g>' : '') +
      img('cara_' + cara, [F[0], F[1], F[2], F[3]], ' class="ff2-cara" data-cara="' + cara + '"') +
      (cara !== 'cerrados' ? img('cara_cerrados', [D.caras.cerrados[0], D.caras.cerrados[1], D.caras.cerrados[2], D.caras.cerrados[3]], ' class="ff2-parpado"') : '') +
      (o.accEn === 'fig' && A && A[4] !== 'n' ? accImg : '') +
      '</g></g></g></svg>';
    return s;
  }
  /* accesorio solo (para la capa .v65-prop, que es la que se mueve según la rareza) */
  function accSvg(acc, caja) {
    var A = D.acc[acc], K = CAJA[caja] || CAJA.cuerpo; if (!A || A[4] === 'n') return '';
    return '<g transform="translate(' + K[1].toFixed(2) + ' ' + K[2].toFixed(2) + ') scale(' + K[0] + ')">' + img('acc_' + acc, A) + '</g>';
  }
  /* el dibujo de la cabeza de cada accesorio → su id (la figura de la app solo recibe el dibujo) */
  var HMAP = null;
  function accDeHead(h) {
    if (!h) return '';
    if (!HMAP) { HMAP = {}; try { NW_SOCIAL.src().ITEMS().forEach(function (i) { if (i.h) HMAP[i.h] = i.id; }); } catch (e) { HMAP = null; return ''; } }
    return HMAP[h] || '';
  }
  /* el accesorio llega con su id recién en NW_RARFIG(figura, item): ahí se vuelve a armar la figura con él */
  var RF = null;
  function rarfig(f, it) {
    if (typeof f === 'string' && it && it.id && f.indexOf('ff2') > -1) {
      var acc = D.acc[it.id] ? it.id : '', i = f.indexOf('<svg class="ffp ff2'), j = i > -1 ? f.indexOf('</svg>', i) : -1;
      if (i > -1 && j > -1) {
        var m = (/data-m="([a-z]*)"/.exec(f.slice(i, j)) || [0, 'happy'])[1];
        var cj = /data-caja="([a-z]*)"/.exec(f.slice(i, j)); cj = cj ? cj[1] : 'cuerpo';
        f = f.slice(0, i) + figura(0, { mood: m, acc: acc, caja: cj }) + f.slice(j + 6);
        f = f.replace(/<svg class="v65-prop" viewBox="0 0 120 120">[\s\S]*?<\/svg>/, '<svg class="v65-prop" viewBox="0 0 120 120">' + (acc ? accSvg(acc, cj) : '') + '</svg>');
      }
    }
    return RF ? RF(f, it) : f;
  }
  /* Chispa como ilustración (consejos, juegos, materias): una pose según el momento.
     Con {yo:1} se dibuja la figura de la persona (con su luz). Los avatares pasan por NW_V68.fig. */
  var POSES = {"pocion":[286,315],"libros":[246,320],"volar":[320,200],"leer":[320,318],"ensenar":[307,320],"magia":[320,302],"flores":[306,308],"senalar":[240,320],"dormir":[319,263],"alegria":[238,320],"pensar":[273,320],"estrella":[262,320],"festejo":[291,320]};
  var POSE = { happy: 'senalar', joy: 'festejo', wink: 'ensenar', loved: 'estrella', proud: 'alegria', determined: 'magia', thinking: 'pensar', surprised: 'pensar',
    frustrated: 'pocion', disappointed: 'pensar', sad: 'pensar', serene: 'flores', tired: 'dormir', uff: 'pocion', read: 'leer', books: 'libros' };
  function pose(size, o) {
    o = o || {}; var k = POSE[o.mood] || o.pose || 'volar'; if (!POSES[k]) k = 'volar';
    var dim = size ? ' width="' + size + '" height="' + size + '"' : '';
    return '<svg class="ffp ff2 ff2-pose ' + (o.cls || '') + '"' + dim + ' viewBox="0 0 120 120" role="img" aria-label="Chispa, la luciérnaga" data-m="' + (o.mood || '') + '"><image href="' + url('pose_' + k) + '" x="2" y="2" width="116" height="116" preserveAspectRatio="xMidYMid meet"/></svg>';
  }
  var mine = function (size, o) { o = o || {}; if (!o.yo) return pose(size, o); return figura(size, { mood: o.mood, cls: o.cls, delay: o.delay, luz: o.luz }); };
  mine._ff2 = 1; mine._nwNat = 1; mine._nwR0 = 1; mine.__lz = 1;
  /* una función de la app que otros módulos «envuelven»: queda la nueva (lo que intenten poner después se ignora o se guarda aparte) */
  function fijar(nombre, fn, alPoner) {
    var d = Object.getOwnPropertyDescriptor(window, nombre);
    if (d && d.get && d.get._ff2) return;
    var g = function () { return fn; }; g._ff2 = 1;
    try { Object.defineProperty(window, nombre, { configurable: true, get: g, set: function (v) { if (alPoner) alPoner(v); } }); } catch (e) { window[nombre] = fn; }
  }
  /* alas de la tienda con dibujo nuevo (hoja de 12 de Pablo): [ancho, alto, raíz x, raíz y] del ala izquierda; la derecha es su espejo */
  var TW = {"rocio":[194,239,181,139],"aurora":[191,236,178,145],"brisa":[198,238,185,146],"fenix":[199,253,186,145],"cristal":[192,241,179,118],"constelacion":[196,251,183,151],"ocaso":[203,245,190,144],"espiritu":[200,265,187,149],"sol":[190,249,177,136],"dragon":[227,239,214,134],"vitral":[194,244,181,137],"luna":[198,240,185,123],"palabras":[172,171,163,98],"eclipse":[121,162,111,76],"fragmento":[139,164,130,88]}, TWR = [50, 80], TWH = 104;
  function alasTienda() {
    var NWW = window.NW_WINGS; if (!NWW || !NWW.W || alasTienda._ok) return;
    Object.keys(TW).forEach(function (id) {
      var w = NWW.W[id], t = TW[id]; if (!w) return;
      var k = TWH / t[1], x = TWR[0] - t[2] * k, y = TWR[1] - t[3] * k;
      w.draw = function () { var u = url('ala_t_' + id); return '<image href="' + (DATA[u] || u) + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (t[0] * k).toFixed(1) + '" height="' + (t[1] * k).toFixed(1) + '"/>'; };
      delete w.back;
    });
    alasTienda._ok = 1;
  }
  /* NW_WINGS se crea después (en el cuerpo de la página): al llegar, le ponemos los dibujos nuevos antes de que se dibuje nada */
  (function () {
    if (window.NW_WINGS) return;
    try {
      var v; Object.defineProperty(window, 'NW_WINGS', { configurable: true, get: function () { return v; }, set: function (x) { v = x; alasTienda._ok = 0; alasTienda(); } });
    } catch (e) {}
  })();
  function instalar() {
    alasTienda();
    fijar('NW_firefly', mine);
    fijar('NW_ROPA', function (s) { return s; });
    if (!rarfig._puesto) { RF = window.NW_RARFIG || null; rarfig._puesto = 1; fijar('NW_RARFIG', rarfig, function (v) { if (v !== rarfig) RF = v; }); }
    fijar('NW_fireflyMood', function (s, mood) {
      var c = CARA[mood] || 'feliz', F = D.caras[c];
      s = String(s); if (s.indexOf('ff2-pose') > -1) { var k = POSE[mood] || 'volar'; return POSES[k] ? s.replace(/pose_[a-z]+\.webp/, 'pose_' + k + '.webp') : s; }
      return s.replace(/cara_[a-z]+\.webp/, 'cara_' + c + '.webp').replace(/data-cara="[a-z]+"/, 'data-cara="' + c + '"');
    });
    var N = window.NW_V68;
    if (N && N.fig && !N.fig._ff2) {
      var fig = function (o) {
        o = o || {}; var acc = accDeHead(o.head), A = acc ? D.acc[acc] : null;
        var f = figura(0, { mood: o.mood || 'happy', acc: acc, delay: o.delay, caja: 'retrato' });
        return '<span class="v65-fig ' + (o.c || '') + '" style="' + (o.st || '') + '" aria-hidden="true">' + f + '<svg class="v65-prop" viewBox="0 0 120 120">' + (acc ? accSvg(acc, 'retrato') : '') + '</svg></span>';
      };
      fig._ff2 = 1; N.fig = fig;
    }
    document.documentElement.classList.add('ff2-on');
    if (document.readyState !== 'loading') recambio();
  }
  function recambio() {
    [].forEach.call(document.querySelectorAll('svg.ffp:not(.ff2)'), function (el) {
      var w = el.getAttribute('width'); try { el.outerHTML = pose(w ? +w : 0, { cls: (el.getAttribute('class') || '').replace(/\bffp\b/, '').trim() }); } catch (e) {}
    });
  }
  instalar();
  document.addEventListener('DOMContentLoaded', recambio);
  /* algunos módulos se arman más tarde: volver a enganchar la figura cuando aparezcan */
  var vueltas = 0, t = setInterval(function () { instalar(); if (++vueltas > 20) clearInterval(t); }, 500);

  /* para dibujar en un lienzo (foto de la pantalla de carga, Arenas): las imágenes van adentro del SVG */
  var DATA = {}, LISTA = null, PROM = null;
  function todas() {
    if (LISTA) return LISTA;
    var l = ['cuello', 'cuerpo', 'cabeza', 'ala_ui', 'ala_ud', 'ala_li', 'ala_ld'];
    Object.keys(D.caras).forEach(function (c) { l.push('cara_' + c); });
    LUCES.forEach(function (k) { l.push('luz_' + k); });
    Object.keys(TW).forEach(function (k) { l.push('ala_t_' + k); });
    Object.keys(D.acc).forEach(function (k) { l.push('acc_' + k); });
    return LISTA = l;
  }
  /* solo las alas de la tienda, ya adentro (para la portada: sus alas se dibujan como imágenes armadas) */
  var PROMA = null;
  function alas() {
    if (PROMA) return PROMA;
    PROMA = Promise.all(Object.keys(TW).map(function (k) {
      var u = url('ala_t_' + k); if (DATA[u]) return;
      return fetch(u).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b) return; return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { DATA[u] = fr.result; res(); }; fr.onerror = function () { res(); }; fr.readAsDataURL(b); });
      }).catch(function () {});
    }));
    return PROMA;
  }
  function ready() {
    if (PROM) return PROM;
    PROM = Promise.all(todas().map(function (nm) {
      return fetch(url(nm)).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b) return; return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { DATA[url(nm)] = fr.result; res(); }; fr.onerror = function () { res(); }; fr.readAsDataURL(b); });
      }).catch(function () {});
    })).then(function () { api.listo = true; api.ok = Object.keys(DATA).length > 20; });
    return PROM;
  }
  function embed(s) {
    if (typeof s !== 'string' || s.indexOf(BASE) < 0) return s;
    return s.replace(/href="([^"]+)"/g, function (m, h) { var x = h.replace(/&amp;/g, '&'); return DATA[x] ? 'href="' + DATA[x] + '"' : m; });
  }
  function embedDeep(o) {
    if (typeof o === 'string') return embed(o);
    if (o && typeof o === 'object') { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) o[k] = embedDeep(o[k]); }
    return o;
  }
  /* de espaldas (Duelo y El Canto): el casco tapa la cara, las alas van por delante */
  function espalda(acc, luz, sinAlas) {
    var F = D.caras.feliz, A = acc && D.acc[acc] ? D.acc[acc] : null, K = CAJA.cuerpo, u = 'ff2e' + (++n);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="340" height="340"><defs><radialGradient id="' + u + '" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#5A4426"/><stop offset=".7" stop-color="#33240F"/><stop offset="1" stop-color="#1E140A"/></radialGradient></defs>' +
      '<g transform="translate(' + K[1].toFixed(2) + ' ' + K[2].toFixed(2) + ') scale(' + K[0] + ')">' +
      img('cuello', D.cuello) + img('cuerpo', D.cuerpo) + img('luz_' + (LUCES.indexOf(luz) > 0 ? luz : 'siempre'), D.panza) +
      img('cabeza', D.cabeza) + '<ellipse cx="' + F[4] + '" cy="' + (F[5] - 20) + '" rx="' + (F[6] * .86) + '" ry="' + (F[7] * 1.12) + '" fill="url(#' + u + ')" stroke="#140C05" stroke-width="6"/>' +
      '<path d="M' + (F[4] - 60) + ' ' + (F[5] - 70) + 'q60 -40 120 0" fill="none" stroke="#C9A060" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>' +
      (A && A[4] !== 'n' ? img('acc_' + acc, A) : '') +
      (sinAlas ? '' : '<g opacity=".9">' + ala('ld') + ala('li') + ala('ud') + ala('ui') + '</g>') + '</g></svg>';
  }
  var api = { figura: figura, pose: pose, espalda: espalda, accSvg: accSvg, alas: alas, tw: TW, ready: ready, embed: embed, embedDeep: embedDeep, datos: D, url: url, cara: CARA, listo: false };
  window.NW_FF2 = api;
})();
