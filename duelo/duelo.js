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
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as cloneSk } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';   /* g161 · antialias de respaldo cuando no hay MSAA */
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import * as VFX from './vfx.js?v=g183';
import { CALIDAD, MENOS, fila, elegirCalidad } from './calidad.js?v=g166';   /* g165 · tabla única de calidad */
import { createFireFX } from './fx/fuego.mjs?v=g159';   /* g156 · fuego real de volumen (MengTo/Skills, MIT) */

const $ = id => document.getElementById(id);
const TOQUE = matchMedia('(pointer:coarse)').matches;
const ALTO = 1.7, ARENA = 14.5;   /* g151 · arena más amplia */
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
const SOFT = (() => { try { const c = document.createElement('canvas').getContext('webgl'), x = c && c.getExtension('WEBGL_debug_renderer_info'), s = x ? String(c.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; try { c.getExtension('WEBGL_lose_context').loseContext(); } catch (e) {} return /swiftshader|llvmpipe|software|basic render/i.test(s); } catch (e) { return false; } })();
const FIJO = /[?&]fijo=1/.test(location.search);   /* pruebas: no bajar la calidad sola */
/* g165 · Q = fila de CALIDAD en uso (duelo/calidad.js). Los nombres de siempre (LIV, PR0, PR_MIN, MSAA, BLOOM_ON…) leen de ahí */
const ELEGIDA = elegirCalidad(TOQUE, SOFT); let Q = fila(ELEGIDA.nivel, TOQUE);
const LIV = Q.nivel === 'low';
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: Q.aa, powerPreference: 'high-performance' }); }
catch (e) { falla('Tu navegador no tiene el 3D (WebGL) activado. En Chrome: Configuración › Sistema › «Usar aceleración por hardware».'); throw e; }
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let PR0 = Math.min(devicePixelRatio || 1, Q.pr), PR_MIN = Q.prMin;   /* g159 · nitidez en celular: antes 1,3 y la calidad automática podía bajarla a 0,5 para siempre (eso se veía borroso) */
let PR = PR0; R.setPixelRatio(PR);
const MSAA = R.capabilities.isWebGL2 ? Q.msaa : 0;   /* g159 · el bloom y el fuego dibujan en texturas sin antialias: ahora con MSAA */   /* g140 · celulares: un iPhone tiene 3 píxeles por punto; dibujar a 1.3 se ve igual de nítido y pesa 5 veces menos */
/* g158 · SONIDO (Web Audio, sonidos CC0 de Kenney y OpenGameArt en duelo/sonido/): se arranca con el primer toque o clic */
const SON = { ctx: null, buf: {}, on: (() => { try { return localStorage.getItem('nw:duelo:son') !== '0'; } catch (e) { return true; } })(), ult: {}, vivos: 0 };
const SON_K = ['golpe', 'golpe_fuerte', 'corte', 'tajo', 'metal', 'explosion', 'explosion_grave', 'fuego', 'hielo', 'rayo', 'ding', 'mejora', 'hechizo', 'dash', 'combo', 'estalla', 'disparo'];
function sonIni() { if (SON.ctx) { if (SON.ctx.state === 'suspended') SON.ctx.resume(); return; } try { SON.ctx = new (window.AudioContext || window.webkitAudioContext)(); SON.mx = SON.ctx.createGain(); SON.mx.gain.value = .7; SON.mx.connect(SON.ctx.destination); } catch (e) { return; }
  for (const k of SON_K) fetch(`sonido/${k}.ogg?v=g158`).then(r => r.arrayBuffer()).then(a => SON.ctx.decodeAudioData(a)).then(b => { SON.buf[k] = b; }).catch(() => {}); }
function sonido(k, vol = 1, tono = .06) { if (!SON.on || !SON.ctx || !SON.buf[k] || SON.vivos > 10) return; const now = SON.ctx.currentTime; if (SON.ult[k] && now - SON.ult[k] < .045) return; SON.ult[k] = now;
  const s = SON.ctx.createBufferSource(), g = SON.ctx.createGain(); s.buffer = SON.buf[k]; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * tono; g.gain.value = vol; s.connect(g); g.connect(SON.mx); SON.vivos++; s.onended = () => SON.vivos--; s.start(); }
addEventListener('pointerdown', sonIni, { passive: true }); addEventListener('keydown', sonIni);
let FUEGO = null;   /* g156 · fuego real (se crea en fuegoIni) */
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.18;
R.shadowMap.enabled = Q.sombra > 0; R.shadowMap.type = Q.sombraSuave ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
const sc = new THREE.Scene();
sc.fog = new THREE.Fog(0x2a3550, 26, 62);
const cam = new THREE.PerspectiveCamera(40, 1, .1, 200);
const W = { w: innerWidth, h: innerHeight };
function tam() { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; W.w = w; W.h = h; R.setSize(w, h, false); if (FUEGO) { const pr = R.getPixelRatio(); FUEGO.setSize(w * pr, h * pr, pr); } if (typeof COMP !== 'undefined' && COMP) { COMP.setPixelRatio(R.getPixelRatio()); COMP.setSize(w, h); } cam.aspect = w / h; cam.fov = w / h < 1 ? 58 : 40; cam.updateProjectionMatrix(); }
/* g143 · bloom: solo brilla lo muy luminoso (chispas, rayos, fuego, balas); en celular a menor resolución */
let COMP = null, BLOOM = null, BLOOM_ON = Q.bloom > 0, GOLPE = null, GOLPE_K = 0, ONDA = null;
/* g161 · ONDA DE CHOQUE en pantalla (camino sin fuego de MengTo: celular y modo liviano de PC). Basada en el ShockWaveEffect de
   pmndrs/postprocessing (Zlib): un anillo que se abre desde el impacto y desplaza la imagen. Hasta 3 a la vez. */
const ONDA_SH = { uniforms: { tDiffuse: { value: null }, uC: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uT: { value: [9, 9, 9] }, uA: { value: [0, 0, 0] }, uAsp: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 uC[3]; uniform float uT[3]; uniform float uA[3]; uniform float uAsp; varying vec2 vUv; void main(){ vec2 off = vec2(0.); for (int i = 0; i < 3; i++) { if (uT[i] > 1.) continue; vec2 d = vUv - uC[i]; d.x *= uAsp; float L = length(d), R = uT[i] * .45, w = .06 + uT[i] * .05, x = (L - R) / w; if (abs(x) < 1.) off += normalize(d + 1e-5) * cos(x * 1.5708) * uA[i] * (1. - uT[i]); } off.x /= uAsp; gl_FragColor = texture2D(tDiffuse, vUv - off); }' };
const ONDAS_P = [];
function ondaChoque(p, k = 1) { if (FUEGO && BLOOM_ON) { const n = cam.position.clone().sub(p).normalize(); FUEGO.ring(V3(p.x, .8, p.z), n, { radius: 3.4 * k, thick: .2, life: .45 + .1 * k, amp: .045 * k }); return; }   /* con fuego real: anillo de presión de MengTo */
  if (!ONDA) return; const s = p.clone().setY(.5).project(cam); ONDAS_P.push({ c: new THREE.Vector2(s.x * .5 + .5, s.y * .5 + .5), t: 0, d: .45 + .1 * k, a: .028 * k }); if (ONDAS_P.length > 3) ONDAS_P.shift(); }
function ondasTick(dt) { if (!ONDA) return; let vivas = 0; for (let i = 0; i < 3; i++) { const o = ONDAS_P[i]; if (o) { o.t += dt; if (o.t > o.d) { ONDAS_P.splice(i, 1); i--; continue; } } } for (let i = 0; i < 3; i++) { const o = ONDAS_P[i]; ONDA.uniforms.uT.value[i] = o ? o.t / o.d : 9; if (o) { ONDA.uniforms.uC.value[i].copy(o.c); ONDA.uniforms.uA.value[i] = o.a; vivas++; } } ONDA.uniforms.uAsp.value = (W.w || 1) / (W.h || 1); ONDA.enabled = vivas > 0; }   /* g152 · GOLPE = borde de color + colores separados al recibir un golpe fuerte */
if (Q.bloom > 0) { try { COMP = new EffectComposer(R, new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, samples: MSAA })); COMP.addPass(new RenderPass(sc, cam)); BLOOM = new UnrealBloomPass(new THREE.Vector2(256, 256), Q.bloom, .35, 1.15);   /* g164 · menos bloom y umbral más alto: el pico del impacto conserva color y silueta */ const ss = BLOOM.setSize.bind(BLOOM); BLOOM.setSize = (w, h) => { const f = Q.bloomRes || .5; ss(Math.max(64, w * f), Math.max(64, h * f)); }; COMP.addPass(BLOOM); COMP.addPass(new OutputPass()); ONDA = new ShaderPass(ONDA_SH); ONDA.enabled = false; COMP.addPass(ONDA); if (!MSAA) { try { COMP.addPass(new SMAAPass(256, 256)); } catch (e) {} } GOLPE = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uK: { value: 0 }, uC: { value: new THREE.Color(1, .15, .1) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uK; uniform vec3 uC; varying vec2 vUv; void main(){ vec2 d = (vUv - .5); float r = length(d); vec2 o = d * uK * .013; vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b); float v = smoothstep(.35, .78, r) * uK; gl_FragColor = vec4(mix(c, uC * .5, v * .55) * (1. - v * .25), 1.); }' }); GOLPE.enabled = false; COMP.addPass(GOLPE); } catch (e) { console.warn('bloom', e); COMP = null; BLOOM_ON = false; } }
VFX.iniciar(sc, cam, Q); VFX.iniciarPremium(); VFX.iniciarTerreno(); VFX.iniciarFenix();
addEventListener('resize', tam); tam(); if (window.ResizeObserver) new ResizeObserver(tam).observe(cv);
/* g140 · iPhone ignora «user-scalable=no»: sin esto, dos toques rápidos o pellizcar agrandan la página y parece que la cámara se acerca */
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest('.capa')) e.preventDefault(); }, { passive: false });
{ let ult = 0; document.addEventListener('touchend', e => { const t = performance.now(); if (t - ult < 350 && !e.target.closest('.capa, a, input')) e.preventDefault(); ult = t; }, { passive: false }); }
document.addEventListener('dblclick', e => e.preventDefault());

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
sol.shadow.mapSize.set(Q.sombra || 1024, Q.sombra || 1024); Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 2, far: 56 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
sc.add(sol); sc.add(sol.target);
const contra = new THREE.DirectionalLight(0x9fb8ff, .9); contra.position.set(-8, 7, -12); sc.add(contra);
{ const m = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 5, 96), new THREE.MeshStandardMaterial({ map: SUELO, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; sc.add(m);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x1c2b1a, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.y = -.02; f.receiveShadow = true; sc.add(f); }
const ROCAS = [];
function arbol(x, z, s, sombra) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6.28);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .36 * s, 2.2 * s, 7), new THREE.MeshStandardMaterial({ color: 0x5a3c25, roughness: 1, flatShading: true })); tr.position.y = 1.1 * s; g.add(tr);
  const hue = rnd(.24, .33); for (let i = 0; i < 3; i++) { const c = new THREE.Color().setHSL(hue, rnd(.35, .5), rnd(.22, .34)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.1, 1.6) * s * (1 - i * .18), 0), new THREE.MeshStandardMaterial({ color: c, roughness: .95, flatShading: true }));
    b.position.set(rnd(-.4, .4) * s, (2.2 + i * 1.05) * s, rnd(-.4, .4) * s); b.rotation.set(rnd(0, 3), rnd(0, 3), 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = sombra; o.receiveShadow = true; } }); sc.add(g);
}
const ESC_VIEJO = /[?&]escena=vieja/.test(location.search);   /* g145 · el escenario nuevo es de KayKit; ?escena=vieja vuelve al de código */
if (ESC_VIEJO) for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd(-.05, .05), d = rnd(15, 23); arbol(Math.cos(a) * d, Math.sin(a) * d, rnd(1, 1.5), d < 17.5); }
const HONGOS = [];
for (let i = 0; i < 16; i++) { const a = rnd(0, 6.283), d = rnd(ARENA + 1.3, ARENA + 2.7), g = new THREE.Group(), s = rnd(.6, 1.1), col = Math.random() < .5 ? 0x5ef0d0 : 0xffb35c;
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(.08 * s, .12 * s, .5 * s, 6), new THREE.MeshStandardMaterial({ color: 0xf1e6cf })); pie.position.y = .25 * s; g.add(pie);
  const som = new THREE.Mesh(new THREE.SphereGeometry(.32 * s, 12, 8, 0, 6.283, 0, 1.6), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .9 })); som.position.y = .5 * s; g.add(som);
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); luz.scale.setScalar(1.6 * s); luz.position.y = .55 * s; g.add(luz);
  g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(g); HONGOS.push(luz); }
function roca(x, z, r) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: 0x8a8577, roughness: .9, flatShading: true }));
  m.position.set(x, r * .55, z); m.scale.y = .75; m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); m.castShadow = m.receiveShadow = true; ROCAS.push({ x, z, r: r * .95 }); if (!ESC_VIEJO) return; sc.add(m);
  const mus = new THREE.Mesh(new THREE.SphereGeometry(r * .6, 8, 6, 0, 6.283, 0, 1.2), new THREE.MeshStandardMaterial({ color: 0x4f7a34, roughness: 1, flatShading: true })); mus.position.set(x + r * .1, r * 1.0, z); mus.scale.y = .45; sc.add(mus); }
/* g151 · 6 pilares con choque real (bloquean paso, balas y rayos en línea) */
for (const [x, z] of [[-6, 4], [6, -4], [-4.2, -5], [4.2, 5], [-9.5, -1], [9.5, 1]]) roca(x, z, .68);
function arbusto(x, z) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.45, .7), 1), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(rnd(.26, .32), .45, rnd(.25, .33)), roughness: 1, flatShading: true })); b.position.set(rnd(-.7, .7), rnd(.3, .6), rnd(-.5, .5)); b.castShadow = true; g.add(b); } g.position.set(x, 0, z); sc.add(g); }
if (ESC_VIEJO) { arbusto(-7.5, 4.5); arbusto(7.4, -4.8); arbusto(-2, -8.6); arbusto(3, 8.8); }
/* el Tocón al fondo */
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.9, 3, 14), new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1, flatShading: true })); t.position.set(1.5, 1.5, -19); t.castShadow = true; sc.add(t);
  const top = new THREE.Mesh(new THREE.CircleGeometry(3.2, 14), new THREE.MeshStandardMaterial({ color: 0xc9a06a, roughness: 1 })); top.rotation.x = -Math.PI / 2; top.position.set(1.5, 3.01, -19); sc.add(top); }
/* g140 · el bosque quieto se funde en pocas piezas: de ~250 dibujos por cuadro a 4 (árboles, arbustos, rocas, hongos y Tocón) */
{ const grupos = { s: [], n: [], e: [] }, quitar = [];
  sc.updateMatrixWorld(true);
  sc.traverse(o => { if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial || o.material.map || o.geometry.type === 'PlaneGeometry' || (o.geometry.type === 'CircleGeometry' && o.geometry.parameters.radius > 10)) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const em = o.material.emissive && o.material.emissive.getHex() !== 0, c = (em ? o.material.emissive : o.material.color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    grupos[em ? 'e' : o.castShadow ? 's' : 'n'].push(g); quitar.push(o); });
  for (const o of quitar) o.parent.remove(o);
  for (const k in grupos) { if (!grupos[k].length) continue; const g = mergeGeometries(grupos[k]);
    const m = new THREE.Mesh(g, k === 'e' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true }));
    m.castShadow = k === 's'; m.receiveShadow = k !== 'e'; sc.add(m); } }
VFX.iniciarTierra();   /* g183 · después de fundir el bosque: si no, las losas se van con él */
/* luciérnagas del bosque */
const NF = 160, fGeo = new THREE.BufferGeometry(), fPos = new Float32Array(NF * 3), fB = [];
for (let i = 0; i < NF; i++) { const a = rnd(0, 6.283), d = rnd(3, 19); fB.push([Math.cos(a) * d, rnd(.4, 4.5), Math.sin(a) * d, rnd(0, 6.28), rnd(.3, .9)]); }
fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
const fMat = new THREE.PointsMaterial({ map: GLOW, color: 0xffe58a, size: .22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
sc.add(new THREE.Points(fGeo, fMat));
function luciernagas(t) { for (let i = 0; i < NF; i++) { const b = fB[i]; fPos[i * 3] = b[0] + Math.sin(t * b[4] + b[3]) * .8; fPos[i * 3 + 1] = b[1] + Math.sin(t * b[4] * 1.3 + b[3] * 2) * .35; fPos[i * 3 + 2] = b[2] + Math.cos(t * b[4] * .8 + b[3]) * .8; } fGeo.attributes.position.needsUpdate = true; fMat.opacity = .75 + Math.sin(t * 2) * .2; HONGOS.forEach((h, i) => h.material.opacity = .4 + Math.sin(t * 1.6 + i) * .15); }

/* ---------- efectos ---------- */
/* g140 · todas las partículas viven en dos nubes de puntos (suma de luz y normal): 2 dibujos por cuadro en vez de uno por chispa */
const NP = Q.nube;
function nube(add) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), tam0 = new Float32Array(NP), alf = new Float32Array(NP);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('tam', new THREE.BufferAttribute(tam0, 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('alfa', new THREE.BufferAttribute(alf, 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({ uniforms: { mapa: { value: GLOW }, esc: { value: 1 } }, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, vertexColors: true,
    vertexShader: 'attribute float tam; attribute float alfa; varying vec3 vC; varying float vA; uniform float esc; void main(){ vC = color; vA = alfa; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = tam * esc / -mv.z; gl_Position = projectionMatrix * mv; if (alfa <= 0.0) gl_PointSize = 0.0; }',
    fragmentShader: 'uniform sampler2D mapa; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(mapa, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }' });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; sc.add(p);
  return { p, g, pos, col, tam: tam0, alf, n: 0, L: [] };
}
const NUBE = { a: nube(true), n: nube(false) }; const _col = new THREE.Color();
function particula(o) {
  const N = o.add !== false ? NUBE.a : NUBE.n; if (N.L.length >= NP) N.L.shift();
  _col.set(o.c || 0xffffff); N.L.push({ x: o.p.x, y: o.p.y, z: o.p.z, v: o.v ? o.v.clone() : V3(), g: o.g ?? 0, t: 0, d: o.d ?? .5, s0: o.s0 ?? .3, s1: o.s1 ?? 0, a0: o.a ?? 1, dr: o.dr ?? 1, r: _col.r, gg: _col.g, b: _col.b });
}
function nubes(dt) { const esc = R.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
  for (const k in NUBE) { const N = NUBE[k]; N.p.material.uniforms.esc.value = esc; let w = 0;
    for (let i = 0; i < N.L.length; i++) { const q = N.L[i]; q.t += dt; const f = q.t / q.d; if (f >= 1) continue;
      q.v.y += q.g * dt; if (q.dr !== 1) q.v.multiplyScalar(Math.pow(q.dr, dt * 60)); q.x += q.v.x * dt; q.y += q.v.y * dt; q.z += q.v.z * dt;
      N.L[w] = q; const o = w * 3; N.pos[o] = q.x; N.pos[o + 1] = q.y; N.pos[o + 2] = q.z; N.col[o] = q.r; N.col[o + 1] = q.gg; N.col[o + 2] = q.b;
      N.tam[w] = (q.s0 + (q.s1 - q.s0) * f) * 1.15; N.alf[w] = q.a0 * (1 - f * f); w++; }
    for (let i = w; i < N.n; i++) N.alf[i] = 0; N.L.length = w; N.n = w;
    N.g.setDrawRange(0, Math.max(w, 1)); for (const a of ['position', 'color', 'tam', 'alfa']) { const at = N.g.attributes[a]; at.clearUpdateRanges(); at.addUpdateRange(0, Math.max(w, 1) * at.itemSize); at.needsUpdate = true; } } }
function chispas(p, c, n = 14, f = 1) { if (n >= 6) { VFX.sale('chispasArr', p, c, { esc: Math.min(1.6, .6 + n / 30) * f, brillo: 2 }); VFX.sale('nucleo', p, c, { esc: .5 * f }); n = Math.ceil(n / 4); } for (let i = 0; i < n; i++) { const v = V3(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(3, 8) * f); particula({ p, v, g: -14, c, s0: rnd(.12, .26) * f, s1: 0, d: rnd(.22, .45) }); }
  particula({ p, c, s0: .4 * f, s1: 1.8 * f, d: .16, a: .9 }); }
function polvo(p, n = 6, f = 1) { for (let i = 0; i < n; i++) particula({ p: p.clone().add(V3(rnd(-.3, .3), .1, rnd(-.3, .3))), v: V3(rnd(-1, 1), rnd(.3, 1.2), rnd(-1, 1)).multiplyScalar(f), c: 0xcdb48c, add: false, a: .55, s0: rnd(.3, .5) * f, s1: rnd(.9, 1.4) * f, d: rnd(.45, .8), dr: .92 }); }
const ANILLOS = [];
const G_ANI = new THREE.RingGeometry(.86, 1, Q.seg);
function anillo(p, c, r0, r1, d = .45, alto = .05) { if (r1 > r0 * 1.4 && alto < .2) { VFX.sale('aro', V3(p.x, alto + .02, p.z), c, { esc: r1 / 1.2 }); return null; }   /* g146 · ondas que crecen: textura de Kenney */ const m = new THREE.Mesh(G_ANI, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, alto, p.z); m.scale.setScalar(r0); sc.add(m); ANILLOS.push({ m, t: 0, d, r0, r1 }); return m; }
function efectos(dt) {
  nubes(dt);
  for (let i = ANILLOS.length - 1; i >= 0; i--) { const a = ANILLOS[i]; a.t += dt; const k = a.t / a.d; if (k >= 1) { sc.remove(a.m); a.m.material.dispose(); ANILLOS.splice(i, 1); continue; }
    a.m.scale.setScalar(a.r0 + (a.r1 - a.r0) * (1 - Math.pow(1 - k, 3))); a.m.material.opacity = .9 * (1 - k); }
}
let temblor = 0, freno = 0;
const sacude = v => { temblor = Math.max(temblor, v); };
const TV = new THREE.Vector3(); const sacudeDir = (d, k) => { TV.addScaledVector(d.clone().normalize(), k * .45); temblor = Math.max(temblor, k * .4); };   /* g148 · patada de cámara en la dirección del golpe */
const congela = v => { freno = Math.max(freno, v); };

/* ---------- números y carteles ---------- */
const NUMS = $('nums');
function numero(p, txt, cls = '') { const v = p.clone().project(cam); const d = document.createElement('div'); d.className = 'num ' + cls; d.textContent = txt;
  d.style.left = ((v.x + 1) / 2 * W.w + rnd(-14, 14)) + 'px'; d.style.top = ((1 - v.y) / 2 * W.h) + 'px'; NUMS.appendChild(d); setTimeout(() => d.remove(), 850); }
function cartel(txt) { document.querySelectorAll('.ban').forEach(b => b.classList.add('sale')); const d = document.createElement('div'); d.className = 'ban'; d.innerHTML = `<span>${txt}</span>`; NUMS.appendChild(d); setTimeout(() => d.remove(), 1500); }

/* ---------- clips de captura de movimiento ---------- */
function clips(J) { const o = {}; for (const c of J) { const tm = Array.from({ length: c.n }, (_, i) => i / c.fps), tr = [];
  for (const b in c.q) tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', tm, c.q[b]));
  tr.push(new THREE.VectorKeyframeTrack('Hip.position', tm, c.hp)); o[c.name] = new THREE.AnimationClip(c.name, c.d, tr); } return o; }

/* ---------- luchador ---------- */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V3();
let CIZ = 0;   /* 1 = el cuerpo está aplastado o estirado: los giros que se leen de la matriz hay que normalizarlos */
function giraHueso(b, eje, ang) { if (!b || !ang) return; b.parent.getWorldQuaternion(qb); if (CIZ) qb.normalize(); qa.setFromAxisAngle(eje, ang); const pi = qb.clone().invert(); b.quaternion.premultiply(pi.multiply(qa).multiply(qb)); }
/* g182 · RECURSOS ENTRE PELEAS. Lo que cada luchadora cuelga de la escena (escudo, estados, aura, estelas) se guarda al irse y lo usa la
   siguiente: nada se crea dos veces. Lo que una habilidad pone en la escena entra con enPelea() y se va, como mucho, al empezar otra pelea. */
const RECICLA = {};
function recicla(k, crear) { const L = RECICLA[k], o = L && L.length ? L.pop() : crear(); o.clave = k; return o; }
function guardaR(o) { if (o) (RECICLA[o.clave] = RECICLA[o.clave] || []).push(o); }
const PELEA = new Set();
function alSalir(e) { const m = e.target; PELEA.delete(m); m.removeEventListener('removed', alSalir); m.traverse(x => { if (x.isSkinnedMesh) x.skeleton.dispose(); else if (x.isMesh && x.geometry.type === 'PlaneGeometry') x.geometry.dispose(); }); }   /* las copias de sombra tienen su propia textura de huesos y cada VFX.malla su propio plano */
function enPelea(m) { PELEA.add(m); m.addEventListener('removed', alSalir); sc.add(m); }
/* =====================================================================
   g183 · CUERPO: posturas por código encima de los clips (sin archivos nuevos). Estándar para las seis clases; hoy lo usa el Tanque.
   - Una POSTURA dice dónde va cada parte: h cadera [x,y,z], hr giro de cadera, t torso, c cabeza ([inclina, gira, ladea]), L y R puños
     [x,y,z] en metros desde el piso, pL y pR corrimiento de cada pie, g giro de todo el cuerpo, gp corrimiento de todo el cuerpo.
     Ejes: x = su izquierda, y = arriba, z = adelante. Manos y pies llegan solos (cinemática inversa de dos huesos).
   - Un GESTO es una lista [u, postura, curva]. u 0→1 va del inicio al GOLPE, 1→2 del golpe al final de la acción y 2→3 es la cola:
     recuperación que se ve pero ya no compromete (caminar o pegar la corta). El instante del golpe lo sigue mandando la mecánica.
   - `null` como postura = volver a la de base (quieta, corriendo o en guardia).
   - Un gesto FLUIDO (con la ficha `fl`) no frena en cada postura: pasa por ellas con velocidad continua y arranca con la que traía el cuerpo.
     fl = cuánto se adelantan cadera, torso y cabeza a los brazos (en partes del tiempo hasta el golpe); el tercer dato de cada postura
     multiplica la velocidad con la que la atraviesa. pies = pasos de cada pie [desde, hasta, x, z, altura, giro]: entre paso y paso el pie
     queda clavado en el piso aunque el cuerpo avance. cl = hombros [izq sube, izq adelanta, der sube, der adelanta], z = aplasta (+) o estira (−).
     Todo es dibujo: `pos`, tiempos, alcance y daño no lo leen.
   ===================================================================== */
const NV = 38, rayaV = new THREE.Vector3(1, 1, 1);
function POS(o = {}) { const v = new Float32Array(NV), m = (i, a) => { if (a) for (let k = 0; k < a.length; k++) v[i + k] = a[k]; }; m(0, o.h); m(3, o.hr); m(6, o.t); m(9, o.c); if (o.L) { m(12, o.L); v[15] = o.lw ?? 1; } if (o.R) { m(16, o.R); v[19] = o.rw ?? 1; } m(20, o.pL); m(23, o.pR); m(26, o.g); m(29, o.gp); v[32] = o.w ?? 1; m(33, o.cl); v[37] = o.z || 0; return v; }
const CURVA = { in: k => k * k * k, out: k => 1 - Math.pow(1 - k, 3), io: k => k * k * (3 - 2 * k), lin: k => k, seco: k => k < .55 ? .12 * k / .55 : .12 + .88 * Math.pow((k - .55) / .45, 1.6), ac: k => k * k, sig: k => k * (.55 + .45 * k), de: k => k * (2 - k), pasa: k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) };
function mezclaV(d, a, b, k) { for (let i = 0; i < NV; i++) d[i] = a[i] + (b[i] - a[i]) * k; for (const i of [12, 16]) { const wa = a[i + 3], wb = b[i + 3]; if (wa < .01 || wb < .01) { const f = wa < .01 ? b : a; d[i] = f[i]; d[i + 1] = f[i + 1]; d[i + 2] = f[i + 2]; } } return d; }
function gesto(y, n, tm = {}) { const L = GESTOS[y.def.kit], K = L && (furia(y) ? n === 'esquiva' ? ruedaF(y) : L[n + 'F'] || L[n] : L[n]); if (!K) return; cuerpoIni(y); const a = tm.golpe || .15, b = Math.max(a + .01, tm.dur || a + .3), c = tm.cola ?? .4, at = u => u <= 1 ? u * a : u <= 2 ? a + (u - 1) * (b - a) : b + (u - 2) * c;
  const C = y.cg; for (const i of [26, 27, 28]) C.v[i] = angDif(0, C.v[i]); C.ini.set(C.v); C.G = { n, k: K.map(e => ({ t: at(e[0]), p: e[1], c: CURVA[e[2] || 'io'] })), t: 0, fin: b, real: tm.real, at }; if (K.fl) iniFluido(y, C, K, a); }
/* gesto fluido: cada grupo del cuerpo recorre las mismas posturas con su propio adelanto */
const GRUPO = Uint8Array.from({ length: NV }, (_, i) => i < 6 || (i > 19 && i < 33) ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3);
function iniFluido(y, C, K, a) { const G = C.G; G.fl = K.map(e => typeof e[2] === 'number' ? e[2] : 1); G.T = [...K.fl, 0].map(ad => { let u = 0; return K.map((e, i) => u = Math.max(u + .012, G.k[i].t - ad * a * clamp(2.3 - e[0], 0, 1))); });
  C.iv.set(C.dv); for (const i of [12, 16]) if (C.ini[i + 3] < .01) for (let k = 0; k < 3; k++) { C.ini[i + k] = K[0][1][i + k]; C.iv[i + k] = 0; }
  G.pies = K.pies; pieIni(y, C); }
function fluye(C, G) { const n = G.k.length, val = (k, c) => k < 0 ? C.ini[c] : (G.k[k].p || C.B)[c], I = [0, 0, 0, 0]; for (let g = 0; g < 4; g++) { const T = G.T[g]; while (I[g] < n && G.t >= T[I[g]]) I[g]++; }
  for (let c = 0; c < NV; c++) { const g = GRUPO[c], T = G.T[g], i = I[g]; if (i >= n) { C.v[c] = C.B[c]; continue; } const tk = k => k < 0 ? 0 : T[k], p1 = val(i - 1, c), p2 = val(i, c), h = T[i] - tk(i - 1), k = clamp((G.t - tk(i - 1)) / h, 0, 1);
    const vel = j => { if (j < 0) return C.iv[c]; if (j >= n - 1) return 0; const h0 = T[j] - tk(j - 1), h1 = T[j + 1] - T[j], a = (val(j, c) - val(j - 1, c)) / h0, b = (val(j + 1, c) - val(j, c)) / h1; if (a * b <= 0) return 0; const m = 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b) * G.fl[j], x = 3 * Math.min(Math.abs(a), Math.abs(b)); return clamp(m, -x, x); };
    const k2 = k * k, k3 = k2 * k; C.v[c] = p1 * (2 * k3 - 3 * k2 + 1) + vel(i - 1) * h * (k3 - 2 * k2 + k) + p2 * (3 * k2 - 2 * k3) + vel(i) * h * (k3 - k2); } }
/* pies clavados: PIE = orientación y rumbo del pie apoyado, medidos en el modelo. El pie apoyado no se mueve; si la pierna no llega, levanta el talón y empuja con la punta */
const PIE = [{ s: 'L', q: new THREE.Quaternion(.1426, .4778, .8573, .1281), r: -.092, y: .056, d: .076, g: -.05 }, { s: 'R', q: new THREE.Quaternion(-.1468, .4111, .8563, .276), r: -.757, y: .052, d: .077, g: -.55 }], f_a = V3(), f_b = V3(), f_c = V3(1, 1, 1), f_m = new THREE.Matrix4(), f_q = new THREE.Quaternion(), f_r = new THREE.Quaternion(), EJE_Y = V3(0, 1, 0), EJE_X = V3(1, 0, 0);
function pieIni(y, C) { if (!C.pie) C.pie = [0, 1].map(() => ({ p: V3(), a: 0, q0: new THREE.Quaternion(), m: 0, n: -1, d: V3(), a0: 0, al: 0, q: new THREE.Quaternion() })); const e = y.esc || 1;
  C.pie.forEach((o, i) => { const F = PIE[i], b = y.B[F.s + '_Foot']; o.n = -1; o.x = 0; if (C.pw > .9) return; b.getWorldPosition(o.p); y.B[F.s + '_ToeBase'].getWorldPosition(f_a).sub(o.p); o.a = Math.atan2(f_a.x, f_a.z); b.getWorldQuaternion(o.q0); o.m = 1; o.p.y = Math.max(o.p.y, F.y * e); }); C.pw = 1; }
function pisa(y, C, G, dt, pos, qu) { const e = y.esc || 1, c = Math.cos(y.caraV), s = Math.sin(y.caraV), R0 = y.root.position; if (!G || !G.pies) C.pw *= Math.exp(-dt * 16); if (C.pw < .02) { C.pw = 0; return; }
  if (!C.va) C.va = { p: V3(), v: V3(), G: null }; const A = C.va; if (A.G !== G) { A.G = G; A.v.set(0, 0, 0); if (y.acc && y.acc.mov && y.st === 'accion') { const m = y.acc.mov(0); if (m) A.v.copy(m); } } else if (dt > .004) A.v.copy(R0).sub(A.p).setY(0).multiplyScalar(1 / dt).clampLength(0, 12); A.p.copy(R0);   /* a qué velocidad avanza el cuerpo: el paso apunta a donde va a caer, no a donde está */
  C.pie.forEach((o, i) => { const F = PIE[i], P = G && G.pies ? G.pies[i] : null, piso = R0.y + F.y * e; let k = -1, S = null; if (P) for (let j = 0; j < P.length; j++) if (G.t >= G.at(P[j][0])) { k = j; S = P[j]; }
    if (S && o.n !== k) { o.n = k; o.d.copy(o.p); o.a0 = o.a; o.x = 1; }
    let pit = 0; if (S && o.x) { const u = clamp((G.t - G.at(S[0])) / Math.max(1e-3, G.at(S[1]) - G.at(S[0])), 0, 1), w = clamp((u - .04) / .74, 0, 1), m = w * w * (3 - 2 * w); if (S[2] === null) { f_a.copy(pos[i]); f_a.y = piso; } else { const f = Math.max(0, Math.min(G.at(S[1]), G.at(1)) - G.t); f_a.set(R0.x + (S[2] * c + S[3] * s) * e + A.v.x * f, piso, R0.z + (-S[2] * s + S[3] * c) * e + A.v.z * f); }
      if (w >= 1 && S[2] !== null && o.f) f_a.set(o.p.x, piso, o.p.z); o.f = w >= 1; o.p.lerpVectors(o.d, f_a, m); o.p.y += Math.sin(u * Math.PI) * S[4] * e; o.a = o.a0 + angDif(o.a0, y.caraV + (S[5] ?? F.g)) * m; pit = Math.sin(u * 6.2832) * (u < .5 ? .7 : .3) * Math.min(1, S[4] * 8); if (u >= 1) o.x = 0; }
    else o.p.y += (piso - o.p.y) * (1 - Math.exp(-dt * 30));
    o.m *= Math.exp(-dt * 26); o.pit = pit; }); }
/* talón: gira el pie sobre la punta hasta que la pierna alcance */
function apoya(y, o, F, muslo, largo, sal) { const e = y.esc || 1, tr = al => { f_q.setFromAxisAngle(EJE_Y, o.a); f_b.set(0, (F.y - .01) * e, -F.d * e).applyAxisAngle(EJE_X, al).applyQuaternion(f_q); sal.set(Math.sin(o.a) * F.d * e, -(F.y - .01) * e, Math.cos(o.a) * F.d * e).add(o.p).add(f_b); if (y.cg.ap) sal.applyMatrix4(f_m).divide(f_c).applyMatrix4(y.body.matrixWorld); return sal.distanceTo(muslo); };
  let al = o.pit || 0; if (!o.x && tr(0) > largo) { let a = 0, b = 1.15; if (tr(b) > largo) a = b; else for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (tr(m) > largo) a = m; else b = m; } al = a; } o.al = al; tr(al);
  o.q.setFromAxisAngle(EJE_Y, o.a).multiply(f_q.setFromAxisAngle(EJE_X, al)).multiply(f_r.setFromAxisAngle(EJE_Y, -F.r)).multiply(F.q); }
function cuerpoIni(y) { if (!y.cg) y.cg = { v: new Float32Array(NV), B: new Float32Array(NV), ini: new Float32Array(NV), t1: new Float32Array(NV), dv: new Float32Array(NV), iv: new Float32Array(NV), pw: 0, G: null, r: { a: 0, va: 0, x: 0, z: 1, c: 0, vc: 0, t: 0, k: 0 }, fase: 0, act: 0, arr: null }; }
/* el mezclador no reescribe un hueso si el clip no lo movió: hay que devolverle la pose limpia antes de cada cuadro o los giros se acumulan */
function huesos(y, vuelve) { const C = y.cg, B = y.sk.bones, h = y.B.Hip; if (vuelve) { if (C.sq) { for (let i = 0; i < B.length; i++) B[i].quaternion.fromArray(C.sq, i * 4); h.position.fromArray(C.sp); } return; }
  if (!C.sq) { C.sq = new Float32Array(B.length * 4); C.sp = [0, 0, 0]; } for (let i = 0; i < B.length; i++) B[i].quaternion.toArray(C.sq, i * 4); h.position.toArray(C.sp); }
/* la rival acusa el golpe: el torso se dobla hacia donde la empujan, la cabeza llega tarde y el cuerpo vibra un instante (solo se ve; no mueve su posición) */
function acusa(o, dir, k) { cuerpoIni(o); const R0 = o.cg.r; R0.x = dir.x; R0.z = dir.z; R0.va += 7.5 * k; R0.vc -= 6 * k; R0.t = .1 + .07 * k; R0.k = k; }
const c_p = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => new THREE.Vector3()), c_q = [0, 1, 2, 3].map(() => new THREE.Quaternion()), c_e = new THREE.Euler();
function giraQ(b, q) { b.parent.getWorldQuaternion(c_q[0]); if (CIZ) c_q[0].normalize(); c_q[1].copy(c_q[0]).invert(); b.quaternion.premultiply(c_q[1].multiply(q).multiply(c_q[0])); b.updateWorldMatrix(false, true); }
function ik2(A, B, C, T, polo, w) { if (!A || !B || !C || w < .01) return; const a0 = A.getWorldPosition(c_p[0]), b0 = B.getWorldPosition(c_p[1]), c0 = C.getWorldPosition(c_p[2]), la = a0.distanceTo(b0), lb = b0.distanceTo(c0);
  const t = c_p[3].copy(c0).lerp(T, w), d = c_p[4].copy(t).sub(a0), L = clamp(d.length(), Math.abs(la - lb) + .01, (la + lb) * .995); d.normalize();
  const n = c_p[5].copy(b0).sub(a0).normalize().lerp(polo, w); n.addScaledVector(d, -n.dot(d)); if (n.lengthSq() < 1e-5) n.set(0, -1, 0).addScaledVector(d, d.y); n.normalize();
  const co = clamp((la * la + L * L - lb * lb) / (2 * la * L), -1, 1), codo = c_p[6].copy(a0).addScaledVector(d, la * co).addScaledVector(n, la * Math.sqrt(1 - co * co)), fin = c_p[7].copy(a0).addScaledVector(d, L);
  c_q[2].setFromUnitVectors(c_p[8].copy(b0).sub(a0).normalize(), n.copy(codo).sub(a0).normalize()); giraQ(A, c_q[2]); B.getWorldPosition(b0); C.getWorldPosition(c0);
  c_q[2].setFromUnitVectors(c_p[8].copy(c0).sub(b0).normalize(), n.copy(fin).sub(b0).normalize()); giraQ(B, c_q[2]); }
const _X = V3(), _Y = V3(), _Z = V3(), _T = V3(), _H = V3(), _P = V3(0, .62, 0), _pi = V3(), _pd = V3(), _g = new THREE.Quaternion(), _s = V3();
/* g184 · la orientación que se VE (caraV) se separa de la lógica (cara: golpes, guardia y espalda no cambian).
   En la pelea el cuerpo da siempre el frente a la rival y las piernas van hacia donde camina; si huye de verdad, se da vuelta una sola vez. */
function orienta(y, r, dt, sp) { if (y.caraV === undefined) y.caraV = y.cara; const C = y.cg, d = r && r.st !== 'muerto' ? Math.hypot(r.pos.x - y.pos.x, r.pos.z - y.pos.z) : 99;
  y.enLid = d < (sp < .6 ? 30 : y.enLid ? 8.5 : 7.5); const ar = y.enLid ? Math.atan2(r.pos.x - y.pos.x, r.pos.z - y.pos.z) : 0, dv = Math.atan2(y.vel.x, y.vel.z), rueda = C && C.G && C.G.n === 'esquiva' && y.st === 'accion';
  y.huyeT = y.st === 'libre' && y.enLid && sp > 2 && Math.abs(angDif(ar, dv)) > 2.2 ? (y.huyeT || 0) + dt : Math.max(0, Math.min(y.huyeT || 0, .85) - dt * 3);
  let ob = y.cara, k = 13, top = 13; if (y.st === 'golpe' || y.st === 'caido' || y.st === 'muerto') ob = y.caraV; else if (rueda && y.enLid) ob = ar;
  else if (y.st === 'accion') { k = 34; top = 40; } else if (y.st === 'libre' && y.enLid && !(y.apuntaT > 0) && y.huyeT < .8) ob = sp > .6 ? ar + Math.sin(angDif(ar, dv)) * .5 * Math.min(1, sp / 3) : ar;
  let df = angDif(y.caraV, ob); if (Math.abs(df) > 2.5 && Math.cos(y.caraV + df / 2) < 0) df -= Math.sign(df) * 6.2832;   /* media vuelta: siempre mostrando el frente a la cámara */
  const a = y.caraV, m = top * dt; y.caraV = angDif(0, a + clamp(df * (1 - Math.exp(-dt * k)), -m, m)); y.giro = angDif(a, y.caraV) / Math.max(dt, 1e-4);
  const q = Math.min(1, sp / 1.2), dm = angDif(y.caraV, dv), s = 1 - Math.exp(-dt * 16); y.av = (y.av ?? 1) + (1 + (Math.cos(dm) - 1) * q - (y.av ?? 1)) * s; y.lat = (y.lat || 0) + (Math.sin(dm) * q - (y.lat || 0)) * s;
  if (C) { if (!rueda) C.rd = null; else if (C.rd == null) C.rd = y.enLid ? y.cara : null; } }
function cuerpoBase(y, dt, C, sp) { const B = C.B, F = POSTURA[y.def.kit]; if (!F || y.st === 'golpe' || y.st === 'caido' || y.st === 'muerto' || y.enAire) { B.fill(0); return; }
  F(y, B, sp, dt, C); }
function cuerpoTick(y, dt) { const C = y.cg; if (!C) return; const sp = y.vel.length(), b = y.B, R0 = C.r; cuerpoBase(y, dt, C, sp); let G = C.G;
  if (G) { G.t += G.real ? DREAL : dt; const mal = y.st === 'golpe' || y.st === 'caido' || y.st === 'muerto' || (y.st === 'guardia' && !/bloqueo|parada/.test(G.n)) || y.enAire; if (mal || (G.t > G.fin && y.st === 'libre' && sp > 1.4)) { C.G = G = null; for (const i of [26, 27, 28]) C.v[i] = angDif(0, C.v[i]); } }
  if (G) { let i = 0; while (i < G.k.length && G.t >= G.k[i].t) i++; const b1 = G.k[i], a1 = i ? G.k[i - 1] : null;
    if (!b1) { C.G = null; C.v.set(C.B); } else if (G.T) { C.t1.set(C.v); fluye(C, G); if (dt > 1e-5) for (let j = 0; j < NV; j++) C.dv[j] = clamp((C.v[j] - C.t1[j]) / dt, -40, 40); } else { const t0 = a1 ? a1.t : 0; mezclaV(C.v, a1 ? a1.p || C.B : C.ini, b1.p || C.B, b1.c(clamp((G.t - t0) / Math.max(1e-3, b1.t - t0), 0, 1))); } }
  else { C.t1.set(C.v); mezclaV(C.v, C.t1, C.B, 1 - Math.exp(-dt * (y.st === 'guardia' ? 26 : 13))); }
  if (!G || !G.T) { if (C.dv[0] || C.dv[7]) C.dv.fill(0); }
  /* rebote del propio golpe: corre en tiempo real, así el cuerpo acusa el choque aun durante el freno */
  const Z = C.z; if (Z) { Z.v += (-Z.a * 520 - Z.v * 21) * DREAL; Z.a += Z.v * DREAL; Z.t += DREAL; if (Z.t > .5) C.z = null; }
  /* resorte de la reacción */
  R0.va += (-R0.a * 210 - R0.va * 15) * dt; R0.a += R0.va * dt; R0.vc += (-R0.c * 150 - R0.vc * 11) * dt; R0.c += R0.vc * dt; R0.t = Math.max(0, R0.t - DREAL);
  if (C.arr) { const A = C.arr; A.t += DREAL;   /* tiempo real: el freno del golpe no la deja colgada a mitad de camino */ if (A.t >= A.d) { C.arr = null; if (A.fin) A.fin(); } else { const k = 1 - A.t / A.d; A.k = k * k * (3 - 2 * k); } }
  const v = C.v, W = v[32]; let quieta = Math.abs(R0.a) + Math.abs(R0.c) < .002 && !R0.t && !C.arr; if (quieta) for (let i = 0; i < NV; i++) if (i !== 32 && Math.abs(v[i]) > .002) { quieta = false; break; }
  y.body.position.set(0, 0, 0); if (quieta && W < .01) return;
  /* cuerpo entero: gira alrededor de su centro */
  if (C.rd != null) { const a = angDif(y.caraV, C.rd); _g.setFromAxisAngle(_T.set(Math.cos(a), 0, -Math.sin(a)), v[26]); } else { c_e.set(v[26], v[27], v[28], 'YXZ'); _g.setFromEuler(c_e); } y.body.quaternion.premultiply(_g); y.body.position.copy(_P).sub(_s.copy(_P).applyQuaternion(_g)); y.body.position.x += v[29]; y.body.position.y += v[30]; y.body.position.z += v[31];
  if (R0.t > 0) { const s = Math.sin(performance.now() * .19) * .05 * R0.k * Math.min(1, R0.t * 9), c = Math.cos(y.caraV), n = Math.sin(y.caraV); y.body.position.x += (R0.x * c - R0.z * n) * s; y.body.position.z += (R0.x * n + R0.z * c) * s; }
  if (C.arr) { const k = C.arr.k / (y.esc || 1), c = Math.cos(y.caraV), n = Math.sin(y.caraV), dx = C.arr.x * k, dz = C.arr.z * k; y.body.position.x += dx * c - dz * n; y.body.position.z += dx * n + dz * c; }
  /* aplastar y estirar se aplica al final, con el cuerpo ya resuelto: deformar antes tuerce los giros de los huesos */
  C.ap = v[37] || Z ? 1 : 0; if (C.ap) { const q = clamp(v[37] + (Z ? Z.a : 0), -.17, .2); f_c.set(1 + q * .55, 1 - q, 1 + q * .55); if (Z && Z.k) y.body.position.x += Math.sin(Z.t * 95) * .035 * Z.k * Math.max(0, 1 - Z.t * 5.5); }
  y.root.updateMatrixWorld(true); const M = y.body.matrixWorld; _X.setFromMatrixColumn(M, 0).normalize(); _Y.setFromMatrixColumn(M, 1).normalize(); _Z.setFromMatrixColumn(M, 2).normalize();
  const esc = y.esc || 1, pies = (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) + Math.abs(v[3]) + Math.abs(v[4]) + Math.abs(v[5]) + Math.abs(v[20]) + Math.abs(v[21]) + Math.abs(v[22]) + Math.abs(v[23]) + Math.abs(v[24]) + Math.abs(v[25])) > .004;
  const paso = y.st === 'libre' || y.st === 'guardia' ? 1 - (y.av ?? 1) : 0;
  if ((pies || paso > .02 || C.pw) && b.Hip) { b.L_Foot.getWorldPosition(_pi); b.R_Foot.getWorldPosition(_pd); b.L_Foot.getWorldQuaternion(c_q[3]); const qi = c_q[3].clone(), qd = b.R_Foot.getWorldQuaternion(new THREE.Quaternion());
    _H.set(0, 0, 0).addScaledVector(_X, v[0]).addScaledVector(_Y, v[1]).addScaledVector(_Z, v[2]).multiplyScalar(esc); b.Hip.getWorldPosition(_T).add(_H); b.Hip.parent.worldToLocal(_T); b.Hip.position.copy(_T); b.Hip.updateWorldMatrix(false, true);
    giraHueso(b.Hip, _Y, v[4]); giraHueso(b.Hip, _X, v[3]); giraHueso(b.Hip, _Z, v[5]); b.Hip.updateWorldMatrix(false, true);
    _pi.addScaledVector(_X, v[20] * esc).addScaledVector(_Y, v[21] * esc).addScaledVector(_Z, v[22] * esc); _pd.addScaledVector(_X, v[23] * esc).addScaledVector(_Y, v[24] * esc).addScaledVector(_Z, v[25] * esc);
    if (paso > .02) for (const [p, q, l] of [[_pi, qi, .1], [_pd, qd, -.1]]) { b.Hip.getWorldPosition(_T); _H.copy(p).sub(_T); const z = _H.dot(_Z), x = _H.dot(_X), h = p.y - y.root.position.y; p.addScaledVector(_Z, z * (y.av - 1)).addScaledVector(_X, z * y.lat * .8 + (l * esc - x) * Math.min(1, Math.abs(y.lat)) * .5);
      if (h > .1) p.y -= (h - .1) * .45 * Math.min(1, paso); }   /* g184 · camina de costado y hacia atrás de verdad */
    const fijo = C.pw > 0; if (fijo) { pisa(y, C, G, dt, [_pi, _pd]); if (C.ap) f_m.copy(M).invert(); if (C.pw) C.pie.forEach((o, i) => { const F = PIE[i], A = b[F.s + '_Thigh'].getWorldPosition(c_p[0]), K = b[F.s + '_Calf'].getWorldPosition(c_p[1]), L = (A.distanceTo(K) + K.distanceTo(b[F.s + '_Foot'].getWorldPosition(c_p[2]))) * .985; apoya(y, o, F, A.clone(), L, f_a); const q = i ? qd : qi; (i ? _pd : _pi).lerp(f_a, C.pw); q.slerp(f_q.copy(o.q).slerp(o.q0, o.m), C.pw); }); }
    _T.copy(_Z).addScaledVector(_X, .35).normalize(); ik2(b.L_Thigh, b.L_Calf, b.L_Foot, _pi, _T, 1); _T.copy(_Z).addScaledVector(_X, -.35).normalize(); ik2(b.R_Thigh, b.R_Calf, b.R_Foot, _pd, _T, 1);
    for (const [f, q] of [[b.L_Foot, qi], [b.R_Foot, qd]]) { f.parent.getWorldQuaternion(c_q[0]); f.quaternion.copy(c_q[0].invert().multiply(q)); f.updateWorldMatrix(false, true); }
    if (fijo && C.pw) C.pie.forEach((o, i) => { if (o.al > .02) giraHueso(b[PIE[i].s + '_ToeBase'], f_a.set(Math.cos(o.a), 0, -Math.sin(o.a)), -o.al * C.pw); }); }
  /* torso: el giro es absoluto (0 = hombros de frente) según el peso w; así un gesto se ve igual venga del clip que venga */
  { const l = b.L_Upperarm.getWorldPosition(c_p[0]), d = b.R_Upperarm.getWorldPosition(c_p[1]); l.sub(d); const act = Math.atan2(-l.dot(_Z), l.dot(_X)), gy = W > .01 ? angDif(act, v[7]) * W : v[7];
    for (const [n, k] of [['Waist', .34], ['Spine01', .33], ['Spine02', .33]]) { giraHueso(b[n], _Y, gy * k); giraHueso(b[n], _X, v[6] * k); giraHueso(b[n], _Z, v[8] * k); }
    if (Math.abs(R0.a) > .001) { _T.set(R0.z, 0, -R0.x); for (const n of ['Waist', 'Spine01', 'Spine02']) giraHueso(b[n], _T, R0.a * .34); giraHueso(b.Head, _T, R0.c * .8); }
    b.Waist.updateWorldMatrix(false, true);
    if (b.FacialBone && W > .01) { const f = b.FacialBone.getWorldPosition(c_p[0]).sub(b.Head.getWorldPosition(c_p[1])); const ac = Math.atan2(f.dot(_X), f.dot(_Z)); giraHueso(b.Head, _Y, clamp(angDif(ac, v[10]), -1.6, 1.6) * W); } else giraHueso(b.Head, _Y, v[10]);
    giraHueso(b.Head, _X, v[9]); giraHueso(b.Head, _Z, v[11]); b.Head.updateWorldMatrix(false, true); }
  if (v[33] || v[34] || v[35] || v[36]) { giraHueso(b.L_Clavicle, _Z, v[33]); giraHueso(b.L_Clavicle, _Y, -v[34]); giraHueso(b.R_Clavicle, _Z, -v[35]); giraHueso(b.R_Clavicle, _Y, v[36]); b.L_Clavicle.updateWorldMatrix(false, true); b.R_Clavicle.updateWorldMatrix(false, true); }
  if (v[15] > .01) { _T.set(v[12], v[13], v[14]).applyMatrix4(M); _H.set(0, 0, 0).addScaledVector(_X, .75).addScaledVector(_Y, -.6).addScaledVector(_Z, -.45).normalize(); ik2(b.L_Upperarm, b.L_Forearm, b.L_Hand, _T, _H, v[15]); }
  if (v[19] > .01) { _T.set(v[16], v[17], v[18]); if (G && G.n === 'esquiva' && y.espL && y.espL.ruta && furia(y)) { const e = ejeRueda(y, y.espL), k = 1 - clamp((G.t / G.fin - .62) * 6, 0, 1); _T.lerp(_s.set(e[2] * .56, .62, e[3] * .62), k * Math.min(1, G.t * 14)); } _T.applyMatrix4(M); _H.set(0, 0, 0).addScaledVector(_X, -.75).addScaledVector(_Y, -.6).addScaledVector(_Z, -.45).normalize(); ik2(b.R_Upperarm, b.R_Forearm, b.R_Hand, _T, _H, v[19]); }
  if (C.ap) y.body.scale.multiply(f_c);
}
let DREAL = 1 / 60;
class Luchador {
  constructor(def, gltf, J, jugador) {
    Object.assign(this, { def, jugador, hpMax: def.hp, hp: def.hp, sup: 0, st: 'libre', acc: null, cds: { hab: 0, esq: 0, atk: 0, sup: 0, h0: 0, h1: 0, h2: 0, h3: 0 }, combo: 0, comboT: 0, inv: 0, cola: null });
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.fix = new THREE.Group(); this.root.add(this.body); this.body.add(this.fix); this.fix.add(gltf.scene); sc.add(this.root);
    let sk = null; this.mats = []; this.orig = []; this.sils = [];
    { const v = []; gltf.scene.traverse(o => { if (o.userData.silueta) v.push(o); }); v.forEach(o => o.removeFromParent()); }   /* g182 · si el modelo es copia de otro en uso, viene con la silueta puesta */
    gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; this.orig.push([o, o.material]); o.material = o.material.clone(); this.mats.push(o.material); o.material.emissive = new THREE.Color(0); if (POSTURA[def.kit]) o.material.emissiveMap = o.material.map;   /* g183 · dorado e impacto se encienden sobre la textura: antes la tapaban con un color plano */ o.renderOrder = 2; } if (o.isSkinnedMesh && !sk) sk = o.skeleton; });
    /* g154 · SILUETA: solo se dibuja donde un pilar tapa a la luchadora (prueba de profundidad «mayor»). Va antes que el cuerpo
       (renderOrder 1 < 2) para que el cuerpo visible la tape y no se marque sobre sí mismo. */
    this.sil = new THREE.MeshLambertMaterial({ color: 0x000000, emissive: 0x5ad8ff, depthFunc: THREE.GreaterDepth, depthWrite: false });   /* Lambert solo emisivo: no comparte programa con las mallas básicas del modelo */ const sils = [];
    gltf.scene.traverse(o => { if (o.isSkinnedMesh && !o.material.isMeshBasicMaterial) sils.push(o); }); for (const o of sils) { const s = new THREE.SkinnedMesh(o.geometry, this.sil); s.bind(o.skeleton, o.bindMatrix); s.renderOrder = 1; s.frustumCulled = false; s.castShadow = false; s.userData.silueta = 1; this.sils.push(s); o.parent.add(s); s.position.copy(o.position); s.quaternion.copy(o.quaternion); s.scale.copy(o.scale); }
    this.sk = sk; this.B = {}; sk.bones.forEach(b => this.B[b.name] = b);
    sk.pose(); gltf.scene.updateMatrixWorld(true);
    const a = this.B.L_Foot.getWorldPosition(V3()), b = this.B.L_ToeBase.getWorldPosition(V3()), d = b.sub(a); this.fix.rotation.y = -Math.atan2(d.x, d.z);
    this.fix.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(this.fix, true), h = box.max.y - box.min.y, s = ALTO * (def.alto || 1) / h;
    this.fix.scale.setScalar(s); this.fix.position.y = -box.min.y * s;
    this.mx = new THREE.AnimationMixer(gltf.scene); this.A = {}; const C = clips(J); for (const k in C) this.A[k] = this.mx.clipAction(C[k]);
    this.buf = { bendi: 0, hora: 0, halcon: 0, furia: 0, veloz: 0, gigante: 0, chico: 0, lento: 0, turbo: 0, vampiro: 0, frenesi: 0, cabezona: 0 }; this.mun = 3; this.munT = 0; this.cartas = []; this.esc = 1; this.vel = V3(); this.emp = V3(); this.cara = 0; this.giro = 0; this.y = 0;
    this.cPrep = new THREE.Color(0xffffff); this.lean = { r: 0, p: 0, vr: 0, vp: 0 }; this.mira = 0; this.hs = 0; this.hv = 0; this.sq = 0; this.sqv = 0; this.flash = 0; this.velAnt = 0;
    this.tag = document.createElement('div'); this.tag.className = 'tag' + (jugador ? '' : ' ene'); this.tag.innerHTML = `<b>${def.n}</b><div class="hp"><u></u><i></i></div><div class="sp">${'<s></s>'.repeat(5)}</div><div class="mu"></div><div class="agb"><i></i></div><div class="ge"><i></i></div><div class="cs"></div>`; $('tags').appendChild(this.tag);
    this.anim(def.quieto); if (IDEN[def.kit] && IDEN[def.kit].desp) tomaEspadon(this);
  }
  get pos() { return this.root.position; }
  /* g182 · el modelo vuelve a la caché como vino: sin silueta y con su material. Antes la silueta quedaba adentro y cada pelea la duplicaba (2, 4, 8, 16 mallas) */
  quitar() { this.ida = 1; this.mx.stopAllAction(); for (const s of this.sils) s.removeFromParent(); for (const [o, m] of this.orig) o.material = m; this.sk.dispose(); this.fix.clear(); sc.remove(this.root); this.tag.remove();
    for (const c of [this.cinta, this.estelaD, this.estelaI]) if (c) { c.pts.length = 0; c.m.visible = false; guardaR(c); }
    if (this.auraS) { this.auraS.k = 0; this.auraS.g.visible = false; guardaR(this.auraS); } if (this.mk) { for (const k of ['g', 'hie', 'esc', 'hex', 'blo']) this.mk[k].visible = false; guardaR(this.mk); }
    if (this.esc3d) { this.esc3d.visible = false; guardaR(this.escR); } if (this.comp) { this.comp.visible = false; guardaR(this.comp); } if (this.espL) { this.espL.g.visible = this.espL.sil.visible = false; this.espL.cin.pts.length = 0; this.espL.est.corta(); this.espL.tj.corta(); this.espL.sur.corta(); guardaR(this.espL); } }
  /* después de armar las nuevas (así no se recompila nada): materiales propios y, si la clase ya no pelea, sus mallas y texturas de la placa. Si vuelve, three.js las sube otra vez */
  liberar(clase) { for (const m of this.mats) m.dispose(); this.sil.dispose(); if (clase) for (const [o, m] of this.orig) { o.geometry.dispose(); for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); } }
  anim(n, o = {}) { { const S = CLIP_BASE[this.def.kit], c = S && S[n]; if (c && this.A[n] && !this.ida) { const D = this.A[n].getClip().duration / (o.vel || 1); this.anim0(c[0], { fade: .09 }); if (c[1]) this.cur.setEffectiveTimeScale(c[1]); return D; } }   /* g183 · el gesto lo hace el cuerpo por código; la duración que devuelve sigue siendo la del clip, así ningún tiempo cambia */
    return this.anim0(n, o); }
  anim0(n, o = {}) { const a = this.A[n]; if (!a || this.ida) return 0; const vieja = this.cur;
    if (vieja === a && !o.una) return a.getClip().duration;
    a.enabled = true; a.reset(); a.setEffectiveTimeScale(o.vel || 1); a.setEffectiveWeight(1); a.setLoop(o.una ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.una;
    if (o.desde) a.time = o.desde * a.getClip().duration; a.play();
    if (vieja && vieja !== a) vieja.crossFadeTo(a, o.fade ?? .14, false);
    this.cur = a; return a.getClip().duration / (o.vel || 1); }
  /* acción con línea de tiempo: { n, dur, ev: [[t, fn]], mov(t) } */
  hacer(x) { if (this.acc && this.acc.prep && this.acc.ev.some(e => !e.ok) && this.st === 'accion') prepCortada(this);
    this.acc = Object.assign({ t: 0 }, x); this.acc.ev = (x.ev || []).map(e => ({ t: e[0], f: e[1], ok: 0 })); this.st = x.st || 'accion'; }
  libre() { if (this.acc && this.acc.prep && this.acc.ev.some(e => !e.ok) && this.st === 'accion' && !this.acc.suelta) prepCortada(this); this.st = 'libre'; this.acc = null; }
  mira0(p) { const d = va.subVectors(p, this.pos); d.y = 0; return Math.abs(angDif(this.cara, Math.atan2(d.x, d.z))) < 1.75; }
  parada(at) {   /* g142 · parada perfecta: sin daño, la atacante queda aturdida y tú ganas un contraataque */
    this.contra = 1.4; this.sup = Math.min(100, this.sup + 15); this.flash = .6; gesto(this, 'parada', { golpe: .05, dur: .3 }); this.gE = Math.min(100, (this.gE ?? 100) + 25);
    numero(this.pecho().add(V3(0, .9, 0)), '¡PARADA!', 'cu'); VFX.parada(this.pecho().addScaledVector(frente(this), .5)); congela(.13); sacude(.35);
    if (at && vivo(at) && dist(this, at) < 3.4) { cortaPrep(at); at.acc = null; const d1 = at.anim('Hit_Head', { una: 1, vel: 1, fade: .05 }); at.hacer({ st: 'golpe', dur: Math.max(d1, .9) }); at.emp.addScaledVector(va.subVectors(at.pos, this.pos).setY(0).normalize(), 5); at.flash = .5; }
  }
  guardia(dt, rival) {   /* g142 · guardia: aguanta 75 % del golpe de frente, gasta energía, si se vacía se rompe */
    this.gE = this.gE ?? 100;
    if (SEG[this.def.kit]) { const S = SEG[this.def.kit]; if (this.botCarga > 0) { this.botCarga -= dt; this.bloq = this.botCarga > 0; }
      if (S.carga) { if (this.bloq && !this.bq0) usarSeg(this, rival); if (this.cargaS > 0) { if (this.bloq && vivo(this) && (this.st === 'libre' || this.st === 'accion')) { this.cargaS = Math.min(S.max, this.cargaS + dt); S.tick(this, dt, this.cargaS / S.max); } else { const k = this.cargaS / S.max; this.cargaS = 0; if (vivo(this) && this.st !== 'golpe' && this.st !== 'caido') S.suelta(this, rival, k); } } }
      else if (this.bloq && !this.bq0) usarSeg(this, rival); this.bq0 = this.bloq; this.segCd = Math.max(0, (this.segCd || 0) - dt); if (this.esc3d) this.esc3d.visible = false; return; }   /* g159 · cada clase tiene su propio clic derecho; solo el Tanque se cubre */
    if (this.bloq && this.gE > 10 && (this.st === 'libre' || (this.st === 'accion' && this.acc && this.acc.combo && this.acc.t > this.acc.corte))) { this.libre(); this.st = 'guardia'; this.guardT = 0; this.anim('Idle_Shield_Loop', { fade: .07 }); anillo(this.pos, 0xbff4ff, 1.2, .9, .2); }
    if (!this.esc3d) { const e = this.escR = recicla('escudo', () => { const e = VFX.caparazon(); e.g.visible = false; sc.add(e.g); return e; }); this.esc3d = e.g; this.esc3dA = e.a; this.esc3dB = e.b; }
    { const g = this.esc3d, on = this.st === 'guardia'; g.visible = on; if (on) { const f = frente(this), perf = this.guardT < .25; g.position.copy(this.pos).setY(this.y + .78); g.rotation.set(0, Math.atan2(f.x, f.z), 0);   /* g183 · caparazón de placas hacia donde cubre: mismos colores (dorado = parada, rojo = por romperse), sin tapar la pose */
        const c = perf ? 0xffd45c : (this.gE < 30 ? 0xff8a8a : 0x9fe8ff); this.esc3dA.material.color.setHex(c); this.esc3dB.material.color.setHex(c); g.scale.setScalar((perf ? 1.15 : 1) * (1 + Math.sin(T * 10) * .03)); this.esc3dA.material.opacity = .5 + .5 * (this.gE / 100); this.esc3dB.material.opacity = perf ? .3 : .14; } }   /* g146 · escudo visible: dorado = ventana de parada */
    if (this.st === 'guardia') { this.guardT += dt; this.gE -= dt * 20; if (rival && vivo(rival)) this.mirarA(rival, dt * 10);
      if (this.gE <= 0) { this.gE = 0; numero(this.pecho().add(V3(0, .9, 0)), '¡Guardia rota!', 'yo'); const d1 = this.anim('Idle_Shield_Break', { una: 1, vel: 1.1, fade: .05 }); this.hacer({ st: 'golpe', dur: Math.max(d1, 1.1) }); chispas(this.pecho(), 0xbff4ff, 20, 1.1); }
      else if (!this.bloq) this.libre(); }
    else this.gE = Math.min(100, this.gE + dt * 26);
    if (this.contra > 0) { this.contra -= dt; if (Math.random() < dt * 22) particula({ p: this.pos.clone().add(V3(rnd(-.5, .5), rnd(.2, 1.6), rnd(-.5, .5))), v: V3(0, 1.2, 0), c: 0xffd45c, s0: .28, s1: 0, d: .45 }); }
  }
  pisada(k) { polvo(this.pos.clone(), Math.round(3 + 4 * k), .6 + .6 * k); }
  delante(o, rango, ang = 1.3) { const d = va.subVectors(o.pos, this.pos); d.y = 0; const L = d.length(); if (L > rango + .5) return false; return Math.abs(angDif(this.cara, Math.atan2(d.x, d.z))) < ang || L < .9; }
  pechoV() { const p = this.pecho(), A = this.cg && this.cg.arr; if (A) { p.x += A.x * A.k; p.z += A.z * A.k; } return p; }   /* g183 · donde se la VE mientras el gancho la arrastra */
  pecho() { return this.pos.clone().add(V3(0, ALTO * .62 + this.y, 0)); }
  mano() { const h = this.B.R_Hand || this.B.L_Hand; return h ? h.getWorldPosition(V3()) : this.pecho(); }
  translucida(on) { if (!!this._tl === on) return; this._tl = on; for (const m of this.mats) { m.transparent = on; m.opacity = on ? .28 : 1; m.depthWrite = !on; m.needsUpdate = true; } }   /* g157 · Voltereta en Hora final: casi invisible */
  mirarA(o, max = 99) { if (this.aimDir) { this.cara = Math.atan2(this.aimDir.x, this.aimDir.z); return; } const d = va.subVectors(o.pos, this.pos); const ob = Math.atan2(d.x, d.z), df = angDif(this.cara, ob); this.cara += clamp(df, -max, max); }
  recibir(dmg, de, tipo = 'leve', o = {}) {
    if (this.st === 'muerto') return false;
    if (this.inv > 0) { if (this.perfOk && de && tipo !== 'zona') { this.perfOk = 0; this.contra = 1.2; this.sup = Math.min(100, this.sup + 8); numero(this.pecho().add(V3(0, .6, 0)), '¡Esquive perfecto!', 'cu'); congela(.06); particula({ p: this.pecho(), c: 0xffd45c, s0: .2, s1: 2.2, d: .3 }); } else numero(this.pecho(), '¡Esquiva!', 'tx'); return false; }
    if (this.st === 'guardia' && de && de.pos && this.mira0(de.pos) && tipo !== 'zona') {
      if (this.guardT < .25 && !o.bala) { this.parada(de); return false; }
      const d0 = dmg; dmg = Math.max(1, Math.ceil(dmg * .25));
      if ((this.def.kit === 'tanque' || this.def.kit === 'fuerte') && !o.bala && !o.refl && de !== this && vivo(de) && dist(this, de) < 8 && d0 >= 10) { const dv = Math.round(d0 * .5); setTimeout(() => { if (!vivo(de)) return; VFX.estallido(this.pecho().addScaledVector(frente(this), .8), frente(this), C_TAN, 1.5, .7); VFX.rayo(this.pecho(), de.pecho(), 0xffd45c, 1.2, .2); sonido('metal', 1, 0); congela(.07); sacude(.4); numero(this.pecho().add(V3(0, 1.3, 0)), '¡REFLEJO ' + dv + '!', 'combo'); de.recibir(dv, this, 'fuerte', { refl: 1, emp: 5, c: 0xffd45c }); }, 0); }   /* g159 · el Tanque devuelve la mitad de las habilidades que bloquea */ this.gE -= d0 * 1.7; this.hp = Math.max(0, this.hp - dmg); this.hv -= 4; this.emp.addScaledVector(va.subVectors(this.pos, de.pos).setY(0).normalize(), 1.6);
      VFX.sale('chispas', this.pecho().addScaledVector(frente(this), .6), 0xbff4ff, { dir: frente(this).setY(.3), brillo: 2 }); VFX.sale('aroV', this.pecho().addScaledVector(frente(this), .6), 0xbff4ff, { esc: .5 }); VFX.losas(this.pos, { tipo: 'abanico', dir: frente(this).negate(), r: .9, ang: .8, alto: .16, vida: .5, cal: .5 }); numero(this.pecho().add(V3(0, .5, 0)), '⛨ Bloqueo −' + dmg, 'tx'); gesto(this, 'bloqueo', { golpe: .05, dur: .34 }); if (de) de.sup = Math.min(100, de.sup + dmg * .5);
      if (this.hp <= 0) this.morir(de); return true; }
    if (de && de.contra > 0) { dmg = Math.round(dmg * 1.6); o.cr = 1; de.contra = 0; de.mun = Math.min(KITS[de.def.kit].mun || 3, de.mun + 1); numero(this.pecho().add(V3(0, 1.1, 0)), '¡CONTRA!', 'cr'); congela(.08); }
    if (de && de.pos && tipo !== 'zona' && !o.bala && !o.refl && de !== this && dist(this, de) < 4.5 && !this.mira0(de.pos)) { const fr = frente(this), v = va.subVectors(de.pos, this.pos).setY(0).normalize(); if (fr.dot(v) < -.35) { const x = de.def.kit === 'agil' ? 1.35 : 1.2; dmg = Math.round(dmg * x); numero(this.pecho().add(V3(0, 1.85, 0)), 'ESPALDA ×' + String(x).replace('.', ','), 'combo2'); } }   /* g160 · golpe por la espalda, como en Lost Ark */
    if (de && de.buf && de.buf.furia > 0) dmg = Math.round(dmg * 1.3);
    if (de && de.buf && de.buf.hora > 0) dmg = Math.round(dmg * 1.35);   /* g157 · Hora final de la Tiradora */
    if (de && de.buf && de.buf.bendi > 0) dmg = Math.round(dmg * 1.2);   /* g159 · Bendición de la Sanadora */
    if (de && de.def && de.def.kit === 'tiradora' && tipo !== 'zona') { de.plataN = de.plataObj === this && de.plataT > 0 ? (de.plataN || 0) + 1 : 1; de.plataObj = this; de.plataT = 3;   /* pasiva Virotes de plata */
      if (de.plataN >= 3) { de.plataN = 0; dmg += 12; numero(this.pecho().add(V3(0, 1.5, 0)), 'FILO +12', 'cr'); VFX.filo(this.pecho(), frente(de), C_TIR2, 2, .24, 1.2); VFX.sale('chispasArr', this.pecho(), C_TIR2, { esc: 1, brillo: 2.2 }); VFX.luz(this.pecho(), C_TIR2, 6, .2); } }
    if (de && de.buf && de.buf.gigante > 0) dmg = Math.round(dmg * 1.35); if (de && de.buf && de.buf.chico > 0) dmg = Math.max(1, Math.round(dmg * .65));
    if (de && de.dmgMul) dmg = Math.max(1, Math.round(dmg * de.dmgMul));
    if (this.buf.cabezona > 0) dmg = Math.round(dmg * 1.25);
    if (de && de.aug && de.aug.furia) dmg = Math.round(dmg * 1.15);
    if (this.protT > 0) dmg = Math.max(1, Math.round(dmg * .6));   /* Despertar del Tanque: los primeros 6 s, con reloj propio */
    if (this.escudo > 0) { const s = Math.min(this.escudo, dmg); this.escudo -= s; dmg -= s; if (s) numero(this.pecho().add(V3(0, .3, 0)), '◈ ' + Math.round(s), 'tx'); if (dmg <= 0) { this.flash = .5; chispas(this.pecho(), 0xfff2a0, 8, .7); return true; } }
    if (de && de.aug && de.aug.cadena && !o.cad && Math.random() < .3) { o.cad = 1; dmg += 7; VFX.rayo(de.pecho(), this.pecho(), 0xc9e8ff, .7, .2); VFX.sale('chispas', this.pecho(), 0xc9e8ff, { dir: V3(0, 1, 0) }); }
    if (de && de.aug && de.aug.vamp && vivo(de)) de.hp = Math.min(de.hpMax, de.hp + dmg * .12);
    if (de && de.def && de.def.kit === 'domadora' && o.fuegoE && this.congT > 0) { dmg = Math.round(dmg * 1.5); this.congT = .01; o.cr = 1; numero(this.pecho().add(V3(0, 1.7, 0)), '¡DERRETIR!', 'combo'); numero(this.pecho().add(V3(0, 1.25, 0)), '×1,5', 'combo2'); sonido('hielo', 1); sonido('explosion', .7); VFX.sale('humo', this.pecho(), 0xdff6ff, { esc: .8, alfa: .6, brillo: 1.2 }); eslabon(de, this); }   /* g158 · Afinidad */
    { const ct = ctrl(this); if (de && de.remate && de.remate.t > 0 && ct && tipo !== 'zona') { dmg = Math.round(dmg * (de.remate.x + (de.aug && de.aug.maestra ? .3 : 0))); o.cr = 1; if (!de.remate.ya) { de.remate.ya = 1; remate(this, de, ct, de.remate.n); } } }   /* g154 · remate */
    { const AG = MOTOR.reglas.aguante; this.ag = (this.ag || 0) + (tipo === 'leve' ? AG.leve : tipo === 'fuerte' ? AG.fuerte : tipo === 'zona' ? 4 : AG.aturdir) * (o.aturde ? 1.2 : 1); this.agT = 0;   /* g151 · aguante: lleno = quebrada */
      if (this.ag >= AG.max && !(this.tenaz > 0) && !(this.congT > 0) && this.hp - dmg > 0) { this.ag = 0; setTimeout(() => { if (vivo(this) && !(this.congT > 0)) { aturdir(this, AG.quiebre, de); numero(this.pecho().add(V3(0, 1.5, 0)), '¡QUEBRADA!', 'cr'); VFX.capas(this.pecho(), 0xffb347, .8, { onda: false }); } }, 0); } }
    MOTOR.ev('daño', { de: de ? de.def.n : 'arena', a: this.def.n, dmg, clase: tipo });
    if (this.jugador && (tipo !== 'leve' || dmg >= 12)) golpePantalla(clamp(dmg / 22, .35, 1)); if (de && de.jugador && (o.cr || dmg >= 18)) congela(.035);   /* g152 */
    this.tHit = 0; this.hp = Math.max(0, this.hp - dmg); this.flash = de && de !== this && de.def && POSTURA[de.def.kit] ? .55 : 1; cargaIden(de, dmg * .9); cargaIden(this, dmg * .35); if (de && de.buf && de.buf.vampiro > 0 && vivo(de)) { de.hp = Math.min(de.hpMax, de.hp + dmg * .35); particula({ p: de.pecho(), c: 0xff3a5a, s0: .4, s1: 0, d: .4 }); } this.hv -= tipo === 'leve' ? 9 : 16; this.sqv += tipo === 'derriba' ? 9 : 5;
    numero(this.pecho().add(V3(0, .5, 0)), '−' + dmg, (o.cr ? 'cr ' : dmg >= 18 ? 'g ' : 'n ') + (this.jugador ? 'yo' : ''));   /* g158 · chico/blanco, grande, crítico */
    if (de && (de.jugador || this.jugador) && tipo !== 'zona') sonido(o.cr || tipo === 'derriba' || tipo === 'fuerte' ? 'golpe_fuerte' : 'golpe', o.cr ? 1 : .55);
    if (de && de.jugador) { JUEGO.cmb = (JUEGO.cmbT > 0 ? JUEGO.cmb : 0) + 1; JUEGO.cmbT = 1.6; if (JUEGO.cmb >= 2) { const c = $('combo'); c.innerHTML = `<b>${JUEGO.cmb}</b><small>golpes</small>`; c.className = 'combo on' + (JUEGO.cmb >= 6 ? ' fuego' : ''); void c.offsetWidth; c.classList.add('pop'); } }   /* g142 · contador de golpes seguidos */
    if (this.jugador && JUEGO.cmb) { JUEGO.cmb = 0; JUEGO.cmbT = 0; $('combo').className = 'combo'; }
    const roca = de && de !== this && de.def && POSTURA[de.def.kit] && tipo !== 'zona'; if (!roca) chispas(this.pecho(), o.c || 0xfff2b0, tipo === 'leve' ? 4 : 8, tipo === 'leve' ? .9 : 1.3);
    this.sup = Math.min(100, this.sup + dmg * .55); if (de) de.sup = Math.min(100, de.sup + dmg * .95);
    const dir = va.subVectors(this.pos, de ? de.pos : this.pos); dir.y = 0; if (dir.lengthSq() < .001) dir.set(0, 0, 1); dir.normalize();
    if (roca) { const f = tipo !== 'leve' || !!o.cr, q = this.pechoV().addScaledVector(dir, -.3), d2 = dir.clone().setY(f ? .3 : .12), mz = f && furia(de) && de.cg && de.cg.G && de.cg.G.n === 'martillo';   /* el martillo despierto se lee en el cuerpo aplastado: el fogonazo va del lado de la rival, no encima del Tanque */ VFX.estallido(q, d2, C_TAN, f ? 1.25 : .8, f ? .75 : .55); VFX.sale('chispas', mz ? q.clone().addScaledVector(dir, 1) : q, C_TAN, { dir: d2, esc: f ? 1.1 : .8, brillo: 1.8 }); VFX.luz(q, C_TAN, f ? 5 : 3, .16); if (f && !furia(de)) VFX.sale('polvo', V3(this.pos.x, .1, this.pos.z), 0x9a8a78, { arriba: 1, alfa: .45, brillo: 1 }); }
    else VFX.impacto(this.pecho().addScaledVector(dir, -.25), dir.clone().setY(.35), o.c || 0xfff2b0, tipo !== 'leve' || !!o.cr);   /* g143 · chispas estiradas, destello y onda con textura */
    if (!inamovible(this)) this.emp.addScaledVector(dir, o.emp ?? (tipo === 'leve' ? 2 : tipo === 'fuerte' ? 6 : 9));
    { const fz = Math.sin(this.cara) * dir.x + Math.cos(this.cara) * dir.z, fx = Math.cos(this.cara) * dir.x - Math.sin(this.cara) * dir.z, k = tipo === 'leve' ? 2.2 : 4;   /* g141 · se echa hacia el lado contrario al golpe */
      this.lean.vp += fz * k; this.lean.vr -= fx * k; }
    { const TA = POSTURA[this.def.kit], TD = de && de !== this && de.def && POSTURA[de.def.kit]; if ((TA || TD) && tipo !== 'zona') acusa(this, dir, (tipo === 'leve' ? .75 : 1.25) * (TA ? .6 : 1)); }   /* g183 */
    if (de && de.vel) de.vel.multiplyScalar(.3);   /* quien pega frena al conectar: se siente el impacto */
    if (this.hp <= 0) { this.morir(de); return true; }
    if (inamovible(this) && !imparable(this) && tipo !== 'leve') { numero(this.pecho().add(V3(0, 1.2, 0)), 'INAMOVIBLE', 'tx'); return true; }
    if (imparable(this) && tipo !== 'leve') { numero(this.pecho().add(V3(0, 1.2, 0)), 'IMPARABLE', 'tx'); VFX.sale('aroV', this.pecho(), 0xffd45c, { esc: 1 }); return true; }   /* g159 · el Tanque no se interrumpe mientras lanza */
    if (this.enAire) { this.vy = Math.max(this.vy, tipo === 'leve' ? 4.5 : 7); return true; }   /* malabares: pegarle en el aire la vuelve a subir */
    if (tipo === 'derriba') { eslabon(de, this); cortaPrep(this); this.st = 'caido'; this.acc = null; const d1 = this.anim('Hit_Knockback', { una: 1, vel: 1.25, fade: .08 }); this.hacer({ st: 'caido', dur: d1 * .8 + .9, ev: [[d1 * .8, () => this.anim('LayToIdle', { una: 1, vel: 1.6, desde: .35 })]], fin: () => { this.inv = .4; } }); }
    else if (tipo === 'fuerte') { const d1 = this.anim(Math.random() < .5 ? 'Hit_Chest' : 'Hit_Head', { una: 1, vel: 1.2, fade: .06 }); this.hacer({ st: 'golpe', dur: tipo === 'fuerte' ? Math.max(d1, o.aturde || .45) : d1 * .8 }); }
    return true;
  }
  morir(de) { this.st = 'muerto'; this.acc = null; this.anim('Death01', { una: 1, vel: 1.1, fade: .1 }); congela(.2); sacude(.9); JUEGO.ko = { t: 1.6, f: this }; cartel('¡K.O.!'); VFX.sale('aro', this.pos.clone().setY(.06), 0xfff2b0, { esc: 3.4 }); VFX.sale('destello', this.pecho(), 0xffffff, { esc: 2.2 }); VFX.sale('chispas', this.pecho(), 0xfff2b0, { esc: 1.6, dir: V3(0, 1, 0) }); VFX.sale('runa', this.pecho(), 0xffd45c, { esc: 1.2 }); fin(this); }   /* g141 · el golpe final en cámara lenta */
  actualizar(dt, rival) {
    this.gcd = Math.max(0, (this.gcd || 0) - dt); this.tenaz = Math.max(0, (this.tenaz || 0) - dt); if (this.plataT > 0) this.plataT -= dt; if (this.buf.halcon > 0 && this.def.kit === 'tiradora') this.mun = Math.max(this.mun, KITS.tiradora.mun); if (this.oculta > 0) { this.oculta -= dt; } this.translucida(this.oculta > 0); if (this.remate) this.remate.t -= dt; if (this.cadenaT > 0) { this.cadenaT -= dt; if (this.cadenaT <= 0) this.cadena = 0; } if (this.estelar > 0) { this.estelar -= dt; if (this.estelar <= 0) { this.estelar = 0; this.cadena = 0; } } if (this.congT > 0) { this.congT -= dt; this.vel.set(0, 0, 0); if (this.congT <= 0) { VFX.sale('chispas', this.pecho(), 0x9fe8ff, { esc: 1, brillo: 2.4 }); VFX.sale('brillo', this.pecho(), 0xdff6ff, { esc: 1 }); VFX.escombros(this.pos, 4, .6, .5); } } this.agT = (this.agT || 0) + dt; if (this.agT > MOTOR.reglas.aguante.espera) this.ag = Math.max(0, (this.ag || 0) - MOTOR.reglas.aguante.decae * dt);
    for (const k in this.cds) this.cds[k] = Math.max(0, this.cds[k] - dt * (this.buf && this.buf.frenesi > 0 && k[0] === 'h' ? 3 : 1) * (this.aug && this.aug.cdr && k[0] === 'h' ? 1.25 : 1));
    { const K = KITS[this.def.kit], mx = K.mun || 3; if (this.mun < mx) { this.munT += dt; if (this.munT >= (K.rec || 1)) { this.munT = 0; this.mun++; } } else this.munT = 0; }   /* munición estilo Brawl: los golpes gastan cargas que se recargan */
    for (const c of this.cartas) c.cd = Math.max(0, c.cd - dt);
    { const meta = this.buf.gigante > 0 ? 1.6 : this.buf.chico > 0 ? .55 : 1; this.esc += (meta - this.esc) * Math.min(1, dt * 6); this.root.scale.setScalar(this.esc); } this.inv = Math.max(0, this.inv - dt); this.comboT = Math.max(0, this.comboT - dt);
    /* acción en curso */
    if (this.acc) { const a = this.acc; a.t += dt; for (const e of a.ev) if (!e.ok && a.t >= e.t) { e.ok = 1; e.f(); }
      if (a.mov) { const m = a.mov(a.t); if (m) this.pos.addScaledVector(m, dt); }
      if (a.t >= a.dur) { const f = a.fin; this.libre(); if (f) f(); } }
    if (this.dashT > 0) { this.dashT -= dt; this.estelaD.agrega(this.pos.clone().setY(.3), this.pos.clone().setY(1.3)); }
    this.guardia(dt, rival); auraIden(this, dt); estados(this, dt); if (this.idenT > 0) { if (this.def.kit === 'maga') this.mun = KITS.maga.mun; if (this.def.kit === 'sanadora') this.hp = Math.min(this.hpMax, this.hp + 4 * dt); } this.tHit = (this.tHit || 0) + dt; { const P = PAS[this.def.kit]; if (P && P.t) P.t(this, dt); }
    /* empuje, que se va frenando */
    this.pos.addScaledVector(this.emp, dt); this.emp.multiplyScalar(Math.pow(.0015, dt));
    /* mover */
    const q = this.st === 'libre' ? this.quiere : this.st === 'guardia' && this.quiere ? this.quiere.clone().multiplyScalar(.38) : null, vmax = this.def.vel * (this.aug && this.aug.pies ? 1.15 : 1) * (this.buf.veloz > 0 ? 1.3 : 1) * (this.buf.turbo > 0 ? 1.45 : 1) * (this.buf.lento > 0 ? .55 : 1) * (this.buf.chico > 0 ? .85 : 1) * (this.buf.gigante > 0 ? .9 : 1); for (const k in this.buf) this.buf[k] = Math.max(0, this.buf[k] - dt); if (this.escT > 0) { this.escT -= dt; if (this.escT <= 0) this.escudo = 0; }
    if (this.buf.gigante > 0 && Math.random() < dt * 8) particula({ p: this.pecho().add(V3(rnd(-.6, .6), rnd(-.4, .8), rnd(-.6, .6))), c: 0xffd45c, s0: .3, s1: 0, d: .5 });
    if (this.buf.furia > 0 && Math.random() < dt * 14) particula({ p: this.pecho().add(V3(rnd(-.4, .4), rnd(-.5, .4), rnd(-.4, .4))), v: V3(0, 1.5, 0), c: 0xff7a5c, s0: .22, s1: 0, d: .45 });
    if (this.buf.veloz > 0 && Math.random() < dt * 14) particula({ p: this.pos.clone().add(V3(rnd(-.3, .3), .2, rnd(-.3, .3))), c: 0x7fd8ff, s0: .3, s1: 0, d: .35 });
    const objetivo = q && q.lengthSq() > .02 ? q.clone().multiplyScalar(Math.min(1, q.length()) * vmax) : V3();
    /* g141 · peso: frenar en seco patina un poco y se echa atrás; un giro brusco corriendo pivota con un pisotón */
    { const spA = this.vel.length(); this.frena = Math.max(0, (this.frena || 0) - dt); this.pivota = Math.max(0, (this.pivota || 0) - dt);
      if (this.st === 'libre' && spA > vmax * .7 && !objetivo.lengthSq() && !this.frena) { this.frena = .28; this.lean.vp -= 2.6; this.sqv += 4; this.pisada(.6); }
      if (this.st === 'libre' && spA > vmax * .6 && objetivo.lengthSq() && this.vel.dot(objetivo) < -.35 * spA * objetivo.length() && !this.pivota) { this.pivota = .3; this.vel.multiplyScalar(.25); this.sqv += 6; this.lean.vr += this.giro > 0 ? -3 : 3; this.pisada(1); } }
    this.vel.lerp(objetivo, 1 - Math.exp(-dt * (objetivo.lengthSq() ? (this.pivota > 0 ? 7 : 11) : this.frena > 0 ? 5.5 : 9)));
    if (this.st !== 'libre' && this.st !== 'guardia') this.vel.multiplyScalar(Math.pow(.001, dt));
    this.pos.addScaledVector(this.vel, dt);
    /* mirar: hacia donde va, o hacia la rival si está quieta cerca */
    const caraAnt = this.cara, sp = this.vel.length();
    if (this.st === 'libre' && this.apuntaT > 0) { this.apuntaT -= dt; this.cara += angDif(this.cara, this.apunta) * Math.min(1, dt * 30); }   /* g153 · al disparar gira al toque hacia lo apuntado, aunque camine */
    else if (this.st === 'libre' && this.jugador && sp <= .6 && haciaRaton(this)) { const d = haciaRaton(this); this.cara += angDif(this.cara, Math.atan2(d.x, d.z)) * Math.min(1, dt * 8); }   /* quieta en PC: mira al puntero */
    else if (this.st === 'libre') { if (sp > .6 || (this.pivota > 0 && objetivo.lengthSq())) { const dv = this.pivota > 0 && objetivo.lengthSq() ? objetivo : this.vel, ob = Math.atan2(dv.x, dv.z), df = angDif(this.cara, ob); this.cara += df * Math.min(1, dt * (this.pivota > 0 ? 22 : 14)); } else if (rival && rival.st !== 'muerto') this.mirarA(rival, dt * 6); }
    this.giro = angDif(caraAnt, this.cara) / Math.max(dt, 1e-4);
    /* animación de base según el estado */
    if (this.st === 'libre') { const n = sp > 4.6 && !(this.av < .5 && POSTURA[this.def.kit]) ? this.def.corre : sp > 2.3 ? 'Jog_Fwd_Loop' : sp > .45 ? 'Walk_Loop' : this.def.quieto; this.anim(n, { fade: n === 'Walk_Loop' || this.anA === 'Walk_Loop' ? .14 : .2 }); this.anA = n;
      if (this.cur && n !== this.def.quieto) this.cur.setEffectiveTimeScale(clamp(sp / (n === 'Jog_Fwd_Loop' ? 3.6 : n === 'Walk_Loop' ? 1.5 : 5.6), .6, 1.4)); }   /* g141 · caminar cuando va despacio (joystick a medias) */   /* el paso acompaña la velocidad: los pies no patinan */
    /* límites: la arena, las rocas y la otra */
    const L = Math.hypot(this.pos.x, this.pos.z); if (L > ARENA) { this.pos.x *= ARENA / L; this.pos.z *= ARENA / L; }
    for (const r of ROCAS) { const dx = this.pos.x - r.x, dz = this.pos.z - r.z, d = Math.hypot(dx, dz), m = r.r + .45; if (d < m && d > 1e-4) { this.pos.x = r.x + dx / d * m; this.pos.z = r.z + dz / d * m; } }
    if (rival && rival.st !== 'muerto' && this.st !== 'salta' && rival.st !== 'salta') { const dx = this.pos.x - rival.pos.x, dz = this.pos.z - rival.pos.z, d = Math.hypot(dx, dz); if (d < 1 && d > 1e-4) { const e = (1 - d) / 2; this.pos.x += dx / d * e; this.pos.z += dz / d * e; } }
    if (this.enAire) { this.vy -= 24 * dt; this.y += this.vy * dt; if (this.y <= 0 && this.vy < 0) { this.y = 0; this.vy = 0; this.enAire = 0; this.sqv += 12; sacude(.35); VFX.polvo(this.pos, 1.3); VFX.sale('tierra', this.pos.clone().setY(.05), 0x8a7458, { arriba: 1, brillo: 1, esc: .8 }); VFX.escombros(this.pos, 4, .7, .7);   /* g173 · cae sobre tierra: antes salía un remolino blanco */
     
        if (this.st !== 'muerto') { const d2 = this.anim('LayToIdle', { una: 1, vel: 1.6, desde: .3, fade: .1 }); this.hacer({ st: 'caido', dur: Math.max(.5, d2 * .55) }); } } }
    this.root.position.y = this.y; if (POSTURA[this.def.kit]) orienta(this, rival, dt, sp); else this.caraV = this.cara; this.root.rotation.y = this.caraV;
    /* cuerpo en vivo encima de la captura */
    if (this.cg) huesos(this, 1); this.mx.update((this.congT || 0) > 0 ? 0 : dt); if (this.cg) huesos(this, 0);   /* congelada: la pose queda quieta */
    if (this.B.Head) { const m = this.buf.cabezona > 0 ? 2.2 : 1; this.cabS = (this.cabS || 1) + (m - (this.cabS || 1)) * Math.min(1, dt * 8); this.B.Head.scale.setScalar(this.cabS); }   /* g144 · carta Cabezona */
    if (this.hielo > 0) { this.hielo -= dt; if (Math.random() < dt * 20) particula({ p: this.pos.clone().add(V3(rnd(-.5, .5), rnd(.2, 1.6), rnd(-.5, .5))), c: 0xbff4ff, s0: .3, s1: 0, d: .5 }); }
    const L0 = this.lean, acel = (sp - this.velAnt) / Math.max(dt, 1e-4); this.velAnt = sp;
    const tq0 = POSTURA[this.def.kit], tr = clamp(-this.giro * (tq0 ? .03 : .045), -.3, .3) * Math.min(1, sp / 3) - (tq0 ? this.lat * .1 * Math.min(1, sp / 4) : 0), tp = clamp((sp / vmax * .1 + acel * .012) * (tq0 ? this.av : 1), -.12, .22);
    L0.vr += ((tr - L0.r) * 90 - L0.vr * 14) * dt; L0.r += L0.vr * dt; L0.vp += ((tp - L0.p) * 70 - L0.vp * 12) * dt; L0.p += L0.vp * dt;
    this.body.rotation.set(L0.p, 0, L0.r);
    this.hv += (-this.hs * 160 - this.hv * 13) * dt; this.hs += this.hv * dt;
    this.sqv += (-this.sq * 200 - this.sqv * 11) * dt; this.sq += this.sqv * dt * .02;
    const sq = clamp(this.sq, -.12, .16); this.body.scale.set(1 + sq * .45, 1 - sq, 1 + sq * .45);
    this.root.updateMatrixWorld(true);
    const izq = V3(Math.cos(this.caraV), 0, -Math.sin(this.caraV)), up = V3(0, 1, 0);
    giraHueso(this.B.Spine02, izq, this.hs * .06); giraHueso(this.B.NeckTwist01, izq, this.hs * .04);
    if (rival && rival.st !== 'muerto' && this.st !== 'caido' && this.st !== 'muerto') {   /* torso y cabeza miran a la rival */
      const d = va.subVectors(rival.pos, this.pos), ap = this.apuntaT > 0, quieto = ap || (tq0 && this.enLid) ? 1 : this.st === 'libre' ? clamp(1 - sp / 1.5, 0, 1) : 1; const ob = clamp(angDif(this.caraV, ap ? this.apunta : Math.atan2(d.x, d.z)), ap ? -1.5 : -.9, ap ? 1.5 : .9) * quieto;   /* g142 · al disparar caminando, el torso gira hacia el tiro */ this.mira += (ob - this.mira) * Math.min(1, dt * (this.apuntaT > 0 ? 18 : 6));
      giraHueso(this.B.Waist, up, this.mira * .3); giraHueso(this.B.Spine02, up, this.mira * .3); if (this.retro > 0) { this.retro -= dt; giraHueso(this.B.Spine02, izq, -this.retro * 1.6); } giraHueso(this.B.Head, up, this.mira * .3); }
    if (POSTURA[this.def.kit]) cuerpoIni(this); cuerpoTick(this, dt); if (this.espL) { CIZ = this.cg && this.cg.ap ? 1 : 0; espadonLava(this, dt); CIZ = 0; }
    this.flash = Math.max(0, this.flash - dt * 7); const fe = this.flash * this.flash;
    { const A = this.acc, inm = A && A.inm && this.st === 'accion', pr = A && A.prep && this.st === 'accion', pu = .5 + .5 * Math.sin(T * 22);   /* g160 · dorado = súper armadura, color de la clase = preparando */
      let cr = inm ? .32 + .18 * pu : pr ? this.cPrep.r * (.2 + .25 * pu) : 0, cg = inm ? .24 + .12 * pu : pr ? this.cPrep.g * (.2 + .25 * pu) : 0, cb = inm ? .04 : pr ? this.cPrep.b * (.2 + .25 * pu) : 0;
      const tq = POSTURA[this.def.kit], br = tq ? 3.2 : 1; if (tq && this.idenT > 0 && vivo(this)) { const av = this.idenT < 3, k = Math.max(Math.min(1, this.protT) * (.75 + .25 * Math.sin(T * 7)), av ? .6 * Math.max(0, Math.sin(this.idenT * 9.42)) * (.4 + this.idenT / 5) : .34 + .06 * Math.sin(T * 3));   /* al rojo vivo mientras dura la protección; después tibio; los últimos 3 s se apaga latiendo */ cr = Math.max(cr, .62 * k); cg = Math.max(cg, .15 * k); } for (const m of this.mats) { m.emissiveIntensity = br; m.emissive.setRGB(Math.max(fe * .5, cr), Math.max(fe * .4, cg), Math.max(fe * .3, cb)); } }
    /* pasos: un soplido de polvo cada vez que un pie toca el piso */
    if (sp > 2) for (const n of ['L_Foot', 'R_Foot']) { const f = this.B[n]; if (!f) continue; const y0 = f.getWorldPosition(va).y - this.root.position.y, k = '_p' + n, arriba = y0 > .16;
      if (this[k] && !arriba) polvo(va.clone().setY(.05), 2, .45); this[k] = arriba; }
    /* estela de la mano que pega */
    const E = this.acc && this.acc.estela; if (E && !(this.espL && furia(this)) && this.acc.t >= E[0] && this.acc.t <= E[1]) { const h = this.B[E[2]], fa = this.B[E[2].replace('Hand', 'Forearm')];
      if (h) { const p = h.getWorldPosition(V3()), b = fa ? fa.getWorldPosition(V3()) : this.pecho(), dir = p.clone().sub(b).normalize(), largo = this.def.kit === 'agil' ? 1.05 : .4;   /* g143 · estela de cinta: la espada deja un arco */
        if (!this.cinta) this.cinta = recicla('cinta', () => new VFX.Cinta(E[3], 16, .17)); if (this.cintaA !== this.acc) { this.cintaA = this.acc; this.cinta.pts.length = 0; } this.cinta.color(E[3]); if (POSTURA[this.def.kit]) { const q = this._pu || (this._pu = p.clone()), n = p.clone().sub(q); q.copy(p); if (n.lengthSq() > 1e-5 && n.lengthSq() < 1) { n.cross(_s.copy(cam.position).sub(p)).setLength(.17); p.addScaledVector(dir, .1); this.cinta.agrega(p.clone().sub(n), p.clone().add(n)); } }   /* g183 · la estela sale del puño, del ancho del puño */
        else this.cinta.agrega(p.clone().addScaledVector(dir, largo * (this.def.kit === 'agil' ? .86 : .15)), p.clone().addScaledVector(dir, largo)); } } else this._pu = null;
  }
  hud() {
    const v = this.pechoV().setY(0).add(V3(0, (ALTO * (this.def.alto || 1) + .45) * this.esc + this.y, 0)).project(cam), t = this.tag, H = this._h || (this._h = { i: t.querySelector('i'), u: t.querySelector('u'), s: [...t.querySelectorAll('s')], mu: t.querySelector('.mu'), cs: t.querySelector('.cs'), k: {} }), K = H.k;
    const x = Math.round((v.x + 1) / 2 * W.w), y = Math.round((1 - v.y) / 2 * W.h), tr = `translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;
    const pon = (c, val, fn) => { if (K[c] !== val) { K[c] = val; fn(val); } };   /* g140 · tocar la página solo cuando algo cambia: el iPhone lo agradece */
    pon('tr', tr, s => t.style.transform = s); pon('op', this.st === 'muerto' ? .35 : 1, s => t.style.opacity = s);
    pon('hp', (this.hp / this.hpMax * 100).toFixed(1) + '%', p => { H.i.style.width = p; H.u.style.width = p; });
    pon('sp', Math.floor(this.sup / 20), n => H.s.forEach((s, i) => s.classList.toggle('on', i < n)));
    const mx = KITS[this.def.kit].mun || 3; pon('mx', mx, m => { H.mu.innerHTML = '<em></em>'.repeat(m); H.em = [...H.mu.children]; });
    pon('mu', this.mun * 10 + Math.round(this.munT / (KITS[this.def.kit].rec || 1) * 8), () => H.em.forEach((e, i) => e.style.setProperty('--f', i < this.mun ? 1 : i === this.mun ? (this.munT / (KITS[this.def.kit].rec || 1)).toFixed(2) : 0)));
    { const ge = this.gE ?? 100; pon('ge', ge > 99.5 && this.st !== 'guardia' ? -1 : Math.round(ge), v => { const g = H.ge || (H.ge = t.querySelector('.ge')); g.classList.toggle('on', v >= 0); g.firstChild.style.width = Math.max(0, v) + '%'; g.classList.toggle('baja', v >= 0 && v < 30); }); }
    { const ag = Math.round(this.ag || 0); pon('ag', ag, v => { const g = H.agb || (H.agb = t.querySelector('.agb')); g.classList.toggle('on', v > 0); g.firstChild.style.width = v + '%'; }); }
    pon('cs', this.cartas.map(c => c.k).join(), () => { H.cs.innerHTML = this.jugador ? '' : this.cartas.map(c => `<i style="--rc:${RAR[CARTAS[c.k].r].c}">${CARTAS[c.k].i}</i>`).join(''); });
  }
}

/* ---------- kits: cada clase pelea distinto ---------- */
const frente = y => V3(Math.sin(y.cara), 0, Math.cos(y.cara));
const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
const vivo = r => r && r.st !== 'muerto';
/* golpe cuerpo a cuerpo genérico: anima, se acerca si está a tiro, estela en la mano y golpe en el cuadro justo */
function golpe(y, r, P) {   /* P = {n, vel, hit, dmg, tipo, emp, corte, avance, rango, mano, c} */
  const hr = y.jugador && !y.aimDir ? haciaRaton(y) : null; if (hr) y.cara = Math.atan2(hr.x, hr.z);   /* g153 · PC: el golpe sale hacia el puntero */
  else if (vivo(r) && dist(y, r) < (y.jugador ? 3 : 4.2)) { const d0 = va.subVectors(r.pos, y.pos); if (!y.jugador || y.aimDir || !PC || Math.abs(angDif(y.cara, Math.atan2(d0.x, d0.z))) < .7) y.mirarA(r); }   /* celular: toque = se vuelve hacia la rival cercana */
  const D = y.anim(P.n, { una: 1, vel: P.vel, fade: .07, desde: P.desde || 0 }), dur = D * (P.corte || .72), th = D * (P.hit - (P.desde || 0)), f = frente(y);
  const dr = vivo(r) ? dist(y, r) : 9, lun = dr < 3.2 ? clamp((dr - 1.15) / Math.max(th, .05), (P.avance || 1) * 3.2, 11) : (P.avance || 1) * 3.2;
  y.hacer({ combo: 1, corte: th, dur, estela: [th * .35, th + .08, P.mano || 'R_Hand', P.c || y.def.c], mov: t => t < th ? f.clone().multiplyScalar(lun) : null,
    ev: [[th, () => { if (P.fx) P.fx(); if (!P.g) VFX[y.def.kit === 'agil' ? 'filo' : 'corte2'](y.pecho().addScaledVector(frente(y), y.def.kit === 'agil' ? 1.15 : .55).setY(1.05), frente(y), P.c || y.def.c, y.def.kit === 'agil' ? 1.9 : 1.1, .2, P.tipo === 'fuerte' ? 1.4 : 1); if (vivo(r) && y.delante(r, P.rango || 1.7)) { sacudeDir(frente(y), P.tipo === 'fuerte' ? .35 : .15); r.recibir(P.cr ? Math.round(P.dmg * 1.35) : P.dmg, y, P.tipo || 'leve', { emp: P.emp ?? 2.2, aturde: .5, c: P.c || y.def.c, cr: P.cr }); congela(P.tipo === 'fuerte' ? .11 : .055); sacude(P.tipo === 'fuerte' ? .38 : .16); if (P.g && furia(y)) tajoFuria(y, r, P.g, 1); }
      else if (P.g && furia(y)) tajoFuria(y, r, P.g, 0); else polvo(y.pos.clone().addScaledVector(f, 1), 2, .5); }]] });
  if (P.g) gesto(y, P.g, { golpe: th, dur, cola: P.tipo === 'fuerte' ? .6 : .34 });
}
function puedeGolpe(y) { return y.st === 'libre' || (y.st === 'accion' && y.acc && y.acc.combo && y.acc.t > y.acc.corte); }
function rueda(y, q, cd = 1.1) { if (y.jugador && !(y.cds.esq > 0)) sonido('dash', .5);
  if (y.st === 'caido' && !(y.cds.esq > 0) && y.acc && y.acc.t > .3 && vivo(y) && !(y.congT > 0)) { y.acc = null; y.st = 'libre'; cd = 1.8; numero(y.pecho().add(V3(0, 1, 0)), '¡Arriba!', 'cu'); VFX.sale('aroV', y.pos.clone().setY(.3), 0xffffff, { esc: 1 }); MOTOR.ev('levanta', { quien: y.def.n }); }   /* g160 · levantarse rodando, como en Lost Ark */
  if (y.cds.esq > 0 || !(y.st === 'libre' || y.st === 'guardia' || y.st === 'accion')) return; if (y.st === 'accion' && y.acc && !y.acc.prep && (y.acc.t < .06 || (y.acc.ev && y.acc.ev.some(e => !e.ok)))) return;   /* g160 · la preparación sí se puede cancelar (recuperas la mitad) */   /* inicio y activo = compromiso; recuperación = se puede cancelar */ if (y.st !== 'libre') { y.libre(); VFX.sale('destello', y.pecho(), 0xffffff, { esc: .5, brillo: 1.4 }); }   /* g150 · dash que cancela */
  if (y.aug && y.aug.boom) { const p0 = y.pos.clone(); setTimeout(() => { VFX.capas(p0.clone().setY(.6), 0xff8a3c, .9); area(p0, 2.2, y, 12, 'fuerte', 0xff8a3c, { emp: 6 }); }, 90); } if (y.aug && y.aug.pies) cd *= .7; y.cds.esq = cd; y.perfOk = 1; y.inv = .32; if (y.def.kit === 'agil') y.mun = Math.min(KITS.agil.mun, y.mun + 1);
  q = q && q.lengthSq() > .02 ? q.clone().normalize() : frente(y); y.cara = Math.atan2(q.x, q.z);
  const D = y.anim('Roll', { una: 1, vel: 1.75, fade: .05 }); y.inv = .42; polvo(y.pos.clone(), 4, .8); VFX.polvo(y.pos, .9); y.dashT = .32; if (!y.estelaD) { y.estelaD = recicla('estelaD', () => new VFX.Cinta(y.def.c, 12, .22)); y.estelaD.color(y.def.c); }
  y.hacer({ dur: D * .78, mov: t => t < D * .55 ? q.clone().multiplyScalar(9.5) : null }); gesto(y, 'esquiva', { golpe: D * .55, dur: D * .78, cola: .3 }); }
function lanzar(y, r, clip, at, fn, vel = 1.35, cd = 1.05) { if (y.st !== 'libre' || y.cds.atk > 0 || !vivo(r)) return; y.cds.atk = cd; y.mirarA(r);
  const D = y.anim(clip, { una: 1, vel, fade: .08 }); y.hacer({ dur: D * .8, ev: [[D * at, fn]] }); }
function salto(y, r, dmg, col, nombre) {   /* súper de salto: Tanque y Fuerte */
  if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0;
  const tgt = y.aimPt ? y.aimPt.clone() : vivo(r) ? r.pos.clone() : y.pos.clone().addScaledVector(frente(y), 5), d = tgt.clone().sub(y.pos); d.y = 0; if (d.length() > 7) d.setLength(7);
  const de = y.pos.clone(), a = de.clone().add(d), D0 = .32, T = .62; y.anim('Jump_Start', { una: 1, vel: 1.5, fade: .06, desde: .25 });
  y.mirarA({ pos: a }); cartel(nombre); VFX.telegrafo(a, 3.4, D0 + T, col);
  y.hacer({ st: 'salta', dur: D0 + T + .55, ev: [[D0, () => { y.inv = T + .1; y.anim('Jump_Loop', { fade: .12 }); polvo(y.pos.clone(), 8, 1.2); }], [D0 + T, () => {
    y.y = 0; y.pos.copy(a); y.anim('Jump_Land', { una: 1, vel: 1.35, fade: .05 }); y.sqv += 16;
    impactoUlt(a, col, 3.4); polvo(a, 8, 2); VFX.sale('aro', a.clone().setY(.06), col, { esc: 4 }); VFX.sale('tierra', a, 0x8a7458, { arriba: 1, esc: 1.4, brillo: 1 }); VFX.sale('polvo', a.clone().setY(.1), 0xd8d0c0, { arriba: 1, esc: 2, alfa: .6, brillo: 1 }); VFX.quemado(a, 3.2); chispas(a.clone().add(V3(0, .3, 0)), col, 30, 1.4);
    sacude(1.1); congela(.14); if (vivo(r) && r.pos.distanceTo(a) < 3.4) { r.recibir(dmg, y, 'leve', { emp: 4, cr: 1, c: col }); levantar(r, y, 3.2); } }]] });
  y.acc.mov = t => { if (t > D0 && t < D0 + T) { const k = (t - D0) / T; y.pos.lerpVectors(de, a, k); y.y = Math.sin(k * Math.PI) * 2.8; } return null; };
}
const C_TAN = 0xff9a3a;   /* g173 · Tanque: brasa y roca */
/* g183 · la brasa revienta hacia arriba: una llamarada, piedra y luz. Sin aro ni destello */
function erupcion(p, k = 1) { const q = V3(p.x, 0, p.z); VFX.sale('fuego', q.clone().setY(.45 * k), 0xffffff, { esc: .75 * k, brillo: 1.2 }); VFX.estallido(q.clone().setY(.15), V3(0, 1, 0), C_TAN, 1.5 * k, .55); VFX.sale('chispasArr', q.clone().setY(.4), C_TAN, { esc: .9 * k, brillo: 2 }); VFX.escombros(q, Math.round(4 * k), 1, .8); VFX.luz(q.clone().setY(.9), C_TAN, 6 * k, .25); }
function golpeRoca(p, k = 1) { p = V3(p.x, 0, p.z); VFX.losas(p, { r: .62 * k, alto: .3 * k, vida: .8 }); VFX.marca(p, 'grieta', 1.5 * k, 0xff6a1a, 2.2); VFX.sale('tierra', p, 0x8a7458, { arriba: 1, brillo: 1, esc: .7 * k }); VFX.escombros(p, Math.round(4 * k), .8, .7); VFX.esquirlas(p.clone().setY(.4), 'esquirla', 0xff6a1a, 'roca', Math.round(5 * k), .8, .7); }   /* g173 · el piso acusa los golpes fuertes */
const KITS = {
  /* TANQUE: combo de 3 puños, embestida con escudo, salto que aplasta */
  tanque: { cerca: 1, mun: 3, rec: .95, nh: 'Embestida', ihab: '⛨', ns: 'Salto aplastante', atkI: '✊', cdh: 6,
    atk(y, r) { if (!puedeGolpe(y)) return; const i = y.comboT > 0 ? (y.combo + 1) % 3 : 0; y.combo = i; y.comboT = .6;
      golpe(y, r, [{ n: 'Punch_Jab', g: 'jab', c: C_TAN, vel: 1.55, hit: .36, dmg: 9 }, { n: 'Punch_Cross', g: 'cruzado', mano: 'L_Hand', c: C_TAN, vel: 1.55, hit: .4, dmg: 11, avance: 1.2 }, { n: 'Melee_Hook', g: 'martillo', c: C_TAN, fx: () => { if (!furia(y)) golpeRoca(y.pos.clone().addScaledVector(frente(y), 1.3), .8); }, vel: 1.3, hit: .42, dmg: 18, tipo: 'fuerte', emp: 7, corte: .6, avance: 1.6 }][i]); },
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0) return; y.cds.hab = 6; if (vivo(r) && dist(y, r) < 9) y.mirarA(r);
      const D = y.anim('Shield_Dash_RM', { una: 1, vel: 1.25, fade: .08 }), f = frente(y), F = furia(y); let pego = 0; if (!F) VFX.losas(y.pos, { tipo: 'abanico', dir: f.clone().negate(), r: 1.5, ang: .7, alto: .26, vida: .6 });
      y.hacer({ dur: D * .85, mov: t => (t > D * .12 && t < D * .62) ? f.clone().multiplyScalar(11) : null,
        ev: Array.from({ length: 10 }, (_, k) => [D * (.14 + k * .05), () => { if (!F) polvo(y.pos.clone(), 2, .9); if (k % 3 === 0 && !F) { VFX.marca(y.pos, 'grieta', 1, 0xff6a1a, 2); VFX.escombros(y.pos, 2, .7, .6); } if (!pego && vivo(r) && y.delante(r, 1.1, 1.6)) { pego = 1; r.recibir(15, y, 'fuerte', { emp: 9, aturde: .9, c: C_TAN }); gesto(y, 'cornada', { golpe: .04, dur: .34, cola: .4 }); if (F) desgarroChoque(r, f); else { VFX.losas(r.pos, { tipo: 'abanico', dir: f, r: 2.6, ang: .6, alto: .42, vel: 15, vida: .95 }); VFX.marca(r.pos, 'grieta', 1.9, 0xff6a1a, 2.6); VFX.escombros(r.pos, 6, 1.1, .9); VFX.estallido(r.pecho(), f.clone().setY(.9), C_TAN, 1.7, .8); } congela(.12); sacude(.5); } }]) }); gesto(y, 'embestida', { golpe: D * .15, dur: D * .85, cola: .4 }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; espadon(y, r); },   /* g156 · antes: salto(y, r, 34, 0xffd45c, '¡SALTO APLASTANTE!') */
    esq(y, r, q) { rueda(y, q || y.quiere); } },
  /* ÁGIL: tres cortes rapidísimos, tajo que atraviesa, danza de cortes */
  agil: { cerca: 1, mun: 3, rec: .95, nh: 'Tajo veloz', ihab: '➹', ns: 'Danza de cortes', atkI: '⚔', cdh: 4.5,
    atk(y, r) { if (!puedeGolpe(y)) return; const i = y.comboT > 0 ? (y.combo + 1) % 3 : 0; y.combo = i; y.comboT = .55;
      golpe(y, r, [{ n: 'Sword_Regular_A', vel: 1.6, hit: .45, dmg: 6, avance: 1.2 }, { n: 'Sword_Regular_B', vel: 1.6, hit: .45, dmg: 7, avance: 1.2 }, { n: 'Sword_Regular_C', vel: 1.9, hit: .3, dmg: 11, cr: 1, tipo: 'fuerte', emp: 5, corte: .45, avance: 1.6 }][i]); },
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0) return; y.cds.hab = 4.5; if (vivo(r) && dist(y, r) < 9) y.mirarA(r);
      const D = y.anim('Sword_Dash_RM', { una: 1, vel: 1.5, fade: .06 }), f = frente(y); let pego = 0; y.inv = D * .5;
      y.hacer({ dur: D * .8, estela: [0, D * .6, 'R_Hand', y.def.c], mov: t => t < D * .5 ? f.clone().multiplyScalar(14) : null,
        ev: Array.from({ length: 8 }, (_, k) => [D * (.05 + k * .06), () => { if (!pego && vivo(r) && dist(y, r) < 1.4) { pego = 1; r.recibir(14, y, 'fuerte', { emp: 5, aturde: .6, c: y.def.c }); congela(.09); sacude(.35); } }]) }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100 || !vivo(r)) return; y.sup = 0; cartel('¡DANZA DE CORTES!'); y.inv = 2.2;
      const golpeAl = k => () => { if (!vivo(r)) return; const a = r.cara + k * 2.1 + rnd(-.3, .3), p = r.pos.clone().add(V3(Math.sin(a) * 1.3, 0, Math.cos(a) * 1.3));
        particula({ p: y.pecho(), c: y.def.c, s0: 1.6, s1: 0, d: .25 }); y.pos.copy(p); y.mirarA(r); particula({ p: y.pecho(), c: 0xffffff, s0: .2, s1: 2, d: .2 });
        y.anim(k % 2 ? 'Sword_Regular_B' : 'Sword_Regular_A', { una: 1, vel: 2.4, fade: .03 }); r.recibir(9, y, k === 4 ? 'derriba' : 'leve', { emp: k === 4 ? 8 : 1, c: y.def.c, cr: k === 4 }); congela(.05); sacude(.25); VFX.corte2(r.pecho(), frente(y), y.def.c, 2, .2, 1.3); if (k === 4) impactoUlt(r.pos, y.def.c, 2.4); };
      y.hacer({ st: 'salta', dur: 2.1, ev: [0, 1, 2, 3, 4].map(k => [.15 + k * .36, golpeAl(k)]) }); },
    esq(y, r, q) { rueda(y, q || y.quiere, .9); } },
  /* MAGA: orbes, bomba en el piso, lluvia de orbes */
  maga: { cerca: 0, mun: 3, rec: .9, nh: 'Fénix', ihab: '🔥', ns: 'Lluvia de orbes', atkI: '✦', cdh: 6.5,
    atk(y, r) { dispara(y, r, d => { y.nTiro = (y.nTiro || 0) + 1; for (const a of (y.nTiro % 3 === 0 ? [-.32, -.16, 0, .16, .32] : [-.17, 0, .17])) bala(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { c: 0xd070ff, vel: 25, dmg: 6, vida: .42, tam: 1.3 }); }); },   /* g142 · abanico de 3: de cerca pega fuerte, de lejos raspa */
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0 || !vivo(r)) return; y.cds.hab = 6.5; y.mirarA(r);
      const D = y.anim('OverhandThrow', { una: 1, vel: 1.35, fade: .08 }); const p = y.aimPt ? y.aimPt.clone() : r.pos.clone().addScaledVector(r.vel, .5);
      y.hacer({ dur: D * .8, ev: [[D * .42, () => bomba(y, r, p, 0xff4d6d)]] }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100 || !vivo(r)) return; y.sup = 0; y.mirarA(r); cartel('¡LLUVIA DE ESTRELLAS!');   /* g144 · 7 estrellas caen alrededor de la rival con aviso */
      { const c0 = y.aimPt ? y.aimPt.clone() : r.pos.clone(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rnd(-.3, .3), dd = k ? rnd(1.2, 3) : 0, p = c0.clone().add(V3(Math.cos(a) * dd, 0, Math.sin(a) * dd)); p.y = 0; setTimeout(() => aviso3d(p, 1.6, .75, 0xd070ff, q => meteoroCae(q, y, 13, 1.6, 0xd070ff, !k), k ? .4 : .9), 250 + k * 140); } }
      const D0 = y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .08 }); VFX.sale('runa', y.pecho(), 0xd070ff, { esc: 1.4 }); y.hacer({ dur: D0 + .3 }); return;
      const D = y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .08 }); anillo(y.pos, y.def.c, .5, 2.6, .5);
      y.hacer({ dur: D + .7, ev: [0, 1, 2, 3, 4].map(k => [D * .6 + k * .1, () => { y.anim('Spell_Simple_Shoot', { una: 1, vel: 2.2, fade: .05 }); orbe(y, r, (k - 2) * .22, 11, { c: 0xd070ff }); }]) }); },
    esq(y, r, q) { rueda(y, q || y.quiere, 1.6); } },
  /* SANADORA: orbe cálido, círculo que cura, gran curación */
  sanadora: { cerca: 0, mun: 3, rec: 1.0, nh: 'Círculo de cura', ihab: '✚', ns: 'Luz que sana', atkI: '✦', cdh: 8,
    atk(y, r) { dispara(y, r, d => bala(y, d, { c: 0xffd45c, vel: 25, dmg: 12, vida: .48, atr: 1, roba: 4, largo: 2.6, cu: 'lanza', mt: 'luz' })); },   /* g142 · rayo de luz: larguísimo, atraviesa y te cura un poco */
    hab(y) { if (y.st !== 'libre' || y.cds.hab > 0) return; y.cds.hab = 8; const D = y.anim('Spell_Simple_Enter', { una: 1, vel: 1.2, fade: .08 });
      anillo(y.pos, 0x9dffb0, .5, 2.4, .6); y.hacer({ dur: D * .9, ev: [0, 1, 2, 3, 4, 5].map(k => [D * .3 + k * .2, () => cura(y, 5)]) }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; cartel('¡JUICIO DE LUZ!');   /* g144 · columna de luz sobre la rival + te cura y te escuda */
      cura(y, 35); y.escudo = (y.escudo || 0) + 25; y.escT = 5; VFX.sale('runa', y.pecho(), 0xfff2a0, { esc: 1.3 }); VFX.aro(y.pos, 0xfff2a0, 3);
      if (vivo(r) || y.aimPt) { const p = y.aimPt ? y.aimPt.clone() : r.pos.clone(); p.y = 0; aviso3d(p, 2.4, .7, 0xfff2a0, q => { VFX.rayo(q.clone().add(V3(0, 14, 0)), q.clone().setY(.05), 0xfff2a0, 2.6, .4); VFX.rayo(q.clone().add(V3(0, 14, 0)), q.clone().setY(.05), 0xffffff, 1.2, .3);
        impactoUlt(q, 0xfff2a0, 2.6); VFX.sale('chispas', q.clone().setY(.4), 0xfff2a0, { esc: 1.6, arriba: 1 }); VFX.quemado(q, 2.2); sacude(.8); congela(.1); area(q, 2.4, y, 30, 'derriba', 0xfff2a0, { cr: 1, emp: 8 }); }); }
      const D0 = y.anim('Spell_Simple_Enter', { una: 1, vel: 1, fade: .08 }); y.hacer({ dur: D0 + .2 }); return; const D = y.anim('Spell_Simple_Enter', { una: 1, vel: 1, fade: .08 });
      anillo(y.pos, 0xfff2a0, .3, 4, .8); y.escudo = 40; y.hacer({ dur: D + .5, ev: [[D * .5, () => cura(y, 45)], ...(vivo(r) ? [0, 1, 2].map(k => [D * .7 + k * .12, () => orbe(y, r, (k - 1) * .25, 10, { c: 0xffd27a })]) : [])] }); },
    esq(y, r, q) { rueda(y, q || y.quiere, 1.5); } },
  /* DOMADORA: semilla que estalla, enjambre que persigue, gran enjambre */
  domadora: { cerca: 0, mun: 2, rec: 1.0, nh: 'Enjambre', ihab: '✷', ns: 'Gran enjambre', atkI: '❂', cdh: 6,
    atk(y, r) { dispara(y, r, d => bala(y, d, { c: 0x9cf06a, vel: 16, dmg: 8, vida: .7, vuelve: 1, atr: 1, tam: 1.3 }), 'OverhandThrow', 2.2); },   /* g142 · semilla bumerán: pega de ida y de vuelta */
    hab(y, r) { if (y.st !== 'libre' || y.cds.hab > 0 || !vivo(r)) return; y.cds.hab = 6; y.mirarA(r); const D = y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.3, fade: .08 });
      y.hacer({ dur: D * .8, ev: [0, 1, 2].map(k => [D * .3 + k * .08, () => orbe(y, r, (k - 1) * .9, 6, { c: 0xfff07a, vel: 7, sigue: 1, tam: .8 })]) }); },
    sup(y, r) { if (y.st !== 'libre' || y.sup < 100 || !vivo(r)) return; y.sup = 0; cartel('¡GRAN ENJAMBRE!'); { const p = y.aimPt ? y.aimPt.clone() : r.pos.clone(); p.y = 0; setTimeout(() => aviso3d(p, 2.3, .6, 0x7ee05a, q => { impactoUlt(q, 0x9cf06a, 2.3); VFX.sale('tierra', q, 0x5a7a34, { arriba: 1, brillo: 1, esc: 1.3 }); VFX.magia(q.clone().setY(.6), 0x9cf06a, 1.5); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 2.3) aturdir(o, 1, y); }), 500); } const D = y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .08 });
      y.hacer({ dur: D + .6, ev: Array.from({ length: 8 }, (_, k) => [D * .5 + k * .07, () => orbe(y, r, (k - 3.5) * .4, 6, { c: 0xfff07a, vel: 7.5, sigue: 1, tam: .8 })]) }); },
    esq(y, r, q) { rueda(y, q || y.quiere, 1.5); } },
};
KITS.fuerte = Object.assign({}, KITS.tanque);
/* =====================================================================
   g157 · TIRADORA (estilo Vayne / Trickster): ballesta, virotes rápidos, plata al 3.er golpe, voltereta que potencia
   el próximo tiro, condena que la clava contra un pilar, trampa, Hora final y la Saeta de la cazadora.
   ===================================================================== */
const C_TIR = 0xbfffe0, C_TIR2 = 0x3fe8a8;   /* aire cortante · g177 · TIR2: verde viento con cuerpo para ráfagas, filos y estelas (el menta claro se quemaba a blanco) */
function golpeViento(p, k = 1) { p = V3(p.x, 0, p.z); VFX.onda(p, C_TIR2, 1.4 * k, .35); VFX.sale('chispasArr', p.clone().setY(.35), C_TIR2, { esc: .8 * k, brillo: 2 }); VFX.polvo(p, .6 * k); }   /* g177 · remolino corto donde sale, cae o pega */
function virote(y, d, o = {}) { bala(y, d, Object.assign({ c: C_TIR2, vel: 30, dmg: 8, vida: .38, tam: 1.1, largo: 1.4, cu: 'tajo', mt: 'luz', atr: y.buf.halcon > 0 ? 1 : 0 }, o)); const p = (o.desde || y.mano()).clone(); p.y = Math.max(p.y, .9); VFX.filo(p.addScaledVector(d, .9), d, C_TIR2, Math.min(2.6, 1.3 * (o.tam || 1.1)), .18, 1.1); }   /* g157 · ráfaga de aire con forma de media luna */
KITS.tiradora = { cerca: 0, mun: 4, rec: .55, nh: 'Salto del viento', ihab: '↻', ns: 'Vendaval cortante', atkI: '➶', cdh: 3.5,
  atk(y, r) { y.garra = !y.garra; dispara(y, r, d => { if (y.virote > 0) { y.virote = 0; virote(y, d, { dmg: 16, tam: 1.3, vel: 38, atr: 1 }); VFX.sale('chispas', y.mano(), C_TIR2, { dir: d, esc: .8, brillo: 2.2 }); VFX.luz(y.mano(), C_TIR, 4, .12); sacude(.12); }
      else virote(y, d); }, y.garra ? 'Sword_Regular_A' : 'Sword_Regular_B', 2.8); },   /* zarpazos que sueltan ráfagas */
  sup(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; saeta(y, r, 1); },
  esq(y, r, q) { rueda(y, q || y.quiere, 1.1); } };
function voltereta(y, r) { let d = y.aimDir ? y.aimDir.clone() : y.jugador ? (haciaRaton(y) || (y.quiere && y.quiere.lengthSq() > .05 ? y.quiere.clone().normalize() : null)) : null;
  if (!d) d = vivo(r) ? V3(-(r.pos.z - y.pos.z), 0, r.pos.x - y.pos.x).normalize().multiplyScalar(Math.random() < .5 ? 1 : -1) : frente(y);
  const a = y.pos.clone(); y.anim('Roll', { una: 1, vel: 1.9, fade: .04 }); y.inv = Math.max(y.inv || 0, .22); y.virote = 1; y.mun = KITS.tiradora.mun;
  const t0 = { t: 0 }, dest = a.clone().addScaledVector(d, 3.4); { const L = Math.hypot(dest.x, dest.z); if (L > ARENA - .4) dest.multiplyScalar((ARENA - .4) / L); }
  for (const p of ROCAS) { const v = V3(dest.x - p.x, 0, dest.z - p.z), L = v.length(); if (L < p.r + .5) dest.set(p.x, 0, p.z).addScaledVector(v.normalize(), p.r + .55); }
  const cin = cintasE()[9]; cin.color(C_TIR2); golpeViento(a, .8); FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .26); y.pos.lerpVectors(a, dest, 1 - Math.pow(1 - k, 3)); cin.agrega(y.pos.clone().setY(.8), y.pos.clone().setY(1.1)); if (k >= 1) VFX.onda(y.pos, C_TIR2, 1.2, .3); return k < 1; } });
  y.hacer({ dur: .26 }); VFX.sale('chispas', y.pecho(), C_TIR2, { dir: d, esc: .5, brillo: 2 });
  if (y.buf.hora > 0) { y.oculta = 1.1; y.cds.h0 = 1.6; numero(y.pecho().add(V3(0, 1, 0)), 'Invisible', 'tx'); VFX.sale('humo', y.pecho(), 0x9ab8a8, { esc: .5, alfa: .4, brillo: 1 }); } return true; }
function condena(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.6, fade: .05 }); VFX.sale('runa', y.mano(), C_TIR, { esc: .7, brillo: 2 });
  y.hacer({ dur: .38, ev: [[.14, () => { virote(y, d, { dmg: 12, tam: 1.8, vel: 30, vida: .42, largo: 3, tipo: 'fuerte', pega: (o, B) => { golpeViento(o.pos, 1.2); empujaPilar(y, o, B.v.clone().setY(0).normalize()); } }); for (const a of [-.16, .16]) virote(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { dmg: 3, tam: 1.2, vel: 28, vida: .36 });   /* g161 · ráfaga triple */ sacude(.2); VFX.luz(y.mano(), C_TIR, 5, .15); }]] }); }
function empujaPilar(y, o, d) { if (!vivo(o) || o.inv > 0) return; const a = o.pos.clone(); let dest = a.clone(), choca = false;
  for (let s = .2; s <= 3.4; s += .2) { const q = a.clone().addScaledVector(d, s); if (Math.hypot(q.x, q.z) > ARENA - .5 || ROCAS.some(p => Math.hypot(q.x - p.x, q.z - p.z) < p.r + .5)) { choca = true; break; } dest = q; }
  FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .2); if (vivo(o)) o.pos.lerpVectors(a, dest, k); if (k < 1) return; if (choca) { aturdir(o, 1.5, y); numero(o.pecho().add(V3(0, 1.5, 0)), '¡CONTRA EL PILAR!', 'cr'); VFX.escombros(dest, 10, 1.1, 1); VFX.polvo(dest, 1.4); VFX.onda(dest, C_TIR2, 2.6, .4, 2.4); sacude(.55); congela(.07); pulsoBloom(.3, .6); o.recibir(10, y, 'fuerte', { emp: 0, c: C_TIR }); } return false; } }); }
function guadana(y, r) { let d = DIRA(y, r); const a = y.pos.clone(), dest = a.clone().addScaledVector(d, 4.2); { const L = Math.hypot(dest.x, dest.z); if (L > ARENA - .4) dest.multiplyScalar((ARENA - .4) / L); }
  y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Dash_RM', { una: 1, vel: 2, fade: .04 }); y.inv = Math.max(y.inv || 0, .2); y.virote = 1; const ya = new Set(), cin = cintasE(); cin[8].color(C_TIR2); cin[9].color(C_TIR2); golpeViento(a, .8);
  FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .22); y.pos.lerpVectors(a, dest, 1 - Math.pow(1 - k, 2)); const p = y.pecho(), l = V3(-d.z, 0, d.x).multiplyScalar(.5); cin[8].agrega(p.clone().add(l).setY(.85), p.clone().add(l).setY(1.1)); cin[9].agrega(p.clone().sub(l).setY(.85), p.clone().sub(l).setY(1.1));
    for (const o of RIVALES(y)) if (!ya.has(o) && Math.hypot(o.pos.x - y.pos.x, o.pos.z - y.pos.z) < 1.4) { ya.add(o); o.recibir(9, y, 'leve', { emp: 1, c: C_TIR }); golpeViento(o.pos, 1.1); VFX.filo(o.pecho(), d.clone().applyAxisAngle(V3(0, 1, 0), .7), C_TIR2, 2.2, .25, 1.4); congela(.04);
      setTimeout(() => { if (vivo(o)) { o.recibir(12, y, 'fuerte', { emp: 3, c: C_TIR }); o.buf.lento = 2; VFX.filo(o.pecho(), d.clone().applyAxisAngle(V3(0, 1, 0), -.7), C_TIR2, 2.4, .25, 1.4); VFX.sale('chispas', o.pecho(), C_TIR2, { dir: d, esc: .8, brillo: 2.2 }); sacude(.3); } }, 120); }
    return k < 1; } }); y.hacer({ dur: .3 }); }
const TRAMPAS = [];
function trampa(y, r) { const p = puntoEn(y, r, 8); y.mirarA({ pos: p }); y.anim('OverhandThrow', { una: 1, vel: 1.8, fade: .05 }); y.hacer({ dur: .32 }); VFX.marca(p, 'runa', 1.5, C_TIR, 8, .2);
  for (let i = 0; i < 3; i++) setTimeout(() => pincho(p.clone().add(V3(Math.cos(i * 2.1) * .55, 0, Math.sin(i * 2.1) * .55)), .28), 200 + i * 40);
  TRAMPAS.push({ p, de: y, t: 0, arma: .5, vida: 8 }); if (TRAMPAS.length > 3) TRAMPAS.shift(); }
function trampas(dt) { for (let i = TRAMPAS.length - 1; i >= 0; i--) { const T = TRAMPAS[i]; T.t += dt; if (T.t > T.vida) { TRAMPAS.splice(i, 1); continue; } if (T.t < T.arma) continue;
    if (Math.random() < dt * 3) VFX.sale('brillo', T.p.clone().setY(.2), C_TIR, { esc: .4 });
    for (const o of RIVALES(T.de)) if (vivo(o) && Math.hypot(o.pos.x - T.p.x, o.pos.z - T.p.z) < 1.2 && o.y < .5) { o.recibir(8, T.de, 'leve', { emp: 0, c: C_TIR }); aturdir(o, 1.2, T.de); numero(o.pecho().add(V3(0, 1.4, 0)), '¡Atrapada!', 'tx');
      VFX.sale('chispasArr', T.p.clone().setY(.2), C_TIR, { esc: 1.2, brillo: 2.4 }); for (let k = 0; k < 5; k++) pincho(T.p.clone().add(V3(Math.cos(k * 1.26) * .5, 0, Math.sin(k * 1.26) * .5)), .5); sacude(.25); TRAMPAS.splice(i, 1); break; } } }
function horaFinal(y) { y.buf.hora = 6; y.anim('Spell_Simple_Enter', { una: 1, vel: 1.5, fade: .05 }); y.hacer({ dur: .35 }); cartel('¡FRENESÍ DE MANTIS!'); VFX.onda(y.pos, C_TIR, 3.4, .5, 2.6); VFX.marca(y.pos, 'runa', 2.6, C_TIR, 2, .15);
  VFX.sale('chispasArr', y.pos.clone().setY(.3), C_TIR, { esc: 1.6, brillo: 2.6 }); VFX.luz(y.pecho(), C_TIR, 7, .4); pulsoBloom(.3, .6); y.cds.h0 = 0; }
/* ulti: carga 0,45 s con la línea marcada y suelta una saeta enorme que atraviesa toda la arena */
function saeta(y, r, k) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); cartel('¡VENDAVAL CORTANTE!'); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.2, fade: .05 }); y.hacer({ dur: .75 }); marcaHab(y, 4, d, y.pos.clone().addScaledVector(d, 14), C_TIR, .45);
  VFX.sale('runa', y.mano(), C_TIR, { esc: 1.2, brillo: 2.6 }); VFX.luz(y.mano(), C_TIR, 6, .45);
  setTimeout(() => { if (!vivo(y) || JUEGO.fin) return; const ya = new Set(); virote(y, d, { dmg: Math.round(30 * k), tam: 3.2 * k, vel: 46, vida: .5, largo: 4, atr: 1, tipo: 'fuerte', pega: (o, B) => { if (ya.has(o)) return; ya.add(o); empujaPilar(y, o, d); VFX.capas(o.pecho(), C_TIR2, .8, { onda: true }); } });
    const a = y.pecho(); for (const g2 of [-.22, -.11, .11, .22]) virote(y, d.clone().applyAxisAngle(V3(0, 1, 0), g2), { dmg: 4, tam: 2 * k, vel: 40, vida: .42, largo: 3, atr: 1 }); VFX.sale('destello', a, C_TIR2, { esc: .9 }); VFX.sale('chispas', a, C_TIR2, { dir: d, esc: 1.2, brillo: 2.2 }); humoSuelo(y.pos, 1, 3);   /* g161 · vendaval = abanico de 5 medialunas de viento (antes rayos eléctricos) */ VFX.onda(y.pos, C_TIR, 2.6, .4, 2.4); sacude(.6); congela(.06); pulsoBloom(.25, .5); y.emp.addScaledVector(d, -6); }, 450); }


/* =====================================================================
   g144 · 3 HABILIDADES + ULTIMATE + PASIVA POR CLASE (estilo Brawl / Lost Ark)
   HABS[kit] = [h0, h1, h2]: { n, i (ícono), cd, d (qué hace), f(y, r) → false si no salió, bot(y, r, L) }
   La ultimate es la súper de siempre (K.sup, se carga pegando y recibiendo). PAS[kit] = pasiva con t(y, dt).
   ===================================================================== */
/* =====================================================================
   g151 · MOTOR DE COMBATE: las reglas viven acá (no en el dibujo ni en el HUD) y todo lo que pasa queda registrado.
   ===================================================================== */
const MOTOR = {
  reglas: { gcd: .45, bufer: .16, prep: 2.6, celdaR: 2.3, rondas: 2,
    aguante: { leve: 8, fuerte: 25, aturdir: 40, max: 100, espera: 1.5, decae: 30, quiebre: 1 }, tenaz: 2, tenazFactor: .3 },
  reg: [], ev(tipo, d = {}) { this.reg.push(Object.assign({ t: +(performance.now() / 1000).toFixed(2), tipo }, d)); if (this.reg.length > 400) this.reg.shift(); },
  puedeActuar(y) { return !!y && vivo(y) && JUEGO.on && !JUEGO.fin && !(JUEGO.prep > 0) && y.st !== 'golpe' && y.st !== 'caido'; },
};
const DIRA = (y, r) => apuntarA(y, r);
function masCerca(y, alc) { let m = null, dm = alc; for (const o of RIVALES(y)) { const d = dist(y, o); if (d < dm && vivo(o)) { dm = d; m = o; } } return m; }   /* g153 · ayuda de apuntado del celular (toque rápido) */
function golpePantalla(k = .6, c = 0xff2a1a) { GOLPE_K = Math.max(GOLPE_K, k); if (GOLPE) GOLPE.uniforms.uC.value.set(c); const g = $('golpeV'); if (g) g.style.setProperty('--gc', '#' + new THREE.Color(c).getHexString()); }
function golpeTick(dt) { GOLPE_K = Math.max(0, GOLPE_K - dt * 2.6); const k = +GOLPE_K.toFixed(3); if (GOLPE) { GOLPE.enabled = k > .005; GOLPE.uniforms.uK.value = k; } const g = $('golpeV'); if (g && g._k !== k) { g._k = k; g.style.opacity = (COMP && BLOOM_ON && !FUEGO) ? k * .35 : k; } }
function impactoUlt(p, c, r = 2.5) { ondaChoque(p, Math.min(1.6, r / 2.2)); VFX.impactoFlip(p, c, Math.min(2.4, r * .8), { anillo: true }); VFX.golpeSuelo(p, c, r / 2, 'crater'); VFX.escombros(p, 6, 1.3, 1.2); const q = V3(p.x, .7, p.z); VFX.capas(q, c, r / 2); VFX.onda(p, c, r * 1.25, .6, 2.8); VFX.luz(q, c, 9, .3); sacudeDir(V3(0, -1, .4), .9); congela(.045); }
function imparable(o) { return o && o.st === 'accion' && o.acc && (o.acc.inm === 'paralisis' || ((o.def.kit === 'tanque' || o.def.kit === 'fuerte') && !o.acc.mov)); }   /* g159 · g160: cualquier habilidad con inmunidad «paralisis» */
function inamovible(o) { return o && o.st === 'accion' && o.acc && (o.acc.inm === 'empuje' || o.acc.inm === 'paralisis'); }   /* g160 · no te empujan ni te derriban (sí te pueden pegar) */
function levantar(o, de, h = 2.2) { if (imparable(o)) return;   /* g146 · lanza a la rival por el aire; los golpes en el aire la mantienen arriba */
  if (!vivo(o) || o.inv > 0 || o.st === 'guardia') return; cortaPrep(o); o.acc = null; o.vy = Math.sqrt(2 * 24 * h); o.y = Math.max(o.y, .05);
  const d1 = o.anim('Hit_Knockback', { una: 1, vel: 1.1, fade: .06 }); o.hacer({ st: 'caido', dur: 9 }); o.enAire = 1; eslabon(de, o); numero(o.pecho().add(V3(0, 1, 0)), '¡Por el aire!', 'tx');
}
function vista(a, b) { for (const r of ROCAS) { const ab = V3(b.x - a.x, 0, b.z - a.z), L = ab.length(); if (L < .01) continue; ab.divideScalar(L); const t = clamp((r.x - a.x) * ab.x + (r.z - a.z) * ab.z, 0, L), px = a.x + ab.x * t - r.x, pz = a.z + ab.z * t - r.z; if (px * px + pz * pz < r.r * r.r * .8) return false; } return true; }   /* g151 · ¿la tapa un pilar? */
/* =====================================================================
   g154 · COMBOS: una habilidad deja a la rival en un estado de control y otra la remata.
   Estados: congelada · en el aire · derribada · aturdida. Una habilidad con «remate» multiplica su daño
   contra una rival controlada durante su ventana (remT) y muestra ¡COMBO!.
   ===================================================================== */
/* =====================================================================
   g155 · CADENA ESTELAR (lo único del Duelo): cada control que aplicas y cada remate es un eslabón. Si encadenas 4
   sin dejar pasar 4,5 s entre uno y otro, tu V se transforma 10 s en tu PODER ESTELAR: el ataque más grande de tu clase.
   No se carga con el tiempo: se gana jugando bien.
   ===================================================================== */
const CADENA = { max: 4, ventana: 4.5, dura: 10 };
function eslabon(de, o) { if (!de || !de.def || de === o || !vivo(de) || de.estelar > 0) return; de.cadena = (de.cadenaT > 0 ? de.cadena || 0 : 0) + 1; de.cadenaT = CADENA.ventana; MOTOR.ev('eslabon', { quien: de.def.n, n: de.cadena });
  if (de.cadena >= CADENA.max) { de.cadena = CADENA.max; de.estelar = CADENA.dura; MOTOR.ev('estelarListo', { quien: de.def.n }); VFX.capas(de.pecho(), 0xffe07a, .8, { onda: true }); VFX.sale('estrella', de.pecho().add(V3(0, .8, 0)), 0xffe07a, { esc: 1.6, brillo: 2.6 });
    if (de.jugador) { cartel('✦ ¡ESTELAR LISTO! ✦'); pulsoBloom(.5, 1.1); } } }
const CTRL_N = { congelada: 'Congelada', aire: 'En el aire', derribada: 'Derribada', aturdida: 'Aturdida' };
function ctrl(o) { if (!vivo(o)) return null; if ((o.congT || 0) > 0) return 'congelada'; if (o.enAire) return 'aire'; if ((o.aturT || 0) > 0 && (o.st === 'golpe' || o.st === 'caido')) return 'aturdida'; if (o.st === 'caido') return 'derribada'; return null; }
function remate(o, de, ct, n) { de.combos = (de.combos || 0) + 1; sonido('combo', .9, 0); eslabon(de, o); MOTOR.ev('combo', { de: de.def.n, a: o.def.n, estado: ct, hab: n });
  numero(o.pecho().add(V3(0, 1.75, 0)), '¡COMBO!', 'combo'); numero(o.pecho().add(V3(0, 1.3, 0)), CTRL_N[ct] + ' → ' + n, 'combo2');
  VFX.onda(o.pos, 0xffd45c, 2.6, .4, 2.6); VFX.sale('estrella', o.pecho().add(V3(0, .5, 0)), 0xffe07a, { esc: 1, brillo: 2 }); VFX.sale('chispas', o.pecho(), 0xffd45c, { esc: .9, brillo: 2 });
  pulsoBloom(.35, .9); congela(.07); sacude(.4); if (de.aug && de.aug.maestra) for (const k in de.cds) if (/^h\d$/.test(k) && de.cds[k] > 0) de.cds[k] = Math.max(0, de.cds[k] - 1.5); }
function congelar(o, t, de) { if (!vivo(o) || o.inv > 0) return; if (imparable(o)) { numero(o.pecho().add(V3(0, 1.2, 0)), 'IMPARABLE', 'tx'); return; } if (o.tenaz > 0) { t *= MOTOR.reglas.tenazFactor; numero(o.pecho().add(V3(0, 1.3, 0)), 'Tenaz', 'tx'); } else o.tenaz = t + MOTOR.reglas.tenaz;
  MOTOR.ev('congelada', { quien: o.def.n, t: +t.toFixed(2) }); sonido('hielo', .8); cortaPrep(o); o.acc = null; o.enAire = 0; o.vy = 0; o.y = 0; o.aturT = 0; o.hacer({ st: 'golpe', dur: t }); o.congT = t; o.vel.set(0, 0, 0); eslabon(de, o);
  numero(o.pecho().add(V3(0, 1, 0)), '¡Congelada!', 'tx'); hieloEn(o, t); VFX.escarcha(o.pos, 1.7, t + 1.2); VFX.marca(o.pos, 'runa', 2.1, 0x5fb8e0, t + .6, .2); VFX.sale('chispas', o.pecho(), 0x9fe8ff, { esc: .7, brillo: 1.8 }); VFX.sale('brillo', o.pecho().add(V3(0, .4, 0)), 0x4fc0ff, { esc: .5 }); }
function aturdir(o, t, de) { if (!vivo(o) || o.inv > 0 || o.congT > 0) return; if (imparable(o)) { numero(o.pecho().add(V3(0, 1.2, 0)), 'IMPARABLE', 'tx'); return; } if (o.tenaz > 0) { t *= MOTOR.reglas.tenazFactor; numero(o.pecho().add(V3(0, 1.3, 0)), 'Tenaz', 'tx'); } else o.tenaz = t + MOTOR.reglas.tenaz; MOTOR.ev('aturdida', { quien: o.def.n, t: +t.toFixed(2) }); cortaPrep(o); o.acc = null; const d1 = o.anim('Hit_Head', { una: 1, vel: .9, fade: .05 }); o.hacer({ st: 'golpe', dur: Math.max(d1 * .8, t) }); o.aturT = t; eslabon(de, o); numero(o.pecho().add(V3(0, 1, 0)), '¡Aturdida!', 'tx'); }
function enCono(y, o, rango, ang) { if (!vivo(o)) return false; const d = va.subVectors(o.pos, y.pos); d.y = 0; const L = d.length(); if (L > rango) return false; return L < .9 || Math.abs(angDif(y.cara, Math.atan2(d.x, d.z))) < ang; }
function puntoEn(y, r, alc) { const p = apunte(y, r); p.y = 0; if (p.distanceTo(y.pos) > alc) p.sub(y.pos).setLength(alc).add(y.pos); const L = Math.hypot(p.x, p.z); if (L > ARENA - .3) p.multiplyScalar((ARENA - .3) / L); return p; }
const EN_VUELO = new Set();   /* g182 · los fénix (hasta 4, reciclados por vfx.js), para cancelar el que siga en vuelo al empezar otra pelea */
function fenixV(a, b, c1, c2, d, fin, esc = 1) { const o = VFX.fenix(a, b, c1, c2, d, fin, esc); if (o) EN_VUELO.add(o); if (!o || !FUEGO) return o;   /* el golpe de fuego va envuelto en llamas de MengTo */
  const cuerpo = FUEGO.flame({ mode: 'ball', pos: o.g.position.clone(), radius: .3 * esc, height: .75 * esc, temp: 1.1, light: 3 * esc, smoke: .9, smokeKind: 'billow', embers: 2.2, heat: .5 }), cola = FUEGO.flame({ mode: 'ball', pos: o.g.position.clone(), radius: .22 * esc, height: .9 * esc, temp: 1.02, light: 1.5, smoke: 1.3, smokeKind: 'billow', embers: 2.6 });
  const atras = new THREE.Vector3();
  FTICK.push({ t: 0, corta: 1, f: () => { if (o.libre || !o.g.visible) { cuerpo.kill(.15); cola.kill(.25); return false; } cuerpo.pos.copy(o.g.position); atras.set(0, .05, -.75 * esc).applyQuaternion(o.g.quaternion).add(o.g.position); cola.pos.copy(atras); } }); return o; }
function fenixCae(y, q, k) { fuegoEstalla(q, 1.1 * k); VFX.golpeSuelo(q, 0xff8a2a, 1.4 * k, 'crater'); VFX.onda(q, 0xffb347, 3.2 * k, .5, 3); VFX.sale('fuego', q.clone().setY(.3), 0xffffff, { esc: 1.6 * k, brillo: 1.6, arriba: 1 }); VFX.sale('chispasArr', q.clone().setY(.3), 0xffc04a, { esc: 1.6 * k, brillo: 2.8 });
  sacude(.55 * k); pulsoBloom(.35, .8); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 2.5 * k) o.recibir(Math.round(16 * k), y, k < 1 ? 'fuerte' : 'derriba', { emp: 6 * k, c: 0xff8a2a });
  if (k >= 1) { if (FUEGO) zonaLava(q, 1.3 * Math.min(1.6, k), k > 1.2 ? 6 : 3, y); else fuegoSuelo(q, 1.6, y); if (y.aug && y.aug.cenizas) { const r = RIVALES(y)[0]; const p2 = vivo(r) ? r.pos.clone().setY(0) : q.clone(); if (p2.distanceTo(q) > 6) p2.sub(q).setLength(6).add(q); fenixV(q.clone(), p2, 0xffe08a, 0xff6a1a, .7, q2 => fenixCae(y, q2, .55), .7); } } }
/* =====================================================================
   g155 · PODERES ESTELARES (uno por clase). Entrada cinematográfica: cámara lenta 0,5 s, franjas negras, acercamiento,
   nombre en grande y brillo. Todo con las piezas que ya usamos: fénix, rayos del cielo, cráteres, escombros, cintas, cortes.
   ===================================================================== */
const ESTRELLA_N = { tiradora: 'Danza del vendaval', tanque: 'Furia de la montaña', fuerte: 'Furia de la montaña', agil: 'Danza de sombras', maga: 'Fénix ancestral', sanadora: 'Amanecer', domadora: 'Tormenta de luciérnagas' };
const ESTRELLA_D = { tiradora: 'Te vuelves viento: ocho ráfagas caen sobre la rival desde todos lados y el Vendaval final la atraviesa.', tanque: 'Una ola de púas de roca sale del piso en línea, levanta y termina en un cráter.', agil: 'Cuatro sombras tuyas atraviesan a la rival desde todos lados y rematas en X.', maga: 'Un fénix gigante con dos escoltas cae sobre la zona: derriba y deja un anillo de fuego.', sanadora: 'Un sol baja del cielo, seis rayos de luz golpean la zona; te curas 40 y la aturdes.', domadora: 'Un remolino de luciérnagas atrae a la rival al centro, la pica y estalla levantándola.' };
const ESTRELLA_I = { tiradora: 'torbellino', tanque: 'impacto', fuerte: 'impacto', agil: 'luna', maga: 'fenix', sanadora: 'sol', domadora: 'enjambre' };
let PIN = null; const PIND = []; const _p = new THREE.Object3D();
function pinchosIni(geo, mat) { const g = geo.clone(); g.computeBoundingBox(); const b = g.boundingBox, s = 1 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(s, s, s);
  const N = Q.puas; PIN = new THREE.InstancedMesh(g, mat, N); PIN.castShadow = true; PIN.frustumCulled = false; for (let i = 0; i < N; i++) { PIND.push({ t: 9, p: V3(), h: 1, ry: 0, tx: 0, tz: 0 }); _p.scale.setScalar(0); _p.updateMatrix(); PIN.setMatrixAt(i, _p.matrix); } sc.add(PIN); }
function pincho(p, h = 1) { if (!PIN) return; let e = PIND[0]; for (const x of PIND) if (x.t > e.t) e = x; e.t = 0; e.p.copy(p); e.h = h; e.ry = rnd(0, 6.28); e.tx = rnd(-.25, .25); e.tz = rnd(-.25, .25); }
function pinchos(dt) { if (!PIN) return; let mov = false; PIND.forEach((e, i) => { if (e.t > 2) return; mov = true; e.t += dt; const sube = Math.min(1, e.t / .11), baja = e.t > 1.4 ? Math.min(1, (e.t - 1.4) / .5) : 0, k = (1 - Math.pow(1 - sube, 3)) * (1 - baja);
    _p.position.set(e.p.x, -.08 - baja * 1.2, e.p.z); _p.rotation.set(e.tx, e.ry, e.tz); _p.scale.set(1.05 * e.h, 3.4 * e.h * k + .001, 1.05 * e.h); _p.updateMatrix(); PIN.setMatrixAt(i, _p.matrix); }); if (mov) PIN.instanceMatrix.needsUpdate = true; }
const SOMBRA_MAT = new THREE.MeshLambertMaterial({ color: 0x000000, emissive: 0x7a4ce0, transparent: true, opacity: .62, depthWrite: false });
let CIN_E = null; function cintasE() { if (!CIN_E) { CIN_E = []; for (let i = 0; i < 10; i++) CIN_E.push(new VFX.Cinta(0xffffff, 14, .3)); } return CIN_E; }
function caraCam(m) { m.quaternion.copy(cam.quaternion); }
function estelarCine(y, c) { sonido('explosion_grave', .9, 0); sonido('combo', 1, 0); MOTOR.ev('estelar', { quien: y.def.n, n: ESTRELLA_N[y.def.kit] }); y.inv = Math.max(y.inv || 0, .6); JUEGO.lento = { t: .5, k: .3 }; JUEGO.zoomP = .8;
  document.body.classList.add('cine'); setTimeout(() => document.body.classList.remove('cine'), 1200); cartel(`✦ ${ESTRELLA_N[y.def.kit]} ✦`); pulsoBloom(.35, .7); sacude(.45);
  if (POSTURA[y.def.kit]) { VFX.losas(y.pos, { r: .8, alto: .3, vida: .8 }); VFX.losas(y.pos, { r: 1.7, alto: .22, vida: .7 }); VFX.marca(y.pos, 'crater', 2.4, 0xff6a1a, 3); } else { VFX.onda(y.pos, c, 3.2, .5, 2.6); VFX.marca(y.pos, 'runa', 2.8, c, 2, .08); } VFX.sale('chispasArr', y.pos.clone().setY(.3), c, { esc: 1.6, brillo: 2.4 }); VFX.luz(y.pecho(), c, 5, .4); }
function usarEstrella(y, r) { if (!vivo(y) || !(y.estelar > 0) || JUEGO.prep > 0 || !(y.st === 'libre' || libreH(y))) return false; if (y.st !== 'libre') y.libre();
  y.estelar = 0; y.cadena = 0; y.cadenaT = 0; (ESTRELLA[y.def.kit] || ESTRELLA.tanque)(y, r); y.remate = { x: 1.4, t: 3, n: ESTRELLA_N[y.def.kit], ya: 0 }; return true; }
const ESTRELLA = {
  tanque(y, r) { const c = 0xffb347; estelarCine(y, c); const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Jump_Land', { una: 1, vel: 1.2, fade: .05, desde: .1 }); y.sqv += 14; y.hacer({ dur: .9 }); const ya = new Set(), p0 = y.pos.clone();
    for (let k = 1; k <= 16; k++) setTimeout(() => { if (JUEGO.fin) return; const p = p0.clone().addScaledVector(d, k * .8).add(V3(rnd(-.35, .35), 0, rnd(-.35, .35))); p.y = 0; const L = Math.hypot(p.x, p.z); if (L > ARENA) return;
      VFX.columnas(p, 4, .8 + k * .075, d, 1.5); VFX.columnas(p.clone().add(V3(rnd(-.6, .6), 0, rnd(-.6, .6))), 2, .5 + k * .04, d, 1.2); VFX.sale('tierra', p, 0x8a7458, { arriba: 1, brillo: 1, esc: 1 }); VFX.polvo(p, .8); VFX.escombros(p, 2, .9, .9); if (k % 2) VFX.esquirlas(p.clone().setY(.4), 'esquirla', 0xff6a1a, 'roca', 3, .8, .8); if (k % 3 === 0) { VFX.marca(p, 'grieta', 1.7, c, 4); sacude(.22); }
      for (const o of RIVALES(y)) if (!ya.has(o) && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 1.6) { ya.add(o); o.recibir(26, y, 'fuerte', { emp: 2, c }); levantar(o, y, 3.2); }
      if (k === 16) { VFX.marca(p, 'crater', 3.6, 0xff6a1a, 6); VFX.escombros(p, 12, 1.4, 1.2); for (const [r1, h1] of [[1.9, .6], [2.9, .35]]) VFX.losas(p, { r: r1, alto: h1, vida: 1.2, tam: .32 }); if (!FUEGO || !fuegoEstalla(p, 1.1)) erupcion(p, 1.9); VFX.columnas(p, 9, 2.6, null, 2); for (let i = 0; i < 5; i++) VFX.columnas(p.clone().add(V3(Math.cos(i * 1.26) * 1.1, 0, Math.sin(i * 1.26) * 1.1)), 3, 1.5, V3(Math.cos(i * 1.26), 0, Math.sin(i * 1.26)), 1.8); sacude(.6); pulsoBloom(.4, .9); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 2.6) o.recibir(12, y, 'fuerte', { emp: 6, c }); } }, 140 + k * 45); },
  agil(y, r) { const c = 0xb08bff; estelarCine(y, c); y.anim('Sword_Regular_C', { una: 1, vel: 1.6, fade: .05 }); y.hacer({ dur: 1.5 }); y.inv = 1.6; if (!vivo(r)) return; const ce = r.pos.clone().setY(0), cin = cintasE();
    for (let i = 0; i < 4; i++) setTimeout(() => { if (JUEGO.fin || !vivo(r)) return; const g = cloneSk(y.root); g.traverse(m => { if (m.isMesh) { m.material = SOMBRA_MAT; m.castShadow = false; m.renderOrder = 3; } }); enPelea(g);
      const a = i / 4 * 6.283 + .5, desde = ce.clone().add(V3(Math.cos(a) * 5, 0, Math.sin(a) * 5)), hasta = ce.clone().add(V3(-Math.cos(a) * 4, 0, -Math.sin(a) * 4)), dir = hasta.clone().sub(desde).normalize(), ci = cin[i];
      ci.color(C_ASE2); g.position.copy(desde); g.rotation.y = Math.atan2(dir.x, dir.z); VFX.sale('humo', desde.clone().setY(.8), 0x2a1f3a, { esc: .7, alfa: .85, brillo: 1 }); VFX.magia(desde.clone().setY(1), c, .8);
      const t0 = performance.now(); let pego = false; const paso = () => { const k = Math.min(1, (performance.now() - t0) / 200); g.position.lerpVectors(desde, hasta, k * k * (3 - 2 * k)); ci.agrega(g.position.clone().setY(.35), g.position.clone().setY(1.7));
        if (!pego && k > .5) { pego = true; if (vivo(r)) { r.recibir(9, y, i === 3 ? 'derriba' : 'leve', { emp: 1, c }); VFX.filo(r.pecho(), dir, c, 2.4, .3, 1.4); VFX.sale('chispas', r.pecho(), c, { dir, esc: .9, brillo: 2.4 }); congela(.04); sacude(.25); } }
        if (k < 1) requestAnimationFrame(paso); else setTimeout(() => { VFX.sale('humo', g.position.clone().setY(.8), 0x2a1f3a, { esc: .6, alfa: .8, brillo: 1 }); sc.remove(g); }, 120); }; paso(); }, 120 + i * 170);
    setTimeout(() => { if (JUEGO.fin || !vivo(r)) return; const b = frente(r).multiplyScalar(-1.3); y.pos.copy(r.pos).add(b).setY(0); y.mirarA(r); y.anim('Sword_Regular_C', { una: 1, vel: 2, fade: .03 });
      const d = r.pos.clone().sub(y.pos).setY(0).normalize(); VFX.filo(r.pecho(), d.clone().applyAxisAngle(V3(0, 1, 0), .8), c, 3, .35, 1.6); VFX.filo(r.pecho(), d.clone().applyAxisAngle(V3(0, 1, 0), -.8), c, 3, .35, 1.6);
      VFX.onda(r.pos, c, 3, .45, 2.6); golpeSombra(r.pos, 1.5); VFX.sale('chispas', r.pecho(), c, { esc: 1, brillo: 2.2 }); r.recibir(20, y, 'fuerte', { emp: 7, c }); levantar(r, y, 2.4); sacude(.6); pulsoBloom(.3, .6); congela(.08); }, 120 + 4 * 170 + 160); },
  maga(y, r) { const p = puntoEn(y, r, 11), c = 0xffc04a; estelarCine(y, c); y.mirarA({ pos: p }); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.2, fade: .05 }); y.hacer({ dur: .7 }); const a = y.pos.clone().addScaledVector(frente(y), -1.2);
    fenixV(a, p, 0xffd45c, 0xff2a1a, 1.25, q => { fenixCae(y, q, 1.7); fuegoSuelo(q, 3, y); VFX.onda(q, 0xff6a1a, 5.5, .7, 3); pulsoBloom(.3, .6); }, 2.5);
    for (const s of [-1, 1]) { const lado = V3(-(p.z - y.pos.z), 0, p.x - y.pos.x).setLength(3.2 * s); fenixV(a.clone().addScaledVector(lado, .3), p.clone().add(lado), 0xffe08a, 0xff6a1a, 1.05, q => fenixCae(y, q, .7), 1.1); } },
  sanadora(y, r) { const c = 0xffe07a; estelarCine(y, c); const p = vivo(r) && dist(y, r) < 12 ? r.pos.clone().setY(0) : puntoEn(y, r, 10); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .05 }); y.hacer({ dur: .8 });
    const sol = VFX.malla(2, 0xffffff, true, 3.4); sol.material.color.setRGB(.9, .5, .08); const bola = VFX.nucleo(0xffd45c, 1.7); if (bola) sol.add(bola);   /* g172 · el sol tiene cuerpo: bola con grietas de luz y anillo; el brillo queda de halo */ const halo = VFX.malla(4, 0xffd45c, true, 5.2); halo.material.color.setRGB(.8, .42, .06); enPelea(sol); enPelea(halo); VFX.telegrafo(p, 3, 1.1, 0xffd45c);
    const t0 = performance.now(); const baja = () => { const k = Math.min(1, (performance.now() - t0) / 1100), h = 8 - 5 * (1 - Math.pow(1 - k, 2)); sol.position.set(p.x, h, p.z); halo.position.copy(sol.position); caraCam(sol); caraCam(halo); halo.rotateZ(k * 3); if (Math.random() < .5) VFX.sale('chispas', sol.position, c, { esc: .5, brillo: 2.4 });
      if (k < 1) return requestAnimationFrame(baja);
      for (let i = 0; i < 6; i++) setTimeout(() => { const a = i * 1.05 + rnd(-.3, .3), q = p.clone().add(V3(Math.cos(a) * rnd(.4, 2.2), 0, Math.sin(a) * rnd(.4, 2.2))); VFX.rayoCielo(q, c, .75); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 1.4) o.recibir(7, y, 'leve', { emp: 0, c }); }, i * 85);
      setTimeout(() => { sc.remove(sol); sc.remove(halo); VFX.golpeSuelo(p, c, 1.5, 'grieta'); VFX.onda(p, c, 4.5, .6, 3); pulsoBloom(.3, .6); sacude(.55); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 3) { o.recibir(18, y, 'fuerte', { emp: 4, c }); aturdir(o, 1, y); }
        if (vivo(y)) { y.hp = Math.min(y.hpMax, y.hp + 40); numero(y.pecho().add(V3(0, .9, 0)), '+40', 'cu'); VFX.aro(y.pos, 0x9dffb0, 2.4); } }, 560); }; baja(); },
  domadora(y, r) { const c = 0x9cf06a; estelarCine(y, c); const p = vivo(r) && dist(y, r) < 12 ? r.pos.clone().setY(0) : puntoEn(y, r, 10); VFX.marca(p, 'runa', 4.4, c, 3.4, .1); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.1, fade: .05 }); y.hacer({ dur: .6 });
    const cin = cintasE(), B = []; for (let i = 0; i < 10; i++) { const s = VFX.malla(3, 0xffffff, true, .6); s.material.color.setRGB(1.1, 1.8, .55); sc.add(s); cin[i].color(i % 2 ? 0xd8ff8a : c); B.push({ s, a: i / 10 * 6.283, h: rnd(.5, 2.3), ci: cin[i] }); }
    const t0 = performance.now(); let tAnt = t0, tick = 0; const gira = () => { const now = performance.now(), t = (now - t0) / 1000, dt = Math.min(.05, (now - tAnt) / 1000); tAnt = now; const rad = 4.6 * (1 - Math.min(1, t / 2.6) * .78);
      for (const b of B) { b.a += dt * (4 + t * 2.4); const q = V3(p.x + Math.cos(b.a) * rad, b.h + Math.sin(t * 6 + b.a) * .35, p.z + Math.sin(b.a) * rad); b.s.position.copy(q); caraCam(b.s); b.ci.agrega(q, q.clone().add(V3(0, .14, 0))); }
      if (Math.random() < .5) VFX.sale('chispasArr', p.clone().add(V3(rnd(-rad, rad), .2, rnd(-rad, rad))), c, { esc: .5, brillo: 2 });
      for (const o of RIVALES(y)) { const d = Math.hypot(o.pos.x - p.x, o.pos.z - p.z); if (d < 5.2 && d > .3 && !(o.inv > 0)) { o.pos.x += (p.x - o.pos.x) * Math.min(1, dt * 1.7); o.pos.z += (p.z - o.pos.z) * Math.min(1, dt * 1.7); } }
      tick -= dt; if (tick <= 0) { tick = .4; area(p, 2.6, y, 4, 'zona', c, { emp: 0, fuego: 1 }); }
      if (t < 2.6 && !JUEGO.fin) return requestAnimationFrame(gira);
      for (const b of B) sc.remove(b.s); VFX.golpeSuelo(p, c, 1.4, 'grieta'); VFX.onda(p, c, 5, .6, 3); pulsoBloom(.3, .6); sacude(.6); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 3) { o.recibir(22, y, 'fuerte', { emp: 2, c }); levantar(o, y, 2.8); } }; gira(); },
};
ESTRELLA.fuerte = ESTRELLA.tanque;
ESTRELLA.tiradora = (y, r) => { estelarCine(y, C_TIR); y.oculta = 2.2; y.hacer({ dur: 1.2 }); y.inv = 1.6; if (!vivo(r)) return; const c0 = r.pos.clone();
  for (let i = 0; i < 8; i++) setTimeout(() => { if (!vivo(r) || JUEGO.fin) return; const a = i / 8 * 6.283, desde = r.pos.clone().add(V3(Math.cos(a) * 6, 1.4, Math.sin(a) * 6)), d = r.pecho().sub(desde).setY(0).normalize(); VFX.sale('humo', desde, 0x2a3040, { esc: .5, alfa: .8, brillo: 1 }); virote(y, d, { desde, dmg: 6, vel: 40, vida: .3, atr: 1 }); VFX.filo(r.pecho(), d, C_TIR2, 2, .22, 1.1); }, 150 + i * 110);
  setTimeout(() => { if (vivo(y) && vivo(r)) { y.mirarA(r); saeta(y, r, 1.2); } }, 150 + 8 * 110 + 120); };
/* =====================================================================
   g156 · FUEGO REAL (PC con calidad completa): llamas de volumen, humo, brasas y luz de fuego del módulo
   fire-fx de MengTo/Skills (MIT). En celular o modo liviano todo cae a las partículas de Kenney de siempre.
   ===================================================================== */
const FTICK = [];
function fuegoIni() { const q = new URLSearchParams(location.search).get('fuego'); if (FUEGO || q === '0' || (!Q.fuego && q !== '1')) return;
  try { FUEGO = createFireFX(THREE, { renderer: R, scene: sc, camera: cam, seed: 23, msaa: MSAA }); VFX.acotarHumo(FUEGO); FUEGO.options.shake = 0; FUEGO.options.fisheye = .2; FUEGO.options.flashes = 'safe';
    FUEGO.bloomPre.uThreshold.value = 1.25; FUEGO.bloomPre.uKnee.value = .4; FUEGO.post.uBloom.value = Q.bloomFuego;   /* g164 */ FUEGO.post.uVignette.value = .22; FUEGO.post.uGrain.value = .0012; FUEGO.post.uBloomTint.value.set(1, .9, .85);
    const pr = R.getPixelRatio(); FUEGO.setSize(W.w * pr, W.h * pr, pr); FUEGO.warmup(); if (COMP) COMP.render(0);   /* g165 · deja compilado el compositor por si la calidad adaptativa apaga el fuego en plena pelea */ } catch (e) { console.warn('fuego real no disponible', e); FUEGO = null; } }
function fuegoTick(dt) { for (let i = FTICK.length - 1; i >= 0; i--) { const o = FTICK[i]; o.t += dt; if (o.f(o.t, dt) === false) FTICK.splice(i, 1); } }
/* estallido de fuego: bola que hierve y se enfría, anillo de llamas que se abre, chispas y destello */
function fuegoEstalla(p, k = 1) { if (!FUEGO && k >= .9) ondaChoque(p, k); if (!FUEGO) VFX.impactoFlip(p, 0xff7a2a, 1 + k * .6, { anillo: k >= .9 }); sonido(k > 1.2 ? 'explosion_grave' : 'explosion', Math.min(1, .6 + k * .2)); if (!FUEGO) return false; const at = V3(p.x, .7 * k, p.z);
  const b = FUEGO.flame({ mode: 'ball', pos: at, radius: .55 * k, height: 1.5 * k, billow: .85, soot: .85, temp: 1.0, light: 4.5 * k, smoke: 1.2, smokeKind: 'billow', embers: 2, fadeIn: .04, heat: .8 });
  const ring = FUEGO.flameArc({ center: V3(p.x, 0, p.z), R: .5, w: .32 * k, height: .85 * k, a0: 0, a1: 6.3, segments: 10, lights: 2, hvar: .75, wobble: .17, smoke: .7, embers: 1.8, heat: .6, light: 3 });
  FUEGO.sparks(at, { count: Math.round(50 * k), speed: [3, 10], life: [.5, 1.3], flake: .25 }); FUEGO.flash(at, 2.6 * k, 1.5, 1);   /* g163 · antes 22: quemaba el centro a blanco */ FUEGO.ring(V3(p.x, .05, p.z), V3(0, 1, 0), { radius: 4 * k, thick: .14, life: .5, amp: .03 });
  FTICK.push({ t: 0, corta: 1, f: t => { if (t > .28 && !b._k) { b._k = 1; b.kill(.6); } ring.set({ R: .5 + 2.2 * k * (1 - Math.pow(1 - Math.min(1, t / 1), 3)) }); if (t > 1.3) { ring.kill(1); return false; } } }); return true; }
/* ZONAS DE PELIGRO: lava que hierve d segundos, quema a la rival (4 cada 0,5 s) y se enfría hasta quedar roca */
const ZONAS = [];
function zonaLava(p, r, d, de) { const q = V3(p.x, 0, p.z); VFX.marca(q, 'crater', r * 1.25, 0xff6a1a, d, .8); VFX.marca(q, 'grieta', r * 1.6, 0xff8a2a, d * .9, .75);
  const Z = { p: q, r, d, de, t: 0, tick: .3, fl: [] };
  if (FUEGO) for (let i = 0; i < Math.round(3 + r * 1.5); i++) { const a = rnd(0, 6.283), dd = Math.sqrt(Math.random()) * r * .75; Z.fl.push(FUEGO.flame({ mode: 'plume', pos: V3(q.x + Math.cos(a) * dd, 0, q.z + Math.sin(a) * dd), radius: rnd(.16, .3), height: rnd(.45, 1.1), light: i < 2 ? 1.6 : 0, smoke: .12, smokeKind: 'wisp', embers: 1.2, heat: .5, fadeIn: rnd(.1, .5) })); }
  ZONAS.push(Z); MOTOR.ev('zona', { de: de && de.def.n, r, d }); }
function zonas(dt) { for (let i = ZONAS.length - 1; i >= 0; i--) { const Z = ZONAS[i]; Z.t += dt; Z.tick -= dt; const vida = 1 - Z.t / Z.d;
    if (!FUEGO && Math.random() < dt * 10 * vida) { const a = rnd(0, 6.283), dd = Math.sqrt(Math.random()) * Z.r; VFX.sale('llama', V3(Z.p.x + Math.cos(a) * dd, .15, Z.p.z + Math.sin(a) * dd), 0xffffff, { brillo: 1.3, esc: .7 }); }
    if (Math.random() < dt * 4 * vida) VFX.sale('chispasArr', V3(Z.p.x + rnd(-Z.r, Z.r) * .6, .2, Z.p.z + rnd(-Z.r, Z.r) * .6), 0xff8a2a, { esc: .4, brillo: 2 });
    if (Z.tick <= 0 && vida > .12) { Z.tick = .5; area(Z.p, Z.r, Z.de, 4, 'zona', 0xff7a2a, { emp: 0, fuego: 1 }); }
    if (Z.t > Z.d - 1.6 && !Z.apaga) { Z.apaga = 1; for (const f of Z.fl) f.kill(1.5); }
    if (Z.t >= Z.d) ZONAS.splice(i, 1); } }
/* ESPADÓN CELESTIAL (ulti del Tanque) · g180: el tajo corre por el piso desde el Tanque hasta el punto y rompe en UN pico (antes espada clavada + aros apilados). Mismo aviso, golpe a los 0,87 s, daño y lava de 10 s */
/* g183 · ESPADÓN: hoja de roca con el filo al rojo y guarda en forma de cuernos. Geometría propia (nada que descargar); se arma una vez y se reusa */
let G_ESP = null, OSC = 0;
function espadaTierra() { if (!G_ESP) { const hoja = (w, l0, l1, d) => { const S = new THREE.Shape(), I = [[.13, 0], [.2, .22], [.17, .5], [.24, .8], [.2, 1.1], [.27, 1.42], [.25, 1.7], [.12, 1.98], [0, 2.2]]; I.forEach(([x, z], i) => S[i ? 'lineTo' : 'moveTo'](x * w, l0 + z * l1)); for (let i = I.length - 2; i >= 0; i--) S.lineTo(-I[i][0] * w * (i % 2 ? .92 : 1.06), l0 + (I[i][1] + .05 * (i % 2)) * l1); const g = new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: d * .7, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g; };
    const roca = new THREE.MeshStandardMaterial({ color: 0x4a444c, roughness: .8, metalness: .15, emissive: 0xff4a08, emissiveIntensity: .015, flatShading: true });
    G_ESP = { roca, filo: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, .5, .06) }), h: hoja(1, .32, 1, .09), f: hoja(1.26, .3, 1.04, .02), m: new THREE.CylinderGeometry(.045, .055, .62, 6), c: new THREE.TorusGeometry(.24, .055, 5, 10, Math.PI) }; }
  const g = new THREE.Group(), pon = (geo, mt) => { const m = new THREE.Mesh(geo, mt); m.castShadow = true; m.renderOrder = 3; g.add(m); return m; }; pon(G_ESP.h, G_ESP.roca); pon(G_ESP.f, G_ESP.filo).castShadow = false; pon(G_ESP.m, G_ESP.roca); const c = pon(G_ESP.c, G_ESP.roca); c.position.y = .5; c.rotation.z = Math.PI; return g; }
const ESP_ANG = [[0, -96], [.21, -98], [.3, -30], [.36, 70], [.41, 128], [.44, 136], [.5, 3], [.56, -4], [9, -4]];
function espadaEnMano(y, d, p, L) { const g = espadaTierra(); g.visible = false; enPelea(g); let f = 0; const cin = VFX.estela(C_TAN, .16), A = V3(), B = V3(), D1 = V3(), pie = y.pos.clone().addScaledVector(d, .42), deshace = () => { for (let i = 0; i < 4; i++) VFX.esquirlas(A.copy(g.position).addScaledVector(D1, .5 + i * .55), 'esquirla', 0xff6a1a, 'roca', 4, .7, .8); VFX.escombros(g.position, 4, .7, .8); sc.remove(g); VFX.soltarEstela(cin); OSC = 0; };
  FTICK.push({ t: 0, fuera() { VFX.soltarEstela(cin); OSC = 0; }, f: (t, dt) => { const C = y.cg && y.cg.G; if (!vivo(y) || t > 1.36 || (t > .1 && !(C && C.n === 'espadon'))) { deshace(); return false; }
    if (y.jugador) OSC += ((t < .47 ? 1 : 0) - OSC) * Math.min(1, dt * (t < .47 ? 9 : 22));
    if (t > .1 && f < 1) { f = 1; VFX.marca(pie, 'grieta', 1.3, 0xff6a1a, 2.4); VFX.losas(pie, { r: .5, alto: .3, vida: .7 }); }
    if (t > .23 && f < 2) { f = 2; VFX.losas(pie, { r: .45, alto: .42, vida: .7 }); VFX.losas(pie, { r: .9, alto: .24, vida: .6 }); VFX.estallido(pie.clone().setY(.1), V3(d.x * .3, 1, d.z * .3), C_TAN, 1.6, .6); VFX.escombros(pie, 7, 1.1, 1); VFX.luz(pie.clone().setY(1), C_TAN, 7, .3); sacude(.35); sonido('metal', .8); }
    if (t >= .5 && f < 3) { f = 3; const q = y.pos.clone().addScaledVector(d, 1.7); VFX.losas(q, { tipo: 'linea', dir: d, r: Math.max(1, L - 1.7), alto: .5, vel: Math.max(6, (L - 1.7) / .3), vida: .95, tam: .24 }); VFX.losas(q, { tipo: 'abanico', dir: d, r: 1.6, ang: .9, alto: .3, vida: .7 }); VFX.estallido(q.setY(.2), d.clone().setY(.5), C_TAN, 1.8, .7); VFX.escombros(q, 6, 1.2, 1); sacude(.6); sacudeDir(V3(0, -1, 0), .6); }
    if (t < .1) return; g.visible = true; let i = 1; while (ESP_ANG[i][0] < t) i++; const [t0, a0] = ESP_ANG[i - 1], [t1, a1] = ESP_ANG[i], k = clamp((t - t0) / (t1 - t0), 0, 1), an = (a0 + (a1 - a0) * (t1 === .5 ? k * k : k)) * Math.PI / 180;
    y.B.L_Hand.getWorldPosition(A); y.B.R_Hand.getWorldPosition(B); g.position.copy(A).add(B).multiplyScalar(.5); if (t < .21) g.position.y -= (.21 - t) * 3; D1.copy(d).multiplyScalar(Math.cos(an)).setY(Math.sin(an)); g.quaternion.setFromUnitVectors(_s.set(0, 1, 0), D1); g.rotateY(Math.atan2(d.x, d.z)); g.position.addScaledVector(D1, -.05); if (t >= .5) g.position.y = Math.max(g.position.y, .22);
    if (cin && t > .24 && t < .58) cin.c.agrega(g.position.clone().addScaledVector(D1, 1.1), g.position.clone().addScaledVector(D1, 2.5)); } }); }
function espadon(y, r) { const c = 0xffb347, p = puntoEn(y, r, 9); y.mirarA({ pos: p }); cartel('¡ESPADÓN CELESTIAL!'); y.anim('Jump_Land', { una: 1, vel: 1.1, fade: .06, desde: .1 }); y.hacer({ dur: .8 });
  VFX.telegrafo(p, 2.6, .8, c); if (y.jugador) JUEGO.zoomP = .84; MOTOR.ev('espadon', { quien: y.def.n });
  const d = p.clone().sub(y.pos).setY(0); if (d.length() < .5) d.copy(frente(y)); const L = Math.max(3.5, d.length()); d.normalize(); const punta = p.clone().addScaledVector(d, .7), a = p.clone().addScaledVector(d, -L + .6); let sale = false; espadaEnMano(y, d, p, L);
  FTICK.push({ t: 0, f: (t, dt) => { if (t >= .5 && !sale) { sale = true; VFX.surco(a, punta, C_TAN, 1.25, 3.6, .37, 1); sonido('corte', .8); }
      if (sale && Math.random() < dt * 40) { const k = Math.min(1, (t - .5) / .37), q = a.clone().lerp(punta, k * k).setY(.3); VFX.sale('chispas', q, C_TAN, { dir: d.clone().multiplyScalar(-1).setY(.8), esc: .5, brillo: 2 }); }
      if (t < .87) return; congela(.08); sacude(.95); pulsoBloom(.25, .5); VFX.sale('chispasArr', p.clone().setY(.4), C_TAN, { esc: 1.3, brillo: 2 }); for (const [r1, h1] of [[.7, 1.25], [1.5, .8], [2.35, .42]]) VFX.losas(p, { r: r1, alto: h1, vel: 13, vida: 1.25, tam: .27 }); erupcion(p, 1.7); VFX.columnas(p, 8, 2.1, d, 1.5); VFX.escombros(p, 8, 1.4, 1.1); VFX.luz(p.clone().setY(1.5), 0xff8a2a, 8, .35); sonido('explosion_grave', .9);
      for (let i = 0; i < 3; i++) VFX.sale('chispas', punta.clone().setY(.5 + i * .5), C_TAN, { dir: d.clone().setY(.5 + i * .4), esc: .9, brillo: 2 });
      if (FUEGO) FUEGO.sparks(V3(p.x, .7, p.z), { count: 60, dir: d.clone().setY(.7).normalize(), spread: .6, speed: [4, 12], life: [.4, 1.1], flake: .2 });
      zonaLava(p, 2.2, 10, y); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 2.6) { o.recibir(34, y, 'fuerte', { emp: 7, c }); levantar(o, y, 2.6); } return false; } }); }
/* g152 · TIERRA ARDIENTE: fuego en el piso 3 s que quema a la rival (3 cada 0,5 s) */
const ARDEN = [];
function fuegoSuelo(p, r, de) { const q = V3(p.x, 0, p.z); VFX.marca(q, 'grieta', r * 1.25, 0xff6a1a, 3.6); ARDEN.push({ p: q, r, de, t: 3, tick: .25 }); }
function ardientes(dt) { for (let i = ARDEN.length - 1; i >= 0; i--) { const f = ARDEN[i]; f.t -= dt; f.tick -= dt; if (Math.random() < dt * 14) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * f.r; VFX.sale('llama', V3(f.p.x + Math.cos(a) * d, .15, f.p.z + Math.sin(a) * d), 0xffffff, { brillo: 1.4, esc: .8 }); }
    if (f.tick <= 0) { f.tick = .5; area(f.p, f.r, f.de, 3, 'zona', 0xff7a2a, { emp: 0, fuego: 1 }); } if (f.t <= 0) ARDEN.splice(i, 1); } }
/* g151 · INVOCACIONES: duran, apuntan solas con línea de visión y tienen alcance visible */
const INVOC = []; const G_CRI = new THREE.OctahedronGeometry(.32, 0);
function invocar(y, p) { const g = new THREE.Group(); let cri = new THREE.Mesh(G_CRI, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd070ff).multiplyScalar(2.2) })); { const c3 = VFX.nucleo(0xd070ff, .5, 'cristal'); if (c3) { cri = new THREE.Group(); cri.add(c3); } const lb = VFX.cuerpo('grimoire_1', 0xd070ff, 'metal', .7); if (lb) { lb.position.set(0, .85, 0); lb.rotation.x = -.5; g.add(lb); } } cri.scale.set(1.5, 2.4, 1.5);   /* g161 · cristal 3D y grimorio flotante */ cri.position.y = 1.5; g.add(cri); if (KIT.barrier_column) { const pie = KIT.barrier_column.clone(); pie.scale.multiplyScalar(.32); pie.position.set(0, 0, 0); g.add(pie); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x8a3aff, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.3); s.position.y = 1.5; g.add(s);
  const base = VFX.malla(15, 0xd070ff, true, 1.8); base.rotation.x = -Math.PI / 2; base.position.y = .1; g.add(base); const rango = VFX.aroFino(0xd070ff, 9, .45); rango.rotation.x = -Math.PI / 2; rango.position.y = .09;   /* g178 · alcance: línea fina (antes banda de vidrio) */ g.add(rango);
  g.position.copy(p); enPelea(g); g.scale.setScalar(.01); VFX.marca(p, 'runa', 2.4, 0xd070ff, 6.6); VFX.onda(p, 0xd070ff, 2, .45, 2.8); VFX.capas(p.clone().setY(1), 0xd070ff, .8, { onda: false }); VFX.sale('chispasArr', p.clone().setY(.3), 0xd070ff, { esc: 1.4, brillo: 2.4 }); INVOC.push({ g, cri, base, de: y, p: p.clone(), t: 6, tick: .7, sube: 0, nace: 0, luz: s }); MOTOR.ev('invocacion', { quien: y.def.n, n: 'Torreta arcana' }); }
function invocaciones(dt) { for (let i = INVOC.length - 1; i >= 0; i--) { const o = INVOC[i]; o.t -= dt; o.tick -= dt; o.nace = Math.min(1, o.nace + dt * 4); o.g.scale.setScalar(1 - Math.pow(1 - o.nace, 3)); o.cri.rotation.y += dt * (2.5 + (o.tick < .3 ? 14 : 0)); o.cri.position.y = 1.5 + Math.sin(T * 3) * .1; o.base.rotation.z += dt;
    { const carga = o.tick < .3 ? 1 - o.tick / .3 : 0; o.cri.scale.set(1.5 + carga * .5, 2.4 + carga * .6, 1.5 + carga * .5); o.luz.scale.setScalar(1.3 + carga * 1); }   /* se ve cargar cada disparo */
    o.sube -= dt; if (o.sube <= 0) { o.sube = .28; VFX.sale('magia', o.p.clone().add(V3(rnd(-.7, .7), .2, rnd(-.7, .7))), 0xd070ff, { esc: .5, arriba: 1 }); }
    if (o.tick <= 0) { o.tick = .8; const r = RIVALES(o.de).find(x => x.pos.distanceTo(o.p) < 9 && vista(o.p, x.pos)); if (r) { const desde = o.p.clone().setY(1.5), d = r.pecho().sub(desde).setY(0).normalize(); bala(o.de, d, { c: 0xd070ff, vel: 17, dmg: 6, vida: .7, tam: 1.2, desde }); VFX.sale('destello', desde, 0xd070ff, { esc: .5, brillo: 1.6 }); VFX.sale('chispas', desde, 0xd070ff, { dir: d, esc: .6, brillo: 2.4 }); VFX.luz(desde, 0xd070ff, 4, .15); } }
    if (o.t <= 0 || !vivo(o.de)) { VFX.onda(o.p, 0xd070ff, 1.8, .35); VFX.capas(o.p.clone().setY(1.4), 0xd070ff, .7, { onda: false }); VFX.sale('magia', o.p.clone().setY(1.2), 0xd070ff, { esc: 1.2 }); VFX.escombros(o.p, 4, .7, .6); sc.remove(o.g); INVOC.splice(i, 1); } } }
/* g154 · la Maga de antes (se guardan por si vuelven como cartas o mejoras) */
let KITS_VIEJOS_ATK = {};
const HABS_VIEJAS = { maga: [
    { n: 'Bomba arcana', i: '✺', cd: 6.5, d: 'Marca el piso donde va la rival y estalla (17, aturde).', f(y, r) { const a0 = y.acc; y.cds.hab = 0; y.st === 'libre' || y.libre(); KITS.maga.hab(y, r); return y.acc !== a0 ? true : false; }, bot: (y, r, L) => L < 10 },
    { n: 'Parpadeo arcano', i: '⟡', cd: 7, d: 'Saltas 6 m hacia donde apuntas y dejas una explosión (12) donde estabas.', f(y, r) { const a = y.pos.clone(); let d = y.aimDir ? y.aimDir.clone() : y.jugador ? (haciaRaton(y) || (y.quiere && y.quiere.lengthSq() > .05 ? y.quiere.clone().normalize() : null)) : null;
        if (!d) d = vivo(r) ? y.pos.clone().sub(r.pos).setY(0).normalize() : frente(y).multiplyScalar(-1); const p = a.clone().addScaledVector(d, 6); const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L);
        y.pos.copy(p); y.inv = .2; VFX.sale('destello', y.pecho(), 0xd070ff, { esc: 1 }); VFX.magia(y.pecho(), 0xd070ff, 1);
        setTimeout(() => { VFX.sale('aro', a.clone().setY(.06), 0xd070ff, { esc: 2.4 }); VFX.sale('nucleo', a.clone().setY(.8), 0xd070ff, { esc: 1.4 }); VFX.magia(a.clone().setY(.8), 0xd070ff, 1.3); VFX.golpeSuelo(a, 0xd070ff, 1, 'runa'); sacude(.3); area(a, 2.3, y, 12, 'fuerte', 0xd070ff, { emp: 6 }); }, 120); }, bot: (y, r, L) => L < 3.2 },
] };
/* g154 · REMATES: [multiplicador, ventana en s] y el combo que se muestra en la selección */
const REMATES = { 'Ráfaga cortante': [1.5, 1.2], 'Guadaña de mantis': [1.5, 1], 'Pisotón sísmico': [1.5, 1.4], 'Embestida': [1.5, 1.2], 'Tajo veloz': [1.6, 1], 'Abanico de cuchillas': [1.4, 1], 'Rayo celestial': [1.8, 1.2], 'Fénix': [1.3, 1.6], 'Torreta arcana': [1.3, 6.5],
  'Estrella fugaz': [1.5, 1.1], 'Lanza de luz': [1.3, 1], 'Enjambre': [1.5, 1.8], 'Hongo saltarín': [1.4, 1.6] };
const COMBOS = { tiradora: ['Ráfaga cortante contra un pilar (aturde 1,5 s) → Guadaña de mantis ×1,5 → Vendaval ×1,6', 'Salto del viento → ráfaga potenciada → 3.er golpe Filo del viento +12', 'Frenesí → Salto invisible → Ráfaga cortante ×1,5'], tanque: ['Gancho de cadena (aturde) → Pisotón sísmico (levanta) → Embestida ×1,5', 'Gancho (aturde) → Espadón celestial ×1,6 sobre lava'],
  agil: ['Torbellino (levanta) → Tajo veloz ×1,6', 'Paso sombra → contraataque ×1,6 → Abanico ×1,4'],
  maga: ['Fénix (derriba) → Rayo celestial ×1,8 + aturde', 'Prisión de hielo (2 s) → Ulti V ×1,6', 'Prisión de hielo → Torreta ×1,3'],
  sanadora: ['Lanza de luz (derriba) → Estrella fugaz ×1,5', 'Cualquier control → Ulti ×1,6'],
  domadora: ['Raíces (atrapa) → Hongo saltarín (levanta) → Enjambre ×1,5', 'Cualquier control → Ulti ×1,6'] };
const RIVALES = y => [JUEGO.yo, JUEGO.el].filter(o => o && o !== y && vivo(o));
const libreH = y => y.st === 'libre' || (y.st === 'accion' && y.acc && y.acc.combo && y.acc.t > (y.acc.corte || 0)) || y.st === 'guardia';
/* g150 · LEGIBILIDAD: al lanzar, la forma del poder destella en el piso con el color de la clase (piscina fija) */
const MARCAS = [];
function marcaHab(y, i, dir, pt, col, dur) { const A = (AP[y.def.kit] || [])[i]; if (!A) return; let m = MARCAS.find(x => !x.m.visible);
  if (!m) { if (MARCAS.length >= 6) m = MARCAS[0]; else { const mk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); mk.renderOrder = 4; sc.add(mk); m = { m: mk, t: 0 }; MARCAS.push(m); } }
  const g = A.t === 'linea' ? IND.linea.geometry : A.t === 'cono' ? conoGeo(A.an) : IND.circ.geometry; m.m.geometry = g; m.m.material.color.set(col || y.def.c).multiplyScalar(col ? 1 : 1.4); m.m.material.blending = col ? THREE.NormalBlending : THREE.AdditiveBlending; m.d = dur || .4; m.tele = !!dur; m.m.material.map = A.t === 'linea' ? TEX_LIN : TEX_AREA;   /* g178 · contorno fino (antes franja o disco de vidrio) */ m.m.material.needsUpdate = true;
  const ry = Math.atan2(dir.x, dir.z); m.m.rotation.set(0, 0, 0); m.t = 0; m.m.visible = true;
  if (A.t === 'linea') { m.m.position.set(y.pos.x, .14, y.pos.z); m.m.rotation.y = ry + Math.PI; m.m.scale.set(A.an, 1, A.alc); }
  else if (A.t === 'cono') { m.m.position.set(y.pos.x, .14, y.pos.z); m.m.rotation.y = ry; m.m.scale.setScalar(A.alc); }
  else { const c = A.t === 'circ' ? pt : y.pos; m.m.position.set(c.x, .14, c.z); m.m.scale.setScalar(A.an); } }
function marcas(dt) { for (const m of MARCAS) if (m.m.visible) { m.t += dt; const k = m.t / (m.d || .4); m.m.material.opacity = m.tele ? .22 + .4 * k + Math.sin(m.t * 30) * .06 : .55 * (1 - k) * (1 - k); if (k >= 1) m.m.visible = false; } }   /* telegrafía: se llena y titila hasta que sale */
/* estados visibles sobre las afectadas: estrellas si está aturdida, anillo helado si está lenta, burbuja hexagonal si tiene escudo */
function estados(f, dt) {
  if (!f.mk) f.mk = recicla('estados', () => { const g = new THREE.Group(); const est = []; for (let i = 0; i < 3; i++) { const s = VFX.malla(1, 0xffe07a, true, .42); est.push(s); g.add(s); } const hie = VFX.aroFino(0x4fc0ff, .7); hie.rotation.x = -Math.PI / 2; const esc = VFX.aroFino(0x4fc0ff, 1.05), hex = VFX.aroFino(0x4fc0ff, .92);   /* g178 · dos aros finos (antes dos calcos que sumaban hasta blanco) */
    const blo = VFX.aro3d(0x3aa8f0); blo.rotation.order = 'YXZ'; blo.rotation.x = Math.PI / 2 - .3; blo.visible = false;   /* g167 · anillo en lugar del bloque de vidrio celeste; los cristales de hieloEn siguen */
    sc.add(g); sc.add(hie); sc.add(esc); sc.add(hex); sc.add(blo); return { g, est, hie, esc, hex, blo }; });
  { const B = f.mk.blo, cg = (f.congT || 0) > 0 && vivo(f); B.visible = false; if (cg) { const k = Math.min(1, (f.congT0 = cg && !B._on ? 0 : (f.congT0 || 0) + dt) / .15); B._on = 1; B.position.set(f.pos.x, .95, f.pos.z); B.scale.setScalar(Math.max(.01, 1.15 * k)); B.rotation.y += dt * 3; if (Math.random() < .25) particula({ p: B.position.clone().add(V3(rnd(-.6, .6), rnd(-.5, .7), rnd(-.6, .6))), c: 0x5fc8ff, s0: .16, s1: 0, d: .4 }); } else B._on = 0; }   /* g154 · congelada */
  const M = f.mk, at = (f.aturT || 0) > 0 && (f.st === 'golpe' || f.st === 'caido') && vivo(f); if (f.aturT > 0) f.aturT -= dt;
  M.g.visible = at; if (at) { const pv = f.pechoV(); M.g.position.set(pv.x, ALTO * f.esc + .35 + f.y, pv.z); M.est.forEach((s, i) => { const a = T * 5 + i * 2.09; s.position.set(Math.cos(a) * .42, Math.sin(T * 9 + i) * .05, Math.sin(a) * .42); s.quaternion.copy(cam.quaternion); }); }
  M.hie.visible = f.buf.lento > 0 && vivo(f); if (M.hie.visible) { M.hie.position.set(f.pos.x, .12, f.pos.z); M.hie.rotation.z += dt * 1.5; M.hie.material.opacity = .5 + .2 * Math.sin(T * 6); }
  const es = (f.escudo || 0) > 0 && vivo(f) && f.st !== 'guardia'; M.esc.visible = M.hex.visible = es; if (es) { const p = f.pechoV(); M.esc.position.copy(p); M.hex.position.copy(p); M.esc.quaternion.copy(cam.quaternion); M.hex.quaternion.copy(cam.quaternion); M.hex.rotateZ(T * .8); M.esc.material.opacity = .55; M.hex.material.opacity = .35 + .1 * Math.sin(T * 4); }
}
function usarHab(y, r, i) {
  const H = (HABS[y.def.kit] || [])[i]; if (!H || !vivo(y)) return false; const k = 'h' + i;
  if ((y.cds[k] || 0) > 0 || !libreH(y) || (y.gcd || 0) > 0 || JUEGO.prep > 0) return false; if (y.st === 'guardia') y.libre();   /* g149 · enfriamiento global .45 s: gana quien elige bien, no quien toca todo */
  const dirM = y.aimDir ? y.aimDir.clone() : frente(y), ptM = y.aimPt ? y.aimPt.clone() : (vivo(r) ? r.pos.clone() : y.pos.clone());
  const C = CAST[H.n] || {};
  if (C.prep > 0 && !y.sinPrep) { const pr = C.prep * (y.jugador ? 1 : .6), dir = dirM.clone(), pt = ptM.clone(); y.libre(); y.cPrep.set(y.def.c); y.cara = Math.atan2(dir.x, dir.z);   /* g160 · PREPARACIÓN: la pose anticipa, si te aturden se corta */
    if (C.anim) y.anim(C.anim, { una: 1, vel: C.vel || 1.6, fade: .05, desde: C.desde || 0 }); else y.anim('Spell_Simple_Enter', { una: 1, vel: 1.8, fade: .05 });
    if (H.n === 'Embestida' && furia(y)) VFX.luz(y.pos.clone().setY(.8), 0xff4a20, 4, pr + .1); else if (POSTURA[y.def.kit]) { VFX.marca(y.pos, 'grieta', .95, 0xff6a1a, 1.4); VFX.losas(y.pos, { r: .5, alto: .13, vida: .5, tam: .16, cal: .7 }); VFX.polvo(y.pos, .7); } else { VFX.marca(y.pos, 'runa', 1.1, y.def.c, pr + .15, .5); VFX.sale('magia', y.mano ? y.mano() : y.pecho(), y.def.c, { esc: .5, brillo: 2 }); } if (C.inm && !POSTURA[y.def.kit]) { VFX.sale('aroV', y.pecho(), 0xffd45c, { esc: 1.1 }); }
    y.cds[k] = H.cd; y.gcd = MOTOR.reglas.gcd; marcaHab(y, i, dirM, ptM);
    y.hacer({ dur: pr + .03, prep: 1, inm: C.inm, hab: H.n, cdK: k, cd: H.cd, ev: [[pr, () => { y.acc.suelta = 1; y.libre(); y.aimDir = dir; y.aimPt = pt; y.sinPrep = 1; const ok = H.f(y, r); y.sinPrep = 0; y.aimDir = null; y.aimPt = null; trasHab(y, r, H, C, i, ok, dirM, ptM); }]] }); gesto(y, 'prep ' + H.n, { golpe: pr, dur: pr + .03 }); return true; }
  const ok = H.f(y, r); if (ok === false) return false; trasHab(y, r, H, C, i, ok, dirM, ptM, 1); return true;
}
function trasHab(y, r, H, C, i, ok, dirM, ptM, sinPrep) { const k = 'h' + i; if (ok === false) { if (!sinPrep) y.cds[k] = H.cd * .3; return; }
  if (C.inm && y.acc && y.st === 'accion') y.acc.inm = C.inm;   /* la inmunidad dura lo que dura el golpe */
  if (C.mueve && y.acc && y.st === 'accion' && !y.acc.mov) { const d = (y.aimDir || dirM).clone().setY(0).normalize(), v = C.mueve / Math.max(.12, (y.acc.dur || .3) * .45), t1 = Math.max(.12, (y.acc.dur || .3) * .45); y.acc.mov = t => t < t1 ? d.clone().multiplyScalar(v) : null; }   /* skills que te mueven */
  { y.cds[k] = ok === 'carga' ? .35 : H.cd; y.gcd = ok === 'carga' ? .12 : MOTOR.reglas.gcd; if (H.remate) y.remate = { x: H.remate, t: H.remT || 1.6, n: H.n, ya: 0 }; MOTOR.ev('hab', { quien: y.def.n, h: H.n, cd: H.cd }); if (y.aug && y.aug.eco && Math.random() < .22) { y.cds[k] = H.cd * .15; numero(y.pecho().add(V3(0, 1, 0)), '¡Eco!', 'cu'); VFX.sale('runa', y.pecho(), y.def.c, { esc: .8 }); } if (sinPrep) marcaHab(y, i, dirM, ptM); }
}
function cortaPrep(o) { if (o && o.acc && o.acc.prep && o.st === 'accion' && !o.acc.suelta && o.acc.ev.some(e => !e.ok)) prepCortada(o); }
function prepCortada(y) { const A = y.acc; if (!A || A.cortada) return; A.cortada = 1; if (A.cdK) y.cds[A.cdK] = (A.cd || 0) * .5; numero(y.pecho().add(V3(0, 1.3, 0)), '¡Cortada!', 'tx'); VFX.sale('humo', y.pecho(), 0x555566, { esc: .4, alfa: .5, brillo: 1 }); MOTOR.ev('cortada', { quien: y.def.n, h: A.hab }); }   /* g160 · te cortaron la preparación: recuperas la mitad del enfriamiento */
const HABS = {
  tanque: [
    { n: 'Embestida', i: '⛨', cd: 6, d: 'Carga con el escudo y aturde a la que choca.', f(y, r) { const a0 = y.acc; y.cds.hab = 0; y.st === 'libre' || y.libre(); KITS.tanque.hab(y, r); return y.acc !== a0 ? true : false; }, bot: (y, r, L) => L > 3 && L < 8 },
    { n: 'Pisotón sísmico', i: '⚒', cd: 7, d: 'Golpe al piso: una onda que avanza, pega 14 y frena 2,5 s.', f(y, r) { if (vivo(r) && dist(y, r) < 8) y.mirarA(r); const f = frente(y), p0 = y.pos.clone();
        const D = y.anim('Jump_Land', { una: 1, vel: 1.5, fade: .05, desde: .1 }); y.sqv += 10;
        y.hacer({ dur: Math.max(.5, D * .7), ev: [[.12, () => { sacude(.5); congela(.05); const ya = new Set();
          for (let k = 1; k <= 5; k++) setTimeout(() => { const p = p0.clone().addScaledVector(f, k * 1.05); VFX.sale('tierra', p, 0x8a7458, { arriba: 1, brillo: 1, esc: .7 + k * .08 }); VFX.polvo(p, .6 + k * .1); grieta(p, f); VFX.losas(p, { r: .3 + k * .1, alto: .22 + k * .09, vida: .8, tam: .19 + k * .02 });
            for (const o of RIVALES(y)) if (!ya.has(o) && o.y < .6 && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 1.35) { ya.add(o); o.recibir(14, y, 'leve', { emp: 1.5, c: C_TAN }); levantar(o, y, 2.6); o.buf.lento = 2.5; VFX.sale('chispasArr', o.pos.clone().setY(.3), C_TAN, { esc: 1.4 }); } }, k * 55); }]] }); }, bot: (y, r, L) => L < 4.6 },
    { n: 'Fortaleza', i: '◈', cd: 12, d: 'Escudo de 45 por 4 s y empuja lejos a quien esté cerca.', f(y, r) { y.escudo = (y.escudo || 0) + 45; y.escT = 4; y.anim('Shield_OneShot', { una: 1, vel: 1.3, fade: .06 }); y.sqv += 8;
        VFX.losas(y.pos, { r: .85, alto: .5, vida: 1, tam: .23 }); VFX.losas(y.pos, { r: 1.7, alto: .32, vida: .75, vel: 13 }); VFX.losas(y.pos, { r: 2.6, alto: .18, vida: .65, vel: 13, cal: .6 }); VFX.marca(y.pos, 'crater', 2.1, 0xff6a1a, 4); VFX.escombros(y.pos, 6, .9, .8); VFX.luz(y.pecho(), C_TAN, 6, .3); sacude(.35);   /* g161 · burbuja y escudos 3D */
        for (const o of RIVALES(y)) if (dist(o, y) < 3.2) o.recibir(8, y, 'fuerte', { emp: 11, c: 0xffd45c }); y.hacer({ dur: .45 }); }, bot: (y, r, L) => y.hp < y.hpMax * .72 && L < 4 },
  ],
  agil: [
    { n: 'Tajo veloz', i: '➹', cd: 4.5, d: 'Atraviesa a la rival de un tajo; no te pueden pegar mientras dura.', f(y, r) { const a0 = y.acc; y.cds.hab = 0; y.st === 'libre' || y.libre(); KITS.agil.hab(y, r); return y.acc !== a0 ? true : false; }, bot: (y, r, L) => L > 2.5 && L < 7 },
    { n: 'Abanico de cuchillas', i: '✧', cd: 6, d: 'Lanza 3 cuchillas que atraviesan (7 c/u).', f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Regular_C', { una: 1, vel: 2.2, fade: .05 });
        y.hacer({ dur: .32, ev: [[.08, () => { for (const a of [-.24, 0, .24]) bala(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { c: 0x7fd8ff, vel: 22, dmg: 7, vida: .5, atr: 1, largo: 2.2 }); VFX.sale('destello', y.mano(), 0x7fd8ff, { esc: .6 }); }]] }); }, bot: (y, r, L) => L < 8 },
    { n: 'Paso sombra', i: '☾', cd: 9, d: 'Aparece detrás de la rival; tu próximo golpe es contraataque (×1,6).', f(y, r) { const a = y.pos.clone(); let p;
        if (y.aimPt && !(vivo(r) && r.pos.distanceTo(y.aimPt) < 2.2)) p = y.aimPt.clone(); else if (vivo(r) && dist(y, r) < 10) { const b = frente(r).multiplyScalar(-1.3); p = r.pos.clone().add(b); } else p = y.pos.clone().addScaledVector(DIRA(y, r), 5);
        const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L);
        VFX.sale('humo', a.clone().setY(.8), 0x2a1f3a, { esc: .7, alfa: .9, brillo: 1 }); VFX.magia(a.clone().setY(1), 0xb08bff, .9);
        y.pos.copy(p); if (vivo(r)) y.mirarA(r); y.inv = .3; y.contra = 1.5; VFX.sale('humo', p.clone().setY(.8), 0x2a1f3a, { esc: .6, alfa: .8, brillo: 1 }); VFX.sale('destello', y.pecho(), 0xb08bff, { esc: .9 }); }, bot: (y, r, L) => L < 9 && L > 2 },
  ],
  maga: [
    { n: 'Fénix', i: '🔥', cd: 8, d: 'Invocas un fénix de fuego que vuela hasta donde apuntas y cae en picada: 16, derriba y deja fuego.', f(y, r) { const p = puntoEn(y, r, 10);
        y.mirarA({ pos: p }); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.5, fade: .05 }); VFX.sale('runa', y.pecho(), 0xffc04a, { esc: 1, brillo: 2.2 });
        y.hacer({ dur: .42, ev: [[.16, () => fenixV(y.pos.clone().add(frente(y).multiplyScalar(.7)), p, 0xffc04a, 0xff3a1a, .95, q => fenixCae(y, q, 1), 1.35)]] }); }, bot: (y, r, L) => L < 10 },
    { n: 'Rayo celestial', i: 'ϟ', cd: 6, d: 'Marcas un círculo y a los 0,55 s cae un rayo del cielo (18). Contra una rival controlada: ×1,8 y la aturde.', f(y, r) { const p = puntoEn(y, r, 10);
        y.mirarA({ pos: p }); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.9, fade: .05 }); VFX.sale('destello', y.mano(), 0xc68cff, { esc: .8, brillo: 2.6 }); y.hacer({ dur: .3 });
        aviso3d(p, 1.9, .55, 0x4a7cff, q => { VFX.rayoCielo(q, 0x4a7cff);   /* g164 · azul saturado como la referencia */ VFX.esquirlas(q.clone().setY(.5), 'cristal', 0xc68cff, 'energia', 10, 1, .7); sonido('rayo', .9); sacude(.5); pulsoBloom(.3, .7);
          for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 1.9) { const ct = ctrl(o); o.recibir(18, y, 'fuerte', { emp: 2, c: 0xc68cff }); if (ct && ct !== 'congelada') aturdir(o, .6, y); } }); }, bot: (y, r, L) => L < 10 },
    { n: 'Prisión de hielo', i: '❄', cd: 11, d: 'Un orbe de hielo que estalla y congela 2 s a quien atrapa (14). Ideal para preparar la ulti.', f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.8, fade: .05 });
        const boom = p => { const q = p.clone(); q.y = 0; VFX.capas(p, 0x9fe8ff, .5, { onda: false }); VFX.escombros(q, 5, .8, .8); VFX.sale('aro', q.clone().setY(.06), 0x9fe8ff, { esc: 2.6 }); VFX.magia(p, 0x9fe8ff, 1.1); VFX.sale('humo', p, 0x2a3a4a, { esc: .6, alfa: .45, brillo: 1 });
          for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 2.5) { o.recibir(8, y, 'leve', { emp: 0, c: 0x9fe8ff }); congelar(o, 2, y); } };
        y.hacer({ dur: .36, ev: [[.1, () => bala(y, d, { c: 0x9fe8ff, vel: 10, dmg: 14, vida: 1.1, tam: 2.4, fin: boom })]] }); }, bot: (y, r, L) => L < 10 },
  ],
  sanadora: [
    { n: 'Círculo de cura', i: '✚', cd: 8, d: 'Te curas 30 de a poco.', f(y, r) { const a0 = y.acc; y.cds.hab = 0; y.st === 'libre' || y.libre(); KITS.sanadora.hab(y, r); return y.acc !== a0 ? true : false; }, bot: (y, r, L) => y.hp < y.hpMax * .75 },
    { n: 'Lanza de luz', i: '⚚', cd: 7, d: 'Una lanza de luz en línea: 18 y derriba.', f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.7, fade: .05 });
        y.hacer({ dur: .4, ev: [[.12, () => { const a = y.pos.clone().addScaledVector(d, .6).setY(1.05), b = a.clone().addScaledVector(d, 9.5); if (!cuerpoVuela('lanza', 0xffd45c, 'luz', 2.4, a, b, .16, q => { VFX.esquirlas(q, 'esquirla', 0xffe48a, 'energia', 12, .9, .9); VFX.impactoFlip(q, C_SAN, 1.3); })) VFX.rayo(a, b, 0xfff2a0, 1.5, .22); for (const s of [-1, 1]) { const l = V3(-d.z, 0, d.x).multiplyScalar(.45 * s); cuerpoVuela('lanza', 0xffd45c, 'luz', 1.4, a.clone().add(l), b.clone().add(l.multiplyScalar(2.2)).addScaledVector(d, -1.5), .2); } /* g161 · haz de 3 lanzas */   /* g161 · lanza de luz 3D */ VFX.sale('destello', a, 0xfff2a0, { esc: .9 }); VFX.sale('chispas', b, 0xfff2a0, { dir: d });
          for (const o of RIVALES(y)) { const v = va.subVectors(o.pos, y.pos); v.y = 0; const t = v.dot(d); if (t > 0 && t < 9.8 && v.clone().addScaledVector(d, -t).length() < 1 && vista(y.pos, o.pos)) o.recibir(18, y, 'derriba', { emp: 5, c: 0xfff2a0 }); } sacude(.3); }]] }); }, bot: (y, r, L) => L < 9 },
    { n: 'Velo protector', i: '❂', cd: 11, d: 'Escudo de 35 por 5 s y te saca lentitud y achique.', f(y) { y.escudo = (y.escudo || 0) + 35; y.escT = 5; y.buf.lento = 0; y.buf.chico = 0; VFX.sale('runa', y.pecho(), 0xbff4ff, { esc: 1.1, brillo: 1.8 }); VFX.aro(y.pos, 0xbff4ff, 2.2); VFX.magia(y.pecho(), 0xfff2a0, 1.1); }, bot: (y, r, L) => y.hp < y.hpMax * .65 },
  ],
  domadora: [
    { n: 'Enjambre', i: '✷', cd: 6, d: 'Tres luciérnagas que persiguen a la rival.', f(y, r) { const a0 = y.acc; y.cds.hab = 0; y.st === 'libre' || y.libre(); KITS.domadora.hab(y, r); return y.acc !== a0 ? true : false; }, bot: (y, r, L) => L < 10 },
    { n: 'Raíces', i: '❦', cd: 8, d: 'Raíces salen del piso donde apuntas: 10 y la atrapan 1,2 s.', f(y, r) { const p = apunte(y, r); p.y = 0; const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L); if (p.distanceTo(y.pos) > 11) p.sub(y.pos).setLength(11).add(y.pos);
        y.mirarA({ pos: p }); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.6, fade: .05 }); y.hacer({ dur: .35 });
        aviso3d(p, 2, .6, 0x7ee05a, q => { VFX.sale('tierra', q, 0x5a7a34, { arriba: 1, brillo: 1, esc: 1.1 }); VFX.magia(q.clone().setY(.6), 0x9cf06a, 1.3); VFX.sale('aro', q.clone().setY(.06), 0x9cf06a, { esc: 2.2 }); VFX.polvo(q, 1.2);
          for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 2 && o.y < .6) { o.recibir(10, y, 'leve', { emp: 0, c: 0x9cf06a }); aturdir(o, 1.2, y); } }); }, bot: (y, r, L) => L < 9 },
    { n: 'Polen dorado', i: '✿', cd: 10, d: 'Te curas 22 y corres más rápido 3 s.', f(y) { cura(y, 22); y.buf.veloz = Math.max(y.buf.veloz, 3); VFX.magia(y.pecho(), 0xffe07a, 1.3); VFX.aro(y.pos, 0xffe07a, 2); }, bot: (y, r, L) => y.hp < y.hpMax * .7 || L > 8 },
  ],
};
HABS.fuerte = HABS.tanque;
/* g147 · 4.ª habilidad (tecla R en ratón / P en teclado) — esquema Lost Ark Q W E R */
HABS.tanque.push({ n: 'Gancho de cadena', i: '⛓', cd: 9, d: 'Lanza una cadena en línea: si engancha, te trae a la rival y la aturde.', f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Punch_Cross', { una: 1, vel: 1.6, fade: .05 });
    const hay = cadena3d(y, d);   /* g183 · la cadena sale con el gesto y llega a la punta justo en el instante del golpe (.12) */
    y.hacer({ dur: .4, ev: [[.12, () => { const a = y.pecho(), b = a.clone().addScaledVector(d, 8); let presa = 0; if (!hay) VFX.rayo(a, b, 0xffd45c, .5, .25); VFX.losas(y.pos, { tipo: 'abanico', dir: d.clone().negate(), r: 1, ang: .6, alto: .18, vida: .6 });
      for (const o of RIVALES(y)) { const v = va.subVectors(o.pos, y.pos); v.y = 0; const t = v.dot(d); if (t > 0 && t < 8.3 && v.clone().addScaledVector(d, -t).length() < 1.1 && vista(y.pos, o.pos)) { presa = 1; const o0 = o.pos.clone(); o.pos.copy(y.pos).addScaledVector(d, 1.5);
          cuerpoIni(o); o.cg.arr = { t: 0, d: .13, k: 1, x: o0.x - o.pos.x, z: o0.z - o.pos.z, fin: () => { golpeRoca(o.pos, .9); VFX.polvo(o.pos, .8); } };   /* su posición ya es la nueva: el cuerpo, la barra y las chispas salen de donde se la ve y llegan juntos */
          if (hay) hay.presa = o; o.recibir(10, y, 'leve', { emp: 0, c: C_TAN }); aturdir(o, .7, y); VFX.impacto(o.pechoV(), d.clone().negate(), C_TAN, true); } }
      if (!presa) { VFX.sale('chispas', b, C_TAN, { dir: d.clone().negate() }); VFX.estallido(b, d, C_TAN, .9, .5); } }]] }); }, bot: (y, r, L) => L > 4 && L < 8 });
HABS.agil.push({ n: 'Torbellino', i: '❋', cd: 8, d: 'Giras con las espadas: 3 cortes alrededor tuyo y el último levanta.', f(y) { y.anim('Sword_Regular_C', { una: 1, vel: 2.4, fade: .04 }); let k = 0;
    y.hacer({ dur: .62, estela: [0, .55, 'R_Hand', 0x7fd8ff], ev: [0, 1, 2].map(i => [.08 + i * .17, () => { y.cara += 2.1; VFX.sale('remolino', y.pos.clone().setY(.8), 0x9fe8ff, { esc: 1.2, brillo: 1.4 }); VFX.sale('aro', y.pos.clone().setY(.07), 0x7fd8ff, { esc: 2.3 });
      for (const o of RIVALES(y)) if (dist(o, y) < 2.8) { o.recibir(6, y, i === 2 ? 'fuerte' : 'leve', { emp: i === 2 ? 3 : 1, c: 0x7fd8ff }); if (i === 2) levantar(o, y, 1.8); } }]) }); }, bot: (y, r, L) => L < 2.6 });
HABS.maga.push({ n: 'Torreta arcana', i: '⛫', cd: 14, d: 'Invocas un cristal 6 s donde apuntas: dispara solo a la rival si la ve (alcance 9 m).', f(y, r) { const p = apunte(y, r); p.y = 0; if (p.distanceTo(y.pos) > 9) p.sub(y.pos).setLength(9).add(y.pos); const L = Math.hypot(p.x, p.z); if (L > ARENA - .5) p.multiplyScalar((ARENA - .5) / L);
    y.mirarA({ pos: p }); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.7, fade: .05 }); y.hacer({ dur: .45, ev: [[.3, () => { invocar(y, p); if (y.aug && y.aug.doble) { const lado = V3(-(p.z - y.pos.z), 0, p.x - y.pos.x).setLength(1.8); invocar(y, p.clone().add(lado)); } }]] }); }, bot: (y, r, L) => L < 10 });
HABS.sanadora.push({ n: 'Estrella fugaz', i: '✦', cd: 7, d: 'Una estrella que atraviesa (14) y te cura 10 si pega.', f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.8, fade: .05 });
    y.hacer({ dur: .34, ev: [[.08, () => bala(y, d, { c: 0xfff2a0, vel: 18, dmg: 14, vida: .7, atr: 1, roba: 10, tam: 1.6 })]] }); }, bot: (y, r, L) => L < 11 });
HABS.domadora.push({ n: 'Hongo saltarín', i: '🍄', cd: 9, d: 'Tira un hongo donde apuntas: a los 0,8 s explota y levanta por el aire (12).', f(y, r) { const p = apunte(y, r); p.y = 0; if (p.distanceTo(y.pos) > 10) p.sub(y.pos).setLength(10).add(y.pos); y.mirarA({ pos: p }); y.anim('OverhandThrow', { una: 1, vel: 1.7, fade: .05 }); y.hacer({ dur: .35 });
    aviso3d(p, 2, .8, 0xff9a3c, q => { VFX.sale('polvo', q.clone().setY(.1), 0xd8d0c0, { arriba: 1, esc: 1.4, alfa: .6, brillo: 1 }); VFX.magia(q.clone().setY(.5), 0xff9a3c, 1.3); VFX.sale('aro', q.clone().setY(.06), 0xff9a3c, { esc: 2.2 }); sacude(.3);
      for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - q.x, o.pos.z - q.z) < 2) { o.recibir(12, y, 'leve', { emp: 1, c: 0xff9a3c }); levantar(o, y, 2.4); } }); }, bot: (y, r, L) => L < 9 });
HABS.tiradora = [
  { n: 'Salto del viento', i: '↻', cd: 3.5, d: 'Ruedas 3,4 m hacia donde apuntas, recargas tus ráfagas y la próxima pega 16 y atraviesa.', f(y, r) { return voltereta(y, r); }, bot: (y, r, L) => L < 4 || (L > 9 && L < 12) },
  { n: 'Ráfaga cortante', i: '⇥', cd: 9, d: 'Un tornado de aire que empuja 3 m: si la rival choca contra un pilar o el borde, queda aturdida 1,5 s.', f(y, r) { condena(y, r); }, bot: (y, r, L) => L < 8 },
  { n: 'Guadaña de mantis', i: '⚔', cd: 7, d: 'Te lanzas 4 m con las garras: dos tajos (9 + 12) que frenan, y tu próxima ráfaga sale potenciada.', f(y, r) { guadana(y, r); }, bot: (y, r, L) => L < 4.5 },
  { n: 'Frenesí de mantis', i: '☾', cd: 16, d: '6 s: pegas 35 % más, el Salto del viento se recarga al doble de rápido y te deja casi invisible 1 s.', f(y) { horaFinal(y); }, bot: (y, r, L) => L < 9 },
];
/* =====================================================================
   g160 · CASTEO estilo Lost Ark. prep = segundos de preparación (pose + brillo del color de la clase; si te aturden
   o haces dash se corta y recuperas la mitad del enfriamiento) · inm = 'empuje' (no te mueven ni te derriban) o
   'paralisis' (además no te aturden ni congelan) · mueve = metros que avanzas mientras pegas (negativo = retrocedes).
   ===================================================================== */
const castTxt = n => { const C = CAST[n]; if (!C) return ''; const t = []; if (C.inm === 'paralisis') t.push('<i class="inm p">Imparable</i>'); else if (C.inm === 'empuje') t.push('<i class="inm e">Inamovible</i>'); if (C.mueve > 0) t.push('<i class="inm m">Avanza</i>'); return t.length ? ' ' + t.join(' ') : ''; };
const CAST = {
  /* Tanque: todo con súper armadura */
  'Embestida': { prep: .14, anim: 'Punch_Enter', vel: 2, inm: 'paralisis' }, 'Pisotón sísmico': { prep: .22, anim: 'Punch_Enter', vel: 1.6, inm: 'paralisis', mueve: .6 },
  'Fortaleza': { inm: 'paralisis' }, 'Gancho de cadena': { prep: .16, anim: 'Sword_Block', vel: 2, inm: 'empuje' },
  /* Asesina */
  'Garrazo': { prep: .07, anim: 'Sword_Block', vel: 3, inm: 'empuje' }, 'Corte en cono': { prep: .1, anim: 'Sword_Block', vel: 2.6, inm: 'empuje', mueve: .9 },
  /* Maga */
  'Fénix': { prep: .2, anim: 'Crouch_Idle_Loop', vel: 2 }, 'Rayo celestial': { prep: .12 }, 'Prisión de hielo': { prep: .18 }, 'Torreta arcana': { prep: .25, anim: 'Interact', vel: 2.2 },
  /* Elementalista */
  'Bola de fuego': { prep: .16, mueve: -.35 }, 'Ventisca': { prep: .24, anim: 'Crouch_Idle_Loop', vel: 2 }, 'Bombas de luz': { prep: .12 },
  /* Sanadora */
  'Semillas de luz': { prep: .22, anim: 'Farm_PlantSeed', vel: 3, desde: .3 }, 'Santuario': { prep: .3, anim: 'Crouch_Idle_Loop', vel: 2, inm: 'empuje' }, 'Lanza de luz': { prep: .2, inm: 'empuje', mueve: -.5 },
  /* Tiradora */
  'Ráfaga cortante': { prep: .14, inm: 'empuje' }, 'Guadaña de mantis': { prep: .08, anim: 'Sword_Block', vel: 3, inm: 'empuje' },
};
/* =====================================================================
   g159 · SEGUNDO CLIC por clase (clic derecho / Shift / botón del celular). El Tanque sigue cubriéndose y además refleja.
   ===================================================================== */
const SEG = {}, SEG_VIEJOS = {}, SEG_ICO = { agil: 'tajo', maga: 'mira', domadora: 'hielo', sanadora: 'cura', tiradora: 'cuchillas' };
function usarSeg(y, r) { const S = SEG[y.def.kit]; if (!S || (y.segCd || 0) > 0 || !libreH(y) || JUEGO.prep > 0 || !vivo(y)) return false; if (y.st !== 'libre') y.libre(); MOTOR.ev('seg', { quien: y.def.n, n: S.n }); if (S.carga) { y.cargaS = .0001; S.ini(y); } else { y.segCd = S.cd; S.f(y, r); } return true; }
SEG.agil = { n: 'Tajo frontal', i: '⟋', cd: 4.5, d: 'Dash largo de 5,5 m hacia donde apuntas (10). Si alcanzas a la rival, la lanza por el aire.', bot: (y, r, L) => L > 1.2 && L < 5,
  f(y, r) { const d = DIRA(y, r), a = y.pos.clone(), dest = a.clone(); y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Dash_RM', { una: 1, vel: 2.2, fade: .03 }); sonido('dash', .8); sonido('tajo', .6);
    for (let s = .2; s <= 5.5; s += .2) { const q = a.clone().addScaledVector(d, s); if (Math.hypot(q.x, q.z) > ARENA - .4 || ROCAS.some(p => Math.hypot(q.x - p.x, q.z - p.z) < p.r + .5)) break; dest.copy(q); }
    const ya = new Set(), cin = cintasE()[7]; cin.color(C_ASE2); golpeSombra(a, .7); y.hacer({ dur: .3 }); const A = y.acc;
    FTICK.push({ t: 0, f: t => { if (y.acc !== A || !vivo(y)) return false; const k = Math.min(1, t / .22), y0 = y.pos.clone(); y.pos.lerpVectors(a, dest, 1 - (1 - k) * (1 - k)); cin.agrega(y.pos.clone().setY(.95), y.pos.clone().setY(1.15));
      const v = y.pos.clone().sub(y0).setY(0), L = v.length(); for (const o of RIVALES(y)) if (!ya.has(o)) { const w = o.pos.clone().sub(y0).setY(0), u = clamp(w.dot(d), 0, L + .7); if (w.addScaledVector(d, -u).length() > 1) continue; ya.add(o);   /* tramo recorrido en este cuadro: no la saltea aunque el cuadro sea largo */
        if (o.recibir(10, y, 'leve', { emp: 0, c: C_ASE }) && vivo(o)) { levantar(o, y, 1.5); golpeSombra(o.pos, 1); VFX.filo(o.pecho(), d, C_ASE, 2.2, .24, 1.2); sonido('metal', .7); congela(.06); sacude(.3); } }
      if (k >= 1) { VFX.onda(y.pos, C_ASE, 1.2, .3); return false; } } }); } };
SEG_VIEJOS.maga = { n: 'Nova de escarcha', i: '❆', cd: 7, d: 'Estalla escarcha a tu alrededor: 8 de daño y frena 2 s a quien esté cerca.', bot: (y, r, L) => L < 3,
  f(y) { y.anim('Spell_Simple_Enter', { una: 1, vel: 1.8, fade: .05 }); y.hacer({ dur: .25 }); sonido('hielo', .7); VFX.onda(y.pos, 0x9fe8ff, 3, .4, 2.4); VFX.marca(y.pos, 'runa', 2.8, 0x9fe8ff, 1.5, .4); VFX.sale('chispasArr', y.pos.clone().setY(.3), 0x9fe8ff, { esc: 1.2, brillo: 2 });
    for (const o of RIVALES(y)) if (dist(o, y) < 3) { o.recibir(8, y, 'leve', { emp: 4, c: 0x9fe8ff }); o.buf.lento = 2; } } };
SEG.maga = { n: 'Orbe cargado', i: '◉', cd: 5, max: 4, carga: 1, d: 'Mantén apretado para cargar (hasta 4 s) y suelta: un orbe arcano que crece con la carga (8 a 32) y empuja lejos. Cargando caminas más lento.', bot: (y, r, L) => L > 3 && L < 9,
  ini(y) { y.anim('Crouch_Idle_Loop', { fade: .12 }); sonido('hechizo', .5); y.cargaL = 0; y.cargaFull = 0; },
  tick(y, dt, k) { y.buf.lento = Math.max(y.buf.lento || 0, .1); if (y.jugador) { const a = haciaRaton(y); if (a) y.cara = Math.atan2(a.x, a.z); } y.cargaL -= dt; const m = y.mano ? y.mano() : y.pecho();
    if (y.cargaL <= 0) { y.cargaL = .07; VFX.sale('magia', m, k >= 1 ? 0xffffff : 0xd070ff, { esc: .3 + k * .9, brillo: 1.5 + k * 1.5 }); if (Math.random() < .5) VFX.sale('chispas', m, 0xd070ff, { esc: .25 + k * .4, brillo: 2 }); }
    if (k >= 1 && !y.cargaFull) { y.cargaFull = 1; sonido('ding', .9, 0); VFX.capas(m, 0xd070ff, .4, { onda: false }); numero(y.pecho().add(V3(0, 1.4, 0)), 'CARGA MÁXIMA', 'cu'); } },
  suelta(y, r, k) { y.segCd = SEG.maga.cd; const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.8, fade: .04 }); y.hacer({ dur: .3 }); const dmg = Math.round(8 + 24 * k), emp = 4 + 14 * k;
    sonido(k > .7 ? 'explosion' : 'hechizo', .5 + k * .5); if (k > .7 && y.jugador) { congela(.06); sacude(.35); }
    const boom = p => { const q = V3(p.x, 0, p.z); VFX.capas(p, 0xd070ff, .4 + k * .6, { onda: true }); VFX.marca(q, 'runa', 1.2 + k * 1.4, 0xd070ff, 1.5, .4); if (k > .5) VFX.escombros(q, Math.round(3 + k * 5), .8, .7); };
    bala(y, d, { c: k >= 1 ? 0xf0c0ff : 0xd070ff, vel: 14 + k * 6, dmg, vida: .9, tam: 1.3 + k * 1.9, tipo: k > .7 ? 'fuerte' : 'leve', fin: boom, pega: o => { o.emp.addScaledVector(d, emp); if (k > .7) numero(o.pecho().add(V3(0, 1.4, 0)), '¡ORBE MÁXIMO!', 'combo'); } }); } };
SEG.domadora = { n: 'Lanza de hielo', i: '⟊', cd: 4, d: 'Un carámbano que atraviesa (8) y frena 1,5 s. Deja a la rival lista para la Bola de fuego.', bot: (y, r, L) => L < 9,
  f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 2, fade: .05 }); sonido('hielo', .5);
    y.hacer({ dur: .25, ev: [[.08, () => { for (const a of [-.11, .11]) bala(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { c: 0x4fc0ff, vel: 23, dmg: 2, vida: .45, atr: 1, largo: 1.5, tam: .8, cu: 'hielo', mt: 'luz', esq: 'cristal' }); return bala(y, d, { c: 0x4fc0ff, vel: 24, dmg: 8, vida: .5, atr: 1, largo: 2, cu: 'hielo', mt: 'luz', esq: 'cristal', pega: o => { o.buf.lento = Math.max(o.buf.lento || 0, 1.5); VFX.sale('chispas', o.pecho(), 0x9fe8ff, { esc: .6 }); VFX.escarcha(o.pos, 1.2, 2.2); }, fin: q => VFX.escarcha(q, .9, 1.8) }); }]] }); } };   /* g161 · ráfaga de 3 carámbanos */
SEG.sanadora = { n: 'Pulso de luz', i: '◎', cd: 6, d: 'Un pulso que te cura 8 y empuja lejos a quien esté pegada a ti (6).', bot: (y, r, L) => L < 2.4,
  f(y) { y.anim('Spell_Simple_Enter', { una: 1, vel: 1.8, fade: .05 }); y.hacer({ dur: .25 }); sonido('hechizo', .5); cura(y, 8); VFX.onda(y.pos, 0xfff2a0, 2.6, .35, 2.4); VFX.esquirlas(y.pecho(), 'esquirla', 0xfff2a0, 'energia', 10, .9, .6); VFX.capas(y.pecho(), 0xfff2a0, .45, { onda: false });
    for (const o of RIVALES(y)) if (dist(o, y) < 2.6) o.recibir(6, y, 'fuerte', { emp: 12, c: 0xfff2a0 }); } };
SEG.tiradora = { n: 'Garra de viento', i: '≋', cd: 4, d: 'Una ráfaga ancha que atraviesa (10) y empuja hacia atrás. Te saca a la rival de encima.', bot: (y, r, L) => L < 4,
  f(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Regular_B', { una: 1, vel: 2.2, fade: .04 }); sonido('corte', .8);
    y.hacer({ dur: .28, ev: [[.08, () => { VFX.filo(y.pecho().addScaledVector(d, 1.8), d, C_TIR2, 3, .28, 1.25); VFX.onda(y.pos, C_TIR2, 1.5, .35); bala(y, d, { c: C_TIR2, vel: 20, dmg: 10, vida: .45, atr: 1, largo: 1.6, tam: 1.6, cu: 'tajo', mt: 'luz', pega: o => { o.emp.addScaledVector(d, 9); golpeViento(o.pos, 1); } }); }]] }); } };
SEG.fuerte = undefined;
/* =====================================================================
   g158 · ÁGIL = ASESINA (Lost Ark) y DOMADORA = ELEMENTALISTA (Hechicera de Lost Ark). Los kits viejos quedan en HABS_VIEJAS.
   ===================================================================== */
HABS_VIEJAS.agil = HABS.agil.slice(); HABS_VIEJAS.domadora = HABS.domadora.slice();
const C_ASE = 0xb08bff, C_ASE2 = 0x7a3cff;   /* g174 · ASE2: violeta profundo para estelas */
function golpeSombra(p, k = 1) { p = V3(p.x, 0, p.z); VFX.onda(p, C_ASE, 1.4 * k, .35); VFX.marca(p, 'grieta', 1.5 * k, C_ASE2, 1.8); VFX.sale('chispasArr', p.clone().setY(.4), C_ASE, { esc: .8 * k, brillo: 2 }); }   /* g174 · dónde sale o cae la Asesina: aro de arcos, grieta y chispas */
function garrazo(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); const a = y.pos.clone(); let paso = 2; if (vivo(r)) { const v = r.pos.clone().sub(a).setY(0), t = v.dot(d); if (t > 0 && v.clone().addScaledVector(d, -t).length() < 1.2) paso = Math.max(0, Math.min(2, t - .9)); } const dest = a.clone().addScaledVector(d, paso);   /* g160 · frena delante de la rival */ y.anim('Zombie_Scratch', { una: 1, vel: 2.4, fade: .03, desde: .32 });   /* g160 · zarpazo real (UAL2) */ sonido('tajo', .9); y.inv = Math.max(y.inv || 0, .12);
  FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .12); y.pos.lerpVectors(a, dest, 1 - Math.pow(1 - k, 2)); return k < 1; } });
  y.hacer({ dur: .34, ev: [[.1, () => { const p = y.pecho().addScaledVector(d, 1.7); VFX.filo(p, d.clone().applyAxisAngle(V3(0, 1, 0), .5), C_ASE, 2.8, .26, 1.6); VFX.filo(p, d.clone().applyAxisAngle(V3(0, 1, 0), -.5), C_ASE, 2.6, .22, 1.5); VFX.marca(p, 'grieta', 1.5, C_ASE2, 1.8); VFX.sale('chispas', p, C_ASE, { dir: d, esc: 1, brillo: 2.4 });
    for (const o of RIVALES(y)) if (enCono(y, o, 2.8, .9)) { o.recibir(14, y, 'derriba', { emp: 4, c: C_ASE }); sonido('metal', .8); congela(.07); sacude(.35); VFX.luz(o.pecho(), C_ASE, 6, .18); golpeSombra(o.pos, 1); } }]] }); }
function doblePaso(y, r) { y.pasoN = (y.pasoN ?? 2) - 1; let d = y.aimDir ? y.aimDir.clone() : y.jugador ? (haciaRaton(y) || (y.quiere && y.quiere.lengthSq() > .05 ? y.quiere.clone().normalize() : null)) : null;
  if (!d) d = vivo(r) ? r.pos.clone().sub(y.pos).setY(0).normalize() : frente(y); const a = y.pos.clone(), dest = a.clone().addScaledVector(d, 4.2); { const L = Math.hypot(dest.x, dest.z); if (L > ARENA - .4) dest.multiplyScalar((ARENA - .4) / L); }
  for (const p of ROCAS) { const v = V3(dest.x - p.x, 0, dest.z - p.z), L = v.length(); if (L < p.r + .5) dest.set(p.x, 0, p.z).addScaledVector(v.normalize(), p.r + .55); }
  const g = cloneSk(y.root); g.traverse(m => { if (m.isMesh) { m.material = SOMBRA_MAT; m.castShadow = false; } }); enPelea(g); FTICK.push({ t: 0, f: t => { g.traverse(m => { if (m.isMesh) m.visible = t < .35; }); if (t > .35) { sc.remove(g); return false; } } });   /* sombra que queda atrás */
  y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Dash_RM', { una: 1, vel: 2.4, fade: .03 }); y.inv = Math.max(y.inv || 0, .2); sonido('dash', .7); const cin = cintasE()[7]; cin.color(C_ASE2); golpeSombra(a, .8);
  FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .16); y.pos.lerpVectors(a, dest, 1 - Math.pow(1 - k, 3)); cin.agrega(y.pos.clone().setY(.4), y.pos.clone().setY(1.5)); if (k >= 1) VFX.onda(y.pos, C_ASE, 1.2, .3); return k < 1; } }); y.hacer({ dur: .18 });
  VFX.sale('humo', a.clone().setY(.5), 0x2a1f3a, { esc: .5, alfa: .7, brillo: 1 }); if (y.pasoN > 0) { numero(y.pecho().add(V3(0, 1, 0)), '1 paso más', 'tx'); return 'carga'; } y.pasoN = 2; return true; }
/* g175 · R al estilo de la W de Talon: 5 orbes en abanico (0,3 s de ida), quietos 0,48 s, y vuelven al cuerpo. Ida 4 c/u; la vuelta pega 10 una sola vez entre todos. Las dos frenan 1,5 s */
const CONO = { ida: .3, quieta: .48, vel: 30, vuelta: 26 };
function corteCono(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Sword_Regular_C', { una: 1, vel: 2.2, fade: .05 }); sonido('corte', .9);
  y.hacer({ dur: .32, ev: [[.08, () => { const grupo = new Set(); for (const a of [-.42, -.21, 0, .21, .42]) { const B = bala(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { c: C_ASE2, vel: CONO.vel, dmg: 4, vida: 4, atr: 1, tam: .7, cu: 'orbe', pega: o => { if (o.st !== 'guardia') { o.buf.lento = Math.max(o.buf.lento || 0, 1.5); VFX.sale('chispas', o.pecho(), C_ASE, { esc: .5, brillo: 2 }); } } }); B.cono = { grupo, k: 0 }; }
    VFX.filo(y.pecho().addScaledVector(d, 1.6), d, C_ASE, 2.4, .24, 1.2); }]] }); }
function conoPaso(o, dt) { const C = o.cono, p = o.g.position; o.f = 1;   /* fase por tiempo: ida que frena → quieta → vuelta */
  if (!C.k) { const u = o.t / CONO.ida; if (u >= 1 || ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r + .25) || Math.hypot(p.x, p.z) > ARENA - .2) { C.k = 1; C.t = 0; } else { o.f = Math.max(.05, 1 - u * u); return; } }
  if (C.k === 1) { o.f = 0; C.t += dt; if (C.t < CONO.quieta) return; C.k = 2; o.ya = C.grupo; o.dmg = 10; o.f = 1; if (o.de === JUEGO.yo) sonido('corte', .3); }
  const w = o.de.pecho().sub(p), L = w.length(); if (L < .7 || !vivo(o.de)) { C.fin = 1; return; } o.v.copy(w.setLength(CONO.vuelta)); }
const MARCAS_D = [];
function corteDimensional(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; const p = puntoEn(y, r, 9), a = y.pos.clone(); cartel('¡CORTE DIMENSIONAL!'); sonido('rayo', .7); sonido('tajo', 1, 0);
  VFX.sale('humo', a.clone().setY(.8), 0x2a1f3a, { esc: .8, alfa: .9, brillo: 1 }); VFX.magia(a.clone().setY(1), C_ASE, 1.2); y.pos.copy(p); y.inv = .5; if (vivo(r) && dist(y, r) < 6) y.mirarA(r);
  y.anim('Sword_Regular_Combo', { una: 1, vel: 2.2, fade: .03, desde: .45 }); y.hacer({ dur: .5 }); const d = frente(y);
  for (const k of [-.5, .5]) VFX.filo(p.clone().setY(1.1), d.clone().applyAxisAngle(V3(0, 1, 0), k), C_ASE, 3.6, .3, .9);   /* g167 · dos cortes cortos al frente, sin halo */ VFX.marca(p, 'grieta', 3, C_ASE, 4, .3); VFX.escombros(p, 8, 1, 1); VFX.luz(p.clone().setY(1.5), C_ASE, 9, .35);
  congela(.09); sacude(.75); pulsoBloom(.35, .7); impactoUlt(p, C_ASE, 2.2);
  for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 2.6) { o.recibir(22, y, 'derriba', { emp: 5, c: C_ASE }); const tg = VFX.telegrafo(o.pos, 1.6, 5, C_ASE), cr = VFX.nucleo(C_ASE, .7, 'cristal'); if (cr) enPelea(cr); MARCAS_D.push({ o, de: y, t: 0, tg, cr }); VFX.esquirlas(o.pecho(), 'cristal', C_ASE, 'energia', 10, .9, .6); numero(o.pecho().add(V3(0, 1.6, 0)), 'MARCADA · 5 s', 'tx'); } }
function marcasD(dt) { for (let i = MARCAS_D.length - 1; i >= 0; i--) { const M = MARCAS_D[i]; M.t += dt; if (M.tg && M.tg.m) M.tg.m.position.set(M.o.pos.x, .1, M.o.pos.z); if (M.cr) { M.cr.position.set(M.o.pos.x, 2.5 + Math.sin(M.t * 4) * .12, M.o.pos.z); M.cr.rotation.y += dt * (2 + M.t * 1.5); M.cr.scale.setScalar(.7 + M.t * .08); }
    if (Math.random() < dt * 6) VFX.sale('magia', M.o.pecho(), C_ASE, { esc: .4 });
    if (M.t >= 5 || !vivo(M.o)) { MARCAS_D.splice(i, 1); if (M.cr) { VFX.disolver(M.cr, .25); VFX.esquirlas(M.cr.position, 'cristal', C_ASE, 'energia', 14, 1.1, .8); } if (!vivo(M.o)) continue; const p = M.o.pos.clone(); VFX.capas(M.o.pecho(), C_ASE, 1, { onda: true }); VFX.marca(p, 'runa', 2.4, C_ASE, 2.5, .3); VFX.escombros(p, 6, 1, .9); sonido('estalla', 1); sacude(.5); congela(.06);
      numero(M.o.pecho().add(V3(0, 1.7, 0)), '¡DETONACIÓN!', 'combo'); M.o.recibir(24, M.de, 'fuerte', { emp: 4, c: C_ASE }); } } }
HABS.agil = [
  { n: 'Garrazo', i: '⟋', cd: 5, d: 'Corte rápido hacia adelante que derriba al piso (14).', f(y, r) { garrazo(y, r); }, bot: (y, r, L) => L < 3 },
  { n: 'Doble paso', i: '»', cd: 7, d: 'Dash de 4 m con 2 cargas seguidas; deja una sombra atrás y no te pueden pegar mientras pasas.', f(y, r) { return doblePaso(y, r); }, bot: (y, r, L) => L > 5 || y.hp < y.hpMax * .4 },
  { n: 'Corte en cono', i: '✧', cd: 6, d: 'Abanico de 5 orbes de sombra (4 c/u): se detienen medio segundo y vuelven a ti (10). A la ida y a la vuelta frenan 1,5 s.', f(y, r) { corteCono(y, r); }, bot: (y, r, L) => L < 6 },
  HABS_VIEJAS.agil[2],
];
KITS.agil.sup = corteDimensional;
/* g161 · Paso sombra con cuerpo: queda tu sombra 3D donde estabas y estallan esquirlas de cristal donde apareces (el original queda en HABS_VIEJAS.agil[2]) */
HABS.agil[3] = Object.assign({}, HABS_VIEJAS.agil[2], { f(y, r) { const a = y.pos.clone(), v = HABS_VIEJAS.agil[2].f(y, r); if (y.pos.distanceTo(a) > .5) { fantasma(y, a, .55); golpeSombra(a, .8); golpeSombra(y.pos, 1.2); } return v; } });
/* ---------- ELEMENTALISTA ---------- */
const C_FUE = 0xff6a1a, C_HIE = 0x9fe8ff, C_LUZ = 0xffe066;
function bolaFuego(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.7, fade: .05 }); sonido('fuego', .9);
  y.hacer({ dur: .38, ev: [[.12, () => { const fin = p => { const q = V3(p.x, 0, p.z); if (!fuegoEstalla(q, 1)) { VFX.explosion(q, C_FUE, 2.2); sonido('explosion', .8); } VFX.golpeSuelo(q, C_FUE, 1.2, 'crater'); area(q, 2.2, y, 14, 'fuerte', C_FUE, { fuegoE: 1, emp: 5, fuego: 1 }); zonaLava(q, 1.3, 3, y); };
    const B = bala(y, d, { c: C_FUE, vel: 15, dmg: 10, vida: .75, tam: 2.4, fin, cu: 'orbe', mt: 'roca', gira: 7 }); B.fuegoE = 1; if (B.m && B.m.isGroup && B.m.children[1]) B.m.children[1].visible = false;   /* g176 · magma y llamas, sin aro liso */ if (FUEGO) { const fl = FUEGO.flame({ mode: 'ball', pos: B.g.position.clone(), radius: .32, height: .8, temp: 1.1, light: 3, smoke: 1.2, smokeKind: 'billow', embers: 2, lean: { x: -d.x * .5, y: -d.z * .5 } }); FTICK.push({ t: 0, fuera() { fl.kill(.2); }, f: () => { if (!ORBES.includes(B)) { fl.kill(.2); return false; } fl.pos.copy(B.g.position); } }); }
    else FTICK.push({ t: 0, f: () => { if (!ORBES.includes(B)) return false; if (Math.random() < .7) VFX.sale('llama', B.g.position, 0xffffff, { esc: .7, brillo: 1.3 }); } }); }]] }); }
function ventisca(y, r) { const p = puntoEn(y, r, 9); VFX.escarcha(p, 2.8, 4.2);   /* g163 · escarcha que crece en el piso */ y.mirarA({ pos: p }); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.6, fade: .05 }); y.hacer({ dur: .35 }); sonido('hechizo', .7); VFX.telegrafo(p, 2.6, 2.5, C_HIE, .75); VFX.marca(p, 'runa', 3, C_HIE, 3, .25); const vi = DIRA(y, r).clone().setY(0).normalize(), lado = V3(-vi.z, 0, vi.x);   /* g181 · la silueta es la ráfaga: todo el hielo cruza la zona hacia donde se lanzó. El área queda en un trazo (sin remolino ni disco) */
  FTICK.push({ t: 0, tick: 0, raf: 0, sur: 0, f(t, dt) { this.tick -= dt; this.raf -= dt; if (Math.random() < dt * Q.caramb) carambano(p, 2.4, vi);   /* g161 · carámbanos de hielo 3D */
    if (this.sur < 3 && t >= this.sur * .8) { const s = [.9, -.9, .5][this.sur++], a = p.clone().addScaledVector(vi, -2.5).addScaledVector(lado, s), b = p.clone().addScaledVector(vi, 2.5).addScaledVector(lado, s * .4); VFX.surco(a, b, 0x3fd4ff, 1.9, 1.5, .32, .85); }   /* la ráfaga: el tajo de g180 en hielo, una por vez, bajo para no tapar a la rival */
    if (this.raf <= 0) { this.raf = .16; const q = p.clone().addScaledVector(lado, rnd(-1.9, 1.9)).addScaledVector(vi, rnd(-1.9, -.6)); q.y = rnd(.3, 1.1); VFX.sale('chispas', q, C_HIE, { dir: vi, esc: .75, brillo: 1.5 }); }   /* g181 · nieve en trazos con el viento (antes 22 brillos sueltos y niebla por segundo) */
    if (this.tick <= 0) { this.tick = .5; for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 2.6) { o.recibir(3, y, 'zona', { emp: 0, c: C_HIE }); o.buf.lento = 1; } }
    if (t >= 2.5) { VFX.onda(p, C_HIE, 2.7, .4, 2.6, 1); VFX.sale('chispasArr', p.clone().setY(.3), C_HIE, { esc: 1.4, brillo: 2.4 }); VFX.escombros(p, 6, .7, .6); for (const o of RIVALES(y)) if (Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 2.6) congelar(o, 1, y); return false; } } }); }
function bombasLuz(y, r) { const d = DIRA(y, r); y.cara = Math.atan2(d.x, d.z); y.anim('OverhandThrow', { una: 1, vel: 1.8, fade: .05 }); y.hacer({ dur: .32 }); sonido('hechizo', .5);
  const pts = [3.4, 6, 8.4].map(s => { const q = y.pos.clone().addScaledVector(d, s); q.y = 0; const L = Math.hypot(q.x, q.z); if (L > ARENA - .3) q.multiplyScalar((ARENA - .3) / L); return q; }), ts = [.42, .78, 1.1];
  pts.forEach((q, i) => VFX.telegrafo(q, i === 2 ? 1.8 : 1.4, ts[i], C_LUZ)); let s = VFX.nucleo(C_LUZ, .55, 'bomba'); if (!s) { s = VFX.malla(2, 0xffffff, true, .7); s.material.color.setRGB(2.4, 2, .9); } enPelea(s);   /* g161 · bomba con púas 3D */ const cin = cintasE()[6]; cin.color(C_LUZ); const a0 = y.pos.clone().setY(1);
  FTICK.push({ t: 0, i: 0, f(t) { const i = Math.min(2, ts.findIndex(x => t < x)); const seg = i < 0 ? 2 : i, t0 = seg ? ts[seg - 1] : 0, desde = seg ? pts[seg - 1] : a0, k = Math.min(1, (t - t0) / (ts[seg] - t0));
      const pos = desde.clone().lerp(pts[seg], k); pos.y = (seg ? 0 : 1 - k) + Math.sin(k * Math.PI) * (1.6 - seg * .35) + .3; s.position.copy(pos); if (s.isSprite || s.geometry.type === 'PlaneGeometry') caraCam(s); else { s.rotation.x += .32; s.rotation.z += .21; } cin.agrega(pos, pos.clone().add(V3(0, .12, 0))); if (Math.random() < .5) VFX.sale('chispas', pos, C_LUZ, { esc: .3, brillo: 1.8 });
      while (this.i < 3 && t >= ts[this.i]) { const q = pts[this.i], R = this.i === 2 ? 1.8 : 1.4; VFX.capas(q.clone().setY(.4), C_LUZ, this.i === 2 ? .8 : .55, { onda: true }); VFX.esquirlas(q.clone().setY(.5), 'esquirla', C_LUZ, 'energia', this.i === 2 ? 12 : 6, .8, .8); VFX.impactoFlip(q, C_LUZ, this.i === 2 ? 1.5 : 1, { humo: this.i === 2 }); VFX.marca(q, 'grieta', R * 1.3, C_LUZ, 2.5, .2); sonido('estalla', this.i === 2 ? .9 : .6); sacude(.18);
        area(q, R, y, this.i === 2 ? 12 : 8, 'leve', C_LUZ, { emp: 5 }); this.i++; }
      if (t >= ts[2]) { sc.remove(s); return false; } } }); }
function saltoEter(y, r) { let d = y.aimDir ? y.aimDir.clone() : y.jugador ? (haciaRaton(y) || frente(y)) : (vivo(r) ? y.pos.clone().sub(r.pos).setY(0).normalize() : frente(y)); const a = y.pos.clone(), p = a.clone().addScaledVector(d, 5.5); const L = Math.hypot(p.x, p.z); if (L > ARENA - .4) p.multiplyScalar((ARENA - .4) / L);
  VFX.magia(a.clone().setY(1), C_LUZ, 1); VFX.esquirlas(a.clone().setY(1), 'cristal', C_LUZ, 'energia', 9, .8, .55); VFX.marca(a, 'runa', 1, C_LUZ, 1, .2); y.pos.copy(p); y.inv = .2; VFX.magia(y.pecho(), C_LUZ, 1); VFX.sale('destello', y.pecho(), C_LUZ, { esc: .8 }); sonido('hechizo', .6); for (const q of [a, p]) { VFX.onda(q, C_LUZ, q === p ? 1.8 : 1.3, .35); VFX.sale('chispasArr', q.clone().setY(.3), C_LUZ, { esc: .9, brillo: 2 }); } }
function juicioFinal(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; const p = puntoEn(y, r, 10); y.mirarA({ pos: p }); cartel('¡JUICIO FINAL!'); y.anim('Spell_Simple_Enter', { una: 1, vel: 1, fade: .06 }); y.hacer({ dur: .9 });
  VFX.marca(p, 'runa', 4.6, C_FUE, 2.4, .35); sonido('fuego', .9); aviso3d(p, 3.4, 1.4, C_FUE, q => meteoroCae(q, y, 34, 3.2));
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, q = p.clone().add(V3(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2)); FTICK.push({ t: 0, f: t => { if (t < .25 + i * .17) return; meteoroCae(q, y, 3, 1.2); return false; } }); } }   /* g161 · lluvia previa de 4 meteoros chicos en ángulo */
HABS.domadora = [
  { n: 'Bola de fuego', i: '☄', cd: 5, d: 'Una esfera de magma que estalla en área (10 + 14) y deja el piso ardiendo 3 s. Sobre una rival congelada: ¡Derretir! ×1,5.', f(y, r) { bolaFuego(y, r); }, bot: (y, r, L) => L < 10 },
  { n: 'Ventisca', i: '❄', cd: 10, d: 'Tormenta de hielo 2,5 s donde apuntas: frena y quema de frío; al terminar congela 1 s a quien siga adentro.', f(y, r) { ventisca(y, r); }, bot: (y, r, L) => L < 8 },
  { n: 'Bombas de luz', i: '✺', cd: 7, d: 'Una bomba que rebota 3 veces hacia donde apuntas y estalla en cada bote (8, 8 y 12), empujando.', f(y, r) { bombasLuz(y, r); }, bot: (y, r, L) => L < 9 },
  { n: 'Salto de éter', i: '⟡', cd: 8, d: 'Te teletransportas 5,5 m hacia donde apuntas.', f(y, r) { saltoEter(y, r); }, bot: (y, r, L) => L < 3 },
];
KITS.domadora.sup = juicioFinal;
KITS.domadora.ns = 'Juicio final'; KITS.domadora.atkI = '✦'; KITS_VIEJOS_ATK = { domadora: KITS.domadora.atk };   /* el bumerán de semillas queda guardado */
KITS.domadora.atk = (y, r) => { dispara(y, r, d => { const B = bala(y, d, { c: C_FUE, vel: 21, dmg: 8, vida: .55, tam: 1.1, cu: 'hielo', mt: 'luz', esq: 'esquirla' }); for (const a of [-.13, .13]) bala(y, d.clone().applyAxisAngle(V3(0, 1, 0), a), { c: C_FUE, vel: 20, dmg: 2, vida: .5, tam: .8, cu: 'hielo', mt: 'luz', esq: 'esquirla' });   /* g161 · dardos de fuego en abanico */ FTICK.push({ t: 0, f: () => { if (!ORBES.includes(B)) return false; if (Math.random() < .5) VFX.sale('chispas', B.g.position, 0xffb070, { esc: .35, brillo: 1.8 }); } }); return B; }, 'Spell_Simple_Shoot', 2.4); sonido('hechizo', .25); };   /* g158 · chispas arcanas */
KITS.agil.ns = 'Corte dimensional';
/* =====================================================================
   g159 · SANADORA de apoyo (semillas, santuario, bendición, juicio y gracia) · TANQUE imparable · pulido de la MAGA
   ===================================================================== */
HABS_VIEJAS.sanadora = HABS.sanadora.slice();
const C_SAN = 0xfff2a0, C_VER = 0x9dffb0, SEMILLAS = [];
function semillasLuz(y, r) { const p = puntoEn(y, r, 7); y.mirarA({ pos: p }); y.anim('Farm_PlantSeed', { una: 1, vel: 3, fade: .05, desde: .5 }); y.hacer({ dur: .3 }); sonido('hechizo', .6);
  const d = p.clone().sub(y.pos).setY(0); if (d.lengthSq() < .01) d.copy(frente(y)); d.normalize(); const lado = V3(-d.z, 0, d.x);
  for (const [a, b] of [[0, 0], [-1, 1.2], [-1, -1.2]]) { const q = p.clone().addScaledVector(d, a * 1.1).addScaledVector(lado, b); q.y = 0; const L = Math.hypot(q.x, q.z); if (L > ARENA - .4) q.multiplyScalar((ARENA - .4) / L);
    VFX.sale('destello', q.clone().setY(.5), C_SAN, { esc: .6, brillo: 2 }); VFX.onda(q, C_VER, .8, .3); VFX.sale('chispasArr', q.clone().setY(.4), C_VER, { esc: .5, brillo: 1.8 }); const sm = VFX.nucleo(0xffd45c, 1, 'semilla'); if (sm) { sm.position.set(q.x, .6, q.z); enPelea(sm); } SEMILLAS.push({ p: q, de: y, t: 0, sm, mk: VFX.marca(q, 'runa', .55, C_SAN, 8, .35) }); } }   /* g161 · semilla 3D flotante; la runa queda chica, de guía */
function semillas(dt) { for (let i = SEMILLAS.length - 1; i >= 0; i--) { const S = SEMILLAS[i]; S.t += dt; if (Math.random() < dt * 9) VFX.sale('brillo', S.p.clone().add(V3(rnd(-.25, .25), rnd(.3, .9), rnd(-.25, .25))), Math.random() < .6 ? C_SAN : C_VER, { esc: .35, brillo: 1.8 });
    if (S.sm) { S.sm.position.y = .6 + Math.sin(S.t * 3 + S.p.x) * .12; S.sm.rotation.y += dt * 1.6; S.sm.scale.setScalar(Math.min(1, S.t * 6)); }
    let fin = S.t >= 8; if (!fin) for (const f of [JUEGO.yo, JUEGO.el]) { if (!vivo(f) || Math.hypot(f.pos.x - S.p.x, f.pos.z - S.p.z) > .8) continue;
      if (f === S.de) { cura(f, 15); sonido('ding', .8); VFX.sale('chispasArr', S.p.clone().setY(.3), C_VER, { esc: .8, brillo: 2 }); VFX.onda(S.p, C_VER, 1.3, .4); VFX.magia(f.pecho(), C_VER, .7); }
      else { numero(S.p.clone().setY(1.2), 'Semilla rota', 'tx'); VFX.sale('humo', S.p.clone().setY(.4), 0x6a5a3a, { esc: .4, alfa: .6, brillo: 1 }); sonido('estalla', .35); }
      fin = true; break; }
    if (fin) { if (S.mk) S.mk.t = Math.max(S.mk.t, S.mk.d - .25); if (S.sm) { VFX.disolver(S.sm, .3); VFX.esquirlas(S.sm.position, 'esquirla', 0xffd45c, 'energia', 7, .6, .6); } SEMILLAS.splice(i, 1); } } }
function santuario(y) { const p = y.pos.clone().setY(0); y.anim('Spell_Simple_Enter', { una: 1, vel: 1.4, fade: .05 }); y.hacer({ dur: .35 }); sonido('hechizo', .8); VFX.marca(p, 'runa', 3.2, C_SAN, 10, .35); VFX.onda(p, C_SAN, 3, .45, 2.4); VFX.luz(p.clone().setY(1), C_SAN, 5, .3); VFX.telegrafo(p, 3.15, 10, C_SAN, 1.5); pilaresLuz(p, 3, 6, 10);   /* g172 · contorno e interior oscuro: tapa el lavado y se va llenando con el tiempo que queda */   /* g161 · 6 pilares de cristal 3D */
  FTICK.push({ t: 0, k: 0, f(t, dt) { this.k -= dt; if (Math.random() < dt * 14) { const a = rnd(0, 6.283), dd = Math.sqrt(Math.random()) * 2.8; VFX.sale(Math.random() < .5 ? 'brillo' : 'chispasArr', V3(p.x + Math.cos(a) * dd, rnd(.1, .4), p.z + Math.sin(a) * dd), Math.random() < .6 ? C_SAN : C_VER, { esc: .35, brillo: 1.6 }); }
    if (this.k <= 0) { this.k = 1; if (vivo(y) && Math.hypot(y.pos.x - p.x, y.pos.z - p.z) < 3) { cura(y, 5); VFX.magia(y.pecho(), C_VER, .5); VFX.onda(y.pos, C_VER, 1.2, .4); } } return t < 10; } }); }
function bendicion(y) { y.buf.veloz = Math.max(y.buf.veloz || 0, 6); y.buf.bendi = 6; y.escudo = (y.escudo || 0) + 25; y.escT = 6; y.anim('Spell_Simple_Enter', { una: 1, vel: 1.6, fade: .05 }); y.hacer({ dur: .3 }); sonido('mejora', .9);
  cartel('¡BENDICIÓN!'); orbitan(y, 'cristal', C_SAN, 'energia', 4, 1, 6, .45, 1.3); VFX.sale('runa', y.pecho(), C_SAN, { esc: 1.2, brillo: 2 }); VFX.capas(y.pecho(), C_SAN, .5, { onda: true }); VFX.magia(y.pecho(), C_SAN, 1.2); numero(y.pecho().add(V3(0, 1.2, 0)), '+20 % daño · escudo 25', 'cu'); }
function juicioGracia(y, r) { if (y.st !== 'libre' || y.sup < 100) return; y.sup = 0; const p = puntoEn(y, r, 9); y.mirarA({ pos: p }); cartel('¡JUICIO Y GRACIA!'); y.anim('Spell_Simple_Enter', { una: 1, vel: 1, fade: .06 }); y.hacer({ dur: .7 });
  /* mitad juicio: columna de luz sobre la rival · mitad gracia: una lluvia de luz que te cura fuerte donde estás */
  VFX.marca(p, 'runa', 3, C_SAN, 1.6, .4); sonido('hechizo', .9);
  { const top = p.clone().setY(13); FTICK.push({ t: 0, f: t => { if (t < .68) return; cuerpoVuela('lanza', 0xffd45c, 'luz', 4.2, top, p.clone().setY(.6), .22); return false; } }); }
  for (const s of [-1, 1]) { const q2 = p.clone().add(V3(1.6 * s, 0, -.8)); FTICK.push({ t: 0, f: t => { if (t < .5) return; cuerpoVuela('lanza', 0xffd45c, 'luz', 2.4, q2.clone().add(V3(2 * s, 11, 2)), q2.clone().setY(.4), .22, qq => { VFX.esquirlas(qq, 'esquirla', 0xffe48a, 'energia', 8, .8, .7); humoSuelo(qq, .7, 2); }); return false; } }); }
  aviso3d(p, 2.6, .9, C_SAN, q => { VFX.rayoCielo(q, C_SAN, 1.15); humoSuelo(q, 1.6, 5); VFX.esquirlas(q.clone().setY(.6), 'cristal', 0xffe48a, 'energia', 16, 1.3, 1);  impactoUlt(q, C_SAN, 2.6); VFX.marca(q, 'crater', 2.6, C_SAN, 4, .5); VFX.escombros(q, 8, 1, 1); sonido('explosion_grave', .9); sacude(.8); congela(.1); pulsoBloom(.35, .7);
    area(q, 2.6, y, 28, 'derriba', C_SAN, { cr: 1, emp: 7 }); });
  const g = y.pos.clone().setY(0); VFX.marca(g, 'runa', 2.4, C_VER, 2.5, .6); VFX.onda(g, C_VER, 2.6, .5, 2.4);
  FTICK.push({ t: 0, n: 0, f(t) { while (this.n < 4 && t >= this.n * .3) { this.n++; if (vivo(y)) { cura(y, 12); VFX.capas(y.pecho(), C_VER, .45, { onda: false }); VFX.sale('chispasArr', y.pos.clone().setY(.3), C_VER, { esc: 1.1, brillo: 2 }); sonido('ding', .5); } } return this.n < 4; } });
  if (vivo(y)) { y.escudo = (y.escudo || 0) + 20; y.escT = 5; } }
HABS.sanadora = [
  { n: 'Semillas de luz', i: '❁', cd: 9, d: 'Siembras 3 semillas de luz 8 s donde apuntas. Si pasas por encima te curan 15 cada una; si la rival las pisa, se rompen.', f(y, r) { semillasLuz(y, r); }, bot: (y, r, L) => y.hp < y.hpMax * .85 && L > 3 },
  { n: 'Santuario', i: '✚', cd: 14, d: 'Un círculo sagrado 10 s donde estás: mientras te quedes adentro te curas 5 por segundo.', f(y) { santuario(y); }, bot: (y, r, L) => y.hp < y.hpMax * .7 },
  HABS_VIEJAS.sanadora[1],
  { n: 'Bendición', i: '✧', cd: 13, d: '6 s: corres más rápido, ganas un escudo de 25 y pegas un 20 % más.', f(y) { bendicion(y); }, bot: (y, r, L) => L < 7 || y.hp < y.hpMax * .6 },
];
KITS.sanadora.sup = juicioGracia; KITS.sanadora.ns = 'Juicio y gracia';
COMBOS.sanadora = ['Lanza de luz (derriba) → Juicio y gracia ×1,6', 'Bendición (+20 %) → Lanza de luz', 'Semillas detrás tuyo → retrocedes curándote 45'];
/* MAGA: pulido de sonido y peso (envuelve sus habilidades sin cambiarlas; los originales quedan en HABS_VIEJAS.maga_g158) */
HABS_VIEJAS.maga_g158 = HABS.maga.slice();
{ const SM = { 'Fénix': ['fuego', .8, .04], 'Rayo celestial': ['hechizo', .5, 0], 'Prisión de hielo': ['hielo', .45, .03], 'Torreta arcana': ['hechizo', .6, 0] };
  HABS.maga = HABS.maga.map(H => SM[H.n] ? Object.assign({}, H, { f(y, r) { const v = H.f(y, r); if (v !== false) { sonido(SM[H.n][0], SM[H.n][1]); if (SM[H.n][2] && y.jugador) congela(SM[H.n][2]); } return v; } }) : H); }
/* g161 · Embestida con el escudo 3D delante (la original queda en EMB_VIEJA y en HABS_VIEJAS.tanque[0]) */
const EMB_VIEJA = HABS.tanque[0];
HABS.tanque[0] = Object.assign({}, HABS.tanque[0], { f(y, r) { const v = EMB_VIEJA.f(y, r); if (v !== false && y.acc) { const A = y.acc, m = VFX.proa(y.jugador ? 0 : 1), U = m.material.uniforms.uF; let pol = 0, sale = 0; m.visible = true; U.value = 0;   /* g183 · embiste con los cuernos: presión de aire por delante y tierra arada por detrás (antes un escudo suelto que el modelo no tiene) */
  FTICK.push({ t: 0, fuera() { m.visible = false; }, f: (t, dt) => { const fr = frente(y), va1 = y.acc === A && t > .1 && t < .56; U.value += ((va1 ? 1 : 0) - U.value) * Math.min(1, dt * (va1 ? 16 : 12)); m.position.copy(y.pos).addScaledVector(fr, 1.25).setY(.62); m.rotation.set(0, y.cara, 0); m.scale.set(1.05, .8, 1);
    if (va1 && !furia(y) && (pol -= dt) <= 0) { pol = .055; sale ^= 1; const lado = V3(fr.z, 0, -fr.x).multiplyScalar(sale ? .3 : -.3); VFX.losas(y.pos.clone().add(lado).addScaledVector(fr, -.3), { tipo: 'linea', dir: fr.clone().negate().add(lado), r: .5, alto: .2, vida: .55, tam: .19, cal: .8 }); VFX.sale('polvo', y.pos.clone().setY(.1), 0x9a8a78, { arriba: 1, esc: .7, alfa: .4, brillo: 1 }); }
    if (t > .6 && U.value < .02) { m.visible = false; return false; } } }); } return v; } });
/* TANQUE: Pisotón con fuego real en las grietas (el pisotón viejo queda en HABS_VIEJAS.tanque) */
HABS_VIEJAS.tanque = HABS.tanque.slice();
HABS.tanque[1] = Object.assign({}, HABS.tanque[1], { d: 'Golpe al piso: una grieta de fuego avanza, pega 14, levanta y frena 2,5 s.', f(y, r) { const v = HABS_VIEJAS.tanque[1].f(y, r); const f = frente(y), p0 = y.pos.clone(); setTimeout(() => { VFX.losas(p0.clone().addScaledVector(f, .35), { r: .85, alto: .34, vida: .9 }); VFX.escombros(p0.clone().addScaledVector(f, .4), 5, .9, .8); }, 120); congela(.07); sonido('golpe_fuerte', 1, 0);
  for (let k = 1; k <= 5; k++) setTimeout(() => { const p = p0.clone().addScaledVector(f, k * 1.05); p.y = 0; VFX.marca(p, k % 2 ? 'grieta' : 'crater', 1.2 + k * .12, 0xff6a1a, 3.5, .9); pincho(p.clone().add(V3(rnd(-.3, .3), 0, rnd(-.3, .3))), .35 + k * .06); VFX.esquirlas(p.clone().setY(.4), 'esquirla', 0xff6a1a, 'roca', 3, .7, .8); if (k % 2) humoSuelo(p, .6, 1);   /* g161 · púas de roca y esquirlas de magma a lo largo de la grieta */ if (k === 2 || k === 5) { if (!FUEGO || !fuegoEstalla(p, k === 5 ? .7 : .45)) erupcion(p, k === 5 ? 1 : .6); } if (k === 5) zonaLava(p, .9, 2.5, y); }, k * 55); return v; } });

ESTRELLA_N.domadora = 'Cataclismo'; ESTRELLA_D.domadora = 'Tres meteoros de fuego caen sobre la rival mientras una ventisca la congela.'; ESTRELLA_I.domadora = 'sol';
ESTRELLA.domadora = (y, r) => { estelarCine(y, C_FUE); y.hacer({ dur: .7 }); const c0 = vivo(r) ? r.pos.clone().setY(0) : puntoEn(y, r, 9); ventisca(Object.assign(Object.create(y), { aimPt: c0, mirarA() {}, anim() { return 0; }, hacer() {} }), r);
  for (let i = 0; i < 3; i++) setTimeout(() => { const a = i * 2.1, q = c0.clone().add(V3(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2)); aviso3d(q, 2.4, .7, C_FUE, qq => meteoroCae(qq, y, 18, 2.2)); }, 300 + i * 450); };
COMBOS.agil = ['Garrazo (derriba) → Corte en cono ×1,5', 'Corte dimensional (derriba + marca) → Garrazo → ¡Detonación! a los 5 s', 'Doble paso → Paso sombra → contraataque ×1,6', 'Tajo frontal (levanta) → básicos en el aire → Corte en cono'];
COMBOS.domadora = ['Ventisca (congela) → Bola de fuego: ¡Derretir! ×1,5', 'Bombas de luz empujan → hacia la Ventisca', 'Sobrecarga → Bola de fuego + Bombas de luz otra vez'];
Object.assign(REMATES, { 'Garrazo': [1.3, 1], 'Corte en cono': [1.5, 1], 'Bola de fuego': [1.3, 1.4], 'Bombas de luz': [1.3, 1.6] });
for (const k in HABS) for (const H of HABS[k]) if (REMATES[H.n]) { H.remate = REMATES[H.n][0]; H.remT = REMATES[H.n][1]; }

/* =====================================================================
   g183 · TANQUE · el coloso: pesa, pega con todo el cuerpo y usa los cuernos. Postura baja y ancha, puños siempre delante.
   ===================================================================== */
const CLIP_BASE = { tanque: { Punch_Jab: ['Idle_Loop'], Punch_Cross: ['Idle_Loop'], Melee_Hook: ['Idle_Loop'], Punch_Enter: ['Idle_Loop'], Sword_Block: ['Idle_Loop'], Jump_Land: ['Idle_Loop'], Shield_OneShot: ['Idle_Loop'], Spell_Simple_Enter: ['Idle_Loop'], Idle_Shield_Loop: ['Idle_Loop'], Roll: ['Idle_Loop'], Shield_Dash_RM: ['Sprint_Loop', 1.75] } };
const POSTURA = { tanque(y, B, sp, dt, C) {
  const F = furia(y); if (y.st === 'guardia') { B.set(F ? F_GUARDIA : P_GUARDIA); C.act = 0; return; }
  if (y.st !== 'libre') { B.set(P_LISTA); return; }
  const q = clamp(1 - sp / 1.4, 0, 1), cur = y.cur, fa = cur ? cur.time / cur.getClip().duration * 6.283 : 0, vel = clamp(sp / 5.4, 0, 1.2), c = 1 - q, fw = Math.max(0, y.av ?? 1);
  C.act += dt; const re = Math.sin(C.act * 2.1), re2 = Math.sin(C.act * 1.05);   /* respira hondo y cambia el peso de pie */
  for (let i = 0; i < NV; i++) B[i] = P_LISTA[i] * q;
  B[12] = P_LISTA[12]; B[13] = P_LISTA[13]; B[14] = P_LISTA[14]; B[16] = P_LISTA[16]; B[17] = P_LISTA[17]; B[18] = P_LISTA[18];
  B[0] += re2 * .014 * q; B[1] += (re * .01 - .008) * q; B[6] += re * .035 * q; B[13] += re * .012 * q; B[17] += re * .012 * q; B[9] -= re * .03 * q;
  /* carrera de toro: cabeza baja, hombros que empujan, el cuerpo cae sobre cada paso */
  B[1] += c * (-.045 - .035 * Math.abs(Math.sin(fa))) * vel; B[6] += c * (.12 + (.08 + .22 * vel) * fw); B[8] += c * Math.sin(fa) * .13 * vel; B[7] += c * Math.sin(fa) * .3 * vel; B[9] -= c * .16 * vel * fw; B[28] += c * Math.sin(fa) * .05 * vel;
  if (F) { const k = clamp(sp / 4, 0, 1), s = Math.sin(fa) * c * vel; for (let i = 0; i < 26; i++) if (i > 11 && i < 20) B[i] = F_QUIETO[i] + (F_CORRE[i] - F_QUIETO[i]) * k; else B[i] += (F_QUIETO[i] - P_LISTA[i]) * q;   /* despierto: la derecha arrastra el espadón, la izquierda empuja */
    B[6] += .08 * c * fw; B[7] -= .3 * c + s * .14; B[10] += .22 * c; B[13] += re * .012 * q; B[14] += s * .09; B[17] += re * .01 * q; } } };
const P_LISTA = POS({ h: [0, -.07, 0], t: [.16, .22, 0], c: [.02, 0, 0], L: [.36, .55, .2], R: [-.37, .52, .16], pL: [.05, 0, .06], pR: [-.07, 0, -.02], w: .9 });
const P_GUARDIA = POS({ h: [0, -.15, -.02], t: [.3, .12, 0], c: [.3, 0, 0], L: [-.07, .84, .37], R: [.08, .73, .41], pL: [.06, 0, .14], pR: [-.09, 0, -.12] });
/* Despertar: quieto (la punta descansa en el piso), corriendo (una mano atrás) y en guardia (hoja cruzada delante, la izquierda la sostiene por el plano) */
const F_QUIETO = POS({ h: [.02, -.1, 0], t: [.16, -.34, .03], c: [.02, .3, 0], L: [.36, .56, .24], R: [-.5, .52, -.16], pL: [.07, 0, .13], pR: [-.1, 0, -.1], w: .95 });
const F_CORRE = POS({ L: [.33, .62, .34], R: [-.5, .55, -.34] });
const F_GUARDIA = POS({ h: [0, -.17, -.12], t: [.04, .1, 0], c: [-.12, -.08, 0], L: [.2, .72, .13], R: [-.34, .58, .46], pL: [.07, 0, .16], pR: [-.1, 0, -.16] });
const P_LISTA_G = P_LISTA.slice(); P_LISTA_G[26] = 6.2832; const F_QUIETO_G = F_QUIETO.slice(); F_QUIETO_G[26] = 6.2832;   /* termina la vuelta completa: es la misma postura */
const GESTOS = { tanque: (() => { const P = POS;
  /* golpes: el pie de adelante pisa, la cadera gira y el puño llega último */
  const fin1 = P({ h: [0, -.1, .1], t: [.3, .8, .05], c: [.05, .1, 0], L: [.3, .68, -.06], R: [-.02, .74, .58], pL: [.04, 0, .2], pR: [-.08, 0, -.12] });
  return {
  jab: [[.45, P({ h: [-.03, -.09, -.08], hr: [0, -.3, 0], t: [.02, -.85, -.06], c: [.08, .1, 0], L: [.16, .8, .36], R: [-.36, .72, -.24], pL: [.03, .03, .05], pR: [-.08, 0, -.08], gp: [0, 0, -.05] }), 'out'],
    [1, P({ h: [.02, -.12, .13], hr: [0, .35, 0], t: [.28, .95, .08], c: [.02, .05, 0], L: [.32, .66, -.12], R: [-.02, .8, .62], pL: [.05, 0, .24], pR: [-.08, 0, -.14], gp: [0, 0, .07] }), 'seco'],
    [1.35, P({ h: [.02, -.13, .14], hr: [0, .4, 0], t: [.33, 1.08, .1], c: [0, .02, 0], L: [.33, .64, -.14], R: [.05, .77, .63], pL: [.05, 0, .24], pR: [-.08, 0, -.14], gp: [0, 0, .08] }), 'out'],
    [2, fin1], [3, null]],
  cruzado: [[.42, P({ h: [.03, -.1, -.07], hr: [0, .35, 0], t: [.06, 1.0, .1], c: [.1, -.1, 0], L: [.4, .7, -.26], R: [-.12, .82, .36], pL: [.06, 0, .1], pR: [-.05, .06, .06], gp: [0, 0, -.03] }), 'out'],
    [1, P({ h: [-.03, -.15, .16], hr: [0, -.45, 0], t: [.36, -1.05, -.12], c: [.02, -.05, 0], L: [-.03, .78, .64], R: [-.36, .62, -.14], pL: [.06, 0, -.14], pR: [-.05, 0, .28], gp: [0, 0, .1] }), 'seco'],
    [1.4, P({ h: [-.03, -.16, .17], hr: [0, -.5, 0], t: [.42, -1.2, -.15], c: [0, 0, 0], L: [-.12, .74, .62], R: [-.36, .6, -.16], pL: [.06, 0, -.14], pR: [-.05, 0, .28], gp: [0, 0, .11] }), 'out'],
    [2, P({ h: [0, -.11, .1], t: [.25, -.6, 0], c: [.05, 0, 0], L: [.05, .72, .5], R: [-.34, .62, .1], pL: [.06, 0, -.08], pR: [-.05, 0, .18] })], [3, null]],
  martillo: [[.55, P({ h: [0, .02, -.06], t: [-.42, 0, 0], c: [-.25, 0, 0], L: [.1, 1.42, -.02], R: [-.1, 1.42, -.02], pL: [.05, .06, .05], pR: [-.07, .06, -.1], gp: [0, .16, -.02], g: [-.1, 0, 0] }), 'out'],
    [1, P({ h: [0, -.19, .1], t: [.8, 0, 0], c: [-.35, 0, 0], L: [.08, .24, .56], R: [-.08, .24, .56], pL: [.08, 0, .22], pR: [-.1, 0, -.16], gp: [0, 0, .1], g: [.05, 0, 0] }), 'in'],
    [2, P({ h: [0, -.22, .1], t: [.88, 0, 0], c: [-.45, 0, 0], L: [.09, .18, .54], R: [-.09, .18, .54], pL: [.08, 0, .22], pR: [-.1, 0, -.16], gp: [0, 0, .1], g: [.05, 0, 0] }), 'out'],
    [2.35, P({ h: [0, -.18, .08], t: [.72, .1, 0], c: [-.4, 0, 0], L: [.16, .16, .5], R: [-.16, .16, .5], pL: [.08, 0, .2], pR: [-.1, 0, -.14], gp: [0, 0, .08] })], [3, null]],
  /* EMBESTIDA: escarba, baja los cuernos y arranca; si conecta, cornea hacia arriba */
  'prep Embestida': [[.55, P({ h: [0, -.2, -.14], t: [.85, 0, 0], c: [.1, 0, 0], L: [.36, .3, .2], R: [-.36, .3, .2], pL: [.08, 0, .16], pR: [-.09, .12, -.1], gp: [0, 0, -.12] }), 'out'], [1, P({ h: [0, -.23, -.16], t: [.95, 0, 0], c: [.3, 0, 0], L: [.4, .3, .06], R: [-.4, .3, .06], pL: [.08, 0, .18], pR: [-.09, 0, -.28], gp: [0, 0, -.16] }), 'io']],
  embestida: [[.5, P({ h: [0, -.2, -.1], t: [.85, 0, 0], c: [.36, 0, 0], L: [.42, .4, -.2], R: [-.42, .4, -.2], gp: [0, 0, -.1] })],
    [1, P({ h: [0, -.12, .06], t: [.6, 0, 0], c: [.5, 0, 0], L: [.4, .52, -.34], R: [-.4, .52, -.34], g: [.2, 0, 0], gp: [0, 0, .12] }), 'in'],
    [1.68, P({ h: [0, -.14, .06], t: [.64, 0, 0], c: [.52, 0, 0], L: [.42, .54, -.36], R: [-.42, .54, -.36], g: [.22, 0, 0], gp: [0, 0, .14] }), 'lin'],
    [1.85, P({ h: [0, -.24, -.16], t: [.1, .3, 0], c: [.1, 0, 0], L: [.44, .62, .1], R: [-.3, .2, .26], pL: [.1, 0, .26], pR: [-.1, 0, .06], g: [-.2, .35, 0] }), 'out'],
    [2.2, P({ h: [0, -.2, -.08], t: [.45, .3, 0], c: [.05, 0, 0], L: [.4, .5, .16], R: [-.26, .16, .3], pL: [.1, 0, .2], pR: [-.1, 0, 0] })], [3, null]],
  cornada: [[1, P({ h: [0, -.16, .14], t: [.95, 0, 0], c: [.55, 0, 0], L: [.4, .4, -.2], R: [-.4, .4, -.2], pL: [.06, 0, .2], pR: [-.08, 0, -.2], g: [.2, 0, 0], gp: [0, 0, .1] }), 'out'],
    [1.35, P({ h: [0, .02, .14], t: [-.42, 0, 0], c: [-.6, 0, 0], L: [.46, .74, -.2], R: [-.46, .74, -.2], pL: [.06, 0, .22], pR: [-.08, 0, -.22], g: [-.16, 0, 0], gp: [0, .05, .16] }), 'pasa'],
    [2, P({ h: [0, -.02, .08], t: [-.2, 0, 0], c: [-.3, 0, 0], L: [.44, .66, -.06], R: [-.44, .66, -.06], pL: [.06, 0, .18], pR: [-.08, 0, -.18] })], [3, null]],
  /* PISOTÓN: rodilla al pecho, brazos abiertos, y todo el peso en una pierna */
  'prep Pisotón sísmico': [[1, P({ h: [.1, -.02, -.06], hr: [0, 0, -.12], t: [-.28, -.3, .12], c: [.15, 0, 0], L: [.5, 1.0, .06], R: [-.46, 1.02, -.08], pL: [.02, 0, 0], pR: [.03, .42, .26], g: [-.1, 0, -.08] }), 'out']],
  pisoton: [[.4, P({ h: [.08, .04, -.02], t: [-.34, -.3, .12], c: [.1, 0, 0], L: [.5, 1.12, .04], R: [-.46, 1.12, -.1], pL: [.02, 0, 0], pR: [.03, .5, .32], g: [-.08, 0, -.06], gp: [0, .1, 0] }), 'out'],
    [1, P({ h: [-.06, -.27, .14], hr: [.1, 0, .1], t: [.72, -.15, -.08], c: [-.2, 0, 0], L: [.42, .28, .16], R: [-.44, .26, .22], pL: [.06, 0, -.16], pR: [-.04, 0, .36], gp: [0, 0, .06] }), 'in'],
    [1.55, P({ h: [-.06, -.29, .14], hr: [.1, 0, .1], t: [.8, -.12, -.08], c: [-.3, 0, 0], L: [.44, .26, .14], R: [-.46, .24, .2], pL: [.06, 0, -.16], pR: [-.04, 0, .36], gp: [0, 0, .06] }), 'out'],
    [2.2, P({ h: [-.03, -.18, .08], t: [.42, 0, 0], c: [-.05, 0, 0], L: [.42, .42, .18], R: [-.42, .42, .2], pL: [.06, 0, -.08], pR: [-.05, 0, .22] })], [3, null]],
  /* FORTALEZA: cruza los brazos y los abre de golpe, plantada como un pilar */
  fortaleza: [[1, P({ h: [0, -.2, 0], t: [.5, 0, 0], c: [.4, 0, 0], L: [-.14, .72, .36], R: [.14, .82, .32], pL: [.12, 0, .06], pR: [-.13, 0, -.02] }), 'out'],
    [1.3, P({ h: [0, -.14, .04], t: [-.32, 0, 0], c: [-.45, 0, 0], L: [.56, .74, .12], R: [-.56, .74, .12], pL: [.14, 0, .06], pR: [-.15, 0, -.02], gp: [0, .02, 0] }), 'pasa'],
    [2, P({ h: [0, -.16, .03], t: [-.22, 0, 0], c: [-.35, 0, 0], L: [.54, .64, .16], R: [-.54, .64, .16], pL: [.14, 0, .06], pR: [-.15, 0, -.02] })],
    [2.4, P({ h: [0, -.13, 0], t: [.05, 0, 0], c: [-.05, 0, 0], L: [.46, .56, .2], R: [-.46, .56, .2], pL: [.12, 0, .06], pR: [-.13, 0, -.02] })], [3, null]],
  /* GANCHO: arma el tiro atrás, lanza y tira con toda la espalda */
  'prep Gancho de cadena': [[1, P({ h: [-.06, -.14, -.14], hr: [0, -.4, 0], t: [.02, -1.25, -.1], c: [.05, .1, 0], L: [.14, .84, .38], R: [-.4, .86, -.36], pL: [.04, 0, .16], pR: [-.1, 0, -.16], gp: [0, 0, -.08] }), 'out']],
  gancho: [[1, P({ h: [.04, -.17, .2], hr: [0, .45, 0], t: [.45, 1.15, .1], c: [-.1, 0, 0], L: [.4, .56, -.2], R: [0, .84, .66], pL: [.05, 0, .32], pR: [-.08, 0, -.2], gp: [0, 0, .12] }), 'seco'],
    [1.25, P({ h: [.02, -.2, .1], t: [.35, .7, 0], c: [-.05, 0, 0], L: [.06, .72, .5], R: [-.04, .82, .56], pL: [.05, 0, .32], pR: [-.08, 0, -.2] }), 'io'],
    [1.7, P({ h: [-.06, -.26, -.2], hr: [0, -.5, 0], t: [-.3, -1.0, -.12], c: [.1, .1, 0], L: [-.12, .56, .2], R: [-.42, .52, -.24], pL: [.05, 0, .32], pR: [-.1, 0, -.2], g: [-.16, 0, 0], gp: [0, 0, -.14] }), 'out'],
    [2.3, P({ h: [-.04, -.18, -.1], t: [.05, -.6, 0], c: [.05, 0, 0], L: [.02, .62, .3], R: [-.4, .52, -.08], pL: [.05, 0, .2], pR: [-.1, 0, -.12] })], [3, null]],
  /* DESPERTAR: se encoge, ruge con los cuernos al cielo, arranca el espadón de las llamas y lo baja hacia atrás */
  furia: [[1, P({ h: [0, -.28, .04], t: [.95, 0, 0], c: [.25, 0, 0], L: [.2, .42, .34], R: [-.2, .42, .34], pL: [.12, 0, .06], pR: [-.13, 0, -.04] }), 'in'],
    [1.25, P({ h: [0, -.3, .04], t: [1.0, 0, 0], c: [.3, 0, 0], L: [.18, .4, .34], R: [-.18, .4, .34], pL: [.12, 0, .06], pR: [-.13, 0, -.04] })],
    [1.8, P({ h: [0, -.06, .06], t: [-.42, 0, 0], c: [-.6, 0, 0], L: [.56, .82, 0], R: [-.56, .8, .02], pL: [.13, 0, .06], pR: [-.14, 0, -.04], gp: [0, .03, 0] }), 'pasa'],
    [2.12, P({ h: [-.03, -.18, .02], t: [.3, -.35, -.1], c: [-.1, .2, 0], L: [.46, .66, .16], R: [-.56, .36, .2], pL: [.13, 0, .1], pR: [-.14, 0, -.06] }), 'io'],
    [2.42, P({ h: [.03, -.02, .02], t: [-.2, -.2, .1], c: [-.2, .1, .1], L: [.46, .56, .14], R: [-.6, 1.2, .06], pL: [.12, 0, .1], pR: [-.14, 0, -.08] }), 'out'],
    [2.62, P({ h: [0, -.03, .02], t: [-.18, -.25, .1], c: [-.18, .15, .1], L: [.46, .56, .14], R: [-.62, 1.16, .02], pL: [.12, 0, .1], pR: [-.14, 0, -.08] })],
    [2.86, P({ h: [.02, -.17, 0], t: [.3, -.45, .04], c: [-.02, .35, 0], L: [.38, .52, .28], R: [-.52, .46, -.18], pL: [.08, 0, .14], pR: [-.11, 0, -.12] }), 'in'], [3, null]],
  /* CIERRE del Despertar: suelta el aire, los hombros caen y se endereza */
  cierre: [[1, P({ h: [0, -.2, 0], t: [.62, 0, 0], c: [.35, 0, 0], L: [.36, .34, .2], R: [-.36, .32, .18], pL: [.09, 0, .06], pR: [-.1, 0, -.04] }), 'out'],
    [2, P({ h: [0, -.18, 0], t: [.55, 0, 0], c: [.3, 0, 0], L: [.37, .36, .18], R: [-.37, .34, .16], pL: [.09, 0, .06], pR: [-.1, 0, -.04] })],
    [2.5, P({ h: [0, -.05, 0], t: [-.02, .1, 0], c: [-.12, 0, 0], L: [.38, .52, .14], R: [-.39, .5, .12], pL: [.06, 0, .06], pR: [-.08, 0, -.03] }), 'io'], [3, null]],
  /* ULTI: hunde los puños, arranca el espadón de la tierra, lo sube con el cuerpo entero y lo descarga */
  espadon: [[.3, P({ h: [-.04, -.3, .02], t: [1.1, -.35, 0], c: [-.15, 0, 0], L: [-.14, .16, .32], R: [-.22, .1, .3], pL: [.1, 0, .16], pR: [-.12, 0, -.14] }), 'out'],
    [.42, P({ h: [-.05, -.31, 0], t: [1.12, -.45, 0], c: [-.1, 0, 0], L: [-.16, .15, .3], R: [-.26, .1, .26], pL: [.1, 0, .16], pR: [-.12, 0, -.14] })],
    [.78, P({ h: [0, .04, -.08], t: [-.5, 0, 0], c: [-.2, 0, 0], L: [.07, 1.4, -.12], R: [-.07, 1.36, -.16], pL: [.06, .04, .1], pR: [-.08, .06, -.16], g: [-.16, 0, 0], gp: [0, .3, -.06] }), 'io'],
    [.86, P({ h: [0, .05, -.1], t: [-.56, 0, 0], c: [-.15, 0, 0], L: [.07, 1.4, -.18], R: [-.07, 1.35, -.22], pL: [.06, .06, .1], pR: [-.08, .08, -.18], g: [-.2, 0, 0], gp: [0, .34, -.08] })],
    [1, P({ h: [0, -.22, .14], t: [.66, 0, 0], c: [-.35, 0, 0], L: [.05, .46, .6], R: [-.05, .42, .56], pL: [.08, 0, .34], pR: [-.1, 0, -.2], g: [0, 0, 0], gp: [0, 0, .16] }), 'in'],
    [2, P({ h: [0, -.25, .14], t: [.74, 0, 0], c: [-.5, 0, 0], L: [.05, .42, .6], R: [-.05, .38, .56], pL: [.08, 0, .34], pR: [-.1, 0, -.2], g: [0, 0, 0], gp: [0, 0, .16] }), 'out'],
    [2.35, P({ h: [0, -.2, .1], t: [.6, 0, 0], c: [-.45, 0, 0], L: [.05, .46, .56], R: [-.05, .42, .52], pL: [.08, 0, .3], pR: [-.1, 0, -.18], gp: [0, 0, .12] })],
    [2.72, P({ h: [0, -.08, .02], t: [-.12, -.35, 0], c: [-.2, .2, 0], L: [.34, .6, .22], R: [-.42, .86, .12], pL: [.07, 0, .12], pR: [-.09, 0, -.06] }), 'io'], [3, null]],
  /* ESTELAR: despierta la montaña: puños al piso, empuja la ola y la levanta con los brazos */
  montana: [[.6, P({ h: [0, .04, -.06], t: [-.5, 0, 0], c: [-.4, 0, 0], L: [.22, 1.4, -.08], R: [-.22, 1.4, -.08], pL: [.08, .05, .06], pR: [-.1, .05, -.08], g: [-.14, 0, 0], gp: [0, .26, -.04] }), 'out'],
    [1, P({ h: [0, -.27, .12], t: [.95, 0, 0], c: [-.35, 0, 0], L: [.18, .1, .5], R: [-.18, .1, .5], pL: [.12, 0, .18], pR: [-.14, 0, -.16], g: [.12, 0, 0], gp: [0, 0, .1] }), 'in'],
    [1.65, P({ h: [0, -.28, .14], t: [.98, 0, 0], c: [-.5, 0, 0], L: [.19, .1, .52], R: [-.19, .1, .52], pL: [.12, 0, .18], pR: [-.14, 0, -.16], g: [.12, 0, 0], gp: [0, 0, .1] }), 'lin'],
    [1.95, P({ h: [0, -.02, .1], t: [-.42, 0, 0], c: [-.55, 0, 0], L: [.34, 1.3, .22], R: [-.34, 1.3, .22], pL: [.12, 0, .18], pR: [-.14, 0, -.16], gp: [0, .06, .1] }), 'pasa'],
    [2.5, P({ h: [0, -.05, .08], t: [-.34, 0, 0], c: [-.5, 0, 0], L: [.42, 1.16, .24], R: [-.42, 1.16, .24], pL: [.12, 0, .18], pR: [-.14, 0, -.16] })], [3, null]],
  /* ESQUIVA: se hace bola de caparazón, rueda y frena con el puño en el piso */
  esquiva: [[.16, P({ h: [0, -.2, .02], t: [1.0, 0, 0], c: [.6, 0, 0], L: [.14, .5, .3], R: [-.14, .5, .3], pL: [-.02, .14, .12], pR: [.02, .14, .12], g: [.9, 0, 0], gp: [0, -.12, 0] }), 'in'],
    [.92, P({ h: [0, -.2, .02], t: [1.1, 0, 0], c: [.7, 0, 0], L: [.12, .5, .28], R: [-.12, .5, .28], pL: [-.02, .16, .14], pR: [.02, .16, .14], g: [5.7, 0, 0], gp: [0, -.14, 0] }), 'lin'],
    [1.08, P({ h: [0, -.28, 0], t: [.85, .3, 0], c: [-.2, 0, 0], L: [.44, .56, .02], R: [-.12, .12, .42], pL: [.12, 0, .24], pR: [-.12, 0, -.2], g: [6.283, .3, 0] }), 'out'],
    [1.6, P({ h: [0, -.27, .02], t: [.8, .3, 0], c: [-.25, 0, 0], L: [.42, .52, .04], R: [-.12, .12, .42], pL: [.12, 0, .22], pR: [-.12, 0, -.18], g: [6.283, .15, 0] })], [2.2, P({ h: [0, -.16, 0], t: [.42, .2, 0], c: [0, 0, 0], L: [.38, .52, .16], R: [-.3, .4, .3], pL: [.08, 0, .1], pR: [-.09, 0, -.08], g: [6.283, 0, 0] })], [2.999, P_LISTA_G]],
  /* GUARDIA: el golpe la hunde y vuelve; la parada perfecta aparta el arma con los antebrazos */
  bloqueo: [[1, P({ h: [0, -.2, -.12], t: [.08, .12, 0], c: [.42, 0, 0], L: [-.07, .86, .26], R: [.08, .76, .3], pL: [.06, 0, .16], pR: [-.09, 0, -.18], g: [-.1, 0, 0], gp: [0, 0, -.1] }), 'out'], [2, null, 'pasa']],
  parada: [[1, P({ h: [0, -.12, .12], t: [-.1, .6, 0], c: [0, 0, 0], L: [.5, .98, .22], R: [-.38, .96, .24], pL: [.06, 0, .2], pR: [-.09, 0, -.1], gp: [0, 0, .08] }), 'out'], [2, P({ h: [0, -.12, .08], t: [0, .4, 0], L: [.46, .8, .24], R: [-.38, .8, .26], pL: [.06, 0, .16], pR: [-.09, 0, -.1] })], [3, null]],
  /* BÁSICOS con el espadón: gestos fluidos. Cadera → hombros → brazos → hoja, y cada golpe hereda el impulso del anterior.
     1 · barrida: se enrosca sin detenerse, pisa, la cadera tira y la hoja sale como un látigo; el giro sigue de largo y ya carga el revés */
  jabF: Object.assign([[.3, P({ h: [-.03, -.13, -.07], hr: [0, -.34, 0], t: [.2, -.95, -.1], c: [.03, .16, 0], L: [.36, .58, .4], R: [-.46, .58, -.3], g: [0, -.12, 0], gp: [0, 0, -.05], cl: [0, .12, .1, -.15] })],
    [.58, P({ h: [-.05, -.2, -.1], hr: [0, -.6, 0], t: [.3, -1.42, -.16], c: [.02, .22, .04], L: [.24, .53, .47], R: [-.46, .55, -.36], g: [0, -.2, 0], gp: [0, 0, -.09], cl: [.05, .28, .2, -.32], z: .07 })],
    [1, P({ h: [.04, -.15, .14], hr: [0, .5, 0], t: [.14, .56, .1], c: [-.04, -.1, 0], L: [.46, .74, -.14], R: [-.14, .58, .58], g: [0, .1, 0], cl: [.05, -.2, 0, .3], z: -.05 }), 2],
    [1.34, P({ h: [.09, -.2, .1], hr: [0, .78, .05], t: [.26, 1.42, .2], c: [0, -.4, .05], L: [.36, .62, -.36], R: [.32, .54, .4], g: [0, .3, .06], gp: [.03, 0, .04], cl: [.1, -.3, 0, .35], z: .03 })],
    [1.9, P({ h: [.07, -.24, .04], hr: [0, .6, 0], t: [.34, 1.2, .16], c: [-.06, -.35, 0], L: [.36, .5, -.16], R: [.28, .46, .42], g: [0, .18, .03], cl: [0, -.15, 0, .2], z: .05 })],
    [2.45, P({ h: [.02, -.14, .03], t: [.14, .1, 0], c: [-.03, 0, 0], L: [.38, .6, .12], R: [-.36, .52, .42] })], [3, null]],
    { fl: [.16, .08, 0], pies: [[[.02, .7, .13, .32, .11], [2.45, 2.85, null, 0, .06]], [[.44, 1.16, -.16, -.12, .1, -.2], [2, 2.45, null, 0, .06]]] }),
  /* 2 · revés de caldera: el mango va por delante del pecho, donde llegan las dos manos. Se comprime cada vez más hasta el último instante; las piernas empujan, el cuerpo se estira y la hoja termina el movimiento */
  cruzadoF: Object.assign([[.32, P({ h: [.06, -.17, .04], hr: [0, .6, 0], t: [.3, 1.12, .15], c: [-.12, -.36, 0], L: [.36, .54, -.06], R: [.42, .48, .33], g: [0, .2, .04], gp: [0, 0, -.01], cl: [0, 0, 0, .3], z: .02 })],
    [.68, P({ h: [.08, -.245, .02], hr: [0, .72, 0], t: [.58, 1.32, .2], c: [-.34, -.5, 0], L: [.3, .32, .16], R: [.42, .45, .33], g: [0, .26, .06], gp: [0, 0, -.06], cl: [-.1, .1, -.2, .35], z: .13 })],
    [1, P({ h: [-.02, -.01, .1], hr: [0, -.2, 0], t: [-.06, -.08, -.05], c: [-.1, 0, 0], L: [-.02, .84, .4], R: [-.26, .84, .51], gp: [0, .02, 0], cl: [-.05, .45, .05, .4], z: -.08 }), 2],
    [1.36, P({ h: [-.05, .08, .06], hr: [0, -.55, -.05], t: [-.4, -.85, -.16], c: [-.2, .45, 0], L: [.4, .9, .14], R: [-.42, 1.1, .36], g: [-.1, -.1, -.05], gp: [0, .15, .02], cl: [.1, -.1, .55, 0], z: -.11 })],
    [1.86, P({ h: [-.04, -.19, .02], hr: [0, -.3, 0], t: [.1, -.7, -.08], c: [-.04, .4, 0], L: [.4, .62, .2], R: [-.54, .8, .14], z: .09 })],
    [2.3, P({ h: [-.02, -.09, .02], t: [.03, -.45, -.04], c: [0, .35, 0], L: [.38, .62, .26], R: [-.54, .78, .06] })], [3, null]],
    { fl: [.2, .1, 0], pies: [[[1.06, 1.8, .14, .06, .12], [2.55, 2.9, null, 0, .05]], [[.08, .62, -.13, .26, .12], [1.12, 1.84, -.14, -.12, .1], [2.2, 2.55, null, 0, .05]]] }),
  /* 3 · martillo de magma: el revés lo levanta; se arquea con la hoja en alto y cae primero el cuerpo, después la hoja. Sin quedarse en el aire: sube de golpe y cae acelerando */
  martilloF: Object.assign([[.4, P({ h: [0, .05, -.07], t: [-.4, -.14, 0], c: [-.12, 0, 0], L: [-.04, .92, .54], R: [-.2, 1.05, .55], g: [-.3, 0, 0], gp: [0, .27, -.05], cl: [.45, .1, .5, .1], z: -.13 })],
    [.62, P({ h: [0, -.02, -.02], t: [-.26, -.08, 0], c: [-.3, 0, 0], L: [-.03, .84, .62], R: [-.24, .93, .66], g: [-.14, 0, 0], gp: [0, .2, -.02], cl: [.4, .15, .45, .15], z: -.1 })],
    [1, P({ h: [0, -.19, .1], t: [.66, 0, 0], c: [-.52, 0, 0], L: [.05, .38, .46], R: [-.05, .36, .64], g: [.08, 0, 0], cl: [-.15, .3, -.15, .3], z: .06 }), 2.4],
    [1.9, P({ h: [0, -.215, .1], t: [.78, 0, 0], c: [-.58, 0, 0], L: [.05, .31, .42], R: [-.05, .29, .62], g: [.08, 0, 0], cl: [-.2, .3, -.2, .3], z: .1 })],
    [2.16, P({ h: [0, -.15, .06], t: [.46, .04, 0], c: [-.36, 0, 0], L: [.05, .4, .42], R: [-.05, .38, .62], z: -.03 })],
    [2.36, P({ h: [-.02, -.2, .02], t: [.52, .1, .04], c: [-.42, 0, 0], L: [.05, .36, .4], R: [-.05, .34, .58], z: .05 })],
    [2.64, P({ h: [-.04, -.17, -.09], hr: [0, -.35, 0], t: [-.06, -.7, -.12], c: [.02, .4, 0], L: [.26, .66, .34], R: [-.46, .64, .26], g: [-.08, -.08, 0], cl: [0, .1, .2, -.1] })], [3, null]],
    { fl: [.12, .06, 0], pies: [[[.03, .97, .16, .27, .26], [2.62, 2.92, null, 0, .06]], [[.03, .97, -.17, -.2, .22], [2.32, 2.62, null, 0, .06]]] }),
  /* Q · DESGARRO: baja el hombro izquierdo, clava la punta atrás y carga abriendo un surco. Si choca, arranca la hoja del piso y corta hacia arriba; si no, frena clavándola */
  'prep EmbestidaF': [[.6, P({ h: [0, -.22, -.12], hr: [0, -.3, 0], t: [.42, -.75, -.05], c: [.1, .45, 0], L: [.26, .66, .34], R: [-.52, .46, -.3], pL: [.08, 0, .18], pR: [-.1, 0, -.2], gp: [0, 0, -.12] }), 'out'],
    [1, P({ h: [0, -.26, -.14], hr: [0, -.35, 0], t: [.5, -.85, -.06], c: [.16, .55, 0], L: [.22, .64, .38], R: [-.52, .42, -.32], pL: [.08, 0, .2], pR: [-.1, 0, -.3], gp: [0, 0, -.16] }), 'io']],
  embestidaF: [[.5, P({ h: [0, -.22, -.04], t: [.5, -.75, -.05], c: [.14, .5, 0], L: [.22, .64, .38], R: [-.52, .44, -.34], gp: [0, 0, -.06] })],
    [1, P({ h: [0, -.14, .06], t: [.42, -.8, -.06], c: [.12, .6, 0], L: [.18, .64, .4], R: [-.5, .46, -.4], g: [.2, 0, 0], gp: [0, 0, .12] }), 'in'],
    [1.66, P({ h: [0, -.16, .06], t: [.46, -.85, -.06], c: [.14, .65, 0], L: [.18, .66, .4], R: [-.5, .46, -.42], g: [.24, 0, 0], gp: [0, 0, .14] }), 'lin'],
    [1.76, P({ h: [0, -.2, -.04], t: [.12, -.2, 0], c: [0, .15, 0], L: [.44, .8, .1], R: [-.54, .62, .1], pL: [.09, 0, .2], pR: [-.1, 0, 0], g: [-.02, 0, 0] }), 'io'],
    [1.9, P({ h: [0, -.28, -.14], t: [.02, .25, 0], c: [-.08, 0, 0], L: [.46, .6, -.06], R: [-.2, .56, .54], pL: [.12, 0, .3], pR: [-.12, 0, .06], g: [-.2, 0, 0], gp: [0, 0, -.04] }), 'out'],
    [2.35, P({ h: [0, -.26, -.08], t: [.12, .15, 0], c: [-.06, 0, 0], L: [.44, .56, 0], R: [-.2, .54, .52], pL: [.11, 0, .26], pR: [-.12, 0, .02], g: [-.06, 0, 0] })],
    [2.65, P({ h: [0, -.16, 0], t: [.12, -.3, 0], c: [0, .25, 0], L: [.36, .58, .22], R: [-.48, .56, .22], pL: [.08, 0, .16], pR: [-.1, 0, -.06] })], [3, null]],
  cornadaF: [[1, P({ h: [0, -.24, .1], hr: [0, -.3, 0], t: [.42, -.75, -.08], c: [.12, .6, 0], L: [.2, .68, .42], R: [-.52, .42, -.24], pL: [.07, 0, .22], pR: [-.1, 0, -.24], g: [.16, 0, 0], gp: [0, 0, .1] }), 'out'],
    [1.2, P({ h: [0, -.3, .1], hr: [0, 0, 0], t: [.34, -.35, 0], c: [-.05, .25, 0], L: [.1, .44, .42], R: [-.42, .36, .26], pL: [.08, 0, .24], pR: [-.11, 0, -.2], gp: [0, 0, .1] }), 'in'],
    [1.42, P({ h: [0, -.08, .14], hr: [0, .2, 0], t: [-.04, -.05, .04], c: [-.2, 0, 0], L: [-.06, .56, .54], R: [-.2, .66, .62], pL: [.07, 0, .22], pR: [-.08, 0, -.12], g: [-.12, 0, 0], gp: [0, .04, .1] }), 'lin'],
    [1.66, P({ h: [0, .06, .1], hr: [0, .1, 0], t: [-.2, -.14, 0], c: [-.3, 0, 0], L: [-.12, .84, .52], R: [-.28, .97, .56], pL: [.06, .06, .16], pR: [-.07, .1, -.1], g: [-.34, 0, 0], gp: [0, .16, .02] }), 'out'],
    [2, P({ h: [0, -.06, .06], t: [-.16, -.12, 0], c: [-.26, 0, 0], L: [-.1, .8, .52], R: [-.28, .92, .56], pL: [.07, 0, .18], pR: [-.09, 0, -.14], g: [-.3, 0, 0] })],
    [2.4, P({ h: [0, -.1, .02], t: [-.02, -.15, 0], c: [-.1, .1, 0], L: [.3, .74, .34], R: [-.46, .8, .36], pL: [.07, 0, .14], pR: [-.1, 0, -.1], g: [-.12, 0, 0] }), 'io'],
    [2.7, P({ h: [0, -.11, 0], t: [.08, -.35, 0], c: [0, .28, 0], L: [.36, .6, .26], R: [-.54, .66, .1], pL: [.07, 0, .13], pR: [-.1, 0, -.1] })], [3, null]],
  /* las mismas tres con el espadón: el golpe empuja la hoja contra el cuerpo, la parada la adelanta de un empujón y la rueda la lleva pegada al costado */
  bloqueoF: [[1, P({ h: [0, -.22, -.2], t: [-.04, .1, 0], c: [-.04, -.08, 0], L: [.2, .68, .08], R: [-.34, .54, .4], pL: [.07, 0, .18], pR: [-.1, 0, -.2], g: [-.1, 0, 0], gp: [0, 0, -.1] }), 'out'], [2, null, 'pasa']],
  paradaF: [[1, P({ h: [0, -.12, .12], t: [.02, -.1, 0], c: [-.15, .1, 0], L: [.2, .8, .2], R: [-.32, .66, .56], pL: [.07, 0, .22], pR: [-.1, 0, -.12], gp: [0, 0, .08] }), 'out'], [2, P({ h: [0, -.13, .06], t: [0, -.12, 0], c: [-.1, .1, 0], L: [.2, .76, .16], R: [-.33, .62, .52], pL: [.07, 0, .18], pR: [-.1, 0, -.12] })], [3, null]],
  esquivaF: [[.16, P({ h: [0, -.2, .02], t: [1.0, 0, 0], c: [.6, 0, 0], L: [.14, .5, .3], R: [-.5, .55, -.1], pL: [-.02, .14, .12], pR: [.02, .14, .12], g: [.9, 0, 0], gp: [0, -.12, 0] }), 'in'],
    [.92, P({ h: [0, -.2, .02], t: [1.1, 0, 0], c: [.7, 0, 0], L: [.12, .5, .28], R: [-.5, .55, -.1], pL: [-.02, .16, .14], pR: [.02, .16, .14], g: [5.7, 0, 0], gp: [0, -.14, 0] }), 'lin'],
    [1.08, P({ h: [0, -.28, 0], t: [.8, -.3, 0], c: [-.2, .2, 0], L: [.2, .12, .42], R: [-.52, .5, -.1], pL: [.12, 0, .2], pR: [-.12, 0, -.2], g: [6.283, 0, 0] }), 'out'],
    [1.6, P({ h: [0, -.26, .02], t: [.72, -.3, 0], c: [-.2, .25, 0], L: [.2, .13, .42], R: [-.52, .5, -.14], pL: [.12, 0, .2], pR: [-.12, 0, -.18], g: [6.283, 0, 0] })], [2.2, P({ h: [0, -.16, 0], t: [.36, -.32, 0], c: [0, .28, 0], L: [.32, .42, .32], R: [-.51, .51, -.16], pL: [.09, 0, .14], pR: [-.1, 0, -.12], g: [6.283, 0, 0] })], [2.999, F_QUIETO_G]],
}; })() };
GESTOS.fuerte = GESTOS.tanque; CLIP_BASE.fuerte = CLIP_BASE.tanque; POSTURA.fuerte = POSTURA.tanque;
/* =====================================================================
   DESPERTAR DEL TANQUE · lo que se VE (la mecánica está en IDEN / usarIden / auraIden). furia(y) es el único lugar que pregunta
   «¿normal o despierto?»; mirar la espada nunca cambia vida, alcance, velocidad ni posición.
   ===================================================================== */
const furia = y => y.idenT > 0 && !!IDEN[y.def.kit].desp;
/* fuego en lugar de rocas: llamarada en el centro, un aro de llamas que corre hasta el radio real del golpe y, con el rugido, la columna */
function furiaFuego(y, p, r) { const poco = Q.nivel === 'low', aros = [[0, .3, 5], [.06, .62, 7], [.13, .95, 9]]; let f = 0, rug = 0;
  VFX.onda(p, 0xff6a1a, r * 1.1, .5, 2.6); VFX.quemado(p, r * .6); VFX.luz(y.pecho(), C_TAN, 9, .35); VFX.sale('fuego', V3(p.x, .5, p.z), 0xffffff, { esc: 1.1, brillo: 1.2 }); VFX.sale('chispasArr', y.pecho(), C_TAN, { esc: 1.5, brillo: 2.2 });
  if (FUEGO) FUEGO.sparks(V3(p.x, .5, p.z), { count: 50, speed: [4, 10], life: [.4, 1], flake: .2 });
  FTICK.push({ t: 0, f(t) { while (f < 3 && t >= aros[f][0]) { const [, k, n0] = aros[f], n = poco ? Math.ceil(n0 * .6) : n0; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + f * 1.1; VFX.sale('llama', V3(p.x + Math.cos(a) * r * k, .35, p.z + Math.sin(a) * r * k), 0xffffff, { esc: .75 + .2 * f, brillo: 1.15 }); } f++; }
    if (!rug && t >= .2) { rug = 1; if (vivo(y)) { const q = y.pecho(); VFX.estallido(q.clone().add(V3(0, .1, 0)), V3(0, 1, 0), C_TAN, 1.7, 1); VFX.sale('fuego', q.clone().add(V3(0, .5, 0)), 0xffffff, { esc: .75, brillo: 1.15 }); VFX.sale('chispasArr', q, C_TAN, { esc: 1.5, brillo: 2.2 }); sacude(.4); } }
    return !(f > 2 && rug); } }); }
/* ESPADÓN DE LAVA (diseño C): la misma hoja del Espadón Celestial, en roca oscura con una vena que corre del mango a la punta. Una sola malla:
   aFilo marca el borde encendido. uH = hasta dónde existe la hoja (nace y se apaga con un frente de brasa) · uC = calor · uT = la lava fluye */
let G_LAVA = null;
function hojaLava() { if (!G_LAVA) { espadaTierra(); const E = G_ESP; G_LAVA = mergeGeometries([[E.h, 0], [E.f, 1], [E.m, 0], [E.c.clone().rotateZ(Math.PI).translate(0, .5, 0), 0]].map(([o, k]) => { const g = o.index ? o.toNonIndexed() : o.clone(); g.deleteAttribute('uv'); g.setAttribute('aFilo', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; })); }
  const U = { uT: { value: 0 }, uH: { value: 9 }, uC: { value: 1 }, uL: { value: 0 }, uG: { value: 0 }, uP: { value: 0 } }, m = new THREE.MeshStandardMaterial({ color: 0x2b2529, roughness: .8, metalness: .15, flatShading: true });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute float aFilo; varying float vFi; varying vec3 vLp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position; vFi = aFilo;');
    s.fragmentShader = `varying vec3 vLp; varying float vFi; uniform float uT, uH, uC, uL, uG, uP;
      vec2 lvH(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      float lvG(vec2 p){ vec2 n = floor(p), f = fract(p); float a = 8., b = 8.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + lvH(n + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }
    ` + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 q = vLp.xy; if (q.y > uH) discard; vec3 osc = vec3(.95, .11, .01), cla = vec3(2.1, .85, .16), e;
        if (vFi > .5) { diffuseColor.rgb = vec3(0.); e = vec3(1.15, .24, .03); }
        else { float x = q.x + .045 * sin(q.y * 7.) + .02 * sin(q.y * 17. + 1.), an = .055 * (1. - smoothstep(1.9, 2.3, q.y)) * smoothstep(.4, .7, q.y) + .004, hoja = step(.32, q.y);
          float flu = .55 + .45 * sin(q.y * 9. - uT * 3. + sin(q.x * 14. + uT) * 1.3), g = 1. - smoothstep(.02, .13, lvG(q * vec2(6.5, 3.4) + vec2(3.1, 0.)));
          float k = max((1. - smoothstep(an * .45, an, abs(x))) * (.65 + .35 * flu), g * .5 * (1. - smoothstep(.05, .2, abs(x)))); e = (mix(osc, cla, k * k) * k * (.8 + .2 * sin(uT * 2.2 - q.y * 3.)) + osc * exp(-abs(x) * 16.) * .35) * hoja; }
        /* preparar: un frente de luz sube por la vena y las grietas hasta la punta y deja caliente lo que ya recorrió · impacto: toda la lava se enciende un instante */
        { float ve = vFi > .5 ? .75 : (exp(-abs(q.x + .045 * sin(q.y * 7.)) * 22.) + .4 * (1. - smoothstep(.02, .12, lvG(q * vec2(6.5, 3.4) + vec2(3.1, 0.))))) * step(.32, q.y), fr = exp(-pow((q.y - uL) * 3.6, 2.)), de = (1. - smoothstep(uL - .1, uL + .1, q.y)) * smoothstep(uL - 1.1, uL, q.y) * .22;
          e += (vec3(1.8, .88, .24) * fr + cla * de) * ve * uG + vec3(1.7, .85, .22) * ve * uP; }
        totalEmissiveRadiance += e * uC + cla * 1.3 * exp((q.y - uH) * 7.); }`); };
  m.customProgramCacheKey = () => 'hojaLava'; const g = new THREE.Mesh(G_LAVA, m), sil = new THREE.Mesh(G_LAVA); g.renderOrder = 3; sil.renderOrder = 1; g.frustumCulled = sil.frustumCulled = false; g.visible = sil.visible = false; sc.add(g, sil);
  return { g, sil, U, cin: new VFX.Cinta(C_TAN, 14, .2), est: estelaHoja(64, .2), tj: estelaTajo(), sur: estelaHoja(72, 1.5, 1, [.9, .05, .015], [1.35, .24, .025]), D: V3(), N: V3(), A: V3() }; }
/* ETAPA 3 · por dónde pasa la hoja en cada golpe. k: [u, dirección, curva] con la misma u del gesto (1 = golpe) y dirección en ejes del cuerpo (x = su izquierda,
   y = arriba, z = adelante) · via = por dónde da la vuelta si arranca del lado contrario · corto = carga más corta si la hoja ya está adelante · dos = hasta qué u
   la izquierda también sostiene el mango · es = estela de la Q [desde u, hasta u, ancho, llama, color 1, color 2] · tj = corte de los básicos [desde u, hasta u, estilo de TAJOS] ·
   luz = [desde u, hasta u] en que la luz recorre la hoja hacia la punta */
const C_CAR = 0xff1a2e, _hj = (...d) => V3(...d).normalize();
const HOJA = {
  jab: { via: _hj(-1, .1, .35), corto: _hj(-1, .02, -.2), k: [[.62, _hj(-.6, -.08, -.8), 'io'], [1, _hj(-.06, .04, 1), 'ac'], [1.3, _hj(.93, .04, -.36), 'de'], [1.95, _hj(.95, -.16, .2), 'io'], [2.5, _hj(-.2, -.24, 1), 'io'], [2.85, _hj(-1, -.26, -.15), 'io']], tj: [.45, 1.36, 0], luz: [.06, .74] },
  cruzado: { via: _hj(.15, -.2, 1), dos: 1.12, k: [[.36, _hj(.95, -.22, .22), 'io'], [.72, _hj(.88, -.34, -.06), 'io'], [1, _hj(.02, .34, 1), 'ac'], [1.34, _hj(-.46, 1, .06), 'de'], [2, _hj(-.62, .66, -.5), 'io'], [2.5, _hj(-.55, .6, -.6), 'io'], [2.85, _hj(-.95, .1, -.5), 'io']], tj: [.66, 1.09, 1], luz: [.1, .84] },
  'prep Embestida': { via: _hj(-1, -.05, .3), k: [[1, _hj(-.34, -.36, -.93), 'out']] },
  embestida: { via: _hj(-1, -.05, .3), k: [[.4, _hj(-.32, -.34, -.93), 'out'], [1.64, _hj(-.26, -.34, -.93), 'lin'], [1.76, _hj(-1, -.12, .1), 'in'], [1.9, _hj(-.06, -.36, .93), 'out'], [2.35, _hj(-.06, -.36, .93), 'lin'], [2.65, _hj(-.8, -.1, .6), 'io'], [2.9, _hj(-.95, -.26, -.25), 'io']], en: [1.88, desgarroFrena], surco: [.8, 1.66] },
  cornada: { via: _hj(-1, -.05, .3), dos: [1.25, 2.15], k: [[1, _hj(-.62, -.3, -.75), 'out'], [1.2, _hj(-.86, -.26, .45), 'in'], [1.3, _hj(-.12, -.16, 1), 'lin'], [1.48, _hj(-.06, .62, .78), 'lin'], [1.7, _hj(-.4, .8, .45), 'out'], [2.05, _hj(-.46, .78, .42), 'io'], [2.4, _hj(-.75, .55, .36), 'io'], [2.7, _hj(-.9, .15, -.25), 'io'], [2.9, _hj(-.9, -.25, -.4), 'io']], es: [1.24, 1.74, .7, .75, [1.05, .05, .008], [1.8, .52, .05]], en: [1.36, desgarroCorte] },
  martillo: { via: _hj(-.5, 1, .1), dos: 2.45, k: [[.42, _hj(-.72, .7, .1), 'de'], [.6, _hj(-.66, .75, -.1), 'io'], [.84, _hj(-.3, .92, .34), 'ac'], [1, _hj(0, -.2, 1), 'sig'], [2.4, _hj(0, -.2, 1), 'lin'], [2.66, _hj(-.72, .3, .6), 'de'], [2.86, _hj(-.96, -.24, -.1), 'io']], tj: [.68, 1.15, 2], luz: [.05, .9] },
};
/* estela de la hoja: una tira de fuego entre el medio del filo y la punta. suelo = la misma tira acostada: un surco que se enfría */
function estelaHoja(N, vida, suelo = 0, ca = [1, .1, .03], cb = [2, .7, .1]) { const g = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), dat = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('dat', new THREE.BufferAttribute(dat, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  const U = { uT: { value: 0 }, uW: { value: .5 }, uN: { value: 1 }, uS: { value: suelo }, uA: { value: new THREE.Color(...ca) }, uB: { value: new THREE.Color(...cb) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: !!suelo, polygonOffsetFactor: suelo ? -5 : 0,
    vertexShader: 'attribute vec3 dat; varying vec3 vD; void main(){ vD = dat; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform float uT, uW, uN, uS; uniform vec3 uA, uB;   /* vD: edad 0→1, borde 0→1 (1 = punta), recorrido en metros */
      float eh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float en(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(eh(i), eh(i + vec2(1, 0)), f.x), mix(eh(i + vec2(0, 1)), eh(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float x = vD.x, y = vD.y, al, os; vec3 col;
        if (uS > .5) { float d = abs(y * 2. - 1.), n = en(vec2(vD.z * 5., y * 3.)) * .6 + en(vec2(vD.z * 14., y * 7.)) * .4, q = 1. - x, w = min(1., q * 5.);
          float nu = 1. - smoothstep(.08, .34, d + (n - .5) * .34), br = 1. - smoothstep(.45, .95, d + (n - .5) * .5); col = mix(uA * .5, uB, nu * q * q) * (nu * (.35 + .9 * q) + br * .22 * q) * q; os = br * .72 * w; }
        else { float n = en(vec2(vD.z * 3.2 - uT * 5., y * 5.)) * .62 + en(vec2(vD.z * 8. - uT * 9., y * 12.)) * .38, q = 1. - x, den = smoothstep(1. - uW, 1., y) * q * 1.25 + (n - .5) * .85 * uN * (1. - q * .45);
          al = smoothstep(.1, .5, den) * smoothstep(1., .955, y) * smoothstep(0., .25, q); col = mix(uA, uB, smoothstep(.5, 1.1, den)) * al; os = al * .82; }
        if (os < .004) discard; gl_FragColor = vec4(col, os); }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = suelo ? 3 : 7; sc.add(m);
  return { m, U, pts: [], s: 0, agrega(b, p) { const u = this.pts[0]; if (u) this.s += u.p.distanceTo(p); this.pts.unshift({ b: b.clone(), p: p.clone(), t: 0, s: this.s }); if (this.pts.length > N) this.pts.length = N; },
    corta() { this.pts.length = 0; m.visible = false; },
    paso(dt) { const L = this.pts; if (!L.length) { m.visible = false; return; } for (const q of L) q.t += dt; while (L.length && L[L.length - 1].t > vida) L.pop(); const k = L.length; m.visible = k > 1; if (k < 2) return; U.uT.value = (U.uT.value + dt) % 50;
      for (let i = 0; i < k; i++) { const q = L[i], j = i * 6, e = q.t / vida; pos[j] = q.b.x; pos[j + 1] = q.b.y; pos[j + 2] = q.b.z; pos[j + 3] = q.p.x; pos[j + 4] = q.p.y; pos[j + 5] = q.p.z; dat[j] = dat[j + 3] = e; dat[j + 1] = 0; dat[j + 4] = 1; dat[j + 2] = dat[j + 5] = q.s; }
      g.setDrawRange(0, (k - 1) * 6); g.attributes.position.needsUpdate = g.attributes.dat.needsUpdate = true; } }; }
/* TAJOS · la estela de los tres básicos. Sale de la posición real de la hoja en cada cuadro y vive en tiempo real (el freno del golpe no la congela).
   El ancho y el brillo salen de la velocidad de la punta: nace en filo, se abre donde la hoja corre y se afina al frenar. Se deshace desde la cola y cada
   corte termina de apagarse aunque ya haya empezado el siguiente. Brasas y esquirlas van en la MISMA malla: todo es un solo dibujo.
   ancho = metros de hoja que barre · vida = segundos · sale = hacia dónde sigue el fuego ya soltado [hacia afuera, arriba, con el corte] · br = brasas por metro */
const TAJOS = [{ ancho: 1.3, vida: .21, sale: [1.5, .1, .05], br: 2.1 }, { ancho: .8, vida: .25, sale: [1.1, 3, .03], br: 2.4 }, { ancho: .5, vida: .13, sale: [0, -.6, .04], br: 1.6 }];
function estelaTajo(N = 120, M = 56) { const g = new THREE.BufferGeometry(), V = (N + M) * 4, pos = new Float32Array(V * 3), da = new Float32Array(V * 4), db = new Float32Array(V * 3), idx = []; for (let i = 0; i < N + M; i++) { const a = i * 4; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (const [n, a, k] of [['position', pos, 3], ['da', da, 4], ['db', db, 3]]) g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 da; attribute vec3 db; varying vec4 vA; varying vec3 vB; void main(){ vA = da; vB = db; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec4 vA; varying vec3 vB;   /* vA: edad 0→1, de adentro a la punta 0→1, metros recorridos, estilo (3 = brasa) · vB: fuerza 0→1, destello, metros de ancho */
      float eh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float en(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(eh(i), eh(i + vec2(1, 0)), f.x), mix(eh(i + vec2(0, 1)), eh(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float x = vA.x, y = vA.y, q = 1. - x; vec3 col; float os;
        if (vA.w > 2.5) { float l = vA.z, a = 1. - abs(y * 2. - 1.) / max(.02, smoothstep(0., .75, l) * smoothstep(1., .86, l)), f = smoothstep(0., .5, a); vec3 c = mix(vec3(.75, .04, .01), mix(vec3(2., .5, .05), vec3(2.3, 1.6, .75), smoothstep(.55, 1., q) * smoothstep(.4, 1., a)), smoothstep(0., .55, q)); f *= smoothstep(0., .3, q); col = c * f; os = f * .85; }
        else { float d = (1. - y) * vB.z, st = vA.w;   /* d = metros desde el filo hacia adentro */
          float hi = en(vec2(vA.z * .9, d * 15. + st * 7.)), fl = en(vec2(vA.z * 3.4 + x * 2.4, d * 6. + x * 2.)), n = hi * .55 + fl * .45;   /* hi = vetas largas que siguen el corte · fl = lenguas */
          float bo = y + (n - .5) * .75, come = mix(-.15, 1.15, x) + (1. - vB.x) * .12;   /* el borde de adentro se deshilacha y el desgaste avanza con la edad */
          float al = smoothstep(come - .02, come + .3, bo) * smoothstep(1., .985, y) * smoothstep(0., .18, q);
          float filo = exp(-pow((d - .045) / (.028 + .03 * vB.x * q + .03 * vB.y), 2.)) * smoothstep(.12, .5, q) * (.45 + .55 * vB.x), lava = smoothstep(.35, 1., bo * (1. - x * .55) + .1 * vB.y);
          vec3 bor = st > 1.5 ? vec3(.7, .02, .008) : st > .5 ? vec3(.85, .02, .012) : vec3(.72, .025, .008), cue = st > 1.5 ? vec3(1.9, .42, .03) : st > .5 ? vec3(1.95, .3, .03) : vec3(1.85, .46, .035);
          col = mix(bor, cue, lava) * (.55 + .55 * hi + .25 * vB.y); al *= .55 + .45 * lava; col = col * al + mix(vec3(1.8, .8, .16), vec3(2.1, 1.7, 1.1), filo * filo * max(vB.y, q)) * filo * (.8 + .3 * vB.y); os = min(1., al * .92 + filo * .75); }
        if (os < .004) discard; gl_FragColor = vec4(col, os); }` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 7; sc.add(m);
  const P = [], B = [], a = V3(), l = V3(), c = V3(); let C = null, n = 0;
  const vert = (p, e, y, s, w, f, d, an) => { pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; da[n * 4] = e; da[n * 4 + 1] = y; da[n * 4 + 2] = s; da[n * 4 + 3] = w; db[n * 3] = f; db[n * 3 + 1] = d; db[n * 3 + 2] = an; n++; };
  return { m, P, B, get C() { return C; }, corta() { P.length = B.length = 0; C = null; m.visible = false; },
    nuevo(k) { C = { k, T: TAJOS[k], s: 0, d: 0, br: 0 }; },
    /* o = eje de la hoja, d = su dirección, v = velocidad de la punta (vector), f = fuerza 0→1 */
    agrega(o, d, v, f, E) { const u = P[0], q = { C, p: o.clone().addScaledVector(d, 1.96 * E), d: d.clone(), v: v.clone(), f, E, t: 0, s: 0, a: C.T.ancho * f * E }; if (u && u.C === C) C.s += u.p.distanceTo(q.p); q.s = C.s; P.unshift(q); if (P.length > N) P.length = N; },
    brasa(p, v, d = .4, w = .05, g = -13) { if (B.length >= M) B.shift(); B.push({ p: p.clone(), v: v.clone(), t: 0, d, w, g }); },
    destello(k) { if (C) C.d = Math.max(C.d, k); },
    paso(dt) { if (!P.length && !B.length) { m.visible = false; return; } n = 0; let w = 0; for (const x of new Set(P.map(q => q.C))) x.d = Math.max(0, x.d - dt * 9);
      for (const q of P) { const T = q.C.T, r = q.C.s > .01 ? q.s / q.C.s : 1; q.t += dt; q.e = q.t / T.vida * (1 + .95 * (1 - r)); if (q.e >= 1) continue; const z = dt * (1 - q.e); q.p.addScaledVector(q.d, T.sale[0] * z).addScaledVector(q.v, T.sale[2] * z); q.p.y = Math.max(.05, q.p.y + T.sale[1] * z); P[w++] = q; } P.length = w;
      for (let i = 0; i + 1 < w; i++) { const q = P[i], u = P[i + 1]; if (q.C !== u.C) continue; for (const o of [q, u]) { const an = Math.max(.05, o.a * Math.pow(1 - o.e, .45)); vert(a.copy(o.p).addScaledVector(o.d, -an), o.e, 0, o.s, o.C.k, o.f, o.C.d, an); vert(o.p, o.e, 1, o.s, o.C.k, o.f, o.C.d, an); } }
      w = 0; for (const b of B) { b.t += dt; if (b.t >= b.d) continue; b.v.y += b.g * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .05) { b.p.y = .05; b.v.set(b.v.x * .35, Math.abs(b.v.y) * .25, b.v.z * .35); } B[w++] = b; const e = b.t / b.d, vm = b.v.length(), L = clamp(vm * .04, b.w, .6) * (1 - .6 * e), an = b.w * (1 - .8 * e) * Math.min(1, .3 + vm * .09);
        l.copy(b.v).multiplyScalar(1 / Math.max(.01, vm)); c.copy(cam.position).sub(b.p).cross(l); if (c.lengthSq() < 1e-6) c.set(1, 0, 0); c.normalize().multiplyScalar(an); for (const k of [-1, 1]) for (const h of [-1, 1]) vert(a.copy(b.p).addScaledVector(l, k * L * .5).addScaledVector(c, h), e, h * .5 + .5, k * .5 + .5, 3, 1, 0, 0); } B.length = w;
      m.visible = n > 0; g.setDrawRange(0, n / 4 * 6); for (const k of ['position', 'da', 'db']) { const at = g.attributes[k]; at.clearUpdateRanges(); at.addUpdateRange(0, Math.max(4, n) * at.itemSize); at.needsUpdate = true; } } }; }
/* giro por el camino más corto entre dos direcciones */
function giraDir(o, a, b, k) { const d = clamp(a.dot(b), -1, 1), w = Math.acos(d), s = Math.sin(w); if (s < .02) return o.copy(a).lerp(b, k).normalize(); const p = Math.sin((1 - k) * w) / s, q = Math.sin(k * w) / s; return o.set(a.x * p + b.x * q, a.y * p + b.y * q, a.z * p + b.z * q).normalize(); }
function rutaHoja(S, H, G, t, o) { if (S.HG !== G) { S.HG = G; S.D0 = (S.D0 || V3()).copy(S.D); S.cto = H.corto && S.D.z > .2; S.dob = S.D0.dot(S.cto ? H.corto : H.k[0][1]) < -.25; S.corte = 1; S.en = 0; }
  let i = 0; while (i < H.k.length && t >= G.at(H.k[i][0])) i++; if (i >= H.k.length) return null; const d1 = !i && S.cto ? H.corto : H.k[i][1], d0 = !i ? S.D0 : i === 1 && S.cto ? H.corto : H.k[i - 1][1], t0 = i ? G.at(H.k[i - 1][0]) : 0, k = CURVA[H.k[i][2]](clamp((t - t0) / Math.max(1e-3, G.at(H.k[i][0]) - t0), 0, 1));
  if (!i && S.dob) return k < .5 ? giraDir(o, d0, H.via, k * 2) : giraDir(o, H.via, d1, k * 2 - 1); return giraDir(o, d0, d1, k); }
/* lo que se ve en el golpe, conecte o no. El daño, el freno y el empuje los sigue poniendo golpe() */
function tajoFuria(y, r, n, dio) { const gm = n === 'martillo'; if ((dio || gm) && y.cg) y.cg.z = { a: 0, v: gm ? 5.4 : n === 'cruzado' ? -3 : 1.8, t: 0, k: dio ? gm ? 1 : .55 : 0 };   /* el cuerpo acusa su propio golpe: el martillo lo aplasta, el revés lo estira */
  const f = frente(y), l = V3(f.z, 0, -f.x), q = dio ? r.pechoV() : null, poco = Q.nivel === 'low', S = y.espL, K = S && S.tj, br = (p, v, d, w, g) => K && K.brasa(p, v, d, w, g);
  if (S) { S.des = dio || gm ? 1 : .45; K.destello(dio || gm ? 1 : .35); }   /* el núcleo se enciende justo en el impacto */
  if (n === 'jab') { if (dio) VFX.rayo(q.clone().addScaledVector(l, -.55).setY(q.y - .1), q.clone().addScaledVector(l, .5).setY(q.y + .25), C_CAR, .55, .13);
    if (dio) for (let i = 0; i < (poco ? 5 : 12); i++) br(q.clone().add(V3(rnd(-.12, .12), rnd(-.2, .25), rnd(-.12, .12))), l.clone().multiplyScalar(rnd(4, 11)).addScaledVector(f, rnd(-.5, 4)).setY(rnd(-.6, 2.6)), rnd(.2, .42), rnd(.03, .065), -9); }   /* salen con el corte: de su derecha a su izquierda */
  else if (n === 'cruzado') { if (dio) { sacudeDir(V3(0, 1, 0), .3); for (let i = 0; i < (poco ? 5 : 13); i++) br(q.clone().add(V3(rnd(-.2, .2), rnd(-.5, .2), rnd(-.2, .2))), V3(f.x * rnd(.2, 1.6), rnd(4.5, 11), f.z * rnd(.2, 1.6)).addScaledVector(l, rnd(-2.4, .6)), rnd(.32, .62), rnd(.03, .07), -13); } }
  else { const p = y.pos.clone().addScaledVector(f, 1.6).setY(0), g = V3(p.x, .16, p.z);   /* parte el piso: toda la fuerza en un punto. Grieta al rojo, núcleo, salpicadura de lava y rayos que salen de la punta */
    VFX.sale('nucleo', g.clone().setY(.3), 0xffa040, { esc: 1.1 }); for (let i = 0; i < (poco ? 6 : 22); i++) { const ras = i % 2, a = rnd(-1.5, 1.5), v = f.clone().applyAxisAngle(EJE_Y, a).multiplyScalar(ras ? rnd(5, 10) : rnd(.4, 2.4)); v.y = ras ? rnd(.6, 2) : rnd(4.5, 9.5); br(g.clone().addScaledVector(v, .02), v, ras ? rnd(.18, .32) : rnd(.35, .7), ras ? rnd(.03, .05) : rnd(.04, .085), ras ? -8 : -17); }
    VFX.marca(p, 'grieta', 1.15, 0xff2a18, 1.3, .7); VFX.estallido(g.clone().setY(.2), V3(f.x * .35, 1, f.z * .35), 0xff4a1c, 1.15, .5); VFX.luz(g.clone().setY(.9), 0xff5a20, 6, .2);
    for (const a of poco ? [0] : [-1.15, .05, 1.1]) { const d = f.clone().applyAxisAngle(V3(0, 1, 0), a); VFX.rayo(g, g.clone().addScaledVector(d, .95), C_CAR, .75, .2); } } }
/* DESGARRO · tres momentos: el choque del hombro (ahí va el daño), el corte que sale del piso y, si falla, la frenada */
function desgarroChoque(r, f) { const q = r.pechoV(), l = V3(f.z, 0, -f.x); VFX.rayo(q.clone().addScaledVector(l, .6).setY(.25), q.clone().addScaledVector(l, -.45).setY(q.y + .45), C_CAR, .8, .18); VFX.luz(q, 0xff4a20, 6, .22); }
function desgarroCorte(y, S) { const f = frente(y), l = V3(f.z, 0, -f.x), p = y.pos.clone().addScaledVector(f, 1.35).setY(.25), n = Q.nivel === 'low' ? 6 : 14; VFX.marca(V3(p.x, 0, p.z), 'grieta', 1.1, 0xff2a18, 1.4, .7); VFX.luz(p.clone().setY(1), 0xff5a20, 6, .25);
  for (let i = 0; i < n; i++) { const a = (i + rnd(0, 1)) / n, s = rnd(5, 8.5); particula({ p: p.clone().addScaledVector(l, rnd(-.12, .12)), v: f.clone().multiplyScalar(Math.cos(.55 + a * .95) * s).setY(Math.sin(.55 + a * .95) * s).addScaledVector(l, rnd(-.5, .5)), g: -15, c: i % 3 ? 0xff5a18 : 0xffa030, s0: rnd(.16, .3), s1: .04, d: rnd(.5, .85) }); } }
function desgarroFrena(y, S) { const p = V3(S.P.x, 0, S.P.z); VFX.marca(p, 'grieta', .8, 0xff2a18, 1.1, .6); VFX.sale('chispas', p.clone().setY(.15), C_TAN, { dir: frente(y).setY(.8), esc: 1, brillo: 2 }); }
function tomaEspadon(y) { const S = y.espL = recicla('espL', hojaLava); S.sil.material = y.sil; S.h = S.w = S.atr = S.f = S.fv = S.ch = 0; S.piso = false; S.yaw = null; S.D.set(-.4, -.2, -.9).normalize(); S.N.set(0, 1, 0); S.A.set(0, .5, 0); S.ruta = S.HG = null; S.dos = 0; S.est.corta(); S.tj.corta(); S.tG = S.tN = null; S.des = 0; S.sur.corta();
  const c = y.A.Sword_Idle && y.A.Sword_Idle.getClip(); S.dedos = []; if (c) for (const t of c.tracks) { const m = /^(R_(?:Pinky|Ring|Mid|Index|Thumb)\d)\.quaternion/.exec(t.name); if (m && y.B[m[1]]) S.dedos.push([y.B[m[1]], new THREE.Quaternion().fromArray(t.values, 0)]); }
  S.dedosL = []; const cl = y.A.Punch_Jab && y.A.Punch_Jab.getClip(); if (cl) for (const t of cl.tracks) { const m = /^(L_(?:Pinky|Ring|Mid|Index|Thumb)\d)\.quaternion/.exec(t.name); if (m && y.B[m[1]]) S.dedosL.push([y.B[m[1]], new THREE.Quaternion().fromArray(t.values, 0)]); }
  if (!S.listo && R.compile) { S.listo = 1; const rt = R.getRenderTarget(); R.setRenderTarget(COMP ? COMP.readBuffer : null); for (const o of [S.g, S.sil, S.cin.m, S.est.m, S.tj.m, S.sur.m]) R.compile(o, cam, sc); R.setRenderTarget(rt); } }   /* precalentado: que la primera Z no se trabe */
/* rueda con el espadón: la mano se queda en un extremo del EJE del giro (el que da a su derecha o a su espalda), así el cuerpo da la vuelta y la hoja sigue
   al costado sin barrer el piso. Mientras rueda, el cuerpo se va volviendo hacia la rival: por eso el eje se recalcula en cada cuadro */
function ejeRueda(y, S) { const a = y.cg.rd != null ? angDif(y.caraV, y.cg.rd) : 0, c = Math.cos(a), s = Math.sin(a), R = S.ruta; R[0] = s; R[1] = c; R[2] = R[4] * c; R[3] = -R[4] * s; return R; }
function ruedaF(y) { const S = y.espL, r = RIVALES(y)[0], f = frente(y), a = vivo(r) && dist(y, r) < 30 ? angDif(Math.atan2(r.pos.x - y.pos.x - f.x * 1.6, r.pos.z - y.pos.z - f.z * 1.6), y.cara) : 0; S.ruta = [0, 1, -1, 0, Math.cos(a) < Math.sin(a) + .15 ? 1 : -1]; return GESTOS.tanque.esquivaF; }
const ESP_K = [.62, .74], ESP_BORDE = [[0, -.34], [.28, .52], [-.28, .52], [0, 2.62], [.2, 2.4], [-.2, 2.4], [.36, 2.08], [-.36, 2.08], [.38, 1.78], [-.38, 1.78], [.3, 1.1], [-.3, 1.1]], ESP_VIA = V3(-.62, .05, .8).normalize();
/* el cuerpo resumido en esferas (hueso, largo del hueso, radio): si la hoja va a tocar una, se aparta */
const ESP_CPO = [['Head', .2, .27], ['Spine01', .06, .2], ['Pelvis', .03, .18], ['L_Upperarm', .1, .17], ['L_Forearm', .07, .12], ['L_Hand', .04, .08], ['R_Upperarm', .08, .14], ['L_Thigh', .06, .14], ['R_Thigh', .06, .14], ['L_Calf', .08, .11], ['R_Calf', .08, .11],
  ['Head', .17, .12, .15, .36], ['L_Clavicle', .2, .1, 0, -.35], ['R_Clavicle', .27, .1, .5, .18]];   /* cuerno y alas: con su corrimiento de costado */
const l_v = V3(), l_w = V3(), l_d = V3(), l_n = V3(), l_x = V3(), l_o = V3(), l_t = V3(), l_u = V3(), l_r = V3(), l_f = V3(), l_p = V3(), l_c = V3(), l_m = new THREE.Matrix4(), l_q = new THREE.Quaternion();
/* el corte de los básicos: entre un cuadro y otro la hoja recorre un arco, y la estela lo sigue por tramos cortos */
function tajoPaso(y, S, e, G, dt, dv, E) { const K = S.tj, O = S.tO || (S.tO = V3()), D = S.tD || (S.tD = V3()), V0 = S.tV || (S.tV = V3()), va = e && dt && G.t >= G.at(e[0]) && G.t <= G.at(e[1]);
  if (va && S.tG !== G) { S.tG = G; K.nuevo(e[2]); S.est.pts.length = 0; S.f0 = 0; }
  if (va && S.tN === G) { const an = Math.acos(clamp(D.dot(l_d), -1, 1)), T = TAJOS[e[2]]; l_v.copy(l_o).addScaledVector(l_d, 1.96 * E); const pv = l_u.copy(O).addScaledVector(D, 1.96 * E), di = pv.distanceTo(l_v); l_r.copy(l_v).sub(pv).multiplyScalar(1 / dt).clampLength(0, 140); const f1 = Math.pow(clamp((di / dt / E - 7) / 48, 0, 1), .6), f0 = S.f0;
    if (di > .04 && (f1 > 0 || f0 > 0)) { const m = Math.min(12, 1 + Math.ceil(an / .085)); for (let i = f0 > 0 ? 1 : 0; i <= m; i++) { const k = i / m; giraDir(l_w, D, l_d, k); if (f0 > 0) l_w.addScaledVector(l_t.copy(V0).sub(l_r), dt * k * (1 - k) * (1 - k) / (1.96 * E)).normalize();   /* sigue la curva que traía: sin quiebres entre cuadros */ K.agrega(l_x.copy(O).lerp(l_o, k), l_w, l_t.copy(V0).lerp(l_r, k).clampLength(0, 60), f0 + (f1 - f0) * k, E); K.P[0].t = (1 - k) * Math.min(dt, dv); }
      if (Q.nivel !== 'low') { K.C.br += di * T.br * f1; while (K.C.br >= 1) { K.C.br--; const k = Math.random(); giraDir(l_w, D, l_d, k); l_x.copy(O).lerp(l_o, k).addScaledVector(l_w, rnd(1.5, 1.95) * E); l_t.copy(l_r).clampLength(0, 70).multiplyScalar(rnd(.08, .24)).addScaledVector(l_w, rnd(.5, 2.6)); l_t.y += e[2] === 1 ? rnd(1, 3.4) : rnd(-.2, 1.6); K.brasa(l_x, l_t, rnd(.16, .4), rnd(.018, .042), -9); } }
      S.f0 = f1; O.copy(l_o); D.copy(l_d); V0.copy(l_r); } }
  else if (va) { S.tN = G; S.f0 = 0; O.copy(l_o); D.copy(l_d); V0.set(0, 0, 0); }
  K.paso(dv); }
/* cada cuadro, después del cuerpo: dónde está la mano, hacia dónde cae la hoja y que nunca cruce el cuerpo ni el piso */
function espadonLava(y, dt) { const S = y.espL, U = S.U, G = y.cg && y.cg.G, n = G ? G.n : '', on = furia(y) && vivo(y) && !JUEGO.fin, nace = n === 'furia', gira = n === 'esquiva' && y.st === 'accion', E = y.esc || 1; const dv = Math.max(dt, DREAL * ((JUEGO.ko && JUEGO.ko.t > 0) || (JUEGO.lento && JUEGO.lento.t > 0) ? .3 : 1)); if (y.congT > 0) dt = 0; S.sur.paso(dt); const H = on && HOJA[n] && (y.st === 'accion' || y.st === 'libre') ? HOJA[n] : null;
  const meta = on && n !== 'espadon' && !(nace && G.t < .36) ? 1 : 0;   /* la ultimate arranca su propio espadón de la tierra: mientras tanto esta hoja se apaga */
  S.h += clamp(meta - S.h, -dt * (on ? 9 : vivo(y) && !JUEGO.fin ? 2.2 : 6), dt * (nace ? 3.4 : 6)); const ve = S.h > .01; S.g.visible = ve; S.sil.visible = S.h > .98; S.g.castShadow = S.h > .98; if (!ve) { S.est.paso(dt); S.tj.paso(dv); U.uG.value = U.uP.value = 0; S.w = S.atr = 0; S.piso = false; S.yaw = null; return; }
  const c = Math.cos(y.caraV), s = Math.sin(y.caraV), mundo = v => v.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c), local = v => v.set(v.x * c - v.z * s, v.y, v.x * s + v.z * c), sp = y.vel.length(), T1 = l_t, cae = y.st === 'golpe' || y.st === 'caido' || y.st === 'muerto' || y.enAire;
  /* con las habilidades que todavía son de puños (hasta su etapa) la lleva a la espalda; en los golpes de espadón la hoja sigue su propio recorrido (HOJA) */
  S.atr = H ? 0 : on && !gira && !nace && (y.st === 'accion' || y.st === 'salta') ? .4 : cae || gira || y.st === 'guardia' ? 0 : Math.max(0, S.atr - dt); S.w += ((S.atr > 0 ? 1 : 0) - S.w) * (1 - Math.exp(-dt * (H ? 34 : 16)));
  const Pq = b => y.B[b].getWorldPosition(new THREE.Vector3()); l_c.copy(Pq('Spine02')); l_u.copy(Pq('NeckTwist01')).sub(Pq('Waist')).normalize(); l_r.copy(Pq('R_Upperarm')).sub(Pq('L_Upperarm')).normalize().multiplyScalar(.35).add(mundo(l_f.set(-.65, 0, 0))).normalize(); l_f.crossVectors(l_u, l_r).normalize(); l_r.crossVectors(l_f, l_u);
  /* giros: la hoja llega tarde y se abre hacia afuera, nunca hacia el cuerpo */
  const dy = S.yaw === null ? 0 : Math.abs(angDif(S.yaw, y.caraV)); S.yaw = y.caraV; S.fv += dy * 5.5 + (-S.f * 70 - S.fv * 12) * dt; S.f = clamp(S.f + S.fv * dt, 0, .9);
  let r = 14, plana = 0, taj = 0; const k = clamp(sp / 4, 0, 1), piso = -(S.A.y - (H ? .13 : .05)) / (1.65 * E);
  if (H && rutaHoja(S, H, G, G.t, T1)) taj = 1;
  else if (S.atr > 0) { T1.copy(l_r).multiplyScalar(-.8).addScaledVector(l_u, -.55).addScaledVector(l_f, -.08); local(T1); r = 18; }
  else if (y.st === 'guardia') { T1.set(.86, .4, .2); r = 30; plana = 1; }
  else if (gira && S.ruta && G.t < G.fin * .66) { const [tx, tz, ex, ez] = ejeRueda(y, S); const o = Math.max(0, -tx); T1.set(-tx * (.92 - .5 * o) + ex * .42, piso, -tz * .92 + ez * (.42 + .5 * o)); r = 26;   /* hacia su derecha la hoja iría a la izquierda: queda más atrás para volver sin cruzar las piernas */ }
  else if (nace && G.t < .82) { T1.set(-.42, 1, -.16); r = 16; }
  else if (cae) { T1.copy(S.A).sub(l_c); T1.y *= .3; local(T1); if (T1.lengthSq() < .01) T1.set(-1, 0, 0); r = 12; }
  else { const h = Math.sqrt(Math.max(.05, 1 - piso * piso)), a = .5 - .16 * k + S.f + .25 * k * (1 - clamp(y.av ?? 1, 0, 1)); T1.set(-Math.sin(a) * h, piso, -Math.cos(a) * h); }
  T1.normalize(); if (taj) { l_w.crossVectors(S.D, T1); if (l_w.lengthSq() > 2e-4) (S.Nt || (S.Nt = V3(0, 1, 0))).copy(l_w).normalize(); S.D.copy(T1); } else if (S.w < .3 && S.atr <= 0 && ((T1.x > .1 && T1.z > -.1 && S.D.z < -.1) || (S.D.x > .1 && S.D.z > -.1 && T1.z < -.1))) T1.copy(ESP_VIA), r = Math.max(r, 24);   /* de atrás a cruzada delante: da la vuelta por afuera */
  if (S.D.dot(T1) < -.9) S.D.x -= .3; S.D.lerp(T1, 1 - Math.exp(-dt * r)).normalize();
  /* la muñeca acompaña y los dedos cierran */
  mundo(l_d.copy(S.D)); const B = y.B, mano = 1 - S.w; if (mano > .05) { for (const [b, q] of S.dedos) b.quaternion.slerp(q, mano); l_n.copy(Pq('R_Index1')).sub(Pq('R_Pinky1')).normalize(); l_q.setFromUnitVectors(l_n, l_d); const an = 2 * Math.acos(clamp(l_q.w, -1, 1)); if (an > .01) giraQ(B.R_Hand, new THREE.Quaternion().slerp(l_q, Math.min(1, 1.25 / an) * mano)); }
  S.A.copy(Pq('R_Hand')).lerp(Pq('R_Mid1'), .6);
  /* el plano de la hoja busca la cámara (así la vena se lee siempre); en guardia mira a la rival */
  if (taj && S.Nt) mundo(l_n.copy(S.Nt)); else if (plana) mundo(l_n.set(-.1, .15, 1)); else if (gira && S.ruta) mundo(l_n.set(S.ruta[2], .35, S.ruta[3])).normalize(); else if (S.atr > 0) l_n.copy(l_f); else l_n.copy(cam.position).sub(S.A).normalize(); if (l_n.dot(S.N) < 0) l_n.negate(); S.N.lerp(l_n, 1 - Math.exp(-dt * (taj ? 40 : 14)));
  const base = () => { l_n.copy(S.N).addScaledVector(l_d, -S.N.dot(l_d)); if (l_n.lengthSq() < 1e-4) l_n.set(l_d.y, l_d.z, l_d.x).addScaledVector(l_d, -(l_d.y * l_d.x + l_d.z * l_d.y + l_d.x * l_d.z)); l_n.normalize(); l_x.crossVectors(l_d, l_n);
    l_o.copy(S.A).addScaledVector(l_d, -.2 * E); if (S.w > .001) l_o.lerp(l_p.copy(l_c).addScaledVector(l_r, .46 * E).addScaledVector(l_u, .5 * E).addScaledVector(l_f, -(.43 + (S.ex || 0)) * E), S.w).addScaledVector(l_f, -1.5 * S.w * (1 - S.w) * E).addScaledVector(l_r, .7 * S.w * (1 - S.w) * E); };
  const bajo = () => { let m = 9, j = 0; ESP_BORDE.forEach(([x, z], i) => { const h = l_o.y + (l_x.y * x * ESP_K[0] + l_d.y * z * ESP_K[1] - Math.abs(l_n.y) * .07) * E; if (h < m) { m = h; j = i; } }); return [m, ESP_BORDE[j][1] * ESP_K[1] * E]; };
  base(); { const cp = ESP_CPO.map(([b, l, ra, a = 0, c = 0]) => { const o = B[b]; if (!o) return null; o.updateWorldMatrix(true, false); return [V3(a / 1.7, l / 1.7, c / 1.7).applyMatrix4(o.matrixWorld), ra * E, (a || c ? .17 : .3) * E]; }); let ex = 0;
    for (let i = 0; i < 3; i++) { let hubo = 0; for (const q of cp) { if (!q) continue; const p = l_p.copy(q[0]).sub(l_o), al = p.dot(l_d); if (al < q[2] || al > 1.95 * E) continue; const x = p.dot(l_x), n = p.dot(l_n), dx = Math.max(0, Math.abs(x) - .2 * E) * Math.sign(x), di = Math.hypot(dx, n), f = q[1] + .05 * E - di; if (f <= 0) continue;
        if (S.w > .5) { ex = Math.max(ex, (S.ex || 0) + f / E); continue; }
        hubo = 1; if (q[2] < .2 * E) { l_v.copy(l_o).sub(l_c).addScaledVector(l_w.copy(l_d), -l_v.dot(l_d)).normalize(); l_d.addScaledVector(l_v, Math.min(.22, f / al)).normalize(); base(); continue; } const u = l_v.copy(l_n).multiplyScalar(-n).addScaledVector(l_x, -dx).multiplyScalar(1 / Math.max(.02, di)).addScaledVector(l_w.copy(l_o).sub(l_c).setY(0).normalize(), .25).normalize(); l_d.addScaledVector(u, f / al).normalize(); base(); } if (!hubo) break; }
    S.ex = S.w > .5 ? clamp(ex > (S.ex || 0) ? ex : (S.ex || 0) - dt * .4, 0, .4) : 0; if (ex) base(); }
  for (let i = 0; i < 4; i++) { const [m, L] = bajo(); if (m >= .012 || L < .4 * E) break; l_d.y += (.016 - m) / (L - .2 * E); l_d.normalize(); base(); } { const [m] = bajo(); if (m < .008) l_o.y += .008 - m; } local(S.D.copy(l_d));
  /* golpes a dos manos: la izquierda agarra el mango por debajo de la derecha */
  { const d2 = taj && H.dos, w2 = d2 && G.t < G.at(d2[1] || d2) && G.t >= G.at(d2[0] || 0) ? 1 : 0; S.dos += (w2 - S.dos) * (1 - Math.exp(-dt * (w2 ? 40 : 18))); if (S.dos > .02) { l_p.copy(l_o).addScaledVector(l_d, -.02 * E); l_v.copy(l_c).sub(l_p).setY(0).normalize().multiplyScalar(.4); mundo(l_w.set(.75, -.6, 0)).add(l_v).normalize(); ik2(B.L_Upperarm, B.L_Forearm, B.L_Hand, l_p, l_w, S.dos); for (const [b, q] of S.dedosL) b.quaternion.slerp(q, S.dos); } }
  l_m.makeBasis(l_x, l_d, l_n); S.g.quaternion.setFromRotationMatrix(l_m); S.g.position.copy(l_o); S.g.scale.set(ESP_K[0] * E, ESP_K[1] * E, ESP_K[0] * E); S.sil.position.copy(S.g.position); S.sil.quaternion.copy(S.g.quaternion); S.sil.scale.copy(S.g.scale);
  /* lava: late con la respiración, arde los 6 s de protección y se enfría a latidos los últimos 3 */
  const av = y.idenT < 3 ? Math.max(0, y.idenT / 3) : 1; if (Q.nivel !== 'low') U.uT.value += dt; U.uH.value = S.h > .99 ? 9 : -.4 + S.h * 3.05; U.uC.value = ((av < 1 ? .18 + .5 * av + .5 * Math.max(0, Math.sin(y.idenT * 9.42)) * (.4 + .6 * av) : 1 + .25 * Math.min(1, y.protT || 0))) * (1 + .1 * Math.sin((y.cg ? y.cg.act : 0) * 2.1));
  /* la luz avanza hacia la punta mientras prepara el golpe; al pegar la hoja se enciende un instante (tiempo real) */
  { const L = taj && H.luz, k = L ? clamp((G.t - G.at(L[0])) / (G.at(L[1]) - G.at(L[0])), 0, 1) : 0, on = L && G.t < G.at(1); if (on) U.uL.value = .35 + 2.3 * k * (2 - k); U.uG.value = on ? Math.min(1, k * 5) * (.75 + .5 * k) : Math.max(0, U.uG.value - dv * 7); S.des = Math.max(0, (S.des || 0) - dv * 8); U.uP.value = S.des * S.des; }
  tajoPaso(y, S, taj && H.tj, G, dt, dv, E); if (!dt) return;
  { const e = H && H.es, va = taj && e && G.t >= G.at(e[0]) && G.t <= G.at(e[1]), O = S.eO || (S.eO = V3()), D = S.eD || (S.eD = V3()); if (va) { if (S.corte) { S.corte = 0; S.est.pts.length = 0; S.eN = 0; S.est.U.uW.value = e[2]; S.est.U.uN.value = e[3]; S.est.U.uA.value.setRGB(...e[4]); S.est.U.uB.value.setRGB(...e[5]); }
      const m = S.eN ? Math.min(6, 1 + Math.ceil(Math.acos(clamp(D.dot(l_d), -1, 1)) / .1)) : 1; for (let i = 1; i <= m; i++) { const k = i / m; l_v.copy(S.eN ? O : l_o).lerp(l_o, k); giraDir(l_w, S.eN ? D : l_d, l_d, k); S.est.agrega(l_t.copy(l_v).addScaledVector(l_w, .55 * E), l_u.copy(l_v).addScaledVector(l_w, 1.96 * E)); } S.eN = 1; O.copy(l_o); D.copy(l_d); } else S.eN = 0; S.est.paso(dt); }
  const P = l_p.copy(l_o).addScaledVector(l_d, 2.55 * ESP_K[1] * E);
  if (S.h < .98) { S.ch -= dt; if (S.ch <= 0) { S.ch = .025; const q = l_o.clone().addScaledVector(l_d, (-.4 + S.h * 3.05) * ESP_K[1] * E); particula({ p: q, v: V3(rnd(-.5, .5), rnd(.3, 1.1), rnd(-.5, .5)), c: meta || Math.random() < .4 ? 0xff7a2a : 0x6b625c, s0: rnd(.14, .26), s1: 0, d: rnd(.35, .7) }); } }
  if (taj && H.en && !S.en && G.t >= G.at(H.en[0])) { S.en = 1; (S.P || (S.P = V3())).copy(P); H.en[1](y, S); }
  /* Q · el surco: la punta clavada deja una zanja al rojo que se ensancha con la carrera y se enfría sola */
  if (taj && H.surco && G.t >= G.at(H.surco[0]) && G.t <= G.at(H.surco[1]) && P.y < .32 && S.P) { l_v.copy(P).sub(S.P).setY(0); if (l_v.lengthSq() > 1e-4) { if (n === 'embestida' && S.zan !== G) { S.zan = G; S.zl = 0; } S.zl = Math.min(4, (S.zl || 0) + l_v.length()); l_v.normalize(); l_w.set(-l_v.z, 0, l_v.x).multiplyScalar(.13 + .045 * S.zl); S.sur.agrega(l_t.copy(P).setY(.135).sub(l_w), l_u.copy(P).setY(.135).add(l_w)); } }
  /* la punta en el piso: línea fina de brasas; chispas fuertes solo al apoyarla, arrancar, girar y frenar */
  const toca = S.h > .98 && P.y < .2 && S.w < .3, vP = S.P ? S.P.distanceTo(P) / dt : 0; (S.P || (S.P = V3())).copy(P);
  if (toca && !S.piso) { VFX.sale('chispas', P.clone().setY(.08), C_TAN, { esc: .55, brillo: 2 }); S.fz = 0; } S.piso = toca; if (!toca || vP < 1.6 || vP > 40) return;
  S.cin.agrega(P.clone().setY(.03), P.clone().setY(.17)); const fz = dy / dt > 4 || y.frena > 0 || y.pivota > 0 || gira || (S.sp0 || 0) < sp - .12; S.sp0 = sp; S.ch -= dt;
  if (S.ch <= 0) { S.ch = fz ? .07 : .06; if (fz) VFX.sale('chispas', P.clone().setY(.08), C_TAN, { esc: .4, brillo: 1.9 }); else particula({ p: P.clone().setY(.06), v: V3(rnd(-.3, .3), rnd(.3, .9), rnd(-.3, .3)), c: 0xff7a2a, s0: rnd(.1, .18), s1: 0, d: rnd(.3, .55) }); } }
/* cada acción arranca su gesto; la mecánica de adentro no se toca */
{ const con = (o, k, n, tm) => { const f0 = o[k]; o[k] = (y, r, ...m) => { const a0 = y.acc, v = f0(y, r, ...m); if (v !== false && y.acc && y.acc !== a0) gesto(y, n, tm(y.acc)); return v; }; }, H = HABS.tanque;
  con(H[1], 'f', 'pisoton', A => ({ golpe: .12, dur: A.dur, cola: .5 })); con(H[2], 'f', 'fortaleza', A => ({ golpe: .05, dur: A.dur, cola: .55 })); con(H[3], 'f', 'gancho', A => ({ golpe: .12, dur: A.dur, cola: .45 }));
  con(KITS.tanque, 'sup', 'espadon', A => ({ golpe: .5, dur: A.dur + .1, cola: 1 })); con(ESTRELLA, 'tanque', 'montana', () => ({ golpe: .185, dur: 1.05, cola: .8, real: 1 })); ESTRELLA.fuerte = ESTRELLA.tanque; }

/* =====================================================================
   g147 · IDENTIDAD (tecla Z, estilo Lost Ark): medidor que se llena pegando (y un poco recibiendo);
   lleno → Z detona una onda propia de la clase y deja un buff con aura sobre el cuerpo.
   ===================================================================== */
const IDEN = {
  agil: { n: 'Tormenta', d: 'Onda eléctrica que aturde 0,9 s alrededor tuyo; después corres 40 % más 6 s con un aura de rayos.', c: 0x8fd8ff, cf: 0x5f8cff /* g174 · color de los efectos: eléctrico, no hielo. `c` sigue para la interfaz y las runas */, dur: 6, r: 3.6,
    f(y) { for (const o of RIVALES(y)) if (dist(o, y) < 3.6) { o.recibir(10, y, 'leve', { emp: 4, c: 0x8fd8ff }); aturdir(o, .9, y); VFX.rayo(y.pecho(), o.pecho(), 0xbfe8ff, .9, .25); } y.buf.veloz = Math.max(y.buf.veloz, 6); } },
  tanque: { n: 'Guerrero de Furia', d: 'Despiertas 30 s, una vez por ronda. Al despertar pegas 12, levantas a quien esté cerca y recibes 40 % menos daño 6 s.', c: 0xffd45c, cf: 0xff7a2a /* brasa: color de los efectos */, dur: 30, r: 3.4, /* DESPERTAR: dur = reloj del estado (idenT), prot = reloj de la reducción (protT) */ desp: 1, prot: 6,
    f(y) { for (const o of RIVALES(y)) if (dist(o, y) < 3.4) { o.recibir(12, y, 'leve', { emp: 2, c: 0xffd45c }); levantar(o, y, 2.6); } } },
  maga: { n: 'Sobrecarga arcana', d: 'Onda que frena; durante 6 s tus disparos se recargan al instante.', c: 0xd070ff, dur: 6, r: 3.6,
    f(y) { for (const o of RIVALES(y)) if (dist(o, y) < 3.6) { o.recibir(8, y, 'leve', { emp: 5, c: 0xd070ff }); o.buf.lento = 2.5; } y.mun = KITS.maga.mun; } },
  sanadora: { n: 'Santuario', d: 'Te curas 30 y empujas lejos; durante 6 s te curas 4 por segundo.', c: 0xfff2a0, dur: 6, r: 3.4,
    f(y) { cura(y, 30); for (const o of RIVALES(y)) if (dist(o, y) < 3.4) o.recibir(6, y, 'fuerte', { emp: 10, c: 0xfff2a0 }); } },
  domadora: { n: 'Espíritu del bosque', d: 'Raíces alrededor que atrapan 1 s; durante 6 s robas un 30 % de vida con cada golpe.', c: 0x9cf06a, dur: 6, r: 3.6,
    f(y) { for (const o of RIVALES(y)) if (dist(o, y) < 3.6) { o.recibir(8, y, 'leve', { emp: 0, c: 0x9cf06a }); aturdir(o, 1, y); } y.buf.vampiro = Math.max(y.buf.vampiro, 6); } },
};
IDEN.fuerte = IDEN.tanque;
IDEN.tiradora = { n: 'Ojo de la mantis', d: 'Abanico de 7 ráfagas que frena; durante 6 s tus ráfagas atraviesan y se recargan solas.', c: C_TIR, cf: C_TIR2, dur: 6, r: 3.4,
  f(y) { const d = frente(y); for (let i = -3; i <= 3; i++) virote(y, d.clone().applyAxisAngle(V3(0, 1, 0), i * .16), { dmg: 7, atr: 1, pega: o => { o.buf.lento = 2.5; } }); y.buf.halcon = 6; } };
function cargaIden(y, n) { if (y && y.aug && y.aug.idenR) n *= 1.5; if (!y || !IDEN[y.def.kit] || y.idenT > 0 || y.despU) return; const a = y.iden || 0; y.iden = Math.min(100, a + n); if (a < 100 && y.iden >= 100 && y.jugador) { numero(y.pecho().add(V3(0, 1.2, 0)), '¡Identidad lista! (Z)', 'cu'); } }
function usarIden(y) {
  const I = IDEN[y.def.kit]; if (!I || (y.iden || 0) < 100 || y.idenT > 0 || y.despU || !vivo(y) || !(y.st === 'libre' || y.st === 'guardia' || (y.st === 'accion' && y.acc && y.acc.combo))) return false;
  if (JUEGO.prep > 0) return false; sonido(y.def.kit === 'agil' ? 'rayo' : 'hechizo', .8); if (y.st !== 'libre') y.libre(); y.iden = 0; y.idenT = I.dur; if (I.desp) { y.despU = 1; y.despC = 0; y.protT = I.prot; } MOTOR.ev('identidad', { quien: y.def.n, n: I.n }); cartel(I.n.toUpperCase() + '!'); sacude(.5); congela(.08); pulsoBloom(.5, .8);
  const cf = I.cf || I.c; const p = y.pos.clone(); if (POSTURA[y.def.kit]) furiaFuego(y, p, I.r); else { VFX.capas(y.pecho(), cf, 1.5, { onda: false }); VFX.onda(p, cf, I.r * 1.15, .55, 3); VFX.marca(p, 'runa', I.r * 1.2, I.c, 4); VFX.escombros(p, 6, 1, .8);   /* g181 · sin el segundo aro blanco */ VFX.luz(y.pecho(), cf, 10, .32); VFX.sale('runa', y.pecho(), I.c, { esc: 1.4, brillo: 2 }); VFX.sale('chispasArr', y.pecho(), cf, { esc: 1.8, brillo: 2.4 }); } sacudeDir(V3(0, -1, 0), .7);
  if (RIVALES(y).some(o => dist(o, y) < I.r)) congela(.045);
  if (y.def.kit === 'agil') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; VFX.rayo(y.pecho(), y.pos.clone().add(V3(Math.cos(a) * I.r, .1, Math.sin(a) * I.r)), 0xbfe8ff, .7, .22); }
  y.anim('Spell_Simple_Enter', { una: 1, vel: 1.6, fade: .05 }); y.hacer({ dur: .35 }); gesto(y, 'furia', { golpe: .07, dur: .35, cola: .75 }); I.f(y); return true;
}
function auraIden(y, dt) {   /* aura continua mientras dura el buff, pegada al cuerpo (g148: shader de rayos + arcos + estela al moverse) */
  if (!y.auraS && IDEN[y.def.kit]) { { const ti = y.def.kit === 'agil' ? 14 : y.def.kit === 'maga' ? 9 : 10; y.auraS = recicla('aura' + ti, () => new VFX.Aura(ti)); } { const I = IDEN[y.def.kit]; y.auraS.poner(I.cf || I.c); } { const c = IDEN[y.def.kit].cf || IDEN[y.def.kit].c; y.estelaI = recicla('estelaI', () => new VFX.Cinta(c, 16, .34)); y.estelaI.color(c); } }
  if ((y.idenT > 0 || y.despC) && IDEN[y.def.kit].desp && (!vivo(y) || JUEGO.fin)) y.idenT = y.protT = y.despC = 0;   /* murió o terminó la ronda: el Despertar se corta sin ceremonia */
  if (y.despC && y.st !== 'accion') cierraDesp(y);   /* si los 30 s terminan en pleno golpe, primero termina el golpe */
  if (y.auraS) y.auraS.actualizar(dt, y.idenT > 0 && vivo(y) && !POSTURA[y.def.kit], y.pos, y.y);   /* g183 · el Tanque en Furia se pone al rojo (ver flash) en vez de llevar un plano de luz que le tapaba la cara */
  if (y.idenT > 0 && !(IDEN[y.def.kit].desp && !(y.protT > 0)) && y.vel.length() > 2.2) y.estelaI.agrega(y.pos.clone().setY(.35 + y.y), y.pos.clone().setY(1.55 + y.y));
  if (!(y.idenT > 0)) return; y.idenT -= dt; const I = IDEN[y.def.kit], c = I.cf || I.c, calma = I.desp && !(y.protT > 0); if (I.desp) y.protT = Math.max(0, y.protT - dt);   /* calma: pasada la protección, solo brasas sueltas */
  if (Math.random() < dt * (calma ? 7 : 26)) particula({ p: y.pos.clone().add(V3(rnd(-.5, .5), rnd(.1, 1.7) + y.y, rnd(-.5, .5))), v: V3(0, rnd(.6, 1.6), 0), c: I.desp ? C_TAN : c, s0: I.desp ? rnd(.12, .22) : rnd(.25, .4), s1: 0, d: .45 });
  y.auraT = (y.auraT || 0) - dt; if (y.auraT <= 0) { y.auraT = y.def.kit === 'agil' ? .12 : calma ? .7 : .3; const a = y.pecho().add(V3(rnd(-.4, .4), rnd(-.5, .6), rnd(-.4, .4)));
    if (y.def.kit === 'agil') VFX.rayo(a, a.clone().add(V3(rnd(-.8, .8), rnd(-.6, .6), rnd(-.8, .8))), 0xbfe8ff, .35, .1); else if (POSTURA[y.def.kit]) VFX.sale('chispasArr', a.setY(.2), C_TAN, { esc: .45, brillo: 1.6 }); else VFX.sale('magia', a, c, { esc: .5 }); }
  if (y.idenT <= 0 && I.desp) { y.idenT = 0; y.despC = 1; return; }
  if (y.idenT <= 0) { y.idenT = 0; numero(y.pecho().add(V3(0, 1, 0)), I.n + ' terminó', 'tx'); VFX.sale('aroV', y.pecho(), c, { esc: 1.2, alfa: .6 }); }
}
/* DESPERTAR · cierre a los 30 s: exhala, el calor se va en humo y cenizas y vuelve a ser el de siempre. No pega ni frena; caminar o atacar lo corta */
function cierraDesp(y) { y.despC = 0; if (y.st === 'libre') gesto(y, 'cierre', { golpe: .28, dur: .3, cola: .85 }); numero(y.pecho().add(V3(0, 1, 0)), IDEN[y.def.kit].n + ' terminó', 'tx'); sonido('fuego', .45);
  VFX.sale('humo', y.pecho(), 0x8a7f78, { esc: .8, alfa: .5, brillo: 1 }); for (let i = 0; i < 12; i++) particula({ p: y.pecho().add(V3(rnd(-.4, .4), rnd(-.6, .5), rnd(-.4, .4))), v: V3(rnd(-.4, .4), rnd(.3, .9), rnd(-.4, .4)), c: i % 3 ? 0x6b625c : 0xff7a2a, s0: rnd(.16, .28), s1: 0, d: rnd(.5, .9) }); }
/* pico breve de bloom (ultimate e identidad) */
let BLOOM_PICO = 0, BLOOM_BASE = null;
function pulsoBloom(t = .6, extra = 1.2) { if (!BLOOM) return; if (BLOOM_BASE === null) BLOOM_BASE = BLOOM.strength; BLOOM_PICO = Math.max(BLOOM_PICO, t); BLOOM.strength = BLOOM_BASE + extra * .55; }   /* g164 · el pulso ya no lava a blanco */
/* pasivas: siempre activas, se ven en la tarjeta de inicio */
const PAS = {
  tiradora: { n: 'Filo del viento', d: 'Cada 3.er golpe seguido a la misma rival hace 12 de daño extra.' },
  tanque: { n: 'Caparazón', d: 'Si pasan 6 s sin que te peguen, ganas un escudo de 15.', t(y, dt) { if ((y.tHit || 0) > 6 && (y.escudo || 0) < 15) { y.escudo = 15; y.escT = 30; VFX.sale('runa', y.pecho(), 0xffd45c, { esc: .7, alfa: .6 }); numero(y.pecho().add(V3(0, .9, 0)), '◈ Caparazón', 'tx'); y.tHit = 0; } } },
  agil: { n: 'Filo veloz', d: 'El 3.er golpe del combo es crítico y esquivar te devuelve una carga.' },
  maga: { n: 'Arcano', d: 'Cada 3.er disparo sale con 5 balas en vez de 3.' },
  sanadora: { n: 'Luz viva', d: 'Si pasan 4 s sin que te peguen, te curas 3 por segundo.', t(y, dt) { if ((y.tHit || 0) > 4 && y.hp < y.hpMax && vivo(y)) { y.hp = Math.min(y.hpMax, y.hp + 3 * dt); if (Math.random() < dt * 6) particula({ p: y.pos.clone().add(V3(rnd(-.5, .5), rnd(.2, 1.4), rnd(-.5, .5))), v: V3(0, 1.4, 0), c: 0x9dffb0, s0: .22, s1: 0, d: .6 }); } } },
  domadora: { n: 'Compañera', d: 'Una luciérnaga te sigue y cada 4 s dispara sola (6).', t(y, dt) { const r = y === JUEGO.yo ? JUEGO.el : JUEGO.yo;
      if (!y.comp) { y.comp = recicla('comp', () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(0xffe07a).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(.55); sc.add(s); return s; }); y.compT = 2; }
      const a = T * 2.2; y.comp.position.set(y.pos.x + Math.cos(a) * .9, 1.7 + Math.sin(T * 5) * .12 + y.y, y.pos.z + Math.sin(a) * .9); y.comp.visible = vivo(y);
      y.compT -= dt; if (y.compT <= 0 && vivo(r) && dist(y, r) < 10 && JUEGO.on && !JUEGO.fin) { y.compT = 4; const p = y.comp.position.clone(), d = r.pecho().sub(p).setY(0).normalize(); const b0 = y.pos.clone(); y.pos.copy(p).setY(0); bala(y, d, { c: 0xffe07a, vel: 15, dmg: 6, vida: .8, tam: .7 }); y.pos.copy(b0); } } },
};
PAS.fuerte = PAS.tanque;
/* g149 · ÍCONOS SVG del HUD (trazo limpio, sin texto adentro de los botones) */
const ICO = {
  ballesta: '<path d="M4 12h16"/><path d="M12 4c-4 2-6 5-6 8s2 6 6 8"/><path d="M12 4c4 2 6 5 6 8s-2 6-6 8"/><path d="M17 9l3 3-3 3"/>',
  voltereta: '<path d="M4 15a8 8 0 0 1 14-8"/><path d="M18 3v4h-4"/><path d="M20 13a8 8 0 0 1-9 7"/><circle cx="8" cy="18" r="1.5"/>',
  condena: '<path d="M3 12h12"/><path d="M12 8l4 4-4 4"/><path d="M19 4v16"/><path d="M21 6v12"/>',
  trampa: '<circle cx="12" cy="14" r="6"/><path d="M12 4v4M8 6l1.5 3M16 6l-1.5 3"/><path d="M9 14l3-3 3 3-3 3z"/>',
  reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/>',
  espada: '<path d="M19 3l-1.5 5L8 17.5 6.5 16 16 6.5z"/><path d="M5.5 14.5l4 4M4 20l2.5-2.5"/>',
  puno: '<path d="M7 11V7.5a1.5 1.5 0 013 0V10m0-3a1.5 1.5 0 013 0v3m0-2a1.5 1.5 0 013 0v4c0 4-2.5 6.5-6 6.5S6 17 6 14v-2.5a1.5 1.5 0 012-1.4"/>',
  mira: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/>',
  escudo: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 11l2 2 4-4"/>',
  guardia: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 7v10M8.5 11h7"/>',
  pisoton: '<path d="M3 19h18M6 19l2.5-5 3 3 3-6 3.5 8"/><path d="M12 3v5M9.5 6l2.5 2.5L14.5 6"/>',
  fortaleza: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><circle cx="12" cy="11.5" r="3.2"/>',
  cadena: '<rect x="2.5" y="9" width="9" height="6" rx="3"/><rect x="12.5" y="9" width="9" height="6" rx="3"/><path d="M9 12h6"/>',
  tajo: '<path d="M4 20C10 14 14 9 20 4"/><path d="M14 4h6v6"/><path d="M6 13c1 2 3 4 5 5" opacity=".6"/>',
  cuchillas: '<path d="M12 21V9M12 9l-1.6-5h3.2z"/><path d="M5.5 19.5L9 9.5M9 9.5L7.3 5.2l3 1.4z"/><path d="M18.5 19.5L15 9.5M15 9.5l1.7-4.3-3 1.4z"/>',
  luna: '<path d="M15.5 3.5a8.5 8.5 0 100 17 7 7 0 010-17z"/><path d="M19 7l.6 1.4L21 9l-1.4.6L19 11l-.6-1.4L17 9l1.4-.6z"/>',
  torbellino: '<path d="M12 12a2 2 0 104 0 4 4 0 10-8 0 6 6 0 1012 0 8 8 0 10-16 0"/>',
  bomba: '<circle cx="11" cy="14" r="6.5"/><path d="M15.5 9.5L18 7M18.5 3.5v1.5M21 6h-1.5M20.5 4l-1 1"/>',
  parpadeo: '<path d="M3 12h9"/><path d="M8.5 7.5L13 12l-4.5 4.5"/><circle cx="18" cy="12" r="3"/><path d="M18 6.5v1M18 16.5v1M23 12h-1"/>',
  hielo: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4L12 5.5 14.5 4M9.5 20L12 18.5l2.5 1.5"/>',
  rayo: '<path d="M13.5 2L5 13.5h6.2L9.5 22 19 10h-6.3z"/>',
  cura: '<path d="M9 3.5h6v5.5h5.5v6H15v5.5H9V15H3.5V9H9z"/>',
  lanza: '<path d="M3.5 20.5L16 8"/><path d="M13.5 4.5H20v6.5z"/><path d="M6 14.5l3.5 3.5"/>',
  velo: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5a5.5 5.5 0 010 11"/><path d="M12 9a3 3 0 010 6"/>',
  estrella: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.1 1.2 6L12 16.5l-5.4 2.9 1.2-6-4.5-4.1 6.1-.7z"/>',
  enjambre: '<circle cx="6.5" cy="8" r="2"/><circle cx="16.5" cy="6" r="2"/><circle cx="12" cy="16" r="2.5"/><path d="M8.5 8.5c2.5 1.5 3.5 4 3.5 5M14.8 7.5c-1 2.5-2 5-2.8 6"/>',
  raices: '<path d="M12 3v8M12 11c-4 2-6 5-7 10M12 11c4 2 6 5 7 10M12 11v10M8 16l-3-1.5M16 16l3-1.5"/>',
  flor: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6C10 5 14 4 14 7.8M14.4 12c4.6-2 5.6 2 1.8 2M12 14.4c2 4.6-2 5.6-2 1.8M9.6 12C5 14 4 10 7.8 10"/>',
  hongo: '<path d="M3.5 12.5a8.5 7.5 0 0117 0z"/><path d="M10 12.5v6a2 2 0 004 0v-6"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="14.5" cy="8" r="1" fill="currentColor"/>',
  impacto: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M5 19l3.5-3.5M15.5 8.5L19 5"/><circle cx="12" cy="12" r="2.4"/>',
  espadas: '<path d="M5 3l12 12M19 3L7 15"/><path d="M15 13l4 4-2 2-4-4M9 13l-4 4 2 2 4-4"/>',
  estrellas: '<path d="M8 3l1.5 3.3 3.5.4-2.6 2.4.7 3.5L8 11l-3.1 1.6.7-3.5L3 6.7l3.5-.4z"/><path d="M16.5 11l1.4 2.8 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  fenix: '<path d="M12 4c1.5 2 1.5 3.5 0 5.5"/><path d="M12 9.5C9 7 5.5 6.5 2.5 8c3 .5 5 2 6 4-2 0-4 1-5 3 3-.5 5.5 0 7.5 1.5V20l1 1.5 1-1.5v-3.5c2-1.5 4.5-2 7.5-1.5-1-2-3-3-5-3 1-2 3-3.5 6-4-3-1.5-6.5-1-9.5 1.5z"/>',
  torre: '<path d="M8 21h8M9.5 21l1-8h3l1 8"/><path d="M12 2.5l4 5-4 4.5-4-4.5z"/><path d="M5 9l2 1M19 9l-2 1"/>',
  dash: '<path d="M3 7h7M1.5 12H10M3 17h7"/><path d="M13.5 5l6.5 7-6.5 7"/>',
};
const ICO_H = { 'Semillas de luz': 'brillo', 'Bendición': 'escudo', 'Garrazo': 'tajo', 'Doble paso': 'dash', 'Corte en cono': 'cuchillas', 'Bola de fuego': 'sol', 'Ventisca': 'hielo', 'Bombas de luz': 'bomba', 'Salto de éter': 'parpadeo', 'Salto del viento': 'voltereta', 'Ráfaga cortante': 'condena', 'Guadaña de mantis': 'cuchillas', 'Frenesí de mantis': 'reloj', 'Embestida': 'escudo', 'Pisotón sísmico': 'pisoton', 'Fortaleza': 'fortaleza', 'Gancho de cadena': 'cadena', 'Tajo veloz': 'tajo', 'Abanico de cuchillas': 'cuchillas', 'Paso sombra': 'luna', 'Torbellino': 'torbellino',
  'Bomba arcana': 'bomba', 'Parpadeo arcano': 'parpadeo', 'Orbe helado': 'hielo', 'Cadena de rayos': 'rayo', 'Círculo de cura': 'cura', 'Lanza de luz': 'lanza', 'Velo protector': 'velo', 'Estrella fugaz': 'estrella',
  'Torreta arcana': 'torre', 'Fénix': 'fenix', 'Rayo celestial': 'rayo', 'Prisión de hielo': 'hielo', 'Enjambre': 'enjambre', 'Raíces': 'raices', 'Polen dorado': 'flor', 'Hongo saltarín': 'hongo' };
const ICO_U = { tiradora: 'torbellino', tanque: 'impacto', fuerte: 'impacto', agil: 'espadas', maga: 'estrellas', sanadora: 'sol', domadora: 'enjambre' };
const ICO_A = { tiradora: 'mira', tanque: 'puno', fuerte: 'puno', agil: 'espada', maga: 'mira', sanadora: 'mira', domadora: 'mira' };
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ICO.estrella}</svg>`;
const ULT_ = 0;
const ULT = { tiradora: 'Vendaval cortante', tanque: 'Espadón celestial', agil: 'Danza de cortes', maga: 'Lluvia de estrellas', sanadora: 'Juicio de luz', domadora: 'Gran enjambre', fuerte: 'Salto aplastante' };
function cura(y, n) { if (!vivo(y)) return; const a = Math.min(n, y.hpMax - y.hp); y.hp += a; if (a > 0) numero(y.pecho().add(V3(0, .6, 0)), '+' + Math.round(a), 'cu');
  for (let i = 0; i < 6; i++) particula({ p: y.pos.clone().add(V3(rnd(-.6, .6), rnd(.1, .4), rnd(-.6, .6))), v: V3(0, rnd(1.5, 3), 0), c: 0x9dffb0, s0: .25, s1: 0, d: .7 }); }
const ORBES = [];
/* g142 · balas de rango estilo Brawl: rápidas, se disparan caminando; cada clase con su forma */
const GLOW_SUAVE = new Map(); function mGlowSuave(c) { let m = GLOW_SUAVE.get(c); if (!m) { m = mGlow(c).clone(); m.opacity = .6; GLOW_SUAVE.set(c, m); } return m; }   /* g164 · halo tenue cacheado por color */
const M_NUCLEO = new THREE.SpriteMaterial({ map: null, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const G_BALA = new THREE.SphereGeometry(.15, 10, 8), M_BALA = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.4) }), M_GLOW = {};
function mGlow(c) { return M_GLOW[c] || (M_GLOW[c] = new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(c).multiplyScalar(1.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); }
function apuntarA(y, r) {   /* hacia dónde dispara: lo apuntado (g146), el cursor en modo ratón, si no a la rival (un poco adelantada) o al frente */
  if (y.aimDir) return y.aimDir.clone();
  if (y.jugador) { const d = haciaRaton(y); if (d) return d; if (!PC) { const o = masCerca(y, 12); if (o) return o.pos.clone().sub(y.pos).setY(0).normalize(); } }   /* g153 · PC: al puntero; celular sin apuntar: a la rival más cercana a tiro */
  if (!y.jugador && vivo(r) && dist(y, r) < 13) { const d = r.pos.clone().addScaledVector(r.vel, (y.punt ?? .18)).sub(y.pos); d.y = 0; if (!y.jugador && y.desv) d.applyAxisAngle(V3(0, 1, 0), rnd(-y.desv, y.desv)); return d.normalize(); }
  return frente(y);
}
function bala(y, dir, o) {
  const p = o.desde ? o.desde.clone() : y.pos.clone().addScaledVector(dir, .55); if (!o.desde) p.y = 1.05; const g = new THREE.Group(), t = o.tam || 1; g.position.copy(p);
  /* g161 · CUERPO 3D: cada proyectil tiene malla con volumen (orbe facetado, lanza de hielo, daga, semilla, medialuna…) + estela;
     la esfera vieja queda solo si todavía no cargó cuerpos.glb */
  const cu = o.cu || (o.largo ? 'hielo' : 'orbe'), mt = o.mt || (cu === 'hielo' || cu === 'cristal' ? 'hielo' : cu === 'dagger_1' || cu === 'one_handed_axe_1' ? 'metal' : cu === 'orbe' ? 'roca' : 'energia');
  const ESC_CU = { orbe: .52, hielo: 1.6, lanza: 2, dagger_1: .9, semilla: 1, bomba: .75, tajo: .8, esquirla: .5, cristal: 1.1, one_handed_axe_1: .8 };   /* g161 · escala con presencia en pantalla */
  let m = cu === 'orbe' ? VFX.nucleo(o.c, ESC_CU.orbe * t) : mt === 'luz' ? VFX.nucleo(o.c, (ESC_CU[cu] || 1) * (cu === 'dagger_1' ? 1.4 : .8) * t, cu) : VFX.cuerpo(cu, o.c, mt, (ESC_CU[cu] || .4) * t * (o.largo && cu !== 'hielo' && cu !== 'lanza' ? Math.min(1.6, o.largo * .6) : 1));
  if (!m) { m = new THREE.Mesh(G_BALA, M_BALA); m.scale.set(t * (o.largo ? .7 : 1), t * (o.largo ? .7 : 1), t * (o.largo || 1)); }
  if (cu === 'dagger_1') m.rotation.x = Math.PI / 2; g.add(m); g.rotation.y = Math.atan2(dir.x, dir.z);
  const s = new THREE.Sprite(mGlow(o.c)); s.scale.setScalar((cu === 'orbe' ? .72 : cu === 'dagger_1' ? .4 : mt === 'luz' ? .4 : 1.05) * t * (o.largo ? 1.2 : 1)); g.add(s); if (!M_NUCLEO.map) { M_NUCLEO.map = GLOW; M_NUCLEO.needsUpdate = true; } s.material = mGlowSuave(o.c); const nu = new THREE.Sprite(M_NUCLEO);   /* g164 · halo más tenue: manda el cuerpo 3D */ nu.scale.setScalar(.32 * t); if (cu !== 'orbe' && mt !== 'luz') g.add(nu); sc.add(g);   /* capas: cuerpo 3D + núcleo blanco chico + halo del color */
  const est = VFX.estela(o.c, cu === 'tajo' ? .2 : .34); if (cu !== 'dagger_1' || Math.random() < .3) VFX.sale('destello', p.clone(), o.c, { esc: .35 + .2 * t }); if (t >= 1.3) VFX.luz(p.clone(), o.c, 2 + t, .1);   /* destello al salir */
  ORBES.push({ g, m, cu, mt, est, gira: o.gira ?? (cu === 'orbe' || cu === 'semilla' ? 6 : cu === 'dagger_1' ? 0 : cu === 'bomba' ? 9 : 0), esq: o.esq || (cu === 'hielo' || cu === 'cristal' ? 'cristal' : 'esquirla'), v: dir.clone().multiplyScalar(o.vel), de: y, dmg: o.dmg, t: 0, c: o.c, vida: o.vida, atr: o.atr, vuelve: o.vuelve, roba: o.roba, fin: o.fin, pega: o.pega, tipo: o.tipo, tam: t, ya: new Set(), ida: 1 });
  if (cu !== 'dagger_1') particula({ p: p.clone(), c: o.c, s0: .25, s1: 1.1, d: .14 }); return ORBES[ORBES.length - 1];
}
/* disparo: si te estás moviendo, sigue caminando (solo gira el torso); quieta, hace el gesto completo, corto */
function dispara(y, r, fn, clip = 'Spell_Simple_Shoot', vel = 2) {
  if (!(y.st === 'libre' || (y.st === 'accion' && y.acc && y.acc.tiro && y.acc.t > .12)) || y.cds.atk > 0) return; y.cds.atk = .16; if (y.jugador) sonido(y.def.kit === 'tiradora' ? 'corte' : 'disparo', .28, .12);
  const d = apuntarA(y, r), mov = y.quiere && y.quiere.lengthSq() > .05 && y.vel.length() > 1;
  y.apunta = Math.atan2(d.x, d.z); y.apuntaT = .32;
  { const f0 = fn; fn = dd => { VFX.sale('destello', y.mano(), y.def.c, { esc: .45, brillo: 2.6 }); VFX.sale('chispas', y.mano(), y.def.c, { dir: dd, esc: .35, brillo: 2.2 }); y.emp.addScaledVector(dd, -1.3); y.retro = .14; f0(dd); }; }   /* g153 · destello en la mano y retroceso: se siente cada tiro */
  if (mov) { fn(d); y.retro = .12; y.acc = { t: 0, dur: .01, ev: [], tiro: 1 }; y.st = 'libre'; return 'mov'; }
  y.cara = y.apunta; const D = y.anim(clip, { una: 1, vel, fade: .05, desde: .12 }); y.hacer({ dur: Math.min(.36, D * .5), tiro: 1, combo: 1, corte: .1, ev: [[.04, () => fn(d)]] });
}
function orbe(y, r, desvio = 0, dmg = 8, o = {}) {
  const p = y.mano(); p.y = Math.max(p.y, .9); const to = r.pecho().addScaledVector(r.vel, .25), d = to.sub(p); d.y = 0; d.normalize().applyAxisAngle(V3(0, 1, 0), desvio);
  const g = new THREE.Group(), c = o.c || 0xd070ff, t = o.tam || 1; g.position.copy(p);
  const m = VFX.nucleo(c, .45 * t) || new THREE.Mesh(G_BALA, M_BALA); g.add(m);   /* g167 · núcleo + anillo */
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.2 * t); g.add(s);
  sc.add(g); ORBES.push({ g, m, cu: 'orbe', mt: 'roca', esq: 'esquirla', gira: 6, v: d.multiplyScalar(o.vel || 12.5), de: y, dmg, t: 0, c, sigue: o.sigue ? r : null, ya: new Set(), ida: 1 }); particula({ p, c, s0: .3, s1: 1.4, d: .2 });
}
function orbes(dt, todos) {
  /* g146 · si dos balas de rivales se cruzan, chocan y explotan */
  for (let a = ORBES.length - 1; a >= 0; a--) for (let b = a - 1; b >= 0; b--) { const A = ORBES[a], B = ORBES[b]; if (!A || !B || A.de === B.de || A.sigue || B.sigue) continue;
    if (A.g.position.distanceTo(B.g.position) < .75) { const m = A.g.position.clone().lerp(B.g.position, .5); VFX.impacto(m, V3(0, 1, 0), 0xffffff, true); VFX.sale('aroV', m, A.c, { esc: 1.3 }); VFX.sale('chispas', m, B.c, { dir: V3(0, 1, 0), esc: 1.2 }); numero(m.clone().add(V3(0, .6, 0)), '¡Choque!', 'tx'); sacude(.25); congela(.04);
      if (A.fin) A.fin(m.clone()); if (B.fin) B.fin(m.clone()); sc.remove(A.g); sc.remove(B.g); ORBES.splice(a, 1); ORBES.splice(b, 1); a--; break; } }
  for (let i = ORBES.length - 1; i >= 0; i--) { const o = ORBES[i]; o.t += dt;
    if (o.sigue && vivo(o.sigue) && o.t > .25) { const want = o.sigue.pecho().sub(o.g.position); want.y = 0; want.setLength(o.v.length()); o.v.lerp(want, Math.min(1, dt * 2.6)); }
    if (o.cono) conoPaso(o, dt); o.g.position.addScaledVector(o.v, dt * (o.cono ? o.f : 1)); const p = o.g.position; if (o.sigue) p.y = .9 + Math.sin(o.t * 9) * .15;
    if (Math.random() < .8) particula({ p: p.clone(), c: o.c, s0: o.cu === 'dagger_1' ? .2 : .32, s1: 0, d: .25 });
    if (o.cu === 'orbe' && Math.random() < .35) particula({ p: p.clone().add(V3(rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3))), c: o.c, s0: .16, s1: 0, d: .35 });   /* g167 · chispas sueltas */
    if (o.m) { if (o.gira) { o.m.rotation.z += dt * o.gira; o.m.rotation.y += dt * o.gira * .6; } if (o.cu === 'dagger_1') o.m.rotation.y += dt * 22; } if (o.est) { const w = .16 * (o.tam || 1); o.est.c.agrega(V3(p.x, p.y - w, p.z), V3(p.x, p.y + w, p.z)); }   /* g161 */
    if (o.vuelve && o.ida && o.t > o.vida * .5) { o.ida = 0; o.ya.clear(); }
    if (o.vuelve && !o.ida) { const w = o.de.pecho().sub(p); w.y = 0; const Lw = w.length(); o.v.lerp(w.setLength(o.v.length()), Math.min(1, dt * 9)); if (Lw < .6) o.t = 99; }
    let fin = o.t > (o.vida || (o.sigue ? 3.2 : 2)) * (o.vuelve ? 2.2 : 1) || Math.hypot(p.x, p.z) > ARENA + 2 || (o.cono && o.cono.fin) || (!o.vuelve && !o.cono && ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r));
    for (const f of todos) if (f !== o.de && vivo(f) && !o.ya.has(f) && Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < .62 * f.esc && Math.abs(p.y - (f.y + 1)) < 1.4) {
      if (f.st === 'guardia' && (f.guardT < .25 || f.def.kit === 'tanque' || f.def.kit === 'fuerte') && f.mira0(p)) { if (o.cono) { o.cono = null; o.vida = .5; o.ya = new Set(); if (o.v.length() < 1) o.v.copy(p).sub(f.pos).setY(0).setLength(-CONO.vel); } if (f.guardT >= .25) { sonido('metal', .8); numero(f.pecho().add(V3(0, 1, 0)), '¡REFLEJO!', 'cu'); VFX.sale('aroV', f.pecho().addScaledVector(frente(f), .7), 0xffd45c, { esc: 1.1 }); o.v.multiplyScalar(-1.15); o.de = f; o.ya.clear(); o.t = Math.min(o.t, .1); o.ida = 1; continue; } o.v.multiplyScalar(-1.15); o.de = f; o.ya.clear(); o.t = Math.min(o.t, .1); o.ida = 1; f.parada(null); continue; }   /* parada perfecta: la bala vuelve */
      o.ya.add(f); const ok = f.recibir(o.dmg, o.de, o.tipo || 'leve', { emp: 2.5, c: o.c, bala: 1 }); if (o.pega) o.pega(f, o); if (ok) { congela(.035); if (o.roba) cura(o.de, o.roba); } if (!o.atr) fin = true; }
    if (fin) { chispas(p.clone(), o.c, o.cono ? 4 : 8, .7); if (!o.cono) impactoCuerpo(o, p); if (o.fin) o.fin(p.clone()); VFX.soltarEstela(o.est); sc.remove(o.g); ORBES.splice(i, 1); } }
}
function impactoCuerpo(o, p) { const t = o.tam || 1, n = Math.round(Math.min(14, 5 + t * 4)); VFX.esquirlas(p, o.esq, o.c, o.mt === 'metal' || o.mt === 'luz' ? 'energia' : o.mt, n, .55 + t * .2, .7 + t * .25);   /* g161 · el cuerpo se parte en fragmentos de su material */
  if (o.mt === 'hielo') { VFX.sale('chispasArr', p.clone(), 0xcff6ff, { esc: .6 + t * .2, brillo: 2.2 }); sonido('hielo', .35); } VFX.impactoFlip(p, o.c, Math.min(1.8, .45 + t * .45), { humo: t >= 1.3 });   /* g163 · impacto en capas con flipbook; los básicos quedan limpios (sin humo) */
  if (t > 1.6) VFX.luz(p.clone(), o.c, 3 + t, .14); if (t >= 1.4) humoSuelo(p, .5 + t * .25, 2); }
function humoSuelo(p, r = 1, n = 4) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), d = rnd(0, r); VFX.sale('humo', V3(p.x + Math.cos(a) * d, .35, p.z + Math.sin(a) * d), 0x16100c, { esc: .5 + r * .35, alfa: .72, brillo: 1 }); } }   /* g161 · humo oscuro: contraste para que el brillo no queme */
/* g161 · ayudantes de cuerpos 3D (todos usan cuerpos.glb; si no cargó, no dibujan nada extra) */
let CADENA3 = null;   /* g161 · eslabones en un InstancedMesh (una sola llamada de dibujo) + gancho del hacha */
/* de la mano de «y» hacia «d»; devuelve la cadena para poder engancharle una presa. En el espejo, si la otra la está usando, devuelve null */
function cadena3d(y, d) { const N = 18; if (!CADENA3) { const l0 = VFX.cuerpo('eslabon', 0xffb347, 'metal', 1), cab = VFX.cuerpo('one_handed_axe_1', 0xffd45c, 'metal', .8); if (!l0 || !cab) return null; const im = new THREE.InstancedMesh(l0.geometry, l0.material.clone(), N); im.material.emissive = new THREE.Color(0xff7a1a); im.material.color = new THREE.Color(0x6a4a2a); im.frustumCulled = false; im.visible = false; sc.add(im); cab.traverse(m => { if (m.isMesh) m.material = im.material; }); im.renderOrder = cab.renderOrder = 3;   /* g183 · mismo metal que la cadena, y sin encender la silueta celeste de la mano */ cab.visible = false; sc.add(cab); CADENA3 = { im, cab, ocupada: 0 }; }
  const C = CADENA3; if (C.ocupada) return null; C.ocupada = 1; C.presa = null; C.im.visible = true; C.cab.visible = true; const ang = Math.atan2(d.x, d.z), o3 = new THREE.Object3D(), a = V3(), tip = V3(), q = V3(); let real = 0, suelta = 0; sonido('metal', .7);
  const libera = () => { C.im.visible = false; C.cab.visible = false; C.ocupada = 0; C.presa = null; };
  FTICK.push({ t: 0, corta: 1, fuera: libera, f: t => { a.copy(y.mano()); const o = C.presa; let k = 1;
    if (o) { real += DREAL; if (real > .2) suelta += DREAL; k = Math.max(0, 1 - suelta / .12); tip.copy(o.pechoV()).lerp(a, 1 - k); }   /* enganchada: la punta va con ella y después se recoge */
    else { k = t < .12 ? t / .12 : Math.max(0, 1 - (t - .22) / .18); tip.copy(a).addScaledVector(d, 8 * k); }
    C.cab.position.copy(tip); C.cab.rotation.set(0, ang, Math.PI / 2); const L = a.distanceTo(tip), n = Math.min(N, Math.max(2, Math.ceil(L / .42)));   /* los eslabones no se amontonan al acortarse */
    for (let i = 0; i < N; i++) { const u = (i + .5) / n; o3.position.lerpVectors(a, tip, u); o3.position.y += Math.sin(u * Math.PI) * (o ? .02 : .12); o3.rotation.set(0, ang, i % 2 ? Math.PI / 2 : 0); o3.scale.setScalar(k > .02 && i < n ? .9 : 0); o3.updateMatrix(); C.im.setMatrixAt(i, o3.matrix); }
    C.im.instanceMatrix.needsUpdate = true; C.im.material.emissiveIntensity = 1.6 + .9 * Math.sin(t * 40);   /* el metal incandescente late */
    if (Math.random() < .5) VFX.sale('chispas', q.lerpVectors(a, tip, Math.random()), 0xffb347, { esc: .35, brillo: 2.2 });
    if (o ? k <= 0 : t > .42) { libera(); return false; } } }); return C; }
function burbuja(y, c, dur, r = 1.2, roca) { if (!VFX.hayCuerpos()) return; const g = new THREE.Group(), a = VFX.aro3d(c, r * 1.3), b = VFX.aro3d(c, r * 1.3); a.rotation.x = Math.PI / 2 - .35; b.rotation.x = Math.PI / 2 + .35; if (roca) { const n = VFX.nucleo(C_TAN, 1, 'shield_1'); if (n) a.material = b.material = n.material; }   /* g173 · Fortaleza: anillos de roca con grietas de brasa */ g.add(a, b); enPelea(g);   /* g167 · escudo: dos anillos que giran + chispas (antes cúpula de vidrio) */
  FTICK.push({ t: 0, f: t => { g.position.set(y.pos.x, 1, y.pos.z); g.rotation.y += .05; g.scale.setScalar(Math.max(.01, Math.min(1, t / .15))); if (Math.random() < .25) { const an = rnd(0, 6.283); particula({ p: V3(y.pos.x + Math.cos(an) * r * .9, rnd(.6, 1.5), y.pos.z + Math.sin(an) * r * .9), c, s0: .18, s1: 0, d: .35 }); }
    if (t > dur || !vivo(y) || !(y.escudo > 0) && t > .3) { sc.remove(g); VFX.esquirlas(y.pecho(), 'esquirla', c, 'energia', 8, .7, .7); return false; } } }); }
function pilaresLuz(p, r, n, dur) { const ms = []; for (let i = 0; i < n; i++) { const m = VFX.nucleo(0xffd45c, 1, 'cristal'); if (!m) return; const a = i * 6.283 / n; m.position.set(p.x + Math.cos(a) * r, 0, p.z + Math.sin(a) * r); m.rotation.y = a; m.userData.h = rnd(1.1, 1.6); enPelea(m); ms.push(m); }   /* g161 · pilares de cristal del Santuario */
  FTICK.push({ t: 0, f: t => { const k = Math.min(1, t / .3); ms.forEach(m => { const h = m.userData.h * (1 - Math.pow(1 - k, 3)); m.scale.set(.9, h * 1.4, .9); m.position.y = h * .7 - .05; m.rotation.y += .004; }); if (t > dur) { ms.forEach(m => { VFX.disolver(m, .5); VFX.esquirlas(m.position, 'cristal', 0xffd45c, 'energia', 5, .7, .6); }); return false; } } }); }
function carambano(p, r, vi) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * r, q = V3(p.x + Math.cos(a) * d, 0, p.z + Math.sin(a) * d), m = VFX.nucleo(0x4fc0ff, rnd(1, 1.4), 'hielo'); if (!m) return; m.castShadow = true; m.rotation.x = Math.PI / 2; m.scale.x *= 1.6; m.scale.y *= 1.6;   /* g176 · hielo oscuro con vetas encendidas */ if (vi) m.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(vi.x * .5, -1, vi.z * .5).normalize());   /* g181 · en la Ventisca entra en diagonal, con el viento */ m.position.set(q.x, 4, q.z); enPelea(m);   /* g164 · carámbano más grueso, cae desde menos alto (ya no parece lámina suelta) */   /* g161 · carámbano de la Ventisca */
  FTICK.push({ t: 0, f: t => { m.position.y = 4 - 38 * t * t; if (vi) { const s = -.5 * Math.max(0, m.position.y - .25); m.position.x = q.x + vi.x * s; m.position.z = q.z + vi.z * s; } if (m.position.y <= .25) { sc.remove(m); VFX.esquirlas(q.clone().setY(.3), 'cristal', 0x9fe8ff, 'hielo', 4, .45, .4); return false; } } }); }
function cuerpoVuela(nom, c, mt, esc, a, b, dur, alFin, gira = 0) { const m = mt === 'luz' ? VFX.nucleo(c, esc, nom) : VFX.cuerpo(nom, c, mt, esc); if (!m) { if (alFin) alFin(b); return null; } const d = b.clone().sub(a); m.position.copy(a); m.lookAt(b); enPelea(m); const e = VFX.estela(c, .18);
  FTICK.push({ t: 0, fuera() { VFX.soltarEstela(e); }, f: t => { const k = Math.min(1, t / dur); m.position.lerpVectors(a, b, k); if (gira) m.rotateZ(gira * .016); if (e) e.c.agrega(m.position.clone().add(V3(0, -.08 * esc, 0)), m.position.clone().add(V3(0, .08 * esc, 0))); if (k >= 1) { sc.remove(m); VFX.soltarEstela(e); if (alFin) alFin(b); return false; } } }); return m; }
function fantasma(y, pos, dur = .45) { const g = cloneSk(y.root); g.position.copy(pos); g.rotation.copy(y.root.rotation); g.traverse(m => { if (m.isMesh) { m.material = SOMBRA_MAT; m.castShadow = false; } }); enPelea(g); FTICK.push({ t: 0, f: t => { g.scale.setScalar(1 + t * .4); if (t > dur) { sc.remove(g); return false; } } }); }
function orbitan(y, nom, c, mt, n, rad, dur, esc = .5, alto = 1.1) { const ms = []; for (let i = 0; i < n; i++) { const m = mt === 'luz' ? VFX.nucleo(c, esc, nom) : VFX.cuerpo(nom, c, mt, esc); if (!m) return; enPelea(m); ms.push(m); }
  FTICK.push({ t: 0, f: t => { ms.forEach((m, i) => { const a = t * 3 + i * 6.283 / n; m.position.set(y.pos.x + Math.cos(a) * rad, alto + Math.sin(t * 4 + i) * .15, y.pos.z + Math.sin(a) * rad); m.rotation.y = -a; m.rotation.x = t * 2; }); if (t > dur || !vivo(y)) { ms.forEach(m => { sc.remove(m); VFX.esquirlas(m.position, 'esquirla', c, mt === 'metal' ? 'energia' : mt === 'luz' ? 'roca' : mt, 3, .5, .6); }); return false; } } }); }
function hieloEn(o, t) { const ms = []; for (let i = 0; i < 7; i++) { const m = VFX.nucleo(0x4fc0ff, 1, 'cristal'); if (!m) return; const a = i * 6.283 / 6 + rnd(-.2, .2), r = i ? .5 : 0; m.position.set(o.pos.x + Math.cos(a) * r, .45, o.pos.z + Math.sin(a) * r); m.rotation.set(rnd(-.5, .5) * (i ? 1 : .2), rnd(0, 6), (i ? .5 : 0) * Math.sign(Math.cos(a)) * rnd(.4, 1)); m.userData.s = i ? rnd(.9, 1.35) : 1.9; m.scale.setScalar(.01); enPelea(m); ms.push(m); }   /* g161 · bloque de hielo de cristales 3D */
  FTICK.push({ t: 0, f: tt => { const k = Math.min(1, tt / .14); ms.forEach(m => m.scale.set(m.userData.s * .85 * k, m.userData.s * 1.35 * k, m.userData.s * .85 * k)); if (tt > .2 && !(o.congT > 0) || tt > t + 1 || !vivo(o)) { ms.forEach(m => sc.remove(m)); VFX.esquirlas(o.pos.clone().setY(.9), 'cristal', 0x7fd4ff, 'hielo', 14, .9, .7); sonido('hielo', .6); return false; } } }); }
function rocaMeteoro(col) { let g = null; KIT.rock_single_B && KIT.rock_single_B.traverse(m => { if (!g && m.isMesh) g = m.geometry; }); if (!g) return null; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x4a2a1c, emissive: col, emissiveIntensity: .5, roughness: .85, flatShading: true })); return m; }   /* g164 · roca que se lee como roca, con brasas */
const BOMBAS = [];
function bomba(y, r, p, c) { p.y = 0; const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .18, depthWrite: false })); disco.rotation.x = -Math.PI / 2; disco.position.set(p.x, .04, p.z); sc.add(disco);
  anillo(p, c, 2.3, 2.3, 1.15, .05); BOMBAS.push({ p, t: 0, disco, de: y, c }); }
function bombas(dt, todos) { for (let i = BOMBAS.length - 1; i >= 0; i--) { const b = BOMBAS[i]; b.t += dt; b.disco.material.opacity = .12 + .2 * (b.t / 1.1) + Math.sin(b.t * 30) * .04;
  if (b.t >= 1.1) { sc.remove(b.disco); VFX.explosion(b.p, b.c, 2.6); VFX.capas(b.p.clone().setY(.7), b.c, 1.25, { onda: true }); VFX.sale('humo', b.p.clone().setY(.4), 0x1a1410, { esc: 1.1, alfa: .75, brillo: 1, arriba: 1 }); pulsoBloom(.25, .6); if (b.de && b.de.aug && b.de.aug.ardiente) fuegoSuelo(b.p, 1.8, b.de); VFX.magia(b.p.clone().setY(.8), b.c, 1.3); anillo(b.p, 0xffffff, .4, 3, .4); chispas(b.p.clone().add(V3(0, .4, 0)), b.c, 26, 1.2); polvo(b.p, 10, 1.4); sacude(.4);
    for (const f of todos) if (f !== b.de && vivo(f) && f.pos.distanceTo(b.p) < 2.3 && f.y < .5) f.recibir(17, b.de, 'fuerte', { emp: 7, aturde: .55, c: b.c });
    BOMBAS.splice(i, 1); } } }

function usarAtk(y, r) { if (y.mun < 1 || JUEGO.prep > 0) return; const antes = y.acc; KITS[y.def.kit].atk(y, r); if (y.acc && y.acc !== antes) { y.mun--; y.munT = 0; if (y.contra > 0) { y.contraUsa = 1; } } }

/* ---------- CARTAS DE PODER (estilo ARAM caos): salen de jaulas y cajas, hasta 5, enfriamiento largo ---------- */
const RAR = { c: { n: 'Común', c: '#9fe8a8' }, r: { n: 'Rara', c: '#7fc8ff' }, e: { n: 'Épica', c: '#d58bff' }, l: { n: 'Legendaria', c: '#ffcf5c' } };
const CARTAS = {
  espadazo: { n: 'Espadazo de fuego', i: '🔥', r: 'e', cd: 12, d: 'Un tajo de fuego que revienta el piso en línea recta.' },
  meteoro: { n: 'Meteoro', i: '☄', r: 'e', cd: 14, d: 'Cae un meteoro donde apuntas (o sobre la rival).' },
  rayo: { n: 'Rayo encadenado', i: '⚡', r: 'r', cd: 9, d: 'Un rayo instantáneo que la aturde.' },
  gigante: { n: 'Gigante', i: '⬆', r: 'e', cd: 18, d: 'Creces 8 s: pegas más fuerte y te curas.' },
  encoger: { n: 'Encoger', i: '⬇', r: 'r', cd: 15, d: 'La rival se achica 6 s: pega poco y va lenta.' },
  turbo: { n: 'Turbo', i: '»', r: 'c', cd: 10, d: 'Corres muchísimo durante 4 s.' },
  ladrona: { n: 'Carta ladrona', i: '✋', r: 'l', cd: 20, d: 'Le robas una carta a la rival (o su súper).' },
  escudo: { n: 'Escudo de cristal', i: '◈', r: 'r', cd: 14, d: 'Un escudo de 45 durante 6 s.' },
  tornado: { n: 'Tornado', i: '🌀', r: 'r', cd: 12, d: 'Un remolino que avanza y la levanta.' },
  destello: { n: 'Destello', i: '✧', r: 'c', cd: 8, d: 'Te teletransportas unos metros.' },
  hielo: { n: 'Nova de hielo', i: '❄', r: 'r', cd: 12, d: 'Explosión helada a tu alrededor que la frena.' },
  vampiro: { n: 'Colmillo vampiro', i: '🩸', r: 'r', cd: 16, d: '6 s: te curas un 35 % de todo el daño que haces.' },
  iman: { n: 'Imán', i: '🧲', r: 'r', cd: 13, d: 'Atrae a la rival hasta ti y la aturde.' },
  bomba: { n: 'Bomba pegajosa', i: '💣', r: 'e', cd: 14, d: 'Se le pega a la rival y estalla en 1,5 s (22).' },
  cohete: { n: 'Cohete', i: '🚀', r: 'c', cd: 9, d: 'Sales disparada 8 m dejando fuego; atropellar pega 12.' },
  prision: { n: 'Prisión de hielo', i: '🧊', r: 'e', cd: 16, d: 'Congela a la rival 1,6 s.' },
  frenesi: { n: 'Frenesí', i: '⚡', r: 'l', cd: 22, d: '6 s: tus habilidades se recargan el triple de rápido.' },
  cabezona: { n: 'Cabezona', i: '🎃', r: 'c', cd: 12, d: 'A la rival le crece la cabeza 6 s y recibe 25 % más de daño.' },
};
function sorteaCarta(mejor) { const pool = []; for (const k in CARTAS) { const r = CARTAS[k].r, w = { c: mejor ? 2 : 6, r: mejor ? 5 : 5, e: mejor ? 5 : 2, l: mejor ? 2 : .6 }[r]; pool.push([k, w]); }
  let t = pool.reduce((a, b) => a + b[1], 0) * Math.random(); for (const [k, w] of pool) { t -= w; if (t <= 0) return k; } return pool[0][0]; }
function darCarta(y, k, de) {
  if (y.cartas.length >= 5) y.cartas.shift();
  y.cartas.push({ k, cd: 1.5 }); const C = CARTAS[k];
  if (y.jugador) { mostrarCarta(k, de); pintarCartas(); } else numero(y.pecho().add(V3(0, 1.1, 0)), C.i + ' ' + C.n, 'tx');
}
function mostrarCarta(k, de) { const C = CARTAS[k], R0 = RAR[C.r], d = document.createElement('div'); d.className = 'cartaG'; d.style.setProperty('--rc', R0.c);
  d.innerHTML = `<small>${de || 'Nueva carta'} · ${R0.n}</small><span class="ci">${C.i}</span><b>${C.n}</b><em>${C.d}</em>`; $('app').appendChild(d); setTimeout(() => d.remove(), 1900); }
function pintarCartas() { const y = JUEGO.yo, box = $('cartas'); if (!y) return; box.innerHTML = [0, 1, 2, 3, 4].map(i => { const c = y.cartas[i]; if (!c) return `<div class="cc vacia"><kbd>${i + 1}</kbd></div>`; const C = CARTAS[c.k];
    return `<button type="button" class="cc" data-i="${i}" style="--rc:${RAR[C.r].c}" title="${C.n}: ${C.d}"><kbd>${i + 1}</kbd><span class="ci">${C.i}</span><small>${C.n}</small><b class="ccd"></b></button>`; }).join('');
  box.querySelectorAll('button.cc').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); IN.carta = +b.dataset.i; IN.cartaT = 1; })); }
function refrescaCartas() { const y = JUEGO.yo; if (!y) return; document.querySelectorAll('#cartas button.cc').forEach(b => { const c = y.cartas[+b.dataset.i]; if (!c) return; b.querySelector('.ccd').style.setProperty('--c', c.cd / CARTAS[c.k].cd * 100); b.classList.toggle('lista', c.cd <= 0); }); }
function apunte(y, r) { if (y.aimPt) return y.aimPt.clone(); if (y.jugador && PC && RATON.ok) { const p = piso(RATON.x, RATON.y); if (p) return p; } return vivo(r) ? r.pos.clone() : y.pos.clone().addScaledVector(frente(y), 5); }
function usarCarta(y, r, i) {
  const c = y.cartas[i]; if (!c || c.cd > 0 || !vivo(y) || !(y.st === 'libre' || (y.st === 'accion' && y.acc && y.acc.combo))) return false;
  const C = CARTAS[c.k], ok = PODER[c.k](y, r); if (ok === false) return false; c.cd = C.cd; if (y.jugador) refrescaCartas(); return true;
}
/* fuego que queda en el piso y quema de a poco */
const FUEGOS = [];
function fuegoPiso(p, de, t = 2.2) { FUEGOS.push({ p: p.clone(), de, t, tick: 0 }); }
function fuegos(dt, todos) { for (let i = FUEGOS.length - 1; i >= 0; i--) { const f = FUEGOS[i]; f.t -= dt; f.tick -= dt;
  if (Math.random() < dt * 10) particula({ p: f.p.clone().add(V3(rnd(-.4, .4), .1, rnd(-.4, .4))), v: V3(0, rnd(1, 2.5), 0), c: Math.random() < .5 ? 0xff6a2a : 0xffc04a, s0: rnd(.3, .5), s1: 0, d: .5 });
  if (f.tick <= 0) { f.tick = .5; VFX.llama(f.p); for (const o of todos) if (o !== f.de && vivo(o) && Math.hypot(o.pos.x - f.p.x, o.pos.z - f.p.z) < .9 && o.y < .4) o.recibir(4, f.de, 'leve', { emp: .5, c: 0xff7a3a }); }
  if (f.t <= 0) FUEGOS.splice(i, 1); } }
/* grieta en el piso que dura unos segundos */
const GRIETAS = [];
const G_GR1 = new THREE.PlaneGeometry(.3, 1.15), G_GR2 = new THREE.PlaneGeometry(.05, 1.0);
function grieta(p, f) { const m = new THREE.Mesh(G_GR1, new THREE.MeshBasicMaterial({ color: 0x1a0a04, transparent: true, opacity: .7, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(f.x, f.z) + rnd(-.25, .25); m.position.set(p.x, .03, p.z); sc.add(m);
  const b = new THREE.Mesh(G_GR2, new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending })); b.rotation.copy(m.rotation); b.position.set(p.x, .035, p.z); sc.add(b); GRIETAS.push({ m, b, t: 0 }); }
function grietas(dt) { for (let i = GRIETAS.length - 1; i >= 0; i--) { const g = GRIETAS[i]; g.t += dt; g.b.material.opacity = Math.max(0, .95 - g.t / 2.4); if (g.t > 2.4) g.m.material.opacity = Math.max(0, .7 - (g.t - 2.4)); if (g.t > 3.2) { sc.remove(g.m); sc.remove(g.b); g.m.material.dispose(); g.b.material.dispose(); GRIETAS.splice(i, 1); } } }
/* golpe de área con aviso: un círculo que se llena y después explota */
const AVISOS = [];
const G_CIR = new THREE.CircleGeometry(1, 40);
function aviso3d(p, r, t, c, fn, op) { const tg = VFX.telegrafo(p, r, t, c, op); if (tg) { AVISOS.push({ p: p.clone(), t: 0, d: t, fn, tg, r }); return; }   /* g148 · marca con shader que se carga hacia el borde */ const disco = new THREE.Mesh(G_CIR, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .14, depthWrite: false })); disco.rotation.x = -Math.PI / 2; disco.position.set(p.x, .05, p.z); disco.scale.setScalar(r); sc.add(disco);
  const lleno = new THREE.Mesh(G_CIR, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .25, depthWrite: false })); lleno.rotation.x = -Math.PI / 2; lleno.position.set(p.x, .06, p.z); lleno.scale.setScalar(.01); lleno.userData.r = r; sc.add(lleno);
  anillo(p, c, r, r, t, .05); AVISOS.push({ p: p.clone(), t: 0, d: t, disco, lleno, fn }); }
function avisos(dt) { for (let i = AVISOS.length - 1; i >= 0; i--) { const a = AVISOS[i]; a.t += dt; if (a.tg) { if (a.t >= a.d) { AVISOS.splice(i, 1); a.fn(a.p); } continue; } a.lleno.scale.setScalar(Math.max(.01, a.t / a.d) * a.lleno.userData.r); if (a.t >= a.d) { sc.remove(a.disco); sc.remove(a.lleno); a.disco.material.dispose(); a.lleno.material.dispose(); AVISOS.splice(i, 1); a.fn(a.p); } } }
const area = (p, r, de, dmg, tipo, c, o = {}) => { if (de && de.aug && de.aug.ardiente && r >= 1.8 && !o.fuego) fuegoSuelo(p, r * .75, de); for (const f of [JUEGO.yo, JUEGO.el]) if (f && f !== de && vivo(f) && Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < r && f.y < 1) f.recibir(dmg, de, tipo, Object.assign({ emp: 7, c }, o)); };
function rayoVisual(a, b, c = 0xbfe8ff) { VFX.rayo(a, b, c, Math.min(1.4, .5 + a.distanceTo(b) * .08)); VFX.sale('destello', b, c, { esc: .9 }); VFX.sale('chispas', b, c, { dir: V3(0, 1, 0) }); return; const pts = []; const n = 10; for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i && i < n) p.add(V3(rnd(-.35, .35), rnd(-.35, .35), rnd(-.35, .35))); pts.push(p); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true })); sc.add(l);
  for (const p of pts) particula({ p, c, s0: .55, s1: 0, d: .25 }); setTimeout(() => { sc.remove(l); l.geometry.dispose(); }, 140); }
const PODER = {
  espadazo(y, r) { if (vivo(r) && dist(y, r) < 9) y.mirarA(r); const D = y.anim('Sword_Attack', { una: 1, vel: 1.6, fade: .06 }), f = frente(y), p0 = y.pos.clone(); cartel('¡ESPADAZO DE FUEGO!');
    y.hacer({ dur: D * .55, estela: [0, D * .4, 'R_Hand', 0xff7a2a], ev: [[D * .3, () => { sacude(.6); congela(.08); const ya = new Set();
      for (let k = 1; k <= 8; k++) setTimeout(() => { const p = p0.clone().addScaledVector(f, k * .95); anillo(p, 0xff7a2a, .2, 1.3, .35); grieta(p, f); for (let q = 0; q < 3; q++) particula({ p: p.clone().add(V3(rnd(-.3, .3), .2, rnd(-.3, .3))), v: V3(rnd(-.5, .5), rnd(4, 7), rnd(-.5, .5)), c: q ? 0xff8a2a : 0xffd06a, s0: rnd(.9, 1.3), s1: 0, d: .55 }); polvo(p, 3, 1); chispas(p.clone().add(V3(0, .2, 0)), 0xffa040, 8, .9); fuegoPiso(p, y, 2.4);
        for (const o of [JUEGO.yo, JUEGO.el]) if (o !== y && vivo(o) && !ya.has(o) && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < 1.3) { ya.add(o); o.recibir(24, y, 'fuerte', { emp: 8, aturde: .6, c: 0xff7a2a, cr: 1 }); } }, k * 45); }]] }); },
  meteoro(y, r) { const p = apunte(y, r); p.y = 0; const L = Math.hypot(p.x, p.z); if (L > ARENA) p.multiplyScalar(ARENA / L); y.mirarA({ pos: p }); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.4, fade: .06 }); cartel('¡METEORO!');
    aviso3d(p, 2.6, 1.05, 0xff5a3a, q => { meteoroCae(q, y, 30, 2.6); }); y.hacer({ dur: .45 }); },
  rayo(y, r) { if (!vivo(r) || dist(y, r) > 10) return false; y.mirarA(r); y.anim('Spell_Simple_Shoot', { una: 1, vel: 1.6, fade: .05 }); rayoVisual(y.mano(), r.pecho()); r.recibir(16, y, 'fuerte', { emp: 3, aturde: .9, c: 0xbfe8ff }); congela(.08); sacude(.35); y.hacer({ dur: .4 }); },
  gigante(y) { y.buf.gigante = 8; cura(y, 40); y.sqv += 14; cartel('¡GIGANTE!'); anillo(y.pos, 0xffd45c, .5, 3, .5); },
  encoger(y, r) { if (!vivo(r) || dist(y, r) > 11) return false; r.buf.chico = 6; r.buf.gigante = 0; rayoVisual(y.mano(), r.pecho(), 0xd58bff); anillo(r.pos, 0xd58bff, 2, .3, .4); numero(r.pecho().add(V3(0, .8, 0)), '¡Encogida!', 'tx'); },
  turbo(y) { y.buf.turbo = 4; anillo(y.pos, 0x7fd8ff, .3, 2, .35); polvo(y.pos.clone(), 6, 1); },
  ladrona(y, r) { if (!vivo(r)) return false; y.mirarA(r); rayoVisual(r.pecho(), y.pecho(), 0xffcf5c);
    if (r.cartas.length) { const c = r.cartas.splice(Math.floor(Math.random() * r.cartas.length), 1)[0]; darCarta(y, c.k, '¡Robada!'); if (r.jugador) { pintarCartas(); numero(r.pecho().add(V3(0, .9, 0)), '¡Te robó ' + CARTAS[c.k].n + '!', 'yo'); } }
    else { const s = Math.min(30, r.sup); r.sup -= s; y.sup = Math.min(100, y.sup + s); numero(y.pecho().add(V3(0, .9, 0)), '+' + Math.round(s) + ' súper robado', 'tx'); } },
  escudo(y) { y.escudo = (y.escudo || 0) + 45; y.escT = 6; anillo(y.pos, 0xbff4ff, .3, 1.6, .4); },
  tornado(y, r) { if (y.aimDir) y.cara = Math.atan2(y.aimDir.x, y.aimDir.z); else if (vivo(r) && dist(y, r) < 10) y.mirarA(r); const f = frente(y), g = new THREE.Group();
    g.position.copy(y.pos).addScaledVector(f, 1); sc.add(g); TORN.push({ g, v: f.multiplyScalar(6), t: 0, de: y, ya: 0 }); y.anim('OverhandThrow', { una: 1, vel: 1.5, fade: .06 }); y.hacer({ dur: .45 }); },
  destello(y) { const d = (y.jugador ? haciaRaton(y) : null) || (y.quiere && y.quiere.lengthSq() > .02 ? y.quiere.clone().normalize() : frente(y)); particula({ p: y.pecho(), c: 0xffffff, s0: 1.4, s1: 0, d: .25 });
    y.pos.addScaledVector(d, 5); const L = Math.hypot(y.pos.x, y.pos.z); if (L > ARENA) { y.pos.x *= ARENA / L; y.pos.z *= ARENA / L; } y.cara = Math.atan2(d.x, d.z); particula({ p: y.pecho(), c: 0xfff6c8, s0: .2, s1: 1.8, d: .25 }); y.inv = .25; },
  hielo(y) { y.anim('Spell_Simple_Enter', { una: 1, vel: 1.6, fade: .05 }); anillo(y.pos, 0xbff4ff, .4, 3.4, .45); chispas(y.pecho(), 0xbff4ff, 24, 1.2); sacude(.35);
    for (const o of [JUEGO.yo, JUEGO.el]) if (o !== y && vivo(o) && dist(o, y) < 3.2) { o.recibir(12, y, 'leve', { emp: 4, c: 0xbff4ff }); o.buf.lento = 3; } y.hacer({ dur: .5 }); },
  vampiro(y) { y.buf.vampiro = 6; VFX.sale('runa', y.pecho(), 0xff3a5a, { esc: 1 }); VFX.magia(y.pecho(), 0xff3a5a, 1.2); },
  iman(y, r) { if (!vivo(r) || dist(y, r) > 11) return false; const d = y.pos.clone().sub(r.pos).setY(0); const L = d.length(); VFX.rayo(y.pecho(), r.pecho(), 0xd58bff, .8, .3); r.pos.addScaledVector(d.normalize(), Math.max(0, L - 1.5)); aturdir(r, .7, y); VFX.sale('aro', r.pos.clone().setY(.06), 0xd58bff, { esc: 1.8 }); VFX.magia(r.pecho(), 0xd58bff, 1); sacude(.3); },
  bomba(y, r) { if (!vivo(r) || dist(y, r) > 11) return false; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(0xff4d3a).multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(.7); sc.add(s);
    numero(r.pecho().add(V3(0, 1, 0)), '💣 ¡Bomba!', 'tx'); let t = 0; const paso0 = () => { t += 1 / 60; if (!vivo(r)) { sc.remove(s); return; } s.position.copy(r.pecho()).add(V3(0, .5, 0)); s.material.opacity = .5 + .5 * Math.sin(t * (10 + t * 20)); s.scale.setScalar(.6 + t * .4);
      if (t < 1.5) requestAnimationFrame(paso0); else { sc.remove(s); const p = r.pos.clone(); VFX.explosion(p, 0xff4d3a, 2.2); sacude(.7); congela(.08); area(p, 2.2, y, 22, 'derriba', 0xff4d3a, { cr: 1 }); } }; requestAnimationFrame(paso0); },
  cohete(y) { const d = (y.quiere && y.quiere.lengthSq() > .05 ? y.quiere.clone().normalize() : frente(y)); y.cara = Math.atan2(d.x, d.z); y.inv = .35; let pego = 0; VFX.sale('fuego', y.pos.clone().setY(.4), 0xffffff, { esc: .6, brillo: 1.2 });
    y.anim('Sprint_Loop', { fade: .05 }); y.hacer({ dur: .38, mov: () => d.clone().multiplyScalar(21), ev: Array.from({ length: 6 }, (_, k) => [k * .06, () => { fuegoPiso(y.pos.clone(), y, 1.8); VFX.llama(y.pos.clone()); for (const o of RIVALES(y)) if (!pego && dist(o, y) < 1.3) { pego = 1; o.recibir(12, y, 'fuerte', { emp: 8, c: 0xff7a2a }); } }]) }); },
  prision(y, r) { if (!vivo(r) || dist(y, r) > 11) return false; aturdir(r, 1.6, y); VFX.sale('runa', r.pecho(), 0x9fe8ff, { esc: 1.3 }); VFX.sale('humo', r.pecho(), 0xdff6ff, { esc: .7, alfa: .6, brillo: 1.3 }); VFX.magia(r.pecho(), 0x9fe8ff, 1.3); r.hielo = 1.6; },
  frenesi(y) { y.buf.frenesi = 6; VFX.sale('runa', y.pecho(), 0xffd45c, { esc: 1.2 }); VFX.aro(y.pos, 0xffd45c, 2.4); cartel('¡FRENESÍ!'); },
  cabezona(y, r) { if (!vivo(r) || dist(y, r) > 12) return false; r.buf.cabezona = 6; VFX.sale('destello', r.pecho().add(V3(0, .6, 0)), 0xff9a3c, { esc: 1 }); numero(r.pecho().add(V3(0, 1.2, 0)), '¡Cabezona!', 'tx'); },
};
const TORN = [];
function tornados(dt) { for (let i = TORN.length - 1; i >= 0; i--) { const t = TORN[i]; t.t += dt; t.g.position.addScaledVector(t.v, dt); t.e = (t.e || 0) - dt; if (t.e <= 0) { t.e = .05; const q = t.g.position; VFX.sale('remolino', V3(q.x, .5 + Math.random() * 1.2, q.z), 0xcfeeff, { brillo: 1.3, esc: 1 }); if (Math.random() < .4) VFX.sale('polvo', V3(q.x, .08, q.z), 0xd8d0c0, { arriba: 1, alfa: .5, brillo: 1, esc: .7 }); }   /* g146 · tornado de remolinos de Kenney */
  for (const o of [JUEGO.yo, JUEGO.el]) if (o !== t.de && vivo(o) && t.ya < 3 && Math.hypot(o.pos.x - t.g.position.x, o.pos.z - t.g.position.z) < 1.1) { t.ya++; o.recibir(7, t.de, t.ya === 3 ? 'derriba' : 'leve', { emp: 2, c: 0xd8f4ff }); o.pos.lerp(t.g.position, .5); }
  if (t.t > 2.2 || Math.hypot(t.g.position.x, t.g.position.z) > ARENA + 1) { sc.remove(t.g); TORN.splice(i, 1); } } }
/* g179 · impacto de la Lluvia de estrellas: un solo foco (la del centro) con el único trazo de contorno; las otras seis, chispas y una rajadura fina (g180) */
function estrellaCae(p, col, foco) { const q = p.clone().setY(.4); VFX.marca(p, 'crater', foco ? 2 : .95, foco ? col : 0x7a34c8, foco ? 3.5 : 1.8, foco ? .4 : .25); VFX.sale('chispasArr', q, col, { esc: foco ? .9 : .5, brillo: 1.5 });
  if (foco) { VFX.onda(p, col, 2.7, .5, 2.2, 1); VFX.sale('destello', q, col, { esc: .7, brillo: 1.1 }); VFX.esquirlas(p.clone().setY(.6), 'cristal', col, 'energia', 10, 1.2, 1); VFX.escombros(p, 5, 1, .9); VFX.luz(p.clone().setY(.8), col, 5, .2); ondaChoque(p, .8); sacude(.7); }
  else { VFX.esquirlas(q, 'cristal', col, 'energia', 3, .7, .5); sacude(.25); } }
function meteoroCae(p, de, dmg, r, col = 0xff7a2a, foco = false) { const nar = col === 0xff7a2a;
  const g = new THREE.Group(); { const cu = nar ? (VFX.cuerpo('orbe', 0xff5a1a, 'roca', 1.25) || rocaMeteoro(0xff5a1a)) : VFX.nucleo(col, foco ? 1.1 : .6);   /* g164 · bola de magma facetada (la roca KayKit era una laja plana que caía como placa) */ if (cu) { cu.scale.multiplyScalar(nar ? 1.1 * Math.max(1, r / 2.2) : 1); g.add(cu); g.userData.gira = cu; } else g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), new THREE.MeshStandardMaterial({ color: nar ? 0x5a2a14 : 0x2a1440, emissive: nar ? 0xff5a1a : col, emissiveIntensity: .9, flatShading: true }))); }   /* g161 · roca KayKit con brasas / cristal arcano */
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(nar ? 2.4 : foco ? 1.5 : .8); s.material.opacity = nar ? 1 : .45; g.add(s);
  const de0 = p.clone().add(V3(-3, 14, -2)); g.position.copy(de0); sc.add(g); let t = 0, t0 = performance.now(); const bola = FUEGO && nar ? FUEGO.flame({ mode: 'ball', pos: de0.clone(), radius: .55, height: 1.3, temp: 1.08, light: 4, smoke: 1.4, smokeKind: 'billow', embers: 2.4, lean: { x: .35, y: .25 } }) : null;
  const paso = () => { t += 1 / 60 / .32; if (g.userData.gira) { g.userData.gira.rotation.x += .19; g.userData.gira.rotation.z += .11; } g.position.lerpVectors(de0, p, Math.min(1, t)); if (bola) bola.pos.copy(g.position); if (Math.random() < (nar ? .6 : foco ? .4 : .15)) VFX.sale(nar ? 'llama' : 'magia', g.position.clone(), nar ? 0xffffff : col, nar ? { brillo: 1.3, esc: 1.2 } : { brillo: .9, esc: foco ? .7 : .4 }); particula({ p: g.position.clone(), c: nar ? 0xff9a3a : col, s0: nar ? .6 : foco ? .24 : .14, s1: 0, d: .25 });
    if (t < 1) return; else if (!nar) { sc.remove(g); estrellaCae(p, col, foco); if (de && de.jugador) congela(.03); congela(.08); sonido('explosion', .7); area(p, r, de, dmg, 'fuerte', col, { cr: 0, emp: 6 }); return false; }
    else { sc.remove(g); const chico = nar && r < 1.5;   /* g181 · los meteoros chicos acompañan: fuego, chispas y una rajadura, sin aro, humo ni cráter propios */ if (!chico) ondaChoque(p, Math.min(1.5, r / 2)); VFX.impactoFlip(p, nar ? 0xff6a1a : col, chico ? 1 : Math.min(2.4, .8 + r * .45), { anillo: !chico, humo: !chico }); VFX.esquirlas(p.clone().setY(.6), nar ? 'esquirla' : 'cristal', nar ? 0xff6a1a : col, nar ? 'roca' : 'energia', 16, 1.4, 1.1); if (!bola) sonido('explosion', .7); if (bola) { bola.kill(.3); fuegoEstalla(p, r * .55); zonaLava(p, r * .55, 4, de); } if (chico) VFX.marca(p, 'grieta', r, col, 2); else VFX.golpeSuelo(p, col, r * .7, 'crater'); if (de && de.jugador) congela(.03); if (!nar) { VFX.onda(p, col, r * 1.2, .45, 2.4); VFX.luz(p.clone().setY(.8), col, 5, .2); } if (chico) VFX.sale('chispasArr', p.clone().setY(.5), col, { esc: .8, brillo: 2 }); else if (nar) VFX.explosion(p, col, r); else { VFX.sale('aro', p.clone().setY(.06), col, { esc: r * .9 }); VFX.sale('destello', p.clone().setY(.7), col, { esc: r * .25, brillo: 1 }); VFX.magia(p.clone().setY(.6), col, r * .4); VFX.quemado(p, r); VFX.sale('tierra', p, 0x6a5a7a, { arriba: 1, brillo: 1, esc: .8 }); } if (!chico) anillo(p, nar ? 0xffa040 : col, .5, r * 1.15, .5); chispas(p.clone().add(V3(0, .3, 0)), 0xff7a2a, 30, 1.5); polvo(p, 16, 1.8); sacude(.9); congela(.08);
      if (nar) for (let k = 0; k < 4; k++) fuegoPiso(p.clone().add(V3(rnd(-1, 1), 0, rnd(-1, 1))), de, 2.5); area(p, r, de, dmg, nar ? 'derriba' : 'fuerte', col, { cr: nar ? 1 : 0, emp: 6 }); return false; } };
  FTICK.push({ t: 0, fuera() { sc.remove(g); if (bola) bola.kill(.2); }, f: () => paso() });   /* g161 · el meteoro cae en tiempo de juego (antes con reloj real) */
}

/* ---------- botín: jaulas que se abren con el tiempo y cajas que caen del cielo ---------- */
const BOTIN = []; let jaulaT = 4, cajaT = 13;
/* g163 · PISO CON CONTRASTE: oscurece las losas ~24 %, curva de contraste que hunde las juntas del dibujo, mugre con ruido y borde más
   oscuro hacia las ruinas. Va inyectado en el material de KayKit solo donde la superficie es piso (altura < 0,35 y mirando arriba),
   así las columnas y rocas no cambian (salvo su pie, que gana sombra de contacto). */
function pisoContraste() { let mt = null; KIT.floor_tile_large && KIT.floor_tile_large.traverse(m => { if (!mt && m.isMesh) mt = m.material; }); if (!mt || mt.userData.piso) return; mt.userData.piso = 1;
  mt.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vPisoW; varying float vPisoN;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 wp = vec4(transformed, 1.); vec3 nn = objectNormal;
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp; nn = mat3(instanceMatrix) * nn;
  #endif
    wp = modelMatrix * wp; vPisoW = wp.xyz; vPisoN = normalize(mat3(modelMatrix) * nn).y; }`);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec3 vPisoW; varying float vPisoN;
float pH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(pH(i), pH(i + vec2(1, 0)), f.x), mix(pH(i + vec2(0, 1)), pH(i + vec2(1, 1)), f.x), f.y); }
void main() {`).replace('#include <map_fragment>', `#include <map_fragment>
  if (vPisoW.y < .35 && vPisoN > .7) { vec3 c0 = diffuseColor.rgb; float lu = dot(c0, vec3(.3, .59, .11));
    vec3 c1 = pow(c0, vec3(1.35)) * 1.05;                                   /* contraste: las juntas oscuras se hunden */
    float mugre = pN(vPisoW.xz * .55) * .6 + pN(vPisoW.xz * 2.3) * .4; float r = length(vPisoW.xz);
    float k = .72 - (mugre - .5) * .24 - smoothstep(${(ARENA * .55).toFixed(1)}, ${(ARENA + 1.5).toFixed(1)}, r) * .16;
    diffuseColor.rgb = mix(c0, c1, .8) * k * mix(vec3(1.), vec3(.95, .97, 1.02), .5); }`);
  }; mt.needsUpdate = true; }
const BOTIN_KIT = {}, MAT_JAULA = new THREE.MeshStandardMaterial({ color: 0x4a5058, metalness: .85, roughness: .35 }), MAT_CAJA = new THREE.MeshStandardMaterial({ color: 0x6a5a48, metalness: .55, roughness: .5, emissive: 0x1a4a40, emissiveIntensity: .25 });
function jaula() {
  let p; for (let i = 0; i < 20; i++) { const a = rnd(0, 6.283), d = rnd(0, 6.5); p = V3(Math.cos(a) * d, 0, Math.sin(a) * d); if (!ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r + 1.4) && !OBJS.some(o => o.p.distanceTo(p) < 2)) break; }
  const g = new THREE.Group(); g.position.copy(p);
  const cofre = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .55), new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: .7 })); cofre.position.y = .25; cofre.castShadow = true; g.add(cofre);
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(.84, .14, .6), new THREE.MeshStandardMaterial({ color: 0xe9c468, metalness: .6, roughness: .35, emissive: 0x6a4a10, emissiveIntensity: .4 })); tapa.position.y = .57; g.add(tapa);
  let kitTapa = null; if (KIT.chest_gold) { cofre.visible = tapa.visible = false; const ch = KIT.chest_gold.clone(true); ch.scale.setScalar(.5); ch.position.set(0, 0, 0); ch.traverse(m => { if (m.isMesh) m.castShadow = true; if (m.name === 'chest_gold_lid') kitTapa = m; }); g.add(ch); }   /* g145 · cofre de oro de KayKit */
  const rejas = new THREE.Group(); const sello = true; const ponSello = () => { if (rejas.children.length || !VFX.hayCuerpos()) return; for (let i = 0; i < 4; i++) { const cr = VFX.cuerpo('cristal', 0xffb030, 'energia', .6); if (!cr) return; const a = i * Math.PI / 2; cr.position.set(Math.cos(a) * .72, .55, Math.sin(a) * .72); cr.rotation.z = Math.cos(a) * .35; cr.rotation.x = -Math.sin(a) * .35; rejas.add(cr); } }; ponSello();   /* g164 · si los cuerpos 3D todavía no cargaron, el sello se arma cuando lleguen (nunca más la jaula de cilindros) */
  if (sello) { FTICK.push({ t: 0, f: t => { ponSello(); rejas.rotation.y = t * .8; rejas.position.y = Math.sin(t * 2) * .06; if (!rejas.visible || !rejas.parent) { if (rejas.parent) VFX.esquirlas(g.position.clone().setY(.8), 'cristal', 0xffb030, 'energia', 12, 1, .7); return false; } } }); }   /* g164 · sello de 4 cristales dorados en vez de la jaula negra */
  if (BOTIN_KIT.jaula && !sello) { const jm = BOTIN_KIT.jaula.clone(true); jm.scale.setScalar(1.75); jm.traverse(m => { if (m.isMesh) { m.material = MAT_JAULA; m.castShadow = true; } }); rejas.add(jm); } else if (!sello) for (let i = 0; i < 12; i++) {   /* g162 · jaula real de Quaternius (CC0); los barrotes de cilindro quedan de respaldo */ const a = i / 12 * 6.283, b = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x3a3f44, metalness: .8, roughness: .4 })); b.position.set(Math.cos(a) * .75, .75, Math.sin(a) * .75); b.castShadow = true; rejas.add(b); }
  if (!BOTIN_KIT.jaula && !sello) { const aro = new THREE.Mesh(new THREE.TorusGeometry(.75, .05, 6, 24), new THREE.MeshStandardMaterial({ color: 0x3a3f44, metalness: .8 })); aro.rotation.x = Math.PI / 2; aro.position.y = 1.5; rejas.add(aro); } g.add(rejas);
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffd45c, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })); luz.scale.setScalar(2.2); luz.position.y = .6; g.add(luz);
  sc.add(g); anillo(p, 0xffd45c, 2.2, .9, .6); polvo(p, 8, 1.2);
  const tag = document.createElement('div'); tag.className = 'jtag'; $('tags').appendChild(tag);
  BOTIN.push({ tipo: 'jaula', g, p, t: 0, abre: 8, rejas, tapa, kitTapa, luz, tag }); cartel('¡Apareció una jaula!');
}
function caja() {
  const a = rnd(0, 6.283), d = rnd(1, 8), p = V3(Math.cos(a) * d, 0, Math.sin(a) * d), g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(.75, .75, .75), new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: .8 })); b.castShadow = true; b.position.y = .375; g.add(b);
  if (BOTIN_KIT.caja) { b.visible = false; const cm = BOTIN_KIT.caja.clone(true); cm.scale.setScalar(.95); cm.traverse(m => { if (m.isMesh) { m.material = MAT_CAJA; m.castShadow = true; } }); g.add(cm); }   /* g162 · caja de metal de Quaternius (CC0) */
  const cinta = new THREE.Mesh(new THREE.BoxGeometry(.78, .78, .16), new THREE.MeshStandardMaterial({ color: 0x5ef0d0, emissive: 0x2a9a80, emissiveIntensity: .6 })); cinta.position.y = .375; g.add(cinta);
  const cinta2 = cinta.clone(); cinta2.rotation.y = Math.PI / 2; g.add(cinta2); if (BOTIN_KIT.caja) { cinta.scale.set(1.02, .14, 1.02); cinta.position.y = .45; cinta2.visible = false; }   /* la cinta queda como franja brillante sobre la caja real */
  g.position.set(p.x, 13, p.z); sc.add(g); const som = new THREE.Mesh(new THREE.CircleGeometry(.6, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .2, depthWrite: false })); som.rotation.x = -Math.PI / 2; som.position.set(p.x, .04, p.z); sc.add(som);
  BOTIN.push({ tipo: 'caja', g, p, t: 0, cae: 1.8, som, b });
}
function botin(dt, todos) {
  jaulaT -= dt; cajaT -= dt;
  if (jaulaT <= 0 && !BOTIN.some(x => x.tipo === 'jaula')) { jaula(); jaulaT = rnd(26, 34); }
  if (cajaT <= 0 && BOTIN.filter(x => x.tipo === 'caja').length < 2) { caja(); cajaT = rnd(13, 18); }
  for (let i = BOTIN.length - 1; i >= 0; i--) { const o = BOTIN[i]; o.t += dt; let listo = false;
    if (o.tipo === 'jaula') { const k = Math.min(1, o.t / o.abre); o.luz.material.opacity = .35 + .25 * Math.sin(o.t * 6);
      const v = o.p.clone().add(V3(0, 2.1, 0)).project(cam); o.tag.style.transform = `translate3d(${Math.round((v.x + 1) / 2 * W.w)}px,${Math.round((1 - v.y) / 2 * W.h)}px,0) translate(-50%,-100%)`;
      o.tag.innerHTML = k < 1 ? `<i style="--p:${k * 100}"></i><b>${Math.ceil(o.abre - o.t)}</b>` : '<b class="ab">¡Abierta!</b>';
      if (k >= 1 && !o.abierta) { o.abierta = 1; o.rejas.visible = false; chispas(o.p.clone().add(V3(0, .8, 0)), 0xffd45c, 26, 1.2); anillo(o.p, 0xffd45c, .4, 2.6, .5); sacude(.2); if (o.kitTapa) { o.kitTapa.rotation.x = -1.2; VFX.sale('destello', o.p.clone().add(V3(0, .8, 0)), 0xffd45c, { esc: 1.2 }); VFX.magia(o.p.clone().add(V3(0, .8, 0)), 0xffd45c, 1); } o.tapa.rotation.x = -1.1; o.tapa.position.z = -.25; o.tapa.position.y = .75; }
      listo = o.abierta; }
    else { const k = Math.min(1, o.t / o.cae); o.g.position.y = 13 * (1 - k * k); o.som.scale.setScalar(.4 + k * .8); o.som.material.opacity = .1 + k * .25; o.b.rotation.y += dt * 2;
      if (k >= 1 && !o.posada) { o.posada = 1; polvo(o.p, 10, 1.3); anillo(o.p, 0x5ef0d0, .3, 1.8, .4); sacude(.15); } listo = o.posada; }
    if (!listo) continue;
    for (const f of todos) if (vivo(f) && Math.hypot(f.pos.x - o.p.x, f.pos.z - o.p.z) < (o.tipo === 'jaula' ? 1.25 : .95)) {
      const k0 = sorteaCarta(o.tipo === 'jaula'); darCarta(f, k0, o.tipo === 'jaula' ? '¡Jaula!' : '¡Caja!');
      if (o.tipo === 'caja' && Math.random() < .35) { const ks = Object.keys(OBJT), b = ks[Math.floor(Math.random() * ks.length)]; OBJT[b].f(f); numero(f.pecho().add(V3(0, 1.3, 0)), OBJT[b].n, 'tx'); }
      chispas(o.p.clone().add(V3(0, .6, 0)), o.tipo === 'jaula' ? 0xffd45c : 0x5ef0d0, 22, 1); sc.remove(o.g); if (o.som) sc.remove(o.som); if (o.tag) o.tag.remove(); BOTIN.splice(i, 1); break; } }
}
/* g140 · precalentar: arma una vez jaula, caja, meteoro, lluvia y aviso mientras carga, así el celular no se traba la primera vez que aparecen */
function precalentar() { try { jaula(); caja(); aviso3d(V3(30, 0, 30), 1, 99, 0xffffff, () => {}); grieta(V3(30, 0, 30), V3(0, 0, 1)); lluviaOn();
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), new THREE.MeshStandardMaterial({ color: 0x5a2a14, emissive: 0xff5a1a, emissiveIntensity: .9, flatShading: true })); m.position.set(30, 0, 30); sc.add(m);
    particula({ p: V3(30, 0, 30) }); particula({ p: V3(30, 0, 30), add: false }); nubes(0); VFX.losas(V3(30, 0, 30), { r: 1 }); VFX.estallido(V3(30, 1, 30), V3(0, 0, 1)); VFX.proa(0).visible = VFX.proa(1).visible = true; VFX.calentar(); VFX.actualizar(.016);
    R.compile(sc, cam); VFX.proa(0).visible = VFX.proa(1).visible = false; sc.remove(m); climaReset(); NUMS.innerHTML = ''; GRIETAS.splice(0).forEach(g => { sc.remove(g.m); sc.remove(g.b); }); } catch (e) { console.warn('precalentar', e); } }
/* ---------- el claro se pone feo: tormenta con rayos y lluvia de meteoros ---------- */
const CLIMA = { t: 0, fase: 0, rayoT: 0, metT: 0 }; let lluvia = null;
function clima(dt) {
  CLIMA.t += dt;
  if (CLIMA.fase === 0 && CLIMA.t > 35) { CLIMA.fase = 1; cartel('¡TORMENTA!'); lluviaOn(); }
  if (CLIMA.fase === 1 && CLIMA.t > 62) { CLIMA.fase = 2; cartel('¡LLUVIA DE METEOROS!'); }
  if (CLIMA.fase >= 1) { CLIMA.rayoT -= dt; if (CLIMA.rayoT <= 0) { CLIMA.rayoT = rnd(1.1, 2); const tgt = Math.random() < .55 ? [JUEGO.yo, JUEGO.el][Math.floor(Math.random() * 2)] : null;
      const p = tgt ? tgt.pos.clone().add(V3(rnd(-1.5, 1.5), 0, rnd(-1.5, 1.5))) : V3(rnd(-9, 9), 0, rnd(-9, 9)); p.y = 0;
      aviso3d(p, 1.6, 1.1, 0xbfe8ff, q => { rayoVisual(q.clone().add(V3(0, 12, 0)), q.clone().add(V3(0, .1, 0))); anillo(q, 0xbfe8ff, .3, 2.2, .35); chispas(q.clone().add(V3(0, .3, 0)), 0xbfe8ff, 16, 1); sacude(.3); flashCielo(); area(q, 1.6, null, 14, 'fuerte', 0xbfe8ff, { emp: 4, aturde: .6 }); }); }
    if (lluvia) { const a = lluvia.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 6) { const d = dt * 22; a[i + 1] -= d; a[i + 4] -= d; a[i] -= dt * 2.4; a[i + 3] -= dt * 2.4; if (a[i + 1] < 0) { const x = foco.x + rnd(-16, 16), y = rnd(10, 16), z = foco.z + rnd(-14, 10); a.set([x, y, z, x - .08, y + .7, z - .05], i); } } lluvia.geometry.attributes.position.needsUpdate = true; } }
  if (CLIMA.fase >= 2) { CLIMA.metT -= dt; if (CLIMA.metT <= 0) { CLIMA.metT = rnd(1.6, 2.6); const p = V3(rnd(-9, 9), 0, rnd(-9, 9)); aviso3d(p, 2.2, 1.3, 0xff5a3a, q => meteoroCae(q, null, 20, 2.2)); } }
}
function lluviaOn() { const n = Q.lluvia, pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rnd(-16, 16), y = rnd(0, 16), z = rnd(-14, 10); pos.set([x, y, z, x - .08, y + .7, z - .05], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lluvia = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfe2ff, transparent: true, opacity: .45, depthWrite: false })); sc.add(lluvia);
  sol.intensity = 1.1; sc.fog.color.set(0x161d2e); EXPO = .88; }
let flashT = 0, EXPO = 1.18; function flashCielo() { flashT = .12; }
function climaReset() { CLIMA.t = 0; CLIMA.fase = 0; CLIMA.rayoT = 0; CLIMA.metT = 0; if (lluvia) { sc.remove(lluvia); lluvia = null; } sol.intensity = 2.6; sc.fog.color.set(0x2a3550); EXPO = 1.18;
  BOTIN.splice(0).forEach(o => { sc.remove(o.g); if (o.som) sc.remove(o.som); if (o.tag) o.tag.remove(); }); AVISOS.splice(0).forEach(a => { sc.remove(a.disco); sc.remove(a.lleno); }); FUEGOS.length = 0; TORN.splice(0).forEach(t => sc.remove(t.g)); jaulaT = 4; cajaT = 13; }

/* ---------- objetos del claro: aparecen cada tanto y cambian la pelea ---------- */
const OBJT = { fruta: { n: 'Poción de vida +40', c: 0xff4d5a, f: y => cura(y, 40) }, furia: { n: 'Poción de furia', c: 0xff8a3c, f: y => { y.buf.furia = 7; } },   /* g146 · pociones de verdad (botellas de KayKit) */
  ala: { n: 'Poción de velocidad', c: 0x6fd8ff, f: y => { y.buf.veloz = 6; } }, gema: { n: 'Poción de súper +40', c: 0xffd45c, f: y => { y.sup = Math.min(100, y.sup + 40); } } };
const OBJS = []; let objT = 6;
function nuevoObjeto() {
  let p; for (let i = 0; i < 20; i++) { const a = rnd(0, 6.283), d = rnd(1.5, 8.5); p = V3(Math.cos(a) * d, 0, Math.sin(a) * d); if (!ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r + 1)) break; }
  const ks = ['fruta', 'fruta', 'furia', 'ala', 'gema'], k = ks[Math.floor(Math.random() * ks.length)], T0 = OBJT[k], g = new THREE.Group();
  let gem = new THREE.Mesh(new THREE.OctahedronGeometry(.26, 0), new THREE.MeshStandardMaterial({ color: T0.c, emissive: T0.c, emissiveIntensity: .8, roughness: .3, flatShading: true })); gem.castShadow = true;
  if (KIT.bottle_A_labeled_green) { gem = KIT.bottle_A_labeled_green.clone(true); gem.scale.setScalar(.62); gem.position.y = -.28; gem.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(T0.c); m.material.emissiveIntensity = .75; m.castShadow = true; } }); }
  g.add(gem);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: T0.c, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.6); g.add(s);
  g.position.copy(p); sc.add(g); const ring = anillo(p, T0.c, .1, .9, .5); OBJS.push({ k, g, gem, p, t: 0 }); polvo(p, 4, .6);
}
function objetos(dt, todos) {
  objT -= dt; if (objT <= 0 && OBJS.length < 2) { nuevoObjeto(); objT = rnd(8, 12); }
  for (let i = OBJS.length - 1; i >= 0; i--) { const o = OBJS[i]; o.t += dt; o.g.position.y = .75 + Math.sin(o.t * 3) * .12; o.gem.rotation.y += dt * 2;
    if (Math.random() < dt * 4) particula({ p: o.g.position.clone(), v: V3(rnd(-.3, .3), 1, rnd(-.3, .3)), c: OBJT[o.k].c, s0: .15, s1: 0, d: .6 });
    for (const f of todos) if (vivo(f) && Math.hypot(f.pos.x - o.p.x, f.pos.z - o.p.z) < .95) { OBJT[o.k].f(f); numero(f.pecho().add(V3(0, .9, 0)), OBJT[o.k].n, 'tx'); anillo(o.p, OBJT[o.k].c, .3, 1.8, .4); chispas(o.g.position.clone(), OBJT[o.k].c, 16, .8); sc.remove(o.g); OBJS.splice(i, 1); break; } }
}
function limpiarObjetos() { OBJS.splice(0).forEach(o => sc.remove(o.g)); objT = 6; }

/* ---------- bot ---------- */
/* g154 · ZONAS ROJAS: la rival marca en rojo dónde va a caer su poder, se compromete con esa dirección y lo lanza al terminar.
   Si la aturden, congelan o derriban mientras anuncia, el poder se pierde («¡Interrumpida!»). */
function botAnuncia(y, r, i) { const A = (AP[y.def.kit] || [])[i], DD = y.dd || DIFS.normal; if (!A || A.t === 'yo' || y.st !== 'libre') return usarHab(y, r, i);
  const lead = r.pos.clone().addScaledVector(r.vel, .2 + DD.punt); lead.y = 0; const dir = lead.clone().sub(y.pos).setY(0), L = dir.length(); if (L < .05) return usarHab(y, r, i); dir.normalize();
  const pt = A.t === 'circ' && L > (A.alc || 9) ? y.pos.clone().addScaledVector(dir, A.alc || 9) : lead; const t = clamp(.6 - DD.reac * .13, .32, .58);
  y.anuncia = { i, t, dir, pt }; y.quiere = V3(); y.cara = Math.atan2(dir.x, dir.z); marcaHab(y, i, dir, pt, 0xff2a2a, t); MOTOR.ev('anuncia', { quien: y.def.n, i }); return true; }
function anuncio(y, r, dt) { const a = y.anuncia; if (!a) return false; y.quiere = V3();
  if (!vivo(y) || y.st === 'golpe' || y.st === 'caido' || (y.congT || 0) > 0) { y.anuncia = null; numero(y.pecho().add(V3(0, 1.1, 0)), '¡Interrumpida!', 'tx'); return true; }
  a.t -= dt; if (a.t <= 0) { y.anuncia = null; y.aimDir = a.dir; y.aimPt = a.pt; usarHab(y, r, a.i); y.aimDir = null; y.aimPt = null; } return true; }
/* cobertura: un punto detrás del pilar que mejor la tapa de la rival */
function cobertura(y, r) { let m = null, dm = 1e9; for (const p of ROCAS) { const d = Math.hypot(p.x - y.pos.x, p.z - y.pos.z); if (d > 9) continue; const v = V3(p.x - r.pos.x, 0, p.z - r.pos.z).normalize(), q = V3(p.x, 0, p.z).addScaledVector(v, p.r + 1.1); if (Math.hypot(q.x, q.z) > ARENA - 1) continue; if (d < dm) { dm = d; m = q; } } return m; }
function botHab(y, r, L) { if ((y.iden || 0) >= 100 && L < 3.4 && Math.random() < .5 && usarIden(y)) return true; const HB = HABS[y.def.kit] || [], DD = y.dd || DIFS.normal; for (let i = 0; i < HB.length; i++) if ((y.cds['h' + i] || 0) <= 0 && HB[i].bot(y, r, L) && Math.random() < .3 + DD.reac * .15) { if (botAnuncia(y, r, i)) return true; } return false; }
function botCartas(y, r, L) { for (let i = 0; i < y.cartas.length; i++) { const c = y.cartas[i]; if (c.cd > 0) continue; const k = c.k;
  const sirve = { vampiro: L < 4, iman: L > 4 && L < 10, bomba: L < 9, cohete: L > 7 || y.hp < y.hpMax * .3, prision: L < 6, frenesi: true, cabezona: L < 9, espadazo: L < 6, meteoro: L < 12, rayo: L < 9, gigante: L < 5, encoger: L < 10, turbo: L > 8, ladrona: r.cartas.length > 0 || r.sup > 40, escudo: y.hp < y.hpMax * .6, tornado: L < 8, destello: L < 2.5 && y.hp < y.hpMax * .5, hielo: L < 3 }[k];
  if (sirve && Math.random() < .5) { usarCarta(y, r, i); return; } } }
function bot(y, r, dt) { if (JUEGO.botOff) { y.quiere = V3(); y.anuncia = null; return; } if (anuncio(y, r, dt)) return;
  y.piensa = (y.piensa || 0) - dt; if (!vivo(y) || !vivo(r)) return; const K = KITS[y.def.kit];
  const d = va.subVectors(r.pos, y.pos); d.y = 0; const L = d.length(), dir = d.clone().normalize(), lado = V3(-dir.z, 0, dir.x);
  y.lado = y.lado || 1; y.ladoT = (y.ladoT || 0) - dt; if (y.ladoT <= 0) { y.lado = -y.lado; y.ladoT = rnd(1.2, 2.8); }
  /* esquivar lo peligroso: el salto, un combo encima, un orbe que viene */
  const DD = y.dd || DIFS.normal; y.bloqT = Math.max(0, (y.bloqT || 0) - dt); y.bloq = y.bloqT > 0;
  /* g142 · guardia del bot: ve venir un combo o una bala y se cubre (más seguido en Difícil) */
  if (SEG[y.def.kit]) { y.bloqT = 0; y.bloq = false; if (!(y.segCd > 0) && !(y.cargaS > 0) && !(y.botCarga > 0) && y.st === 'libre' && SEG[y.def.kit].bot(y, r, L) && Math.random() < dt * 2.5 * (DD.reac || 1)) { if (SEG[y.def.kit].carga) { y.botCarga = rnd(1, 3); y.bloq = true; } else usarSeg(y, r); } }
  else if (y.st === 'libre' && !y.bloqT && (y.gE ?? 100) > 40) { const viene = (r.acc && r.acc.combo && !r.acc.tiro && L < 2.6 && r.acc.t < .2) || ORBES.some(o => o.de === r && o.g.position.distanceTo(y.pecho()) < 3.2 && o.v.dot(va.subVectors(y.pos, o.g.position)) > 0);
    if (viene && Math.random() < DD.guard * dt * 14) { y.bloqT = rnd(.35, .7); y.bloq = true; } }
  if (y.st === 'guardia') { y.quiere = V3(); return; }
  const peligro = (r.st === 'salta' && Math.random() < dt * 6 * DD.reac) || (r.acc && r.acc.combo && L < 2.2 && Math.random() < dt * (K.cerca ? 1 : 2.2) * DD.reac) || ORBES.some(o => o.de === r && o.g.position.distanceTo(y.pecho()) < 2.6 && Math.random() < dt * 3 * DD.reac);
  if (y.st === 'libre' && y.cds.esq <= 0 && peligro) { K.esq(y, r, lado.clone().multiplyScalar(y.lado).addScaledVector(dir, K.cerca ? .2 : -.9)); return; }
  for (const b of BOMBAS) if (b.de === r && y.pos.distanceTo(b.p) < 2.6) { y.quiere = y.pos.clone().sub(b.p).setY(0).normalize(); return; }
  for (const a of AVISOS) if (a.r && Math.hypot(y.pos.x - a.p.x, y.pos.z - a.p.z) < a.r + .6 && Math.random() < .55 + DD.reac * .2) { const d0 = y.pos.clone().sub(a.p).setY(0); y.quiere = d0.lengthSq() > .01 ? d0.normalize() : lado.clone(); return; }   /* g149 · esquiva las marcas */
  if (y.piensa > 0) return; y.piensa = DD.piensa;
  { const o = OBJS.filter(o => (o.k === 'fruta' ? y.hp < y.hpMax * .65 : true) && y.pos.distanceTo(o.p) < (o.k === 'fruta' ? 11 : 5))[0]; if (o && Math.random() < .85) { y.quiere = o.p.clone().sub(y.pos).setY(0).normalize(); if (L < 9 && !K.cerca) usarAtk(y, r); return; } }
  { const b = BOTIN.find(b => (b.abierta || b.posada || (b.tipo === 'jaula' && b.abre - b.t < 2.5)) && y.pos.distanceTo(b.p) < 9); if (b && Math.random() < .8) { y.quiere = b.p.clone().sub(y.pos).setY(0); y.quiere = y.quiere.length() > .4 ? y.quiere.normalize() : V3(); return; } }
  botCartas(y, r, L);
  if (y.estelar > 0 && y.st === 'libre' && L < 11 && vista(y.pos, r.pos) && Math.random() < .5 + DD.reac * .2) { usarEstrella(y, r); return; }
  const ve = vista(y.pos, r.pos);   /* g154 · si un pilar la tapa, rodea; con poca vida o sin poderes, se cubre */
  y.cubreT = Math.max(0, (y.cubreT || 0) - DD.piensa); if (!y.cubreT && !K.cerca && (y.hp < y.hpMax * .4 || (r.sup >= 100 && L < 11)) && Math.random() < .35 * DD.reac) { y.cubre = cobertura(y, r); y.cubreT = y.cubre ? rnd(1.6, 2.8) : 0; }
  if (y.cubreT > 0 && y.cubre) { const v = y.cubre.clone().sub(y.pos).setY(0); y.quiere = v.length() > .5 ? v.normalize() : lado.clone().multiplyScalar(y.lado * .3); if (ve && L < 10) usarAtk(y, r); return; }
  if (K.cerca) {   /* cuerpo a cuerpo: se acerca en zigzag y pega */
    const q = dir.clone().addScaledVector(lado, L > 4 || !ve ? y.lado * (ve ? .45 : 1.3) : 0); y.quiere = L > 1.4 ? q.normalize() : V3();
    if (y.sup >= 100 && L < 6) K.sup(y, r); else if (botHab(y, r, L)) {} else if (L < 2.2) usarAtk(y, r);
  } else {   /* de lejos: mantiene distancia y dispara */
    const ideal = { maga: 5, sanadora: 7.5, domadora: 4.6 }[y.def.kit] || 6.5; let q = lado.clone().multiplyScalar(y.lado * .8);
    if (L < ideal - 1.2) q.addScaledVector(dir, -1); else if (L > ideal + 1.5) q.addScaledVector(dir, 1);
    if (!ve) q.addScaledVector(lado, y.lado * 1.2);   /* sin línea de tiro: se corre para verla */
    y.quiere = q.lengthSq() ? q.normalize() : q;
    if (!ve) {} else if (y.sup >= 100 && L < 10) K.sup(y, r); else if (botHab(y, r, L)) {} else if (false) K.hab(y, r); else if (L < ideal + 3) usarAtk(y, r);
  }
}

/* ---------- controles ---------- */
const TEC = {}, IN = { mv: V3(), atk: 0, hab: 0, sup: 0, esq: 0, dest: null, persigue: 0, carta: -1 };
/* dos formas de jugar en PC: «tec» (W A S D + J K L Espacio) o «raton» (estilo LoL: clic para moverte o atacar, Q W E R) */
const DIFS = { facil: { n: 'Fácil', reac: .45, dmg: .72, desv: .26, punt: .05, guard: .12, piensa: .24 }, normal: { n: 'Normal', reac: 1, dmg: .9, desv: .12, punt: .14, guard: .4, piensa: .14 }, dificil: { n: 'Difícil', reac: 1.8, dmg: 1.06, desv: .035, punt: .22, guard: .8, piensa: .08 } };
const DIF = { v: (() => { try { return localStorage.getItem('nw:duelo:dif') || 'normal'; } catch (e) { return 'normal'; } })() };
const QC = { v: (() => { try { return localStorage.getItem('nw:duelo:qc') || 'rapido'; } catch (e) { return 'rapido'; } })() };   /* 'rapido' = lanzamiento al apretar · 'mantener' = indicador mientras se mantiene */
/* g153 · UN SOLO ESQUEMA EN PC (estilo Hades / Battlerite): W A S D mueven (relativo a la cámara), todo sale hacia el puntero.
   Clic izq. básico (mantener = seguido) · Q E R F habilidades · Z identidad · V ulti · Espacio dash · Clic der. o Shift guardia · 1–5 cartas. */
const PC = !TOQUE; const CTL = { v: PC ? 'raton' : 'tactil' };
const ray = new THREE.Raycaster(), PLANO = new THREE.Plane(V3(0, 1, 0), 0), RATON = { x: -1, y: -1, abajo: 0, ok: 0 };
function piso(cx, cy) { const rc = cv.getBoundingClientRect(); cx -= rc.left; cy -= rc.top; ray.setFromCamera({ x: cx / W.w * 2 - 1, y: -(cy / W.h) * 2 + 1 }, cam); const p = V3(); return ray.ray.intersectPlane(PLANO, p) ? p : null; }
addEventListener('keydown', e => { TEC[e.code] = 1; const m = /^(Digit|Numpad)([1-5])$/.exec(e.code); if (m) { IN.carta = +m[2] - 1; IN.cartaT = 1; }
  if (e.code === 'Space') { IN.esq = 1; e.preventDefault(); } if (JUEGO.on && /^(Key[QERFZV]|Space|Shift)/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { TEC[e.code] = 0; const k = teclaApunta(e.code); if (k && AIM && AIM.k === k && AIM.src === 'tec') soltarApunte(); });
/* g146 · teclas que apuntan: mantener = ver el indicador, soltar = lanzar */
/* g147 · CONTROLADOR ÚNICO: PC y celular producen las mismas acciones (h0..h3 habilidades, sup = ultimate V, iden = identidad Z, esq = dash, atk = básico).
   g153 · PC: Q E R F habilidades (W queda para moverse) · Z identidad · V ultimate. Reservadas para crecer: X (identidad 2), C, G, T. */
const TECLAS = { KeyQ: 'h0', KeyE: 'h1', KeyR: 'h2', KeyF: 'h3', KeyV: 'sup', KeyZ: 'iden' };
function teclaApunta(c) { const k = TECLAS[c]; return k === 'iden' ? null : k; }
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyZ' && JUEGO.on) { ACCION('iden'); return; } const k = teclaApunta(e.code); if (k && JUEGO.on) empezarApunte(k, 'tec'); });
function ACCION(a, o = {}) { const y = JUEGO.yo; if (!y || !JUEGO.on || JUEGO.fin) return false; if (a === 'iden') { if (usarIden(y)) return true; if ((y.iden || 0) >= 100) PEND = { prueba: () => usarIden(y), t: .18 }; return false; } if (a === 'esq') { IN.esq = 1; return true; } if (a === 'atk') { IN.atk = 1; return true; } return lanzarApuntado(a, o.dir || null, o.pt || null, o.ap); }
const joy = $('joy'), jb = joy.querySelector('i'); let jId = null, j0 = null;
cv.addEventListener('pointerdown', e => { if (!JUEGO.on) return;
  if (e.pointerType === 'mouse') { RATON.x = e.clientX; RATON.y = e.clientY; RATON.ok = 1; if (e.button === 2) { IN.bloqR = 1; return; } if (e.button === 0) { RATON.abajo = 1; IN.atk = 1; IN.atkH = 1; } return; }
  if (jId !== null) return; jId = e.pointerId; j0 = [e.clientX, e.clientY]; joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on'); jb.style.transform = ''; });
/* g162 · modo PC: con ratón o teclado, los botones táctiles se vuelven una barra compacta estilo Lost Ark; un toque los devuelve */
const modoPC = on => { if (document.body.classList.contains('modoPC') !== on) document.body.classList.toggle('modoPC', on); };
addEventListener('keydown', e => { if (!e.repeat && /^(Key[QERFZVWASD]|Space|Digit[1-5])$/.test(e.code)) modoPC(true); }, { passive: true });
addEventListener('touchstart', () => modoPC(false), { passive: true });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { RATON.x = e.clientX; RATON.y = e.clientY; RATON.ok = 1; if (!TOQUE || Math.abs(e.movementX) + Math.abs(e.movementY) > 2) modoPC(true); }
  if (e.pointerId !== jId) return; let dx = e.clientX - j0[0], dy = e.clientY - j0[1]; const L = Math.hypot(dx, dy), M = 54; if (L > M) { dx *= M / L; dy *= M / L; } jb.style.transform = `translate(${dx}px,${dy}px)`; IN.jx = dx / M; IN.jy = dy / M; });
const sueltaJ = e => { if (e.pointerType === 'mouse') { if (e.button === 2) IN.bloqR = 0; else { RATON.abajo = 0; IN.atkH = 0; } } if (e.pointerId !== jId) return; jId = null; IN.jx = IN.jy = 0; joy.classList.remove('on'); };
addEventListener('pointerup', sueltaJ); addEventListener('pointercancel', sueltaJ);
cv.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => { for (const k in TEC) TEC[k] = 0; IN.atkH = 0; IN.bloqR = 0; RATON.abajo = 0; });
{ const b = $('bBloq'); if (b) { const on = e => { e.stopPropagation(); e.preventDefault(); IN.bloqH = 1; b.classList.add('on'); }, off = () => { IN.bloqH = 0; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); } }
const btn = (id, k) => { const b = $(id); b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); IN[k] = 1; b.classList.add('on'); if (k === 'atk') IN.atkH = 1; });
  const up = () => { b.classList.remove('on'); if (k === 'atk') IN.atkH = 0; }; b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); };
btn('bDodge', 'esq');
/* g147 · botón de ataque estilo Brawl: mantener = dispara solo (apunta a la rival); arrastrar = apuntas y sale al soltar */
{ const b = $('bAtk'); b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} IN.atk = 1; IN.atkH = 1; if (JUEGO.on) AIM = { k: 'atk', src: 'boton', A: apDe('atk'), t0: performance.now(), x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, oculto: 1 }; });
  b.addEventListener('pointermove', e => { if (AIM && AIM.k === 'atk') { AIM.dx = e.clientX - AIM.x0; AIM.dy = e.clientY - AIM.y0; AIM.maxL = Math.max(AIM.maxL || 0, Math.hypot(AIM.dx, AIM.dy)); if (Math.hypot(AIM.dx, AIM.dy) > 14) { AIM.oculto = 0; IN.atkH = 0; } } });
  const up = () => { b.classList.remove('on'); IN.atkH = 0; if (AIM && AIM.k === 'atk') { if (AIM.oculto) { AIM = null; pintarApunte(); } else { calcApunte(); soltarApunte(); } } };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { b.classList.remove('on'); IN.atkH = 0; AIM = null; pintarApunte(); }); }
/* =====================================================================
   g146 · APUNTAR (estilo Brawl / LoL): cada habilidad y la ultimate muestran su indicador en el piso
   (línea, cono, círculo o alrededor tuyo) mientras se mantiene; al soltar sale hacia lo apuntado.
   Celular: arrastrar desde el botón (tocar sin arrastrar = apunta sola). Ratón: Q W E R hacia el puntero.
   Teclado: U I O L hacia donde caminas (si no caminas, a la rival).
   ===================================================================== */
const AP = {   /* g157 · tiradora */ tiradora: [{ t: 'linea', alc: 3.4, an: 1 }, { t: 'linea', alc: 9, an: .8 }, { t: 'linea', alc: 4.2, an: 1.4 }, { t: 'yo', an: 2 }, { t: 'linea', alc: 14, an: 1.1 }],   /* [h0, h1, h2, ultimate]: t = linea | cono | circ | yo · alc = alcance · an = ancho / medio ángulo / radio */
  tanque: [{ t: 'linea', alc: 6, an: 1.6 }, { t: 'cono', alc: 5.4, an: .55 }, { t: 'yo', an: 3.2 }, { t: 'linea', alc: 8, an: 1.2 }, { t: 'circ', alc: 7, an: 3.4 }],
  agil: [{ t: 'linea', alc: 6.5, an: 1.4 }, { t: 'cono', alc: 9, an: .3 }, { t: 'circ', alc: 10, an: 1 }, { t: 'yo', an: 2.8 }, { t: 'yo', an: 4 }],
  maga: [{ t: 'circ', alc: 10, an: 2.5 }, { t: 'circ', alc: 10, an: 1.9 }, { t: 'linea', alc: 11, an: 1.3 }, { t: 'circ', alc: 9, an: 1.2 }, { t: 'circ', alc: 11, an: 3.4 }],
  sanadora: [{ t: 'yo', an: 2.4 }, { t: 'linea', alc: 9.5, an: 1.6 }, { t: 'yo', an: 1.6 }, { t: 'linea', alc: 12, an: 1.2 }, { t: 'circ', alc: 11, an: 2.4 }],
  domadora: [{ t: 'linea', alc: 10, an: 1 }, { t: 'circ', alc: 11, an: 2 }, { t: 'yo', an: 2 }, { t: 'circ', alc: 10, an: 2 }, { t: 'circ', alc: 11, an: 2.3 }],
};
AP.fuerte = AP.tanque;
let AIM = null, PEND = null;
const TEX_LIN = lienzo(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.16)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const b = g.createLinearGradient(0, 256, 0, 0); b.addColorStop(0, 'rgba(255,255,255,.1)'); b.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = b; g.fillRect(1, 0, 2, 256); g.fillRect(61, 0, 2, 256); g.fillStyle = 'rgba(255,255,255,1)'; g.fillRect(1, 0, 62, 3); });
const TEX_AREA = lienzo(256, 256, (g, W, H) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 127); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.05)'); gr.addColorStop(.95, 'rgba(255,255,255,.2)'); gr.addColorStop(.965, 'rgba(255,255,255,1)'); gr.addColorStop(.99, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const TEX_IND = lienzo(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(.85, 'rgba(255,255,255,.42)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, 4, 256); g.fillRect(60, 0, 4, 256); });
const IND = (() => { const mk = (geo, map) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: map || null, color: 0x9fe8ff, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 4; sc.add(m); return m; };
  const gl = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -.5); const uv = gl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  return { rango: mk(new THREE.RingGeometry(.96, 1, 72).rotateX(-Math.PI / 2)), linea: mk(gl, TEX_IND), cono: null, circ: mk(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), borde: mk(new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2)) }; })();
const CONOS = {};
/* g153 · RETÍCULA: dónde está el puntero en el piso (cian si la rival queda a tiro del básico, gris si no) */
const RET = (() => { if (!PC) return null; const g = new THREE.Group(); const fondo = VFX.malla(4, 0x000000, false, 2.1); fondo.rotation.x = -Math.PI / 2; fondo.position.y = -.005; fondo.material.opacity = .55; g.add(fondo); const a = VFX.malla(4, 0x3fd8ff, true, 1.9); a.rotation.x = -Math.PI / 2; g.add(a); const p = VFX.malla(2, 0x9fefff, true, .5); p.rotation.x = -Math.PI / 2; p.position.y = .01; g.add(p);
  g.renderOrder = 6; g.visible = false; sc.add(g); return { g, a, p }; })();
function reticula(dt) { if (!RET) return; const y = JUEGO.yo, p = JUEGO.on && y && vivo(y) && RATON.ok ? piso(RATON.x, RATON.y) : null; RET.g.visible = !!p; if (!p) return;
  RET.g.position.set(p.x, .14, p.z); RET.a.rotation.z += dt * 1.4; const A = APATK[y.def.kit] || APATK.tanque, d = Math.hypot(p.x - y.pos.x, p.z - y.pos.z), en = d <= (A.alc || 3) + .3;
  RET.a.material.color.setHex(en ? 0x3fd8ff : 0x6a6f78); RET.a.material.opacity = en ? .95 : .55; const s = RATON.abajo ? .8 : 1; RET.g.scale.setScalar(s + (s - RET.g.scale.x) * 0); }
function conoGeo(an) { const k = an.toFixed(2); if (!CONOS[k]) CONOS[k] = new THREE.CircleGeometry(1, 32, -Math.PI / 2 - an, an * 2).rotateX(-Math.PI / 2); return CONOS[k]; }
const APATK = { tiradora: { t: 'linea', alc: 11, an: .45 }, tanque: { t: 'cono', alc: 2.6, an: .8 }, fuerte: { t: 'cono', alc: 2.6, an: .8 }, agil: { t: 'cono', alc: 2.8, an: .8 }, maga: { t: 'cono', alc: 10, an: .2 }, sanadora: { t: 'linea', alc: 12, an: .7 }, domadora: { t: 'linea', alc: 6, an: .9 } };
/* g158 · formas, nombres e identidad de la Asesina y la Elementalista (acá, después de que existen AP, ULT, IDEN y PAS) */
AP.agil = [{ t: 'cono', alc: 2.8, an: .9 }, { t: 'linea', alc: 4.2, an: .9 }, { t: 'cono', alc: 6, an: .5 }, { t: 'circ', alc: 10, an: 1 }, { t: 'circ', alc: 9, an: 2.6 }];
ULT.agil = 'Corte dimensional';
AP.domadora = [{ t: 'linea', alc: 10, an: 1.2 }, { t: 'circ', alc: 9, an: 2.6 }, { t: 'linea', alc: 8.4, an: 1.6 }, { t: 'linea', alc: 5.5, an: .9 }, { t: 'circ', alc: 10, an: 3.4 }];
ULT.domadora = 'Juicio final';
AP.sanadora = [{ t: 'circ', alc: 7, an: 1.8 }, { t: 'yo', an: 3 }, { t: 'linea', alc: 9.5, an: 1.6 }, { t: 'yo', an: 1.6 }, { t: 'circ', alc: 9, an: 2.6 }];
ULT.sanadora = 'Juicio y gracia';
IDEN.sanadora = Object.assign({}, IDEN.sanadora, { n: 'Luz protectora' });
/* g161 · identidades (Z) con cuerpo: púas de roca del Tanque, cristales arcanos de la Maga, burbuja de la Sanadora, cristales de sombra de la Asesina (las funciones originales siguen adentro) */
{ const envolver = (k, fx) => { const I = IDEN[k]; if (!I || !I.f) return; const f0 = I.f; IDEN[k] = Object.assign({}, I, { f(y, r) { const v = f0.call(this, y, r); fx(y); return v; } }); };
  envolver('tanque', y => { humoSuelo(y.pos, 1.6, 4); ondaChoque(y.pos, .8); });
  envolver('maga', y => { VFX.esquirlas(y.pecho(), 'cristal', 0xd070ff, 'energia', 14, 1.1, .7); VFX.marca(y.pos, 'runa', 3.4, 0xd070ff, 1.6, .4); orbitan(y, 'cristal', 0xd070ff, 'energia', 3, 1.1, 6, .4, 1.4); });
  envolver('sanadora', y => { burbuja(y, 0xfff2a0, 6, 1.3); VFX.marca(y.pos, 'runa', 3, C_SAN, 1.6, .4); });
  envolver('agil', y => { VFX.esquirlas(y.pecho(), 'cristal', C_ASE, 'energia', 12, 1.1, .6); humoSuelo(y.pos, 1.4, 4); });
  envolver('tiradora', y => { orbitan(y, 'tajo', C_TIR2, 'luz', 3, 1.2, 4, .4, 1.1); }); }   /* g159 · el nombre «Santuario» pasó a la E */
IDEN.domadora = { n: 'Sobrecarga elemental', d: 'Onda de fuego y escarcha que frena y quema; tus habilidades se recargan 3 s al instante y corres más 4 s.', c: 0xffb070, cf: C_FUE, dur: 4, r: 3.6,
  f(y) { for (const o of RIVALES(y)) if (dist(o, y) < 3.6) { o.recibir(10, y, 'leve', { emp: 4, c: C_FUE, fuegoE: 1 }); o.buf.lento = 2.5; } for (const k of ['h0', 'h1', 'h2', 'h3']) y.cds[k] = Math.max(0, (y.cds[k] || 0) - 3); y.buf.veloz = Math.max(y.buf.veloz, 4); fuegoEstalla(y.pos, .7); VFX.escarcha(y.pos, 2.8, 2.6); VFX.esquirlas(y.pecho(), 'cristal', C_HIE, 'hielo', 10, 1.1, .6); } };
PAS.domadora = { n: 'Afinidad', d: 'El fuego sobre una rival congelada la derrite: ×1,5 de daño y rompe el hielo.' };
function apDe(k) { if (k === 'atk') return APATK[JUEGO.yo.def.kit] || APATK.tanque; const kit = JUEGO.yo.def.kit, i = k === 'sup' ? 4 : +k[1]; return (AP[kit] || [])[i] || { t: 'yo', an: 2 }; }
function listoPara(k) { const y = JUEGO.yo; if (!y || !vivo(y)) return false; if (k === 'atk') return y.mun >= 1; if (k === 'sup') return y.sup >= 100 || y.estelar > 0; return (y.cds[k] || 0) <= 0; }
function empezarApunte(k, src, ev) {
  if (!JUEGO.on || JUEGO.fin || !JUEGO.yo) return; const A = apDe(k);
  if (src === 'tec' && QC.v === 'rapido') { AIM = { k, src, A, t0: 0, x0: 0, y0: 0, dx: 0, dy: 0 }; soltarApunte(); return; }   /* g150 · lanzamiento rápido: sale al apretar, hacia el puntero o hacia donde caminas */
  if (A.t === 'yo' && src !== 'boton') { lanzarApuntado(k, null, null); return; }   /* las que son alrededor tuyo salen al toque */
  AIM = { k, src, A, t0: performance.now(), x0: ev ? ev.x0 : 0, y0: ev ? ev.y0 : 0, dx: 0, dy: 0, id: ev ? ev.id : null };
}
function calcApunte() {   /* devuelve { dir, pt } según la forma de jugar */
  const y = JUEGO.yo, r = JUEGO.el, A = AIM.A; let dir = null, f = 1;
  let auto = false;
  if (AIM.src === 'boton') { const L = Math.hypot(AIM.dx, AIM.dy); AIM.maxL = Math.max(AIM.maxL || 0, L); if (L > 14) { dir = V3(AIM.dx, 0, AIM.dy).normalize(); f = Math.min(1, L / 80); } }
  else if (PC) { const p = RATON.ok ? piso(RATON.x, RATON.y) : null; if (p) { const d = p.clone().sub(y.pos).setY(0); f = Math.min(1, d.length() / (A.alc || 1)); if (d.lengthSq() > .01) dir = d.normalize(); } }
  if (!dir && !PC) { const o = masCerca(y, (A.alc || 6) + 1.5); if (o) { auto = true; const d = o.pos.clone().sub(y.pos).setY(0); f = Math.min(1, d.length() / (A.alc || 1)); dir = d.normalize(); } }   /* g153 · toque rápido en celular: a la rival más cercana a tiro */
  if (!dir) { auto = true; dir = frente(y); f = .65; }
  const pt = y.pos.clone().addScaledVector(dir, (A.alc || 0) * (A.t === 'circ' ? f : 1)); pt.y = 0; const L = Math.hypot(pt.x, pt.z); if (L > ARENA) pt.multiplyScalar(ARENA / L);
  return { dir, pt, auto };
}
function pintarApunte() {
  for (const k in IND) if (IND[k]) IND[k].visible = false; if (IND.conoM) IND.conoM.visible = false;
  if (!AIM || !JUEGO.yo || AIM.oculto) return; const y = JUEGO.yo, A = AIM.A, { dir, pt } = calcApunte(), col = AIM.k === 'sup' ? 0xffc23c : listoPara(AIM.k) ? 0x3fd0ff : 0xff5a5a, ry = Math.atan2(dir.x, dir.z);
  const set = (m, c) => { m.visible = true; m.material.color.setHex(c); };
  if (A.alc) { set(IND.rango, col); IND.rango.position.set(y.pos.x, .14, y.pos.z); IND.rango.scale.setScalar(A.alc); IND.rango.material.opacity = .6; }
  if (A.t === 'linea') { set(IND.linea, col); IND.linea.position.set(y.pos.x, .15, y.pos.z); IND.linea.rotation.y = ry + Math.PI; IND.linea.scale.set(A.an, 1, A.alc); }
  else if (A.t === 'cono') { if (!IND.conoM) { IND.conoM = new THREE.Mesh(conoGeo(A.an), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide })); IND.conoM.renderOrder = 4; sc.add(IND.conoM); }
    IND.conoM.geometry = conoGeo(A.an); set(IND.conoM, col); IND.conoM.position.set(y.pos.x, .15, y.pos.z); IND.conoM.rotation.y = ry; IND.conoM.scale.setScalar(A.alc); }
  else if (A.t === 'circ') { set(IND.circ, col); IND.circ.material.opacity = .32; IND.circ.position.set(pt.x, .15, pt.z); IND.circ.scale.setScalar(A.an); set(IND.borde, col); IND.borde.position.set(pt.x, .16, pt.z); IND.borde.scale.setScalar(A.an); }
  else { set(IND.borde, col); IND.borde.position.set(y.pos.x, .16, y.pos.z); IND.borde.scale.setScalar(A.an); }
}
function soltarApunte(cancel) { if (!AIM) return; const a = AIM; AIM = null; pintarApunte(); if (a.src === 'boton' && (a.maxL || 0) > 40 && Math.hypot(a.dx, a.dy) < 16) { numero(JUEGO.yo.pecho().add(V3(0, 1, 0)), 'Cancelado', 'tx'); return; }   /* g153 · volver el dedo al centro cancela */ if (cancel) return; const ap = (() => { AIM = a; const r = calcApunte(); AIM = null; return r; })(); lanzarApuntado(a.k, ap.dir, ap.pt, ap); }
function lanzarApuntado(k, dir, pt, ap) {
  const y = JUEGO.yo, r = JUEGO.el; if (!y) return false; const K = KITS[y.def.kit];

  const prueba = () => { y.aimDir = dir ? dir.clone() : null; y.aimPt = pt ? pt.clone() : null; let ok;
    try { if (k === 'atk') { const m0 = y.mun; usarAtk(y, r); ok = y.mun < m0; } else if (k === 'sup' && y.estelar > 0) { ok = JUEGO.prep > 0 ? false : usarEstrella(y, r); } else if (k === 'sup') { const s0 = y.sup; if (JUEGO.prep > 0) ok = false; else { K.sup(y, r); ok = y.sup < s0; if (ok) { MOTOR.ev('ultimate', { quien: y.def.n }); y.remate = { x: 1.6, t: 3.5, n: ULT[y.def.kit] || 'Ulti', ya: 0 }; } } if (ok) { pulsoBloom(.7, 1.4); sacude(.45); congela(.06); VFX.sale('runa', y.pecho(), 0xffd45c, { esc: 1.6, brillo: 2 }); } } else ok = usarHab(y, r, +k[1]); } finally { y.aimDir = null; y.aimPt = null; } return ok; };
  if (prueba()) { PEND = null; return true; } PEND = { prueba, t: .18 }; return false;   /* si estabas ocupada, sale apenas se pueda */
}
{ const b = $('bIden'); if (b) b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); ACCION('iden'); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160); }); }
for (const [id, k] of [['bSkill', 'h0'], ['bH1', 'h1'], ['bH2', 'h2'], ['bH3', 'h3'], ['bSuper', 'sup']]) { const b = $(id); if (!b) continue;
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} empezarApunte(k, 'boton', { x0: e.clientX, y0: e.clientY, id: e.pointerId }); });
  b.addEventListener('pointermove', e => { if (AIM && AIM.k === k && AIM.src === 'boton') { AIM.dx = e.clientX - AIM.x0; AIM.dy = e.clientY - AIM.y0; AIM.maxL = Math.max(AIM.maxL || 0, Math.hypot(AIM.dx, AIM.dy)); } });
  const up = e => { b.classList.remove('on'); if (AIM && AIM.k === k && AIM.src === 'boton') soltarApunte(); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { b.classList.remove('on'); soltarApunte(true); }); }
cv.addEventListener('pointerdown', e => { if (AIM && e.pointerType === 'mouse' && AIM.src === 'tec' && e.button === 2) { soltarApunte(true); e.stopImmediatePropagation(); } }, true);   /* con «ver indicador al mantener»: clic der. cancela */
function haciaRaton(yo) { if (!PC || !RATON.ok) return null; const p = piso(RATON.x, RATON.y); if (!p) return null; const d = p.sub(yo.pos).setY(0); return d.lengthSq() > .01 ? d.normalize() : null; }
function leerMov() { let x = (TEC.KeyD || TEC.ArrowRight ? 1 : 0) - (TEC.KeyA || TEC.ArrowLeft ? 1 : 0), z = (TEC.KeyS || TEC.ArrowDown ? 1 : 0) - (TEC.KeyW || TEC.ArrowUp ? 1 : 0);
  if (IN.jx || IN.jy) { const L = Math.hypot(IN.jx, IN.jy), DZ = .16; if (L < DZ) { x = 0; z = 0; } else { const k = Math.min(1, (L - DZ) / (1 - DZ)) / L; x = IN.jx * k; z = IN.jy * k; } }   /* g153 · zona muerta 16 % y respuesta suave */
  const v = V3(x, 0, z); if (v.length() > 1) v.normalize(); return v; }

/* ---------- partida ---------- */
const M3 = k => ({ glb: `../modelos/3d/${k}.glb`, an: `anim/${k}.json?v=g160` });   /* g160 · 55 clips (22 nuevos de UAL1/UAL2) */
const DEF = {
  escarabajo: Object.assign(M3('escarabajo'), { n: 'Tanque', rol: 'Guardiana', hp: 260, vel: 5.4, kit: 'tanque', quieto: 'Idle_Loop', corre: 'Sprint_Loop', c: 0x9cffc0, d: 'Aguanta, embiste con el escudo y aplasta de un salto.' }),
  libelula: Object.assign(M3('libelula'), { n: 'Asesina', /* g158 · antes «Ágil» */ rol: 'Ágil', hp: 185, vel: 6.6, kit: 'agil', quieto: 'Sword_Idle', corre: 'Sprint_Loop', c: 0xb08bff, d: 'Garras que derriban, doble paso y un corte que rasga el espacio y deja una marca que estalla.' }),
  mariposa: Object.assign(M3('mariposa'), { n: 'Maga', rol: 'Invocadora', hp: 170, vel: 5.8, kit: 'maga', quieto: 'Spell_Simple_Idle_Loop', corre: 'Sprint_Loop', c: 0xd58bff, d: 'Invoca un fénix y una torreta, congela y remata con rayos del cielo. Juega de lejos y arma combos.' }),
  polilla: Object.assign(M3('polilla'), { n: 'Sanadora', rol: 'Apoyo', hp: 200, vel: 5.6, kit: 'sanadora', quieto: 'Idle_Loop', corre: 'Sprint_Loop', c: 0xffc38a, d: 'Siembra semillas que curan, levanta un santuario y bendice: aguanta todo y castiga con luz.' }),
  luciernaga: Object.assign(M3('luciernaga'), { n: 'Elementalista', /* g158 · antes «Domadora» */ rol: 'Maga elemental', hp: 180, vel: 5.8, kit: 'domadora', quieto: 'Idle_Loop', corre: 'Sprint_Loop', c: 0xffb070, d: 'Fuego, hielo y luz: bola de magma, ventisca que congela y bombas que rebotan. Congela y después derrite.' }),
  mantis: Object.assign(M3('mantis'), { n: 'Tiradora', rol: 'Cazadora del viento', hp: 165, vel: 6.2, kit: 'tiradora', quieto: 'Idle_Loop', corre: 'Sprint_Loop', c: 0xbfffe0, d: 'Tiradora rápida: sus garras sueltan ráfagas de aire cortante. Salta, empuja contra los pilares y entra con la Guadaña. Mucho daño si te mueves bien.' }),   /* g157 · antes «Fuerte» (pronto) */
};
const JUEGO = { on: false, yo: null, el: null, fin: false, elige: 'escarabajo' };
const STK = 'nw:duelo'; function stats() { try { return JSON.parse(localStorage.getItem(STK)) || {}; } catch (e) { return {}; } }
function guardaStats(s) { try { localStorage.setItem(STK, JSON.stringify(s)); } catch (e) {} }
function fin(perdedor) {
  if (JUEGO.fin) return; JUEGO.fin = true; const { yo, el } = JUEGO, gano = perdedor !== yo;
  /* g142 · al mejor de 3 rondas: la que gana 2 se lleva el duelo */
  const M = JUEGO.marca || (JUEGO.marca = { yo: 0, el: 0 }); M[gano ? 'yo' : 'el']++; pintarMarca();
  if (Math.max(M.yo, M.el) < 2) { const w = gano ? yo : el; setTimeout(() => { if (vivo(w)) { w.libre(); w.st = 'gana'; w.anim('Yes', { una: 1, fade: .2 }); } }, 1700);
    setTimeout(() => cartel(gano ? '¡Ronda para ti!' : 'Ronda para la rival'), 1800); setTimeout(() => mostrarMejoras(() => { JUEGO.ronda = (JUEGO.ronda || 1) + 1; arrancar(true); }), 2700); return; }
  const S = stats(); S.g = (S.g || 0) + (gano ? 1 : 0); S.p = (S.p || 0) + (gano ? 0 : 1); S.racha = gano ? (S.racha || 0) + 1 : 0; S.mejor = Math.max(S.mejor || 0, S.racha); S.k = S.k || {}; const C = S.k[yo.def.kit] = S.k[yo.def.kit] || { g: 0, p: 0 }; gano ? C.g++ : C.p++; guardaStats(S);
  JUEGO.res = `<div class="res"><span><b>${S.racha}</b>racha</span><span><b>${S.mejor}</b>mejor racha</span><span><b>${C.g}</b>victorias con ${yo.def.n}</span></div>`;
  const w = gano ? yo : el; setTimeout(() => { if (vivo(w)) { w.libre(); w.st = 'gana'; const d = w.anim('Yes', { una: 1, fade: .2 }); setTimeout(() => { if (w.st === 'gana') w.anim('Dance_Loop', { fade: .3 }); }, d * 1000); } }, 1700);
  setTimeout(() => { $('fin').hidden = false; $('fin').className = 'capa ' + (gano ? 'gana' : 'pierde'); $('finT').textContent = gano ? '¡Victoria!' : 'Derrota'; $('finR').innerHTML = JUEGO.res || '';
    $('finS').textContent = gano ? `Le ganaste a ${el.def.n === 'Ágil' ? 'la' : 'la'} ${el.def.n} con ${Math.ceil(yo.hp)} de vida.` : `${el.def.n} te ganó. ${KITS[yo.def.kit].cerca ? 'Acércate con tu habilidad y esquiva sus ataques.' : 'Mantén la distancia y esquiva cuando se acerque.'}`; JUEGO.on = false; }, 3400);
}
/* g151 · CELDAS: cada una arranca en su celda con barrera; 2,6 s de preparación (te mueves dentro, no atacas) y la barrera cae */
const CELDA = { yo: V3(0, 0, 10.8), el: V3(0, 0, -10.8) }, BARRERAS = [];
for (const [k, c] of [['yo', 0x6fc8ff], ['el', 0xff6a5a]]) { const g = new THREE.Group(); g.position.copy(CELDA[k]);
  const mur = new THREE.Mesh(new THREE.CylinderGeometry(MOTOR.reglas.celdaR, MOTOR.reglas.celdaR, 2.4, 40, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(.55), transparent: true, opacity: .22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); mur.position.y = 1.2; g.add(mur);
  const aro = VFX.malla(4, c, true, MOTOR.reglas.celdaR * 2.3); aro.rotation.x = -Math.PI / 2; aro.position.y = .08; g.add(aro); const run = VFX.malla(15, c, true, MOTOR.reglas.celdaR * 1.7); run.rotation.x = -Math.PI / 2; run.position.y = .07; run.material.opacity = .35; g.add(run);
  g.visible = false; sc.add(g); BARRERAS.push({ g, mur, run, c }); }
function celdas(dt) { if (!(JUEGO.prep > 0)) return; const antes = JUEGO.prep; JUEGO.prep -= dt; const { yo, el } = JUEGO;
  for (const b of BARRERAS) { b.run.rotation.z += dt * .6; b.mur.material.opacity = .45 + Math.sin(T * 6) * .1; }
  [[yo, CELDA.yo], [el, CELDA.el]].forEach(([f, c]) => { const dx = f.pos.x - c.x, dz = f.pos.z - c.z, d = Math.hypot(dx, dz), m = MOTOR.reglas.celdaR - .45; if (d > m) { f.pos.x = c.x + dx / d * m; f.pos.z = c.z + dz / d * m; } });
  for (const s of [1.9, 1.1, .3]) if (antes > s && JUEGO.prep <= s) cartel(String(Math.ceil(s + .4)));
  if (JUEGO.prep <= 0) { JUEGO.prep = 0; for (const b of BARRERAS) { b.g.visible = false; VFX.onda(b.g.position, b.c, 3.4, .5); VFX.sale('chispasArr', b.g.position.clone().setY(1), b.c, { esc: 1.2 }); } cartel('¡A PELEAR!'); sacude(.25); pulsoBloom(.3); MOTOR.ev('abre', {}); } }
function arrancar(seguir) {
  if (!seguir) { JUEGO.marca = { yo: 0, el: 0 }; JUEGO.ronda = 1; for (const f of [JUEGO.yo, JUEGO.el]) if (f) { f.aug = {}; f.hpMax = f.def.hp; } } limpiarPelea(); limpiarCaidas(); pintarMarca(); JUEGO.cmb = 0; JUEGO.cmbT = 0; $('combo').className = 'combo';
  const { yo, el } = JUEGO; JUEGO.fin = false; JUEGO.ko = null; for (const k in BUF) BUF[k] = 0; JUEGO.res = ''; ORBES.splice(0).forEach(o => sc.remove(o.g)); BOMBAS.splice(0).forEach(b => sc.remove(b.disco));
  for (const f of [yo, el]) { f.hp = f.hpMax; f.sup = 0; f.escudo = 0; f.libre(); f.vel.set(0, 0, 0); f.emp.set(0, 0, 0); f.y = 0; for (const k in f.cds) f.cds[k] = 0; f.anim(f.def.quieto, { fade: .01 }); }
  yo.sil.emissive.set(0x4fd6ff); el.sil.emissive.set(0xff4a4a); yo.pos.copy(CELDA.yo); yo.cara = Math.PI; el.pos.copy(CELDA.el); el.cara = 0; el.cds.atk = .8; el.cds.hab = 1; JUEGO.prep = MOTOR.reglas.prep; for (const b of BARRERAS) b.g.visible = true; MOTOR.ev('ronda', { n: JUEGO.ronda });
  for (const f of [yo, el]) if (f.aug && f.aug.coraza) { f.escudo = 20; f.escT = 30; }
  { const b = $('bBloq'), S = SEG[yo.def.kit]; if (b) { b.querySelector('small').textContent = S ? S.n : 'Guardia'; b.title = S ? S.n + ': ' + S.d + ' (clic derecho o Shift)' : 'Guardia: te cubres de frente y reflejas las habilidades (clic derecho o Shift)'; b.setAttribute('aria-label', S ? S.n : 'Guardia'); if (!b.querySelector('.cd')) b.insertAdjacentHTML('afterbegin', '<i class="cd"></i>'); } }   /* g159 */
  const K = KITS[yo.def.kit], HB = HABS[yo.def.kit]; ['bSkill', 'bH1', 'bH2', 'bH3'].forEach((id, i) => { const b = $(id); if (!b || !HB[i]) return; b.querySelector('small').textContent = HB[i].n; b.querySelector('.ic').innerHTML = svg(ICO_H[HB[i].n]); if (!b.querySelector('.n')) b.insertAdjacentHTML('beforeend', '<b class="n"></b>'); b.title = HB[i].n + ': ' + HB[i].d; }); $('bSuper').querySelector('small').textContent = ULT[yo.def.kit] || 'Ultimate'; $('bSuper').querySelector('.ic').innerHTML = svg(ICO_U[yo.def.kit]); $('bSuper').title = 'Ultimate: ' + (ULT[yo.def.kit] || ''); $('bIden').querySelector('.ic').innerHTML = svg('rayo'); $('bDodge').querySelector('.ic').innerHTML = svg('dash'); $('bBloq').querySelector('.ic').innerHTML = SEG[yo.def.kit] ? svg(SEG_ICO[yo.def.kit] || 'estrella') : svg('guardia'); if (!$('bDodge').querySelector('.n')) $('bDodge').insertAdjacentHTML('beforeend', '<b class="n"></b>'); { const bi = $('bIden'); if (bi && IDEN[yo.def.kit]) { bi.title = 'Identidad: ' + IDEN[yo.def.kit].n + ' — ' + IDEN[yo.def.kit].d; } } for (const f of [yo, el]) { f.cds.h0 = f.cds.h1 = f.cds.h2 = f.cds.h3 = 0; f.tHit = 0; f.iden = 0; f.idenT = 0; f.protT = 0; f.despU = 0; f.despC = 0; } el.cds.h0 = 3; el.cds.h1 = 4; el.cds.h2 = 5; $('bAtk').querySelector('.ic').innerHTML = svg(ICO_A[yo.def.kit]);
  limpiarObjetos(); climaReset(); for (const f of [yo, el]) { f.cartas = []; f.mun = KITS[f.def.kit].mun || 3; f.escudo = 0; f.escT = 0; for (const k in f.buf) f.buf[k] = 0; f.esc = 1; } pintarCartas();
  const S = stats(), dif = clamp((S.racha || 0) / 6, 0, 1), DD = DIFS[DIF.v] || DIFS.normal; el.dmgMul = DD.dmg + .12 * dif; el.desv = DD.desv; el.punt = DD.punt; el.dd = DD;   /* g142 · la rival según la dificultad elegida (y un poco más con la racha) */
  document.body.classList.toggle('raton', PC); $('teclas').textContent = PC ? 'W A S D mover · Clic izq. básico · Q E R F habilidades · Z identidad · V ulti · Espacio dash · Clic der. ' + (SEG[yo.def.kit] ? SEG[yo.def.kit].n.toLowerCase() : 'guardia y reflejo') : '';
  $('fin').hidden = true; $('ini').hidden = true; $('hud').hidden = false; JUEGO.on = false; cartel(JUEGO.ronda > 1 ? (JUEGO.marca.yo === 1 && JUEGO.marca.el === 1 ? '¡RONDA FINAL!' : `Ronda ${JUEGO.ronda}`) : `${yo.def.n} contra ${el.def.n}`);
  JUEGO.on = true;   /* g151 · la cuenta la lleva celdas() con el reloj del juego */
}

/* =====================================================================
   g150 · MEJORAS entre rondas (estilo ARAM caos): 3 opciones al azar, cambian el juego y se ven
   ===================================================================== */
const AUGS = {
  cadena: { n: 'Cadena de rayos', i: 'rayo', r: 'e', d: '30 % de tus golpes sueltan un rayo extra (+7).' },
  boom: { n: 'Esquiva explosiva', i: 'bomba', r: 'e', d: 'Al rodar dejas una explosión (12) donde estabas.' },
  vamp: { n: 'Sed de sangre', i: 'flor', r: 'r', d: 'Te curas un 12 % de todo el daño que haces.' },
  cdr: { n: 'Mente veloz', i: 'torbellino', r: 'r', d: 'Tus habilidades se recargan un 25 % más rápido.' },
  furia: { n: 'Furia', i: 'espadas', r: 'r', d: 'Haces un 15 % más de daño.' },
  coraza: { n: 'Coraza', i: 'fortaleza', r: 'c', d: '+40 de vida máxima y un escudo de 20 al empezar cada ronda.' },
  pies: { n: 'Pies ligeros', i: 'dash', r: 'c', d: 'Corres un 15 % más y el dash se recarga un 30 % antes.' },
  idenR: { n: 'Identidad desatada', i: 'rayo', r: 'r', d: 'Tu Identidad (Z) se carga un 50 % más rápido.' },
  eco: { n: 'Eco arcano', i: 'estrellas', r: 'l', d: '22 % de las veces, una habilidad casi no gasta su recarga.' },
  ardiente: { n: 'Tierra ardiente', i: 'sol', r: 'e', d: 'Tus explosiones dejan fuego en el piso 3 s que quema a la rival.' },
  maestra: { n: 'Maestra de combos', i: 'estrellas', r: 'l', d: 'Tus remates pegan +30 % y bajan 1,5 s la recarga de tus otras habilidades.' },
  cenizas: { n: 'Cenizas del Fénix', i: 'fenix', r: 'e', kit: 'maga', d: 'El Fénix renace de su cráter y cae otra vez sobre la rival.' },
  doble: { n: 'Invocación doble', i: 'torre', r: 'l', kit: 'maga', d: 'La Torreta arcana sale de a dos.' },
};
const RARC = { c: '#9fe8a8', r: '#7fc8ff', e: '#d58bff', l: '#ffcf5c' };
function darMejora(f, k) { f.aug = f.aug || {}; if (f.aug[k]) return; f.aug[k] = 1; if (f.jugador) sonido('mejora', .9, 0); if (k === 'coraza') { f.hpMax += 40; } }
function mostrarMejoras(sigue) {
  const { yo, el } = JUEGO; const deKit = (f, k) => !AUGS[k].kit || AUGS[k].kit === f.def.kit; const libres = Object.keys(AUGS).filter(k => !(yo.aug || {})[k] && deKit(yo, k)); const op = []; while (op.length < 3 && libres.length) op.push(libres.splice(Math.floor(Math.random() * libres.length), 1)[0]);
  { const lb = Object.keys(AUGS).filter(k => !(el.aug || {})[k] && deKit(el, k)); if (lb.length) darMejora(el, lb[Math.floor(Math.random() * lb.length)]); }
  if (!op.length) { sigue(); return; }
  const d = document.createElement('div'); d.className = 'mejoras'; d.innerHTML = `<p class="mjt">Elige una mejora</p><div class="mjs">${op.map((k, i) => { const A = AUGS[k]; return `<button type="button" class="mj" data-k="${k}" style="--rc:${RARC[A.r]}"><kbd>${i + 1}</kbd><span class="mji">${svg(A.i)}</span><b>${A.n}</b><em>${A.d}</em></button>`; }).join('')}</div><p class="mjp">La rival también eligió una.</p>`;
  $('app').appendChild(d); let listo = false;
  const elegir = k => { if (listo) return; listo = true; darMejora(yo, k); numero(yo.pecho().add(V3(0, 1.2, 0)), '✦ ' + AUGS[k].n, 'cu'); VFX.sale('runa', yo.pecho(), 0xffd45c, { esc: 1.4 }); d.classList.add('sale'); setTimeout(() => d.remove(), 300); removeEventListener('keydown', tecla); sigue(); };
  const tecla = e => { const m = /^(Digit|Numpad)([1-3])$/.exec(e.code); if (m && op[+m[2] - 1]) elegir(op[+m[2] - 1]); };
  d.querySelectorAll('.mj').forEach(b => b.addEventListener('click', () => elegir(b.dataset.k))); addEventListener('keydown', tecla);
  setTimeout(() => elegir(op[0]), 12000);
}
/* =====================================================================
   g150 · CAÍDAS (estilo ARAM caos): orbes que caen con marca de aterrizaje, se acercan solos (imán) y dan algo al tocarlos
   ===================================================================== */
const CAIDAS = []; let caidaT = 5;
const CAIT = { vida: { n: '+25 vida', c: 0xff4d5a, f: y => cura(y, 25) }, energia: { n: 'Energía', c: 0x6fd8ff, f: y => { y.mun = KITS[y.def.kit].mun || 3; for (const k of ['h0', 'h1', 'h2', 'h3']) y.cds[k] = Math.max(0, (y.cds[k] || 0) - 2); } },
  sobre: { n: 'Sobrecarga Z +40', c: 0x8fe6ff, f: y => cargaIden(y, 40) }, veloz: { n: '¡Velocidad!', c: 0x9cf06a, f: y => { y.buf.veloz = Math.max(y.buf.veloz, 4); } },
  elemental: { n: '¡Daño elemental!', c: 0xff7a2a, f: y => { y.buf.furia = Math.max(y.buf.furia, 7); VFX.marca(y.pos, 'runa', 2.2, 0xff7a2a, 2.5); } } };
const G_CAI = new THREE.IcosahedronGeometry(.22, 0);
function nuevaCaida(central) { const ks = central ? ['energia', 'sobre', 'vida'].filter(x => CAIT[x]) : Object.keys(CAIT), k = ks[Math.floor(Math.random() * ks.length)], C = CAIT[k]; let p;
  if (central) { p = V3(0, 0, 0); cartel('✦ ¡ORBE DEL CLARO! ✦'); MOTOR.ev('orbeCentral'); } else for (let i = 0; i < 20; i++) { const a = rnd(0, 6.283), d = rnd(1, 9); p = V3(Math.cos(a) * d, 0, Math.sin(a) * d); if (!ROCAS.some(r => Math.hypot(p.x - r.x, p.z - r.z) < r.r + .8)) break; }
  const g = new THREE.Group(), m = VFX.nucleo(C.c, .55) || new THREE.Mesh(G_CAI, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.c).multiplyScalar(2.2) })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(C.c).multiplyScalar(1.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(central ? 1.3 : .7); s.material.opacity = .6; if (central) m.scale.multiplyScalar(1.8); g.add(m); g.add(s); g.position.set(p.x, 11, p.z); sc.add(g); VFX.telegrafo(p, central ? 1.8 : .9, central ? 2.2 : .8, C.c); if (central) VFX.marca(p, 'runa', 3, C.c, 3, .2); CAIDAS.push({ k, g, m, p, t: 0, cae: central ? 2.2 : .8, central });   /* g158 · el orbe del centro avisa más y es más grande */
}
let centralT = 14;   /* g158 · cada 18 s cae un orbe grande en el centro: obliga a pelear en el medio */
function caidas(dt, todos) {
  centralT -= dt; if (centralT <= 0 && !CAIDAS.some(o => o.central)) { centralT = 18; nuevaCaida(true); }
  caidaT -= dt; if (caidaT <= 0 && CAIDAS.length < 4) { nuevaCaida(); if (Math.random() < .4) nuevaCaida(); caidaT = rnd(6, 9); }
  for (let i = CAIDAS.length - 1; i >= 0; i--) { const o = CAIDAS[i]; o.t += dt; o.m.rotation.y += dt * 3; o.m.rotation.x += dt * 2;
    if (o.t < o.cae) { const k = o.t / o.cae; o.g.position.y = 11 * (1 - k * k) + .7 * k * k; if (Math.random() < .7) particula({ p: o.g.position.clone(), c: CAIT[o.k].c, s0: .35, s1: 0, d: .3 }); continue; }
    if (!o.aterrizo) { o.aterrizo = 1; VFX.sale('aro', V3(o.p.x, .07, o.p.z), CAIT[o.k].c, { esc: 1.3 }); VFX.sale('chispasArr', o.g.position.clone(), CAIT[o.k].c, { esc: .8 }); }
    o.g.position.y = .75 + Math.sin(o.t * 4) * .12; if (Math.random() < .12) particula({ p: o.g.position.clone().add(V3(rnd(-.35, .35), rnd(-.1, .4), rnd(-.35, .35))), c: CAIT[o.k].c, s0: .16, s1: 0, d: .45 });
    let cerca = null, dm = 3.2; for (const f of todos) if (vivo(f)) { const dd = Math.hypot(f.pos.x - o.g.position.x, f.pos.z - o.g.position.z); if (dd < dm) { dm = dd; cerca = f; } }
    if (cerca) { const v = V3(cerca.pos.x - o.g.position.x, 0, cerca.pos.z - o.g.position.z); o.vi = (o.vi || 2) + dt * 14; o.g.position.addScaledVector(v.normalize(), Math.min(dm, o.vi * dt)); o.p.set(o.g.position.x, 0, o.g.position.z);   /* imán */
      if (dm < .7) { const C = CAIT[o.k]; C.f(cerca); if (cerca.jugador) sonido('ding', .8, 0); numero(cerca.pecho().add(V3(0, 1, 0)), C.n, 'cu'); VFX.capas(cerca.pecho(), C.c, .55, { onda: false }); VFX.magia(cerca.pecho(), C.c, 1); sc.remove(o.g); CAIDAS.splice(i, 1); } } }
}
/* g182 · al empezar pelea o ronda no queda nada de la anterior: habilidades largas (Santuario, órbitas, Ventisca), sus cuerpos 3D y sus marcas del piso.
   Las que tienen `fuera` apagan su llama o devuelven su estela sin llegar a golpear; quedan solo las `corta` (llamarada, fénix, cadena), que son visuales y terminan solas. */
function limpiarPelea() { for (let i = FTICK.length - 1; i >= 0; i--) { const o = FTICK[i]; if (o.corta) continue; FTICK.splice(i, 1); if (o.fuera) o.fuera(); } for (const o of EN_VUELO) if (!o.libre) { o.fin = null; o.t = o.d; } for (const m of [...PELEA]) sc.remove(m); VFX.actualizar(12); }
function limpiarCaidas() { CAIDAS.splice(0).forEach(o => sc.remove(o.g)); caidaT = 5; centralT = 14; MARCAS_D.length = 0; SEMILLAS.length = 0; ARDEN.length = 0; TRAMPAS.length = 0; ZONAS.splice(0).forEach(Z => Z.fl.forEach(f => f.kill(.3))); INVOC.splice(0).forEach(o => sc.remove(o.g)); }
function pintarMarca() { const M = JUEGO.marca || { yo: 0, el: 0 }, b = $('marca'); if (!b) return;
  const p = (n, cl) => [0, 1].map(i => `<i class="${i < n ? 'on ' + cl : ''}"></i>`).join('');
  b.innerHTML = `<span class="yo">${p(M.yo, 'yo')}</span><b>Ronda ${JUEGO.ronda || 1}</b><span class="el">${p(M.el, 'el')}</span>`; }
/* ---------- carga y elección de campeón ---------- */
const GL = new GLTFLoader(); GL.setMeshoptDecoder(MeshoptDecoder);
/* =====================================================================
   g145 · ARENA NUEVA con piezas CC0 de KayKit (Kay Lousberg): Dungeon Remastered (piso de piedra,
   columnas, ruinas, antorchas, estandartes, cofres) y Medieval Hexagon (rocas, colinas con árboles, montañas).
   escenario/arena_kit.glb = 37 piezas en un solo archivo (2 texturas de paleta, ~340 KB).
   Lo quieto se funde por material (pocos dibujos por cuadro). Las antorchas brillan con sprites y llamitas.
   ===================================================================== */
const KIT = {}; const ANTORCHAS = [];
function aFloat(g) {   /* el kit viene cuantizado (meshopt): se pasa a Float32 para poder fundir */
  const s = g.index ? g.toNonIndexed() : g.clone(), o = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) { const a = s.attributes[k]; if (!a) { if (k === 'uv') o.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.attributes.position.count * 2), 2)); continue; }
    const n = a.count, it = a.itemSize, f = new Float32Array(n * it); for (let i = 0; i < n; i++) { f[i * it] = a.getX(i); if (it > 1) f[i * it + 1] = a.getY(i); if (it > 2) f[i * it + 2] = a.getZ(i); } o.setAttribute(k, new THREE.BufferAttribute(f, it)); }
  return o;
}
async function armarArena() {
  if (ESC_VIEJO) return;
  const G = await GL.loadAsync('escenario/arena_kit.glb?v=g146'); G.scene.updateMatrixWorld(true);
  for (const n of G.scene.children) KIT[n.name] = n;
  { let m0 = null; KIT.rock_single_A && KIT.rock_single_A.traverse(m => { if (!m0 && m.isMesh) m0 = m; }); if (m0) VFX.ponerEscombro(m0.geometry, m0.material); }
  { let m1 = null, mejor = 0; for (const k of ['rock_single_A', 'rock_single_B', 'rock_single_C', 'rock_single_D', 'rock_single_E']) KIT[k] && KIT[k].traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, q = (b.max.y - b.min.y) / Math.max(.01, b.max.x - b.min.x, b.max.z - b.min.z); if (q > mejor) { mejor = q; m1 = m; } }); if (m1) pinchosIni(m1.geometry, m1.material); }
  fuegoIni(); GL.loadAsync('escenario/botin.glb?v=g162').then(g => { g.scene.traverse(n => { if (n.name === 'Cage_Small' && !BOTIN_KIT.jaula) BOTIN_KIT.jaula = n; if (n.name === 'Crate_Metal' && !BOTIN_KIT.caja) BOTIN_KIT.caja = n; }); for (const k in BOTIN_KIT) { BOTIN_KIT[k] = BOTIN_KIT[k].clone(true); BOTIN_KIT[k].position.set(0, 0, 0); } }).catch(() => {}); GL.loadAsync('escenario/cuerpos.glb?v=g162').then(g => VFX.ponerCuerpos(g)).catch(() => {});   /* la roca más alta y fina del kit */   /* g155 · púas de roca del Tanque */   /* g152 · escombros = rocas del kit */
  const grupos = new Map(), sombra = new Set();
  const pon = (nom, x, z, o = {}) => { const src = KIT[nom]; if (!src) return; const m4 = new THREE.Matrix4().compose(V3(x, o.y || 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.ry || 0, 0)), V3(o.s || 1, (o.s || 1) * (o.sy || 1), o.s || 1));
    src.updateMatrixWorld(true); src.traverse(m => { if (!m.isMesh) return; const key = m.material.uuid + (o.sombra ? 's' : 'n'); if (!grupos.has(key)) grupos.set(key, { mat: m.material, gs: [], s: !!o.sombra });
      const g = aFloat(m.geometry); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(m4, m.matrixWorld)); grupos.get(key).gs.push(g); }); };
  /* piso de baldosas de piedra (3 m) hasta el borde de la arena */
  const T = 3, S = .75; for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) { const x = gx * T, z = gz * T, d = Math.hypot(x, z); if (d > ARENA + 2.2) continue;
    const borde = d > ARENA - 1.2, r = Math.random(); pon(borde && r < .45 ? 'floor_tile_large_rocks' : 'floor_tile_large', x, z, { s: S, ry: Math.floor(rnd(0, 4)) * Math.PI / 2, y: borde && r < .45 ? .02 : .04 }); }   /* g151 · ya no se hunden bajo el pasto en la arena grande */
  pisoContraste();   /* g163 · losas más oscuras y con relieve */
  /* anillo de ruinas: columnas, muros rotos, escombros, rocas y antorchas */
  const NR = 18; for (let i = 0; i < NR; i++) { const a = i / NR * 6.283 + .11, R0 = ARENA + 2.1, x = Math.cos(a) * R0, z = Math.sin(a) * R0, ry = -a + Math.PI / 2;
    if (i % 2 === 0) { pon(i % 4 === 0 ? 'pillar_decorated' : 'pillar', x, z, { s: .62, ry, sombra: 1 });
      if (i % 4 === 0) pon(i % 8 === 0 ? 'banner_patternA_red' : 'banner_patternA_blue', x - Math.cos(a) * .55, z - Math.sin(a) * .55, { s: .6, ry, y: .2 });
      else { pon('torch_lit', x - Math.cos(a) * .7, z - Math.sin(a) * .7, { s: .9, ry, y: 1.4 }); ANTORCHAS.push(V3(x - Math.cos(a) * .7, 2.2, z - Math.sin(a) * .7)); } }
    else { const k = [ 'rubble_half', 'wall_broken', 'rubble_large', 'barrier_column', 'rubble_half', 'wall_broken', 'rubble_large' ][(i >> 1) % 7]; pon(k, x * 1.06, z * 1.06, { s: k === 'rubble_large' ? .42 : .55, ry, sombra: 1 }); }
    pon(['rock_single_E', 'rock_single_C', 'rock_single_D'][i % 3], Math.cos(a + .22) * (R0 + .4), Math.sin(a + .22) * (R0 + .4), { s: 5.5, ry: rnd(0, 6.28), sombra: 1 }); }
  /* adornos sueltos cerca del borde */
  pon('barrel_large', -12.4, 7.6, { s: .5, sombra: 1 }); pon('box_stacked', 13, -6.4, { s: .4, ry: .6, sombra: 1 }); pon('sword_shield_broken', -14, -3.2, { s: .7, ry: 1.2, y: .5 }); pon('barrel_large', 7.4, 12.6, { s: .45, sombra: 1 });
  /* las 2 rocas de adentro (tapan balas): rocas grandes del kit donde están sus choques */
  for (const r of ROCAS) { pon(Math.abs(r.x) > 8 ? 'pillar_decorated' : 'pillar', r.x, r.z, { s: 1.05, ry: rnd(0, 6.28), sombra: 1 }); pon('rubble_half', r.x + .35, r.z + .45, { s: .3, ry: rnd(0, 6.28), sombra: 1 }); if (false) pon('rock_single_C', r.x + r.r * .25, r.z - r.r * .2, { s: r.r * 3.4, sy: 1.3, ry: rnd(0, 6.28), y: r.r * .45, sombra: 1 }); }
  /* afuera: colinas con árboles, árboles sueltos y montañas al fondo */
  const AF = ['trees_A_large', 'trees_B_large', 'trees_A_medium', 'trees_B_medium'];
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd(-.08, .08), d = rnd(ARENA + 6, ARENA + 12); pon(AF[i % AF.length], Math.cos(a) * d, Math.sin(a) * d, { s: rnd(4.2, 5.4), ry: rnd(0, 6.28), sombra: d < 19 ? 1 : 0 }); }
  for (let i = 0; i < 18; i++) { const a = rnd(0, 6.283), d = rnd(ARENA + 3.6, ARENA + 5.2); pon(i % 2 ? 'tree_single_A' : 'tree_single_B', Math.cos(a) * d, Math.sin(a) * d, { s: rnd(3.4, 4.4), ry: rnd(0, 6.28), sombra: 1 }); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2, d = rnd(ARENA + 14, ARENA + 20); pon(AF[i % 4], Math.cos(a) * d, Math.sin(a) * d, { s: rnd(6.5, 8), ry: rnd(0, 6.28) }); }
  /* borde: cordón de piedras alrededor de la arena */
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, d = ARENA + .75; pon(['rock_single_A', 'rock_single_B', 'rock_single_D'][i % 3], Math.cos(a) * d, Math.sin(a) * d, { s: rnd(3.2, 4.2), ry: rnd(0, 6.28), y: .02 }); }
  for (const [, G0] of grupos) { const g = mergeGeometries(G0.gs); if (!g) continue; g.computeBoundingSphere(); const m = new THREE.Mesh(g, G0.mat); m.castShadow = G0.s; m.receiveShadow = true; sc.add(m); }
  /* antorchas: brillo y llamitas */
  for (const p of ANTORCHAS) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(0xff9a3c).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(1.6); s.position.copy(p); sc.add(s); p.s = s; }
  /* tierra con musgo por fuera del cordón: tapa las puntas cuadradas de las baldosas */
  { const an = new THREE.Mesh(new THREE.RingGeometry(ARENA + .55, ARENA + 7, 96, 1), new THREE.MeshStandardMaterial({ color: 0x3b5228, roughness: 1 })); an.rotation.x = -Math.PI / 2; an.position.y = .13; an.receiveShadow = true; sc.add(an); }
  /* runa dorada sobre el piso */
  const ru = new THREE.Mesh(new THREE.CircleGeometry(ARENA * .5, 64), new THREE.MeshBasicMaterial({ map: RUNA, color: new THREE.Color(.5, .38, .2), opacity: .38, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); ru.rotation.x = -Math.PI / 2; ru.position.y = .1; ru.renderOrder = 1; sc.add(ru); JUEGO.runa = ru;
  if (R.compile) R.compile(sc, cam);
}
const RUNA = lienzo(1024, 1024, (g, W) => { const c = W / 2; g.clearRect(0, 0, W, W); g.strokeStyle = 'rgba(255,214,120,.85)'; g.shadowColor = 'rgba(255,190,80,.9)'; g.shadowBlur = 18; g.lineCap = 'round';
  for (const [r, w] of [[.97, 10], [.9, 4], [.55, 5], [.2, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(c, c, c * r, 0, 6.283); g.stroke(); }
  g.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.save(); g.translate(c, c); g.rotate(a); g.beginPath(); g.moveTo(0, -c * .88); g.quadraticCurveTo(c * .26, -c * .5, 0, -c * .14); g.quadraticCurveTo(-c * .26, -c * .5, 0, -c * .88); g.stroke(); g.restore(); }
  g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(c + Math.cos(a) * c * .9, c + Math.sin(a) * c * .9); g.lineTo(c + Math.cos(a) * c * .97, c + Math.sin(a) * c * .97); g.stroke(); } });
armarArena().catch(e => console.warn('arena', e));
const CACHE = {};
function cargar(k, al) { if (CACHE[k]) return CACHE[k]; const d = DEF[k];
  return CACHE[k] = Promise.all([new Promise((ok, no) => GL.load(d.glb, ok, e => { if (e.total) al(k, e.loaded / e.total * .7); }, no)), fetch(d.an).then(r => r.json())]).then(x => { al(k, 1); return x; }); }
const PRG = {}; function avance(k, v) { PRG[k] = v; const ks = Object.keys(PRG), p = ks.reduce((a, b) => a + PRG[b], 0) / Math.max(1, ks.length) * 100; $('barra').style.width = p + '%'; const b = $('bIni'); if (b.disabled && b.textContent.startsWith('Cargando')) b.textContent = 'Cargando… ' + Math.floor(p) + ' %'; }
function pintarElegir() {
  const box = $('elige'); box.innerHTML = Object.entries(DEF).map(([k, d]) => `<button type="button" class="ch${k === JUEGO.elige ? ' on' : ''}${d.pronto ? ' pr' : ''}" data-k="${k}" style="--cc:#${d.c.toString(16).padStart(6, '0')}" ${d.pronto ? 'disabled' : ''}>
    <img src="../img/campeones/r_${k}.webp?v=g108" alt=""><b>${d.n}</b><small>${d.pronto ? 'Pronto' : d.rol}</small></button>`).join('');
  /* g154 · FICHA PREMIUM: retrato grande y cada habilidad en su fila (ícono, tecla, recarga, qué hace) + combos de la clase */
  const d = DEF[JUEGO.elige], K = KITS[d.kit]; { const HB = HABS[d.kit] || [], P = PAS[d.kit], I = IDEN[d.kit], tk = ['Q', 'E', 'R', 'F'], cc = '#' + d.c.toString(16).padStart(6, '0');
    const fila = (ic, tec, n, desc, cd, cls = '') => `<li class="hb ${cls}"><span class="hi">${svg(ic)}</span><span class="ht"><b>${n}</b>${cd ? `<em>${String(cd).replace('.', ',')} s</em>` : ''}<small>${desc}</small></span><kbd>${tec}</kbd></li>`;
    const bas = K.cerca ? 'Combo de golpes cuerpo a cuerpo hacia donde apuntas.' : `${K.mun || 3} disparos que se recargan solos, hacia donde apuntas.`;
    $('eligeD').innerHTML = `<div class="fic" style="--cc:${cc}"><div class="fcab"><img src="../img/campeones/r_${JUEGO.elige}.webp?v=g108" alt=""><div><p class="frol">${d.rol}</p><h2>${d.n}</h2><p class="fdes">${d.d}</p><p class="fnum"><span>Vida <b>${d.hp}</b></span><span>Velocidad <b>${String(d.vel).replace('.', ',')}</b></span></p></div></div>
      <ul class="hbs">${fila(ICO_A[d.kit] || 'mira', PC ? 'Clic' : 'Toca', 'Ataque básico', bas)}${HB.map((h, i) => fila(ICO_H[h.n] || 'estrella', PC ? tk[i] : '', h.n, h.d + castTxt(h.n), h.cd, h.remate ? 'rem' : '')).join('')}${SEG[d.kit] ? fila('dash', PC ? 'Clic D' : '', SEG[d.kit].n + ' · 2.º clic', SEG[d.kit].d, SEG[d.kit].cd) : fila('guardia', PC ? 'Clic D' : '', 'Guardia y reflejo · 2.º clic', 'Te cubres de frente: aguantas el 75 % y devuelves balas y la mitad de las habilidades que bloqueas.', 0)}
      ${I ? fila('rayo', PC ? 'Z' : '', I.n + ' · Identidad', I.d, '', 'iden') : ''}${fila(ICO_U[d.kit] || 'estrella', PC ? 'V' : '', ULT[d.kit] + ' · Ulti', ({ tanque: 'Un tajo de fuego corre por el piso hasta donde apuntas: 34, levanta y deja un cráter de lava que quema 10 s. ' }[d.kit] || '') + 'Se carga peleando. Contra una rival controlada pega ×1,6.', '', 'ult')}${fila(ESTRELLA_I[d.kit] || 'estrella', PC ? 'V' : '', ESTRELLA_N[d.kit] + ' · Poder estelar', ESTRELLA_D[d.kit] + ' Se gana encadenando 4 controles o remates, cada uno a menos de 4,5 s del anterior.', '', 'est')}${P ? fila('estrella', '', P.n + ' · Pasiva', P.d, '', 'pas') : ''}</ul>
      <div class="cmbs"><p>Combos</p><span class="est">✦ Cadena de 4 → ${ESTRELLA_N[d.kit]}</span>${(COMBOS[d.kit] || []).map(c => `<span>${c}</span>`).join('')}</div></div>`; }
  box.querySelectorAll('.ch').forEach(b => b.onclick = () => { JUEGO.elige = b.dataset.k; pintarElegir(); });
  { const c = $('ctlAyuda'); if (c) c.innerHTML = PC ? '<kbd>W A S D</kbd> mover · <kbd>Clic</kbd> básico · <kbd>Q E R F</kbd> habilidades · <kbd>Z</kbd> identidad · <kbd>V</kbd> ulti · <kbd>Espacio</kbd> dash · <kbd>Clic der.</kbd> guardia' : 'Joystick para moverte · toca un botón y apunta sola · arrástralo para apuntar tú · vuelve al centro para cancelar'; }
  const S = stats(); $('eligeS').innerHTML = S.g || S.p ? `🏆 ${S.g || 0} victorias · racha ${S.racha || 0} · mejor ${S.mejor || 0}` : '';
  document.querySelectorAll('#qc button').forEach(b => { b.classList.toggle('on', b.dataset.v === QC.v); b.onclick = () => { QC.v = b.dataset.v; try { localStorage.setItem('nw:duelo:qc', QC.v); } catch (e) {} pintarElegir(); }; });
  document.querySelectorAll('#dif button').forEach(b => { b.classList.toggle('on', b.dataset.v === DIF.v); b.onclick = () => { DIF.v = b.dataset.v; try { localStorage.setItem('nw:duelo:dif', DIF.v); } catch (e) {} pintarElegir(); }; });
}
pintarElegir();
async function empezar() {
  const b = $('bIni'); b.disabled = true; b.textContent = 'Cargando… 0 %'; for (const k in PRG) delete PRG[k];
  const libres = Object.keys(DEF).filter(k => k !== JUEGO.elige && !DEF[k].pronto), rq = (/[?&]rival=(\w+)/.exec(location.search) || [])[1], rk = rq && DEF[rq] && !DEF[rq].pronto ? rq : libres[Math.floor(Math.random() * libres.length)];   /* ?rival= para pruebas */
  try {
    const [[g1, j1], [g2, j2]] = await Promise.all([cargar(JUEGO.elige, avance), cargar(rk, avance)]);
    const viejas = [JUEGO.yo, JUEGO.el].filter(Boolean); for (const f of viejas) f.quitar();
    /* cada luchador necesita su propia copia del modelo (si las dos son la misma clase) */
    const copia = g => ({ scene: g.scene.parent ? cloneSk(g.scene) : g.scene });
    JUEGO.yo = new Luchador(DEF[JUEGO.elige], copia(g1), j1, true); JUEGO.el = new Luchador(DEF[rk], copia(g2), j2, false);
    precalentar(); for (const f of viejas) f.liberar(f.def !== JUEGO.yo.def && f.def !== JUEGO.el.def); window.__duelo = JUEGO; JUEGO.scrP = (x, z) => { const v = V3(x, 0, z).project(cam), rc = cv.getBoundingClientRect(); return [rc.left + (v.x + 1) / 2 * W.w, rc.top + (1 - v.y) / 2 * W.h]; }; JUEGO.dbg = { congelar, HABS, usarIden, rueda, CAST, DIRA, ORBES, SEG, usarSeg, SEMILLAS, get PR() { return R.getPixelRatio(); }, MSAA, CAIDAS, get centralT() { return centralT; }, MARCAS_D, espadon, zonaLava, fuegoEstalla, ZONAS, get FUEGO() { return FUEGO; }, pincho, PIND, pinInfo: () => PIN ? { n: PIN.count, vis: PIN.visible, enEscena: !!PIN.parent, m: Array.from(PIN.instanceMatrix.array.slice(0, 16)).map(v => +v.toFixed(2)) } : null, usarEstrella, eslabon, sc, piso, RATON, ORBES, MOTOR, vista, aturdir, INVOC, ROCAS, CELDA, VFX, V3, usarHab, KITS, CAIDAS, nuevaCaida, atk: (y, r) => KITS[y.def.kit].atk(y, r), darCarta, usarCarta, CLIMA, jaula, caja, BOTIN, CARTAS, R, NUBE }; JUEGO.scr = f => { const v = f.pecho().project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }; b.disabled = false; b.textContent = '¡Pelear!'; arrancar();
  } catch (e) { falla('No se pudieron bajar los modelos: ' + (e && e.message || e)); console.error(e); }
}
$('bIni').disabled = false; $('bIni').textContent = '¡Pelear!';
$('bIni').onclick = empezar; $('bOtra').onclick = () => arrancar(); $('bOtra2') && ($('bOtra2').onclick = () => arrancar()); $('bCambia').onclick = () => { pintarElegir(); $('fin').hidden = true; $('hud').hidden = true; $('ini').hidden = false; JUEGO.on = false; };
$('bSalir').onclick = () => { location.href = '../index.html?arenas'; };

/* ---------- bucle ---------- */
const MED = { t: 0, n: 0 };
function sinSombras() { if (!R.shadowMap.enabled) return; R.shadowMap.enabled = false; sc.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
/* g165 · la calidad adaptativa baja UN nivel de la tabla en vivo. Cambia lo que se puede sin rearmar nada (fuego, bloom, sombras, píxeles,
   enjambre); piscinas y MSAA quedan como nacieron. No se guarda: la próxima visita arranca del nivel elegido. */
function bajarNivel() { const n = MENOS[Q.nivel]; if (!n) return false; Q = fila(n, TOQUE); VFX.calidad(Q);
  if (!Q.fuego) FUEGO = null;   /* las llamas vivas se apagan solas por su referencia; lo nuevo cae a las partículas de siempre */
  if (!Q.bloom) BLOOM_ON = false; else if (BLOOM) { BLOOM_PICO = 0; BLOOM.strength = BLOOM_BASE = Q.bloom; }
  if (!Q.sombra) sinSombras(); else if (sol.shadow.mapSize.x > Q.sombra) { sol.shadow.mapSize.set(Q.sombra, Q.sombra); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }
  PR0 = Math.min(PR0, Q.pr); PR_MIN = Q.prMin; PR = Math.min(PR, PR0); R.setPixelRatio(PR); tam(); return true; }
window.__calidad = { CALIDAD, leer: () => ({ nivel: Q.nivel, elegida: ELEGIDA.nivel, por: ELEGIDA.por, LIV, PR0, PR: R.getPixelRatio(), PR_MIN, MSAA, sombras: R.shadowMap.enabled ? sol.shadow.mapSize.x : 0, bloom: BLOOM_ON && BLOOM ? BLOOM.strength : 0, fuego: !!FUEGO, part: Q.part, sub: Q.sub }) };   /* pruebas */
function aviso(t) { if (document.querySelector('.aviso')) return; const d = document.createElement('div'); d.className = 'aviso'; d.title = t; d.innerHTML = '<span>⚠ Activa la aceleración por hardware de Chrome para jugar fluido</span><button type="button" aria-label="Cerrar aviso">✕</button>'; d.querySelector('button').onclick = () => d.remove(); $('app').appendChild(d); setTimeout(() => d.remove(), 15000); }   /* g149 · píldora compacta */
const reloj = new THREE.Clock(); let T = 0; const foco = V3(0, 0, 0), camPos = V3(0, 14, 16);
const BUF = { esq: 0, sup: 0, h0: 0, h1: 0, h2: 0, atk: 0 };
function cuadro() {
  requestAnimationFrame(cuadro);
  const d0 = reloj.getDelta(); if (JUEGO.pausa) return; paso(d0);
}
/* g143 · pruebas: JUEGO.pausa = true congela el bucle y JUEGO.avanza(n, dt) da n pasos exactos (cuadros repetibles) */
JUEGO.avanza = (n = 1, d = 1 / 60) => { for (let i = 0; i < n; i++) paso(d); };
function paso(dReal) {
  let dt = Math.min(dReal, 1 / 20); DREAL = dt; if (JUEGO.lento && JUEGO.lento.t > 0) { JUEGO.lento.t -= dt; dt *= JUEGO.lento.k; } JUEGO.zoomP = 1 + ((JUEGO.zoomP || 1) - 1) * Math.max(0, 1 - dt * 2.2); T += dt; luciernagas(T);
  for (const p of ANTORCHAS) if (p.s) { p.s.scale.setScalar(1.35 + Math.random() * .45); if (Math.random() < dt * 12) particula({ p: p.clone().add(V3(rnd(-.08, .08), 0, rnd(-.08, .08))), v: V3(0, rnd(1, 1.8), 0), c: Math.random() < .5 ? 0xff8a2a : 0xffc04a, s0: rnd(.35, .5), s1: 0, d: .45 }); }
  /* calidad automática: si va lento baja la resolución y, si sigue (o va muy lento), un nivel de CALIDAD */
  if (MED.on !== JUEGO.on) { MED.on = JUEGO.on; MED.malas = 0; MED.vent = Math.min(MED.vent || 0, 1); MED.t = MED.n = 0; }   /* g165 · al empezar la pelea, 3 s de gracia: los tirones de la carga no bajan el nivel */
  MED.t += dReal; MED.n++; if (MED.t > 1.5 && !FIJO) { const fps = MED.n / MED.t; MED.t = 0; MED.n = 0;
    MED.vent = (MED.vent || 0) + 1; const ar = MED.vent <= 3;   /* g159 · los primeros 4,5 s (compilar sombreadores, cargar) no cuentan */
    if (fps >= 38 || ar || !JUEGO.on) MED.malas = 0; else MED.malas = (MED.malas || 0) + (fps < 25 ? 2 : 1);
    if (ar) {} else if (MED.malas >= 2 && bajarNivel()) { MED.malas = 0; MED.lento = 0; MED.vent = 2; } else if (fps < 40 && PR > PR_MIN + .01) { PR = Math.max(PR_MIN, PR * .85); R.setPixelRatio(PR); tam(); MED.lento = 0; }
    else if (fps < 30) { MED.lento = (MED.lento || 0) + 1; if (MED.lento >= 2 && R.shadowMap.enabled) sinSombras(); else if (MED.lento >= 3 && PR > .7) { PR = Math.max(.7, PR * .85); R.setPixelRatio(PR); tam(); } }
    else if (fps > 56 && PR < PR0 - .01) { MED.rapido = (MED.rapido || 0) + 1; if (MED.rapido >= 2) { MED.rapido = 0; PR = Math.min(PR0, PR * 1.12); R.setPixelRatio(PR); tam(); } }   /* si se recupera, vuelve a subir la nitidez */
    if (fps < 20 && SOFT && !MED.aviso && JUEGO.on) { MED.aviso = 1; aviso('Chrome está dibujando sin la placa de video. Para que vaya fluido: Configuración › Sistema › activa «Usar aceleración de gráficos cuando esté disponible» y reinicia Chrome.'); } }
  if (freno > 0) { freno -= dt; dt *= .06; }
  if (JUEGO.ko && JUEGO.ko.t > 0) { JUEGO.ko.t -= dReal; dt *= JUEGO.ko.t > .5 ? .28 : .28 + (.5 - JUEGO.ko.t) * 1.44; }
  const { yo, el } = JUEGO;
  if (yo && el) {
    if (JUEGO.on && !JUEGO.fin) {
      const K = KITS[yo.def.kit];
      yo.quiere = leerMov();
      /* g141 · búfer: si apretás un poco antes de que termine el golpe, la acción sale igual apenas se puede (como en Brawl y LoL) */
      for (const k of ['esq', 'sup', 'h0', 'h1', 'h2', 'atk']) if (IN[k]) BUF[k] = .16;   /* g150 · búfer de entrada de 160 ms para todo */
      const prueba = (k, fn) => { if (BUF[k] <= 0) return; const a0 = yo.acc, c0 = yo.cds.esq, s0 = yo.sup, m0 = yo.mun; fn(); if (yo.acc !== a0 || yo.cds.esq > c0 || yo.sup < s0 || yo.mun < m0) BUF[k] = 0; else BUF[k] -= dt; };
      prueba('esq', () => K.esq(yo, el, yo.quiere && yo.quiere.lengthSq() > .02 ? yo.quiere : (haciaRaton(yo) || yo.quiere)));   /* g153 · dash: hacia donde caminas; quieta, hacia el puntero */ prueba('sup', () => K.sup(yo, el)); for (const i of [0, 1, 2]) if (BUF['h' + i] > 0) { if (usarHab(yo, el, i)) BUF['h' + i] = 0; else BUF['h' + i] -= dt; }
      if (BUF.atk > 0) prueba('atk', () => usarAtk(yo, el)); else if (IN.atkH) usarAtk(yo, el); if (IN.carta >= 0) { if (usarCarta(yo, el, IN.carta) || (IN.cartaT -= dt) <= 0) IN.carta = -1; }
      yo.bloq = !!(TEC.ShiftLeft || TEC.ShiftRight || IN.bloqH || IN.bloqR);
      if (PEND) { if (PEND.prueba()) PEND = null; else if ((PEND.t -= dt) <= 0) PEND = null; }
      bot(el, yo, dt);
    } else { yo.quiere = null; el.quiere = null; }
    IN.atk = IN.hab = IN.sup = IN.esq = IN.h0 = IN.h1 = IN.h2 = 0;
    yo.actualizar(dt, el); el.actualizar(dt, yo); celdas(dt); invocaciones(dt); ardientes(dt); reticula(dt); pinchos(dt); zonas(dt); trampas(dt); marcasD(dt); semillas(dt); orbes(dt, [yo, el]); bombas(dt, [yo, el]); if (JUEGO.on && !JUEGO.fin && !(JUEGO.prep > 0)) { objetos(dt, [yo, el]); caidas(dt, [yo, el]); botin(dt, [yo, el]); clima(dt); } avisos(dt); grietas(dt); marcas(dt); fuegos(dt, [yo, el]); tornados(dt); refrescaCartas(); ondasTick(dReal || dt); { const b = JUEGO.bSeg || (JUEGO.bSeg = $('bBloq')), S = JUEGO.yo && SEG[JUEGO.yo.def.kit]; if (b && S) { const c = b.querySelector('.cd'); if (c) c.style.setProperty('--c', Math.round(100 * (JUEGO.yo.segCd || 0) / S.cd)); } }
    { const bt = $('bAtk'), mx = KITS[yo.def.kit].mun || 3; bt.style.setProperty('--m', ((yo.mun + (yo.mun < mx ? yo.munT / (KITS[yo.def.kit].rec || 1) : 0)) / mx * 100)); bt.classList.toggle('vacio', yo.mun < 1); }
    yo.hud(); el.hud(); pintarApunte(); if (JUEGO.cmbT > 0) { JUEGO.cmbT -= dt; if (JUEGO.cmbT <= 0) { JUEGO.cmb = 0; $('combo').className = 'combo'; } }
    /* botones: enfriamientos y súper */
    { const bi = $('bIden'); if (bi) { const lista = (yo.iden || 0) >= 100 && !(yo.idenT > 0), act = yo.idenT > 0; bi.style.setProperty('--p', act ? (yo.idenT / IDEN[yo.def.kit].dur * 100) : (yo.iden || 0)); bi.classList.toggle('listo', lista); bi.classList.toggle('act', act); const s = bi.querySelector('small'); const tx = act ? 'ACTIVA' : lista ? 'LISTA' : Math.floor(yo.iden || 0) + '%'; if (s.textContent !== tx) s.textContent = tx; } }
    { const HB = HABS[yo.def.kit]; ['bSkill', 'bH1', 'bH2', 'bH3'].forEach((id, i) => { const b = $(id); if (b && HB[i]) { const v = (yo.cds['h' + i] || 0) / HB[i].cd; b.querySelector('.cd').style.setProperty('--c', v * 100); b.classList.toggle('esp', v > 0); const nn = b.querySelector('.n'); if (nn) { const t = v > 0 ? String(Math.ceil(yo.cds['h' + i] || 0)) : ''; if (nn.textContent !== t) nn.textContent = t; } } }); } $('bDodge').querySelector('.cd').style.setProperty('--c', Math.min(1, yo.cds.esq / 1.1) * 100);
    const bs = $('bSuper'); bs.style.setProperty('--p', Math.floor(yo.sup)); bs.classList.toggle('listo', yo.sup >= 100); bs.classList.toggle('estelar', yo.estelar > 0);
    { const ca = $('cadena'), n = yo.estelar > 0 ? CADENA.max : (yo.cadena || 0), key = n + '|' + (yo.estelar > 0 ? Math.ceil(yo.estelar) : 0);   /* g155 · medidor de cadena */
      if (ca && ca._k !== key) { ca._k = key; ca.classList.toggle('on', n > 0); ca.classList.toggle('lista', yo.estelar > 0); ca.querySelectorAll('i').forEach((s, i) => s.classList.toggle('on', i < n));
        ca.querySelector('b').textContent = yo.estelar > 0 ? `✦ ESTELAR ${PC ? '· V' : ''} · ${Math.ceil(yo.estelar)} s` : 'CADENA'; }
      if (ca && n > 0 && !(yo.estelar > 0)) ca.style.setProperty('--t', Math.max(0, yo.cadenaT / CADENA.ventana)); }
    /* cámara estilo Brawl: sigue a tu luchador y se corre un poco hacia la rival */
    /* encuadre: si la rival se aleja, la cámara se abre para verlas a las dos (sin pasarse) */
    const sep = el.st === 'muerto' ? 0 : Math.hypot(el.pos.x - yo.pos.x, el.pos.z - yo.pos.z), zoom = clamp(1 + sep * .045, 1.12, 1.6) * (JUEGO.zoom || 1) * (JUEGO.zoomP || 1);
    const hacia = el.st === 'muerto' ? V3() : el.pos.clone().sub(yo.pos).multiplyScalar(.3); if (hacia.length() > 2.6) hacia.setLength(2.6); const ko = JUEGO.ko && JUEGO.ko.t > 0 ? JUEGO.ko.f : null, mid = ko ? ko.pos.clone().lerp(ko === yo ? el.pos : yo.pos, .35) : yo.pos.clone().add(hacia); foco.lerp(mid, 1 - Math.exp(-dReal * (ko ? 4 : 6) * (ko ? 1 : dt / Math.max(dReal, 1e-4))));   /* tu luchador siempre cerca del centro */
    JUEGO.zs = (JUEGO.zs || zoom) + (zoom - (JUEGO.zs || zoom)) * (1 - Math.exp(-dt * 1.6));   /* g140 · el encuadre se abre y se cierra despacio, sin tirones */
    const vert = cam.aspect < 1, off = (vert ? V3(0, 13, 9.4) : V3(0, 9.6, 8.6)).multiplyScalar(ko ? .72 : JUEGO.zs);
    camPos.lerp(foco.clone().add(off), 1 - Math.exp(-(ko ? dReal * 3 : dt * 6)));
  }
  efectos(dt);
  temblor = Math.max(0, temblor - dt * 2.2); const s = temblor * temblor * .5;
  TV.multiplyScalar(Math.pow(.0005, dReal)); cam.position.copy(camPos).add(V3(rnd(-s, s), rnd(-s, s), rnd(-s, s))).add(TV); cam.lookAt(foco.x, foco.y + .9, foco.z);
  sol.position.set(foco.x + 9, 18, foco.z + 10); sol.target.position.copy(foco);
  if (flashT > 0) { flashT -= dt; R.toneMappingExposure = EXPO + flashT * 8; } else R.toneMappingExposure = EXPO * (1 - .38 * OSC);   /* g183 · la escena baja la luz mientras se arma el espadón */
  if (BLOOM_PICO > 0 && BLOOM) { BLOOM_PICO -= dReal; BLOOM.strength = BLOOM_BASE + Math.max(0, BLOOM.strength - BLOOM_BASE) * Math.pow(.02, dReal); if (BLOOM_PICO <= 0) BLOOM.strength = BLOOM_BASE; }
  VFX.actualizar(dt);
  golpeTick(dt); fuegoTick(dt);
  if (FUEGO && BLOOM_ON) { FUEGO.post.uExposure.value = R.toneMappingExposure; FUEGO.update(dt); FUEGO.render(); }   /* g156 · con fuego real, su dibujado (escena + llamas + humo + brillo) reemplaza al compositor */
  else if (COMP && BLOOM_ON) COMP.render(dt); else R.render(sc, cam);
}
cuadro();
