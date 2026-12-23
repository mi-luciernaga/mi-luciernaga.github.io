/* =====================================================================
   EFECTOS DEL DUELO (g143)
   - three.quarks 0.16 (MIT, vendor/quarks) para las ráfagas con firma: chispas estiradas,
     destellos, ondas en el piso, fuego, humo, escombros y quemaduras.
   - Atlas vfx/atlas.webp: 16 texturas del Particle Pack de Kenney (CC0), blancas con alfa,
     se tiñen con el color de cada clase.
   - Estelas de golpe como cinta (no puntos): cada arma deja un arco que se desvanece.
   - Rayos como cinta con textura de relámpago que mira a la cámara.
   Todo con piscinas: nada se crea en plena pelea, solo se reutiliza.
   ===================================================================== */
import * as THREE from 'three';
import { LightningStrike } from 'three/addons/geometries/LightningStrike.js';
import CSM from '../vendor/csm/three-custom-shader-material.es.js';
import { growFrost } from './fx/escarcha.mjs';   /* g163 · escarcha ramificada de MengTo (MIT) */   /* g163 · THREE-CustomShaderMaterial 6.4 (MIT) */   /* g161 · rayos reales (three.js r150, MIT) */
import { BatchedRenderer, ParticleSystem, RenderMode, ConstantValue, IntervalValue, ConstantColor, Vector4, Vector3 as QV3,
  SphereEmitter, ConeEmitter, PointEmitter, CircleEmitter, ColorOverLife, SizeOverLife, SpeedOverLife, ApplyForce, RotationOverLife, Gradient, PiecewiseBezier, Bezier, FrameOverLife,
  ParticleMeshStandardMaterial, RandomQuatGenerator, Rotation3DOverLife, AxisAngleGenerator, EmitSubParticleSystem, SubParticleEmitMode } from 'three.quarks';

/* casillas del atlas (4×4) */
export const T = { traza: 0, estrella: 1, nucleo: 2, brillo: 3, aro: 4, humo: 5, humo2: 6, llama: 7, fuego: 8, magia: 9, giro: 10, quemado: 11, tierra: 12, corte: 13, rayo: 14, runa: 15 };
let sc = null, BR = null, TEX = null, M_ADD = null, M_NOR = null, M_SUELO = null, CAM = null, CAL = null, M_FLIP_ADD = null, M_FLIP_NOR = null;
const PISC = {};

const iv = v => Array.isArray(v) ? new IntervalValue(v[0], v[1]) : new ConstantValue(v);
const curva = (a, b, c, d) => new PiecewiseBezier([[new Bezier(a, b, c, d), 0]]);
const grad = alfa => new Gradient([[new QV3(1, 1, 1), 0], [new QV3(1, 1, 1), 1]], alfa);
const FADE = grad([[1, 0], [1, .45], [.55, .7], [0, 1]]), FADE_IN = grad([[0, 0], [1, .1], [.8, .5], [0, 1]]), RAPIDO = grad([[1, 0], [1, .25], [.35, .6], [0, 1]]);
const EXPLOTA = (a, b) => curva(a, b * .95, b, b * 1.02);   /* easeOutExpo aproximado: llega casi al final en el primer tramo y retiene */

/* g165 · CAL = fila de la tabla CALIDAD (duelo/calidad.js); la pasa duelo.js y la cambia la calidad adaptativa */
export function calidad(q) { CAL = q; for (const L of Object.values(ENJ)) if (Array.isArray(L)) for (const { ps } of L) for (const b of ps.behaviors) if (b.type === 'EmitSubParticleSystem') b.emitProbability = CAL.sub; }
export function iniciar(escena, camara, q) {
  sc = escena; CAM = camara; CAL = q;
  TEX = new THREE.TextureLoader().load(new URL('vfx/atlas.webp', import.meta.url).href); TEX.generateMipmaps = true; TEX.minFilter = THREE.LinearMipmapLinearFilter;
  M_ADD = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  M_NOR = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide });
  /* g163 · atlas de flipbooks CC0 (16×12, en luminancia para teñir por elemento; sin mipmaps para que los cuadros no se mezclen) */
  { const ft = new THREE.TextureLoader().load(CAL.flip === 'movil' ? 'vfx/flip_movil.webp?v=g163' : 'vfx/flip.webp?v=g163'); ft.generateMipmaps = false; ft.minFilter = THREE.LinearFilter; ft.colorSpace = THREE.SRGBColorSpace;
    M_FLIP_ADD = new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    M_FLIP_NOR = new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }); }
  M_SUELO = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  BR = new BatchedRenderer(); BR.renderOrder = 6; sc.add(BR);
  const k = CAL.part, n = x => Math.max(1, Math.round(x * k));
  /* --- recetas: cada una es un sistema de partículas de una sola ráfaga --- */
  receta('chispas', 6, { tile: T.traza, n: n(16), vida: [.18, .34], vel: [8, 17], tam: [.5, .85], forma: () => new ConeEmitter({ radius: .05, angle: .75 }), estira: .08, beh: () => [new SpeedOverLife(curva(1, .5, .2, 0)), new ColorOverLife(RAPIDO)] });
  receta('destello', 6, { tile: T.estrella, n: 1, vida: .18, vel: 0, tam: [1.6, 2.2], rot: [0, 1.6], beh: () => [new SizeOverLife(curva(.3, 1.25, 1.05, .15)), new ColorOverLife(RAPIDO), new RotationOverLife(iv([-1.5, 1.5]))] });
  receta('nucleo', 8, { tile: T.brillo, n: 1, vida: .2, vel: 0, tam: 1.6, beh: () => [new SizeOverLife(curva(.3, 1.15, 1, .5)), new ColorOverLife(RAPIDO)] });
  receta('aro', 8, { tile: T.aro, n: 1, vida: .36, vel: 0, tam: 1, modo: RenderMode.HorizontalBillBoard, beh: () => [new SizeOverLife(EXPLOTA(.2, 2.4)), new ColorOverLife(FADE)] });
  receta('aroV', 6, { tile: T.aro, n: 1, vida: .26, vel: 0, tam: 1, beh: () => [new SizeOverLife(EXPLOTA(.25, 1.9)), new ColorOverLife(RAPIDO)] });
  receta('sombra', 6, { tile: T.brillo, n: 1, vida: .7, vel: 0, tam: 1, add: false, suelo: 1, modo: RenderMode.HorizontalBillBoard, beh: () => [new SizeOverLife(EXPLOTA(.5, 1.3)), new ColorOverLife(grad([[.0, 0], [.75, .12], [.6, .5], [0, 1]]))] });   /* capa de contraste en el piso */
  receta('polvo', 5, { tile: T.humo, n: n(7), vida: [.5, .9], vel: [1, 3], tam: [.5, .9], add: false, forma: () => new CircleEmitter({ radius: .3, thickness: 1 }), modo: RenderMode.BillBoard, beh: () => [new SizeOverLife(curva(.6, 1.2, 1.6, 1.8)), new SpeedOverLife(curva(1, .4, .1, 0)), new ColorOverLife(FADE_IN), new RotationOverLife(iv([-1, 1]))] });
  receta('fuego', 4, { tile: [T.llama, T.fuego], n: n(16), vida: [.4, .75], vel: [2, 6], tam: [.9, 1.8], forma: () => new SphereEmitter({ radius: .35 }), beh: () => [new SizeOverLife(curva(.5, 1.3, 1.4, .8)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(4)), new ColorOverLife(new Gradient([[new QV3(1, .9, .6), 0], [new QV3(1, .42, .06), .3], [new QV3(.45, .05, 0), 1]], [[1, 0], [.85, .45], [0, 1]])), new RotationOverLife(iv([-2, 2]))] });
  receta('llama', 24, { tile: [T.llama, T.fuego], n: 3, vida: [.4, .7], vel: [.6, 1.6], tam: [.5, .95], forma: () => new SphereEmitter({ radius: .25 }), beh: () => [new SizeOverLife(curva(.6, 1.1, 1, .4)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(3)), new ColorOverLife(new Gradient([[new QV3(1, .9, .6), 0], [new QV3(1, .42, .06), .35], [new QV3(.45, .05, 0), 1]], [[1, 0], [.8, .5], [0, 1]])), new RotationOverLife(iv([-2, 2]))] });
  receta('remolino', 16, { tile: [T.giro, T.giro], n: 2, vida: [.3, .5], vel: [.5, 1.5], tam: [1.2, 2.2], forma: () => new SphereEmitter({ radius: .3 }), beh: () => [new SizeOverLife(curva(.6, 1.1, 1.3, 1.4)), new RotationOverLife(iv([8, 12])), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(6)), new ColorOverLife(FADE_IN)] });
  receta('chispasArr', 8, { tile: T.traza, n: n(10), vida: [.2, .4], vel: [4, 9], tam: [.35, .6], forma: () => new SphereEmitter({ radius: .15 }), estira: .07, beh: () => [new SpeedOverLife(curva(1, .5, .2, 0)), new ApplyForce(new QV3(0, -1, 0), new ConstantValue(8)), new ColorOverLife(RAPIDO)] });
  receta('humo', 4, { tile: [T.humo, T.humo2], n: n(9), vida: [.5, .95], vel: [.8, 2.2], tam: [.85, 1.5], add: false, forma: () => new SphereEmitter({ radius: .5 }), beh: () => [new SizeOverLife(curva(.6, 1.3, 1.8, 2.1)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(1.2)), new SpeedOverLife(curva(1, .5, .2, .1)), new ColorOverLife(FADE_IN), new RotationOverLife(iv([-.6, .6]))] });
  receta('tierra', 4, { tile: T.tierra, n: n(10), vida: [.5, .8], vel: [4, 8], tam: [.25, .5], add: false, forma: () => new ConeEmitter({ radius: .4, angle: .9 }), beh: () => [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(18)), new ColorOverLife(FADE), new RotationOverLife(iv([-6, 6]))] });
  /* g163 · impacto en 3 capas con flipbook: núcleo (puff), estrías y chispas (explosión), anillo de choque y humo oscuro */
  receta('fPuff', n(12), { flip: [66, 120], n: 1, vida: .42, vel: 0, tam: [1.5, 1.9], rot: [0, 6.283] });
  receta('fEstria', n(8), { flip: [18, 58], n: 1, vida: .5, vel: 0, tam: [2, 2.6], rot: [0, 6.283] });
  receta('fAnillo', n(5), { flip: [146, 186], n: 1, vida: .4, vel: 0, tam: [2.6, 3.2], rot: [0, 6.283], modo: RenderMode.HorizontalBillBoard });
  receta('fHumo', n(8), { flip: [96, 127], n: n(3), vida: [.45, .75], vel: [.4, 1.2], tam: [1.3, 2], add: false, rot: [0, 6.283], forma: () => new SphereEmitter({ radius: .4, thickness: 1 }), beh: () => [new ApplyForce(new QV3(0, 1, 0), new ConstantValue(.8)), new SizeOverLife(new PiecewiseBezier([[new Bezier(.7, 1, 1.2, 1.35), 0]]))] });
  receta('quemado', 6, { tile: T.quemado, n: 1, vida: 3.2, vel: 0, tam: 1, add: false, suelo: 1, modo: RenderMode.HorizontalBillBoard, beh: () => [new ColorOverLife(grad([[.85, 0], [.85, .6], [0, 1]]))] });
  receta('magia', 5, { tile: T.magia, n: n(8), vida: [.3, .55], vel: [1.5, 4], tam: [.4, .8], forma: () => new SphereEmitter({ radius: .3 }), beh: () => [new SizeOverLife(curva(1, .8, .4, 0)), new ColorOverLife(FADE), new RotationOverLife(iv([-3, 3]))] });
  receta('runa', 4, { tile: T.runa, n: 1, vida: .5, vel: 0, tam: 2.2, beh: () => [new SizeOverLife(EXPLOTA(.3, 1.3)), new ColorOverLife(FADE), new RotationOverLife(new ConstantValue(2.5))] });
  receta('corte', 6, { tile: T.corte, n: 1, vida: .2, vel: 0, tam: 2.4, beh: () => [new SizeOverLife(curva(.7, 1.1, 1.2, 1.25)), new ColorOverLife(RAPIDO)] });
}

function receta(nombre, cuantos, o) {
  PISC[nombre] = [];
  for (let i = 0; i < cuantos; i++) {
    const tiles = Array.isArray(o.tile) ? o.tile : [o.tile];
    const ps = new ParticleSystem({
      duration: 1, looping: false, autoDestroy: false, worldSpace: true,
      startLife: iv(o.vida), startSpeed: iv(o.vel), startSize: iv(o.tam), startRotation: iv(o.rot || [0, 6.283]),
      startColor: new ConstantColor(new Vector4(1, 1, 1, 1)), emissionOverTime: new ConstantValue(0),
      emissionBursts: [{ time: 0, count: new ConstantValue(o.n), cycle: 1, interval: .01, probability: 1 }],
      shape: o.forma ? o.forma() : new PointEmitter(), material: o.flip ? (o.add === false ? M_FLIP_NOR : M_FLIP_ADD) : o.suelo ? M_SUELO : o.add === false ? M_NOR : M_ADD,
      renderMode: o.estira ? RenderMode.StretchedBillBoard : (o.modo ?? RenderMode.BillBoard),
      rendererEmitterSettings: o.estira ? { speedFactor: o.estira, lengthFactor: 1 } : {},
      uTileCount: o.flip ? 16 : 4, vTileCount: o.flip ? 12 : 4, startTileIndex: o.flip ? new ConstantValue(o.flip[0]) : tiles.length > 1 ? new IntervalValue(tiles[0], tiles[tiles.length - 1] + .99) : new ConstantValue(tiles[0]),
      behaviors: (o.beh ? o.beh() : []).concat(o.flip ? [new FrameOverLife(new PiecewiseBezier([[new Bezier(o.flip[0], o.flip[0] + (o.flip[1] - o.flip[0]) / 3, o.flip[0] + 2 * (o.flip[1] - o.flip[0]) / 3, o.flip[1]), 0]]))] : []), renderOrder: o.suelo ? 1 : o.add === false ? 5 : 6,
    });
    ps.emitter.name = 'vfx-' + nombre; sc.add(ps.emitter); BR.addSystem(ps); ps.pause();
    PISC[nombre].push({ ps, t: -1e9 });
  }
}

