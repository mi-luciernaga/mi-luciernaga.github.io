'use strict';
/* =====================================================================
   Arenas · g103 · CAMPEONES: cada tipo pelea con su propio insecto (arte de GPT aprobado por Pablo, 20/12/2026).
   Guardiana = escarabajo · Maga = mariposa · Ágil = libélula · Fuerte = mantis · Sanadora = polilla · Domadora (y quien
   todavía no eligió tipo) = la luciérnaga. Es SOLO el dibujo: no cambia daño, vida ni nada de simular().
   Una lámina por campeón (img/campeones/<k>.webp); se baja recién cuando hace falta. p = pose: [x, y, ancho, alto, anclaX, anclaY]
   (el ancla son las caderas en X y el piso en Y; en «vuela» y «pica», el piso queda más abajo: van en el aire).
   CAMP.de(ty) → clave · CAMP.clave(k, fase) → traduce un cuadro de siempre ('c_golpe', 'y:13', 'p:…') a una pose
   CAMP.dib(g, ty, pose, x, y, h, {flip, a, flash, sx, sy, rot}) → dibuja con los pies en (x, y) · false si aún no bajó
   ===================================================================== */
window.CAMP = (() => {
  const V = '?v=g103', REF = 340, C = {
    escarabajo: { rol: 'Tanque', fr: 'Aguanta todo y se cubre con su caparazón.', n: 'Escarabajo', ty: 'guardiana', alto: 1.1, mano: [0.356, 0.591], p: {"invoca":[0,0,254,364,153,364],"cura":[258,0,211,361,146,361],"carga":[473,0,251,356,168,356],"lanza":[728,0,282,351,150,351],"festeja":[1014,0,242,347,150,347],"quieta":[1260,0,228,340,158,340],"paso1":[0,368,232,339,134,339],"cubre":[236,368,247,336,140,336],"paso0":[487,368,244,315,135,315],"vuela":[735,368,344,309,179,311],"duele":[1083,368,215,302,147,302],"esquiva":[0,711,196,298,124,298],"golpe":[200,711,281,294,156,294],"pica":[485,711,251,277,117,295],"prepara":[740,711,242,267,174,267],"cae":[986,711,272,139,145,139]} },
    mariposa: { rol: 'Hechicera', fr: 'Lanza más hechizos que nadie, y pegan más.', n: 'Mariposa', ty: 'maga', alto: 1.12, mano: [0.318, 0.522], p: {"invoca":[0,0,265,344,179,344],"lanza":[269,0,292,341,172,341],"quieta":[565,0,257,340,201,340],"carga":[826,0,253,337,177,337],"cura":[1083,0,209,332,161,332],"paso0":[0,348,239,329,169,329],"festeja":[243,348,256,329,189,329],"golpe":[503,348,296,326,168,326],"paso1":[803,348,245,323,159,323],"duele":[1052,348,306,321,198,321],"prepara":[0,681,228,318,154,318],"cubre":[232,681,193,314,124,314],"esquiva":[429,681,294,313,186,313],"vuela":[727,681,290,305,185,309],"levanta":[1021,681,230,305,129,305],"pica":[0,1003,257,292,137,302],"cae":[261,1003,302,189,141,189]} },
    libelula: { rol: 'Veloz', fr: 'Golpea primero y casi no la tocan.', n: 'Libélula', ty: 'agil', alto: 1.12, mano: [0.371, 0.61], p: {"vuela":[0,0,291,402,195,357],"cura":[295,0,286,358,174,358],"cubre":[585,0,314,355,198,355],"invoca":[903,0,329,351,221,351],"carga":[0,406,314,349,191,349],"lanza":[318,406,353,349,215,349],"paso0":[675,406,274,341,173,341],"quieta":[953,406,289,340,203,340],"festeja":[0,759,301,329,203,329],"golpe":[305,759,265,318,164,318],"pica":[574,759,362,315,197,314],"prepara":[940,759,281,301,175,301],"duele":[1225,759,264,300,170,300],"paso1":[0,1092,269,297,170,297],"esquiva":[273,1092,285,297,187,297],"cae":[562,1092,312,145,166,145]} },
    mantis: { rol: 'Pegadora', fr: 'Sus guadañas hacen los golpes más fuertes.', n: 'Mantis', ty: 'fuerte', alto: 1.12, mano: [0.307, 0.602], p: {"esquiva":[0,0,332,373,218,373],"lanza":[336,0,293,354,178,354],"duele":[633,0,334,351,209,351],"paso0":[971,0,288,342,178,342],"paso1":[0,377,293,341,183,341],"quieta":[297,377,287,340,153,340],"festeja":[588,377,232,339,144,339],"prepara":[824,377,269,335,178,335],"pica":[1097,377,269,334,124,323],"invoca":[0,722,265,331,140,331],"cura":[269,722,228,331,140,331],"cubre":[501,722,263,331,148,331],"carga":[768,722,283,323,157,323],"vuela":[1055,722,299,321,169,317],"golpe":[0,1057,328,311,153,311],"cae":[332,1057,374,223,191,223]} },
    polilla: { rol: 'Sanadora', fr: 'Se cura mientras pelea y vuelve a la carga.', n: 'Polilla', ty: 'sanadora', alto: 1.14, mano: [0.252, 0.514], p: {"invoca":[0,0,275,393,185,393],"festeja":[279,0,282,370,175,370],"paso0":[565,0,258,345,184,345],"quieta":[827,0,247,340,184,340],"carga":[1078,0,235,340,196,340],"lanza":[0,397,286,339,189,339],"cubre":[290,397,219,339,123,339],"pica":[513,397,281,329,147,321],"duele":[798,397,254,327,173,327],"cura":[1056,397,243,327,175,327],"prepara":[0,740,283,326,177,326],"esquiva":[287,740,310,326,205,326],"vuela":[601,740,277,326,157,319],"golpe":[882,740,355,325,163,325],"cae":[0,1070,329,202,156,202]} },
    luciernaga: { rol: 'Domadora', fr: 'Sus compañeros pegan y aguantan mucho más.', n: 'Luciérnaga', ty: 'domadora', alto: 1.06, mano: [0.267, 0.464], p: {"quieta":[0,0,202,340,139,340],"paso0":[206,0,204,339,137,339],"carga":[414,0,198,324,144,324],"esquiva":[616,0,237,323,171,323],"duele":[857,0,209,322,139,322],"invoca":[1070,0,237,321,150,321],"lanza":[0,344,237,319,135,319],"golpe":[241,344,245,317,114,317],"cura":[490,344,198,317,135,317],"prepara":[692,344,211,316,123,316],"festeja":[907,344,219,316,144,316],"cubre":[1130,344,200,306,133,306],"vuela":[0,667,245,278,111,295],"pica":[249,667,229,270,100,291],"cae":[482,667,269,190,126,190]} }
  };
  const POR = {}; Object.keys(C).forEach(k => { POR[C[k].ty] = k; });
  const IM = {}, BL = {};
  const de = ty => POR[ty] || 'luciernaga';
  function im(ty) { const k = de(ty); let i = IM[k]; if (!i) { i = IM[k] = new Image(); i.decoding = 'async'; i.src = '../img/campeones/' + k + '.webp' + V; } return i.complete && i.naturalWidth ? i : null; }
  const ok = ty => !!im(ty) || !!d3(ty);
  /* cuadros de siempre → poses nuevas */
  const c_ = { quieta0: 'quieta', quieta1: 'quieta', paso0: 'paso0', paso1: 'paso1', prepara: 'prepara', golpe: 'golpe', duele: 'duele', duele2: 'duele', cae: 'cae', hechizo: 'lanza', esquiva: 'esquiva', esquiva2: 'esquiva', festeja: 'festeja', fest2: 'festeja',
    hcarga: 'carga', hlanza: 'lanza', hgolpe: 'lanza', hinvoca: 'invoca', hsuelo: 'prepara', hdefensa: 'cubre', hcura: 'cura', hdef: 'invoca', ale: 'vuela', aliento: 'carga' };
  const L = { y: 'quieta paso0 paso1 paso1 lanza cubre prepara invoca carga carga lanza lanza prepara golpe golpe invoca cubre cubre cubre esquiva esquiva prepara duele duele vuela vuela pica vuela pica vuela esquiva prepara',
    v: 'vuela pica pica vuela esquiva golpe lanza carga prepara vuela duele festeja', w: 'golpe golpe esquiva esquiva vuela cubre duele prepara pica vuela prepara invoca',
    x: 'vuela pica pica pica pica carga vuela vuela esquiva pica pica lanza invoca vuela invoca invoca invoca' };
  for (const k in L) L[k] = L[k].split(' ');
  function clave(k, fase) {   /* fase (solo para las hojas propias de un ulti): 0 junta · 1 carga · 2 suelta */
    k = String(k || ''); if (k[1] === ':') { if (k[0] === 'z') return k.slice(2); if (k[0] === 'p') return /^p:cespejo/.test(k) ? (/:1$/.test(k) ? 'cubre' : 'invoca') : ['carga', 'invoca', 'lanza'][fase | 0]; return (L[k[0]] || [])[+k.slice(2)] || 'quieta'; }
    return c_[k.replace(/^c_/, '')] || 'quieta'; }
  function pz(ty, pose) { const P = C[de(ty)].p; return P[pose] || (pose === 'paso1' ? P.quieta : null) || P.quieta; }   /* polilla y luciérnaga: un solo paso, se alterna con la quieta */
  function silueta(ty, pose, i, q) { const k = de(ty) + pose; if (BL[k]) return BL[k]; const c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; const x = c.getContext('2d'); x.drawImage(i, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, q[2], q[3]); return BL[k] = c; }
  /* g135 · MODELOS 3D (prueba de Pablo): el campeón hecho en 3D (Tripo) con animaciones propias, renderizado a una lámina
     img/campeones/3d/<k>.webp + <k>.json ({pose: [[x, y, ancho, alto, anclaX, anclaY], ...]}). Se prende con ?3d=1 en la
     dirección (queda guardado) y se apaga con ?3d=0. Si la lámina no bajó todavía, se dibuja la pintada de siempre. */
  const D3K = { escarabajo: 1 }, D3 = {}, EST = {}, FPS3 = 14, MAP3 = { paso0: 'paso', paso1: 'paso' }, LOOP3 = { quieta: 1, paso: 1, carga: 1, festeja: 1, vuela: 1 };
  const on3d = (() => { try { const s = (window.top && window.top.location.search) || location.search || ''; if (/[?&]3d=1\b/.test(s)) localStorage.setItem('nw3d', '1'); if (/[?&]3d=0\b/.test(s)) localStorage.removeItem('nw3d'); return localStorage.getItem('nw3d') === '1'; } catch (e) { return false; } })();
  function d3(ty) { const k = de(ty); if (!on3d || !D3K[k]) return null; let d = D3[k];
    if (!d) { d = D3[k] = { im: new Image(), A: null }; d.im.decoding = 'async'; d.im.src = '../img/campeones/3d/' + k + '.webp?v=g135'; fetch('../img/campeones/3d/' + k + '.json?v=g135').then(r => r.json()).then(j => { d.A = j; }).catch(() => {}); }
    return d.A && d.im.complete && d.im.naturalWidth ? d : null; }
  function cuadro3(d, k, pose, flip) {   /* cada lado lleva su reloj: al cambiar de pose, la animación arranca de cero */
    const a = d.A[MAP3[pose] || pose] ? (MAP3[pose] || pose) : 'quieta', F = d.A[a], key = k + (flip ? 1 : 0), now = performance.now();
    let st = EST[key]; if (!st || st.a !== a) st = EST[key] = { a, t0: now };
    let n = Math.floor((now - st.t0) / 1000 * FPS3); n = LOOP3[a] ? n % F.length : Math.min(F.length - 1, n); return [F[n], '3' + a + n]; }
  function dib(g, ty, pose, x, y, h, o = {}) {
    const d = d3(ty); let i, q, sk;
    if (d) { const c = cuadro3(d, de(ty), pose, !!o.flip); i = d.im; q = c[0]; sk = c[1]; }
    else { i = im(ty); if (!i) return false; q = pz(ty, pose); sk = pose; }
    const f = h * C[de(ty)].alto / REF, hc = h * .45;
    g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -hc); g.rotate(o.rot); g.translate(0, hc); }   /* gira sobre el centro del cuerpo */
    g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a != null) g.globalAlpha *= o.a;
    g.drawImage(i, q[0], q[1], q[2], q[3], -q[4] * f, -q[5] * f, q[2] * f, q[3] * f);
    if (o.flash > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= Math.min(1, o.flash); g.drawImage(silueta(ty, sk, i, q), -q[4] * f, -q[5] * f, q[2] * f, q[3] * f); }
    g.restore(); return true; }
  /* la mano que lanza, medida en la pose «lanza»: de ahí salen los disparos y los hechizos (fracción del alto) */
  const mano = ty => { const c = C[de(ty)]; return [c.mano[0] * c.alto, c.mano[1] * c.alto]; };
  /* retrato: entero, centrado en el cuadro de px × px */
  /* g108 · retrato liviano (solo la pose quieta, ~20 KB): se ve enseguida mientras baja la lámina entera (antes, si tardaba, salía la luciérnaga) */
  const RI = {}; function rim(ty) { const k = de(ty); let i = RI[k]; if (!i) { i = RI[k] = new Image(); i.decoding = 'async'; i.src = '../img/campeones/r_' + k + '.webp?v=g108'; } return i.complete && i.naturalWidth ? i : null; }
  function retrato(g, ty, px, flip, t) { const i = im(ty); if (!i) { const r0 = rim(ty); if (!r0) return false; const q = C[de(ty)].p.quieta, f = Math.min(px * .88 / q[3], px * .94 / q[2]), w = q[2] * f, h = q[3] * f; g.save(); if (flip) { g.translate(px, 0); g.scale(-1, 1); } g.drawImage(r0, px / 2 - w / 2, px * .965 - h, w, h); g.restore(); return 'r'; } const c = C[de(ty)], q = c.p.quieta, f = Math.min(px * .88 / q[3], px * .94 / q[2]), h = f * REF / c.alto, dx = (q[2] / 2 - q[4]) * f * (flip ? -1 : 1), r = t == null ? 0 : Math.sin(t * 1.25) * .85 + Math.sin(t * 2.5 - .7) * .15;
    return dib(g, ty, 'quieta', px / 2 - dx, px * .965, h, { flip, sx: 1 - .01 * r, sy: 1 + .02 * r }); }
  /* el tipo de la mía, leído de lo guardado del Tocón (para la portada de Arenas) */
  let mT = 0, mV = ''; function mio() { const n = Date.now(); if (n - mT > 1500) { mT = n; try { mV = (JSON.parse(localStorage.getItem('a1:nw:torneo') || '{}') || {}).ty || ''; } catch (e) { mV = ''; } } return mV; }
  return { figura: null, de, ok, rim, pide: im, clave, dib, mano, retrato, mio, nombre: ty => C[de(ty)].n, rol: ty => C[de(ty)].rol, frase: ty => C[de(ty)].fr, C };
})();
