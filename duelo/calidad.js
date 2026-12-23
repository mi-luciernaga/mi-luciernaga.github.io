/* =====================================================================
   g165 · CALIDAD: la ÚNICA tabla de calidad gráfica del Duelo. Todo lo que antes se decidía suelto (LIV, TOQUE → MOVIL, PR0,
   PR_MIN, MSAA, sombras, bloom, FUEGO, multiplicadores de three.quarks y del enjambre) sale de acá. Para cambiar algo: tocar
   la tabla, no sumar condiciones en duelo.js ni en vfx.js.
   - Un valor suelto vale para todos; { pc, cel } separa computadora y celular (pantalla táctil).
   - Quién decide el nivel, en orden: ?calidad=low|medium|high (queda guardado) → ?liviano=1|0 (solo esa visita) →
     localStorage nw:duelo:calidad → automático. ?calidad=auto borra lo guardado. Nunca va a Firebase.
   - Se lee una vez, al entrar al Duelo: un cambio no toca la pelea en curso. Solo la calidad adaptativa baja de nivel en vivo
     (duelo.js, bajarNivel) y eso no se guarda.
   ===================================================================== */
export const CALIDAD = {
  low: {
    pr: { pc: .7, cel: 1.25 }, prMin: { pc: .5, cel: 1 },   /* píxeles por punto: tope y piso de la calidad adaptativa (en celular, menos de 1 se ve borroso: g159) */
    aa: { pc: false, cel: true }, msaa: 0,                  /* antialias del lienzo (cuenta cuando no hay bloom) y de las texturas del compositor */
    sombra: 0, sombraSuave: false,                          /* lado del mapa de sombras; 0 = sin sombras */
    bloom: 0, bloomRes: 0, fuego: false, bloomFuego: 0,     /* bloom 0 = sin compositor; fuego = llamas de volumen de MengTo */
    part: .4, sub: .2, subN: 1, flip: 'movil',              /* partículas de three.quarks; chance y cantidad de chispas de los subemisores del enjambre; atlas de flipbook */
    nube: 700, lluvia: 350, puas: 28, seg: 40, caramb: 4,   /* nube de puntos, gotas, púas del Tanque, lados de los anillos, carámbanos por segundo */
    ondas: 5, cortes: 4, luces: 2, marcas: 7, escombros: 24, rayos: 5, rayoIt: 6, escarcha: .5, fenix: .06,   /* piscinas de vfx.js; fenix = segundos entre chispas de la estela */
  },
  medium: {   /* = lo que tenía el celular en g164 */
    pr: { pc: 1.5, cel: 1.75 }, prMin: { pc: .75, cel: 1 },
    aa: true, msaa: 2,
    sombra: 1024, sombraSuave: false,
    bloom: .45, bloomRes: .55, fuego: false, bloomFuego: .38,
    part: .6, sub: .35, subN: 2, flip: { pc: 'full', cel: 'movil' },
    nube: 700, lluvia: 350, puas: 28, seg: 40, caramb: 5,
    ondas: 5, cortes: 4, luces: 2, marcas: 7, escombros: 24, rayos: 5, rayoIt: 6, escarcha: .6, fenix: .06,
  },
  high: {   /* = lo que tenía la PC en g164 + g166: más partículas, chispas de esquirlas, marcas, escombros y escarcha (medido: sin costo apreciable) */
    pr: 2, prMin: { pc: .75, cel: 1 },
    aa: true, msaa: 4,
    sombra: 2048, sombraSuave: true,
    bloom: .55, bloomRes: .7, fuego: { pc: true, cel: false }, bloomFuego: .38,
    part: 1.2, sub: .7, subN: 4, flip: 'full',
    nube: 1400, lluvia: 800, puas: 44, seg: 64, caramb: 9,
    ondas: 8, cortes: 6, luces: 3, marcas: 16, escombros: 64, rayos: 8, rayoIt: 7, escarcha: 1.2, fenix: .035,
  },
};
export const CLAVE = 'nw:duelo:calidad', MENOS = { high: 'medium', medium: 'low' };
const vale = v => Object.prototype.hasOwnProperty.call(CALIDAD, v);

/* fila de la tabla ya resuelta para este dispositivo */
export function fila(nivel, tactil) { const o = { nivel }; for (const [k, v] of Object.entries(CALIDAD[nivel])) o[k] = v && typeof v === 'object' ? v[tactil ? 'cel' : 'pc'] : v; return o; }

/* sin nada elegido: PC high (medium si tiene poca memoria o pocos núcleos), celular medium (low si es flojo), sin placa de video low.
   En iPhone y iPad los núcleos y la memoria no se informan de forma confiable: van en medium y ajusta la calidad adaptativa. */
function automatico(tactil, soft) { if (soft) return 'low'; const m = navigator.deviceMemory || 0, n = navigator.hardwareConcurrency || 0;
  if (tactil) { const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel'; return !ios && ((m && m <= 2) || (n && n <= 4)) ? 'low' : 'medium'; }
  return (m && m <= 4) || (n && n <= 4) ? 'medium' : 'high'; }

export function elegirCalidad(tactil, soft) { const q = new URLSearchParams(location.search), c = q.get('calidad'), l = q.get('liviano');
  if (vale(c)) { try { localStorage.setItem(CLAVE, c); } catch (e) {} return { nivel: c, por: 'dirección' }; }
  if (c === 'auto') { try { localStorage.removeItem(CLAVE); } catch (e) {} }
  if (l === '1') return { nivel: 'low', por: 'liviano' };
  if (l === '0') return { nivel: tactil ? 'medium' : 'high', por: 'liviano' };   /* pruebas: calidad completa aunque no haya placa */
  let g = null; try { g = localStorage.getItem(CLAVE); } catch (e) {} if (vale(g)) return { nivel: g, por: 'guardado' };
  return { nivel: automatico(tactil, soft), por: 'automático' }; }