let reloj = 0;
const _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();
/* dispara una receta en p, teñida de color c, apuntando a dir (opcional), con escala de tamaño */
const NUC = new Set(['fPuff', 'fEstria', 'destello']);
const UNICO = { destello: 0, fPuff: 0, sombra: 0, chispas: 0, chispasArr: 0, humoN: 0 }; for (const k in UNICO) UNICO[k] = { t: -9, x: 0, y: 0, z: 0 };   /* g181 · varias funciones pedían la misma capa para el mismo golpe: sale una sola (menos de 0,1 s y 0,8 m; el humo oscuro, 0,3 s y 1,6 m) */
export function sale(nombre, p, c = 0xffffff, o = {}) {
  if (nombre === 'aro' && ONDAS.length) return onda(p, c, 1.2 * (o.esc || 1), .42);   /* g168 · el aro plano pasa a ser el aro de fuego */
  if (nombre === 'nucleo') nombre = 'fPuff';   /* g170 · el núcleo hierve (flipbook), no es un disco liso */
  const L = PISC[nombre]; if (!L) return; let s = L[0]; let humo = 1; if (nombre === 'humo' || nombre === 'fHumo') { _c.set(c); if (_c.r + _c.g + _c.b < .3) humo = .4; }   /* g168 · humo negro más liviano */
  const un = UNICO[humo < 1 ? 'humoN' : nombre]; if (un) { const hu = humo < 1, dt = reloj - un.t; if (dt >= 0 && dt < (hu ? .3 : .1) && Math.hypot(p.x - un.x, p.y - un.y, p.z - un.z) < (hu ? 1.6 : .8)) return; un.t = reloj; un.x = p.x; un.y = p.y; un.z = p.z; }
  for (const x of L) if (x.t < s.t) s = x;
  s.t = reloj; const ps = s.ps; ps.emitter.position.set(p.x, NUC.has(nombre) ? Math.max(p.y, (nombre === 'fEstria' ? 1 : .8) * (o.esc || 1)) : p.y, p.z);   /* g171 · más alto cuanto más grande: el piso ya no le corta una línea recta */
  if (o.dir) { _q.setFromUnitVectors(_z, o.dir.clone().normalize()); ps.emitter.quaternion.copy(_q); } else if (o.arriba) ps.emitter.quaternion.setFromUnitVectors(_z, _up); else ps.emitter.quaternion.identity();
  ps.emitter.scale.setScalar((o.esc || 1) * (humo < 1 ? .85 : NUC.has(nombre) ? .8 : 1)); ps.emitter.updateMatrixWorld(true);
  _c.set(c); let b = o.brillo ?? 1.6; if (NUC.has(nombre)) { _c.copy(saturado(c)); b = Math.min(b, 1.4) * .5; }   /* g181 · el núcleo conserva su color: sumado al bloom se iba a blanco y tapaba a la rival */ else if (nombre.startsWith('chispas')) { _c.lerp(saturado(c), .8); b = Math.min(b, 2) * .7; }   /* g172 · chispas del color de la clase */ else if (nombre === 'polvo') b *= .55;   /* g170 · sin blanco quemado */ ps.startColor = new ConstantColor(new Vector4(_c.r * b, _c.g * b, _c.b * b, (o.alfa ?? 1) * humo));
  if (o.tam) ps.startSize = iv(o.tam);
  ps.restart(); ps.play();
}

/* ---------- combinaciones listas para el juego ---------- */
export function impacto(p, dir, c, fuerte) {
  sale('chispas', p, c, { dir, esc: fuerte ? 1.25 : 1, brillo: 2 });
  sale('destello', p, c, { esc: fuerte ? .95 : .6, brillo: 1.2 });   /* g172 · del color del golpe, no blanco */
  sale('nucleo', p, c, { esc: fuerte ? 1.2 : .8 });
  if (fuerte) { sale('chispasArr', p, c, { esc: 1.1, brillo: 2.2 }); sale('polvo', V(p.x, .1, p.z), 0xd8d0c0, { arriba: 1, alfa: .55, brillo: 1 }); sale('sombra', V(p.x, .06, p.z), 0x000000, { esc: 1.6, alfa: .7, brillo: 1 }); luz(p, c, 3.5, .16); }
}
export function parada(p) { sale('runa', p, 0xbff4ff, { brillo: 2 }); sale('chispas', p, 0xdffaff, { esc: 1.3, brillo: 2.2 }); sale('destello', p, 0xffffff, { esc: 1.5 }); sale('aro', V(p.x, .06, p.z), 0xbff4ff, { esc: 1.4 }); }
export function explosion(p, c = 0xff7a2a, r = 2.4) {
  const s = V(p.x, .05, p.z);
  sale('fuego', V(p.x, .5, p.z), 0xffffff, { esc: r / 2.4, brillo: 1.25 }); sale('humo', V(p.x, .9, p.z), 0x3a3430, { esc: r / 2.4, alfa: .8, brillo: 1 });
  sale('tierra', s, 0x8a7458, { arriba: 1, brillo: 1 }); sale('aro', s, c, { esc: r * .9, brillo: 1.6 }); sale('quemado', s, 0x140a06, { esc: r * 1.15, brillo: 1, alfa: .9 });
  sale('destello', V(p.x, .8, p.z), c, { esc: r * .4, brillo: 1.3 }); sale('fPuff', V(p.x, .6, p.z), c, { esc: r * .42, brillo: 1.2 }); sale('chispasArr', V(p.x, .6, p.z), c, { esc: r * .6, brillo: 2.4 });
  luz(V(p.x, .9, p.z), c, 4 + r * 1.5, .25); marca(p, 'grieta', r * 1.15, c, 5.5); escombros(p, Math.round(3 + r * 1.5), .7 + r * .15, .9);   /* g152 */
}
/* g170 · humo del fuego real (MengTo): menos cantidad, más chico y con menos de la mitad de vida, para que no tape pilares */
export function acotarHumo(fx) { for (const k of ['flame', 'flameArc']) { const f0 = fx[k]; fx[k] = (o = {}) => f0({ ...o, smoke: (o.smoke || 0) * .55, smokeLife: (o.smokeLife || 1) * .4, smokeSize: (o.smokeSize || 1) * .75 }); } }
export function llama(p) { sale('llama', p, 0xffffff, { brillo: 1.2 }); }
export function magia(p, c, esc = 1) { sale('magia', p, c, { esc }); }
export function polvo(p, esc = 1) { sale('polvo', V(p.x, .08, p.z), 0xd8d0c0, { arriba: 1, esc, alfa: .5, brillo: 1 }); }
export function quemado(p, esc = 1) { sale('quemado', V(p.x, .05, p.z), 0x140a06, { esc, alfa: .85, brillo: 1 }); }
export function aro(p, c, esc = 1) { sale('aro', V(p.x, .06, p.z), c, { esc }); }
export function corte(p, dir, c) { sale('corte', p, c, { brillo: 2 }); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- estelas de cinta (espadas, puños, embestidas) ---------- */
const CINTAS = [];
const TEX_CINTA = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.05)'); gr.addColorStop(.74, 'rgba(255,255,255,.35)'); gr.addColorStop(.84, 'rgba(255,255,255,1)'); gr.addColorStop(.92, 'rgba(255,255,255,1)');   /* g178 · hilo fino con cola tenue (antes franja de vidrio) */ gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export class Cinta {
  constructor(c, n = 14, vida = .16) {
    this.n = n; this.vida = vida; this.pts = []; this.c = new THREE.Color(c);
    const g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 2 * 3); this.col = new Float32Array(n * 2 * 4);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(n * 2 * 2), idx = []; for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TEX_CINTA, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; sc.add(this.m); CINTAS.push(this);
  }
  color(c) { this.c.set(c); }
  agrega(base, punta) { this.pts.unshift({ b: base.clone(), p: punta.clone(), t: 0 }); if (this.pts.length > this.n) this.pts.length = this.n; }
  actualizar(dt) {
    for (const q of this.pts) q.t += dt; while (this.pts.length && this.pts[this.pts.length - 1].t > this.vida) this.pts.pop();
    const k = this.pts.length; this.m.visible = k > 1; if (k < 2) return;
    for (let i = 0; i < this.n; i++) { const q = this.pts[Math.min(i, k - 1)], a = i < k ? Math.max(0, 1 - q.t / this.vida) * (1 - i / k) : 0;
      this.pos.set([q.b.x, q.b.y, q.b.z, q.p.x, q.p.y, q.p.z], i * 6);
      this.col.set([this.c.r * 1.1, this.c.g * 1.1, this.c.b * 1.1, a * .25, this.c.r * 1.6, this.c.g * 1.6, this.c.b * 1.6, a * .9], i * 8); }
    const g = this.m.geometry; g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
  }
}

/* ---------- rayos: cinta con textura de relámpago que mira a la cámara ---------- */
const RAYOS = []; let G_RAYO = null;
/* g161 · RAYO REAL: LightningStrike de three.js (rama, subrayos y parpadeo). El rayo plano de antes queda detrás, tenue, como brillo. */
const RAYOS3 = []; let RAYO_T = 0;
function rayosIni() { const N = CAL.rayos; for (let i = 0; i < N; i++) { const P = { sourceOffset: new THREE.Vector3(), destOffset: new THREE.Vector3(0, 1, 0), radius0: .06, radius1: .03, minRadius: 2.5, maxIterations: CAL.rayoIt, isEternal: true, timeScale: .9, propagationTimeFactor: .05, vanishingTimeFactor: .95, subrayPeriod: 2.5, subrayDutyCycle: .6, maxSubrayRecursion: 3, ramification: 6, recursionProbability: .55, roughness: .85, straightness: .62 };
    const g = new LightningStrike(P), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 9; sc.add(m); RAYOS3.push({ m, g, P, libre: true, t: 0, vida: .2 }); } }
function rayo3d(a, b, c, ancho, vida) { if (!RAYOS3.length) rayosIni(); let o = RAYOS3.find(x => x.libre); if (!o) { o = RAYOS3[0]; for (const x of RAYOS3) if (x.t > o.t) o = x; } o.libre = false; o.t = 0; o.vida = Math.max(.16, vida * 1.3); o.P.sourceOffset.copy(a); o.P.destOffset.copy(b); o.P.radius0 = .045 * ancho; o.P.radius1 = .025 * ancho; o.m.material.color.set(c).multiplyScalar(1.05); o.m.visible = true; }
function rayos3Paso(dt) { RAYO_T += dt; for (const o of RAYOS3) { if (o.libre) continue; o.t += dt; const k = o.t / o.vida; if (k >= 1) { o.libre = true; o.m.visible = false; continue; } o.g.update(RAYO_T); o.m.material.opacity = (k < .1 ? 1 : 1 - (k - .1) / .9) * (.75 + .25 * Math.sin(RAYO_T * 90)); } }
export function rayo(a, b, c = 0xbfe8ff, ancho = 1.2, vida = .18) { rayo3d(a, b, c, ancho, vida); rayoPlano(a, b, c, ancho * .7, vida, .35); }
function rayoPlano(a, b, c = 0xbfe8ff, ancho = 1.2, vida = .18, br = 1) {
  if (!G_RAYO) { G_RAYO = new THREE.PlaneGeometry(1, 1); const uv = G_RAYO.attributes.uv; const t = T.rayo, u0 = (t % 4) / 4, v0 = 1 - (Math.floor(t / 4) + 1) / 4;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .25, v0 + uv.getY(i) * .25); }
  const m = new THREE.Mesh(G_RAYO, new THREE.MeshBasicMaterial({ map: TEX, color: new THREE.Color(c).multiplyScalar(2.2 * br), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.renderOrder = 8; sc.add(m); RAYOS.push({ m, a: a.clone(), b: b.clone(), t: 0, vida, ancho });
}
const _d = new THREE.Vector3(), _v = new THREE.Vector3(), _x = new THREE.Vector3(), _m = new THREE.Matrix4();
function rayos(dt) {
  for (let i = RAYOS.length - 1; i >= 0; i--) { const r = RAYOS[i]; r.t += dt; const k = r.t / r.vida;
    if (k >= 1) { sc.remove(r.m); r.m.material.dispose(); RAYOS.splice(i, 1); continue; }
    _d.subVectors(r.b, r.a); const L = _d.length(); _d.normalize(); _v.subVectors(CAM.position, r.a).normalize(); _x.crossVectors(_d, _v).normalize(); const zz = new THREE.Vector3().crossVectors(_x, _d);
    _m.makeBasis(_x, _d, zz); r.m.quaternion.setFromRotationMatrix(_m); r.m.position.copy(r.a).addScaledVector(_d, L / 2); r.m.scale.set(r.ancho * (1 + Math.random() * .3), L, 1);
    r.m.material.opacity = (1 - k) * (Math.random() < .25 ? .5 : 1); }
}

/* =====================================================================
   g148 · VFX PREMIUM: capas (núcleo HDR + energía de color + contraste), ondas y cortes con shader
   (textura de Kenney que gira + disolución por ruido con smoothstep), telegrafía que se carga hacia el borde,
   luces de impacto de vida corta (piscina fija: no se recompila nada) y aura de cuerpo con shader.
   ===================================================================== */
const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.6+n2(p*2.3)*.3+n2(p*5.1)*.1;}`;
const tileUV = t => new THREE.Vector4((t % 4) / 4, 1 - (Math.floor(t / 4) + 1) / 4, .25, .25);
function matOnda(tile, modo) {   /* modo 0 = anillo de piso, 1 = corte en arco, 2 = telegrafía, 3 = aura vertical */
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: modo !== 3 ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { mapa: { value: TEX }, uT: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uB: { value: 2 }, uTile: { value: tileUV(tile) }, uTile2: { value: tileUV(T.runa) }, uTiempo: { value: 0 }, uArco: { value: 1.2 }, uFino: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D mapa; uniform float uT, uB, uTiempo, uArco, uFino; uniform vec3 uC; uniform vec4 uTile, uTile2; varying vec2 vUv; ${RUIDO}
      vec4 tile(vec4 t, vec2 q){ return texture2D(mapa, t.xy + fract(q) * t.zw); }
      void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float e = 1. - pow(1. - clamp(uT, 0., 1.), 4.);   /* easeOut */
        float ru = fbm(vec2(a * 2.2 + uTiempo * .7, r * 3. - uTiempo * 1.5));
        ${modo === 0 ? `if (r > 1.) discard; float re = mix(.15, 1., e) / 1.15;   /* g168 · piso del aro de fuego: borde ardiente irregular + interior oscuro (contraste, sin halo) */
          float n = fbm(vec2(cos(a), sin(a)) * 5. + vec2(uTiempo * 1.3, r * 6. - uTiempo * 2.)); float fin = 1. - smoothstep(.55, 1., uT);
          float bor = 1. - smoothstep(.015, .05 + .09 * n, abs(r - re + (n - .5) * .07)); float osc = (1. - smoothstep(re - .3, re, r)) * .48 * fin;
          float al = max(bor * fin, osc); gl_FragColor = vec4(mix(uC * .05, uC * 1.25, bor), al);` : ''}
        ${modo === 1 ? `float ang = abs(a - 1.5708); float arco = 1. - smoothstep(uArco * .45, uArco, ang);   /* g169 · las puntas se afinan (antes se cortaban de golpe) y el ruido no usa la textura, que dejaba una línea en el empalme */
          float fino = mix(.9, .62, arco); float bor = smoothstep(fino, fino + .1, r) * (1. - smoothstep(.93, .98, r)); float tx = fbm(vec2(a * 6. - uTiempo * 9., r * 7.));
          float cab = smoothstep(-uArco + uT * uArco * 2.6 - .5, -uArco + uT * uArco * 2.6, (a - 1.5708)); float dis = smoothstep(uT - .1, uT + .15, ru);
          float filo = smoothstep(.8, .87, r); float al = smoothstep(0., .3, arco) * bor * cab * (.45 + .55 * max(tx, filo)) * dis * clamp(uB * 2., 0., 1.); vec3 col = uC * mix(.45, 1.2, filo);
          if (uFino > .5) { float d = a - 1.5708, luz = 0., hal = 0.;   /* g175 · filos: tres rayitos finos y quebrados que barren el arco, sin cuerpo */
            for (int i = 0; i < 3; i++) { float fi = float(i), q = (n2(vec2(d * 9. + fi * 17., floor(uTiempo * 24.) + fi)) - .5) * .11; float dl = abs(r - (.88 - .15 * fi) - q), ar = 1. - smoothstep(uArco * (.35 - .06 * fi), uArco * (1. - .16 * fi), ang);
              luz = max(luz, (1. - smoothstep(.007, .012 + .012 * ar, dl)) * smoothstep(0., .2, ar)); hal = max(hal, exp(-dl * 26.) * ar * .4); }
            float vida = cab * (1. - smoothstep(.55, 1., uT)); al = max(luz, hal) * vida; col = mix(uC * .9, mix(uC, vec3(1.), .55) * 1.25, luz); }
          gl_FragColor = vec4(col, al);` : ''}
        ${modo === 2 ? `if (r > 1.) discard;   /* g169 · área con contorno: línea oscura por fuera, borde grueso del color e interior oscuro con textura (no un disco liso) */
          float ext = smoothstep(.91, .925, r) * (1. - smoothstep(.985, 1., r)); float rim = smoothstep(.935, .945, r) * (1. - smoothstep(.96, .97, r));   /* g181 · aviso discreto: trazo fino, sin vetas y casi sin relleno; nunca compite con el golpe */
          float dentro = 1. - smoothstep(.87, .89, r), carga = 1. - smoothstep(uT - .02, uT, r); float frente = smoothstep(uT - .06, uT - .04, r) * (1. - smoothstep(uT - .01, uT, r)) * dentro;
          float rn = tile(uTile2, vec2(cos(uTiempo) * p.x - sin(uTiempo) * p.y, sin(uTiempo) * p.x + cos(uTiempo) * p.y) * .5 + .5).a * .18 * (1. - r);
          float luz = max(max(rim, frente * .5), rn); float al = max(max(ext * .55, rim), max(luz * .9, dentro * (.08 + .1 * carga))); if (uB > 1.2) al = max(max(ext * .85, rim), dentro * (.24 + .2 * carga));   /* zona que se queda (Santuario): borde firme e interior oscuro */
          gl_FragColor = vec4(mix(uC * .08, uC, luz), (uB < .99 ? rim * uB : al) * (.9 + .1 * sin(uTiempo * 12.)));` : ''}
        ${modo === 3 ? `float lado = 1. - smoothstep(.65, 1., abs(p.x)); float alto = smoothstep(-1., -.6, p.y) * (1. - smoothstep(.5, 1., p.y));
          float tx = tile(uTile, vec2(vUv.x * 1.4 + sin(uTiempo * 3.) * .1, vUv.y * 1.2 - uTiempo * 2.2)).a; float dis = smoothstep(.25, .55, fbm(vec2(vUv.x * 4., vUv.y * 3. - uTiempo * 3.)));
          float glow = pow(1. - clamp(length(vec2(p.x * 1.1, p.y * .7)), 0., 1.), 1.6); float al = (lado * alto * tx * dis * 1.3 + glow * .45 * (.6 + .4 * sin(uTiempo * 18. + p.y * 6.))) * uT; gl_FragColor = vec4(mix(uC, vec3(1.), tx * .5) * uB * al, al);` : ''}
      }` });
}
/* g168 · ARO DE FUEGO ELEMENTAL: pared de llamas animada (cilindro + ruido que sube y no tiene costura) que se abre desde el centro.
   Mismo dibujo para todos los elementos; el color sale de cada skill: base clara de su tono, cuerpo saturado y puntas oscuras. */
