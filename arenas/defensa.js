'use strict';
/* =====================================================================
   Arenas · g105 · DEFENSA DEL TOCÓN (antes «El Canto de las avispas»)
   Pablo (20/12): «que en la Defensa haya nuevos poderes confunde… parece que cada juego es un progreso de nuevo diferente, eso cansa».
   Ahora es el MISMO luchador de la Copa: vuela tu insecto, lanza solo TUS hechizos (los 6 más raros que tengas), tus atributos cuentan
   y al subir de nivel mejoras esas mismas cosas (un hechizo tuyo, un atributo o un compañero). No hay poderes propios de este modo.
   Cada nivel superado por primera vez suma experiencia y una llave en el Tocón; los jefes de mundo, una caja (js/torneo-datos.js › defensa).
   Canto.abrir(cfg) · Senda.pintar() = el mapa de los 18 niveles. Los jefes son los mismos del «Jefe del día».
   ===================================================================== */
const Canto = (() => {
  const FLIPD = false, cv = $('cv'); let g, W, H, raf = 0, last = 0, on = false, paused = false;
  let S; const P = new Parts(460);
  /* ---------- tu luchador: hechizos, atributos y tipo ---------- */
  /* cómo vuela cada hechizo acá: r = rayo que salta · f = bola que explota · a = onda · h = onda de hielo (los deja lentos) · v = hojas que buscan · c = onda que cura de a poco */
  const COMO = {}; [['r', 'rayo trueno relampago tormenta canon odin sombra fantasma torreta pluma'], ['f', 'fuego brasas meteoros latigo infierno supernova nova solar chasquido bombas caldero hongo agujero vortice martillo roca risa sapo ortigas'], ['a', 'ola oleada rocio niebla burbuja musgo muro esponja espejo prisma atrapadora clones arcoiris estrellas polen'], ['h', 'hielo granizo prision reloj siesta cristal telarana'], ['c', 'abrazo hada sagrado']].forEach(x => x[1].split(' ').forEach(k => COMO[k] = x[0]));
  const como = k => COMO[k] || 'v';
  const TIPOD = { guardiana: 'Su caparazón frena un golpe cada 8 s.', maga: 'Sus hechizos pegan un 15 % más.', agil: 'Se mueve más rápido y esquiva más.', fuerte: 'Todos sus golpes pegan un 15 % más.', sanadora: 'Recupera un corazón cada 40 avispas.', domadora: 'Un compañero vuela con ella desde el principio.' };
  function miLuch() {
    const t = window.TZEST || {}, f = t.ficha || { fu: 3, ag: 3, ra: 3, vi: 3 }, ty = t.ty || '', L = (t.hs || ['rayo', 'viento', 'fuego']).filter(k => SP[k]).sort((a, b) => SP[b].q - SP[a].q).slice(0, 6);
    if (!L.length) L.push('rayo', 'viento', 'fuego');
    return { ty, f, hs: L, pets: (t.pet || []).slice(0, 3), dm: (1 + clamp((f.fu - 3) * .022, 0, 1.1)) * (ty === 'maga' || ty === 'fuerte' ? 1.15 : 1), beat: .82 * (1 - clamp((f.ra - 3) * .008, 0, .34)), vel: 1 + clamp((f.ag - 3) * .006, 0, .25) + (ty === 'agil' ? .12 : 0), esq: clamp((f.ag - 3) * .005, 0, .18) + (ty === 'agil' ? .06 : 0), hp: 3 + clamp(Math.floor((f.vi - 3) / 8), 0, 4) };
  }
  /* ---------- la Senda: 3 mundos × 6 niveles ---------- */
  const MUNDOS = [
    { n: 'Bosque de faroles', sky: [['#0B1A24', '#123A30', '#18452C'], ['#0D1A2C', '#164038', '#1A4A34'], ['#161A2A', '#2E3A34', '#3A3826']], c: '#FFCB3D' },
    { n: 'Lago de la luna', sky: [['#081A2E', '#123A5A', '#0E3A44'], ['#0A1838', '#1A3A6E', '#123C52'], ['#101436', '#24306E', '#143A5A']], c: '#6CCBFF' },
    { n: 'Tormenta de estrellas', sky: [['#1E0A1E', '#3A1440', '#2A1A3A'], ['#240A18', '#4A1438', '#30183A'], ['#2A0A10', '#561830', '#3A1430']], c: '#FF85B4' }
  ];
  const JEFES = { reina: 'la Reina Avispa', escarabajo: 'el Escarabajo Rey', polilla: 'la Mantis Sombra', rey: 'el Gran Sapo del Pantano' }, JIMG = { reina: 'avispa', escarabajo: 'escarabajo', polilla: 'mantis', rey: 'sapo' };
  const JEFE_NIVEL = { 3: ['reina', .6], 6: ['escarabajo', .75], 9: ['polilla', .85], 12: ['reina', 1.3], 15: ['escarabajo', 1.25], 18: ['rey', 1] };
  const aJefe = k => (JEFES[k].startsWith('el ') ? 'al ' + JEFES[k].slice(3) : 'a ' + JEFES[k]);
  const DESBLOQUEO = [['zumbona', 1], ['rapida', 2], ['tanque', 3], ['zigzag', 4], ['escupidora', 5], ['kamikaze', 7], ['enjambre', 8], ['divisora', 10], ['blindada', 11]];
  function nivelCfg(n) {
    const m = Math.floor((n - 1) / 6), j = JEFE_NIVEL[n];
    return { n, m, dur: 55 + n * 5, d: 1 + (n - 1) * .13, hpM: 1 + (n - 1) * .09, spM: 1 + (n - 1) * .025, tipos: DESBLOQUEO.filter(x => x[1] <= n).map(x => x[0]), elite: n >= 5 ? Math.min(.12, .03 + n * .005) : 0, jefe: j ? j[0] : '', jefeM: j ? j[1] : 1 };
  }
  const MODS = [
    { k: 'rapidas', n: 'Avispas apuradas', d: 'Todas vuelan un 35 % más rápido.' },
    { k: 'uno', n: 'Un solo corazón', d: 'Empiezas con 1 corazón (y 3 cambios de mejora).' },
    { k: 'enjambre', n: 'Enjambre', d: 'Salen el doble de avispas, pero más débiles.' },
    { k: 'jefazo', n: 'Jefe sorpresa', d: 'Al final aparece un jefe más fuerte.' },
    { k: 'polen', n: 'Lluvia de polen', d: 'El doble de polen: subes de nivel volando.' }
  ];
  function desafioCfg() {
    const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), lv = 4 + seed % 9, mod = MODS[seed % MODS.length], c = nivelCfg(lv);
    c.des = mod; if (mod.k === 'jefazo') { c.jefe = ['reina', 'polilla', 'escarabajo'][seed % 3]; c.jefeM = 1.2; }
    return c;
  }
  function sinfinCfg() { return { n: 0, m: 0, sinfin: 1, dur: 1e9, d: 1, hpM: 1, spM: 1, tipos: ['zumbona'], elite: .05, jefe: '' }; }

  /* ---------- mejoras: solo cosas que ya conoces (un hechizo tuyo, un atributo, un compañero) ---------- */
  const ATR = { fu: ['Fuerza', '#FF8A5B', 'Todos tus golpes pegan un 18 % más.'], ra: ['Rapidez', '#FFE14D', 'Lanzas tus hechizos un 12 % más seguido.'], ag: ['Agilidad', '#6CCBFF', 'Te mueves más rápido y esquivas más golpes.'], vi: ['Vida', '#5AD594', 'Un corazón más, y recuperas uno.'] };
  function mejoras() {
    const L = []; [...new Set(S.sl)].forEach(k => { const n = S.hn[k] || 1; if (n < 5) L.push({ u: 'h:' + k, w: 3, n: SP[k].n, d: ({ r: 'Salta a una avispa más y pega más fuerte.', f: 'Explota más grande y pega más fuerte.', a: 'La onda llega más lejos y pega más fuerte.', h: 'Llega más lejos y las deja lentas más tiempo.', c: 'Llega más lejos y te cura más seguido.', v: 'Lanza una hoja más y pega más fuerte.' })[como(k)], ic: ico(k), c: RCOL[SP[k].q], t: 'Tu hechizo · nivel ' + (n + 1) + ' de 5' }); });
    Object.keys(ATR).forEach(k => { const n = S.at[k] || 0; if (n < (k === 'vi' ? 3 : 4)) L.push({ u: 'a:' + k, w: 2, n: ATR[k][0], d: ATR[k][2], ic: ICS[k](ATR[k][1]), c: ATR[k][1], t: 'Atributo · solo en esta partida' }); });
    S.yo.pets.forEach(k => { const n = S.pt[k] || 0; if (n < 3) L.push({ u: 'p:' + k, w: 2, n: MASCN(k), d: n ? 'Pega más fuerte y gira más rápido.' : 'Vuela a tu lado y pica a las que se acercan.', ic: `<img src="${PELEA ? PELEA.iconoPet(k) : ''}" alt="">`, c: '#A8E05A', t: 'Tu compañero' + (n ? ' · nivel ' + (n + 1) + ' de 3' : '') }); });
    return L;
  }
  const MASCN = k => (window.MASCNOM && MASCNOM[k]) || 'Tu compañero';

  function nuevo(cfg) {
    const uno = cfg.des && cfg.des.k === 'uno', yo = miLuch(), sl = Array.from({ length: 6 }, (_, i) => yo.hs[i % yo.hs.length]);
    S = { cfg, yo, sl, hn: {}, at: {}, pt: {}, dm: yo.dm, vel: yo.vel, esq: yo.esq, dir: 1, pose: 'vuela', poseT: 0, curaN: 0, t: 0, x: W / 2, y: H * .66, vx: 0, vy: 0, tx: W / 2, ty: H * .66, hp: uno ? 1 : yo.hp, max: uno ? 1 : yo.hp, inv: 0, score: 0, kills: 0, lv: 1, xp: 0, need: 6, beat: yo.beat, beatT: .6, slot: -1,
      magnet: 95, shield: yo.ty === 'guardiana' ? 1 : 0, shieldT: 3, crit: .06, vamp: yo.ty === 'sanadora' ? 1 : 0, vampN: 0, ups: {}, golpes: 0,
      wasps: [], shots: [], bolts: [], rings: [], orbs: [], fogs: [], spit: [], nums: [], zones: [], shake: 0, stop: 0, spawnT: 0, wave: 1, boss: null, done: false, rerolls: uno ? 3 : 1, stars: [], clouds: [], scroll: 70, tutor: 1, jefeT: 120, jefeI: 0 };
    if (yo.ty === 'domadora' && yo.pets[0]) S.pt[yo.pets[0]] = 1;
    if (window.CAMP) CAMP.pide(yo.ty); ['avispon_quieta0', 'avispon_paso0', 'avispon_ataca'].forEach(k => PELEA && PELEA.im(k)); if (cfg.jefe || cfg.sinfin) Object.values(JIMG).forEach(k => ['quieto', 'ataque', 'golpe'].forEach(p => jimg(k + '_' + p)));
    for (let l = 0; l < 3; l++) for (let i = 0; i < 40; i++) S.stars.push({ x: rnd(0, W), y: rnd(0, H), l, r: [.6, 1, 1.6][l], tw: rnd(0, 6) });
    for (let i = 0; i < 4; i++) S.clouds.push({ x: rnd(-60, W), y: rnd(-200, H), r: rnd(90, 160), c: ['#3B2F7A', '#2A4A7A', '#5A2F6A'][i % 3] });
    P.a = []; hud(); pintarSlots();
  }
  /* ---------- entrada: arrastre relativo (el dedo no tapa a la luciérnaga) ---------- */
  let drag = null; const keys = {};
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); if (S && S.tutor) { S.tutor = 0; $('tutor').style.opacity = 0; } });
  cv.addEventListener('pointermove', e => { if (!drag || !S) return; S.tx = clamp(S.tx + (e.clientX - drag.x) * 1.25, 24, W - 24); S.ty = clamp(S.ty + (e.clientY - drag.y) * 1.25, 120, H - 150); drag = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);
  addEventListener('keydown', e => { keys[e.key] = 1; }); addEventListener('keyup', e => { keys[e.key] = 0; });

  /* ---------- avispas ---------- */
  const TIPO = {
    zumbona: { hp: 3, r: 19, sp: 52, c: ['#FFE07A', '#F2A93B'], pts: 120 },
    rapida: { hp: 2, r: 15, sp: 70, c: ['#FFB27A', '#E8643B'], pts: 140 },
    tanque: { hp: 7, r: 26, sp: 38, c: ['#F5D27A', '#B8862B'], pts: 300 },
    zigzag: { hp: 2, r: 13, sp: 80, c: ['#E2FF8A', '#8FC23B'], pts: 130 },
    escupidora: { hp: 4, r: 20, sp: 46, c: ['#D9B8FF', '#8B5AD9'], pts: 220 },
    kamikaze: { hp: 2, r: 16, sp: 60, c: ['#FF9A9A', '#D93B4A'], pts: 180 },
    enjambre: { hp: 1, r: 11, sp: 62, c: ['#FFF0A8', '#E8B83B'], pts: 60 },
    divisora: { hp: 5, r: 22, sp: 44, c: ['#9AF0E0', '#2BA894'], pts: 240 },
    mini: { hp: 1, r: 11, sp: 92, c: ['#B8FFF2', '#3BC2AC'], pts: 50 },
    blindada: { hp: 9, r: 24, sp: 40, c: ['#B8D2FF', '#4A6AB8'], pts: 360, armor: 1 }
  };
  function spawn(type, o) {
    const T = TIPO[type], cf = S.cfg, md = cf.des && cf.des.k, rap = md === 'rapidas' ? 1.35 : 1, debil = md === 'enjambre' ? -1 : 0;
    const el = !(o && o.noElite) && Math.random() < cf.elite;
    const hp = Math.max(1, Math.round((T.hp + debil) * cf.hpM * (el ? 3 : 1)));
    const w = { type, x: o && o.x != null ? o.x : rnd(30, W - 30), y: o && o.y != null ? o.y : -40, vx: 0, vy: 0, hp, max: hp, r: T.r * (el ? 1.25 : 1), ph: rnd(0, 6), flash: 0, slow: 0, dash: type === 'rapida' ? rnd(1.2, 2.2) : 0, ang: Math.PI / 2, sp: T.sp * cf.spM * rap, elite: el, fireT: rnd(1.5, 2.5), arm: T.armor || 0, st: 0 };
    S.wasps.push(w); return w;
  }
  function jefeIn(kind, mult) {
    mult = mult || 1; const base = { reina: 60, escarabajo: 90, polilla: 75, rey: 140 }[kind] * (S.cfg.sinfin ? 1 + S.jefeI * .5 : 1) * mult;
    S.boss = { kind, x: W / 2, y: -90, hp: Math.round(base), max: Math.round(base), r: kind === 'rey' ? 54 : kind === 'escarabajo' ? 50 : 46, ph: 0, flash: 0, slow: 0, fireT: 2, ang: Math.PI / 2, in: 0, arm: kind === 'escarabajo' ? 1 : 0, cT: 3.5, carga: null, sumT: 6, spin: 0 };
    pop('¡Aparece ' + JEFES[kind] + '!', '#FF85B4'); S.shake = 12; vib(60);
  }
  function hurtWasp(w, d, kx, ky) {
    if (w.dead) return;
    if (S.crit && Math.random() < S.crit) d *= 2;
    if (w.arm) d = Math.max(1, d - w.arm);
    w.hp -= d; w.flash = .12; w.vx += kx || 0; w.vy += ky || 0;
    d = Math.max(.5, d); if (w === S.boss && d > 2) w.gT = .2; S.nums.push({ x: w.x + rnd(-6, 6), y: w.y - w.r, v: Math.max(1, Math.round(d)), t: 0, c: d >= 6 ? '#FFCB3D' : '#FFFFFF' }); if (S.nums.length > 60) S.nums.shift();
    if (w.hp <= 0) morir(w);
  }
  function morir(w) {
    w.dead = 1; S.kills++; const jefe = w === S.boss;
    S.score += jefe ? 5000 : Math.round((TIPO[w.type] || TIPO.zumbona).pts * (w.elite ? 3 : 1) * (1 + S.cfg.d * .2));
    P.burst(w.x, w.y, jefe ? '#FF85B4' : '#FFCB3D', jefe ? 70 : 14, jefe ? 400 : 220, .7, 10); P.burst(w.x, w.y, '#FFFFFF', 6, 140, .35, 12);
    const n = jefe ? 24 : w.type === 'tanque' || w.type === 'blindada' ? 4 : w.elite ? 8 : 2; for (let i = 0; i < n; i++) S.orbs.push({ x: w.x + rnd(-10, 10), y: w.y + rnd(-10, 10), vx: rnd(-90, 90), vy: rnd(-120, 20), t: 0 });
    if (w.elite) { S.orbs.push({ x: w.x, y: w.y, vx: 0, vy: -60, t: 0, regalo: 1 }); pop('¡Élite! Dejó un regalo', '#FFCB3D'); }
    if (w.type === 'divisora') for (let i = 0; i < 2; i++) { const m = spawn('mini', { x: w.x + (i ? 14 : -14), y: w.y, noElite: 1 }); m.vx = (i ? 1 : -1) * 160; }
    if (w.type === 'kamikaze' || (false)) explotar(w.x, w.y, 70, true);
    if (S.vamp) { S.vampN++; if (S.vampN >= 40 && S.hp < S.max) { S.vampN = 0; S.hp++; hud(); pop('¡Te curas! +1 ♥', '#FF85B4'); } }
    S.stop = jefe ? .3 : .035; S.shake = Math.max(S.shake, jefe ? 18 : w.type === 'tanque' ? 6 : 2.5);
    if (jefe) {
      if (S.cfg.sinfin) { S.boss = null; S.jefeI++; S.jefeT = S.t + 120; pop('¡Jefe vencido! Sigue la noche…', '#FFCB3D'); }
      else { S.done = true; setTimeout(() => fin(true), 1500); }
    }
  }
  function cercanas(x, y, n, excl) { return S.wasps.concat(S.boss && S.boss.in ? [S.boss] : []).filter(w => !w.dead && w.y > -10 && (!excl || excl.indexOf(w) < 0)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n); }

  /* ---------- tus hechizos: salen solos, uno por vez, en el orden de la barra ---------- */
  function cantar() {
    S.slot = (S.slot + 1) % 6; const k = S.sl[S.slot], sp = SP[k], c = sp.c, n = S.hn[k] || 1, q = sp.q, w = como(k), px = S.x, py = S.y - 14, dm = (.82 + q * .11) * (1 + (n - 1) * .4) * S.dm, sz = 1 + (n - 1) * .16 + (q - 3) * .04;
    pintarSlots(); S.pose = w === 'r' || w === 'f' ? 'lanza' : w === 'c' ? 'cura' : 'invoca'; S.poseT = .26; P.burst(px, py, c, 8, 120, .35, 9);
    if (w === 'v') { const m = 1 + n + (q >= 5 ? 1 : 0), tg = cercanas(px, py, m); for (let i = 0; i < m; i++) { const t = tg[i % Math.max(1, tg.length)], a = t ? Math.atan2(t.y - py, t.x - px) : -Math.PI / 2 + (i - (m - 1) / 2) * .25; S.shots.push({ k: 'blade', c, x: px, y: py, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 16, life: 1.3, t: 0, pierce: 2 + (n > 2 ? 2 : 0), hit: [], rot: 0, d: 2 * dm }); } }
    else if (w === 'r') { let from = { x: px, y: py }, hit = []; for (let i = 0; i < 2 + n; i++) { const t = cercanas(from.x, from.y, 1, hit)[0]; if (!t || Math.hypot(t.x - from.x, t.y - from.y) > 300) break; hit.push(t); S.bolts.push({ c, a: { x: from.x, y: from.y }, b: { x: t.x, y: t.y }, t: 0, pts: rayoPts(from.x, from.y, t.x, t.y) }); hurtWasp(t, 3 * dm, 0, -40); P.burst(t.x, t.y, c, 10, 240, .3, 8); from = t; } if (hit.length) { S.shake = Math.max(S.shake, 4); S.stop = Math.max(S.stop, .03); } }
    else if (w === 'f') { const t = cercanas(px, py, 1)[0], a = t ? Math.atan2(t.y - py, t.x - px) : -Math.PI / 2; S.shots.push({ k: 'fire', c, ic: k, x: px, y: py, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, r: 13 * sz, life: 1.6, t: 0, R: 72 * sz, d: 4 * dm }); }
    else { S.rings.push({ c, x: px, y: py + 10, r: 10, max: 128 * sz, t: 0, hit: [], d: 2 * dm, hielo: w === 'h' ? 1.4 + n * .35 : 0 }); if (w === 'c') { S.curaN += 1 + n * .3; if (S.curaN >= 14 && S.hp < S.max) { S.curaN = 0; S.hp++; hud(); pop('+1 ♥', '#FF85B4'); } } }
  }
  function rayoPts(x1, y1, x2, y2) { const pts = [[x1, y1]], n = 7; for (let i = 1; i < n; i++) { const k = i / n, nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1, o = rnd(-18, 18); pts.push([lerp(x1, x2, k) + nx / l * o, lerp(y1, y2, k) + ny / l * o]); } pts.push([x2, y2]); return pts; }
  function explotar(x, y, R, chica, d, c) { S.rings.push({ x, y, r: 6, max: R, t: 0, hit: [], fire: 1, d: d || 4, c: c || '#FFB36A' }); P.burst(x, y, c || '#FF8A5B', chica ? 14 : 26, 300, .6, chica ? 10 : 14); P.burst(x, y, '#FFE14D', chica ? 6 : 12, 180, .4, 10); S.shake = Math.max(S.shake, chica ? 4 : 7); if (!chica) vib(20); }

  /* ---------- jefes ---------- */
  function jefeStep(B, dt) {
    B.ph += dt; B.flash = Math.max(0, B.flash - dt);
    if (!B.in) { B.y = lerp(B.y, 190, .03); if (B.y > 180) B.in = 1; return; }
    const fase2 = B.hp < B.max / 2;
    if (B.kind === 'reina') {
      B.x = W / 2 + Math.sin(B.ph * .8) * (W * .3); B.y = 195 + Math.sin(B.ph * 1.6) * 30; B.fireT -= dt;
      if (B.fireT <= 0) { B.fireT = fase2 ? 1.25 : 1.9; const n = fase2 ? 7 : 5, a0 = Math.atan2(S.y - B.y, S.x - B.x); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .22; S.spit.push({ x: B.x, y: B.y + 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, t: 0 }); } }
    } else if (B.kind === 'escarabajo') {
      if (!B.carga) { B.x = lerp(B.x, W / 2 + Math.sin(B.ph * .6) * W * .32, .04); B.y = lerp(B.y, 190, .05); B.cT -= dt; if (B.cT <= 0) B.carga = { f: 'aviso', t: 0, tx: S.x, ty: S.y }; }
      else if (B.carga.f === 'aviso') { B.carga.t += dt; if (B.carga.t > .85) { B.carga.f = 'va'; const a = Math.atan2(B.carga.ty - B.y, B.carga.tx - B.x); B.vx = Math.cos(a) * (fase2 ? 620 : 520); B.vy = Math.sin(a) * (fase2 ? 620 : 520); } }
      else if (B.carga.f === 'va') { B.x += B.vx * dt; B.y += B.vy * dt; if (B.y > H - 140 || B.x < 30 || B.x > W - 30 || B.y < 60) { B.carga = null; B.cT = fase2 ? 2.4 : 3.4; S.shake = 10; P.burst(B.x, B.y, '#B8D2FF', 20, 260, .5, 10); if (fase2) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; S.spit.push({ x: B.x, y: B.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, t: 0 }); } } }
    } else if (B.kind === 'polilla') {
      B.x = W / 2 + Math.sin(B.ph * .5) * (W * .28); B.y = 195 + Math.sin(B.ph * 1.1) * 24; B.fireT -= dt;
      if (B.fireT <= 0) { B.fireT = fase2 ? 2.2 : 3; const n = fase2 ? 4 : 3; for (let i = 0; i < n; i++) S.zones.push({ x: clamp(S.x + rnd(-90, 90) * (i ? 1 : .2), 30, W - 30), y: clamp(S.y + rnd(-80, 80) * (i ? 1 : .2), 140, H - 160), r: 46, t: 0, dur: 1.1 }); }
      if (Math.random() < dt * (fase2 ? 3 : 1.6)) { const a = Math.atan2(S.y - B.y, S.x - B.x) + rnd(-.5, .5); S.spit.push({ x: B.x, y: B.y + 20, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0, polvo: 1 }); }
    } else if (B.kind === 'rey') {
      B.x = W / 2 + Math.sin(B.ph * .45) * (W * .22); B.y = 200 + Math.sin(B.ph * .9) * 30; B.spin += dt * (fase2 ? 3.2 : 2.2); B.fireT -= dt;
      if (B.fireT <= 0) { B.fireT = fase2 ? .14 : .22; for (let k = 0; k < (fase2 ? 3 : 2); k++) { const a = B.spin + k * 6.283 / (fase2 ? 3 : 2); S.spit.push({ x: B.x, y: B.y + 10, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, t: 0 }); } }
      B.sumT -= dt; if (B.sumT <= 0) { B.sumT = fase2 ? 5 : 7; for (let i = 0; i < 3; i++) spawn(fase2 ? 'kamikaze' : 'zumbona', { x: B.x + (i - 1) * 50, y: B.y + 30, noElite: 1 }); }
    }
    if (Math.hypot(S.x - B.x, S.y - B.y) < B.r + 20) golpe(B);
  }

  /* ---------- paso de simulación ---------- */
  function step(dt) {
    S.t += dt; const cf = S.cfg;
    if (keys.ArrowLeft) S.tx -= 320 * dt; if (keys.ArrowRight) S.tx += 320 * dt; if (keys.ArrowUp) S.ty -= 320 * dt; if (keys.ArrowDown) S.ty += 320 * dt;
    S.tx = clamp(S.tx, 24, W - 24); S.ty = clamp(S.ty, 120, H - 150);
    const ax = (S.tx - S.x) * 14 * S.vel, ay = (S.ty - S.y) * 14 * S.vel; if (Math.abs(S.vx) > 40) S.dir = S.vx > 0 ? 1 : -1; S.poseT -= dt; S.vx = lerp(S.vx, ax, .35); S.vy = lerp(S.vy, ay, .35); S.x += S.vx * dt; S.y += S.vy * dt;
    if (S.inv > 0) S.inv -= dt;
    if (S.shield) { S.shieldT -= dt; if (S.shieldT <= 0 && !S.shieldOn) { S.shieldOn = 1; P.burst(S.x, S.y - 20, '#4FB3FF', 14, 120, .5, 10); } }
    if (Math.random() < .9) P.add({ x: S.x + rnd(-8, 8), y: S.y + 48, vx: rnd(-20, 20) - S.vx * .05, vy: rnd(40, 80), life: rnd(.5, .9), size: rnd(5, 10), color: Math.random() < .3 ? '#FFFFFF' : '#9FF0E0', drag: 1, scroll: 1 });
    for (const s of S.stars) { s.y += S.scroll * (s.l + 1) * .5 * dt; if (s.y > H) { s.y = -4; s.x = rnd(0, W); } }
    for (const c of S.clouds) { c.y += S.scroll * .35 * dt; if (c.y - c.r > H) { c.y = -c.r - rnd(0, 200); c.x = rnd(-40, W + 40); } }
    /* oleadas y dificultad */
    let d = cf.d, tipos = cf.tipos;
    if (cf.sinfin) { d = 1 + S.t / 40; cf.hpM = 1 + S.t / 150; cf.spM = 1 + Math.min(.6, S.t / 400); tipos = DESBLOQUEO.filter(x => x[1] <= 1 + S.t / 18).map(x => x[0]); cf.elite = Math.min(.15, .04 + S.t / 3000); S.wave = Math.min(3, 1 + Math.floor(S.t / 60)); }
    else S.wave = S.t < cf.dur / 3 ? 1 : S.t < cf.dur * 2 / 3 ? 2 : 3;
    if (!S.boss && !S.done) {
      S.spawnT -= dt; const every = Math.max(.2, (1.2 - (S.wave - 1) * .25) / d) * (cf.des && cf.des.k === 'enjambre' ? .5 : 1);
      if (S.spawnT <= 0) {
        S.spawnT = every; const tp = tipos[Math.floor(Math.random() * tipos.length)];
        if (tp === 'enjambre') { const x0 = rnd(60, W - 60); for (let i = 0; i < 5; i++) spawn('enjambre', { x: x0 + (i - 2) * 22, y: -40 - Math.abs(i - 2) * 18, noElite: 1 }); }
        else spawn(Math.random() < .45 ? 'zumbona' : tp);
      }
      if (cf.sinfin) { if (S.t >= S.jefeT) jefeIn(['reina', 'polilla', 'escarabajo', 'rey'][S.jefeI % 4]); }
      else if (S.t >= cf.dur) { if (cf.jefe) jefeIn(cf.jefe, cf.jefeM); else { S.done = true; pop('¡Sobreviviste!', '#5AD594'); setTimeout(() => fin(true), 1200); } }
    }
    S.beatT -= dt; if (S.beatT <= 0 && !S.done) { S.beatT = S.beat; cantar(); }
    /* tus compañeros giran a tu alrededor y pican */
    { const L = Object.keys(S.pt), n = L.length; S.orbA = (S.orbA || 0) + dt * 2.6; L.forEach((k, i) => { const nv = S.pt[k], a = S.orbA * (1 + (nv - 1) * .2) + i * 6.283 / n, ox = S.x + Math.cos(a) * 70, oy = S.y - 4 + Math.sin(a) * 58; for (const w of S.wasps.concat(S.boss && S.boss.in ? [S.boss] : [])) if (!w.dead && Math.hypot(w.x - ox, w.y - oy) < w.r + 16 && (w.oT || 0) < S.t) { w.oT = S.t + .35; hurtWasp(w, (1.4 + nv) * S.dm, 0, -30); P.burst(ox, oy, '#A8E05A', 5, 120, .25, 7); } }); }
    /* avispas */
    const all = S.wasps.concat(S.boss ? [S.boss] : []);
    for (const w of S.wasps) {
      w.ph += dt * 6; w.flash = Math.max(0, w.flash - dt); w.slow = Math.max(0, w.slow - dt); const sl = fogSlow(w) * (w.slow > 0 ? .5 : 1);
      let dx = S.x - w.x, dy = S.y - w.y, dd = Math.hypot(dx, dy) || 1;
      if (w.type === 'kamikaze') {
        if (w.st === 0) { w.y = lerp(w.y, 90, .05); if (w.y > 70) { w.st = 1; w.at = .7; } }
        else if (w.st === 1) { w.at -= dt; w.flash = Math.sin(S.t * 30) > 0 ? .1 : 0; if (w.at <= 0) { w.st = 2; w.vx = dx / dd * 420 * sl; w.vy = dy / dd * 420 * sl; } }
        w.x += (w.st === 2 ? w.vx : 0) * dt; w.y += (w.st === 2 ? w.vy : 0) * dt;
        if (w.st === 2 && (w.y > H + 40 || w.x < -40 || w.x > W + 40)) w.dead = 1;
      } else if (w.type === 'escupidora') {
        const ty = w.ty || (w.ty = rnd(130, H * .42)); w.y = lerp(w.y, ty, .02 * sl); w.x += Math.sin(w.ph * .5) * 30 * dt; w.fireT -= dt;
        if (w.fireT <= 0 && w.y > 60) { w.fireT = 2.4; const a = Math.atan2(dy, dx); S.spit.push({ x: w.x, y: w.y + 10, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, t: 0 }); w.flash = .1; }
        w.ang = lerp(w.ang, Math.atan2(dy, dx), .1);
      } else {
        if (w.type === 'rapida') { w.dash -= dt; if (w.dash <= 0 && w.dash > -.5) { w.vx = dx / dd * 380; w.vy = dy / dd * 380; w.dash = -1; } if (w.dash < -1.4) w.dash = rnd(1.4, 2.4); }
        const zz = w.type === 'zigzag' ? Math.sin(w.ph * 1.4) * 170 : Math.sin(w.ph * .7) * 40;
        const des = { x: dx / dd * w.sp + zz, y: dy / dd * w.sp * .8 + 24 };
        w.vx = lerp(w.vx, des.x, w.dash < 0 ? .02 : .06); w.vy = lerp(w.vy, des.y, w.dash < 0 ? .02 : .06);
        w.x += w.vx * dt * sl; w.y += (w.vy * sl + S.scroll * .4) * dt; w.ang = lerp(w.ang, Math.atan2(w.vy, w.vx), .1);
      }
      if (!w.dead && dd < w.r + 22) { golpe(w); if (w.type === 'kamikaze') { w.dead = 1; explotar(w.x, w.y, 60, true); } }
    }
    S.wasps = S.wasps.filter(w => !w.dead && w.y < H + 60);
    if (S.boss && !S.boss.dead) jefeStep(S.boss, dt);
    for (const s of S.spit) { s.t += dt; if (s.polvo) s.vx += Math.sin(s.t * 6) * 6; s.x += s.vx * dt; s.y += s.vy * dt; if (Math.hypot(s.x - S.x, s.y - S.y) < 18) { s.t = 99; golpe(null); } }
    S.spit = S.spit.filter(s => s.t < 6 && s.y < H + 20 && s.y > -40 && s.x > -20 && s.x < W + 20);
    for (const z of S.zones) { z.t += dt; if (!z.hit && z.t >= z.dur) { z.hit = 1; S.bolts.push({ a: { x: z.x, y: -10 }, b: { x: z.x, y: z.y }, t: 0, pts: rayoPts(z.x + rnd(-30, 30), -10, z.x, z.y) }); P.burst(z.x, z.y, '#C9A6FF', 18, 240, .4, 10); S.shake = Math.max(S.shake, 6); if (Math.hypot(S.x - z.x, S.y - z.y) < z.r) golpe(null); } }
    S.zones = S.zones.filter(z => z.t < z.dur + .3);
    for (const sh of S.shots) {
      sh.t += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.rot = (sh.rot || 0) + dt * 14;
      if (sh.k === 'fire' && Math.random() < .8) P.add({ x: sh.x, y: sh.y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: .4, size: rnd(6, 11), color: Math.random() < .6 ? sh.c : '#FFE14D', drag: 3 });
      if (sh.k === 'blade' && Math.random() < .6) P.add({ x: sh.x, y: sh.y, vx: 0, vy: 0, life: .25, size: 8, color: sh.c, alpha: .6 });
      for (const w of all) { if (w.dead || (sh.hit && sh.hit.indexOf(w) >= 0)) continue; if (Math.hypot(w.x - sh.x, w.y - sh.y) < w.r + sh.r) {
        if (sh.k === 'fire') { explotar(sh.x, sh.y, sh.R, false, sh.d, sh.c); sh.t = 99; break; }
        sh.hit.push(w); hurtWasp(w, sh.d, sh.vx * .15, sh.vy * .15); P.burst(sh.x, sh.y, sh.c, 6, 160, .3, 8); if (--sh.pierce <= 0) { sh.t = 99; break; } } }
    }
    S.shots = S.shots.filter(s => s.t < s.life && s.y > -60);
    for (const r of S.rings) { r.t += dt; r.r = lerp(r.r, r.max, r.fire ? .22 : .12); for (const w of all) { if (w.dead || r.hit.indexOf(w) >= 0) continue; const dd = Math.hypot(w.x - r.x, w.y - r.y); if (dd < r.r + w.r) { r.hit.push(w); const k = (w.x - r.x) / (dd || 1), l = (w.y - r.y) / (dd || 1); hurtWasp(w, r.d, k * 260, l * 260); if (r.hielo && w !== S.boss) w.slow = r.hielo; } } }
    S.rings = S.rings.filter(r => r.t < .55);
    for (const b of S.bolts) b.t += dt; S.bolts = S.bolts.filter(b => b.t < .22);
    for (const f of S.fogs) { f.t += dt; f.r = lerp(f.r, 150, .05); } S.fogs = S.fogs.filter(f => f.t < 3.5);
    for (const o of S.orbs) { o.t += dt; const dx = S.x - o.x, dy = S.y - o.y, dd = Math.hypot(dx, dy); if (dd < S.magnet || o.mag) { o.mag = 1; o.vx = lerp(o.vx, dx / dd * 620, .2); o.vy = lerp(o.vy, dy / dd * 620, .2); } else { o.vx *= .96; o.vy = o.vy * .96 + 60 * dt; } o.x += o.vx * dt; o.y += o.vy * dt + S.scroll * .3 * dt;
      if (dd < 20) { o.got = 1; if (o.regalo) { S.regalo = 1; } else { S.xp += (cf.des && cf.des.k === 'polen' ? 2 : 1); S.score += 10; } P.add({ x: S.x, y: S.y, vx: 0, vy: 0, life: .2, size: o.regalo ? 40 : 16, color: '#FFE14D' }); } }
    S.orbs = S.orbs.filter(o => !o.got && o.y < H + 30);
    if (S.regalo && !S.done) { S.regalo = 0; subirNivel(true); }
    else if (S.xp >= S.need && !S.done) { S.xp -= S.need; S.lv++; S.need = Math.round(S.need * 1.4 + 2); hud(); subirNivel(); }
    for (const n of S.nums) n.t += dt; S.nums = S.nums.filter(n => n.t < .7);
    P.step(dt, S.scroll);
    S.shake = Math.max(0, S.shake - dt * 30);
    hudLive();
  }
  function fogSlow(w) { for (const f of S.fogs) if (Math.hypot(w.x - f.x, w.y - f.y) < f.r) return .3; return 1; }
  function golpe(w) {
    if (S.inv > 0 || S.done) return; if (S.esq && Math.random() < S.esq) { S.inv = .7; S.pose = 'esquiva'; S.poseT = .4; pop('¡Esquivas!', '#6CCBFF'); return; }
    if (S.shieldOn) { S.shieldOn = 0; S.shieldT = 8; S.inv = .6; P.burst(S.x, S.y - 10, '#4FB3FF', 20, 260, .5, 10); pop('¡Escudo!', '#4FB3FF'); if (w) { w.vx = (w.x - S.x) * 8; w.vy = (w.y - S.y) * 8; } return; }
    S.hp--; S.golpes++; S.inv = 1.3; S.pose = 'duele'; S.poseT = .45; S.shake = 12; S.stop = .08; vib([30, 40, 30]); P.burst(S.x, S.y, '#FF85B4', 22, 260, .5, 10);
    if (w && w !== S.boss) { w.vx = (w.x - S.x) * 10; w.vy = (w.y - S.y) * 10; }
    hud(); if (S.hp <= 0) { S.done = true; setTimeout(() => fin(false), 900); }
  }

  /* ---------- dibujo ---------- */
  const TINTE = { zumbona: '', rapida: 'hue-rotate(-28deg) saturate(1.5)', tanque: 'brightness(.82) saturate(1.2)', zigzag: 'hue-rotate(42deg) saturate(1.1)', escupidora: 'hue-rotate(215deg)', kamikaze: 'hue-rotate(-48deg) saturate(1.9)', enjambre: 'brightness(1.15)', divisora: 'hue-rotate(115deg)', mini: 'hue-rotate(115deg) brightness(1.15)', blindada: 'hue-rotate(170deg) saturate(.8)' }, TC = {}, JI = {};
  function jimg(k) { let i = JI[k]; if (!i) { i = JI[k] = new Image(); i.decoding = 'async'; i.src = '../img/ui/jefe/' + k + '.webp?v=g51'; } return i.complete && i.naturalWidth ? i : null; }
  /* cada clase de avispa, teñida UNA vez (el filtro no corre en cada cuadro) */
  function sprAv(type, fr) { const k = type + fr; if (TC[k]) return TC[k]; const i = PELEA && PELEA.im('avispon_' + fr); if (!i) return null; const e = 128 / i.naturalHeight, c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * e); c.height = 128; const x = c.getContext('2d'); try { x.filter = TINTE[type] || 'none'; } catch (er) {} x.drawImage(i, 0, 0, c.width, 128); return TC[k] = c; }
  function avispa(w, t) {
    const B = w === S.boss, R = w.r;
    if (B) return jefe(w, t);
    const i = sprAv(w.type, w.dash < 0 && w.type === 'rapida' || w.st ? 'ataca' : Math.sin(t * 22 + w.ph) > 0 ? 'quieta0' : 'paso0'), T = TIPO[w.type] || TIPO.zumbona;
    g.save(); g.translate(w.x, w.y + Math.sin(w.ph * 2) * 2);
    if (w.elite || w.slow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(glow(w.elite ? '#FFE14D' : '#9FDFFF', 32), -R * 2, -R * 2, R * 4, R * 4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const face = Math.cos(w.ang) < 0 ? -1 : 1; g.scale(face, 1); g.rotate(clamp(Math.sin(w.ang) * .4, -.5, .5));
    const h = R * 2.7; if (i) { g.drawImage(i, -h * i.width / i.height / 2, -h / 2, h * i.width / i.height, h); if (w.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(i, -h * i.width / i.height / 2, -h / 2, h * i.width / i.height, h); g.globalAlpha = 1; } } else { g.fillStyle = T.c[0]; g.beginPath(); g.arc(0, 0, R * .8, 0, 6.283); g.fill(); }
    g.restore(); barra(w);
  }
  function jefe(w, t) {
    const R = w.r, k = JIMG[w.kind]; w.gT = Math.max(0, (w.gT || 0) - .016);
    if (w.carga && w.carga.f === 'aviso') { g.save(); g.globalAlpha = .35 + .35 * Math.sin(t * 30); g.strokeStyle = '#FF5A5A'; g.lineWidth = 6; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.carga.tx, w.carga.ty); g.stroke(); g.restore(); }
    const p = w.gT > 0 ? 'golpe' : (w.carga && w.carga.f === 'va') || (w.fireT < .35 && w.kind !== 'rey') || (w.kind === 'rey' && w.sumT < .6) ? 'ataque' : 'quieto', i = jimg(k + '_' + p) || jimg(k + '_quieto'), h = R * 2.9;
    g.save(); g.translate(w.x, w.y + Math.sin(t * 2.4) * 4); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.drawImage(glow({ avispa: '#FFB13D', escarabajo: '#6CCBFF', mantis: '#B46BFF', sapo: '#8FE05A' }[k], 64), -R * 2.4, -R * 2.4, R * 4.8, R * 4.8); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (S.x > w.x) g.scale(-1, 1); if (i) { const a = i.naturalWidth / i.naturalHeight, ww = Math.min(h * a, R * 4.6), hh = ww / a; g.drawImage(i, -ww / 2, -hh / 2, ww, hh); }
    g.restore(); barra(w);
  }
  function barra(w) {
    const B = w === S.boss; if (!(B || w.max >= 6 || w.elite)) return;
    const bw = B ? 170 : 38; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(w.x - bw / 2, w.y - w.r - 16, bw, B ? 7 : 4); g.fillStyle = B ? '#FF85B4' : w.elite ? '#FFE14D' : '#FFCB3D'; g.fillRect(w.x - bw / 2, w.y - w.r - 16, bw * Math.max(0, w.hp / w.max), B ? 7 : 4);
  }
  function draw() {
    const sh = S.shake * (RM ? .2 : 1), ox = rnd(-sh, sh), oy = rnd(-sh, sh);
    const sky = MUNDOS[S.cfg.m || 0].sky[S.wave - 1];
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sky[0]); gr.addColorStop(.6, sky[1]); gr.addColorStop(1, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(ox, oy);
    g.globalCompositeOperation = 'lighter';
    for (const c of S.clouds) { g.globalAlpha = .35; g.drawImage(glow(c.c, 64), c.x - c.r, c.y - c.r, c.r * 2, c.r * 2); }
    g.globalAlpha = 1;
    for (const s of S.stars) { const a = s.l === 2 ? 1 : .5 + .5 * Math.sin(S.t * 3 + s.tw); g.globalAlpha = a * (.4 + s.l * .3); g.fillStyle = '#fff'; g.fillRect(s.x, s.y, s.r, s.r * (s.l === 2 ? 3 : 1)); }
    g.globalAlpha = 1;
    for (const f of S.fogs) { g.globalAlpha = .5 * (1 - f.t / 3.5); g.drawImage(glow('#CFE3FF', 64), f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    /* enredaderas con rosas que bajan por los costados mientras vuelas */
    if (window.TEMA) { TEMA.costado(g, 0, -40, H + 40, 40, 1, S.t * 38, .95); TEMA.costado(g, W, -40, H + 40, 40, -1, S.t * 38 + 90, .95); }
    /* zonas marcadas por la polilla: aviso antes del rayo */
    for (const z of S.zones) { if (z.hit) continue; const k = z.t / z.dur; g.globalAlpha = .25 + .35 * k; g.fillStyle = 'rgba(201,166,255,.25)'; g.strokeStyle = '#C9A6FF'; g.lineWidth = 3; g.beginPath(); g.arc(z.x, z.y, z.r, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(z.x, z.y, z.r * k, 0, 6.283); g.stroke(); g.globalAlpha = 1; }
    for (const o of S.orbs) { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(o.regalo ? '#FF85B4' : '#FFE14D', 32), o.x - (o.regalo ? 22 : 10), o.y - (o.regalo ? 22 : 10), o.regalo ? 44 : 20, o.regalo ? 44 : 20); g.globalCompositeOperation = 'source-over'; g.fillStyle = o.regalo ? '#FFE0EC' : '#FFF6C2'; g.beginPath(); g.arc(o.x, o.y, o.regalo ? 7 : 2.6, 0, 6.283); g.fill(); }
    for (const w of S.wasps) avispa(w, S.t); if (S.boss && !S.boss.dead) avispa(S.boss, S.t);
    for (const s of S.spit) { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(s.polvo ? '#C9A6FF' : '#FF6FA0', 32), s.x - 14, s.y - 14, 28, 28); g.globalCompositeOperation = 'source-over'; g.fillStyle = s.polvo ? '#F0E6FF' : '#FFE0EC'; g.beginPath(); g.arc(s.x, s.y, 4, 0, 6.283); g.fill(); }
    for (const r of S.rings) { const k = r.t / .55; g.globalAlpha = 1 - k; g.lineWidth = r.fire ? 10 * (1 - k) + 2 : 6 * (1 - k) + 1.5; g.strokeStyle = r.c; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 6.283); g.stroke();
      if (!r.fire) { g.lineWidth = 2; g.strokeStyle = '#E8F7FF'; g.beginPath(); g.arc(r.x, r.y, r.r * .82, 0, 6.283); g.stroke(); } g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter';
    for (const s of S.shots) {
      if (s.k === 'blade') { g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx)); g.drawImage(glow(s.c, 32), -26, -26, 52, 52); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.5; g.beginPath(); g.arc(-6, 0, 15, -1.2, 1.2); g.stroke(); g.strokeStyle = s.c; g.lineWidth = 2; g.beginPath(); g.arc(-12, 0, 13, -1.1, 1.1); g.stroke(); g.restore(); }
      else { g.drawImage(glow(s.c, 32), s.x - s.r * 2.6, s.y - s.r * 2.6, s.r * 5.2, s.r * 5.2); g.drawImage(core(32), s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); }
    }
    for (const b of S.bolts) { const a = 1 - b.t / .22; g.globalAlpha = a; g.strokeStyle = b.c || '#C9A6FF'; g.lineWidth = 6; g.beginPath(); b.pts.forEach((p, i) => i ? g.lineTo(p[0] + rnd(-3, 3), p[1] + rnd(-3, 3)) : g.moveTo(p[0], p[1])); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.drawImage(glow(b.c || '#C9A6FF', 32), b.b.x - 30, b.b.y - 30, 60, 60); }
    g.globalCompositeOperation = 'source-over'; { const L = Object.keys(S.pt), n = L.length; L.forEach((k, i) => { const nv = S.pt[k], a = (S.orbA || 0) * (1 + (nv - 1) * .2) + i * 6.283 / n, x = S.x + Math.cos(a) * 70, y = S.y - 4 + Math.sin(a) * 58; if (PELEA) PELEA.centro(g, PELEA.PET[k] + '_quieta0', x, y, 30 + nv * 4, { ref: 160, flip: S.dir < 0 }); }); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    P.draw(g);
    const sp = Math.hypot(S.vx, S.vy), tilt = clamp(S.vx / 900, -.42, .42), blink = S.inv > 0 && Math.floor(S.t * 18) % 2 === 0;
    if (!blink) { const hh = Math.max(96, Math.min(H * .145, 128)), po = S.poseT > 0 ? S.pose : 'vuela', fy = S.y + hh * .52 + Math.sin(S.t * 5) * 3; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.drawImage(glow('#9FF0E0', 64), S.x - 70, S.y - 70, 140, 140); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (!(window.CAMP && CAMP.dib(g, S.yo.ty, po, S.x, fy, hh, { flip: S.dir > 0 ? FLIPD : !FLIPD, rot: tilt * .5 }))) PELEA && PELEA.pies(g, 'c_quieta0', S.x, fy, hh, { flip: S.dir < 0 }); }
    if (S.shieldOn) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 + .2 * Math.sin(S.t * 6); g.strokeStyle = '#8FD4FF'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3 + S.t; g[i ? 'lineTo' : 'moveTo'](S.x + Math.cos(a) * 50, S.y - 8 + Math.sin(a) * 50); } g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.textAlign = 'center'; for (const n of S.nums) { const k = n.t / .7; g.globalAlpha = 1 - k; g.font = '800 ' + (n.v >= 4 ? 20 : 15) + 'px "Bricolage Grotesque",system-ui'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(n.v, n.x, n.y - ease(k) * 30); g.fillStyle = n.c; g.fillText(n.v, n.x, n.y - ease(k) * 30); } g.globalAlpha = 1;
    g.restore();
    const vg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, S.inv > .9 ? 'rgba(160,20,60,.45)' : 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  /* ---------- HUD ---------- */
  function hud() { $('cHearts').innerHTML = Array.from({ length: S.max }, (_, i) => ICO.corazon(i < S.hp ? '#FF85B4' : 'rgba(255,255,255,.18)')).join(''); $('cLv').textContent = 'Nv ' + S.lv; }
  let lastScore = -1, lastW = '';
  function hudLive() {
    if (S.score !== lastScore) { lastScore = S.score; $('cScore').textContent = S.score.toLocaleString('es-AR'); }
    $('cXp').firstChild.style.width = Math.min(100, S.xp / S.need * 100) + '%';
    const cf = S.cfg, txt = S.boss ? 'Jefe: ' + JEFES[S.boss.kind] : cf.sinfin ? 'Sin fin · ' + Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') : (cf.des ? 'Desafío' : 'Nivel ' + cf.n) + ' · ronda ' + S.wave + ' de 3 · ' + Math.max(0, Math.ceil(cf.dur - S.t)) + ' s';
    if (txt !== lastW) { lastW = txt; $('cWave').textContent = txt; }
  }
  function pintarSlots() { $('slots').innerHTML = S.sl.map((e, i) => `<span class="sl${i === S.slot ? ' on' : ''}" style="--c:${SP[e].c}">${ico(e)}${(S.hn[e] || 1) > 1 ? `<i>${S.hn[e]}</i>` : ''}</span>`).join(''); }
  function pop(t, c) { const p = $('pop'); p.textContent = t; p.style.color = c; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); }
  /* ---------- mejoras (elige 1 de 3) ---------- */
  function subirNivel(regalo) { paused = true; vib(25); ofrecer(); $('upLv').textContent = regalo ? 'REGALO' : 'NIVEL ' + S.lv; $('ovUp').classList.add('on'); }
  let OF = [];
  function ofrecer() {
    const pool = mejoras(), pick = []; while (pick.length < 3 && pool.length) { let y = Math.random() * pool.reduce((a, x) => a + x.w, 0), i = 0; for (; i < pool.length - 1; i++) { y -= pool[i].w; if (y <= 0) break; } pick.push(pool.splice(i, 1)[0]); } OF = pick;
    if (!pick.length) { $('ovUp').classList.remove('on'); paused = false; return; }
    $('upList').innerHTML = pick.map(u => `<button type="button" class="up" data-u="${u.u}" style="--rc:${u.c};--c:${u.c}"><span class="md">${u.ic}</span><span><small>${u.t}</small><b>${esc(u.n)}</b><em>${esc(u.d)}</em></span></button>`).join('');
    $('upRe').disabled = S.rerolls <= 0; $('upRe').textContent = S.rerolls > 0 ? 'Ver otras 3 · te queda ' + S.rerolls : 'Sin cambios';
  }
  $('upList').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b || !S) return; const [k, id] = b.dataset.u.split(':');
    if (k === 'h') S.hn[id] = (S.hn[id] || 1) + 1; if (k === 'p') S.pt[id] = (S.pt[id] || 0) + 1;
    if (k === 'a') { S.at[id] = (S.at[id] || 0) + 1; if (id === 'fu') S.dm *= 1.18; if (id === 'ra') S.beat *= .88; if (id === 'ag') { S.vel += .1; S.esq += .06; } if (id === 'vi') { S.max++; S.hp = Math.min(S.max, S.hp + 1); hud(); } }
    pintarSlots(); $('ovUp').classList.remove('on'); paused = false; last = performance.now(); P.burst(S.x, S.y, '#FFE14D', 30, 300, .7, 12); pop(b.querySelector('b').textContent, '#FFE14D'); });
  $('upRe').addEventListener('click', () => { if (S.rerolls-- > 0) ofrecer(); });
  $('cPause').addEventListener('click', () => { paused = true; $('ovPause').classList.add('on'); });
  $('psGo').addEventListener('click', () => { $('ovPause').classList.remove('on'); paused = false; last = performance.now(); });
  $('psOut').addEventListener('click', () => { $('ovPause').classList.remove('on'); salir(); });
  /* ---------- final: estrellas y premios ---------- */
  function fin(gano) {
    paused = true; const cf = S.cfg; $('ePor').innerHTML = ''; if (window.TZPOR) $('ePor').appendChild(TZPOR(120, false, S.yo.ty));
    const est = gano && !cf.sinfin ? (S.golpes === 0 ? 3 : S.hp >= Math.ceil(S.max / 2) ? 2 : 1) : 0;
    $('endTag').textContent = cf.sinfin ? 'SIN FIN' : gano ? (cf.des ? '¡DESAFÍO SUPERADO!' : '¡NIVEL ' + cf.n + ' SUPERADO!') : 'SE TERMINÓ';
    $('endT').textContent = cf.sinfin ? 'Aguantaste ' + Math.floor(S.t / 60) + ' min ' + Math.floor(S.t % 60) + ' s' : gano ? (cf.jefe ? 'Venciste ' + aJefe(cf.jefe) : '¡El Tocón está a salvo!') : 'Las avispas pudieron más';
    $('eStars').innerHTML = cf.sinfin ? '' : [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= est ? 'on' : ''}" style="animation-delay:${i * .18}s" aria-hidden="true"><path d="M12 2l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.4 6.1 20l1.7-6.7L2.5 8.9l6.9-.5z"/></svg>`).join('');
    $('eStars').setAttribute('aria-label', est + ' de 3 estrellas');
    $('eS').textContent = S.score.toLocaleString('es-AR'); $('eK').textContent = S.kills; $('eD').textContent = '…'; $('eRec').textContent = '';
    const sig = gano && !cf.sinfin && !cf.des && cf.n < 18; $('eNext').hidden = !sig; $('eAgain').textContent = gano ? 'Jugar de nuevo' : 'Reintentar';
    $('ovEnd').classList.add('on');
    api('canto', { pts: S.score, nivel: cf.n || 0, est, gano, des: !!cf.des, fin: !!cf.sinfin }).then(r => {
      r = r || {}; YO && YO.cs && cf.n && gano && (YO.cs[cf.n] = Math.max(YO.cs[cf.n] || 0, est)); if (cf.des && gano && YO) YO.csd = 1;
      $('eD').innerHTML = '+' + ((r.dia || 0) + (r.extra || 0)) + ' ' + PBI;
      const t = []; if (r.est) t.push('+' + r.est + ' estrella' + (r.est > 1 ? 's' : '') + ' nueva' + (r.est > 1 ? 's' : '')); const z = r.tz; if (z) { if (z.xp) t.push('+' + z.xp + ' de experiencia para tu luchador'); if (z.llave) t.push('+1 llave'); if (z.caja) t.push('¡Caja de ' + { plata: 'plata', oro: 'oro', leyenda: 'leyenda' }[z.caja] + '!'); if (z.sube) t.push('¡Tu luchador sube al nivel ' + z.lv + '!'); } if (r.des) t.push('Desafío del día: +15 § y una caja de madera');
      if (cf.sinfin) t.push(r.nuevo ? '¡Nuevo récord!' : r.rec ? 'Tu récord: ' + (+r.rec).toLocaleString('es-AR') : ''); if (r.tope) t.push('Hoy ya juntaste los 60 § del día');
      $('eRec').innerHTML = esc(t.filter(Boolean).join(' · ')).replace(/§/g, PBI);
    }).catch(() => { $('eD').innerHTML = '+0 ' + PBI; });
  }
  $('eAgain').addEventListener('click', () => { $('ovEnd').classList.remove('on'); empezar(S.cfg.sinfin ? sinfinCfg() : S.cfg.des ? desafioCfg() : nivelCfg(S.cfg.n)); });
  $('eNext').addEventListener('click', () => { $('ovEnd').classList.remove('on'); empezar(nivelCfg(S.cfg.n + 1)); });
  $('eOut').addEventListener('click', () => { $('ovEnd').classList.remove('on'); salir(); });
  function loop(now) {
    if (!on) return; raf = requestAnimationFrame(loop);
    let dt = Math.min(.033, (now - last) / 1000); last = now; if (paused) { draw(); return; }
    if (S.stop > 0) { S.stop -= dt; dt *= .08; }
    step(dt); draw();
  }
  function empezar(cfg) { ({ g, w: W, h: H } = setupCanvas(cv)); nuevo(cfg || nivelCfg(1)); $('tutor').style.opacity = 1; paused = false; last = performance.now(); lastW = ''; if (cfg && cfg.des) pop('Desafío: ' + cfg.des.n, '#FFCB3D'); else if (cfg && cfg.n) pop((MUNDOS[cfg.m].n) + ' · nivel ' + cfg.n, MUNDOS[cfg.m].c); }
  function abrir(cfg) { on = true; empezar(cfg); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function salir() { on = false; cancelAnimationFrame(raf); mostrar('sSenda'); Senda.pintar(); }
  function activo() { return on; }
  document.addEventListener('visibilitychange', () => { if (document.hidden && on && !paused) { paused = true; $('ovPause').classList.add('on'); } });
  return { miLuch, TIPOD, abrir, salir, activo, nivelCfg, desafioCfg, sinfinCfg, MUNDOS, JEFE_NIVEL, JEFES, MODS, _S: () => S };
})();

