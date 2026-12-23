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
  receta('humo', 4, { tile: [T.humo, T.humo2], n: n(9), vida: [.9, 1.6], vel: [.8, 2.4], tam: [1, 1.8], add: false, forma: () => new SphereEmitter({ radius: .5 }), beh: () => [new SizeOverLife(curva(.6, 1.3, 1.8, 2.1)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(1.2)), new SpeedOverLife(curva(1, .5, .2, .1)), new ColorOverLife(FADE_IN), new RotationOverLife(iv([-.6, .6]))] });
  receta('tierra', 4, { tile: T.tierra, n: n(10), vida: [.5, .8], vel: [4, 8], tam: [.25, .5], add: false, forma: () => new ConeEmitter({ radius: .4, angle: .9 }), beh: () => [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(18)), new ColorOverLife(FADE), new RotationOverLife(iv([-6, 6]))] });
  /* g163 · impacto en 3 capas con flipbook: núcleo (puff), estrías y chispas (explosión), anillo de choque y humo oscuro */
  receta('fPuff', n(8), { flip: [66, 120], n: 1, vida: .42, vel: 0, tam: [1.5, 1.9], rot: [0, 6.283] });
  receta('fEstria', n(8), { flip: [18, 58], n: 1, vida: .5, vel: 0, tam: [2, 2.6], rot: [0, 6.283] });
  receta('fAnillo', n(5), { flip: [146, 186], n: 1, vida: .4, vel: 0, tam: [2.6, 3.2], rot: [0, 6.283], modo: RenderMode.HorizontalBillBoard });
  receta('fHumo', n(8), { flip: [96, 127], n: n(3), vida: [.8, 1.2], vel: [.4, 1.2], tam: [1.3, 2], add: false, rot: [0, 6.283], forma: () => new SphereEmitter({ radius: .4, thickness: 1 }), beh: () => [new ApplyForce(new QV3(0, 1, 0), new ConstantValue(.8)), new SizeOverLife(new PiecewiseBezier([[new Bezier(.7, 1, 1.2, 1.35), 0]]))] });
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
export function sale(nombre, p, c = 0xffffff, o = {}) {
  const L = PISC[nombre]; if (!L) return; let s = L[0];
  for (const x of L) if (x.t < s.t) s = x;
  s.t = reloj; const ps = s.ps; ps.emitter.position.set(p.x, p.y, p.z);
  if (o.dir) { _q.setFromUnitVectors(_z, o.dir.clone().normalize()); ps.emitter.quaternion.copy(_q); } else if (o.arriba) ps.emitter.quaternion.setFromUnitVectors(_z, _up); else ps.emitter.quaternion.identity();
  ps.emitter.scale.setScalar(o.esc || 1); ps.emitter.updateMatrixWorld(true);
  _c.set(c); const b = o.brillo ?? 1.6; ps.startColor = new ConstantColor(new Vector4(_c.r * b, _c.g * b, _c.b * b, o.alfa ?? 1));
  if (o.tam) ps.startSize = iv(o.tam);
  ps.restart(); ps.play();
}