let G_PARED = null;
function matPared() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uTiempo: { value: 0 }, uP: { value: 16 }, uF: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uN: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float e = 1. - pow(1. - min(uT * 1.5, 1.), 4.);
      p.xz *= mix(.12, 1., e) * (1. + .06 * uv.y); p.y *= smoothstep(0., .1, uT) * (1. - .6 * smoothstep(.5, 1., uT)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT, uTiempo, uP, uF; uniform vec3 uC, uN; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float pn(vec2 p, float P){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float x0 = mod(i.x, P), x1 = mod(i.x + 1., P);
        return mix(mix(h(vec2(x0, i.y)), h(vec2(x1, i.y)), f.x), mix(h(vec2(x0, i.y + 1.)), h(vec2(x1, i.y + 1.)), f.x), f.y); }
      void main(){ float x = vUv.x * uP, v = vUv.y, t = mod(uTiempo, 200.);
        float den, fin = smoothstep(.45, 1., uT) * .85, cara = 0.;   /* g170 · uF = forma: 0 llamas (fuego, arcano, sombra) · 1 púas de hielo · 2 ráfagas de viento · 3 rayos de luz */
        if (uF > .5 && uF < 1.5) { float q = x * 2., ce = floor(q), f = fract(q) - .5; float al1 = .3 + .7 * h(vec2(ce, 3.)); den = (al1 * (1. - abs(f) * 1.7) - v) * 2.4 - fin; cara = f > 0. ? .3 : 0.; }
        else if (uF > 1.5 && uF < 2.5) { float g = x + v * 3. + t * 6.; float n = pn(vec2(g, v * 7. - t), uP) * .7 + pn(vec2(g * 2., v * 13. - t * 2.), uP * 2.) * .3; den = n - .42 - v * .28 - fin; }
        else if (uF > 2.5) { float n = pn(vec2(x * 2., t * .9), uP * 2.) * .65 + pn(vec2(x * 4., t * 1.7 + 7.), uP * 4.) * .35; den = n * 1.15 - .28 - v * .75 - fin; }
        else { float n = pn(vec2(x, v * 2.2 - t * 3.2), uP) * .55 + pn(vec2(x * 2., v * 4.5 - t * 5.), uP * 2.) * .3 + pn(vec2(x * 4., v * 8. - t * 8.), uP * 4.) * .15;
          float alto = .35 + .65 * pn(vec2(x, t * 1.6), uP); den = n + (1. - v / alto) * .8 - .62 - fin; }   /* cada lengua con su altura */
        float al = smoothstep(0., uF > .5 && uF < 1.5 ? .05 : .16, den); if (al < .01) discard;
        float cal = clamp(den * 1.35 - cara, 0., 1.) * (1. - v * .4);
        vec3 col = mix(uC * .3, uC * 1.1, smoothstep(0., .3, cal)); col = mix(col, uN, smoothstep(.55, .95, cal) * .5);   /* g179 · menos relleno blanco en la pared */
        gl_FragColor = vec4(col, al * .95); }` });
}
/* g171 · SUELO DEL ARO (referencia de Pablo): cada elemento dibuja lo suyo dentro del aro. uF: 0 fuego (aro fino con destellos en estrella,
   corona de hollín y brasas radiales) · 1 hielo (remolino) · 2 viento (espiral) · 3 luz (rayos) · 4 arcano y eléctrico (arcos que saltan) */
function matSuelo() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5,
    uniforms: { uT: { value: 0 }, uTiempo: { value: 0 }, uF: { value: 0 }, uS: { value: 0 }, uG: { value: 0 }, uL: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uN: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uT, uTiempo, uF, uS, uG, uL; uniform vec3 uC, uN; varying vec2 vUv; ${RUIDO}
      float veta(vec2 q, float k){ return pow(clamp(1. - abs(2. * fbm(q) - 1.), 0., 1.), k); }
      void main(){ vec2 p = (vUv * 2. - 1.) * 1.5; float r = length(p); if (r > 1.5) discard; float a = atan(p.y, p.x); vec2 u = vec2(cos(a), sin(a)); float t = mod(uTiempo, 200.);
        float e = 1. - pow(1. - min(uT * 1.5, 1.), 4.), re = mix(.12, 1., e), fin = 1. - smoothstep(.55, 1., uT);
        float n = fbm(u * 4. + vec2(uS * 9., r * 5. - t * 2.)); float dr = abs(r - re + (n - .5) * .05);
        float linea = 1. - smoothstep(.009, .026, dr), halo = exp(-dr * 16.) * .5, dentro = 1. - smoothstep(re - .06, re, r); vec3 col; float al;
        float N = 8., gi = (a + uS) / (6.2832 / N), qx = r - re, qy = (fract(gi) - .5) * 6.2832 / N * re, s = (1. - .45 * step(.5, fract(floor(gi) * .5))) * mix(.45, .8, uG);   /* g178 · picos cortos sobre el borde, en todos los elementos; en los aros chicos casi no se ven */
        float est = (exp(-abs(qx) * 7. / s) * exp(-abs(qy) * 55.) + exp(-abs(qy) * 8. / s) * exp(-abs(qx) * 55.)) * mix(.35, 1., uG);
        if (uF < .5 || (uF > 2.5 && uF < 3.5)) {
          float bra = smoothstep(.62, .8, fbm(u * 11. + vec2(uS * 5., r * 1.6 - t * 1.5))) * smoothstep(.15, .4, r / re) * dentro;        /* brasas que salen del centro */
          float luz = max(max(linea, est * 1.3), max(halo * .8, bra * .8));
          if (uF < .5) { float hol = smoothstep(.3, .62, r / re) * (1. - smoothstep(.8, 1.02, r / re)) * smoothstep(.28, .55, fbm(p * 3.2 + u * (-t * .5) + uS)); 
            float cen = (1. - smoothstep(0., .55, r / re)) * (.35 + .65 * veta(p * 4. + uS, 5.));
            col = mix(vec3(.035, .022, .016), uC * 1.15, clamp(luz + cen, 0., 1.)); al = max(max(luz, hol * .5), max(cen * .8, dentro * .16)); }   /* g181 · menos hollín y relleno: manda el aro */
          else { float ray = smoothstep(.45, .75, fbm(u * 7. + uS)) * dentro * (1. - r / re * .5); col = uC * mix(.07, 1.1, clamp(luz + ray * .8, 0., 1.)); al = max(luz, max(ray * .5, dentro * .2)); }   /* g178 · la luz también va sobre fondo oscuro */
          col = mix(col, uN, clamp(linea * mix(.2, .45, uG) + est * 1.2, 0., 1.));
        } else if (uF < 2.5) {
          float hie = uF < 1.5 ? 1. : 0.; float g = a * 3. + log(r + .06) * 4.6 + t * (hie > .5 ? 4.5 : 8.); vec2 w = vec2(cos(g), sin(g));
          float m = fbm(w * 1.5 + u * 2. + r * 3. + uS); float ban = smoothstep(.1, .95, .5 + .5 * sin(g + m * 5.)); float fil = smoothstep(.55, .72, fbm(w * 4. + r * 9.)) * ban;
          float borde = 1. - smoothstep(re - .22, re + .05, r + (m - .5) * .25); float luz = max(max(linea * .9, fil), pow(ban, 4.) * .55);
          col = mix(uC * mix(.1, .06, hie), uC * .95, ban * ban); col = mix(col, uN, clamp(fil * .7 + linea * mix(.2, .5, uG) + est, 0., 1.));
          al = borde * mix(.08 + .7 * max(fil, ban * .6), .04 + .75 * max(fil, pow(ban, 4.) * .6), hie);   /* g181 · solo las hebras del remolino, sin disco debajo */ al = max(al, max(max(linea, est), halo * .5));
        } else {
          float par = floor(t * 16.); vec2 sal = vec2(h(vec2(par, uS)), h(vec2(uS, par))) * 7.;                    /* los arcos cambian de lugar 16 veces por segundo */
          float arc = max(veta(u * 2.6 + r * .9 + sal, 22.), veta(p * 2.4 - sal, 26.) * .9) * smoothstep(re + .12, re - .05, r); float gor = max(veta(u * 2.6 + r * .9 + sal, 6.), veta(p * 2.4 - sal, 7.)) * dentro;
          float luz = max(max(linea, est), arc); col = mix(uC * .1, uC * 1.1, clamp(luz + halo + gor * .55, 0., 1.)); col = mix(col, uN, clamp(arc * mix(.6, 1.1, uG) + linea * mix(.2, .6, uG) + est, 0., 1.));
          al = max(max(luz, halo), max(gor * .4, dentro * .2)); }
        if (uL > .5) { float bo = 1. - smoothstep(.03, .055, dr); col = mix(uC * .12, mix(uC, uN, .35), max(linea, est)); al = max(max(linea, est * .8), bo * .45); }   /* g180 · un solo trazo de contorno (línea clara con filo oscuro), sin disco ni arcos */
        gl_FragColor = vec4(col, clamp(al, 0., 1.) * fin); }` });
}
const ONDAS = [], CORTES = [], TELES = [], LUCES = [];
let G_PLANO = null;
function plano() { return G_PLANO || (G_PLANO = new THREE.PlaneGeometry(2, 2)); }
function piscina(L, n, tile, modo) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(plano(), matOnda(tile, modo)); m.visible = false; m.frustumCulled = false; m.renderOrder = modo === 2 ? 3 : 7; sc.add(m); L.push({ m, t: 1, d: 1, libre: true }); } }
function tomar(L) { let s = L[0]; for (const x of L) { if (x.libre) { s = x; break; } if (x.t / x.d > s.t / s.d) s = x; } return s; }
export function iniciarPremium() {
  piscina(ONDAS, CAL.ondas + 2, T.giro, 0);
  G_PARED = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true); G_PARED.translate(0, .5, 0); for (const o of ONDAS) { o.m.material.dispose(); o.m.material = matSuelo(); o.w = new THREE.Mesh(G_PARED, matPared()); o.w.visible = false; o.w.frustumCulled = false; o.w.renderOrder = 7; sc.add(o.w); }
  surcoIni(); piscina(CORTES, CAL.cortes, T.traza, 1); piscina(TELES, 6, T.aro, 2);
  for (let i = 0; i < CAL.luces; i++) { const l = new THREE.PointLight(0xffffff, 0, 7, 2); l.position.set(0, -50, 0); sc.add(l); LUCES.push({ l, t: 1, d: 1, I: 0 }); }   /* siempre en escena: no recompila */
}
/* g168 · aro de fuego del color de la skill (todas pasan por acá: onda, capas, golpeSuelo, explosion y la receta 'aro').
   Si ya nació otro en el mismo lugar se suman en uno solo. Con el fuego real de MengTo, el naranja solo lleva el borde del piso. */
