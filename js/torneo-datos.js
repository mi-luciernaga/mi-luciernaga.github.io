/* Mi Luciérnaga · Etapa G · Copa del Tocón (modo tipo El Bruto).  window.NW_TORNEO
   - Lo propio va en localStorage «a1:nw:torneo» (prefijo a1: → viaja a la nube con el resto del progreso).
   - Lo público: un código corto («tz», ≤ 120 letras) dentro de arena/{uid}, que ya se publica para la liga: 0 escrituras extra.
   - Las peleas se calculan en el celu con una semilla; acá solo se guarda el resultado, la experiencia y los premios.
   - Armas, compañeros y talentos existen solo en este modo. Desde g105 es el ÚNICO progreso de las Arenas: la caja del día, los regalos y la Defensa suman acá. */
(function () {
  'use strict';
  if (window.SIN_ARMAS === undefined) window.SIN_ARMAS = true;
  if (window.SIN_AE === undefined) window.SIN_AE = true;   /* g83 · Pablo: las armas espirituales quedan apagadas (parecían stickers); el código queda */   /* g81 · sin armas físicas (los datos quedan) */
  var K = 'a1:nw:torneo', DIA_XP = 12,   /* g39b: 12 por ahora (pedido de Pablo para probar; antes 6) */
    DIA_CAMBIOS = 10, DIA_EST = 2, COPA_DIAM = 30;
  /* catálogo (los nombres y dibujos viven en arenas/torneo.js; acá, ids y códigos de 2 letras para el código público) */
  var ARMAS = { espina: 'es', aguijon: 'ag', bellota: 'be', ramita: 'ra', petalo: 'pe', gota: 'go', pluma: 'pl', piedra: 'pi', pinza: 'pz' };
  /* g82 · armas espirituales: aparecen, gastan sus cargas y se esfuman; hasta 2 veces por pelea */
  var AE = { martillo: 'mt', lanza: 'ln', espada: 'ec', guadana: 'gd', escudo: 'eo', boomer: 'bm', tridente: 'td' }, iAE = {}; Object.keys(AE).forEach(function (k) { iAE[AE[k]] = k; });
  var QAE = { martillo: 5, lanza: 5, espada: 4, guadana: 6, escudo: 4, boomer: 3, tridente: 5 };
  var MASC = { abeja: 'ab', mariquita: 'ma', hormigas: 'ho', escarabajo: 'ec', avispon: 'av', libelula: 'li', mantis: 'mn', grillo: 'gr', raton: 'rt', arana: 'ar', lagarto: 'lg', escorpion: 'sc', oruga: 'or', dorado: 'do' };   /* g36: 5 nuevos (códigos al final) · g38: escarabajo dorado */
  /* g107 · los talentos sueltos (Contraataque, Furia, Manada…) se borraron: ahora cada clase tiene 10 propios (arenas/talentos.js). El lugar en la ficha publicada queda vacío */
  var RARAS = { avispon: 1, mantis: 1, dorado: 1, aire: 1, manada: 1 };
  /* rareza de cada cosa (1 común … 7 mítica): cuanto más rara, menos sale al subir de nivel; nunca es imposible */
  var Q = { espina: 3, aguijon: 4, bellota: 4, ramita: 2, petalo: 3, gota: 3, pluma: 2, piedra: 3, pinza: 5,
    abeja: 3, mariquita: 4, hormigas: 4, escarabajo: 5, avispon: 6, libelula: 5, mantis: 7, grillo: 5, raton: 4, arana: 5, lagarto: 4, escorpion: 6, oruga: 4, dorado: 7,
    contra: 4, corteza: 3, aire: 6, furia: 4, hechicera: 5, lince: 4, desarme: 4, manada: 6, parpadeo: 4, manos: 5 };
  var PESO = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2.2, 6: 1, 7: .45 };
  /* tienda de la Arena (todo con puntos de batalla desde la etapa 3) */
  var TIENDA = { peleas: { p: 25, n: 3, dia: 2 },   /* g98 · lanzamiento: vuelve a los valores de siempre · g61 · MODO PRUEBA (pedido de Pablo 16/12): peleas baratas y sin tope diario para subir de nivel; antes { p: 25, n: 3, dia: 2 } */
    revancha: { p: 40, dia: 1 }, otros: { p: 30 } };
  /* H1 · en la Copa los hechizos no se equipan: salen solos, al azar entre TODOS los que tiene la luciérnaga.
     Para que la rival los use, viajan en el código público como 50 bits (9 letras). ORDEN FIJO: no cambiarlo;
     los hechizos nuevos se agregan al final. */
  var HB = ['confeti', 'abrazo', 'rayo', 'oleada', 'hongo', 'hielo', 'fuego', 'avispitas', 'celestial', 'estrellas', 'tornado', 'risa', 'siesta', 'clones', 'espejo', 'sapo',
    'cometa', 'luna', 'fenix', 'dragon', 'fantasma', 'petalos', 'rocio', 'polen', 'semilla', 'zarza', 'viento', 'brasas', 'granizo', 'enjambre', 'martillo', 'relampago', 'niebla',
    'raices', 'ola', 'musgo', 'agujero', 'meteoros', 'vendaval', 'ortigas', 'telarana', 'prisma', 'trueno', 'latigo', 'sombra', 'hada', 'arcoiris', 'cristal', 'aurora', 'arbol',
    'chasquido', 'esponja', 'espada', 'atrapadora', 'bombas',   /* g65 · Espada sagrada ocupa el lugar de Paso de luciérnaga */
    'tormenta', 'canon', 'roca', 'muro', 'planta', 'torreta', 'supernova', 'vortice', 'reloj', 'caldero', 'prision', 'solar', 'pluma', 'flechas', 'abanico', 'sagrado', 'odin', 'nova', 'rodamiento', 'infierno'];   /* g59 · Nova celestial (al final) · Latigazo infernal ocupa el lugar de Girasol */   /* g58 · Árbol sagrado (al final) · Martillo alado y Lanza fantasma ocupan el lugar de Campana y Chispa */   /* g51 · flechas (70 bits = 12 letras) */   /* g46 · poderes nuevos (al final: 68 bits = 12 letras) */   /* g45 · habilidades especiales (al final: 55 bits = 10 letras) */
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function bitsDe(ids) { var on = {}; (ids || []).forEach(function (k) { on[k] = 1; }); var s = ''; for (var i = 0; i < HB.length; i += 6) { var v = 0; for (var j = 0; j < 6; j++) if (on[HB[i + j]]) v |= 1 << j; s += B64[v]; } return s.replace(/A+$/, ''); }
  function deBits(s) { var L = []; String(s || '').split('').forEach(function (ch, i) { var v = B64.indexOf(ch); if (v < 0) return; for (var j = 0; j < 6; j++) if (v & (1 << j) && HB[i * 6 + j]) L.push(HB[i * 6 + j]); }); return L; }
  function misHech() { try { var A = window.NW_ARENA; if (A && A.estado) return (A.estado().h || []).slice(); } catch (e) {} try { var o = JSON.parse(localStorage.getItem('a1:nw:arena') || '{}') || {}; return Object.keys(o.h || {}); } catch (e) { return []; } }
  var STATS = ['fu', 'ag', 'ra', 'vi'];
  /* g48 · Entrenamiento: 50 puntos que se suman a lo que ganas subiendo de nivel. Cada 5 = +1; máx. 25 por atributo. Gratis y cuando quieras (no en plena Copa del día). */
  var ENT_TOT = 50, ENT_MAX = 25, ENT_PASO = 5, ENT_EQ = { fu: 15, ag: 10, ra: 15, vi: 10 };
  var ENT_PRE = [{ fu: 15, ag: 10, ra: 15, vi: 10 }, { fu: 25, ag: 0, ra: 20, vi: 5 }, { fu: 5, ag: 25, ra: 20, vi: 0 }, { fu: 10, ag: 15, ra: 0, vi: 25 }];
  /* g48 · Ligas por hojas: 10 ligas × 3 divisiones de 100 (Leyenda sin divisiones). Temporada mensual. */
  var LIGAS = [['Brote', '#8CCB6E'], ['Musgo', '#5DB35F'], ['Helecho', '#2F9A6A'], ['Rama', '#B08055'], ['Nogal', '#8A5A3A'], ['Roble', '#C08A2E'], ['Tormenta', '#4F7FE0'], ['Relámpago', '#E8A817'], ['Titán', '#9B63E8'], ['Leyenda', '#E8507F']];
  var LIGA_P = 300, DIV_P = 100, SIN_PERDER = 3, H_GANA = 20, H_PIERDE = 10, H_RACHA = 2, H_RACHA_MAX = 10, COFRE = [10, 15, 20, 30, 40, 55, 70, 90, 120, 150];
  function mes() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1); }
  function diasMes() { var d = new Date(), f = new Date(d.getFullYear(), d.getMonth() + 1, 1); return Math.max(1, Math.ceil((f - d) / 864e5)); }
  function ligaDe(h) { h = Math.max(0, h | 0); var i = Math.min(9, Math.floor(h / LIGA_P)), en = h - i * LIGA_P, dv = i === 9 ? 0 : 3 - Math.min(2, Math.floor(en / DIV_P));
    return { i: i, n: LIGAS[i][0], c: LIGAS[i][1], div: dv, divN: ['', 'I', 'II', 'III'][dv], en: en, h: h, sig: i < 9 ? LIGAS[i + 1][0] : '', falta: i === 9 ? 0 : (dv > 1 ? (i * LIGA_P + (4 - dv) * DIV_P) - h : (i + 1) * LIGA_P - h), cofre: COFRE[i] }; }
  function entDe() { var e = st.ent && typeof st.ent === 'object' ? st.ent : null; if (!e) { e = st.ent = Object.assign({}, ENT_EQ); st.entNuevo = 1; }
    var tot = 0; STATS.forEach(function (k) { e[k] = Math.max(0, Math.min(ENT_MAX, Math.round((+e[k] || 0) / ENT_PASO) * ENT_PASO)); tot += e[k]; });
    if (tot > ENT_TOT) { st.ent = e = Object.assign({}, ENT_EQ); } return e; }
  function bono(k) { return Math.floor((entDe()[k] || 0) / ENT_PASO); }
  function efec(k) { return int(st[k] + bono(k), 1, 99); }
  function temporada() {
    var lg = st.lg && typeof st.lg === 'object' ? st.lg : (st.lg = { m: mes(), h: 0, best: 0, racha: 0 });
    lg.h = Math.max(0, lg.h | 0); lg.best = Math.max(lg.best | 0, ligaDe(lg.h).i);
    if (lg.m !== mes()) { var ni = Math.max(0, ligaDe(lg.h).i - 2); lg.cofre = { m: lg.m, i: lg.best, p: COFRE[lg.best] }; lg.h = ni * LIGA_P; lg.best = ni; lg.racha = 0; lg.m = mes(); lg.gan = 0; lg.cam = 0; }
    return lg;
  }
  function piso(lg) { return lg.best * LIGA_P; }
  /* compañeros con dibujo nuevo (los demás quedan bloqueados hasta que lleguen sus hojas): tortuga = escarabajo, rana = grillo */
  var PET_OK = ['escarabajo', 'grillo', 'abeja', 'raton', 'arana', 'lagarto', 'escorpion', 'oruga', 'mariquita', 'hormigas', 'avispon', 'libelula', 'mantis', 'dorado'];   /* g38: todos tienen dibujo */
  function petOk(k) { return !window.NW_FF2 || PET_OK.indexOf(k) >= 0; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hoy() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function int(v, a, b) { return clamp(Math.round(+v || 0), a, b); }
  function rj(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function emit(n, d) { try { window.NW_BUS && NW_BUS.emit(n, d || {}); } catch (e) {} }
  /* azar con semilla: la misma pelea da lo mismo en cualquier celu */
  function hash(s) { s = String(s); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azar(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* g39 · la Copa tiene sus PROPIOS hechizos (como las habilidades de El Bruto): se ganan subiendo de nivel en la Copa.
     Reseteo de la Copa para todas (pedido de Pablo, 14/12): V_COPA. */
  var V_COPA = 2;
  var NO_COPA = { cometa: 1, luna: 1, fenix: 1, dragon: 1, aurora: 1, arbol: 1 };   /* los Definitivos no salen en la Copa */
  var INICIO_COPA = ['rayo', 'fuego', 'viento', 'semilla', 'polen', 'hielo', 'confeti', 'petalos'];
  var QH = { confeti: 2, abrazo: 2, rayo: 3, oleada: 2, hongo: 4, hielo: 4, fuego: 4, avispitas: 7, celestial: 7, estrellas: 8, tornado: 5, risa: 3, siesta: 5, clones: 5, espejo: 4, sapo: 6,
    fantasma: 5, petalos: 2, rocio: 1, polen: 2, semilla: 2, zarza: 3, viento: 3, brasas: 3, granizo: 4, enjambre: 3, martillo: 6, relampago: 4, niebla: 4, raices: 4, ola: 4, musgo: 4,
    agujero: 4, rodamiento: 3, infierno: 8, meteoros: 6, vendaval: 5, ortigas: 5, telarana: 5, prisma: 6, trueno: 6, latigo: 6, sombra: 6, hada: 5, arcoiris: 7, cristal: 7,
    chasquido: 6, esponja: 4, espada: 7, atrapadora: 5, bombas: 4,
    tormenta: 6, canon: 6, roca: 5, muro: 5, planta: 5, torreta: 6, supernova: 7, vortice: 6, reloj: 6, caldero: 4, prision: 6, solar: 4, pluma: 7, flechas: 6, abanico: 5, sagrado: 7, odin: 7, nova: 6 };   /* g46 */   /* g45 */
  var QC = null;
  function qh(id) { if (!QC) { try { var L = window.NW_ARENA && NW_ARENA.hech ? NW_ARENA.hech() : []; if (L.length > 30) { QC = {}; L.forEach(function (x) { QC[x.id] = x.q; }); } } catch (e) {} } return (QC && QC[id] ? int(QC[id], 1, 7) : 0) || QH[id] || 3; }
  function hechCopa() { return HB.filter(function (k) { return !NO_COPA[k]; }); }
  /* g64 · MODO PRUEBA (pedido de Pablo 17/12, «necesito probar los poderes nuevos, después balanceamos»): las de práctica y toda luciérnaga de nivel 5 o más
     tienen al menos 2 hechizos míticos y 2 legendarios (primero los nuevos). Para sacarlo: PRUEBA64 = false. */
  var PRUEBA64 = false,   /* g98 · lanzamiento: modo prueba apagado */ MIT64 = ['espada', 'pluma', 'avispitas', 'odin', 'sagrado', 'celestial'], LEG64 = ['meteoros', 'chasquido', 'torreta', 'vortice', 'sombra', 'latigo', 'martillo', 'nova'];
  function prueba64(h, r, yo) {
    if (!PRUEBA64) return h; h = (h || []).slice();
    if (h.indexOf('estrellas') < 0 && (yo || r() < .3)) h.push('estrellas');
    if (h.indexOf('infierno') < 0 && (yo || r() < .3)) h.push('infierno');   /* g74 */   /* g69 · para probar la Danza celestial: la tuya siempre, las rivales a veces */
    if (yo && h.indexOf('solar') < 0) h.push('solar');
    if (yo && st && PRUEBA64 && !window.SIN_AE) Object.keys(AE).forEach(function (k) { if (st.ae.indexOf(k) < 0) st.ae.push(k); });   /* g82 · para probar: todas las armas espirituales */
    if (yo && h.indexOf('agujero') < 0) h.push('agujero');   /* g70 */
    if (yo && h.indexOf('rodamiento') < 0) h.push('rodamiento');   /* g71 */
    if (yo && h.indexOf('oleada') < 0) h.push('oleada');   /* g75 */
    if (yo && h.indexOf('bombas') < 0) h.push('bombas');   /* g76 */
    [[7, MIT64], [6, LEG64]].forEach(function (x) { var q = x[0], L = x[1].filter(function (k) { return h.indexOf(k) < 0 && HB.indexOf(k) >= 0 && !NO_COPA[k]; });
      var n = h.filter(function (k) { return (QH[k] || 3) === q; }).length;
      while (n < 2 && L.length) { h.push(L.splice(Math.floor(r() * L.length), 1)[0]); n++; } });
    return h;
  }
  var st = null;
  var TY = { agil: 'a', fuerte: 'f', maga: 'm', domadora: 'd', guardiana: 'g', sanadora: 's' }, iTY = { a: 'agil', f: 'fuerte', m: 'maga', d: 'domadora', g: 'guardiana', s: 'sanadora' };   /* g42 · tipos de luciérnaga */
  function base() { return { v: V_COPA, hs: [], ty: '', tyT: 0, lv: 1, xp: 0, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], pet: [], tal: [], pend: null, dia: { d: '', n: 0 }, copa: { d: '', r: 0, out: 0, gano: 0, riv: [] }, copas: 0, w: 0, l: 0, hist: [], riv: { d: '', n: 0 }, visto: 0 }; }
  function cargar() {
    if (st) return st;
    var b = base(), x = rj(K, null);
    if (x && typeof x === 'object' && x.v !== V_COPA) { b.dia = x.dia || b.dia; b.riv = x.riv || b.riv; b.reset = 1; x = null; }   /* g39 · reseteo (una vez) */
    st = x && typeof x === 'object' ? x : b;
    if (!Array.isArray(st.hs)) st.hs = []; if (!Array.isArray(st.ae)) st.ae = []; st.ae = st.ae.filter(function (k) { return AE[k]; });
    st.hs = st.hs.map(function (k) { return k === 'urraca' ? 'bombas' : k === 'burbuja' ? 'oleada' : k === 'farol' ? 'agujero' : k === 'hojas' ? 'solar' : k === 'pasoluz' ? 'espada' : k === 'campana' ? 'martillo' : k === 'chispa' ? 'fantasma' : k === 'iman' ? 'celestial' : k === 'girasol' ? 'latigo' : k; });   /* Imán → Lanza celestial */   /* g58 · Campana → Martillo alado · Chispa → Lanza fantasma */
    st.hs = st.hs.filter(function (k) { return HB.indexOf(k) >= 0 && !NO_COPA[k]; });
    /* g40 · se empieza con 3 hechizos al azar (y quien tenía menos, se completa hasta 3) */
    if (st.hs.length < 3) { var HC = hechCopa().filter(function (k) { return qh(k) <= 4 && st.hs.indexOf(k) < 0; }); while (st.hs.length < 3 && HC.length) st.hs.push(HC.splice(Math.floor(Math.random() * HC.length), 1)[0]); try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
    Object.keys(b).forEach(function (k) { if (st[k] === undefined) st[k] = b[k]; });
    st.lv = int(st.lv, 1, 50);
    if (st.lv >= 5) { var h64 = prueba64(st.hs, azar(hash('p64:' + st.hs.join(','))), 1); if (h64.length !== st.hs.length) { st.hs = h64; try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} } }   /* g64 · modo prueba */ STATS.forEach(function (k) { st[k] = int(st[k], 1, 99); });
    st.xp = int(st.xp, 0, 9999); if (st.xp >= necesita(st.lv)) st.xp = necesita(st.lv) - 1;
    ['arm', 'pet', 'tal'].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
    if (st.tal.length) { var nT = Math.min(10, st.tal.length); st.tal = []; if (!st.cj || typeof st.cj !== 'object') st.cj = {}; st.cj.plata = (st.cj.plata | 0) + nT; st.talUni = nT; if (st.pend && st.pend.some(function (o) { return o.t === 'tal'; })) st.pend = st.pend.map(function (o) { return o.t === 'tal' ? { t: 'stat', s: 'vi', n: 3 } : o; }); try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }   /* g107 · cada talento viejo = una caja de plata */
    st.arm = st.arm.filter(function (k) { return ARMAS[k]; }); st.pet = st.pet.filter(function (k) { return MASC[k]; });
    return st;
  }
  function guardar() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  function dia(o) { var d = hoy(); if (o.d !== d) { o.d = d; o.n = 0; o.c = 0; o.rv = 0; o.st = 0; } return o; }
  /* niveles 1 a 3: se suben ganando 3 peleas cada uno (las derrotas no cuentan).
     Desde el 4: experiencia como en El Bruto (ganar 2, perder 1) y cada nivel pide más: llegar a 50 lleva meses */
  function porVictorias(lv) { return lv <= 3; }
  function necesita(lv) { return porVictorias(lv) ? 3 : 5 + lv * 2; }
  function estudio() { var e = rj('a1:nw:arena:est', null); return !!(e && e.d === hoy() && (+e.n || 0) >= 10); }
  function tope() { var d = dia(st.dia); return DIA_XP + (estudio() ? DIA_EST : 0) + TIENDA.peleas.n * (d.c || 0); }
  /* g49 · Farolitos: hasta 10 guardados, se recarga 1 cada 90 minutos. Estudiar da 2 extra por día; la tienda, 3. Pueden pasar de 10. */
  var EN_MAX = 10, EN_REC = 90 * 60000;
  function farol() {
    var e = st.en && typeof st.en === 'object' ? st.en : (st.en = { n: EN_MAX, t: Date.now(), estD: '' }), now = Date.now();
    e.n = Math.max(0, e.n | 0); if (!(e.t > 0) || e.t > now) e.t = now;
    if (e.n >= EN_MAX) e.t = now; else { var k = Math.floor((now - e.t) / EN_REC); if (k > 0) { e.n = Math.min(EN_MAX, e.n + k); e.t = e.n >= EN_MAX ? now : e.t + k * EN_REC; } }
    if (estudio() && e.estD !== hoy()) { e.estD = hoy(); e.n += DIA_EST; }
    return e;
  }
  function gastaFarol() { var e = farol(); if (e.n <= 0) return false; if (e.n >= EN_MAX) e.t = Date.now(); e.n--; return true; }
  /* g49 · Misiones del Tocón: 3 por día (siempre distintas) y 1 semanal. Pagan puntos de batalla. */
  var MIS = { gana3: ['Gana 3 peleas', 3, 10, 'gano'], pelea5: ['Pelea 5 veces', 5, 8, 'pelea'], combo5: ['Haz un combo de 5 golpes', 1, 12, 'combo5'], mitico: ['Tira un hechizo legendario o mítico', 1, 10, 'mit'],
    remonta: ['Gana una pelea que ibas perdiendo', 1, 14, 'rem'], pet: ['Gana con tu compañero en pie', 2, 10, 'pet'], copa: ['Pasa una ronda de la Copa del día', 1, 12, 'copa'], crit: ['Haz 4 críticos', 4, 10, 'crit'], esq: ['Esquiva 12 golpes', 12, 10, 'esq'], racha: ['Gana 3 seguidas', 1, 14, 'racha3'], racha5: ['Gana 5 seguidas', 1, 22, 'racha5'], gana5: ['Gana 5 peleas', 5, 16, 'gano'] };
  var MIS_W = ['Gana 15 peleas esta semana', 15, 45, 'mitico'], MIS_W2 = ['Logra una racha de 5 esta semana', 5, 30, 'epico'];   /* g113 · las semanales dan cofre */
  function semana() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function misiones() {
    var m = st.mis && typeof st.mis === 'object' ? st.mis : (st.mis = {});
    if (m.d !== hoy()) { var r = azar(hash('mis:' + hoy() + ':' + st.lv)), K = Object.keys(MIS), L = []; while (L.length < 3 && K.length) L.push(K.splice(Math.floor(r() * K.length), 1)[0]); m.d = hoy(); m.l = L.map(function (id) { return { id: id, v: 0, cob: 0 }; }); }
    if (!m.w || m.w.k !== semana()) m.w = { k: semana(), v: 0, cob: 0 };
    if (!m.w2 || m.w2.k !== semana()) m.w2 = { k: semana(), v: 0, cob: 0 };
    return m;
  }
  function avanzar(gano, o) {
    var m = misiones(), x = o.st || {}, hechas = [], lg = st.lg || {};
    var suma = { gano: gano ? 1 : 0, pelea: 1, combo5: (x.combo | 0) >= 5 ? 1 : 0, mit: x.mit ? 1 : 0, rem: gano && x.rem ? 1 : 0, pet: gano && x.pet ? 1 : 0, copa: o.copa && gano ? 1 : 0, crit: x.crit | 0, esq: x.esq | 0, racha3: gano && (st.rc | 0) >= 3 ? 1 : 0, racha5: gano && (st.rc | 0) >= 5 ? 1 : 0 };
    m.l.forEach(function (it) { var d = MIS[it.id]; if (!d || it.v >= d[1]) return; it.v = Math.min(d[1], it.v + (suma[d[3]] || 0)); if (it.v >= d[1]) hechas.push(d[0]); });
    if (gano && m.w.v < MIS_W[1]) { m.w.v++; if (m.w.v >= MIS_W[1]) hechas.push(MIS_W[0]); }
    if (gano && m.w2.v < MIS_W2[1]) { var v2 = Math.min(MIS_W2[1], st.rc | 0); if (v2 > m.w2.v) { m.w2.v = v2; if (v2 >= MIS_W2[1]) hechas.push(MIS_W2[0]); } }
    return hechas;
  }
  /* ===== g51 · Llaves y cofres ===== 1 llave por victoria (máx. 6 por día); 3 llaves abren un cofre. */
  var LL_DIA = 10, LL_COFRE = 5, LL_AB = 2;   /* g128 · Pablo: «los cofres se regalan mucho» → 5 llaves por cofre y hasta 2 cofres de llaves por día */   /* g113 · 1 llave por victoria (hasta 15 por día) · 3 llaves = 1 cofre · hasta 5 cofres de llaves por día */
  var PB_GANA = 5, PB_TOPE = 12;   /* g112 · cada victoria da puntos de batalla para la tienda (las primeras 12 del día) */
  /* g113 · OCHO COFRES (arte de Pablo, img/cofres/): p = probabilidad en el cofre de llaves · pb = puntos · st = +1 atributo · h = hechizo (hq = rareza mínima, h2 = segundo hechizo)
     pet = compañero · cos = cosmético de la tienda (solo desde Mítico: lo pidió Pablo, para que la tienda siga valiendo y coleccionar tenga sorpresa) */
  var TIERS = ['comun', 'raro', 'epico', 'mitico', 'legendario', 'divino', 'astral', 'celestial'], VIEJO = { madera: 'comun', plata: 'raro', oro: 'epico', leyenda: 'legendario' };
  /* g119 · pedido de Pablo: los hechizos son lo más fuerte y salían demasiado. Ahora los cofres traen sobre todo atributos, puntos, compañeros y cosméticos; el hechizo es la sorpresa */
  var COF = { comun: { p: 66, pb: [12, 20], st: .35, h: .05, hq: 1, pet: 0, cos: 0 }, raro: { p: 26, pb: [24, 36], st: .6, h: .12, hq: 1, pet: .05, cos: 0 }, epico: { p: 7, pb: [45, 65], st: 1, st2: .25, h: .25, hq: 2, pet: .1, cos: .08 },   /* g128 · menos cofres, pero cada uno rinde más: el épico ya trae siempre un atributo */
    mitico: { p: 1, pb: [75, 105], st: 1, st2: .5, h: .38, hq: 3, pet: .15, cos: .22 }, legendario: { p: 0, pb: [105, 150], st: 1, st2: .85, h: .5, hq: 4, pet: .2, cos: .32 }, divino: { p: 0, pb: [110, 160], st: 1, st2: .8, h: .55, hq: 4, h2: .08, pet: .22, cos: .4 },
    astral: { p: 0, pb: [160, 230], st: 1, st2: 1, h: .65, hq: 5, h2: .15, pet: .27, cos: .55 }, celestial: { p: 0, pb: [230, 330], st: 1, st2: 1, h: .8, hq: 5, h2: .3, pet: .32, cos: .75 } };
  function tierN(k) { k = VIEJO[k] || k; return COF[k] ? k : 'comun'; }
  function llaves() { var l = st.ll && typeof st.ll === 'object' ? st.ll : (st.ll = { n: 0, d: '', hoy: 0 }); if (l.d !== hoy()) { l.d = hoy(); l.hoy = 0; l.ab = 0; } return l; }
  function paga(n, txt) { try { return window.NW_ARENA && window.NW_ARENA.pagar ? window.NW_ARENA.pagar(n, txt) : 0; } catch (e) { return 0; } }
  function hechDe(r, qmin) { var H = hechizosQueFaltan(), A = H.filter(function (h) { return h.q >= qmin; }); if (!A.length) A = H; if (!A.length) return '';
    var tt = 0; A.forEach(function (h) { tt += (PESO[h.q] || .3) * (window.NW_RAMAS && st.ty && NW_RAMAS.esDe(h.id, st.ty) ? NW_RAMAS.PESO : 1); }); var y = r() * tt, j = 0;
    for (; j < A.length - 1; j++) { y -= (PESO[A[j].q] || .3) * (window.NW_RAMAS && st.ty && NW_RAMAS.esDe(A[j].id, st.ty) ? NW_RAMAS.PESO : 1); if (y <= 0) break; } st.hs.push(A[j].id); return A[j].id; }
  function cosAzar(r) { var L = []; Object.keys(COS).forEach(function (g) { Object.keys(COS[g]).forEach(function (k) { var x = COS[g][k]; if (!x.copas && !cosTiene(g, k)) L.push([g, k, x.p || 50]); }); }); if (!L.length) return null;
    var tt = 0; L.forEach(function (x) { tt += 1 / Math.sqrt(x[2]); }); var y = r() * tt, i = 0; for (; i < L.length - 1; i++) { y -= 1 / Math.sqrt(L[i][2]); if (y <= 0) break; }
    var g = L[i][0], k = L[i][1]; cos().ya.push(g + ':' + k); return { g: g, k: k, n: COS[g][k].n }; }
  function premio(tier, r) {
    r = r || Math.random; tier = tierN(tier); var c = COF[tier], out = { tier: tier, pb: Math.round(c.pb[0] + r() * (c.pb[1] - c.pb[0])) };
    if (r() < c.st) { var k = STATS[Math.floor(r() * 4)]; st[k] = int(st[k] + 1, 1, 99); out.stat = k; }
    if (c.st2 && r() < c.st2) { var k2 = STATS[Math.floor(r() * 4)]; st[k2] = int(st[k2] + 1, 1, 99); out.stat2 = k2; }   /* g119 · los cofres altos traen un segundo atributo */
    if (r() < c.h) { var h = hechDe(r, c.hq); if (h) out.hech = h; else out.pb = Math.round(out.pb * 1.5); }   /* si ya los tienes todos, más puntos */
    if (c.h2 && r() < c.h2) { var h2 = hechDe(r, c.hq); if (h2) out.hech2 = h2; }
    if (c.pet && r() < c.pet) { var pt = cofrePet(r); if (pt) { st.pet.push(pt); out.pet = pt; } }
    if (c.cos && r() < c.cos) { var cs = cosAzar(r); if (cs) out.cos = cs; else out.pb += 60; }
    paga(out.pb, 'Cofre ' + tier + ' del Tocón');
    return out;
  }
  function tierAzar(r) { var x = r() * 100; for (var k in COF) { x -= COF[k].p; if (x <= 0) return k; } return 'comun'; }
  /* g81 · cajas guardadas (las ganas en la Copa del día) · se abren cuando quieras · 3 iguales se funden en una mejor */
  var CAJ = TIERS;   /* g113 · las cajas viejas (madera, plata, oro, leyenda) se pasan una vez a común, raro, épico y legendario */
  function cajas() { if (!st.cj || typeof st.cj !== 'object') st.cj = {}; Object.keys(VIEJO).forEach(function (o) { if (st.cj[o]) { st.cj[VIEJO[o]] = (st.cj[VIEJO[o]] | 0) + (st.cj[o] | 0); } delete st.cj[o]; }); CAJ.forEach(function (k) { st.cj[k] = Math.max(0, st.cj[k] | 0); }); return st.cj; }
  function darCaja(k) { var c = cajas(); k = tierN(k); c[k] = (c[k] | 0) + 1; return k; }
  function abrirCaja(k) { cargar(); k = tierN(k); var c = cajas(); if (!(c[k] > 0)) return { ok: false, no: 'nada' }; c[k]--; var pr = premio(k); guardar(); publicar(); emit('torneo:cofre', { tier: k }); return { ok: true, premio: pr, estado: estado() }; }
  function fundir(k) { cargar(); k = tierN(k); var c = cajas(), i = CAJ.indexOf(k); if (i < 0 || i > 3 || (c[k] | 0) < 3) return { ok: false, no: 'nada' }; c[k] -= 3; c[CAJ[i + 1]]++; guardar(); return { ok: true, a: CAJ[i + 1], estado: estado() }; }   /* 3 iguales = 1 mejor, hasta Legendario */
  /* g113 · cofres en la tienda: caros y con tope semanal (para que la tienda no reemplace a jugar) */
  var TCOF = { epico: { p: 150, sem: 2 }, mitico: { p: 320, sem: 1 }, legendario: { p: 600, sem: 1 } };
  function tcof() { var t = st.tcof && typeof st.tcof === 'object' ? st.tcof : (st.tcof = {}); if (t.k !== semana()) { st.tcof = t = { k: semana() }; } return t; }
  function comprarCofre(k) { cargar(); var x = TCOF[k]; if (!x) return { ok: false, no: 'nada' }; var t = tcof(); if ((t[k] | 0) >= x.sem) return { ok: false, no: 'semana' }; var r = cobrar(x.p); if (!r.ok) return r; t[k] = (t[k] | 0) + 1; darCaja(k); guardar(); return Object.assign(r, { estado: estado() }); }
  /* g113 · DESAFÍOS: metas para siempre, por pasos; cada paso da un cofre (cuanto más difícil, mejor el cofre) */
  var DES = [
    { id: 'vic', n: 'Victorias', d: 'Gana peleas en las Arenas', ic: 'espadas', p: [[10, 'raro'], [25, 'epico'], [50, 'mitico'], [100, 'legendario'], [250, 'divino'], [500, 'astral'], [1000, 'celestial']] },
    { id: 'racha', n: 'Racha imparable', d: 'Gana peleas seguidas sin perder', ic: 'racha', p: [[3, 'raro'], [5, 'epico'], [8, 'mitico'], [10, 'legendario'], [15, 'divino'], [20, 'astral'], [30, 'celestial']] },
    { id: 'copa', n: 'Campeona de la Copa', d: 'Gana la Copa del día', ic: 'copa', p: [[1, 'epico'], [3, 'mitico'], [10, 'legendario'], [25, 'divino'], [50, 'astral'], [100, 'celestial']] },
    { id: 'jefe', n: 'Cazajefes', d: 'Vence al jefe del día (cada dificultad cuenta)', ic: 'jefe_mantis', p: [[1, 'raro'], [5, 'epico'], [15, 'mitico'], [30, 'legendario'], [60, 'divino'], [100, 'astral']] },
    { id: 'liga', n: 'Ascenso de liga', d: 'Llega a ligas más altas', ic: 'hojas', p: [[1, 'raro'], [2, 'epico'], [3, 'mitico'], [4, 'legendario'], [5, 'legendario'], [6, 'divino'], [7, 'divino'], [8, 'astral'], [9, 'celestial']], liga: 1 },
    { id: 'nivel', n: 'Luchador experto', d: 'Sube de nivel a tu luchador', ic: 'estrella', p: [[5, 'raro'], [10, 'epico'], [20, 'mitico'], [30, 'legendario'], [40, 'divino'], [50, 'astral']] },
    { id: 'def', n: 'Defensor del Tocón', d: 'Supera niveles de la Defensa del Tocón', ic: 'jefe_avispa', p: [[3, 'raro'], [6, 'epico'], [12, 'mitico'], [18, 'legendario']] },
    { id: 'col', n: 'Coleccionista', d: 'Junta hechizos distintos', ic: 'libro', p: [[10, 'raro'], [20, 'epico'], [30, 'mitico'], [45, 'legendario'], [60, 'divino'], [69, 'celestial']] }];
  function desVal(id) { var lg = st.lg || {}; return { vic: st.w | 0, racha: st.rmax | 0, copa: st.copas | 0, jefe: st.jefN | 0, liga: Math.max(st.lgMax | 0, lg.best | 0, ligaDe(lg.h | 0).i), nivel: st.lv | 0, def: st.defMax | 0, col: (st.hs || []).length }[id] | 0; }
  function desEstado() { var d = st.des && typeof st.des === 'object' ? st.des : (st.des = {}); return DES.map(function (x) { var i = d[x.id] | 0, v = desVal(x.id), sig = x.p[i], ant = i ? x.p[i - 1][0] : 0;
    return { id: x.id, n: x.n, d: x.d, ic: x.ic, v: v, paso: i, de: x.p.length, meta: sig ? sig[0] : 0, ant: ant, cofre: sig ? sig[1] : '', listo: !!(sig && v >= sig[0]), hecho: !sig, metaN: sig && x.liga ? LIGAS[sig[0]][0] : '' }; }); }
  function cobrarDesafio(id) { cargar(); var x = DES.filter(function (y) { return y.id === id; })[0]; if (!x) return { ok: false }; var d = st.des || (st.des = {}), i = d[id] | 0, sig = x.p[i]; if (!sig || desVal(id) < sig[0]) return { ok: false };
    d[id] = i + 1; var k = darCaja(sig[1]); guardar(); return { ok: true, cofre: k, n: x.n, estado: estado() }; }
  /* g81 · cosméticos de la Copa (se compran con puntos de batalla; solo se ven, no cambian la pelea) */
  var COS = {
    m: { hoja: { n: 'Hojas y flores', p: 30 }, corteza: { n: 'Corteza y musgo', p: 50 }, oro: { n: 'Oro y esmeralda', p: 80 }, raices: { n: 'Raíces de luz', p: 100 }, cristal: { n: 'Cristal azul', p: 120 }, brasa: { n: 'Brasas', p: 150 }, hielo: { n: 'Escarcha', p: 150 }, estelar: { n: 'Nebulosa', p: 220 }, rey: { n: 'Marco de campeona', p: 0, copas: 5 } },
    p: { bosque: { n: 'Bosque de luciérnagas', p: 60 }, pantano: { n: 'Pantano de nenúfares', p: 60 }, otono: { n: 'Otoño dorado', p: 90 }, aurora: { n: 'Aurora boreal', p: 120 }, volcan: { n: 'Volcán', p: 150 }, cueva: { n: 'Cueva de cristales', p: 150 }, tormenta: { n: 'Tormenta eléctrica', p: 180 }, tocon: { n: 'El Tocón dorado', p: 0, copas: 10 } },
    e: { hoja: { n: 'Estandarte de la hoja', p: 25 }, gota: { n: 'Estandarte de la gota', p: 50 }, luna: { n: 'Estandarte de la luna', p: 50 }, sol: { n: 'Estandarte del sol', p: 50 }, rayo: { n: 'Estandarte del rayo', p: 80 }, llama: { n: 'Estandarte de la llama', p: 80 }, estrella: { n: 'Estandarte de la estrella', p: 120 }, escarabajo: { n: 'Estandarte del escarabajo', p: 150 }, copa: { n: 'Estandarte de campeona', p: 0, copas: 3 } },
    t: { chispa: { n: 'Chispita valiente', p: 20 }, pantano: { n: 'Terror del Pantano', p: 50 }, sombra: { n: 'Sombra veloz', p: 50 }, faro: { n: 'Faro del bosque', p: 70 }, tormenta: { n: 'Hija de la tormenta', p: 100 }, leyenda: { n: 'Leyenda de las ramas', p: 200 }, reina: { n: 'Reina del Tocón', p: 0, copas: 10 } },
    /* g101 · íconos de perfil (emblemas de GPT, img/perfil/i_*.webp): q = rareza (1 común · 4 rara · 5 épica · 6 legendaria, como los hechizos). Reemplazan al ícono de la clase en el ranking, el perfil y la tarjeta */
    i: { hoja: { n: 'Hoja', p: 25, q: 1 }, bellota: { n: 'Bellota', p: 25, q: 1 }, hongo: { n: 'Hongo', p: 25, q: 1 }, gota: { n: 'Gota de rocío', p: 25, q: 1 },
      luna: { n: 'Luna creciente', p: 60, q: 4 }, cristal: { n: 'Cristal azul', p: 60, q: 4 }, pluma: { n: 'Pluma de plata', p: 60, q: 4 }, loto: { n: 'Flor de loto', p: 60, q: 4 },
      dragon: { n: 'Ojo de dragón', p: 130, q: 5 }, fenix: { n: 'Fénix', p: 130, q: 5 }, fugaz: { n: 'Estrella fugaz', p: 130, q: 5 }, calavera: { n: 'Calavera de cristal', p: 130, q: 5 },
      sol: { n: 'Sol coronado', p: 260, q: 6 }, arbol: { n: 'Árbol sagrado', p: 260, q: 6 }, cometa: { n: 'Cometa', p: 260, q: 6 }, copa: { n: 'Copa alada', p: 0, q: 6, copas: 5 } },
    a: { verde: { n: 'Aura de musgo', p: 60, c: '#7BE36A' }, azul: { n: 'Aura de rocío', p: 60, c: '#6FC8FF' }, fuego: { n: 'Aura de brasas', p: 110, c: '#FF8A3D' }, violeta: { n: 'Aura de nebulosa', p: 150, c: '#B98BFF' }, dorada: { n: 'Aura dorada', p: 220, c: '#FFD84D' }, campeon: { n: 'Aura de campeona', p: 0, c: '#FFF2A8', copas: 3 } }
  };
  function cos() { if (!st.cos || typeof st.cos !== 'object') st.cos = { m: '', t: '', a: '', p: '', e: '', i: '', ya: [] }; ['m', 't', 'a', 'p', 'e', 'i'].forEach(function (g) { if (typeof st.cos[g] !== 'string' || (st.cos[g] && !(COS[g] && COS[g][st.cos[g]]))) st.cos[g] = ''; }); if (!Array.isArray(st.cos.ya)) st.cos.ya = []; return st.cos; }
  function cosTiene(g, k) { var x = COS[g] && COS[g][k]; if (!x) return false; return x.copas ? (st.copas | 0) >= x.copas : cos().ya.indexOf(g + ':' + k) >= 0; }
  function cosComprar(g, k) { cargar(); var x = COS[g] && COS[g][k]; if (!x) return { ok: false, no: 'nada' }; if (cosTiene(g, k)) return { ok: false, no: 'ya' }; if (x.copas) return { ok: false, no: 'copas' }; var r = cobrar(x.p); if (!r.ok) return r; cos().ya.push(g + ':' + k); cos()[g] = k; guardar(); publicar(); return Object.assign(r, { estado: estado() }); }
  function cosPoner(g, k) { cargar(); if (!COS[g]) return { ok: false }; if (k && !cosTiene(g, k)) return { ok: false, no: 'falta' }; var c = cos(); c[g] = c[g] === k ? '' : k; guardar(); publicar(); return { ok: true, estado: estado() }; }
  function cosEstado() { var c = cos(), o = { m: c.m, t: c.t, a: c.a, p: c.p, e: c.e, i: c.i, cat: {} }; Object.keys(COS).forEach(function (g) { o.cat[g] = Object.keys(COS[g]).map(function (k) { var x = COS[g][k]; return { k: k, n: x.n, p: x.p, q: x.q || 0, c: x.c || '', copas: x.copas || 0, tiene: cosTiene(g, k), puesto: c[g] === k }; }); }); return o; }
  /* g81 · entrenamiento pagado: +1 atributo, 1 por día, cada compra sube el precio */
  function statPrecio() { return 40 + 20 * Math.min(20, st.stC | 0); }
  function comprarStat(k) { cargar(); if (STATS.indexOf(k) < 0) return { ok: false, no: 'nada' }; var d = dia(st.dia); if (d.st) return { ok: false, no: 'hoy' }; var r = cobrar(statPrecio()); if (!r.ok) return r; d.st = 1; st.stC = (st.stC | 0) + 1; st[k] = int(st[k] + 1, 1, 99); guardar(); publicar(); return Object.assign(r, { estado: estado() }); }
  function abrirCofre() { cargar(); var l = llaves(); if (l.n < LL_COFRE) return { ok: false, no: 'llaves' }; if ((l.ab | 0) >= LL_AB) return { ok: false, no: 'hoy' }; l.n -= LL_COFRE; l.ab = (l.ab | 0) + 1; var pr = premio(tierAzar(Math.random)); guardar(); publicar(); emit('torneo:cofre', { tier: pr.tier }); return { ok: true, premio: pr, estado: estado() }; }
  /* ===== g51 · Calendario de 7 días ===== un regalo por día; si faltas un día no se pierde lo avanzado */
  var CAL = [{ pb: 10 }, { ll: 1 }, { pb: 15 }, { far: 3 }, { pb: 20 }, { ll: 2 }, { cofre: 'epico' }];
  function cal() { return st.cal && typeof st.cal === 'object' ? st.cal : (st.cal = { n: 0, d: '' }); }
  function darPremio(x, txt) { var o = {}; if (x.pb) { paga(x.pb, txt); o.pb = x.pb; } if (x.ll) { llaves().n += x.ll; o.ll = x.ll; } if (x.far) { farol().n += x.far; o.far = x.far; } if (x.cofre) o.cofre = premio(x.cofre); return o; }
  function reclamarDia() { cargar(); var c = cal(); if (c.d === hoy()) return { ok: false, no: 'hoy' }; var dia0 = c.n, o = darPremio(CAL[dia0], 'Calendario del Tocón · día ' + (dia0 + 1)); c.n = (c.n + 1) % 7; c.d = hoy(); guardar(); publicar(); return { ok: true, dia: dia0 + 1, premio: o, estado: estado() }; }
  /* ===== g51 · Jefe del día ===== uno distinto cada día; 1 intento gratis y otro por 20 puntos de batalla */
  var JEFES = [{ id: 'escarabajo', n: 'Escarabajo Rey', ty: 'guardiana', hs: ['roca', 'muro', 'granizo', 'zarza'], b: { vi: 12, fu: 2, ag: -1, ra: 0 }, d: 'Duro como una roca: se cubre con muros y aplasta con piedras.' },
    { id: 'avispa', n: 'Reina Avispa', ty: 'agil', hs: ['avispitas', 'enjambre', 'tormenta', 'rayo'], b: { vi: 8, fu: 1, ag: 3, ra: 3 }, d: 'Rapidísima: llama a su enjambre y tira rayos.' },
    { id: 'mantis', n: 'Mantis Sombra', ty: 'fuerte', hs: ['canon', 'prision', 'vortice', 'ortigas'], b: { vi: 8, fu: 4, ag: 1, ra: 1 }, d: 'Golpea fuerte y te encierra en cristal.' },
    { id: 'sapo', n: 'Gran Sapo del Pantano', ty: 'sanadora', hs: ['caldero', 'planta', 'ola', 'telarana'], b: { vi: 16, fu: 1, ag: -2, ra: -1 }, d: 'Enorme: te envenena, te atrapa y se cura.' }];
  var JEFE_PRECIO = 20, JEFE_LIBRES = 3;
  /* g53 · 3 dificultades (medido: se gana ~75 %, ~50 %, ~25 %) */
  var JDIF = { facil: { n: 'Fácil', k: 0, lv: 0, st: -1, vm: 0, pr: 'raro', pb: 10, ley: 0 }, normal: { n: 'Normal', k: .75, lv: 1, st: 0, vm: 1, pr: 'epico', pb: 25, ley: 0 }, dificil: { n: 'Difícil', k: 1.35, lv: 2, st: 1, vm: 1.5, pr: 'mitico', pb: 50, ley: .35 } };
  function jefeDia() { var d = new Date(), y0 = new Date(d.getFullYear(), 0, 0), n = Math.floor((d - y0) / 864e5); return JEFES[n % JEFES.length]; }
  function jefeSt() { var j = st.jf && typeof st.jf === 'object' ? st.jf : (st.jf = { d: '', n: 0, gano: 0, extra: 0 }); if (j.d !== hoy()) { j.d = hoy(); j.n = 0; j.gano = 0; j.extra = 0; j.g = {}; } if (!j.g) j.g = {}; return j; }
  function jefeInfo() { var j = jefeSt(), J = jefeDia(), libres = JEFE_LIBRES + (j.extra ? 1 : 0); return { id: J.id, n: J.n, d: J.d, g: j.g, intentos: j.n, libres: libres, puede: j.n < libres, extra: j.extra, precio: JEFE_PRECIO, todos: !!(j.g.facil && j.g.normal && j.g.dificil), difs: Object.keys(JDIF).map(function (k) { var D = JDIF[k]; return { id: k, n: D.n, gano: !!j.g[k], pr: D.pr, pb: D.pb, ley: D.ley }; }) }; }
  function jefeRival(dif) {
    cargar(); var J = jefeDia(), D = JDIF[dif] || JDIF.normal, lv = clamp(st.lv + D.lv, 1, 50), K = (.5 + st.lv * .02) * D.k, f = { lv: lv, arm: [], pet: [], tal: [], ty: J.ty };
    STATS.forEach(function (k) { f[k] = Math.max(1, efec(k) + Math.round((J.b[k] || 0) * K) + D.st); }); f.vi += Math.floor(st.lv / 4 * D.vm); f.h = J.hs.slice();
    return { key: 'jefe:' + J.id + ':' + (dif || 'normal'), ln: J.n, p: '', av: '', b: [], u: '', tipo: 'jefe', jefe: J.id, dif: dif || 'normal', hs: J.hs.slice(), f: f, real: false };
  }
  function jefe(comprar, dif) {
    cargar(); var j = jefeSt(), J = jefeDia();
    if (comprar) { if (j.extra || j.n < JEFE_LIBRES) return { ok: false, no: 'nada' }; var NA = window.NW_ARENA, bal = 0; try { bal = NA && NA.pb ? NA.pb() : 0; } catch (e) {} if (bal < JEFE_PRECIO || !(NA && NA.pbSpend && NA.pbSpend(JEFE_PRECIO))) return { ok: false, falta: Math.max(0, JEFE_PRECIO - bal) }; j.extra = 1; guardar(); }
    var inf = jefeInfo(); inf.ok = true; inf.rival = inf.puede && dif && JDIF[dif] && !j.g[dif] ? jefeRival(dif) : null; return inf;
  }
  /* ===== g51 · Camino de temporada ===== cada 60 hojas ganadas en el mes se libera un premio */
  var CAM_P = 60, CAMINO = [{ pb: 10 }, { ll: 1 }, { far: 3 }, { pb: 15 }, { cofre: 'comun' }, { ll: 2 }, { pb: 25 }, { cofre: 'raro' }, { far: 5 }, { pb: 35 }, { cofre: 'epico' }, { ll: 3 }, { pb: 50 }, { cofre: 'mitico' }, { cofre: 'legendario' }];
  function reclamarCamino() { cargar(); var lg = temporada(), i = lg.cam | 0; if (i >= CAMINO.length || (lg.gan | 0) < (i + 1) * CAM_P) return { ok: false }; lg.cam = i + 1; var o = darPremio(CAMINO[i], 'Camino de temporada · paso ' + (i + 1)); guardar(); publicar(); return { ok: true, paso: i + 1, premio: o, estado: estado() }; }
  function cobrarMision(id) {
    cargar(); var m = misiones(), p = 0, n = '';
    var cof = '', ll = 0;
    if (id === 'semana') { if (m.w.cob || m.w.v < MIS_W[1]) return { ok: false }; m.w.cob = 1; p = MIS_W[2]; n = MIS_W[0]; cof = darCaja(MIS_W[3]); }
    else if (id === 'semana2') { if (m.w2.cob || m.w2.v < MIS_W2[1]) return { ok: false }; m.w2.cob = 1; p = MIS_W2[2]; n = MIS_W2[0]; cof = darCaja(MIS_W2[3]); }
    else { var it = m.l.filter(function (x) { return x.id === id; })[0], d = MIS[id]; if (!it || !d || it.cob || it.v < d[1]) return { ok: false }; it.cob = 1; p = d[2]; n = d[0]; ll = 1; llaves().n += 1; }   /* g113 · cada misión diaria da también 1 llave */
    var pag = window.NW_ARENA && window.NW_ARENA.pagar ? window.NW_ARENA.pagar(p, 'Misión del Tocón: ' + n) : 0; guardar(); emit('torneo:mision', { id: id });
    return { ok: true, p: p, ll: ll, cofre: cof, pagado: pag, estado: estado() };
  }

  /* ---------- código público (tz) ---------- */
  function inv(o) { var r = {}; Object.keys(o).forEach(function (k) { r[o[k]] = k; }); return r; }
  var iARM = inv(ARMAS), iMASC = inv(MASC);
  /* g101 · si con el ícono de perfil el código pasa de 120 letras, se publica sin el ícono (nunca se deja de publicar) */
  function codigo() { var c = codigo0(); if (c.length > 120 && st.cos && st.cos.i) { var i = st.cos.i; st.cos.i = ''; c = codigo0(); st.cos.i = i; } return c; }
  function codigo0() {
    cargar();
    return [st.lv, efec('fu'), efec('ag'), efec('ra'), efec('vi')].join('.') + '|' + st.arm.map(function (k) { return ARMAS[k]; }).join(',') + '|' + st.pet.map(function (k) { return MASC[k]; }).join(',') + '|' + (st.dsp === 'a' || st.dsp === 'b' ? st.dsp : '') + '|' + bitsDe(st.hs) + '|' + (TY[st.ty] || '') + '|' + (st.copas | 0) + '|' + ((st.cos && st.cos.m) || '') + '.' + ((st.cos && st.cos.t) || '') + '.' + ((st.cos && st.cos.p) || '') + '.' + ((st.cos && st.cos.e) || '') + '.' + ((st.cos && st.cos.i) || '') + '|' + st.ae.map(function (k) { return AE[k]; }).join(',') + '|' + (st.dz || '') + '|' + limpiaN(st.nom || '') + '|' + (st.w | 0);   /* g90 · victorias para el perfil */   /* g83 · diseño y nombre de la luciérnaga de batalla */   /* g39: los hechizos de la Copa · g81: copas y cosméticos */
  }
  function decoBot(t, h) { var rr = azar(h), pk = function (g, q) { var K = Object.keys(COS[g]).filter(function (k) { return !COS[g][k].copas; }); return rr() < q ? K[Math.floor(rr() * K.length)] : ''; }; t.cm = t.cm || pk('m', .6); t.cpo = t.cpo || pk('p', .55); t.ces = t.ces || pk('e', .45); t.ct = t.ct || pk('t', .35); t.ci = t.ci || pk('i', .75); return t; }
  function limpiaN(n) { return String(n || '').replace(/[|.,<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }
  /* g83 · crear la luciérnaga de batalla (como El Bruto): diseño al azar + nombre */
  function crear(dz, nom) { cargar(); if (!/^[0-9a-z]{4,16}$/.test(dz || '')) return { ok: false, no: 'dz' }; var n = limpiaN(nom); if (n.length < 2) return { ok: false, no: 'nombre' }; st.dz = dz; st.nom = n; guardar(); publicar(); return { ok: true, estado: estado() }; }
  function leer(tz) {
    if (typeof tz !== 'string' || tz.length > 120) return null;
    var p = tz.split('|'), n = (p[0] || '').split('.').map(Number);
    if (n.length !== 5 || n.some(function (v) { return !isFinite(v); })) return null;
    var dec = function (s, m) { return (s || '').split(',').map(function (c) { return m[c]; }).filter(Boolean); };
    return { lv: int(n[0], 1, 50), fu: int(n[1], 1, 99), ag: int(n[2], 1, 99), ra: int(n[3], 1, 99), vi: int(n[4], 1, 99), arm: dec(p[1], iARM), pet: dec(p[2], iMASC), tal: [], dsp: p[3] === 'a' || p[3] === 'b' ? p[3] : '', h: p.length > 4 ? deBits(p[4]) : null, ty: iTY[p[5]] || '', cp: int(p[6] || 0, 0, 9999), cm: String((p[7] || '').split('.')[0] || '').slice(0, 12), ct: String((p[7] || '').split('.')[1] || '').slice(0, 12), cpo: String((p[7] || '').split('.')[2] || '').slice(0, 12), ces: String((p[7] || '').split('.')[3] || '').slice(0, 12), ci: String((p[7] || '').split('.')[4] || '').slice(0, 12), ae: dec(p[8], iAE), dz: /^[0-9a-z]{4,16}$/.test(p[9] || '') ? p[9] : '', nm: limpiaN(p[10] || ''), w: int(p[11] || 0, 0, 99999) };
  }
  /* luciérnagas que todavía no jugaron el Torneo: se arman solas (siempre igual para la misma) con tu nivel ±1 */
  function armar(seed, lv) {
    var r = azar(seed), o = { lv: lv, fu: 3, ag: 3, ra: 3, vi: 3, arm: [], ae: [], pet: [], tal: [] };
    var A = Object.keys(ARMAS), M = Object.keys(MASC).filter(function (k) { return !RARAS[k] && petOk(k); });
    for (var i = 1; i < lv; i++) {
      var x = r();
      if (x < .45) { var s = STATS[Math.floor(r() * 4)]; o[s] += 2; o[STATS[Math.floor(r() * 4)]] += 1; }
      else if (x < .7) { var a = A[Math.floor(r() * A.length)], ka = ['martillo', 'lanza', 'espada', 'guadana', 'escudo', 'boomer', 'tridente'], a2 = ka[Math.floor(r() * ka.length)]; if (!window.SIN_ARMAS && o.arm.indexOf(a) < 0) o.arm.push(a); else if (!window.SIN_AE && o.ae.length < 2 && o.ae.indexOf(a2) < 0 && i >= 3) o.ae.push(a2); else o.fu += 2; }   /* g82 · los bots también traen armas espirituales */   /* g81 · sin armas físicas: fuerza */
      else if (x < .85) { var m = M[Math.floor(r() * M.length)]; if (o.pet.indexOf(m) < 0 && o.pet.length < 3) o.pet.push(m); else o.vi += 2; }
      else { r(); o[STATS[Math.floor(r() * 4)]] += 2; }
    }
    /* g39 · como una luciérnaga de verdad: compañero desde el nivel 2 y hechizos de la Copa según su nivel */
    if (lv >= 2 && !o.pet.length && M.length) o.pet.push(M[Math.floor(r() * M.length)]);
    o.ty = ['agil', 'fuerte', 'maga', 'domadora', 'guardiana', 'sanadora'][Math.floor(r() * 6)];   /* g42 */
    var pr = ENT_PRE[Math.floor(r() * ENT_PRE.length)]; STATS.forEach(function (k) { o[k] += Math.floor(pr[k] / ENT_PASO); });   /* g48 · las de práctica también entrenan */
    var H = hechCopa(), nh = Math.min(14, 3 + (lv >= 5) + Math.floor(Math.max(0, lv - 5) / 3));   /* g40 */ o.h = [];
    while (o.h.length < nh) { var hx = H[Math.floor(r() * H.length)]; if (o.h.indexOf(hx) < 0) o.h.push(hx); }
    o.h = prueba64(o.h, r);   /* g64 · las de práctica: 2 míticos y 2 legendarios */
    return o;
  }
  function yoFicha() { cargar(); if (st.lv >= 5) { var h64 = prueba64(st.hs, azar(hash('p64:' + st.hs.join(','))), 1); if (h64.length !== st.hs.length) { st.hs = h64; guardar(); } } return { lv: st.lv, fu: efec('fu'), ag: efec('ag'), ra: efec('ra'), vi: efec('vi'), arm: st.arm.slice(), ae: st.ae.slice(), pet: st.pet.slice(), tal: st.tal.slice(), hs: st.hs.slice(), ty: st.ty || '', dsp: st.dsp === 'b' ? 'b' : 'a' }; }

  /* ===== g114 · SOCIAL: historial cara a cara, desafío por link y rankings ===== */
  function h2hMapa() { return st.h2h && typeof st.h2h === 'object' ? st.h2h : (st.h2h = {}); }
  function h2hSuma(key, ln, r) {
    key = String(key || '').slice(0, 40); if (!key) return null; var m = h2hMapa(), x = m[key] || (m[key] = { g: 0, p: 0, e: 0, n: '', t: 0 });
    if (r === 1) x.g++; else if (r === 2) x.e++; else x.p++; x.n = String(ln || x.n || '').slice(0, 20); x.t = Date.now();
    var K = Object.keys(m); if (K.length > 80) { K.sort(function (a, b) { return m[a].t - m[b].t; }); K.slice(0, K.length - 80).forEach(function (k) { delete m[k]; }); }
    return { g: x.g, p: x.p, e: x.e, n: x.n };
  }
  function h2h(key) { cargar(); var x = h2hMapa()[String(key || '')]; return x ? { g: x.g, p: x.p, e: x.e, n: x.n, t: x.t } : { g: 0, p: 0, e: 0, n: '', t: 0 }; }
  /* un rival armado desde un código público (link de desafío o el ranking): igual que los de la liga */
  function rivalDe(o) {
    o = o || {}; var t = leer(o.tz); if (!t) return null; var key = o.uid ? 'u:' + String(o.uid).slice(0, 40) : 'l:' + hash(String(o.tz) + String(o.ln));
    if (t.lv >= 5 && t.h && t.h.length) t.h = prueba64(t.h, azar(hash(key + ':p64')));
    return { key: key, uid: o.uid ? String(o.uid).slice(0, 40) : '', ln: limpiaN(o.ln) || 'Luchador', p: '', av: String(o.av || '').slice(0, 60), b: [], u: 'cometa', hs: t.h && t.h.length ? t.h : null, tipo: 'reto', tz: String(o.tz), f: t, real: true, liga: ligaDe(o.th != null ? o.th | 0 : 0), cp: t.cp | 0, w: t.w | 0 };
  }
  /* el rival de un link: si hay sesión se trae su foto actual (1 lectura); si no, vale el código que vino en el link */
  function retoRival(o) {
    cargar(); o = o || {}; var A = window.NWACC && NWACC.arena, me = A && A.ok && A.ok() && A.me ? A.me() : null, mio = codigo();
    var base = { yo: !!((me && o.uid && o.uid === me.uid) || (o.tz && o.tz === mio)), h2h: null };
    var arma = function (x) { var r = rivalDe(x); if (!r) return Object.assign(base, { ok: false }); base.h2h = h2h(r.key); return Object.assign(base, { ok: true, rival: r }); };
    if (me && o.uid && A.get && !base.yo) return A.get(o.uid).then(function (d) { return arma(d && d.tz ? { uid: o.uid, ln: d.ln || o.ln, av: d.av, tz: d.tz, th: d.th } : o); }, function () { return arma(o); });
    return Promise.resolve(arma(o));
  }
  /* mi link: el código público va dentro, así se puede pelear aunque el otro no tenga cuenta */
  function miReto() { cargar(); var A = window.NWACC && NWACC.arena, me = A && A.ok && A.ok() && A.me ? A.me() : null; return { uid: me ? me.uid : '', ln: st.nom || '', tz: codigo(), th: temporada().h }; }
  /* AVISO A QUIEN DESAFIASTE: arena/{uid}/ev (máx. 10 por día por persona). Con las reglas g114 lleva la semilla y los dos códigos (sd, za, zb) para ver la repetición; si no, va solo el resultado */
  function avisar(o) {
    cargar(); var A = window.NWACC && NWACC.arena, me = A && A.ok && A.ok() && A.me ? A.me() : null; if (!me || !o || !o.uid || o.uid === me.uid || !A.send) return Promise.resolve(false);
    var d = hoy(), cn = st.avd && st.avd.d === d ? st.avd : (st.avd = { d: d, n: {} }), n = cn.n[o.uid] | 0; if (n > 9) return Promise.resolve(false); cn.n[o.uid] = n + 1; guardar();
    var ev = { from: me.uid, name: me.name, ln: limpiaN(st.nom) || 'Luchador', av: '', g: o.gano ? 'a' : 'd', tr: int(o.tr, 0, 40), gg: !!o.emp, t: Date.now(), d: d, k: o.amistoso ? 'entreno' : 'liga' };
    var id = 'e_' + me.uid + '_' + d + '_' + n, con = !(st.sinEv && Date.now() - st.sinEv < 864e5) && o.sd != null && o.za && o.zb;
    /* g118 · el aviso solo se puede escribir si quien pelea ya tiene su luchador publicado: en un desafío por link se publica antes (es lo que hacía fallar el aviso de un amigo nuevo) */
    var listo = o.amistoso && window.NW_ARENA && NW_ARENA.unirse ? Promise.resolve(NW_ARENA.unirse()).catch(function () {}) : Promise.resolve();
    var manda = function (x) { return listo.then(function () { return A.send(o.uid, id, x); }); };
    if (!con) return manda(ev).then(function () { return true; }, function () { return false; });
    return manda(Object.assign({}, ev, { sd: o.sd >>> 0, za: String(o.za).slice(0, 120), zb: String(o.zb).slice(0, 120) })).then(function () { return true; }, function (e) {
      if (e && e.code === 'permission-denied') { st.sinEv = Date.now(); guardar(); return manda(ev).then(function () { return true; }, function () { return false; }); } return false; });
  }
  /* QUIÉN TE DESAFIÓ: lo que llegó a arena/{tu uid}/ev (1 lectura de hasta 30 avisos, guardada 20 min) */
  var DSF = null;
  function desafiaron() {
    var A = window.NWACC && NWACC.arena; if (!A || !A.ok || !A.ok() || !A.ev) return Promise.resolve({ ok: false, l: [] });
    if (DSF && Date.now() - DSF.t < 12e5) return Promise.resolve(DSF.r);
    return A.ev().then(function (l) { var r = { ok: true, l: (l || []).filter(function (x) { return x && x.from; }).slice(0, 10).map(function (x) { return { id: x.id, uid: x.from, ln: limpiaN(x.ln) || 'Luchador', gano: x.g === 'a', emp: !!x.gg, t: +x.t || 0, sd: x.sd, za: typeof x.za === 'string' ? x.za : '', zb: typeof x.zb === 'string' ? x.zb : '', k: x.k }; }) }; DSF = { t: Date.now(), r: r }; return r; }, function () { return { ok: false, l: [] }; });
  }
  /* RANKINGS: 4 consultas (hojas 60, victorias, copas y rachas 25 = 135 lecturas) guardadas 30 min, por la cuota Spark; las de copas y rachas necesitan las reglas g114 (si no, se arman con lo que llegó) */
  var RK = null;
  function rankings(forzar) {
    cargar(); var A = window.NWACC && NWACC.arena, me = A && A.ok && A.ok() && A.me ? A.me() : null;
    try { if (!RK) RK = JSON.parse(localStorage.getItem('nw:rk') || 'null'); } catch (e) { RK = null; }
    var vale = RK && RK.t && Date.now() - RK.t < 18e5 && !forzar && RK.u === (me ? me.uid : '');
    var trae = function (f, n) { return A && A.top ? A.top(f, n).then(function (l) { return l || []; }, function () { return null; }) : Promise.resolve(null); };
    var p = vale ? Promise.resolve(RK.d) : Promise.all([trae('th', 60), trae('w', 25), trae('cp', 25), trae('rm', 25)]).then(function (r) {
      var d = { th: r[0], w: r[1], cp: r[2], rm: r[3] }; RK = { t: Date.now(), u: me ? me.uid : '', d: d }; try { localStorage.setItem('nw:rk', JSON.stringify(RK)); } catch (e) {} return d; });
    return p.then(function (d) {
      var todos = {}, ok = !!(d.th || d.w);
      ['th', 'w', 'cp', 'rm'].forEach(function (f) { (d[f] || []).forEach(function (x) { if (!x || !x.uid || !x.tz || (me && x.uid === me.uid)) return; var t = leer(x.tz); if (!t) return; todos[x.uid] = { key: 'u:' + x.uid, uid: x.uid, real: 1, ln: String(x.ln || 'Luchador').slice(0, 20), av: String(x.av || '').slice(0, 60), lv: t.lv, ty: t.ty, h: Math.max(0, x.th | 0), w: Math.max(0, x.w | 0), cp: Math.max(t.cp | 0, x.cp | 0), rm: Math.max(0, x.rm | 0), f: t, cm: t.cm, ct: t.ct, cpo: t.cpo, ces: t.ces, ci: t.ci, tz: x.tz }; }); });
      var L = Object.keys(todos).map(function (k) { return todos[k]; }), c = cos();
      var yo = { yo: 1, key: 'yo', ln: st.nom || '', lv: st.lv, ty: st.ty || '', h: temporada().h, w: st.w | 0, cp: st.copas | 0, rm: st.rmax | 0, cm: c.m, ct: c.t, cpo: c.p, ces: c.e, ci: c.i };
      /* si todavía hay poca gente, se completa con luchadores de práctica (marcados) para que el ranking no quede vacío */
      var NB = ['Lumi', 'Farolita', 'Destello', 'Candil', 'Brillito', 'Lucero', 'Centella', 'Rayita', 'Bruma', 'Pabilo', 'Ámbar', 'Cocuyo', 'Chispa', 'Titila', 'Faro', 'Nube', 'Pipo', 'Kiwi', 'Musgo', 'Sauce', 'Rocío', 'Trébol', 'Ceibo', 'Junco'], TYS = ['agil', 'fuerte', 'maga', 'domadora', 'guardiana', 'sanadora'];
      if (L.length < 18) NB.forEach(function (n, j) { var hs = hash(n + ':rk:' + mes()), lvB = clamp(4 + hs % 30, 1, 50), fB = decoBot(armar(hs, lvB), hs); fB.ty = TYS[j % 6];
        L.push({ key: 'bot:' + n, bot: 1, ln: n, av: '', lv: lvB, ty: TYS[j % 6], h: 40 * lvB + hs % 300, w: lvB * 6 + hs % 40, cp: Math.floor(lvB / 6 + hs % 4), rm: 2 + hs % (4 + Math.floor(lvB / 4)), f: fB, cm: fB.cm, ct: fB.ct, cpo: fB.cpo, ces: fB.ces, ci: fB.ci }); });
      L.push(yo);
      var orden = function (f, lista, n) { var R = lista.slice().sort(function (a, b) { return (b[f] - a[f]) || (b.h - a.h) || (b.lv - a.lv); }).slice(0, n); var mio = lista.indexOf(yo) >= 0 ? lista.slice().sort(function (a, b) { return (b[f] - a[f]) || (b.h - a.h) || (b.lv - a.lv); }).indexOf(yo) + 1 : 0; return { rows: R.map(function (x, i) { return Object.assign({ pos: i + 1, v: x[f], liga: ligaDe(x.h) }, x); }), yoPos: mio }; };
      var out = { ok: ok, reales: Object.keys(todos).length, nuevas: !!(d.cp || d.rm), global: orden('h', L, 50), copas: orden('cp', L, 30), vic: orden('w', L, 30), rachas: orden('rm', L, 30), clase: {} };
      TYS.forEach(function (ty) { out.clase[ty] = orden('h', L.filter(function (x) { return x.ty === ty; }), 15); });
      return out;
    });
  }

  /* ---------- rivales: los mismos de la liga (sin consultas nuevas) ---------- */
  function pool() {
    var A = window.NW_ARENA; if (!A) return Promise.resolve([]);
    return A.rivales(false).then(function (r) {
      var L = [];
      (r.grupos || []).forEach(function (g) { (g.l || []).forEach(function (x) { L.push(x); }); });
      var raw = A._st ? A._st() : null, tzDe = {};
      if (raw && raw.rv) raw.rv.l.concat(raw.rv.fr || []).forEach(function (d) { if (d && d.tz) tzDe[d.uid] = d.tz; });
      cargar();
      /* g39b · más luciérnagas de práctica para la Copa (no son personas): nivel parecido al tuyo */
      var LOOK = ['cap||vela||buzo', 'horns||brasa||dragon~dr', 'ice||luna||nordico~cr', 'stars||nebulosa||galactica~ec', '', 'cap||luna||nordico', 'horns||vela||galactica~cr', 'stars||brasa||buzo~dr'];
      ['Lumi', 'Farolita', 'Destello', 'Candil', 'Brillito', 'Lucero', 'Centella', 'Rayita', 'Bruma', 'Pabilo', 'Ámbar', 'Cocuyo'].forEach(function (n, i) { L.push({ key: 'bot:' + n, ln: n, p: '', av: LOOK[i % LOOK.length], b: [], u: ['cometa', 'luna', 'dragon', 'fenix'][i % 4], tipo: 'practica' }); });
      return L.map(function (x) {
        var t = x.uid && tzDe[x.uid] ? leer(tzDe[x.uid]) : null;
        if (!t) { var hs = hash(x.key + ':tz'); t = armar(hs, clamp(st.lv + (hs % 3) - 1, 1, 50)); }
        if (t.lv >= 5 && t.h && t.h.length) t.h = prueba64(t.h, azar(hash(x.key + ':p64')));   /* g64 · nivel 5 o más */
        if (!(x.uid && tzDe[x.uid])) decoBot(t, hash(x.key + ':deco'));   /* g93 · las de práctica también se decoran */
        var real = !!(x.uid && tzDe[x.uid]), hh = hash(x.key + ':perfil'), th = x.th != null ? Math.max(0, x.th | 0) : Math.max(0, ((st.lg && st.lg.h) || 0) + (hh % 240) - 120);   /* g90 · datos del perfil */
        return { key: x.key, uid: real ? x.uid : '', tz: real ? tzDe[x.uid] : '', ln: x.ln, p: x.p, av: x.av, b: x.b, u: x.u, hs: t.h && t.h.length ? t.h : null, tipo: x.tipo, f: t, real: real, liga: ligaDe(th), cp: real ? (t.cp | 0) : Math.floor((hh % 9) * t.lv / 12), w: real ? (t.w | 0) : t.lv * 4 + hh % 25 };
      });
    });
  }
  function rivales(otros) {
    cargar(); var r = dia(st.riv);
    if (otros) { if (r.n >= DIA_CAMBIOS) return pool().then(function () { return { l: [], sinCambios: true }; }); r.n++; guardar(); }
    return pool().then(function (L) {
      var rnd = azar(hash(hoy() + ':' + r.n + ':' + st.lv));
      L.sort(function (a, b) { return Math.abs(a.f.lv - st.lv) - Math.abs(b.f.lv - st.lv) + (rnd() - .5) * 2.2; });
      return { l: L.slice(0, 10), cambios: Math.max(0, DIA_CAMBIOS - r.n) };
    });
  }

  /* ---------- premios al subir de nivel: 1 de 2 ---------- */
  function hechizosQueFaltan() { return hechCopa().filter(function (k) { return st.hs.indexOf(k) < 0; }).map(function (k) { return { id: k, q: qh(k) }; }); }   /* g39: los de la Copa */
  /* g39 · cofre de compañero al llegar al nivel 2 (todas tienen uno para pelear): sale uno al azar según su rareza */
  function cofrePet(r) { var L = Object.keys(MASC).filter(function (k) { return petOk(k) && st.pet.indexOf(k) < 0; }), tot = 0; L.forEach(function (k) { tot += PESO[Q[k]]; }); var x = r() * tot; for (var i = 0; i < L.length; i++) { x -= PESO[Q[L[i]]]; if (x <= 0) return L[i]; } return L[L.length - 1]; }
  function opciones(otra) {
    /* dos premios al azar entre TODO lo que te falta: mejoras, armas, compañeros, talentos y hechizos.
       Cada cosa pesa según su rareza (lo legendario y lo mítico sale poco, pero puede salir) */
    var r = azar(hash('nivel:' + st.lv + ':' + st.w + ':' + st.l + ':' + hoy() + (otra ? ':otros' : ''))), L = [], antes = {};
    if (otra && st.pend) st.pend.forEach(function (o) { antes[o.t + ':' + (o.id || o.s + (o.s2 || ''))] = 1; });
    if (st.lv === 2 && !st.pet.length) return [{ t: 'cofre', id: cofrePet(r), q: 0 }];   /* g39 · nivel 2: cofre de compañero */
    var falta = st.lv === 5 ? 4 - st.hs.length : 0;   /* g40 · a nivel 5, mínimo 4 hechizos: si le falta, los dos premios son hechizos */
    if (falta > 0) { var HH = hechizosQueFaltan(), o2 = []; while (o2.length < 2 && HH.length) { var tt = 0; HH.forEach(function (h) { tt += PESO[h.q]; }); var y = r() * tt, j = 0; for (; j < HH.length - 1; j++) { y -= PESO[HH[j].q]; if (y <= 0) break; } var hh = HH.splice(j, 1)[0]; if (!antes['hech:' + hh.id]) o2.push({ t: 'hech', id: hh.id, q: hh.q }); } if (o2.length) return o2; }
    STATS.forEach(function (k) { L.push({ o: { t: 'stat', s: k, n: 3 }, w: 7 }); });
    for (var a = 0; a < STATS.length; a++) for (var b = 0; b < STATS.length; b++) if (a !== b) L.push({ o: { t: 'stat', s: STATS[a], n: 2, s2: STATS[b], n2: 1 }, w: 1.6 });
    if (!window.SIN_AE) Object.keys(AE).forEach(function (k) { if (st.ae.indexOf(k) < 0) L.push({ o: { t: 'ae', id: k, q: QAE[k] }, w: PESO[QAE[k]] * 1.2 }); });   /* g82 */
    if (!window.SIN_ARMAS) Object.keys(ARMAS).forEach(function (k) { if (st.arm.indexOf(k) < 0) L.push({ o: { t: 'arma', id: k, q: Q[k] }, w: PESO[Q[k]] * 1.3 }); });
    if (st.pet.length < 3) Object.keys(MASC).forEach(function (k) { if (st.pet.indexOf(k) < 0 && petOk(k)) L.push({ o: { t: 'masc', id: k, q: Q[k] }, w: PESO[Q[k]] * .8 }); });
    hechizosQueFaltan().forEach(function (h) { L.push({ o: { t: 'hech', id: h.id, q: h.q }, w: PESO[h.q] * .9 }); });   /* g39: hay más poderes que armas */
    var out = [], tom = function () { var tot = 0; L.forEach(function (x) { tot += x.w; }); var x = r() * tot; for (var i = 0; i < L.length; i++) { x -= L[i].w; if (x <= 0) return i; } return L.length - 1; };
    if (otra) L = L.filter(function (x) { return !antes[x.o.t + ':' + (x.o.id || x.o.s + (x.o.s2 || ''))]; });
    while (out.length < 2 && L.length) {
      var i = tom(), o = L[i].o; L.splice(i, 1);
      if (o.t === 'stat') L = L.filter(function (x) { return x.o.t !== 'stat'; }); /* nunca dos mejoras de atributo juntas */
      out.push(o);
    }
    while (out.length < 2) out.push({ t: 'stat', s: STATS[out.length], n: 3 });
    return out;
  }
  function talVisto() { cargar(); st.talUni = 0; guardar(); return true; }
  function elegir(i) {
    cargar(); var p = st.pend; if (!p || !p[i]) return estado();
    var o = p[i];
    if (o.t === 'stat') { st[o.s] += o.n; if (o.s2) st[o.s2] += o.n2; }
    else if (o.t === 'arma' && st.arm.indexOf(o.id) < 0) st.arm.push(o.id);
    else if (o.t === 'ae' && AE[o.id] && st.ae.indexOf(o.id) < 0) st.ae.push(o.id);
    else if ((o.t === 'masc' || o.t === 'cofre') && st.pet.indexOf(o.id) < 0 && st.pet.length < 3) st.pet.push(o.id);
    else if (o.t === 'hech' && st.hs.indexOf(o.id) < 0) st.hs.push(o.id);   /* g39: a los hechizos de la Copa */
    st.pend = null; st.pendR = 0; guardar(); publicar();
    emit('torneo:premio', { t: o.t, id: o.id || o.s });
    return estado();
  }

  /* ---------- resultado de una pelea ---------- */
  function resultado(o) {
    cargar(); o = o || {};
    var emp = !!o.empate && !o.copa && !o.jefe, gano = !emp && !!o.gano, d = dia(st.dia),   /* g57c · empate: ni victoria ni derrota */ cuenta = o.jefe ? false : o.copa ? true : gastaFarol(), res = { xp: 0, sube: false, lv: st.lv, copa: null, diam: 0 };
    if (cuenta) { d.n++; res.xp = porVictorias(st.lv) ? (gano ? 1 : 0) : (gano ? 2 : 1); st.xp += res.xp; res.vic = porVictorias(st.lv); }
    if (gano) st.w++; else if (emp) st.e = (st.e | 0) + 1; else st.l++;
    if (!o.jefe) { if (gano) { st.rc = (st.rc | 0) + 1; st.rmax = Math.max(st.rmax | 0, st.rc); } else if (!emp) st.rc = 0; }   /* g113 · racha propia (para desafíos, misiones y el ranking de rachas) */ res.racha = st.rc | 0;
    if (cuenta) res.hojas = hojas(gano, emp);   /* g48 */
    res.mis = avanzar(gano, o);   /* g49 */
    if (gano && !o.jefe) { var L = llaves(); if (L.hoy < LL_DIA) { L.hoy++; L.n++; res.llave = L.n; } }   /* g51 */
    if (gano && !o.jefe) { if (!st.pbd || st.pbd.d !== hoy()) st.pbd = { d: hoy(), n: 0 }; if (st.pbd.n < PB_TOPE) { st.pbd.n++; res.pb = paga(PB_GANA + (o.copa ? 3 : 0), o.copa ? 'Ganaste una ronda de la Copa' : 'Ganaste una pelea'); } res.pbQ = PB_TOPE - st.pbd.n; }
    if (o.jefe) { var jj = jefeSt(), dk = JDIF[o.jefe] ? o.jefe : 'normal', DD = JDIF[dk]; jj.n++; if (gano && !jj.g[dk]) { jj.g[dk] = 1; jj.gano = 1; res.jefe = premio(DD.ley && Math.random() < DD.ley ? 'legendario' : DD.pr); st.jefN = (st.jefN | 0) + 1; res.jefe.extraPb = DD.pb; res.jefe.dif = DD.n; paga(DD.pb, 'Le ganaste al jefe del día (' + DD.n + ')'); } }
    st.hist.unshift({ ln: String(o.ln || '').slice(0, 20), g: gano ? 1 : emp ? 2 : 0, t: Date.now(), c: o.copa ? 1 : 0 }); st.hist = st.hist.slice(0, 8);
    if (o.key && !o.jefe) res.h2h = h2hSuma(o.key, o.ln, gano ? 1 : emp ? 2 : 0);   /* g114 · historial cara a cara */
    if (st.xp >= necesita(st.lv) && st.lv < 50) { st.xp -= necesita(st.lv); st.lv++; res.sube = true; st.pend = opciones(); st.pendR = 0; }
    res.lv = st.lv;
    if (o.copa) {
      var c = st.copa;
      if (c.d === hoy() && !c.out && !c.gano) {
        if (!gano) { c.out = 1; if (c.r >= 1) { res.caja = darCaja(c.r >= 2 ? 'raro' : 'comun'); } }   /* g113 · semifinal: cofre común · final: cofre raro */
        else { c.r++; if (c.r >= 3) { c.gano = 1; st.copas++; res.caja = darCaja('epico'); res.diam = NW_ARENA && NW_ARENA.pagar ? NW_ARENA.pagar(COPA_DIAM, 'Ganaste la Copa del Tocón') : 0; } }
      }
      res.copa = { r: c.r, out: c.out, gano: c.gano };
    }
    guardar(); if (res.sube) publicar();
    emit('torneo:pelea', { gano: gano, xp: res.xp });
    return Object.assign(res, { estado: estado() });
  }

  function hojas(gano, emp) {
    var lg = temporada(), a = ligaDe(lg.h), r = { antes: lg.h, base: 0, racha: 0 };
    if (gano) { r.base = H_GANA; r.racha = Math.min(H_RACHA_MAX, H_RACHA * (lg.racha || 0)); lg.racha = (lg.racha || 0) + 1; lg.h += r.base + r.racha; }
    else if (emp) { /* g57c · empate: no suma ni resta, la racha sigue */ }
    else { lg.racha = 0; if (a.i >= SIN_PERDER) { r.base = -H_PIERDE; lg.h = Math.max(piso(lg), lg.h - H_PIERDE); } }
    var b = ligaDe(lg.h); lg.best = Math.max(lg.best, b.i); st.lgMax = Math.max(st.lgMax | 0, b.i);
    r.d = lg.h - r.antes; r.despues = lg.h; if (r.d > 0) lg.gan = (lg.gan | 0) + r.d;   /* g51 · camino */ r.liga = b; r.rachaN = lg.racha;
    r.sube = b.i > a.i ? 'liga' : (b.i === a.i && b.div < a.div ? 'div' : ''); r.baja = b.i === a.i && b.div > a.div;
    return r;
  }
  function cofreTemporada() { cargar(); var lg = temporada(); if (!lg.cofre) return { ok: false }; var c = lg.cofre; lg.cofre = null;
    var p = window.NW_ARENA && window.NW_ARENA.pagar ? window.NW_ARENA.pagar(c.p, 'Cofre de temporada · Liga ' + LIGAS[c.i][0]) : 0; guardar(); return { ok: true, p: c.p, liga: LIGAS[c.i][0], pagado: p, estado: estado() }; }
  function entrenar(o) {
    cargar(); var c = st.copa; if (c.d === hoy() && c.on && !c.out && !c.gano && c.r > 0) return { ok: false, no: 'copa' };
    var e = {}, tot = 0; for (var i = 0; i < STATS.length; i++) { var k = STATS[i], v = +((o || {})[k]) || 0; if (v < 0 || v > ENT_MAX || v % ENT_PASO) return { ok: false, no: 'mal' }; e[k] = v; tot += v; }
    if (tot > ENT_TOT) return { ok: false, no: 'mal' };
    st.ent = e; delete st.entNuevo; guardar(); publicar(); return { ok: true, estado: estado() };
  }
  function entVisto() { cargar(); delete st.entNuevo; guardar(); return true; }
  /* g48 · posiciones: las de la liga que publicaron sus hojas + luciérnagas de práctica para que nunca esté vacía */
  var TB = {};
  function tabla(que) {
    cargar(); var lg = temporada(), L = ligaDe(lg.h), ley = que === 'ley', i = ley ? 9 : L.i, min = i * LIGA_P, max = i === 9 ? 100001 : (i + 1) * LIGA_P, key = i + ':' + mes();
    var A = window.NWACC && NWACC.arena, ya = TB[key] && Date.now() - TB[key].t < 6e5 ? Promise.resolve(TB[key].l) : (A && A.tabla ? A.tabla(min, max, 30).then(function (l) { TB[key] = { t: Date.now(), l: l || [] }; return l || []; }, function () { return null; }) : Promise.resolve(null));
    return ya.then(function (l) {
      var me = A && A.ok && A.ok() && A.me ? A.me() : null, rows = [], yoLn = '';
      try { var ast = window.NW_ARENA && NW_ARENA._st ? NW_ARENA._st() : null; } catch (e) {}
      (l || []).forEach(function (x) { if (!x || (me && x.uid === me.uid)) return; var t = x.tz ? leer(x.tz) : null; rows.push({ key: 'u:' + x.uid, f: t || armar(hash(x.uid || x.ln || 'x'), x.lv | 1), w: t ? t.w : 0, real: 1, ln: String(x.ln || 'Luciérnaga').slice(0, 20), av: String(x.av || '').slice(0, 60), lv: t ? t.lv : (x.lv | 0), ty: t ? t.ty : '', h: Math.max(0, x.th | 0), cp: t ? t.cp : 0, cm: t ? t.cm : '', ct: t ? t.ct : '', ci: t ? t.ci : '', real: 1 }); });
      var NB = ['Lumi', 'Farolita', 'Destello', 'Candil', 'Brillito', 'Lucero', 'Centella', 'Rayita', 'Bruma', 'Pabilo', 'Ámbar', 'Cocuyo', 'Chispa', 'Titila', 'Faro', 'Nube', 'Pipo', 'Kiwi'], TYS = ['agil', 'fuerte', 'maga', 'domadora', 'guardiana', 'sanadora'];
      var falta = Math.max(0, (ley ? 10 : 14) - rows.length), d = new Date().getDate();
      for (var j = 0; j < NB.length && falta > 0; j++) { var hs = hash(NB[j] + ':' + mes() + ':' + i), span = i === 9 ? 1400 : LIGA_P - 1;
        if (!ley && hs % 5 === 0) continue; var rr = azar(hs), hh = min + Math.min(span, Math.floor(rr() * span * .9 + (d / 31) * span * .1 * rr()));
        var lvB = clamp(st.lv + (hs % 5) - 2 + (ley ? 18 : 0), 1, 50), fB = decoBot(armar(hs, lvB), hs); fB.ty = TYS[hs % 6]; rows.push({ key: 'bot:' + NB[j], f: fB, w: lvB * 4 + hs % 25, ln: NB[j], av: '', lv: lvB, ty: TYS[hs % 6], h: hh, cp: Math.floor((hs % 7) * (.4 + d / 40) + i * .6), bot: 1 }); falta--; }
      if (!ley || L.i === 9) rows.push({ ln: '', yo: 1, lv: st.lv, ty: st.ty || '', h: lg.h, cp: st.copas | 0, cm: cos().m, ct: cos().t, ci: cos().i });
      var pc = que === 'copas'; rows.sort(function (a, b) { return pc ? (b.cp - a.cp) || (b.h - a.h) : b.h - a.h; }); rows.forEach(function (r, k) { r.pos = k + 1; r.liga = ligaDe(r.h); });
      return { ok: l !== null, reales: (l || []).length, liga: ligaDe(min), rows: rows, yoPos: (rows.filter(function (r) { return r.yo; })[0] || {}).pos || 0, total: rows.length };
    });
  }
  function hojasPub() { cargar(); return temporada().h; }

  /* ---------- tienda de la Arena: peleas extra y segunda oportunidad en la Copa ---------- */
  function saldo() { try { return window.NW_ARENA && NW_ARENA.pb ? NW_ARENA.pb() : 0; } catch (e) { return 0; } }
  function cobrar(p) { var bal = saldo(); if (bal < p) return { ok: false, falta: Math.max(0, p - bal) }; if (!(window.NW_ARENA && NW_ARENA.pbSpend && NW_ARENA.pbSpend(p))) return { ok: false, falta: 0 }; return { ok: true, bal: bal - p }; }
  function comprar(que) {
    cargar(); var d = dia(st.dia), x = TIENDA[que]; if (!x) return { ok: false, no: 'nada' };
    if (que === 'peleas') { if ((d.c || 0) >= x.dia) return { ok: false, no: 'hoy' }; var r = cobrar(x.p); if (!r.ok) return r; d.c = (d.c || 0) + 1; farol().n += x.n; guardar(); return Object.assign(r, { estado: estado() }); }
    if (que === 'revancha') {
      var c = st.copa; if (c.d !== hoy() || !c.out || c.gano) return { ok: false, no: 'nada' }; if ((d.rv || 0) >= x.dia) return { ok: false, no: 'hoy' };
      var r2 = cobrar(x.p); if (!r2.ok) return r2; d.rv = 1; c.out = 0; guardar(); return Object.assign(r2, { estado: estado() });
    }
    if (que === 'otros') {
      if (!st.pend) return { ok: false, no: 'nada' }; if (st.pendR || st.pend[0].t === 'cofre') return { ok: false, no: 'ya' };
      var r3 = cobrar(x.p); if (!r3.ok) return r3; st.pend = opciones(true); st.pendR = 1; guardar();
      return Object.assign(r3, { pend: st.pend, estado: estado() });
    }
    return { ok: false };
  }
  /* g105 · lo que suman los demás modos de las Arenas (caja del día, regalos, Defensa del Tocón): todo va al mismo luchador */
  function tieneHech(id) { cargar(); return st.hs.indexOf(id) >= 0; }
  function darHech(id) { cargar(); if (HB.indexOf(id) < 0 || NO_COPA[id]) return false; if (st.hs.indexOf(id) < 0) { st.hs.push(id); guardar(); publicar(); } return true; }
  function faltanHech() { cargar(); return hechizosQueFaltan().length; }
  /* g111 · los hechizos de la rama de tu clase salen 3 veces más seguido (NW_RAMAS) */
  function pesoH(h) { var w = PESO[h.q] || .3; return window.NW_RAMAS && st.ty && NW_RAMAS.esDe(h.id, st.ty) ? w * NW_RAMAS.PESO : w; }
  function hechAzar() { cargar(); var H = hechizosQueFaltan(), t = 0; if (!H.length) return ''; H.forEach(function (h) { t += pesoH(h); }); var y = Math.random() * t, j = 0; for (; j < H.length - 1; j++) { y -= pesoH(H[j]); if (y <= 0) break; } darHech(H[j].id); return H[j].id; }
  function darFarol(n) { cargar(); farol().n += int(n, 0, 20); guardar(); return true; }
  function darCajas(k, n) { cargar(); k = tierN(k); if (CAJ.indexOf(k) < 0) return false; cajas()[k] += int(n || 1, 1, 20); guardar(); return true; }
  var DEF_CAJA = { 6: 'raro', 12: 'epico', 18: 'legendario' };
  /* Defensa del Tocón: cada nivel superado por primera vez vale como una victoria (experiencia y llave); el jefe de cada mundo y el desafío del día, una caja */
  function defensa(o) {
    cargar(); o = o || {}; var res = { xp: 0, llave: 0, caja: '', sube: false };
    if (o.nivel) { st.defMax = Math.max(st.defMax | 0, o.nivel | 0); res.xp = porVictorias(st.lv) ? 1 : 2; st.xp += res.xp; res.llave = 1; llaves().n++; if (DEF_CAJA[o.nivel]) { res.caja = DEF_CAJA[o.nivel]; darCaja(res.caja); } }
    if (o.des) { res.cajaDes = 'comun'; darCaja('comun'); }
    if (st.xp >= necesita(st.lv) && st.lv < 50 && !st.pend) { st.xp -= necesita(st.lv); st.lv++; res.sube = true; st.pend = opciones(); st.pendR = 0; } else if (st.xp >= necesita(st.lv)) st.xp = necesita(st.lv) - 1;
    res.lv = st.lv; guardar(); publicar(); emit('torneo:defensa', { nivel: o.nivel | 0 }); return res;
  }
  /* H1 · la caja del día y los cofres de la Arena suman atributos de la Copa */
  function sumar(k, n) { cargar(); if (STATS.indexOf(k) < 0) return false; st[k] = int(st[k] + (+n || 1), 1, 99); guardar(); publicar(); return true; }

  /* ---------- Copa del día: 8 luciérnagas, 3 rondas ---------- */
  function copa(entrar) {
    cargar(); var c = st.copa;
    if (c.d !== hoy()) { c.d = hoy(); c.r = 0; c.out = 0; c.gano = 0; c.riv = []; c.on = 0; }
    var listo = function () { guardar(); return { r: c.r, out: c.out, gano: c.gano, on: c.on, riv: c.riv }; };
    if (!entrar || c.on) return pool().then(function (L) { if (c.on && !c.riv.length) { c.riv = elegirCopa(L); } return listo(); });
    return pool().then(function (L) { c.on = 1; c.riv = elegirCopa(L); return listo(); });
  }
  function elegirCopa(L) {
    var r = azar(hash('copa:' + hoy())), R = L.slice().sort(function (a, b) { return (Math.abs(a.f.lv - st.lv) - Math.abs(b.f.lv - st.lv)) + (r() - .5) * 3; }).slice(0, 7);
    while (R.length < 7 && L.length) R.push(L[R.length % L.length]);
    return R.map(function (x) { return x.key; });
  }
  function porKey(keys) { return pool().then(function (L) { return keys.map(function (k) { return L.filter(function (x) { return x.key === k; })[0] || null; }); }); }

  /* ---------- publicar (dentro de la foto de la liga) ---------- */
  function publicar() { try { window.NW_ARENA && NW_ARENA.publicar && NW_ARENA.publicar(false); } catch (e) {} }

  function estado() {
    cargar(); var d = dia(st.dia), t = tope(), fe = farol();
    return { lv: st.lv, xp: st.xp, need: necesita(st.lv), fu: st.fu, ag: st.ag, ra: st.ra, vi: st.vi, arm: st.arm, ae: st.ae, pet: st.pet, tal: [], talUni: st.talUni | 0, pend: st.pend,
      vic: porVictorias(st.lv),
      hoy: { n: d.n, de: EN_MAX, quedan: fe.n, estudio: estudio(), extra: DIA_EST, prox: fe.n >= EN_MAX ? 0 : Math.max(0, fe.t + EN_REC - Date.now()), max: EN_MAX, recMin: EN_REC / 60000 },
      mis: (function () { var m = misiones(); return { l: m.l.map(function (it) { var x = MIS[it.id]; return { id: it.id, n: x[0], v: it.v, de: x[1], p: x[2], cob: it.cob }; }), w: { id: 'semana', n: MIS_W[0], v: m.w.v, de: MIS_W[1], p: MIS_W[2], cob: m.w.cob, cofre: MIS_W[3] }, w2: { id: 'semana2', n: MIS_W2[0], v: m.w2.v, de: MIS_W2[1], p: MIS_W2[2], cob: m.w2.cob, cofre: MIS_W2[3] } }; })(),
      tienda: { peleas: { p: TIENDA.peleas.p, n: TIENDA.peleas.n, hoy: d.c || 0, de: TIENDA.peleas.dia }, revancha: { p: TIENDA.revancha.p, hoy: d.rv || 0, puede: st.copa.d === hoy() && !!st.copa.out && !st.copa.gano }, otros: { p: TIENDA.otros.p, puede: !!st.pend && !st.pendR && st.pend[0].t !== 'cofre', pend: !!st.pend, usado: !!st.pendR }, saldo: saldo() }, copa: { d: st.copa.d === hoy(), r: st.copa.r, out: st.copa.out, gano: st.copa.gano, on: st.copa.d === hoy() ? st.copa.on || 0 : 0 },
      mejorH: Math.max((st.lg && st.lg.best) | 0, (st.lg && st.lg.h) | 0), dz: st.dz || '', dsp: st.dsp === 'b' ? 'b' : 'a', nom: st.nom || '', copas: st.copas, cj: (function () { var c = cajas(), o = {}; TIERS.forEach(function (k) { o[k] = c[k] | 0; }); return o; })(), cofT: TIERS.map(function (k) { var c = COF[k]; return { k: k, p: c.p, pb: c.pb, st: c.st, st2: c.st2 || 0, h: c.h, hq: c.hq, h2: c.h2 || 0, pet: c.pet, cos: c.cos }; }), des: desEstado(), racha: st.rc | 0, rmax: st.rmax | 0, tcof: (function () { var t = tcof(); return Object.keys(TCOF).map(function (k) { return { k: k, p: TCOF[k].p, sem: TCOF[k].sem, ya: t[k] | 0 }; }); })(), cos: cosEstado(), stP: statPrecio(), stHoy: !!dia(st.dia).st, w: st.w, l: st.l, hist: st.hist, visto: st.visto, ficha: yoFicha(), hs: st.hs.slice(), ll: (function () { var l = llaves(); return { n: l.n, hoy: l.hoy, max: LL_DIA, cofre: LL_COFRE, ab: l.ab | 0, abMax: LL_AB }; })(), cal: (function () { var c = cal(); return { n: c.n, listo: c.d !== hoy(), dias: CAL }; })(), jefe: jefeInfo(), camino: (function () { var lg = temporada(); return { gan: lg.gan | 0, cam: lg.cam | 0, paso: CAM_P, lista: CAMINO }; })(), ent: (function () { var e = entDe(), t = 0; STATS.forEach(function (k) { t += e[k]; }); return { fu: e.fu, ag: e.ag, ra: e.ra, vi: e.vi, quedan: ENT_TOT - t, tot: ENT_TOT, max: ENT_MAX, paso: ENT_PASO, nuevo: !!st.entNuevo, b: { fu: bono('fu'), ag: bono('ag'), ra: bono('ra'), vi: bono('vi') } }; })(), liga: (function () { var lg = temporada(), x = ligaDe(lg.h); return Object.assign(x, { best: lg.best, bestN: LIGAS[lg.best][0], racha: lg.racha || 0, cofreT: lg.cofre || null, dias: diasMes(), piso: piso(lg), ligas: LIGAS.map(function (a, i) { return { n: a[0], c: a[1], min: i * LIGA_P, cofre: COFRE[i] }; }), reglas: { gana: H_GANA, pierde: H_PIERDE, racha: H_RACHA, rachaMax: H_RACHA_MAX, sinPerder: SIN_PERDER, div: DIV_P, liga: LIGA_P } }); })(), reset: st.reset || 0, ty: st.ty || '', tyCambio: !st.ty || Date.now() - (st.tyT || 0) > 7 * 864e5 };
  }
  function visto() { cargar(); st.visto = Date.now(); guardar(); return true; }
  /* g42 · elegir el tipo (la primera vez, o cambiarlo una vez por semana) */
  function elegirTipo(t) { cargar(); if (!iTY[TY[t]]) return { ok: false }; if (st.ty && Date.now() - (st.tyT || 0) < 7 * 864e5) return { ok: false, no: 'semana' }; st.ty = t; st.tyT = Date.now(); guardar(); return { ok: true, estado: estado() }; }
  function resetVisto() { cargar(); delete st.reset; guardar(); return true; }   /* g39 */
  function elegirDsp(v) { cargar(); st.dsp = v === 'b' ? 'b' : 'a'; guardar(); try { publicar(); } catch (x) {} return { ok: true, estado: estado() }; }   /* g120 · despertar elegido */
  window.NW_TORNEO = { elegirDsp: elegirDsp, crear: crear, abrirCaja: abrirCaja, fundir: fundir, comprarCofre: comprarCofre, cobrarDesafio: cobrarDesafio, cosComprar: cosComprar, cosPoner: cosPoner, comprarStat: comprarStat, abrirCofre: abrirCofre, reclamarDia: reclamarDia, jefe: jefe, reclamarCamino: reclamarCamino, cobrarMision: cobrarMision, entrenar: entrenar, entVisto: entVisto, tabla: tabla, hojasPub: hojasPub, tieneHech: tieneHech, darHech: darHech, faltanHech: faltanHech, hechAzar: hechAzar, darFarol: darFarol, darCajas: darCajas, defensa: defensa, cofreTemporada: cofreTemporada, sumar: sumar, bits: bitsDe, deBits: deBits, HB: HB, petOk: petOk, estado: estado, rivales: rivales, resultado: resultado, talVisto: talVisto, elegir: elegir, comprar: comprar, copa: copa, porKey: porKey, codigo: codigo, leer: leer, h2h: h2h, rivalDe: rivalDe, miReto: miReto, retoRival: retoRival, rankings: rankings, avisar: avisar, desafiaron: desafiaron, visto: visto, resetVisto: resetVisto, elegirTipo: elegirTipo, hash: hash, _st: function () { return cargar(); } };
})();