/* ---------- combinaciones listas para el juego ---------- */
export function impacto(p, dir, c, fuerte) {
  sale('chispas', p, c, { dir, esc: fuerte ? 1.25 : 1, brillo: 2 });
  sale('destello', p, 0xffffff, { esc: fuerte ? 1.1 : .7, brillo: 1.2 });
  sale('nucleo', p, c, { esc: fuerte ? 1.2 : .8 });
  if (fuerte) { sale('aroV', p, c, { esc: 1.2 }); sale('polvo', V(p.x, .1, p.z), 0xd8d0c0, { arriba: 1, alfa: .55, brillo: 1 }); sale('sombra', V(p.x, .06, p.z), 0x000000, { esc: 1.6, alfa: .7, brillo: 1 }); luz(p, c, 3.5, .16); }
}
export function parada(p) { sale('runa', p, 0xbff4ff, { brillo: 2 }); sale('chispas', p, 0xdffaff, { esc: 1.3, brillo: 2.2 }); sale('destello', p, 0xffffff, { esc: 1.5 }); sale('aro', V(p.x, .06, p.z), 0xbff4ff, { esc: 1.4 }); }
export function explosion(p, c = 0xff7a2a, r = 2.4) {
  const s = V(p.x, .05, p.z);
  sale('fuego', V(p.x, .5, p.z), 0xffffff, { esc: r / 2.4, brillo: 1.25 }); sale('humo', V(p.x, .9, p.z), 0x3a3430, { esc: r / 2.4, alfa: .8, brillo: 1 });
  sale('tierra', s, 0x8a7458, { arriba: 1, brillo: 1 }); sale('aro', s, c, { esc: r * .9, brillo: 1.6 }); sale('quemado', s, 0x140a06, { esc: r * 1.15, brillo: 1, alfa: .9 });
  sale('destello', V(p.x, .8, p.z), 0xfff0c8, { esc: r * .5, brillo: 1.1 }); sale('nucleo', V(p.x, .6, p.z), c, { esc: r * .6, brillo: 1.1 });
  sale('nucleo', V(p.x, .7, p.z), 0xffffff, { esc: r * .35, brillo: 3 }); luz(V(p.x, .9, p.z), c, 4 + r * 1.5, .25); marca(p, 'grieta', r * 1.15, c, 5.5); escombros(p, Math.round(3 + r * 1.5), .7 + r * .15, .9);   /* g152 */
}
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
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(.85, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64);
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
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: modo === 2 ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { mapa: { value: TEX }, uT: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) }, uB: { value: 2 }, uTile: { value: tileUV(tile) }, uTile2: { value: tileUV(T.runa) }, uTiempo: { value: 0 }, uArco: { value: 1.2 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D mapa; uniform float uT, uB, uTiempo, uArco; uniform vec3 uC; uniform vec4 uTile, uTile2; varying vec2 vUv; ${RUIDO}
      vec4 tile(vec4 t, vec2 q){ return texture2D(mapa, t.xy + fract(q) * t.zw); }
      void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float e = 1. - pow(1. - clamp(uT, 0., 1.), 4.);   /* easeOut */
        float ru = fbm(vec2(a * 2.2 + uTiempo * .7, r * 3. - uTiempo * 1.5));
        ${modo === 0 ? `float bor = smoothstep(e - .22, e - .03, r) * (1. - smoothstep(e, e + .02, r));
          float tx = tile(uTile, vec2(a / 6.2831 + uTiempo * .35, r * .9 - uTiempo * .6)).a;
          float dis = smoothstep(uT * .95 - .05, uT * .95 + .12, ru);   /* se erosiona por los bordes al final */
          float al = bor * (.45 + .9 * tx) * dis; vec3 col = mix(uC, vec3(1.), pow(bor, 6.) * .7) * uB;
          if (r > 1.) discard; gl_FragColor = vec4(col * al, al);` : ''}
        ${modo === 1 ? `float ang = abs(a - 1.5708); float arco = 1. - smoothstep(uArco * .8, uArco, ang); float bor = smoothstep(.55, .78, r) * (1. - smoothstep(.9, 1., r));
          float tx = tile(uTile, vec2(a * .4 - uTiempo * 2.5, r)).a; float cab = smoothstep(-uArco + uT * uArco * 2.6 - .5, -uArco + uT * uArco * 2.6, (a - 1.5708));   /* barre de un lado al otro */
          float dis = smoothstep(uT - .1, uT + .15, ru); float al = arco * bor * cab * (.5 + tx) * dis; gl_FragColor = vec4(mix(uC, vec3(1.), pow(bor, 4.) * .6) * uB * al, al);` : ''}
        ${modo === 2 ? `float rim = smoothstep(.9, .96, r) * (1. - smoothstep(.98, 1., r)); float fill = (1. - smoothstep(uT - .03, uT, r)) * .28; float frente = smoothstep(uT - .08, uT, r) * (1. - smoothstep(uT, uT + .01, r));
          float rn = tile(uTile2, vec2(cos(uTiempo) * p.x - sin(uTiempo) * p.y, sin(uTiempo) * p.x + cos(uTiempo) * p.y) * .5 + .5).a * .18;
          float al = clamp(rim * .9 + fill + frente * .8 + rn * (1. - r), 0., 1.); if (r > 1.) discard; gl_FragColor = vec4(mix(uC, vec3(1.), rim * .4 + frente * .5), al * (.75 + .25 * sin(uTiempo * 12.)));` : ''}
        ${modo === 3 ? `float lado = 1. - smoothstep(.65, 1., abs(p.x)); float alto = smoothstep(-1., -.6, p.y) * (1. - smoothstep(.5, 1., p.y));
          float tx = tile(uTile, vec2(vUv.x * 1.4 + sin(uTiempo * 3.) * .1, vUv.y * 1.2 - uTiempo * 2.2)).a; float dis = smoothstep(.25, .55, fbm(vec2(vUv.x * 4., vUv.y * 3. - uTiempo * 3.)));
          float glow = pow(1. - clamp(length(vec2(p.x * 1.1, p.y * .7)), 0., 1.), 1.6); float al = (lado * alto * tx * dis * 1.3 + glow * .45 * (.6 + .4 * sin(uTiempo * 18. + p.y * 6.))) * uT; gl_FragColor = vec4(mix(uC, vec3(1.), tx * .5) * uB * al, al);` : ''}
      }` });
}
const ONDAS = [], CORTES = [], TELES = [], LUCES = [];
let G_PLANO = null;
function plano() { return G_PLANO || (G_PLANO = new THREE.PlaneGeometry(2, 2)); }
function piscina(L, n, tile, modo) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(plano(), matOnda(tile, modo)); m.visible = false; m.frustumCulled = false; m.renderOrder = modo === 2 ? 3 : 7; sc.add(m); L.push({ m, t: 1, d: 1, libre: true }); } }
function tomar(L) { let s = L[0]; for (const x of L) { if (x.libre) { s = x; break; } if (x.t / x.d > s.t / s.d) s = x; } return s; }
export function iniciarPremium() {
  piscina(ONDAS, CAL.ondas, T.giro, 0); piscina(CORTES, CAL.cortes, T.traza, 1); piscina(TELES, 6, T.aro, 2);
  for (let i = 0; i < CAL.luces; i++) { const l = new THREE.PointLight(0xffffff, 0, 7, 2); l.position.set(0, -50, 0); sc.add(l); LUCES.push({ l, t: 1, d: 1, I: 0 }); }   /* siempre en escena: no recompila */
}
/* onda de energía en el piso (con disolución) */
export function onda(p, c, r = 3, d = .5, b = 2.2) { if (!ONDAS.length) return; const o = tomar(ONDAS); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x, .09, p.z); o.m.rotation.set(-Math.PI / 2, 0, Math.random() * 6.28); o.m.scale.setScalar(r); o.m.material.uniforms.uC.value.set(c); o.m.material.uniforms.uB.value = b * .45; }   /* g164 · la onda del piso queda de guía, no como disco claro */
/* corte en arco (barrido con estela de energía), orientado hacia dir */
export function corte2(p, dir, c, r = 2, d = .22, arco = 1.1) { if (!CORTES.length) return; const o = tomar(CORTES); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x, p.y, p.z); o.m.rotation.set(-Math.PI / 2 + .25, 0, -Math.atan2(dir.x, dir.z) + Math.PI); o.m.scale.setScalar(r); const u = o.m.material.uniforms; u.uC.value.set(c); u.uArco.value = arco; u.uB.value = TAJOS.length ? .55 : 2.4; if (TAJOS.length) tajo3d(p, dir, c, r, d, arco); }
/* telegrafía: marca en el piso que se carga del centro al borde en d segundos */
export function telegrafo(p, r, d, c) { if (!TELES.length) return null; const o = tomar(TELES); o.libre = false; o.t = 0; o.d = d; o.m.visible = true; o.m.position.set(p.x, .1, p.z); o.m.rotation.set(-Math.PI / 2, 0, 0); o.m.scale.setScalar(r); o.m.material.uniforms.uC.value.set(c); return o; }
/* luz de impacto: baña el piso y las piedras por un instante */
export function luz(p, c, I = 6, d = .22) { if (!LUCES.length) return; let s = LUCES[0]; for (const x of LUCES) if (x.t / x.d > s.t / s.d) s = x; s.t = 0; s.d = d; s.I = I; s.l.color.set(c); s.l.position.set(p.x, Math.max(.8, p.y), p.z); }
/* capas: núcleo HDR (blanco > 1) + energía de color saturada + contraste oscuro en el piso */
export function capas(p, c, esc = 1, o = {}) {
  sale('nucleo', p, c, { esc: .55 * esc, brillo: 1.4 }); sale('destello', p, c, { esc: 1 * esc, brillo: 1.6 });   /* g164 · el núcleo toma el color y es chico: no más centro blanco quemado */
  sale('chispas', p, c, { dir: o.dir || new THREE.Vector3(0, 1, 0), esc: esc, brillo: 2.4 }); sale('sombra', new THREE.Vector3(p.x, .06, p.z), 0x000000, { esc: 2.2 * esc, alfa: .9, brillo: 1 });
  if (o.onda !== false) onda(p, c, 2.2 * esc, .45); luz(p, c, 5 * esc, .2);
}
/* aura de cuerpo con shader (dos planos cruzados que siguen al personaje) */
const AURAS_U = [];
export class Aura {
  constructor(tile = T.rayo) { this.g = new THREE.Group(); this.ms = []; for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(plano(), matOnda(tile, 3)); m.rotation.y = i * Math.PI / 2; m.scale.set(.85, 1.25, 1); m.frustumCulled = false; m.renderOrder = 7; this.g.add(m); this.ms.push(m); } this.g.visible = false; sc.add(this.g); this.k = 0; AURAS_U.push(this); }
  poner(c) { for (const m of this.ms) { m.material.uniforms.uC.value.set(c); m.material.uniforms.uB.value = 3.6; } }
  actualizar(dt, on, pos, y = 0) { this.k += ((on ? 1 : 0) - this.k) * Math.min(1, dt * 6); this.g.visible = this.k > .02; if (!this.g.visible) return; this.g.position.set(pos.x, 1.05 + y, pos.z); this.g.rotation.y += dt * 1.5; for (const m of this.ms) m.material.uniforms.uT.value = this.k; }
}
export function actualizar(dt) { reloj += dt; if (BR) BR.update(dt);
  for (const L of [ONDAS, CORTES, TELES]) for (const o of L) { if (o.libre) continue; o.t += dt; const u = o.m.material.uniforms; u.uT.value = Math.min(1, o.t / o.d); u.uTiempo.value = reloj; if (o.t >= o.d) { o.libre = true; o.m.visible = false; } }
  for (const s of LUCES) { if (s.t >= s.d) { s.l.intensity = 0; continue; } s.t += dt; const k = s.t / s.d; s.l.intensity = s.I * Math.pow(1 - Math.min(1, k), 2); }
  for (const a of AURAS_U) a.ms.forEach(m => m.material.uniforms.uTiempo.value = reloj); for (const c of CINTAS) c.actualizar(dt); rayos(dt);
  for (const o of MARCAS) { if (o.libre) continue; o.t += dt; const u = o.m.material.uniforms; u.uT.value = Math.min(1, o.t / o.d); u.uTiempo.value = reloj; if (o.t >= o.d) { o.libre = true; o.m.visible = false; } } escombrosPaso(Math.min(dt, .05)); escarchaPaso(dt); disuelvePaso(dt); rayos3Paso(dt); esquirlasPaso(Math.min(dt, .05)); tajosPaso(dt); fenixPaso(Math.min(dt, .05)); }
/* =====================================================================
   g152 · TERRENO REACTIVO: marcas que quedan en el piso (grietas incandescentes, cráteres quemados, círculos rúnicos)
   se enfrían del blanco al color y al carbón, y se borran solas. Escombros con gravedad (rocas del kit de la arena).
   ===================================================================== */
const MARCAS = [];
function matMarca() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
    uniforms: { mapa: { value: TEX }, uT: { value: 1 }, uC: { value: new THREE.Color(1, .5, .2) }, uTipo: { value: 0 }, uSem: { value: 0 }, uCal: { value: .35 }, uQ: { value: tileUV(T.quemado) }, uR: { value: tileUV(T.runa) }, uTiempo: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D mapa; uniform float uT, uTipo, uSem, uCal, uTiempo; uniform vec3 uC; uniform vec4 uQ, uR; varying vec2 vUv; ${RUIDO}
      vec4 tile(vec4 t, vec2 q){ return texture2D(mapa, t.xy + clamp(q, .01, .99) * t.zw); }
      void main(){ vec2 p = vUv * 2. - 1.; float r = length(p); if (r > 1.) discard; float a = atan(p.y, p.x);
        float rot = uSem * 6.28; vec2 q = vec2(cos(rot) * p.x - sin(rot) * p.y, sin(rot) * p.x + cos(rot) * p.y);
        float calor = pow(1. - smoothstep(0., uCal, uT), 1.6);                /* se enfría */
        float fin = 1. - smoothstep(.72, 1., uT);                            /* y se borra */
        float bor = fbm(q * 2.6 + uSem * 13.) * .35;
        float quem = tile(uQ, q * .5 + .5).a; float mancha = (1. - smoothstep(.45, 1., r + bor)) * (.55 + .45 * quem);
        vec3 col = vec3(0.); float al = 0.;
        if (uTipo < .5) {   /* grietas: líneas finas que salen del centro */
          float g1 = abs(fbm(vec2(a * 3.1 + uSem * 7., r * 2.)) - .5), g2 = abs(fbm(q * 4.3 + 3.7) - .5);
          float gr = (1. - smoothstep(.0, .035, g1)) * smoothstep(.08, .3, r) + (1. - smoothstep(.0, .03, g2)) * .8;
          gr *= 1. - smoothstep(.65, .95, r + bor * .4);
          col = mix(uC * 2.6, vec3(3., 2.6, 2.), calor * .6) * (gr * (.25 + 1.6 * calor)); al = max(mancha * .72, gr * (.4 + .6 * calor));
        } else if (uTipo < 1.5) {   /* cráter: anillo hundido oscuro con brasas */
          float aro = smoothstep(.45, .7, r + bor * .5) * (1. - smoothstep(.75, .98, r + bor * .5)); float bra = step(.72, n2(q * 9. + uSem * 5.)) * (1. - smoothstep(.2, .85, r));
          col = uC * (2.4 * bra * calor + aro * .6 * calor) + vec3(2.6, 1.8, 1.) * calor * (1. - smoothstep(0., .35, r)); al = max(mancha * .85, aro * .6);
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
  o.m.position.set(p.x, .115 + MARCAS.indexOf(o) * .002, p.z); o.m.scale.setScalar(r); const u = o.m.material.uniforms; u.uTipo.value = tipo === 'crater' ? 1 : tipo === 'runa' ? 2 : 0; u.uSem.value = Math.random(); u.uC.value.set(c); u.uCal.value = cal ?? (tipo === 'runa' ? .55 : .35); u.uT.value = 0; return o; }   /* g159 · devuelve la marca para poder apagarla antes */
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
   g154 · FÉNIX: ave de fuego hecha con la textura «llama» de Kenney. Alas con sombreador propio (aletean, el fuego sube
   por la textura y se disuelve en los bordes), cuerpo HDR, 3 colas de cinta (oro, naranja, carmesí) y estela de chispas.
   Vuela en arco y cae en picada sobre el punto. Pool de 2 (se reutiliza, nunca se compila un sombreador en pleno combate).
   ===================================================================== */
function matAla() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide,   /* normal + HDR: saturado sobre piso claro y igual dispara el brillo */
    uniforms: { mapa: { value: TEX }, uL: { value: tileUV(T.llama) }, uF: { value: tileUV(T.fuego) }, uT: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uC1: { value: new THREE.Color(1, .82, .35) }, uC2: { value: new THREE.Color(1, .25, .08) } },
    vertexShader: `uniform float uT, uA; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float s = uv.x;   /* s = 0 en el cuerpo, 1 en la punta */
      p.y += sin(uT * 13.) * uA * s * s * 1.1 + sin(uT * 13. - 1.2) * uA * s * .25; p.z -= s * s * .35 * (1. + .5 * sin(uT * 13.));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D mapa; uniform vec4 uL, uF; uniform float uT, uB; uniform vec3 uC1, uC2; varying vec2 vUv; ${RUIDO}
      vec4 tile(vec4 t, vec2 q){ return texture2D(mapa, t.xy + clamp(q, .01, .99) * t.zw); }
      void main(){ float s = vUv.x, v = vUv.y;
        float forma = smoothstep(0., .25, v) * (1. - smoothstep(.55 + .4 * (1. - s), 1., v)) * (1. - smoothstep(.82, 1., s));   /* borde de ataque recto, plumas hacia atrás */
        vec2 q = vec2(v, fract(s * 1.4 - uT * 1.9)); float f = tile(uL, q).a * .75 + tile(uF, vec2(fract(s * 2. - uT * 2.6), v)).a * .55;
        float n = fbm(vec2(s * 5. - uT * 3., v * 4.)); float plumas = smoothstep(.25, .65, n + (1. - v) * .5 - s * .25);
        float a = forma * clamp(f * 1.1 + plumas * .6, 0., 1.) * uB; if (a < .01) discard;
        vec3 col = mix(vec3(3., 2.1, .9), mix(uC1 * 2.1, uC2 * 1.5, smoothstep(.15, .9, s + (1. - v) * .35)), smoothstep(.0, .4, s + v * .2));
        col *= .75 + .5 * f; gl_FragColor = vec4(col, clamp(a * 1.25, 0., 1.)); }` });
}
const FENIX = [];
export function iniciarFenix() { for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const geo = new THREE.PlaneGeometry(2.1, 1.05, 14, 4); geo.translate(1.05, 0, 0); geo.rotateX(-Math.PI / 2);
    const ma = matAla(); const aD = new THREE.Mesh(geo, ma), aI = new THREE.Mesh(geo, ma); aI.scale.x = -1; aD.rotation.z = .32; aI.rotation.z = -.32; aD.frustumCulled = aI.frustumCulled = false; aD.renderOrder = aI.renderOrder = 8; g.add(aD, aI);
    const cuerpo = malla(T.nucleo, 0xffd9a0, true, 1); cuerpo.material.color.setRGB(2.6, 1.5, .5); g.add(cuerpo); const cab = malla(T.brillo, 0xffffff, true, .8); cab.material.color.setRGB(3, 2.2, 1.2); cab.position.set(0, .15, .55); g.add(cab);
    g.visible = false; sc.add(g); FENIX.push({ g, ma, cuerpo, colas: [new Cinta(0xffd45c, 16, .3), new Cinta(0xff7a1a, 16, .36), new Cinta(0xff2a3a, 14, .42)], libre: true }); } }
/* vuela desde «a» hasta «b» en «d» segundos; al llegar llama a fin(b) */
export function fenix(a, b, c1 = 0xffc04a, c2 = 0xff3a1a, d = .95, fin, esc = 1) { const o = FENIX.find(x => x.libre) || FENIX[0]; if (!o) { if (fin) fin(b); return; }
  o.libre = false; o.t = 0; o.d = d; o.a = a.clone(); o.b = b.clone(); o.fin = fin; o.esc = esc; o.g.visible = true; o.g.scale.setScalar(.01); o.ma.uniforms.uC1.value.set(c1); o.ma.uniforms.uC2.value.set(c2); o.ch = 0; o.prev = a.clone();
  capas(a.clone().setY(1.4), c1, .45, { onda: false }); sale('chispasArr', a.clone().setY(.4), c1, { esc: 1.2, brillo: 2.4 }); marca(a, 'runa', 2.9, c1, 1.6, .5); luz(a.clone().setY(1.5), c1, 7, .35); return o; }   /* g161 · círculo rúnico amplio que ancla al Fénix */
function fenixPaso(dt) { for (const o of FENIX) { if (o.libre) continue; o.t += dt; const k = Math.min(1, o.t / o.d), u = k < .62 ? k / .62 : 1;
    /* trayecto: sube y avanza en arco (62 %), después picada acelerada */
    const alto = 1.5 * o.esc; let p;
    if (k < .62) { const e = 1 - Math.pow(1 - u, 2); p = new THREE.Vector3().lerpVectors(o.a, o.b, e * .78); p.y = 1.2 + Math.sin(e * Math.PI * .5) * alto; }
    else { const w = (k - .62) / .38, e = w * w; const p0 = new THREE.Vector3().lerpVectors(o.a, o.b, .78); p0.y = 1.2 + alto; p = p0.lerp(new THREE.Vector3(o.b.x, .4, o.b.z), e); }
    const dir = p.clone().sub(o.prev); if (dir.lengthSq() > 1e-5) { o.g.lookAt(o.g.position.clone().add(dir)); } o.g.position.copy(p); o.prev.copy(p);
    const nace = Math.min(1, o.t / .18); o.g.scale.setScalar(o.esc * (1 - Math.pow(1 - nace, 3)) * (k > .62 ? 1 + (k - .62) * .9 : 1));
    o.ma.uniforms.uT.value = reloj; o.ma.uniforms.uA.value = k < .62 ? .55 : .2 + (1 - k) * .4; o.ma.uniforms.uB.value = 1;
    if (o.mix) { o.mod.scale.setScalar(.3 * Math.min(1, 1.5 / Math.max(1, o.esc * (k > .62 ? 1 + (k - .62) * .9 : 1)))); o.mix.timeScale = k < .62 ? 1 : 1.9; o.mix.update(dt);   /* g162 · el cuerpo no crece más de ~1,5 veces aunque el Fénix grande escale el grupo */ const fl = .85 + .3 * Math.sin(reloj * 31 + o.t * 7) * Math.sin(reloj * 13); for (const mt of o.mats) mt.emissiveIntensity = mt.userData.base * fl * (k > .62 ? 1.25 : 1); }   /* g161 · aletea y titila; en la picada pliega más rápido */
    const atras = new THREE.Vector3(0, 0, -.7 * o.esc).applyQuaternion(o.g.quaternion).add(p), lado = new THREE.Vector3(.22 * o.esc, 0, 0).applyQuaternion(o.g.quaternion);
    o.colas.forEach((c, i) => { const off = lado.clone().multiplyScalar(i - 1); c.agrega(atras.clone().add(off), atras.clone().add(off).add(new THREE.Vector3(0, .32 * o.esc, 0))); });
    if (o.mod) { o.chA = (o.chA || 0) - dt; if (o.chA <= 0) { o.chA = CAL.fenix * .85; const sc2 = o.g.scale.x; for (const sx of [-1, 1]) { const pt = new THREE.Vector3(sx * 1.55, .05, -.15).multiplyScalar(sc2 * Math.min(1, 1.5 / Math.max(1, o.esc))).applyQuaternion(o.g.quaternion).add(p); sale('llama', pt, 0xffb040, { esc: .45 * o.esc, brillo: 1.5 }); if (Math.random() < .5) sale('chispas', pt, 0xffd45c, { esc: .3, brillo: 2 }); } } }   /* g162 · llamas en la punta de las alas (también sin el fuego de MengTo) */
    o.ch -= dt; if (o.ch <= 0) { o.ch = CAL.fenix; sale('chispas', atras, 0xffc04a, { esc: .45, brillo: 2.2 }); sale('llama', atras, 0xff9a3a, { esc: .55 * o.esc, brillo: 1.4 }); sale('humo', atras, 0x2a1208, { esc: .35 * o.esc, alfa: .55, brillo: 1 }); sale('sombra', new THREE.Vector3(p.x, .06, p.z), 0x000000, { esc: .6 * o.esc, alfa: .45 }); if (Math.random() < .35) luz(p, 0xff8a2a, 3.5, .12); }
    if (k >= 1) { o.libre = true; o.g.visible = false; const q = new THREE.Vector3(o.b.x, 0, o.b.z); if (o.fin) o.fin(q); } } }
/* rayo del cielo: 3 descargas que se ramifican + columna de luz */
export function rayoCielo(p, c = 0xc68cff, esc = 1) { const s = new THREE.Vector3(p.x, .2, p.z); const sat = new THREE.Color(c); { const h = {}; sat.getHSL(h); sat.setHSL(h.h, Math.max(.9, h.s), .42); }
  /* g164 · columna en 3 capas como Lost Ark: eje grueso del color saturado (sin tubo blanco) que cae vertical, 2 ramas más finas en ángulo,
     y un parpadeo corto; el blanco queda solo en el destello del impacto */
  rayo3d(new THREE.Vector3(p.x, 12, p.z), s, sat.getHex(), 2.6 * esc, .3); rayoPlano(new THREE.Vector3(p.x, 12, p.z), s, sat.getHex(), 1.6 * esc, .22, .45);
  for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, top = new THREE.Vector3(p.x + Math.cos(a) * 3.2 * esc, 10, p.z + Math.sin(a) * 3.2 * esc), mid = top.clone().lerp(s, .5).add(new THREE.Vector3((Math.random() - .5) * 1.2, 0, (Math.random() - .5) * 1.2));
    rayo3d(top, mid, sat.getHex(), 1.1 * esc, .24); rayo3d(mid, s, sat.getHex(), .9 * esc, .24); }
  setTimeout(() => rayo3d(new THREE.Vector3(p.x + .3, 11, p.z - .2), s, sat.getHex(), 1.6 * esc, .12), 70);
  impactoFlip(s, sat.getHex(), 1.3 * esc, { anillo: true }); capas(new THREE.Vector3(p.x, .8, p.z), c, .8 * esc, { onda: true }); sale('chispasArr', s, c, { esc: 1.6 * esc, brillo: 3 }); marca(s, 'grieta', 2.6 * esc, c, 5.5); escombros(s, 8, 1.1 * esc, 1); luz(new THREE.Vector3(p.x, 2, p.z), c, 6, .25); }
/* g163 · impacto por capas (estándar Lost Ark): núcleo claro chico + estrías del color + anillo en los grandes + humo oscuro que ancla */
export function impactoFlip(p, c, k = 1, o = {}) { const q = new THREE.Vector3(p.x, Math.max(.35, p.y), p.z);
  sale('fPuff', q, c, { esc: .5 + Math.min(k, 1.6) * .28, brillo: 1 });   /* g164 · el núcleo no crece como disco en los impactos grandes */ sale('fPuff', q, 0xffffff, { esc: .16 + k * .08, brillo: .5 });
  sale('fEstria', q, c, { esc: .45 + k * .4, brillo: 1.5 });
  if (k >= 1.2 || o.anillo) sale('fAnillo', new THREE.Vector3(p.x, .12, p.z), c, { esc: .5 + k * .45, brillo: 1.3 });
  if (o.humo !== false) sale('fHumo', new THREE.Vector3(p.x, .4, p.z), o.cHumo ?? 0x1a120c, { esc: .5 + k * .35, alfa: .8, brillo: 1 }); }
export function textura() { return TEX; }
/* plano con una casilla del atlas (escudos, marcas): devuelve una malla lista para ubicar */
export function malla(tile, c = 0xffffff, add = true, tam = 1) { const g = new THREE.PlaneGeometry(tam, tam), uv = g.attributes.uv, u0 = (tile % 4) / 4, v0 = 1 - (Math.floor(tile / 4) + 1) / 4;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .25, v0 + uv.getY(i) * .25);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TEX, color: new THREE.Color(c), transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide })); }
/* arma una vez cada receta lejos de la vista para que el celular compile todo durante la carga */
export function calentar() { for (const k in PISC) sale(k, new THREE.Vector3(40, -30, 40)); rayo(new THREE.Vector3(40, -30, 40), new THREE.Vector3(40, -28, 40)); }
/* g161 · Fénix con CUERPO 3D real: el águila de Quaternius (CC0) con su aleteo, teñida de fuego. Las alas planas de antes quedan
   escondidas en el mismo grupo (no se borran). clonar = SkeletonUtils.clone (lo pasa duelo.js). */
export function fenixModelo(gltf, clonar) { const clip = gltf.animations.find(a => a.name === 'Flying') || gltf.animations[0];
  const M = { Wings: [0xff7a24, 0xff3a00, .75], Head: [0xffb040, 0xff7a10, .9], Beak: [0xffe090, 0xffb040, .7], Claws: [0x6a2a10, 0xff3a00, .5] };   /* g162 · color de fuego con luz propia moderada: las facetas y el grosor se leen */
  for (const o of FENIX) { if (o.mod) continue; o.g.children.forEach(c => { c.visible = false; }); o.viejas = o.g.children.slice();
    const m = clonar(gltf.scene); m.scale.setScalar(.3); o.mats = [];
    m.traverse(x => { if (!x.isMesh) return; const v = M[x.material.name] || M.Wings; x.material = new THREE.MeshStandardMaterial({ color: v[0], emissive: v[1], emissiveIntensity: v[2], roughness: .45, metalness: .2, flatShading: true, side: THREE.DoubleSide }); x.material.userData.base = v[2]; o.mats.push(x.material); x.frustumCulled = false; x.castShadow = false; });
    o.g.add(m); o.mod = m; o.mix = new THREE.AnimationMixer(m); if (clip) { const ac = o.mix.clipAction(clip); ac.play(); ac.timeScale = 1.8; } } }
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
const FS_EL = `uniform float uT; uniform float uRim; uniform float uDis; uniform float uRuido; uniform float uVel; uniform vec3 uCol; uniform float uRimA;
varying vec3 vMundo; varying vec3 vNorm;
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 V = normalize(cameraPosition - vMundo); float fr = pow(1. - abs(dot(normalize(vNorm), V)), 2.6);
  vec3 q = vMundo * 2.6 + vec3(0., -uT * uVel, uT * uVel * .45); float nz = n3(q) * .65 + n3(q * 2.3) * .35;
  if (uDis > 0. && nz < uDis) discard;
  float borde = uDis > 0. ? smoothstep(uDis + .09, uDis, nz) : 0.;
  csm_Emissive = csm_Emissive * (1. - uRuido * .35 + nz * uRuido * .7) + uCol * (fr * uRim + borde * 3.5);
  if (uRimA > 0.) csm_DiffuseColor.a = mix(uRimA, .95, fr) * (.85 + .3 * nz);
}`;
const PERFIL_EL = { energia: [.75, 1, 1.4], hielo: [.7, .6, .5], metal: [.5, .2, .4], roca: [.8, 1.6, .9], viento: [.9, 1.1, 2.2] };   /* g164 · Fresnel más fino: manda el núcleo */   /* borde, ruido, velocidad */
function matElemento(base, tipo, col) { const P = PERFIL_EL[tipo] || PERFIL_EL.energia; const rim = (tipo === 'hielo' ? new THREE.Color(0x9ff0ff) : col.clone()).multiplyScalar(tipo === 'metal' ? .8 : 1.2);
  const m = new CSM({ baseMaterial: THREE.MeshStandardMaterial, vertexShader: VS_EL, fragmentShader: FS_EL, uniforms: { uT: U_T, uRimA: { value: 0 }, uRim: { value: P[0] }, uDis: { value: 0 }, uRuido: { value: P[1] }, uVel: { value: P[2] }, uCol: { value: rim } },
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
  if (tipo === 'hielo') m = new THREE.MeshStandardMaterial({ color: 0x4fb4f0, emissive: col.clone().lerp(new THREE.Color(0x1060e0), .6), emissiveIntensity: .42, roughness: .18, metalness: .05, flatShading: true });   /* g164 · hielo sólido (sin transparencia de vidrio): núcleo saturado y borde Fresnel cian */   /* g163 · cian saturado (antes blanco grisáceo: hielo fantasma) */
  else if (tipo === 'metal') { m = (CU[nombre] && CU[nombre].mat ? CU[nombre].mat.clone() : new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: .8, roughness: .3 })); m.emissive = col; m.emissiveIntensity = .55; }
  else if (tipo === 'roca') m = new THREE.MeshStandardMaterial({ color: 0x3a1a10, emissive: col, emissiveIntensity: 1.1, roughness: .9, flatShading: true });
  else if (tipo === 'viento') m = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(.75), emissive: col, emissiveIntensity: 1.05, roughness: .25, flatShading: true });   /* g164 · viento opaco: silueta limpia */
  else { const hsl = {}; col.getHSL(hsl); const sat = new THREE.Color().setHSL(hsl.h, Math.max(.75, hsl.s), Math.min(.55, hsl.l)); m = new THREE.MeshStandardMaterial({ color: sat.clone().multiplyScalar(.7), emissive: sat, emissiveIntensity: 1.15, roughness: .3, metalness: .15, flatShading: true }); }   /* g161 · color saturado, sin quemar a blanco (el blanco queda solo en el núcleo chico) */
  if (MAT_EL_ON && tipo !== 'metal') { try { m = matElemento(m, tipo, col); } catch (e) { console.warn('matElemento', e); } }   /* g163 · borde Fresnel + ruido + disolución */
  return (MAT_C[k] = m); }
export function cuerpo(nombre, c, tipo, esc = 1) { const C = CU[nombre]; if (!C) return null; const m = new THREE.Mesh(C.geo, matCuerpo(c, tipo, nombre)); m.scale.setScalar(esc); m.castShadow = true;
  if (C.guarda) { const g = new THREE.Mesh(C.guarda, m.material); m.add(g); } return m; }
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
      fragmentShader: 'uniform float uT; uniform float uDur; uniform float uFin; uniform vec3 uC; varying float vU; varying vec3 vT; void main(){ float t = uT * uDur; float g = clamp((t - vT.x) / max(.001, vT.y - vT.x), 0., 1.); if (vU > g || g <= 0.) discard; float punta = smoothstep(.75, 1., vU / max(g, .001)) * (1. - step(.999, g)); float a = (1. - vT.z * .22) * (1. - uFin); gl_FragColor = vec4(uC * (1.1 + punta * 2.2) * a, a); }' });
    const im = new THREE.InstancedMesh(g, mt, MAXI); im.count = 0; im.frustumCulled = false; im.renderOrder = 2; im.visible = false; sc.add(im); ESC_POOL.push({ im, mt, aT, libre: true, t: 0 }); } }
export function escarchaDbg() { return ESC_POOL.map(o => ({ libre: o.libre, n: o.im.count, vis: o.im.visible, t: +o.t.toFixed(2), uT: o.mt.uniforms.uT.value })); }
export function escarcha(p, r = 2.4, vida = 3, c = 0x9fe8ff) { try { escarchaIni(); } catch (e) { console.warn('escarcha', e); ESC_GEO = ESC_GEO || 1; return; } const o = ESC_POOL.find(x => x.libre) || ESC_POOL[0]; const F = ESC_PAT[Math.floor(Math.random() * ESC_PAT.length)];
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
function tajo3d(p, dir, c, r, d, arco) { { const cc = new THREE.Color(c); if (cc.r + cc.g + cc.b > 2.6) return; }   /* g164 · el corte blanco de apoyo no lleva cuerpo 3D (era el «arco blanco»); manda el del color */ const o = TAJOS.find(x => x.libre) || TAJOS[0]; if (!o) return; o.libre = false; o.t = 0; o.d = d * 1.15; o.c = c; o.r = r; o.arco = arco; o.p = p.clone(); o.dir = dir.clone().setY(0); if (o.dir.lengthSq() < 1e-4) o.dir.set(0, 0, 1); o.dir.normalize(); o.m.visible = true; { const h = {}, cc = new THREE.Color(c); cc.getHSL(h); cc.setHSL(h.h, Math.max(.8, h.s), Math.min(.5, h.l)); o.m.material.emissive.copy(cc); o.m.material.color.copy(cc).multiplyScalar(.8); o.c = cc.getHex(); }   /* g164 · color de la clase saturado, no lavanda casi blanca */ o.sg = Math.random() < .5 ? 1 : -1; o.inc = (Math.random() - .5) * .5; }
function tajosPaso(dt) { for (const o of TAJOS) { if (o.libre) continue; o.t += dt; const k = Math.min(1, o.t / o.d); const ry = Math.atan2(o.dir.x, o.dir.z) + o.sg * (k - .45) * o.arco * .9;
    o.m.rotation.set(0, ry, o.inc + .18 * o.sg); o.m.position.copy(o.p).addScaledVector(o.dir, -o.r * .55); const s = o.r * .62 * (.7 + .45 * Math.sin(Math.min(1, k * 1.4) * Math.PI * .5)); o.m.scale.set(s, s * (1 + k * .3), s);
    o.m.material.opacity = k < .12 ? k / .12 : k < .55 ? 1 : Math.pow(1 - (k - .55) / .45, 1.3); if (o.m.material.uniforms) o.m.material.uniforms.uCol.value.set(o.c);   /* opaco en el barrido, se apaga al final */ o.m.material.emissiveIntensity = 1.15 * (1 - k * .5); if (k >= 1) { o.libre = true; o.m.visible = false; } } }
export function fenixDbg() { return FENIX.map(o => ({ libre: o.libre, t: +(o.t || 0).toFixed(2), vis: o.g.visible, p: o.g.position.toArray().map(v => +v.toFixed(2)), s: +o.g.scale.x.toFixed(2) })); }
