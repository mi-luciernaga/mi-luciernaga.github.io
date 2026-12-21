/* =====================================================================
   DUELO DEL CLARO (prueba) · modo 3D en vivo de Arenas
   Tú manejas a tu campeón (Tanque); el rival es un bot (Maga).
   - Modelos: ../modelos/3d/<k>.glb (Tripo, esqueleto de 78 huesos, comprimidos con meshopt).
   - Animaciones: anim/<k>.json = captura de movimiento real (Quaternius UAL1/UAL2, CC0) adaptada a cada
     modelo con docs/herramientas/3d/rt2.html (rotaciones locales por hueso, 30 cuadros/s, cadera en el lugar).
   - Capas en vivo encima de la captura (lo que hace que se sienta vivo): inclinación al girar y acelerar,
     torso y cabeza que miran al rival, el cuerpo cede como resorte al recibir un golpe, aplastado al caer,
     destello al recibir daño, congelado de impacto y temblor de cámara.
   ===================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $ = id => document.getElementById(id);
const TOQUE = matchMedia('(pointer:coarse)').matches;
const ALTO = 1.7, ARENA = 11.2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDif = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

/* ---------- motor ---------- */
const cv = $('cv');
function falla(msg) { const b = $('bIni'); b.disabled = true; b.textContent = 'No se pudo abrir'; let p = document.getElementById('err'); if (!p) { p = document.createElement('p'); p.id = 'err'; p.className = 'err'; b.after(p); } p.textContent = msg; }
addEventListener('error', e => falla('Error: ' + (e.message || e.error)));
addEventListener('unhandledrejection', e => falla('Error: ' + (e.reason && e.reason.message || e.reason)));
/* ¿el navegador dibuja con la placa de video o por software? (Chrome sin «aceleración por hardware» va a 5 cuadros por segundo) */
const SOFT = (() => { try { const c = document.createElement('canvas').getContext('webgl'), x = c && c.getExtension('WEBGL_debug_renderer_info'), s = x ? String(c.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; return /swiftshader|llvmpipe|software|basic render/i.test(s); } catch (e) { return false; } })();
let LIV = SOFT || /[?&]liviano=1/.test(location.search);
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: !LIV, powerPreference: 'high-performance' }); }
catch (e) { falla('Tu navegador no tiene el 3D (WebGL) activado. En Chrome: Configuración › Sistema › «Usar aceleración por hardware».'); throw e; }
let PR = LIV ? .7 : Math.min(devicePixelRatio || 1, TOQUE ? 1.6 : 2); R.setPixelRatio(PR);
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.18;
R.shadowMap.enabled = !LIV; R.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene();
sc.fog = new THREE.Fog(0x2a3550, 26, 62);
const cam = new THREE.PerspectiveCamera(40, 1, .1, 200);
function tam() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 58 : 40; cam.updateProjectionMatrix(); }
addEventListener('resize', tam); tam();

/* ---------- texturas hechas por código ---------- */
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const GLOW = lienzo(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
sc.background = lienzo(16, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#141d38'); r.addColorStop(.45, '#3b3a66'); r.addColorStop(.75, '#a1688a'); r.addColorStop(1, '#f2a86a'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const SUELO = lienzo(1024, 1024, (g, W) => {
  const c = W / 2, k = W / 32;   /* 32 unidades de lado */
  let r = g.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, '#5f7a3a'); r.addColorStop(.55, '#4b6a30'); r.addColorStop(.74, '#3a5427'); r.addColorStop(1, '#22341a');
  g.fillStyle = r; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 2600; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * c, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d; g.strokeStyle = `rgba(${Math.random() < .5 ? '180,210,120' : '20,40,15'},${rnd(.08, .22)})`; g.lineWidth = rnd(1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(4, 9)); g.stroke(); }
  /* tierra pisada en el centro */
  r = g.createRadialGradient(c, c, 0, c, c, ARENA * k); r.addColorStop(0, 'rgba(150,120,70,.28)'); r.addColorStop(.8, 'rgba(120,95,55,.16)'); r.addColorStop(1, 'rgba(120,95,55,0)'); g.fillStyle = r; g.beginPath(); g.arc(c, c, ARENA * k, 0, 6.283); g.fill();
  /* runa dorada */
  g.strokeStyle = 'rgba(240,205,120,.42)'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 3.2 * k, 0, 6.283); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.arc(c, c, 3.7 * k, 0, 6.283); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.save(); g.translate(c, c); g.rotate(a); g.beginPath(); g.moveTo(0, -3.2 * k); g.quadraticCurveTo(.9 * k, -1.6 * k, 0, -.4 * k); g.quadraticCurveTo(-.9 * k, -1.6 * k, 0, -3.2 * k); g.stroke(); g.restore(); }
  /* borde de piedras */
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + rnd(-.01, .01), d = (ARENA + .5) * k; g.fillStyle = `hsl(${rnd(30, 45)},${rnd(8, 16)}%,${rnd(42, 58)}%)`; g.beginPath(); g.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, rnd(.32, .45) * k, rnd(.22, .3) * k, a, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke(); }
});

