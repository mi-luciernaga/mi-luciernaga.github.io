'use strict';
/* =====================================================================
   Arenas · motor de efectos único (VFX) · 13/12/2026 · versión g45 (g30 + todos los hechizos + habilidades especiales)
   Lo usan el Duelo y la Copa. No toca vida, marcas ni cargas: solo dibuja.
   El combate decide qué pasa y cuándo; el motor llega justo a esos tiempos.
   Piezas pintadas (ChatGPT, lote 1) en ../img/vfx/; trayectorias, estelas,
   luces, partículas y cámara por código.
   Uso:
     VFX.conectar(host)  host = { an(lado) → anclas, u(y) → escala, flat(lado), temblor(n), pausa(s), destello(a, c) }
       anclas = { mano, pecho, pie, alaI, alaD, x, h }  (puntos {x, y} en píxeles del lienzo)
     VFX.paso(dt) · VFX.dibujar(g, 'piso' | 'frente') · VFX.limpiar()
     Piezas: carga, salida, proyectil, impacto, lluvia, rayo, haz, suelo, burbuja, cura, choque, texto…
   ===================================================================== */
const VFX = (() => {
  const RUTA = '../img/vfx/', V = '?v=g56c';
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- imágenes (se bajan al abrir la primera pelea) ---------- */
  const N = ['tiro/flecha_oro', 'tiro/flecha_hoja', 'bola', 'bola_anim', 'explosion', 'circulo', 'burbuja', 'llama', 'destello', 'rafaga', 'humo0', 'humo1', 'humo2', 'humo3', 'hoja0', 'hoja1', 'hoja2', 'hoja3', 'hoja4', 'hoja5', 'hoja6', 'hoja7', 'hoja8',
    'sello_nat', 'sello_est', 'grieta', 'crater', 'tira_oro', 'tira_humo', 'tira_rayo', 'tira_fuego', 'impacto_luz', 'impacto_rayo',
    /* g34 · lote 2 de ChatGPT (objetos pintados) */
    'o_hongo', 'o_meteorito', 'o_raiz', 'o_lanza', 'o_hielo', 'o_nube', 'o_gota', 'o_campana', 'o_telarana', 'o_tornado', 'o_girasol', 'o_avispa', 'o_semilla', 'o_nota', 'o_luna', 'o_pluma', 'o_escudo', 'o_hoja_oro', 'o_fenix', 'o_dragon', 'o_dragon_cuerpo', 'o_arbol', 'o_roca', 'o_aguaL',
    /* g46 · íconos extra de ChatGPT usados como objetos en la pelea */
    'o_xpluma', 'o_xdestello', 'o_xreloj', 'o_xcaldero', 'o_xcristal', 'o_xvortice', 'o_xhojas'];   /* g38: piedra de las hormigas, agua de la libélula */
  const I = {}; let pedidas = false;
  /* g54 · secuencias pintadas (GIF de GPT pasados a hoja de cuadros con borde suave, img/vfx/seq/).
     c × r cuadros de w × h; piso = dónde está el suelo dentro del cuadro (0–1); los cuadros van de izquierda a derecha y de arriba abajo */
  const SQ = { granizo: { c: 4, r: 3, n: 12, w: 369, h: 330, piso: .97 }, tormenta: { c: 3, r: 3, n: 9, w: 477, h: 339, piso: .97 },
    meteoro1: { c: 3, r: 3, n: 9, w: 497, h: 341 }, meteoro2: { c: 3, r: 3, n: 9, w: 483, h: 325 },
    /* g55 · molde «se forma · vuela · explota» (lanzaSQ): _vuela.ax = dónde está la cabeza dentro del cuadro (la estela queda atrás) */
    risa_forma: { c: 3, r: 1, n: 3, w: 288, h: 256, piso: .944 }, risa_vuela: { c: 4, r: 1, n: 4, w: 288, h: 216, ax: .656 }, risa_boom: { c: 3, r: 2, n: 5, w: 576, h: 293, piso: .956 },
    /* g56 · hojas de GPT (PNG) por poder, armadas con build3.py: ax/ay = punto de apoyo dentro del cuadro; ang = hacia dónde vuela en el dibujo; lazy = se bajan solo si el poder está en la pelea */
    petalos: { c: 5, r: 3, n: 15, w: 399, h: 347, ax: 0.5, ay: 0.988, lazy: 1 },
    confeti: { c: 5, r: 3, n: 15, w: 344, h: 318, ax: 0.5, ay: 0.987, lazy: 1 },
    polen: { c: 4, r: 3, n: 12, w: 460, h: 247, ax: 0.5, ay: 0.987, lazy: 1 },
    trueno2: { c: 5, r: 2, n: 9, w: 365, h: 460, ax: 0.5, ay: 0.993, lazy: 1 },
    caldero: { c: 4, r: 2, n: 7, w: 480, h: 342, ax: 0.5, ay: 0.992, lazy: 1 },
    hongo: { c: 4, r: 4, n: 13, w: 460, h: 284, ax: 0.5, ay: 0.988, lazy: 1 },
    meteoV: { c: 3, r: 1, n: 3, w: 248, h: 218, ax: 0.433, ay: 0.604, ang: 2.62, lazy: 1 },
    meteoB: { c: 4, r: 3, n: 9, w: 488, h: 193, ax: 0.5, ay: 0.979, lazy: 1 },
    meteoB2: { c: 4, r: 3, n: 9, w: 488, h: 193, ax: 0.5, ay: 0.979, lazy: 1 },   /* g67 · la misma explosión en naranja (la de GPT era violeta) */
    brasaV: { c: 3, r: 1, n: 3, w: 300, h: 181, ax: 0.491, ay: 0.415, ang: 2.72, lazy: 1 },
    brasaB: { c: 5, r: 1, n: 5, w: 374, h: 291, ax: 0.5, ay: 0.986, lazy: 1 },
    semilla_forma: { c: 3, r: 1, n: 3, w: 254, h: 300, ax: 0.5, ay: 0.5, lazy: 1 },
    semilla_vuela: { c: 5, r: 1, n: 5, w: 320, h: 244, ax: 0.608, ay: 0.515, lazy: 1 },
    semilla_boom: { c: 5, r: 1, n: 5, w: 356, h: 308, ax: 0.5, ay: 0.987, lazy: 1 },
    cristal_forma: { c: 5, r: 1, n: 5, w: 347, h: 297, ax: 0.5, ay: 0.987, lazy: 1 },
    cristal_vuela: { c: 1, r: 1, n: 1, w: 460, h: 151, ax: 0.94, ay: 0.423, lazy: 1 },
    cristal_boom: { c: 5, r: 2, n: 8, w: 390, h: 245, ax: 0.5, ay: 0.984, lazy: 1 },
    roca_forma: { c: 4, r: 1, n: 4, w: 318, h: 310, ax: 0.5, ay: 0.987, lazy: 1 },
    roca_vuela: { c: 3, r: 1, n: 3, w: 380, h: 227, ax: 0.645, ay: 0.436, lazy: 1 },
    roca_boom: { c: 3, r: 1, n: 3, w: 560, h: 323, ax: 0.5, ay: 0.988, lazy: 1 },
    clones: { c: 5, r: 3, n: 13, w: 400, h: 300, ax: 0.5, ay: 0.988, lazy: 1 },
    prision: { c: 4, r: 1, n: 4, w: 354, h: 126, ax: 0.5, ay: 0.968, lazy: 1 },
    arco_carga: { c: 5, r: 1, n: 5, w: 324, h: 271, ax: 0.5, ay: 0.985, lazy: 1 },
    arco_luz: { c: 2, r: 1, n: 2, w: 300, h: 178, ax: 0.5, ay: 0.5, lazy: 1 },
    arco_haz: { c: 1, r: 1, n: 1, w: 1100, h: 257, ax: 0.5, ay: 0.5, ang: 3.1416, lazy: 1 },
    arco_boom: { c: 4, r: 1, n: 4, w: 460, h: 247, ax: 0.5, ay: 0.984, lazy: 1 },
    planta: { c: 6, r: 5, n: 25, w: 300, h: 230, ax: 0.732, ay: 0.983, lazy: 1 },
    tornado_forma: { c: 3, r: 1, n: 3, w: 289, h: 282, ax: 0.5, ay: 0.5, lazy: 1 },
    tornado_vuela: { c: 4, r: 1, n: 4, w: 360, h: 227, ax: 0.959, ay: 0.462, lazy: 1 },
    tornado_boom: { c: 5, r: 1, n: 5, w: 372, h: 294, ax: 0.5, ay: 0.986, lazy: 1 },
    super_forma: { c: 4, r: 1, n: 4, w: 315, h: 300, ax: 0.5, ay: 0.5, lazy: 1 },
    super_vuela: { c: 4, r: 1, n: 4, w: 376, h: 244, ax: 0.931, ay: 0.491, lazy: 1 },
    super_boom: { c: 4, r: 1, n: 4, w: 362, h: 309, ax: 0.5, ay: 0.5, lazy: 1 },
    meteoF: { c: 2, r: 1, n: 2, w: 207, h: 233, ax: 0.5, ay: 0.983, lazy: 1 },
    meteoS: { c: 5, r: 1, n: 5, w: 306, h: 165, ax: 0.5, ay: 0.976, lazy: 1 },
    brasaF: { c: 5, r: 1, n: 5, w: 320, h: 256, ax: 0.5, ay: 0.988, lazy: 1 },
    arco_extra: { c: 2, r: 1, n: 2, w: 340, h: 212, ax: 0.5, ay: 0.5, lazy: 1 },
    rayo_cielo: { c: 5, r: 3, n: 12, w: 372, h: 351, ax: 0.492, ay: 0.988, lazy: 1 },
    rayo_cielo2: { c: 6, r: 2, n: 12, w: 341, h: 352, ax: 0.496, ay: 0.979, lazy: 1 },
    rayo_resto: { c: 5, r: 1, n: 5, w: 356, h: 297, ax: 0.5, ay: 0.5, lazy: 1 },
    burbuja_forma: { c: 4, r: 1, n: 4, w: 300, h: 282, ax: 0.5, ay: 0.5, lazy: 1 },
    burbuja_vuela: { c: 2, r: 1, n: 2, w: 360, h: 229, ax: 0.962, ay: 0.461, lazy: 1 },
    burbuja_boom: { c: 5, r: 2, n: 6, w: 374, h: 355, ax: 0.495, ay: 0.988, lazy: 1 },
    tajo_estela: { c: 4, r: 1, n: 4, w: 374, h: 193, ax: 0.941, ay: 0.514, lazy: 1 },
    tajo_corte: { c: 4, r: 1, n: 4, w: 358, h: 302, ax: 0.503, ay: 0.583, lazy: 1 },
    tajo_polvo: { c: 4, r: 1, n: 4, w: 336, h: 298, ax: 0.497, ay: 0.987, lazy: 1 },
    cvuelo: { c: 5, r: 3, n: 12, w: 380, h: 326, ax: 0.553, ay: 0.444, lazy: 1 },
    cvuelo2: { c: 5, r: 3, n: 12, w: 380, h: 339, ax: 0.569, ay: 0.485, lazy: 1 },
    cvuelo3: { c: 5, r: 4, n: 17, w: 361, h: 329, ax: 0.572, ay: 0.454, lazy: 1 },
    /* g64 · 32 poses nuevas de la luciérnaga de la Copa (4 hojas de GPT, fondo blanco limpiado): andar, ataques, defensas, esquivas, golpes recibidos, vuelo */
    cpose: { c: 5, r: 7, n: 32, w: 377, h: 400, ax: 0.546, ay: 0.512, lazy: 1 },
    /* g65 · arte de GPT recortado (abejas, colmena, torreta, muro, meteoros, fuego, espada): la base de cada poder; los efectos encima van en código */
    raices_gpt: { c: 1, r: 1, n: 1, w: 420, h: 372, ax: .5, ay: .97, lazy: 1 },   /* g66 */
    abejas: { c: 5, r: 1, n: 5, w: 206, h: 158, ax: .5, ay: .5, lazy: 1 }, panal: { c: 1, r: 1, n: 1, w: 315, h: 275, ax: .5, ay: .5, lazy: 1 },
    torreta_gpt: { c: 1, r: 1, n: 1, w: 217, h: 260, ax: .5, ay: 1, lazy: 1 }, muro_gpt: { c: 1, r: 1, n: 1, w: 369, h: 266, ax: .5, ay: 1, lazy: 1 },
    meteoro1: { c: 1, r: 1, n: 1, w: 150, h: 165, ax: .4, ay: .66, lazy: 1 }, meteoro_roca: { c: 1, r: 1, n: 1, w: 211, h: 228, ax: .5, ay: .5, lazy: 1 }, fuego_suelo: { c: 1, r: 1, n: 1, w: 772, h: 365, ax: .5, ay: .9, lazy: 1 },
    esp_carga: { c: 1, r: 1, n: 1, w: 410, h: 260, ax: .5, ay: .5, lazy: 1 }, esp_corte: { c: 1, r: 1, n: 1, w: 492, h: 470, ax: .5, ay: .5, lazy: 1 }, esp_boom: { c: 1, r: 1, n: 1, w: 522, h: 400, ax: .5, ay: .85, lazy: 1 },
    /* g69 · Lluvia de estrellas · Danza celestial y Semilla solar (efectos de GPT sobre negro, se dibujan sumando luz) */
    est_fugaz: { c: 1, r: 1, n: 1, w: 620, h: 199, ax: .86, ay: .31, lazy: 1 }, est_nova: { c: 1, r: 1, n: 1, w: 800, h: 267, ax: .545, ay: .39, lazy: 1 }, est_galaxia: { c: 1, r: 1, n: 1, w: 465, h: 190, ax: .5, ay: .5, lazy: 1 }, est_circulo: { c: 1, r: 1, n: 1, w: 395, h: 160, ax: .418, ay: .42, lazy: 1 },
    sol_semilla: { c: 1, r: 1, n: 1, w: 190, h: 150, ax: .62, ay: .48, lazy: 1 }, sol_flor: { c: 1, r: 1, n: 1, w: 363, h: 295, ax: .5, ay: .85, lazy: 1 },
    agj_vortice: { c: 1, r: 1, n: 1, w: 300, h: 269, ax: .518, ay: .492, lazy: 1 }, agj_suelo: { c: 1, r: 1, n: 1, w: 460, h: 219, ax: .5, ay: .72, lazy: 1 }, agj_boom: { c: 1, r: 1, n: 1, w: 460, h: 307, ax: .5, ay: .78, lazy: 1 },
    est_cae: { c: 4, r: 1, n: 4, w: 200, h: 300, ax: .75, ay: .85, lazy: 1 }, est_piso: { c: 1, r: 1, n: 1, w: 820, h: 307, ax: .5, ay: .5, lazy: 1 }, est_piso2: { c: 1, r: 1, n: 1, w: 820, h: 253, ax: .5, ay: .5, lazy: 1 }, est_fondo: { c: 1, r: 1, n: 1, w: 1600, h: 900, ax: .5, ay: .5, lazy: 1 },
    ola_gpt: { c: 1, r: 1, n: 1, w: 1100, h: 603, ax: .92, ay: .79 }, ola_inv: { c: 3, r: 1, n: 3, w: 260, h: 200, ax: .5, ay: .95, lazy: 1 }, ola_spl: { c: 2, r: 1, n: 2, w: 300, h: 190, ax: .5, ay: .95, lazy: 1 },   /* g75 · Ola devastadora (la ola también la usa el Duelo: se baja al empezar) */
    drg_cuerpo: { c: 1, r: 1, n: 1, w: 900, h: 438, ax: .985, ay: .47 }, drg_boom: { c: 1, r: 1, n: 1, w: 271, h: 420, ax: .5, ay: .5 },
    bom_carga: { c: 1, r: 1, n: 1, w: 300, h: 233, ax: .52, ay: .54, lazy: 1 }, bom_orbe: { c: 1, r: 1, n: 1, w: 120, h: 95, ax: .5, ay: .5, lazy: 1 }, bom_boom: { c: 1, r: 1, n: 1, w: 460, h: 227, ax: .58, ay: .82, lazy: 1 }, bom_suelo: { c: 1, r: 1, n: 1, w: 420, h: 138, ax: .5, ay: .62, lazy: 1 },
    ae_martillo: { c: 9, r: 1, n: 9, w: 360, h: 240, ax: .5, ay: .5, lazy: 1 }, ae_lanza: { c: 9, r: 1, n: 9, w: 360, h: 240, ax: .5, ay: .5, lazy: 1 }, ae_espada: { c: 5, r: 1, n: 5, w: 420, h: 190, ax: .5, ay: .5, lazy: 1 }, ae_guadana: { c: 5, r: 1, n: 5, w: 380, h: 250, ax: .5, ay: .5, lazy: 1 }, ae_escudo: { c: 9, r: 1, n: 9, w: 360, h: 240, ax: .5, ay: .5, lazy: 1 }, ae_boomer: { c: 9, r: 1, n: 9, w: 360, h: 240, ax: .5, ay: .5, lazy: 1 }, ae_tridente: { c: 9, r: 1, n: 9, w: 360, h: 240, ax: .5, ay: .5, lazy: 1 },   /* g82 · armas espirituales */
    ort_carga: { c: 1, r: 1, n: 1, w: 260, h: 157, ax: .45, ay: .5, lazy: 1 }, ort_proy: { c: 1, r: 1, n: 1, w: 220, h: 110, ax: .9, ay: .55, lazy: 1 }, ort_bomba: { c: 5, r: 1, n: 5, w: 200, h: 135, ax: .5, ay: .9, lazy: 1 }, ort_boom: { c: 1, r: 1, n: 1, w: 900, h: 145, ax: .5, ay: .7, lazy: 1 },   /* g77 · Ortigas explosivas */   /* g76 · Bombas saltarinas de luz */   /* g75 · Dragón de papel (Definitivo del Duelo) */
    inf_fondo: { c: 1, r: 1, n: 1, w: 1600, h: 900, ax: .5, ay: .5, lazy: 1 }, inf_met1: { c: 1, r: 1, n: 1, w: 420, h: 369, ax: .755, ay: .767, lazy: 1 }, inf_met2: { c: 1, r: 1, n: 1, w: 300, h: 290, ax: .79, ay: .767, lazy: 1 }, inf_boom: { c: 1, r: 1, n: 1, w: 460, h: 354, ax: .49, ay: .887, lazy: 1 }, inf_crater: { c: 1, r: 1, n: 1, w: 460, h: 225, ax: .49, ay: .52, lazy: 1 }, inf_portal: { c: 1, r: 1, n: 1, w: 245, h: 360, ax: .485, ay: .49, lazy: 1 },   /* g74 · Entrada al infierno */ rod_aro: { c: 1, r: 1, n: 1, w: 520, h: 152, ax: .5, ay: .5, lazy: 1 },
    lat_a: { c: 1, r: 1, n: 1, w: 700, h: 214, ax: .008, ay: .724, lazy: 1 }, lat_b: { c: 1, r: 1, n: 1, w: 340, h: 217, ax: .017, ay: .682, lazy: 1 }, lat_c: { c: 1, r: 1, n: 1, w: 407, h: 217, ax: .009, ay: .727, lazy: 1 }, lat_d: { c: 1, r: 1, n: 1, w: 435, h: 217, ax: .013, ay: .695, lazy: 1 }, lat_e: { c: 1, r: 1, n: 1, w: 563, h: 187, ax: .006, ay: .503, lazy: 1 }, lat_f: { c: 1, r: 1, n: 1, w: 700, h: 171, ax: .006, ay: .503, lazy: 1 }, lat_fuego: { c: 1, r: 1, n: 1, w: 390, h: 223, ax: .5, ay: .92, lazy: 1 },   /* g72 · Latigazo infernal con el arte de GPT */   /* g71 */   /* g70 · Agujero negro */
    /* g58 · poderes con hoja propia (la luciérnaga de la Copa ya viene dibujada): Árbol sagrado, Martillo alado, Espejo, Lanza fantasma, Lanza de Odín */
    arbol_sag: { c: 4, r: 3, n: 12, w: 300, h: 300, ax: 0.401, ay: 0.614, lazy: 1 },
    mart_carga: { c: 4, r: 2, n: 6, w: 451, h: 460, ax: 0.485, ay: 0.675, lazy: 1 },
    mart_golpe: { c: 4, r: 2, n: 6, w: 422, h: 377, ax: 0.485, ay: 0.642, lazy: 1 },
    mart_boom: { c: 4, r: 2, n: 5, w: 445, h: 320, ax: 0.5, ay: 0.988, lazy: 1 },
    mart_boom2: { c: 1, r: 1, n: 1, w: 460, h: 415, ax: 0.5, ay: 0.992, lazy: 1 },
    cespejo: { c: 4, r: 1, n: 4, w: 400, h: 306, ax: 0.346, ay: 0.619, lazy: 1 },
    cfant: { c: 4, r: 3, n: 12, w: 440, h: 295, ax: 0.534, ay: 0.588, lazy: 1 },
    fantasma: { c: 2, r: 1, n: 2, w: 150, h: 130, ax: 0.55, ay: 0.5, lazy: 1 },
    codin: { c: 4, r: 2, n: 7, w: 460, h: 370, ax: 0.35, ay: 0.52, lazy: 1 },
    odin_boom: { c: 2, r: 1, n: 2, w: 460, h: 267, ax: 0.5, ay: 0.988, lazy: 1 },
    odin_lanza: { c: 2, r: 1, n: 2, w: 537, h: 250, ax: 0.88, ay: 0.5, lazy: 1 },
    odin_luz: { c: 1, r: 1, n: 1, w: 560, h: 267, ax: 0.5, ay: 0.9, lazy: 1 },
    clat: { c: 5, r: 2, n: 9, w: 300, h: 250, ax: 0.36, ay: 0.56, lazy: 1 },
    ccel: { c: 4, r: 2, n: 7, w: 422, h: 357, ax: 0.512, ay: 0.546, lazy: 1 },
    cel_boom: { c: 2, r: 1, n: 2, w: 480, h: 375, ax: 0.5, ay: 0.99, lazy: 1 },
    cel_lanza: { c: 1, r: 1, n: 1, w: 537, h: 219, ax: 0.88, ay: 0.5, lazy: 1 }   /* g57 · rayo del cielo y burbuja · g57c: tajo de luz · g57g/h/j: la luciérnaga de la Copa en movimiento */
  }, SQV = '?v=g82';
  function precargar() { if (pedidas) return; pedidas = true; for (const n in SQ) { if (SQ[n].lazy) continue; const i = new Image(); i.decoding = 'async'; i.src = RUTA + 'seq/' + n + '.webp' + SQV; I['seq/' + n] = i; } for (const n of N) { const i = new Image(); i.decoding = 'async'; i.src = RUTA + n + '.webp' + V; I[n] = i; } }
  const ok0 = n => { const i = I[n]; return i && i.complete && i.naturalWidth > 0; };
  const ok = n => ok0(n.indexOf('@') > 0 ? n.slice(0, n.indexOf('@')) : n);
  /* 'nombre@#color' = la misma pieza pintada de otro color (mantiene luces y sombras) */
  const RC = {};
  function IM(n) { if (n.indexOf('@') < 0) return I[n]; if (RC[n]) return RC[n]; const b = n.slice(0, n.indexOf('@')), c = n.slice(n.indexOf('@') + 1); if (!ok0(b)) return null;
    const im = I[b], k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; const x = k.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'color'; x.fillStyle = c; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return RC[n] = k; }
  const W_ = im => im.naturalWidth || im.width, H_ = im => im.naturalHeight || im.height;
  function listo() { return N.every(ok); }
  /* ---------- luces y tintes pre-armados (una vez) ---------- */
  const GC = {};
  function hex(c) { return c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c; }
  function glow(c) { c = hex(c); if (GC[c]) return GC[c]; const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c); gr.addColorStop(.35, c + 'aa'); gr.addColorStop(1, c + '00'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return GC[c] = k; }
  const TC = {};
  function tinte(n, c, a) { const key = n + c + a; if (TC[key]) return TC[key]; if (!ok(n)) return null; const im = I[n], k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = c; x.fillRect(0, 0, k.width, k.height); return TC[key] = k; }
  /* ---------- estado ---------- */
  let H = null, g = null, T = 0, FX = [], AG = [], P = [];
  const vacio = { an: () => ({ mano: { x: 0, y: 0 }, pecho: { x: 0, y: 0 }, pie: { x: 0, y: 0 }, alaI: { x: 0, y: 0 }, alaD: { x: 0, y: 0 }, x: 0, h: 100 }), u: () => 1, flat: () => .3, temblor() {}, pausa() {}, destello() {} };
  function conectar(h) { H = Object.assign({}, vacio, h); precargar(); }
  function limpiar() { FX = []; AG = []; P.length = 0; }
  function en(t, fn) { const e = { at: T + t, fn }; AG.push(e); return e; }
  function fx(o) { const e = Object.assign({ t: 0, d: 1, capa: 'frente' }, o); FX.push(e); return e; }
  const an = l => H ? H.an(l) : { x: 0, h: 170 }, u = y => H ? H.u(y) : 1;   /* g48 · sin conexión (Copa entre hechizos) no se rompe */
  /* ---------- dibujo básico ---------- */
  function img(im, x, y, w, h, rot, alpha, add, sx) { if (!im || !(im.width || im.naturalWidth)) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx) g.scale(sx, 1); g.globalAlpha = alpha == null ? 1 : alpha; if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  function brillo(x, y, r, c, a) { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); g.restore(); }
  function cuadro(n, cols, rows, i, x, y, s, rot, alpha, add) { if (!ok(n)) return; const im = IM(n); if (!im) return; const cw = W_(im) / cols, ch = H_(im) / rows; i = Math.max(0, Math.min(cols * rows - 1, i | 0)); g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.globalAlpha = alpha == null ? 1 : alpha; if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(im, (i % cols) * cw, ((i / cols) | 0) * ch, cw, ch, -s / 2, -s / 2, s, s); g.restore(); }
  /* ---------- partículas ---------- */
  function pa(o) { if (P.length > 380) P.shift(); P.push(Object.assign({ t: 0, life: .6, vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, s: 6, grow: 0, a: 1, add: true, c: '#FFCB3D' }, o)); }
  function chispas(x, y, c, n, v, s) { const k = u(y); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), sp = rnd(.3, 1) * v * k; pa({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40 * k, g: 500 * k, drag: 1.6, life: rnd(.35, .8), s: rnd(3, 7) * k * (s || 1), c }); } }
  function humo(x, y, n, s, a) { const k = u(y); for (let i = 0; i < n; i++) pa({ im: 'humo' + (i % 4), x: x + rnd(-20, 20) * k, y: y + rnd(-10, 10) * k, vx: rnd(-60, 60) * k, vy: rnd(-70, -20) * k, drag: 1.2, life: rnd(1, 1.6), s: rnd(28, 40) * k * (s || 1), grow: .8, a: a || .42, add: false, rot: rnd(0, TAU), vr: rnd(-.5, .5) }); }
  function pasoP(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.home) { const h = p.home(); p.x = lerp(p.x, h.x, cl(dt * p.hk, 0, 1)); p.y = lerp(p.y, h.y, cl(dt * p.hk, 0, 1)); } } }
  function dibP(capa) { for (const p of P) { if ((p.capa || 'frente') !== capa) continue; const k = p.t / p.life, a = p.a * (k < .15 ? k / .15 : 1 - Math.max(0, (k - .5) / .5)), s = p.s * (1 + p.grow * k);
    if (p.roca) { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 6); g.globalAlpha = a; g.fillStyle = '#6B4A2E'; g.beginPath(); g.moveTo(-s, -s * .4); g.lineTo(-s * .2, -s); g.lineTo(s, -s * .3); g.lineTo(s * .6, s * .8); g.lineTo(-s * .7, s * .6); g.closePath(); g.fill(); g.restore(); }
    else if (p.im) { if (ok(p.im)) { const im = IM(p.im); if (im) img(im, p.x, p.y, s * 2, s * 2 * H_(im) / W_(im), p.rot, a, p.add); } }
    else if (p.rect) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.t * 9 + p.rot)); g.globalAlpha = a; g.fillStyle = p.c; g.fillRect(-s, -s * .6, s * 2, s * 1.2); g.restore(); }
    else brillo(p.x, p.y, s * 2.2, p.c, a); } }
  /* ---------- piezas animadas ---------- */
  function anim(n, cols, rows, frames, fps, x, y, s, o) { return fx(Object.assign({ d: frames / fps, draw(e) { cuadro(n, cols, rows, Math.floor(e.t * fps), x, y, s, e.rot || 0, e.a == null ? 1 : e.a, e.add); } }, o || {})); }
  function luz(x, y, r, c, d, a) { fx({ d: d || .35, draw(e) { const k = e.t / e.d; brillo(x, y, r * (1 + k * .3), c, (a || .6) * (1 - k)); } }); }
  function onda(x, y, r, c, flat, d) { fx({ d: d || .5, draw(e) { const k = eo(e.t / e.d); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - e.t / e.d) * .9; g.strokeStyle = c; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.ellipse(x, y, r * k, r * k * (flat || 1), 0, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2 * (1 - k) + .5; g.stroke(); g.restore(); } }); }
  /* círculo mágico de carga bajo los pies + luz que se junta en la mano */
  function carga(lado, c, dur) {
    const A0 = an(lado), r = A0.h * .55, fl = H.flat(lado);
    fx({ d: dur + .25, capa: 'piso', draw(e) { const A = an(lado), k = e.t / e.d, a2 = k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1, sc = .6 + .4 * eo(Math.min(1, e.t / dur)), im = tinte('circulo', c, .45); if (!im) return;
      g.save(); g.translate(A.x, A.pie.y); g.scale(1, fl); g.rotate(e.t * 1.4 * (lado === 'yo' ? 1 : -1)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a2 * .9; g.drawImage(im, -r * sc, -r * sc, r * 2 * sc, r * 2 * sc); g.restore(); brillo(A.x, A.pie.y, r * sc * .9, c, a2 * .25); } });
    const k = u(A0.pecho.y), n = Math.round(dur * 40);
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), rr = r * rnd(.6, 1.1); en(rnd(0, dur * .85), () => { const A = an(lado); pa({ x: A.x + Math.cos(a) * rr, y: A.pie.y + Math.sin(a) * rr * fl, s: rnd(3, 6) * k, c, life: rnd(.35, .6), home: () => an(lado).mano, hk: 5, vy: -60 * k }); }); }
    fx({ d: dur, draw(e) { const m = an(lado).mano, q = e.t / e.d; brillo(m.x, m.y, (20 + 40 * q) * k, c, .4 + .6 * q); brillo(m.x, m.y, (8 + 14 * q) * k, '#FFFFFF', .5 + .5 * q); } });
  }
  /* destello de salida en la mano */
  function salida(lado, c, punto) { const m = punto || an(lado).mano, k = u(m.y); fx({ d: .25, draw(e) { const q = e.t / e.d; if (ok('destello')) img(I.destello, m.x, m.y, (40 + 60 * q) * k, (40 + 60 * q) * k, q, .9 * (1 - q), true); } }); chispas(m.x, m.y, c, 8, 260); }
  /* ---------- proyectil: pieza suelta en una curva, estela por código ---------- */
  function bezier(A, B, curva, lado) { const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o = curva * l * (lado || 1); return { A, B, C1: { x: A.x + dx * .3 + nx * o, y: A.y + dy * .3 + ny * o }, C2: { x: A.x + dx * .7 + nx * o * .6, y: A.y + dy * .7 + ny * o * .6 } }; }
  function bz(q, t) { const v = 1 - t; return { x: v * v * v * q.A.x + 3 * v * v * t * q.C1.x + 3 * v * t * t * q.C2.x + t * t * t * q.B.x, y: v * v * v * q.A.y + 3 * v * v * t * q.C1.y + 3 * v * t * t * q.C2.y + t * t * t * q.B.y }; }
  function cinta(pts, n, ancho, alpha) { if (!ok(n) || pts.length < 2) return; const im = IM(n); if (!im) return; const W = W_(im), Hh = H_(im), m = pts.length; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 1; i < m; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < .5) continue; const k = i / m, w = ancho * Math.pow(k, .8) * (b.z || 1);
      g.globalAlpha = alpha * Math.pow(k, .6); g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(dy, dx)); const sx = ((1 - k) * W * .85) % W; g.drawImage(im, sx, 0, Math.max(2, W / m * 1.6), Hh, 0, -w / 2, l + 1.5, w); g.restore(); }
    g.restore(); }
  /* aspecto de cada proyectil */
  const LOOK = {
    flechaOro: { img: 'tiro/flecha_oro', s: 58, largo: 1.5, c: '#FFE38A', halo: 26, add: true, emit: (p, k) => { if (Math.random() < .5) pa({ x: p.x, y: p.y, s: rnd(1.5, 3) * k, c: '#FFF3B0', life: .25 }); } },   /* g51 */
    flechaHoja: { img: 'tiro/flecha_hoja', s: 52, largo: 1.5, c: '#9BE07A', halo: 22, add: true, emit: (p, k) => { if (Math.random() < .3) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x, y: p.y, vx: rnd(-40, 40) * k, vy: rnd(-40, 30) * k, s: rnd(5, 7) * k, life: .5, rot: rnd(0, TAU), vr: rnd(-6, 6) }); } },
    fuego: { anim: 'bola_anim', s: 78, c: '#FF8A3C', tira: 'tira_fuego', ancho: 52, halo: 80, emit: (p, k) => pa({ x: p.x + rnd(-8, 8) * k, y: p.y + rnd(-8, 8) * k, vx: rnd(-30, 30) * k, vy: rnd(-80, -30) * k, s: rnd(3, 6) * k, c: Math.random() < .5 ? '#FFB13D' : '#FF6A2A', life: rnd(.3, .6), drag: 1 }) },
    fuegoChico: { anim: 'bola_anim', s: 46, c: '#FF8A3C', tira: 'tira_fuego', ancho: 30, halo: 50 },
    viento: { img: 'rafaga', s: 92, c: '#7BE36A', halo: 60, emit: (p, k) => { if (Math.random() < .35) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x, y: p.y, vx: rnd(-60, 60) * k, vy: rnd(-60, 40) * k, s: rnd(6, 9) * k, life: .7, rot: rnd(0, TAU), vr: rnd(-8, 8), add: false, drag: 1 }); } },
    vientoChico: { img: 'rafaga', s: 56, c: '#7BE36A', halo: 36 },
    hoja: { s: 36, c: '#7BE36A', halo: 26, add: false, emit: (p, k) => { if (Math.random() < .6) pa({ x: p.x, y: p.y, s: rnd(2, 4) * k, c: '#C8FF9A', life: .3 }); } },
    luz: { img: 'destello', s: 40, c: '#FFD27A', halo: 40, add: true, spin: 6, tira: 'tira_oro', ancho: 22, emit: (p, k) => { if (Math.random() < .5) pa({ x: p.x, y: p.y, s: rnd(2, 4) * k, c: '#FFE9A0', life: .35 }); } },
    hielo: { anim: 'bola_anim@#9FDFFF', s: 74, c: '#9FDFFF', tira: 'tira_oro@#BFEFFF', ancho: 46, halo: 76, emit: (p, k) => { if (Math.random() < .7) pa({ x: p.x + rnd(-10, 10) * k, y: p.y + rnd(-10, 10) * k, vx: rnd(-30, 30) * k, vy: rnd(-20, 40) * k, s: rnd(2, 4) * k, c: Math.random() < .5 ? '#FFFFFF' : '#BFEFFF', life: rnd(.3, .6), drag: 1 }); } },
    hieloChico: { anim: 'bola_anim@#9FDFFF', s: 44, c: '#9FDFFF', tira: 'tira_oro@#BFEFFF', ancho: 28, halo: 48 },
    agua: { anim: 'bola_anim@#4FB3FF', s: 80, c: '#4FB3FF', tira: 'tira_humo@#4FB3FF', ancho: 64, halo: 70, emit: (p, k) => { if (Math.random() < .8) pa({ x: p.x + rnd(-12, 12) * k, y: p.y + rnd(-8, 8) * k, vx: rnd(-40, 40) * k, vy: rnd(-60, 0) * k, g: 700 * k, s: rnd(2.5, 5) * k, c: Math.random() < .5 ? '#BFE6FF' : '#4FB3FF', life: rnd(.35, .6), drag: .6 }); } },
    rayito: { img: 'destello@#FFE14D', s: 50, c: '#FFE14D', tira: 'tira_rayo', ancho: 26, halo: 46, add: true, spin: 9, emit: (p, k) => { if (Math.random() < .5) pa({ x: p.x, y: p.y, vx: rnd(-160, 160) * k, vy: rnd(-160, 160) * k, s: rnd(2, 3.5) * k, c: '#FFF6B0', life: .2, drag: 3 }); } },
    cristal: { img: 'destello@#B8D2FF', s: 86, largo: 1.9, c: '#B8D2FF', tira: 'tira_oro@#CFE0FF', ancho: 40, halo: 66, add: true, emit: (p, k) => { if (Math.random() < .6) pa({ x: p.x, y: p.y, vx: rnd(-50, 50) * k, vy: rnd(-50, 50) * k, s: rnd(2, 4) * k, c: '#E8F1FF', life: .4, drag: 2 }); } },
    nube: { img: 'humo0@#FFE9A0', s: 96, c: '#FFE9A0', halo: 50, add: false, emit: (p, k) => { if (Math.random() < .7) pa({ x: p.x + rnd(-20, 20) * k, y: p.y + rnd(-14, 14) * k, vx: rnd(-30, 30) * k, vy: rnd(-30, 10) * k, s: rnd(2, 4) * k, c: '#FFE14D', life: rnd(.4, .8), drag: 1 }); } },
    eco: { img: 'destello@#DDE6F0', s: 54, c: '#DDE6F0', tira: 'tira_oro@#DDE6F0', ancho: 24, halo: 50, add: true, spin: 3, emit: (p, k) => { if (Math.random() < .12) onda(p.x, p.y, 46 * k, '#DDE6F0', 1, .35); } },
    tela: { img: 'destello@#FFFFFF', s: 40, c: '#F2F2FA', tira: 'tira_oro@#FFFFFF', ancho: 16, halo: 36, add: true, spin: 4 },
    chispa: { img: 'destello@#FFCB3D', s: 30, c: '#FFCB3D', tira: 'tira_oro', ancho: 12, halo: 30, add: true, spin: 12 },
    /* g34 · objetos pintados del lote 2 */
    meteoro: { img: 'o_meteorito', s: 86, c: '#FF8A3C', tira: 'tira_fuego', ancho: 74, halo: 96, add: false, spin: 4, nucleo: 0, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'llama', x: p.x + rnd(-14, 14) * k, y: p.y + rnd(-14, 14) * k, vx: rnd(-40, 40) * k, vy: rnd(-90, -30) * k, s: rnd(8, 13) * k, life: rnd(.3, .5), grow: -.5 }); } },
    hieloO: { img: 'o_hielo', s: 96, c: '#9FDFFF', tira: 'tira_oro@#BFEFFF', ancho: 44, halo: 76, add: false, nucleo: 0, emit: (p, k) => { if (Math.random() < .8) pa({ x: p.x + rnd(-14, 14) * k, y: p.y + rnd(-10, 10) * k, vx: rnd(-30, 30) * k, vy: rnd(-20, 40) * k, s: rnd(2, 4) * k, c: Math.random() < .5 ? '#FFFFFF' : '#BFEFFF', life: rnd(.3, .6), drag: 1 }); } },
    lanzaO: { img: 'o_lanza', s: 128, c: '#B8D2FF', tira: 'tira_oro@#CFE0FF', ancho: 34, halo: 64, add: false, rot0: Math.PI, nucleo: 0, emit: (p, k) => { if (Math.random() < .7) pa({ x: p.x, y: p.y, vx: rnd(-50, 50) * k, vy: rnd(-50, 50) * k, s: rnd(2, 4) * k, c: '#E8F1FF', life: .4, drag: 2 }); } },
    gotaO: { img: 'o_gota', s: 70, c: '#4FB3FF', tira: 'tira_humo@#4FB3FF', ancho: 60, halo: 64, add: false, rot0: -Math.PI / 2, nucleo: 0, emit: (p, k) => { if (Math.random() < .8) pa({ x: p.x + rnd(-10, 10) * k, y: p.y + rnd(-8, 8) * k, vx: rnd(-40, 40) * k, vy: rnd(-60, 0) * k, g: 700 * k, s: rnd(2.5, 5) * k, c: Math.random() < .5 ? '#BFE6FF' : '#4FB3FF', life: rnd(.35, .6), drag: .6 }); } },
    tornadoO: { img: 'o_tornado', s: 120, c: '#B8FFD0', tira: 'tira_humo@#B8FFD0', ancho: 50, halo: 70, add: false, derecho: 1, spin: 22, nucleo: 0, emit: (p, k) => { if (Math.random() < .5) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x + rnd(-30, 30) * k, y: p.y + rnd(-30, 30) * k, vx: rnd(-160, 160) * k, vy: rnd(-120, 40) * k, s: rnd(5, 8) * k, life: .5, rot: rnd(0, TAU), vr: rnd(-12, 12), drag: 1.5 }); } },
    semillaO: { img: 'o_semilla', s: 54, c: '#9BF0BF', tira: 'tira_oro@#9BF0BF', ancho: 22, halo: 50, add: false, spin: 7, nucleo: 0 },
    avispaO: { img: 'o_avispa', s: 52, c: '#FFCB3D', tira: 'tira_oro', ancho: 10, halo: 30, add: false, derecho: 1, voltea: 1, spin: 30, nucleo: 0 },
    rocaG: { img: 'o_roca', s: 120, c: '#C9A57A', tira: 'tira_humo@#A07850', ancho: 40, halo: 30, add: false, spin: 5, nucleo: 0 },   /* g46 · roca gigante */
    plumaO: { img: 'o_xpluma', s: 58, c: '#C9A2FF', tira: 'tira_oro@#C9A2FF', ancho: 18, halo: 40, add: false, spin: 10, nucleo: 0 },
    canon: { img: 'destello@#FFF2B0', s: 64, c: '#FFE38A', tira: 'tira_oro', ancho: 34, halo: 90, add: true, spin: 8 },
    rocaO: { img: 'o_roca', s: 34, c: '#C9A57A', tira: 'tira_humo@#C9A57A', ancho: 14, halo: 18, add: false, spin: 9, nucleo: 0 },   /* g38 */
    aguaL: { img: 'o_aguaL', s: 46, c: '#4FB3FF', tira: 'tira_humo@#4FB3FF', ancho: 22, halo: 46, add: false, derecho: 1, nucleo: 0 },   /* g38 */
    escudoO: { img: 'o_escudo', s: 38, c: '#9BF0BF', tira: 'tira_oro@#9BF0BF', ancho: 16, halo: 34, add: false, spin: 22, nucleo: 0 },   /* g36 · bumerán de Bellotín */
    dragonO: { img: 'o_dragon', s: 125, c: '#FF6B6B', tira: 'tira_fuego', ancho: 70, halo: 120, add: false, derecho: 1, voltea: 1, nucleo: 0, cuerpo: 'o_dragon_cuerpo', emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ rect: 1, x: p.x + rnd(-20, 20) * k, y: p.y + rnd(-20, 20) * k, vx: rnd(-80, 80) * k, vy: rnd(-90, 30) * k, g: 260 * k, s: rnd(3, 5) * k, c: ['#FF6B6B', '#FFCB3D', '#FFF1D6'][(Math.random() * 3) | 0], life: rnd(.5, .9), rot: rnd(0, TAU), drag: 1.2, add: false }); } },
    /* g54 · meteorito pintado (cuadro 0 de la secuencia) */
    meteoroS1: { sq: 'meteoro1', s: 150, c: '#FF8A3C', tira: 'tira_fuego', ancho: 70, halo: 120, nucleo: 0, spin: 2.2, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'llama', x: p.x + rnd(-16, 16) * k, y: p.y + rnd(-16, 16) * k, vx: rnd(-40, 40) * k, vy: rnd(-90, -30) * k, s: rnd(9, 15) * k, life: rnd(.3, .5), grow: -.5 }); if (Math.random() < .5) pa({ roca: 1, x: p.x + rnd(-20, 20) * k, y: p.y + rnd(-20, 20) * k, vx: rnd(-80, 80) * k, vy: rnd(-60, 60) * k, g: 400 * k, life: .5, s: rnd(2, 4) * k, add: false }); } },
    risaV: { sq: 'risa_vuela', s: 140, c: '#E46BFF', halo: 80, nucleo: 0, fps: 14, emit: (p, k) => { if (Math.random() < .7) pa({ rect: 1, x: p.x + rnd(-14, 14) * k, y: p.y + rnd(-14, 14) * k, vx: rnd(-60, 60) * k, vy: rnd(-40, 60) * k, g: 120 * k, s: rnd(2.5, 4) * k, c: Math.random() < .6 ? '#FF6FB5' : '#B45BFF', life: rnd(.4, .7), rot: rnd(0, TAU), vr: rnd(-8, 8), drag: 1.2, add: false }); } },   /* g55 */
    /* g56 · proyectiles pintados de las hojas de GPT */
    meteoV: { sq: 'meteoV', s: 150, c: '#C26BFF', halo: 110, nucleo: 0, fps: 10, giro: .6, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'llama', x: p.x + rnd(-12, 12) * k, y: p.y + rnd(-12, 12) * k, vx: rnd(-40, 40) * k, vy: rnd(-90, -30) * k, s: rnd(8, 13) * k, life: rnd(.25, .45), grow: -.5 }); if (Math.random() < .5) pa({ x: p.x, y: p.y, vx: rnd(-80, 80) * k, vy: rnd(-80, 20) * k, s: rnd(2, 3.5) * k, c: Math.random() < .5 ? '#E2A8FF' : '#FFD27A', life: .4, drag: 2 }); } },
    brasaV: { sq: 'brasaV', s: 120, c: '#FF7A3C', halo: 90, nucleo: 0, fps: 12, giro: .6, emit: (p, k) => { if (Math.random() < .8) pa({ im: 'llama', x: p.x + rnd(-8, 8) * k, y: p.y + rnd(-8, 8) * k, vy: rnd(-80, -30) * k, s: rnd(6, 10) * k, life: .3, grow: -.5 }); } },
    semillaV: { sq: 'semilla_vuela', s: 120, c: '#B8F05A', halo: 70, nucleo: 0, fps: 14, emit: (p, k) => { if (Math.random() < .5) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x, y: p.y, vx: rnd(-80, 30) * k, vy: rnd(-50, 50) * k, s: rnd(5, 8) * k, life: .6, rot: rnd(0, TAU), vr: rnd(-8, 8), add: false, drag: 1.2 }); } },
    cristalV: { sq: 'cristal_vuela', s: 230, c: '#8FB8FF', halo: 90, nucleo: 0, fps: 1, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'destello@#BFD8FF', x: p.x + rnd(-10, 10) * k, y: p.y + rnd(-8, 8) * k, vx: rnd(-160, -40) * k, vy: rnd(-50, 50) * k, s: rnd(3, 6) * k, life: .35, rot: rnd(0, TAU), drag: 2 }); } },
    rocaV: { sq: 'roca_vuela', s: 160, c: '#FFB13D', halo: 100, nucleo: 0, fps: 12, emit: (p, k) => { pa({ roca: 1, x: p.x + rnd(-14, 14) * k, y: p.y + rnd(-14, 14) * k, vx: rnd(-120, -20) * k, vy: rnd(-60, 60) * k, g: 300 * k, life: .5, s: rnd(2, 4) * k, add: false }); if (Math.random() < .6) pa({ im: 'llama', x: p.x, y: p.y, vx: rnd(-90, -30) * k, vy: rnd(-40, 20) * k, s: rnd(6, 10) * k, life: .3, grow: -.5 }); } },
    burbujaV: { sq: 'burbuja_vuela', s: 150, c: '#8FD4FF', halo: 90, nucleo: 0, fps: 10, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ x: p.x + rnd(-24, 6) * k, y: p.y + rnd(-18, 18) * k, vx: rnd(-140, -40) * k, vy: rnd(-60, 60) * k, s: rnd(2.5, 5) * k, life: .5, c: Math.random() < .5 ? '#BFE8FF' : '#E6C8FF', drag: 1.2 }); } },   /* g57 · la bola de agua en vuelo */
    tornadoV: { sq: 'tornado_vuela', s: 170, c: '#B8F05A', halo: 80, nucleo: 0, fps: 12, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'hoja' + ((Math.random() * 4) | 0), x: p.x + rnd(-20, 10) * k, y: p.y + rnd(-20, 20) * k, vx: rnd(-160, -40) * k, vy: rnd(-90, 90) * k, s: rnd(5, 8) * k, life: .5, rot: rnd(0, TAU), vr: rnd(-14, 14), add: false, drag: 1.4 }); if (Math.random() < .4) onda(p.x, p.y, 40 * k, '#D8FFB0', 1, .25); } },
    superV: { sq: 'super_vuela', s: 210, c: '#FFB45A', halo: 140, nucleo: 0, fps: 14, emit: (p, k) => { for (let i = 0; i < 3; i++) pa({ im: 'destello@' + ['#FFE28A', '#FF8AD8', '#9BC8FF', '#B48BFF'][(Math.random() * 4) | 0], x: p.x + rnd(-18, 18) * k, y: p.y + rnd(-18, 18) * k, vx: rnd(-200, -40) * k, vy: rnd(-80, 80) * k, s: rnd(4, 8) * k, life: rnd(.3, .55), rot: rnd(0, TAU), vr: rnd(-8, 8), drag: 1.5 }); } },
    meteoroS2: { sq: 'meteoro2', s: 150, c: '#FF8A3C', tira: 'tira_fuego', ancho: 70, halo: 120, nucleo: 0, spin: -2.6, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ im: 'llama', x: p.x + rnd(-16, 16) * k, y: p.y + rnd(-16, 16) * k, vx: rnd(-40, 40) * k, vy: rnd(-90, -30) * k, s: rnd(9, 15) * k, life: rnd(.3, .5), grow: -.5 }); } },
    fenixO: { img: 'o_fenix', s: 145, c: '#FF9A3C', tira: 'tira_fuego', ancho: 96, halo: 150, add: false, derecho: 1, voltea: 1, spin: 6, nucleo: 0, emit: (p, k) => { if (Math.random() < .6) pa({ im: 'o_pluma', x: p.x + rnd(-30, 30) * k, y: p.y + rnd(-20, 20) * k, vx: rnd(-90, 90) * k, vy: rnd(-60, 80) * k, g: 120 * k, s: rnd(7, 11) * k, life: rnd(.6, 1), rot: rnd(0, TAU), vr: rnd(-4, 4), drag: 1, add: false }); pa({ im: 'llama', x: p.x + rnd(-24, 24) * k, y: p.y + rnd(-16, 16) * k, vy: -80 * k, s: rnd(8, 12) * k, life: .35, grow: -.4 }); } },
    dragon: { anim: 'bola_anim@#FF5A5A', s: 120, c: '#FF6B6B', tira: 'tira_fuego', ancho: 110, halo: 130, emit: (p, k) => { for (let i = 0; i < 2; i++) pa({ rect: 1, x: p.x + rnd(-14, 14) * k, y: p.y + rnd(-14, 14) * k, vx: rnd(-80, 80) * k, vy: rnd(-90, 30) * k, g: 260 * k, s: rnd(3, 5) * k, c: ['#FF6B6B', '#FFCB3D', '#FFF1D6'][(Math.random() * 3) | 0], life: rnd(.5, .9), rot: rnd(0, TAU), drag: 1.2, add: false }); } }
  };
  function proyectil(o) {
    const L = Object.assign({}, LOOK[o.look] || LOOK.luz, o.estilo || {}), c = o.c || L.c;
    const A = typeof o.de === 'function' ? o.de() : o.de, dest = typeof o.a === 'function' ? o.a : () => o.a;
    const h = { pts: [], t0: T, dur: o.dur, q: bezier(A, dest(), o.curva == null ? .14 : o.curva, o.lado || 1), viva: true, alLlegar: o.alLlegar || null, dest, img: o.img || L.img, escala: 1 };
    h.pos = k => bz(h.q, k);
    h.k = t => { const x = cl(t, 0, 1); return x < .08 ? -.02 * Math.sin(x / .08 * Math.PI) : .15 * x + .85 * eio(x); };
    /* cambiar de destino (choque en el aire): sigue desde donde está y llega en «dur» */
    h.desviar = (B, dur, alLlegar) => { const k = h.k((T - h.t0) / h.dur), p = h.pos(k); h.q = bezier(p, B, .05, o.lado || 1); h.t0 = T; h.dur = Math.max(.05, dur); h.dest = () => B; h.alLlegar = alLlegar || null; };
    h.cortar = () => { h.viva = false; };
    const e = fx({ d: 99, draw(e) {
      if (!h.viva) { e.d = 0; return; }
      const tt = (T - h.t0) / h.dur;
      /* el blanco se mueve: la curva se corrige sola (seguimiento suave) */
      if (tt < .92) { const B = h.dest(); h.q.B = { x: lerp(h.q.B.x, B.x, .25), y: lerp(h.q.B.y, B.y, .25) }; }
      const k = h.k(tt), p = h.pos(Math.min(1, k)), p2 = h.pos(Math.min(1, k + .02)), ang = Math.atan2(p2.y - p.y, p2.x - p.x), s = u(p.y) * h.escala;
      for (let j = 0; j < 3; j++) { const pk = h.k(((T - j * .006) - h.t0) / h.dur), pp = h.pos(cl(pk, 0, 1)); h.pts.push({ x: pp.x, y: pp.y, z: 1 }); } if (h.pts.length > 26) h.pts.splice(0, h.pts.length - 26);
      if (L.tira) cinta(h.pts, L.tira, (L.ancho || 46) * s, .9);
      brillo(p.x, p.y, (L.halo || 70) * s * .7, c, .75);
      const vel = Math.min(1.35, 1 + Math.hypot(p2.x - p.x, p2.y - p.y) / (30 * s) * .15);
      if (L.sq && ok('seq/' + L.sq)) { const S = SQ[L.sq], ss = (L.s || 120) * s; g.save(); g.translate(p.x, p.y);
        if (S.ax) { const a0 = S.ang || 0; let r; if (Math.cos(ang) * Math.cos(a0) < 0) { g.scale(-1, 1); r = Math.PI - a0 - ang; } else r = ang - a0; g.rotate(r * (L.giro == null ? 1 : L.giro)); const i = Math.floor(T * (L.fps || 14)) % S.n, hh2 = ss * S.h / S.w; g.drawImage(I['seq/' + L.sq], (i % S.c) * S.w, ((i / S.c) | 0) * S.h, S.w, S.h, -ss * S.ax, -hh2 * (S.ay == null ? .5 : S.ay), ss, hh2); }   /* g56: ay y ang (el meteorito ya viene inclinado en el dibujo) */   /* g55 · vuelo animado: mira hacia la rival y nunca queda de cabeza */
        else { g.rotate(T * (L.spin || 0)); g.drawImage(I['seq/' + L.sq], 0, 0, S.w, S.h, -ss / 2, -ss * S.h / S.w / 2, ss, ss * S.h / S.w); }
        g.restore(); }   /* g54 */
      else if (L.anim && ok(L.anim) && IM(L.anim)) { const im = IM(L.anim); g.save(); g.translate(p.x, p.y); g.rotate(ang); g.scale(vel, 1 / vel); const fr = Math.floor(T * 14) % 8, cw = W_(im) / 4, ch = H_(im) / 2, ss = (L.s || 70) * s; g.drawImage(im, (fr % 4) * cw, ((fr / 4) | 0) * ch, cw, ch, -ss / 2, -ss / 2, ss, ss); g.restore(); }
      else if (h.img && ok(h.img) && IM(h.img)) { const im = IM(h.img), ss = (L.s || 60) * s;
        /* g34: cuerpo del dragón (segmentos que siguen la estela) */
        if (L.cuerpo && ok(L.cuerpo) && h.pts.length > 6) { const ci = IM(L.cuerpo), n = 6; for (let j = n; j >= 1; j--) { const i0 = Math.max(0, h.pts.length - 1 - j * 4), a0 = h.pts[i0], a1 = h.pts[Math.min(h.pts.length - 1, i0 + 2)], cs = ss * (.62 - j * .04); if (!a0 || !a1) continue; img(ci, a0.x, a0.y + Math.sin(T * 10 + j) * 4 * s, cs, cs * H_(ci) / W_(ci), Math.atan2(a1.y - a0.y, a1.x - a0.x), 1, false); } }
        if (L.derecho) { const dx = Math.cos(ang) < 0 ? -1 : 1; img(im, p.x, p.y + Math.sin(T * 14) * 3 * s, ss * (L.largo || 1), ss * H_(im) / W_(im), L.spin ? Math.sin(T * L.spin) * .18 : 0, 1, L.add, L.voltea ? dx : 0); }
        else img(im, p.x, p.y, ss * (L.add === false ? 1 : vel) * (L.largo || 1), ss / (L.add === false ? 1 : vel) * H_(im) / W_(im), ang + (L.rot0 || 0) + (L.spin ? T * L.spin : 0), 1, L.add); }
      if (L.nucleo !== 0) brillo(p.x, p.y, (L.halo || 70) * s * .35, '#FFFFFF', .6);
      if (L.emit && !RM) L.emit(p, s, ang);
      if (tt >= 1) { h.viva = false; e.d = 0; if (h.alLlegar) h.alLlegar(p); }
    } });
    return h;
  }
  /* ---------- impactos ---------- */
  function quemadura(lado) { const A = an(lado), fl = H.flat(lado), x = A.x, y = A.pie.y, r = A.h * .42; fx({ d: 2.4, capa: 'piso', draw(e) { const k = e.t / e.d, al = k < .1 ? k / .1 : 1 - Math.max(0, (k - .5) / .5); if (!ok('crater')) return; g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al * .85; g.drawImage(I.crater, -r, -r, r * 2, r * 2); g.restore(); } }); }
  function impacto(tipo, x, y, s, c) {
    const k = u(y) * (s || 1);
    if (tipo === 'fuego') { anim('explosion', 4, 4, 16, 26, x, y, 150 * k); anim('impacto_luz', 4, 2, 8, 22, x, y, 165 * k, { add: true }); luz(x, y, 120 * k, c || '#FF9A3C', .4); chispas(x, y, '#FFD27A', 18, 420, 1); humo(x, y, 5, 1.1 * (s || 1)); H.temblor(9); H.pausa(.06); H.destello(.14, '#FFD9A0'); }
    else if (tipo === 'rayo') { anim('impacto_rayo', 4, 2, 8, 18, x, y, 200 * k, { add: true }); luz(x, y, 110 * k, c || '#7CC8FF', .35); chispas(x, y, '#BFE6FF', 18, 460, 1); H.temblor(9); H.pausa(.06); H.destello(.18, '#E6F4FF'); }
    else if (tipo === 'hojas') { anim('impacto_luz', 4, 2, 8, 28, x, y, 110 * k, { add: true, a: .8 }); chispas(x, y, '#C8FF9A', 10, 300, .9); for (let i = 0; i < 6; i++) pa({ im: 'hoja' + (i % 4), x, y, vx: rnd(-180, 180) * k, vy: rnd(-200, 40) * k, g: 260 * k, s: rnd(6, 9) * k, life: .9, rot: rnd(0, TAU), vr: rnd(-9, 9), add: false, drag: 1 }); H.temblor(4); }
    else if (tipo === 'viento') { anim('impacto_luz', 4, 2, 8, 24, x, y, 150 * k, { add: true, a: .6 }); onda(x, y, 90 * k, '#B8FFD0', .7, .4); for (let i = 0; i < 9; i++) pa({ im: 'hoja' + (i % 4), x, y, vx: rnd(-260, 260) * k, vy: rnd(-240, 60) * k, g: 260 * k, s: rnd(6, 10) * k, life: 1, rot: rnd(0, TAU), vr: rnd(-10, 10), add: false, drag: .9 }); H.temblor(6); H.pausa(.04); }
    else if (tipo === 'luz') { anim('impacto_luz', 4, 2, 8, 24, x, y, 150 * k, { add: true }); luz(x, y, 90 * k, c || '#FFD27A', .3); chispas(x, y, '#FFE9A0', 12, 360, .9); H.temblor(5); }
    else if (tipo === 'hielo') { anim('impacto_luz@#BFEFFF', 4, 2, 8, 24, x, y, 160 * k, { add: true }); luz(x, y, 110 * k, '#9FDFFF', .4); onda(x, y, 110 * k, '#DFF6FF', .6, .45);
      for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(160, 380) * k; pa({ im: 'destello@#CFF0FF', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * k, g: 500 * k, drag: 1.4, life: rnd(.4, .8), s: rnd(5, 10) * k, rot: a, vr: rnd(-6, 6) }); }
      chispas(x, y, '#FFFFFF', 10, 300, .8); H.temblor(8); H.pausa(.06); H.destello(.14, '#E6F7FF'); }
    else if (tipo === 'agua') { anim('impacto_luz@#8FD4FF', 4, 2, 8, 24, x, y, 160 * k, { add: true }); onda(x, y, 120 * k, '#8FD4FF', .6, .5);
      for (let i = 0; i < 26; i++) pa({ x: x + rnd(-14, 14) * k, y, vx: rnd(-240, 240) * k, vy: rnd(-460, -120) * k, g: 1100 * k, drag: .4, life: rnd(.5, .9), s: rnd(3, 6) * k, c: Math.random() < .5 ? '#BFE6FF' : '#4FB3FF' });
      H.temblor(7); H.pausa(.05); }
    else if (tipo === 'chico') { anim('impacto_luz', 4, 2, 8, 30, x, y, 80 * k, { add: true, a: .8 }); chispas(x, y, c || '#FFE9A0', 6, 240, .8); }
  }
  /* ---------- lluvias desde el cielo (cada pieza con su impacto) ---------- */
  function lluvia(objetivo, tipo, tiempos, c, o) {
    o = o || {};
    tiempos.forEach((tf, i) => {
      const caida = Math.min(.42, Math.max(.22, tf - .05)), t0 = Math.max(0, tf - caida);
      en(t0, () => { const B = an(objetivo), k = u(B.pecho.y), off = (i % 2 ? 1 : -1) * rnd(.1, .35) * B.h, de = o.vertical ? { x: B.x + off * 1.3, y: B.pie.y - B.h * 1.25 } : { x: B.x + off - B.h * .9, y: B.pecho.y - B.h * 1.8 },   /* g54 · vertical: cae de la nube pintada */ a = { x: B.x + off * .4 + rnd(-.08, .08) * B.h, y: B.pecho.y + rnd(-.1, .15) * B.h };
        const look = tipo === 'meteoro' ? (ok('o_meteorito') ? 'meteoro' : 'fuegoChico') : tipo === 'fuego' ? 'fuegoChico' : tipo === 'hielo' ? (ok('o_hielo') ? 'hieloO' : 'hieloChico') : tipo === 'petalo' ? 'hoja' : 'luz';
        proyectil({ de, a, dur: caida, look, curva: .02, lado: 1, img: tipo === 'petalo' ? 'hoja' + (4 + i % 4) : null, estilo: tipo === 'estrella' ? { tira: 'tira_oro', ancho: 30, s: 46 } : tipo === 'hielo' ? { s: 54, ancho: 26 } : tipo === 'meteoro' ? { s: 64, ancho: 54 } : null,
          alLlegar: p => { if (tipo === 'fuego' || tipo === 'meteoro') { anim('explosion', 4, 4, 16, 30, p.x, p.y, 90 * k); chispas(p.x, p.y, '#FFB13D', 10, 320); humo(p.x, p.y, 2, .7); H.temblor(5); } else if (tipo === 'petalo') impacto('chico', p.x, p.y, 1, '#FFB6D6'); else if (tipo === 'hielo') { impacto('chico', p.x, p.y, 1.3, '#DFF6FF'); for (let j = 0; j < 4; j++) pa({ im: 'destello@#CFF0FF', x: p.x, y: p.y, vx: rnd(-160, 160) * k, vy: rnd(-200, -40) * k, g: 600 * k, life: .5, s: rnd(4, 7) * k, rot: rnd(0, TAU) }); } else { impacto('chico', p.x, p.y, 1.2, '#FFE9A0'); luz(p.x, p.y, 50 * k, '#FFE9A0', .25); } } });
      });
    });
    if (tipo === 'fuego' || tipo === 'meteoro') en(tiempos[tiempos.length - 1], () => quemadura(objetivo));
  }
  /* ---------- rayo del cielo (ramas por código, distintas cada vez) ---------- */
  function rayo(objetivo, tiempos, c, pasa, grueso, o) {
    c = c || '#7CC8FF'; o = o || {};
    const tNube = Math.max(0, tiempos[0] - .45);
    if (!o.sinNube) en(tNube, () => { const B0 = an(objetivo), k = u(B0.pecho.y), d = tiempos[tiempos.length - 1] - tNube + .5;   /* g54 · sinNube: la nube es la secuencia pintada */
      fx({ d, draw(e) { const B = an(objetivo), q = e.t / e.d, a = q < .3 ? q / .3 : q > .75 ? (1 - q) / .25 : 1, top = B.pecho.y - B.h * 1.15;
        if (ok('o_nube')) img(IM('o_nube'), B.x, top + Math.sin(T * 2) * 4, 190 * k, 190 * k * H_(IM('o_nube')) / W_(IM('o_nube')), 0, a * .95, false);
        else for (let i = 0; i < 4; i++) if (ok('humo' + i)) img(I['humo' + i], B.x + (i - 1.5) * 40 * k, top + Math.sin(T * 2 + i) * 4, 120 * k, 80 * k, 0, a * .55, false);
        brillo(B.x, top, 110 * k, c, a * .6); } }); });
    tiempos.forEach((tf, i) => en(tf, () => { const B0 = an(objetivo), fal = pasa && pasa(i), B = fal ? Object.assign({}, B0, { pecho: { x: B0.pecho.x + (i % 2 ? 1 : -1) * B0.h * .55, y: B0.pie.y } }) : B0, k = u(B.pecho.y) * (grueso || 1), top = o.top ? o.top(B0) : B.pecho.y - B.h * 1.15, sem = Math.random() * 1e4;
      fx({ d: .35, draw(e) { const q = e.t / e.d; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; let r = sem; const rr = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; }; const pts = [[B.x, top]]; let x = B.x, y = top;
        while (y < B.pecho.y) { y += (18 + rr() * 12) * k; x += (rr() - .5) * 40 * k; pts.push([x, Math.min(y, B.pecho.y)]); }
        for (const [w, col] of [[14 * k, c], [6 * k, '#FFFFFF']]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
        g.lineWidth = 2.5 * k; g.strokeStyle = '#CFEAFF'; for (let j = 2; j < pts.length - 1; j += 2) { g.beginPath(); g.moveTo(pts[j][0], pts[j][1]); g.lineTo(pts[j][0] + (rr() - .5) * 70 * k, pts[j][1] + rr() * 40 * k); g.stroke(); } g.restore(); } });
      if (fal) { chispas(B.pecho.x, B.pecho.y, c, 14, 320); onda(B.pecho.x, B.pecho.y, B.h * .5, c, .3, .4); return; }
      if (o.suave) { const kk = u(B.pecho.y); impacto('chico', B.pecho.x, B.pecho.y, 1.4, c); luz(B.pecho.x, B.pecho.y, 70 * kk, c, .3); chispas(B.pecho.x, B.pecho.y, '#F0E8FF', 10, 420, .9); H.temblor(5); return; }   /* g54 · con nube pintada: golpe más contenido (no blanquea la pantalla) */
      impacto('rayo', B.pecho.x, B.pecho.y, grueso || 1, c); if (grueso) { chispas(B.pecho.x, B.pecho.y, '#FFFFFF', 18, 520, 1.2); onda(B.pecho.x, B0.pie.y, B.h * .8, c, .3, .45); } }));
  }
  /* ---------- haz (rayo de luz continuo de la mano al blanco) ---------- */
  function haz(lado, objetivo, dur, c, tira, corr, al) {
    c = c || '#FFD27A'; tira = tira || 'tira_oro'; corr = corr || 0; al = al == null ? 1 : al;
    fx({ d: dur + .25, draw(e) { const A = an(lado).mano, B = an(objetivo).pecho, q = e.t / dur, crece = cl(q * 2.2, 0, 1), fin = e.t > dur ? 1 - (e.t - dur) / .25 : 1, dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), k = u(lerp(A.y, B.y, .5));
      const im = ok(tira) && IM(tira); if (!im) return; g.save(); g.translate(A.x, A.y); g.rotate(Math.atan2(dy, dx)); g.translate(0, corr * k); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fin * al; const w = (34 + 8 * Math.sin(T * 30)) * k * fin * (al < 1 ? .6 : 1);
      g.drawImage(im, (T * 300) % (W_(im) / 2), 0, W_(im) / 2, H_(im), 0, -w / 2, l * crece, w); g.restore();
      const bb = al < 1 ? .12 : 1; brillo(A.x, A.y, 40 * k, c, fin * bb); if (crece >= 1) { brillo(B.x, B.y, 60 * k, c, fin * bb); if (Math.random() < .6) chispas(B.x, B.y, '#FFE9A0', 2, 260, .7); } } });
  }
  /* ---------- golpe al suelo: grieta que corre y la tierra que estalla ---------- */
  function suelo(lado, objetivo, t, c) {
    const A = an(lado), B = an(objetivo), n = 7, fA = H.flat(lado);
    H.temblor(5); onda(A.x, A.pie.y, A.h * .6, '#FFE9A0', fA, .4);
    for (let i = 1; i <= n; i++) en(t * .85 * i / n, () => { const q = i / (n + 1), x = lerp(A.x, B.x, q), y = lerp(A.pie.y, B.pie.y, q), k = u(y), fl = lerp(fA, H.flat(objetivo), q);
      fx({ d: 1.6, capa: 'piso', draw(e) { const al = e.t < .08 ? e.t / .08 : 1 - Math.max(0, (e.t - 1) / .6); if (!ok('grieta')) return; g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al; g.drawImage(I.grieta, -55 * k, -55 * k, 110 * k, 110 * k); g.restore(); } });
      pa({ im: 'humo' + (i % 4), x, y, vy: -30 * k, s: 16 * k, life: .8, a: .4, add: false, grow: 1 }); H.temblor(2); });
    en(t, () => { const P2 = an(objetivo), k = u(P2.pecho.y), x = P2.x, y = P2.pie.y, h = P2.h, fl = H.flat(objetivo);
      fx({ d: 2, capa: 'piso', draw(e) { const al = e.t < .1 ? e.t / .1 : 1 - Math.max(0, (e.t - 1.3) / .7); g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al; if (ok('grieta')) g.drawImage(I.grieta, -h * .6, -h * .6, h * 1.2, h * 1.2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .7; if (ok('sello_nat')) g.drawImage(I.sello_nat, -h * .75, -h * .75, h * 1.5, h * 1.5); g.restore(); } });
      luz(x, y - h * .1, h * .8, '#FFD27A', .5);
      for (let i = 0; i < 16; i++) pa({ roca: 1, x: x + rnd(-.3, .3) * h, y, vx: rnd(-160, 160) * k, vy: rnd(-520, -260) * k, g: 1100 * k, drag: .3, life: rnd(.6, 1), s: rnd(4, 8) * k, add: false });
      humo(x, y - h * .05, 6, 1.1); H.temblor(12); H.pausa(.07); H.destello(.12, '#FFE9A0'); raices(objetivo, 3); });
  }
  /* ---------- defensas y curas ---------- */
  function burbuja(lado, dur, c) {
    const b = { golpe: -9 }, fija = !dur, bn = c ? 'burbuja@' + c : 'burbuja';
    const ent = fx({ d: fija ? 1e9 : dur, draw(e) { const A = an(lado).pecho, h = an(lado).h, q = e.t, ap = Math.min(1, q / .22), sc = q < .22 ? eo(ap) * 1.12 : 1 + .12 * Math.exp(-(q - .22) * 9) * Math.cos((q - .22) * 30), w = h * 1.12 * sc, hit = T - b.golpe;
      const wob = hit < .6 ? Math.sin(hit * 40) * .08 * (1 - hit / .6) : 0; const bi = ok(bn) && IM(bn); if (!bi) return; g.save(); g.translate(A.x, A.y); g.scale(1 + wob, 1 - wob); g.globalAlpha = e.t > e.d - .15 ? Math.max(0, (e.d - e.t) / .15) : .92; g.drawImage(bi, -w / 2, -w / 2, w, w);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .3 + (hit < .4 ? .6 * (1 - hit / .4) : 0); g.drawImage(glow(c || '#BFE9FF'), -w * .55, -w * .55, w * 1.1, w * 1.1); g.restore();
      if (e.t > e.d - .02 && !b.fin) { b.fin = 1; reventar(lado, c); } } });
    return { golpe() { b.golpe = T; }, cerrar() { if (b.fin || b.cierra) return; b.cierra = 1; ent.d = ent.t + .16; } };
  }
  function reventar(lado, c) { const A = an(lado).pecho, h = an(lado).h, k = u(A.y); for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), r = h * .5; pa({ im: c ? 'hoja' + (i % 4) + '@' + c : 'hoja' + (4 + (i % 4)), x: A.x + Math.cos(a) * r, y: A.y + Math.sin(a) * r, vx: Math.cos(a) * rnd(80, 200) * k, vy: Math.sin(a) * rnd(80, 200) * k - 60 * k, g: 260 * k, drag: .9, life: 1.3, s: rnd(7, 10) * k, rot: rnd(0, TAU), vr: rnd(-6, 6), add: false }); } chispas(A.x, A.y, c || '#D8F4FF', 24, 380, 1.1); onda(A.x, A.y, h * .7, c || '#D8F4FF', .9, .4); }
  function cura(lado, c, dur) {
    c = c || '#FFD27A'; const A0 = an(lado), k = u(A0.pecho.y), fl = H.flat(lado);
    fx({ d: dur, capa: 'piso', draw(e) { const A = an(lado), q = e.t / e.d, a = q < .2 ? q / .2 : 1 - Math.max(0, (q - .6) / .4), im = tinte('circulo', c, .25); if (!im) return; const r = A.h * .6 * (.8 + .2 * q); g.save(); g.translate(A.x, A.pie.y); g.scale(1, fl); g.rotate(-e.t); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); } });
    fx({ d: dur, draw(e) { const A = an(lado), q = e.t / e.d, a = q < .2 ? q / .2 : 1 - Math.max(0, (q - .5) / .5); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, A.pie.y, 0, A.pie.y - A.h * 1.6); gr.addColorStop(0, c); gr.addColorStop(1, c + '00'); g.globalAlpha = a * .45; g.fillStyle = gr; g.fillRect(A.x - A.h * .28, A.pie.y - A.h * 1.6, A.h * .56, A.h * 1.6); g.restore(); brillo(A.pecho.x, A.pecho.y, A.h * .5, c, a * .5);
      if (Math.random() < .7) pa({ x: A.x + rnd(-.25, .25) * A.h, y: A.pie.y - rnd(0, .3) * A.h, vy: rnd(-160, -90) * k, s: rnd(3, 6) * k, c: Math.random() < .5 ? '#FFE9A0' : '#FFB6D6', life: rnd(.6, 1) }); } });
    salida(lado, c, A0.pecho);
  }
  /* ---------- g32 · piezas para el resto de los hechizos (dibujadas por código + lote 1 recoloreado) ---------- */
  /* cartel corto en el lienzo (la Copa no tiene carteles propios para los choques) */
  function texto(x, y, txt, c, d) { fx({ d: d || 1.1, draw(e) { const q = e.t / e.d, k = u(y), sc = q < .12 ? .6 + .55 * eo(q / .12) : 1 + .15 * Math.max(0, 1 - (q - .12) / .1); g.save(); g.translate(x, y - q * 26 * k); g.scale(sc, sc); g.globalAlpha = q > .7 ? (1 - q) / .3 : 1;
    g.font = `900 ${Math.round(24 * k)}px Nunito, "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6 * k; g.strokeStyle = '#2A1A10'; g.strokeText(txt, 0, 0); g.fillStyle = c || '#FFE9A0'; g.fillText(txt, 0, 0); g.restore(); } }); }
  /* nube sobre el blanco (niebla, polen, humo del sapo) */
  function nube(objetivo, c, dur, densa) { const n = densa ? 9 : 6, sem = []; for (let i = 0; i < n; i++) sem.push([rnd(-.55, .55), rnd(-.45, .35), rnd(0, TAU), rnd(.8, 1.3), (i % 4)]);
    fx({ d: dur, draw(e) { const B = an(objetivo), k = u(B.pecho.y), q = e.t / e.d, a = (q < .15 ? q / .15 : q > .65 ? (1 - q) / .35 : 1) * (densa ? .8 : .6);
      for (const [ox, oy, ph, sc, j] of sem) { const im = IM('humo' + j + '@' + c); if (im) img(im, B.x + (ox + Math.sin(T * .9 + ph) * .06) * B.h, B.pecho.y + oy * B.h, 120 * k * sc * (.8 + .3 * q), 90 * k * sc * (.8 + .3 * q), Math.sin(T * .4 + ph) * .3, a, false); }
      brillo(B.x, B.pecho.y, B.h * .7, c, a * .35); } }); }
  /* hongo gigante que cae y rebota (dibujado por código) */
  function hongo(objetivo, t) { const t0 = Math.max(0, t - .38);
    en(t0, () => { const B0 = an(objetivo), k = u(B0.pecho.y), s = B0.h * .55, arr = B0.pecho.y - B0.h * 1.7, top = B0.pecho.y - B0.h * .25;
      fx({ d: .38 + .7, draw(e) { const B = an(objetivo), q = e.t; let y, sq = 1, a = 1; if (q < .38) { const f = q / .38; y = lerp(arr, top, f * f); sq = 1 + f * .1; } else { const r = q - .38; y = top - Math.sin(Math.min(1, r / .45) * Math.PI) * B.h * .35; sq = r < .1 ? 1 - .35 * Math.sin(r / .1 * Math.PI) : 1; a = r > .45 ? Math.max(0, 1 - (r - .45) / .25) : 1; }
        if (ok('o_hongo')) { const im = IM('o_hongo'), hh = s * 1.15; g.save(); g.translate(B.x, y + s * .35); g.scale(1 / sq, sq); g.globalAlpha = a; g.drawImage(im, -hh * W_(im) / H_(im) / 2, -hh, hh * W_(im) / H_(im), hh); g.restore(); if (q < .38) brillo(B.x, y, s * .6, '#FF6B6B', .25); return; }
        g.save(); g.translate(B.x, y); g.scale(1 / sq, sq); g.globalAlpha = a;
        g.fillStyle = '#F4E6CF'; g.beginPath(); g.ellipse(0, s * .25, s * .22, s * .32, 0, 0, TAU); g.fill();
        const gr = g.createRadialGradient(-s * .15, -s * .25, s * .05, 0, 0, s * .6); gr.addColorStop(0, '#FF8A8A'); gr.addColorStop(.6, '#E5383B'); gr.addColorStop(1, '#9E1B24'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s * .55, s * .4, 0, Math.PI, 0); g.quadraticCurveTo(s * .55, s * .08, 0, s * .08); g.quadraticCurveTo(-s * .55, s * .08, -s * .55, 0); g.fill();
        g.fillStyle = '#FFF6E8'; for (const [px, py, r] of [[-.28, -.12, .09], [.05, -.27, .1], [.3, -.1, .08], [-.05, -.06, .06]]) { g.beginPath(); g.arc(px * s, py * s, r * s, 0, TAU); g.fill(); }
        g.restore(); if (q < .38) brillo(B.x, y, s * .6, '#FF6B6B', .25); } });
      en(.38, () => { const B = an(objetivo); impacto('chico', B.x, top, 1.6, '#FF8A8A'); onda(B.x, top, B.h * .7, '#FFD0D0', .6, .4); humo(B.x, top, 3, .8, .35); for (let i = 0; i < 8; i++) pa({ x: B.x, y: top, vx: rnd(-260, 260) * k, vy: rnd(-300, -60) * k, g: 900 * k, s: rnd(3, 5) * k, c: i % 2 ? '#FFFFFF' : '#FF6B6B', life: .6 }); H.temblor(10); H.pausa(.07); }); }); }
  /* notas de una canción de cuna que flotan hasta el blanco */
  function notas(de, objetivo, t, c) { c = c || '#B79BFF'; const N = ['♪', '♫', '♪', '♬', '♪', '♫'];
    N.forEach((n, i) => { const d = Math.max(.25, t - i * .07), t0 = t - d; en(Math.max(0, t0), () => { const A = an(de).mano, q0 = bezier(A, an(objetivo).pecho, .22, i % 2 ? 1 : -1), k0 = u(A.y);
      fx({ d, draw(e) { const f = eio(cl(e.t / e.d, 0, 1)), p = bz(q0, f), k = u(p.y), w = Math.sin(e.t * 9 + i) * 12 * k; brillo(p.x + w, p.y, 34 * k, c, .7); if (ok('o_nota')) { const im = IM('o_nota'); img(im, p.x + w, p.y, 34 * k, 34 * k * H_(im) / W_(im), Math.sin(e.t * 6 + i) * .3, 1, false); return; } g.save(); g.translate(p.x + w, p.y); g.rotate(Math.sin(e.t * 6 + i) * .3); g.font = `900 ${Math.round(30 * k)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.shadowColor = c; g.shadowBlur = 12 * k; g.fillText(n, 0, 0); g.restore(); } }); }); });
    en(t, () => { const B = an(objetivo).pecho, k = u(B.y); onda(B.x, B.y, 110 * k, c, .7, .6); luz(B.x, B.y, 90 * k, c, .5);
      fx({ d: 1.4, draw(e) { const q = e.t / e.d; g.save(); g.font = `900 ${Math.round(22 * k)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#EFE6FF'; for (let j = 0; j < 3; j++) { const qq = cl(q * 1.4 - j * .2, 0, 1); if (qq <= 0) continue; g.globalAlpha = Math.sin(qq * Math.PI); g.fillText('z', B.x + (20 + j * 16) * k, B.y - (30 + qq * 60 + j * 10) * k); } g.restore(); } }); }); }
  /* tela de araña que se pega */
  function tela(objetivo, t, dur) { en(t, () => { const B0 = an(objetivo), k = u(B0.pecho.y), rot = rnd(0, 1);
    fx({ d: dur, draw(e) { const B = an(objetivo).pecho, h = an(objetivo).h, q = e.t / e.d, a = q > .8 ? (1 - q) / .2 : 1, sc = eo(cl(e.t / .18, 0, 1)), R = h * .55 * sc;
      if (ok('o_telarana')) { const im = IM('o_telarana'); g.save(); g.translate(B.x, B.y); g.rotate(rot * .3); g.globalAlpha = a * .95; g.drawImage(im, -R, -R * H_(im) / W_(im), R * 2, R * 2 * H_(im) / W_(im)); g.restore(); return; }
      g.save(); g.translate(B.x, B.y); g.rotate(rot); g.globalAlpha = a * .9; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2 * k; g.shadowColor = '#DDE6F0'; g.shadowBlur = 6 * k; g.beginPath();
      for (let i = 0; i < 8; i++) { const an2 = i / 8 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(an2) * R, Math.sin(an2) * R * .85); }
      for (let r = 1; r <= 3; r++) { const rr = R * r / 3.3; for (let i = 0; i <= 8; i++) { const an2 = i / 8 * TAU, pr = rr * (1 - .12 * Math.sin(i * 1.7)); g[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [Math.cos(an2 - .39) * pr * .86, Math.sin(an2 - .39) * pr * .86 * .85, Math.cos(an2) * pr, Math.sin(an2) * pr * .85] : [pr, 0])); } }
      g.stroke(); g.restore(); } });
    impacto('chico', B0.pecho.x, B0.pecho.y, 1.2, '#FFFFFF'); }); }
  /* luna llena que sale sobre el blanco y baja su luz */
  function luna(objetivo, t, c) { c = c || '#DDE6FF'; const t0 = Math.max(0, t - .95);
    en(t0, () => { const d = t - t0 + .7;
      fx({ d, draw(e) { const B = an(objetivo), k = u(B.pecho.y), q = e.t, sube = eo(cl(q / (t - t0), 0, 1)), a = e.t > d - .4 ? (d - e.t) / .4 : cl(q / .25, 0, 1), R = B.h * .42, x = B.x, y = Math.max(R * 1.3 + 8, B.pecho.y - B.h * (.85 + .45 * sube)) + (1 - sube) * B.h * .4;
        brillo(x, y, R * 2.4, c, a * .4); brillo(x, y, R * 1.4, '#FFFFFF', a * .25);
        if (ok('o_luna')) { const im = IM('o_luna'); g.save(); g.globalAlpha = a; g.drawImage(im, x - R * 1.25, y - R * 1.1, R * 2.5, R * 2.5 * H_(im) / W_(im)); g.restore(); } else {
        g.save(); g.globalAlpha = a; const gr = g.createRadialGradient(x - R * .3, y - R * .3, R * .1, x, y, R); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.7, '#EEF2FF'); gr.addColorStop(1, '#C9D4F2'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
        g.fillStyle = 'rgba(150,165,210,.35)'; for (const [cx, cy, r] of [[-.3, .1, .2], [.25, -.25, .14], [.2, .3, .1], [-.1, -.35, .08]]) { g.beginPath(); g.arc(x + cx * R, y + cy * R, r * R, 0, TAU); g.fill(); } g.restore(); }
        if (e.t >= t - t0 && e.t < t - t0 + .4) { const f = 1 - (e.t - (t - t0)) / .4; g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(0, y, 0, B.pie.y); gl.addColorStop(0, c); gl.addColorStop(1, c + '00'); g.globalAlpha = f * .7; g.fillStyle = gl; g.fillRect(x - R * .8, y, R * 1.6, B.pie.y - y); g.restore(); } } });
      en(t - t0, () => { const B = an(objetivo).pecho, k = u(B.y); impacto('luz', B.x, B.y, 1.4); onda(B.x, an(objetivo).pie.y, an(objetivo).h * .9, c, H.flat(objetivo), .7); H.destello(.25, '#E8EEFF'); H.temblor(10); }); }); }
  /* renacer de fénix: alas de fuego en la que lo tira, se cura y después le quema al otro */
  function fenix(de, objetivo, tCura, tGolpe) {
    fx({ d: tCura + .5, draw(e) { const A = an(de), k = u(A.pecho.y), q = e.t / e.d, a = q < .2 ? q / .2 : q > .75 ? (1 - q) / .25 : 1, ab = Math.sin(e.t * 9) * .25;
      brillo(A.pecho.x, A.pecho.y, A.h * .9, '#FF9A3C', a * .28);
      for (const sg of [-1, 1]) { const ala = sg < 0 ? A.alaI : A.alaD; if (ok('llama')) img(IM('llama'), ala.x + sg * A.h * .2, ala.y - A.h * .1, A.h * .75, A.h * 1.05, sg * (.9 + ab), a * .75, true); }
      if (Math.random() < .8) pa({ im: 'llama', x: A.x + rnd(-.3, .3) * A.h, y: A.pie.y - rnd(0, .3) * A.h, vy: rnd(-260, -160) * k, s: rnd(8, 14) * k, life: rnd(.4, .7), grow: -.4 }); } });
    en(tCura, () => { const A = an(de); cura(de, '#FFB13D', .9); onda(A.pecho.x, A.pecho.y, A.h * .9, '#FFD27A', .7, .5); });
    const sale = Math.max(tCura, tGolpe - .5); en(sale, () => { salida(de, '#FF8A3C'); proyectil({ de: an(de).pecho, a: () => an(objetivo).pecho, dur: tGolpe - sale, look: ok('o_fenix') ? 'fenixO' : 'fuego', curva: .3, lado: 1, estilo: ok('o_fenix') ? null : { s: 110, ancho: 80, halo: 120 }, alLlegar: p => { impacto('fuego', p.x, p.y, 1.4); quemadura(objetivo); } }); }); }
  /* robo de brillo: la luz sale del blanco y va a la que tira */
  function drenar(de, objetivo, t, c) { c = c || '#FFE14D';
    en(t, () => { const B = an(objetivo).pecho; impacto('chico', B.x, B.y, 1.3, c);
      for (let i = 0; i < 9; i++) en(i * .035, () => proyectil({ de: an(objetivo).pecho, a: () => an(de).pecho, dur: .38, look: 'chispa', c, curva: rnd(-.3, .3), lado: 1, alLlegar: i === 8 ? p => { luz(p.x, p.y, 70 * u(p.y), c, .4); chispas(p.x, p.y, c, 10, 260); } : null })); }); }
  /* lluvia de confeti sobre el blanco */
  function confeti(objetivo, t) { en(Math.max(0, t - .3), () => { const B = an(objetivo), k = u(B.pecho.y), C = ['#FF85B4', '#FFCB3D', '#6FE3C1', '#4FB3FF', '#FF8A5B', '#B48BFF'];
      for (let i = 0; i < 46; i++) pa({ rect: 1, x: B.x + rnd(-.7, .7) * B.h, y: B.pecho.y - B.h * rnd(1, 1.6), vx: rnd(-40, 40) * k, vy: rnd(80, 220) * k, g: 260 * k, drag: .9, life: rnd(1, 1.5), s: rnd(3, 5) * k, c: C[i % 6], rot: rnd(0, TAU), vr: rnd(-8, 8), add: false }); });
    en(t, () => { const B = an(objetivo).pecho; impacto('chico', B.x, B.y, 1.4, '#FFE9A0'); luz(B.x, B.y, 90 * u(B.y), '#FFE9A0', .5); }); }
  /* espejo / prisma delante de la que lo tira */
  function espejo(lado, c, arcoiris) { fx({ d: 1.1, draw(e) { const A = an(lado), k = u(A.pecho.y), q = e.t / e.d, a = q < .15 ? q / .15 : q > .7 ? (1 - q) / .3 : 1, sc = eo(cl(q / .2, 0, 1)), Rw = A.h * .34 * sc, Rh = A.h * .52 * sc, x = A.pecho.x, y = A.pecho.y - A.h * .05;
      g.save(); g.globalAlpha = a * .85; const gr = g.createLinearGradient(x - Rw, y - Rh, x + Rw, y + Rh); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.5, c); gr.addColorStop(1, '#FFFFFF'); g.fillStyle = gr; g.globalAlpha = a * .32; g.beginPath(); g.ellipse(x, y, Rw, Rh, 0, 0, TAU); g.fill();
      g.globalAlpha = a; g.lineWidth = 4 * k; g.strokeStyle = arcoiris ? `hsl(${(T * 200) % 360},90%,80%)` : '#FFFFFF'; g.shadowColor = c; g.shadowBlur = 16 * k; g.stroke();
      g.clip(); g.globalCompositeOperation = 'lighter'; const sx = x - Rw * 2 + q * Rw * 5; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(sx, y - Rh); g.lineTo(sx + Rw * .4, y - Rh); g.lineTo(sx - Rw * .3, y + Rh); g.lineTo(sx - Rw * .7, y + Rh); g.fill(); g.restore();
      if (arcoiris && Math.random() < .5) pa({ x: x + rnd(-Rw, Rw), y: y + rnd(-Rh, Rh), vx: rnd(-120, 120) * k, vy: rnd(-120, 60) * k, s: rnd(2, 4) * k, c: ['#FF85B4', '#FFCB3D', '#6FE3C1', '#4FB3FF', '#B48BFF'][(Math.random() * 5) | 0], life: .5, drag: 2 }); } });
    const A = an(lado); salida(lado, c, A.pecho); onda(A.pecho.x, A.pecho.y, A.h * .7, c, .9, .45); }
  /* clones / sombras: destellos a los costados de la que lo tira */
  function clones(lado, c, n, sombra) { const A = an(lado), k = u(A.pecho.y);
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2 || (i % 2 ? .5 : -.5)) * A.h * .7, x = A.pecho.x + off, y = A.pecho.y;
      en(i * .08, () => { if (ok('destello')) fx({ d: .5, draw(e) { const q = e.t / e.d; img(IM('destello@' + c), x, y, (90 + 140 * q) * k, (90 + 140 * q) * k, q * 2, 1 - q, true); } }); luz(x, y, 90 * k, c, .5); chispas(x, y, c, 10, 280); if (sombra) humo(x, y, 3, .8, .5); }); }
    onda(A.pecho.x, A.pie.y, A.h * .8, c, H.flat(lado), .5); }
  /* aurora boreal: cortinas de luz sobre el blanco */
  function aurora(objetivo, t, cols) { cols = cols || ['#6FE3C1', '#B48BFF', '#4FB3FF']; const d = t + .7;
    fx({ d, draw(e) { const B = an(objetivo), k = u(B.pecho.y), q = e.t / e.d, a = q < .25 ? q / .25 : q > .75 ? (1 - q) / .25 : 1, top = B.pecho.y - B.h * 2.2;
      g.save(); g.globalCompositeOperation = 'lighter';
      cols.forEach((c, i) => { const im = IM('tira_oro@' + c); if (!im) return; for (let j = 0; j < 7; j++) { const x = B.x + (j - 3) * B.h * .22 + Math.sin(T * 1.3 + j + i * 2) * B.h * .1, hh2 = B.h * (1.6 + .3 * Math.sin(T * 2 + j)); g.save(); g.translate(x, top); g.rotate(Math.PI / 2 + Math.sin(T + j) * .08); g.globalAlpha = a * .32; g.drawImage(im, (T * 120 + j * 40) % (W_(im) / 2), 0, W_(im) / 2, H_(im), 0, -B.h * .1, hh2, B.h * .2); g.restore(); } });
      g.restore(); brillo(B.x, B.pecho.y - B.h * .9, B.h * 1.3, cols[0], a * .3); } });
    en(t, () => { const B = an(objetivo).pecho; impacto('luz', B.x, B.y, 1.6); onda(B.x, an(objetivo).pie.y, an(objetivo).h, cols[0], H.flat(objetivo), .7); H.destello(.2, '#DFFFF4'); H.temblor(10); }); }
  /* escarcha en el piso (hielo) */
  function escarcha(lado) { const A = an(lado), fl = H.flat(lado), x = A.x, y = A.pie.y, r = A.h * .45; fx({ d: 2.2, capa: 'piso', draw(e) { const k = e.t / e.d, al = k < .1 ? k / .1 : 1 - Math.max(0, (k - .5) / .5), im = ok('crater') && IM('crater@#BFEFFF'); if (!im) return; g.save(); g.translate(x, y); g.scale(1, fl); g.globalAlpha = al * .7; g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); } }); }
  /* ---------- g34 · objeto pintado que aparece, se mueve y se va ---------- */
  /* o = { im, en: () => punto, d, alto (px a escala 1), entra, sale, gira (rad/s), hamaca (amplitud), sube (px que flota), add, capa, alpha, crece (de 0 a 1 en «entra»), sx } */
  function objeto(o) { return fx({ d: o.d, capa: o.capa || 'frente', draw(e) { if (!ok(o.im)) return; const im = IM(o.im), P0 = o.en(), k = u(P0.y), q = e.t, en0 = o.entra || .18, sa = o.sale || .25,
      a = (q < en0 ? q / en0 : q > e.d - sa ? Math.max(0, (e.d - q) / sa) : 1) * (o.alpha == null ? 1 : o.alpha), sc = o.crece ? eo(cl(q / en0, 0, 1)) : q < en0 ? .7 + .3 * eo(q / en0) + .12 * Math.sin(q / en0 * Math.PI) : 1,
      hh = o.alto * k * sc, ww = hh * W_(im) / H_(im), rot = (o.gira || 0) * q + (o.hamaca ? Math.sin(q * 9) * o.hamaca : 0), dy = o.sube ? -o.sube * k * q : 0;
    if (o.brillo) brillo(P0.x, P0.y + dy, hh * .8, o.brillo, a * .45);
    if (o.base) { g.save(); g.translate(P0.x, P0.y + dy); g.rotate(rot); g.globalAlpha = a; if (o.add) g.globalCompositeOperation = 'lighter'; if (o.sx) g.scale(o.sx, 1); g.drawImage(im, -ww / 2, -hh, ww, hh); g.restore(); }
    else img(im, P0.x, P0.y + dy, ww, hh, rot, a, o.add, o.sx); } }); }
  /* campana que suena arriba del blanco */
  function campana(objetivo, t) { en(Math.max(0, t - .15), () => { objeto({ im: 'o_campana', en: () => { const B = an(objetivo); return { x: B.x, y: B.pecho.y - B.h * .95 }; }, d: 1.1, alto: 74, hamaca: .45, brillo: '#FFE9A0' }); });
    en(t, () => { const B = an(objetivo); for (let i = 0; i < 3; i++) en(i * .12, () => onda(B.pecho.x, B.pecho.y - B.h * .2, B.h * (.45 + i * .25), '#FFE9A0', 1, .45)); impacto('chico', B.pecho.x, B.pecho.y, 1.2, '#FFE9A0'); }); }
  /* girasol que gira detrás de la mano mientras sale el rayo */
  function girasol(lado, dur) { objeto({ im: 'o_girasol', en: () => an(lado).mano, d: dur + .35, alto: 64, gira: 2.2, brillo: '#FFE14D', entra: .2 }); }
  /* árbol ancestral que crece detrás de la que lo tira */
  function arbol(lado, dur) { objeto({ im: 'o_arbol', en: () => { const A = an(lado); return { x: A.x - A.h * .1, y: A.pie.y + 4 }; }, d: dur, alto: 150, base: 1, crece: 1, entra: .45, sale: .5, brillo: '#5AD594', capa: 'piso' }); }
  /* raíces que salen del suelo bajo el blanco */
  function raices(objetivo, n) { const B = an(objetivo); for (let i = 0; i < (n || 3); i++) { const off = (i - ((n || 3) - 1) / 2) * B.h * .32; objeto({ im: 'o_raiz', en: () => { const B2 = an(objetivo); return { x: B2.x + off, y: B2.pie.y + 6 }; }, d: 1.3, alto: 78 + (i % 2) * 18, base: 1, crece: 1, entra: .22, hamaca: .04, sx: i % 2 ? -1 : 1 }); } }
  /* ---------- choques en el aire ---------- */
  function choque(tipo, M) {
    const k = u(M.y);
    if (tipo === 'kaboom') { anim('explosion', 4, 4, 16, 26, M.x, M.y, 200 * k); anim('impacto_rayo', 4, 2, 8, 20, M.x, M.y, 170 * k, { add: true, a: .55 }); anim('impacto_luz', 4, 2, 8, 22, M.x, M.y, 220 * k, { add: true }); onda(M.x, M.y, 190 * k, '#FFE9A0', .6, .55); luz(M.x, M.y, 150 * k, '#FFD27A', .45, .7); chispas(M.x, M.y, '#FFD27A', 26, 520, 1.1); humo(M.x, M.y, 6, 1.3, .5);
      for (let i = 0; i < 10; i++) pa({ im: 'hoja' + (i % 4), x: M.x, y: M.y, vx: rnd(-260, 260) * k, vy: rnd(-260, 80) * k, g: 300 * k, s: rnd(7, 11) * k, life: 1.1, rot: rnd(0, TAU), vr: rnd(-10, 10), add: false, drag: .8 });
      H.temblor(14); H.pausa(.11); H.destello(.16, '#FFF3D0'); }
    else if (tipo === 'anulan') { luz(M.x, M.y, 70 * k, '#FFFFFF', .3, .9); anim('impacto_luz', 4, 2, 8, 24, M.x, M.y, 200 * k, { add: true }); onda(M.x, M.y, 220 * k, '#FFD27A', .55, .7); onda(M.x, M.y, 150 * k, '#FFFFFF', .55, .45);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; pa({ x: M.x, y: M.y, vx: Math.cos(a) * 300 * k, vy: Math.sin(a) * 300 * k * .6, drag: 2.2, life: .8, s: 5 * k, c: '#FFD27A' }); }
      H.destello(.12, '#FFF7E0'); H.pausa(.06); H.temblor(5); }
    else if (tipo === 'parcial' || tipo === 'rebote') { anim('impacto_luz', 4, 2, 8, 26, M.x, M.y, 150 * k, { add: true }); onda(M.x, M.y, 120 * k, '#FFE9A0', .6, .4); chispas(M.x, M.y, '#FFE9A0', 16, 420); H.temblor(7); H.pausa(.05); }
    else if (tipo === 'cruzan') { chispas(M.x, M.y, '#FFFFFF', 14, 380, .8); luz(M.x, M.y, 60 * k, '#FFFFFF', .2, .8); }
  }
  /* ---------- bucle ---------- */
  /* ---------- g45 · habilidades especiales (todo por código: no hace falta arte nuevo) ---------- */
  /* Chasquido: dos dedos que chasquean (rayitas que saltan de la mano) */
  function chasquear(lado, c) { const m = an(lado).mano, k = u(m.y);
    fx({ d: .32, draw(e) { const q = e.t / e.d, a = 1 - q; g.save(); g.translate(m.x, m.y); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = 3.2 * k; g.globalAlpha = a;
      for (let i = 0; i < 5; i++) { const an0 = -1.9 + i * .55, r0 = (10 + 26 * eo(q)) * k, r1 = r0 + 14 * k * (1 - q); g.beginPath(); g.moveTo(Math.cos(an0) * r0, Math.sin(an0) * r0); g.lineTo(Math.cos(an0) * r1, Math.sin(an0) * r1); g.stroke(); } g.restore(); brillo(m.x, m.y, 40 * k * (1 + q), c, .8 * a); } });
    chispas(m.x, m.y, c, 10, 300); }
  /* el círculo mágico de la rival se rompe como un vidrio */
  function romper(lado, c) { const A = an(lado), fl = H.flat(lado), x = A.x, y = A.pie.y, r = A.h * .55, k = u(y), N = 9, sem = [];
    for (let i = 0; i < N; i++) sem.push([rnd(-.2, .2), rnd(.6, 1.2), rnd(-3, 3)]);
    fx({ d: .9, capa: 'piso', draw(e) { const q = e.t / e.d, im = tinte('circulo', c, .15); g.save(); g.translate(x, y); g.scale(1, fl); g.globalCompositeOperation = 'lighter';
      if (q < .16 && im) { g.globalAlpha = .9; g.rotate(T); g.drawImage(im, -r, -r, r * 2, r * 2); g.rotate(-T);
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.4 * k; g.globalAlpha = q / .16; for (let i = 0; i < N; i++) { const a0 = i / N * TAU + sem[i][0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.stroke(); } }
      else if (im) { const qq = eo((q - .16) / .84); for (let i = 0; i < N; i++) { const a0 = i / N * TAU + sem[i][0], a1 = (i + 1) / N * TAU + sem[(i + 1) % N][0], am = (a0 + a1) / 2, d = qq * r * .7 * sem[i][1];
          g.save(); g.translate(Math.cos(am) * d, Math.sin(am) * d - qq * 30 * k); g.rotate(qq * sem[i][2]); g.globalAlpha = (1 - qq) * .95; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a0, a1); g.closePath(); g.clip(); g.rotate(-qq * sem[i][2]); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore();
          g.save(); g.translate(Math.cos(am) * d, Math.sin(am) * d - qq * 30 * k); g.globalAlpha = (1 - qq) * .8; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.6 * k; g.beginPath(); g.arc(0, 0, r, a0, a1); g.stroke(); g.restore(); } }
      g.restore(); } });
    en(.14, () => { chispas(x, y - A.h * .12, '#FFFFFF', 22, 420); chispas(x, y - A.h * .12, c, 16, 320); onda(x, y, r * 1.3, c, fl, .5); luz(A.pecho.x, A.pecho.y, A.h * .7, c, .35, .8); texto(x, A.pecho.y - A.h * .7, '¡Crac!', '#E6DEFF', .9); }); }
  /* Esponja de luz: una esfera que respira alrededor; al absorber se infla y la energía entra en espiral */
  function esponja(lado, dur, c) { c = c || '#FFD27A'; const b = { abs: -9, cAbs: c };
    const ent = fx({ d: dur || 3, draw(e) { const A = an(lado).pecho, h = an(lado).h, k = u(A.y), q = e.t, ap = Math.min(1, q / .25), fin = e.d - e.t, al = Math.min(ap, fin < .2 ? Math.max(0, fin / .2) : 1), ha = T - b.abs, inf = ha < .7 ? Math.sin(ha / .7 * Math.PI) * .22 : 0,
        R = h * .62 * (.85 + .15 * eo(ap) + inf + Math.sin(T * 4) * .025);
      g.save(); g.translate(A.x, A.y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .55; g.drawImage(glow(ha < .7 ? b.cAbs : c), -R * 1.25, -R * 1.25, R * 2.5, R * 2.5);
        g.globalAlpha = al * .85; g.strokeStyle = c; g.lineWidth = 2.6 * k; g.setLineDash([7 * k, 6 * k]); g.lineDashOffset = -T * 40 * k; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.setLineDash([]);
        g.globalAlpha = al * .6; g.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { const a0 = i * 2.39 + T * .6, rr = R * (.35 + (i % 3) * .2); g.beginPath(); g.arc(Math.cos(a0) * rr, Math.sin(a0) * rr * .9, (2.2 + (i % 3)) * k, 0, TAU); g.fill(); }
      g.restore(); } });
    return { absorber(cc) { b.abs = T; b.cAbs = cc || c; const A = an(lado).pecho, h = an(lado).h, k = u(A.y);
        for (let i = 0; i < 26; i++) { const a0 = rnd(0, TAU), r0 = h * rnd(.9, 1.4); pa({ x: A.x + Math.cos(a0) * r0, y: A.y + Math.sin(a0) * r0, life: rnd(.45, .7), s: rnd(4, 7) * k, c: i % 3 ? b.cAbs : '#FFFFFF', home: () => an(lado).pecho, hk: 6 + i % 5 }); }
        onda(A.x, A.y, h * .9, b.cAbs, 1, .35); luz(A.x, A.y, h * .8, b.cAbs, .5, .9); ent.d = Math.min(ent.d, ent.t + .75); },
      cerrar() { if (ent.d > ent.t + .2) ent.d = ent.t + .2; } }; }
  /* Paso de luciérnaga / Parpadeo: se deshace en luciérnagas que vuelan y se vuelven a juntar */
  function parpadeo(lado, dur, lejos) { const A0 = an(lado), k = u(A0.pecho.y), dx = (lado === 'yo' ? 1 : -1) * A0.h * (lejos ? 1.6 : .8);
    for (let i = 0; i < 26; i++) { const ox = rnd(-.3, .3) * A0.h, oy = rnd(-.55, .35) * A0.h; pa({ x: A0.pecho.x + ox, y: A0.pecho.y + oy, vx: (dx / Math.max(.3, dur * .5)) * rnd(.4, 1) + rnd(-60, 60) * k, vy: rnd(-90, 40) * k, drag: 1.4, life: rnd(.5, .8), s: rnd(3, 6) * k, c: i % 4 ? '#FFE38A' : '#9FF0E0' }); }
    luz(A0.pecho.x, A0.pecho.y, A0.h * .6, '#9FF0E0', .3, .7);
    en(Math.max(.2, (dur || 1.2) - .3), () => { const A = an(lado); for (let i = 0; i < 26; i++) { const a0 = rnd(0, TAU), r0 = A.h * rnd(.5, .9); pa({ x: A.pecho.x + Math.cos(a0) * r0, y: A.pecho.y + Math.sin(a0) * r0, life: rnd(.3, .45), s: rnd(3, 6) * k, c: i % 4 ? '#FFE38A' : '#9FF0E0', home: () => an(lado).pecho, hk: 9 }); } en(.3, () => { const B = an(lado).pecho; luz(B.x, B.y, A.h * .7, '#FFE38A', .35, .8); }); }); }
  /* Urraca de luz: una manita de luz va, agarra una carta (o una hoja seca) y vuelve */
  function manita(x, y, s, abre, rot, c, al) { al = al == null ? 1 : al; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalCompositeOperation = 'lighter'; g.fillStyle = c; g.globalAlpha = .95 * al;
    g.beginPath(); g.ellipse(0, 0, 13, 11, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) { const a0 = -.75 + i * .5, L = 18 + (i === 1 || i === 2 ? 4 : 0); g.save(); g.rotate(a0 * (.35 + .65 * abre)); g.beginPath(); g.ellipse(L * (.55 + .45 * abre), 0, L * .5, 4.2, 0, 0, TAU); g.fill(); g.restore(); }
    g.save(); g.rotate(1.25 * (.4 + .6 * abre)); g.beginPath(); g.ellipse(12, 0, 8, 4.2, 0, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#FFFFFF'; g.globalAlpha = .7 * al; g.beginPath(); g.ellipse(-2, -2, 6, 5, 0, 0, TAU); g.fill(); g.restore(); }
  function urraca(de, a, t, info, pasa) { const c = '#FFE9A0', st = { fase: 0, cosa: null, col: '#FFCB3D' }, ida = Math.max(.25, t), vuelta = .55, d = ida + .14 + vuelta;
    const A0 = an(de).mano, cur = bezier(A0, an(a).pecho, .3, de === 'yo' ? -1 : 1);
    en(ida + .1, () => { const r = info && (info.r || (info.robo ? 'copia' : info.bloqR ? 'bloquea' : info.uy ? 'uy' : info.esq ? 'nada' : '')) || (pasa && pasa() ? 'nada' : 'copia'); st.cosa = r === 'copia' || r === 'bloquea' ? 'carta' : r === 'uy' ? 'hoja' : null; st.col = info && info.col || '#FFCB3D'; st.r = r;
      const B = an(a).pecho; if (st.cosa) { chispas(B.x, B.y, c, 12, 260); luz(B.x, B.y, an(a).h * .4, c, .3, .7); } else humo(B.x, B.y, 3, .6, .3); });
    fx({ d, draw(e) { const tt = e.t, k = u(an(a).pecho.y); let p, abre = 1;
      if (tt < ida) { const q = eio(tt / ida); cur.B = an(a).pecho; p = bz(cur, q); }
      else if (tt < ida + .14) { p = an(a).pecho; abre = 1 - (tt - ida) / .14; }
      else { const q = eio((tt - ida - .14) / vuelta), B = an(a).pecho, M = an(de).mano; p = { x: lerp(B.x, M.x, q), y: lerp(B.y, M.y, q) - Math.sin(q * Math.PI) * an(a).h * .5 }; abre = 0; }
      const al = tt > d - .15 ? Math.max(0, (d - tt) / .15) : Math.min(1, tt / .1), rot = tt < ida ? (de === 'yo' ? -.6 : 2.5) : (de === 'yo' ? 2.5 : -.6);
      brillo(p.x, p.y, 46 * k, c, .7 * al);
      if (st.cosa && tt >= ida + .1) { g.save(); g.translate(p.x, p.y - 10 * k); g.rotate(Math.sin(T * 9) * .25); g.globalAlpha = al;
        if (st.cosa === 'carta') { const w = 22 * k, hh = 30 * k; g.fillStyle = '#15242B'; g.strokeStyle = st.col; g.lineWidth = 2.2 * k; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -hh / 2, w, hh, 4 * k) : g.rect(-w / 2, -hh / 2, w, hh); g.fill(); g.stroke(); g.fillStyle = st.col; g.beginPath(); g.arc(0, -2 * k, 6 * k, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.drawImage(glow(st.col), -w, -hh, w * 2, hh * 2); }
        else { const im = ok('hoja0') && IM('hoja0@#B48A55'); if (im) g.drawImage(im, -14 * k, -14 * k, 28 * k, 28 * k); }
        g.restore(); }
      manita(p.x, p.y, 1.15 * k, abre, rot, c, al); } });
    salida(de, c); }
  /* ---------- g46 · poderes nuevos y básicos con más golpe ---------- */
  /* chispazo: estrella de rayitos que salta en cada impacto (básicos y poderes) */
  function chispazo(x, y, c, s) { s = s || 1; const k = u(y) * s, N = 9, rot = rnd(0, TAU);
    fx({ d: .28, draw(e) { const q = e.t / e.d; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = 0; i < N; i++) { const a = rot + i * TAU / N, r0 = (6 + 30 * eo(q)) * k, r1 = r0 + (26 + (i % 2) * 18) * k * (1 - q); g.globalAlpha = 1 - q; g.strokeStyle = i % 2 ? c : '#FFFFFF'; g.lineWidth = (i % 2 ? 3 : 4.5) * k * (1 - q * .6); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
      g.restore(); brillo(x, y, 50 * k * (1 + q), c, .9 * (1 - q)); brillo(x, y, 18 * k, '#FFFFFF', 1 - q); } });
    chispas(x, y, c, Math.round(8 * s), 330 * s); }
  /* explosión de poder: ondas, rayitos largos, chispas y polvo; más grande cuanto más raro */
  function explosion(x, y, c, q) { q = q || 3; const s = .8 + (q - 2) * .16, k = u(y) * s;
    chispazo(x, y, c, 1.2 * s);
    for (let i = 0; i < (q >= 6 ? 3 : 2); i++) en(i * .06, () => onda(x, y, (70 + i * 40) * k, i ? c : '#FFFFFF', .9, .5));
    fx({ d: .5, draw(e) { const qq = e.t / e.d; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + i * .37, L = (60 + (i % 3) * 40) * k; g.globalAlpha = (1 - qq) * .85; g.strokeStyle = i % 3 ? c : '#FFF6D0'; g.lineWidth = 3 * k * (1 - qq); g.beginPath(); g.moveTo(Math.cos(a) * L * qq * .4, Math.sin(a) * L * qq * .4); g.lineTo(Math.cos(a) * L * (.3 + qq), Math.sin(a) * L * (.3 + qq)); g.stroke(); } g.restore(); } });
    chispas(x, y, '#FFFFFF', 10 + q * 3, 520 * s, 1.1); chispas(x, y, c, 14 + q * 4, 420 * s, 1.2);
    if (q >= 5) { humo(x, y, 4, .8 * s, .32); H.temblor(4 + q * 1.6); H.pausa(.03 + q * .012); }
    if (q >= 6) H.destello(.18, c); }
  /* cuchilla de viento (aletazo con las alas): una media luna que corta */
  function cuchilla(de, a, t, c, pasa) { const A0 = an(de), ala = Math.random() < .5 ? A0.alaI : A0.alaD, cur = bezier(ala, an(a).pecho, .12, Math.random() < .5 ? 1 : -1);
    fx({ d: t, draw(e) { const q = eio(Math.min(1, e.t / e.d)); cur.B = an(a).pecho; const p = bz(cur, q), p2 = bz(cur, Math.min(1, q + .03)), ang = Math.atan2(p2.y - p.y, p2.x - p.x), k = u(p.y);
      g.save(); g.translate(p.x, p.y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 3; j++) { g.globalAlpha = .9 - j * .28; g.strokeStyle = j ? c : '#FFFFFF'; g.lineWidth = (7 - j * 2) * k; g.beginPath(); g.arc(-j * 10 * k, 0, 26 * k, -1.1, 1.1); g.stroke(); }
      g.restore(); brillo(p.x, p.y, 34 * k, c, .6);
      if (Math.random() < .6) pa({ x: p.x, y: p.y, vx: rnd(-40, 40), vy: rnd(-40, 40), s: rnd(2, 4) * k, c, life: .3 });
      if (e.t >= e.d - .001 && !e.ok) { e.ok = 1; if (!(pasa && pasa())) chispazo(p.x, p.y, c, 1); } } });
  }
  /* puñetazo: ¡Pum! con estrella, anillo y líneas de velocidad */
  function punio(x, y, c, dir) { const k = u(y); chispazo(x, y, c, 1.15);
    fx({ d: .22, draw(e) { const q = e.t / e.d; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.5 * k;
      for (let i = 0; i < 5; i++) { const yy = (i - 2) * 9 * k; g.beginPath(); g.moveTo(-dir * (30 + 40 * q) * k, yy); g.lineTo(-dir * (70 + 50 * q) * k, yy); g.stroke(); } g.restore(); } });
    onda(x, y, 46 * k, c, 1, .25); }
  /* muro de piedra: bloques que suben del suelo frente a quien lo usa */
  /* g53 · Muro de piedra nuevo: tres losas de roca con vetas, runa dorada que late, borde de luz, polvo y piedritas */
  const LOSAS = [[-.36, .78, [[-.5, 0], [-.55, .55], [-.35, .92], [.05, 1], [.42, .86], [.5, .5], [.45, 0]]], [0, 1, [[-.5, 0], [-.48, .6], [-.25, .95], [.1, 1.02], [.4, .9], [.52, .55], [.5, 0]]], [.36, .7, [[-.48, 0], [-.52, .5], [-.3, .9], [.12, 1], [.46, .82], [.5, .45], [.45, 0]]]];
  function dibMuro(gg, x, y, h, a, t, hit) { const w = h * .62; gg.save(); gg.globalAlpha = a; gg.translate(x + (hit > 0 ? Math.sin(t * 60) * 3 * hit : 0), y);
    /* sombra en el piso y polvo de la base */
    gg.fillStyle = 'rgba(30,20,10,.35)'; gg.beginPath(); gg.ellipse(0, 2, w * .75, h * .07, 0, 0, TAU); gg.fill();
    for (const [ox, sc, pts] of LOSAS) { const lw = w * .5 * (sc > .9 ? 1.1 : .95), lh = h * sc, cx = ox * w;
      const gr = gg.createLinearGradient(cx - lw / 2, -lh, cx + lw / 2, 0); gr.addColorStop(0, '#C9BBA2'); gr.addColorStop(.45, '#8E7E66'); gr.addColorStop(1, '#4E4334');
      gg.beginPath(); pts.forEach(([px, py], k) => { const X = cx + px * lw, Y = -py * lh; k ? gg.lineTo(X, Y) : gg.moveTo(X, Y); }); gg.closePath(); gg.fillStyle = gr; gg.fill(); gg.strokeStyle = '#2E261C'; gg.lineWidth = Math.max(2, h * .012); gg.stroke();
      /* vetas y musgo */
      gg.strokeStyle = 'rgba(40,30,20,.55)'; gg.lineWidth = Math.max(1, h * .006); gg.beginPath(); gg.moveTo(cx - lw * .15, -lh * .2); gg.lineTo(cx + lw * .05, -lh * .45); gg.lineTo(cx - lw * .08, -lh * .7); gg.moveTo(cx + lw * .2, -lh * .3); gg.lineTo(cx + lw * .3, -lh * .5); gg.stroke();
      gg.fillStyle = 'rgba(255,255,255,.16)'; gg.beginPath(); gg.moveTo(cx - lw * .45, -lh * .1); gg.lineTo(cx - lw * .48, -lh * .55); gg.lineTo(cx - lw * .3, -lh * .88); gg.lineTo(cx - lw * .36, -lh * .5); gg.closePath(); gg.fill();
      gg.fillStyle = '#5FA048'; gg.beginPath(); gg.ellipse(cx + lw * .2, -lh * .97, lw * .22, h * .02, -.2, 0, TAU); gg.fill(); gg.fillStyle = '#7CC45A'; gg.beginPath(); gg.ellipse(cx - lw * .4, -lh * .05, lw * .18, h * .018, .3, 0, TAU); gg.fill(); }
    /* runa dorada que late en la losa del medio y borde de luz */
    const pul = .55 + .45 * Math.sin(t * 4) + hit * .8; gg.globalCompositeOperation = 'lighter'; gg.globalAlpha = a * Math.min(1, .35 + pul * .4);
    const gl = gg.createRadialGradient(0, -h * .55, 0, 0, -h * .55, h * .5); gl.addColorStop(0, 'rgba(255,214,110,.55)'); gl.addColorStop(1, 'rgba(255,214,110,0)'); gg.fillStyle = gl; gg.beginPath(); gg.arc(0, -h * .55, h * .5, 0, TAU); gg.fill();
    gg.strokeStyle = '#FFE08A'; gg.lineWidth = Math.max(2, h * .014); gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(0, -h * .75); gg.lineTo(0, -h * .38); gg.moveTo(-h * .07, -h * .62); gg.lineTo(h * .07, -h * .5); gg.moveTo(h * .07, -h * .62); gg.lineTo(-h * .07, -h * .5); gg.stroke();
    gg.globalAlpha = a * .5; gg.strokeStyle = '#FFF3C0'; gg.lineWidth = Math.max(1.5, h * .008); gg.beginPath(); LOSAS[1][2].forEach(([px, py], k) => { const X = px * w * .55, Y = -py * h; k ? gg.lineTo(X, Y) : gg.moveTo(X, Y); }); gg.stroke();
    /* polvo que flota y piedritas */
    for (let k = 0; k < 9; k++) { const ph = (t * .35 + k * .137) % 1, px = (((k * 37) % 17) / 17 - .5) * w * 1.3, py = -ph * h * .5; gg.globalCompositeOperation = 'source-over'; gg.globalAlpha = a * (1 - ph) * .35; gg.fillStyle = '#B9A07E'; gg.beginPath(); gg.arc(px, py, h * (.02 + .02 * (1 - ph)), 0, TAU); gg.fill(); }
    for (let k = 0; k < 4; k++) { const ph = (t * .6 + k * .27) % 1, px = (((k * 53) % 11) / 11 - .5) * w; gg.globalAlpha = a * (1 - ph) * .8; gg.fillStyle = '#6E604E'; gg.fillRect(px, -h * (1 - ph * 1.05), h * .018, h * .018); }
    if (hit > 0) { gg.globalCompositeOperation = 'lighter'; gg.globalAlpha = hit; gg.fillStyle = 'rgba(255,240,200,.5)'; gg.beginPath(); gg.arc(-w * .1, -h * .55, h * .35 * (1.2 - hit * .4), 0, TAU); gg.fill(); }
    gg.restore(); }
  function muro(lado, dur) { const st = { hit: -9, fin: 0 };
    const ent = fx({ d: dur, capa: 'frente', draw(e) { const A = an(lado), B = an(lado === 'yo' ? 'el' : 'yo'), x = A.x + (B.x - A.x) * .3, y = A.pie.y + (B.pie.y - A.pie.y) * .3 + 6, h = A.h * .95, q = e.t, sube = eo(Math.min(1, q / .3)), fin = e.d - e.t, al = fin < .25 ? Math.max(0, fin / .25) : 1;
      g.save(); g.beginPath(); g.rect(x - h, y - h * 1.2, h * 2, h * 1.2 + 2); g.clip(); dibMuro(g, x, y + h * (1 - sube), h, al, T, Math.max(0, 1 - (T - st.hit) / .3)); g.restore();
      if (q < .3 && Math.random() < .8) pa({ x: x + rnd(-h * .35, h * .35), y, vx: rnd(-60, 60), vy: rnd(-160, -60), g: 600, s: rnd(3, 6) * u(y), c: '#A08A6E', life: .5, add: false }); } });
    return { golpe() { st.hit = T; const A = an(lado); chispas(A.x, A.pecho.y, '#D8C8A8', 10, 260); }, cerrar() { if (ent.d > ent.t + .3) { ent.d = ent.t + .3; const A = an(lado); for (let i = 0; i < 16; i++) pa({ roca: 1, x: A.x + rnd(-40, 40), y: A.pecho.y + rnd(-30, 30), vx: rnd(-200, 200), vy: rnd(-300, -100), g: 900, s: rnd(5, 10) * u(A.pie.y), life: .8, add: false }); } } }; }
  /* planta carnívora: tallo, hojas y una cabeza roja con dientes que muerde */
  function dibPlanta(gg, x, y, h, t, ataca, edad, muere) { if (plantaSQ(gg, x, y, h, t, ataca, edad, muere || 0)) return; gg.save(); gg.translate(x, y); const sw = Math.sin(t * 2.2) * .08, lunge = ataca > 0 ? Math.sin(Math.min(1, ataca) * Math.PI) : 0;
    gg.strokeStyle = '#3E8E3A'; gg.lineWidth = h * .07; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(0, 0); const hx = h * (.28 + lunge * .35), hy = -h * (.82 - lunge * .2); gg.quadraticCurveTo(-h * .2, -h * .45, hx + Math.sin(t * 2.2) * h * .04, hy); gg.stroke();
    for (const [sx, a] of [[-1, -.5], [1, .6]]) { gg.save(); gg.translate(sx * h * .04, -h * .18); gg.rotate(a + sw); gg.fillStyle = '#5FC04A'; gg.beginPath(); gg.ellipse(sx * h * .16, 0, h * .18, h * .07, 0, 0, TAU); gg.fill(); gg.restore(); }
    gg.translate(hx + Math.sin(t * 2.2) * h * .04, hy); gg.rotate(.3 + sw - lunge * .4); const ab = .25 + .55 * (ataca > 0 ? Math.abs(Math.sin(ataca * 9)) : .3 + .2 * Math.sin(t * 3));
    for (const s2 of [-1, 1]) { gg.save(); gg.rotate(s2 * ab); gg.fillStyle = '#D8344A'; gg.strokeStyle = '#7A1020'; gg.lineWidth = 2; gg.beginPath(); gg.ellipse(h * .16, 0, h * .2, h * .1, 0, s2 > 0 ? 0 : Math.PI, s2 > 0 ? Math.PI : TAU); gg.fill(); gg.stroke();
      gg.fillStyle = '#FFF6E0'; for (let i = 0; i < 5; i++) { const xx = h * (.02 + i * .065); gg.beginPath(); gg.moveTo(xx, 0); gg.lineTo(xx + h * .025, s2 * h * .045); gg.lineTo(xx + h * .05, 0); gg.fill(); }
      gg.fillStyle = '#FFB6C8'; gg.beginPath(); gg.arc(h * .2, s2 * h * .06, h * .018, 0, TAU); gg.fill(); gg.restore(); }
    gg.restore(); }
  /* torreta de cristal: base de piedra y un cristal que brilla y dispara */
  function dibTorreta(gg, x, y, h, t, dispara) { gg.save(); gg.translate(x, y); const fl = dispara > 0 ? 1 - dispara : 0;
    gg.fillStyle = '#5A4E44'; gg.strokeStyle = '#2E2620'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(-h * .22, 0); gg.lineTo(h * .22, 0); gg.lineTo(h * .15, -h * .22); gg.lineTo(-h * .15, -h * .22); gg.closePath(); gg.fill(); gg.stroke();
    const cy = -h * .22 - h * .3 + Math.sin(t * 3) * h * .03; gg.translate(0, cy); gg.rotate(Math.sin(t * 1.5) * .08);
    const gr = gg.createLinearGradient(-h * .12, -h * .3, h * .12, h * .3); gr.addColorStop(0, '#E8FBFF'); gr.addColorStop(.5, '#7FD0FF'); gr.addColorStop(1, '#3A7ACF'); gg.fillStyle = gr; gg.strokeStyle = '#E8FBFF'; gg.lineWidth = 2;
    gg.beginPath(); gg.moveTo(0, -h * .32); gg.lineTo(h * .13, -h * .05); gg.lineTo(h * .09, h * .26); gg.lineTo(-h * .09, h * .26); gg.lineTo(-h * .13, -h * .05); gg.closePath(); gg.fill(); gg.stroke();
    gg.globalCompositeOperation = 'lighter'; gg.globalAlpha = .55 + .3 * Math.sin(t * 5) + fl * .5; gg.drawImage(glow('#9FE8FF'), -h * .35, -h * .45, h * .7, h * .7); gg.restore(); }
  function invocacion(tipo, lado, dur) { const st = { ataca: -9 };
    const ent = fx({ d: dur, capa: 'frente', draw(e) { const A = an(lado), B = an(lado === 'yo' ? 'el' : 'yo'), x = A.x + (B.x - A.x) * .22 + (tipo === 'torreta' ? -1 : 1) * A.h * .15 * (lado === 'yo' ? 1 : -1), y = A.pie.y + (B.pie.y - A.pie.y) * .22, h = A.h * .72, q = e.t, sube = eo(Math.min(1, q / .4)), fin = e.d - e.t, al = fin < .3 ? Math.max(0, fin / .3) : 1;
      st.x = x; st.y = y - h * .7; g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(lado === 'yo' ? 1 : -1, 1); g.translate(-x, -y); g.save(); g.translate(x, y); g.scale(1, sube); g.translate(-x, -y);
      if (tipo === 'planta') dibPlanta(g, x, y, h, T, T - st.ataca < .5 ? (T - st.ataca) / .5 : 0, q, fin < .5 ? 1 - fin / .5 : 0); else dibTorreta(g, x, y, h, T, T - st.ataca < .3 ? (T - st.ataca) / .3 : 0);
      g.restore(); g.restore(); } });
    return { atacar(a, t, pasa) { st.ataca = T; const de = { x: st.x || an(lado).x, y: st.y || an(lado).pecho.y };
        if (tipo === 'torreta') proyectil({ de, a: () => an(a).pecho, dur: t, look: 'cristal', curva: .06, lado: 1, alLlegar: p => { if (!(pasa && pasa())) { chispazo(p.x, p.y, '#9FE8FF', 1); impacto('hielo', p.x, p.y, .6); } } });
        else en(t, () => { const B = an(a).pecho; if (!(pasa && pasa())) { chispazo(B.x, B.y, '#7BE36A', 1.1); impacto('hojas', B.x, B.y, .8); texto(B.x, B.y - an(a).h * .55, '¡Ñam!', '#B8FF9A', .8); } }); },
      cerrar() { if (ent.d > ent.t + .3) ent.d = ent.t + .3; } }; }
  /* objeto pintado sobre la rival (reloj, caldero, cristal, vórtice, estrella) */
  function sobre(im, objetivo, d, o) { o = o || {}; return objeto(Object.assign({ im, en: () => { const B = an(objetivo); return { x: B.x, y: B.pecho.y - B.h * (o.alto0 == null ? .9 : o.alto0) }; }, d, alto: o.alto || 80 }, o)); }
  function nova(objetivo, t, c) { const B0 = an(objetivo), k = u(B0.pecho.y);
    fx({ d: t + .2, draw(e) { const B = an(objetivo), q = Math.min(1, e.t / t), s = (20 + 90 * eio(q)) * k, im = ok('o_xdestello') && IM('o_xdestello'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4 + .6 * q; g.drawImage(glow(c), B.pecho.x - s * 2, B.pecho.y - s * 2, s * 4, s * 4); g.restore(); if (im) img(im, B.pecho.x, B.pecho.y - B.h * .2, s * 1.6, s * 2, e.t * 2, .95, true); } });
    en(t, () => { const B = an(objetivo); explosion(B.pecho.x, B.pecho.y, c, 7); explosion(B.pecho.x, B.pecho.y, '#FFFFFF', 5); H.destello(.45, '#FFF6D0'); H.temblor(16); for (let i = 0; i < 3; i++) en(i * .1, () => onda(B.pecho.x, B.pie.y, B.h * (1 + i * .6), c, .3, .6)); }); }
  function vortice(objetivo, d, c) { const B0 = an(objetivo), k = u(B0.pecho.y);
    fx({ d, draw(e) { const B = an(objetivo), q = e.t / e.d, al = q < .15 ? q / .15 : q > .8 ? (1 - q) / .2 : 1, im = ok('o_xvortice') && IM('o_xvortice'), s = B.h * 1.1; if (im) img(im, B.pecho.x, B.pecho.y, s, s * H_(im) / W_(im), -e.t * 7, al * .9, false); brillo(B.pecho.x, B.pecho.y, s * .8, c, al * .6);
      if (Math.random() < .8) { const a = rnd(0, TAU), r = B.h * rnd(.8, 1.3); pa({ x: B.pecho.x + Math.cos(a) * r, y: B.pecho.y + Math.sin(a) * r, s: rnd(3, 5) * k, c, life: .45, home: () => an(objetivo).pecho, hk: 7 }); } } }); }
  /* ---------- g54 · secuencias pintadas (GIF de GPT) ---------- */
  /* g56 · las hojas grandes se piden al empezar la pelea (pedirSQ) o la primera vez que hacen falta */
  function imgSQ(n) { return okSQ(n) ? I['seq/' + n] : null; }   /* g65 */
  /* g103 · láminas con la FIGURA de la luciérnaga vieja: si las dos pelean con su campeón no se bajan (1 = reemplazadas · 2 = esperando al campeón · 0 = como siempre) */
  const FIG = /^(cvuelo\d?|cpose|ccel|codin|cfant|clat|cespejo)$/, figura = n => FIG.test(n) && window.CAMP && CAMP.figura ? CAMP.figura() : 0;
  function pedirSQ(L) { for (const n of L || []) { if (!SQ[n] || I['seq/' + n] || figura(n)) continue; const i = new Image(); i.decoding = 'async'; i.src = RUTA + 'seq/' + n + '.webp' + SQV; I['seq/' + n] = i; } }
  const okSQ = n => { if (!SQ[n]) return false; const fg = figura(n); if (fg) return fg === 1; if (!I['seq/' + n]) pedirSQ([n]); return ok('seq/' + n); };
  /* cuadro i de la secuencia n: x = centro, yTop = arriba, w = ancho, hh = alto (si falta, el natural) */
  function celdaSQ(n, i, x, yTop, w, hh, alpha, add) { const S = SQ[n]; if (!okSQ(n)) return false; i = cl(i | 0, 0, S.n - 1); hh = hh || w * S.h / S.w; g.save(); g.globalAlpha = alpha == null ? 1 : cl(alpha, 0, 1); if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(I['seq/' + n], (i % S.c) * S.w, ((i / S.c) | 0) * S.h, S.w, S.h, x - w / 2, yTop, w, hh); g.restore(); return true; }
  /* Lluvia de granizo: la tormenta de hielo pintada DETRÁS de la luciérnaga (nube sobre la cabeza, granizo alrededor, remolino a sus pies) */
  function granizoSQ(objetivo, hits, c) {
    const S = SQ.granizo, fps = 11, t0 = Math.max(0, hits[0] - 4 / fps), d = S.n / fps + .12;
    en(t0, () => {
      fx({ d, capa: 'piso', draw(e) { const B = an(objetivo), w = B.h * 1.75, hh = w * S.h / S.w * 1.2, i = Math.min(S.n - 1, Math.floor(e.t * fps)), a = e.t > d - .22 ? Math.max(0, (d - e.t) / .22) : Math.min(1, e.t / .08);
        brillo(B.x, B.pie.y - hh * .78, w * .55, '#9FDFFF', a * .3);
        celdaSQ('granizo', i, B.x, B.pie.y + B.h * .03 - hh * S.piso, w, hh, a);
        brillo(B.x, B.pie.y, w * .38, '#BFEFFF', a * (i >= 3 && i <= 7 ? .35 : .12)); } });
      for (let j = 0; j < 30; j++) en(rnd(0, d * .8), () => { const B = an(objetivo), k = u(B.pecho.y); pa({ x: B.x + rnd(-.8, .8) * B.h, y: B.pie.y - B.h * rnd(1.05, 1.5), vx: rnd(-40, 20) * k, vy: rnd(110, 200) * k, life: rnd(.6, 1), s: rnd(1.6, 3) * k, c: Math.random() < .5 ? '#FFFFFF' : '#CFEFFF' }); });
    });
    hits.forEach((tf, i) => en(tf, () => { const B = an(objetivo), k = u(B.pecho.y); onda(B.x, B.pie.y, B.h * (.55 + i * .18), '#DFF6FF', H.flat(objetivo), .45); H.temblor(i ? 3 : 7);
      if (!i) { H.destello(.12, '#E6F7FF'); H.pausa(.05); luz(B.x, B.pecho.y, B.h * .8, '#BFEFFF', .35); }
      for (let j = 0; j < 6; j++) pa({ im: 'destello@#CFF0FF', x: B.x + rnd(-.4, .4) * B.h, y: B.pie.y, vx: rnd(-220, 220) * k, vy: rnd(-340, -120) * k, g: 900 * k, life: .6, s: rnd(4, 7) * k, rot: rnd(0, TAU) }); }));
  }
  /* Tormenta (y Trueno, Relámpago): la nube pintada sobre la cabeza suelta los rayos; con el último, el gran rayo y la explosión en el suelo.
     pasa(i) = ese golpe se esquivó. Devuelve geo(B) para que los rayos por código nazcan de la nube */
  function tormentaSQ(objetivo, hits, c, pasa) {
    const S = SQ.tormenta, tN = Math.max(0, hits[0] - .45), tL = hits[hits.length - 1] - tN, fps = 12, d = tL + 6 / fps + .14; let falla = false;
    const geo = B => { const w = B.h * 1.6, hh = w * S.h / S.w; return { w, hh, top: B.pie.y - B.h * 1.02 - hh * .6 }; };
    en(tN, () => fx({ d, capa: 'piso', draw(e) { const B = an(objetivo), G = geo(B), q = e.t;
      if (q < tL) { const i = q < .27 ? Math.floor(q / .09) : 1 + (Math.floor(q * 9) % 2), a = Math.min(1, q / .12); brillo(B.x, G.top + G.hh * .35, G.w * .5, c, a * (.22 + .12 * Math.sin(q * 31))); celdaSQ('tormenta', i, B.x, G.top, G.w, G.hh, a); return; }
      const r = q - tL; if (falla) { celdaSQ('tormenta', 2, B.x, G.top, G.w, G.hh, Math.max(0, 1 - r / .3)); return; }
      const i = 3 + Math.floor(r * fps), fin = 6 / fps, a = r > fin - .04 ? Math.max(0, 1 - (r - fin + .04) / .18) : 1;
      if (i === 3) { celdaSQ('tormenta', 3, B.x, G.top, G.w, B.pie.y + B.h * .04 - G.top, 1); brillo(B.x, B.pie.y, G.w * .5, '#E8DDFF', .5); return; }
      const w = G.w * 1.15, hh = w * S.h / S.w; celdaSQ('tormenta', Math.min(S.n - 1, i), B.x, B.pie.y + B.h * .05 - hh * S.piso, w, hh, a); } }));
    en(tN + tL - .001, () => { falla = !!(pasa && pasa(hits.length - 1)); if (falla) return; const B = an(objetivo), k = u(B.pecho.y); H.destello(.2, '#EDE0FF'); H.temblor(12); H.pausa(.07); onda(B.x, B.pie.y, B.h * 1.15, '#C9A8FF', H.flat(objetivo), .55); chispas(B.pecho.x, B.pecho.y, '#E8DDFF', 22, 520, 1.2);
      for (let j = 0; j < 8; j++) pa({ roca: 1, x: B.x + rnd(-.3, .3) * B.h, y: B.pie.y, vx: rnd(-200, 200) * k, vy: rnd(-460, -200) * k, g: 1100 * k, life: rnd(.5, .8), s: rnd(3, 6) * k, add: false }); });
    return geo;
  }
  /* explosión pintada de un meteorito: el estallido (cuadros 2–3) adelante, el humo (4–8) detrás de la luciérnaga */
  function explotaSQ(n, x, y, w, fps) { const S = SQ[n], f0 = .1; fps = fps || 15; const hh = w * S.h / S.w, top = y - hh * .55, d = 2 * f0 + (S.n - 4) / fps;
    fx({ d: 2 * f0, draw(e) { const q = e.t / f0, sc = 1 + .08 * Math.min(1, q); celdaSQ(n, 2 + Math.min(1, Math.floor(q)), x, top - hh * (sc - 1) * .5, w * sc, hh * sc, 1); } });   /* g54 · fogonazo: 2 cuadros de 0,1 s adelante */
    fx({ d, capa: 'piso', draw(e) { const r = e.t - 2 * f0; if (r < 0) return; const i = 4 + Math.floor(r * fps); celdaSQ(n, Math.min(S.n - 1, i), x, top, w, hh, i >= S.n - 2 ? Math.max(0, 1 - (r - (S.n - 6) / fps) / (2 / fps)) : .95); } }); }
  /* un meteorito que cae sobre el blanco: o = { n: 'meteoro1'|'meteoro2', off (corrimiento en alturas), esc (tamaño), caida (s), de (lado que lo tira) } */
  function meteoroSQ(objetivo, tf, o) {
    o = o || {}; const n = o.n || 'meteoro1', esc = o.esc || 1, cai = Math.min(tf, o.caida || .38);
    en(Math.max(0, tf - cai), () => { const B0 = an(objetivo), A0 = o.de ? an(o.de) : null, sg = A0 ? (A0.x < B0.x ? -1 : 1) : -1, dx = (o.off || 0) * B0.h;
      const de = { x: B0.x + dx + sg * B0.h * (.55 + .3 * esc), y: B0.pie.y - B0.h * (2.2 + .5 * esc) };
      proyectil({ de, a: () => { const B = an(objetivo); return o.pasa && o.pasa() ? { x: B.x + dx - sg * B.h * .8, y: B.pie.y - B.h * .1 } : { x: B.x + dx, y: B.pecho.y + B.h * .12 }; }, dur: cai, look: n === 'meteoro2' ? 'meteoroS2' : 'meteoroS1', curva: .04, lado: 1, estilo: { s: 150 * esc, ancho: 70 * esc, halo: 120 * esc },
        alLlegar: p => { const B = an(objetivo), k = u(p.y) * esc; explotaSQ(n, p.x, p.y, B.h * 1.25 * esc, 15); luz(p.x, p.y, 110 * k, '#FF9A3C', .45); chispas(p.x, p.y, '#FFD27A', 16, 460, 1.1); onda(p.x, B.pie.y, B.h * .8 * esc, '#FFB13D', H.flat(objetivo), .45);
          for (let j = 0; j < 8; j++) pa({ roca: 1, x: p.x, y: p.y, vx: rnd(-260, 260) * k, vy: rnd(-420, -120) * k, g: 1000 * k, life: rnd(.5, .9), s: rnd(3, 6) * k, add: false });
          H.temblor(esc > 1.5 ? 16 : 8); H.pausa(esc > 1.5 ? .1 : .05); H.destello(esc > 1.5 ? .3 : .12, '#FFD9A0'); } });
    });
  }
  /* g55 · molde «se forma · vuela · explota» (hoja de GPT en 3 partes: <base>_forma, <base>_vuela, <base>_boom).
     Se forma en un círculo mágico frente a la mano, viaja a la rival (look o.look) y estalla: el estallido adelante, el humo detrás.
     o = { look, c, pasa() → la rival esquivó, alPegar(p) } · devuelve el proyectil (para choques) */
  function lanzaSQ(base, de, a, t, o) {
    o = o || {}; const nF = base + '_forma', nB = base + '_boom', c = o.c || '#E46BFF', tf = okSQ(nF) ? Math.min(.42, t * .5) : 0;
    const dirDe = () => (an(a).x >= an(de).x ? 1 : -1), punto = () => { const A = an(de); return { x: A.mano.x + dirDe() * A.h * .1, y: A.mano.y }; }, look = o.look && LOOK[o.look] ? o.look : 'luz';
    if (tf) { const SF = SQ[nF]; fx({ d: tf + .1, capa: SF.ay > .9 ? 'piso' : 'frente', draw(e) { const A = an(de), P = punto(), w = A.h * (o.wForma || .7), hh = w * SF.h / SF.w, i = Math.min(SF.n - 1, Math.floor(e.t / tf * SF.n)), al = e.t > tf ? Math.max(0, 1 - (e.t - tf) / .1) : Math.min(1, e.t / .05); brillo(P.x, P.y, w * .5, c, al * .35);
      if (SF.ax == null) celdaSQ(nF, i, P.x, P.y - hh * .55, w, hh, al); else if (SF.ay > .9) piezaSQ(nF, i, A.x + dirDe() * A.h * .32, A.pie.y + A.h * .03, w, { a: al }); else piezaSQ(nF, i, P.x, P.y, w, { a: al }); } }); }   /* g56: con punto de apoyo (en el piso delante, o en la mano) */
    const h = { proy: null };
    en(tf, () => { const P = punto(); chispas(P.x, P.y, '#FFB6E6', 10, 300); h.proy = proyectil({ de: P, a: () => { const B = an(a); return o.pasa && o.pasa() ? { x: B.x + dirDe() * B.h * .75, y: B.pecho.y + B.h * .2 } : B.pecho; }, dur: Math.max(.12, t - tf), look, curva: o.curva == null ? .08 : o.curva, lado: 1,
      alLlegar: p => { const B = an(a), fal = !!(o.pasa && o.pasa()), k = u(p.y); if (SQ[nB] && SQ[nB].ax != null) { boom2(nB, fal ? p.x : B.x, B.pie.y + B.h * .03, B.h * (o.wBoom || 1.7) * (fal ? .7 : 1)); if (!fal) golpe(a, p, c, o.fuerza || 1, o.resto); } else boomSQ(nB, fal ? p.x : B.x, B.pie.y, B.h * (fal ? 1.3 : 1.9)); luz(p.x, p.y, 90 * k, c, .25); chispas(p.x, p.y, '#FFC2EC', 10, 420, 1); onda(fal ? p.x : B.x, B.pie.y, B.h * .9, c, H.flat(a), .45);
        H.temblor(fal ? 4 : 9); if (!fal) { H.pausa(.05); if (o.alPegar) o.alPegar(p); } } }); });
    return h;
  }
  /* estallido pintado: cuadro 0 adelante (0,13 s, con un pequeño «pop»), el resto detrás de la luciérnaga y se desvanece */
  function boomSQ(n, x, piso, w, fps) { const S = SQ[n]; if (!S || !okSQ(n)) return; fps = fps || 11; const hh = w * S.h / S.w, top = piso + hh * (1 - (S.piso || .95)) - hh, f0 = .13, d = f0 + (S.n - 1) / fps;
    fx({ d: f0, draw(e) { const q = e.t / f0, sc = .85 + .25 * Math.min(1, q * 2); celdaSQ(n, 0, x, top + hh * (1 - sc), w * sc, hh * sc, 1); } });
    fx({ d, capa: 'piso', draw(e) { const r = e.t - f0; if (r < 0) return; const i = 1 + Math.floor(r * fps), fin = (S.n - 2) / fps; celdaSQ(n, Math.min(S.n - 1, i), x, top, w, hh, r > fin ? Math.max(0, 1 - (r - fin) / (1 / fps + .1)) : .96); } }); }
  /* ---------- g56 · hojas de GPT con punto de apoyo (ax, ay) ---------- */
  /* cuadro i de la pieza n con su punto de apoyo en (x, y); w = ancho en px; o = { a: alfa, add, esp: espejo, rot, sy: estirar alto, ctx } */
  function piezaSQ(n, i, x, y, w, o) { const S = SQ[n]; if (!S || !okSQ(n) || !I['seq/' + n]) return false; o = o || {}; const gg = o.ctx || g; i = cl(i | 0, 0, S.n - 1); const hh = w * S.h / S.w * (o.sy || 1);
    gg.save(); gg.translate(x, y); if (o.rot) gg.rotate(o.rot); if (o.esp) gg.scale(-1, 1); gg.globalAlpha = o.a == null ? 1 : cl(o.a, 0, 1); if (o.add) gg.globalCompositeOperation = 'lighter';
    gg.drawImage(I['seq/' + n], (i % S.c) * S.w, ((i / S.c) | 0) * S.h, S.w, S.h, -w * (S.ax == null ? .5 : S.ax), -hh * (S.ay == null ? .5 : S.ay), w, hh); gg.restore(); return true; }
  /* golpe «premium» que acompaña a cualquier impacto: luz, onda en el piso, chispas, pedacitos del material, temblor y parada */
  const RESTOS = { roca: { roca: 1, add: false }, hoja: { hoja: 1 }, petalo: { pet: '#FF8AC8' }, cristal: { im: 'destello@#BFD8FF' }, confeti: { conf: 1 }, veneno: { c: '#9BF05A' }, fuego: { im: 'llama' }, luz: {}, agua: { c: '#9FDCFF' } };
  function golpe(objetivo, p, c, f, resto) { const B = an(objetivo), k = u(p.y) * (f || 1), R = RESTOS[resto] || {};
    luz(p.x, p.y, 100 * k, c, .16); onda(B.x, B.pie.y, B.h * (.7 + .3 * (f || 1)), c, H.flat(objetivo), .5); onda(p.x, p.y, 70 * k, c, 1, .3); chispas(p.x, p.y, c, 12, 460, 1.1); chispas(p.x, p.y, '#FFFFFF', 3, 520, .7);   /* g56: poco blanco, que se vea el dibujo */
    for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(160, 420) * k, base = { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * k, g: 700 * k, drag: 1, life: rnd(.5, .9), s: rnd(3, 6) * k, rot: rnd(0, TAU), vr: rnd(-9, 9) };
      if (R.roca) pa(Object.assign(base, { roca: 1, add: false })); else if (R.hoja) pa(Object.assign(base, { im: 'hoja' + (i % 4), add: false, s: rnd(5, 8) * k })); else if (R.pet) pa(Object.assign(base, { rect: 1, c: i % 2 ? R.pet : '#FFD6EC', add: false }));
      else if (R.conf) pa(Object.assign(base, { rect: 1, c: ['#FF85B4', '#FFCB3D', '#6FE3C1', '#4FB3FF', '#B48BFF'][i % 5], add: false })); else if (R.im) pa(Object.assign(base, { im: R.im })); else pa(Object.assign(base, { c: R.c || c })); }
    H.temblor(6 + 6 * (f || 1)); H.pausa(.04 + .03 * (f || 1)); }
  /* secuencia que CAE ENCIMA de la rival (o sale de su suelo): o = { imp (cuadro del golpe), tImp, fps, w (× alto), capa, frente: [desde, hasta] (esos cuadros también adelante, en luz), mas: alto extra, esp } */
  function encimaSQ(n, objetivo, o) { const S = SQ[n]; if (!S) return; o = o || {};
    /* g56b · cada cuadro con su propio tiempo (o.durs): se ve toda la transición que dibujó GPT. Lo de antes del golpe se apura si no hay tiempo; lo de después dura completo */
    const imp = o.imp || 0, tI = o.tImp == null ? .5 : o.tImp; let du = (o.durs || []).slice(); while (du.length < S.n) du.push(1 / (o.fps || 12));
    const pre = du.slice(0, imp).reduce((a, b) => a + b, 0), k = pre > tI ? Math.max(.35, tI / pre) : 1; for (let i = 0; i < imp; i++) du[i] *= k;
    const t0 = Math.max(0, tI - pre * k), acum = []; let ac = 0; for (const x of du) { acum.push(ac); ac += x; } const d = ac;
    const cuadro = t => { let i = 0; while (i < S.n - 1 && t >= acum[i + 1]) i++; return i; };
    const adel = o.adelante || [-1, -1], dibuja = (e, capa) => { const B = o.lado ? an(o.lado) : an(objetivo), w = B.h * (o.w || 1.6), i = cuadro(e.t), enA = i >= adel[0] && i <= adel[1];
      if ((capa === 'frente') !== enA) return;
      const a = (e.t > d - du[S.n - 1] ? Math.max(0, (d - e.t) / du[S.n - 1]) : 1) * Math.min(1, e.t / .08) * (enA && o.aFrente ? o.aFrente : 1), x = B.x + (o.dx || 0) * B.h, y = B.pie.y + B.h * .03;
      piezaSQ(n, i, x, y, w, { a: a * (o.a || 1), sy: o.sy, esp: o.esp });
      if (o.frente && i >= o.frente[0] && i <= o.frente[1] && !enA) fxFrente.push([n, i, x, y, w, a * .22, o.sy, o.esp]);
      if (o.cada) o.cada(i, e.t, B, x, y, w); };
    en(t0, () => { fx({ d, capa: 'piso', draw: e => dibuja(e, 'piso') }); fx({ d, capa: 'frente', draw: e => dibuja(e, 'frente') }); });
    return t0 + d; }
  /* g57 · lo que queda después de un rayo (chispas doradas y cristalitos que se dispersan), sobre el pecho de quien recibió */
  function restoSQ(n, lado, o) { const S = SQ[n]; if (!S || !okSQ(n)) return; o = o || {}; const d = o.d || S.n * .15;
    fx({ d, capa: 'frente', draw(e) { const B = an(lado), i = Math.min(S.n - 1, Math.floor(e.t / d * S.n)), a = Math.min(1, e.t / .06) * (e.t > d - .25 ? Math.max(0, (d - e.t) / .25) : 1);
      piezaSQ(n, i, B.x + (o.dx || 0) * B.h, B.pecho.y, B.h * (o.w || 1.7), { a: a * (o.a || .8) }); } }); }
  /* lo que va adelante en luz se dibuja en la capa del frente del mismo cuadro */
  const fxFrente = [];
  function frenteSQ() { while (fxFrente.length) { const q = fxFrente.shift(); piezaSQ(q[0], q[1], q[2], q[3], q[4], { a: q[5], add: true, sy: q[6], esp: q[7] }); } }
  /* estallido con punto de apoyo: el primer cuadro adelante (pop), el resto detrás; o = { fps, sinFrente } */
  function boom2(n, x, y, w, o) { const S = SQ[n]; if (!S || !okSQ(n)) return; o = o || {}; const fps = o.fps || 9, f0 = .14, d = f0 + (S.n - 1) / fps + .12;
    if (!o.sinFrente) fx({ d: f0 + .05, draw(e) { const q = e.t / f0, sc = .8 + .3 * Math.min(1, q * 1.6); piezaSQ(n, 0, x, y, w * sc, { a: e.t > f0 ? 1 - (e.t - f0) / .05 : 1 }); piezaSQ(n, 0, x, y, w * sc, { a: .2, add: true }); } });
    fx({ d, capa: 'piso', draw(e) { const r = e.t - (o.sinFrente ? 0 : f0); if (r < 0) return; const i = (o.sinFrente ? 0 : 1) + Math.floor(r * fps), fin = d - .2; piezaSQ(n, Math.min(S.n - 1, i), x, y, w, { a: e.t > fin ? Math.max(0, 1 - (e.t - fin) / .2) : 1 }); } });
    fx({ d: Math.min(d, .4), draw(e) { const r = e.t - f0; if (r < 0 || o.sinFrente) return; const i = 1 + Math.floor(r * fps); if (i < 3) piezaSQ(n, i, x, y, w, { a: .18 * (1 - r / .25), add: true }); } }); }
  /* lluvia pintada: cada pieza cae del cielo (del lado de quien la tira) y estalla donde pega */
  function lluviaSQ(objetivo, de, hits, o) { const nV = o.vuela, nB = o.boom;
    hits.forEach((tf, i) => { const cai = Math.min(tf, o.caida || .34);
      en(Math.max(0, tf - cai), () => { const B0 = an(objetivo), A0 = an(de), sg = A0.x < B0.x ? -1 : 1, off = (o.offs || [0, -.38, .38, -.2, .2])[i % 5] * B0.h, esc = (o.escs || [1.1, .8, .85, .7, .75])[i % 5];
        proyectil({ de: { x: B0.x + off + sg * B0.h * .7, y: B0.pie.y - B0.h * 2.3 }, a: () => { const B = an(objetivo); return { x: B.x + off, y: B.pecho.y + B.h * .15 }; }, dur: cai, look: o.look, curva: .03, lado: 1, estilo: { s: (LOOK[o.look].s || 140) * esc },
          alLlegar: p => { const B = an(objetivo); if (o.suelo) boom2(o.suelo, p.x, B.pie.y + B.h * .04, B.h * 1.6 * esc, { fps: 7, sinFrente: 1 }); boom2(nB, p.x, B.pie.y + B.h * .03, B.h * (o.wBoom || 1.3) * esc, { fps: 9 }); golpe(objetivo, p, o.c, esc * .9, o.resto); if (o.alPegar) o.alPegar(p, i); } }); }); }); }
  /* ARCOÍRIS · carga: círculo multicolor que crece, energía que se junta y destello de preparación al final */
  const ARCO = ['#FF5A6B', '#FFB13D', '#FFE14D', '#6FE38A', '#4FB3FF', '#9B7BFF', '#FF85E0'];
  function cargaArco(lado, dur) { if (!okSQ('arco_carga')) return false; const S = SQ.arco_carga;
    fx({ d: dur + .15, capa: 'piso', draw(e) { const A = an(lado), q = Math.min(1, e.t / dur), i = Math.min(S.n - 1, Math.floor(q * S.n)), w = A.h * (1 + .5 * q), a = e.t > dur ? 1 - (e.t - dur) / .15 : Math.min(1, e.t / .1); piezaSQ('arco_carga', i, A.x, A.pie.y + A.h * .04, w, { a }); } });
    fx({ d: dur, draw(e) { const A = an(lado), q = e.t / e.d, k = u(A.pecho.y); piezaSQ('arco_carga', Math.min(S.n - 1, Math.floor(q * S.n)), A.x, A.pie.y + A.h * .04, A.h * (1 + .5 * q), { a: .25 + .25 * q, add: true });
      if (Math.random() < .9) { const an2 = rnd(0, TAU), r = A.h * rnd(.6, 1.1); pa({ x: A.x + Math.cos(an2) * r, y: A.pecho.y + Math.sin(an2) * r * .6, s: rnd(3, 6) * k, c: ARCO[(Math.random() * 7) | 0], life: rnd(.35, .6), home: () => an(lado).mano, hk: 6 }); }
      const m = an(lado).mano; brillo(m.x, m.y, (20 + 50 * q) * k, ARCO[Math.floor(e.t * 10) % 7], .5 + .5 * q); } });
    en(Math.max(0, dur - .12), () => { const m = an(lado).mano, k = u(m.y); fx({ d: .3, draw(e) { const q = e.t / e.d; piezaSQ('arco_luz', 0, m.x, m.y, 260 * k * (.6 + q), { a: 1 - q, add: true, rot: q * .6 }); } }); chispas(m.x, m.y, '#FFFFFF', 16, 420); });
    return true; }
  /* ARCOÍRIS · chorro ancho y ondulante de la mano a la rival, con estrellas y mariposas; explosión multicolor con ondas */
  function arcoiris(de, a, t, pasa) { const S = SQ.arco_haz, t0 = Math.max(0, t - .2), dura = .55;
    en(t0, () => { const m0 = an(de).mano; salida(de, '#FFFFFF'); fx({ d: .25, draw(e) { const m = an(de).mano, q = e.t / e.d; piezaSQ('arco_luz', 0, m.x, m.y, 240 * u(m.y) * (1 + q * .4), { a: 1 - q, add: true }); } });
      fx({ d: .2 + dura, draw(e) { const A = an(de).mano, B0 = an(a), B = pasa && pasa() ? { x: B0.pecho.x + (B0.x > A.x ? 1 : -1) * B0.h * .5, y: B0.pecho.y - B0.h * .35 } : B0.pecho, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), crece = Math.min(1, e.t / .2), fin = e.t > .2 + dura - .18 ? Math.max(0, (.2 + dura - e.t) / .18) : 1, k = u(B.y);
        const ancho = B0.h * .95 * (1 + .12 * Math.sin(T * 34)) * (.35 + .65 * fin);
        g.save(); g.translate(A.x, A.y); const esp = Math.cos(ang) * Math.cos(S.ang) < 0; if (esp) { g.scale(-1, 1); g.rotate(Math.PI - S.ang - ang); } else g.rotate(ang - S.ang);
        const sx = L * crece / S.w; g.scale(1, 1); g.globalAlpha = fin;
        for (let j = 0; j < 2; j++) { g.save(); if (j) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = fin * .45; } const sy = ancho / S.h * (j ? 1.25 + .15 * Math.sin(T * 22) : 1);
          g.drawImage(I['seq/arco_haz'], 0, 0, S.w, S.h, -L * crece, -S.h * sy / 2, L * crece, S.h * sy); g.restore(); }
        g.restore(); if (crece >= 1 && fin > .3) { brillo(B.x, B.y, 90 * k, '#FFFFFF', .5 * fin); brillo(A.x, A.y, 60 * k, ARCO[Math.floor(T * 12) % 7], .6 * fin); }
        for (let j = 0; j < 3; j++) if (Math.random() < .7 * fin) { const q = Math.random() * crece, px = A.x + dx * q, py = A.y + dy * q + rnd(-1, 1) * ancho * .45; pa(Math.random() < .35 ? { rect: 1, x: px, y: py, vx: rnd(-60, 60) * k, vy: rnd(-90, -20) * k, s: rnd(3, 5) * k, c: ARCO[(Math.random() * 7) | 0], life: rnd(.5, .9), rot: rnd(0, TAU), vr: rnd(-12, 12), add: false } : { im: 'destello@' + ARCO[(Math.random() * 7) | 0], x: px, y: py, vx: rnd(-40, 40) * k, vy: rnd(-60, 10) * k, s: rnd(4, 8) * k, life: rnd(.3, .6), rot: rnd(0, TAU), vr: rnd(-6, 6) }); }
        if (crece < 1 || e.t > .2 + dura) return; } });
      en(.2, () => { if (pasa && pasa()) return; const B = an(a), p = B.pecho, k = u(p.y); boom2('arco_boom', B.x, B.pie.y + B.h * .03, B.h * 2, { fps: 7 }); golpe(a, p, '#FFFFFF', 1.6, 'confeti');
        ARCO.forEach((cc, i) => en(i * .05, () => onda(B.x, B.pie.y, B.h * (.7 + i * .22), cc, H.flat(a), .6))); for (let i = 0; i < 3; i++) en(i * .08, () => onda(p.x, p.y, B.h * (.6 + i * .3), ARCO[i * 2], 1, .45));
        H.temblor(18); H.pausa(.12); H.destello(.3, '#FFFFFF');
        if (okSQ('arco_extra')) fx({ d: .8, draw(e) { const Bb = an(a), q = e.t / e.d; piezaSQ('arco_extra', 1, Bb.pecho.x + (Bb.x > an(de).x ? 1 : -1) * Bb.h * .4 * q, Bb.pecho.y, Bb.h * (1.4 + q), { a: (1 - q) * .9, add: true, esp: Bb.x < an(de).x }); piezaSQ('arco_extra', 0, Bb.pecho.x, Bb.pecho.y - Bb.h * .2, Bb.h * (1 + .8 * q), { a: (1 - q) * .8, add: true, rot: q * 2.4 }); } });
        for (let i = 0; i < 26; i++) en(rnd(.1, .9), () => { const Bb = an(a); pa({ im: 'destello@' + ARCO[i % 7], x: Bb.x + rnd(-.7, .7) * Bb.h, y: Bb.pecho.y + rnd(-.6, .4) * Bb.h, vy: rnd(-40, -10) * k, s: rnd(4, 8) * k, life: rnd(.4, .8), rot: rnd(0, TAU), vr: rnd(-4, 4) }); }); }); }); }
  /* PRISIÓN DE CRISTAL: los cristales crecen del suelo, la encierran (adelante, translúcidos) y se rompen */
  function prisionSQ(objetivo, dur) { if (!okSQ('prision')) return false; const S = SQ.prision;
    fx({ d: dur, draw(e) { const B = an(objetivo), q = e.t, i = Math.min(S.n - 1, Math.floor(q / .07)), fin = e.d - e.t, a = fin < .25 ? fin / .25 : 1, w = B.h * 1.3;
      piezaSQ('prision', i, B.x, B.pie.y + B.h * .04, w, { a: a * .9, sy: 1 + .9 * Math.min(1, q / .28) }); if (q < .5) piezaSQ('prision', i, B.x, B.pie.y + B.h * .04, w, { a: (1 - q / .5) * .6, add: true, sy: 1 + .9 * Math.min(1, q / .28) }); } });
    en(dur - .22, () => { const B = an(objetivo), k = u(B.pecho.y); for (let i = 0; i < 16; i++) { const a = rnd(-Math.PI, 0), v = rnd(200, 420) * k; pa({ im: 'destello@#BFD8FF', x: B.x + rnd(-.4, .4) * B.h, y: B.pie.y - rnd(0, .8) * B.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900 * k, life: .7, s: rnd(4, 8) * k, rot: rnd(0, TAU), vr: rnd(-8, 8) }); } onda(B.x, B.pie.y, B.h, '#BFD8FF', H.flat(objetivo), .4); }); return true; }
  /* PLANTA CARNÍVORA pintada (la hoja mira a la izquierda: se espeja para que mire hacia adelante). edad = s desde que salió; muere 0–1 */
  function confetiCae(x, y, w, B) { const k = u(B.pecho.y); pa({ rect: 1, x: x + rnd(-.5, .5) * w, y, vx: rnd(-40, 40) * k, vy: rnd(60, 160) * k, g: 220 * k, drag: .8, life: rnd(.9, 1.4), s: rnd(3, 5) * k, c: ['#FF85B4', '#FFCB3D', '#6FE3C1', '#4FB3FF', '#B48BFF', '#FF8A5B'][(Math.random() * 6) | 0], rot: rnd(0, TAU), vr: rnd(-9, 9), add: false }); }
  /* g56c · rayito quebrado entre dos puntos (para cargas y buffs) */
  function chispazoArco(x1, y1, x2, y2, c, d, grosor) { const sem = Math.random() * 1e4; fx({ d: d || .18, draw(e) { const q = e.t / e.d, k = u(y1); let r = sem; const rr = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; }; const n = 7, pts = [];
      for (let i = 0; i <= n; i++) { const f = i / n, j = i && i < n ? (rr() - .5) * 26 * k : 0; pts.push([x1 + (x2 - x1) * f + j, y1 + (y2 - y1) * f + (rr() - .5) * 26 * k * (i && i < n ? 1 : 0)]); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q; g.lineJoin = 'round';
      for (const [wd, col] of [[(grosor || 5) * k, c], [(grosor || 5) * .4 * k, '#FFFFFF']]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.restore(); } }); }
  /* g56c · cuadros de «se forma» en quien lo tira (círculo de invocación de meteoros, llamas de brasas…) */
  function formaSQ(n, lado, dur, w, enMano) { const S = SQ[n]; if (!S || !okSQ(n)) return; fx({ d: dur + .15, capa: enMano ? 'frente' : 'piso', draw(e) { const A = an(lado), i = Math.min(S.n - 1, Math.floor(e.t / dur * S.n)), a = e.t > dur ? 1 - (e.t - dur) / .15 : Math.min(1, e.t / .06), ww = A.h * (w || 1.1);
      if (enMano) piezaSQ(n, i, A.mano.x, A.mano.y, ww, { a }); else piezaSQ(n, i, A.x, A.pie.y + A.h * .03, ww, { a }); } }); }
  /* g56c · SUPERNOVA · la esfera se carga sobre la mano: crece, chisporrotea con rayos, junta energía de colores, pulsa y tiembla al final */
  const SUPC = ['#FFE28A', '#FF8AD8', '#9BC8FF', '#B48BFF', '#FFB45A'];
  function cargaSuper(lado, dur, lleno) { if (!okSQ('super_forma')) return false; const S = SQ.super_forma, punto = () => { const A = an(lado), B = an(lado === 'yo' ? 'el' : 'yo'), d = B.x >= A.x ? 1 : -1; return { x: A.mano.x + d * A.h * .32, y: A.mano.y - A.h * .25 }; };
    fx({ d: dur + .1, draw(e) { const P = punto(), A = an(lado), q = lleno ? 1 : Math.min(1, e.t / dur), k = u(P.y), w = A.h * (.35 + .75 * q) * (1 + .06 * Math.sin(T * (8 + 14 * q))), i = q < 1 ? Math.min(S.n - 1, Math.floor(q * S.n)) : 2 + (Math.floor(T * 10) % 2);
      brillo(P.x, P.y, w * .9, SUPC[Math.floor(T * 6) % 5], .35 + .4 * q); piezaSQ('super_forma', i, P.x, P.y, w, { a: Math.min(1, e.t / .1), rot: T * .6 }); piezaSQ('super_forma', i, P.x, P.y, w * 1.08, { a: .18 + .2 * q, add: true, rot: -T * .9 });
      if (Math.random() < .5 + .5 * q) { const a2 = rnd(0, TAU), r = A.h * rnd(.7, 1.4); pa({ im: 'destello@' + SUPC[(Math.random() * 5) | 0], x: P.x + Math.cos(a2) * r, y: P.y + Math.sin(a2) * r, s: rnd(3, 6) * k, life: rnd(.35, .6), home: punto, hk: 5 + 4 * q, rot: rnd(0, TAU) }); }
      if (Math.random() < .08 + .25 * q) { const a2 = rnd(0, TAU), r = w * rnd(.5, .9); chispazoArco(P.x, P.y, P.x + Math.cos(a2) * r, P.y + Math.sin(a2) * r, SUPC[(Math.random() * 5) | 0], .14, 4 + 3 * q); }
      if (q > .75 && Math.random() < .2) H.temblor(2 + 4 * q); } });
    fx({ d: dur + .1, capa: 'piso', draw(e) { const A = an(lado), q = lleno ? 1 : Math.min(1, e.t / dur), r = A.h * (.5 + .45 * q), im = tinte('circulo', '#FFB45A', .5); if (!im) return; g.save(); g.translate(A.x, A.pie.y); g.scale(1, H.flat(lado)); g.rotate(T * (1 + 3 * q)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 + .35 * q; g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); } });
    const pulsos = Math.floor(dur / .5); for (let i = 1; i <= pulsos; i++) en(i * .5, () => { const P = punto(); onda(P.x, P.y, an(lado).h * (.6 + i * .08), SUPC[i % 5], 1, .45); const A = an(lado); onda(A.x, A.pie.y, A.h * (.7 + i * .06), '#FFB45A', H.flat(lado), .5); });
    if (!lleno) en(Math.max(0, dur - .12), () => { const P = punto(); luz(P.x, P.y, an(lado).h * 1.2, '#FFFFFF', .45); chispas(P.x, P.y, '#FFE28A', 24, 520, 1.2); H.temblor(8); });
    return true; }
  function superLanza(de, a, t, pasa) { const A0 = an(de), B0 = an(a), d0 = B0.x >= A0.x ? 1 : -1, P = { x: A0.mano.x + d0 * A0.h * .32, y: A0.mano.y - A0.h * .25 };
    salida(de, '#FFE28A', P); for (let i = 0; i < 6; i++) chispazoArco(P.x, P.y, P.x + rnd(-1, 1) * A0.h * .8, P.y + rnd(-1, 1) * A0.h * .6, SUPC[i % 5], .2, 5);
    return proyectil({ de: P, a: () => { const B = an(a); return pasa && pasa() ? { x: B.x + (B.x > P.x ? 1 : -1) * B.h * .8, y: B.pecho.y - B.h * .3 } : B.pecho; }, dur: t, look: 'superV', curva: .05, lado: 1,
      alLlegar: p => { const B = an(a); if (pasa && pasa()) return onda(p.x, p.y, B.h, '#FFE28A', 1, .4); const S = SQ.super_boom, w = B.h * 2.6, f = 8, d = S.n / f + .15;
        fx({ d, draw(e) { const i = Math.min(S.n - 1, Math.floor(e.t * f)), a2 = e.t > d - .25 ? Math.max(0, (d - e.t) / .25) : 1, sc = 1 + .15 * Math.min(1, e.t * 4); piezaSQ('super_boom', i, p.x, p.y, w * sc, { a: a2 }); if (i < 2) piezaSQ('super_boom', i, p.x, p.y, w * sc * 1.1, { a: .25 * a2, add: true }); } });
        golpe(a, p, '#FFB45A', 2.2, 'cristal'); SUPC.forEach((c, i) => en(i * .06, () => onda(p.x, p.y, B.h * (.8 + i * .35), c, 1, .55))); for (let i = 0; i < 8; i++) chispazoArco(p.x, p.y, p.x + rnd(-1.4, 1.4) * B.h, p.y + rnd(-1, .6) * B.h, SUPC[i % 5], .25, 5);
        luz(p.x, p.y, B.h * 2, '#FFE9C0', .5); H.temblor(20); H.pausa(.14); H.destello(.3, '#FFF6D0'); quemadura(a); } }); }
  function plantaSQ(gg, x, y, h, t, ataca, edad, muere) { if (!okSQ('planta')) return false; const S = SQ.planta, w = h * S.w / S.h * 1.12; let i;
    const V = [[9, 10, 11, 12, 13], [24, 24, 14, 15, 14], [20, 21, 20, 22, 23]], vr = V[(plantaSQ.var | 0) % 3];
    if (muere > 0) i = 16 + Math.min(3, Math.floor(muere * 4)); else if (edad != null && edad < .75) i = Math.min(4, Math.floor(edad / .75 * 5)); else if (ataca > 0) i = vr[Math.min(4, Math.floor(ataca * 5))]; else i = 5 + Math.floor(t * 5) % 4;
    piezaSQ('planta', i, x, y + h * .02, w, { ctx: gg, esp: 1, a: muere > .75 ? (1 - muere) * 4 : 1 }); return true; }
  function paso(dt) { T += dt; for (let i = AG.length - 1; i >= 0; i--) if (AG[i].at <= T) { const a = AG[i]; AG.splice(i, 1); try { a.fn(); } catch (e) {} } for (const e of FX) e.t += dt; pasoP(dt); }
  function dibujar(ctx, capa) { if (!H) return; g = ctx; for (const e of FX) if (e.capa === capa) { try { e.draw(e); } catch (err) {} } if (capa === 'frente') try { frenteSQ(); } catch (err) {} dibP(capa); if (capa === 'frente') FX = FX.filter(e => e.t < e.d); }
  function activo() { return FX.length > 0 || P.length > 0 || AG.length > 0; }
  /* g97 · piezas internas para efectos que viven en su propio archivo (vfx/cometa.js) */
  const _k = { fx, pa, brillo, en, ctx: () => g, host: () => H, u, ok, chispas, humo, onda, luz };
  return { _k, imgSQ, restoSQ, chispazoArco, formaSQ, cargaSuper, superLanza, plantaSQ, confetiCae, pedirSQ, piezaSQ, golpe, encimaSQ, boom2, lluviaSQ, cargaArco, arcoiris, prisionSQ, okSQ, lanzaSQ, boomSQ, granizoSQ, tormentaSQ, meteoroSQ, explotaSQ, chispazo, explosion, cuchilla, punio, muro, dibMuro, dibPlanta, dibTorreta, invocacion, sobre, nova, vortice, chasquear, romper, esponja, parpadeo, urraca, reventar, an: l => H.an(l), conectar, precargar, listo, limpiar, paso, dibujar, activo, en, carga, salida, proyectil, impacto, quemadura, lluvia, rayo, haz, suelo, burbuja, cura, choque, onda, luz, chispas, humo, objeto, campana, girasol, arbol, raices, ok, texto, nube, hongo, notas, tela, luna, fenix, drenar, confeti, espejo, clones, aurora, escarcha, LOOK };
})();