export function onda(p, c, r = 3, d = .5, b = 2.2, limpio = 0) { if (!ONDAS.length) return; const h = {}, k0 = new THREE.Color(c); k0.getHSL(h); const blanco = h.s < .3 || h.l > .97;
  let o = ONDAS.find(x => !x.libre && x.t < .4 && Math.hypot(x.m.position.x - p.x, x.m.position.z - p.z) < 1); if (o && o.t >= .12) { if (r <= o.r * 1.35 || blanco) return; o = null; } const junto = !!o;
  if (junto && (blanco || r <= o.r) && !(o.blanco && !blanco)) return; if (!junto) o = tomar(ONDAS);
  if (!junto) { o.t = 0; o.d = 0; o.r = 0; o.m.rotation.set(-Math.PI / 2, 0, Math.random() * 6.28); o.w.rotation.y = Math.random() * 6.28; }
  o.libre = false; o.blanco = blanco; o.r = Math.max(o.r, r); o.d = Math.max(o.d, .65, d * 1.6); const R = o.r;
  o.m.visible = true; o.m.position.set(p.x, .15, p.z); o.m.scale.setScalar(R * 1.5); o.w.position.set(p.x, .1, p.z); o.w.scale.set(R, Math.min(1.5, .45 + R * .28), R);
  const col = blanco ? new THREE.Color(.5, .55, .6) : saturado(c), F = blanco || (h.h > .28 && h.h < .47) ? 2 : h.h >= .47 && h.h < .58 ? 1 : esLuz(h.h) || h.h > .09 && h.h <= .28 ? 3 : h.h >= .58 && h.h < .9 ? 4 : 0;
  const us = o.m.material.uniforms; us.uC.value.copy(col); us.uF.value = F; const G = us.uG.value = Math.min(1, Math.max(0, (R - 1.2) / 1.2)); us.uL.value = limpio || esMorado(col) ? 1 : 0; o.w.scale.y *= .5 + .5 * G;   /* g179 · los aros chicos llevan pared baja */ if (!junto) us.uS.value = Math.random(); o.d = Math.max(o.d, F === 1 ? .9 : F === 4 ? 1 : .8);
  const u = o.w.material.uniforms; u.uC.value.copy(col); u.uP.value = Math.max(10, Math.round(R * 7)); u.uF.value = F > 3 ? 0 : F; col.getHSL(h); u.uN.value.setHSL(h.h, h.s, F === 4 ? .66 : .72).multiplyScalar(1.1); us.uN.value.setHSL(h.h + (F === 0 ? .055 : 0), h.s, F === 0 ? .62 : .8).multiplyScalar(F === 0 ? 1.3 : 1.1);
  o.w.visible = !(CAL.fuego && F === 0) && us.uL.value !== 1; }
const esMorado = k => { const h = {}; k.getHSL(h); return h.s > .3 && h.h > .66 && h.h < .9; };   /* g180 · sombra y arcano */
/* corte en arco (barrido con estela de energía), orientado hacia dir */
/* g167 · el color de la clase con cuerpo (sin lavado); un blanco puro se queda gris tenue */
const tonoLuz = () => CAL.bloom ? .072 : .115, esLuz = t => Math.abs(t - tonoLuz()) < .001;   /* g172 · (en low no hay posproceso y el mismo tono se ve naranja) oro cálido de la luz: se reconoce al volver a entrar y no se confunde con el fuego */
function saturado(c) { const h = {}, k = new THREE.Color(c); k.getHSL(h); if (h.s > .3 && !esLuz(h.h)) { if (h.h > .012 && h.h <= .09) h.h = (CAL.fuego ? .012 : .03) + (h.h - .012) * .16; else if (h.h > .09 && h.h < .18) h.h = tonoLuz(); else if (h.h > .69 && h.h < .86) h.h = .695 + (h.h - .69) * .1; }   /* g171 · fuego naranja (no amarillo) y arcano violeta (no fucsia). Ojo: getHSL da el tono en color lineal, no el del hexadecimal */ return h.s < .05 ? k.multiplyScalar(.45) : k.setHSL(h.h, Math.max(.8, h.s), Math.min(.5, h.l)); }
export function corte2(p, dir, c, r = 2, d = .22, arco = 1.1) { if (!CORTES.length) return; arco = Math.min(arco, 1) * .85;   /* g167 · arco corto: nunca cierra en círculo */ const o = tomar(CORTES); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x, Math.max(.95, p.y), p.z); o.m.rotation.set(-Math.PI / 2 + .1, 0, Math.atan2(dir.x, dir.z) + Math.PI); o.m.scale.setScalar(r); const u = o.m.material.uniforms; u.uC.value.copy(saturado(c)); u.uArco.value = arco; u.uFino.value = 0; u.uB.value = TAJOS.length ? .4 : 1.2; if (TAJOS.length) tajo3d(p, dir, c, r, d, arco); }
/* g175 · filo: rayitos finos en arco (Asesina). Reemplaza a la medialuna sólida */
export function filo(p, dir, c, r = 2, d = .22, arco = 1.1) { if (!CORTES.length) return; const o = tomar(CORTES); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x - dir.x * r * .45, Math.max(.95, p.y), p.z - dir.z * r * .45); o.m.rotation.set(-Math.PI / 2 + .1, (Math.random() - .5) * .5, Math.atan2(dir.x, dir.z) + Math.PI); o.m.scale.setScalar(r); const u = o.m.material.uniforms; u.uC.value.copy(saturado(c)); u.uArco.value = Math.min(arco, 1.3); u.uFino.value = 1; u.uB.value = 1; }
/* telegrafía: marca en el piso que se carga del centro al borde en d segundos */
export function telegrafo(p, r, d, c, op = 1) { if (!TELES.length) return null; const o = tomar(TELES); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x, .16, p.z); o.m.rotation.set(-Math.PI / 2, 0, 0); o.m.scale.setScalar(r); o.m.material.uniforms.uC.value.copy(saturado(c)); o.m.material.uniforms.uB.value = op; return o; }
/* g180 · SURCO: corte direccional que corre por el piso hasta el golpe. Una sola malla: el tajo del piso (núcleo claro, borde oscuro, rajaduras finas) y
   una sola hoja de llama inclinada (así no queda de canto a la cámara) que sube hacia UN pico en la punta. uv.x = avance (0 origen, 1 golpe) · aL = 0 piso, 1 cresta */
const SURCOS = [];
function surcoIni() { const pos = [], uv = [], aL = [], idx = [], N = 24; const tira = (f, l) => { const b = pos.length / 3; for (let i = 0; i <= N; i++) for (const v of [0, 1]) { const q = f(i / N, v); pos.push(q[0], q[1], q[2]); uv.push(i / N, v); aL.push(l); if (i < N && !v) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } };
  tira((x, v) => [v * 2 - 1, 0, x], 0); tira((x, v) => [.85 * v * v, v, x], 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(aL, 1)); g.setIndex(idx);
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6,
    uniforms: { uK: { value: 0 }, uFin: { value: 0 }, uTiempo: { value: 0 }, uS: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uN: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'attribute float aL; varying vec2 vUv; varying float vL; void main(){ vUv = uv; vL = aL; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uK, uFin, uTiempo, uS; uniform vec3 uC, uN; varying vec2 vUv; varying float vL; ${RUIDO}
      void main(){ float x = vUv.x; if (x > uK) discard; float t = mod(uTiempo, 200.), f = x / max(uK, .01), cola = 1. - smoothstep(-.35, .15, uFin * 1.35 - x); vec3 col; float al;   /* la cola se apaga primero */
        if (vL < .5) { float y = vUv.y * 2. - 1. + (n2(vec2(x * 9., uS)) - .5) * .22 + (n2(vec2(x * 31., uS + 4.)) - .5) * .07; float w = mix(.12, .62, pow(x, 1.4)) * (1. - smoothstep(.94, 1., f)), d = abs(y);
          float nu = 1. - smoothstep(w * .1, w * .22 + .015, d), bo = 1. - smoothstep(w * .45, w + .02, d + (n2(vec2(x * 16., y * 5. + uS)) - .5) * w * .7);
          float ra = (1. - smoothstep(0., .05, abs(n2(vec2(x * 13. + uS, y * 5.)) - .5))) * bo; float br = max(nu, ra * .7) * (1. - uFin * .6); col = mix(vec3(.03, .018, .012), mix(uC, uN, nu * (1. - uFin)), br); al = max(bo * .72, nu) * cola;
        } else { float v = vUv.y, h1 = .12 + .88 * pow(f, 3.2) * smoothstep(1., .9, f); float n = n2(vec2(x * 14. - t * 5., v * 3. - t * 6.)) * .65 + n2(vec2(x * 33. - t * 9., v * 7. - t * 11.)) * .35;
          float den = (1. - v / h1) + (n - .55) * .9; al = smoothstep(0., .1, den) * (1. - smoothstep(.25, .75, uFin)) * cola; float cal = clamp(den, 0., 1.); col = mix(uC * .22, uC * 1.15, smoothstep(.02, .3, cal)); col = mix(col, uN, smoothstep(.6, .95, cal) * .8); }
        if (al < .01) discard; gl_FragColor = vec4(col, al); }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 6; sc.add(m); SURCOS.push({ m, t: 1, d: 1, av: 1, libre: true }); } }
/* de «a» hasta «b»: tarda «av» segundos en llegar y «queda» en apagarse */
export function surco(a, b, c, ancho = 1, alto = 3, av = .3, queda = .9) { if (!SURCOS.length) return; const o = tomar(SURCOS), dx = b.x - a.x, dz = b.z - a.z; o.libre = false; o.t = 0; o.av = av; o.d = av + queda; o.m.visible = true; o.m.position.set(a.x, a.y + .17, a.z); o.m.rotation.y = Math.atan2(dx, dz); o.m.scale.set(ancho, alto, Math.max(.5, Math.hypot(dx, dz)));
  const u = o.m.material.uniforms, k = saturado(c), h = {}; k.getHSL(h); u.uC.value.copy(k); u.uN.value.setHSL(h.h + (h.h < .1 ? .05 : 0), h.s, .66).multiplyScalar(1.25); u.uS.value = Math.random() * 40; u.uK.value = 0; u.uFin.value = 0; }
function surcosPaso(dt) { for (const o of SURCOS) { if (o.libre) continue; o.t += dt; const u = o.m.material.uniforms, k = Math.min(1, o.t / o.av); u.uK.value = k * k * (1.6 - .6 * k); u.uFin.value = Math.max(0, Math.min(1, (o.t - o.av) / (o.d - o.av))); u.uTiempo.value = reloj; if (o.t >= o.d) { o.libre = true; o.m.visible = false; } } }
/* luz de impacto: baña el piso y las piedras por un instante */
export function luz(p, c, I = 6, d = .22) { if (!LUCES.length) return; let s = LUCES[0]; for (const x of LUCES) if (x.t / x.d > s.t / s.d) s = x; s.t = 0; s.d = d; s.I = I * .7; s.l.color.set(c); s.l.position.set(p.x, Math.max(.8, p.y), p.z); }
/* capas: núcleo HDR (blanco > 1) + energía de color saturada + contraste oscuro en el piso */
export function capas(p, c, esc = 1, o = {}) {
  const s = saturado(c); sale('fPuff', p, s, { esc: .55 * esc, brillo: 1.05 }); sale('destello', p, s, { esc: .5 * esc, brillo: 1 }); if (esc >= .5) sale('chispasArr', p, s, { esc: 1.1 * esc, brillo: 2.4 });   /* g168 · núcleo que hierve (flipbook) y chispas radiales, no un disco de luz */
  sale('chispas', p, c, { dir: o.dir || new THREE.Vector3(0, 1, 0), esc: esc, brillo: 2.4 }); sale('sombra', new THREE.Vector3(p.x, .06, p.z), 0x000000, { esc: 1.8 * esc, alfa: .5, brillo: 1 });
  if (o.onda !== false) onda(p, c, 1.6 * esc, .45); luz(p, c, 5 * esc, .2);
}
/* aura de cuerpo con shader (dos planos cruzados que siguen al personaje) */
const AURAS_U = [];
export class Aura {
  constructor(tile = T.rayo) { this.g = new THREE.Group(); this.ms = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(plano(), matOnda(tile, 3)); m.rotation.y = i * Math.PI / 2; m.scale.set(.85, 1.25, 1); m.frustumCulled = false; m.renderOrder = 7; this.g.add(m); this.ms.push(m); } this.g.visible = false; sc.add(this.g); this.k = 0; AURAS_U.push(this); }
  poner(c) { for (const m of this.ms) { m.material.uniforms.uC.value.set(c); m.material.uniforms.uB.value = 3.6; } }
  actualizar(dt, on, pos, y = 0) { this.k += ((on ? 1 : 0) - this.k) * Math.min(1, dt * 6); this.g.visible = this.k > .02; if (!this.g.visible) return; this.g.position.set(pos.x, 1.05 + y, pos.z); this.g.rotation.y += dt * 1.5; for (const m of this.ms) m.material.uniforms.uT.value = this.k; }
}
export function actualizar(dt) { reloj += dt; if (BR) BR.update(dt); tierraPaso(Math.min(dt, .05)); for (const m of PROA) if (m) m.material.uniforms.uTiempo.value = reloj;
  for (const L of [ONDAS, CORTES, TELES]) for (const o of L) { if (o.libre) continue; o.t += dt; const u = o.m.material.uniforms; u.uT.value = Math.min(1, o.t / o.d); u.uTiempo.value = reloj; if (o.w) { const w = o.w.material.uniforms; w.uT.value = u.uT.value; w.uTiempo.value = reloj; } if (o.t >= o.d) { o.libre = true; o.m.visible = false; if (o.w) o.w.visible = false; } }
  for (const s of LUCES) { if (s.t >= s.d) { s.l.intensity = 0; continue; } s.t += dt; const k = s.t / s.d; s.l.intensity = s.I * Math.pow(1 - Math.min(1, k), 2); }
  for (const a of AURAS_U) a.ms.forEach(m => m.material.uniforms.uTiempo.value = reloj); for (const c of CINTAS) c.actualizar(dt); rayos(dt);
  for (const o of MARCAS) { if (o.libre) continue; o.t += dt; const u = o.m.material.uniforms; u.uT.value = Math.min(1, o.t / o.d); u.uTiempo.value = reloj; if (o.t >= o.d) { o.libre = true; o.m.visible = false; } } surcosPaso(dt); escombrosPaso(Math.min(dt, .05)); escarchaPaso(dt); disuelvePaso(dt); rayos3Paso(dt); esquirlasPaso(Math.min(dt, .05)); tajosPaso(dt); fenixPaso(Math.min(dt, .05)); }