/* ---------- escenario: el claro del bosque ---------- */
sc.add(new THREE.HemisphereLight(0xb8d0ff, 0x3a2b1a, 1.05));
const sol = new THREE.DirectionalLight(0xffe0b4, 2.6); sol.position.set(9, 18, 10); sol.castShadow = true;
sol.shadow.mapSize.set(TOQUE ? 1024 : 2048, TOQUE ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 2, far: 50 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
sc.add(sol); sc.add(sol.target);
const contra = new THREE.DirectionalLight(0x9fb8ff, .9); contra.position.set(-8, 7, -12); sc.add(contra);
{ const m = new THREE.Mesh(new THREE.CircleGeometry(16, 96), new THREE.MeshStandardMaterial({ map: SUELO, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; sc.add(m);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x1c2b1a, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.y = -.02; f.receiveShadow = true; sc.add(f); }
const ROCAS = [];
function arbol(x, z, s, sombra) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6.28);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .36 * s, 2.2 * s, 7), new THREE.MeshStandardMaterial({ color: 0x5a3c25, roughness: 1, flatShading: true })); tr.position.y = 1.1 * s; g.add(tr);
  const hue = rnd(.24, .33); for (let i = 0; i < 3; i++) { const c = new THREE.Color().setHSL(hue, rnd(.35, .5), rnd(.22, .34)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.1, 1.6) * s * (1 - i * .18), 0), new THREE.MeshStandardMaterial({ color: c, roughness: .95, flatShading: true }));
    b.position.set(rnd(-.4, .4) * s, (2.2 + i * 1.05) * s, rnd(-.4, .4) * s); b.rotation.set(rnd(0, 3), rnd(0, 3), 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = sombra; o.receiveShadow = true; } }); sc.add(g);
}
for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd(-.05, .05), d = rnd(15, 23); arbol(Math.cos(a) * d, Math.sin(a) * d, rnd(1, 1.5), d < 17.5); }
const HONGOS = [];
for (let i = 0; i < 16; i++) { const a = rnd(0, 6.283), d = rnd(12.4, 14), g = new THREE.Group(), s = rnd(.6, 1.1), col = Math.random() < .5 ? 0x5ef0d0 : 0xffb35c;
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(.08 * s, .12 * s, .5 * s, 6), new THREE.MeshStandardMaterial({ color: 0xf1e6cf })); pie.position.y = .25 * s; g.add(pie);
  const som = new THREE.Mesh(new THREE.SphereGeometry(.32 * s, 12, 8, 0, 6.283, 0, 1.6), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .9 })); som.position.y = .5 * s; g.add(som);
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); luz.scale.setScalar(1.6 * s); luz.position.y = .55 * s; g.add(luz);
  g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(g); HONGOS.push(luz); }
function roca(x, z, r) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: 0x8a8577, roughness: .9, flatShading: true }));
  m.position.set(x, r * .55, z); m.scale.y = .75; m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); m.castShadow = m.receiveShadow = true; sc.add(m); ROCAS.push({ x, z, r: r * .95 });
  const mus = new THREE.Mesh(new THREE.SphereGeometry(r * .6, 8, 6, 0, 6.283, 0, 1.2), new THREE.MeshStandardMaterial({ color: 0x4f7a34, roughness: 1, flatShading: true })); mus.position.set(x + r * .1, r * 1.0, z); mus.scale.y = .45; sc.add(mus); }
roca(-4.6, -1.2, 1.05); roca(4.9, 2.2, .95);
function arbusto(x, z) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.45, .7), 1), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(rnd(.26, .32), .45, rnd(.25, .33)), roughness: 1, flatShading: true })); b.position.set(rnd(-.7, .7), rnd(.3, .6), rnd(-.5, .5)); b.castShadow = true; g.add(b); } g.position.set(x, 0, z); sc.add(g); }
arbusto(-7.5, 4.5); arbusto(7.4, -4.8); arbusto(-2, -8.6); arbusto(3, 8.8);
/* el Tocón al fondo */
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.9, 3, 14), new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1, flatShading: true })); t.position.set(1.5, 1.5, -19); t.castShadow = true; sc.add(t);
  const top = new THREE.Mesh(new THREE.CircleGeometry(3.2, 14), new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: 1 })); top.rotation.x = -Math.PI / 2; top.position.set(1.5, 3.01, -19); sc.add(top); }
/* luciérnagas del bosque */
const NF = 160, fGeo = new THREE.BufferGeometry(), fPos = new Float32Array(NF * 3), fB = [];
for (let i = 0; i < NF; i++) { const a = rnd(0, 6.283), d = rnd(3, 19); fB.push([Math.cos(a) * d, rnd(.4, 4.5), Math.sin(a) * d, rnd(0, 6.28), rnd(.3, .9)]); }
fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
const fMat = new THREE.PointsMaterial({ map: GLOW, color: 0xffe58a, size: .22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
sc.add(new THREE.Points(fGeo, fMat));
function luciernagas(t) { for (let i = 0; i < NF; i++) { const b = fB[i]; fPos[i * 3] = b[0] + Math.sin(t * b[4] + b[3]) * .8; fPos[i * 3 + 1] = b[1] + Math.sin(t * b[4] * 1.3 + b[3] * 2) * .35; fPos[i * 3 + 2] = b[2] + Math.cos(t * b[4] * .8 + b[3]) * .8; } fGeo.attributes.position.needsUpdate = true; fMat.opacity = .75 + Math.sin(t * 2) * .2; HONGOS.forEach((h, i) => h.material.opacity = .4 + Math.sin(t * 1.6 + i) * .15); }

/* ---------- efectos ---------- */
const PART = [];
function particula(o) {
  const add = o.add !== false;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: o.c || 0xffffff, transparent: true, opacity: o.a ?? 1, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.position.copy(o.p); s.scale.setScalar(o.s0 ?? .3); sc.add(s);
  PART.push({ s, v: o.v || V3(), g: o.g ?? 0, t: 0, d: o.d ?? .5, s0: o.s0 ?? .3, s1: o.s1 ?? 0, a0: o.a ?? 1, dr: o.dr ?? 1 });
}
function chispas(p, c, n = 14, f = 1) { for (let i = 0; i < n; i++) { const v = V3(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(3, 8) * f); particula({ p, v, g: -14, c, s0: rnd(.12, .26) * f, s1: 0, d: rnd(.22, .45) }); }
  particula({ p, c, s0: .4 * f, s1: 1.8 * f, d: .16, a: .9 }); }
function polvo(p, n = 6, f = 1) { for (let i = 0; i < n; i++) particula({ p: p.clone().add(V3(rnd(-.3, .3), .1, rnd(-.3, .3))), v: V3(rnd(-1, 1), rnd(.3, 1.2), rnd(-1, 1)).multiplyScalar(f), c: 0xcdb48c, add: false, a: .55, s0: rnd(.3, .5) * f, s1: rnd(.9, 1.4) * f, d: rnd(.45, .8), dr: .92 }); }
const ANILLOS = [];
function anillo(p, c, r0, r1, d = .45, alto = .05) { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 64), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, alto, p.z); m.scale.setScalar(r0); sc.add(m); ANILLOS.push({ m, t: 0, d, r0, r1 }); return m; }
function efectos(dt) {
  for (let i = PART.length - 1; i >= 0; i--) { const q = PART[i]; q.t += dt; const k = q.t / q.d; if (k >= 1) { sc.remove(q.s); q.s.material.dispose(); PART.splice(i, 1); continue; }
    q.v.y += q.g * dt; q.v.multiplyScalar(Math.pow(q.dr, dt * 60)); q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(q.s0 + (q.s1 - q.s0) * k); q.s.material.opacity = q.a0 * (1 - k * k); }
  for (let i = ANILLOS.length - 1; i >= 0; i--) { const a = ANILLOS[i]; a.t += dt; const k = a.t / a.d; if (k >= 1) { sc.remove(a.m); a.m.geometry.dispose(); a.m.material.dispose(); ANILLOS.splice(i, 1); continue; }
    a.m.scale.setScalar(a.r0 + (a.r1 - a.r0) * (1 - Math.pow(1 - k, 3))); a.m.material.opacity = .9 * (1 - k); }
}
let temblor = 0, freno = 0;
const sacude = v => { temblor = Math.max(temblor, v); };
const congela = v => { freno = Math.max(freno, v); };