/* ---------- la Senda dla Defensa: 18 niveles, desafío del día y sin fin ---------- */
const Senda = (() => {
  function pintar() {
    if (!YO) return; const cs = YO.cs || {}, tot = Object.keys(cs).reduce((a, k) => a + (cs[k] || 0), 0), des = Canto.desafioCfg();
    $('sdEst').textContent = tot + ' / 54'; $('sdRec').textContent = (YO.canto || 0).toLocaleString('es-AR');
    $('sdDes').innerHTML = `<span class="ic2" aria-hidden="true">${ICO.rayo('#0E1A1F')}</span><span class="tx"><b>Desafío del día${YO.csd ? ' · superado' : ''}</b><small>Nivel ${des.n} · ${esc(des.des.n)}: ${esc(des.des.d)}</small><em>${YO.csd ? 'Vuelve mañana por uno nuevo' : 'Premio: ' + PBI + ' 15 y una caja de madera'}</em></span>`;
    $('sdDes').classList.toggle('ok', !!YO.csd);
    let h = '';
    Canto.MUNDOS.forEach((m, mi) => {
      const abierto = mi === 0 || (cs[mi * 6] || 0) > 0, est = [1, 2, 3, 4, 5, 6].reduce((a, i) => a + (cs[mi * 6 + i] || 0), 0);
      h += `<section class="mundo${abierto ? '' : ' cerrado'}" style="--mc:${m.c}"><div class="mh"><b>${mi + 1} · ${esc(m.n)}</b><small>${abierto ? est + ' de 18 ★' : 'Termina el nivel ' + mi * 6 + ' para abrirlo'}</small></div><div class="ruta">`;
      for (let i = 1; i <= 6; i++) {
        const n = mi * 6 + i, s = cs[n] || 0, puede = n === 1 || (cs[n - 1] || 0) > 0, j = Canto.JEFE_NIVEL[n];
        h += `<button type="button" class="nodo${s ? ' hecho' : ''}${puede ? '' : ' lk'}${j ? ' jefe' : ''}" data-n="${n}" ${puede ? '' : 'disabled'} aria-label="Nivel ${n}${j ? ', jefe' : ''}${s ? ', ' + s + ' estrellas' : puede ? '' : ', bloqueado'}" style="--i:${i}"><span class="num">${j ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-2-10-5 4-2-7-2 7-5-4z" fill="currentColor"/></svg>' : n}</span><span class="st">${[1, 2, 3].map(k => `<i class="${k <= s ? 'on' : ''}"></i>`).join('')}</span>${j ? `<small>${esc(Canto.JEFES[j[0]].replace(/^(la|el) /, ''))}</small>` : ''}</button>`;
      }
      h += '</div></section>';
    });
    $('sdMapa').innerHTML = h;
    const t = window.TZEST, k = t && t.ty; $('sdYo').innerHTML = ''; if (t) { const L = Canto.miLuch(); $('sdYo').innerHTML = `<span class="sd-por"></span><span class="sd-tx"><b>${k ? esc(CAMP.nombre(k)) + ' · ' + esc(CAMP.rol(k)) : 'Tu luchador'}</b><small>${k ? esc(Canto.TIPOD[k]) : 'Elige tu luchador para empezar.'}</small><span class="sd-hs">${L.hs.map(x => `<i title="${esc(SP[x].n)}" style="--c:${RCOL[SP[x].q]}">${ico(x)}</i>`).join('')}</span></span>`; if (window.TZPOR) $('sdYo').querySelector('.sd-por').appendChild(TZPOR(104, false, k)); }
  }
  $('sdMapa').addEventListener('click', async e => { const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; await jugar(Canto.nivelCfg(+b.dataset.n)); });
  $('sdDes').addEventListener('click', () => jugar(Canto.desafioCfg()));
  $('sdFin').addEventListener('click', () => jugar(Canto.sinfinCfg()));
  async function jugar(cfg) { try { window.TZEST = await api('torneo', 'estado'); } catch (e) {} await full(true); mostrar('sCanto'); Canto.abrir(cfg); }
  return { pintar };
})();