/* =====================================================================
   g152 · TERRENO REACTIVO: marcas que quedan en el piso (grietas incandescentes, cráteres quemados, círculos rúnicos)
   se enfrían del blanco al color y al carbón, y se borran solas. Escombros con gravedad (rocas del kit de la arena).
   ===================================================================== */
const MARCAS = [];
function matMarca() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
    uniforms: { mapa: { value: TEX }, uT: { value: 1 }, uC: { value: new THREE.Color(1, .5, .2) }, uTipo: { value: 0 }, uSem: { value: 0 }, uMan: { value: 1 }, uCal: { value: .35 }, uQ: { value: tileUV(T.quemado) }, uR: { value: tileUV(T.runa) }, uTiempo: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D mapa; uniform float uT, uTipo, uSem, uCal, uTiempo, uMan; uniform vec3 uC; uniform vec4 uQ, uR; varying vec2 vUv; ${RUIDO}
      vec4 tile(vec4 t, vec2 q){ return texture2D(mapa, t.xy + clamp(q, .01, .99) * t.zw); }
      void main(){ vec2 p = vUv * 2. - 1.; float r = length(p); if (r > 1.) discard; float a = atan(p.y, p.x);
        float rot = uSem * 6.28; vec2 q = vec2(cos(rot) * p.x - sin(rot) * p.y, sin(rot) * p.x + cos(rot) * p.y);
        float calor = pow(1. - smoothstep(0., uCal, uT), 1.6);                /* se enfría */
        float fin = 1. - smoothstep(.72, 1., uT);                            /* y se borra */
        float bor = fbm(q * 2.6 + uSem * 13.) * .35;
        float quem = tile(uQ, q * .5 + .5).a; float mancha = (1. - smoothstep(.45, 1., r + bor)) * (.55 + .45 * quem);
        vec3 col = vec3(0.); float al = 0.;
        if (uTipo < 1.5) {   /* g178 · rajaduras radiales quebradas: negras hacia afuera, encendidas cerca del centro. Grieta = 7 ramas largas; cráter = 11 y pozo hundido */
          float cr = step(.5, uTipo), N = mix(7., 11., cr), w = fbm(q * 3.2 + uSem * 9.) - .5, w2 = n2(q * 11. + uSem * 5.) - .5; float g = (atan(q.y, q.x) / 6.2832 + .5) * N + (w * 2.2 + w2 * .5) * smoothstep(.05, .5, r);
          float largo = .55 + .42 * h(vec2(mod(floor(g), N), floor(uSem * 50.))), d = abs(fract(g) - .5) * 6.2832 / N * r, an = .016 * (1. - smoothstep(.1, largo, r)) * smoothstep(.02, .3, r); float raja = smoothstep(.06, .16, r) * (1. - smoothstep(an * .5, an + .01, d)) * (1. - smoothstep(largo - .1, largo, r)), sombra = (1. - smoothstep(an, an + .06, d)) * (1. - smoothstep(largo - .1, largo + .04, r));
          float ram = (1. - smoothstep(.0, .02, abs(w * .6 + w2 * .4))) * (1. - smoothstep(.25, .7, r)); float cen = (1. - smoothstep(0., mix(.14, .26, cr), r + bor * .5)) * smoothstep(-.12, .2, w) * .8;
          float brasa = clamp(max(raja, ram) * (1. - smoothstep(.15, .85, r)) + cen, 0., 1.) * (.1 + .9 * calor); float pozo = mancha * mix(.5, .85, cr) * uMan;
          col = mix(vec3(.03, .02, .016), mix(uC, uC * uC, .55) * 1.8, brasa); al = max(max(pozo, brasa), max(raja * .9, sombra * .55 * uMan));
        } else {   /* círculo rúnico: se dibuja encendido y se apaga girando */
          float ru = tile(uR, vec2(cos(uTiempo * .4 + rot) * p.x - sin(uTiempo * .4 + rot) * p.y, sin(uTiempo * .4 + rot) * p.x + cos(uTiempo * .4 + rot) * p.y) * .5 + .5).a;
          float rim = smoothstep(.86, .92, r) * (1. - smoothstep(.95, 1., r)); float luz = (ru * .9 + rim) * (.35 + 1.4 * calor);
          col = mix(uC, vec3(1.), rim * .4) * 2.2 * luz; al = clamp(luz * .9 + mancha * .25, 0., 1.);
        }
        gl_FragColor = vec4(col, al * fin); }` });
}
export function iniciarTerreno() { for (let i = 0; i < CAL.marcas; i++) { const m = new THREE.Mesh(plano(), matMarca()); m.visible = false; m.frustumCulled = false; m.renderOrder = 2; m.rotation.x = -Math.PI / 2; sc.add(m); MARCAS.push({ m, t: 1, d: 1, libre: true }); } escombrosIni(); }
/* tipo: 'grieta' | 'crater' | 'runa'. d = segundos hasta borrarse */
export function marca(p, tipo = 'grieta', r = 2, c = 0xff7a2a, d = 6, cal) { if (!MARCAS.length) return; const o = tomar(MARCAS); o.libre = false; o.t = 0; o.d = d; o.m.visible = true;
  o.m.position.set(p.x, .115 + MARCAS.indexOf(o) * .002, p.z); o.m.scale.setScalar(r); const u = o.m.material.uniforms; u.uTipo.value = tipo === 'crater' ? 1 : tipo === 'runa' ? 2 : 0; u.uSem.value = Math.random(); u.uC.value.set(c); u.uMan.value = esMorado(u.uC.value) ? 0 : 1; u.uCal.value = cal ?? (tipo === 'runa' ? .55 : .35); u.uT.value = 0; return o; }   /* g159 · devuelve la marca para poder apagarla antes */
/* escombros: rocas que saltan, caen con gravedad, rebotan y se achican */
let ESC = null, ESC_N = 0; const ESCD = []; const _o = new THREE.Object3D();
function escombrosIni() { ESC_N = CAL.escombros; }
export function ponerEscombro(geo, mat) { if (ESC || !ESC_N) return; const g = geo.clone(); g.computeBoundingSphere(); const s = 1 / (g.boundingSphere.radius || 1); g.translate(-g.boundingSphere.center.x, -g.boundingSphere.center.y, -g.boundingSphere.center.z); g.scale(s, s, s);
  ESC = new THREE.InstancedMesh(g, mat, ESC_N); ESC.castShadow = true; ESC.frustumCulled = false; ESC.count = ESC_N; for (let i = 0; i < ESC_N; i++) { ESCD.push({ v: true, p: new THREE.Vector3(), u: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 0, t: 9 }); _o.scale.setScalar(0); _o.updateMatrix(); ESC.setMatrixAt(i, _o.matrix); } sc.add(ESC); }
export function escombros(p, n = 8, fuerza = 1, tam = 1) { if (!ESC) return; for (let k = 0; k < n; k++) { let e = ESCD[0]; for (const x of ESCD) if (x.t > e.t) e = x; const a = Math.random() * 6.283, v = (2.5 + Math.random() * 4) * fuerza;
  e.p.set(p.x + Math.cos(a) * .3, .2, p.z + Math.sin(a) * .3); e.u.set(Math.cos(a) * v * .6, (5 + Math.random() * 5) * fuerza, Math.sin(a) * v * .6); e.w.set(Math.random() * 12 - 6, Math.random() * 12 - 6, Math.random() * 12 - 6); e.s = (.09 + Math.random() * .14) * tam; e.t = 0; e.bote = 0; } }
function escombrosPaso(dt) { if (!ESC) return; let mov = false; for (let i = 0; i < ESCD.length; i++) { const e = ESCD[i]; if (e.t > 2.4) continue; mov = true; e.t += dt; e.u.y -= 24 * dt; e.p.addScaledVector(e.u, dt); e.r.x += e.w.x * dt; e.r.y += e.w.y * dt; e.r.z += e.w.z * dt;
    if (e.p.y < e.s * .6) { e.p.y = e.s * .6; if (e.bote < 2 && e.u.y < -1.5) { e.u.y *= -.32; e.u.x *= .55; e.u.z *= .55; e.w.multiplyScalar(.5); e.bote++; } else { e.u.set(0, 0, 0); e.w.multiplyScalar(.9); } }
    const k = e.t > 1.8 ? Math.max(0, 1 - (e.t - 1.8) / .6) : 1; _o.position.copy(e.p); _o.rotation.copy(e.r); _o.scale.setScalar(e.s * k); _o.updateMatrix(); ESC.setMatrixAt(i, _o.matrix); }
  if (mov) ESC.instanceMatrix.needsUpdate = true; }
/* impacto pesado completo: capas + marca + escombros + luz */
export function golpeSuelo(p, c, esc = 1, tipo = 'grieta') { capas(new THREE.Vector3(p.x, .7, p.z), c, esc); sale('humo', new THREE.Vector3(p.x, .4, p.z), 0x1a1410, { esc: .9 * esc, alfa: .75, brillo: 1, arriba: 1 }); marca(p, tipo, 1.6 * esc + .6, c); escombros(p, Math.round(5 + 4 * esc), .8 + esc * .25, .8 + esc * .2); }
/* =====================================================================
   g167 · GOLPE DE FUEGO del Fénix (sin ave): un núcleo de magma alargado que va derecho al punto, con 2 cintas y llamas detrás.
   Mismo tiempo de vuelo y mismo final que antes. Pool de 4.
   ===================================================================== */
const FENIX = [];
export function iniciarFenix() { for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.visible = false; sc.add(g); FENIX.push({ g, nu: null, colas: [new Cinta(0xff8a2a, 16, .3), new Cinta(0xff3a1a, 16, .36)], libre: true }); } }
/* vuela desde «a» hasta «b» en «d» segundos; al llegar llama a fin(b) */
export function fenix(a, b, c1 = 0xffc04a, c2 = 0xff3a1a, d = .95, fin, esc = 1) { const o = FENIX.find(x => x.libre) || FENIX[0]; if (!o) { if (fin) fin(b); return; }
  o.libre = false; o.t = 0; o.d = d; o.a = a.clone(); o.b = b.clone(); o.fin = fin; o.esc = esc; o.g.visible = true; o.g.scale.setScalar(.01); o.ch = 0;
  if (!o.nu && CU.orbe) { o.nu = nucleo(0xff5a1a, .8); if (o.nu.children[1]) o.nu.children[1].visible = false; o.nu.scale.z = 1.36;   /* g178 · costra oscura con grietas de lava (antes orbe rojo liso) */ o.g.add(o.nu); }   /* magma alargado hacia donde va */
  o.prev = a.clone();
  capas(a.clone().setY(1.4), c1, .45, { onda: false }); sale('chispasArr', a.clone().setY(.4), c1, { esc: 1.2, brillo: 2.4 }); marca(a, 'runa', 2.9, c1, 1.6, .5); luz(a.clone().setY(1.5), c1, 7, .35); return o; }   /* g161 · círculo rúnico amplio que ancla al Fénix */
function fenixPaso(dt) { for (const o of FENIX) { if (o.libre) continue; o.t += dt; const k = Math.min(1, o.t / o.d), e = k * (.45 + .55 * k);   /* recto y acelerando */
    const p = new THREE.Vector3().lerpVectors(o.a, o.b, e); p.y = 1.2 - .7 * e;
    const dir = p.clone().sub(o.prev); if (dir.lengthSq() > 1e-5) o.g.lookAt(p.clone().add(dir)); o.g.position.copy(p); o.prev.copy(p);
    o.g.scale.setScalar(o.esc * (1 - Math.pow(1 - Math.min(1, o.t / .18), 3))); if (o.nu) o.nu.rotation.z += dt * 9;
    const atras = new THREE.Vector3(0, 0, -.7 * o.esc).applyQuaternion(o.g.quaternion).add(p);
    o.colas.forEach((c, i) => { const w = (.2 + i * .12) * o.esc; c.agrega(new THREE.Vector3(atras.x, atras.y - w, atras.z), new THREE.Vector3(atras.x, atras.y + w, atras.z)); });
    o.ch -= dt; if (o.ch <= 0) { o.ch = CAL.fenix; sale('chispas', atras, 0xffc04a, { esc: .45, brillo: 2.2 }); sale('llama', atras, 0xff9a3a, { esc: .55 * o.esc, brillo: 1.4 }); sale('humo', atras, 0x2a1208, { esc: .35 * o.esc, alfa: .55, brillo: 1 }); sale('sombra', new THREE.Vector3(p.x, .06, p.z), 0x000000, { esc: .6 * o.esc, alfa: .45 }); if (Math.random() < .35) luz(p, 0xff8a2a, 3.5, .12); }
    if (k >= 1) { o.libre = true; o.g.visible = false; const q = new THREE.Vector3(o.b.x, 0, o.b.z); if (o.fin) o.fin(q); } } }
/* rayo del cielo: 3 descargas que se ramifican + columna de luz */
export function rayoCielo(p, c = 0xc68cff, esc = 1) { const s = new THREE.Vector3(p.x, .2, p.z); const sat = saturado(c); { const h = {}; sat.getHSL(h); sat.setHSL(h.h, h.s < .05 ? 0 : Math.max(.9, h.s), .42); }   /* g172 · un blanco ya no sale como rayo rojo */
  /* g164 · columna en 3 capas como Lost Ark: eje grueso del color saturado (sin tubo blanco) que cae vertical, 2 ramas más finas en ángulo,
     y un parpadeo corto; el blanco queda solo en el destello del impacto */
  rayo3d(new THREE.Vector3(p.x, 12, p.z), s, sat.getHex(), 2.6 * esc, .3); rayoPlano(new THREE.Vector3(p.x, 12, p.z), s, sat.getHex(), 1.6 * esc, .22, .45);
  for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, top = new THREE.Vector3(p.x + Math.cos(a) * 3.2 * esc, 10, p.z + Math.sin(a) * 3.2 * esc), mid = top.clone().lerp(s, .5).add(new THREE.Vector3((Math.random() - .5) * 1.2, 0, (Math.random() - .5) * 1.2));
    rayo3d(top, mid, sat.getHex(), 1.1 * esc, .24); rayo3d(mid, s, sat.getHex(), .9 * esc, .24); }
  setTimeout(() => rayo3d(new THREE.Vector3(p.x + .3, 11, p.z - .2), s, sat.getHex(), 1.6 * esc, .12), 70);
  impactoFlip(s, sat.getHex(), 1.3 * esc, { anillo: true }); capas(new THREE.Vector3(p.x, .8, p.z), c, .8 * esc, { onda: true }); sale('chispasArr', s, c, { esc: 1.6 * esc, brillo: 3 }); marca(s, 'grieta', 2.6 * esc, c, 5.5); escombros(s, 8, 1.1 * esc, 1); luz(new THREE.Vector3(p.x, 2, p.z), c, 6, .25); }
/* g163 · impacto por capas (estándar Lost Ark): núcleo claro chico + estrías del color + anillo en los grandes + humo oscuro que ancla */
export function impactoFlip(p, c, k = 1, o = {}) { const q = new THREE.Vector3(p.x, Math.max(.35, p.y), p.z);
  sale('fPuff', q, c, { esc: .5 + Math.min(k, 1.6) * .28, brillo: 1 });   /* g164 · el núcleo no crece como disco en los impactos grandes */
  sale('fEstria', q, c, { esc: .45 + k * .4, brillo: 1.5 });
  if (k >= 1.2 || o.anillo) onda(p, c, .8 + k * .7, .4);
  if (o.humo !== false) sale('fHumo', new THREE.Vector3(p.x, .4, p.z), o.cHumo ?? 0x1a120c, { esc: .5 + k * .35, alfa: .8, brillo: 1 }); }
export function textura() { return TEX; }
/* plano con una casilla del atlas (escudos, marcas): devuelve una malla lista para ubicar */
export function malla(tile, c = 0xffffff, add = true, tam = 1) { const g = new THREE.PlaneGeometry(tam, tam), uv = g.attributes.uv, u0 = (tile % 4) / 4, v0 = 1 - (Math.floor(tile / 4) + 1) / 4;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .25, v0 + uv.getY(i) * .25);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TEX, color: new THREE.Color(c), transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide })); }
/* arma una vez cada receta lejos de la vista para que el celular compile todo durante la carga */
export function calentar() { surco(new THREE.Vector3(40, -30, 40), new THREE.Vector3(42, -30, 40), 0xff7a2a); for (const k in PISC) sale(k, new THREE.Vector3(40, -30, 40)); rayo(new THREE.Vector3(40, -30, 40), new THREE.Vector3(40, -28, 40)); }
/* g161 · Fénix con CUERPO 3D real: el águila de Quaternius (CC0) con su aleteo, teñida de fuego. Las alas planas de antes quedan
   escondidas en el mismo grupo (no se borran). clonar = SkeletonUtils.clone (lo pasa duelo.js). */
/* =====================================================================
   g161 · CUERPOS 3D de las habilidades (cuerpos.glb). Regla de Pablo: proyectiles, armas, invocaciones y pickups con
   volumen real; los planos, aros y decals quedan solo como guía o brillo secundario.
   ===================================================================== */
/* g163 · MATERIAL DE ELEMENTO con THREE-CustomShaderMaterial (MIT, vendor/csm): borde Fresnel del color del elemento, ruido que
   corre por la superficie (hielo que respira, magma que hierve, energía que fluye) y disolución con borde brillante al morir.
   Sigue siendo MeshStandardMaterial por debajo: conserva luces, sombras e InstancedMesh. */
const U_T = { value: 0 };
const VS_EL = `varying vec3 vMundo; varying vec3 vNorm;
void main(){ vec4 p = vec4(position, 1.); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vMundo = (modelMatrix * p).xyz; vNorm = normalize(mat3(modelMatrix) * n); }`;
const FS_EL = `uniform float uT; uniform float uRim; uniform float uDis; uniform float uRuido; uniform float uVel; uniform vec3 uCol; uniform float uEsc, uRimA;
varying vec3 vMundo; varying vec3 vNorm;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 V = normalize(cameraPosition - vMundo); float fr = pow(1. - abs(dot(normalize(vNorm), V)), 2.6);
  vec3 q = vMundo * uEsc + vec3(0., -uT * uVel, uT * uVel * .45); float nz = n3(q) * .65 + n3(q * 2.3) * .35;
  if (uDis > 0. && nz < uDis) discard;
  float borde = uDis > 0. ? smoothstep(uDis + .09, uDis, nz) : 0.;
  csm_Emissive = csm_Emissive * (1. - uRuido * .35 + nz * uRuido * .7) + uCol * (fr * uRim + borde * 3.5);
  if (uRimA > 0.) csm_DiffuseColor.a = mix(uRimA, .95, fr) * (.85 + .3 * nz);
}`;
const PERFIL_EL = { energia: [.75, 1, 1.4], hielo: [.7, .6, .5], metal: [.5, .2, .4], roca: [.8, 1.6, .9], viento: [.9, 1.1, 2.2] };   /* g164 · Fresnel más fino: manda el núcleo */   /* borde, ruido, velocidad */
function matElemento(base, tipo, col) { const P = PERFIL_EL[tipo] || PERFIL_EL.energia; const rim = (tipo === 'hielo' ? new THREE.Color(0x9ff0ff) : col.clone()).multiplyScalar(tipo === 'metal' ? .8 : 1.2);
  const m = new CSM({ baseMaterial: THREE.MeshStandardMaterial, vertexShader: VS_EL, fragmentShader: FS_EL, uniforms: { uT: U_T, uRimA: { value: 0 }, uEsc: { value: 2.6 }, uRim: { value: P[0] }, uDis: { value: 0 }, uRuido: { value: P[1] }, uVel: { value: P[2] }, uCol: { value: rim } },
    color: base.color, emissive: base.emissive, emissiveIntensity: base.emissiveIntensity, roughness: base.roughness, metalness: base.metalness, transparent: base.transparent, opacity: base.opacity, depthWrite: base.depthWrite, flatShading: base.flatShading, map: base.map || null, side: base.side });
  m.userData.csm = 1; m.userData.tipo = tipo; m.userData.col = col.clone(); return m; }
/* disuelve un cuerpo (con su propia copia del material) y lo saca de escena */
export function cascaron(c, tipo = 'energia') { const base = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(.5), emissive: c, emissiveIntensity: .7, roughness: .3, transparent: true, depthWrite: false, flatShading: true }); const m = matElemento(base, tipo, new THREE.Color(c)); m.uniforms.uRimA.value = .05; m.uniforms.uRim.value = 1.5; return m; }   /* g164 · cúpula que se lee por su borde */
export function disolver(m, dur = .35, alFin) { if (!m || !m.material || !m.material.userData.csm) { if (m && m.parent) m.parent.remove(m); if (alFin) alFin(); return; } const ud = m.material.userData, mt = matElemento(m.material, ud.tipo, ud.col); mt.transparent = true; mt.uniforms.uDis.value = .001; m.material = mt;   /* material propio (uniformes propios): no toca a los demás cuerpos */ DISUELVE.push({ m, mt, t: 0, dur, alFin }); }
const DISUELVE = [];
function disuelvePaso(dt) { U_T.value += dt; for (let i = DISUELVE.length - 1; i >= 0; i--) { const D = DISUELVE[i]; D.t += dt; D.mt.uniforms.uDis.value = Math.min(1, .001 + D.t / D.dur); if (D.t >= D.dur) { if (D.m.parent) D.m.parent.remove(D.m); D.mt.dispose(); DISUELVE.splice(i, 1); if (D.alFin) D.alFin(); } } }
const CU = {}, MAT_C = {}, ESQ = {}, ESTELAS = [], TAJOS = [];
export function hayCuerpos() { return !!CU.orbe; }
export function ponerCuerpos(g) { g.scene.updateMatrixWorld(true); g.scene.traverse(m => { if (!m.isMesh) return; const geo = m.geometry.clone(); geo.applyMatrix4(m.matrixWorld); geo.computeBoundingBox(); const b = geo.boundingBox, c = new THREE.Vector3(); b.getCenter(c); geo.translate(-c.x, -c.y, -c.z); geo.computeVertexNormals(); CU[m.name] = { geo, mat: m.material }; });
  if (CU.lanza && CU.lanza_guarda) { const g2 = CU.lanza_guarda.geo.clone(); g2.translate(0, 0, .22); CU.lanza.guarda = g2; }
  for (let i = 0; i < 10 && CU.tajo; i++) { const b0 = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: .3, transparent: true, depthWrite: false, flatShading: true }); let mt = b0; try { mt = matElemento(b0, 'viento', new THREE.Color(0xffffff)); mt.uniforms.uVel.value = 4; mt.uniforms.uRuido.value = 1.4; } catch (e) {} const m = new THREE.Mesh(CU.tajo.geo, mt);   /* g164 · corte con núcleo y ruido que corre */ m.visible = false; m.frustumCulled = false; m.renderOrder = 6; sc.add(m); TAJOS.push({ m, libre: true, t: 0, d: .2 }); }
  for (let i = 0; i < 24; i++) { const c = new Cinta(0xffffff, 12, .2); ESTELAS.push({ c, libre: true }); } }
/* material del elemento: energia (brilla del color), hielo (cristal frío), metal (conserva el arma y la tiñe), roca, viento */
let MAT_EL_ON = true; export function materialElemento(on) { MAT_EL_ON = !!on; }
export function matCuerpo(c, tipo = 'energia', nombre) { const k = tipo + c + (tipo === 'metal' ? nombre : ''); if (MAT_C[k]) return MAT_C[k]; const col = new THREE.Color(c); let m;
  if (tipo === 'hielo') m = new THREE.MeshStandardMaterial({ color: 0x4fb4f0, emissive: col.clone().lerp(new THREE.Color(0x1060e0), .6), emissiveIntensity: .42, roughness: .62, metalness: 0, flatShading: true });   /* g164 · hielo sólido (sin transparencia de vidrio): núcleo saturado y borde Fresnel cian */   /* g163 · cian saturado (antes blanco grisáceo: hielo fantasma) */
  else if (tipo === 'metal') { m = (CU[nombre] && CU[nombre].mat ? CU[nombre].mat.clone() : new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: .8, roughness: .3 })); m.emissive = col; m.emissiveIntensity = .55; }
  else if (tipo === 'roca') m = new THREE.MeshStandardMaterial({ color: 0x3a1a10, emissive: col, emissiveIntensity: 1.1, roughness: .9, flatShading: true });
  else if (tipo === 'viento') m = new THREE.MeshStandardMaterial({ color: saturado(c).lerp(col, .35).multiplyScalar(.6), emissive: saturado(c).lerp(col, .25), emissiveIntensity: .75, roughness: .75, flatShading: true });   /* g164 · viento opaco: silueta limpia */
  else { const hsl = {}; col.getHSL(hsl); const sat = new THREE.Color().setHSL(hsl.h, Math.max(.75, hsl.s), Math.min(.55, hsl.l)); m = new THREE.MeshStandardMaterial({ color: sat.clone().multiplyScalar(.7), emissive: sat, emissiveIntensity: 1.15, roughness: .3, metalness: .15, flatShading: true }); }   /* g161 · color saturado, sin quemar a blanco (el blanco queda solo en el núcleo chico) */
  const magma = tipo === 'energia' && c !== 0xffb030; if (magma) { m.color.multiplyScalar(.35); m.roughness = .8; m.metalness = 0; }   /* g168 · sin brillo de vidrio; el sello del cofre (0xffb030) no cambia */
  if (MAT_EL_ON && tipo !== 'metal') { try { m = matElemento(m, tipo, col); if (magma) m.uniforms.uRuido.value = 1.6; } catch (e) { console.warn('matElemento', e); } }   /* g163 · borde Fresnel + ruido + disolución */
  return (MAT_C[k] = m); }
export function cuerpo(nombre, c, tipo, esc = 1) { const C = CU[nombre]; if (!C) return null; const m = new THREE.Mesh(C.geo, matCuerpo(c, tipo, nombre)); m.scale.setScalar(esc); m.castShadow = true; m.renderOrder = 3;   /* g171 · después de las siluetas (1) y los cuerpos (2): la silueta roja ya no asoma por delante del hielo o del orbe */
  if (C.guarda) { const g = new THREE.Mesh(C.guarda, m.material); m.add(g); } return m; }
/* g167 · NÚCLEO al estilo del meteoro: bola de magma del color dado + anillo sólido. Reemplaza a los orbes tipo vidrio */
let G_ARO3 = null; const MAT_ARO = {};
export function aro3d(c, esc = 1) { if (!G_ARO3) G_ARO3 = new THREE.TorusGeometry(.72, .022, 6, 36); const k = saturado(c), h = k.getHex(); const m = new THREE.Mesh(G_ARO3, MAT_ARO[h] || (MAT_ARO[h] = new THREE.MeshBasicMaterial({ color: k }))); m.renderOrder = 3; m.scale.setScalar(esc); return m; }
let G_FINO = null, G_FINO2 = null;   /* g178 · aro plano fino de radio 1 (alcance de la torreta, escudo y lentitud) */
export function aroFino(c, esc = 1, op = .8) { const m = new THREE.Mesh(esc > 4 ? G_FINO2 || (G_FINO2 = new THREE.RingGeometry(.993, 1, 96)) : G_FINO || (G_FINO = new THREE.RingGeometry(.965, 1, 64)), new THREE.MeshBasicMaterial({ color: saturado(c), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.scale.setScalar(esc); m.renderOrder = 4; return m; }
export function nucleo(c, esc = 1, forma = 'orbe') { const m = cuerpo(forma, saturado(c).getHex(), 'roca', .85); if (!m) return null; { const k = 'nucleo' + c; let mt = MAT_C[k]; if (!mt) { mt = m.material; if (mt.userData.csm) { const cc = saturado(c), b = new THREE.MeshStandardMaterial({ color: cc.clone().multiplyScalar(.18), emissive: cc, emissiveIntensity: .85, roughness: .9, flatShading: true }); mt = matElemento(b, 'roca', cc); mt.uniforms.uRuido.value = 2.7; mt.uniforms.uEsc.value = 6.5; mt.uniforms.uRim.value = .45; } MAT_C[k] = mt; } m.material = mt; m.traverse(x => { if (x.isMesh) x.material = mt; }); } if (forma !== 'orbe') { m.scale.setScalar(esc); return m; }   /* g172 · mismo acabado para semillas, cristales y lanzas: malla sola, sin anillo */   /* g171 · grietas de energía sobre un cuerpo oscuro: se lee como bola, no como disco */
  const g = new THREE.Group(), a = aro3d(c); a.rotation.x = Math.PI / 2.4; g.add(m, a); g.scale.setScalar(esc); return g; }
/* g163 E · ESCARCHA RAMIFICADA de MengTo (fx/escarcha.mjs = frost-growth.mjs, MIT): el patrón crece en la CPU una vez (≈26 ms) y se
   reusa girado; cada segmento es una instancia de un plano finito en el piso que se revela según su tiempo de llegada (tallo → púas
   → sub-púas), con la punta más brillante, y después se apaga. 3 patrones en caché y 3 piscinas (una sola llamada de dibujo cada una). */
const ESC_PAT = [], ESC_POOL = []; let ESC_GEO = null;
function escarchaIni() { if (ESC_GEO) return; ESC_GEO = new THREE.PlaneGeometry(1, 1); ESC_GEO.rotateX(-Math.PI / 2); ESC_GEO.translate(.5, 0, 0);
  const R = 2.6; for (let s = 0; s < 3; s++) { const F = growFrost({ seed: 11 + s * 7, origin: [0, 0], dir: [1, 0], radius: R, area: [-R - .2, -R - .2, R + .2, R + .2], density: CAL.escarcha, symmetric: 6 + s, stems: 7 + s }); for (let i = 0; i < F.count; i++) { const b = i * 12; for (const k of [0, 1, 2, 3, 6, 7]) F.seg[b + k] /= R; } ESC_PAT.push(F); }   /* crece a tamaño real y se normaliza a radio 1 */
  const MAXI = ESC_PAT.reduce((m, F) => Math.max(m, F.count), 0);
  for (let i = 0; i < 3; i++) { const g = ESC_GEO.clone(); const aT = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 3), 3); g.setAttribute('aT', aT);
    const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uDur: { value: 1 }, uFin: { value: 0 }, uC: { value: new THREE.Color(0x9fe8ff) } },
      vertexShader: 'attribute vec3 aT; varying float vU; varying vec3 vT; void main(){ vU = position.x; vT = aT; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uT; uniform float uDur; uniform float uFin; uniform vec3 uC; varying float vU; varying vec3 vT; void main(){ float t = uT * uDur; float g = clamp((t - vT.x) / max(.001, vT.y - vT.x), 0., 1.); if (vU > g || g <= 0.) discard; float punta = smoothstep(.75, 1., vU / max(g, .001)) * (1. - step(.999, g)); float a = (1. - vT.z * .22) * (1. - uFin); gl_FragColor = vec4(uC * (.9 + punta * 1.3) * a, a); }' });
    const im = new THREE.InstancedMesh(g, mt, MAXI); im.count = 0; im.frustumCulled = false; im.renderOrder = 2; im.visible = false; sc.add(im); ESC_POOL.push({ im, mt, aT, libre: true, t: 0 }); } }
export function escarchaDbg() { return ESC_POOL.map(o => ({ libre: o.libre, n: o.im.count, vis: o.im.visible, t: +o.t.toFixed(2), uT: o.mt.uniforms.uT.value })); }
export function escarcha(p, r = 2.4, vida = 3, c = 0x3f9fe0) { try { escarchaIni(); } catch (e) { console.warn('escarcha', e); ESC_GEO = ESC_GEO || 1; return; } const o = ESC_POOL.find(x => x.libre) || ESC_POOL[0]; const F = ESC_PAT[Math.floor(Math.random() * ESC_PAT.length)];
  const rot = Math.random() * 6.283, cr = Math.cos(rot), sr = Math.sin(rot), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sv = new THREE.Vector3(); const S = F.seg;
  for (let i = 0; i < F.count; i++) { const b = i * 12; let x0 = S[b] * r, z0 = S[b + 1] * r, x1 = S[b + 2] * r, z1 = S[b + 3] * r; [x0, z0] = [x0 * cr - z0 * sr, x0 * sr + z0 * cr]; [x1, z1] = [x1 * cr - z1 * sr, x1 * sr + z1 * cr];
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || .001, w = Math.max(.04 - S[b + 8] * .01, (S[b + 6] + S[b + 7]) * r * 2.4);   /* g163 · ancho legible desde la cámara */
    e.set(0, -Math.atan2(dz, dx), 0); q.setFromEuler(e); m4.compose(v.set(p.x + x0, .12 + S[b + 8] * .003, p.z + z0), q, sv.set(L, 1, w)); o.im.setMatrixAt(i, m4); o.aT.setXYZ(i, S[b + 4] / F.duration, S[b + 5] / F.duration, S[b + 8]); }
  o.im.count = F.count; o.im.instanceMatrix.needsUpdate = true; o.aT.needsUpdate = true; o.mt.uniforms.uC.value.set(c); o.mt.uniforms.uFin.value = 0; o.mt.uniforms.uT.value = 0; o.libre = false; o.t = 0; o.vida = vida; o.crece = Math.min(.9, vida * .3); o.im.visible = true; }
function escarchaPaso(dt) { for (const o of ESC_POOL) { if (o.libre) continue; o.t += dt; o.mt.uniforms.uT.value = Math.min(1, o.t / o.crece); o.mt.uniforms.uFin.value = o.t > o.vida - .5 ? Math.min(1, (o.t - (o.vida - .5)) / .5) : 0; if (o.t >= o.vida) { o.libre = true; o.im.visible = false; } } }
/* g163 B · ENJAMBRE de esquirlas como partículas de MALLA de three.quarks (RenderMode.Mesh + instancingGeometry de cuerpos.glb):
   cientos de cristales 3D en pocas llamadas de dibujo, que giran y caen; al morir, un sub-emisor suelta 2-3 chispas estiradas.
   El sub-emisor comparte UN solo sistema de chispas por receta (no se clona, no se multiplica en cadena) y todo pasa por el
   multiplicador de la tabla CALIDAD (part, sub, subN) y un tope de partículas por sistema. Si algo falla, quedan las esquirlas instanciadas de antes. */
let ENJ_ON = true; const ENJ = {};
function enjambreIni() { if (ENJ.ok || !CU.esquirla || !BR) return; ENJ.ok = 1; const k = CAL.part;
  for (const [clave, nom] of [['esq', 'esquirla'], ['cri', 'cristal']]) {
    const sub = new ParticleSystem({ duration: .35, looping: false, autoDestroy: false, worldSpace: true, startLife: iv([.18, .34]), startSpeed: iv([1.5, 3.5]), startSize: iv([.07, .13]),
      startColor: new ConstantColor(new Vector4(2, 1.8, 1.4, 1)), emissionOverTime: new ConstantValue(0), emissionBursts: [{ time: 0, count: new ConstantValue(CAL.subN), cycle: 1, interval: .01, probability: 1 }],
      shape: new SphereEmitter({ radius: .05, thickness: 1 }), material: M_ADD, renderMode: RenderMode.StretchedBillBoard, rendererEmitterSettings: { speedFactor: .12, lengthFactor: 1 },
      uTileCount: 4, vTileCount: 4, startTileIndex: new ConstantValue(T.brillo), behaviors: [new SizeOverLife(new PiecewiseBezier([[new Bezier(1, .8, .4, 0), 0]]))], renderOrder: 6 });
    sub.emitter.name = 'vfx-enj-sub-' + clave; sc.add(sub.emitter); BR.addSystem(sub);
    ENJ[clave] = []; const N = Math.max(3, Math.round(6 * k));
    for (let i = 0; i < N; i++) { const mat = new ParticleMeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .1, flatShading: true });
      const ps = new ParticleSystem({ duration: 1, looping: false, autoDestroy: false, worldSpace: true, startLife: iv([.55, .95]), startSpeed: iv([3, 7]), startSize: iv([.1, .24]),
        startRotation: new RandomQuatGenerator(), startColor: new ConstantColor(new Vector4(1, 1, 1, 1)), emissionOverTime: new ConstantValue(0),
        emissionBursts: [{ time: 0, count: new ConstantValue(Math.round(14 * k)), cycle: 1, interval: .01, probability: 1 }],
        shape: new ConeEmitter({ radius: .25, angle: 1.05, thickness: 1, arc: 6.283 }), material: mat, renderMode: RenderMode.Mesh, instancingGeometry: CU[nom].geo,
        behaviors: [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(15)), new Rotation3DOverLife(new AxisAngleGenerator(new QV3(.6, .8, .2).normalize(), new IntervalValue(-9, 9))),
          new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 1, .8, 0), 0]])), new EmitSubParticleSystem(null, true, sub.emitter, SubParticleEmitMode.Death, CAL.sub)], renderOrder: 4 });
      ps.behaviors[ps.behaviors.length - 1].particleSystem = ps; ps.emitter.name = 'vfx-enj-' + clave; sc.add(ps.emitter); BR.addSystem(ps); ps.pause(); ENJ[clave].push({ ps, t: -1e9 }); } } }
function enjambre(p, nombre, c, tipo, n, fuerza, tam) { if (!ENJ.ok) enjambreIni(); const L = ENJ[nombre === 'cristal' ? 'cri' : 'esq']; if (!L) return false; let s = L[0]; for (const x of L) if (x.t < s.t) s = x; s.t = reloj; const ps = s.ps;
  ps.emitter.position.set(p.x, Math.max(.3, p.y), p.z); ps.emitter.quaternion.setFromUnitVectors(_z, _up); ps.emitter.scale.setScalar(1); ps.emitter.updateMatrixWorld(true);
  const col = new THREE.Color(c); if (tipo === 'hielo') col.lerp(new THREE.Color(0x7fd0ff), .5); const b = tipo === 'energia' ? 1.8 : tipo === 'roca' ? .9 : 1.25;
  ps.startColor = new ConstantColor(new Vector4(col.r * b, col.g * b, col.b * b, 1)); ps.startSpeed = iv([2.5 * fuerza, 6.5 * fuerza]); ps.startSize = iv([.09 * tam, .22 * tam]);
  ps.emissionBursts[0].count = new ConstantValue(Math.max(2, Math.round(n * CAL.part * 1.6))); ps.restart(); ps.play(); return true; }
/* esquirlas 3D: fragmentos del mismo material que salen volando con gravedad, rebotan y se apagan */
export function esquirlas(p, nombre = 'esquirla', c = 0xffffff, tipo = 'energia', n = 10, fuerza = 1, tam = 1) { const C = CU[nombre]; if (!C) return; if ((nombre === 'esquirla' || nombre === 'cristal') && ENJ_ON) { try { if (enjambre(p, nombre, c, tipo, n, fuerza, tam)) return; } catch (e) { ENJ_ON = false; console.warn('enjambre', e); } } const k = nombre + tipo + c;
  let E = ESQ[k]; if (!E) { const im = new THREE.InstancedMesh(C.geo, matCuerpo(c, tipo, nombre), 40); im.frustumCulled = false; im.castShadow = false; im.count = 40; const d = []; for (let i = 0; i < 40; i++) { d.push({ p: new THREE.Vector3(0, -50, 0), u: new THREE.Vector3(), w: new THREE.Vector3(), r: new THREE.Euler(), s: 0, t: 9 }); _o.position.set(0, -50, 0); _o.scale.setScalar(0); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); } sc.add(im); E = ESQ[k] = { im, d }; }
  for (let j = 0; j < n; j++) { let e = E.d[0]; for (const x of E.d) if (x.t > e.t) e = x; const a = Math.random() * 6.283, v = (2 + Math.random() * 4.5) * fuerza;
    e.p.set(p.x, Math.max(.3, p.y), p.z); e.u.set(Math.cos(a) * v, (2.5 + Math.random() * 5) * fuerza, Math.sin(a) * v); e.w.set(Math.random() * 16 - 8, Math.random() * 16 - 8, Math.random() * 16 - 8); e.s = (.08 + Math.random() * .13) * tam; e.t = 0; } }
function esquirlasPaso(dt) { for (const k in ESQ) { const E = ESQ[k]; let mov = false; E.d.forEach((e, i) => { if (e.t > 1.3) return; mov = true; e.t += dt; e.u.y -= 18 * dt; e.p.addScaledVector(e.u, dt); e.r.x += e.w.x * dt; e.r.y += e.w.y * dt; e.r.z += e.w.z * dt;
    if (e.p.y < e.s * .5) { e.p.y = e.s * .5; e.u.y = Math.abs(e.u.y) * .3; e.u.x *= .6; e.u.z *= .6; }
    const f = e.t > .8 ? Math.max(0, 1 - (e.t - .8) / .5) : 1; _o.position.copy(e.p); _o.rotation.copy(e.r); _o.scale.setScalar(e.s * f); _o.updateMatrix(); E.im.setMatrixAt(i, _o.matrix); }); if (mov) E.im.instanceMatrix.needsUpdate = true; } }
/* estelas para los cuerpos en vuelo */
export function estela(c, vida = .2) { const e = ESTELAS.find(x => x.libre) || null; if (!e) return null; e.libre = false; e.c.color(c); e.c.vida = vida; e.c.pts.length = 0; return e; }
export function soltarEstela(e) { if (e) e.libre = true; }
/* medialuna 3D con volumen que barre en el arco (la plana de antes queda debajo, más tenue, como brillo) */
function tajo3d(p, dir, c, r, d, arco) { { const cc = new THREE.Color(c); if (cc.r + cc.g + cc.b > 2.6) return; }   /* g164 · el corte blanco de apoyo no lleva cuerpo 3D (era el «arco blanco»); manda el del color */ const o = TAJOS.find(x => x.libre) || TAJOS[0]; if (!o) return; o.libre = false; o.t = 0; o.d = d * 1.15; o.c = c; o.r = r; o.arco = arco; o.p = p.clone(); o.dir = dir.clone().setY(0); if (o.dir.lengthSq() < 1e-4) o.dir.set(0, 0, 1); o.dir.normalize(); o.m.visible = true; { const cc = saturado(c); o.m.material.emissive.copy(cc); o.m.material.color.copy(cc).multiplyScalar(.12); if (o.m.material.uniforms) o.m.material.uniforms.uRuido.value = 2.5; o.c = cc.getHex(); }   /* g174 · hoja oscura con vetas de energía y borde encendido: antes era una lámina de un solo color */   /* g164 · color de la clase saturado, no lavanda casi blanca */ o.sg = Math.random() < .5 ? 1 : -1; o.inc = (Math.random() - .5) * .2; o.p.y = Math.max(.95, o.p.y); }
function tajosPaso(dt) { for (const o of TAJOS) { if (o.libre) continue; o.t += dt; const k = Math.min(1, o.t / o.d); const ry = Math.atan2(o.dir.x, o.dir.z) + o.sg * (k - .45) * o.arco * .9;
    o.m.rotation.set(0, ry, o.inc + .08 * o.sg);   /* g169 · menos inclinación: la punta no queda cortada por el piso */ o.m.position.copy(o.p).addScaledVector(o.dir, -o.r * .55); const s = o.r * .62 * (.7 + .45 * Math.sin(Math.min(1, k * 1.4) * Math.PI * .5)); o.m.scale.set(s, s * (1 + k * .3), s);
    o.m.material.opacity = k < .12 ? k / .12 : k < .55 ? 1 : Math.pow(1 - (k - .55) / .45, 1.3); if (o.m.material.uniforms) o.m.material.uniforms.uCol.value.set(o.c);   /* opaco en el barrido, se apaga al final */ o.m.material.emissiveIntensity = 1.15 * (1 - k * .5); if (k >= 1) { o.libre = true; o.m.visible = false; } } }
export function fenixDbg() { return FENIX.map(o => ({ libre: o.libre, t: +(o.t || 0).toFixed(2), vis: o.g.visible, p: o.g.position.toArray().map(v => +v.toFixed(2)), s: +o.g.scale.x.toFixed(2) })); }
/* =====================================================================
   g183 · LENGUAJE DEL TANQUE: tierra que se levanta y brasa que asoma. Tres piezas, cada una en UNA llamada de dibujo:
   losas (las placas hexagonales del piso saltan en aro, abanico o línea), estallido (agujas sólidas hacia donde va el golpe) y proa (la presión
   delante de la embestida). Son mallas opacas con silueta propia, no partículas sumadas a blanco.
   ===================================================================== */
let LOS = null, EST = null; const LOSD = [], ESTD = [], _l = new THREE.Object3D(), _lq = new THREE.Quaternion(), _lx = new THREE.Vector3();
export function iniciarTierra() { if (LOS) return; const N = CAL.nivel === 'low' ? 90 : CAL.nivel === 'high' ? 230 : 180, g = new THREE.CylinderGeometry(1, .8, 1, 6, 1).toNonIndexed(); g.computeVertexNormals(); g.translate(0, .5, 0);
  const cal = new THREE.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aCal', cal);
  const m = new THREE.MeshStandardMaterial({ color: 0x6b6168, roughness: .95, flatShading: true });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCal; varying float vCal; varying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCal = aCal; vLp = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCal; varying vec3 vLp;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float lado = 1. - smoothstep(.96, .995, vLp.y), b = pow(smoothstep(.85, .0, vLp.y), 1.7), v = step(.86, abs(sin(vLp.x * 7. + sin(vLp.y * 9.) * 1.1 + vLp.z * 5.))) * .45 * smoothstep(1., .3, vLp.y); totalEmissiveRadiance += mix(vec3(.75, .07, .005), vec3(1.7, .55, .08), b) * vCal * lado * (b + v); diffuseColor.rgb *= mix(1., .42, lado); }`); };
  LOS = new THREE.InstancedMesh(g, m, N); LOS.frustumCulled = false; LOS.castShadow = true; LOS.receiveShadow = true; LOS.renderOrder = 3; LOS.visible = false; for (let i = 0; i < N; i++) LOSD.push({ t: 9, d: 1, x: 0, z: 0, r: .3, h: .3, ry: 0, ix: 0, iz: 0 }); sc.add(LOS);
  const E = CAL.nivel === 'low' ? 40 : 72, ge = new THREE.ConeGeometry(1, 1, 4, 1).toNonIndexed(); ge.translate(0, .5, 0); ge.rotateX(Math.PI / 2);
  EST = new THREE.InstancedMesh(ge, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: {}, vertexShader: 'varying float vZ; varying vec3 vK; void main(){ vZ = position.z; vK = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }'.replace('varying float vZ;', '#ifndef USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif\nvarying float vZ;'),
    fragmentShader: 'varying float vZ; varying vec3 vK; void main(){ gl_FragColor = vec4(mix(vK * 1.5 + vec3(.5, .26, .05), vK * vec3(.75, .3, .15), smoothstep(.0, .75, vZ)), 1.); }' }), E); EST.setColorAt(0, new THREE.Color(1, 1, 1)); EST.frustumCulled = false; EST.renderOrder = 6; EST.visible = false; for (let i = 0; i < E; i++) ESTD.push({ t: 9, d: .2, p: new THREE.Vector3(), q: new THREE.Quaternion(), l: 1, a: .05 }); sc.add(EST); }