/* ---------- números y carteles ---------- */
const NUMS = $('nums');
function numero(p, txt, cls = '') { const v = p.clone().project(cam); const d = document.createElement('div'); d.className = 'num ' + cls; d.textContent = txt;
  d.style.left = ((v.x + 1) / 2 * innerWidth + rnd(-14, 14)) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; NUMS.appendChild(d); setTimeout(() => d.remove(), 850); }
function cartel(txt) { const d = document.createElement('div'); d.className = 'ban'; d.textContent = txt; NUMS.appendChild(d); setTimeout(() => d.remove(), 1400); }

/* ---------- clips de captura de movimiento ---------- */
function clips(J) { const o = {}; for (const c of J) { const tm = Array.from({ length: c.n }, (_, i) => i / c.fps), tr = [];
  for (const b in c.q) tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', tm, c.q[b]));
  tr.push(new THREE.VectorKeyframeTrack('Hip.position', tm, c.hp)); o[c.name] = new THREE.AnimationClip(c.name, c.d, tr); } return o; }

/* ---------- luchador ---------- */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V3();
function giraHueso(b, eje, ang) { if (!b || !ang) return; b.parent.getWorldQuaternion(qb); qa.setFromAxisAngle(eje, ang); const pi = qb.clone().invert(); b.quaternion.premultiply(pi.multiply(qa).multiply(qb)); }
class Luchador {
  constructor(def, gltf, J, jugador) {
    Object.assign(this, { def, jugador, hpMax: def.hp, hp: def.hp, sup: 0, st: 'libre', acc: null, cds: { hab: 0, esq: 0, atk: 0, sup: 0 }, combo: 0, comboT: 0, inv: 0, cola: null });
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.fix = new THREE.Group(); this.root.add(this.body); this.body.add(this.fix); this.fix.add(gltf.scene); sc.add(this.root);
    let sk = null; this.mats = [];
    gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.material = o.material.clone(); this.mats.push(o.material); o.material.emissive = new THREE.Color(0); } if (o.isSkinnedMesh && !sk) sk = o.skeleton; });
    this.B = {}; sk.bones.forEach(b => this.B[b.name] = b);
    sk.pose(); gltf.scene.updateMatrixWorld(true);
    const a = this.B.L_Foot.getWorldPosition(V3()), b = this.B.L_ToeBase.getWorldPosition(V3()), d = b.sub(a); this.fix.rotation.y = -Math.atan2(d.x, d.z);
    this.fix.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(this.fix, true), h = box.max.y - box.min.y, s = ALTO * (def.alto || 1) / h;
    this.fix.scale.setScalar(s); this.fix.position.y = -box.min.y * s;
    this.mx = new THREE.AnimationMixer(gltf.scene); this.A = {}; const C = clips(J); for (const k in C) this.A[k] = this.mx.clipAction(C[k]);
    this.vel = V3(); this.emp = V3(); this.cara = 0; this.giro = 0; this.y = 0;
    this.lean = { r: 0, p: 0, vr: 0, vp: 0 }; this.mira = 0; this.hs = 0; this.hv = 0; this.sq = 0; this.sqv = 0; this.flash = 0; this.velAnt = 0;
    this.tag = document.createElement('div'); this.tag.className = 'tag' + (jugador ? '' : ' ene'); this.tag.innerHTML = `<b>${def.n}</b><div class="hp"><u></u><i></i></div><div class="sp">${'<s></s>'.repeat(5)}</div>`; $('tags').appendChild(this.tag);
    this.anim(def.quieto);
  }
  get pos() { return this.root.position; }
  anim(n, o = {}) { const a = this.A[n]; if (!a) return 0; const vieja = this.cur;
    if (vieja === a && !o.una) return a.getClip().duration;
    a.enabled = true; a.reset(); a.setEffectiveTimeScale(o.vel || 1); a.setEffectiveWeight(1); a.setLoop(o.una ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.una;
    if (o.desde) a.time = o.desde * a.getClip().duration; a.play();
    if (vieja && vieja !== a) vieja.crossFadeTo(a, o.fade ?? .14, false);
    this.cur = a; return a.getClip().duration / (o.vel || 1); }
  /* acción con línea de tiempo: { n, dur, ev: [[t, fn]], mov(t) } */
  hacer(x) { this.acc = Object.assign({ t: 0 }, x); this.acc.ev = (x.ev || []).map(e => ({ t: e[0], f: e[1], ok: 0 })); this.st = x.st || 'accion'; }
  libre() { this.st = 'libre'; this.acc = null; }
  delante(o, rango, ang = 1.3) { const d = va.subVectors(o.pos, this.pos); d.y = 0; const L = d.length(); if (L > rango + .5) return false; return Math.abs(angDif(this.cara, Math.atan2(d.x, d.z))) < ang || L < .9; }
  pecho() { return this.pos.clone().add(V3(0, ALTO * .62 + this.y, 0)); }
  mano() { const h = this.B.R_Hand || this.B.L_Hand; return h ? h.getWorldPosition(V3()) : this.pecho(); }
  mirarA(o, max = 99) { const d = va.subVectors(o.pos, this.pos); const ob = Math.atan2(d.x, d.z), df = angDif(this.cara, ob); this.cara += clamp(df, -max, max); }
  recibir(dmg, de, tipo = 'leve', o = {}) {
    if (this.st === 'muerto') return false;
    if (this.inv > 0) { numero(this.pecho(), '¡Esquiva!', 'tx'); return false; }
    this.hp = Math.max(0, this.hp - dmg); this.flash = 1; this.hv -= tipo === 'leve' ? 9 : 16; this.sqv += tipo === 'derriba' ? 9 : 5;
    numero(this.pecho().add(V3(0, .5, 0)), '−' + dmg, (o.cr ? 'cr ' : '') + (this.jugador ? 'yo' : ''));
    chispas(this.pecho(), o.c || 0xfff2b0, tipo === 'leve' ? 12 : 22, tipo === 'leve' ? .9 : 1.3);
    this.sup = Math.min(100, this.sup + dmg * .55); if (de) de.sup = Math.min(100, de.sup + dmg * .95);
    const dir = va.subVectors(this.pos, de ? de.pos : this.pos); dir.y = 0; if (dir.lengthSq() < .001) dir.set(0, 0, 1); dir.normalize();
    this.emp.addScaledVector(dir, o.emp ?? (tipo === 'leve' ? 2 : tipo === 'fuerte' ? 6 : 9));
    if (this.hp <= 0) { this.morir(de); return true; }
    if (tipo === 'derriba') { this.st = 'caido'; this.acc = null; const d1 = this.anim('Hit_Knockback', { una: 1, vel: 1.25, fade: .08 }); this.hacer({ st: 'caido', dur: d1 * .8 + .9, ev: [[d1 * .8, () => this.anim('LayToIdle', { una: 1, vel: 1.6, desde: .35 })]], fin: () => { this.inv = .4; } }); }
    else if (tipo === 'fuerte' || (tipo === 'leve' && this.st === 'libre')) { const d1 = this.anim(Math.random() < .5 ? 'Hit_Chest' : 'Hit_Head', { una: 1, vel: 1.2, fade: .06 }); this.hacer({ st: 'golpe', dur: tipo === 'fuerte' ? Math.max(d1, o.aturde || .45) : d1 * .8 }); }
    return true;
  }
  morir(de) { this.st = 'muerto'; this.acc = null; this.anim('Death01', { una: 1, vel: 1.1, fade: .1 }); congela(.35); sacude(.9); fin(de); }
  actualizar(dt, rival) {
    for (const k in this.cds) this.cds[k] = Math.max(0, this.cds[k] - dt); this.inv = Math.max(0, this.inv - dt); this.comboT = Math.max(0, this.comboT - dt);
    /* acción en curso */
    if (this.acc) { const a = this.acc; a.t += dt; for (const e of a.ev) if (!e.ok && a.t >= e.t) { e.ok = 1; e.f(); }
      if (a.mov) { const m = a.mov(a.t); if (m) this.pos.addScaledVector(m, dt); }
      if (a.t >= a.dur) { const f = a.fin; this.libre(); if (f) f(); } }
    /* empuje, que se va frenando */
    this.pos.addScaledVector(this.emp, dt); this.emp.multiplyScalar(Math.pow(.0015, dt));
    /* mover */
    const q = this.st === 'libre' ? this.quiere : null, vmax = this.def.vel;
    const objetivo = q && q.lengthSq() > .02 ? q.clone().multiplyScalar(vmax) : V3();
    this.vel.lerp(objetivo, 1 - Math.exp(-dt * (objetivo.lengthSq() ? 12 : 9)));
    if (this.st !== 'libre') this.vel.multiplyScalar(Math.pow(.001, dt));
    this.pos.addScaledVector(this.vel, dt);
    /* mirar: hacia donde va, o hacia la rival si está quieta cerca */
    const caraAnt = this.cara, sp = this.vel.length();
    if (this.st === 'libre') { if (sp > .6) { const ob = Math.atan2(this.vel.x, this.vel.z), df = angDif(this.cara, ob); this.cara += df * Math.min(1, dt * 14); } else if (rival && rival.st !== 'muerto') this.mirarA(rival, dt * 6); }
    this.giro = angDif(caraAnt, this.cara) / Math.max(dt, 1e-4);
    /* animación de base según el estado */
    if (this.st === 'libre') { const n = sp > 4.6 ? this.def.corre : sp > .5 ? 'Jog_Fwd_Loop' : this.def.quieto; this.anim(n, { fade: .2 });
      if (this.cur && n !== this.def.quieto) this.cur.setEffectiveTimeScale(clamp(sp / (n === 'Jog_Fwd_Loop' ? 3.6 : 5.6), .6, 1.4)); }   /* el paso acompaña la velocidad: los pies no patinan */
    /* límites: la arena, las rocas y la otra */
    const L = Math.hypot(this.pos.x, this.pos.z); if (L > ARENA) { this.pos.x *= ARENA / L; this.pos.z *= ARENA / L; }
    for (const r of ROCAS) { const dx = this.pos.x - r.x, dz = this.pos.z - r.z, d = Math.hypot(dx, dz), m = r.r + .45; if (d < m && d > 1e-4) { this.pos.x = r.x + dx / d * m; this.pos.z = r.z + dz / d * m; } }
    if (rival && rival.st !== 'muerto' && this.st !== 'salta' && rival.st !== 'salta') { const dx = this.pos.x - rival.pos.x, dz = this.pos.z - rival.pos.z, d = Math.hypot(dx, dz); if (d < 1 && d > 1e-4) { const e = (1 - d) / 2; this.pos.x += dx / d * e; this.pos.z += dz / d * e; } }
    this.root.position.y = this.y; this.root.rotation.y = this.cara;
    /* cuerpo en vivo encima de la captura */
    this.mx.update(dt);
    const L0 = this.lean, acel = (sp - this.velAnt) / Math.max(dt, 1e-4); this.velAnt = sp;
    const tr = clamp(-this.giro * .045, -.3, .3) * Math.min(1, sp / 3), tp = clamp(sp / vmax * .1 + acel * .012, -.12, .22);
    L0.vr += ((tr - L0.r) * 90 - L0.vr * 14) * dt; L0.r += L0.vr * dt; L0.vp += ((tp - L0.p) * 70 - L0.vp * 12) * dt; L0.p += L0.vp * dt;
    this.body.rotation.set(L0.p, 0, L0.r);
    this.hv += (-this.hs * 160 - this.hv * 13) * dt; this.hs += this.hv * dt;
    this.sqv += (-this.sq * 200 - this.sqv * 11) * dt; this.sq += this.sqv * dt * .02;
    const sq = clamp(this.sq, -.12, .16); this.body.scale.set(1 + sq * .45, 1 - sq, 1 + sq * .45);
    this.root.updateMatrixWorld(true);
    const izq = V3(Math.cos(this.cara), 0, -Math.sin(this.cara)), up = V3(0, 1, 0);
    giraHueso(this.B.Spine02, izq, this.hs * .06); giraHueso(this.B.NeckTwist01, izq, this.hs * .04);
    if (rival && rival.st !== 'muerto' && this.st !== 'caido' && this.st !== 'muerto') {   /* torso y cabeza miran a la rival */
      const d = va.subVectors(rival.pos, this.pos), quieto = this.st === 'libre' ? clamp(1 - sp / 1.5, 0, 1) : 1; const ob = clamp(angDif(this.cara, Math.atan2(d.x, d.z)), -.9, .9) * quieto; this.mira += (ob - this.mira) * Math.min(1, dt * 6);
      giraHueso(this.B.Waist, up, this.mira * .25); giraHueso(this.B.Spine02, up, this.mira * .25); giraHueso(this.B.Head, up, this.mira * .3); }
    this.flash = Math.max(0, this.flash - dt * 7); const fe = this.flash * this.flash;
    for (const m of this.mats) { m.emissive.setRGB(fe * .5, fe * .4, fe * .3); }
    /* polvo al correr */
    if (sp > 3.5 && Math.random() < dt * 9) polvo(this.pos.clone(), 1, .6);
  }
  hud() {
    const v = this.pos.clone().add(V3(0, ALTO * (this.def.alto || 1) + .45 + this.y, 0)).project(cam), t = this.tag;
    t.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; t.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; t.style.opacity = this.st === 'muerto' ? .35 : 1;
    const p = this.hp / this.hpMax * 100 + '%'; t.querySelector('i').style.width = p; t.querySelector('u').style.width = p;
    t.querySelectorAll('s').forEach((s, i) => s.classList.toggle('on', this.sup >= (i + 1) * 20));
  }
}

