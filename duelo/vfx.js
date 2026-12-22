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
import { BatchedRenderer, ParticleSystem, RenderMode, ConstantValue, IntervalValue, ConstantColor, Vector4, Vector3 as QV3,
  SphereEmitter, ConeEmitter, PointEmitter, CircleEmitter, ColorOverLife, SizeOverLife, SpeedOverLife, ApplyForce, RotationOverLife, Gradient, PiecewiseBezier, Bezier } from 'three.quarks';

/* casillas del atlas (4×4) */
export const T = { traza: 0, estrella: 1, nucleo: 2, brillo: 3, aro: 4, humo: 5, humo2: 6, llama: 7, fuego: 8, magia: 9, giro: 10, quemado: 11, tierra: 12, corte: 13, rayo: 14, runa: 15 };
let sc = null, BR = null, TEX = null, M_ADD = null, M_NOR = null, M_SUELO = null, CAM = null, MOVIL = false;
const PISC = {};

const iv = v => Array.isArray(v) ? new IntervalValue(v[0], v[1]) : new ConstantValue(v);
const curva = (a, b, c, d) => new PiecewiseBezier([[new Bezier(a, b, c, d), 0]]);
const grad = alfa => new Gradient([[new QV3(1, 1, 1), 0], [new QV3(1, 1, 1), 1]], alfa);
const FADE = grad([[1, 0], [1, .55], [0, 1]]), FADE_IN = grad([[0, 0], [1, .12], [.8, .5], [0, 1]]), RAPIDO = grad([[1, 0], [0, 1]]);