function losa(x, z, r, h, esp, vida, dx, dz, inc, cal) { let e = LOSD[0], k = 0; for (let i = 0; i < LOSD.length; i++) { const v = LOSD[i].t / LOSD[i].d; if (v > k) { k = v; e = LOSD[i]; } } e.t = -esp; e.d = vida; e.x = x; e.z = z; e.r = r; e.h = h; e.ry = Math.random() * 6.283; e.ix = dz * inc; e.iz = -dx * inc; e.cal = cal; }
/* tipo: aro (r = radio), abanico (dir, r = alcance, ang = medio ángulo) o linea (dir, r = largo). La ola avanza a «vel» m/s y cada placa se hunde sola */
export function losas(p, o = {}) { if (!LOS) return; const { tipo = 'aro', r = 1.5, dir, ang = .55, alto = .3, vel = 11, vida = .75, cal = 1, tam = .2 } = o, F = CAL.nivel === 'low' ? .6 : 1, a0 = dir ? Math.atan2(dir.x, dir.z) : 0, pone = (d, a, h) => { const s = Math.sin(a), c = Math.cos(a); losa(p.x + s * d, p.z + c * d, tam * (.75 + Math.random() * .5), h * (.7 + Math.random() * .6), d / vel, vida * (.85 + Math.random() * .35), s, c, .35 + Math.random() * .3, cal); };
  if (tipo === 'aro') { const n = Math.max(5, Math.round(r * 6.283 / (tam * 2.3) * F)), j = Math.random() * 6; for (let i = 0; i < n; i++) pone(r * (.92 + Math.random() * .16), j + i / n * 6.283, alto); }
  else for (let d = tam * 1.6; d < r; d += tam * (tipo === 'linea' ? 1.5 : 2)) { const m = tipo === 'linea' ? 2 : Math.max(1, Math.round(d * ang * 2 / (tam * 2.2) * F)); for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - 1) * 2 - 1 : 0; pone(d, tipo === 'linea' ? a0 + Math.atan2(u * tam * 1.15, d) : a0 + u * ang, alto * (.45 + .55 * Math.sin(Math.min(1, d / r) * 2.4))); } } }