/* ---------- kits ---------- */
const KITS = {
  /* TANQUE: combo de 3 golpes, embestida con escudo, salto que aplasta */
  tanque: {
    atk(y, r) { if (y.st !== 'libre' && !(y.st === 'accion' && y.acc && y.acc.combo && y.acc.t > y.acc.corte)) return;
      const i = y.comboT > 0 ? (y.combo + 1) % 3 : 0, P = [['Punch_Jab', 1.55, .36, 9, 'leve', 1], ['Punch_Cross', 1.55, .4, 11, 'leve', 1.2], ['Melee_Hook', 1.3, .42, 18, 'fuerte', 1.6]][i];
      y.combo = i; y.comboT = .6; if (r && r.st !== 'muerto' && Math.hypot(r.pos.x - y.pos.x, r.pos.z - y.pos.z) < 4) y.mirarA(r);
      const D = y.anim(P[0], { una: 1, vel: P[1], fade: .07 }), dur = D * (i === 2 ? .6 : .72), th = D * P[2], f = V3(Math.sin(y.cara), 0, Math.cos(y.cara));
      const dr = r && r.st !== 'muerto' ? Math.hypot(r.pos.x - y.pos.x, r.pos.z - y.pos.z) : 9, lun = dr < 3.8 ? clamp((dr - 1.15) / th, P[5] * 3.2, 15) : P[5] * 3.2;   /* se acerca solo si la rival está a tiro */
      y.hacer({ combo: 1, corte: th, dur, mov: t => t < th ? f.clone().multiplyScalar(lun) : null,
        ev: [[th, () => { if (r && y.delante(r, 1.7)) { r.recibir(P[3], y, P[4], { emp: i === 2 ? 7 : 2.2, aturde: .5 }); congela(i === 2 ? .11 : .06); sacude(i === 2 ? .35 : .15); } else polvo(y.pos.clone().addScaledVector(f, 1), 2, .5); }]] }); },
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0) return; y.cds.hab = 6;
      if (r && r.st !== 'muerto' && Math.hypot(r.pos.x - y.pos.x, r.pos.z - y.pos.z) < 9) y.mirarA(r);
      const D = y.anim('Shield_Dash_RM', { una: 1, vel: 1.25, fade: .08 }), f = V3(Math.sin(y.cara), 0, Math.cos(y.cara)); let pego = 0;
      anillo(y.pos, 0x9cffc0, .4, 1.6, .3);
      y.hacer({ dur: D * .85, mov: t => (t > D * .12 && t < D * .62) ? f.clone().multiplyScalar(11) : null,
        ev: Array.from({ length: 10 }, (_, k) => [D * (.14 + k * .05), () => { polvo(y.pos.clone(), 2, .9); if (!pego && r && y.delante(r, 1.1, 1.6)) { pego = 1; r.recibir(15, y, 'fuerte', { emp: 9, aturde: .9, c: 0x9cffc0 }); congela(.12); sacude(.5); anillo(r.pos, 0x9cffc0, .3, 2.2, .35); } }]) }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0;
      const tgt = r && r.st !== 'muerto' ? r.pos.clone() : y.pos.clone().add(V3(Math.sin(y.cara) * 5, 0, Math.cos(y.cara) * 5)), d = tgt.clone().sub(y.pos); d.y = 0; if (d.length() > 7) d.setLength(7);
      const de = y.pos.clone(), a = de.clone().add(d), D0 = .32, T = .62; y.anim('Jump_Start', { una: 1, vel: 1.5, fade: .06, desde: .25 });
      y.mirarA({ pos: a }); cartel('¡SALTO APLASTANTE!'); anillo(a, 0xffd45c, 3.4, 3.4, D0 + T, .04);
      y.hacer({ st: 'salta', dur: D0 + T + .55, mov: null, ev: [[D0, () => { y.inv = T + .1; y.anim('Jump_Loop', { fade: .12 }); polvo(y.pos.clone(), 8, 1.2); }], [D0 + T, () => {
        y.y = 0; y.pos.copy(a); y.anim('Jump_Land', { una: 1, vel: 1.35, fade: .05 }); y.sqv += 16;
        anillo(a, 0xffe7a0, .5, 4.6, .55); anillo(a, 0xffffff, .3, 3.2, .3); polvo(a, 22, 2); chispas(a.clone().add(V3(0, .3, 0)), 0xffd45c, 30, 1.4);
        sacude(1.1); congela(.14); if (r && r.st !== 'muerto' && r.pos.distanceTo(a) < 3.4) r.recibir(34, y, 'derriba', { emp: 10, cr: 1, c: 0xffd45c }); }]] });
      const t0 = { t: 0 }; y.acc.mov = t => { if (t > D0 && t < D0 + T) { const k = (t - D0) / T; y.pos.lerpVectors(de, a, k); y.y = Math.sin(k * Math.PI) * 2.8; } return null; }; },
    esq(y) { if (y.cds.esq > 0 || (y.st !== 'libre' && !(y.st === 'accion' && y.acc && y.acc.combo))) return; y.cds.esq = 1.1;
      const q = y.quiere && y.quiere.lengthSq() > .02 ? y.quiere.clone().normalize() : V3(Math.sin(y.cara), 0, Math.cos(y.cara)); y.cara = Math.atan2(q.x, q.z);
      const D = y.anim('Roll', { una: 1, vel: 1.75, fade: .05 }); y.inv = .42; polvo(y.pos.clone(), 4, .8);
      y.hacer({ dur: D * .78, mov: t => t < D * .55 ? q.clone().multiplyScalar(9.5) : null }); },
  },
  /* MAGA: orbes a distancia, bomba en el piso y lluvia de orbes */
  maga: {
    atk(y, r) { if (y.st !== 'libre' || y.cds.atk > 0 || !r) return; y.cds.atk = 1.05; y.mirarA(r);
      const D = y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.35, fade: .08 });
      y.hacer({ dur: D * .85, ev: [[D * .32, () => orbe(y, r, 0)]] }); },
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0 || !r) return; y.cds.hab = 6.5; y.mirarA(r);
      const D = y.anim('OverhandThrow', { una: 1, vel: 1.35, fade: .08 }); const p = r.pos.clone().addScaledVector(r.vel, .5);
      y.hacer({ dur: D * .8, ev: [[D * .42, () => bomba(y, r, p)]] }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100 || !r) return; y.sup = 0; y.mirarA(r); cartel('¡LLUVIA DE ORBES!');
      const D = y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .08 }); anillo(y.pos, 0xd58bff, .5, 2.6, .5);
      y.hacer({ dur: D + .7, ev: [0, 1, 2, 3, 4].map(k => [D * .6 + k * .1, () => { y.anim('Spell_Simple_Shoot', { una: 1, vel: 2.2, fade: .05 }); orbe(y, r, (k - 2) * .22, 11); }]) }); },
    esq(y, r, dir) { if (y.cds.esq > 0 || y.st !== 'libre') return; y.cds.esq = 2.4; const q = dir.clone().normalize(); y.cara = Math.atan2(q.x, q.z);
      const D = y.anim('Roll', { una: 1, vel: 1.75, fade: .05 }); y.inv = .4; polvo(y.pos.clone(), 4, .8); y.hacer({ dur: D * .78, mov: t => t < D * .55 ? q.clone().multiplyScalar(9) : null }); },
  },
};
const ORBES = [];
function orbe(y, r, desvio = 0, dmg = 8) {
  const p = y.mano(); p.y = Math.max(p.y, .9); const to = r.pecho().addScaledVector(r.vel, .25), d = to.sub(p); d.y = 0; d.normalize().applyAxisAngle(V3(0, 1, 0), desvio);
  const g = new THREE.Group(); g.position.copy(p);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe8ff })));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xd070ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.2); g.add(s);
  sc.add(g); ORBES.push({ g, v: d.multiplyScalar(12.5), de: y, dmg, t: 0 }); particula({ p, c: 0xd070ff, s0: .3, s1: 1.4, d: .2 });
}
function orbes(dt, todos) {
  for (let i = ORBES.length - 1; i >= 0; i--) { const o = ORBES[i]; o.t += dt; o.g.position.addScaledVector(o.v, dt); const p = o.g.position;
    if (Math.random() < .8) particula({ p: p.clone(), c: 0xb760ff, s0: .35, s1: 0, d: .25 });
    let fin = o.t > 2 || Math.hypot(p.x, p.z) > ARENA + 2 || ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r);
    for (const f of todos) if (f !== o.de && f.st !== 'muerto' && Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < .62 && Math.abs(p.y - (f.y + 1)) < 1.4) { if (f.recibir(o.dmg, o.de, 'leve', { emp: 2.5, c: 0xe9b0ff })) congela(.04); fin = true; }
    if (fin) { chispas(p.clone(), 0xd070ff, 10, .8); sc.remove(o.g); ORBES.splice(i, 1); } }
}
const BOMBAS = [];
function bomba(y, r, p) { p.y = 0; const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: .18, depthWrite: false })); disco.rotation.x = -Math.PI / 2; disco.position.set(p.x, .04, p.z); sc.add(disco);
  const borde = anillo(p, 0xff7a8e, 2.3, 2.3, 1.15, .05);
  BOMBAS.push({ p, t: 0, disco, de: y }); }