export function iniciar(escena, camara, movil) {
  sc = escena; CAM = camara; MOVIL = !!movil;
  TEX = new THREE.TextureLoader().load(new URL('vfx/atlas.webp', import.meta.url).href); TEX.generateMipmaps = true; TEX.minFilter = THREE.LinearMipmapLinearFilter;
  M_ADD = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  M_NOR = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide });
  M_SUELO = new THREE.MeshBasicMaterial({ map: TEX, transparent: true, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  BR = new BatchedRenderer(); BR.renderOrder = 6; sc.add(BR);
  const k = MOVIL ? .6 : 1, n = x => Math.max(1, Math.round(x * k));
  /* --- recetas: cada una es un sistema de partículas de una sola ráfaga --- */
  receta('chispas', 6, { tile: T.traza, n: n(16), vida: [.18, .34], vel: [8, 17], tam: [.5, .85], forma: () => new ConeEmitter({ radius: .05, angle: .75 }), estira: .08, beh: () => [new SpeedOverLife(curva(1, .5, .2, 0)), new ColorOverLife(RAPIDO)] });
  receta('destello', 6, { tile: T.estrella, n: 1, vida: .14, vel: 0, tam: [1.6, 2.2], rot: [0, 1.6], beh: () => [new SizeOverLife(curva(.6, 1.2, 1, .2)), new ColorOverLife(RAPIDO)] });
  receta('nucleo', 6, { tile: T.brillo, n: 1, vida: .18, vel: 0, tam: 1.6, beh: () => [new SizeOverLife(curva(.4, 1, 1, .6)), new ColorOverLife(RAPIDO)] });
  receta('aro', 6, { tile: T.aro, n: 1, vida: .3, vel: 0, tam: 1, modo: RenderMode.HorizontalBillBoard, beh: () => [new SizeOverLife(curva(.25, 1.6, 2.2, 2.4)), new ColorOverLife(FADE)] });
  receta('aroV', 4, { tile: T.aro, n: 1, vida: .22, vel: 0, tam: 1, beh: () => [new SizeOverLife(curva(.3, 1.2, 1.7, 1.9)), new ColorOverLife(RAPIDO)] });
  receta('polvo', 5, { tile: T.humo, n: n(7), vida: [.5, .9], vel: [1, 3], tam: [.5, .9], add: false, forma: () => new CircleEmitter({ radius: .3, thickness: 1 }), modo: RenderMode.BillBoard, beh: () => [new SizeOverLife(curva(.6, 1.2, 1.6, 1.8)), new SpeedOverLife(curva(1, .4, .1, 0)), new ColorOverLife(FADE_IN), new RotationOverLife(iv([-1, 1]))] });
  receta('fuego', 4, { tile: [T.llama, T.fuego], n: n(16), vida: [.4, .75], vel: [2, 6], tam: [.9, 1.8], forma: () => new SphereEmitter({ radius: .35 }), beh: () => [new SizeOverLife(curva(.5, 1.3, 1.4, .8)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(4)), new ColorOverLife(new Gradient([[new QV3(1, .9, .6), 0], [new QV3(1, .42, .06), .3], [new QV3(.45, .05, 0), 1]], [[1, 0], [.85, .45], [0, 1]])), new RotationOverLife(iv([-2, 2]))] });
  receta('llama', 24, { tile: [T.llama, T.fuego], n: 3, vida: [.4, .7], vel: [.6, 1.6], tam: [.5, .95], forma: () => new SphereEmitter({ radius: .25 }), beh: () => [new SizeOverLife(curva(.6, 1.1, 1, .4)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(3)), new ColorOverLife(new Gradient([[new QV3(1, .9, .6), 0], [new QV3(1, .42, .06), .35], [new QV3(.45, .05, 0), 1]], [[1, 0], [.8, .5], [0, 1]])), new RotationOverLife(iv([-2, 2]))] });
  receta('remolino', 16, { tile: [T.giro, T.giro], n: 2, vida: [.3, .5], vel: [.5, 1.5], tam: [1.2, 2.2], forma: () => new SphereEmitter({ radius: .3 }), beh: () => [new SizeOverLife(curva(.6, 1.1, 1.3, 1.4)), new RotationOverLife(iv([8, 12])), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(6)), new ColorOverLife(FADE_IN)] });
  receta('chispasArr', 8, { tile: T.traza, n: n(10), vida: [.2, .4], vel: [4, 9], tam: [.35, .6], forma: () => new SphereEmitter({ radius: .15 }), estira: .07, beh: () => [new SpeedOverLife(curva(1, .5, .2, 0)), new ApplyForce(new QV3(0, -1, 0), new ConstantValue(8)), new ColorOverLife(RAPIDO)] });
  receta('humo', 4, { tile: [T.humo, T.humo2], n: n(9), vida: [.9, 1.6], vel: [.8, 2.4], tam: [1, 1.8], add: false, forma: () => new SphereEmitter({ radius: .5 }), beh: () => [new SizeOverLife(curva(.6, 1.3, 1.8, 2.1)), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(1.2)), new SpeedOverLife(curva(1, .5, .2, .1)), new ColorOverLife(FADE_IN), new RotationOverLife(iv([-.6, .6]))] });
  receta('tierra', 4, { tile: T.tierra, n: n(10), vida: [.5, .8], vel: [4, 8], tam: [.25, .5], add: false, forma: () => new ConeEmitter({ radius: .4, angle: .9 }), beh: () => [new ApplyForce(new QV3(0, -1, 0), new ConstantValue(18)), new ColorOverLife(FADE), new RotationOverLife(iv([-6, 6]))] });
  receta('quemado', 6, { tile: T.quemado, n: 1, vida: 3.2, vel: 0, tam: 1, add: false, suelo: 1, modo: RenderMode.HorizontalBillBoard, beh: () => [new ColorOverLife(grad([[.85, 0], [.85, .6], [0, 1]]))] });
  receta('magia', 5, { tile: T.magia, n: n(8), vida: [.3, .55], vel: [1.5, 4], tam: [.4, .8], forma: () => new SphereEmitter({ radius: .3 }), beh: () => [new SizeOverLife(curva(1, .8, .4, 0)), new ColorOverLife(FADE), new RotationOverLife(iv([-3, 3]))] });
  receta('runa', 3, { tile: T.runa, n: 1, vida: .45, vel: 0, tam: 2.2, beh: () => [new SizeOverLife(curva(.5, 1.1, 1.2, 1.3)), new ColorOverLife(FADE), new RotationOverLife(new ConstantValue(2.5))] });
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
      shape: o.forma ? o.forma() : new PointEmitter(), material: o.suelo ? M_SUELO : o.add === false ? M_NOR : M_ADD,
      renderMode: o.estira ? RenderMode.StretchedBillBoard : (o.modo ?? RenderMode.BillBoard),
      rendererEmitterSettings: o.estira ? { speedFactor: o.estira, lengthFactor: 1 } : {},
      uTileCount: 4, vTileCount: 4, startTileIndex: tiles.length > 1 ? new IntervalValue(tiles[0], tiles[tiles.length - 1] + .99) : new ConstantValue(tiles[0]),
      behaviors: o.beh ? o.beh() : [], renderOrder: o.suelo ? 1 : 6,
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
  if (fuerte) { sale('aroV', p, c, { esc: 1.2 }); sale('polvo', V(p.x, .1, p.z), 0xd8d0c0, { arriba: 1, alfa: .55, brillo: 1 }); }
}
export function parada(p) { sale('runa', p, 0xbff4ff, { brillo: 2 }); sale('chispas', p, 0xdffaff, { esc: 1.3, brillo: 2.2 }); sale('destello', p, 0xffffff, { esc: 1.5 }); sale('aro', V(p.x, .06, p.z), 0xbff4ff, { esc: 1.4 }); }
export function explosion(p, c = 0xff7a2a, r = 2.4) {
  const s = V(p.x, .05, p.z);
  sale('fuego', V(p.x, .5, p.z), 0xffffff, { esc: r / 2.4, brillo: 1.25 }); sale('humo', V(p.x, .9, p.z), 0x3a3430, { esc: r / 2.4, alfa: .8, brillo: 1 });
  sale('tierra', s, 0x8a7458, { arriba: 1, brillo: 1 }); sale('aro', s, c, { esc: r * .9, brillo: 1.6 }); sale('quemado', s, 0x140a06, { esc: r * 1.15, brillo: 1, alfa: .9 });
  sale('destello', V(p.x, .8, p.z), 0xfff0c8, { esc: r * .5, brillo: 1.1 }); sale('nucleo', V(p.x, .6, p.z), c, { esc: r * .6, brillo: 1.1 });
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
export function rayo(a, b, c = 0xbfe8ff, ancho = 1.2, vida = .18) {
  if (!G_RAYO) { G_RAYO = new THREE.PlaneGeometry(1, 1); const uv = G_RAYO.attributes.uv; const t = T.rayo, u0 = (t % 4) / 4, v0 = 1 - (Math.floor(t / 4) + 1) / 4;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .25, v0 + uv.getY(i) * .25); }
  const m = new THREE.Mesh(G_RAYO, new THREE.MeshBasicMaterial({ map: TEX, color: new THREE.Color(c).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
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

export function actualizar(dt) { reloj += dt; if (BR) BR.update(dt); for (const c of CINTAS) c.actualizar(dt); rayos(dt); }
export function textura() { return TEX; }
/* plano con una casilla del atlas (escudos, marcas): devuelve una malla lista para ubicar */
export function malla(tile, c = 0xffffff, add = true, tam = 1) { const g = new THREE.PlaneGeometry(tam, tam), uv = g.attributes.uv, u0 = (tile % 4) / 4, v0 = 1 - (Math.floor(tile / 4) + 1) / 4;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * .25, v0 + uv.getY(i) * .25);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TEX, color: new THREE.Color(c), transparent: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide })); }
/* arma una vez cada receta lejos de la vista para que el celular compile todo durante la carga */
export function calentar() { for (const k in PISC) sale(k, new THREE.Vector3(40, -30, 40)); rayo(new THREE.Vector3(40, -30, 40), new THREE.Vector3(40, -28, 40)); }