/* agujas de brasa hacia «dir»: lo que se ve en el cuadro del impacto */
export function estallido(p, dir, c = 0xff7a1a, k = 1, abre = .6) { if (!EST) return; const n = Math.round((CAL.nivel === 'low' ? 7 : 11) * Math.min(1.4, .6 + k * .4)), C = saturado(c); _lx.copy(dir).normalize(); _lq.setFromUnitVectors(_z, _lx);
  for (let i = 0; i < n; i++) { let e = ESTD[0], v = 0; for (const x of ESTD) if (x.t / x.d > v) { v = x.t / x.d; e = x; } const a = i / n * 6.283 + Math.random() * .5, b = (i % 3 === 0 ? .25 : 1) * abre * (.6 + Math.random() * .7); e.t = 0; e.d = .13 + Math.random() * .1; e.p.copy(p);
    _lx.set(Math.cos(a) * Math.sin(b), Math.sin(a) * Math.sin(b), Math.cos(b)); e.q.copy(_lq).multiply(new THREE.Quaternion().setFromUnitVectors(_z, _lx)); e.l = (i % 3 === 0 ? 1.15 : .45 + Math.random() * .45) * k; e.a = (.018 + Math.random() * .022) * (.6 + k * .5); EST.setColorAt(ESTD.indexOf(e), _c.copy(C).multiplyScalar(i % 3 === 0 ? 1.25 : .9)); } EST.instanceColor.needsUpdate = true; }