function bombas(dt, todos) { for (let i = BOMBAS.length - 1; i >= 0; i--) { const b = BOMBAS[i]; b.t += dt; b.disco.material.opacity = .12 + .2 * (b.t / 1.1) + Math.sin(b.t * 30) * .04;
  if (b.t >= 1.1) { sc.remove(b.disco); anillo(b.p, 0xff9aa8, .4, 3, .4); chispas(b.p.clone().add(V3(0, .4, 0)), 0xff6a80, 26, 1.2); polvo(b.p, 10, 1.4); sacude(.4);
    for (const f of todos) if (f !== b.de && f.st !== 'muerto' && f.pos.distanceTo(b.p) < 2.3 && f.y < .5) f.recibir(17, b.de, 'fuerte', { emp: 7, aturde: .55, c: 0xff8a9a });
    BOMBAS.splice(i, 1); } } }

/* ---------- bot ---------- */
function bot(y, r, dt) {
  y.piensa = (y.piensa || 0) - dt; if (y.st === 'muerto' || !r) return; const K = KITS[y.def.kit];
  const d = va.subVectors(r.pos, y.pos); d.y = 0; const L = d.length(), dir = d.clone().normalize(), lado = V3(-dir.z, 0, dir.x);
  y.lado = y.lado || 1; y.ladoT = (y.ladoT || 0) - dt; if (y.ladoT <= 0) { y.lado = -y.lado; y.ladoT = rnd(1.4, 3); }
  /* esquivar lo peligroso */
  if (y.st === 'libre' && y.cds.esq <= 0 && ((r.st === 'salta' && Math.random() < dt * 6) || (r.acc && r.acc.combo && L < 2.2 && Math.random() < dt * 2.2) || (L < 2.4 && Math.random() < dt * 1.5))) { K.esq(y, r, lado.clone().multiplyScalar(y.lado).addScaledVector(dir, -.9)); return; }
  for (const b of BOMBAS) if (b.de === r && y.pos.distanceTo(b.p) < 2.6) { y.quiere = y.pos.clone().sub(b.p).setY(0).normalize(); return; }
  if (y.piensa > 0) return; y.piensa = .12;
  const ideal = 6.5; let q = lado.clone().multiplyScalar(y.lado * .8);
  if (L < ideal - 1.2) q.addScaledVector(dir, -1); else if (L > ideal + 1.5) q.addScaledVector(dir, 1);
  y.quiere = q.lengthSq() ? q.normalize() : q;
  if (y.sup >= 100 && L < 10) K.sup(y, r); else if (y.cds.hab <= 0 && L < 10 && Math.random() < .5) K.hab(y, r); else if (L < 11) K.atk(y, r);
}

/* ---------- controles ---------- */
const TEC = {}, IN = { mv: V3(), atk: 0, hab: 0, sup: 0, esq: 0 };
addEventListener('keydown', e => { TEC[e.code] = 1; if (e.code === 'KeyJ') IN.atk = 1; if (e.code === 'KeyK') IN.hab = 1; if (e.code === 'KeyL') IN.sup = 1; if (e.code === 'Space') { IN.esq = 1; e.preventDefault(); } });
addEventListener('keyup', e => { TEC[e.code] = 0; });
const joy = $('joy'), jb = joy.querySelector('i'); let jId = null, j0 = null;
cv.addEventListener('pointerdown', e => { if (!JUEGO.on) return; if (e.pointerType === 'mouse') { IN.atk = 1; return; } if (jId !== null) return; jId = e.pointerId; j0 = [e.clientX, e.clientY]; joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on'); jb.style.transform = ''; });
addEventListener('pointermove', e => { if (e.pointerId !== jId) return; let dx = e.clientX - j0[0], dy = e.clientY - j0[1]; const L = Math.hypot(dx, dy), M = 54; if (L > M) { dx *= M / L; dy *= M / L; } jb.style.transform = `translate(${dx}px,${dy}px)`; IN.jx = dx / M; IN.jy = dy / M; });
const sueltaJ = e => { if (e.pointerId !== jId) return; jId = null; IN.jx = IN.jy = 0; joy.classList.remove('on'); };
addEventListener('pointerup', sueltaJ); addEventListener('pointercancel', sueltaJ);
cv.addEventListener('contextmenu', e => { e.preventDefault(); IN.hab = 1; });
const btn = (id, k) => { const b = $(id); b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); IN[k] = 1; b.classList.add('on'); if (k === 'atk') IN.atkH = 1; });
  const up = () => { b.classList.remove('on'); if (k === 'atk') IN.atkH = 0; }; b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); };