function tierraPaso(dt) { if (LOS) { let viva = false; for (let i = 0; i < LOSD.length; i++) { const e = LOSD[i]; if (e.t >= e.d) { if (!e.fin) { e.fin = 1; _l.scale.setScalar(0); _l.position.set(0, -5, 0); _l.updateMatrix(); LOS.setMatrixAt(i, _l.matrix); viva = true; } continue; } viva = true; e.fin = 0; e.t += dt; const t = e.t; let y = 0; if (t > 0) { const s = Math.min(1, t / .1), b = Math.max(0, (t - e.d * .6) / (e.d * .4)); y = (1 - Math.pow(1 - s, 3)) * (1 + .25 * Math.sin(Math.min(1, t / .22) * Math.PI)) * (1 - b * b); }
      _l.position.set(e.x, .02 + (y - 1) * e.h, e.z); _l.rotation.set(e.ix * y, e.ry, e.iz * y); _l.scale.set(e.r, e.h, e.r); if (t <= 0 || y <= .01) _l.scale.setScalar(0); _l.updateMatrix(); LOS.setMatrixAt(i, _l.matrix); LOS.geometry.attributes.aCal.array[i] = e.cal * Math.max(0, 1 - Math.max(0, t) / (e.d * .75)); }
    LOS.visible = viva; if (ESC) ESC.renderOrder = viva ? 3 : 0;   /* las piedras que tapan al Tanque no le encienden la silueta celeste */ if (viva) { LOS.instanceMatrix.needsUpdate = true; LOS.geometry.attributes.aCal.needsUpdate = true; } }
  if (EST) { let viva = false; for (let i = 0; i < ESTD.length; i++) { const e = ESTD[i]; if (e.t >= e.d) { if (!e.fin) { e.fin = 1; _l.scale.setScalar(0); _l.updateMatrix(); EST.setMatrixAt(i, _l.matrix); viva = true; } continue; } viva = true; e.fin = 0; e.t += dt; const k = Math.min(1, e.t / e.d), sale = 1 - Math.pow(1 - Math.min(1, k * 2.2), 3), cola = Math.pow(k, 2.2) * .95; _l.quaternion.copy(e.q); _l.position.set(0, 0, (.12 + cola) * e.l).applyQuaternion(e.q).add(e.p); const w = e.a * (1 - k * k); _l.scale.set(w, w, Math.max(.001, (sale - cola) * e.l)); _l.updateMatrix(); EST.setMatrixAt(i, _l.matrix); }
    EST.visible = viva; if (viva) EST.instanceMatrix.needsUpdate = true; } }
/* proa: casco de aire caliente delante de los cuernos. Quien la usa la mueve y le pone la fuerza en uF (0 a 1) */
const PROA = [];   /* una por luchadora: en el espejo las dos pueden embestir a la vez */
export function proa(j = 0) { if (PROA[j]) return PROA[j]; const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(.02 + .92 * Math.pow(u, .62), -u * 1.5)); } const g = new THREE.LatheGeometry(pts, 28); g.rotateX(Math.PI / 2);
  const m = PROA[j] = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uF: { value: 0 }, uTiempo: { value: 0 }, uC: { value: new THREE.Color(1, .38, .06) } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float uF, uTiempo; uniform vec3 uC; varying vec2 vUv; varying vec3 vN, vV; ${RUIDO}
      void main(){ float u = vUv.y, f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.6), t = mod(uTiempo, 100.); float r = n2(vec2(vUv.x * 26., u * 2.6 - t * 9.)) * .6 + n2(vec2(vUv.x * 60., u * 5. - t * 15.)) * .4; float l = smoothstep(.5, .78, r) * (1. - smoothstep(.45, 1., u)); float pun = 1. - smoothstep(0., .16, u);
        float a = (l * (.35 + f) + f * .3 * (1. - smoothstep(.2, .8, u)) + pun * .5) * uF; gl_FragColor = vec4(uC * (1. + pun * .8) * a, a); }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 7; sc.add(m); return m; }
/* columnas de basalto apretadas: la montaña que se levanta. n prismas juntos, el del medio más alto, abiertos hacia «dir» */
export function columnas(p, n = 5, alto = 1.4, dir, vida = 1.5) { if (!LOS) return; if (CAL.nivel === 'low') n = Math.ceil(n * .6); const j = Math.random() * 6; for (let i = 0; i < n; i++) { const a = j + i * 2.4, d = i ? .17 + .1 * Math.sqrt(i) : 0, s = Math.sin(a), c = Math.cos(a), h = alto * (i ? .4 + .45 * Math.random() : 1); losa(p.x + s * d, p.z + c * d, .15 + .05 * Math.random(), h, i * .012, vida * (.9 + Math.random() * .2), s * .5 + (dir ? dir.x : 0), c * .5 + (dir ? dir.z : 0), .2, 1); } }
/* caparazón de guardia: siete placas hexagonales curvas delante del pecho. a = bordes, b = relleno apenas visible */
let G_CAP = null;
export function caparazon() { if (!G_CAP) { const mk = (r0, r1) => { const pos = [], idx = [], v = new THREE.Vector3(); for (let i = 0; i < 7; i++) { const a = i ? (i - 1) * Math.PI / 3 + Math.PI / 6 : 0, D = i ? .46 : 0, cx = Math.cos(a) * D, cy = Math.sin(a) * D, b = pos.length / 3; for (let k = 0; k < 6; k++) for (const r of [r0, r1]) { const x = cx + Math.cos(k * Math.PI / 3) * r, y = cy + Math.sin(k * Math.PI / 3) * r; v.set(x, y, .82 - (x * x * .55 + y * y * .3)); pos.push(v.x, v.y, v.z); } for (let k = 0; k < 6; k++) { const q = b + k * 2, w = b + (k + 1) % 6 * 2; idx.push(q, q + 1, w, q + 1, w + 1, w); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; }; G_CAP = [mk(.205, .25), mk(.001, .2)]; }
  const m = i => { const x = new THREE.Mesh(G_CAP[i], new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: i ? .14 : .9 })); x.renderOrder = 7 - i; return x; }; const g = new THREE.Group(), a = m(0), b = m(1); g.add(b, a); return { g, a, b }; }