btn('bAtk', 'atk'); btn('bSkill', 'hab'); btn('bSuper', 'sup'); btn('bDodge', 'esq');
function leerMov() { let x = (TEC.KeyD || TEC.ArrowRight ? 1 : 0) - (TEC.KeyA || TEC.ArrowLeft ? 1 : 0), z = (TEC.KeyS || TEC.ArrowDown ? 1 : 0) - (TEC.KeyW || TEC.ArrowUp ? 1 : 0);
  if (IN.jx || IN.jy) { x = IN.jx; z = IN.jy; } const v = V3(x, 0, z); if (v.length() > 1) v.normalize(); return v; }

/* ---------- partida ---------- */
const DEF = {
  escarabajo: { n: 'Tu Tanque', glb: '../modelos/3d/escarabajo.glb', an: 'anim/escarabajo.json', hp: 260, vel: 5.4, kit: 'tanque', quieto: 'Idle_Loop', corre: 'Sprint_Loop' },
  mariposa: { n: 'Maga del bosque', glb: '../modelos/3d/mariposa.glb', an: 'anim/mariposa.json', hp: 170, vel: 5.8, kit: 'maga', quieto: 'Spell_Simple_Idle_Loop', corre: 'Sprint_Loop' },
};
const JUEGO = { on: false, yo: null, el: null, fin: false };
function fin(perdedor) {
  if (JUEGO.fin) return; JUEGO.fin = true; const gano = perdedor === JUEGO.yo ? true : JUEGO.yo.hp > 0;
  const w = gano ? JUEGO.yo : JUEGO.el; setTimeout(() => { if (w.st !== 'muerto') { w.libre(); w.st = 'gana'; w.anim('Yes', { una: 1, fade: .2 }); } }, 900);
  setTimeout(() => { $('fin').hidden = false; $('fin').className = 'capa ' + (gano ? 'gana' : 'pierde'); $('finT').textContent = gano ? '¡Victoria!' : 'Derrota';
    $('finS').textContent = gano ? `Le ganaste a la Maga con ${Math.ceil(JUEGO.yo.hp)} de vida.` : `La Maga te ganó. Acércate con la embestida y esquiva sus orbes.`; JUEGO.on = false; }, 2300);
}
function arrancar() {
  const { yo, el } = JUEGO; JUEGO.fin = false;
  for (const f of [yo, el]) { f.hp = f.hpMax; f.sup = 0; f.libre(); f.vel.set(0, 0, 0); f.emp.set(0, 0, 0); f.y = 0; for (const k in f.cds) f.cds[k] = 0; f.anim(f.def.quieto, { fade: .01 }); }
  yo.pos.set(0, 0, 5.5); yo.cara = Math.PI; el.pos.set(0, 0, -5.5); el.cara = 0; el.cds.atk = 1.6; el.cds.hab = 4;
  $('fin').hidden = true; $('ini').hidden = true; $('hud').hidden = false; JUEGO.on = true; cartel('¡A PELEAR!'); sacude(.2);
}

/* ---------- carga ---------- */
const GL = new GLTFLoader(); GL.setMeshoptDecoder(MeshoptDecoder);
const prog = {}; const barra = () => { const v = Object.values(prog), p = v.reduce((a, b) => a + b, 0) / 4 * 100; $('barra').style.width = p + '%'; const b = $('bIni'); if (b.disabled && b.textContent.startsWith('Cargando')) b.textContent = 'Cargando… ' + Math.floor(p) + ' %'; };
const cargaGLB = (u, k) => new Promise((ok, no) => GL.load(u, ok, e => { if (e.total) { prog[k] = e.loaded / e.total; barra(); } }, no));
const cargaJ = (u, k) => fetch(u).then(r => r.json()).then(j => { prog[k] = 1; barra(); return j; });
Promise.all([cargaGLB(DEF.escarabajo.glb, 'a'), cargaJ(DEF.escarabajo.an, 'b'), cargaGLB(DEF.mariposa.glb, 'c'), cargaJ(DEF.mariposa.an, 'd')]).then(([g1, j1, g2, j2]) => {
  JUEGO.yo = new Luchador(DEF.escarabajo, g1, j1, true); JUEGO.el = new Luchador(DEF.mariposa, g2, j2, false);
  JUEGO.yo.pos.set(0, 0, 5.5); JUEGO.yo.cara = Math.PI; JUEGO.el.pos.set(0, 0, -5.5);
  const b = $('bIni'); b.disabled = false; b.textContent = '¡Pelear!'; window.__duelo = JUEGO;
}).catch(e => { falla('No se pudieron bajar los modelos: ' + (e && e.message || e)); console.error(e); });
$('bIni').onclick = arrancar; $('bOtra').onclick = arrancar;
$('bSalir').onclick = () => { location.href = '../index.html?arenas'; };

/* ---------- bucle ---------- */
const MED = { t: 0, n: 0 };
function aviso(t) { const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; $('app').appendChild(d); setTimeout(() => d.remove(), 12000); }
const reloj = new THREE.Clock(); let T = 0; const foco = V3(0, 0, 0), camPos = V3(0, 14, 16);
function cuadro() {
  requestAnimationFrame(cuadro);
  const dReal = reloj.getDelta(); let dt = Math.min(dReal, 1 / 20); T += dt; luciernagas(T);
  /* calidad automática: si va lento, baja la resolución y apaga las sombras (sin que se note el corte) */
  MED.t += dReal; MED.n++; if (MED.t > 1.5) { const fps = MED.n / MED.t; MED.t = 0; MED.n = 0;
    if (fps < 40 && PR > .55) { PR = Math.max(.5, PR * .75); R.setPixelRatio(PR); tam(); if (R.shadowMap.enabled && fps < 30) { R.shadowMap.enabled = false; sc.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } }
    if (fps < 20 && SOFT && !MED.aviso) { MED.aviso = 1; aviso('Chrome está dibujando sin la placa de video. Para que vaya fluido: Configuración › Sistema › activa «Usar aceleración de gráficos cuando esté disponible» y reinicia Chrome.'); } }
  if (freno > 0) { freno -= dt; dt *= .06; }
  const { yo, el } = JUEGO;
  if (yo && el) {
    if (JUEGO.on && !JUEGO.fin) {
      yo.quiere = leerMov(); const K = KITS.tanque;
      if (IN.esq) K.esq(yo); if (IN.sup) K.sup(yo, el); if (IN.hab) K.hab(yo, el); if (IN.atk || IN.atkH) K.atk(yo, el);
      bot(el, yo, dt);
    } else { yo.quiere = null; el.quiere = null; }
    IN.atk = IN.hab = IN.sup = IN.esq = 0;
    yo.actualizar(dt, el); el.actualizar(dt, yo); orbes(dt, [yo, el]); bombas(dt, [yo, el]);
    yo.hud(); el.hud();
    /* botones: enfriamientos y súper */
    $('bSkill').querySelector('.cd').style.setProperty('--c', yo.cds.hab / 6 * 100); $('bDodge').querySelector('.cd').style.setProperty('--c', yo.cds.esq / 1.1 * 100);
    const bs = $('bSuper'); bs.style.setProperty('--p', Math.floor(yo.sup)); bs.classList.toggle('listo', yo.sup >= 100);
    /* cámara estilo Brawl: sigue a tu luchador y se corre un poco hacia la rival */
    /* encuadre: si la rival se aleja, la cámara se abre para verlas a las dos (sin pasarse) */
    const sep = el.st === 'muerto' ? 0 : Math.hypot(el.pos.x - yo.pos.x, el.pos.z - yo.pos.z), zoom = clamp(.82 + sep * .07, .95, 1.55) * (JUEGO.zoom || 1);
    const hacia = el.st === 'muerto' ? V3() : el.pos.clone().sub(yo.pos).multiplyScalar(.3); if (hacia.length() > 2.6) hacia.setLength(2.6); const mid = yo.pos.clone().add(hacia); foco.lerp(mid, 1 - Math.exp(-dt * 6));   /* tu luchador siempre cerca del centro */
    const vert = cam.aspect < 1, off = (vert ? V3(0, 12, 9) : V3(0, 8.6, 8.2)).multiplyScalar(zoom);
    camPos.lerp(foco.clone().add(off), 1 - Math.exp(-dt * 6));
  }
  efectos(dt);
  temblor = Math.max(0, temblor - dt * 2.2); const s = temblor * temblor * .5;
  cam.position.copy(camPos).add(V3(rnd(-s, s), rnd(-s, s), rnd(-s, s))); cam.lookAt(foco.x, foco.y + .9, foco.z);
  sol.position.set(foco.x + 9, 18, foco.z + 10); sol.target.position.copy(foco);
  R.render(sc, cam);
}
cuadro();
