/* Mi Luciérnaga · Copa del Tocón (modo tipo El Bruto) — parte visual.
   Tu luciérnaga pelea SOLA en el Tocón: cuerpo a cuerpo con su arma (o a aletazos), esquiva según su agilidad,
   sus compañeros atacan y cada tanto tira uno de sus hechizos. Tú miras, alientas y la haces crecer.
   Usa lo de arenas/index.html: api, FF, registrar, drawFF, retrato, Parts, glow, SP, ULT, ico, mostrar, full, esc… */
const Torneo = (() => {
  const TZ = (m, x, y) => api('torneo', m, x, y);
  /* ---------- catálogo ---------- */
  /* g82 · ARMAS ESPIRITUALES (arte de GPT en img/vfx/seq/ae_*.webp): aparecen, gastan sus cargas y se esfuman con chispas · hasta 2 veces por pelea
     n: golpes por carga · b: cargas · x: daño de cada golpe (contra un golpe común) · fr: cuadros de la hoja { ap: aparece, w: el arma, ... , fin: se esfuma } */
  const AE = {
    martillo: { n: 'Martillo de luz', q: 5, c: '#FFD45A', d: 'Llueven martillazos de luz sobre la rival: 3 cargas de 3 o 4 martillos.', g: [3, 4], b: 3, x: .62, ic: 3 },
    lanza: { n: 'Lanza del rayo', q: 5, c: '#9FC8FF', d: 'La lanza vuela, se clava y estalla en rayos. 3 cargas.', g: [1, 1], b: 3, x: 2.1, ic: 2 },
    espada: { n: 'Espadas de cristal', q: 4, c: '#A98BFF', d: 'Cinco tajos fantasma de cristal en un instante. 2 cargas.', g: [5, 5], b: 2, x: .5, ic: 1 },
    guadana: { n: 'Guadaña de sombra', q: 6, c: '#B05CFF', d: 'Barrido de sombra que le roba vida a la rival y te la da a ti. 2 cargas.', g: [1, 1], b: 2, x: 1.9, roba: .5, ic: 0 },
    escudo: { n: 'Escudo del sol', q: 4, c: '#FFC23D', d: 'Un sol que ataja la luz y la devuelve en un rayo. 3 cargas.', g: [1, 1], b: 3, x: 2, ic: 2 },
    boomer: { n: 'Boomerang de hoja', q: 3, c: '#7BE36A', d: 'Va y vuelve atravesando a la rival: dos golpes por tiro. 3 cargas.', g: [2, 2], b: 3, x: 1.05, ic: 0 },
    tridente: { n: 'Tridente del río', q: 5, c: '#5FC8FF', d: 'El tridente levanta una ola que arrolla a la rival. 3 cargas.', g: [1, 1], b: 3, x: 2.1, ic: 1 }
  };
  /* ícono de un arma espiritual: su cuadro de la tira, sobre un fondo oscuro (el arte es luz sobre negro) */
  function aeIco(id, px, sil) { const W = AE[id], f = typeof AESP !== 'undefined' && AESP.F[id]; const sp = document.createElement('span'); if (!W || !f) return sp; const S = { ae_espada: 5, ae_guadana: 5 }[f.s] || 9, i = f.w;
    sp.className = 'aeic' + (sil ? ' sil' : ''); sp.style.cssText = `width:${px}px;height:${px}px;--c:${W.c};background-image:url(../img/vfx/seq/${f.s}.webp?v=g82),radial-gradient(circle,#1E2436,#0B0E18);background-size:${S * 130}% 130%,100% 100%;background-position:${((i + .5) * 1.3 - .5) / (S * 1.3 - 1) * 100}% 50%,center;background-repeat:no-repeat`; return sp; }
  const CREADOR = false;   /* g86 · a Pablo no le gustó el creador al azar: vuelve la luciérnaga de siempre (el código queda guardado) */
  window.SIN_ARMAS = true; window.SIN_AE = true;   /* g83 · armas espirituales apagadas (pedido de Pablo) */   /* g81 · Pablo: fuera mazos, espadas y demás; vendrán armas espirituales. Los datos (st.arm) no se borran */
  const ARMAS = {
    espina: { n: 'Lanza', d: 'Rápida y filosa: pica de lejos.', c: '#FF85B4', q: 3, dmg: 4, sp: 1.2 },
    aguijon: { n: 'Cuchillo de piedra', d: 'Corto y filoso.', c: '#FFCB3D', q: 4, dmg: 6, sp: .5 },
    bellota: { n: 'Bellota', d: 'Se lanza de lejos: una bellota dura que pega fuerte.', c: '#C9925A', q: 4, dmg: 9, sp: -1, tira: 1 },   /* g57e · se lanza */
    ramita: { n: 'Garrote', d: 'Un palo firme: pega y desvía golpes.', c: '#B98A5A', q: 2, dmg: 3, sp: .5, par: .06 },
    petalo: { n: 'Escudo de hojas', d: 'Frena parte de los golpes.', c: '#FF9AC0', q: 3, dmg: 1, sp: 0, def: .15 },
    gota: { n: 'Cerbatana', d: 'Tira dardos de lejos.', c: '#8FD4FF', q: 3, dmg: 4, sp: 1, tira: 1 },
    pluma: { n: 'Bumerán', d: 'Se lanza de lejos: pega a la ida y otra vez a la vuelta.', c: '#EDF4F0', q: 2, dmg: 2, sp: 2.2, tira: 1 },   /* g57e · ida y vuelta */
    piedra: { n: 'Hacha de piedra', d: 'Un golpe seco que marea.', c: '#B1C4BC', q: 3, dmg: 7, sp: -.5, mar: .15 },
    pinza: { n: 'Maza de púas', d: 'Pesada: mucho daño.', c: '#6FA3FF', q: 5, dmg: 8, sp: 0 }
  };
  const MASC = {
    abeja: { n: 'Zumbi', t: 'abeja', rol: 'Rápida', d: 'Pica seguido y de lejos, poco daño.', c: '#FFD84D', q: 3, hp: 30, dmg: 4, sp: 6, ag: 8, lejos: 1 },
    mariquita: { n: 'Mari', t: 'mariquita de fuego', rol: 'Escudo', d: 'Escupe fuego de lejos, pone escudo a su luciérnaga y la cura un poquito.', c: '#FF6B6B', q: 4, hp: 38, dmg: 4, sp: 4, ag: 5, lejos: 1, quema: .15, escuda: 1 },
    hormigas: { n: 'Hormigas', t: 'tres hormigas', rol: 'Equipo', d: 'Tres hormigas que pegan seguido y tiran piedras.', c: '#C9925A', q: 4, hp: 12, dmg: 2.5, sp: 4, ag: 5, cant: 3, multi: .15, roca: .2 },
    escarabajo: { n: 'Tortuga', t: 'tortuga', rol: 'Tanque', d: 'Lenta y dura: se pone delante de los golpes.', c: '#6FA3FF', q: 5, hp: 80, dmg: 5, sp: 2.5, ag: 1, tanque: 1 },
    avispon: { n: 'Avispón', t: 'avispón eléctrico', rol: 'Veneno', d: 'Rapidísimo: pica con su aguijón eléctrico y envenena de a poco.', c: '#FFCB3D', q: 6, hp: 40, dmg: 6, sp: 5.5, ag: 8, veneno: .35 },
    libelula: { n: 'Libélula', t: 'libélula de agua', rol: 'Agua', d: 'Dispara agua de lejos y moja: el próximo golpe contra la rival pega más.', c: '#4FB3FF', q: 5, hp: 30, dmg: 5, sp: 6, ag: 12, lejos: 1, moja: .35 },
    mantis: { n: 'Mantis', t: 'mantis guerrera', rol: 'Mítica', d: 'La más poderosa: cortes rapidísimos y un tajo en arco que pega a todas.', c: '#8FCB4A', q: 7, hp: 56, dmg: 13, sp: 4.2, ag: 10, arco: .3 },
    grillo: { n: 'Rana', t: 'rana', rol: 'Canta', d: 'Su croar duerme a la rival un ratito.', c: '#C9925A', q: 5, hp: 32, dmg: 3, sp: 4, ag: 5, duerme: 1 },
    /* g36 · compañeros nuevos */
    raton: { n: 'Bellotín', t: 'ratón de hojas', rol: 'Defensor', d: 'Te cuida: ataja golpes con su escudo de bellota y lo lanza como bumerán.', c: '#6FBF5A', q: 4, hp: 46, dmg: 5, sp: 3.5, ag: 6, escudo: .22, lejos: 1 },
    arana: { n: 'Tejedora', t: 'araña del bosque', rol: 'Atrapa', d: 'Su red mágica deja atrapada a la rival.', c: '#B48BFF', q: 5, hp: 34, dmg: 4, sp: 4, ag: 5, atrapa: .2, red: .25, lejos: 1 },
    lagarto: { n: 'Lagartija', t: 'lagartija de hojas', rol: 'Ráfaga', d: 'Rapidísima: pega 2 o 3 veces seguidas.', c: '#FF9A3B', q: 4, hp: 26, dmg: 3, sp: 6.5, ag: 11, multi: .42 },
    escorpion: { n: 'Farolito', t: 'escorpión farol', rol: 'Pesado', d: 'Ataca poco, pero cada pinzazo pega muchísimo y puede quemar.', c: '#FF6B3D', q: 6, hp: 58, dmg: 16, sp: 1.8, ag: 2, quema: .25 },
    oruga: { n: 'Orugui', t: 'oruga hojita', rol: 'Cura', d: 'Casi no pega, pero te cura y cura a tus compañeros.', c: '#5AD594', q: 4, hp: 40, dmg: 2, sp: 3.5, ag: 3, cura: 2 },
    /* g38 · mítico (el «oso» de la Copa) */
    dorado: { n: 'Escarabajo dorado', t: 'escarabajo de oro', rol: 'Mítico', d: 'Armadura de oro: se pone delante, dispara un rayo dorado y protege a su luciérnaga cuando está por caer.', c: '#FFCB3D', q: 7, hp: 82, dmg: 11, sp: 2.8, ag: 3, tanque: 1, rayo: .4 }
  };
  /* g38 · AYUDAS: cada compañero, mientras está en pie, le da algo a su luciérnaga (así todos sirven) */
  const PAS = {
    escarabajo: { red: .07, n: 'Caparazón', d: 'tu luciérnaga recibe 7 % menos de daño' },
    grillo: { esq: .05, n: 'Croar', d: 'tu luciérnaga esquiva 5 % más' },
    abeja: { rap: 1, n: 'Polen veloz', d: '+1 de rapidez para tu luciérnaga' },
    raton: { bloq: .05, n: 'Escudito', d: 'tu luciérnaga bloquea 5 % más' },
    arana: { esqR: .04, n: 'Red pegajosa', d: 'la rival esquiva 4 % menos' },
    lagarto: { contra: .08, n: 'Reflejos', d: 'tu luciérnaga contraataca 8 % más' },
    escorpion: { hDmg: .1, n: 'Farol', d: 'tus hechizos pegan 10 % más' },
    oruga: { cura: .25, red: .03, n: 'Brotes', d: 'tus curas curan 25 % más y recibes 3 % menos de daño' },
    mariquita: { escIni: .08, n: 'Caparazón de fuego', d: 'empiezas la pelea con un escudo' },
    hormigas: { dano: .06, n: 'Trabajo en equipo', d: 'tus golpes pegan 6 % más' },
    avispon: { crit: .06, n: 'Zumbido eléctrico', d: '+6 % de golpes críticos' },
    libelula: { eco: .18, n: 'Eco de agua', d: 'a veces tiras otro hechizo enseguida' },
    mantis: { desp: 1, crit: .04, n: 'Despertar', d: 'con poca vida, tu luciérnaga tira su Definitivo (y +4 % de crítico)' },
    dorado: { red: .1, guard: .2, n: 'Armadura dorada', d: '10 % menos de daño y, una vez, un gran escudo cuando estás por caer' }
  };
  const STN = { fu: ['Fuerza', '#FF8A5B'], ag: ['Agilidad', '#6CCBFF'], ra: ['Rapidez', '#FFE14D'], vi: ['Vida', '#5AD594'] };
  /* efectos de hechizo para la pelea automática  */
  const VIEJOS = { confeti: { d: 8, m: 'ciega' }, abrazo: { heal: 18 }, rayo: { d: 12 }, burbuja: { sh: 24 }, hongo: { d: 15 }, hielo: { d: 18, m: 'quieta' }, fuego: { d: 12, m: 'quema' }, iman: { d: 10 }, tornado: { d: 14, m: 'quieta' }, risa: { m: 'quieta' }, siesta: { m: 'quieta' }, clones: { cl: 2 }, espejo: { sh: 14 }, sapo: { m: 'quieta', d: 4 } };
  /* g33 · BALANCE de la Copa (pedido de Pablo 14/12: más daño de hechizos, críticos, esquivas y bloqueos, que se usen todos, peleas parejas hasta el final).
     Todos los números en un solo lugar; medido con 3.000 peleas simuladas (ver MAPA sección 49). */
  const BAL = { /* g40 · como El Bruto: golpes, esquivas, bloqueos y contras; cada hechizo 1 vez por pelea y fuerte; poción de rocío (MAPA 56) */ vida: 1.6, hProb: .8, hCd: 1, hMult: 1.7, hMin: 12, hEstado: 16, hCura: 2.2, hEsc: 2, hUsos: 3, hRep: 12, dspN: 7, dspDa: 2.6, dspDx: 42, dspRx: 52, hGolpes: 3, hPelea: 5, hMasc: .3, bola: .22, punoP: .5, choca: .4, chocaGap: 3, apoyo: .32, cieloP: .2, cieloGap: 9, cieloMax: 3, ultCarga: 100, hIni: 2, poc: .22, pocVida: .35, hCrit: .14, hCritX: 1.7, hEsqB: .13, hEsqP: .012, hEsqMax: .35,
    esqB: .23, esqP: .02, esqMin: .07, esqMax: .5, bloq: .14, bloqX: .3, crit: .13, contra: .28, aliento: .4, alientoX: 1.5, alientoEsq: .14, empuje: 1.25, hFu: .03, bloqAg: .01, hRar: { 2: 1.12, 3: 1.18, 4: 1.25, 5: 1.35, 6: 1.5, 7: 1.65, 8: 1.8 }, plantaN: 9, plantaX: .44, sangN: 4, sangX: .03, maldN: 3, maldX: .65, maldT: 3, espejoX: 1, espejoP: .35,   /* g58 · Lanza fantasma: 4 turnos sangrando (3 % de su vida cada uno) · Espejo: devuelve el hechizo entero */ frenN: 7, frenX: .55, elecN: 5, elecC: .35, aireN: 5, aireX: .7, aireEsq: .1,   /* g57h · frenesí y buffs de clase */
    tajo3: .97, tajoX: 1.7, tajoChoca: .2, tajoHech: .09, empateV: .12, empateP: .25,   /* g57c · Tajo de luz: 93 % de las peleas trae 3 (si no, 1 o 2); si chocan dos tajos, onda y rayos. Empate: doble K.O. cuando la que gana queda casi sin vida */   /* g56c · los hechizos pegan más según su rareza; la planta dura ~30 s y dispara chiquito */
   
    chq: .85, chqCd: 3, chqGap: 3, chqMax: 3,
    combo: .46, comboMax: .62, chasq: .17, chasqGap: 5, chasqX: .36, mascPausa: .58, comboX: .46 };   /* g46 · combos de básicos: probabilidad (sube con rapidez) y daño de cada golpe */   /* g37 · choques en el aire: probabilidad, la rival responde si su próximo hechizo está casi listo, cada cuántos pasos, máximo por pelea */   /* g36: fuerza también en hechizos (+3 % por punto sobre 3) y agilidad también bloquea (+1 % por punto de diferencia) */
  /* g37 · hechizos que viajan por el aire y pueden chocar (misma tabla que el Duelo) */
  const VIAJA = { fuego: 'fuego', viento: 'viento', vendaval: 'viento', tornado: 'viento', semilla: 'nat', ortigas: 'nat', zarza: 'nat', enjambre: 'luz', hielo: 'agua', cristal: 'luz', polen: 'nat', campana: 'luz', telarana: 'nat' , rayo: 'luz', oleada: 'agua', brasas: 'fuego', granizo: 'agua', relampago: 'luz', ola: 'agua', prisma: 'luz', trueno: 'luz', arcoiris: 'luz', bombas: 'fuego', canon: 'fuego', roca: 'nat', solar: 'luz', flechas: 'nat', pluma: 'viento', abanico: 'viento', meteoros: 'fuego', estrellas: 'luz' };
  /* g41 · qué hace cada compañero cuando ayuda (además de pegar) */
  const APOYO = { escarabajo: ['escudo'], grillo: ['ciega', 'carga'], abeja: ['carga', 'veneno'], raton: ['escudo', 'carga'], arana: ['atrapa'], lagarto: ['furia'], escorpion: ['veneno', 'furia'], oruga: ['cura'],
    mariquita: ['escudo', 'cura'], hormigas: ['carga', 'furia'], avispon: ['veneno', 'ciega'], libelula: ['ciega', 'carga'], mantis: ['furia', 'carga'], dorado: ['escudo', 'carga'] };
  const CIELO = [['fruta', .35], ['escudo', .25], ['estrella', .2], ['trebol', .2]];   /* g41 · ayudas que caen del cielo */
  /* g42 · TIPOS DE LUCIÉRNAGA: se elige al empezar la Copa. Cada uno nace con un atributo alto y sus 10 talentos propios están en talentos.js (g107) */
  const TIPOS = {
    agil: { n: 'Ágil', c: '#6CCBFF', ico: '💨', at: 'ag', mas: 7, d: 'Rapidísima y difícil de tocar.' },
    fuerte: { n: 'Fuerte', c: '#FF8A5B', ico: '💪', at: 'fu', mas: 5, d: 'Sus golpes básicos pegan muchísimo.' },
    maga: { n: 'Maga', c: '#B48BFF', ico: '✨', at: 'ra', mas: 6, d: 'Tira hechizos más seguido y pegan 30 % más.' },
    domadora: { n: 'Domadora', c: '#5AD594', ico: '🐾', at: 'vi', mas: 4, d: 'Sus compañeros pegan y aguantan 22 % más.' },
    guardiana: { n: 'Guardiana', c: '#FFCB3D', ico: '🛡️', at: 'vi', mas: 6, d: 'Bloquea muchos más golpes.' },
    sanadora: { n: 'Sanadora', c: '#FF85B4', ico: '🌙', at: 'vi', mas: 6, d: 'Se cura sola durante la pelea.' }
  };
  const TIPO_ID = { a: 'agil', f: 'fuerte', m: 'maga', d: 'domadora', g: 'guardiana', s: 'sanadora' };
  const AREA = { brasas: 1, meteoros: 1, estrellas: 1, infierno: 1, petalos: 1, granizo: 1, supernova: 1, sagrado: 1, nova: 1 };
  /* g64 · Muro de piedra: frena lo que llega de frente, pero NO lo que cae del cielo (ni lo que aparece encima, como el Chasquido) */
  const AEREO = Object.assign({ rayo: 1, trueno: 1, relampago: 1, tormenta: 1, chasquido: 1, cometa: 1 }, AREA);   /* g58 · el Árbol sagrado explota y salpica */   /* g40 · hechizos que caen sobre todas */
  const GANA_E = { agua: 'fuego', fuego: 'nat', nat: 'rayo', rayo: 'agua', viento: 'magia' };
  /* g45 · habilidades especiales en la Copa (doc de VFX): Chasquido apaga el próximo hechizo (60 %), Esponja se traga el 60 % del próximo hechizo,
     Paso de luciérnaga atraviesa los 2 ataques siguientes, Burbuja atrapadora: un turno quieta (el próximo golpe la revienta y pega 20 % más),
     Urraca: copia un hechizo de la rival para esta pelea (1 uso) o se lo deja gastado */
  const E45 = { esponja: { esp: 1 }, pasoluz: { esp: 1 }, atrapadora: { m: 'quieta', esp: 1 }, urraca: { esp: 1 } };
  function efecto(id) {
    if (E45[id]) return E45[id];
    if (VIEJOS[id]) return VIEJOS[id];
    const s = SP[id], fx = s && s.fx; if (!fx) return { d: 10 };
    const n = fx.k === 'lluvia' || fx.k === 'rayo' ? fx.n || 1 : 1, M = { frozen: 'quieta', sleep: 'quieta', spin: 'quieta', laugh: 'quieta', stun: 'quieta', burn: 'quema', blind: 'ciega' };
    const o = { d: (fx.d || 0) * n, heal: fx.heal, sh: fx.sh, cl: fx.cl, m: M[fx.m] || M[fx.m2] || '' };   /* g33: m2 (Niebla ciega) */
    /* g46 · poderes nuevos */
    if (fx.k === 'multi') { o.multi = fx.n; o.d = fx.d * fx.n; o.roba = fx.roba || 0; }
    if (fx.crece) o.crece = 1; if (fx.enj) o.enj = 1; if (fx.chq) o.chq = 1; if (fx.marca) o.marca = fx.marca; if (fx.met) o.met = 1; if (fx.cielo) o.cielo = fx.cielo; if (fx.agujero) o.agujero = 1; if (fx.ola) o.ola = 1; if (fx.bombas) o.bombas = fx.bombas; if (fx.ortigas) o.ortigas = 1; if (fx.espada) o.espada = 1; if (fx.raiz) o.raiz = 1;   /* g65 */   /* g64 · Enjambre real · Triple juicio · Haz de los Eones */
    if (fx.k === 'invoca') { o.inv = fx.tipo; o.d = 0; if (fx.pulso) o.pulso = 1; }
    if (fx.muro) o.muro = 1; if (fx.vul) o.vul = 1; if (fx.vulT) o.vulT = fx.vulT; if (fx.esq) o.esqY = 1;
    if (fx.drena) { o.drena = fx.drena; o.sangra = 1; } if (fx.k === 'martillo') o.robaT = 1; if (fx.imp) o.imp = 1;   /* g58 */
    if (fx.m === 'poison') o.m = 'veneno'; if (fx.m === 'slow') o.m = 'lento'; if (fx.maldita) o.m = 'maldita';   /* g62 · Sombras vivientes */
    return o;
  }

  /* ---------- azar con semilla ---------- */
  function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hs(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* =====================================================================
     LA PELEA (se calcula entera antes de mostrarla: siempre da lo mismo con la misma semilla)
     ===================================================================== */
  Object.assign(BAL, { tiros: .5, tirosGap: 1, tirosDuelo: .62, tiroX: .58, refl: .05, bola: .1 });   /* g52 · tandas de disparos mucho más seguido (estilo Harry Potter) */   /* g50 · tiroteo y reflejo */
  /* ===== g120 · DESPERTAR DE CLASE (idea de Pablo, estilo Lost Ark): una barra que se llena al pegar y al recibir golpes; al llenarse, una vez por pelea, la clase despierta por 7 de sus turnos (~20 s). Cada clase elige uno de dos antes de pelear ===== */
  const DESP = {
    guardiana: [{ k: 'sombra', n: 'Caparazón de sombra', d: 'Su cuerpo emana rayos negros: devuelve el 40 % del daño que recibe y recibe un 20 % menos.', c: '#9B6BFF', c2: '#1A0B2E' }, { k: 'muralla', n: 'Muralla viva', d: 'Se cubre con un escudo del 30 % de su vida y recibe un 35 % menos de daño.', c: '#6FC8FF', c2: '#0B2A4A' }],
    maga: [{ k: 'arcano', n: 'Ojo arcano', d: 'Todos sus golpes y hechizos pegan como críticos.', c: '#E07BFF', c2: '#2A0B3A' }, { k: 'torrente', n: 'Torrente de hechizos', d: 'Sus hechizos se recargan al instante: lanza uno casi cada turno.', c: '#8F7BFF', c2: '#140B3A' }],
    agil: [{ k: 'danza', n: 'Danza del viento', d: 'Ataca el doble de seguido.', c: '#5AF0D8', c2: '#06302A' }, { k: 'fantasma', n: 'Paso fantasma', d: '+35 % de esquiva y pega un 20 % más.', c: '#BFE8FF', c2: '#0E2236' }],
    fuerte: [{ k: 'titan', n: 'Furia titánica', d: 'Arde en llamas: pega un 60 % más fuerte.', c: '#FF6A2A', c2: '#3A0E04' }, { k: 'rompe', n: 'Rompehuesos', d: 'Cada golpe le rompe la defensa a la rival (recibe un 35 % más).', c: '#FFB02A', c2: '#3A2204' }],
    sanadora: [{ k: 'bendicion', n: 'Bendición', d: 'Se cura el 7 % de su vida en cada turno.', c: '#7DFF9A', c2: '#073A16' }, { k: 'vida', n: 'Luz vital', d: 'Recupera como vida el 45 % del daño que hace.', c: '#FFE27A', c2: '#3A2E07' }],
    domadora: [{ k: 'manada', n: 'Manada salvaje', d: 'Sus compañeros atacan sin descanso y pegan un 60 % más.', c: '#FFA24A', c2: '#3A1A04' }, { k: 'instinto', n: 'Instinto', d: 'Ella y sus compañeros pegan un 30 % más y esquivan un 15 % más.', c: '#B6FF5A', c2: '#1E3A07' }]
  };
  const dspDe = (ty, v) => { const L = DESP[ty] || DESP.domadora; return L[v === 'b' ? 1 : 0]; };
  const dspTy = k => { for (const ty in DESP) if (DESP[ty].some(x => x.k === k)) return ty; return 'guardiana'; };
  const DSPP = ['sombra', 'muralla', 'torrente', 'fantasma', 'rompe', 'instinto', 'vida'], DSP4 = ['sombra', 'muralla'], AUN = { sombra: 4, muralla: 4, arcano: 6, torrente: 6, danza: 6, fantasma: 6, titan: 1, rompe: 1, bendicion: 1, vida: 1, manada: 1, instinto: 1 };   /* g123 · cuadros del aura animada */
  const DPT = { sombra: [0, 7], muralla: [5, 1], arcano: [0, 8], torrente: [9, 8, 0], danza: [4, 6], fantasma: [6, 11, 1], titan: [10, 2], rompe: [10, 2], bendicion: [8, 3, 2], vida: [3, 8], manada: [2, 10], instinto: [4, 2] }, PTI = [];   /* g123 · partículas pintadas por despertar (img/despertar/pt0–11) */   /* g121 · los que ya tienen arte propio; el resto usa el de su clase hasta que llegue el suyo */
  const DIMG = k => { const b = '../img/despertar/', o = DSPP.includes(k), n = o ? k : dspTy(k), q = '.webp?v=g131';
    return { e: b + n + '_e' + q, p: b + n + '_p' + q, f: b + n + '_f' + q, r: b + n + '_r' + q, x: b + n + (DSP4.includes(k) ? '_x' : '_r') + q, em: b + n + '_r' + q, boom: b + n + '_boom' + q, au: AUN[k] ? [...Array(AUN[k]).keys()].map(i => b + k + '_a' + i + q) : [b + n + '_a0' + q] }; };
  const dspPt = i => { if (!PTI[i]) { PTI[i] = new Image(); PTI[i].src = '../img/despertar/pt' + i + '.webp?v=g123'; } return PTI[i]; };
  const dspIco = (k, cl, p) => { const I = DIMG(k), X = dspK(k) || {}; return `<span class="tzds ${cl || ''}" data-dk="${k}" style="--dc:${X.c};--dc2:${X.c2};--p:${p | 0}"><img class="ie" src="${I.e}" alt=""><img class="ip" src="${I.p}" alt=""><img class="if" src="${I.f}" alt=""><img class="ir" src="${I.r}" alt=""><img class="ix" src="${I.x}" alt=""><i class="o"></i></span>`; };
  const dspK = k => { for (const ty in DESP) for (const x of DESP[ty]) if (x.k === k) return x; return null; };
  function simular(A, B, seed) {
    const r = azar(seed), ev = [], U = {};
    const pick = L => L[Math.floor(r() * L.length)];
    function armar(o, side) {
      const f0 = o.f, ty = TIPOS[f0.ty] ? f0.ty : '', TV = TALC.valores(ty, f0.lv | 0), f = ty ? Object.assign({}, f0, { [TIPOS[ty].at]: f0[TIPOS[ty].at] + TIPOS[ty].mas }) : f0, tal = {};   /* g42 · tipo de luciérnaga */
      const hp = Math.round((60 + f.vi * 8 + f.lv * 4) * BAL.vida);
      const u = { id: side + '0', side, side0: side, main: 1, ty, n: o.ln, hp, max: hp, dsK: dspDe(ty, f0.dsp || (r() < .5 ? 'a' : 'b')).k, dsP: 0, fu: f.fu, ag: f.ag, ra: f.ra, lv: f.lv, tal, tv: TV, arm: window.SIN_ARMAS ? [] : (f.arm || []).slice(), ae: window.SIN_AE ? [] : (f.ae || []).filter(k => AE[k]), aw: '', ab: 0, aeN: 0, w: '', sp: (L0 => { for (let i = L0.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L0[i], L0[j]] = [L0[j], L0[i]]; } return L0.slice(0, BAL.hPelea); })(o.hs && o.hs.length ? o.hs.filter(id => SP[id] || VIEJOS[id]) : (o.b || []).filter(id => SP[id] || VIEJOS[id]).slice(0, 4)),   /* g82 · pedido de Pablo: menos hechizos por pelea (hasta 5, al azar entre los que tiene) y más golpes */ cdS: 2, aire: !!tal.aire, sh: 0, cl: 0, quema: 0, quieta: 0, ciega: 0, el: elemDe(o.av), t: r() * .4, mazo: [], ult: '', aliento: false, u: ULT[o.u] ? o.u : 'cometa', usos: {}, poc: 0 };
      u.sp0 = u.sp.slice(); u.vi = f.vi;   /* g112 · para mostrar sus hechizos y atributos en la pelea */
      const L = [u]; let i = 1;
      (f.pet || []).forEach(id => { const m = MASC[id]; if (!m) return; const k = (1 + (TV.llamado || 0) / 100) * (ty === 'domadora' ? 1.22 : 1) * (1 + f.lv * .04) * BAL.vida / 1.3;   /* g39: los compañeros crecen con la vida */ for (let j = 0; j < (m.cant || 1); j++) L.push({ id: side + (i++), side, side0: side, main: 0, pet: id, n: m.cant ? 'Hormiga' : m.n, hp: Math.round(m.hp * k), max: Math.round(m.hp * k), dmg: m.dmg * 1.6 * (1 + (TV.colm || 0) / 100) * (ty === 'domadora' ? 1.22 : 1) * (1 + f.lv * .03), ag: m.ag, sp: m.sp * .62,   /* g40: la luciérnaga es la protagonista: compañeros pegan menos seguido y más fuerte */ quieta: 0, t: r() * .6 + .2 }); });
      { const nh = u.sp.filter(x => x !== 'espejo').length; u.rep = nh > 5 ? Math.max(.62, 5 / nh) : 1; }   /* g64 · con muchos hechizos los usa todos: cada uno pega un poco menos (el total de la pelea queda igual) */
      if (TV.primer) u.t = -1; L.forEach(x => U[x.id] = x); return L;
    }
    const LA = armar(A, 'A'), LB = armar(B, 'B'), M = { A: LA[0], B: LB[0] };
    /* g57c · cuándo sale el Tajo de luz de cada una (turnos propios), con un azar aparte para no mover el resto de la pelea */
    const r2 = azar((seed ^ 0x5BD1) >>> 0), DMG = { A: 0, B: 0 };
    /* g57h · FRENESÍ: una vez por pelea, unos turnos en que las dos tiran básicos sin parar · BUFF de clase: cuerpo eléctrico (más críticos) u ondas de aire azul (más defensa) */
    const frenAt = 14 + Math.floor(r2() * 18); let frenOn = 0, frenN = 0, frenHecho = 0;
    const OFE = { agil: 1, fuerte: 1, maga: 1 }, DEF = { guardiana: 1, sanadora: 1, domadora: 1 };
    for (const m of [M.A, M.B]) { m.buffT = r2() < (OFE[m.ty] ? .78 : DEF[m.ty] ? .22 : .5) ? 'elec' : 'aire'; m.buffAt = 4 + Math.floor(r2() * 9); }
    for (const m of [M.A, M.B]) { const t1 = 1 + (r2() < .5 ? 1 : 0), t2 = t1 + 2, t3 = t2 + 2 + (r2() < .3 ? 1 : 0); m.tajoS = r2() < BAL.tajo3 ? [t1, t2, t3] : r2() < .5 ? [t1, t3] : [t2]; }
    const vivos = s => (s === 'A' ? LA : LB).filter(x => x.hp > 0);
    const snap = () => { const o = {}; for (const k in U) o[k] = Math.max(0, Math.round(U[k].hp)); return o; };
    /* g107 · talentos de clase: valor según su rango (0 = todavía no lo abrió) */
    const tv = (x, id) => x.main && x.tv[id] || 0;
    const hM = a => (a.ty === 'maga' ? 1.3 : 1) * (1 + tv(a, 'fuente') / 100) * (a.metaH ? 1 + tv(a, 'meta') / 100 : 1) * (a.hN === 1 ? 1 + tv(a, 'mente') / 100 : 1);
    const dolor = x => 1 - tv(x, 'aguante') / 100;   /* veneno, fuego y heridas */
    const escT = (x, t, v) => { const n = Math.round(x.max * v / 100); x.sh += n; push({ k: 'talento', a: x.id, t, d: n, sh: n }); };
    /* g38 · ayuda pasiva de los compañeros que siguen en pie */
    const pas = (side, k) => { let v = k === 'cura' ? tv(M[side], 'farol') / 100 : 0; for (const x of (side === 'A' ? LA : LB)) if (!x.main && x.hp > 0 && PAS[x.pet] && PAS[x.pet][k]) v += PAS[x.pet][k]; return v; };
    const petDe = (side, id) => ((side === 'A' ? LA : LB).find(x => !x.main && x.pet === id && x.hp > 0) || {}).id || '';
    const vel = x => x.main ? (x.zumH ? 1 + tv(x, 'zumbido') / 100 : 1) * (3 + (x.ra + pas(x.side, 'rap')) * .35 + (x.w ? ARMAS[x.w].sp : 0)) : x.sp;
    const POP = [];   /* g45 · burbujas reventadas en este evento */
    const push = e => { if (POP.length) e.pop = POP.splice(0); e.hp = snap(); e.es = [Math.round(M.A.sh || 0), Math.round(M.B.sh || 0)]; e.bf = [M.A.elecN || 0, M.A.aireN || 0, M.B.elecN || 0, M.B.aireN || 0]; e.ds = [Math.min(100, Math.round(M.A.dsP || 0)), Math.min(100, Math.round(M.B.dsP || 0)), M.A.dsA ? M.A.dsA.n : 0, M.B.dsA ? M.B.dsA.n : 0]; if (frenOn) e.fren = 1; e.w = { A: M.A.w, B: M.B.w }; ev.push(e); };   /* g56c · escudo de cada una */
    let PASO = 0;   /* g117 · paso actual de la pelea (para el enfriamiento de cada hechizo) */
    const GOLPE_K = { golpe: 1, bola: 1, rafaga: 1, choca: 1, aletazo: 1, pica: 1, contra: 1 }, segH = () => { let n = 0; for (let i = ev.length - 1; i >= 0 && n < 3; i--) { const k = ev[i].k; if (k === 'hech' || k === 'choque' || k === 'ult') n++; else if (GOLPE_K[k]) break; } return n; };   /* g43 · nunca 3 hechizos seguidos sin un golpe en medio */
    function herir(a, b, d, k) {
      if (a !== b && a.side !== b.side) {   /* g107 */
        d *= TALC.aj(M[a.side].ty, M[a.side].lv);
        if (a.main) { const q = b.hp / b.max; if (a.sedN) d *= 1 + a.sedN * tv(a, 'sed') / 100; if (q < .5) d *= 1 + tv(a, 'caza') / 100; if (q < .25) d *= 1 + tv(a, 'ejec') / 100; if (a.fmH) d *= 1 + tv(a, 'furiam') / 100; }
        if (b.main) { d *= 1 - tv(b, 'capa') / 100; if (tv(b, 'vinculo') && vivos(b.side).length > 1) d *= 1 - tv(b, 'vinculo') / 100; }
        /* g120 · despertar activo */
        const dA = M[a.side].dsA, dB = b.main && b.dsA; if (dA) { const k = dA.k; if (a.main) d *= k === 'titan' ? 1.65 : k === 'arcano' ? 1.15 : k === 'instinto' ? 1.4 : k === 'fantasma' ? 1.4 : k === 'rompe' ? 1.15 : 1; else d *= k === 'manada' ? 2.7 : k === 'instinto' ? 1.4 : 1; if (k === 'rompe' && a.main && b.main) b.vul = Math.max(b.vul || 0, 2); }
        if (dB) { if (dB.k === 'sombra') { d *= .8; b.dsRef = 1; } else if (dB.k === 'muralla') d *= .6; }
      }
      if (a.malAct) d *= BAL.maldX;   /* g62 · maldita: sus hechizos pegan menos */
      /* g33 · empuje: la que va perdiendo pega un poco más y la que va ganando un poco menos (peleas parejas hasta el final) */
      if (a !== b && a.side !== b.side) { const pa = M[a.side].hp / M[a.side].max, pb = M[b.side].hp / M[b.side].max; d *= Math.max(.75, Math.min(1.35, 1 + (pb - pa) * BAL.empuje)); }
      if (b.moja && a.side !== b.side) { d *= 1.25; b.moja = 0; }   /* g38 · mojada por la Libélula */
      if (b.vul && a.side !== b.side) d *= 1.35;   /* g46 · Roca gigante: defensa rota */
      if (b.pulsoD && a.side !== b.side) d *= 1 + .03 * b.pulsoD;   /* g64 · Torreta de cristal: cada onda le baja un 3 % la defensa (hasta 30 %) */
      if (b.burb && a.side !== b.side) { d *= 1.5; b.burb = 0; b.quieta = 0; POP.push(b.id); }   /* g45 · la burbuja se revienta y el golpe pega 20 % más */
      if (b.main && b.aireN > 0 && a.side !== b.side) { d *= BAL.aireX; b.aireN--; }   /* g57h · ondas de aire azul */
      if (b.main) { d *= 1 - Math.min(.3, pas(b.side, 'red')); if (b.w === 'petalo') d *= .85; if (b.sh > 0) { const x = a !== b ? 1 + tv(a, 'rompe') / 100 : 1, s = Math.min(b.sh, d * x); b.sh -= s; d -= s / x; } }
      if (!b.main && b.pet && MASC[b.pet].red && r() < MASC[b.pet].red) d *= .5;   /* g36 · Tejedora se cubre con su red */
      d = Math.max(1, Math.round(d)); if (b.main && d >= b.hp && b.hp > 0 && tv(b, 'bastion') && !b.basH) { b.basH = 1; b.basP = 1; d = Math.max(0, b.hp - 1); } b.hp -= d; if (a.side !== b.side) DMG[a.side] += d;
      if (a.side !== b.side) {   /* g120 · la barra de despertar: se llena al pegar y al recibir */
        const pa = M[a.side]; if (!pa.dsH) pa.dsP = (pa.dsP || 0) + (a.main ? BAL.dspDa : 1) + d / b.max * BAL.dspDx; if (b.main && !b.dsH) b.dsP = (b.dsP || 0) + d / b.max * BAL.dspRx;
        if (b.dsRef) { b.dsRef = 0; if (a.hp > 0) { const rd = Math.max(1, Math.round(d * .4)); a.hp -= rd; DMG[b.side] += rd; } }
        if (pa.dsA && pa.dsA.k === 'vida' && a.main) pa.hp = Math.min(pa.max, pa.hp + Math.round(d * .45)); }
      return d;
    }
    /* mazo: los hechizos salen sin repetirse hasta usarlos todos (después se mezcla otra vez) */
    /* g40 · como en El Bruto: un hechizo es un golpe especial, no un ataque más: hasta 2 veces cada uno por pelea, con varios turnos de golpes entre uno y otro, y primero los que menos usó */
    const quedan = a => a.sp.filter(id => id !== 'espejo' && (a.usos[id] || 0) < BAL.hUsos + (tv(a, 'fuente') ? 1 : 0) + (a.dsA && a.dsA.k === 'torrente' ? 1 : 0) && !(a.cdSp && a.cdSp[id] > PASO && !(a.dsA && a.dsA.k === 'torrente')) && !(efecto(id).heal && !efecto(id).d && a.hp > a.max * (a.usos[id] ? .6 : .92)));
    /* g64 · pedido de Pablo: en cada pelea usa TODOS sus hechizos al menos una vez (sin spamear: siempre un golpe en el medio) */
    const sinUsar = a => a.sp.filter(id => id !== 'espejo' && !a.usos[id] && !(efecto(id).heal && !efecto(id).d && a.hp > a.max * .92)).length;
    /* g69 · apuro: hechizos sin usar contra lo que le queda de pelea (si es > 1, no le alcanzan los turnos y los apura; si no, deja lugar a golpes, armas y reflejos) */
    const apuro = a => { const f = sinUsar(a); if (!f) return 0; const o = M[a.side === 'A' ? 'B' : 'A'], fr = Math.min(a.hp / a.max, o.hp / o.max); return f / (1 + fr * 4) * (fr < .5 ? 1.7 : 1); };   /* g69 · al final de la pelea apura los que faltan */
    function sacar(a) {
      /* g117 · pedido de Pablo: como en El Bruto, los hechizos salen al azar y pueden repetirse (hasta 3 veces), pero cada uno se enfría unos turnos y siempre hay golpes en el medio: no se siente spam. Los que todavía no usó tienen más chance */
      let Q = quedan(a); if (Q.length > 1) Q = Q.filter(x => x !== a.ult); 
      if (Q.length) { let tw = 0; const W = Q.map(x => (tw += a.usos[x] ? (BAL.hUsos + 1 - a.usos[x]) * .5 : 2)); const t = r() * tw; const id = Q[Math.max(0, W.findIndex(w => w > t))]; a.usos[id] = (a.usos[id] || 0) + 1; (a.cdSp || (a.cdSp = {}))[id] = PASO + BAL.hRep; return a.ult = id; }
      if (!a.mazo.length) { a.mazo = a.sp.slice(); for (let i = a.mazo.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a.mazo[i], a.mazo[j]] = [a.mazo[j], a.mazo[i]]; } if (a.mazo.length > 1 && a.mazo[a.mazo.length - 1] === a.ult) [a.mazo[0], a.mazo[a.mazo.length - 1]] = [a.mazo[a.mazo.length - 1], a.mazo[0]]; }
      let id = a.mazo.pop();
      /* las curas no se gastan con la vida casi llena: vuelve al fondo y sale otro */
      if (a.mazo.length && efecto(id).heal && !efecto(id).d && a.hp > a.max * .8) { a.mazo.unshift(id); id = a.mazo.pop(); }
      return a.ult = id;
    }
    /* último aliento: con poca vida pega más fuerte y esquiva más (las peleas se dan vuelta) */
    function aliento(b) { if (b.main && !b.aliento && b.hp > 0 && b.hp < b.max * BAL.aliento) { b.aliento = true; push({ k: 'aliento', a: b.id }); } }
    function dspFirma(a, b) {   /* g127 · cada despertar hace algo que se VE al activarse (Pablo: «la ágil explota y no hace nada») */
      const k = a.dsK; if (!b || b.hp <= 0) return;
      if (k === 'bendicion' || k === 'vida') { const c = Math.round(a.max * (k === 'bendicion' ? .1 : .08)); a.hp = Math.min(a.max, a.hp + c); push({ k: 'cura', a: a.id, b: a.id, d: c }); if (k === 'bendicion') return; }
      if (k === 'muralla') return;
      const F = { danza: [7, .75], fantasma: [4, 1.05], titan: [3, 1.1], rompe: [4, .85], arcano: [3, 1.3], torrente: [2, .8], sombra: [3, 1.05], manada: [4, 1.6], instinto: [4, .95], vida: [3, .8] }[k] || [3, 1];
      const hits = [], tipos = [], T3 = a.w ? ['arma'] : ['ala', 'puno', 'bola'];
      for (let j = 0; j < F[0] && b.hp > 0; j++) { tipos.push(a.w ? 'arma' : T3[j % 3]); if (b.muro) { b.muro--; hits.push(-1); continue; } if (r() < .05) { hits.push(0); continue; }
        if (k === 'rompe') b.vul = Math.max(b.vul || 0, 3);
        const d = (a.w ? 4 + a.fu * 1.3 + ARMAS[a.w].dmg : 3.5 + a.fu * 1.2) * BAL.comboX * F[1] * (.9 + r() * .2) * (1 + a.lv * .015) * (1 + pas(a.side, 'dano')); hits.push(herir(a, b, d)); }
      push({ k: 'combo', a: a.id, b: b.id, hits, tipos, el: a.el, arma: a.w, d: hits.reduce((x, y) => x + Math.max(0, y), 0), dsp: k }); despues(b); }
    function despues(b) {
      aliento(b);
      if (b.main && b.aire && b.hp > 0 && b.hp < b.max * .25) { b.aire = false; const c = Math.round(b.max * .25); b.hp += c; push({ k: 'aire', a: b.id, d: c }); }
      if (b.main && !b.guardH && b.hp > 0 && b.hp < b.max * .3 && pas(b.side, 'guard')) { b.guardH = 1; const s2 = Math.round(b.max * pas(b.side, 'guard')); b.sh += s2; push({ k: 'escudo', a: petDe(b.side, 'dorado'), b: b.id, sh: s2, gran: 1 }); }   /* g38 · Armadura dorada */
      /* g107 · talentos que saltan cuando le bajan la vida */
      if (b.basP) { b.basP = 0; escT(b, 'bastion', tv(b, 'bastion')); }
      if (b.main && b.hp > 0) { const q = b.hp / b.max;
        if (q < .4 && tv(b, 'muralla') && !b.murH) { b.murH = 1; b.muralla = tv(b, 'muralla'); push({ k: 'talento', a: b.id, t: 'muralla', n: b.muralla }); }
        if (q < .5 && tv(b, 'viento') && !b.vientoH) { b.vientoH = 1; b.suerte = (b.suerte || 0) + tv(b, 'viento'); push({ k: 'talento', a: b.id, t: 'viento', n: tv(b, 'viento') }); }
        if (q < .5 && tv(b, 'barrera') && !b.barH) { b.barH = 1; escT(b, 'barrera', tv(b, 'barrera')); }
        if (q < .5 && tv(b, 'coraza') && !b.corH) { b.corH = 1; escT(b, 'coraza', tv(b, 'coraza')); }
        if (q < .6 && tv(b, 'manto') && !b.manH) { b.manH = 1; escT(b, 'manto', tv(b, 'manto')); }
        if (q < .35 && tv(b, 'meta') && !b.metaH) { b.metaH = 1; push({ k: 'talento', a: b.id, t: 'meta' }); }
        if (q < .3 && tv(b, 'zumbido') && !b.zumH) { b.zumH = 1; push({ k: 'talento', a: b.id, t: 'zumbido' }); }
        if (q < .35 && tv(b, 'eclipse') && !b.ecH) { b.ecH = 1; const c = Math.round(Math.min(b.max - b.hp, b.max * tv(b, 'eclipse') / 100 * (1 + pas(b.side, 'cura')))), o = M[b.side === 'A' ? 'B' : 'A']; b.hp += c; o.ciega = 2; push({ k: 'talento', a: b.id, t: 'eclipse', d: c }); } }
      if (b.main && b.hp <= 0 && tv(b, 'luna') && !b.lunaH) { b.lunaH = 1; b.hp = Math.round(b.max * tv(b, 'luna') / 100); push({ k: 'talento', a: b.id, t: 'luna', d: b.hp }); }
      if (b.hp <= 0 && !b.main) { const o = M[b.side]; if (tv(o, 'furiam') && o.hp > 0) o.fmH = 1; if (tv(o, 'revive') && !o.revH && o.hp > 0) { o.revH = 1; b.hp = Math.round(b.max * tv(o, 'revive') / 100); push({ k: 'talento', a: o.id, b: b.id, t: 'revive' }); return; } push({ k: 'muere', a: b.id }); }
    }
    function blanco(a) {
      const en = a.side === 'A' ? 'B' : 'A', L = vivos(en), main = M[en];
      const tq = L.find(x => !x.main && MASC[x.pet].tanque);
      if (tq && r() < .35) return tq;
      if (main.hp > 0 && (r() < .7 || L.length === 1)) return main;
      return pick(L);
    }
    /* g37 · CHOQUE EN EL AIRE: la rival contesta con un hechizo que también viaja y se encuentran en el medio.
       Se resuelve con la tabla del Duelo (peso = rareza + 2 por ventaja de elemento). */
    let chqN = 0, chqP = -99, chocaP = -99, cieloP = -99, cieloN = 0, tirosP = -99;
    /* g50 · Reflejo: al cubrirse devuelve el disparo. Más con agilidad alta, siendo Guardiana, con el escudo de pétalo o el talento Corteza */
    const refl = (y, x) => !y.main || y.vul ? 0 : Math.max(.01, BAL.refl + Math.max(-.03, Math.min(.06, (y.ag - x.ag) * .006)) + (y.ty === 'guardiana' ? .06 : 0) + tv(y, 'espejoC') / 100 + (y.w === 'petalo' ? .04 : 0));
    /* g41 · apoyo de un compañero: devuelve el evento o null si no sirve ahora */
    function apoyo(a) {
      const L = APOYO[a.pet]; if (!L) return null; const t = L[Math.floor(r() * L.length)], own = M[a.side], en = M[a.side === 'A' ? 'B' : 'A'];
      if (own.hp <= 0 || en.hp <= 0) return null;
      if (t === 'escudo') { const v = Math.round(6 + own.lv * .6); own.sh += v; return { k: 'apoyo', t, a: a.id, b: own.id, v }; }
      if (t === 'cura') { if (own.hp > own.max * .85) return null; const v = Math.round(Math.min(own.max - own.hp, own.max * .06 * (1 + pas(a.side, 'cura')))); own.hp += v; return { k: 'apoyo', t, a: a.id, b: own.id, v }; }
      if (t === 'carga') { own.carga = Math.min(BAL.ultCarga, (own.carga || 0) + 25); return { k: 'apoyo', t, a: a.id, b: own.id, v: 25, c: own.carga }; }
      if (t === 'furia') { own.furia = 2; return { k: 'apoyo', t, a: a.id, b: own.id }; }
      if (t === 'veneno') { en.ven = 3; en.venD = Math.max(en.venD || 1, 2); return { k: 'apoyo', t, a: a.id, b: en.id }; }
      if (t === 'ciega') { en.ciega = 2; return { k: 'apoyo', t, a: a.id, b: en.id }; }
      if (t === 'atrapa') { if (en.quieta > 0) return null; en.quieta = 1; return { k: 'apoyo', t, a: a.id, b: en.id }; }
      return null;
    }
    let AF = 1;   /* g111 · afinidad: el hechizo de la rama de tu clase rinde un 10 % más (NW_RAMAS.AFIN) */
    const rarX = id => (BAL.hRar[(typeof SP !== 'undefined' && SP[id] && SP[id].q) || 3] || 1) * AF;   /* g56c */
    const baseDe = fx => fx.d ? BAL.hMin + fx.d * BAL.hMult : fx.m ? BAL.hEstado : BAL.hMin;
    const dmgH = (c, base) => base * (c.rep || 1) * (1 + c.lv * .02) * (1 + Math.max(0, c.fu - 3) * BAL.hFu) * (.9 + r() * .2) * (c.aliento ? BAL.alientoX : 1);
    const pesoC = (x, y) => { const e1 = VIAJA[x], e2 = VIAJA[y]; let p = (SP[x] || {}).q || 3; if (GANA_E[e1] === e2) p += 2; if (e1 === 'fuego' && e2 === 'viento') p += 2; return p; };
    const marcaC = (c, fx) => { if (fx.m === 'quema') c.quema = 3; if (fx.m === 'quieta') c.quieta = 1; if (fx.m === 'ciega') c.ciega = 2; };
    const parp = c => tv(c, 'tornasol') / 100;   /* g107 · Reflejo tornasol */
    const esqH = (c, de) => !c.sinEsq && r() < Math.max(.03, Math.min(BAL.hEsqMax, BAL.hEsqB + (c.ag - de.ag) * BAL.hEsqP + (c.aliento ? BAL.alientoEsq : 0) + parp(c) - tv(de, 'prisma') / 100));
    /* g45 · Esponja de luz: se traga el 60 % del hechizo; vuelve mitad cura y mitad carga del Definitivo */
    function absorbe(b, d, e) { if (!b.main || !b.esp || d <= 0) return d; const ab = d * .6; b.esp--; e.espQ = b.esp; const cu = Math.round(Math.min(b.max - b.hp, ab / 2)); b.hp += cu; b.carga = Math.min(BAL.ultCarga, (b.carga || 0) + ab / 2 / b.max * 200); e.esp = Math.round(ab); e.espCura = cu; e.espDe = b.id; return d - ab; }
    /* g46 · poderes nuevos: muro, invocaciones y ráfagas de varios golpes (cada uno se puede esquivar) */
    function esp46(a, b, id, fx, e) {
      if (fx.muro) { a.muro = 4; a.muroT = 6; e.muroPone = 1; return; }   /* g64 · aguanta 4 ataques y dura 6 turnos suyos (cerca de 30 s) */
      if (fx.inv) { a.inv = { t: fx.inv, n: fx.inv === 'planta' ? BAL.plantaN : fx.pulso ? 10 : 3, pulso: fx.pulso ? 1 : 0 }; e.invPone = fx.inv; if (fx.pulso) e.pulso = 1; return; }
      const n = fx.multi, por = (BAL.hMin + fx.d * BAL.hMult) / n * .9 * rarX(id); let tot = 0; e.hits = []; e.fal = [];
      for (let i = 0; i < n && b.hp > 0; i++) {
        if (b.muro && !AEREO[id]) { b.muro--; e.hits.push(0); e.fal.push('muro'); continue; }
        if (b.tpN) { b.tpN--; e.hits.push(0); e.fal.push('tp'); continue; }
        if (b.suerte) { b.suerte--; e.hits.push(0); e.fal.push('suerte'); continue; }
        if (b.cl > 0) { b.cl--; e.hits.push(0); e.fal.push('clon'); continue; }
        if (r() < .15 + parp(b) * .5 + (b.aliento ? .05 : 0)) { e.hits.push(0); e.fal.push('esq'); continue; }
        const pz = fx.met ? [.55, .65, .78, .92, 1.08, 2.0][i] || 1 : fx.chq ? [.55, .85, 1.6 * (e.hits[1] > 0 ? 1.3 : 1)][i] : fx.enj ? .75 + .075 * (e.defB || 0) : 1;   /* g64 · Triple juicio: cada chasquido más fuerte (la Ruptura le suma al Cataclismo) · Enjambre: cada picadura que entra le baja la defensa */
        let d = dmgH(a, por) * pz * (fx.crece ? .7 + .15 * i : 1) * (1 + pas(a.side, 'hDmg')) * hM(a); d *= 1 - tv(b, 'arcano') / 100; if (tot + d > b.max * .45) d = Math.max(1, b.max * .45 - tot); d = absorbe(b, d, e);
        const dd = herir(a, b, d); tot += dd; e.hits.push(dd); e.fal.push(''); if (fx.enj) e.defB = (e.defB || 0) + 1;
      }
      e.d = tot; if (fx.roba && tot) { const x = Math.min(b.carga || 0, 20); b.carga = (b.carga || 0) - x; a.carga = Math.min(BAL.ultCarga, (a.carga || 0) + 20); e.roba = 1; }
      if (fx.m === 'ciega' && tot) b.ciega = 2;
      if (fx.met && tot && b.main) { b.lava = 3; b.lavaD = dmgH(a, BAL.hMin * .32); b.lavaDe = a.id; e.lava = 1; }   /* g65 · el suelo queda ardiendo */
      else if (fx.m === 'quema' && tot && b.main) { b.quema = 3; e.quema = 1; }
      if (fx.enj && b.main && (e.defB || 0) >= 5) { b.vul = Math.max(b.vul || 0, 2); e.vul = 1; }   /* g64 · Enjambre real: defensa rota */
      if (fx.chq && b.hp > 0 && b.sp.length && e.hits[0] > 0 && r() < .35) { b.apaga = 1; e.apaga = 1; }   /* g64 · el primer chasquido a veces le apaga el próximo hechizo (como el Chasquido de antes) */
      if (fx.m === 'maldita' && tot && b.main) { b.mald = BAL.maldN; b.sinEsq = BAL.maldT + 1; e.maldita = 1; }   /* g62 · Sombras vivientes: queda maldita */   /* g59 · Latigazo infernal: queda ardiendo */
    }
    /* g45 · las 5 habilidades especiales */
    function esp45(a, b, id, e) {
      if (id === 'esponja') { a.esp = 2; a.espN = 10; e.espPone = 1; return; }   /* en la Copa se traga los 2 hechizos siguientes */
      if (id === 'pasoluz') { a.tpN = 3; a.tpT = 5; e.tpPone = 1; return; }
      if (b.anula) { b.anula = 0; e.anula = 1; return; }
      if (b.tpN) { b.tpN--; e.esq = 1; e.tp = 1; return; }
      if (b.suerte) { b.suerte--; e.esq = 1; e.suerte = 1; return; }
      if (b.cl > 0) { b.cl--; e.clon = 1; return; }
      if (esqH(b, a)) { e.esq = 1; if (parp(b)) e.parp = 1; return; }
      if (id === 'chasquido') { let d = dmgH(a, BAL.hMin + 6 * BAL.hMult); d *= 1 - tv(b, 'arcano') / 100; d = absorbe(b, d, e); e.d = herir(a, b, d); if (b.hp > 0 && b.sp.length && r() < .6) { b.apaga = 1; e.apaga = 1; } return; }
      if (id === 'atrapadora') { if (r() < .15) { e.plop = 1; return; } e.d = herir(a, b, absorbe(b, dmgH(a, BAL.hMin * 1.05), e)); b.quieta = Math.max(b.quieta || 0, 2); b.burb = 1; e.burb = 1; return; }   /* la burbuja aprieta un poco */
      if (id === 'urraca') {
        { let d = dmgH(a, BAL.hMin * (a.roboH ? 1.8 : 1.6)); d = absorbe(b, d, e); e.d = herir(a, b, d); if (a.roboH) { e.pico = 1; return; } }   /* la urraca también da un picotazo */
        const L = b.sp.filter(x => x !== 'urraca' && a.sp.indexOf(x) < 0 && SP[x]); if (!L.length) { e.uy = 1; return; }
        a.roboH = 1; const x = pick(L), y = r(); e.sid = x;
        if (y < .6) { a.sp.push(x); a.usos[x] = Math.max(0, BAL.hUsos - 1 + (tv(a, 'fuente') ? 1 : 0)); e.robo = x; }
        else if (y < .85) { b.usos[x] = (b.usos[x] || 0) + 1; e.bloqR = x; }
        else e.uy = 1;
      }
    }
    function choque(a, b, id, fx, base, id2) {
      const fx2 = efecto(id2), base2 = baseDe(fx2);
      b.cdS = BAL.hCd; const im = b.mazo.indexOf(id2); if (im >= 0) b.mazo.splice(im, 1); b.ult = id2;
      const pa = pesoC(id, id2), pb = pesoC(id2, id), dif = Math.abs(pa - pb), x = r();
      const t = dif <= 1 ? (x < .5 ? 'kaboom' : x < .75 ? 'cruzan' : 'anulan') : dif <= 3 ? (x < .25 ? 'kaboom' : x < .75 ? 'parcial' : x < .9 ? 'rebote' : 'anulan') : (x < .1 ? 'kaboom' : x < .8 ? 'parcial' : 'rebote');
      const e = { k: 'choque', a: a.id, b: b.id, sp: id, sp2: id2, t, dA: 0, dB: 0 };
      if (t === 'kaboom') { e.dB = herir(a, b, Math.max(3, .4 * dmgH(a, base))); e.dA = herir(b, a, Math.max(3, .4 * dmgH(b, base2))); }
      else if (t === 'cruzan') {
        if (b.cl > 0) { b.cl--; e.clonB = 1; } else if (esqH(b, a)) e.esqB = 1; else { e.dB = herir(a, b, dmgH(a, base)); marcaC(b, fx); }
        if (a.cl > 0) { a.cl--; e.clonA = 1; } else if (esqH(a, b)) e.esqA = 1; else { e.dA = herir(b, a, dmgH(b, base2)); marcaC(a, fx2); }
      } else if (t === 'parcial' || t === 'rebote') {
        const fu = pa >= pb ? a : b, de = fu === a ? b : a, ff = fu === a ? fx : fx2, fb = fu === a ? base : base2, df = fu === a ? fx2 : fx, db = fu === a ? base2 : base;
        let d;
        if (t === 'parcial') { const mult = Math.max(.3, 1 - Math.min(pa, pb) / Math.max(pa, pb)); d = herir(fu, de, dmgH(fu, fb) * mult + 3); if (mult >= .5) marcaC(de, ff); }
        else { d = herir(fu, de, dmgH(fu, fb)); marcaC(de, ff); const d2 = herir(de, de, .5 * dmgH(de, db)); marcaC(de, df); d += d2; e.reb = d2; }
        e.gana = fu.id; if (de === a) e.dA = d; else e.dB = d;
      }
      push(e);
    }
    for (const sd of ['A', 'B']) if (tv(M[sd], 'luz')) { const s2 = Math.round(M[sd].max * tv(M[sd], 'luz') / 100); M[sd].sh += s2; push({ k: 'escudo', a: '', b: M[sd].id, sh: s2, luz: 1 }); }   /* g42 · escudo de luz */
    for (const sd of ['A', 'B']) { const v = pas(sd, 'escIni'); if (v) { const s2 = Math.round(M[sd].max * v); M[sd].sh += s2; push({ k: 'escudo', a: petDe(sd, 'mariquita'), b: M[sd].id, sh: s2 }); } }   /* g38 · Caparazón de fuego */
    for (let paso = 0; paso < 260; paso++) { AF = 1; PASO = paso;   /* g39: más vida → más pasos */
      if (M.A.hp <= 0 || M.B.hp <= 0) break;
      if (!frenHecho && paso >= frenAt) { frenHecho = 1; push({ k: 'frenesi', ini: 1 }); frenOn = 1; frenN = BAL.frenN; }   /* g57h */
      const vs = vivos('A').concat(vivos('B')); vs.sort((x, y) => x.t - y.t); const a = vs[0]; a.t += 10 / vel(a) * (a.main && a.dsA ? (a.dsA.k === 'danza' ? .5 : a.dsA.k === 'fantasma' ? .8 : 1) : 1); if (a.main) a.turnoM = (a.turnoM || 0) + 1;
      if (!a.main && !(M[a.side].dsA && M[a.side].dsA.k === 'manada') && r() < (M[a.side].ty === 'domadora' ? .12 : BAL.mascPausa)) continue;   /* g119 · pedido de Pablo: menos turnos de compañeros, más intercambio de básicos entre las dos */   /* g57c */
      if (a.main && a.esp && --a.espN <= 0) { a.esp = 0; push({ k: 'espFin', a: a.id }); }   /* g45 · la esponja se seca */
      if (a.main && a.tpN && --a.tpT <= 0) a.tpN = 0;
      if (a.main && a.vul) a.vul--;   /* g46 */
      if (a.main && a.dsA) { if (--a.dsA.n <= 0) { push({ k: 'despFin', a: a.id, t: a.dsA.k }); a.dsA = null; } else if (a.dsA.k === 'bendicion' && a.hp > 0) a.hp = Math.min(a.max, a.hp + Math.round(a.max * .055)); }
      if (a.main && !a.dsH && (a.dsP || 0) >= 100 && a.hp > 0 && M[a.side === 'A' ? 'B' : 'A'].hp > 0 && !(M[a.side === 'A' ? 'B' : 'A'].dsA && M[a.side === 'A' ? 'B' : 'A'].dsA.n > BAL.dspN - 3)) {   /* g122 · nunca los dos a la vez: espera 3 turnos del rival */   /* g120 · ¡DESPIERTA! gasta el turno en el estallido */
        a.dsH = 1; a.dsP = 100; a.dsA = { k: a.dsK, n: BAL.dspN }; if (a.dsK === 'muralla') a.sh += Math.round(a.max * .36); if (a.dsK === 'torrente') a.cdSp = {};
        push({ k: 'despierta', a: a.id, t: a.dsK }); dspFirma(a, M[a.side === 'A' ? 'B' : 'A']); continue; }
      if (a.main && a.muroT && --a.muroT <= 0) { a.muroT = 0; if (a.muro) { a.muro = 0; push({ k: 'muroFin', a: a.id }); } }   /* g64 · pasan los 30 s: el muro se desmorona */
      if (a.main && a.inv && a.inv.n > 0) {   /* g46 · la planta o la torreta atacan solas (no gasta el turno) */
        const b0 = M[a.side === 'A' ? 'B' : 'A']; if (b0.hp > 0 && a.inv.pulso) {   /* g64 · Torreta de cristal · Pulso de la vida: onda que pega a todas las rivales, les baja la defensa y cura a toda la familia */
          a.inv.n--; const ev2 = { k: 'invoca', a: a.id, b: b0.id, t: 'torreta', pulso: 1, ola: 10 - a.inv.n, fin: a.inv.n <= 0 ? 1 : 0, hitsP: [], curas: [], d: 0 };
          for (const o of vivos(b0.side)) { if (o.main && o.muro) { o.muro--; ev2.hitsP.push([o.id, 0, 'muro']); continue; } if (o.main && o.tpN) { o.tpN--; ev2.hitsP.push([o.id, 0, 'tp']); continue; } if (r() < (o.main ? .1 : .05)) { ev2.hitsP.push([o.id, 0, 'esq']); continue; }
            const dd = herir(a, o, absorbe(o, dmgH(a, BAL.hMin * (o.main ? .33 : .26)), ev2)); ev2.hitsP.push([o.id, dd, '']); if (o.main) { ev2.d = dd; o.pulsoD = Math.min(10, (o.pulsoD || 0) + 1); ev2.def = o.pulsoD; } }
          for (const o of vivos(a.side)) { const v = Math.round(Math.min(o.max - o.hp, o.max * (o.main ? .024 : .05) + 1)); if (v > 0) { o.hp += v; ev2.curas.push([o.id, v]); } }
          if (ev2.fin) for (const o of vivos(b0.side)) o.pulsoD = 0;   /* se va la torreta: vuelve la defensa */
          push(ev2); for (const [x] of ev2.hitsP) despues(U[x]); if (M.A.hp <= 0 || M.B.hp <= 0) break; }
        else if (b0.hp > 0) { a.inv.n--; const ev2 = { k: 'invoca', a: a.id, b: b0.id, t: a.inv.t, fin: a.inv.n <= 0 ? 1 : 0 };
          if (b0.muro) { b0.muro--; ev2.muro2 = 1; } else if (b0.tpN) { b0.tpN--; ev2.esq = 1; ev2.tp = 1; } else if (r() < .15) ev2.esq = 1; else ev2.d = herir(a, b0, absorbe(b0, dmgH(a, BAL.hMin * (a.inv.t === 'torreta' ? .8 : BAL.plantaX)), ev2));
          push(ev2); despues(b0); if (M.A.hp <= 0 || M.B.hp <= 0) break; } }
      if (a.quieta > 0 && !a.burb && tv(a, 'firme') && r() < tv(a, 'firme') / 100) a.quieta = 0;   /* g107 · Pies firmes */
      if (a.main && a.hp > 0 && a.hp < a.max * .5 && tv(a, 'fase')) a.hp = Math.min(a.max, a.hp + a.max * tv(a, 'fase') / 100 * (1 + pas(a.side, 'cura')));   /* g107 · Fase lunar */
      if (a.quieta > 0) { a.quieta--; const bb = a.burb && a.quieta <= 0; if (bb) a.burb = 0; push({ k: 'quieta', a: a.id, burb: bb ? 1 : 0, flota: a.burb ? 1 : 0 }); continue; }
      if (a.main && a.quema > 0) { a.quema--; const d = herir(a, a, 3 * dolor(a)); push({ k: 'quema', a: a.id, d }); despues(a); if (a.hp <= 0) break; }
      a.malAct = 0; if (a.sinEsq > 0) a.sinEsq--;   /* g62 */
      if (a.main && a.sang > 0) { a.sang--; const d = Math.max(2, Math.round(a.max * BAL.sangX * dolor(a))); a.hp -= d; DMG[a.side === 'A' ? 'B' : 'A'] += d; push({ k: 'sangra', a: a.id, d, fin: a.sang ? 0 : 1 }); despues(a); if (a.hp <= 0) break; }   /* g58 · Lanza fantasma */
      if (a.main && a.lava > 0) { a.lava--; const cr = r() < .22, d = herir(U[a.lavaDe] || a, a, a.lavaD * dolor(a) * (cr ? 1.7 : 1)); push({ k: 'lava', a: a.id, d, crit: cr ? 1 : 0, fin: a.lava ? 0 : 1 }); despues(a); if (a.hp <= 0) break; }   /* g65 · suelo en llamas */
      if (a.main && a.corte > 0) { a.corte--; const d = herir(U[a.corteDe] || a, a, a.corteD * dolor(a)); push({ k: 'corte', a: a.id, d, fin: a.corte ? 0 : 1 }); despues(a); if (a.hp <= 0) break; }   /* g65 · el corte de la Espada sagrada sigue quemando */
      if (a.cielo) {   /* g69 · Danza celestial: en cada turno suyo llueven estrellas (no le gasta el turno); la intensidad sube; el último es la Nova celestial */
        const cz = a.cielo; cz.k++; const o = M[a.side === 'A' ? 'B' : 'A'], vs = vivos(o.side);
        if (cz.k < cz.n && o.hp > o.max * .2) { const fin = cz.k >= cz.n - 3, combo = r() < .22, ns = 1 + (cz.k > 4 ? 1 : 0) + (fin ? 1 : 0), ev3 = { k: 'estrellas', a: a.id, ola: cz.k, n: cz.n, hits: [], combo: combo ? 1 : 0, dim: cz.dim };
          for (let i = 0; i < ns + (combo ? 2 : 0); i++) { const t0 = r() < .7 || vs.length < 2 ? o : vs[Math.floor(r() * vs.length)]; if (t0.hp <= 0) continue; const gig = fin && r() < .45, cr = r() < .2;
            if (r() < (t0.main ? .12 : .06)) { ev3.hits.push([t0.id, 0, 0, gig ? 1 : 0]); continue; }
            const d = herir(a, t0, absorbe(t0, dmgH(a, BAL.hMin * (t0.main ? .2 : .15)) * (gig ? 1.9 : 1) * (combo && i >= ns ? 1.35 : 1) * (cr ? 1.7 : 1), ev3)); ev3.hits.push([t0.id, d, cr ? 1 : 0, gig ? 1 : 0]); }
          push(ev3); for (const [x] of ev3.hits) despues(U[x]); if (M.A.hp <= 0 || M.B.hp <= 0) break; }
        else if (o.hp > 0) { a.cielo = null; const ev3 = { k: 'novaC', a: a.id, b: o.id, hits: [], dim: cz.dim };
          for (const t0 of vs) { if (t0.hp <= 0) continue; const d = herir(a, t0, absorbe(t0, Math.min(t0.max * (t0.main ? .28 : .4), dmgH(a, BAL.hMin * (t0.main ? 1.5 : .8)) * rarX('estrellas')), ev3)); ev3.hits.push([t0.id, d]); }
          push(ev3); for (const [x] of ev3.hits) despues(U[x]); if (M.A.hp <= 0 || M.B.hp <= 0) break; }
        else a.cielo = null; }
      if (a.main && a.marca) { if (a.marca.n-- <= 0) { const mk = a.marca; a.marca = null; const d = herir(U[mk.a] || a, a, mk.d); push({ k: 'marca', a: mk.a, b: a.id, d }); despues(a); if (a.hp <= 0) break; } }   /* g64 · la marca de luz explota */
      if (a.main && a.ven > 0) { a.ven--; const d = herir(a, a, (1 + (a.venD || 1)) * dolor(a)); push({ k: 'veneno', a: a.id, d }); if (!a.ven) a.venD = 0; despues(a); if (a.hp <= 0) break; }   /* g38 · veneno del Avispón */
      /* g41 · ayudas del cielo: caen cerca de la que va perdiendo (casi siempre) */
      if (paso > 4 && paso - cieloP >= BAL.cieloGap && cieloN < BAL.cieloMax && r() < BAL.cieloP) {
        const A0 = M.A, B0 = M.B; if (A0.hp > 0 && B0.hp > 0) { cieloP = paso; cieloN++;
          const baja = A0.hp / A0.max <= B0.hp / B0.max ? A0 : B0, q = r() < .7 ? baja : (baja === A0 ? B0 : A0);
          let x = r() * CIELO.reduce((v, c) => v + c[1], 0), o = 'fruta'; for (const [k, w] of CIELO) { x -= w; if (x <= 0) { o = k; break; } }
          const ev = { k: 'cielo', o, a: q.id };
          if (o === 'fruta') { const v = Math.round(Math.min(q.max - q.hp, q.max * (q.hp < q.max * .3 ? .3 : .2))); q.hp += v; ev.d = v; }
          else if (o === 'escudo') q.anula = 1; else if (o === 'estrella') q.furia = 2; else q.suerte = 1;
          push(ev); } }
      if (a.main && (a.carga || 0) >= BAL.ultCarga) {   /* g41 · Definitivo cargado por sus compañeros */
        a.carga = 0; const b = M[a.side === 'A' ? 'B' : 'A'];
        const d = herir(a, b, (30 + a.lv * 1.3) * (1 + Math.max(0, a.fu - 3) * BAL.hFu) * (.95 + r() * .1));
        push({ k: 'ult', a: a.id, b: b.id, sp: a.u, d, carga: 1 }); despues(b); continue;
      }
      if (tv(a, 'rocio') && (a.rocN || 0) < 5 && a.hp > 0 && a.hp < a.max * .8 && r() < .21) {   /* Rocío: no gasta el turno */
        a.rocN = (a.rocN || 0) + 1; const v = Math.round(a.max * (tv(a, 'rocio') + tv(a, 'dospoc')) / 100 * (1 + tv(a, 'farol') / 100)), o = M[a.side === 'A' ? 'B' : 'A']; a.hp = Math.min(a.max, a.hp + v); const e = { k: 'talento', a: a.id, t: 'rocio', d: v };
        if (tv(a, 'luzq') && o.hp > 0) { e.b = o.id; e.q = herir(a, o, v * tv(a, 'luzq') / 100); } push(e); if (e.q) { despues(o); if (M.A.hp <= 0 || M.B.hp <= 0) break; } }
      if (a.main && (a.poc || 0) < (tv(a, 'dospoc') ? 2 : 1) && a.hp > 0 && a.hp < a.max * BAL.pocVida && r() < .55) {   /* g40 · Poción de rocío: una por pelea, cura de verdad */
        a.poc = (a.poc || 0) + 1; const c = Math.round(Math.min(a.max - a.hp, a.max * BAL.poc * (1 + pas(a.side, 'cura')))); a.hp += c; const eP = { k: 'pocion', a: a.id, d: c }; if (tv(a, 'calma')) { a.ven = a.quema = a.sang = a.lava = a.corte = 0; eP.sh = Math.round(a.max * tv(a, 'calma') / 100); a.sh += eP.sh; } push(eP); continue;
      }
      if (a.main && !a.ultHecho && a.hp < a.max * .45 && pas(a.side, 'desp')) {   /* g38 · Despertar (Mantis): tira su Definitivo */
        a.ultHecho = 1; const b = M[a.side === 'A' ? 'B' : 'A'];
        const d = herir(a, b, (34 + a.lv * 1.4) * (1 + Math.max(0, a.fu - 3) * BAL.hFu) * (.95 + r() * .1));
        push({ k: 'ult', a: a.id, b: b.id, sp: a.u, d, de: petDe(a.side, 'mantis') }); despues(b); continue;
      }
      let frenYa = false; if (a.main && frenOn) { if (frenN > 0) { frenN--; frenYa = !(apuro(a) > 1); }   /* g64 · con hechizos sin usar, el frenesí no se los quita */ else { frenOn = 0; push({ k: 'frenesi', fin: 1 }); } }   /* g57h · en el frenesí, solo básicos */
      if (a.main && !frenYa && !a.buffHecho && a.turnoM >= a.buffAt) { a.buffHecho = 1; if (a.buffT === 'elec') a.elecN = BAL.elecN; else a.aireN = BAL.aireN; push({ k: 'buff', a: a.id, t: a.buffT }); continue; }   /* g57h · buff de clase */
      const tajoYa = !frenYa && !!(a.main && a.tajoS && a.tajoS.length && a.turnoM >= a.tajoS[0] && blanco(a)) && !(apuro(a) > 1 && a.hp > a.max * .25);   /* g64 · con hechizos sin usar, el Tajo/Onda espera */ if (tajoYa) a.tajoS.shift();   /* g57c · le toca su Tajo de luz: no tira hechizo */
      const tajoT = !tajoYa ? 0 : (ARMAS[a.w] && ARMAS[a.w].tira ? (r2() < .7 ? 2 : 1) : (r2() < .5 ? 2 : 1));   /* g57e · 1 = Tajo de luz (embestida cuerpo a cuerpo) · 2 = Onda de luz (de lejos, estilo Ezreal) */
      if (a.main && !tajoYa && !frenYa) {
        if (a.wPrest && a.wPrest.n <= 0) { const ar = a.w; a.w = a.wPrest.prev; a.wPrest = null; push({ k: 'tira', a: a.id, arma: ar }); }   /* g45 · ya usó el arma atrapada: la tira */
        if (!a.w && a.arm.length && r() < (apuro(a) > 1 ? .2 : .5)) { a.w = pick(a.arm); a.arm = a.arm.filter(x => x !== a.w); push({ k: 'saca', a: a.id, arma: a.w }); continue; }
        { const b = M[a.side === 'A' ? 'B' : 'A'];   /* g82 · armas espirituales */
          if (!a.aw && a.ae.length && a.aeN < 2 && (a.turnoM || 0) >= 2 && b.hp > 0 && r() < .2) { a.aw = pick(a.ae); a.ab = AE[a.aw].b; a.aeN++; push({ k: 'ae', t: 'saca', a: a.id, b: b.id, ae: a.aw }); a.aeYa = 1; }   /* la saca y ataca en el mismo turno */
          if (a.aw && b.hp > 0 && (a.aeYa || r() < .8)) { a.aeYa = 0; const W = AE[a.aw], n = W.g[0] + (W.g[1] > W.g[0] && r() < .5 ? 1 : 0), e = { k: 'ae', t: 'golpe', a: a.id, b: b.id, ae: a.aw, h: [] }; let tot = 0;
            for (let i = 0; i < n && b.hp > 0; i++) { const pE = Math.max(.04, Math.min(.3, (BAL.esqB + (b.ag - a.ag) * BAL.esqP) * (n > 2 ? .45 : .6))); if (b.cl > 0 && i === 0) { b.cl--; e.h.push([b.id, 0, 0]); continue; } if (r() < pE) { e.h.push([b.id, 0, 0]); continue; }
              const cr = r() < BAL.crit, d0 = (4 + a.fu * 1.25) * W.x * (.85 + r() * .3) * (1 + a.lv * .015) * (cr ? 1.6 : 1), d = herir(a, b, absorbe(b, d0, e)); tot += d; e.h.push([b.id, d, cr ? 1 : 0]); }
            if (W.roba && tot > 0) { const c = Math.min(a.max - a.hp, Math.round(tot * W.roba)); if (c > 0) { a.hp += c; e.cura = c; } }
            e.d = tot; a.nb = (a.nb || 0) + 1; a.ab--; push(e); despues(b);
            if (a.ab <= 0 && a.hp > 0) { push({ k: 'ae', t: 'fin', a: a.id, ae: a.aw }); a.aw = ''; }
            continue; } }
        a.cdS--;
        const faltan = sinUsar(a), ap = faltan ? apuro(a) : 0;
        if (quedan(a).length && (a.eco || a.prisa || (a.dsA && a.dsA.k === 'torrente' && r() < .45) || (segH() < (ap > 1.2 ? 3 : 2) && paso >= BAL.hIni * 2 && a.cdS <= 0 && (a.nb || 0) >= (faltan ? (ap > 2 ? 1 : 2) : BAL.hGolpes) && r() < (faltan ? Math.min(.8, .25 + ap * .35) : BAL.hProb * (a.ty === 'maga' ? 1.3 : 1))))) {
          a.cdS = BAL.hCd; const id = sacar(a), fx = efecto(id); let b = M[a.side === 'A' ? 'B' : 'A'];
          const e = { k: 'hech', a: a.id, b: b.id, sp: id }; a.nb = 0; a.hN = (a.hN || 0) + 1; AF = typeof NW_RAMAS !== 'undefined' && a.main && NW_RAMAS.esDe(id, a.ty) ? NW_RAMAS.AFIN : 1; if (AF > 1) e.afin = 1;
          if (tv(a, 'violeta') && a.hp < a.max) { const c = Math.round(Math.min(a.max - a.hp, a.max * tv(a, 'violeta') / 100)); a.hp += c; e.nectar = c; }   /* g107 · Néctar violeta */
          { const pr0 = a.prisa; a.prisa = 0; if (pr0) e.prisa = 1; const f2 = sinUsar(a), fr = Math.min(a.hp / a.max, b.hp / b.max); if (!pr0 && !a.eco && b.hp > 0 && f2 >= 3 && f2 / (1 + fr * 4) > 3) { a.prisa = 1; a.t -= 10 / vel(a) * .7; } }   /* g64 · le quedan muchos hechizos sin usar y la pelea avanza: encadena otro enseguida («¡Conjuro encadenado!») */ a.malAct = a.mald > 0 ? 1 : 0; if (a.mald > 0) { a.mald--; e.mald = 1; } if (a.eco) { a.eco = 0; e.eco = 1; }
          if (a.apaga) { a.apaga = 0; e.apagado = 1; push(e); continue; }   /* g45 · un Chasquido le apagó este hechizo */
          if (E45[id]) { esp45(a, b, id, e); push(e); despues(b); despues(a); continue; }   /* g45 */
          if (fx.cielo) { for (const id2 in U) if (U[id2] !== a && U[id2].cielo) { U[id2].cielo = null; e.cierra = 1; } a.cielo = { n: 12, k: 0, dim: fx.cielo }; e.cielo = fx.cielo; push(e); continue; }   /* g74 · no se puede estar en dos dimensiones a la vez: la nueva cierra la otra */   /* g69 · Danza celestial: abre el cielo (el daño llega turno a turno) */
          if (fx.ortigas) {   /* g77 · Ortigas explosivas: 5 bombas vegetales; cada una daña UNA vez a quien esté cerca cuando explotan */
            e.ortH = []; const base = (BAL.hMin + fx.d * BAL.hMult) * rarX(id);
            for (let i = 0; i < 5; i++) for (const t0 of vivos(b.side)) { if (t0.hp <= 0 || r() > (t0.main ? .55 : .3)) continue; const cr = r() < .12, d = herir(a, t0, absorbe(t0, dmgH(a, base * (t0.main ? 1 : .7)) * (cr ? 1.5 : 1), e)); e.ortH.push([i, t0.id, d, cr ? 1 : 0]); }
            push(e); for (const x of e.ortH) despues(U[x[1]]); despues(a); continue; }
          if (fx.bombas) {   /* g76 · Bombas saltarinas de luz: 10 bombas; cada una puede alcanzar (una vez) a la rival y a las mascotas que caigan cerca */
            e.bombH = []; const base = (BAL.hMin + fx.d * BAL.hMult) * rarX(id);
            for (let i = 0; i < 10; i++) for (const t0 of vivos(b.side)) { if (t0.hp <= 0 || r() > (t0.main ? .33 : .25)) continue; const cr = r() < .12, d = herir(a, t0, absorbe(t0, dmgH(a, base * (t0.main ? 1 : .7)) * (cr ? 1.5 : 1), e)); e.bombH.push([i, t0.id, d, cr ? 1 : 0]); }
            push(e); for (const x of e.bombH) despues(U[x[1]]); despues(a); continue; }
          if (fx.ola) {   /* g75 · Ola devastadora: golpea UNA vez a la rival y a TODAS sus mascotas; el muro la frena, se puede esquivar poco */
            e.olaH = []; const base = (BAL.hMin + fx.d * BAL.hMult) * rarX(id);
            for (const t0 of vivos(b.side)) { if (t0.hp <= 0) continue;
              if (t0.main && t0.muro) { t0.muro--; e.olaH.push([t0.id, 0, 0, 'muro']); continue; }
              if (t0.main && t0.tpN) { t0.tpN--; e.olaH.push([t0.id, 0, 0, 'esq']); continue; } if (r() < (t0.main ? .06 : .04)) { e.olaH.push([t0.id, 0, 0, 'esq']); continue; }
              const cr = r() < .15, d = herir(a, t0, absorbe(t0, dmgH(a, base * (t0.main ? 1 : .75)) * (cr ? 1.6 : 1), e)); e.olaH.push([t0.id, d, cr ? 1 : 0, '']); }
            push(e); for (const [x] of e.olaH) despues(U[x]); despues(a); continue; }
          if (fx.multi || fx.inv || fx.muro) { esp46(a, b, id, fx, e); push(e); despues(b); despues(a); continue; }   /* g46 */
          /* g33: todo hechizo de ataque pega (los de estado, como Risa o Siesta, también hacen un poco de daño) y puede ser crítico */
          const base = (fx.d ? BAL.hMin + fx.d * BAL.hMult : fx.m ? BAL.hEstado : 0) * rarX(id);   /* g56c · más daño según la rareza */
          if (BAL.chq && base && VIAJA[id] && chqN < BAL.chqMax && paso - chqP >= BAL.chqGap && b.hp > 0 && b.sp.length && b.cdS <= BAL.chqCd && !(b.quieta > 0)) {
            const op = quedan(b).filter(x => VIAJA[x]);
            if (op.length && r() < BAL.chq) { chqN++; chqP = paso; const id2 = pick(op); b.usos[id2] = (b.usos[id2] || 0) + 1; choque(a, b, id, fx, base, id2); despues(b); despues(a); continue; }
          }
          /* g40 · como en El Bruto: un poder también puede ir contra un compañero de la rival (y matarlo) */
          const masc = vivos(b.side).filter(x => !x.main); if (base && masc.length && !AREA[id] && r() < BAL.hMasc) { b = pick(masc); e.b = b.id; }
          if (base && b.main && !b.espY && b.sp.indexOf('espejo') >= 0 && !E45[id] && r2() < BAL.espejoP) {   /* g58 · Espejo de luna: sale solo y le devuelve el hechizo entero */
            b.espY = 1; let d = base * (1 + pas(a.side, 'hDmg')) * (1 + a.lv * .02) * (1 + Math.max(0, a.fu - 3) * BAL.hFu) * (.9 + r() * .2) * BAL.espejoX; if (a.main) d = Math.min(d, a.max * .4);
            e.espejo = 1; e.d = 0; e.refH = herir(b, a, d); if (fx.m === 'quema') a.quema = 3; if (fx.m === 'quieta') a.quieta = 1; if (fx.m === 'ciega') a.ciega = 2;
            push(e); despues(a); despues(b); continue; }
          if (base) { if (b.anula) { b.anula = 0; e.anula = 1; } else if (b.main && b.muro && !AEREO[id]) { b.muro--; e.muro2 = 1; } else if (b.tpN) { b.tpN--; e.esq = 1; e.tp = 1; } else if (b.suerte) { b.suerte--; e.esq = 1; e.suerte = 1; } else if (b.cl > 0) { b.cl--; e.clon = 1; } else if (!fx.imp && !b.sinEsq && r() < Math.max(.03, Math.min(BAL.hEsqMax, BAL.hEsqB + (b.ag - a.ag) * BAL.hEsqP + (b.aliento ? BAL.alientoEsq : 0) - pas(a.side, 'esqR') - tv(a, 'prisma') / 100 + parp(b)))) { e.esq = 1; if (parp(b)) e.parp = 1; } else { let d = base * (a.rep || 1) * (1 + pas(a.side, 'hDmg')) * (1 + a.lv * .02) * (1 + Math.max(0, a.fu - 3) * BAL.hFu) * (.9 + r() * .2) * (a.aliento ? BAL.alientoX : 1); if (r() < BAL.hCrit + tv(a, 'polvo') / 100 + (fx.espada ? .3 : 0)) { d *= BAL.hCritX; e.crit = 1; } d *= hM(a); d *= 1 - tv(b, 'arcano') / 100; if (b.main) d = Math.min(d, b.max * .34); d = absorbe(b, d, e); e.d = herir(a, b, d);   /* g40: pega fuerte, pero nunca más del 34 % (g64; antes 40 %) de la vida de una luciérnaga de un solo hechizo: así le da tiempo a usar todos */ if (fx.m === 'quema') b.quema = 3; if (fx.m === 'quieta') b.quieta = 1; if (fx.m === 'ciega') b.ciega = 2; e.m = fx.m || ''; if (!e.m && b.main && b.hp > 0 && e.d > 0 && tv(a, 'chispa') && r() < tv(a, 'chispa') / 100) { b.quema = 3; e.m = 'quema'; }
            if (fx.drena && b.hp > 0) { const x = Math.max(1, Math.round(b.hp * fx.drena)); b.hp -= x; DMG[a.side] += x; const cu = Math.round(Math.min(a.max - a.hp, x)); a.hp += cu; e.drena = x; e.cura = cu; if (b.main) { b.sang = BAL.sangN; e.sangra = 1; } }   /* g58 · Lanza fantasma */
            if (fx.robaT && b.main && b.hp > 0) { a.t -= 10 / vel(a) * .7; e.robaT = 1; }   /* g58 · Martillo alado: la aturde y le roba el turno */
            if (fx.agujero && e.d > 0) { const d1 = Math.max(1, Math.round(e.d * .4)); e.agj = [d1, e.d - d1]; if (b.main) { b.t += 10 / vel(b) * .55; e.atrapa = 1; } }   /* g70 · Agujero negro: daño al atraparla + al caer; queda quieta un momento */
            if (fx.m === 'veneno') { b.ven = 4; b.venD = Math.max(b.venD || 1, 2); } if (fx.m === 'lento' && b.main) { b.t += 10 / vel(b) * 1.1; b.cdS += 1; e.lento = 1; } if (fx.vul && b.main) { b.vul = fx.vulT || 2; e.vul = 1; }   /* g46 */
            if (fx.raiz && e.d > 0) { const cu = Math.round(Math.min(a.max - a.hp, e.d * .6)); a.hp += cu; e.cura = cu; e.raiz = 1; if (b.main && b.hp > 0) { b.ven = 4; b.venD = Math.max(b.venD || 1, 2); e.veneno = 1; } }   /* g66 · Raíces: chupa vida (te cura) y envenena */
            if (fx.espada && b.main && b.hp > 0 && e.d > 0) { b.corte = 2; b.corteD = Math.max(2, Math.round(e.d * .16)); b.corteDe = a.id; e.corte = 1; }   /* g65 */
            if (fx.marca && b.main && b.hp > 0 && e.d > 0) { b.marca = { d: dmgH(a, BAL.hMin * .25 + fx.marca * BAL.hMult * .85) * rarX(id) * .7, a: a.id, n: 0 }; e.marca = 1; }   /* g64 · Haz de los Eones: le queda la marca de luz en el pecho */
            if (AREA[id]) { e.area = []; for (const o of vivos(b.side)) if (o !== b) { const d2 = herir(a, o, d * .45); e.area.push([o.id, d2]); } }   /* g40 · lluvias: también caen sobre los compañeros */ } }
          if (fx.heal) { const c = Math.round(Math.min(a.max - a.hp, fx.heal * BAL.hCura * (1 + pas(a.side, 'cura')) * (1 + a.lv * .02))); a.hp += c; e.cura = c; }
          if (fx.sh) { a.sh += Math.round(fx.sh * BAL.hEsc); e.sh = Math.round(fx.sh * BAL.hEsc); }
          if (fx.cl) { a.cl = fx.cl; e.cl = fx.cl; }
          if (fx.esqY) { a.suerte = (a.suerte || 0) + 1; e.esqY = 1; }   /* g46 · Pluma celestial */
          push(e); despues(b); if (e.area) for (const [x] of e.area) despues(U[x]);
          if (!e.eco && b.hp > 0 && tv(a, 'doble') && r() < tv(a, 'doble') / 100 - (tv(a, 'fuente') ? .06 : 0)) { a.eco = 1; a.t -= 10 / vel(a) * .7; e.doble = 1; }   /* g42 · doble conjuro */
          else if (!e.eco && b.hp > 0 && pas(a.side, 'eco') && r() < pas(a.side, 'eco')) { a.eco = 1; a.t -= 10 / vel(a) * .7; }   /* g38 · Eco de agua: otro hechizo enseguida */
          continue;
        }
      }
      /* g38 · Mari: escudo para su luciérnaga o un poquito de cura */
      if (!a.main && MASC[a.pet].escuda) { const o = M[a.side];
        if (o.hp > 0 && o.sh < 6 && r() < .35) { const s2 = Math.round(7 + o.lv * .5); o.sh += s2; push({ k: 'escudo', a: a.id, b: o.id, sh: s2 }); continue; }
        if (o.hp > 0 && o.hp < o.max * .5 && r() < .22) { const c = Math.round(o.max * .05 * (1 + pas(a.side, 'cura'))); o.hp = Math.min(o.max, o.hp + c); push({ k: 'cura', a: a.id, b: o.id, d: c }); continue; } }
      if (!a.main && r() < BAL.apoyo * (1 + tv(M[a.side], 'manada') / 100)) { const ap = apoyo(a); if (ap) { push(ap); continue; } }   /* g41 */
      /* golpe: con arma, aletazo o picotazo de compañero */
      const b = blanco(a); if (!b) break;
      let tipo = a.main ? (a.w ? 'golpe' : 'aletazo') : 'pica';
      if (a.main) { if (r() < BAL.bola) tipo = 'bola'; else if (!a.w && r() < BAL.punoP) tipo = 'golpe'; }   /* g41 · Bola de luz y puñetazos */
      if (tajoYa) tipo = 'golpe';   /* g57c · el tajo es cuerpo a cuerpo (con arma o con el puño) */
      /* g42 · talentos que se activan en el turno de la luciérnaga */
      if (a.main && a.ty && paso > 3 && b.hp > 0 && !tajoYa) {
        if (tv(a, 'raf') && (a.rafN || 0) < 3 && r() < tv(a, 'raf') / 100) {   /* Ráfaga: 3 o 4 golpes seguidos */
          a.rafN = (a.rafN || 0) + 1; a.nb = (a.nb || 0) + 2; const n = 3 + (r() < .4 ? 1 : 0), hits = [];
          const pE = Math.max(.03, Math.min(.3, (BAL.esqB + (b.ag - a.ag) * BAL.esqP) * .5));
          for (let j = 0; j < n && b.hp > 0; j++) { if (r() < pE) { hits.push(0); continue; } let d = (a.w ? 4 + a.fu * 1.3 + ARMAS[a.w].dmg : 3 + a.fu * 1.15) * .6 * (.85 + r() * .3) * (1 + a.lv * .015); hits.push(herir(a, b, d)); }
          push({ k: 'rafaga', a: a.id, b: b.id, hits, d: hits.reduce((x, y) => x + y, 0) }); despues(b); if (tv(a, 'favor') && r() < tv(a, 'favor') / 100) a.t -= 10 / vel(a) * .8; continue;
        }
        if (tv(a, 'carga') && !a.cargado && (a.cargN || 0) < (tv(a, 'terremoto') ? 3 : 2) && r() < .12) { a.cargado = 1; a.cargN = (a.cargN || 0) + 1; push({ k: 'talento', a: a.id, t: 'carga' }); continue; }
        if (tv(a, 'terremoto') && !a.terrH && paso > 8 && r() < .14) {   /* Terremoto */
          a.terrH = 1; const en = a.side === 'A' ? 'B' : 'A', ar = [];
          for (const o of vivos(en)) { const d2 = herir(a, o, (o.main ? 16 + a.fu * 1.5 : 10 + a.fu) * (.9 + r() * .2) * tv(a, 'terremoto') / 100); ar.push([o.id, d2]); }
          M[en].quieta = 1; push({ k: 'talento', a: a.id, t: 'terremoto', area: ar }); for (const [x] of ar) despues(U[x]); continue;
        }
        if (tv(a, 'enjambre') && !a.enjH && a.hp < a.max * .4) {   /* g107 · Enjambre final */
          const L = vivos(a.side).filter(x => !x.main), o = M[a.side === 'A' ? 'B' : 'A'];
          if (L.length && o.hp > 0) { a.enjH = 1; const ar = L.map(x => [o.id, herir(x, o, x.dmg * tv(a, 'enjambre') / 100 * (.9 + r() * .2))]); push({ k: 'talento', a: a.id, b: o.id, t: 'enjambre', area: ar }); despues(o); continue; }
        }
        if (tv(a, 'doma') && !a.domaH && r() < tv(a, 'doma') / 100) {   /* Domar: se lleva un compañero de la rival */
          const en = a.side === 'A' ? 'B' : 'A', cand = vivos(en).filter(x => !x.main && MASC[x.pet].q < 7);
          if (cand.length) { a.domaH = 1; const x = pick(cand), De = en === 'A' ? LA : LB, Pa = a.side === 'A' ? LA : LB; De.splice(De.indexOf(x), 1); Pa.push(x); x.side = a.side; x.quieta = 0; push({ k: 'talento', a: a.id, b: x.id, t: 'doma', lado: a.side }); continue; }
        }
      }
      /* g50 · TIROTEO DE LUZ (pedido de Pablo): ráfaga de 3 a 8 disparos de lejos; a veces la rival contesta y los tiros chocan en el aire */
      if (!tajoYa && a.main && b.main && b.hp > 0 && paso > 3 && paso - tirosP >= BAL.tirosGap && r() < BAL.tiros + Math.max(0, a.ra - 4) * .003) {
        tirosP = paso; a.nb = (a.nb || 0) + 2;
        const xn = r(), nA = xn < .3 ? 4 + Math.floor(r() * 2) : xn < .7 ? 6 + Math.floor(r() * 2) : 8 + Math.floor(r() * 4)   /* g128 · más tiros por ráfaga */, duelo = !(b.quieta > 0) && r() < BAL.tirosDuelo * 1.4, nB = duelo ? Math.max(2, Math.min(10, nA + Math.floor(r() * 3) - 1)) : 0, pc = .3 + r() * .55, S = [];
        const tiro = (x, y) => {
          if (y.hp <= 0 || x.hp <= 0) return { r: 'nada', d: 0 }; if (y.muro) return { r: 'muro', d: 0 };
          const pE = Math.max(.05, Math.min(.38, (BAL.esqB + (y.ag - x.ag) * BAL.esqP) * .72)); if (y.tpN || y.cl > 0 || r() < pE) return { r: 'esq', d: 0 };
          const d = (3 + x.fu * .85) * BAL.tiroX * .48 * (.85 + r() * .3) * (1 + x.lv * .015) * (1 + pas(x.side, 'dano'));   /* g71 · más tiros, cada uno pega menos (mismo daño total) */
          if ((y.refN || 0) < 4 && r() < refl(y, x) * 2.2 + .03) {   /* g128 · más tiros devueltos */ y.refN = (y.refN || 0) + 1; return { r: 'refl', d: herir(y, x, d * .9) }; }
          let dd = d; dd *= 1 - tv(y, 'roble') / 100;   /* piel de roble */
          if (y.main && !y.vul && r() < (y.ty === 'guardiana' ? .3 : .06) + (y.w === 'petalo' ? .1 : 0)) return { r: 'bloq', d: herir(x, y, dd * .3) };   /* g52 · también se bloquean */
          return { r: 'pega', d: herir(x, y, dd) };
        };
        for (let i = 0; i < Math.max(nA, nB); i++) { const tA = i < nA, tB = i < nB;
          if (tA && tB && r() < pc) { S.push({ s: 'x', i }); continue; }
          if (tA) S.push(Object.assign({ s: 'a', i }, tiro(a, b))); if (tB) S.push(Object.assign({ s: 'b', i }, tiro(b, a)));
          if (a.hp <= 0 || b.hp <= 0) break; }
        if (duelo && a.hp > 0 && b.hp > 0 && r() < .5) {   /* g75 · choque de hechizos (como en Harry Potter): los dos rayos se empujan en el medio y gana el más fuerte */
          const pw = x => (x.fu + x.ra + x.ag) * .45 + x.lv * .15 + (x.aliento ? 4 : 0) + r() * 16, pa = pw(a), pb = pw(b), w = pa >= pb ? a : b, l = w === a ? b : a;   /* g119 · más parejo: cuentan fuerza, rapidez y agilidad, mucha suerte y el último aliento (antes casi siempre ganaba la más fuerte) */
          const dh = herir(w, l, (3 + w.fu * .85) * BAL.tiroX * 1.7 * (.9 + r() * .2) * (1 + w.lv * .015)); S.push({ s: w === a ? 'a' : 'b', h: 1, i: Math.max(nA, nB), r: 'pega', d: dh }); }
        if (b.muro && S.some(x => x.r === 'muro')) b.muro--; if (a.muro && S.some(x => x.s === 'b' && x.r === 'muro')) a.muro--;
        const sum = (sd, rr) => S.filter(x => x.s === sd && (x.r === rr || (rr === 'pega' && x.r === 'bloq'))).reduce((q, x) => q + x.d, 0);
        push({ k: 'tiros', a: a.id, b: b.id, nA, nB, S, el: a.el, el2: b.el, d: sum('a', 'pega'), dB: sum('b', 'pega') }); despues(b); despues(a); continue;
      }
      /* g46 · COMBO de básicos (pedido de Pablo): 3 a 5 golpes rápidos con alas, puños y bolas de luz (o con su arma) */
      /* g130 · CHASQUIDO (pedido de Pablo): chasquea los dedos y le estallan de 6 a 9 explosiones en el cuerpo, a toda velocidad; si casi todas pegan, remata con un rayo */
      if (!tajoYa && a.main && b.main && b.hp > 0 && paso > 3 && paso - (a.chP || -9) >= BAL.chasqGap && r() < BAL.chasq + Math.max(0, a.ra - 4) * .004) {
        a.chP = paso; a.nb = (a.nb || 0) + 2; const n = 6 + Math.floor(r() * 4), hits = [], pE = Math.max(.04, Math.min(.3, (BAL.esqB + (b.ag - a.ag) * BAL.esqP) * .5));
        const crs = []; for (let j = 0; j < n && b.hp > 0; j++) { crs.push(0); if (b.muro) { b.muro--; hits.push(-1); continue; } if (b.tpN || b.cl > 0 || r() < pE) { hits.push(0); continue; }
          const cr = r() < BAL.crit * 1.2 + Math.max(0, a.ra - 5) * .004; crs[j] = cr ? 1 : 0;   /* g134 · cada chasquido puede ser crítico */
          hits.push(herir(a, b, (3 + a.fu * .85) * BAL.tiroX * BAL.chasqX * (cr ? 1.75 : 1) * (.85 + r() * .3) * (1 + a.lv * .015) * (1 + pas(a.side, 'dano')))); }
        let rem = 0; if (b.hp > 0 && hits.filter(x => x > 0).length >= n - 1 && r() < .55) { rem = herir(a, b, (3 + a.fu * .85) * BAL.tiroX * BAL.chasqX * 2.4 * (1 + a.lv * .015)); }
        push({ k: 'chasq', a: a.id, b: b.id, hits, crs, rem, el: a.el, d: hits.reduce((x, y) => x + Math.max(0, y), 0) + rem }); despues(b); continue; }
      if (!tajoYa && a.main && b.main && b.hp > 0 && paso > 2 && r() < (a.dsA && (a.dsA.k === 'danza' || a.dsA.k === 'fantasma' || a.dsA.k === 'instinto') ? (a.dsA.k === 'danza' ? .8 : .55) : Math.min(BAL.comboMax, BAL.combo + Math.max(0, a.ra - 3) * .008))) {
        const n = 3 + (r() < .45 ? 1 : 0) + (r() < .2 ? 1 : 0) + (a.dsA && a.dsA.k === 'danza' ? 2 : 0), hits = [], tipos = [], pE = Math.max(.04, Math.min(.3, (BAL.esqB + (b.ag - a.ag) * BAL.esqP + tv(b, 'alas') / 100) * .55)); a.nb = (a.nb || 0) + 2;
        const T3 = a.w ? ['arma'] : ['ala', 'puno', 'bola'];
        for (let j = 0; j < n && b.hp > 0; j++) { const tp = a.w ? 'arma' : T3[(j + (paso % 3)) % 3]; tipos.push(tp);
          if (b.muro) { b.muro--; hits.push(-1); continue; } if (b.tpN) { b.tpN--; hits.push(-2); continue; } if (b.cl > 0) { b.cl--; hits.push(-3); continue; } if (r() < pE) { hits.push(0); continue; }
          let d = (a.w ? 4 + a.fu * 1.3 + ARMAS[a.w].dmg : 3.5 + a.fu * 1.2) * BAL.comboX * (.85 + r() * .3) * (1 + a.lv * .015) * (1 + pas(a.side, 'dano')) * (a.aliento ? BAL.alientoX : 1);
          if (a.furia > 0) { a.furia--; d *= 1.6; } hits.push(herir(a, b, d)); }
        push({ k: 'combo', a: a.id, b: b.id, hits, tipos, el: a.el, arma: a.w, d: hits.reduce((x, y) => x + Math.max(0, y), 0) }); despues(b); continue;
      }
      /* g41 · choque de básicos: puño contra puño o bola contra bola en el medio: ¡Kaboom! y nadie recibe daño */
      /* g57c · ¡dos tajos chocan! si a la rival también le toca el suyo, se encuentran en el medio: onda de tierra y rayos por todo el tocón */
      /* g57e · el súper básico choca contra un hechizo de la rival: onda expansiva de viento, nadie recibe daño */
      if (tajoYa && b.main && !(b.quieta > 0) && quedan(b).length && r2() < BAL.tajoHech) { const L2 = quedan(b), ev = { k: 'choca', a: a.id, b: b.id, t: 'tajoHech', sp: L2[Math.floor(r2() * L2.length)], ta: [tajoT, 0], el: a.el, el2: b.el };
        a.carga = Math.min(BAL.ultCarga, (a.carga || 0) + 15); b.carga = Math.min(BAL.ultCarga, (b.carga || 0) + 15); ev.carga = 15; push(ev); continue; }
      if (tajoYa && b.main && b.tajoS && b.tajoS.length && (b.turnoM || 0) + 2 >= b.tajoS[0] && !(b.quieta > 0) && r2() < BAL.tajoChoca) {
        b.tajoS.shift(); const ev = { k: 'choca', a: a.id, b: b.id, t: 'tajos', ta: [tajoT, r2() < .5 ? 2 : 1], el: a.el, el2: b.el };
        a.carga = Math.min(BAL.ultCarga, (a.carga || 0) + 25); b.carga = Math.min(BAL.ultCarga, (b.carga || 0) + 25); ev.carga = 25; push(ev); continue;
      }
      if (!tajoYa && a.main && b.main && (tipo === 'golpe' || tipo === 'bola') && !(b.quieta > 0) && paso - chocaP >= BAL.chocaGap && r() < BAL.choca) {
        chocaP = paso; const ev = { k: 'choca', a: a.id, b: b.id, t: tipo === 'bola' ? 'bolas' : 'punos', el: a.el, el2: b.el };
        if (r() < .5) { const ca = Math.round(Math.min(a.max - a.hp, a.max * .05)), cb = Math.round(Math.min(b.max - b.hp, b.max * .05)); a.hp += ca; b.hp += cb; ev.cura = [ca, cb]; }
        else { a.carga = Math.min(BAL.ultCarga, (a.carga || 0) + 20); b.carga = Math.min(BAL.ultCarga, (b.carga || 0) + 20); ev.carga = 20; }
        push(ev); continue;
      }
      const e = { k: tipo, a: a.id, b: b.id, arma: a.main && tipo !== 'bola' ? a.w : '', el: a.main ? a.el : '' }; if (tipo === 'golpe' && a.main && !a.w) e.puno = 1; if (a.main) a.nb = (a.nb || 0) + 1; if (a.main && a.wPrest && tipo === 'golpe' && a.w) a.wPrest.n--;   /* g45 */   /* g40 · golpes desde el último hechizo */
      const mp = a.main ? null : MASC[a.pet]; if (mp && mp.roca && r() < mp.roca) e.roca = 1; if (mp && mp.rayo && r() < mp.rayo) e.rayo = 1;   /* g38 · piedras de las hormigas, rayo dorado */
      if (a.main && a.ciega > 0) { a.ciega--; if (r() < .33) { e.falla = 1; push(e); continue; } }
      if (tajoYa) e.tajo = tajoT;   /* g57c · g57e: 1 cuerpo a cuerpo, 2 de lejos */
      const bAg = b.main ? b.ag : b.ag, aAg = a.main ? a.ag : a.ag;
      let pEsq = tv(b, 'alas') / 100 + (b.main && b.aireN > 0 ? BAL.aireEsq : 0) + (b.main && b.dsA ? (b.dsA.k === 'fantasma' ? .45 : b.dsA.k === 'instinto' ? .15 : 0) : 0) + Math.max(BAL.esqMin, Math.min(BAL.esqMax, BAL.esqB + (bAg - aAg) * BAL.esqP + (b.main && b.w === 'ramita' ? .06 : 0) + (b.main && b.aliento ? BAL.alientoEsq : 0) + (b.main ? pas(b.side, 'esq') : 0) - pas(a.side, 'esqR')));
      if (b.main && b.muro) { b.muro--; e.muro2 = 1; e.d = 0; push(e); continue; }   /* g46 · Muro de piedra */
      if (b.tpN) { b.tpN--; e.esq = 1; e.tp = 1; push(e); continue; }   /* g45 · Paso de luciérnaga: lo atraviesa */
      if (b.suerte) { b.suerte--; e.esq = 1; e.suerte = 1; push(e); continue; }   /* g41 · trébol · g42: paso de viento */
      if (b.main && b.cl > 0) { b.cl--; e.clon = 1; push(e); continue; }
      /* g36 · Bellotín ataja con su escudo los golpes que van a su luciérnaga */
      if (b.main) { const gd = vivos(b.side).find(x => !x.main && MASC[x.pet].escudo && x.quieta <= 0); const gv = tv(b, 'guardia') && !gd && r() < tv(b, 'guardia') / 100 ? vivos(b.side).filter(x => !x.main && x.quieta <= 0)[0] : null; if (gv) { e.ataja = gv.id; e.d = 0; push(e); continue; } if (gd && r() < MASC[gd.pet].escudo) { e.ataja = gd.id; e.d = 0; push(e); continue; } }
      if (e.tajo) pEsq *= .5;   /* g57c · el tajo cuesta esquivarlo */
      if (!b.sinEsq && r() < pEsq) {   /* g62 · maldita: no esquiva */
        e.esq = 1; push(e); if (tv(b, 'estela')) b.estH = 1;
        if (b.main && r() < BAL.contra + pas(b.side, 'contra') + tv(b, 'contra') / 100 && a.hp > 0) { const d = herir(b, a, (3 + b.fu * 1.1) * (.85 + r() * .3)); push({ k: 'contra', a: b.id, b: a.id, d }); despues(a); }
        continue;
      }
      let d;
      if (a.main) {
        d = (tipo === 'bola' ? 4 + a.fu * 1.25 : a.w ? 4 + a.fu * 1.3 + ARMAS[a.w].dmg : 3 + a.fu * 1.15) * (.85 + r() * .3) * (1 + a.lv * .015);
        if (a.furia > 0) { a.furia--; d *= 1.6; e.furia = 1; }   /* g41 · estrella o compañero */
        if (e.tajo) d *= BAL.tajoX;   /* g57c */
        if (a.cargado && tipo !== 'bola') { a.cargado = 0; d *= 1 + tv(a, 'carga') / 100; e.cargado = 1; }   /* g42 · puño cargado */
        if (a.estH) { a.estH = 0; d *= 1 + tv(a, 'estela') / 100; } if (a.embH) { a.embH = 0; d *= 1 + tv(a, 'embate') / 100; } if (tv(a, 'primer') && !a.priH) { a.priH = 1; d *= 1 + tv(a, 'primer') / 100; }   /* g107 */
        if (a.aliento) d *= BAL.alientoX;
        d *= 1 + pas(a.side, 'dano');
        if (r() < BAL.crit + tv(a, 'ojo') / 100 + pas(a.side, 'crit') + (a.elecN > 0 ? BAL.elecC : 0)) { d *= 2 + tv(a, 'filo') / 100; e.crit = 1; }
        if (a.elecN > 0) { a.elecN--; e.elec = 1; }   /* g57h · cuerpo eléctrico */
      } else d = a.dmg * (.8 + r() * .4) * (e.roca ? 1.6 : e.rayo ? 1.7 : 1);
      /* g33: bloqueo (con escudo o garrote, más) */
      if (b.main && !b.vul && !b.sinEsq && r() < BAL.bloq + Math.max(-.06, Math.min(.12, (b.ag - (a.main ? a.ag : a.ag || 0)) * BAL.bloqAg)) + (b.w === 'petalo' ? .12 : 0) + (b.w === 'ramita' ? .06 : 0) + pas(b.side, 'bloq') + (b.ty === 'guardiana' ? .2 : 0)) { d *= BAL.bloqX; e.bloq = 1; e.crit = 0; }
      d *= 1 - tv(b, 'roble') / 100;   /* g42 · piel de roble */
      if (b.main && b.muralla > 0) { b.muralla--; d *= .5; e.muralla = 1; }   /* g42 · muralla */
      if (e.bloq && (tipo === 'bola' || tipo === 'aletazo') && b.main && (b.refN || 0) < 2 && a.hp > 0 && r() < refl(b, a) * 1.8) { b.refN = (b.refN || 0) + 1; e.refl = herir(b, a, d / BAL.bloqX * .8); d = 0; }   /* g50 · ¡Reflejo! */
      e.d = herir(a, b, d);
      if (a.main && a.w === 'pluma' && tipo === 'golpe' && !e.tajo && b.hp > 0 && !e.refl) { e.d2 = herir(a, b, d * .3); e.vuelta = 1; }   /* g57e · el bumerán vuelve y pega otra vez */
      if (e.bloq && tv(b, 'embate')) b.embH = 1;
      if (a.main && e.d > 0) {   /* g107 */
        if (tv(a, 'sed')) a.sedN = Math.min(5, (a.sedN || 0) + 1);
        if (e.crit && b.main && b.hp > 0 && tv(a, 'corte') && r() < tv(a, 'corte') / 100) { b.corte = 2; b.corteD = Math.max(2, Math.round(e.d * .2)); b.corteDe = a.id; e.corte = 1; }
        if (b.hp > 0 && tv(a, 'embest') && r() < tv(a, 'embest') / 100) a.t -= 10 / vel(a) * .8;
        if (b.hp > 0 && tv(b, 'sedante') && !a.quieta && r() < tv(b, 'sedante') / 100) { a.quieta = 1; e.sedante = 1; }
      }
      if (!a.main && e.d > 0 && tv(M[a.side], 'canto')) { const o = M[a.side]; if (o.hp > 0) o.hp = Math.min(o.max, o.hp + o.max * tv(o, 'canto') / 100); }
      if (e.bloq && tv(b, 'espinas') && a.hp > 0) e.espinas = herir(b, a, 4 + e.d * tv(b, 'espinas') / 100);   /* g42 · espinas */
      if (a.main && a.w === 'piedra' && r() < .15) { b.quieta = 1; e.marea = 1; }
      if (!a.main && MASC[a.pet].duerme && r() < .2) { b.quieta = 1; e.duerme = 1; }
      if (!a.main && MASC[a.pet].atrapa && r() < MASC[a.pet].atrapa) { b.quieta = 1; e.atrapa = 1; }   /* g36 · Tejedora */
      if (!a.main && MASC[a.pet].quema && b.main && r() < MASC[a.pet].quema) { b.quema = 2; e.quema = 1; }   /* g36 · Farolito */
      if (mp && e.roca && r() < .15) { b.quieta = 1; e.marea = 1; }   /* g38 · la piedra marea */
      if (mp && mp.veneno && b.main && r() < mp.veneno) { b.ven = 4; b.venD = Math.min(4, (b.venD || 1) + 1); e.veneno = 1; }   /* g38 · Avispón */
      if (mp && mp.moja && b.hp > 0 && r() < mp.moja) { b.moja = 1; e.moja = 1; }   /* g38 · Libélula */
      if (mp && mp.arco && r() < mp.arco) { e.arco = []; for (const o of vivos(b.side)) if (o !== b) { const d2 = herir(a, o, a.dmg * .6 * (.85 + r() * .3)); e.arco.push([o.id, d2]); } }   /* g38 · Mantis: tajo en arco a todas */
      push(e);
      if (b.main && b.w && b.hp > 0 && (e.d > b.max * .16 && r() < .2)) { const ar = b.w; push({ k: 'cae', a: b.id, arma: ar }); b.w = ''; if (b.wPrest) { b.w = b.wPrest.prev; b.wPrest = null; }
        /* g45 · Manos de urraca: la atrapa en el aire (50 %) y la usa en sus 2 golpes siguientes; si no, le rebota en la cabeza (solo se ve) */
        if (a.main && a.tal.manos && a.hp > 0) { if (r() < .5) { a.wPrest = { prev: a.wPrest ? a.wPrest.prev : a.w, n: 2 }; a.w = ar; push({ k: 'atrapaArma', a: a.id, b: b.id, arma: ar }); } else push({ k: 'rebota', a: a.id, arma: ar }); } }
      if (!a.main && MASC[a.pet].cura === 2) {   /* g36 · Orugui: cura más y también a los compañeros */
        const o = M[a.side], herido = vivos(a.side).find(x => !x.main && x !== a && x.hp < x.max * .6);
        if (o.hp > 0 && o.hp < o.max * .7 && r() < .4) { const c = Math.round(o.max * .1); o.hp = Math.min(o.max, o.hp + c); push({ k: 'cura', a: a.id, b: o.id, d: c }); }
        else if (herido && r() < .35) { const c = Math.round(herido.max * .25); herido.hp = Math.min(herido.max, herido.hp + c); push({ k: 'cura', a: a.id, b: herido.id, d: c }); }
      }
      else if (!a.main && MASC[a.pet].cura) { const o = M[a.side]; if (o.hp > 0 && o.hp < o.max * .6 && r() < .35) { const c = Math.round(o.max * .07); o.hp += c; push({ k: 'cura', a: a.id, b: o.id, d: c }); } }
      /* g36 · Lagartija: después de pegar, a veces pega otra vez (hasta 3 seguidos) */
      if (e.arco) for (const [id] of e.arco) despues(U[id]);
      if (!a.main && MASC[a.pet].multi) for (let n = 2; n <= 3 && b.hp > 0 && r() < MASC[a.pet].multi; n++) { const d2 = herir(a, b, a.dmg * (.8 + r() * .4)); push({ k: 'pica', a: a.id, b: b.id, d: d2, multi: n }); }
      despues(b);
    }
    /* g57c · ¡golpe final! la que cae, a veces se lleva a la otra si quedó casi sin vida: doble K.O. = empate */
    { const vA = M.A.hp > 0, vB = M.B.hp > 0;
      if (vA !== vB) { const w = vA ? M.A : M.B, l = vA ? M.B : M.A; if (w.hp / w.max < BAL.empateV && r2() < BAL.empateP) { const d = Math.max(1, Math.ceil(w.hp)); w.hp = 0; DMG[l.side] += d; push({ k: 'golpe', a: l.id, b: w.id, arma: l.w || '', el: l.el, puno: l.w ? 0 : 1, d, ultimo: 1 }); } } }
    const gana = M.A.hp <= 0 && M.B.hp <= 0 ? 'E' : M.A.hp <= 0 ? 'B' : M.B.hp <= 0 ? 'A' : Math.abs(M.A.hp / M.A.max - M.B.hp / M.B.max) < .02 ? 'E' : (M.A.hp / M.A.max > M.B.hp / M.B.max ? 'A' : 'B');
    const dmg = [Math.round(DMG.A), Math.round(DMG.B)], ganaT = gana !== 'E' ? gana : dmg[0] >= dmg[1] ? 'A' : 'B';   /* en el torneo no hay empate: gana la que hizo más daño */
    push({ k: 'fin', gana, ganaT, dmg });
    return { ev, gana, ganaT, dmg, U: Object.fromEntries(Object.entries(U).map(([k, x]) => [k, { id: k, side: x.side, main: x.main, pet: x.pet || '', n: x.n, max: x.max, ty: x.ty || '', dsK: x.main ? x.dsK || '' : '', lv: x.lv || 0, sp: x.sp0 || [], fu: x.fu | 0, ag: x.ag | 0, ra: x.ra | 0, vi: x.vi | 0 }])) };
  }

  /* =====================================================================
     DIBUJOS: bichitos, armas y el Tocón
     ===================================================================== */
  function bicho(g, id, x, y, s, t, dir, o) {
    o = o || {}; const m = MASC[id]; if (!m) return;
    /* compañero con dibujo nuevo (tortuga, rana): cuadros pintados, mirando hacia la rival */
    if (typeof PELEA !== 'undefined' && PELEA && PELEA.PET[id]) {
      const pf = PELEA.PET[id], fr = o.fr || 'quieta0', h = 50 * s;
      const op = { ref: 160, flip: dir < 0, a: o.a, flash: o.hit, sx: o.sx, sy: o.sy };   /* g46 · respiración */
      if (PELEA.pies(g, pf + '_' + fr, x, y + h * .5, h, op)) return;
      /* g40 · si esa pose no existe o todavía no cargó: su pose quieta; y si tampoco, nada (nunca el dibujo viejo) */
      if (PELEA.pies(g, pf + '_quieta0', x, y + h * .5, h, op)) return;
      return;
    }
    g.save(); g.translate(x, y); g.scale(s * dir, s); g.globalAlpha = o.a == null ? 1 : o.a;
    const fl = .6 + .4 * Math.abs(Math.sin(t * 22 + (o.ph || 0)));
    const ala = (ax, ay, rx, ry, rot) => { g.fillStyle = 'rgba(232,246,255,' + (.35 + fl * .3) + ')'; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(ax, ay, rx, ry * fl, rot, 0, 6.283); g.fill(); g.stroke(); };
    const ojo = (ex, ey, r) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, r, 0, 6.283); g.fill(); g.fillStyle = '#0E1A1F'; g.beginPath(); g.arc(ex + r * .3, ey, r * .5, 0, 6.283); g.fill(); };
    g.lineWidth = 2.4; g.strokeStyle = '#1E140C';
    if (id === 'abeja' || id === 'avispon') {
      ala(-4, -14, 10, 6, -.5); ala(6, -14, 9, 5, .4);
      const c1 = id === 'abeja' ? '#FFD84D' : '#FF9A3B';
      g.fillStyle = c1; g.beginPath(); g.ellipse(-2, 0, 15, 11, 0, 0, 6.283); g.fill(); g.stroke();
      g.strokeStyle = '#1E140C'; g.lineWidth = 3.4; [-8, -1, 6].forEach(k => { g.beginPath(); g.moveTo(k, -9); g.lineTo(k, 9); g.stroke(); });
      g.fillStyle = '#1E140C'; g.beginPath(); g.arc(14, -2, 8, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(-17, 0); g.lineTo(-24, 3); g.lineTo(-16, 5); g.fill(); ojo(17, -4, 3.2);
      if (id === 'avispon') { g.fillStyle = '#FFCB3D'; g.beginPath(); g.moveTo(10, -9); g.lineTo(13, -15); g.lineTo(16, -10); g.fill(); }
    } else if (id === 'mariquita') {
      g.fillStyle = '#E8423B'; g.beginPath(); g.arc(0, 0, 14, Math.PI, 0); g.lineTo(14, 4); g.quadraticCurveTo(0, 10, -14, 4); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#1E140C'; [[-6, -6], [5, -8], [-2, 1], [8, -1]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 2.6, 0, 6.283); g.fill(); });
      g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 5); g.stroke(); g.beginPath(); g.arc(15, 0, 6, 0, 6.283); g.fill(); ojo(17, -1, 2.4);
    } else if (id === 'hormigas') {
      g.fillStyle = '#3A2A2A'; [[-10, 2, 6], [0, 0, 5], [10, -1, 7]].forEach(([a, b, r]) => { g.beginPath(); g.arc(a, b, r, 0, 6.283); g.fill(); g.stroke(); });
      g.strokeStyle = '#3A2A2A'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 3, 3); g.lineTo(i * 6, 12 + Math.sin(t * 20 + i) * 2); g.stroke(); }
      g.beginPath(); g.moveTo(14, -6); g.quadraticCurveTo(18, -14, 22, -12); g.stroke(); ojo(13, -2, 2.2);
    } else if (id === 'escarabajo') {
      const gr = g.createLinearGradient(-16, -14, 16, 12); gr.addColorStop(0, '#8FB8FF'); gr.addColorStop(1, '#24406E');
      g.fillStyle = gr; g.beginPath(); g.ellipse(-2, 0, 18, 14, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2, -14); g.lineTo(-2, 14); g.stroke();
      g.fillStyle = '#1E2A3A'; g.beginPath(); g.arc(17, 0, 7, 0, 6.283); g.fill(); g.fillStyle = '#FFCB3D'; g.beginPath(); g.moveTo(20, -5); g.quadraticCurveTo(30, -16, 24, -2); g.fill(); ojo(19, -1, 2.4);
    } else if (id === 'libelula') {
      ala(-2, -10, 16, 4, -.2); ala(-2, -4, 14, 3.5, .15);
      g.fillStyle = '#6FE3C1'; g.beginPath(); g.ellipse(-8, 0, 16, 3.5, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(10, -1, 6, 0, 6.283); g.fill(); g.stroke(); ojo(12, -3, 3);
    } else if (id === 'mantis') {
      g.fillStyle = '#8FCB4A'; g.beginPath(); g.ellipse(-6, 4, 14, 6, -.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(4, 0); g.lineTo(10, -12); g.stroke(); g.beginPath(); g.moveTo(10, -12); g.lineTo(20, -4 + Math.sin(t * 8) * 3); g.lineTo(16, 2); g.stroke();
      g.beginPath(); g.moveTo(10, -14); g.lineTo(18, -18); g.lineTo(14, -10); g.closePath(); g.fill(); g.stroke(); ojo(15, -15, 2.4);
    } else if (id === 'grillo') {
      g.fillStyle = '#7A5A3A'; g.beginPath(); g.ellipse(-2, 2, 15, 9, 0, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-6, 4); g.lineTo(-16, -10); g.lineTo(-20, 8); g.stroke(); g.fillStyle = '#5A3A2A'; g.beginPath(); g.arc(14, 0, 6.5, 0, 6.283); g.fill(); g.stroke(); ojo(16, -2, 2.6);
      g.beginPath(); g.moveTo(18, -5); g.quadraticCurveTo(28, -22, 34, -16); g.stroke();
    }
    if (o.hit) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.hit; g.drawImage(core(32), -24, -24, 48, 48); }
    g.restore();
  }
  function arma(g, id, x, y, s, rot) {
    const a = ARMAS[id]; if (!a) return;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s); g.lineWidth = 2.4; g.strokeStyle = '#1E140C';
    if (id === 'espina') { g.fillStyle = '#4A7A2A'; g.fillRect(-4, -2, 26, 5); g.strokeRect(-4, -2, 26, 5); g.fillStyle = '#FF85B4'; g.beginPath(); g.moveTo(22, -5); g.lineTo(40, .5); g.lineTo(22, 6); g.closePath(); g.fill(); g.stroke(); }
    else if (id === 'aguijon') { g.fillStyle = '#2A1A10'; g.fillRect(-6, -2, 22, 4); g.fillStyle = '#FFCB3D'; g.beginPath(); g.moveTo(16, -4); g.lineTo(44, 0); g.lineTo(16, 4); g.closePath(); g.fill(); g.stroke(); }
    else if (id === 'bellota') { g.fillStyle = '#7A5A3A'; g.fillRect(-4, -2, 18, 4); g.fillStyle = '#C9925A'; g.beginPath(); g.ellipse(24, 0, 10, 12, 0, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#7A4A2A'; g.beginPath(); g.ellipse(18, 0, 5, 13, 0, 0, 6.283); g.fill(); g.stroke(); }
    else if (id === 'ramita') { g.strokeStyle = '#7A5A3A'; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, 0); g.lineTo(36, -2); g.stroke(); g.fillStyle = '#5AD594'; g.beginPath(); g.ellipse(26, -8, 6, 3, -.6, 0, 6.283); g.fill(); }
    else if (id === 'petalo') { g.fillStyle = '#FF9AC0'; g.beginPath(); g.ellipse(6, 0, 14, 18, 0, 0, 6.283); g.fill(); g.stroke(); g.strokeStyle = '#FFE0EC'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6, -14); g.lineTo(6, 14); g.stroke(); }
    else if (id === 'gota') { g.fillStyle = '#8FD4FF'; g.beginPath(); g.moveTo(10, -14); g.quadraticCurveTo(22, 2, 10, 10); g.quadraticCurveTo(-2, 2, 10, -14); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(7, 0, 2.5, 0, 6.283); g.fill(); }
    else if (id === 'pluma') { g.fillStyle = '#EDF4F0'; g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(18, -12, 40, -2); g.quadraticCurveTo(18, 8, -4, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(38, -2); g.stroke(); }
    else if (id === 'piedra') { g.fillStyle = '#7A5A3A'; g.fillRect(-4, -2, 16, 4); g.fillStyle = '#9AA8AC'; g.beginPath(); g.moveTo(14, -9); g.lineTo(28, -8); g.lineTo(32, 4); g.lineTo(20, 10); g.lineTo(12, 3); g.closePath(); g.fill(); g.stroke(); }
    else if (id === 'pinza') { g.fillStyle = '#4A6AB8'; g.beginPath(); g.moveTo(-4, -3); g.lineTo(20, -6); g.quadraticCurveTo(40, -10, 36, 2); g.lineTo(24, -1); g.lineTo(26, 6); g.quadraticCurveTo(40, 8, 30, 12); g.lineTo(-4, 4); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  }
  /* miniaturas (para tarjetas): un canvas chiquito con el bicho o el arma */
  function mini(kind, id, px, sil) {
    if (kind === 'arma' && typeof PELEA !== 'undefined' && PELEA && PELEA.ARMA[id]) { const im = new Image(); im.src = PELEA.icono(id); im.alt = ''; im.width = im.height = px; im.style.cssText = 'width:' + px + 'px;height:' + px + 'px;object-fit:contain' + (sil ? ';filter:brightness(0) opacity(.75)' : ''); im.setAttribute('aria-hidden', 'true'); if (sil) im.classList.add('sil'); return im; }
    if (kind === 'arma' && window.NWPZ && NWPZ.ARMAS_PZ[id] && ARTE_NUEVO) return miniArma(id, px, sil);
    /* g38 · compañeros con dibujo: su cuadro «quieta» como ícono (no depende de que ya esté cargado) */
    if (kind === 'masc' && typeof PELEA !== 'undefined' && PELEA && PELEA.iconoPet && PELEA.PET[id]) { const im = new Image(); im.src = PELEA.iconoPet(id); im.alt = ''; im.width = im.height = px; im.style.cssText = 'width:' + px + 'px;height:' + px + 'px;object-fit:contain' + (sil ? ';filter:brightness(0) opacity(.75)' : ''); im.setAttribute('aria-hidden', 'true'); if (sil) im.classList.add('sil'); return im; }
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = px * d; c.height = px * d; c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('2d'); g.scale(d, d);
    if (kind === 'masc') bicho(g, id, px / 2, px / 2 + 2, px / 46, .3, 1); else arma(g, id, px * .16, px * .62, px / 58, -.55);
    /* lo que todavía no tienes: solo la silueta, para dar intriga */
    if (sil) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#07110C'; g.fillRect(0, 0, px, px); c.classList.add('sil'); }
    return c;
  }
  /* el Tocón: cielo, luna, árboles, tribuna con faroles y el tronco con sus anillos (se cachea) */
  let BG = null, BGk = '';
  /* g45 · ESCENARIOS pintados (6: dos estilos × día, noche y otoño). Coordenadas en la imagen (0–1):
     piso = dónde se para la luciérnaga; luces = faroles (titilan); agua = cascadas [x, arriba, abajo] (brillan); brillos = flores y cristales que laten */
  const ESC = {
    a_dia: { piso: .79, tema: 'dia', luces: [[.175, .27, '#FFD27A'], [.826, .27, '#FFD27A']], agua: [[.432, .40, .57], [.578, .42, .57], [.605, .45, .57]], rayos: 1 },
    a_noche: { piso: .79, tema: 'noche', luces: [[.178, .26, '#C9A2FF'], [.825, .26, '#C9A2FF']], agua: [[.475, .43, .55], [.615, .44, .55]], luna: [.628, .17],
      brillos: [[.09, .76, '#6FA3FF'], [.04, .6, '#B48BFF'], [.935, .64, '#B48BFF'], [.958, .86, '#B48BFF'], [.885, .73, '#6CE8FF'], [.37, .52, '#6CE8FF'], [.69, .53, '#6CE8FF']] },
    a_otono: { piso: .79, tema: 'otono', luces: [[.175, .26, '#FFC060'], [.826, .26, '#FFC060']], agua: [[.385, .40, .55], [.435, .40, .55], [.607, .44, .56]] },
    b_dia: { piso: .76, tema: 'dia', luces: [[.143, .33, '#FFD27A']], agua: [[.555, .25, .42], [.748, .33, .45]], rayos: 1 },
    b_noche: { piso: .77, tema: 'noche', luces: [[.143, .28, '#FFD27A'], [.9, .6, '#FFD27A']], luna: [.79, .08],
      brillos: [[.13, .63, '#8FE0FF'], [.94, .63, '#C9A2FF'], [.065, .76, '#B48BFF'], [.265, .55, '#B48BFF'], [.4, .15, '#FFE38A'], [.43, .45, '#FFE38A']] },
    b_otono: { piso: .79, tema: 'otono', luces: [[.143, .32, '#FFC060'], [.91, .30, '#FFC060']], sol: [.82, .25], agua: [[.565, .40, .50], [.778, .42, .50]] }
  };
  const ESC_IM = {};
  function escImg(k) { if (!ESC_IM[k]) { const i = new Image(); i.decoding = 'async'; i.src = '../img/escenarios/' + k + '.webp' + OBJV; ESC_IM[k] = i; } const i = ESC_IM[k]; return i.complete && i.naturalWidth ? i : null; }
  function escListo(k, ms) { escImg(k); const i = ESC_IM[k]; if (i.complete) return Promise.resolve(); return new Promise(ok => { const t = setTimeout(ok, ms); i.addEventListener('load', () => { clearTimeout(t); ok(); }, { once: true }); i.addEventListener('error', () => { clearTimeout(t); ok(); }, { once: true }); }); }
  /* la imagen cubre todo el alto y se centra (en el celu se ve el centro del tocón) */
  function escCaja(im) { const sc = H / im.naturalHeight, w = im.naturalWidth * sc; return { x0: (W - w) / 2, w, sc }; }
  function escPt(nx, ny) { const im = R && R.esc && escImg(R.esc); if (!im) return null; const c = escCaja(im); return { x: c.x0 + nx * c.w, y: ny * H, k: H / 400 }; }
  function fondoEsc(W, H) {
    const im = escImg(R.esc); if (!im) return null; const k = W + 'x' + H + R.esc; if (BG && BGk === k) return BG; BGk = k;
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d);
    const b = escCaja(im); g.imageSmoothingQuality = 'high'; g.drawImage(im, b.x0, 0, b.w, H);
    try { const m = document.createElement('canvas'); m.width = 24; m.height = 14; const mg = m.getContext('2d'); mg.drawImage(c, 0, c.height * .25, c.width, c.height * .75, 0, 0, 24, 14); const px = mg.getImageData(0, 0, 24, 14).data; let s = 0; for (let i = 0; i < px.length; i += 4) s += .3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2]; R.claro = Math.max(0, Math.min(1, (s / (px.length / 4) - 95) / 70)); } catch (er) { R.claro = 0; }   /* g78 · qué tan claro es el escenario (los efectos de luz se moderan en los de día) */
    /* arriba se oscurece un poco (ahí van las barras de vida) y abajo una viñeta suave */
    let gr = g.createLinearGradient(0, 0, 0, H * .3); gr.addColorStop(0, 'rgba(8,16,20,.55)'); gr.addColorStop(1, 'rgba(8,16,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * .3);
    gr = g.createRadialGradient(W / 2, H * .62, H * .3, W / 2, H * .62, Math.max(W, H) * .8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    BG = c; return c;
  }
  /* lo que se mueve en el escenario: faroles que titilan, cascadas que brillan, viento con hojas o pétalos, mariposas, pájaros y luciérnagas */
  const AMB2 = { k: '', hojas: [], bichos: [], gotas: [], rafaga: -9, pajaros: null, pT: 4 };
  function hojaV(g, x, y, s, rot, col, tipo) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col;
    if (tipo === 'arce') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r0 = i % 2 ? 4 : 9; g.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,20,0,.5)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 9); g.lineTo(0, -6); g.stroke(); }
    else if (tipo === 'petalo') { g.beginPath(); g.ellipse(0, 0, 3.2, 6, 0, 0, 6.283); g.fill(); }
    else { g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(6, -1, 0, 8); g.quadraticCurveTo(-6, -1, 0, -8); g.fill(); g.strokeStyle = 'rgba(20,60,20,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -7); g.lineTo(0, 7); g.stroke(); }
    g.restore();
  }
  function mariposa(g, x, y, s, t, c1, c2) { const f = Math.abs(Math.sin(t * 16)); g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = c1; g.save(); g.scale(.25 + .75 * f, 1); g.beginPath(); g.ellipse(-6, -4, 6, 5, -.4, 0, 6.283); g.ellipse(6, -4, 6, 5, .4, 0, 6.283); g.fill(); g.fillStyle = c2; g.beginPath(); g.ellipse(-4, 4, 4, 3.4, .5, 0, 6.283); g.ellipse(4, 4, 4, 3.4, -.5, 0, 6.283); g.fill(); g.restore();
    g.fillStyle = '#2A1A10'; g.beginPath(); g.ellipse(0, 0, 1.4, 6, 0, 0, 6.283); g.fill(); g.restore(); }
  function decoEsc(g, W, H, t, dt) {
    const E = R.escD, im = escImg(R.esc); if (!E || !im) return false;
    const k = H / 400, T0 = E.tema;
    if (AMB2.k !== R.esc + W + 'x' + H) {   /* se arma una vez por pelea */
      AMB2.k = R.esc + W + 'x' + H; AMB2.hojas = []; AMB2.bichos = []; AMB2.gotas = [];
      const nh = T0 === 'otono' ? 22 : T0 === 'noche' ? 16 : 14;
      for (let i = 0; i < nh; i++) AMB2.hojas.push({ x: Math.random() * W, y: Math.random() * H * .85, v: 28 + Math.random() * 40, ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 3, s: (.7 + Math.random() * .7) * k,
        tipo: T0 === 'otono' ? (i % 3 ? 'arce' : 'hoja') : T0 === 'noche' ? 'petalo' : (i % 3 ? 'hoja' : 'petalo'),
        c: T0 === 'otono' ? ['#E8562A', '#F28C28', '#C9341C', '#F6B93B'][i % 4] : T0 === 'noche' ? ['#8FC8FF', '#C9A2FF', '#E6F0FF'][i % 3] : ['#7BC043', '#A7D95A', '#FFFFFF', '#FFE9F2'][i % 4] });
      const nb = T0 === 'noche' ? 22 : 3;
      for (let i = 0; i < nb; i++) AMB2.bichos.push({ x: Math.random(), y: .18 + Math.random() * (T0 === 'noche' ? .55 : .3), ph: Math.random() * 6.28, v: .2 + Math.random() * .5, c: T0 === 'noche' ? (i % 3 ? '#FFE45C' : '#B6F09C') : T0 === 'otono' ? '#FF9A3B' : ['#7FD3FF', '#FF9AC0', '#FFE14D'][i % 3] });
    }
    const P0 = (nx, ny) => { const c = escCaja(im); return { x: c.x0 + nx * c.w, y: ny * H }; };
    g.save(); g.globalCompositeOperation = 'lighter';
    /* rayos de sol (día) */
    if (E.rayos) for (let i = 0; i < 4; i++) { const x0 = W * (.55 + i * .12) + Math.sin(t * .3 + i) * W * .02, a = .05 + .04 * Math.sin(t * .7 + i * 1.7); g.globalAlpha = Math.max(0, a); const gr = g.createLinearGradient(0, 0, 0, H * .8); gr.addColorStop(0, '#FFF6D0'); gr.addColorStop(1, 'rgba(255,246,208,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x0 + W * .05, -10); g.lineTo(x0 - W * .14, H * .8); g.lineTo(x0 - W * .24, H * .8); g.closePath(); g.fill(); }
    /* luna y sol que laten */
    for (const [p, c, r0] of [[E.luna, '#DDE6FF', .16], [E.sol, '#FFD27A', .26]]) if (p) { const q = P0(p[0], p[1]); g.globalAlpha = .28 + .1 * Math.sin(t * 1.3); g.drawImage(glow(c, 64), q.x - H * r0, q.y - H * r0, H * r0 * 2, H * r0 * 2); }
    /* faroles que titilan */
    for (const [nx, ny, c] of E.luces || []) { const q = P0(nx, ny), fl = .75 + .15 * Math.sin(t * 7.3 + nx * 9) + .1 * Math.sin(t * 13.1 + ny * 7), r0 = H * .1 * fl; g.globalAlpha = .55 * fl; g.drawImage(glow(c, 64), q.x - r0, q.y - r0, r0 * 2, r0 * 2); g.globalAlpha = .7; g.drawImage(glow('#FFFFFF', 32), q.x - r0 * .25, q.y - r0 * .25, r0 * .5, r0 * .5); }
    /* flores y cristales que laten */
    for (const [nx, ny, c] of E.brillos || []) { const q = P0(nx, ny), a = .3 + .25 * Math.sin(t * 2.2 + nx * 20), r0 = H * .06; g.globalAlpha = Math.max(0, a); g.drawImage(glow(c, 32), q.x - r0, q.y - r0, r0 * 2, r0 * 2); }
    /* cascadas: brillitos que caen y espuma */
    for (const [nx, y0, y1] of E.agua || []) { const q0 = P0(nx, y0), q1 = P0(nx, y1); if (q0.x < -20 || q0.x > W + 20) continue;
      if (Math.random() < dt * 14) AMB2.gotas.push({ x: q0.x + (Math.random() - .5) * 8 * k, y: q0.y, y1: q1.y, v: (90 + Math.random() * 60) * k });
      g.globalAlpha = .22 + .1 * Math.sin(t * 5 + nx * 30); g.drawImage(glow('#E6FAFF', 32), q1.x - 14 * k, q1.y - 8 * k, 28 * k, 16 * k); }
    g.fillStyle = '#FFFFFF'; for (let i = AMB2.gotas.length - 1; i >= 0; i--) { const d = AMB2.gotas[i]; d.y += d.v * dt; if (d.y > d.y1) { AMB2.gotas.splice(i, 1); continue; } g.globalAlpha = .55; g.fillRect(d.x, d.y, 1.4 * k, 5 * k); }
    /* luciérnagas (noche) o lucecitas en el aire */
    for (const b of AMB2.bichos) if (T0 === 'noche') { const x = (b.x * W + Math.sin(t * b.v + b.ph) * 40 * k + W) % W, y = b.y * H + Math.cos(t * b.v * 1.4 + b.ph) * 18 * k, a = .3 + .7 * Math.max(0, Math.sin(t * 1.8 + b.ph)); g.globalAlpha = a; g.drawImage(glow(b.c, 32), x - 9 * k, y - 9 * k, 18 * k, 18 * k); g.globalAlpha = Math.min(1, a + .2); g.fillStyle = '#FFFDE0'; g.beginPath(); g.arc(x, y, 1.4 * k, 0, 6.283); g.fill(); }
    g.restore();
    /* mariposas (día y otoño) */
    if (T0 !== 'noche') for (const b of AMB2.bichos) { const x = ((b.x + t * b.v * .03) % 1.2 - .1) * W + Math.sin(t * 1.7 + b.ph) * 30 * k, y = b.y * H + Math.sin(t * 2.3 + b.ph) * 20 * k; mariposa(g, x, y, k * .9, t + b.ph, b.c, '#FFFFFF'); }
    /* pájaros que cruzan el cielo (de día y en otoño) */
    if (T0 !== 'noche') { AMB2.pT -= dt; if (AMB2.pT <= 0 && !AMB2.pajaros) { AMB2.pajaros = { x: -40, y: H * (.12 + Math.random() * .15), v: (60 + Math.random() * 40) * k, n: 3 + Math.floor(Math.random() * 3) }; }
      const pj = AMB2.pajaros; if (pj) { pj.x += pj.v * dt; g.save(); g.strokeStyle = T0 === 'otono' ? 'rgba(70,30,10,.75)' : 'rgba(30,40,60,.7)'; g.lineWidth = 1.8 * k; g.lineCap = 'round';
        for (let i = 0; i < pj.n; i++) { const x = pj.x - i * 22 * k, y = pj.y + (i % 2) * 10 * k + Math.sin(t * 3 + i) * 3 * k, f = Math.sin(t * 12 + i) * 4 * k; g.beginPath(); g.moveTo(x - 7 * k, y - f); g.quadraticCurveTo(x - 3 * k, y - 3 * k, x, y); g.quadraticCurveTo(x + 3 * k, y - 3 * k, x + 7 * k, y - f); g.stroke(); }
        g.restore(); if (pj.x > W + 120) { AMB2.pajaros = null; AMB2.pT = 9 + Math.random() * 8; } } }
    /* viento: hojas o pétalos que vuelan; cada tanto una ráfaga más fuerte con líneas de viento */
    const gust = Math.max(0, Math.sin(t * .45)) ** 6; if (gust > .9 && t - AMB2.rafaga > 6) AMB2.rafaga = t;
    const ra = t - AMB2.rafaga; if (ra < 1.4) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = -W * .3 + ra / 1.4 * W * 1.6 - i * 60 * k, y = H * (.3 + i * .1), L = 120 * k; g.globalAlpha = .22 * Math.sin(ra / 1.4 * Math.PI); g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x - L, y + 8 * k); g.quadraticCurveTo(x - L * .4, y - 10 * k, x, y); g.stroke(); } g.restore(); }
    for (const h of AMB2.hojas) { const w0 = 1 + gust * 2.2 + (ra < 1.4 ? 1.5 : 0); h.x += h.v * w0 * dt * k; h.y += (Math.sin(t * 1.6 + h.ph) * 22 + 14) * dt * k; h.rot += h.vr * dt * w0; if (h.x > W + 20) { h.x = -20; h.y = Math.random() * H * .7; } if (h.y > H + 20) { h.y = -10; h.x = Math.random() * W; }
      if (T0 === 'noche') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.drawImage(glow(h.c, 32), h.x - 7 * h.s, h.y - 7 * h.s, 14 * h.s, 14 * h.s); g.restore(); }
      g.globalAlpha = T0 === 'noche' ? .85 : .95; hojaV(g, h.x, h.y, h.s, h.rot, h.c, h.tipo); g.globalAlpha = 1; }
    return true;
  }
  function fondo(W, H) {
    const k = W + 'x' + H; if (BG && BGk === k) return BG; BGk = k;
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d);
    const r = azar(11), cx = W / 2, cy = H * .72, rx = W * .58, ry = H * .13, lado = H * .07;
    /* cielo con nebulosa */
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0B1B2A'); gr.addColorStop(.35, '#10302E'); gr.addColorStop(.6, '#173A2A'); gr.addColorStop(1, '#0A1610'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    [['#2F7A5A', .2, .18, 220], ['#2F6F8A', .78, .12, 200], ['#A04F6A', .55, .3, 160]].forEach(([col, x, y, rr]) => { g.globalAlpha = .28; g.drawImage(glow(col, 64), W * x - rr, H * y - rr, rr * 2, rr * 2); });
    g.globalAlpha = 1;
    for (let i = 0; i < 160; i++) { const y = r() * H * .5, a = .25 + r() * .75, s2 = r() < .08 ? 2 : 1; g.globalAlpha = a; g.fillStyle = r() < .2 ? '#FFE9C0' : '#FFFFFF'; g.fillRect(r() * W, y, s2, s2); if (s2 === 2 && r() < .5) { g.globalAlpha = a * .5; g.fillRect(r() * W, y, 1, 5); } }
    g.globalAlpha = .55; g.drawImage(glow('#FFE9A0', 64), cx - 150, H * .14 - 150, 300, 300); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    /* luna con cráteres */
    gr = g.createRadialGradient(cx - 10, H * .13, 4, cx, H * .15, 34); gr.addColorStop(0, '#FFFBE8'); gr.addColorStop(1, '#F2DFA6'); g.fillStyle = gr; g.beginPath(); g.arc(cx, H * .15, 32, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(200,170,110,.35)'; [[-11, -7, 7], [10, 6, 5], [4, -14, 3.5], [-4, 12, 4]].forEach(([a, b, rr]) => { g.beginPath(); g.arc(cx + a, H * .15 + b, rr, 0, 6.283); g.fill(); });
    /* tres capas de bosque */
    const capa = (base, alto, col, n, jit) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, base); for (let i = 0; i <= n; i++) { const x = i * W / n, h = alto * (.6 + r() * .55); g.lineTo(x - W / n * .45, base - h * .35); g.lineTo(x - W / n * .25, base - h * .7); g.lineTo(x, base - h - r() * jit); g.lineTo(x + W / n * .25, base - h * .7); g.lineTo(x + W / n * .45, base - h * .35); } g.lineTo(W, H); g.fill(); };
    capa(H * .43, H * .16, '#17402E', 9, 14); capa(H * .47, H * .13, '#123426', 12, 10);
    /* luciérnagas lejanas entre los árboles */
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (.3 + r() * .16); g.globalAlpha = .5 + r() * .5; g.drawImage(glow(r() < .5 ? '#FFE45C' : '#B6F09C', 32), x - 6, y - 6, 12, 12); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    capa(H * .52, H * .1, '#0D281D', 15, 6);
    /* tribuna de madera con público */
    gr = g.createLinearGradient(0, H * .45, 0, H * .6); gr.addColorStop(0, '#4A2E1A'); gr.addColorStop(1, '#2A1A10'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-10, H * .6); g.quadraticCurveTo(cx, H * .4, W + 10, H * .6); g.lineTo(W + 10, H * .66); g.lineTo(-10, H * .66); g.fill();
    g.strokeStyle = 'rgba(255,210,150,.16)'; g.lineWidth = 1.5; for (let f = 0; f < 3; f++) { g.beginPath(); g.moveTo(-10, H * (.6 + f * .02)); g.quadraticCurveTo(cx, H * (.4 + f * .02), W + 10, H * (.6 + f * .02)); g.stroke(); }
    const bicho2 = (x, y, s2, col) => { g.save(); g.translate(x, y); g.scale(s2, s2); g.fillStyle = 'rgba(230,245,255,.55)'; g.beginPath(); g.ellipse(-6, -10, 6, 3.5, -.6, 0, 6.283); g.ellipse(6, -10, 6, 3.5, .6, 0, 6.283); g.fill(); g.fillStyle = col; g.strokeStyle = '#140C08'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 4, 7, 8, 0, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -6, 6.5, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-2.4, -6.5, 2, 0, 6.283); g.arc(2.4, -6.5, 2, 0, 6.283); g.fill(); g.fillStyle = '#140C08'; g.beginPath(); g.arc(-2, -6.2, 1, 0, 6.283); g.arc(2.8, -6.2, 1, 0, 6.283); g.fill(); g.restore(); };
    const cols = ['#FFD84D', '#E8423B', '#6FA3FF', '#8FCB4A', '#B48BFF', '#FF9A3B', '#6FE3C1'];
    for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 18; i++) { const t2 = (i + .5 + fila * .5) / 18, x = t2 * W, y = H * (.56 - fila * .035) - Math.sin(t2 * Math.PI) * H * .12 + (r() - .5) * 4; bicho2(x, y, (.95 - fila * .15) * Math.min(1, W / 420), cols[Math.floor(r() * cols.length)]); }
    /* el tronco: costado con corteza y raíces */
    gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0); gr.addColorStop(0, '#2A160A'); gr.addColorStop(.25, '#5A341A'); gr.addColorStop(.5, '#6E4222'); gr.addColorStop(.8, '#4A2A14'); gr.addColorStop(1, '#22120A');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy + lado, rx * 1.02, ry, 0, 0, Math.PI); g.lineTo(cx - rx * 1.02, cy); g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(20,10,4,.55)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = Math.PI * (i + .5) / 40, x = cx - Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + (r() - .5) * 6, y0 + lado * .4, x + (r() - .5) * 6, y0 + lado * .7, x + (r() - .5) * 4, y0 + lado + Math.sin(a) * 4); g.stroke(); }
    g.fillStyle = '#3A2010'; for (let i = 0; i < 7; i++) { const a = Math.PI * (.08 + i * .14), x = cx - Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry + lado; g.beginPath(); g.moveTo(x - 14, y0 - 6); g.quadraticCurveTo(x + (r() - .5) * 40, y0 + 18, x + (x < cx ? -40 : 40) * r(), y0 + 26 + r() * 14); g.quadraticCurveTo(x + 6, y0 + 10, x + 14, y0 - 6); g.fill(); }
    /* la cara de arriba del tronco: anillos, grietas y musgo en el borde */
    const rings = ['#D8A468', '#B9844C', '#CF9A5E', '#A9733F', '#C58E54', '#9A6535', '#BD8650', '#E0B47A'];
    rings.forEach((col, i) => { const k2 = 1 - i / rings.length; g.fillStyle = col; g.beginPath(); g.ellipse(cx + (r() - .5) * 3, cy, rx * k2, ry * k2, 0, 0, 6.283); g.fill(); });
    g.strokeStyle = 'rgba(70,35,10,.35)'; g.lineWidth = 1; for (let i = 0; i < 28; i++) { const a = r() * 6.283, a0 = .1 + r() * .3; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * a0, cy + Math.sin(a) * ry * a0); g.lineTo(cx + Math.cos(a + .05) * rx * (.6 + r() * .4), cy + Math.sin(a + .05) * ry * (.6 + r() * .4)); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,230,180,.25)'; g.beginPath(); g.ellipse(cx, cy, rx * .995, ry * .99, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, x = cx + Math.cos(a) * rx * (.94 + r() * .07), y0 = cy + Math.sin(a) * ry * (.92 + r() * .09); g.fillStyle = ['#5E8A2E', '#79A83A', '#4A7426'][i % 3]; g.beginPath(); g.ellipse(x, y0, 4 + r() * 6, 2 + r() * 2.5, 0, 0, 6.283); g.fill(); }
    gr = g.createRadialGradient(cx, cy - ry * .2, ry * .2, cx, cy, rx * 1.05); gr.addColorStop(0, 'rgba(255,235,180,.22)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,8,0,.45)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.283); g.fill();
    /* frente: pasto, helechos y hongos que brillan */
    gr = g.createLinearGradient(0, H * .8, 0, H); gr.addColorStop(0, '#16261A'); gr.addColorStop(1, '#0A140E'); g.fillStyle = gr; g.fillRect(0, cy + lado + ry * .6, W, H);
    for (let i = 0; i < 140; i++) { const x = r() * W, y0 = cy + lado + ry * .5 + r() * (H - cy) * .5, h = 8 + r() * 16; g.strokeStyle = ['#2E5A2A', '#3E7A34', '#24482A'][i % 3]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (r() - .5) * 8, y0 - h * .6, x + (r() - .5) * 10, y0 - h); g.stroke(); }
    const hongo = (x, y0, s2, col) => { g.save(); g.translate(x, y0); g.scale(s2, s2); g.fillStyle = '#EDE3CF'; g.fillRect(-3, -10, 6, 12); g.fillStyle = col; g.beginPath(); g.ellipse(0, -11, 11, 7, 0, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-4, -14, 1.6, 0, 6.283); g.arc(3, -13, 1.2, 0, 6.283); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(glow(col, 32), -22, -30, 44, 40); g.restore(); };
    hongo(W * .06, H * .96, 1.3, '#FFD45A'); hongo(W * .11, H * .99, .9, '#FF7FA0'); hongo(W * .92, H * .95, 1.2, '#FF7FA0'); hongo(W * .86, H * .99, .8, '#FFD45A');
    const helecho = (x, y0, s2, dir) => { g.save(); g.translate(x, y0); g.scale(s2 * dir, s2); g.strokeStyle = '#12301C'; g.fillStyle = '#163A22'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -60, 80, -90); g.stroke(); for (let i = 1; i < 12; i++) { const t2 = i / 12, px = 30 * 2 * t2 * (1 - t2) + 80 * t2 * t2, py = -60 * 2 * t2 * (1 - t2) - 90 * t2 * t2, L = 18 * (1 - t2) + 6; g.beginPath(); g.ellipse(px - 6, py - 6, L, 3.5, -.9, 0, 6.283); g.ellipse(px + 6, py + 4, L, 3.5, .5, 0, 6.283); g.fill(); } g.restore(); };
    helecho(-10, H + 8, 1.1, 1); helecho(W + 10, H + 8, 1.1, -1);
    /* jardín de luciérnagas: rosas en el borde del tocón, maleza adelante y enredaderas en los costados */
    if (window.TEMA) {
      if (!TEMA.listo) TEMA.cuandoListo(() => { BG = null; });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (.06 + i * .11) + (r() - .5) * .08, x = cx - Math.cos(a) * rx * 1.0, y0 = cy + Math.sin(a) * ry * .98 + 2; TEMA.rosa(g, x, y0, 6 + r() * 4, r() * 6); }
      TEMA.maleza(g, -20, W + 20, H + 10, Math.min(110, H * .14), 1, .7);
      TEMA.costado(g, 0, H * .02, H * .7, 42, 1, 0, 1); TEMA.costado(g, W, H * .06, H * .66, 42, -1, 70, 1);
      TEMA.esquina(g, -4, -4, 120, 1, 1); TEMA.esquina(g, W + 4, -4, 120, -1, 1);
    }
    /* viñeta */
    gr = g.createRadialGradient(cx, H * .55, H * .25, cx, H * .55, H * .85); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    BG = c; return c;
  }
  /* lo que se mueve: guirnaldas que titilan, faroles y luciérnagas sueltas en el aire */
  const AMB = Array.from({ length: 28 }, (_, i) => ({ x: Math.random(), y: .2 + Math.random() * .55, v: .2 + Math.random() * .6, p: Math.random() * 6.28, c: i % 3 ? '#FFE45C' : '#B6F09C' }));
  function faroles(g, W, H, t) {
    g.globalCompositeOperation = 'lighter';
    for (let gi = 0; gi < 2; gi++) { const y0 = H * (.27 + gi * .07); g.strokeStyle = 'rgba(255,230,170,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(W / 2, y0 + H * .07, W, y0); g.stroke();
      for (let i = 0; i < 12; i++) { const u = (i + .5) / 12, x = u * W, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + H * .07) + u * u * y0, col = ['#FFCB3D', '#FF85B4', '#6CCBFF', '#B6F09C'][(i + gi) % 4], a = .55 + .45 * Math.sin(t * 2.4 + i * 1.3 + gi * 2);
        g.globalAlpha = a * .8; g.drawImage(glow(col, 32), x - 13, y - 9, 26, 26); g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 4, 2.6, 3.6, 0, 0, 6.283); g.fill(); } }
    for (const f of AMB) { const x = (f.x * W + Math.sin(t * f.v + f.p) * 24) % W, y = f.y * H + Math.cos(t * f.v * 1.3 + f.p) * 14, a = .35 + .65 * Math.max(0, Math.sin(t * 1.7 + f.p)); g.globalAlpha = a; g.drawImage(glow(f.c, 32), x - 7, y - 7, 14, 14); g.fillStyle = '#FFFBE0'; g.fillRect(x - .8, y - .8, 1.6, 1.6); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* =====================================================================
     PANTALLAS
     ===================================================================== */
  const css = document.createElement('style');
  css.textContent = `
.tzh canvas,.tzr canvas,.tzkit canvas,.tzop canvas,.tzli canvas{position:static!important;inset:auto!important;display:block}
.tzh .ffc{width:104px!important;height:104px!important}.tzr .ffc{width:68px!important;height:68px!important}.tzr .por{flex:none;width:68px;height:68px}
.tzh{display:flex;gap:14px;align-items:center;padding:16px;border-radius:24px;background:linear-gradient(150deg,#3A2E10,#15242B 70%);border:1px solid #FFCB3D44}
.tzh .ffc{flex:none}.tzh .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.tzh b{font:800 22px 'Bricolage Grotesque'}.tzh small{font-size:13px;color:var(--ink2)}
.tzxp{height:10px;border-radius:5px;background:#0E1A1F;border:1px solid var(--line);overflow:hidden}.tzxp i{display:block;height:100%;background:linear-gradient(90deg,#FFCB3D,#FFE9A0);border-radius:5px;transition:width .8s cubic-bezier(.2,1,.3,1)}
.tzst{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.tzst span{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:16px;background:var(--s1);border:1px solid var(--line);font-size:11.5px;color:var(--ink2);font-weight:700}
.tzst span b{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 17px 'Bricolage Grotesque';color:#0E1A1F}
.tzkit{display:flex;flex-wrap:wrap;gap:8px}.tzkit .k{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,#24363F,#0E1A1F);border:2px solid var(--kc,#2B434D)}
.tzkit .k.no{border-style:dashed;opacity:.5}
.tzgo{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;min-height:68px;border-radius:22px;border:0;background:linear-gradient(180deg,#FFD95A,#FFB83D);color:#0E1A1F;font:800 22px 'Bricolage Grotesque';cursor:pointer;box-shadow:0 10px 24px rgba(255,203,61,.28)}
.tzgo small{font:700 13px 'Atkinson Hyperlegible Next';opacity:.8}.tzgo:active{transform:scale(.98)}
.tzgo.alt{background:var(--s1);color:var(--ink);border:1px solid var(--line);box-shadow:none}
.tzrow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tzt{display:flex;align-items:center;gap:10px;padding:14px;border-radius:20px;background:var(--s1);border:1px solid var(--line);color:var(--ink);cursor:pointer;text-align:left;font-family:inherit}
.tzt .o{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--oc)}.tzt .o svg{width:24px;height:24px}.tzt b{font:800 15px 'Bricolage Grotesque'}
.tzc{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:22px;background:linear-gradient(150deg,#2A2244,#15242B 70%);border:1px solid #B48BFF55}
.tzc .rd{display:flex;gap:6px}.tzc .rd i{flex:1;height:8px;border-radius:4px;background:#0E1A1F;border:1px solid var(--line)}.tzc .rd i.ok{background:#FFCB3D;border-color:#FFCB3D}.tzc .rd i.x{background:#FF6B6B;border-color:#FF6B6B}
.tzhist{display:flex;flex-direction:column;gap:6px}.tzhist div{display:flex;justify-content:space-between;font-size:13.5px;color:var(--ink2);padding:8px 12px;border-radius:12px;background:var(--s1)}.tzhist b.g{color:#5AD594}.tzhist b.p{color:#FF85B4}
.tzr{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;background:var(--s1);border:1px solid var(--line)}
.tzr .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.tzr b{font:800 17px 'Bricolage Grotesque'}.tzr small{font-size:12.5px;color:var(--ink2)}
.tzr .por{position:relative}.tzr .tzty{position:absolute;right:-6px;bottom:-6px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#1C2F37,#0E1A1F);border:2px solid var(--tc);box-shadow:0 0 10px color-mix(in srgb,var(--tc) 55%,transparent);z-index:1}.tzr .tzty{background-size:28px 28px,cover;background-repeat:no-repeat;background-position:center}.tzr .tztn{font:800 12.5px 'Bricolage Grotesque'!important}
.tzlt{display:inline-flex;align-items:center;gap:3px;font-weight:800}.tzlt img{display:inline-block!important;vertical-align:-4px}
.tzr .mk{display:flex;gap:4px}.tzr .mk canvas{border-radius:50%;background:#0E1A1F}
.tzr button{flex:none;min-height:48px;padding:0 16px;border-radius:16px;border:0;background:var(--luz);color:#0E1A1F;font:800 16px 'Bricolage Grotesque';cursor:pointer}
@media (min-width:900px){#phone:has(#sTzPel.on),#phone:has(#sTorneo.on){max-width:min(1040px,96vw)!important}}   /* g43: la portada de la Copa también se abre ancha en PC */#sTzPel{padding:0;background:#0E1A1F}#sTzPel.on{display:flex!important;flex-direction:column}#tzCv{position:relative;flex:1 1 auto;min-height:0;width:100%;height:auto}@media (max-width:640px){#tzCv{flex:0 0 auto;height:min(82vw,52vh)}#sTzPel .tzbar{flex:1 1 auto;min-height:0}#sTzPel .tzlog{flex:1 1 auto;height:auto;min-height:112px}}   /* g42: la pelea arriba y el registro abajo, sin taparse */
.tzpl{position:absolute;left:10px;right:62px;top:calc(8px + env(safe-area-inset-top));display:flex;justify-content:space-between;gap:8px;z-index:3;pointer-events:none}
.tzpl>div{flex:0 1 300px;min-width:0;display:flex;flex-direction:column;gap:3px;padding:5px 9px 6px;border-radius:12px;background:rgba(14,26,31,.72);border:1px solid rgba(255,255,255,.08);backdrop-filter:blur(8px)}
.tzpl>div.r{align-items:flex-end;text-align:right}.tzpl b{font:800 13.5px 'Bricolage Grotesque';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.tzpl small{font-size:10.5px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.tzpl .tzlt img{width:14px!important;height:14px!important}
.tzpl .hp{position:relative;width:100%;height:6px;border-radius:4px;background:#0E1A1F;overflow:hidden}.tzpl .tzsh{position:absolute;top:0;height:100%;width:0;opacity:0;background:repeating-linear-gradient(115deg,#7FD4FF 0 6px,#BFEBFF 6px 9px);box-shadow:0 0 8px #8FD4FF;transition:width .25s,left .25s,right .25s,opacity .25s}.tzpl .hp i{display:block;height:100%;background:linear-gradient(90deg,#5AD594,#B6F09C);transition:width .25s}.tzpl .r .hp{direction:rtl}
.tzpl>div{pointer-events:auto;cursor:pointer}.tzpl .hp{height:11px!important;border-radius:6px!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}.tzpl .hp i{position:absolute;top:0;bottom:0;left:0;transition:width .15s ease-out}.tzpl .r .hp i{left:auto;right:0}
.tzpl .hp i.gh{background:linear-gradient(90deg,#FF6B5A,#FFB199);transition:width .7s cubic-bezier(.5,0,.6,1) .4s}.tzpl .hp i.baja:not(.gh){background:linear-gradient(90deg,#FF8A3D,#FFD45A)}
.tzpl .hpn{position:absolute;inset:0;display:grid;place-items:center;font:800 9px/1 'Bricolage Grotesque';font-style:normal;color:#fff;text-shadow:0 1px 2px #000;direction:ltr}
.tzsps{display:flex;gap:4px;margin-top:3px;flex-wrap:nowrap}@media(max-width:560px){.tzsps{gap:2px}.tzspi{width:21px!important;height:21px!important;border-radius:6px!important}}.tzpl .r .tzsps{justify-content:flex-end}
.tzspi{position:relative;flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:radial-gradient(circle,color-mix(in srgb,var(--rc) 40%,#14232A),#0E1A1F);box-shadow:0 0 0 1.5px var(--rc);transition:filter .3s,opacity .3s}
.tzspi>*{width:84%!important;height:84%!important;position:static!important}.tzspi.us{filter:grayscale(1) brightness(.5);opacity:.6}.tzspi.us::after{content:"✓";position:absolute;right:-3px;bottom:-4px;font:900 10px 'Bricolage Grotesque';color:#9BE25A;text-shadow:0 0 3px #000}
.tzspi.fl{animation:spFl .7s ease-out}@keyframes spFl{0%{transform:scale(1.5);filter:none;box-shadow:0 0 14px var(--rc)}100%{transform:scale(1)}}
.tzxs{display:none;flex-wrap:wrap;gap:4px 8px;margin-top:4px;font-size:11px;color:#DDE8E2}.tzpl .ab .tzxs{display:flex}.tzxs i{font-style:normal;font-weight:800;color:var(--ac)}.tzxs i em{font-style:normal;color:#C9D8D1;font-weight:600}
.tzxl{display:flex;flex-direction:column;gap:3px;width:100%;max-height:150px;overflow:auto;text-align:left;font-size:11.5px;line-height:1.3}.tzpl .r .tzxl{text-align:right}
.tzbar{position:relative;flex:0 0 auto;margin:0 10px calc(10px + env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;gap:8px}
.tzlog{display:flex;flex-direction:column;gap:4px;padding:8px 12px;border-radius:14px;background:rgba(14,26,31,.92);border:1px solid rgba(255,206,90,.18);height:112px;overflow-y:auto;overscroll-behavior:contain;font-size:13.5px;line-height:1.35;scrollbar-width:thin}
.tzlog p{margin:0;animation:tzIn .25s ease-out}
.tzlog .tzex{display:flex;gap:7px;align-items:flex-start;margin:4px 0 2px;padding:6px 9px;border-radius:11px;background:rgba(255,236,190,.07);border:1px solid rgba(255,206,90,.22);font-size:12.5px;line-height:1.35;color:#D9E6DF}
.tzlog .tzex i{flex:none;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;background:#FFCB3D;color:#0E1A1F;font:800 11px/1 'Bricolage Grotesque';font-style:normal;margin-top:1px}
.tzlog p:last-child .tzex,.tzlog p:nth-last-child(2) .tzex{opacity:1}.tzlog p:not(:last-child){opacity:.55}@keyframes tzIn{from{opacity:0;transform:translateY(6px)}}
.tzctl{display:flex;gap:8px}.tzctl button{flex:1;min-height:46px;border-radius:14px;border:1px solid var(--line);background:rgba(14,26,31,.78);color:var(--ink);font:800 15px 'Bricolage Grotesque';cursor:pointer}
.tzx{position:absolute;right:10px;top:calc(74px + env(safe-area-inset-top));z-index:3;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:rgba(14,26,31,.7);color:var(--ink);font-size:18px;cursor:pointer}
.tzov{position:absolute;inset:0;z-index:20;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:rgba(8,14,18,.82);backdrop-filter:blur(8px);text-align:center}
.tzres{width:100%;max-width:340px;display:grid;grid-template-columns:1fr auto auto;gap:3px 12px;font-size:13px;color:var(--ink2);text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:10px 14px}.tzres:empty{display:none}.tzres b{font:800 13px 'Bricolage Grotesque';color:var(--ink)}.tzres .n{text-align:right;font-variant-numeric:tabular-nums;color:var(--ink)}.tzres .h{font:800 11px 'Bricolage Grotesque';letter-spacing:.06em;text-transform:uppercase}.tzres .jug{grid-column:1/-1;margin-top:6px;padding-top:7px;border-top:1px solid rgba(255,255,255,.08);color:#FFE38A}.tzov.on{display:flex}.tzov h2{margin:0;font:800 34px 'Bricolage Grotesque'}.tzov p{margin:0;color:var(--ink2);font-size:15px}
.tzov .tzTag{font:800 13px 'Bricolage Grotesque';letter-spacing:.1em}
.tzops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:420px}
.tzotros{grid-column:1/-1;min-height:48px;border-radius:14px;border:2px dashed #D8BE85;background:rgba(42,28,16,.75);color:#FFE7B0;font:800 15px 'Atkinson Hyperlegible Next',system-ui;cursor:pointer;touch-action:manipulation}.tzotros b{color:#FFC46B;white-space:nowrap}.tzotros:disabled{opacity:.6}
.cz-azar{margin:6px 0 0;font-size:13px;line-height:1.4;color:#5A3A1A}.cz-azar b{color:#3E7A1E}
.tzop{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 10px;border-radius:24px;border:2px solid var(--oc);background:radial-gradient(circle at 50% 0%,color-mix(in srgb,var(--oc) 28%,#15242B),#15242B 65%);color:var(--ink);cursor:pointer;font-family:inherit}
.tzop .pill{padding:3px 10px;border-radius:999px;background:var(--oc);color:#0E1A1F;font:800 11.5px 'Bricolage Grotesque'}
.tzop .ic{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--oc) 40%,#1C2F37),#0E1A1F);box-shadow:0 0 0 4px color-mix(in srgb,var(--oc) 22%,transparent)}
.tzop .ic svg{width:44px;height:44px}.tzop b{font:800 17px 'Bricolage Grotesque'}.tzop small{font-size:12.5px;line-height:1.35;color:var(--ink2)}
.tzop:active{transform:scale(.97)}
.tzlib{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.tzs{position:relative;aspect-ratio:1;border-radius:16px;display:grid;place-items:center;border:2px solid var(--rc);background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--rc) 30%,#1C2F37),#0E1A1F);cursor:pointer;padding:0}
.tzs svg{width:58%;height:58%}.tzs.no{border-color:#2B434D;background:#111E23;filter:grayscale(.9) brightness(.55)}.tzs.no::after{content:"";position:absolute;inset:0;border-radius:14px;background:rgba(0,0,0,.25)}
.tzs.u{border-style:double;border-width:4px}.tzs.sel{outline:3px solid #fff;outline-offset:2px}
.tzdet{display:flex;gap:12px;align-items:center;padding:14px;border-radius:20px;background:var(--s1);border:1px solid var(--line);min-height:84px}
.tzdet .o{flex:none;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:#0E1A1F;border:2px solid var(--rc,#2B434D)}.tzdet .o svg{width:32px;height:32px}
.tzdet b{font:800 17px 'Bricolage Grotesque'}.tzdet small{display:block;font-size:13px;line-height:1.4;color:var(--ink2)}.tzdet em{font-style:normal;font-size:12px;font-weight:800}
.tzseg{display:flex;gap:4px;padding:4px;border-radius:16px;background:var(--s1);border:1px solid var(--line)}
.tzseg button{flex:1;min-height:40px;border:0;border-radius:12px;background:transparent;color:var(--ink2);font:800 14px 'Bricolage Grotesque';cursor:pointer}.tzseg button.on{background:var(--ink);color:#0E1A1F}
.tzli{display:flex;align-items:center;gap:12px;padding:12px;border-radius:20px;background:var(--s1);border:1px solid var(--line)}
.tzli.no{opacity:.45}.tzli .o{flex:none;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,#24363F,#0E1A1F);border:2px solid var(--oc)}
.tzli .tx{flex:1;min-width:0}.tzli b{font:800 16px 'Bricolage Grotesque'}.tzli .rol{margin-left:6px;font-size:11.5px;font-weight:800;color:var(--oc)}.tzli small{display:block;font-size:13px;line-height:1.35;color:var(--ink2)}
.tzpaso{display:flex;gap:12px;align-items:flex-start}.tzpaso>span{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:800 17px 'Bricolage Grotesque';color:#0E1A1F}
.tzpaso b{display:block;font:800 16px 'Bricolage Grotesque'}.tzpaso small{font-size:13.5px;line-height:1.4;color:var(--ink2)}
/* ===== estilo «celda» (pergamino y madera) para la Copa del Tocón ===== */
#sTorneo,#sTzRiv,#sTzLib,#sTzComo{background:radial-gradient(ellipse at 20% 10%,#FFF6D8 0,transparent 55%),radial-gradient(ellipse at 90% 80%,#E9CF8E 0,transparent 60%),repeating-linear-gradient(97deg,rgba(120,80,30,.035) 0 2px,transparent 2px 9px),linear-gradient(170deg,#F6E6BC,#EBD39A);color:#3B2412}
#sTorneo .back.glass,#sTzRiv .back.glass,#sTzLib .back.glass,#sTzComo .back.glass{background:#7A4A22;border:2px solid #4A2A12;color:#FFF2D0;box-shadow:inset 0 2px 0 rgba(255,255,255,.18)}
#sTorneo .back svg,#sTzRiv .back svg,#sTzLib .back svg,#sTzComo .back svg{stroke:#FFF2D0}
#sTorneo h1,#sTzRiv h1,#sTzLib h1,#sTzComo h1{color:#5A2E10;font:800 26px 'Bricolage Grotesque';letter-spacing:.01em;text-shadow:0 2px 0 #FFF4D4}
.cz{display:grid;grid-template-columns:1fr;gap:14px}
.tznav{position:sticky;top:0;z-index:20;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:8px 6px;margin:-4px -6px 10px;background:linear-gradient(180deg,rgba(20,34,28,.96),rgba(20,34,28,.82));backdrop-filter:blur(6px);border-radius:0 0 18px 18px;box-shadow:0 6px 16px rgba(0,0,0,.25)}
.tznav::-webkit-scrollbar{display:none}
.tznav button{flex:none;display:flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:2px solid rgba(255,233,160,.35);background:rgba(255,248,232,.08);color:#FFF3DC;font:700 14px 'Bricolage Grotesque';cursor:pointer;transition:transform .12s,background .15s}
.tznav button:hover{background:rgba(255,248,232,.18);transform:translateY(-1px)}.tznav button:active{transform:scale(.96)}
.tznav button b{font-weight:800}.tznav .tie{background:linear-gradient(180deg,#FFD86A,#E8A21A);border-color:#FFF0B0;color:#4A2A00;box-shadow:0 4px 0 #8A5A10}.tznav .pbn{display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border-radius:999px;background:rgba(74,42,0,.15);font:800 12px 'Bricolage Grotesque'}.tznav .pbn svg,.tznav .pbn img{width:13px;height:13px}.tznav button.pt{position:relative}.tznav button.pt::after{content:'';position:absolute;top:2px;right:4px;width:10px;height:10px;border-radius:50%;background:#FF4D5E;box-shadow:0 0 0 2px #14221C;animation:tzpt 1.4s ease-in-out infinite}@keyframes tzpt{50%{transform:scale(1.25)}}.tznav .pel{background:linear-gradient(180deg,#8FE06A,#4FA83A);border-color:#C9FF9E;color:#10300A;box-shadow:0 4px 0 #2E6A22}
.cz-cta{margin-top:12px;display:flex;flex-direction:column;gap:6px}
.scroll-mt,.tzhoy,.tzmis,.cz-st,#tzMoch{scroll-margin-top:64px}
@media(min-width:860px){.cz{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:start}}
.pap{position:relative;padding:16px;border-radius:14px;background:linear-gradient(175deg,#FFF8E2,#F7E8C0);border:2px solid #C9A66B;box-shadow:0 2px 0 #B38B4E,0 8px 18px rgba(90,50,10,.18)}
.pap::before{content:"";position:absolute;inset:5px;border:1px dashed rgba(150,100,40,.35);border-radius:10px;pointer-events:none}
.wood{position:relative;padding:14px 14px 16px;border-radius:12px;background:repeating-linear-gradient(180deg,#9A5E2C 0 30px,#8A5224 30px 32px,#A2652F 32px 62px,#87501F 62px 64px);border:3px solid #4E2B10;box-shadow:inset 0 2px 0 rgba(255,220,170,.25),0 6px 16px rgba(60,30,5,.3);color:#FFF2D0}
.wood::after{content:"";position:absolute;inset:6px;pointer-events:none;background:radial-gradient(circle at 0 0,#E8D8B0 2.5px,#6B4A22 3.5px,transparent 4.5px) 0 0/100% 100% no-repeat,radial-gradient(circle at 100% 0,#E8D8B0 2.5px,#6B4A22 3.5px,transparent 4.5px),radial-gradient(circle at 0 100%,#E8D8B0 2.5px,#6B4A22 3.5px,transparent 4.5px),radial-gradient(circle at 100% 100%,#E8D8B0 2.5px,#6B4A22 3.5px,transparent 4.5px)}
.wood h3{margin:0 0 10px;font:800 14px 'Bricolage Grotesque';letter-spacing:.05em;color:#FFE7B0;text-shadow:0 2px 0 #4E2B10;text-transform:uppercase}
.cz-yo{display:flex;gap:14px;align-items:flex-start}
.cz-yo .por canvas{position:static!important;inset:auto!important;transform:none!important;width:100%!important;height:100%!important}
.porw{position:relative;flex:none;width:118px;height:118px;margin:4px}.por-mk{position:absolute;inset:-14%;width:128%;height:128%;pointer-events:none;z-index:2;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
.cz-yo .por{position:relative;flex:none;width:118px;height:118px;border-radius:12px;background:radial-gradient(circle at 50% 40%,#FFFBEA,#EED9A6);border:2px solid #C9A66B;display:grid;place-items:center;overflow:hidden}
.cz-yo .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.cz-n{font:800 24px 'Bricolage Grotesque';color:#5A2E10;line-height:1}
.cz-lv{display:inline-flex;align-items:center;gap:6px;font:800 14px 'Bricolage Grotesque';color:#7A4A22}.cz-lv{flex-wrap:wrap}.cz-lv b{white-space:nowrap;padding:2px 8px;border-radius:6px;background:#7A4A22;color:#FFF2D0}
.cz-hp{display:flex;align-items:center;gap:6px;font:700 14px 'Atkinson Hyperlegible Next';color:#5A2E10}.cz-hp i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#E8573F;color:#fff;font-style:normal;font-size:12px;box-shadow:0 2px 0 #A83A26}
.cz-xp{height:10px;border-radius:5px;background:#E2CD97;border:1px solid #B38B4E;overflow:hidden}.cz-xp i{display:block;height:100%;background:linear-gradient(90deg,#7CC243,#B6E36B)}
.cz-xps{font-size:12.5px;color:#7A5A30}
.cz-st{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.cz-st>div{display:grid;grid-template-columns:72px 1fr 50px;align-items:center;gap:8px}
.cz-st span{font:800 13px 'Bricolage Grotesque';color:#5A2E10}
.cz-st .seg{display:grid;grid-template-columns:repeat(20,1fr);gap:2px}.cz-st .seg i{height:12px;border-radius:2px;background:#E5D3A4;border:1px solid #CDB37E}.cz-st .seg i.on{background:var(--sc);border-color:rgba(0,0,0,.25);box-shadow:inset 0 1px 0 rgba(255,255,255,.45)}
.cz-st b{font:800 14px 'Bricolage Grotesque';color:#5A2E10;text-align:right}
.cz-go{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;min-height:62px;margin-top:14px;border-radius:12px;border:3px solid #3E7A1E;background:linear-gradient(180deg,#9BDB5A,#5FAE2E);color:#1E3A0A;font:800 21px 'Bricolage Grotesque';text-shadow:0 1px 0 rgba(255,255,255,.4);cursor:pointer;box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 4px 0 #3E7A1E}
.cz-go small{font:700 12.5px 'Atkinson Hyperlegible Next';color:#24420E;text-shadow:none}.cz-go:active{transform:translateY(2px);box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 2px 0 #3E7A1E}
.cz-go.gris{border-color:#8A7A5A;background:linear-gradient(180deg,#E9DDBE,#CDBB8F);color:#5A4A2A;box-shadow:0 4px 0 #8A7A5A}
.cz-nota{margin:8px 0 0;text-align:center;font-size:12.5px;color:#7A5A30}
.cz-sl{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.cz-sl .s{aspect-ratio:1;border-radius:8px;background:rgba(60,30,8,.35);border:2px solid rgba(255,225,170,.28);display:grid;place-items:center;padding:0;cursor:pointer}
.cz-sl .s.on{background:radial-gradient(circle at 45% 35%,#FFF4D4,#E8CC8C);border-color:#FFE7B0;box-shadow:0 2px 0 #4E2B10}
.cz-sl .s canvas{position:static!important;width:84%!important;height:84%!important}
.cz-sk{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.cz-sk .k{aspect-ratio:1;border-radius:6px;display:grid;place-items:center;background:#EAD8A8;border:1px solid #CDB37E;padding:0;cursor:pointer}
.cz-sk .k svg{width:70%;height:70%}.cz-sk .k.no{filter:grayscale(1) sepia(.5) opacity(.4)}.cz-sk .k.on{background:radial-gradient(circle at 45% 35%,#FFFBEA,#F0D99A);border-color:#B38B4E;box-shadow:0 1px 0 #B38B4E}
.cz-det{min-height:46px;margin-top:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.55);border:1px solid #D8BE85;font-size:13px;line-height:1.35;color:#4A2E14}.cz-det b{font-family:'Bricolage Grotesque';font-weight:800}
.cz-h{display:flex;flex-direction:column;gap:6px}
.cz-h div{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;border:2px solid;font-size:13px;line-height:1.3}
.cz-h .g{background:linear-gradient(180deg,#DDF5BE,#C5EA9B);border-color:#7CB342;color:#2E4A12}.cz-h .p{background:linear-gradient(180deg,#FFD9CF,#F7BFAF);border-color:#E07A5F;color:#5A1E10}
.cz-h div i{flex:none;width:24px;height:24px;border-radius:6px;display:grid;place-items:center;font-style:normal;font:800 13px 'Bricolage Grotesque';color:#fff}.cz-h .g.e{background:linear-gradient(180deg,#FFF3C4,#FBE29A);border-color:#E0B43C;color:#5A4210}.cz-h .g.e i{background:#D9A520}.cz-h .g i{background:#5FAE2E}.cz-h .p i{background:#D9533A}
.cz-copa{display:flex;flex-direction:column;gap:8px}.cz-copa .rd{display:flex;gap:6px}.cz-copa .rd i{flex:1;height:10px;border-radius:5px;background:rgba(60,30,8,.4);border:1px solid rgba(255,225,170,.3)}.cz-copa .rd i.ok{background:#FFCB3D}.cz-copa .rd i.x{background:#E8573F}
.cz-copa p{margin:0;font-size:13px;color:#FFE7B0}
.cz-btn2{min-height:46px;border-radius:10px;border:2px solid #3E7A1E;background:linear-gradient(180deg,#9BDB5A,#5FAE2E);color:#1E3A0A;font:800 16px 'Bricolage Grotesque';cursor:pointer;box-shadow:0 3px 0 #3E7A1E}
.cz-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cz-lk{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:10px;border:2px solid #B38B4E;background:#FFF4D6;color:#5A2E10;font:800 14px 'Bricolage Grotesque';cursor:pointer;box-shadow:0 3px 0 #B38B4E}
/* rivales en pergamino */
#sTzRiv p{color:#6A4A22!important}
#sTzRiv .tzr{background:linear-gradient(175deg,#FFF8E2,#F7E8C0);border:2px solid #C9A66B;box-shadow:0 2px 0 #B38B4E}
#sTzRiv .tzr b{color:#5A2E10}#sTzRiv .tzr small{color:#7A5A30}
#sTzRiv .tzr button{border:2px solid #3E7A1E;background:linear-gradient(180deg,#9BDB5A,#5FAE2E);color:#1E3A0A;box-shadow:0 3px 0 #3E7A1E}
#sTzRiv .tzr .mk canvas{background:#EAD8A8!important;border:1px solid #CDB37E}
#sTzRiv .btn.alt{background:#FFF4D6;color:#5A2E10;border:2px solid #B38B4E}
#sTzRiv .tzr .por{border-radius:10px;background:radial-gradient(circle at 50% 40%,#FFFBEA,#EED9A6);border:2px solid #C9A66B}
/* colección y cómo se juega en pergamino */
#sTzLib p,#sTzComo p,#sTzComo small{color:#5A3A1A!important}#sTzLib b{color:#3B2412}
#sTzLib .tzseg{background:#E8D3A0;border-color:#C9A66B}#sTzLib .tzseg button{color:#7A5A30}#sTzLib .tzseg button.on{background:#7A4A22;color:#FFF2D0}
#sTzLib .tzdet,#sTzLib .tzli{background:linear-gradient(175deg,#FFF8E2,#F7E8C0);border:2px solid #C9A66B}#sTzLib .tzli small,#sTzLib .tzdet small{color:#6A4A22}
#sTzLib .tzli .o{background:radial-gradient(circle at 45% 35%,#FFFBEA,#EED9A6)}
#sTzLib .tzs{border-radius:10px}
#sTzComo .tzc{background:linear-gradient(175deg,#FFF8E2,#F7E8C0);border:2px solid #C9A66B}#sTzComo .tzpaso b{color:#5A2E10}
#sTzComo .tzgo{border:3px solid #3E7A1E;background:linear-gradient(180deg,#9BDB5A,#5FAE2E);color:#1E3A0A;box-shadow:0 4px 0 #3E7A1E}
/* subir de nivel: dos carteles de madera con pergamino */
#tzNiv{background:rgba(30,16,6,.78)}
#tzNiv h2{color:#FFE7B0;text-shadow:0 3px 0 #4E2B10}#tzNiv p{color:#F3DDA8}
.tzop{border:0!important;padding:12px!important;border-radius:14px!important;background:repeating-linear-gradient(180deg,#9A5E2C 0 22px,#87501F 22px 24px)!important;box-shadow:inset 0 0 0 3px #4E2B10,0 8px 20px rgba(0,0,0,.4)!important;gap:0!important}
.tzop .pap2{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;padding:14px 8px 12px;border-radius:8px;background:linear-gradient(175deg,#FFF8E2,#F2DFAE);border:2px solid #C9A66B;color:#3B2412}
.tzop .pap2 em{font-style:normal;font:700 13px 'Atkinson Hyperlegible Next';color:#7A5A30}
.tzop .pap2 b{font:800 20px 'Bricolage Grotesque';color:#5A2E10;text-transform:uppercase;letter-spacing:.03em}
.tzop .pap2 small{color:#6A4A22!important}
.tzop .pap2 .ic{width:76px!important;height:76px!important;background:radial-gradient(circle at 45% 35%,#FFFBEA,#EED9A6)!important;box-shadow:0 0 0 3px #C9A66B!important}
.tzop .eleg{display:block;width:100%;margin-top:10px;min-height:44px;line-height:44px;border-radius:10px;border:2px solid #3E7A1E;background:linear-gradient(180deg,#9BDB5A,#5FAE2E);color:#1E3A0A;font:800 18px 'Bricolage Grotesque';box-shadow:0 3px 0 #3E7A1E}
.tzcofre{max-width:300px;width:100%;margin:0 auto}.tzcofre .pap2 .ic{width:110px!important;height:110px!important;display:flex;align-items:center;justify-content:center;margin:0 auto}
.tzcofre:not(.abre) .pap2 .ic{animation:tzsacude 1.2s ease-in-out infinite}.tzcofre.abre .pap2 .ic{animation:tzpop .6s cubic-bezier(.2,1.4,.4,1)}
@keyframes tzsacude{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-8deg)}85%{transform:rotate(8deg)}92%{transform:rotate(-4deg)}}
#tzFin{justify-content:safe center;overflow-y:auto}
.tzhoy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.tzhoy .h{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}.tzhoy .h b{font:800 15px 'Bricolage Grotesque';color:#5A2E10}
.hy{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:132px;padding:10px 8px;border-radius:16px;border:2px solid #EAD6A6;background:linear-gradient(180deg,#FFF9EA,#F8EBCB);color:#4A2E16;font:inherit;cursor:pointer;text-align:center}
.hy img{width:62px;height:62px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(60,30,0,.3));animation:uif 3.8s ease-in-out infinite}.hy b{font:800 13.5px 'Bricolage Grotesque'}.hy small{font-size:11px;color:#7A5A3A;font-weight:600;line-height:1.25}
.hy.on{border-color:#7CC45A;box-shadow:0 0 0 3px rgba(124,196,90,.25)}.hy.on::after{content:"";position:absolute;top:8px;right:8px;width:10px;height:10px;border-radius:50%;background:#FF5A7A;box-shadow:0 0 0 3px #FFF9EA}
.hy .ll{display:flex;gap:2px}.hy .ll i{width:18px;height:18px;opacity:.3}.hy .ll i.on{opacity:1}.hy .ll img{width:18px;height:18px;animation:none}
.hy .bar{width:90%;height:6px;border-radius:4px;background:#EADCB8;overflow:hidden}.hy .bar i{display:block;height:100%;background:linear-gradient(90deg,#FFD84D,#F2B630)}
.hy.jf{background:linear-gradient(180deg,#3A2050,#1A1230);border-color:#B48BFF;color:#F3EAFF}.hy.jf small{color:#D4C4F0}.hy.jf img{width:82px;height:66px}.hy.jf.ok{opacity:.75}
.tzcof{position:fixed;inset:0;z-index:45;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;background:radial-gradient(circle at 50% 40%,rgba(90,62,20,.75),rgba(8,14,18,.97) 62%);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);text-align:center;color:#FFF6E2;overflow-y:auto}.tzcof>*{position:relative;z-index:1}.tzcof .cf{z-index:0}
.tzcof.on{display:flex}.tzcof .cf{width:min(240px,60vw);height:min(240px,60vw);position:relative;--cc:255,214,110}   /* g60 · cofre nuevo: sin disco, luz con bordes suaves */
.tzcof .cf img{position:relative;z-index:2;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))}
.tzcof .cf .halo{position:absolute;inset:-35%;border-radius:50%;background:radial-gradient(circle,rgba(var(--cc),.5) 0%,rgba(var(--cc),.16) 35%,rgba(var(--cc),0) 68%);opacity:.3;z-index:0;transition:opacity .5s;animation:cfhalo 2.4s ease-in-out infinite}
.tzcof .cf .ray{position:absolute;inset:-60%;z-index:1;background:repeating-conic-gradient(from 0deg,rgba(var(--cc),.4) 0deg 5deg,rgba(var(--cc),0) 5deg 20deg);-webkit-mask:radial-gradient(circle,#000 6%,rgba(0,0,0,.55) 28%,transparent 60%);mask:radial-gradient(circle,#000 6%,rgba(0,0,0,.55) 28%,transparent 60%);opacity:0;transform:scale(.4);transition:opacity .5s,transform .8s cubic-bezier(.2,1.3,.4,1);animation:cfray 16s linear infinite}
.tzcof .cf .cfl{position:absolute;inset:-25%;z-index:3;border-radius:50%;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.85) 16%,rgba(var(--cc),.45) 38%,rgba(var(--cc),0) 64%);opacity:0;pointer-events:none}
.tzcof .cf.sac img{animation:cfcarga 1.1s cubic-bezier(.5,0,.9,.6) both}.tzcof .cf.sac .halo{animation:cfcrece 1.1s ease-in both}
.tzcof .cf.ab .halo{opacity:1}.tzcof .cf.ab .ray{opacity:1;transform:scale(1)}.tzcof .cf.ab .cfl{animation:cfflash .75s ease-out both}.tzcof .cf.ab img{animation:cfpop .7s cubic-bezier(.2,1.5,.4,1) both,cfflota 3.2s ease-in-out .7s infinite}
.tzcof .cf .pt{position:absolute;left:50%;top:46%;width:var(--s);height:var(--s);margin:calc(var(--s) / -2);border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);z-index:3;pointer-events:none;animation:cfpt var(--d) cubic-bezier(.12,.7,.3,1) both}.tzcof .cf .pt.hj{border-radius:70% 0;box-shadow:none}
@keyframes cfcarga{0%{transform:none}20%{transform:rotate(-2deg)}30%{transform:rotate(2deg)}45%{transform:rotate(-4deg) scale(1.02)}55%{transform:rotate(4deg) scale(1.03)}68%{transform:rotate(-6deg) scale(1.05,.97)}78%{transform:rotate(6deg) scale(1.06,.95)}88%{transform:rotate(-3deg) scale(1.1,.9) translateY(4%)}100%{transform:scale(1.12,.86) translateY(6%)}}
@keyframes cfcrece{from{opacity:.2;transform:scale(.8)}to{opacity:.85;transform:scale(1.05)}}@keyframes cfpop{0%{transform:scale(.85,1.2) translateY(-6%)}45%{transform:scale(1.12,.92)}70%{transform:scale(.97,1.04)}100%{transform:none}}@keyframes cfflota{50%{transform:translateY(-3%)}}
@keyframes cfflash{0%{opacity:0;transform:scale(.3)}14%{opacity:1}100%{opacity:0;transform:scale(1.7)}}@keyframes cfhalo{50%{transform:scale(1.08)}}@keyframes cfray{to{rotate:360deg}}@keyframes cfpt{0%{transform:translate(0,0) scale(.3);opacity:1}70%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r));opacity:0}}
.tzcof h2{margin:0;font:800 26px 'Bricolage Grotesque'}.tzcof .tg{white-space:nowrap;font:800 12px 'Bricolage Grotesque';letter-spacing:.1em}.tzcof .pr{display:flex;flex-direction:column;gap:6px;min-width:240px}.tzcof .pr div{padding:8px 14px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);font-weight:700;animation:tzpop .45s cubic-bezier(.2,1.6,.4,1) both}
.tzcof button{min-width:220px;min-height:50px;border:0;border-radius:16px;background:linear-gradient(180deg,#FFE38A,#F2B630);color:#3A2408;font:800 17px 'Bricolage Grotesque';box-shadow:0 4px 0 #B07A12;cursor:pointer}
.tzcal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:min(440px,100%)}.tzcal div{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.12);font-size:11.5px;font-weight:700}
.tzcal div img{width:40px;height:40px;object-fit:contain}.tzcal div.ya{opacity:.45}.tzcal div.hoy{border-color:#FFE38A;background:rgba(255,227,138,.15);box-shadow:0 0 18px rgba(255,227,138,.3)}.tzcal div.d7{grid-column:span 2}.tzcal div.d7 img{width:56px;height:56px}
.cam{display:flex;flex-direction:column;gap:8px}.cam .st{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:16px;background:#FBF1D9;border:2px solid transparent;box-shadow:0 3px 0 #C9A970}.cam .st img{width:44px;height:44px;object-fit:contain}.cam .st .tx{flex:1;display:flex;flex-direction:column}.cam .st b{font:800 14.5px 'Bricolage Grotesque';color:#4A2E16}.cam .st small{font-size:11.5px;color:#7A5A3A;font-weight:600}
.cam .st.ok{border-color:#7CC45A;background:#F1FAE8}.cam .st.ya{opacity:.55}.cam .st.no{background:#E9DCBC;box-shadow:none}.cam .st button{border:0;border-radius:999px;padding:8px 14px;min-height:40px;background:#74C64E;color:#183A0C;font:800 13px 'Bricolage Grotesque';box-shadow:0 3px 0 #3E8F2A;cursor:pointer;animation:tzlat 1.4s ease-in-out infinite}.cam .st .e{font:800 12px 'Bricolage Grotesque';color:#7A5A3A}
.tzpop{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translate(-50%,24px);opacity:0;pointer-events:none;width:min(520px,calc(100% - 24px));z-index:40;background:#FFF8E8;border:2px solid #D8BE85;border-radius:18px;box-shadow:0 14px 44px rgba(0,0,0,.5);padding:12px 46px 12px 12px;display:flex;gap:12px;align-items:center;color:#4A2E14;font-size:14px;line-height:1.42;transition:opacity .18s,transform .18s}
.tzpop.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.tzpop .pi{flex:none;width:52px;height:52px;border-radius:14px;background:#1C2F37;display:flex;align-items:center;justify-content:center}.tzpop .pi:empty{display:none}.tzpop .pi svg,.tzpop .pi img{width:40px;height:40px}.tzpop b{font-family:'Bricolage Grotesque';font-weight:800}
.tzpop .px{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:0;background:#EADCB8;color:#4A2E14;font:800 16px 'Bricolage Grotesque';cursor:pointer}
.tzmok{font-size:13px;color:#BFF0A6;background:rgba(155,224,122,.12);border:1px solid rgba(155,224,122,.3);border-radius:12px;padding:6px 12px}.tzmok b{color:#E4FFD6}
.farol{display:flex;justify-content:center;flex-wrap:wrap;gap:3px;margin-top:8px}.farol i{width:26px;height:26px;opacity:.75}.farol img{width:100%;height:100%;object-fit:contain}.farol i.on{opacity:1;filter:drop-shadow(0 0 5px rgba(255,216,77,.7))}.farol i.x.on{filter:drop-shadow(0 0 6px #9BE07A)}.farol svg{width:100%;height:100%}
.tzmis{display:flex;flex-direction:column;gap:8px}.tzmis .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.tzmis .h b{font:800 15px 'Bricolage Grotesque';color:#5A2E10}.tzmis .h small{font-size:12px;color:#7A5A30}
.tzmis .mi{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:#FFF8E8;border:2px solid #EAD6A6}.tzmis .mi.ok{border-color:#7CC45A;background:#F1FAE8}.tzmis .mi.cob{opacity:.6}.tzmis .mi.w{border-style:dashed}
.tzmis .ic{width:42px;height:42px;flex:none;display:flex;align-items:center;justify-content:center}.tzmis .ic img{width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(60,30,0,.3))}.tzmis .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.tzmis .tx b{font:800 13.5px 'Bricolage Grotesque';color:#4A2E16}.tzmis .tx small{font-size:11px;color:#7A5A3A;font-weight:600}
.tzmis .br{height:6px;border-radius:4px;background:#EADCB8;overflow:hidden}.tzmis .br i{display:block;height:100%;background:linear-gradient(90deg,#9BE07A,#4CAF3A)}
.tzmis .pr{flex:none;font:800 12.5px 'Bricolage Grotesque';color:#7A4A26;white-space:nowrap}.tzmis .pr.cob{border:0;border-radius:999px;padding:8px 12px;min-height:38px;background:#74C64E;color:#183A0C;box-shadow:0 3px 0 #3E8F2A;cursor:pointer;animation:tzlat 1.4s ease-in-out infinite}.tzmis .pr.hecho{color:#2F8A1F;font-size:18px}
@keyframes tzlat{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes tzpop{0%{transform:scale(.2) rotate(-20deg)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.tzcofre .pap2 .ic{animation:none!important}}
.tyx{font-style:normal;font-size:11px;color:#2E7D32;margin-left:3px}
.tybox{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:10px 12px;border-radius:14px;border:2px solid var(--tc);background:color-mix(in srgb,var(--tc) 14%,#FFF6DF);text-align:left;cursor:pointer;color:#3A2410;font:inherit}
.tybox .tyi{font-size:30px}.tybox .tyt{flex:1;display:flex;flex-direction:column;gap:3px}.tybox b{font:800 15px 'Bricolage Grotesque',sans-serif}.tybox small{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12px;opacity:.6}.tybox small .on{opacity:1;font-weight:700;color:#3A2410}.tybox .tyv{font-weight:800;font-size:13px;color:#5A3A18}
.tzty{position:fixed;overflow:auto;justify-content:safe center;padding:20px 16px}.ty2{width:100%;max-width:560px;display:flex;flex-direction:column;gap:12px;align-items:stretch;text-align:left}.ty2 .tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.ty2 .tabs button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px 6px;border-radius:14px;border:2px solid transparent;background:rgba(255,255,255,.06);color:#CFE0D8;font:800 10.5px 'Bricolage Grotesque';cursor:pointer;position:relative}.ty2 .tabs button img{width:40px!important;height:40px!important}.ty2 .tabs button.on{border-color:var(--tc);background:color-mix(in srgb,var(--tc) 22%,#14232A);color:#fff}.ty2 .tabs button .yo{position:absolute;top:-6px;right:-4px;background:#FFCB3D;color:#2A1A05;border-radius:999px;font-size:9px;padding:1px 5px}.ty2 .det{border-radius:20px;border:2px solid var(--tc);background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 24%,#14232A),#0F1A1F);padding:14px;display:flex;flex-direction:column;gap:10px;color:#EDF4F0}.ty2 .det .cab{display:flex;align-items:center;gap:12px}.ty2 .det .cab b{font:800 22px 'Bricolage Grotesque';color:var(--tc)}.ty2 .det .cab em{display:block;margin-top:2px;font-style:normal;font-weight:800;font-size:13px;color:#FFE9A0}.ty2 .det .cab small{display:block;font-size:13px;color:#B1C4BC;margin-top:2px}.ty2 .det ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.ty2 .det li{display:grid;grid-template-columns:44px 1fr;gap:8px;align-items:start;font-size:12.5px;color:#B1C4BC;line-height:1.35}.ty2 .det li i{font-style:normal;font-weight:800;font-size:11px;text-align:center;border-radius:8px;padding:3px 0;background:color-mix(in srgb,var(--tc) 30%,transparent);color:#fff}.ty2 .det li b{display:block;color:#EDF4F0;font-size:13.5px}.ty2 .det li.lk{opacity:.7}.ty2 .acc{display:flex;gap:10px}.ty2 .acc button{flex:1;min-height:50px;border-radius:14px;border:0;font:800 16px 'Bricolage Grotesque';cursor:pointer}.ty2 .acc .ok{background:var(--tc);color:#0E1A1F;box-shadow:0 4px 0 color-mix(in srgb,var(--tc) 55%,#000)}.ty2 .acc .ok:disabled{opacity:.55;cursor:default}.ty2 .acc .cl{flex:.6;background:rgba(255,255,255,.1);color:#EDF4F0}@media (max-width:420px){.ty2 .tabs{grid-template-columns:repeat(3,minmax(0,1fr))}.ty2 .tabs button img{width:36px!important;height:36px!important}}.tzty p{color:#D7E4DE;font-size:14px;line-height:1.45}
.tyops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:760px}
.tzty h2{color:#FFE9A0!important;text-shadow:0 2px 12px #000}
.tyop{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 10px 12px;border-radius:18px;border:2px solid var(--tc);background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 26%,#14232A),#10191E);color:#EDF4F0;cursor:pointer;font:inherit;text-align:center;transition:transform .15s}
.tyop:active{transform:scale(.97)}.tyop.es{box-shadow:0 0 0 3px var(--tc),0 0 26px color-mix(in srgb,var(--tc) 60%,transparent)}.tyop[disabled]{opacity:.45;cursor:default}
.tyop .tyi{font-size:40px;line-height:1.1}.tyop>b{font:800 20px 'Bricolage Grotesque',sans-serif;color:var(--tc)}.tyop em{font-style:normal;font-weight:800;font-size:13px;color:#FFE9A0}.tyop>small{font-size:12.5px;color:#B1C4BC;min-height:32px}
.tyop ul{list-style:none;margin:6px 0 4px;padding:0;display:flex;flex-direction:column;gap:6px;text-align:left;font-size:11.5px;color:#B1C4BC;line-height:1.35}.tyop li b{display:block;color:#EDF4F0;font-size:12.5px}.tyop li i{font-style:normal;font-size:10px;font-weight:800;color:var(--tc);margin-right:4px}
.cz-st .seg i.en{background:#FFF8E8;border-color:var(--sc);box-shadow:inset 0 0 0 1px var(--sc)}.enx{font-style:normal;font-size:11px;color:#2E7D32;margin-left:3px}
.lgc{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:10px 12px;border-radius:16px;border:2px solid color-mix(in srgb,var(--lc) 70%,#E6CC92);background:linear-gradient(180deg,#FFF9EA,#FBEFD2);color:#3A2410;font:inherit;text-align:left;cursor:pointer;box-shadow:0 3px 0 color-mix(in srgb,var(--lc) 45%,#C9A970);transition:transform .15s}
.lgc:active{transform:scale(.98)}.lgc img{width:58px;height:58px;flex:none;filter:drop-shadow(0 3px 4px rgba(60,30,0,.3))}.lgc .tx{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}
.lgc b{font:800 16px 'Bricolage Grotesque',sans-serif}.lgc .ver{font-size:12px;font-weight:800;color:#2E6B1E;white-space:nowrap}
.lgbar{height:9px;border-radius:6px;background:#EADCB8;overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.12)}.lgbar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 75%,#fff),var(--lc))}
.lgc small{font-size:12px;font-weight:700;color:#7A5A3A}.chips{display:flex;flex-wrap:wrap;gap:5px}.chip{border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;background:#E4EFD9;color:#2F6B1F}.chip.r{background:#FFE3C2;color:#A2480F}.chip.n{background:#FF6FA8;color:#fff}
.entb{display:flex;align-items:center;gap:10px;width:100%;margin-top:12px;padding:10px 14px;min-height:50px;border:0;border-radius:14px;background:linear-gradient(180deg,#8A5530,#6E4020);box-shadow:0 3px 0 #4A2A12,inset 0 1px 0 rgba(255,255,255,.2);color:#FFF3DC;font:inherit;text-align:left;cursor:pointer}
.entb svg{width:26px;height:26px;flex:none}.entb .tx{flex:1;display:flex;flex-direction:column}.entb b{font:800 15px 'Bricolage Grotesque',sans-serif}.entb small{font-size:12px;color:#F3DDB8}.entb .fl{font:800 20px 'Bricolage Grotesque'}
.cz-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.cz-duo button{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 10px;border-radius:14px;border:2px solid #E6CC92;background:#FFF8E8;color:#4A2E16;font:800 14px 'Bricolage Grotesque',sans-serif;cursor:pointer;text-align:left}.cz-duo svg{width:22px;height:22px;flex:none}
/* g48 · pantallas nuevas */
.g8{display:flex;flex-direction:column;gap:12px}.g8 .pap{display:flex;flex-direction:column;gap:10px}
.g8h{font:800 17px 'Bricolage Grotesque',sans-serif;color:#4A2E16;margin:0}.g8s{font-size:13px;color:#7A5A3A;font-weight:600;margin:0;line-height:1.4}
.entq{min-width:80px;text-align:center;border-radius:14px;padding:6px 8px;background:#FFE3C2;color:#A2480F}.entq.ok{background:#E4EFD9;color:#2F6B1F}.entq b{display:block;font:800 26px 'Bricolage Grotesque';line-height:1}.entq small{font-size:11px;font-weight:800}
.ents{border:2px solid #EAD6A6;border-radius:16px;background:#FFF8E8;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
.ents .t{display:flex;align-items:center;gap:8px}.ents .t i{width:12px;height:12px;border-radius:4px;background:var(--sc)}.ents .t b{flex:1;font:800 16px 'Bricolage Grotesque';color:#4A2E16}.ents .t span{font:800 15px 'Bricolage Grotesque';color:#4A2E16}.ents .t em{font-style:normal;color:#2F8A1F}
.ents .c{display:flex;align-items:center;gap:10px}.ents .c button{width:46px;height:46px;border-radius:12px;border:0;font:800 24px 'Bricolage Grotesque';cursor:pointer}.ents .c .m{background:#E9D6AE;color:#4A2E16;box-shadow:0 3px 0 #C9A970}.ents .c .p{background:#74C64E;color:#183A0C;box-shadow:0 3px 0 #3E8F2A}.ents .c button:disabled{opacity:.35;cursor:default}
.ents .pp{flex:1;display:grid;grid-template-columns:repeat(5,1fr);gap:3px}.ents .pp i{height:14px;border-radius:4px;background:#EADCB8}.ents .pp i.on{background:var(--sc)}.ents .c .n{width:46px;text-align:center;font:800 14px 'Bricolage Grotesque';color:#4A2E16}
.entp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.entp button{min-height:54px;border-radius:14px;border:2px solid #EAD6A6;background:#FFF8E8;color:#4A2E16;text-align:left;padding:7px 10px;font:inherit;cursor:pointer;display:flex;flex-direction:column;gap:1px}.entp button.on{border-color:#2F8A1F;box-shadow:0 0 0 2px #2F8A1F33}.entp b{font:800 14px 'Bricolage Grotesque'}.entp small{font-size:11px;color:#7A5A3A;font-weight:600}
.g8row{display:flex;gap:10px}.g8row button{flex:1;min-height:50px;border-radius:14px;border:0;font:800 15px 'Bricolage Grotesque';cursor:pointer}.g8row .a{background:#FFF3DC;box-shadow:0 3px 0 #C9A970;color:#4A2E16}.g8row .b{flex:1.4;background:#74C64E;box-shadow:0 4px 0 #3E8F2A;color:#183A0C}
.tmp{background:linear-gradient(160deg,#284A36,#17301F);border:2px solid #3F6A4E;border-radius:20px;padding:14px;color:#FFF3DC;display:flex;flex-direction:column;gap:8px}
.tmp .r{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.tmp b{font:800 18px 'Bricolage Grotesque'}.tmp em{font-style:normal;font-weight:800;font-size:13px;color:#FFE38A}.tmp p{margin:0;font-size:13px;color:#CFE3D2;line-height:1.4}
.tmp .cf{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.07);border-radius:12px;padding:8px 10px;font-size:13px;font-weight:700}.tmp .cf img{width:40px;height:40px}
.rgl{display:grid;grid-template-columns:42px 1fr;gap:8px;align-items:center;font-size:13.5px;color:#4A2E16;font-weight:600;line-height:1.35}.rgl i{font-style:normal;text-align:center;border-radius:8px;padding:3px 0;font:800 13px 'Bricolage Grotesque';background:#F1E4C6}.rgl i.g{background:#E4EFD9;color:#2F6B1F}.rgl i.p{background:#FFE3C2;color:#A2480F}
.lgl{display:flex;flex-direction:column;gap:8px}.lgi{display:flex;align-items:center;gap:12px;border-radius:16px;padding:8px 12px;background:#FBF1D9;border:2px solid transparent;box-shadow:0 3px 0 #C9A970}.lgi.yo{background:#FFF8E8;border-color:var(--lc);box-shadow:0 0 0 3px color-mix(in srgb,var(--lc) 30%,transparent),0 3px 0 #C9A970}.lgi.no{background:#E9DCBC;box-shadow:none}.lgi.no img{filter:grayscale(.55) brightness(.9)}
.lgi img{width:52px;height:52px;flex:none}.lgi .tx{flex:1;display:flex;flex-direction:column;gap:1px}.lgi b{font:800 16px 'Bricolage Grotesque';color:#4A2E16}.lgi small{font-size:12px;font-weight:600;color:#6A4A2A}.lgi .e{font-size:11.5px;font-weight:800;border-radius:999px;padding:3px 9px;white-space:nowrap;background:#F3E8CF;color:#6A4A2A}.lgi .e.ok{background:#E4EFD9;color:#2F6B1F}.lgi.yo .e{background:var(--lc);color:#fff}
.tzseg2{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;background:rgba(0,0,0,.25);border-radius:16px;padding:5px}.tzseg2 button{min-height:44px;border:0;border-radius:12px;background:transparent;color:#CFE3D2;font:800 14px 'Bricolage Grotesque';cursor:pointer}.tzseg2 button.on{background:#FBF1D9;color:#4A2E16}
.psr{display:flex;align-items:center;gap:10px;border-radius:14px;padding:7px 10px;background:#F6E9CB;border:2px solid transparent}.psr.yo{background:#FFF8E8;border-color:var(--lc,#C08A2E)}
.psr .ps{width:30px;height:30px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:800 13px 'Bricolage Grotesque';background:#EADCB8;color:#4A2E16}.psr .ps.p1{background:#E8A817;color:#fff}.psr .ps.p2{background:#AEB8C0;color:#fff}.psr .ps.p3{background:#C9884A;color:#fff}
.psr .av{width:36px;height:36px;border-radius:10px;flex:none;background:#1C2F37 center/cover no-repeat}.psr .tx{flex:1;min-width:0;display:flex;flex-direction:column}.psr b{font:800 14.5px 'Bricolage Grotesque';color:#4A2E16;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.psr small{font-size:11px;font-weight:600;color:#7A5A3A}.psr .h{font:800 14px 'Bricolage Grotesque';color:#4A2E16;text-align:right;white-space:nowrap}.psr .bt{font-size:10px;font-weight:800;color:#7A5A3A;background:#EADCB8;border-radius:6px;padding:1px 5px;margin-left:4px}
.cdr{display:flex;flex-direction:column;gap:7px}
.tzcj{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:min(380px,100%)}.tzcj>div{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.12);opacity:.6}.tzcj>div.si{opacity:1;border-color:#FFD45A;background:rgba(255,212,90,.12)}
.tzcj img{width:54px;height:54px}.tzcj b{font:800 14px 'Bricolage Grotesque';color:#FFF3DC}.tzcj span{font:700 12px 'Bricolage Grotesque';color:#FFE38A}.tzcj button{padding:6px 8px!important;font-size:13px!important;min-height:0!important;min-width:0!important;margin:0!important;width:100%;box-sizing:border-box}.tzcj button.fu{background:rgba(180,139,255,.25)!important;color:#EADCFF!important;box-shadow:none!important}.tzcj button:disabled{opacity:.4}
.por.mc{box-shadow:0 0 0 4px var(--mc),0 0 18px var(--mc)!important;border-radius:16px}.cz-tit{font:800 12.5px 'Bricolage Grotesque';color:#9A5BD6;letter-spacing:.02em}.bk-p.mc{box-shadow:0 0 0 3px var(--mc),0 0 10px var(--mc)}
.aeic{display:inline-block;position:relative;z-index:1;border-radius:12px;box-shadow:inset 0 0 10px var(--c);flex:none}.aeic.sil{filter:grayscale(1) brightness(.45);box-shadow:none}
.cz-bt{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-2px 0 8px}.cz-bt b{font:900 13px 'Bricolage Grotesque';letter-spacing:.08em;text-transform:uppercase;color:#7A4A26}.cz-bt button{border:0;border-radius:999px;padding:6px 12px;background:linear-gradient(180deg,#B48BFF,#7E55D6);color:#fff;font:800 12.5px 'Bricolage Grotesque';cursor:pointer;box-shadow:0 3px 0 #4E2E96}
canvas.dzc{position:static!important;inset:auto!important;transform:none!important;display:block;max-width:100%;max-height:100%}.crea-mini canvas.dzc{width:52px!important;height:52px!important}.por canvas.dzc{width:100%!important;height:100%!important;object-fit:contain}
.crea{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:520px;margin:0 auto}.crea-in{margin:0;text-align:center;color:#EAF4E6;font-size:14px}
.crea-esc{position:relative;width:min(100%,420px);aspect-ratio:520/560;border-radius:26px;background:radial-gradient(ellipse at 50% 92%,rgba(255,220,140,.35),transparent 45%),radial-gradient(circle at 50% 40%,#2C4A3A,#12221A 70%);border:3px solid #B98A4A;box-shadow:inset 0 0 0 2px #FFF2D0,0 8px 0 #5A3A18;overflow:hidden}
.crea-esc canvas{width:100%;height:100%;display:block}.crea-tag{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:max-content;max-width:90%;padding:5px 12px;border-radius:14px;background:rgba(0,0,0,.5);color:#FFF3DC;font:700 12px/1.3 'Bricolage Grotesque';text-align:center}
.crea-bt{display:flex;gap:8px;width:min(100%,420px)}.crea-dado{flex:2;border:0;border-radius:18px;padding:14px;font:900 18px 'Bricolage Grotesque';color:#4A2A00;background:linear-gradient(180deg,#FFE27A,#F2B630);box-shadow:0 5px 0 #A86A10;cursor:pointer}.crea-dado:active{transform:translateY(3px);box-shadow:0 2px 0 #A86A10}
.crea-atr{flex:1;border:2px solid rgba(255,233,160,.4);border-radius:18px;background:rgba(255,248,232,.08);color:#FFF3DC;font:800 13px 'Bricolage Grotesque';cursor:pointer}.crea-atr:disabled{opacity:.4}
.crea-hist{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:56px}.crea-mini{border:2px solid rgba(255,255,255,.15);border-radius:12px;background:radial-gradient(circle,#2C4A3A,#12221A);padding:0;cursor:pointer}.crea-mini.on{border-color:#FFD45A;box-shadow:0 0 10px #FFD45A}
.crea-l{align-self:stretch;max-width:420px;width:100%;margin:0 auto -6px;color:#FFE9B8;font:800 13px 'Bricolage Grotesque';text-transform:uppercase;letter-spacing:.06em}
.crea-nom{display:flex;gap:6px;width:min(100%,420px)}.crea-nom input{flex:1;min-width:0;border:3px solid #B98A4A;border-radius:14px;padding:11px 14px;background:#FFF8E8;color:#4A2A10;font:800 18px 'Bricolage Grotesque'}.crea-nom button{border:0;border-radius:14px;width:52px;background:linear-gradient(180deg,#FFE27A,#F2B630);font-size:22px;cursor:pointer}
.crea .tzgo{width:min(100%,420px)}.crea-no{border:0;background:none;color:#CFE3D2;text-decoration:underline;font:700 13px 'Bricolage Grotesque';cursor:pointer}
.eb{display:flex;flex-direction:column;gap:12px}.eb-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;color:#FFE9B8;font:800 14px 'Bricolage Grotesque'}
.eb-rk{border:0;border-radius:999px;padding:7px 14px;background:linear-gradient(180deg,#FFE27A,#F2B630);color:#4A2A00;font:800 13px 'Bricolage Grotesque';box-shadow:0 3px 0 #A86A10;cursor:pointer}
.eb-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:6px;padding:14px 10px 0;border-radius:20px;background:radial-gradient(ellipse at 50% 100%,rgba(255,215,110,.35),transparent 60%),linear-gradient(180deg,#22402F,#142619);border:3px solid #B98A4A}
.eb-pod.vacio{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px;color:#FFE9B8!important;background:linear-gradient(180deg,#22402F,#142619)!important;border-style:solid!important;font:800 14px 'Bricolage Grotesque'}
.pd{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}.pd b{font:800 12.5px 'Bricolage Grotesque';color:#FFF3DC;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
.pd i{display:block;width:100%;font:900 22px 'Bricolage Grotesque';font-style:normal;text-align:center;color:#4A2A00;border-radius:10px 10px 0 0;box-shadow:inset 0 3px 0 rgba(255,255,255,.4)}
.p1 i{height:70px;line-height:62px;background:linear-gradient(180deg,#FFE27A,#E8A21A)}.p2 i{height:48px;line-height:44px;background:linear-gradient(180deg,#E8EEF6,#AAB6C6)}.p3 i{height:32px;line-height:30px;background:linear-gradient(180deg,#E8B07A,#B9773E)}
.pd-cp{font-size:30px;filter:drop-shadow(0 0 8px #FFD45A);animation:pdC 2s ease-in-out infinite}.pd-cp.g{font-size:44px}@keyframes pdC{50%{transform:translateY(-4px) scale(1.06)}}.pd-2{display:flex;gap:3px}
.eb-esc{display:flex;flex-direction:column;gap:10px}
.eb-r{margin-left:calc((2 - var(--esc)) * 0px);padding:10px;border-radius:18px;background:#FFF8E8;border:3px solid #D9BC85;box-shadow:0 5px 0 #A77B45}
.eb-r.act{border-color:#4FA83A;box-shadow:0 5px 0 #2E6A22,0 0 16px rgba(120,220,90,.5)}.eb-r header{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.eb-r header b{font:900 16px 'Bricolage Grotesque';color:#4A2A10}.eb-r header img{width:28px;height:28px}.eb-r header em{margin-left:auto;font:800 11.5px 'Bricolage Grotesque';font-style:normal;padding:3px 9px;border-radius:999px;background:#4FA83A;color:#fff}
.eb-r header em.ok{background:#C9A86A}.eb-r header em.pr{background:#B9B2A2}.eb-n{font:900 11px 'Bricolage Grotesque';letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#7A4A26;padding:3px 8px;border-radius:8px}
.eb-vs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.eb-vs.fin{grid-template-columns:1fr}
.vs{display:flex;align-items:center;gap:4px;padding:6px;border-radius:14px;background:#F2E2BE}.vs-t{flex:none;font:900 15px 'Bricolage Grotesque';color:#C0392B;text-shadow:0 2px 0 #fff}
.vs-f{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 2px;border-radius:10px}.vs-f b{font:800 12px 'Bricolage Grotesque';color:#4A2A10;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vs-f small{font-size:10.5px;color:#8A6A44}
.vs-f.w{background:linear-gradient(180deg,#FFF3C4,#FFE08A)}.vs-f.yo b{color:#1E7A2E}.vs-f.l{filter:grayscale(.9);opacity:.55}.vs-f.vac b{color:#B9A57E}
.vs-x{position:absolute;top:6px;left:50%;transform:translateX(-50%);font:900 34px/1 sans-serif;color:#D2283C;font-style:normal;text-shadow:0 2px 0 #fff}.vs-cp{position:absolute;top:-6px;right:2px;font-style:normal;font-size:18px}
.eb-vs.fin .bk-p{width:56px;height:56px}
.eb-h{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.eb-h li{padding:8px 12px;border-radius:12px;font:700 13px 'Bricolage Grotesque';color:#fff}.eb-h li.b{background:#3F8A35}.eb-h li.m{background:#B5333F}.eb-h li.c{background:#C98A10}
.ab{position:relative;padding:10px 6px 8px;border-radius:18px;background:radial-gradient(ellipse at 50% 70%,#FFF8DC,#F3E2B0);border:3px solid #C9A86A;box-shadow:inset 0 0 0 2px #FFF6D8,0 6px 0 #8A5E2C}
.ab-t{margin:0 0 8px;text-align:center;font:700 12.5px 'Bricolage Grotesque';color:#6E4A22}.ab-l{position:absolute;inset:0;pointer-events:none;overflow:visible}.ab-l path{fill:none;stroke:#C9A86A;stroke-width:2.5}.ab-l path.on{stroke:#E8A21A;stroke-width:4}
.ab-g{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;min-height:300px}.ab-c{display:flex;flex-direction:column;justify-content:space-around;gap:40px;height:100%}.ab-cen{justify-content:center;gap:10px;align-items:center}
.ab-m{display:flex;align-items:center;justify-content:center;gap:1px;padding:3px;border-radius:10px;background:#FFFDF2;border:2px solid #D9BC85;box-shadow:0 2px 0 #C9A86A}.ab-c>.ab-m:not(.big){flex-direction:column;align-self:center;padding:4px 3px}.ab-c>.ab-m:not(.big) .ab-vs{transform:none;margin:1px 0}
.ab-m.act{border-color:#4FA83A;box-shadow:0 0 0 2px #9BE36A}
.ab-h{position:relative;display:block;width:30px;height:30px;flex:none}.ab-h .bk-p{width:30px!important;height:30px!important;border-radius:8px}.ab-h.l{filter:grayscale(1);opacity:.55}.ab-h.yo .bk-p{box-shadow:0 0 0 2px #4FA83A}
.ab-h.vac{border-radius:8px;background:#EADBB4;color:#B9A57E;font:900 14px/30px 'Bricolage Grotesque';text-align:center}.ab-h i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 22px sans-serif;font-style:normal;color:#D2283C}
.ab-vs{font:900 10px 'Bricolage Grotesque';color:#C0392B;background:#FFD45A;border-radius:6px;padding:1px 3px;transform:rotate(-8deg)}
.ab-m.big .ab-h,.ab-m.big .ab-h .bk-p{width:40px!important;height:40px!important}.ab-m.big .ab-h.vac{line-height:40px}
.ab-camp{display:flex;flex-direction:column;align-items:center;gap:2px}.ab-camp b{font:800 12px 'Bricolage Grotesque';color:#4A2A10;text-align:center}.ab-camp .bk-p{width:48px!important;height:48px!important}
.ab-cp{font-size:26px;filter:drop-shadow(0 0 6px #FFD45A);animation:pdC 2s ease-in-out infinite}.ab-cp.g{font-size:34px;opacity:.6}
.ab-ped{width:64px;height:30px;margin-top:2px;border-radius:4px 4px 2px 2px;background:linear-gradient(180deg,#F2EBDD,#C9BFAE);box-shadow:inset 0 -6px 0 #AFA392,0 3px 0 #8A7F6E;clip-path:polygon(8% 0,92% 0,100% 100%,0 100%)}
.ab-rn{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr);gap:6px;margin-top:6px;text-align:center;font:800 10.5px 'Bricolage Grotesque';color:#8A6A44;text-transform:uppercase}
@media(min-width:700px){.ab-h,.ab-h .bk-p{width:40px!important;height:40px!important}.ab-h.vac{line-height:40px}.ab-m.big .ab-h,.ab-m.big .ab-h .bk-p{width:54px!important;height:54px!important}.ab-g{min-height:380px}}
.ab-q{display:flex;flex-direction:column;align-items:center;gap:1px;border:0;background:none;padding:0;cursor:pointer;min-width:0;max-width:100%;font:inherit}.ab-q:hover .ab-h{transform:scale(1.08)}.ab-q .ab-h{transition:transform .12s}
.ab-q small{font:800 10.5px 'Bricolage Grotesque';color:#4A2A10;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ab-q em{font:700 9px 'Bricolage Grotesque';font-style:normal;color:#8A6A44}.ab-q.l small{color:#9A8A70;text-decoration:line-through}
.ab-q.cp b{font:900 13px 'Bricolage Grotesque';color:#4A2A10}.ab-tip{margin:6px 0 0;text-align:center;font:700 12px 'Bricolage Grotesque';color:#7A5A30}
.pf{display:flex;flex-direction:column;gap:12px;width:min(440px,100%);text-align:left;background:#FFF8E8;color:#4A2A10;border-radius:22px;padding:0 14px 16px;border:3px solid #C9A86A;box-shadow:0 8px 0 #7A4E22;max-height:86vh;overflow:auto}
.pf-ban{position:sticky;top:0;z-index:2;display:flex;gap:14px;align-items:center;margin:0 -14px;padding:18px 14px;border-radius:19px 19px 0 0;background:linear-gradient(135deg,var(--lc),#2A3F2E 85%);overflow:hidden;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.12)}
.pf-ban h2{color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.3)}.pf-ban h2 small{color:#FFE9B8;font-size:12px;vertical-align:middle;background:rgba(0,0,0,.25);padding:1px 7px;border-radius:999px}.pf-id{min-width:0}
.pf-tit{display:block;font:800 12.5px 'Bricolage Grotesque';color:#E8D2FF}.pf-ty{display:inline-block;margin-left:4px;padding:2px 8px;border-radius:8px;background:rgba(255,255,255,.9);color:var(--yc);font:800 12.5px 'Bricolage Grotesque'}.pf-re{display:inline-block;margin-left:4px;font:700 11.5px 'Bricolage Grotesque';color:#C9FFB0}
.pf>*{flex-shrink:0}
.pf-ban.con{background:linear-gradient(90deg,rgba(10,16,12,.78) 0%,rgba(10,16,12,.35) 60%,rgba(10,16,12,.1)),var(--pi) center/cover}.pf-ban>*{position:relative;z-index:1}
.pf-pw{position:relative;flex:none;width:96px;height:96px}.pf-pw .pf-por{width:96px;height:96px}.pf-mk{position:absolute;inset:-17%;width:134%;height:134%;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}
.pf-pw:has(.pf-mk) .pf-por{border-color:transparent;border-radius:10px}.pf-est{position:absolute!important;right:10px;top:-6px;height:112px;width:auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));z-index:0!important;opacity:.95}
.pf-ban .pf-id{padding-right:64px}
.pf-por.mc{box-shadow:0 0 0 4px var(--mc),0 0 16px var(--mc)}
.pf-ts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.pf-t{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:14px;background:#FFFDF4;border:2px solid var(--tc);box-shadow:0 3px 0 var(--tc);text-align:center;min-width:0}
.pf-t .pf-ti{font-size:22px;line-height:1;width:28px;height:28px;display:flex;align-items:center;justify-content:center}.pf-t img.pf-ti{object-fit:contain}.pf-t b{font:900 15px 'Bricolage Grotesque';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-t small{font:700 10.5px 'Bricolage Grotesque';color:#8A6A44}
.pf-vt{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}.vt{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:14px;background:radial-gradient(circle at 50% 30%,#FFFDF4,#F6E7C2);border:2px solid var(--vc);text-align:center}
.vt-i{width:42px;height:42px;display:flex;align-items:center;justify-content:center}.vt-i img{width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}.vt b{font:800 11.5px/1.1 'Bricolage Grotesque'}.vt small{font:600 10px/1.15 'Bricolage Grotesque';color:#8A6A44}
.vt.no{border-color:#D9CBA8;background:#EFE6D0;opacity:.75}.vt.no .vt-i img{filter:grayscale(1) brightness(.5) opacity(.55)!important}
.pf-cab{display:flex;gap:12px;align-items:center}.pf-por{width:96px;height:96px;flex:none;border-radius:18px;background:radial-gradient(circle,#FFF6D8,#EBD7A6);border:3px solid #FFC93D;overflow:hidden;display:flex;align-items:center;justify-content:center}.pf-por canvas{position:static!important}
.pf h2{margin:0;font:900 22px 'Bricolage Grotesque'}.pf h2 small{font-size:13px;color:#8A6A44}.pf p{margin:3px 0 0}.pf-nv{display:inline-block;background:#7A4A26;color:#fff;border-radius:8px;padding:2px 9px;font:800 13px 'Bricolage Grotesque'}.pf-ty{font:800 13px 'Bricolage Grotesque'}.pf-cp{font:700 12.5px 'Bricolage Grotesque';color:#8A6A44}
.pf-sec{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:14px;background:#F3E6C4}.pf-sec>b{font:900 13px 'Bricolage Grotesque';text-transform:uppercase;letter-spacing:.05em;color:#7A4A26}
.pf-at{display:grid;grid-template-columns:70px 1fr 28px;align-items:center;gap:8px;font:700 13px 'Bricolage Grotesque'}.pf-at i{height:12px;border-radius:999px;background:#E2CFA0;overflow:hidden}.pf-at em{display:block;height:100%;border-radius:999px}.pf-at b{text-align:right}
.pf-ic{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}.pf-i{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:12px;background:#FFFDF4;text-align:center}.pf-i svg,.pf-i img,.pf-i canvas{width:40px!important;height:40px!important}
.pf-i small{font:700 10.5px/1.15 'Bricolage Grotesque';color:#5A3A18}.pf-v{grid-column:1/-1;margin:0;font-size:13px;color:#8A6A44}.pf .cer{align-self:center;border:0;border-radius:14px;padding:10px 26px;background:#7A4A26;color:#fff;font:800 15px 'Bricolage Grotesque';cursor:pointer}
.ab-c>.ab-m:not(.big){gap:2px}
.uii{width:20px;height:20px;object-fit:contain;vertical-align:middle;flex:none}.tznav .uii{width:24px;height:24px;margin:-4px 0}
/* g99 · menú más grande y cómodo (pedido de Pablo): íconos grandes con el nombre abajo, todo a la vista sin deslizar.
   Celular: ¡Pelear! y Tienda anchos arriba, el resto en 4 columnas · PC: una fila de 9 */
.tznav{position:static!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;overflow:visible!important;padding:10px 8px 12px;margin:-4px -6px 12px;border-radius:0 0 20px 20px}
.tznav button{flex-direction:column;justify-content:center;gap:4px;padding:10px 4px 9px;border-radius:16px;min-height:76px;font-size:13px;line-height:1.1;text-align:center;min-width:0}
.tznav button b{white-space:normal;max-width:100%;overflow-wrap:anywhere}
.tznav .uii{width:36px!important;height:36px!important;margin:0!important}
.tznav .pel,.tznav .tie{grid-column:span 2;flex-direction:row;min-height:58px;font-size:17px;gap:8px}
.tznav .pel .uii,.tznav .tie .uii{width:34px!important;height:34px!important}
.tznav button.pt::after{top:6px;right:8px}
@media(min-width:760px){.tznav{grid-template-columns:repeat(9,minmax(0,1fr));padding:12px 10px 14px}.tznav .pel,.tznav .tie{grid-column:auto;flex-direction:column;min-height:92px;font-size:15px}.tznav button{min-height:92px;font-size:14px}.tznav .uii,.tznav .pel .uii,.tznav .tie .uii{width:42px!important;height:42px!important}}.pf-ti .uii{width:30px;height:30px}.eb-rk .uii{margin:-4px 0}
.ab-vs{position:relative;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;background:none!important;padding:0!important;transform:none!important}.ab-vs img{position:absolute;inset:0;width:100%;height:100%}.ab-vs span{position:relative;font:900 9px 'Bricolage Grotesque';color:#fff;text-shadow:0 1px 2px #000}
.ab-pedi{width:72px;height:72px;object-fit:contain;margin-top:-6px}.ab-cp .uii{filter:drop-shadow(0 0 8px #FFD45A)}.ab-cp.g .uii{opacity:.55}
.pf{position:relative;display:flex;flex-direction:column;width:min(560px,100%);max-height:92vh;text-align:left;background:#FBF4E4;color:#3E2510;border-radius:24px;padding:0;border:0;box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 3px #C9A86A;overflow:hidden;gap:0}
.tzcof .pf button{min-width:0;min-height:0;box-shadow:none;background:none;font:inherit;color:inherit;border-radius:12px}
.pf>*{flex-shrink:0}.pf .pf-body{flex:1 1 auto;flex-shrink:1;overflow:auto;padding:12px 14px 18px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
.pf-ban{position:relative;display:flex;gap:14px;align-items:center;margin:0;padding:22px 18px 20px;min-height:160px;border-radius:0;background:linear-gradient(90deg,rgba(8,12,10,.82) 0%,rgba(8,12,10,.45) 55%,rgba(8,12,10,.15)),var(--pi) center/cover;color:#fff;overflow:hidden;box-shadow:inset 0 -40px 40px -20px rgba(0,0,0,.35)}
.pf-ban.con{background:linear-gradient(90deg,rgba(8,12,10,.82) 0%,rgba(8,12,10,.45) 55%,rgba(8,12,10,.15)),var(--pi) center/cover}
.tzcof .pf .pf-x{position:absolute!important;top:10px;right:10px;z-index:5!important;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font:900 16px sans-serif;cursor:pointer;backdrop-filter:blur(4px)}
.pf-pw{position:relative;flex:none;width:112px;height:112px}.pf-pw .pf-por{width:112px;height:112px;border-radius:20px;border:3px solid rgba(255,233,160,.9);background:radial-gradient(circle at 50% 40%,#FFFBEA,#E9D29C);box-shadow:0 8px 20px rgba(0,0,0,.4);overflow:hidden;display:flex;align-items:center;justify-content:center}
.pf-pw .pf-por canvas{position:static!important;width:100%!important;height:100%!important}.pf-mk{position:absolute;inset:-18%;width:136%;height:136%;pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}.pf-pw:has(.pf-mk) .pf-por{border-color:transparent;box-shadow:none}
.pf-id{min-width:0;flex:1;padding-right:70px}.pf-id h2{margin:0;font:900 26px/1.05 'Bricolage Grotesque';color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-tit{display:block;margin-top:3px;font:800 13px 'Bricolage Grotesque';color:#E6CCFF;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.pf-chips{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 0!important}.pf-chips>span{display:inline-flex;align-items:center;gap:3px;padding:3px 9px;border-radius:999px;font:800 12px 'Bricolage Grotesque'}
.pf-nv{background:#FFD45A;color:#4A2A00}.pf-ty{background:rgba(255,255,255,.92);color:color-mix(in srgb,var(--yc) 48%,#2A1405)}.pf-re{background:rgba(0,0,0,.45);color:#D9FFC8}
.pf-est{position:absolute!important;right:14px;top:-4px;height:128px;width:auto;z-index:1!important;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55));animation:pfEst 4s ease-in-out infinite;transform-origin:50% 0}@keyframes pfEst{50%{transform:rotate(1.6deg)}}
.pf-ts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 14px 4px;margin-top:-6px;position:relative;z-index:2}
.pf-t{display:flex;flex-direction:column;align-items:center;gap:0;padding:8px 2px 7px;border-radius:16px;background:#fff;border:0;box-shadow:0 0 0 2px var(--tc),0 4px 0 var(--tc);text-align:center;min-width:0}
.pf-t .pf-ti{width:34px;height:34px;margin-bottom:2px}.pf-t img.pf-ti{object-fit:contain}.pf-t .pf-ti .uii{width:34px;height:34px}.pf-t b{font:900 17px/1.1 'Bricolage Grotesque';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-t small{font:800 11px 'Bricolage Grotesque';color:#5A3A18}.pf-t em{font:600 10px 'Bricolage Grotesque';font-style:normal;color:#9A7A54}
.pf-tabs{display:flex;gap:4px;margin:10px 14px 0;padding:4px;border-radius:14px;background:#EADBB8}
/* g99 · perfil más cómodo: todo el perfil se desplaza junto (no una ventanita chica abajo) y las pestañas quedan fijas arriba al bajar; en PC es más ancho y más alto */
.pf{overflow-y:auto!important;overscroll-behavior:contain}.pf .pf-body{flex:none!important;overflow:visible!important}
.pf-tabs{position:sticky;top:0;z-index:4;box-shadow:0 0 0 6px #FBF4E4,0 8px 12px -6px rgba(60,30,10,.25)}
@media(min-width:760px){.pf{width:min(820px,94vw)!important;max-height:94vh!important}.pf-ban{min-height:150px}.pf-tabs button{font-size:16px!important;padding:10px 8px!important}.vs-l{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))!important}.vs-i.gp{grid-column:span 2}.pf-ic{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))!important}}   /* g103 · acá faltaba cerrar: todo lo de g101 llegaba solo a la PC */
/* g101 · íconos de perfil: rareza con color, el legendario brilla; insignia sobre el retrato; luciérnaga de batalla en los retratos */
.vs-i.gi{box-shadow:inset 0 0 0 2px var(--rc)}.vs-i.gi.on{box-shadow:inset 0 0 0 3px var(--rc),0 0 0 3px #FFD45A}.vs-v.i{width:84px!important;height:84px!important;max-width:84px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
.vs-i.q6 .vs-v.i{animation:ipfBri 2.6s ease-in-out infinite}.vs-i.q5 .vs-v.i{filter:drop-shadow(0 0 8px rgba(190,120,255,.55))}
@keyframes ipfBri{50%{filter:drop-shadow(0 0 14px rgba(255,214,90,.95)) brightness(1.12)}}
.vs-q{font:900 10px 'Bricolage Grotesque';letter-spacing:.08em;text-transform:uppercase;color:var(--rc);margin-top:-4px}
.ipf-b{position:absolute;right:-14px;bottom:-12px;width:48px;height:48px;z-index:3;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55));pointer-events:none}
.porw .ipf-b{right:-12px;bottom:-10px;width:42px;height:42px}
.ipf-c{object-fit:contain;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.45))}

.pbat{display:block;position:relative;inset:auto}
@media(prefers-reduced-motion:reduce){.vs-i.q6 .vs-v.i{animation:none}}
.tzcof .pf .pf-tabs button{flex:1;border:0;border-radius:10px;padding:9px 4px;background:none;font:800 13.5px 'Bricolage Grotesque';color:#7A5A30;cursor:pointer;white-space:nowrap}
.pf-tabs button i{font-style:normal;font-size:11px;padding:1px 6px;border-radius:999px;background:rgba(0,0,0,.08);margin-left:2px}.tzcof .pf .pf-tabs button.on{background:#fff;color:#3E2510;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.pf-sec{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:18px;background:#fff;box-shadow:0 1px 0 #E6D3A8}.pf-sec h3{margin:0;font:900 13px 'Bricolage Grotesque';text-transform:uppercase;letter-spacing:.06em;color:#7A4A26;display:flex;align-items:center;gap:6px}.pf-sec h3 i{font-style:normal;font-size:11px;color:#9A7A54;letter-spacing:0;text-transform:none}
.pf-at{grid-template-columns:76px 1fr 30px}.pf-at i{height:14px;background:#F0E4C8}
.pf-gr{display:grid;gap:8px}.pf-gr.hec{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}.pf-gr.pets{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))}
.pf-h{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 4px 8px;border-radius:16px;background:radial-gradient(circle at 50% 30%,#fff,#F7EDD6);box-shadow:inset 0 0 0 2px var(--rc);text-align:center}
.pf-hi{width:56px;height:56px;display:flex}.pf-hi svg{width:56px!important;height:56px!important}.pf-h b{font:800 12px/1.15 'Bricolage Grotesque';color:#3E2510}.pf-h small{font:800 9.5px 'Bricolage Grotesque';text-transform:uppercase;letter-spacing:.05em;color:var(--rc)}
.pf-p{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:16px;background:#F7EDD6;text-align:center}.pf-p b{font:800 11.5px 'Bricolage Grotesque'}
.tzcof .pf .pf-mas{align-self:center;border:0;background:none;color:#7A4A26;font:800 13px 'Bricolage Grotesque';text-decoration:underline;cursor:pointer}
.pf-vt{grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}.vt{padding:10px 4px 8px;border-radius:16px;background:radial-gradient(circle at 50% 30%,#fff,#F7EDD6);border:0;box-shadow:inset 0 0 0 2px var(--vc)}.vt-i,.vt-i img{width:48px!important;height:48px!important}.vt.no{box-shadow:inset 0 0 0 2px #E2D5B5}
.ves .vs-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.vs-saldo{padding:4px 10px;border-radius:999px;background:#FFF0C2;font:800 12.5px 'Bricolage Grotesque';color:#6A4300}
.vs-g{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}:is(.tzcof,#phone) .ves .vs-g button{flex:none;border:2px solid #E2CFA0;border-radius:999px;padding:7px 14px;background:#fff;font:800 13px 'Bricolage Grotesque';color:#7A5A30;cursor:pointer}:is(.tzcof,#phone) .ves .vs-g button.on{background:#7A4A26;border-color:#7A4A26;color:#fff}
.vs-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}.vs-i{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 8px;border-radius:16px;background:#F7EDD6;text-align:center}.vs-i.ya{background:#EFF8E6}.vs-i.on{background:#FFF6D2;box-shadow:inset 0 0 0 3px #F2B630}
.vs-i.gp{grid-column:span 2}.vs-i b{font:800 12.5px/1.15 'Bricolage Grotesque';min-height:28px;display:flex;align-items:center}
.vs-v.m{width:80px;height:80px;object-fit:contain}.vs-v.e{width:62px;height:80px;object-fit:contain}.vs-v.p{width:100%;height:56px;object-fit:cover;border-radius:10px}.vs-v.a{position:relative;display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--cc) 60%,#fff) 0 12%,var(--cc) 30%,color-mix(in srgb,var(--cc) 45%,transparent) 50%,transparent 72%);animation:auPul 2.6s ease-in-out infinite}.vs-v.a img{width:70px;height:70px;object-fit:contain;position:relative}
.vs-b.l small{font-size:11px;font-weight:700;opacity:.85;margin-left:4px}
.au-on{position:relative;isolation:isolate}.au-on::before{content:"";position:absolute;left:50%;top:52%;width:min(92%,340px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--au) 55%,#fff) 0 8%,var(--au) 26%,color-mix(in srgb,var(--au) 50%,transparent) 46%,transparent 70%);z-index:-1;animation:auPul 2.6s ease-in-out infinite;pointer-events:none}
@keyframes auPul{0%,100%{opacity:.75;transform:translate(-50%,-50%) scale(.94)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}}
.vs-v.a{animation-name:auPul2}@keyframes auPul2{0%,100%{opacity:.8;transform:scale(.95)}50%{opacity:1;transform:scale(1.04)}}
@media(prefers-reduced-motion:reduce){.au-on::before,.vs-v.a{animation:none}}
.vs-v.t{padding:8px 10px;border-radius:10px;background:linear-gradient(90deg,#7E55D6,#B48BFF);color:#fff;font:800 12px 'Bricolage Grotesque'}.vs-i.gt b{display:none}
:is(.tzcof,#phone) .ves .vs-b{width:100%;border:0;border-radius:12px;padding:8px 6px;font:800 13px 'Bricolage Grotesque';cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}:is(.tzcof,#phone) .ves .vs-b.u{background:#4FA83A;color:#fff;box-shadow:0 3px 0 #2E6A22}:is(.tzcof,#phone) .ves .vs-b.q{background:#fff;color:#7A4A26;box-shadow:inset 0 0 0 2px #C9A86A}
:is(.tzcof,#phone) .ves .vs-b.c{background:linear-gradient(180deg,#8FE06A,#4FA83A);color:#10300A;box-shadow:0 3px 0 #2E6A22}:is(.tzcof,#phone) .ves .vs-b.c.seg{background:linear-gradient(180deg,#FFE27A,#F2B630);color:#4A2A00;box-shadow:0 3px 0 #A86A10}:is(.tzcof,#phone) .ves .vs-b.l{background:#E6DCC6;color:#8A7A5A;cursor:default;font-size:12px}
@media(max-width:600px){#tzCof:has(.pf){justify-content:flex-end;padding:0}.pf{width:100%;max-height:94vh;border-radius:24px 24px 0 0;animation:pfUp .28s ease-out}@keyframes pfUp{from{transform:translateY(40px);opacity:.4}}
  .pf-ban{min-height:140px;padding:18px 14px}.pf-pw,.pf-pw .pf-por{width:92px;height:92px}.pf-id h2{font-size:22px}.pf-est{height:104px;right:8px}.pf-id{padding-right:56px}.pf-ts{gap:6px;padding:10px 10px 2px}.pf-t b{font-size:15px}.pf-t em{display:none}.pf-tabs{margin:10px 10px 0}.tzcof .pf .pf-tabs button{font-size:12.5px}.pf .pf-body{padding:10px 10px 16px}}
.tznav{flex-wrap:nowrap}@media(min-width:900px){.tznav{flex-wrap:wrap;justify-content:center;overflow:visible}}
.czp{padding:0!important;overflow:hidden;gap:0!important}.czb{position:relative;display:flex;align-items:center;gap:14px;padding:30px 16px 16px;min-height:170px;background:linear-gradient(90deg,rgba(8,12,10,.85),rgba(8,12,10,.45) 60%,rgba(8,12,10,.12)),var(--pi) center/cover;color:#fff}
.czb-k{position:absolute;top:9px;left:16px;font:900 11px 'Bricolage Grotesque';letter-spacing:.1em;text-transform:uppercase;color:#FFE9B8;text-shadow:0 1px 3px #000}
.czb .porw{width:110px;height:110px;margin:6px}.czb .por canvas{width:100%!important;height:100%!important}.czb .por{display:grid;place-items:center;box-sizing:border-box;overflow:hidden;background:radial-gradient(circle at 50% 40%,rgba(255,233,160,.28),rgba(8,14,12,.55))}.czb .por{width:110px!important;height:110px!important;border-radius:18px!important;border:3px solid rgba(255,233,160,.9)!important;box-shadow:0 8px 18px rgba(0,0,0,.45)}.czb .porw:has(.por-mk) .por{border-color:transparent!important;box-shadow:none}
.czb-id{flex:1;min-width:0;position:relative;z-index:1;padding-right:64px}.czb-id h3{margin:0;font:900 26px/1.05 'Bricolage Grotesque';color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.czb-t{display:block;margin-top:2px;font:800 13px 'Bricolage Grotesque';color:#E6CCFF;text-shadow:0 1px 3px #000}.czb-id p{display:flex;gap:5px;flex-wrap:wrap;margin:7px 0 0}.czb-id p span{padding:3px 9px;border-radius:999px;font:800 12px 'Bricolage Grotesque'}
.czb-bt{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.czb-bt button{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:7px 13px;background:rgba(255,255,255,.92);color:#3E2510;font:800 13px 'Bricolage Grotesque';cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)}.czb-bt button+button{background:linear-gradient(180deg,#C9A0FF,#8E5CE0);color:#fff}
.czb-e{position:absolute;right:12px;top:-4px;height:120px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55));animation:pfEst 4s ease-in-out infinite;transform-origin:50% 0}
.czb-ts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 14px 6px}.czt{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:14px;background:#fff;box-shadow:0 0 0 2px var(--tc),0 3px 0 var(--tc);text-align:center;min-width:0}
.czt img{width:30px;height:30px;object-fit:contain}.czt b{font:900 16px 'Bricolage Grotesque';max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.czt small{font:700 10.5px 'Bricolage Grotesque';color:#8A6A44;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.czh{font-size:24px;line-height:30px;color:#E5533D}
.czb-xp{padding:4px 16px 14px;display:flex;flex-direction:column;gap:4px}.czp~.cz-cta,.czp .cz-cta{padding:0 14px 14px}
.cz-vida{display:flex;align-items:center;gap:6px;margin-top:4px;padding:8px 12px;border-radius:12px;background:#FDECEA;color:#7A2A20;font:700 14px 'Bricolage Grotesque'}.cz-vida span{font-size:18px;color:#E5533D}.cz-vida b{font:900 17px 'Bricolage Grotesque'}.cz-vida small{color:#A0675E;font-weight:600}
@media(min-width:900px){.tznav{position:static}}
.czp>*:not(.czb):not(.czb-ts):not(.czb-xp):not(.cz-cta){margin-left:14px;margin-right:14px}.czp>*:last-child{margin-bottom:14px}
.cpv.cp5{animation:cpLeg 2.4s ease-in-out infinite}@keyframes cpLeg{50%{transform:scale(1.08)}}
:is(.tzcof,#phone) .ves .vs-tie{align-self:stretch;display:flex;align-items:center;justify-content:center;gap:6px;padding:11px;border-radius:14px;background:linear-gradient(180deg,#FFE27A,#F2B630);color:#4A2A00;font:800 13.5px 'Bricolage Grotesque';box-shadow:0 3px 0 #A86A10}
@media(max-width:600px){.czb{min-height:150px;padding:28px 12px 12px;gap:10px}.czb .porw,.czb .por{width:86px!important;height:86px!important}.czb-id h3{font-size:21px}.czb-e{height:96px;right:6px}.czb-id{padding-right:48px}.czb-ts{gap:5px;padding:10px 10px 4px}.czt b{font-size:14px}}
.eb-m{margin:0;text-align:center;color:#CFE3D2;font-size:13px}
.bk-ban{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:18px;border:3px solid;box-shadow:0 5px 0 rgba(0,0,0,.25)}.bk-ban b{font:800 17px 'Bricolage Grotesque';display:block}.bk-ban small{font-size:12.5px;opacity:.95}
.bk-ban.ok{background:linear-gradient(180deg,#FFE58A,#F2B630);border-color:#FFF3B8;color:#4A2A00}.bk-ban.x{background:linear-gradient(180deg,#7A2E2E,#4E1A1F);border-color:#C55A5A;color:#FFE9E0}.bk-ban.go{background:linear-gradient(180deg,#2F5A3A,#1C3A26);border-color:#7BC86A;color:#EFFFE6}
.bk{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;padding:12px 8px;border-radius:20px;background:radial-gradient(ellipse at 50% 0,#F7E6BE,#E8CF98);border:3px solid #B98A4A;box-shadow:inset 0 0 0 2px #FFF2D0,0 6px 0 #7A4E22}
.bk-l{position:absolute;inset:0;pointer-events:none;overflow:visible}.bk-l path{fill:none;stroke:#C9A86A;stroke-width:2.5;stroke-linejoin:round}.bk-l path.on{stroke:#E8A21A;stroke-width:4;filter:drop-shadow(0 0 3px #FFD45A)}
.bk-c{position:relative;z-index:1;display:flex;flex-direction:column;min-width:0}.bk-h{font:800 12px 'Bricolage Grotesque';font-style:normal;text-transform:uppercase;letter-spacing:.05em;color:#7A4A26;text-align:center;margin-bottom:6px}.bk-h.y{color:#1E7A2E}
.bk-cs{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:6px;min-height:430px}
.bk-s{position:relative;display:flex;align-items:center;gap:6px;padding:4px 6px 4px 4px;border-radius:12px;background:#FFF8E8;border:2px solid #D9BC85;min-width:0;transition:transform .15s}
.bk-s.w{border-color:#E8A21A;background:linear-gradient(180deg,#FFF6D2,#FFE7A0)}.bk-s.yo{box-shadow:0 0 0 2px #4FA83A}.bk-s.l{filter:grayscale(.85);opacity:.6}.bk-s.vac{border-style:dashed;background:rgba(255,248,232,.5)}
.bk-p{width:36px;height:36px;flex:none;border-radius:10px;overflow:hidden;background:radial-gradient(circle,#1C2F37,#0E1A1F);display:flex;align-items:center;justify-content:center}.bk-p canvas.dzc{background:radial-gradient(circle at 50% 70%,#2C4A3A,#12221A)}
.bk-p canvas,.bk-p img{width:100%!important;height:100%!important;display:block;position:static!important;inset:auto!important;transform:none!important}.bk-p.g{width:52px;height:52px;border-radius:14px;border:2px solid rgba(255,255,255,.6)}
.bk-n{min-width:0;display:flex;flex-direction:column;line-height:1.1}.bk-n b{font:800 12.5px 'Bricolage Grotesque';color:#4A2A10;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bk-n small{font-size:10.5px;color:#8A6A44}
.bk-x{position:absolute;right:4px;top:50%;transform:translateY(-50%);font-style:normal;font-weight:900;color:#C0392B;font-size:16px}
.bk-c:last-child .bk-s{flex-direction:column;text-align:center;padding:8px 4px;box-shadow:0 0 18px #FFD45A}.bk-c:last-child .bk-p{width:56px;height:56px}
.bk-pr{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.bk-pr span{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:999px;background:rgba(255,248,232,.12);color:#FFF3DC;font:700 12px 'Bricolage Grotesque'}.bk-pr img{width:26px;height:26px}
@media(max-width:560px){.bk{gap:8px;padding:10px 4px}.bk-n small{display:none}.bk-s{padding:3px;gap:4px}.bk-p{width:28px;height:28px}.bk-n b{font-size:11px}.bk-cs{min-height:380px}}
.psr .tit{font-style:normal;font-weight:800;color:#9A5BD6}.cdr .hd2{display:flex;justify-content:space-between;align-items:baseline;color:#FFF3DC}.cdr .hd2 b{font:800 16px 'Bricolage Grotesque'}.cdr .hd2 em{font-style:normal;font-size:12px;font-weight:800;color:#CFE3D2}.cdr .hd2 em.y{color:#FFE38A}
.cdr .gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cdr .gr.f{grid-template-columns:1fr}
.mt{background:#FBF1D9;border:2px solid transparent;border-radius:14px;padding:6px 9px;display:flex;flex-direction:column;gap:3px}.mt.yo{background:#FFF8E8;border-color:#C08A2E}.mt span{display:flex;justify-content:space-between;gap:6px;font-size:13.5px;font-weight:600;color:#4A2E16}.mt span.w{font-weight:800}.mt span.l{color:#9A8466}.mt hr{border:0;height:1px;background:#E2CFA6;margin:0}
.tzhoj{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;gap:8px}.tzhoj .n{font:800 30px 'Bricolage Grotesque';color:#9BE07A}.tzhoj .n.m{color:#FF9A7A}.tzhoj .n.z{color:#CFE3D2;font-size:20px}
.tzasc{width:100%;max-width:340px;position:relative;background:#FBF1D9;color:#4A2E16;border-radius:20px;box-shadow:0 4px 0 #C9A970;padding:18px 14px 12px;display:flex;flex-direction:column;align-items:center;gap:5px;margin-top:8px;animation:tzpop .5s cubic-bezier(.2,1.6,.4,1)}
.tzasc .tg{position:absolute;top:-13px;left:50%;transform:translateX(-50%);width:max-content;white-space:nowrap;background:var(--lc);color:#fff;border-radius:999px;padding:3px 13px;font:800 12px 'Bricolage Grotesque';letter-spacing:.05em}.tzasc img{width:84px;height:84px;filter:drop-shadow(0 0 14px color-mix(in srgb,var(--lc) 70%,transparent))}.tzasc b{font:800 20px 'Bricolage Grotesque'}.tzasc small{font-size:12.5px;font-weight:700;color:#7A5A3A}
@keyframes tzpop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}
.tyop .tyb{margin-top:auto;padding:7px 14px;border-radius:999px;background:var(--tc);color:#0E1A1F;font-weight:800;font-size:13px}
`;
  document.head.appendChild(css);
  const OBJV0 = '?v=g56c';
  const PH0 = $('phone'), BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  const svg = (p, c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p.replace(/C/g, c)}</svg>`;
  const IC = {
    copa: c => svg('<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', c),
    libro: c => svg('<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z" fill="none" stroke="C" stroke-width="2" stroke-linejoin="round"/>', c),
    q: c => svg('<circle cx="12" cy="12" r="9" fill="none" stroke="C" stroke-width="2"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5" fill="none" stroke="C" stroke-width="2" stroke-linecap="round"/>', c),
    fu: c => svg('<path d="M14 4l6 6-9 9H5v-6z" fill="C"/><path d="M4 20l3-3" stroke="C" stroke-width="2.4" stroke-linecap="round"/>', c),
    ag: c => svg('<path d="M4 18c5 0 7-3 8-6s3-6 8-6M14 6h6v6" fill="none" stroke="C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', c),
    ra: c => ICO.rayo(c), vi: c => ICO.corazon(c),
    tal: c => svg('<path d="M12 2l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.4 6.1 20l1.7-6.7L2.5 8.9l6.9-.5z" fill="C"/>', c)
  };
  const scr = (id, html) => { const d = document.createElement('div'); d.id = id; d.className = 'scr pg'; d.innerHTML = html; PH0.appendChild(d); return d; };
  /* g105 · el inicio de las Arenas es el Tocón: tres pestañas se pintan acá (#tzIni en #menu, #sLuch, #sPrem) y dos son pantallas propias (sTienda, sTzPos). 'sTorneo' = volver a la última pestaña */
  scr('sLuch', TITU('Tu luchador') + '<div id="tzLuch"></div>');
  scr('sPrem', TITU('Premios', 'Todo lo que puedes reclamar hoy, junto.') + '<div id="tzPrem"></div>');
  scr('sTzRiv', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Elige rival</h1></div><p style="margin:0;color:var(--ink2);font-size:14px">Tu luchador pelea solo. Toca el retrato de un rival para ver su perfil antes de elegir.</p><div id="tzRivL" style="display:flex;flex-direction:column;gap:12px"></div><button type="button" class="btn alt" id="tzRivMas">Ver otras 3</button>`);
  scr('sTzComo', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">¿Cómo se juega?</h1></div>
${[['#FFCB3D', 'Elige tu luchador', 'Hay seis y cada uno tiene su rol: Tanque, Hechicera, Veloz, Pegadora, Sanadora y Domadora. Puedes cambiarlo una vez por semana.'], ['#5AD594', 'Pelea solo, tú miras', 'Eliges el rival y tu luchador hace el resto: pega, esquiva, lanza sus hechizos y lo ayudan sus compañeros. Cada pelea usa un farolito, que se recarga solo.'], ['#B48BFF', 'Todo suma en el mismo luchador', 'Ganar da experiencia, hojas para la liga y llaves para los cofres. Al subir de nivel eliges 1 de 2 premios: un hechizo, un compañero o más atributos.'], ['#FF8A5B', 'Tres maneras más de jugar', '<b>Copa del día:</b> 8 luchadores y 3 rondas. <b>Jefe del día:</b> uno distinto cada día. <b>Defensa del Tocón:</b> ahí lo manejas tú, con los mismos hechizos.'], ['#6CCBFF', 'Puntos de batalla', 'Se ganan peleando y con misiones. En la Tienda sirven para lucirte (portadas, marcos, íconos) y para pelear más.']].map((p, i) => `<div class="tzpaso"><span style="background:${p[0]}">${i + 1}</span><div><b>${p[1]}</b><small>${p[2]}</small></div></div>`).join('')}
<button type="button" class="tzgo" data-go="menu">¡A pelear!</button>`);
  scr('sTzEnt', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Entrenamiento</h1></div><div class="g8" id="tzEntB"></div>`);
  scr('sTzLiga', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Ligas del Tocón</h1></div><div class="g8" id="tzLigaB"></div>`);
  scr('sTzCrea', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Mi luchador</h1></div><div id="tzCreaB"></div>`);   /* g83 */
  scr('sTzPos', `${TITU('Ranking')}<div id="tzPosL"></div><div class="rk-tabs" role="tablist" id="tzPosT"><button type="button" role="tab" data-t="global" class="on"><img class="uii" src="../img/ui/ranking.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Global</button><button type="button" role="tab" data-t="copas"><img class="uii" src="../img/ui/copa.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Copas</button><button type="button" role="tab" data-t="vic"><img class="uii" src="../img/ui/espadas.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Victorias</button><button type="button" role="tab" data-t="rachas"><img class="uii" src="../img/ui/racha.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Rachas</button><button type="button" role="tab" data-t="clase"><img class="uii" src="../img/ui/corona.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Por clase</button><button type="button" role="tab" data-t="liga"><img class="uii" src="../img/ui/hojas.webp?v=g60" alt="" aria-hidden="true" style="width:22px;height:22px">Mi liga</button></div><div class="g8" id="tzPosB"></div>`);
  scr('sTzCam', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Camino de temporada</h1></div><div class="g8" id="tzCamB"></div>`);
  scr('sTzCdr', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Copa del día</h1></div><div class="g8" id="tzCdrB"></div>`);
  const pel = document.createElement('div'); pel.id = 'sTzPel'; pel.className = 'scr';
  pel.innerHTML = `<canvas id="tzCv" aria-hidden="true"></canvas><div class="tzpl"><div><b id="tzAn">—</b><small id="tzAl"></small><span class="hp"><i class="gh" id="tzAg" style="width:100%"></i><i id="tzAh" style="width:100%"></i><b id="tzAs" class="tzsh"></b><em class="hpn" id="tzAv"></em></span><span class="tzsps" id="tzAsp"></span><span class="tzxs" id="tzAx"></span></div><div class="r"><b id="tzBn">—</b><small id="tzBl"></small><span class="hp"><i class="gh" id="tzBg" style="width:100%"></i><i id="tzBh" style="width:100%"></i><b id="tzBs" class="tzsh"></b><em class="hpn" id="tzBv"></em></span><span class="tzsps" id="tzBsp"></span><span class="tzxs" id="tzBx"></span></div></div>
<button type="button" class="tzx" id="tzSal" aria-label="Salir de la pelea">✕</button>
<div class="tzbar"><div class="tzlog" id="tzLog" aria-live="polite"></div><div class="tzctl"><button type="button" id="tzVel">×1</button><button type="button" id="tzSkip">Saltar al final</button></div></div>
<div class="tzov" id="tzFin"><span class="tzTag" id="tzFt"></span><h2 id="tzFh"></h2><p id="tzFp"></p><div id="tzHoj" class="tzhoj"></div><div id="tzRes" class="tzres"></div><div style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:6px"><div class="tzxp"><i id="tzFx"></i></div><small id="tzFxs" style="color:var(--ink2)"></small></div><div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px" id="tzFb"></div></div>
<div class="tzov" id="tzNiv"><span class="tzTag" style="color:#FFCB3D" id="tzNt">¡SUBISTE DE NIVEL!</span><h2 style="font-size:28px" id="tzNh">Elige 1 de 2 premios</h2><p id="tzNp">El otro puede volver a salir más adelante.</p><div class="tzops" id="tzOps"></div></div>`;
  PH0.appendChild(pel);

  /* ---------- estado ---------- */
  let T = null, RIV = [], COPA = null;
  async function cargar() { T = await TZ('estado'); return T; }
  function nombreYo() { const n = (CREADOR && T && T.nom) || (YO && YO.yo && YO.yo.ln) || ''; return n && n !== 'Tu luciérnaga' ? n : 'Tu luchador'; }   /* g104 */
  /* g83 · diseño de cada luciérnaga de la Copa (arenas/diseno.js) */
  const HAYDZ = () => typeof DISENO !== 'undefined';
  const HAYLU = () => CREADOR && typeof LUCI !== 'undefined';   /* g85 · la luciérnaga por piezas */
  const dzL = (dz, semilla) => /^l[0-9a-z]{11}$/.test(dz || '') ? dz : LUCI.de(dz || semilla || 'x');
  function rigDe(id) { if (!HAYLU() || !R || !R.res || !R.res.U[id] || !R.res.U[id].main || (id === 'B0' && R.jefe)) return null; if (id === 'A0') return LUCI.leer(dzL(T && T.dz, 'yo:' + nombreYo())); const rv = R.rival || {}; return LUCI.leer(dzL(rv.f && rv.f.dz, rv.key || rv.ln || 'rival')); }
  function dzDe(id) { return null;   /* g85 · el recoloreo quedó apagado: ahora manda la marioneta */ if (!HAYDZ() || !R || !R.res || !R.res.U[id] || !R.res.U[id].main) return null; if (id === 'A0') return T && T.dz ? DISENO.leer(T.dz) : null; const rv = R.rival || {}; return DISENO.leer((rv.f && rv.f.dz) || DISENO.de(rv.key || rv.ln || 'rival')); }
  function dzMini(dz, px, flip) { const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = c.height = Math.round(px * d); c.style.width = c.style.height = px + 'px'; c.className = 'dzc'; let n = 0; const pinta = () => { if (!HAYLU() || !LUCI.lienzo(c, dzL(dz), 0, { flip, alto: .66, pie: .97 })) { if (n++ < 30) setTimeout(pinta, 250); } }; if (HAYLU()) LUCI.cargar(); pinta(); return c; }
  function kit(t, px) {
    const w = document.createElement('div'); w.className = 'tzkit';
    (t.arm || []).forEach(id => { const k = document.createElement('span'); k.className = 'k'; k.style.setProperty('--kc', ARMAS[id].c); k.title = ARMAS[id].n; k.appendChild(mini('arma', id, px)); w.appendChild(k); });
    (t.pet || []).forEach(id => { const k = document.createElement('span'); k.className = 'k'; k.style.setProperty('--kc', MASC[id].c); k.title = MASC[id].n; k.appendChild(mini('masc', id, px)); w.appendChild(k); });
    return w;
  }
  const SEGS = v => { const n = Math.min(20, v); return '<span class="seg">' + Array.from({ length: 20 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + '</span>'; };
  function vida(t) { return Math.round((60 + (t.ficha ? t.ficha.vi : t.vi) * 8 + t.lv * 4) * BAL.vida); }   /* g48 · con el entrenamiento */   /* g39: la misma que en la pelea */
  const enInicio = () => ['menu', 'sLuch', 'sPrem', 'sTzPos', 'sTienda'].some(i => $(i) && $(i).classList.contains('on'));
  /* g105 · LA TARJETA DE JUGADOR (idea de Pablo: «la portada podría ser el fondo donde está el nombre, el ícono, etc.»).
     Portada de fondo + marco + ícono + nivel + título + estandarte. La misma en el perfil, la tienda, el ranking y los rivales. */
  const fondoP = k => k ? `background-image:linear-gradient(90deg,rgba(8,14,14,.82) 0,rgba(8,14,14,.5) 46%,rgba(8,14,14,.12) 100%),url(${IPF('p', k)})` : '';
  const avat = (D, ty, lv, px) => `<span class="tj-av" style="--px:${px}px">${icoUrl(D.i) ? `<img class="tj-ic" src="${icoUrl(D.i)}" alt="">` : ty ? `<img class="tj-ic" src="../img/vfx/t_${ty}.webp${OBJV0}" alt="">` : '<i class="tj-ic"></i>'}${D.m ? `<img class="tj-mk" src="${IPF('m', D.m)}" alt="">` : ''}${lv ? `<em>${lv}</em>` : ''}</span>`;
  function tarjeta(o) { const D = o.D, ty = TIPOS[o.ty] ? o.ty : '', tit = cosTit(D.t); return `<div class="tj${D.p ? ' con' : ''}${o.cls ? ' ' + o.cls : ''}" style="--yc:${ty ? TIPOS[ty].c : '#5AD594'};${fondoP(D.p)}">${avat(D, ty, o.lv, o.px || 64)}<span class="tj-x"><b>${esc(o.n)}</b>${tit ? `<i>${esc(tit)}</i>` : ''}<small>${o.s || ''}</small></span>${D.e ? `<img class="tj-es" src="${IPF('e', D.e)}" alt="">` : ''}</div>`; }
  window.TZPOR = (px, flip, ty) => porBat(px, flip, ty); window.MASCNOM = Object.fromEntries(Object.keys(MASC).map(k => [k, MASC[k].n]));
  /* la barra de arriba (quién eres, farolitos, puntos) y los puntos rojos del menú */
  function barra(t) {
    const D = decoDe(null), pct = Math.min(100, t.xp / t.need * 100), nCj = t.cj ? Object.values(t.cj).reduce((a, b) => a + (b | 0), 0) : 0, K = t.camino;
    $('abPerf').innerHTML = `${avat(D, TIPOS[t.ty] ? t.ty : '', t.lv, 46)}<span class="ab-x"><b>${esc(nombreYo())}</b><span class="ab-xp" role="img" aria-label="${t.xp} de ${t.need} para el nivel ${t.lv + 1}"><i style="width:${pct}%"></i></span></span>`; $('abPerf').onclick = () => perfilUI(null);
    $('abFar').innerHTML = `<img src="${UI(t.hoy.quedan ? 'farol' : 'farol_off')}" alt=""><b>${t.hoy.quedan}</b>`; $('abFar').title = farolTxt(t); $('abFar').onclick = () => toast(farolTxt(t));
    $('abPb').innerHTML = `${window.PBI}<b>${((t.tienda && t.tienda.saldo) | 0).toLocaleString('es-AR')}</b>`;
    const L = t.liga; $('hLiga').innerHTML = L ? `<img src="${LGI(L.i)}" alt=""><span><b>${ligaTxt(L)}</b><i style="--p:${L.i === 9 ? 100 : Math.min(100, L.en / 3)}%"></i></span>` : '';
    $('hRol').innerHTML = t.ty && TIPOS[t.ty] ? `${emblema(t.ty, 40)}<span><b style="color:color-mix(in srgb,${TIPOS[t.ty].c} 70%,#fff)">${esc(CAMP.rol(t.ty))}</b><small>${esc(CAMP.nombre(t.ty))}</small></span>` : '';
    const caja = YO && YO.caja && !YO.caja.hoy, prem = caja || (t.cal && t.cal.listo) || (t.ll && t.ll.n >= t.ll.cofre) || nCj || (t.mis && t.mis.l.concat([t.mis.w]).some(x => x.v >= x.de && !x.cob)) || (K && K.cam < K.lista.length && K.gan >= (K.cam + 1) * K.paso) || (t.liga && t.liga.cofreT);
    const pt = (k, on) => { const b = document.querySelector(`#anav [data-tab="${k}"]`); if (b) b.classList.toggle('pt', !!on); }; pt('sPrem', prem); pt('sLuch', t.pend || (t.ent && t.ent.quedan));
  }
  async function pintar() {
    await cargar(); const t = T, m = { querySelector: q => ['tzIni', 'tzLuch', 'tzPrem'].map(i => $(i).querySelector(q)).find(Boolean) || null, querySelectorAll: q => ['tzIni', 'tzLuch', 'tzPrem'].flatMap(i => [...$(i).querySelectorAll(q)]) };
    window.TZEST = t; const quedan = t.hoy.quedan, est = t.hoy.estudio, tengo = new Set(t.hs || []), ty = t.ty && TIPOS[t.ty] ? TIPOS[t.ty] : null, J = t.jefe, C = t.copa, cs = (YO && YO.cs) || {}, hechos = Object.keys(cs).filter(k => cs[k] > 0).map(Number), nvD = Math.min(18, (hechos.length ? Math.max(...hechos) : 0) + 1);
    const SC = { fu: '#E8573F', ag: '#4FA3E0', ra: '#F2B630', vi: '#5FAE2E' };
    /* ---------- PELEAR ---------- */
    const modo = (id, img, k, n, d, est2, cls) => `<button type="button" class="an-m ${cls || ''}" id="${id}"><span class="an-mi"><img src="${img}" alt=""></span><span class="an-mx"><small>${k}</small><b>${n}</b><em>${d}</em></span>${est2 ? `<i class="an-mp">${est2}</i>` : ''}</button>`;
    const D0 = t.cos && t.cos.cat ? ['p', 'm', 'e'].map(g => (t.cos.cat[g] || []).filter(x => !x.tiene && !x.copas).sort((a, b) => a.p - b.p)[0]).map((x, i) => x && ({ g: 'pme'[i], x })).filter(Boolean) : [];
    $('tzIni').innerHTML = `
      <div class="an-go"><button type="button" class="an-pel${quedan ? '' : ' gris'}" id="tzPelear"><b>¡Pelear!</b><small>${quedan ? 'Elige rival · gasta 1 farolito' : 'Por diversión · sin farolitos'}</small></button>
        ${!quedan && t.tienda && t.tienda.peleas.hoy < t.tienda.peleas.de ? `<button type="button" class="cz-buy" id="tzBuy">${t.tienda.peleas.n} peleas más <b>${window.PBI} ${t.tienda.peleas.p}</b></button>` : ''}</div>
      <div class="an-ms">
        ${modo('anCopa', UI('torneo'), 'Torneo', 'Copa del día', C.gano ? '¡La ganaste! Mañana hay otra' : C.out ? 'Quedaste afuera. Mañana hay otra' : C.on ? 'Te toca la ronda ' + (C.r + 1) + ' de 3' : '8 luchadores, 3 rondas, 1 copa', C.gano ? '✓' : C.out ? '' : '¡Entra!', 'co')}
        ${modo('hyJef', UI('jefe_' + J.id), 'Jefe del día', esc(J.n), J.todos ? 'Le ganaste en las 3 dificultades' : J.puede ? (J.difs.filter(x => x.gano).length || 'Ninguna') + ' de 3 dificultades' : 'Otro intento por ' + J.precio, J.todos ? '✓' : J.puede ? '¡Desafíalo!' : '', 'je')}
        ${modo('anDef', UI('jefe_avispa'), 'Aventura', 'Defensa del Tocón', 'Nivel ' + nvD + ' de 18 · tú lo manejas', YO && YO.csd ? '' : 'Desafío', 'de')}
        ${modo('anDue', '../img/campeones/r_libelula.webp?v=g108', '3D · nuevo', 'Duelo del Claro', 'Tú la manejas en vivo · cartas de poder', '¡Nuevo!', 'du')}
      </div>
      <button type="button" class="an-tie" id="anTie"><img class="an-tp" src="${UI('tienda')}" alt=""><span><b>Tienda</b><small>Portadas, marcos, estandartes y peleas extra</small></span><span class="an-tv">${D0.map(o => `<img class="g${o.g}" src="${IPF(o.g, o.x.k)}" alt="">`).join('')}</span><i>Ver ›</i></button>
      <section class="an-ult hi"><div class="hi-hd"><h3>Historial de peleas</h3><div class="hi-tb" role="tablist">${[['todas', 'Todas'], ['liga', 'Liga'], ['copa', 'Copa y jefe'], ['reto', 'Desafíos']].map(([k, n]) => `<button type="button" data-hi="${k}" class="${HIT === k ? 'on' : ''}">${n}</button>`).join('')}</div></div><div id="hiL" class="hi-l"><p class="an-v">Cargando…</p></div></section>
      <div id="hCta"></div>`;
    /* ---------- LUCHADOR ---------- */
    $('tzLuch').innerHTML = `<div class="an-2"><div>
      <div class="pap an-fi" style="--tc:${ty ? ty.c : '#5AD594'}"><span class="an-fp" id="tzPor"></span><div class="an-fx">${ty ? emblema(t.ty, 40) : ''}<b>${esc(ty ? CAMP.rol(t.ty) : 'Sin elegir')}</b><small>${esc(ty ? CAMP.nombre(t.ty) : 'Elige tu luchador')}</small><p>${esc(ty ? CAMP.frase(t.ty) : '')}</p></div>
        <div class="an-bt"><button type="button" id="tzTyBox">Cambiar luchador</button><button type="button" id="tzVerPf">${uii('perfil', 20)} Mi perfil</button><button type="button" id="tzVest" class="an-ves">${uii('tienda', 20)} Vestidor: portadas, marcos, títulos y auras</button></div></div>
      <div class="pap"><div class="an-h"><b>Atributos</b><small>♥ ${vida(t)} de vida</small></div>
        <div class="cz-st">${['fu', 'ag', 'ra', 'vi'].map(k => { const ex = ty && ty.at === k ? ty.mas : 0, eb = t.ent ? t.ent.b[k] : 0; return `<div style="--sc:${SC[k]}"><span>${STN[k][0]}</span>${SEGS2(t[k] + ex, eb)}<b>${t[k] + ex + eb}${ex ? `<i class="tyx">+${ex}</i>` : ''}${eb ? `<i class="enx">+${eb}</i>` : ''}</b></div>`; }).join('')}</div>
        ${t.ent ? `<button type="button" class="entb" id="tzEnt">${ICE}<span class="tx"><b>Entrenamiento</b><small>${t.ent.quedan ? 'Te quedan ' + t.ent.quedan + ' puntos por repartir' : 'Cambia cómo reparte sus ' + t.ent.tot + ' puntos'}</small></span><span class="fl">›</span></button>` : ''}</div>${dspCard(t)}${socCard()}</div>
      <div><div id="tzTal"></div><div id="tzMoch"></div><div class="cz-row"><button type="button" class="cz-lk" id="tzComo">${IC.q('#5A2E10').replace('<svg', '<svg style="width:20px;height:20px"')} Cómo se juega</button></div></div></div>`;
    /* ---------- PREMIOS ---------- */
    $('tzPrem').innerHTML = `<div class="an-2"><div><div class="cj" id="hCaja"></div>${hoyCard(t)}${desCard(t)}</div><div>${misCard(t)}
      <div class="pap an-es"><img src="${UI('farol')}" alt=""><span><b>Estudia 10 minutos</b><small>${est ? '¡Hecho! Ya recibiste ' + t.hoy.extra + ' farolitos extra hoy.' : 'Y recibes ' + t.hoy.extra + ' farolitos más para pelear hoy.'}</small></span>${est ? '<i>✓</i>' : '<button type="button" id="anEst">Estudiar</button>'}</div>${comoCard(t)}</div></div>`;
    barra(t); if (typeof pintarCaja === 'function') pintarCaja(); if (window.INICIO) INICIO.cuenta(); histPinta(); if (RETO && !RETOV) setTimeout(retoUI, 400);
    $('anCopa').onclick = () => cuadroUI(); if ($('anDue')) $('anDue').onclick = () => { const u = new URL('../duelo/', location.href).href; try { window.top.location.href = u; } catch (e) { location.href = u; } };   /* g139 · modo 3D en vivo */ $('anDef').onclick = () => { Senda.pintar(); mostrar('sSenda'); }; $('anTie').onclick = () => Tienda.abrir(); if ($('anEst')) $('anEst').onclick = () => api('estudiar').catch(() => {});
    $('tzPor').appendChild(porBat(150, false, t.ty));
    socPinta(); dspPinta(t);
    if ($('tzRedis')) $('tzRedis').onclick = () => creaUI();   /* g83 */
    if ($('tzPor')) { $('tzPor').style.cursor = 'pointer'; $('tzPor').title = 'Ver mi perfil'; $('tzPor').onclick = () => perfilUI(null); }   /* g90 */
    if ($('tzVerPf')) $('tzVerPf').onclick = () => perfilUI(null);   /* g95 */
    if ($('tzVest')) $('tzVest').onclick = () => perfilUI(null, 'ves');   /* g111 · lo tuyo para equipar, a un toque */
    auraEn($('tzPor'), auraYo());
    if (t.reset) TZ('resetVisto').catch(() => {});
    if (window.MOCH && ty) MOCH.talentos($('tzTal'), { ty: t.ty, lv: t.lv, c: ty.c, rol: CAMP.rol(t.ty) });
    if (t.talUni && !pintar.talAv) { pintar.talAv = 1; setTimeout(() => talAviso(t), 300); }
    if (window.MOCH) MOCH.pintar($('tzMoch'), { t: Object.assign({}, t, { arm: t.ae || [] }), SP, ULT, ARMAS: window.SIN_AE ? {} : AE, mini: (k, id, px, sil) => k === 'arma' ? aeIco(id, px, sil) : mini(k, id, px, sil), MASC, PAS, RCOL, RNOM, ico, mini, tengo });
    $('tzPelear').onclick = () => elegirRival();
    const compra = (b, que, ok) => { if (!b) return; b.onclick = async () => {
      if (!b.dataset.ok) { b.dataset.ok = 1; b.classList.add('seg'); b.dataset.t = b.innerHTML; b.innerHTML = '¿Seguro? Toca otra vez'; setTimeout(() => { if (b.isConnected && b.dataset.ok) { delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.t; } }, 3000); return; }
      b.disabled = true; const r = await TZ('comprar', que).catch(() => null);
      if (r && r.ok) { vib(30); toast(ok); T = r.estado; pintar(); } else { b.disabled = false; delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.t; toast(r && r.falta ? 'Te faltan § ' + r.falta : r && r.no === 'hoy' ? 'Por hoy ya está' : 'No se pudo comprar'); }
    }; };
    compra($('tzBuy'), 'peleas', '¡3 peleas más para hoy!'); compra($('tzRev'), 'revancha', '¡Vuelves a la Copa!');
    $('tzComo').onclick = () => mostrar('sTzComo');
    if ($('tzEnt')) $('tzEnt').onclick = () => entUI();
    if (t.liga && t.liga.cofreT) cofreT(t, m);   /* g48 · cofre de la temporada pasada */
    if ($('hyCal')) $('hyCal').onclick = () => calUI(); if ($('hyCof')) $('hyCof').onclick = () => cofreUI(); if ($('hyJef')) $('hyJef').onclick = () => jefeUI(); if ($('hyCam')) $('hyCam').onclick = () => caminoUI();   /* g51 */
    m.querySelectorAll('[data-mistodo]').forEach(b => b.onclick = async () => { b.disabled = true; let tot = 0, ll = 0; const cf = []; for (const x of [...m.querySelectorAll('[data-mis]')].map(e => e.dataset.mis)) { const r = await TZ('cobrarMision', x).catch(() => null); if (r && r.ok) { tot += r.p | 0; ll += r.ll | 0; if (r.cofre) cf.push(r.cofre); T = r.estado; } } if (tot) { vib([20, 30, 50, 30, 80]); toast('¡+' + tot + ' puntos de batalla' + (ll ? ', +' + ll + ' llave' + (ll > 1 ? 's' : '') : '') + (cf.length ? ' y ' + cf.map(c => cofNom(c).toLowerCase()).join(', ') + ' (en Premios › Cofres)' : '') + '!'); } pintar(); });
    m.querySelectorAll('[data-desmas]').forEach(b => b.onclick = () => { DESTODO = !DESTODO; vib(6); pintar(); });
    m.querySelectorAll('[data-des]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await TZ('cobrarDesafio', b.dataset.des).catch(() => null); if (r && r.ok) { T = r.estado; vib([30, 40, 80]); const k = cofK(r.cofre); toast('¡Desafío «' + r.n + '» cumplido! Ganaste un ' + cofNom(k).toLowerCase()); COFV2 = k; pintar(); cofreUI(); } else pintar(); });
    m.querySelectorAll('[data-mis]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await TZ('cobrarMision', b.dataset.mis).catch(() => null); if (r && r.ok) { vib([20, 30, 50]); T = r.estado; if (r.cofre) { toast('¡+' + r.p + ' puntos de batalla y un ' + cofNom(r.cofre).toLowerCase() + '!'); COFV2 = cofK(r.cofre); pintar(); cofreUI(); return; } toast('¡+' + r.p + ' puntos de batalla' + (r.ll ? ' y +1 llave' : '') + '!'); } pintar(); });
    if (t.hoy.prox) { clearTimeout(window.__tzFT); window.__tzFT = setTimeout(() => { if (enInicio()) pintar(); }, Math.min(t.hoy.prox + 1500, 600000)); }
    if ($('tzTyBox')) $('tzTyBox').onclick = () => elegirTipoUI(t);
    if (!t.ty) setTimeout(() => elegirTipoUI(t), 250);   /* g42 · primero, elegir el tipo */
    else if (t.pend) setTimeout(() => premios(t.pend, t.lv), 200);
  }
  /* ===================== g48 · Entrenamiento, ligas, posiciones y cuadro ===================== */
  const LGI = i => '../img/ligas/l' + i + '.webp' + OBJV0;
  const ICE = '<svg viewBox="0 0 24 24" fill="none" stroke="#FFE38A" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>';
  const ICP = '<svg viewBox="0 0 24 24" fill="none" stroke="#7A4A26" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 20V12M12 20V5M19 20v-6"/></svg>';
  const ICL = '<svg viewBox="0 0 24 24" fill="none" stroke="#7A4A26" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 8c-3 2-4 5-2 8 1-2 2-3 2-4 0 1 1 2 2 4 2-3 1-6-2-8z" fill="#7A4A26" stroke="none"/></svg>';
  const SEGS2 = (v, b) => '<span class="seg">' + Array.from({ length: 20 }, (_, i) => `<i class="${i < v ? 'on' : i < v + b ? 'en' : ''}"></i>`).join('') + '</span>';
  function ligaTxt(L) { return L.i === 9 ? 'Liga Leyenda' : 'Liga ' + L.n + ' · ' + L.divN; }
  function ligaCard(t) {
    const L = t.liga; if (!L) return '';
    const pct = L.i === 9 ? 100 : Math.min(100, L.en / 300 * 100), falta = L.i === 9 ? 'La liga más alta: pelea por el ranking' : L.div > 1 ? `${L.en} de 300 hojas · faltan ${L.falta} para ${L.n} ${['', '', 'I', 'II'][L.div]}` : `${L.en} de 300 hojas · faltan ${L.falta} para ${L.sig}`;
    return `<button type="button" class="lgc" id="tzLgc" style="--lc:${L.c}"><img src="${LGI(L.i)}" alt=""><span class="tx"><span style="display:flex;justify-content:space-between;gap:6px;align-items:baseline"><b>${ligaTxt(L)}</b><span class="ver">Ver ligas ›</span></span><span class="lgbar"><i style="width:${pct}%"></i></span><small>${falta}</small>${L.racha >= 2 ? `<span class="chips"><span class="chip r">Racha de ${L.racha} · +${Math.min(L.reglas.rachaMax, L.reglas.racha * L.racha)} extra</span></span>` : ''}</span></button>
`;
  }
  function cofreT(t, m) {
    const c = t.liga.cofreT, box = document.createElement('div'); box.className = 'pap'; box.style.cssText = 'border:2px solid ' + (t.liga.ligas[c.i] || {}).c + ';display:flex;gap:12px;align-items:center';
    box.innerHTML = `<img src="${LGI(c.i)}" alt="" style="width:64px;height:64px"><div style="flex:1;display:flex;flex-direction:column;gap:6px"><b style="font:800 15px 'Bricolage Grotesque';color:#5A2E10">¡Terminó la temporada!</b><span style="font-size:13px;color:#5A3A18">Llegaste a la <b>Liga ${esc((t.liga.ligas[c.i] || {}).n || '')}</b>. Tu cofre: <b>${c.p} puntos de batalla</b>. Empieza una temporada nueva.</span><button type="button" class="cz-buy" style="margin:0">Abrir el cofre</button></div>`;
    box.querySelector('button').onclick = async () => { const r = await TZ('cofreTemporada').catch(() => null); if (r && r.ok) { vib([20, 40, 60]); toast('¡+' + r.p + ' puntos de batalla!'); T = r.estado; } pintar(); };
    const col = $('tzPrem').querySelector('.an-2 > div'); if (col) col.insertBefore(box, col.firstChild);
  }
  let ENT = null, ENTP = -1;
  async function entUI() {
    if (!T) await cargar(); const e = T.ent; ENT = { fu: e.fu, ag: e.ag, ra: e.ra, vi: e.vi }; ENTP = -1; if (e.nuevo) TZ('entVisto').catch(() => {});
    mostrar('sTzEnt'); entPinta();
  }
  const ENTD = { fu: 'Golpes, combos y armas pegan más.', ag: 'Esquivas más y bloqueas mejor.', ra: 'Atacas antes y más seguido: más combos.', vi: 'Más puntos de vida.' };
  const ENTPRE = [['Equilibrada', 'Un poco de todo', { fu: 15, ag: 10, ra: 15, vi: 10 }], ['Pega fuerte', 'Fuerza y rapidez', { fu: 25, ag: 0, ra: 20, vi: 5 }], ['Esquiva todo', 'Agilidad y rapidez', { fu: 5, ag: 25, ra: 20, vi: 0 }], ['Tanque', 'Vida y agilidad', { fu: 10, ag: 15, ra: 0, vi: 25 }]];
  function entPinta() {
    const e = T.ent, SC = { fu: '#E8573F', ag: '#4FA3E0', ra: '#F2B630', vi: '#5FAE2E' }, sum = ENT.fu + ENT.ag + ENT.ra + ENT.vi, q = e.tot - sum;
    $('tzEntB').innerHTML = `<div class="pap"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:3px"><p class="g8h">Tus ${e.tot} puntos</p><p class="g8s">Se suman a lo que ganas subiendo de nivel. Cada ${e.paso} puntos suben 1 la barra · máximo ${e.max} por atributo.</p></div><div class="entq${q ? '' : ' ok'}"><b>${q}</b><small>por repartir</small></div></div>
      ${['fu', 'ag', 'ra', 'vi'].map(k => { const b = ENT[k] / e.paso, base = T[k]; return `<div class="ents" style="--sc:${SC[k]}"><div class="t"><i></i><b>${STN[k][0]}</b><span>${base} <em>+${b}</em> = ${base + b}</span></div><div class="g8s" style="font-size:12px">${ENTD[k]}</div><div class="c"><button type="button" class="m" data-k="${k}" data-d="-1" aria-label="Quitar ${e.paso} puntos de ${STN[k][0]}" ${ENT[k] <= 0 ? 'disabled' : ''}>−</button><span class="pp">${Array.from({ length: e.max / e.paso }, (_, i) => `<i class="${i < b ? 'on' : ''}"></i>`).join('')}</span><span class="n">${ENT[k]} pts</span><button type="button" class="p" data-k="${k}" data-d="1" aria-label="Sumar ${e.paso} puntos a ${STN[k][0]}" ${ENT[k] >= e.max || q < e.paso ? 'disabled' : ''}>+</button></div></div>`; }).join('')}
      <p class="g8h" style="font-size:15px">Repartos rápidos</p><div class="entp">${ENTPRE.map((p, i) => `<button type="button" data-p="${i}" class="${ENTP === i ? 'on' : ''}"><b>${p[0]}</b><small>${p[1]}</small></button>`).join('')}</div>
      <div class="g8row"><button type="button" class="a" id="tzEntR">Reiniciar (gratis)</button><button type="button" class="b" id="tzEntG">Guardar</button></div>
      <p class="g8s" style="text-align:center;font-size:12px">Vale desde tu próxima pelea. Mientras juegas la Copa del día no se puede cambiar.</p></div>`;
    $('tzEntB').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { ENT[b.dataset.k] += (+b.dataset.d) * e.paso; ENTP = -1; vib(6); entPinta(); });
    $('tzEntB').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { ENTP = +b.dataset.p; ENT = Object.assign({}, ENTPRE[ENTP][2]); vib(10); entPinta(); });
    $('tzEntR').onclick = () => { ENT = { fu: 0, ag: 0, ra: 0, vi: 0 }; ENTP = -1; entPinta(); };
    $('tzEntG').onclick = async () => { const r = await TZ('entrenar', ENT).catch(() => null);
      if (r && r.ok) { T = r.estado; vib(30); toast(q ? '¡Guardado! Te quedan ' + q + ' puntos por repartir' : '¡Entrenamiento guardado!'); mostrar('sTorneo'); pintar(); }
      else toast(r && r.no === 'copa' ? 'Termina la Copa del día para cambiarlo' : 'No se pudo guardar'); };
  }
  async function ligasUI() {
    if (!T) await cargar(); const L = T.liga, R = L.reglas; mostrar('sTzLiga');
    $('tzLigaB').innerHTML = `<div class="tmp"><div class="r"><b>Temporada de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][new Date().getMonth()]}</b><em>${L.dias === 1 ? 'termina hoy' : 'quedan ' + L.dias + ' días'}</em></div><p>El día 1 empieza otra: bajas 2 ligas y te llega el Cofre de temporada según la mejor liga que alcanzaste.</p><div class="cf"><img src="${LGI(L.best)}" alt=""><span>Tu mejor liga: <b style="color:#FFE38A">${esc(L.bestN)}</b> · cofre de ${L.ligas[L.best].cofre} puntos de batalla</span></div></div>
      <div class="pap"><p class="g8h">Cómo se juega</p><div class="rgl"><i class="g">+${R.gana}</i><span>hojas por victoria, <b>+${R.racha} más</b> por cada victoria seguida (hasta +${R.rachaMax}).</span><i class="p">−${R.pierde}</i><span>por derrota. En ${L.ligas.slice(0, R.sinPerder).map(x => x.n).join(', ').replace(/, ([^,]*)$/, ' y $1')} <b>no pierdes</b> nada.</span><i>III</i><span>Cada liga tiene 3 divisiones de ${R.div} hojas: III, II y I.</span><i>✓</i><span>Una liga que alcanzaste no se pierde en toda la temporada.</span><i>⚔</i><span>Suman los combates con experiencia del día.</span></div></div>
      <div class="lgl">${L.ligas.map((x, i) => ({ x, i })).reverse().map(({ x, i }) => `<div class="lgi ${i === L.i ? 'yo' : i > L.i ? 'no' : ''}" style="--lc:${x.c}"><img src="${LGI(i)}" alt="" loading="lazy"><span class="tx"><b>Liga ${esc(x.n)}</b><small>${i === 9 ? 'desde ' + x.min + ' hojas · ranking de las mejores' : 'desde ' + x.min + ' hojas'} · cofre ${x.cofre}</small></span><span class="e ${i < L.i ? 'ok' : ''}">${i === L.i ? 'Estás aquí' + (L.divN ? ' · ' + L.divN : '') : i < L.i ? 'Alcanzada' : 'Por subir'}</span></div>`).join('')}</div>`;
  }
  let POS = 'global', POSC = '';
  /* g81 · cosméticos: color del marco y nombre del título (vienen en el estado de la Copa) */
  const cosDe = (g, k) => (k && T && T.cos && T.cos.cat[g] || []).find(x => x.k === k) || null;
  const IPF = (g, k) => '../img/perfil/' + g + '_' + k + '.webp?v=g106';   /* g93 · marcos, portadas y estandartes pintados */
  const decoDe = x => { if (!x) { const c = (T && T.cos) || {}; return { m: c.m || '', p: c.p || '', e: c.e || '', t: c.t || '', i: c.i || '' }; } const f = x.f || {}; return { m: f.cm || x.cm || '', p: f.cpo || '', e: f.ces || '', t: f.ct || x.ct || '', i: f.ci || x.ci || '' }; };
  /* g101 · retrato de la luciérnaga de BATALLA (la de la Copa, no la de estudio) y el ícono de perfil comprado */
  /* g110 · los retratos que respiran solo se dibujan si se ven (antes seguían a 30 cuadros por segundo en pantallas escondidas) */
  function verVis(c) { const v = { on: true }; try { const io = new IntersectionObserver(es => { v.on = es[es.length - 1].isIntersecting; }); io.observe(c); } catch (e) {} return v; }
  function porBat(px, flip, ty) {   /* g103 · ty: el tipo (cada tipo, su campeón) */ const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = c.height = Math.round(px * d); c.style.width = c.style.height = px + 'px'; c.className = 'pbat';
    const pinta = n => { if (window.CAMP) { if (!CAMP.ok(ty)) { const g0 = c.getContext('2d'); g0.setTransform(d, 0, 0, d, 0, 0); g0.clearRect(0, 0, px, px); CAMP.retrato(g0, ty, px, !!flip, null); if (n < 900 && (n < 20 || c.isConnected)) setTimeout(() => pinta(n + 1), 150); return; }   /* g108 · nunca cae a otro insecto: muestra el retrato liviano y espera la lámina */ const g = c.getContext('2d'), vivo = px >= 90 && !matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(); let ult = 0;
        const dib = now => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, px, px); CAMP.retrato(g, ty, px, !!flip, vivo ? (now - t0) / 1000 + 1.4 : null); }; dib(t0);
        if (vivo) { const vis = verVis(c); const bucle = now => { if (!c.isConnected && now - t0 > 3000) return; if (!vis.on) { setTimeout(() => requestAnimationFrame(bucle), 400); return; } if (now - ult > 33 && c.isConnected) { ult = now; dib(now); } requestAnimationFrame(bucle); }; requestAnimationFrame(bucle); } return; }
      if (typeof PELEA === 'undefined' || !PELEA || !PELEA.im('c_quieta0')) { if (n < 60) setTimeout(() => pinta(n + 1), 160); return; } const g = c.getContext('2d'), vivo = px >= 90 && window.PORTADA && PORTADA.luci && !matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
      const dib = now => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, px, px); if (window.PORTADA && PORTADA.luci) PORTADA.luci(g, px * .5, px * .97, px * .86, ((now || t0) - t0) / 1000 + 1.4, !!flip); else PELEA.pies(g, 'c_quieta0', px * .5, px * .97, px * .86, { flip: !!flip }); };
      dib(); if (vivo) { let ult = 0; const vis = verVis(c); const bucle = now => { if (!c.isConnected && now - t0 > 3000) return; if (!vis.on) { setTimeout(() => requestAnimationFrame(bucle), 400); return; } if (now - ult > 33 && c.isConnected) { ult = now; dib(now); } requestAnimationFrame(bucle); }; requestAnimationFrame(bucle); } };   /* g101 · en la tarjeta y el perfil respira despacio */
    pinta(0); return c; }
  const icoOk = k => !!(k && /^[a-z]{2,12}$/.test(k) && T && T.cos && T.cos.cat && T.cos.cat.i && T.cos.cat.i.some(x => x.k === k));
  const icoUrl = k => icoOk(k) ? IPF('i', k) : '';
  const cosTit = k => { const x = cosDe('t', k); return x ? x.n : ''; };
  const cosCol = (g, k) => { const x = cosDe(g, k); return x ? x.c : ''; };
  /* g111 · el aura puesta se ve detrás del luchador (Luchador, perfil y pelea) */
  const auraYo = () => (T && T.cos && T.cos.a) ? cosCol('a', T.cos.a) : '';
  function auraEn(el, c) { if (!el) return; el.classList.toggle('au-on', !!c); if (c) el.style.setProperty('--au', c); else el.style.removeProperty('--au'); }
  /* ===== g114 · RANKINGS con PODIO: global (hojas), copas (torneos ganados), victorias, rachas y top 15 por clase. «Mi liga» sigue como antes ===== */
  const RKT = { global: ['Ranking global', 'Los luchadores con más hojas de la temporada', 'hojas'], copas: ['Más copas', 'Cada copa es un torneo del día ganado', 'copa'], vic: ['Más victorias', 'Peleas ganadas en total', 'espadas'], rachas: ['Mayores rachas', 'La mayor cantidad de victorias seguidas', 'racha'], clase: ['Top 15 por clase', 'Los mejores de cada clase, por hojas', 'corona'] };
  const rkVal = (q, x) => q === 'copas' ? `${uii('copa', 22)}<b>${x.cp | 0}</b>` : q === 'vic' ? `${uii('espadas', 22)}<b>${x.w | 0}</b>` : q === 'rachas' ? `${uii('racha', 22)}<b>${x.rm | 0}</b><small>seguidas</small>` : `<img src="${LGI(x.liga.i)}" alt="" style="width:24px;height:24px"><b>${x.h | 0}</b><small>hojas</small>`;
  /* g115 · CORONAS premium dibujadas en vector (nítidas en cualquier pantalla): oro con rubí y fuego, plata con zafiro, bronce con esmeralda */
  const CORM = { oro: ['#FFF8CF', '#FFD54A', '#D08C12', '#6E3F04', '#FF4D6D', '#8E0B2C', '#7A0E22'], plata: ['#FFFFFF', '#E3EAF2', '#9CA9BA', '#4C5768', '#6CC6FF', '#0B3C8A', '#16306E'], bronce: ['#FFE6C8', '#E8A866', '#A9642A', '#4E2A0E', '#5BE89A', '#0B6B35', '#1E4A2A'] };
  let CRN = 0;
  function corona(k) {
    if (k === 'oro' || k === 'plata' || k === 'bronce') return `<img class="kcor kcor-${k}" src="../img/kit/corona_${k}.webp?v=g126" alt="" draggable="false">`;   /* g126 · coronas pintadas del kit */
    const c = CORM[k], id = 'cr' + k + (++CRN);   /* g116 · ids únicos: si se repiten, el degradado sale de una copia escondida y la corona se ve transparente */
    const perla = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}o)" stroke="${c[3]}" stroke-width="1"/><circle cx="${x - r * .35}" cy="${y - r * .38}" r="${r * .3}" fill="#fff" opacity=".9"/>`;
    const gema = (x, y, w, h) => `<path d="M${x} ${y - h}L${x + w} ${y}L${x} ${y + h}L${x - w} ${y}Z" fill="url(#${id}g)" stroke="${c[3]}" stroke-width="1"/><path d="M${x} ${y - h}L${x + w} ${y}L${x} ${y}Z" fill="#000" opacity=".18"/><path d="M${x} ${y + h}L${x - w} ${y}L${x} ${y}Z" fill="#000" opacity=".12"/><path d="M${x} ${y - h}L${x + w * .42} ${y - h * .18}L${x - w * .22} ${y - h * .18}Z" fill="#fff" opacity=".85"/><circle cx="${x - w * .3}" cy="${y - h * .3}" r="${Math.max(.8, w * .1)}" fill="#fff"/>`;
    /* cada punta con bisel: mitad izquierda iluminada, mitad derecha en sombra */
    const punta = (x0, x1, xt, yt, yb) => `<path d="M${x0} ${yb}L${xt} ${yt}L${(x0 + x1) / 2} ${yb}Z" fill="url(#${id}m)"/><path d="M${(x0 + x1) / 2} ${yb}L${xt} ${yt}L${x1} ${yb}Z" fill="url(#${id}d)"/><path d="M${x0} ${yb}L${xt} ${yt}L${x1} ${yb}" fill="none" stroke="${c[3]}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x0 + 2} ${yb - 2}L${xt} ${yt + 4}" stroke="#fff" stroke-width="1.1" opacity=".6"/>`;
    return `<svg viewBox="0 0 120 100" aria-hidden="true"><defs>
      <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".4" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
      <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[1]}"/><stop offset=".55" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".22" stop-color="${c[1]}"/><stop offset=".6" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
      <radialGradient id="${id}v" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="${c[6]}"/><stop offset="1" stop-color="#12060A"/></radialGradient>
      <radialGradient id="${id}o" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c[0]}"/><stop offset=".75" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${c[4]}"/><stop offset=".7" stop-color="${c[5]}"/><stop offset="1" stop-color="#05030A"/></linearGradient></defs>
      <path d="M18 72Q60 34 102 72Z" fill="url(#${id}v)"/>
      <path d="M18 72Q60 38 102 72" fill="none" stroke="#fff" stroke-width="1" opacity=".15"/>
      ${punta(14, 40, 9, 30, 72)}${punta(80, 106, 111, 30, 72)}${punta(30, 60, 45, 15, 72)}${punta(60, 90, 75, 15, 72)}${punta(42, 78, 60, 4, 72)}
      ${perla(9, 27, 4.8)}${perla(111, 27, 4.8)}${perla(45, 12, 4.8)}${perla(75, 12, 4.8)}${perla(60, 4, 6)}
      ${gema(60, 38, 5, 8)}${gema(45, 46, 3.2, 5)}${gema(75, 46, 3.2, 5)}
      <rect x="10" y="66" width="100" height="24" rx="7" fill="url(#${id}b)" stroke="${c[3]}" stroke-width="1.8"/>
      <rect x="10" y="66" width="100" height="24" rx="7" fill="url(#${id}h)"/>
      <path d="M15 70.5H105" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
      <path d="M14 85.5H106" stroke="${c[3]}" stroke-width="1.2" opacity=".55"/>
      <path d="M22 78q6-5 12 0t12 0M74 78q6-5 12 0t12 0" fill="none" stroke="${c[3]}" stroke-width="1" opacity=".45"/>
      ${gema(60, 78, 9.5, 9)}${gema(36, 78, 5.5, 6)}${gema(84, 78, 5.5, 6)}
      ${perla(18, 78, 2.6)}${perla(102, 78, 2.6)}</svg>`;
  }
  window.TZCOR = k => corona(k);   /* g116 · la usa también la pantalla final */
  /* g115 · PODIO: fondo épico (ciudadela de GPT), corona arriba, el luchador grande parado sobre su placa y pedestal de metal. Limpio y proporcionado */
  function podio(L, q) {
    const P = [L[1], L[0], L[2]].filter(Boolean), M = ['', 'oro', 'plata', 'bronce'], chico = innerWidth < 640;
    return `<div class="rk-pod">${P.map(x => { const D = decoDe(x.yo ? null : x), ty = TIPOS[x.ty] ? x.ty : '', tit = cosTit(D.t), m = M[x.pos];
      return `<button type="button" class="rkp rkp${x.pos} ${m}" data-rp="${x.pos - 1}" style="--yc:${ty ? TIPOS[ty].c : '#5AD594'}" aria-label="Puesto ${x.pos}: ${esc(x.yo ? nombreYo() : x.ln)}">
        <span class="rkp-cr">${x.pos === 1 ? '<i class="rkf f1"></i><i class="rkf f2"></i><i class="rkf f3"></i>' : ''}${corona(m)}<i class="rkp-st"></i></span>
        <span class="rkp-ln" data-pty="${ty}" data-pz="${x.pos === 1 ? (chico ? 112 : 158) : (chico ? 88 : 122)}"></span>
        <span class="rkp-pl"><b>${esc(x.yo ? nombreYo() : x.ln)}</b>${tit ? `<i>${esc(tit)}</i>` : ''}<small>${ty ? esc(CAMP.nombre(ty)) + ' · ' : ''}Nv ${x.lv}${x.yo ? ' · tú' : x.bot ? ' · práctica' : ''}</small><span class="rkp-v">${rkVal(q, x)}</span></span>
        <span class="rkp-b"><em>${x.pos}</em></span></button>`; }).join('')}</div>`;
  }
  async function posUI(que) {
    if (!T) await cargar(); POS = que || POS; if (POS === 'ley') POS = 'global'; mostrar('sTzPos'); barra(T);
    if (POS !== 'liga') { $('tzPosL').innerHTML = ligaCard(T); if ($('tzLgc')) $('tzLgc').onclick = () => ligasUI(); $('tzPosT').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.t === POS); b.onclick = () => { vib(6); posUI(b.dataset.t); }; });
      const B = $('tzPosB'); B.innerHTML = '<div class="pap"><p class="g8s">Cargando el ranking…</p></div>'; const r = await TZ('rankings').catch(() => null);
      if (!r) { B.innerHTML = '<div class="pap"><p class="g8s">No se pudo cargar el ranking. Prueba en un rato.</p></div>'; return; }
      const TYS = ['agil', 'fuerte', 'maga', 'domadora', 'guardiana', 'sanadora']; if (POS === 'clase' && !TYS.includes(POSC)) POSC = TIPOS[T.ty] ? T.ty : 'agil';
      const D0 = POS === 'clase' ? r.clase[POSC] : r[POS], L = D0.rows, K = RKT[POS];
      const fila = x => { const ty = TIPOS[x.ty] ? x.ty : '', D = decoDe(x.yo ? null : x); return `<button type="button" class="rk${x.yo ? ' yo' : ''}${D.p ? ' con' : ''}" style="--lc:${x.liga.c};--yc:${ty ? TIPOS[ty].c : '#5AD594'};${fondoP(D.p)}" data-rp="${x.pos - 1}" title="Ver perfil"><span class="rk-p">${x.pos}</span>${avat(D, ty, x.lv, 48)}<span class="rk-x"><b>${esc(x.yo ? nombreYo() + ' (tú)' : x.ln)}</b>${cosTit(D.t) ? '<i>' + esc(cosTit(D.t)) + '</i>' : ''}<small>${ty ? esc(CAMP.nombre(ty)) + ' · ' : ''}Nivel ${x.lv}${x.bot ? ' · práctica' : ''}</small></span><span class="rk-h">${rkVal(POS, x)}</span></button>`; };
      const yoEn = L.some(x => x.yo), yoTxt = D0.yoPos ? (yoEn ? 'Estás en el puesto #' + D0.yoPos : 'Tu puesto: #' + D0.yoPos + ' · ¡sube para entrar al top!') : POS === 'clase' && POSC !== T.ty ? 'Esta no es tu clase' : '';
      B.innerHTML = `<div class="pap rk-box"><div class="rk-hd">${uii(K[2], 40)}<span><b>${K[0]}</b><small>${K[1]}</small></span>${yoTxt ? `<em>${yoTxt}</em>` : ''}</div>
        ${POS === 'clase' ? `<div class="rk-cl">${TYS.map(k => `<button type="button" data-cl="${k}" class="${k === POSC ? 'on' : ''}" style="--tc:${TIPOS[k].c}">${emblema(k, 26)}<span>${esc(CAMP.nombre(k))}</span></button>`).join('')}</div>` : ''}
        ${L.length ? podio(L, POS) + `<div class="rk-l">${L.slice(3).map(fila).join('')}</div>` : '<p class="g8s">Todavía no hay nadie aquí. ¡Puedes ser la primera persona!</p>'}
        <p class="g8s rk-pie">${r.reales ? 'Se actualiza cada 30 minutos.' : ''} Los de «práctica» son luchadores del bosque para que el ranking nunca esté vacío.</p></div>`;
      B.querySelectorAll('[data-rp]').forEach(el => el.onclick = () => { const x = L[+el.dataset.rp]; if (!x) return; if (x.yo) perfilUI(null); else perfilUI(Object.assign({}, x, { f: Object.assign({ lv: x.lv, ty: x.ty }, x.f || {}) })); });
      B.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { POSC = b.dataset.cl; vib(6); posUI('clase'); });
      B.querySelectorAll('.rkp-ln').forEach(el => { try { el.appendChild(porBat(+el.dataset.pz, false, el.dataset.pty)); } catch (e) {} });
      return; }
    $('tzPosL').innerHTML = ligaCard(T); if ($('tzLgc')) $('tzLgc').onclick = () => ligasUI();
    $('tzPosT').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.t === POS); b.onclick = () => { vib(6); posUI(b.dataset.t); }; });
    const B = $('tzPosB'); B.innerHTML = '<div class="pap"><p class="g8s">Buscando rivales…</p></div>';
    const r = await TZ('tabla', POS).catch(() => null); if (!r) { B.innerHTML = '<div class="pap"><p class="g8s">No se pudo cargar la tabla. Prueba en un rato.</p></div>'; return; }
    const L = r.liga, yoN = nombreYo();
    B.innerHTML = `<div class="pap" style="gap:6px"><div style="display:flex;align-items:center;gap:10px;padding:0 2px 4px"><img src="${LGI(L.i)}" alt="" style="width:44px;height:44px"><div style="flex:1"><p class="g8h" style="font-size:16px">${POS === 'ley' ? 'Los mejores de la temporada' : POS === 'copas' ? 'Más copas · Liga ' + esc(L.n) : 'Liga ' + esc(L.n)}</p><p class="g8s" style="font-size:12px">${r.yoPos ? 'Vas #' + r.yoPos + ' de ' + r.total : POS === 'ley' ? 'Llega a Leyenda para aparecer aquí' : ''}</p></div></div>
      ${r.rows.map(x => { const ty = TIPOS[x.ty] ? x.ty : '', D = decoDe(x.yo ? null : x); return `<button type="button" class="rk${x.yo ? ' yo' : ''}${D.p ? ' con' : ''}" style="--lc:${L.c};--yc:${ty ? TIPOS[ty].c : '#5AD594'};${fondoP(D.p)}" data-ri="${x.pos - 1}" title="Ver perfil"><span class="rk-p${x.pos <= 3 ? ' p' + x.pos : ''}">${x.pos}</span>${avat(D, ty, x.lv, 48)}<span class="rk-x"><b>${esc(x.yo ? yoN + ' (tú)' : x.ln)}</b>${cosTit(D.t) ? '<i>' + esc(cosTit(D.t)) + '</i>' : ''}<small>${ty ? esc(CAMP.nombre(ty)) + ' · ' + esc(CAMP.rol(ty)) : ''}</small></span><span class="rk-h">${POS === 'copas' ? uii('copa', 22) + '<b>' + (x.cp | 0) + '</b>' : '<b>' + x.h + '</b><small>hojas</small>'}</span></button>`; }).join('')}
      <p class="g8s" style="font-size:11.5px;text-align:center;margin-top:4px">${r.ok ? 'Las de «práctica» son luciérnagas del bosque para que la liga nunca esté vacía.' : 'Por ahora ves luciérnagas de práctica: las de otras personas aparecen cuando entran a la liga de las Arenas.'}</p></div>`;
    B.querySelectorAll('[data-ri]').forEach(el => el.onclick = () => { const x = r.rows[+el.dataset.ri]; if (!x) return; if (x.yo) perfilUI(null); else perfilUI(Object.assign({}, x, { f: Object.assign({ lv: x.lv, ty: x.ty }, x.f || {}) })); });   /* g92 · perfil desde el ranking */
  }
  async function cuadroUI() {   /* g81 · cuadro estilo El Bruto: retratos, líneas, quién te eliminó y quién sigue */
    if (!T) await cargar(); mostrar('sTzCdr'); const B = $('tzCdrB'); B.innerHTML = '<div class="pap"><p class="g8s">Armando el cuadro…</p></div>';
    let c = await TZ('copa', false).catch(() => null); if (c && (!c.riv || c.riv.length < 7) && !c.out && !c.gano) c = await TZ('copa', true).catch(() => null);   /* g87 · inscripción automática (es gratis) */
    if (!c || !c.riv || c.riv.length < 7) { B.innerHTML = '<div class="pap"><p class="g8s">Entra a la Copa del día para ver el cuadro.</p></div>'; return; }
    const L = await TZ('porKey', c.riv).catch(() => []), yo = nombreYo(), r = c.r, out = !!c.out, gano = !!c.gano;
    const dS = new Date().toDateString(), vence = (i, j) => { try { const a = L[i], b = L[j]; if (!a || !b) return i; return (x => (x.ganaT || x.gana) === 'A')(simular(a, b, hs(c.riv[i] + c.riv[j] + dS))) ? i : j; } catch (e) { return i; } };
    const nm = id => id === 'yo' ? yo : (L[id] && L[id].ln) || '—', lv = id => id === 'yo' ? T.lv : (L[id] && L[id].f && L[id].f.lv) || '';
    const fin = gano || out ? 3 : r;   /* rondas ya resueltas en el cuadro (si te eliminan, el resto del torneo se juega igual) */
    const w4 = vence(5, 6), qf1 = out && r === 0 ? 0 : 'yo', sf1 = qf1 === 'yo' ? (out && r === 1 ? 1 : 'yo') : vence(0, 1), fw = sf1 === 'yo' ? (gano ? 'yo' : 2) : vence(sf1, 2);
    const C = [['yo', 0, 1, 3, 2, 4, 5, 6], fin >= 1 ? [qf1, 1, 2, w4] : [null, null, null, null], fin >= 2 ? [sf1, 2] : [null, null], fin >= 3 ? [fw] : [null]];
    const pierde = (k, i) => fin > k && C[k][i] !== null && C[k + 1][i >> 1] !== C[k][i];
    const RN = ['Cuartos', 'Semifinal', 'Final', 'Campeona'], RL = ['los cuartos', 'la semifinal', 'la final'], riv = [0, 1, 2][Math.min(2, r)];
    const slot = (k, i) => { const id = C[k][i]; if (id === null) return `<div class="bk-s vac"><span class="bk-p"></span><span class="bk-n">¿?</span></div>`;
      const l = pierde(k, i), w = k === 3 || (fin > k && !l), y = id === 'yo';
      return `<div class="bk-s${l ? ' l' : ''}${w ? ' w' : ''}${y ? ' yo' : ''}" data-id="${id}"><span class="bk-p" data-p="${id}"></span><span class="bk-n"><b>${esc(nm(id))}</b><small>${y ? 'tú · ' : ''}Nv ${lv(id)}</small></span>${l ? '<i class="bk-x">✕</i>' : ''}</div>`; };
    const baner = gano ? `<div class="bk-ban ok"><span class="bk-p g" data-p="yo"></span><div><b>¡Ganaste la Copa del Tocón!</b><small>+1 copa · cofre épico · 30 puntos de batalla</small></div></div>`
      : out ? `<div class="bk-ban x"><span class="bk-p g" data-p="${riv}"></span><div><b>Te eliminó ${esc(nm(riv))}</b><small>en ${RL[r]}${r >= 1 ? ' · te llevas un cofre ' + (r >= 2 ? 'raro' : 'común') : ''} · la copa se la llevó <b>${esc(nm(fw))}</b></small></div></div>`
      : `<div class="bk-ban go"><span class="bk-p g" data-p="${riv}"></span><div><b>${c.on ? 'Te toca pelear ' + RL[r] : 'La copa de hoy te espera'}</b><small>${c.on ? 'contra ' + esc(nm(riv)) + ' · ' : ''}siguen en carrera: ${C[Math.min(fin, 3)].filter(x => x !== null).map(x => esc(nm(x))).join(', ')}</small></div></div>`;
    /* g87 · como en El Bruto: escalones (cuartos → semifinal → final), tarjetas VS, podio con copas e historial */
    const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], hoyD = new Date();
    const ESC = [['Escalón 1', 'Cuartos de final', '§comun', 'llegar a semifinal: cofre común'], ['Escalón 2', 'Semifinal', '§raro', 'llegar a la final: cofre raro'], ['Escalón 3', 'Gran final', '§epico', 'campeona: copa + cofre épico + 30 puntos']];
    const ficha = (id, k, i) => { if (id === null) return `<div class="vs-f vac"><span class="bk-p"></span><b>¿?</b></div>`; const l = pierde(k, i), w = fin > k && !l, y = id === 'yo';
      return `<div class="vs-f${l ? ' l' : ''}${w ? ' w' : ''}${y ? ' yo' : ''}"><span class="bk-p" data-p="${id}"></span><b>${esc(nm(id))}</b><small>Nv ${lv(id)}</small>${l ? '<i class="vs-x">✕</i>' : ''}${w && k === 2 ? '<i class="vs-cp">🏆</i>' : ''}</div>`; };
    const ronda = k => { const col = C[k], n = col.length / 2, actual = !gano && !out && r === k;
      return `<section class="eb-r${actual ? ' act' : ''}${fin > k ? ' hecha' : ''}" style="--esc:${k}"><header><span class="eb-n">${ESC[k][0]}</span><b>${ESC[k][1]}</b><img src="${COFI(ESC[k][2].slice(1), 1)}" alt="" title="${ESC[k][3]}">${actual ? '<em>¡Te toca!</em>' : fin > k ? '<em class="ok">Jugada</em>' : '<em class="pr">Por jugar</em>'}</header>
        <div class="eb-vs${k === 2 ? ' fin' : ''}">${Array.from({ length: n }, (_, i) => `<div class="vs">${ficha(col[2 * i], k, 2 * i)}<span class="vs-t">VS</span>${ficha(col[2 * i + 1], k, 2 * i + 1)}</div>`).join('')}</div></section>`; };
    const sub = fin >= 3 ? (C[2][0] === fw ? C[2][1] : C[2][0]) : null, ter = fin >= 2 ? C[1].filter((x, i) => C[2][i >> 1] !== x) : [];
    const podio = fin >= 3 ? `<div class="eb-pod"><div class="pd p2"><span class="bk-p g" data-p="${sub}"></span><b>${esc(nm(sub))}</b><i>2</i></div><div class="pd p1"><span class="pd-cp">🏆</span><span class="bk-p g" data-p="${fw}"></span><b>${esc(nm(fw))}</b><i>1</i></div><div class="pd p3"><div class="pd-2">${ter.map(x => `<span class="bk-p" data-p="${x}"></span>`).join('')}</div><b>${ter.map(x => esc(nm(x))).join(' · ')}</b><i>3</i></div></div>`
      : `<div class="eb-pod vacio"><span class="pd-cp g">🏆</span><b>¿Quién sube al escalón más alto hoy?</b></div>`;
    /* g88 · el árbol de El Bruto: dos mitades que se juntan en el centro, cada cruce es una tarjeta «A VS B», la campeona en su pedestal */
    const cab = (id, k, i) => { if (id === null) return `<span class="ab-q"><span class="ab-h vac">?</span><small>¿?</small></span>`; const l = pierde(k, i); return `<button type="button" class="ab-q${l ? ' l' : ''}" data-pf="${id}" title="Ver el perfil de ${esc(nm(id))}"><span class="ab-h${l ? ' l' : ''}${id === 'yo' ? ' yo' : ''}"><span class="bk-p" data-p="${id}"></span>${l ? '<i>✕</i>' : ''}</span><small>${esc(id === 'yo' ? 'Tú' : nm(id))}</small><em>Nv ${lv(id)}</em></button>`; };
    const cruce = (k, i, big) => `<div class="ab-m${big ? ' big' : ''}${!gano && !out && r === k && (C[k][2 * i] === 'yo' || C[k][2 * i + 1] === 'yo') ? ' act' : ''}" data-m="${k}-${i}">${cab(C[k][2 * i], k, 2 * i)}${fin > k && C[k][2 * i] !== null && C[k][2 * i + 1] !== null ? `<button type="button" class="ab-ver" data-ver="${k}-${i}" aria-label="Mirar la pelea" title="Mirar la pelea"><i></i></button>` : `<b class="ab-vs"><img src="${UI('vs')}" alt=""><span>VS</span></b>`}${cab(C[k][2 * i + 1], k, 2 * i + 1)}</div>`;   /* el medallón ocupa el lugar del VS cuando la pelea ya se jugó: no tapa nombres */   /* g134 · mirar cualquier pelea del torneo */
    const arbol = () => `<div class="ab" id="tzAb"><p class="ab-t">${gano ? '¡El torneo terminó! Felicitaciones a <b>' + esc(yo) + '</b>, que se lleva la copa.' : fin >= 3 ? 'El torneo terminó. Felicitaciones a <b>' + esc(nm(fw)) + '</b>, campeona del día.' : 'Cuartos · Semifinal · <b>Gran final</b> · ¡la campeona sube al pedestal!'}</p>
      <svg class="ab-l" aria-hidden="true"></svg>
      <div class="ab-g">
        <div class="ab-c">${cruce(0, 0)}${cruce(0, 1)}</div>
        <div class="ab-c">${cruce(1, 0)}</div>
        <div class="ab-c ab-cen">${cruce(2, 0, 1)}<div class="ab-camp">${fin >= 3 ? `<span class="ab-cp">${uii('copa', 40)}</span><button type="button" class="ab-q cp" data-pf="${fw}"><span class="bk-p g" data-p="${fw}"></span><b>${esc(nm(fw))}</b></button>` : `<span class="ab-cp g">${uii('copa', 48)}</span><b>¿Campeona?</b>`}<img class="ab-pedi" src="${UI('pedestal')}" alt=""></div></div>
        <div class="ab-c">${cruce(1, 1)}</div>
        <div class="ab-c">${cruce(0, 2)}${cruce(0, 3)}</div>
      </div>
      <p class="ab-tip ab-hint">Toca a una luchadora para ver su perfil${fin > 0 ? '<span class="ab-sep"></span><span class="ab-h2"><span class="ab-ver mini" aria-hidden="true"><i></i></span>Toca el medallón para mirar esa pelea</span>' : ''}</p>
      <div class="ab-rn"><span>Cuartos</span><span>Semifinal</span><span>Final</span><span>Semifinal</span><span>Cuartos</span></div></div>
      <div class="bk-pr"><span><img src="${COFI('comun', 1)}" alt="">Semifinal: cofre común</span><span><img src="${COFI('raro', 1)}" alt="">Final: cofre raro</span><span><img src="${COFI('epico', 1)}" alt="">Campeona: copa, cofre épico y 30 puntos</span></div>`;
    const hist = []; for (let k = 0; k < Math.min(3, fin); k++) { const rv = [0, 1, 2][k]; if (C[k].indexOf('yo') < 0) break; if (pierde(k, C[k].indexOf('yo'))) hist.push(`<li class="m">💥 ${esc(yo)} fue aplastada por <b>${esc(nm(rv))}</b> · ${ESC[k][1].toLowerCase()}</li>`); else hist.push(`<li class="b">✌️ ${esc(yo)} sobrevivió a <b>${esc(nm(rv))}</b> · ${ESC[k][1].toLowerCase()}</li>`); }
    if (gano) hist.push(`<li class="c">🏆 ¡${esc(yo)} ganó la Copa del Tocón! +1 copa</li>`);
    B.innerHTML = `<div class="eb"><div class="eb-top"><span>Torneo del ${hoyD.getDate()} de ${MES[hoyD.getMonth()]}</span><button type="button" class="eb-rk" id="tzCdrRk">${uii('copa', 22)} ${T.copas | 0} copa${(T.copas | 0) === 1 ? '' : 's'} · Ranking de copas</button></div>
      ${baner}${arbol()}
      ${hist.length ? `<ul class="eb-h">${hist.join('')}</ul>` : ''}
      ${!gano && !out ? `<button type="button" class="tzgo" id="tzCdrGo">${c.on ? 'Pelear ' + RL[r] : 'Entrar a la copa'}</button>` : '<p class="eb-m">Mañana hay otra copa. ¡Cada copa ganada te sube en el ranking!</p>'}</div>`;
    if ($('tzCdrRk')) $('tzCdrRk').onclick = () => posUI('copas');
    B.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => perfilUI(b.dataset.pf === 'yo' ? null : L[+b.dataset.pf]));
    B.querySelectorAll('[data-ver]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const [k, i] = b.dataset.ver.split('-').map(Number), a = C[k][2 * i], d = C[k][2 * i + 1], win = C[k + 1] ? C[k + 1][i] : null;   /* g134 · mirar una pelea de la Copa */
      if (a === 'yo' || d === 'yo') { const otro = nm(a === 'yo' ? d : a), mio = REPS().find(x => x.copa && x.riv && x.riv.ln === otro && new Date(x.t).toDateString() === dS); if (mio) repetir(mio); else toast('Tu pelea contra ' + otro + ' ya no está guardada'); return; }
      if (!L[a] || !L[d]) { toast('No se puede ver esta pelea'); return; } const base = c.riv[a] + c.riv[d] + dS; let sd = hs(base);
      for (let n = 0; n < 40; n++) { const s0 = hs(base + (n ? ':' + n : '')); let w; try { const r0 = simular(L[a], L[d], s0); w = (r0.ganaT || r0.gana) === 'A' ? a : d; } catch (e) { break; } if (win === null || w === win) { sd = s0; break; } }
      pelear(L[d], false, { t: Date.now(), sd, esc: Object.keys(ESC)[sd % 6], yo: L[a], riv: L[d], copa: 1, esp: 1, ronda: ['Cuartos', 'Semifinal', 'Final'][k] }); });
    const lineasAb = () => { const ab = $('tzAb'); if (!ab) return; const sv = ab.querySelector('.ab-l'), R0 = ab.getBoundingClientRect(); sv.setAttribute('width', R0.width); sv.setAttribute('height', R0.height); let h = '';
      const M = id => { const e = ab.querySelector(`[data-m="${id}"]`); return e && e.getBoundingClientRect(); }, ln = (a, b, izq, on) => { if (!a || !b) return; const x1 = (izq ? a.right : a.left) - R0.left, y1 = a.top + a.height / 2 - R0.top, x2 = (izq ? b.left : b.right) - R0.left, y2 = b.top + b.height / 2 - R0.top, xm = (x1 + x2) / 2; h += `<path d="M${x1} ${y1}H${xm}V${y2}H${x2}" class="${on ? 'on' : ''}"/>`; };
      const ok = (k, i) => fin > k && C[k + 1][i] !== null;
      ln(M('0-0'), M('1-0'), 1, ok(0, 0)); ln(M('0-1'), M('1-0'), 1, ok(0, 1)); ln(M('1-0'), M('2-0'), 1, ok(1, 0)); ln(M('0-2'), M('1-1'), 0, ok(0, 2)); ln(M('0-3'), M('1-1'), 0, ok(0, 3)); ln(M('1-1'), M('2-0'), 0, ok(1, 1)); sv.innerHTML = h; };
    requestAnimationFrame(lineasAb); setTimeout(lineasAb, 450); window.addEventListener('resize', lineasAb, { once: true });
    if ($('tzCdrGo')) $('tzCdrGo').onclick = () => copa();
    /* retratos */
    B.querySelectorAll('[data-p]').forEach(sp => { const id = sp.dataset.p, z = sp.classList.contains('g') ? 52 : 36;
      const ic = id === 'yo' ? icoUrl(T.cos && T.cos.i) : (L[+id] ? icoUrl(decoDe(L[+id]).i) : '');   /* g101 · su ícono de perfil, o la luciérnaga de batalla */
      if (id === 'yo' && T.cos && T.cos.m) { sp.classList.add('mc'); sp.style.setProperty('--mc', cosCol('m', T.cos.m)); }
      if (ic) { const im = new Image(); im.src = ic; im.alt = ''; im.className = 'ipf-c'; im.style.cssText = `width:${z}px;height:${z}px`; sp.appendChild(im); return; }
      if (id === 'yo' || L[+id]) { sp.appendChild(porBat(z, id !== 'yo', id === 'yo' ? T.ty : (L[+id].f || {}).ty)); return; }
      const x = L[+id]; if (!x) return; const key = 't:' + x.key; if (HAYLU()) { sp.appendChild(dzMini(dzL(x.f && x.f.dz, x.key), z, true)); return; }
      if (FF[key] && FF[key]._av === x.av) sp.appendChild(retrato(key, z, z)); else registrar(key, x.av).then(() => { if (FF[key]) { FF[key]._av = x.av; sp.appendChild(retrato(key, z, z)); } }).catch(() => {}); });

  }
  /* g94 · PERFIL PREMIUM: portada + marco + estandarte arriba, fichas, y pestañas (Resumen · Hechizos · Trofeos · Vestidor) */
  let PF = { x: null, tab: 'res', conf: '' };
  function perfilUI(x, tab) {
    if (x !== undefined) PF = { x, tab: tab || 'res', conf: '' }; else if (tab) PF.tab = tab;
    x = PF.x; const yo = !x, f = yo ? T : (x.f || {}), o = ovCof(), nom = yo ? nombreYo() : x.ln, ty = f.ty && TIPOS[f.ty] ? TIPOS[f.ty] : null;
    const hs = ((yo ? T.hs : (f.hs && f.hs.length ? f.hs : f.h && f.h.length ? f.h : f.b || [])) || []).filter(id => SP[id] || ULT[id]), pets = ((yo ? T.pet : f.pet) || []).filter(id => MASC[id]);
    const mx = Math.max(10, ...['fu', 'ag', 'ra', 'vi'].map(k => f[k] | 0)), AT = [['fu', 'Fuerza', '#E5533D'], ['ag', 'Agilidad', '#3D8FE5'], ['ra', 'Rapidez', '#E5B03D'], ['vi', 'Vida', '#4FA83A']];
    const lg = yo ? T.liga : x.liga, cps = yo ? T.copas | 0 : x.cp | 0, vic = yo ? T.w | 0 : x.w | 0, DC = decoDe(x), tit = cosTit(DC.t), por = DC.p || 'bosque';
    const vit = vitrina(yo, cps, vic, yo ? (T.mejorH || (lg && lg.h) || 0) : (lg ? lg.h : 0), f.lv | 0), ganados = vit.filter(v => v.ok).length;
    const tile = (ic, v, n, s2, c) => `<div class="pf-t" style="--tc:${c}"><span class="pf-ti">${ic}</span><b>${v}</b><small>${n}</small>${s2 ? `<em>${s2}</em>` : ''}</div>`;
    const TABS = [['res', 'Resumen'], ['hec', `Hechizos <i>${hs.length}</i>`], ['tro', `Trofeos <i>${ganados}</i>`]].concat(yo ? [['ves', 'Vestidor']] : []);
    let cuerpo = '';
    if (PF.tab === 'res') cuerpo = `
      <div class="pf-sec"><h3>Atributos</h3>${AT.map(([k, n, c]) => `<div class="pf-at"><span>${n}</span><i><em style="width:${Math.round((f[k] | 0) / mx * 100)}%;background:${c}"></em></i><b>${f[k] | 0}</b></div>`).join('')}</div>
      <div class="pf-sec"><h3>Compañeros <i>${pets.length}</i></h3><div class="pf-gr pets" id="tzPfPet">${pets.length ? '' : '<p class="pf-v">Pelea sola, sin compañeros.</p>'}</div></div>
      <div class="pf-sec"><h3>Últimos trofeos</h3><div class="pf-vt">${vit.filter(v => v.ok).slice(-4).map(vtHtml).join('') || '<p class="pf-v">Todavía sin trofeos.</p>'}</div>${vit.length > 4 ? `<button type="button" class="pf-mas" data-tab="tro">Ver la vitrina completa ›</button>` : ''}</div>`;
    else if (PF.tab === 'hec') cuerpo = `<div class="pf-sec"><h3>Hechizos de la Copa <i>${hs.length}</i></h3><div id="tzPfHec"></div></div>`;
    else if (PF.tab === 'tro') cuerpo = `<div class="pf-sec"><h3>Vitrina de trofeos <i>${ganados} de ${vit.length}</i></h3><div class="pf-vt">${vit.map(vtHtml).join('')}</div></div>`;
    else if (PF.tab === 'ves') cuerpo = vestidor();
    /* g104 · PERFIL DEL LUCHADOR (pedido de Pablo: «como en LoL o Brawl Stars»): su insecto grande con su rol a la vista; en PC, al costado de los datos */
    const rolN = CAMP.rol(f.ty), insN = CAMP.nombre(f.ty), colR = ty ? ty.c : '#5AD594', marco = DC.m ? `<img class="px-mk" src="${IPF('m', DC.m)}" alt="">` : '';
    if (PF.tab === 'res' && ty) cuerpo = `<div class="pf-sec" id="tzPfTal"></div>` + cuerpo;
    o.innerHTML = `<div class="pf pfx" role="dialog" aria-label="Perfil de ${esc(nom)}" style="--yc:${colR}">
      <button type="button" class="pf-x cer" aria-label="Cerrar">✕</button>
      <section class="px-es" style="--pi:url(${IPF('p', 'bosque')})">
        <span class="px-rol">${ty ? emblema(f.ty, 46) : ''}<span><b>${esc(ty ? rolN : 'Sin elegir')}</b><small>${esc(ty ? CAMP.nombre(f.ty) : 'Todavía no eligió luchador')}</small></span></span>
        <span class="px-fig" id="tzPfPor"></span>
        ${tarjeta({ D: DC, ty: f.ty, n: nom, lv: f.lv | 0, px: 68, cls: 'gr', s: `<u>${esc(insN)}</u> · ${esc(ty ? rolN : 'sin elegir')}${yo || x.real ? '' : ' · práctica'}` })}
        ${ty ? `<p class="px-fr">${esc(CAMP.frase(f.ty))}</p>` : ''}${!yo && !x.jefe && (x.hs || f.h || []).length ? `<div class="px-dsf"><span id="tzPfH2"></span><button type="button" data-pel="1">⚔ Desafiar</button></div>` : ''}</section>
      <section class="px-da">
      <div class="pf-ts">${(C => tile(copaImg(cps, 34), cps, C.n, C.sig ? `${C.falta} más: ${C.sigN.toLowerCase()}` : 'la más alta', C.c))(copaNivel(cps))}${lg ? `<div class="pf-t" style="--tc:${lg.c}"><img class="pf-ti" src="${LGI(lg.i)}" alt=""><b>${esc(lg.n)}${lg.divN ? ' ' + lg.divN : ''}</b><small>Liga</small><em>${lg.h} hojas</em></div>` : ''}${tile(uii('espadas'), vic, 'Victorias', 'en la arena', '#E5533D')}${tile(uii('libro'), hs.length, 'Hechizos', 'de la copa', '#9A5BD6')}</div>
      <nav class="pf-tabs">${TABS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${PF.tab === k ? 'on' : ''}">${n}</button>`).join('')}</nav>
      <div class="pf-body">${cuerpo}</div></section></div>`;
    o.classList.add('on');
    if ($('tzPfTal') && window.MOCH) MOCH.talentos($('tzPfTal'), { ty: f.ty, lv: f.lv | 0, c: colR, rol: rolN, ch: 1 });
    if ($('tzPfHec') && window.MOCH) MOCH.hechizos($('tzPfHec'), hs, { SP, ULT, RCOL, RNOM, ico });
    const pp = $('tzPfPet'); if (pp) pets.forEach(id => { const sp = document.createElement('span'); sp.className = 'pf-p'; sp.title = MASC[id].n; sp.appendChild(mini('masc', id, 56)); const sm = document.createElement('b'); sm.textContent = MASC[id].n; sp.appendChild(sm); pp.appendChild(sp); });
    if ($('tzPfH2') && x && x.key) TZ('h2h', x.key).then(h => { const n = h.g + h.p + h.e; if ($('tzPfH2')) $('tzPfH2').innerHTML = n ? `Entre ustedes: <b>${h.g}</b> ganada${h.g === 1 ? '' : 's'} · <b>${h.p}</b> perdida${h.p === 1 ? '' : 's'}${h.e ? ' · <b>' + h.e + '</b> empate' + (h.e === 1 ? '' : 's') : ''}` : 'Todavía no se enfrentaron'; }).catch(() => {});
    const pr = $('tzPfPor'); auraEn(pr, yo ? auraYo() : ''); if (true) pr.appendChild(porBat(innerWidth >= 760 ? 300 : 190, false, f.ty)); else if (yo) { if (FF.yo) pr.appendChild(retrato('yo', 112, 112)); } else { const key = 't:' + x.key; if (FF[key] && FF[key]._av === x.av) pr.appendChild(retrato(key, 112, 112)); else registrar(key, x.av).then(() => { if (FF[key]) { FF[key]._av = x.av; pr.appendChild(retrato(key, 112, 112)); } }).catch(() => {}); }
    o.onclick = async ev => {
      if (ev.target === o || ev.target.closest('.cer')) { o.classList.remove('on'); o.onclick = null; if (yo && enInicio()) pintar(); return; }
      const tb = ev.target.closest('[data-tab]'); if (tb) { perfilUI(undefined, tb.dataset.tab); o.querySelector('.pf-body').scrollTop = 0; return; }
      if (ev.target.closest('[data-pel]')) { o.classList.remove('on'); o.onclick = null; vib([20, 40]); pelear(Object.assign({}, x, { hs: x.hs || f.h || [], b: x.b || [], u: x.u || 'cometa', f: Object.assign({}, x.f || {}, f) }), false); return; }   /* g114 · desafiar desde el perfil (ranking, rivales) */
      const bt = ev.target.closest('[data-cos]'); if (!bt || bt.disabled) return; const [acc, g, k] = bt.dataset.cos.split(':');
      if (acc === 'usa') { const r0 = await TZ('cosPoner', g, k).catch(() => null); if (r0 && r0.ok) { T = r0.estado; vib(12); perfilUI(undefined, 'ves'); } return; }
      if (acc === 'compra') { if (PF.conf !== g + ':' + k) { PF.conf = g + ':' + k; perfilUI(undefined, 'ves'); return; }
        const r1 = await TZ('cosComprar', g, k).catch(() => null); PF.conf = ''; if (r1 && r1.ok) { T = r1.estado; vib([20, 40, 80]); toast('¡Es tuyo y ya lo tienes puesto!'); } else toast(r1 && r1.falta ? 'Te faltan ' + r1.falta + ' puntos de batalla' : 'No se pudo comprar'); perfilUI(undefined, 'ves'); }
    };
  }
  /* g95 · LA COPA EVOLUCIONA con los torneos ganados: bronce → plata → oro → cristal → legendaria */
  const COPN = [[0, 'Sin copa todavía', 'grayscale(1) opacity(.45)', '#B9A57E'], [1, 'Copa de bronce', 'sepia(.6) saturate(.8) hue-rotate(-15deg)', '#C98A4A'], [5, 'Copa de plata', 'grayscale(1) brightness(1.18)', '#AAB6C6'], [10, 'Copa de oro', 'none', '#F2B630'], [25, 'Copa de cristal', 'hue-rotate(170deg) saturate(1.3)', '#7FD8FF'], [50, 'Copa legendaria', 'hue-rotate(255deg) saturate(1.7) brightness(1.1)', '#C59BFF']];
  function copaNivel(n) { n = n | 0; let i = 0; COPN.forEach((c, k) => { if (n >= c[0]) i = k; }); const c = COPN[i], sig = COPN[i + 1]; return { i, n: c[1], f: c[2], c: c[3], sig: sig ? sig[0] : 0, sigN: sig ? sig[1] : '', falta: sig ? sig[0] - n : 0 }; }
  const copaImg = (n, px) => { const C = copaNivel(n); return `<img class="cpv cp${C.i}" src="${UI('copa')}" alt="" style="width:${px}px;height:${px}px;filter:${C.f}${C.i >= 3 ? ` drop-shadow(0 0 ${C.i * 2}px ${C.c})` : ''}">`; };
  window.TZPERFIL = (x, tab) => perfilUI(x, tab);
  /* g105 · la tienda usa el mismo vestidor, con tu tarjeta de muestra arriba */
  window.TZVEST = { html: () => vestidor(1), tarjeta: () => tarjeta({ D: decoDe(null), ty: T.ty, n: nombreYo(), lv: T.lv, px: 68, cls: 'gr', s: `<u>${esc(CAMP.nombre(T.ty))}</u> · ${esc(CAMP.rol(T.ty))}` }), cat: k => { if (k) { VG = k; PF.conf = ''; } return VG; }, cargar: async () => { await cargar(); barra(T); return T; },
    tocar: async d => { const [acc, g, k] = d.split(':'); if (acc === 'usa') { const r0 = await TZ('cosPoner', g, k).catch(() => null); if (r0 && r0.ok) { T = r0.estado; vib(12); } } else if (acc === 'compra') { if (PF.conf !== g + ':' + k) { PF.conf = g + ':' + k; return; } const r1 = await TZ('cosComprar', g, k).catch(() => null); PF.conf = ''; if (r1 && r1.ok) { T = r1.estado; vib([20, 40, 80]); toast('¡Es tuyo y ya lo tienes puesto!'); } else toast(r1 && r1.falta ? 'Te faltan ' + r1.falta + ' puntos de batalla' : 'No se pudo comprar'); } barra(T); } };
  const vtHtml = v => `<div class="vt${v.ok ? '' : ' no'}" style="--vc:${v.c}" title="${esc(v.d)}"><span class="vt-i">${v.ic}</span><b>${esc(v.n)}</b><small>${esc(v.ok ? v.s : v.d)}</small></div>`;
  /* el vestidor: lo tuyo para equipar y lo que falta para comprar, sin salir del perfil */
  let VG = 'i';   /* g101 · se abre en los íconos de perfil */
  function vestidor(tda) {
    const C = T.cos || { cat: {} }, saldo = (T.tienda && T.tienda.saldo) | 0, G = [['i', 'Íconos'], ['m', 'Marcos'], ['p', 'Portadas'], ['e', 'Estandartes'], ['t', 'Títulos'], ['a', 'Auras']];
    const L = (C.cat[VG] || []).slice().sort((a, b) => (b.tiene - a.tiene) || (a.copas - b.copas) || (a.p - b.p));
    const vista = x => VG === 'p' ? tarjeta({ D: Object.assign(decoDe(null), { p: x.k }), ty: T.ty, n: nombreYo(), lv: T.lv, px: 46, s: esc(CAMP.nombre(T.ty)), cls: 'ch' }) : VG === 'i' ? `<img class="vs-v i" src="${IPF('i', x.k)}" alt="" loading="lazy">` : 'mpe'.includes(VG) ? `<img class="vs-v ${VG}" src="${IPF(VG, x.k)}" alt="" loading="lazy">` : VG === 'a' ? `<span class="vs-v a" style="--cc:${x.c}"><img src="../img/campeones/r_${CAMP.de(T.ty)}.webp?v=g108" alt="" loading="lazy"></span>` : `<span class="vs-v t">${esc(x.n)}</span>`;
    const accion = x => x.puesto ? `<button type="button" class="vs-b q" data-cos="usa:${VG}:${x.k}">Quitar</button>` : x.tiene ? `<button type="button" class="vs-b u" data-cos="usa:${VG}:${x.k}">Usar</button>`
      : x.copas ? `<span class="vs-b l" title="No se gasta: se desbloquea gratis al llegar a ${x.copas} copas">${uii('copa', 16)} Gratis con ${x.copas} copas</span>` : x.p > saldo ? `<span class="vs-b l" title="Cuesta ${x.p} puntos de batalla: te faltan ${x.p - saldo}">${window.PBI} ${x.p}<small>· te faltan ${x.p - saldo}</small></span>`
      : `<button type="button" class="vs-b c${PF.conf === VG + ':' + x.k ? ' seg' : ''}" data-cos="compra:${VG}:${x.k}">${PF.conf === VG + ':' + x.k ? '¿Comprar? Toca de nuevo' : window.PBI + ' ' + x.p}</button>`;
    return `<div class="pf-sec ves">${tda ? '' : ''}<div class="vs-top"><h3>Vestidor</h3><span class="vs-saldo">${window.PBI} ${saldo} puntos de batalla</span></div>
      <div class="vs-g">${G.map(([k, n]) => `<button type="button" data-vg="${k}" class="${VG === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="vs-l">${L.map(x => `<div class="vs-i${x.puesto ? ' on' : ''}${x.tiene ? ' ya' : ''} g${VG}${x.q ? ' q' + x.q : ''}"${x.q ? ` style="--rc:${RCOL[x.q] || '#C9A86A'}"` : ''}>${vista(x)}<b>${esc(x.n)}</b>${x.q ? `<small class="vs-q">${esc(RNOM[x.q] || '')}</small>` : ''}${accion(x)}</div>`).join('')}</div>
      <p class="pf-v" style="text-align:center">${VG === 'a' ? 'El aura es una luz que brilla detrás de tu luchador: se ve en Luchador, en tu perfil y durante toda la pelea.' : 'Lo que te pones lo ven todas en tu perfil, en el cuadro y en el ranking.'}</p>
      <button type="button" class="vs-tie" data-vtie="1">${uii('tienda', 22)} Ir a la tienda: peleas extra, entrenamiento y más ›</button></div>`;
  }
  document.addEventListener('click', ev => { const t2 = ev.target.closest && ev.target.closest('[data-vtie]'); if (t2) { ev.stopPropagation(); ovCof().classList.remove('on'); if (typeof Tienda !== 'undefined') Tienda.abrir(); return; } const b = ev.target.closest && ev.target.closest('[data-vg]'); if (!b || b.closest('#sTienda')) return; ev.stopPropagation(); VG = b.dataset.vg; PF.conf = ''; perfilUI(undefined, 'ves'); }, true);

  /* g92 · VITRINA DE TROFEOS: copas, peleas ganadas, la mejor liga y el nivel (en el perfil propio se ven los que faltan) */
  function vitrina(yo, cps, vic, hMax, lv) {
    const V = [], lgM = Math.min(9, Math.floor(Math.max(0, hMax) / 300)), LN = ['Brote', 'Musgo', 'Helecho', 'Rama', 'Nogal', 'Roble', 'Tormenta', 'Relámpago', 'Titán', 'Leyenda'];
    const tc = (n, req, nom, c, f) => ({ ic: `<img src="${UI('copa')}" alt="" style="filter:${f}">`, n: nom, ok: cps >= req, s: `${req} copa${req > 1 ? 's' : ''} ganada${req > 1 ? 's' : ''}`, d: `Gana ${req} copa${req > 1 ? 's' : ''} del día`, c });
    V.push(tc(0, 1, 'Primera copa', '#C98A4A', 'sepia(.6) saturate(.8) hue-rotate(-15deg)'), tc(0, 5, 'Coleccionista', '#AAB6C6', 'grayscale(1) brightness(1.15)'), tc(0, 10, 'Reina del Tocón', '#F2B630', 'none'), tc(0, 25, 'Leyenda de la copa', '#7FD8FF', 'hue-rotate(170deg) saturate(1.3)'));
    [[10, 'Guerrera'], [50, 'Veterana'], [100, 'Imparable'], [250, 'Mítica']].forEach(([q, nm], i) => V.push({ ic: `<img src="${UI('espadas')}" alt="">`, n: nm, ok: vic >= q, s: `${q} peleas ganadas`, d: `Gana ${q} peleas en la arena`, c: ['#C98A4A', '#AAB6C6', '#F2B630', '#E5533D'][i] }));
    V.push({ ic: `<img src="${LGI(lgM)}" alt="">`, n: 'Liga ' + LN[lgM], ok: true, s: yo ? 'la mejor liga alcanzada' : 'su liga actual', d: '', c: '#4FA83A' });
    [[10, 'medalla'], [20, 'estrella'], [30, 'corona']].forEach(([q, ic]) => V.push({ ic: `<img src="${UI(ic)}" alt="">`, n: 'Nivel ' + q, ok: lv >= q, s: `llegó al nivel ${q}`, d: `Llega al nivel ${q}`, c: '#9A5BD6' }));
    return yo ? V : V.filter(v => v.ok);
  }
  /* g49 · farolitos y misiones */
  const mins = ms => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '') : m + ' min'; };
  function farolTxt(t) { const h = t.hoy, q = h.quedan; if (q) return q + ' farolito' + (q === 1 ? '' : 's') + ' · cada pelea usa 1' + (h.prox ? ' · +1 en ' + mins(h.prox) : ''); return 'Sin farolitos: el próximo en ' + mins(h.prox) + ' · igual puedes pelear por diversión'; }
  const FAROL = on => `<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M7 2h6M10 2v3" stroke="#6E4020" stroke-width="2" stroke-linecap="round"/><rect x="4" y="5" width="12" height="16" rx="5" fill="${on ? '#FFD84D' : '#E2D3AE'}" stroke="#6E4020" stroke-width="1.6"/>${on ? '<circle cx="10" cy="13" r="3.4" fill="#FFF6C8"/>' : ''}<path d="M6 21h8v3H6z" fill="#6E4020"/></svg>`;
  function farolRow(t) { const h = t.hoy, n = Math.max(h.max, h.quedan); return `<div class="farol" role="img" aria-label="${h.quedan} de ${h.max} farolitos">${Array.from({ length: n }, (_, i) => `<i class="${i < h.quedan ? 'on' : ''}${i >= h.max ? ' x' : ''}"><img src="../img/ui/${i < h.quedan ? 'farol' : 'farol_off'}.webp?v=g50" alt=""></i>`).join('')}</div>`; }
  const MISI = { gana3: 'medalla', pelea5: 'mision', combo5: 'racha', mitico: 'estrella', remonta: 'corona', pet: 'regalo', copa: 'medalla', crit: 'racha', esq: 'estrella', racha: 'racha', racha3: 'racha', racha5: 'racha', gana5: 'medalla', semana: 'mision_sem', semana2: 'racha' };
  /* g113 · DESAFÍOS: metas largas por escalones; cada escalón da un cofre mejor (los altos, Divino/Astral/Celestial, solo salen de acá). Primero los listos para cobrar */
  let DESTODO = false;
  function desCard(t) {
    if (!t.des) return ''; const L = t.des.slice().sort((a, b) => (b.listo - a.listo) || (a.hecho - b.hecho) || ((b.v - b.ant) / Math.max(1, b.meta - b.ant) - (a.v - a.ant) / Math.max(1, a.meta - a.ant))), n = L.filter(x => x.listo).length, V = DESTODO ? L : L.slice(0, 4);
    return `<div class="pap tzdes"><div class="h"><b>Desafíos</b>${n ? `<span class="chip n">¡${n} para cobrar!</span>` : '<small>premios para siempre</small>'}</div>
      ${V.map(x => { const pc = x.hecho ? 100 : Math.max(0, Math.min(100, (x.v - x.ant) / Math.max(1, x.meta - x.ant) * 100));
        return `<div class="ds${x.listo ? ' ok' : ''}${x.hecho ? ' fin' : ''}"><img src="${UI(x.ic)}" alt=""><span><b>${esc(x.n)}</b><small>${x.hecho ? '¡Completaste todos los escalones!' : esc(x.d) + ' · ' + (x.metaN ? 'llega a ' + esc(x.metaN) : Math.min(x.v, x.meta) + ' de ' + x.meta)}</small><small>Escalón ${Math.min(x.paso + 1, x.de)} de ${x.de}</small><span class="br"><i style="width:${pc}%"></i></span></span>
          <span class="rw">${x.hecho ? '<small>✓</small>' : `<img src="${COFI(x.cofre, 1)}" alt=""><small>${COFN[cofK(x.cofre)][0]}</small>${x.listo ? `<button type="button" data-des="${x.id}">Reclamar</button>` : ''}`}</span></div>`; }).join('')}
      <button type="button" class="mas" data-desmas="1">${DESTODO ? 'Ver menos' : 'Ver los ' + L.length + ' desafíos'}</button></div>`;
  }
  /* g113 · CÓMO FUNCIONA, en corto: farolitos, puntos, llaves y cofres */
  function comoCard(t) {
    const L = t.ll || {};
    return `<details class="pap tzcomo"><summary class="h"><b>¿Cómo funcionan los farolitos, las llaves y los cofres?</b></summary>
      <div class="cm"><img src="${UI('farol')}" alt=""><span><b>Farolitos</b><span>Son tu energía para pelear: cada pelea gasta uno. Se recargan cada día, y si estudias 10 minutos recibes más.</span></span></div>
      <div class="cm"><span class="ck-pb" style="width:40px;height:40px">${window.PBI || '🛡'}</span><span><b>Puntos de batalla</b><span>Cada victoria da 5 (8 en la Copa), las primeras 12 del día. También dan misiones y cofres. Se gastan en la Tienda.</span></span></div>
      <div class="cm"><img src="${UI('llave')}" alt=""><span><b>Llaves</b><span>Cada victoria da 1 llave y cada misión diaria otra. Con ${L.cofre || 3} llaves abres un cofre de llaves (hasta ${L.abMax || 5} por día).</span></span></div>
      <div class="cm"><img src="${COFI('epico', 1)}" alt=""><span><b>Cofres</b><span>Hay 8, de Común a Celestial. Los de abajo traen puntos y algún hechizo; desde Mítico pueden traer cosméticos de la tienda, y los Divinos, Astrales y Celestiales salen de los desafíos. Tres iguales se unen en uno mejor.</span></span></div></details>`;
  }
  function misCard(t) {
    if (!t.mis) return ''; const L = t.mis.l.concat([t.mis.w], t.mis.w2 ? [t.mis.w2] : []), hay = L.some(x => x.v >= x.de && !x.cob);
    const porC = L.filter(x => x.v >= x.de && !x.cob), sumC = porC.reduce((a, x) => a + (x.p | 0), 0);   /* g112 · «Reclamar todo» */
    return `<div class="pap tzmis"><div class="h"><b>Misiones</b>${hay ? '<span class="chip n">¡Para cobrar!</span>' : '<small>se renuevan cada día</small>'}</div>${porC.length > 1 ? `<button type="button" class="mis-todo" data-mistodo="1">Reclamar todo · ${window.PBI || '§'} ${sumC}</button>` : ''}${L.map(x => { const ok = x.v >= x.de; return `<div class="mi${x.cob ? ' cob' : ok ? ' ok' : ''}${x.cofre ? ' w' : ''}"><span class="ic"><img src="../img/ui/${MISI[x.id] || 'mision'}.webp?v=g50" alt=""></span><span class="tx"><b>${esc(x.n)}</b><span class="br"><i style="width:${Math.min(100, x.v / x.de * 100)}%"></i></span><small>${Math.min(x.v, x.de)} de ${x.de}${x.cofre ? ' · semanal · + ' + cofNom(x.cofre).toLowerCase() : ' · + 1 llave'}</small></span>${x.cofre ? `<img class="mi-cf" src="${COFI(x.cofre, 1)}" alt="" title="${cofNom(x.cofre)}">` : ''}${x.cob ? '<span class="pr hecho">✓</span>' : ok ? `<button type="button" class="pr cob" data-mis="${x.id}">Cobrar ${window.PBI || '§'} ${x.p}</button>` : `<span class="pr">${window.PBI || '§'} ${x.p}</span>`}</div>`; }).join('')}</div>`;
  }
  /* estadísticas de la pelea que usan las misiones */
  function statsPelea() {
    try { const L = R.res.ev, U = R.res.U, fin = L[L.length - 1], gano = R.res.gana === 'A'; let combo = 0, mit = 0, rem = 0, esq = 0, crit = 0;
      for (let i = 0; i < L.length; i++) { const e = L[i], la = e.a && e.a[0];
        if (la === 'A' && e.k === 'combo') combo = Math.max(combo, e.hits.length);
        if (la === 'A' && (e.k === 'hech' || e.k === 'ult') && ((SP[e.sp] || ULT[e.sp] || {}).q || 0) >= 6) mit = 1;
        if (la === 'A' && e.crit) crit++; if (e.b && e.b[0] === 'A' && (e.esq || e.clon)) esq++; if (e.fal && e.b && e.b[0] === 'A') e.fal.forEach(f => { if (f) esq++; });
        if (e.hp && U.A0 && U.B0 && e.hp.A0 / U.A0.max < e.hp.B0 / U.B0.max - .25) rem = 1; }
      const pet = Object.keys(U).some(id => id[0] === 'A' && !U[id].main && fin.hp && fin.hp[id] > 0);
      return { combo, mit, rem: gano && rem ? 1 : 0, pet: pet ? 1 : 0, esq, crit };
    } catch (e) { return {}; }
  }
  /* g50 · la explicación de un hechizo, arma o compañero aparece flotando abajo (sin tener que bajar a leerla) */
  let POPI = '';
  function popDet(html) {
    let p = $('tzPop'); if (!p) { p = document.createElement('div'); p.id = 'tzPop'; p.className = 'tzpop'; p.setAttribute('role', 'status'); document.body.appendChild(p);
      document.addEventListener('pointerdown', ev => { const q = $('tzPop'); if (q && q.classList.contains('on') && !q.contains(ev.target) && !ev.target.closest('[data-s], .cz-sl button, .gm')) q.classList.remove('on'); }, true); }
    p.innerHTML = `<span class="pi">${POPI}</span><span>${html}</span><button type="button" class="px" aria-label="Cerrar">✕</button>`; p.querySelector('.px').onclick = () => p.classList.remove('on'); p.classList.add('on');
  }
  /* ===================== g51 · Hoy en el Tocón: calendario, cofres, jefe del día, camino ===================== */
  const UI = n => '../img/ui/' + n + '.webp?v=g60';   /* g60 · cofres nuevos */
  /* g113 · OCHO COFRES con el arte de Pablo (img/cofres/<tier>.webp, _m = chico). Los nombres viejos se traducen solos. */
  const COFV = { madera: 'comun', plata: 'raro', oro: 'epico', leyenda: 'legendario' }, cofK = k => COFV[k] || k || 'comun';
  const COFN = { comun: ['Común', '#9BE07A', '155,224,122'], raro: ['Raro', '#6FC8FF', '111,200,255'], epico: ['Épico', '#C57BFF', '197,123,255'], mitico: ['Mítico', '#FFB347', '255,179,71'], legendario: ['Legendario', '#FFD84D', '255,216,77'], divino: ['Divino', '#A8C4FF', '168,196,255'], astral: ['Astral', '#B48BFF', '180,139,255'], celestial: ['Celestial', '#E6F2FF', '230,242,255'] };
  const COFI = (k, m) => '../img/cofres/' + cofK(k) + (m ? '_m' : '') + '.webp?v=g113';
  const cofNom = k => 'Cofre ' + (COFN[cofK(k)] || COFN.comun)[0].toLowerCase();
  window.TZCOF = { COFI: (k, m) => COFI(k, m), COFN, cofNom: k => cofNom(k), mostrar: (pr, t, x) => mostrarCofre(pr, t, x) };
  function uii(n, px) { return `<img class="uii" src="${UI(n)}" alt="" aria-hidden="true"${px ? ` style="width:${px}px;height:${px}px"` : ''}>`; }   /* g91 · íconos pintados del menú */
  function hoyCard(t) {
    if (!t.ll) return ''; const nCj = t.cj ? Object.values(t.cj).reduce((a, b) => a + (b | 0), 0) : 0, L = t.ll, C = t.cal, J = t.jefe, K = t.camino, pc = Math.min(100, ((K.gan - K.cam * K.paso) / K.paso) * 100), camOk = K.cam < K.lista.length && K.gan >= (K.cam + 1) * K.paso;
    return `<div class="pap tzhoy"><div class="h"><b>Regalos y cofres</b><small style="font-size:12px;color:#7A5A30">vuelve cada día</small></div>
      <button type="button" class="hy${C.listo ? ' on' : ''}" id="hyCal"><img src="${UI('calendario')}" alt=""><b>Calendario</b><small>${C.listo ? '¡Regalo del día ' + (C.n + 1) + ' listo!' : 'Mañana: día ' + (C.n + 1) + ' de 7'}</small></button>
      <button type="button" class="hy${L.n >= L.cofre || nCj ? ' on' : ''}" id="hyCof"><img src="${COFI(L.n >= L.cofre || nCj ? 'epico' : 'comun', 1)}" alt=""><b>${nCj ? '¡' + nCj + ' cofre' + (nCj > 1 ? 's' : '') + ' para abrir!' : L.n >= L.cofre ? '¡Abre un cofre!' : 'Cofres'}</b><span class="ll">${Array.from({ length: L.cofre }, (_, i) => `<i class="${i < L.n ? 'on' : ''}"><img src="${UI('llave')}" alt=""></i>`).join('')}</span><small>${L.n >= L.cofre ? 'Tienes ' + L.n + ' llaves' : 'Cada victoria da 1 llave · ' + L.hoy + ' de ' + L.max + ' hoy'}</small></button>
      <button type="button" class="hy${camOk ? ' on' : ''}" id="hyCam"><img src="${UI('mision_sem')}" alt=""><b>Camino de temporada</b><span class="bar"><i style="width:${K.cam >= K.lista.length ? 100 : pc}%"></i></span><small>${K.cam >= K.lista.length ? '¡Completo!' : camOk ? '¡Premio para reclamar!' : 'Paso ' + (K.cam + 1) + ' de ' + K.lista.length + ' · ' + K.gan + ' hojas'}</small></button></div>`;
  }
  function premioLineas(o) {
    const L = []; if (!o) return L;
    if (o.pb) L.push(`+${o.pb} puntos de batalla`); if (o.ll) L.push(`+${o.ll} llave${o.ll > 1 ? 's' : ''}`); if (o.far) L.push(`+${o.far} farolitos`);
    if (o.extraPb) L.push(`+${o.extraPb} puntos de batalla por ganarle al jefe`);
    if (o.stat) L.push(`+1 de ${STN[o.stat][0]}`); if (o.stat2) L.push(`+1 de ${STN[o.stat2][0]}`); if (o.hech && SP[o.hech]) L.push(`¡Hechizo nuevo: ${esc(SP[o.hech].n)}!`); if (o.hech2 && SP[o.hech2]) L.push(`¡Hechizo nuevo: ${esc(SP[o.hech2].n)}!`);
    if (o.pet && MASC[o.pet]) L.push(`¡Compañero nuevo: ${esc(MASC[o.pet].n)}!`); if (o.cos) L.push(`¡Cosmético: ${esc(o.cos.n)}!`);
    if (o.arma && ARMAS[o.arma]) L.push(`¡Arma nueva: ${esc(ARMAS[o.arma].n)}!`); if (o.ae && AE[o.ae]) L.push(`¡Arma espiritual: ${esc(AE[o.ae].n)}!`);
    return L;
  }
  function ovCof() { let o = $('tzCof'); if (!o) { o = document.createElement('div'); o.id = 'tzCof'; o.className = 'tzcof'; document.body.appendChild(o); } return o; }
  /* g113 · CARTAS DE PREMIO: cada cosa que trae el cofre es una carta con su color de rareza; las mejores brillan y dicen ¡NUEVO! */
  const CGN = { comun: 0, raro: 1, epico: 2, mitico: 3, legendario: 4, divino: 5, astral: 6, celestial: 7 };
  function cartasDe(o) {
    const C = [], ICS = { fu: 'pesa', ag: 'estrella', ra: 'racha', vi: 'corona' };
    if (o.pb) C.push({ q: 1, ic: `<span class="ck-pb">${window.PBI || '🛡'}</span>`, n: '+' + o.pb, s: 'puntos de batalla' });
    if (o.stat) C.push({ q: 3, ic: `<img src="${UI(ICS[o.stat] || 'pesa')}" alt="">`, n: '+1 ' + STN[o.stat][0], s: 'para siempre' });
    if (o.stat2) C.push({ q: 4, ic: `<img src="${UI(ICS[o.stat2] || 'pesa')}" alt="">`, n: '+1 ' + STN[o.stat2][0], s: 'para siempre' });
    for (const h of [o.hech, o.hech2]) if (h && SP[h]) C.push({ q: SP[h].q || 3, ic: ico(h, SP[h].c), n: SP[h].n, s: 'hechizo · ' + (RNOM[SP[h].q] || ''), nuevo: 1, rama: window.NW_RAMAS && NW_RAMAS.esDe(h, T && T.ty) });
    if (o.pet && MASC[o.pet]) C.push({ q: MASC[o.pet].q || 4, ic: '', node: () => mini('masc', o.pet, 64), n: MASC[o.pet].n, s: 'compañero', nuevo: 1 });
    if (o.cos) C.push({ q: 6, ic: o.cos.g === 'a' ? `<span class="ck-au"></span>` : 'impe'.includes(o.cos.g) ? `<img src="${IPF(o.cos.g, o.cos.k)}" alt="">` : `<img src="${UI('titulo')}" alt="">`, n: o.cos.n, s: ({ i: 'ícono', m: 'marco', p: 'portada', e: 'estandarte', t: 'título', a: 'aura' })[o.cos.g] + ' · ya es tuyo', nuevo: 1, cos: 1 });
    if (o.ll) C.push({ q: 2, ic: `<img src="${UI('llave')}" alt="">`, n: '+' + o.ll, s: 'llaves' }); if (o.far) C.push({ q: 2, ic: `<img src="${UI('farol')}" alt="">`, n: '+' + o.far, s: 'farolitos' });
    if (o.extraPb) C.push({ q: 4, ic: `<span class="ck-pb">${window.PBI || '🛡'}</span>`, n: '+' + o.extraPb, s: 'por ganarle al jefe' });
    return C;
  }
  /* g113 · ABRIR UN COFRE: cae, tiembla cada vez más (más tiempo cuanto mejor es), se carga de luz, estalla en un destello y salen las cartas una por una. Tocar adelanta. */
  function mostrarCofre(pr, titulo, extra) {
    const k = cofK(pr.tier), N = COFN[k] || COFN.comun, g = CGN[k] | 0, o = ovCof(), cartas = cartasDe(pr), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const carga = RM ? 300 : 1300 + g * 170;
    o.className = 'tzcof cf3 q' + g; o.style.setProperty('--cc', N[2]); o.style.setProperty('--cg', N[1]);
    o.innerHTML = `<span class="cf3-tg">${esc(titulo || 'COFRE')}</span><h2 class="cf3-n">${esc(cofNom(k))}</h2>
      <div class="cf3-sc" style="--cg2:${[1, 2, 3, 4, 4, 0, 5, 5][g] | 0};--carga:${carga}ms"><img class="cf3-pt" src="../img/cofres/portal_${[1, 2, 3, 4, 4, 0, 5, 5][g] | 0}.webp?v=g132" alt=""><i class="cf3-rays"></i><i class="cf3-ring"></i><i class="cf3-ring r2"></i><img class="cf3-c" src="${COFI(k)}" alt=""><img class="cf3-ex" src="../img/cofres/estallido_${[1, 2, 3, 4, 4, 0, 5, 5][g] | 0}.webp?v=g132" alt=""><i class="cf3-fl"></i></div>
      <p class="cf3-hint">Toca para abrirlo ya</p><div class="cf3-cs"></div><div class="cf3-x">${(extra || []).map(x => `<p>${x}</p>`).join('')}</div><button type="button" class="cf3-ok" hidden>¡Genial!</button>`;
    o.classList.add('on'); vib([20, 30, 20]); 
    let abierto = false, t1 = 0;
    const abrir = () => { if (abierto) return; abierto = true; clearTimeout(t1); const sc = o.querySelector('.cf3-sc'); sc.classList.add('boom'); o.classList.add('cf3ab'); vib(g >= 4 ? [60, 40, 120, 40, 200] : [40, 30, 80]);  
      for (let i = 0; i < 26 + g * 6; i++) { const q = document.createElement('i'), a = Math.random() * 6.283, v = 90 + Math.random() * (120 + g * 14); q.className = 'cf3-p'; q.style.cssText = `--x:${(Math.cos(a) * v).toFixed(0)}px;--y:${(Math.sin(a) * v * .8 - 40).toFixed(0)}px;--s:${(3 + Math.random() * 6).toFixed(1)}px;--d:${(.8 + Math.random() * .9).toFixed(2)}s;--c:${i % 3 ? N[1] : '#fff'}`; sc.appendChild(q); }
      const cs = o.querySelector('.cf3-cs'); o.querySelector('.cf3-hint').hidden = true;
      cartas.forEach((c, i) => setTimeout(() => { const d = document.createElement('div'); d.className = 'cf3-k' + (c.nuevo ? ' nv' : '') + (c.q >= 6 ? ' top' : ''); d.style.setProperty('--rc', RCOL[Math.min(7, c.q)] || '#C9A86A');
        d.innerHTML = `${c.nuevo ? '<em>¡NUEVO!</em>' : ''}<span class="ic">${c.ic}</span><b>${esc(c.n)}</b><small>${esc(c.s)}${c.rama ? ' · ★ tu rama' : ''}</small>`; if (c.node) try { d.querySelector('.ic').appendChild(c.node()); } catch (x) {} cs.appendChild(d); vib(c.q >= 5 ? [30, 30, 60] : 12);  }, 500 + i * (RM ? 60 : 380)));
      setTimeout(() => { const b = o.querySelector('.cf3-ok'); b.hidden = false; b.onclick = () => { o.classList.remove('on', 'cf3ab'); o.className = 'tzcof'; pintar(); }; }, 700 + cartas.length * (RM ? 60 : 380)); };
    o.onclick = ev => { if (!abierto && !ev.target.closest('.cf3-ok')) abrir(); };
    t1 = setTimeout(abrir, carga);
  }
  /* g113 · TUS COFRES: los ocho, cuántos tienes y qué puede traer cada uno (con sus probabilidades: es justo saberlas) + el cofre de llaves */
  let COFV2 = '';
  async function cofreUI() {
    if (!T) await cargar(); const L = T.ll, J = T.cj || {}, o = ovCof(), K = Object.keys(COFN), hay = K.some(k => J[k] > 0), sig = { comun: 'raro', raro: 'epico', epico: 'mitico', mitico: 'legendario' };
    const tabla = k => { const c = (T.cofT || []).find(x => x.k === k); if (!c) return ''; const pc = x => Math.round(x * 100) + ' %';
      return `<ul class="cf3-tb"><li><b>${c.pb[0]}–${c.pb[1]}</b> puntos de batalla</li>${c.h ? `<li><b>${pc(c.h)}</b> hechizo nuevo${c.hq > 1 ? ' (desde ' + (RNOM[c.hq] || '').toLowerCase() + ')' : ''}${c.h2 ? ` · <b>${pc(c.h2)}</b> un segundo` : ''}</li>` : ''}${c.st ? `<li><b>${pc(c.st)}</b> +1 atributo para siempre${c.st2 ? ` · <b>${pc(c.st2)}</b> otro más` : ''}</li>` : ''}${c.pet ? `<li><b>${pc(c.pet)}</b> compañero nuevo</li>` : ''}${c.cos ? `<li class="cs"><b>${pc(c.cos)}</b> cosmético de la tienda</li>` : '<li class="no">Sin cosméticos (salen desde Mítico)</li>'}</ul>`; };
    const sel = COFV2 && K.includes(COFV2) ? COFV2 : (K.find(k => J[k] > 0) || 'comun');
    o.className = 'tzcof cf3l'; o.style.removeProperty('--cc');
    o.innerHTML = `<div class="cf3l-in"><div class="cf3l-h"><h2>Tus cofres</h2><button type="button" class="cer" aria-label="Cerrar">✕</button></div>
      <div class="cf3-ll"><img src="${COFI('comun', 1)}" alt=""><span><b>Cofre de llaves</b><span class="ll">${Array.from({ length: L.cofre }, (_, i) => `<i class="${i < Math.min(L.n, L.cofre) ? 'on' : ''}"><img src="${UI('llave')}" alt=""></i>`).join('')}<em>${L.n} llave${L.n === 1 ? '' : 's'}</em></span><small>Cada victoria da 1 llave · 3 llaves = 1 cofre (casi siempre común o raro; a veces épico o mítico) · hoy abriste ${L.ab | 0} de ${L.abMax || 5}</small></span>
        <button type="button" data-ll="1" ${L.n >= L.cofre && (L.ab | 0) < (L.abMax || 5) ? '' : 'disabled'}>${(L.ab | 0) >= (L.abMax || 5) ? 'Mañana más' : 'Abrir'}</button></div>
      <div class="cf3-g">${K.map(k => `<button type="button" class="cf3-t${J[k] ? ' si' : ''}${k === sel ? ' sel' : ''}" data-cv="${k}" style="--cg:${COFN[k][1]};--cc:${COFN[k][2]}"><img src="${COFI(k, 1)}" alt="" loading="lazy"><b>${COFN[k][0]}</b><span>${J[k] ? '× ' + J[k] : '—'}</span></button>`).join('')}</div>
      <div class="cf3-det" style="--cg:${COFN[sel][1]}"><img src="${COFI(sel)}" alt=""><div><h3>${cofNom(sel)} <small>tienes ${J[sel] | 0}</small></h3>${tabla(sel)}
        <div class="cf3-bt"><button type="button" data-ab="${sel}" ${J[sel] ? '' : 'disabled'}>${J[sel] ? 'Abrir ' + cofNom(sel).toLowerCase() : 'No tienes este cofre'}</button>${sig[sel] ? `<button type="button" class="fu" data-fu="${sel}" ${J[sel] >= 3 ? '' : 'disabled'}>Unir 3 → 1 ${COFN[sig[sel]][0].toLowerCase()}</button>` : ''}</div></div></div>
      <p class="cf3-de">${hay ? '' : 'Todavía no tienes cofres guardados. '}Se ganan en los desafíos, las misiones de la semana, la Copa (semifinal común, final raro, campeona épico), el jefe del día, la Defensa, el camino de la temporada y la tienda.</p></div>`;
    o.classList.add('on');
    o.onclick = async ev => { const b = ev.target.closest('button'); if (!b) { if (ev.target === o) { o.classList.remove('on'); o.onclick = null; pintar(); } return; } if (b.disabled) return;
      if (b.classList.contains('cer')) { o.classList.remove('on'); o.onclick = null; pintar(); return; }
      if (b.dataset.cv) { COFV2 = b.dataset.cv; vib(6); cofreUI(); return; }
      o.onclick = null;
      if (b.dataset.ab) { const r = await TZ('abrirCaja', b.dataset.ab).catch(() => null); if (!r || !r.ok) { toast('No se pudo abrir'); o.classList.remove('on'); return; } T = r.estado; mostrarCofre(r.premio, 'TUS COFRES'); return; }
      if (b.dataset.fu) { const r = await TZ('fundir', b.dataset.fu).catch(() => null); if (r && r.ok) { T = r.estado; vib([20, 40, 80]); toast('¡Uniste 3 cofres en uno ' + COFN[r.a][0].toLowerCase() + '!'); COFV2 = r.a; } cofreUI(); return; }
      if (b.dataset.ll) { const r = await TZ('abrirCofre').catch(() => null); if (!r || !r.ok) { toast(r && r.no === 'hoy' ? 'Por hoy ya abriste 5 cofres de llaves' : 'No se pudo abrir'); o.classList.remove('on'); return; } T = r.estado; mostrarCofre(r.premio, 'COFRE DE LLAVES'); } };
  }
  async function calUI() {
    if (!T) await cargar(); const C = T.cal, o = ovCof(), IC = x => x.cofre ? '§' + x.cofre : x.ll ? 'llave' : x.far ? 'farol' : 'medalla', TX = x => x.cofre ? cofNom(x.cofre) : x.ll ? '+' + x.ll + ' llave' + (x.ll > 1 ? 's' : '') : x.far ? '+' + x.far + ' farolitos' : '+' + x.pb + ' puntos';
    o.innerHTML = `<img src="${UI('calendario')}" alt="" style="width:76px;height:76px"><h2>Calendario de 7 días</h2><p style="margin:0;font-size:13px;color:#CFE3D2;max-width:340px">Un regalo por cada día que entras. Si faltas un día no pierdes lo avanzado.</p>
      <div class="tzcal">${C.dias.map((x, i) => `<div class="${i < C.n ? 'ya' : i === C.n && C.listo ? 'hoy' : ''}${i === 6 ? ' d7' : ''}"><span>Día ${i + 1}</span><img src="${(IC(x)[0] === '§' ? COFI(IC(x).slice(1), 1) : UI(IC(x)))}" alt=""><span>${TX(x)}</span>${i < C.n ? '<span>✓</span>' : ''}</div>`).join('')}</div>
      <button type="button">${C.listo ? 'Reclamar el día ' + (C.n + 1) : 'Cerrar'}</button><button type="button" class="cer" style="background:rgba(255,255,255,.12);color:#FFF6E2;box-shadow:none;${C.listo ? '' : 'display:none'}">Después</button>`;
    o.classList.add('on');
    o.querySelector('.cer').onclick = () => o.classList.remove('on');
    o.querySelector('button').onclick = async () => { if (!C.listo) { o.classList.remove('on'); return; } const r = await TZ('reclamarDia').catch(() => null); if (!r || !r.ok) { o.classList.remove('on'); return; } T = r.estado;
      if (r.premio.cofre) { mostrarCofre(r.premio.cofre, 'CALENDARIO · DÍA 7'); return; } o.classList.remove('on'); vib([20, 40]); toast('¡Día ' + r.dia + '! ' + premioLineas(r.premio).join(' · ')); pintar(); };
  }
  async function caminoUI() {
    if (!T) await cargar(); const K = T.camino, IC = x => x.cofre ? '§' + x.cofre : x.ll ? 'llave' : x.far ? 'farol' : 'medalla', TX = x => x.cofre ? cofNom(x.cofre) : x.ll ? '+' + x.ll + ' llave' + (x.ll > 1 ? 's' : '') : x.far ? '+' + x.far + ' farolitos' : '+' + x.pb + ' puntos de batalla';
    mostrar('sTzCam');
    $('tzCamB').innerHTML = `<div class="tmp"><div class="r"><b>Camino de temporada</b><em>${K.gan} hojas este mes</em></div><p>Cada ${K.paso} hojas que ganas en el mes se libera un premio. El camino empieza de nuevo con cada temporada.</p></div>
      <div class="cam">${K.lista.map((x, i) => { const ya = i < K.cam, ok = !ya && i === K.cam && K.gan >= (i + 1) * K.paso; return `<div class="st ${ya ? 'ya' : ok ? 'ok' : K.gan >= (i + 1) * K.paso ? '' : 'no'}"><img src="${(IC(x)[0] === '§' ? COFI(IC(x).slice(1), 1) : UI(IC(x)))}" alt=""><span class="tx"><b>${TX(x)}</b><small>Paso ${i + 1} · ${(i + 1) * K.paso} hojas</small></span>${ya ? '<span class="e">✓</span>' : ok ? '<button type="button" data-cam="1">Reclamar</button>' : (K.gan >= (i + 1) * K.paso ? '<span class="e" style="color:#2F8A1F">¡Listo!</span>' : `<span class="e">${(i + 1) * K.paso - K.gan} más</span>`)}</div>`; }).join('')}</div>`;
    const b = $('tzCamB').querySelector('[data-cam]'); if (b) b.onclick = async () => { b.disabled = true; const r = await TZ('reclamarCamino').catch(() => null); if (r && r.ok) { T = r.estado; if (r.premio.cofre) mostrarCofre(r.premio.cofre, 'CAMINO DE TEMPORADA'); else { toast('¡' + premioLineas(r.premio).join(' · ') + '!'); vib([20, 40]); } } caminoUI(); };
    if (K.cam < K.lista.length) setTimeout(() => { const el = $('tzCamB').querySelectorAll('.st')[K.cam]; if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 200);
  }
  async function jefeUI() {
    const j = await TZ('jefe', false).catch(() => null); if (!j) return; const o = ovCof(), TN = new Proxy({}, { get: (o, k) => cofNom(k) }), DC = { facil: '#7CC45A', normal: '#FFCB3D', dificil: '#FF6B8A' };
    o.innerHTML = `<span class="tg" style="color:#B48BFF">JEFE DEL DÍA</span><img src="${UI('jefe/' + j.id + '_quieto')}" alt="" style="width:min(240px,60vw);height:min(190px,46vw);object-fit:contain;filter:drop-shadow(0 0 24px rgba(180,139,255,.55))"><h2>${esc(j.n)}</h2><p style="margin:0;color:#CFE3D2;max-width:340px">${esc(j.d)}</p>
      <div style="display:flex;flex-direction:column;gap:8px;width:min(360px,100%)">${j.difs.map(d => `<button type="button" data-dif="${d.id}" ${d.gano ? 'disabled' : ''} style="display:flex;align-items:center;gap:10px;justify-content:space-between;min-height:56px;padding:8px 14px;border-radius:16px;border:2px solid ${DC[d.id]};background:rgba(255,255,255,.06);box-shadow:none;color:#FFF6E2;text-align:left;opacity:${d.gano ? .55 : 1}"><span style="display:flex;flex-direction:column"><b style="font:800 17px 'Bricolage Grotesque';color:${DC[d.id]}">${d.n}${d.gano ? ' ✓' : ''}</b><small style="font-size:12px;color:#CFE3D2">${TN[d.pr]}${d.ley ? ' (a veces legendario)' : ''} + ${d.pb} puntos</small></span><img src="${COFI(d.pr, 1)}" alt="" style="width:40px;height:40px"></button>`).join('')}</div>
      <p style="margin:0;font-size:12.5px;color:#CFE3D2">${j.puede ? 'Intentos de hoy: ' + (j.libres - j.intentos) + ' de ' + j.libres : 'Sin intentos por hoy'}</p>
      ${!j.puede && !j.extra && !j.todos ? `<button type="button" class="mas">Otro intento · ${window.PBI || '§'} ${j.precio}</button>` : ''}<button type="button" class="cer" style="background:rgba(255,255,255,.12);color:#FFF6E2;box-shadow:none">Ahora no</button>`;
    o.classList.add('on'); o.querySelector('.cer').onclick = () => o.classList.remove('on');
    const mas = o.querySelector('.mas'); if (mas) mas.onclick = async () => { const r = await TZ('jefe', true).catch(() => null); if (r && r.ok) jefeUI(); else toast(r && r.falta ? 'Te faltan § ' + r.falta : 'Por hoy ya está'); };
    o.querySelectorAll('[data-dif]').forEach(b => b.onclick = async () => { if (!j.puede) { toast('Sin intentos por hoy'); return; } const r = await TZ('jefe', false, b.dataset.dif).catch(() => null); if (r && r.rival) { o.classList.remove('on'); jefePelea(r); } });
  }
  async function jefePelea(j) { const rv = j.rival; if (!rv) return; await pelear(rv, false); }
  function poseJefe(id) {
    if (R.ko === id || R.ko2 === id) return 'caido'; const an = R.anim[id], e = R.e;
    if (an && (an.k === 'hit') && an.t < .38) return 'golpe';
    if (e && R.t >= 0 && (e.a === id || (e.k === 'tiros' && e.nB && e.b === id))) { const q = R.t / R.dur; if (e.k === 'tiros' ? (an && an.k === 'tiro' && an.t < .18) : (q > .25 && q < .8)) return 'ataque'; }
    return 'quieto';
  }
  function dibujaJefe(id, t) {
    const ps = poseJefe(id), base = ob('../ui/jefe/' + R.jefe + '_quieto'), im2 = ob('../ui/jefe/' + R.jefe + '_' + ps) || base;
    if (base && im2) { const o = pose(id, t), l = lugar(id), sc = HL() * (W < 600 ? 1.12 : 1.3) / base.height, w = im2.width * sc, hh = im2.height * sc, fy = l.y + 55 * (l.s / .361) + (o.y - l.y), dx = (ps === 'ataque' ? -w * .08 : 0) + (W < 600 ? W * .03 : W * .03);
      g.save(); g.translate(o.x + dx, fy); if (ps !== 'caido') { g.rotate(o.tilt * .3); const br = 1 + Math.sin(t * 2.2) * .025; g.scale(br * (o.sx || 1), (2 - br) * (o.sy || 1)); }
      g.drawImage(im2, -w / 2, -hh, w, hh); if (o.hit && ps !== 'caido') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.6, o.hit); g.drawImage(im2, -w / 2, -hh, w, hh); } g.restore();
      cubre45(id, o.x, fy, HL(), t); cubre46(id, o.x, fy, HL(), t, l.dir); return true; }
    const im = ob('../ui/jefe_' + R.jefe); if (!im) return false; const o = pose(id, t), l = lugar(id), hh = HL() * 1.35, fy = l.y + 55 * (l.s / .361) + (o.y - l.y), w = hh * im.width / im.height;
    g.save(); g.translate(o.x, fy); if (R.ko === id || R.ko2 === id) { g.rotate(.5); g.globalAlpha = .7; } else g.rotate(o.tilt * .4);
    const br = 1 + Math.sin(t * 2.2) * .025; g.scale(br * (o.sx || 1), (2 - br) * (o.sy || 1)); g.drawImage(im, -w / 2, -hh, w, hh);
    if (o.hit) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.8, o.hit); g.drawImage(im, -w / 2, -hh, w, hh); }
    g.restore(); cubre45(id, o.x, fy, HL(), t); cubre46(id, o.x, fy, HL(), t, l.dir); return true;
  }
  function copaTxt(c) { if (c.gano) return '¡Ganaste la copa de hoy! Mañana hay otra.'; if (c.out) return 'Quedaste afuera en la ronda ' + (c.r + 1) + '. Mañana hay otra.'; if (c.on) return 'Ronda ' + (c.r + 1) + ' de 3 · gana las 3 y te llevas 30 puntos de batalla'; return '8 luciérnagas, 3 rondas. Gana las 3: copa y 30 puntos de batalla.'; }

  /* ---------- rivales ---------- */
  async function elegirRival(otros) {
    mostrar('sTzRiv'); $('tzRivL').innerHTML = '<p style="color:var(--ink2)">Buscando rivales…</p>';
    const r = await TZ('rivales', !!otros).catch(() => ({ l: [] }));
    if (otros && r.sinCambios) { toast('Por hoy ya viste otros rivales'); }
    if (r.l && r.l.length) RIV = r.l;
    $('tzRivMas').disabled = !r.cambios; $('tzRivMas').textContent = r.cambios ? 'Ver otras 3 · te quedan ' + r.cambios : 'Mañana hay otras';
    $('tzRivL').innerHTML = '';
    for (const x of RIV) {
      const d = document.createElement('div'); d.className = 'tzr' + (x.f.cpo ? ' con' : ''); if (x.f.cpo) d.style.setProperty('--fp', fondoP(x.f.cpo).slice(17));
      const tyR = TIPOS[x.f.ty] ? x.f.ty : '';   /* g45 · qué tipo de luciérnaga es */
      d.style.setProperty('--tc', tyR ? TIPOS[tyR].c : '#5AD594'); d.innerHTML = `<span class="por">${tyR ? `<span class="tzty" role="img" aria-label="${esc(TIPOS[tyR].n)}" title="${esc(TIPOS[tyR].n)}" style="--tc:${TIPOS[tyR].c};background-image:url(../img/vfx/t_${tyR}.webp${OBJV}),radial-gradient(circle,#1C2F37,#0E1A1F)"></span>` : ''}</span><div class="tx"><b>${esc(x.ln)}</b><small>Nivel ${x.f.lv} · ${esc(CAMP.nombre(tyR))}${x.p ? ' · de ' + esc(x.p) : ''}</small><span class="rl-r" style="--tc:${tyR ? TIPOS[tyR].c : '#5AD594'}">${esc(CAMP.rol(tyR))}</span><span class="rl-a rl-s">${[['fu', 'Fuerza', '#E5533D'], ['ag', 'Agilidad', '#3D8FE5'], ['ra', 'Rapidez', '#D79A1E'], ['vi', 'Vida', '#4FA83A']].map(([k, n, c]) => `<i title="${n}: ${x.f[k]}" aria-label="${n} ${x.f[k]}" style="--ac:${c}"><em>${n}</em><b>${x.f[k]}</b><u><s style="width:${Math.min(100, (x.f[k] | 0) / 30 * 100)}%"></s></u></i>`).join('')}</span><div class="mk"></div></div><span class="rl-bt"><button type="button" class="rl-go">Pelear</button><button type="button" class="rl-pf">Ver perfil</button></span>`;
      $('tzRivL').appendChild(d);
      (window.SIN_ARMAS ? [] : x.f.arm || []).slice(0, 3).forEach(id => d.querySelector('.mk').appendChild(mini('arma', id, 26)));
      (x.f.pet || []).forEach(id => d.querySelector('.mk').appendChild(mini('masc', id, 26)));
      d.querySelector('.rl-go').onclick = () => pelear(x, false); d.querySelector('.rl-pf').onclick = ev => { ev.stopPropagation(); perfilUI(x); };   /* g112 · ver qué tiene antes de pelear, como en El Bruto */
      { const pr = d.querySelector('.por'), nb = d.querySelector('b'); [pr, nb].forEach(el => { if (!el) return; el.style.cursor = 'pointer'; el.title = 'Ver perfil'; el.onclick = ev => { ev.stopPropagation(); perfilUI(x); }; }); }   /* g90 */
      { const ic = icoUrl(x.f && x.f.ci); if (ic) { const im = new Image(); im.src = ic; im.alt = ''; im.className = 'rl-ic'; d.querySelector('.por').appendChild(im); } d.querySelector('.por').prepend(porBat(92, false, x.f.ty)); }   /* g101 · g104: siempre se ve su luchador; el ícono comprado va de insignia */
      /* g101 · antes: retrato de la luciérnaga de estudio de la rival (ya no) */
    }
    if (!RIV.length) $('tzRivL').innerHTML = '<p style="color:var(--ink2)">No encontramos rivales ahora. Prueba en un rato.</p>';
  }
  $('tzRivMas').onclick = () => elegirRival(true);

  /* ---------- copa ---------- */
  async function copa() {
    const c = await TZ('copa', true); COPA = c;
    if (c.gano || c.out) { pintar(); return; }
    const L = await TZ('porKey', c.riv); const rival = L[c.r] || L.find(Boolean);
    if (!rival) { toast('No hay rivales para la copa todavía'); return; }
    pelear(rival, true);
  }

  /* =====================================================================
     MOTOR DE LA PELEA (reproduce los eventos)
     ===================================================================== */
  const cv = $('tzCv'); let g, W, H, raf = 0, on = false, last = 0, R = null; const P = new Parts(420);
  function nm(id) { const u = R.res.U[id]; return u.main ? u.n : (MASC[u.pet].n === 'Hormigas' ? 'Una hormiga' : MASC[u.pet].n); }
  /* =====================================================================
     ARTE NUEVO (entrega 2): luchadoras con esqueleto, Espina y Mantis ilustradas.
     Solo cambia cómo se ve: la pelea se calcula igual (simular) y este bloque
     traduce cada evento a una animación. Sin el motor (o con ?arte=viejo o
     localStorage nwp:arte = viejo) se dibuja como antes.
     ===================================================================== */
  /* luciérnaga nueva de la app (piezas pintadas): en la Copa pelea con su dibujo de frente hasta tener las poses de costado */
  const FF2 = (() => { try { return !!(parent && parent.NW_FF2); } catch (e) { return false; } })();
  const ARTE_NUEVO = (() => { try { return !!(window.NWRIG && window.NWPZ && window.NWCLIPS) && !/arte=viejo/.test(location.search) && localStorage.getItem('nwp:arte') !== 'viejo'; } catch (e) { return !!window.NWRIG; } })();
  const LOOKS = {};
  const hex6 = c => { c = String(c || '').trim(); if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join(''); return /^#[0-9a-f]{6}$/i.test(c) ? c : null; };
  const aclara = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v + (255 - v) * k); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  async function lookDe(av, ffKey) {
    if (LOOKS[av]) return LOOKS[av];
    const P = await api('look', av).catch(() => null); if (!P || !P.wing) return null;
    const e = FF[ffKey] || FF[ffKey + '@34'] || null, R0 = P.ropa;
    let st = R0 ? (String(R0[0]).match(/stop-color="(#[0-9A-Fa-f]{3,6})"/g) || []).map(x => hex6(x.slice(12, -1))).filter(Boolean) : [];
    if (!st.length && R0) { const f = (String(R0[1]).match(/fill="(#[0-9A-Fa-f]{3,6})"/) || [])[1]; if (hex6(f)) st = [hex6(f)]; }
    if (!st.length && e && e.col) st = e.col.shirt.map(hex6).filter(Boolean);
    if (!st.length) st = ['#FF8F7E', '#FFB070', '#FFD36E'];
    while (st.length < 3) st.push(st[st.length - 1]);
    const luz = hex6(e && e.col && e.col.luz) || '#FFDC4D';
    return LOOKS[av] = {
      shirt: [st[0], st[Math.floor(st.length / 2)], st[st.length - 1]], collar: hex6(R0 && R0[4]) || NWPZ.shade(st[0], .8), ropa: R0 || null,
      pants: ['#3E6470', '#28444F'], boots: ['#9A6236', '#5E3719'], light: [aclara(luz, .7), luz, NWPZ.shade(luz, .78)], glow: luz,
      wing: P.wing, acc: P.acc || null
    };
  }
  let RS = 1;   /* escala de las luchadoras en px por unidad del dibujo */
  async function rigPrep(rival, key) {
    R.rig = {}; RFX.length = 0; if (!ARTE_NUEVO || FF2) return;
    RS = Math.min(H * .29, W * .40) / 290;
    const mk = async (id, av, ffKey) => {
      try { const L = await lookDe(av, ffKey); if (!L) return; const c = await NWRIG.buildChar(NWRIG.defLuchadora(L), RS); c.arma = ''; c.armaDraw = dibujaArma; R.rig[id] = c; } catch (err) { /* sin arte nuevo para esta luciérnaga: se dibuja como antes */ }
    };
    await Promise.all([mk('A0', YO.yo.av, 'yo'), rival.jefe ? 0 : mk('B0', rival.av, key)]);   /* g51 · el jefe no usa esqueleto */
    for (const id in R.res.U) { const u = R.res.U[id]; if (u.main || u.pet !== 'mantis') continue; try { R.rig[id] = await NWRIG.buildChar(NWRIG.defMantis(), RS * .84); } catch (err) {} }
    for (const id in R.rig) { const c = R.rig[id], l = lugar(id), o = rigPos(id); c.x = o.x; c.y = o.y; c.dir = l.dir; rigQuieta(id, true); }
  }
  /* el arma que todavía tiene su dibujo de antes, agarrada por la mano (la espina ya es nueva) */
  function dibujaArma(g2, id) { g2.save(); g2.rotate(-Math.PI / 2); g2.translate(-10, 0); arma(g2, id, 0, 0, 2.05, 0); g2.restore(); }
  const pies = id => { const l = lugar(id); return R.res.U[id].main ? l.y + 46 * l.s / .3 : l.y + 14; };
  function rigQuieta(id, cut) {
    const c = R.rig && R.rig[id]; if (!c) return;
    if (c.def.kind === 'mantis') { NWRIG.play(c, 'm_idle', { cut }); return; }
    if (R.ko === id || R.ko2 === id) return;
    if (R.fin && R.ko && R.ko !== id && R.res.U[id].main) { NWRIG.play(c, 'victory'); return; }
    NWRIG.play(c, c.arma ? 'idle' : 'idle_u', { cut });
  }
  const sufijo = c => c.arma ? '' : '_u';
  function rigAccion(id, clip) { const c = R.rig && R.rig[id]; if (!c) return; NWRIG.play(c, clip, { end: () => rigQuieta(id) }); }
  function rigEvento(e) {
    if (!R.rig) return;
    for (const id of ['A0', 'B0']) { const c = R.rig[id]; if (c && !(e.k === 'saca' && e.a === id)) c.arma = (R.w && R.w[id[0]]) || ''; }
    R.cue = {};
    const c = R.rig[e.a]; if (!c) return;
    if (c.def.kind === 'mantis') { if (e.k === 'pica') rigAccion(e.a, 'm_strike'); return; }
    const s = sufijo(c);
    if (e.k === 'golpe' || e.k === 'contra') { if (R.res.U[e.b] && R.res.U[e.b].main && e.tajo !== 2 && (!tiraLejos(c) || e.tajo === 1)) NWRIG.play(c, 'run' + s); }
    else if (e.k === 'aletazo') rigAccion(e.a, 'gust');
    else if (e.k === 'hech' || e.k === 'aire') rigAccion(e.a, 'cast' + s);
    else if (e.k === 'choque') { rigAccion(e.a, 'cast' + s); const c2 = R.rig[e.b]; if (c2) rigAccion(e.b, 'cast' + sufijo(c2)); }
    else if (e.k === 'saca') rigAccion(e.a, 'hop' + s);
    else if (e.k === 'quema' || e.k === 'cae') rigAccion(e.a, 'hurt' + s);
  }
  /* momentos dentro de cada evento (k = avance del evento de 0 a 1) */
  function rigCue(e, k) {
    const c = R.rig && R.rig[e.a]; if (!c || c.def.kind === 'mantis' || !R.cue) return;
    if (e.k === 'golpe' && e.tajo === 2 && e.b) { if (!R.cue.at && R.t >= tajoLanza() - .21) { R.cue.at = 1; NWRIG.play(c, 'throw', { end: () => rigQuieta(e.a) }); } return; }   /* g57e · Onda de luz: el brazo la lanza (sin tirar dardo) */
    if ((e.k === 'golpe' || e.k === 'contra') && e.b) {
      if (!R.cue.at) {
        const clip = e.tajo === 1 && tiraLejos(c) ? 'punch' : !c.arma ? 'punch' : c.arma === 'espina' ? (R.i % 3 === 2 ? 'slash2' : 'slash') : (ARMA_CLIP[c.arma] || 'slash');
        if (k >= Math.max(0, .45 - impactoDe(clip) / R.dur)) {
          R.cue.at = 1; c.trailCol = c.arma && ARMAS[c.arma] ? ARMAS[c.arma].c : '#FFFFFF';
          NWRIG.play(c, clip, { ev: n => { if (n === 'soltar' && c.arma === 'gota') tiraGota(c, e.b); if (n === 'recarga') c.sinGota = 0; }, end: () => { c.sinGota = 0; if (!(R.res.U[e.b] && R.res.U[e.b].main) || tiraLejos(c)) rigQuieta(e.a); } });
        }
      }
      if (!R.cue.vu && k >= .6 && R.res.U[e.b] && R.res.U[e.b].main && (!tiraLejos(c) || e.tajo === 1)) { R.cue.vu = 1; NWRIG.play(c, 'hop' + sufijo(c), { end: () => rigQuieta(e.a) }); }
    }
  }
  function rigImpacto(e) {
    if (!R.rig) return;
    if (e.k === 'cae' && R.rig[e.a]) R.rig[e.a].arma = '';
    if (e.k === 'saca' && R.rig[e.a]) R.rig[e.a].arma = e.arma || R.rig[e.a].arma;
    const t = e.b && R.rig[e.b];
    if (t && e.d && !e.esq && !e.clon) {
      t.flash = .7; const hp = e.hp && e.hp[e.b] != null ? e.hp[e.b] : 1;
      if (t.def.kind === 'mantis') { if (hp <= 0) t.fuera = 1; }
      else if (hp <= 0 && R.res.U[e.b].main) { if (R.ko && R.ko !== e.b) R.ko2 = R.ko; R.ko = e.b; NWRIG.play(t, 'ko' + sufijo(t)); }
      else rigAccion(e.b, 'hurt' + sufijo(t));
    }
    if (t && e.esq && t.def.kind !== 'mantis') rigAccion(e.b, 'dodge' + sufijo(t));
    if (e.b && e.d && !e.esq && !e.clon && (e.k === 'golpe' || e.k === 'contra')) { const a = R.rig[e.a]; golpeFx(a ? (a.arma || 'puño') : (R.w[e.a[0]] || 'puño'), e.b, e.crit); }
    if (e.b && e.d && !e.esq && !e.clon && e.k === 'pica' && R.rig[e.a] && R.rig[e.a].def.kind === 'mantis') golpeFx('mantis', e.b, e.crit);
    if (e.k === 'fin' && e.gana === 'E') { for (const id of ['A0', 'B0']) if (R.rig[id] && R.rig[id].clipName && !/^ko/.test(R.rig[id].clipName)) NWRIG.play(R.rig[id], 'ko' + sufijo(R.rig[id])); }   /* g57c · empate: caen las dos */
    else if (e.k === 'fin') { const loser = e.gana === 'A' ? 'B0' : 'A0', win = e.gana === 'A' ? 'A0' : 'B0'; if (R.rig[loser] && R.rig[loser].clipName && !/^ko/.test(R.rig[loser].clipName)) NWRIG.play(R.rig[loser], 'ko' + sufijo(R.rig[loser])); if (R.rig[win]) NWRIG.play(R.rig[win], 'victory'); }
  }
  /* posición de cada una (como El Bruto: corre hasta la rival, pega y vuelve) */
  function rigPos(id) {
    const l = lugar(id), e = R.e, o = { x: l.x + (R.res.U[id].main ? 0 : l.dir * W * .07), y: pies(id) };
    if (e && R.t >= 0 && e.a === id && e.b && (e.k === 'golpe' || e.k === 'contra' || e.k === 'pica') && e.tajo !== 2 && (e.tajo === 1 || !(R.rig[id] && tiraLejos(R.rig[id])))) {
      const k = Math.min(1, R.t / R.dur), tg = lugar(e.b), main = R.res.U[id].main, tmain = R.res.U[e.b].main;
      const gap = (tmain ? (main ? 206 : 160) : 100) * RS, fx = tg.x - l.dir * gap - l.x, fy = (pies(e.b) - pies(id)) * .6;
      const a = main && tmain ? (k < .38 ? ease(k / .38) : k < .58 ? 1 : 1 - ease((k - .58) / .42)) : (k < .45 ? ease(k / .45) : 1 - ease((k - .45) / .55));
      if (e.tajo === 1) { const b = k < .42 ? Math.pow(k / .42, 2.2) : k < .6 ? 1 : 1 - ease((k - .6) / .4); o.x = l.x + fx * b; o.y = pies(id) + fy * b - Math.sin(Math.min(1, b) * Math.PI * .5) * 46 * RS * (k < .6 ? 1 : b); }   /* g57e · embestida volando, acelera hasta el golpe */
      else { o.x += fx * a; o.y += fy * a; }
    }
    /* g57e · choque de súper básicos: la del Tajo va volando al medio; la de la Onda se queda */
    if (e && R.t >= 0 && e.k === 'choca' && (e.t === 'tajos' || e.t === 'tajoHech') && (e.a === id || e.b === id) && R.res.U[id].main && ((e.ta || [])[id === e.a ? 0 : 1]) === 1) {
      const k = Math.min(1, R.t / R.dur), b = k < .46 ? Math.pow(k / .46, 2.2) : k < .62 ? 1 : 1 - ease((k - .62) / .38), fx = W * .5 - l.dir * W * .08 - l.x; o.x = l.x + fx * b; o.y = pies(id) - Math.sin(Math.min(1, b) * Math.PI * .5) * 46 * RS; }
    return o;
  }
  function rigStep(dt) {
    if (!R || !R.rig) return;
    rfxStep(dt);
    for (const id in R.rig) {
      const c = R.rig[id], o = rigPos(id); c.x = o.x; c.y = o.y;
      const u = R.res.U[id], hp = R.hp[id] == null ? u.max : R.hp[id]; c.cara = u.main && hp / u.max < .3 ? 'triste' : null;
      NWRIG.stepChar(c, dt);
      if (R.tajo && R.tajo.tipo === 1 && R.tajo.a === id && !R.tajo.hit) { R.tajo.hist.push([c.x, c.y]); if (R.tajo.hist.length > 14) R.tajo.hist.shift(); }   /* g57e · para las copias que deja atrás */
    }
  }
  function rigSombra(c) {
    const lift = Math.max(0, -((c.cur && c.cur.root && c.cur.root.y) || 0)) / 60, k = Math.max(.35, 1 - lift), rx = (c.def.kind === 'mantis' ? 74 : 50) * c.s * k;
    const x = c.x + ((c.cur && c.cur.root && c.cur.root.x) || 0) * c.s * c.dir, gr = g.createRadialGradient(x, c.y, 0, x, c.y, rx);
    gr.addColorStop(0, 'rgba(18,8,2,' + (.55 * k) + ')'); gr.addColorStop(1, 'rgba(18,8,2,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, c.y + 1, rx, rx * .28, 0, 0, 6.283); g.fill();
  }
  function rigDibuja(c, t, ox, oy) {
    if (c.fuera) return;
    const d = NWRIG.DPR, T0 = g.getTransform();
    /* el motor dibuja en píxeles reales: le pasamos el corrimiento del temblor */
    const x0 = c.x, y0 = c.y; c.x = x0 + ox; c.y = y0 + oy;
    NWRIG.drawChar(g, c); c.x = x0; c.y = y0;
    g.setTransform(T0);
    /* la luz de la panza ilumina alrededor y el piso */
    if (c.def.glowBone && c.M) {
      const p = NWRIG.worldPoint(c, c.def.glowBone, ...c.def.glowAt), r = 70 * c.s * (1 + .08 * Math.sin(t * 3)), col = c.def.look.glow;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.drawImage(glow(col, 64), p[0] - r, p[1] - r, r * 2, r * 2);
      g.globalAlpha = .16; g.drawImage(glow(col, 64), p[0] - r * 1.3, c.y - r * .35, r * 2.6, r * .7); g.restore();
    }
    /* estela del arma */
    const now = c.clock || 0, L = (c.trail || []).filter(q => now - q.t < .13); c.trail = L;
    if (L.length > 1) {
      const col = c.def.kind === 'mantis' ? '#C8FF9E' : (c.trailCol || '#FFB3CE');
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
      for (let i = 1; i < L.length; i++) {
        const a = L[i - 1], b = L[i], k = i / L.length, age = 1 - (now - b.t) / .13;
        g.globalAlpha = .5 * k * age; g.fillStyle = col; g.beginPath(); g.moveTo(a.tip[0] + ox * d, a.tip[1] + oy * d); g.lineTo(b.tip[0] + ox * d, b.tip[1] + oy * d); g.lineTo(b.base[0] + ox * d, b.base[1] + oy * d); g.lineTo(a.base[0] + ox * d, a.base[1] + oy * d); g.closePath(); g.fill();
        g.globalAlpha = .95 * k * age; g.strokeStyle = '#FFFFFF'; g.lineWidth = 4 * d * k; g.beginPath(); g.moveTo(a.tip[0] + ox * d, a.tip[1] + oy * d); g.lineTo(b.tip[0] + ox * d, b.tip[1] + oy * d); g.stroke();
      }
      g.restore();
    }
  }

  /* ---------- entrega 3: cada arma con su ataque y su efecto ---------- */
  const ARMA_CLIP = { espina: 'slash', ramita: 'staff', pluma: 'stab', aguijon: 'stab', bellota: 'heavy', piedra: 'heavy', pinza: 'claw', gota: 'throw', petalo: 'bash' };
  const VUELO = .28;   /* lo que tarda la gota en llegar */
  function impactoDe(clip) { const c = NWCLIPS[clip]; if (!c || !c.ev) return .27; const s = c.ev.find(x => x[1] === 'soltar'); if (s) return s[0] + VUELO; const i = c.ev.find(x => x[1] === 'impacto'); return i ? i[0] : .27; }
  const tiraLejos = c => !!(c && c.arma && ARMAS[c.arma] && ARMAS[c.arma].tira);
  function blanco(id) {
    const r = R.rig && R.rig[id];
    if (r && r.M) return r.def.kind === 'mantis' ? NWRIG.worldPoint(r, 'thorax', 10, -40) : NWRIG.worldPoint(r, 'torso', 4, -40);
    const o = pose(id, R.tt || 0); return [o.x, o.y - (R.res.U[id].main ? 50 : 4)];
  }
  const RFX = [];
  function tiraGota(c, b) {
    c.sinGota = 1; const T0 = NWPZ.ARMA_TIP.gota[0], a = NWRIG.worldPoint(c, 'weapon', T0[0], T0[1] + 20), z = blanco(b);
    RFX.push({ k: 'gota', x: a[0], y: a[1], x0: a[0], y0: a[1], x1: z[0], y1: z[1], t: 0, d: VUELO / Math.max(1, R.vel), s: c.s });
  }
  function golpeFx(arma, b, crit) {
    const [x, y] = blanco(b), U = R.res.U[b], piso = R.rig && R.rig[b] ? R.rig[b].y : lugar(b).y + 20, n = crit ? 1.5 : 1, S0 = RS;
    const lluvia = (k, cols, cant, v) => { for (let i = 0; i < Math.round(cant * n); i++) RFX.push({ k, x, y, vx: rnd(-1, 1) * v, vy: rnd(-1.4, -.2) * v, rot: rnd(0, 6), vr: rnd(-12, 12), t: 0, d: rnd(.6, 1.1), s: rnd(.7, 1.3) * S0 / .5, col: cols[i % cols.length] }); };
    const anillo = col => RFX.push({ k: 'ring', x, y: piso, t: 0, d: .45, s: S0 / .5, col });
    if (arma === 'espina' || arma === 'petalo') lluvia('petal', ['#FF8DB5', '#FFC2D8', '#E0457E'], arma === 'espina' ? 10 : 7, 230);
    if (arma === 'petalo') anillo('rgba(255,180,210,');
    if (arma === 'pluma') lluvia('feather', ['#FFFFFF', '#DDEBFA'], 7, 170);
    if (arma === 'ramita') lluvia('leaf', ['#8FD45E', '#5AB040', '#C6EE8C'], 9, 210);
    if (arma === 'mantis') lluvia('leaf', ['#C9772E', '#F2B25A', '#8FCB4A'], 9, 220);
    if (arma === 'aguijon') { P.burst(x, y, '#FFD86A', 16, 300, .4, 6); lluvia('bit', ['#FFD86A', '#E89A2A'], 5, 200); }
    if (arma === 'bellota') { anillo('rgba(201,165,122,'); lluvia('bit', ['#7A4A22', '#C9925A', '#A9744A'], 8, 240); P.burst(x, piso, '#C9A57A', 10, 160, .5, 9); }
    if (arma === 'piedra') { anillo('rgba(180,190,195,'); lluvia('bit', ['#A2B0B4', '#6E7A80', '#E6ECEC'], 8, 240); RFX.push({ k: 'stars', id: b, t: 0, d: 1.1, s: S0 / .5 }); }
    if (arma === 'pinza') { P.burst(x, y, '#7FC4FF', 14, 260, .4, 7); lluvia('bit', ['#2E6EB8', '#7FC4FF', '#D6B8FF'], 6, 220); }
    if (arma === 'gota') { lluvia('drop', ['#BFF0FF', '#7FD0F2', '#FFFFFF'], 14, 260); P.burst(x, y, '#9FE8FF', 12, 200, .4, 8); }
    if (arma === 'puño') P.burst(x, y, '#FFFFFF', 8, 180, .3, 6);
  }
  function rfxStep(dt) {
    for (let i = RFX.length - 1; i >= 0; i--) {
      const f = RFX[i]; f.t += dt; if (f.t >= f.d) { RFX.splice(i, 1); continue; }
      if (f.k === 'gota') { const u = f.t / f.d; f.x = lerp(f.x0, f.x1, u); f.y = lerp(f.y0, f.y1, u) - Math.sin(u * Math.PI) * 40 * f.s / .5; continue; }
      if (f.vx != null) { f.vy += (f.k === 'feather' || f.k === 'leaf' ? 260 : 620) * dt; f.vx *= f.k === 'feather' ? .96 : .985; f.x += f.vx * dt; f.y += f.vy * dt * (f.k === 'feather' ? .35 : .55); f.rot += f.vr * dt; }
    }
  }
  function rfxDraw() {
    for (const f of RFX) {
      const u = f.t / f.d, a = Math.min(1, (1 - u) * 2.2);
      g.save(); g.globalAlpha = a;
      if (f.k === 'gota') {
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(glow('#9FE8FF', 32), f.x - 18, f.y - 18, 36, 36); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        const r = 9 * f.s / .5; g.fillStyle = '#BFF0FF'; g.strokeStyle = '#1F2D1E'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, r, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x - r * .35, f.y - r * .35, r * .3, 0, 6.283); g.fill();
      } else if (f.k === 'ring') {
        g.strokeStyle = f.col + (1 - u) * .8 + ')'; g.lineWidth = 4 * (1 - u) + 1; g.beginPath(); g.ellipse(f.x, f.y, (20 + 90 * ease(u)) * f.s, (6 + 22 * ease(u)) * f.s, 0, 0, 6.283); g.stroke();
      } else if (f.k === 'stars') {
        const c = R.rig && R.rig[f.id], p = c && c.M ? NWRIG.worldPoint(c, 'head', 6, -110) : blanco(f.id);
        for (let j = 0; j < 3; j++) { const an = R.tt * 6 + j * 2.09, x = p[0] + Math.cos(an) * 22 * f.s, y = p[1] + Math.sin(an) * 7 * f.s; g.fillStyle = '#FFE14D'; g.strokeStyle = '#1F2D1E'; g.lineWidth = 1.4; g.beginPath(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? 2.6 * f.s : 6 * f.s, aa = q * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); g.stroke(); }
      } else {
        g.translate(f.x, f.y); g.rotate(f.rot); const k = f.s; g.scale(k, k * (f.k === 'petal' || f.k === 'leaf' ? Math.abs(Math.cos(f.rot * 1.3)) * .8 + .25 : 1));
        g.fillStyle = f.col; g.strokeStyle = 'rgba(31,45,30,.6)'; g.lineWidth = 1.2;
        if (f.k === 'petal') { g.beginPath(); g.ellipse(0, 0, 7, 4, 0, 0, 6.283); g.fill(); g.stroke(); }
        else if (f.k === 'leaf') { g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(0, -6, 7, 0); g.quadraticCurveTo(0, 6, -7, 0); g.fill(); g.stroke(); }
        else if (f.k === 'feather') { g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -5, 9, 0); g.quadraticCurveTo(0, 3, -9, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke(); }
        else if (f.k === 'drop') { g.beginPath(); g.arc(0, 0, 3.4, 0, 6.283); g.fill(); }
        else { g.beginPath(); g.moveTo(-4, -3); g.lineTo(4, -2); g.lineTo(3, 4); g.lineTo(-3, 3); g.closePath(); g.fill(); g.stroke(); }
      }
      g.restore();
    }
  }

  /* íconos de las armas con el arte nuevo (vitrinas, colección, premios); a 48 px o menos, la versión sin detalles finos */
  const ICOARMA = {};
  function iconoArma(id, sil, px) {
    if (typeof PELEA !== 'undefined' && PELEA && PELEA.ARMA[id] && !sil) { const k0 = 'n:' + id; if (!ICOARMA[k0]) { const im = new Image(); im.src = PELEA.icono(id); ICOARMA[k0] = im; } return ICOARMA[k0]; }
    const simple = (px || 128) <= 48, k = id + (sil ? ':s' : '') + (simple ? ':m' : '');
    if (ICOARMA[k]) return ICOARMA[k];
    const pz = NWPZ.ARMAS_PZ[id]; if (!pz) return null;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(NWPZ.iconSvg(pz(simple), 160, NWPZ.ARMA_ICO[id] || 0, sil));
    return ICOARMA[k] = im;
  }
  function miniArma(id, px, sil) {
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = px * d; c.height = px * d; c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true');
    if (sil) c.classList.add('sil');
    const im = iconoArma(id, sil, px), pinta = () => { const g2 = c.getContext('2d'); g2.clearRect(0, 0, c.width, c.height); g2.drawImage(im, 0, 0, c.width, c.height); };
    if (im.complete && im.naturalWidth) pinta(); else im.addEventListener('load', pinta, { once: true });
    return c;
  }

  /* g45 · la luciérnaga es la protagonista: más grande (antes H × ,205) y los compañeros siempre más chicos que ella */
  const HL = () => Math.min(H * (W < 600 ? .3 : .27), W * (W < 600 ? .22 : .36));   /* g60 · en el celu: un poco más chicas y con más campo entre ellas */   /* g55 · en el celu, más chicas (antes casi se tocaban) */
  function lugar(id) {
    const u = R.res.U[id], sd = (R.lado && R.lado[id]) || u.side0 || u.side, A = sd === 'A', dir = A ? 1 : -1;   /* g42 · el compañero domado se cambia de lado recién cuando pasa */
    const piso = H * ((R && R.escD && R.escD.piso) || .78), sM = Math.min(.4, W / 1080);   /* g45 · al centro del tocón, no en el borde */
    if (u.main) return { x: W * (W < 600 ? (A ? .2 : .8) : (A ? .31 : .69)),   /* g55 · en el celu, más separadas */ y: piso - 55 * (sM / .361) - ((R && R.alt && R.alt[id]) || 0), dir, s: sM, alt: (R && R.alt && R.alt[id]) || 0 };   /* g46 · combate aéreo */
    const ladoDe = k => (R.lado && R.lado[k]) || R.res.U[k].side0 || R.res.U[k].side, i = Object.keys(R.res.U).filter(k => ladoDe(k) === sd && !R.res.U[k].main).indexOf(id);
    const sP = HL() * .46 / 50, hP = 50 * sP;   /* el «quieta» del compañero mide 46 % de la luciérnaga */
    return { x: W < 600 ? W * (A ? .065 : .935) + dir * (i % 2) * W * .04 + dir * Math.floor(i / 2) * W * .015 : W * (A ? .15 : .85) - dir * (i % 2) * W * .045 + dir * Math.floor(i / 2) * W * .02,   /* g55 · en el celu, en los bordes */ y: piso + H * .045 + (i % 3) * H * .025 - hP * .5, dir, s: sP };
  }
  async function pelear(rival, enCopa, rep) {   /* g114 · rep = repetición guardada (mismas luchadoras, misma semilla y escenario: la pelea sale igual) */
    const t = T || await cargar(); const key = 't:' + rival.key;   /* g105 · ya no se arma la luciérnaga de estudio de cada una: pelean los insectos y la pelea empieza antes */
    const yoD = rep ? rep.yo : { ln: nombreYo(), av: YO.yo.av, b: [], hs: (t.hs || t.ficha.hs || []).filter(id => SP[id]), f: t.ficha, u: (YO && YO.u) || 'cometa' };   /* H1: en la Copa salen todos sus hechizos, al azar · g38: u = su Definitivo (Despertar de la Mantis) */
    const seed = rep ? rep.sd >>> 0 : hs(rival.key + ':' + Date.now()), escK = rep && ESC[rep.esc] ? rep.esc : Object.keys(ESC)[seed % 6];   /* g45 · un escenario al azar en cada pelea */
    await escListo(escK, 2500);
    const res = simular(yoD, rival, seed);
    try { if (typeof SENSA !== 'undefined') SENSA.limpia(); if (typeof VFX !== 'undefined' && VFX.pedirSQ) VFX.pedirSQ(['bom_orbe', 'ort_proy', 'inf_met2']); if (typeof AESP !== 'undefined') { AESP.reset(); AESP.pedir([...new Set(res.ev.filter(x => x.k === 'ae').map(x => x.ae))]); } } catch (e) {}   /* g70 · g79: piezas pintadas de los disparos básicos */
    try { if (typeof ULTIS !== 'undefined') { if (ULTIS.limpia) ULTIS.limpia(); ULTIS.precarga([].concat(...Object.values(res.U).map(u => u.sp || []))); } } catch (e) {}   /* g58 · g59: y se borra lo que quedó de la pelea anterior */
    try { if (!window.CAMP && typeof VFX !== 'undefined' && VFX.pedirSQ) VFX.pedirSQ(['cvuelo', 'cvuelo2', 'cvuelo3', 'cpose']); } catch (x) {}   /* g57g · g57h · poses pintadas */
    try { if (typeof VFX !== 'undefined' && VFX.pedirSQ && res.ev.some(e => e.tajo || (e.k === 'choca' && (e.t === 'tajos' || e.t === 'tajoHech')))) VFX.pedirSQ(['tajo_estela', 'tajo_corte', 'tajo_polvo']); } catch (x) {}   /* g57c */
    try { if (typeof VFXR !== 'undefined' && VFXR.pedir) VFXR.pedir(res.ev.map(e => e.sp).concat(res.ev.map(e => e.sp2), res.ev.map(e => e.invPone))); } catch (x) {}   /* g56 · se bajan solo las hojas de los poderes de esta pelea */
    if (window.CAMP) { CAMP.pide(res.U.A0.ty); if (!rival.jefe) CAMP.pide(res.U.B0.ty); } if (PELEA && PELEA.pidePet) Object.values(res.U).forEach(u => { if (!u.main && u.pet) PELEA.pidePet(u.pet); });   /* g103 */
    if (!rep) repGuarda({ t: Date.now(), sd: seed, esc: escK, yo: yoD, riv: repRiv(rival), copa: !!enCopa, jefe: rival.jefe ? 1 : 0, gana: res.gana, n: res.ev.length });
    R = { dsK: {}, rep: rep || null, jefe: rival.jefe || '', esc: escK, escD: ESC[escK], res, i: -1, t: 0, dur: 0, vel: 1, rival, key, enCopa, hp: res.ev.length ? Object.assign({}, res.ev[0].hp) : {}, anim: {}, txt: [], fin: false, ko: '', w: { A: '', B: '' }, shake: 0, nums: [], tt: 0 };
    for (const id in res.U) R.hp[id] = res.U[id].max;
    const tyL = (k, lv) => 'Nivel ' + lv + (TIPOS[k] ? ` · <span class="tzlt" style="color:${TIPOS[k].c}">${emblema(k, 18)}${esc(CAMP.nombre(k))}</span>` : '');   /* g45 · tipo en la pelea */
    $('tzAn').textContent = yoD.ln; $('tzAl').innerHTML = rep ? tyL(yoD.f.ty, yoD.f.lv) : tyL(t.ty || (t.ficha && t.ficha.ty), t.lv); $('tzBn').textContent = rival.ln; $('tzBl').innerHTML = tyL(rival.f.ty, rival.f.lv);
    hudPelea(res);
    $('tzLog').innerHTML = ''; $('tzVel').textContent = '×1'; $('tzFin').classList.remove('on'); $('tzNiv').classList.remove('on');
    await full(true); mostrar('sTzPel'); ({ g, w: W, h: H } = setupCanvas(cv)); BG = null; P.a = []; await rigPrep(rival, key);
    if (rep) log(rep.esp ? `<b style="color:#FFE38A">▶ Copa del día · ${esc(rep.ronda || '')}: ${esc(yoD.ln)} contra ${esc(rival.ln)}</b>` : '<b style="color:#8FD3FF">▶ Repetición</b>');
    log(rival.jefe ? `<b style="color:#B48BFF">¡Jefe del día: ${esc(rival.ln)}! · ${({ facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' })[rival.dif] || ''}</b>` : enCopa ? `<b style="color:#FFCB3D">Copa del día · ronda ${(COPA ? COPA.r : 0) + 1}</b>` : `¡Empieza la pelea en el Tocón!`);
    on = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  /* g45 · QUÉ HACE CADA COSA (para quien recién empieza): la primera vez que pasa algo en la pelea, debajo va una explicación corta */
  const TL_TIPO = { viento: ['agil', 6], carga: ['fuerte', 1], terremoto: ['fuerte', 12], revive: ['domadora', 1], doma: ['domadora', 6], muralla: ['guardiana', 12], rocio: ['sanadora', 1], luna: ['sanadora', 12] };
  const talTxt = (ty, id, lv) => { const T = TIPOS[ty], x = TALC.uno(ty, id); if (!T || !x) return ''; const z = TALC.lista(ty, lv || 50).find(q => q.x.id === id); return `<b style="color:${T.c}">${esc(x.n)}</b> · talento de ${esc(CAMP.rol(ty))}${z && z.r ? ' (rango ' + z.rom + ')' : ''}: ${esc(z ? z.txt : x.t(x.v[0]))}`; };
  const EST = { quema: 'Quemada: pierde un poco de vida en cada turno, durante 3 turnos.', quieta: 'Quieta: pierde su próximo turno (congelada, dormida, mareada o atrapada).', ciega: 'Ciega: sus 2 golpes siguientes pueden fallar.' };
  const P46 = { muro: 'Muro de piedra: queda clavado en el suelo unos 30 s (6 turnos) o hasta que le den 4 golpes. Frena todo lo que llega de frente, pero no lo que cae del cielo.', planta: 'Planta carnívora: crece en el suelo y le dispara sola a la rival durante unos 30 segundos.', torreta: 'Torreta de cristal · Pulso de la vida: suelta 10 ondas, una por turno. Cada una pega a todas las rivales, les baja un 3 % más la defensa (hasta 30 %) y cura a toda su familia.',
    multi: 'Ráfaga de poder: varios golpes seguidos; cada uno se puede esquivar.', vul: 'Defensa rota: recibe 35 % más de daño y no puede bloquear (Roca gigante: 2 turnos · Vórtice del vacío: 3 turnos, con el portal pegado al pecho).', lento: 'Lenta (Reloj de arena): pierde casi un turno y su próximo hechizo tarda más.', veneno: 'Envenenada: pierde vida en cada turno durante 4 turnos.', esqY: 'Pluma celestial: además del golpe, esquiva seguro el próximo ataque.',
    combo: 'Combo: a veces encadena 3 a 5 básicos rápidos (alas, puños y bolas de luz, o su arma). Con más rapidez, más combos.' };
  const ESP45 = { chasquido: 'Chasquido · Triple juicio: tres explosiones, cada una más fuerte (Destello, Ruptura y Cataclismo). Si la Ruptura pega, el Cataclismo hace un 30 % más, y el primero a veces le apaga el próximo hechizo.', esponja: 'Esponja de luz: los 2 hechizos siguientes que le tiren pierden el 60 % del daño; la mitad vuelve como cura y la mitad carga su Definitivo.',
    pasoluz: 'Paso de luciérnaga: se deshace en luciérnagas y los 3 ataques siguientes la atraviesan.', atrapadora: 'Burbuja atrapadora: la rival flota 2 turnos sin hacer nada; un golpe la revienta antes y pega 50 % más.',
    urraca: 'Urraca de luz: le copia un hechizo a la rival para usarlo una vez (o se lo deja gastado). Un robo por pelea.' };
  const APOYO_TX = { escudo: 'Escudo: frena el próximo daño que reciba su luciérnaga.', cura: 'Cura: le devuelve un poco de vida a su luciérnaga.', carga: 'Carga del Definitivo: cuando llega al 100 %, su luciérnaga tira su Definitivo.', furia: 'Furia: sus 2 golpes siguientes pegan mucho más.', veneno: 'Veneno: la rival pierde vida en cada turno durante 3 o 4 turnos.', ciega: 'Ciega: sus 2 golpes siguientes pueden fallar.', atrapa: 'Atrapada: pierde su próximo turno.' };
  const CIELO_TX = { fruta: 'Fruta de luz: cura más cuanto menos vida le queda.', escudo: 'Escudo de hoja: bloquea entero el próximo hechizo que le tiren.', estrella: 'Estrella fugaz: sus 2 golpes siguientes pegan 60 % más.', trebol: 'Trébol: esquiva seguro el próximo ataque.' };
  function explica(e) {
    const u = R.res.U[e.a] || {}, petN = id => { const x = R.res.U[id]; return x && MASC[x.pet] ? MASC[x.pet] : null; };
    switch (e.k) {
      case 'hech': {
        if (e.apagado) return ['apagado', 'Un Chasquido le apagó este hechizo: lo pierde sin que pase nada.'];
        if (e.maldita) return ['maldita', 'Sombras vivientes: queda maldita. Sus próximos 3 hechizos pegan menos y por 3 turnos no esquiva ni bloquea.'];
        if (e.espejo) return ['espejoA', 'Espejo de luna: sale solo cuando le tiran un hechizo y se lo devuelve entero (no siempre llega a tiempo).'];
        if (e.drena) return ['drena', 'Lanza fantasma: le chupa vida (la que lo tira se la queda) y la deja sangrando unos turnos.'];
        if (e.robaT) return ['robaT', 'Martillo alado: la deja aturdida (pierde su turno) y la que lo tira vuelve a actuar enseguida.'];
        if (ESP45[e.sp]) return ['h:' + e.sp, ESP45[e.sp]];
        if (e.muroPone) return ['muro', P46.muro]; if (e.invPone) return ['inv:' + e.invPone, P46[e.invPone]]; if (e.hits) return ['multi', P46.multi];
        if (e.vul) return ['vul', P46.vul]; if (e.lento) return ['lento', P46.lento]; if (e.esqY) return ['esqY', P46.esqY]; if (e.m === 'veneno') return ['veneno', P46.veneno];
        if (e.doble) return ['doble', talTxt('maga', 6)]; if (e.eco && u.ty === 'maga') return ['eco', talTxt('maga', 6)];
        if (e.eco) return ['ecoL', 'Eco de agua (ayuda de la Libélula): a veces tira otro hechizo enseguida.'];
        if (e.esp) return ['esp', ESP45.esponja];
        const fx = efecto(e.sp); if (AREA[e.sp]) return ['area', 'Lluvia: cae sobre todas las del otro lado, también sobre los compañeros.'];
        if (fx.m && EST[fx.m] && e.d) return ['m:' + fx.m, EST[fx.m]]; if (fx.heal) return ['heal', 'Hechizo de cura: recupera vida.'];
        if (fx.sh) return ['sh', 'Escudo: frena el daño hasta que se gasta.']; if (fx.cl) return ['cl', 'Clones: cada clon se come un ataque entero.'];
        if (e.parp) return ['parp', 'Parpadeo (talento): esquiva muchos más hechizos.']; if (e.esp) return ['esp', ESP45.esponja];
        return ['hech', 'Hechizo: un poder especial. Cada luciérnaga tira los suyos solos, al azar, y cada uno hasta 2 veces por pelea.']; }
      case 'talento': { const u0 = R.res.U[e.a] || {}; return ['t:' + e.t, talTxt(u0.ty, e.t, u0.lv)]; }
      case 'tiros': return e.S.some(x => x.r === 'refl') ? ['refl', 'Reflejo: al cubrirse, a veces devuelve el disparo. Pasa más con mucha agilidad, siendo Guardiana o con el escudo de pétalo.'] : ['tiros', 'Tiroteo de luz: a veces tiran ráfagas de 3 a 8 disparos de lejos. Si las dos disparan a la vez, muchos tiros chocan en el aire.'];
      case 'rafaga': return ['rafaga', talTxt('agil', 1)];
      case 'combo': return ['combo', P46.combo]; case 'invoca': return ['inv:' + e.t, P46[e.t]];
      case 'escudo': if (e.luz) return ['luz', talTxt('guardiana', 1)]; if (e.gran) return ['gran', 'Armadura dorada (Escarabajo dorado): una vez por pelea, un escudo grande cuando su luciérnaga está por caer.']; if (e.a && petN(e.a)) return ['esc:' + R.res.U[e.a].pet, esc(petN(e.a).n) + ': ' + esc(petN(e.a).d)]; return null;
      case 'veneno': return ['veneno', APOYO_TX.veneno]; case 'sangra': return ['sangra', 'Sangrado (Lanza fantasma): pierde vida al empezar cada uno de sus turnos.']; case 'marca': return ['marca', 'Marca de luz (Haz de los Eones): explota al empezar su próximo turno.']; case 'quema': return ['quema', EST.quema]; case 'quieta': return e.flota ? ['burb', ESP45.atrapadora] : ['quieta', EST.quieta];
      case 'cielo': return ['c:' + e.o, '¡Ayuda del cielo! Cae cerca de la que va perdiendo. ' + CIELO_TX[e.o]];
      case 'apoyo': { const m = petN(e.a); return ['ap:' + e.t, (m ? esc(m.n) + ' ayuda. ' : '') + (APOYO_TX[e.t] || '')]; }
      case 'choque': return ['choque', 'Choque en el aire: dos hechizos que viajan se encuentran. Según su fuerza y su elemento, explotan, se cruzan, se anulan o gana uno.'];
      case 'frenesi': return e.ini ? ['frenesi', 'Frenesí: una vez por pelea, durante unos segundos, las dos se olvidan de los hechizos y se tiran básicos a toda velocidad.'] : null;
      case 'buff': return e.t === 'elec' ? ['buffE', 'Cuerpo eléctrico: una vez por pelea. Durante sus 5 golpes siguientes tiene muchos más críticos. Les sale más a las Ágiles, Fuertes y Magas.'] : ['buffA', 'Viento protector: una vez por pelea. Ondas de aire azul: los 5 golpes siguientes que recibe le hacen 30 % menos y esquiva más. Les sale más a las Guardianas, Sanadoras y Domadoras.'];
      case 'choca': if (e.t === 'tajos' || e.t === 'tajoHech') return ['chocaT', 'Choque de súper básicos: si un Tajo o una Onda de luz se encuentra con el de la rival (o con uno de sus hechizos), chocan en el medio con una onda expansiva de viento. Nadie recibe daño y cargan su Definitivo.'];
        return ['choca', 'Choque de golpes: puño contra puño o bola contra bola. Nadie recibe daño y las dos se curan o cargan su Definitivo.'];
      case 'aliento': return ['aliento', 'Último aliento: con poca vida pega 50 % más fuerte y esquiva más. ¡La pelea se puede dar vuelta!'];
      case 'pocion': return ['pocion', 'Poción de rocío: una por pelea; se la toma sola cuando le queda poca vida.'];
      case 'ult': return e.carga ? ['ultc', 'Definitivo: el poder más fuerte. Se carga con los golpes que chocan y con la ayuda de los compañeros.'] : ['desp', 'Despertar (Mantis): con poca vida, su luciérnaga tira su Definitivo una vez.'];
      case 'contra': return ['contra', 'Contraataque: después de esquivar, a veces devuelve el golpe enseguida.'];
      case 'cae': return ['cae', 'Se le cayó el arma: sigue con aletazos y puñetazos hasta sacar otra.'];
      case 'saca': return ARMAS[e.arma] ? ['saca', 'Arma: con un arma en la mano sus golpes pegan más. ' + esc(ARMAS[e.arma].n) + (ARMAS[e.arma].d ? ': ' + esc(ARMAS[e.arma].d) : '') ] : null;
      case 'atrapaArma': case 'rebota': return ['manos', 'Manos de urraca (talento): cuando a la rival se le cae el arma, a veces la atrapa y la usa en sus 2 golpes siguientes.'];
      case 'aire': return ['aire', 'Segundo aire (talento): una vez por pelea, con poca vida se cura un 25 %.'];
      case 'bola': if (e.falla) return ['ciega', EST.ciega]; if (e.refl) return ['refl', 'Reflejo: al cubrirse, a veces devuelve el disparo. Pasa más con mucha agilidad, siendo Guardiana o con el escudo de pétalo.']; return ['bola', 'Bola de luz: un ataque de lejos con la luz de sus alas.'];
      case 'golpe': case 'aletazo': case 'pica':
        if (e.ultimo) return ['ultimo', 'Golpe final: la que cae, a veces se lleva a la otra si le quedaba muy poca vida. Las dos quedan K.O.: ¡empate! (En la Copa del día gana la que hizo más daño.)'];
        if (e.tajo === 2) return ['onda', 'Onda de luz: el súper básico de lejos. Carga el golpe con chispazos y lo lanza como una onda dorada. Pega 70 % más y cuesta el doble esquivarlo.'];
        if (e.tajo) return ['tajo', 'Tajo de luz: el súper básico cuerpo a cuerpo. Se lanza volando a toda velocidad y corta con una medialuna de luz. Pega 70 % más y cuesta el doble esquivarlo. Entre los dos súper básicos, casi siempre salen 3 por pelea.'];   /* g57c */
        if (e.veneno) return ['veneno', APOYO_TX.veneno]; if (e.moja) return ['moja', 'Mojada (Libélula): el próximo golpe contra ella pega 25 % más.']; if (e.atrapa) return ['atrapa', 'Atrapada en la red (Tejedora): pierde su próximo turno.'];
        if (e.arco) return ['arco', 'Tajo en arco (Mantis): también les pega a todas las demás del otro lado.']; if (e.ataja) return ['ataja', 'Bellotín ataja con su escudo algunos golpes que van a su luciérnaga.'];
        if (e.tp) return ['tp', ESP45.pasoluz]; if (e.muralla) return ['muralla', talTxt('guardiana', 12)]; if (e.espinas) return ['espinas', talTxt('guardiana', 6)]; if (e.cargado) return ['carga', talTxt('fuerte', 1)];
        if (e.bloq) return ['bloq', 'Bloqueo: frena el 70 % del golpe (con más agilidad, bloquea más).']; if (e.falla) return ['ciega', EST.ciega]; if (e.esq) return ['esq', 'Esquiva: cuanta más agilidad, más golpes esquiva.'];
        if (e.multi) return ['multi', 'Lagartija: después de pegar, a veces pega otra vez (hasta 3 seguidas).']; return null;
    }
    return null;
  }
  function log(h, ex) { if (!h) return; const L = $('tzLog'), p = document.createElement('p'); p.innerHTML = h;
    if (ex && ex[1]) { R.vistoEx = R.vistoEx || {}; if (!R.vistoEx[ex[0]]) { R.vistoEx[ex[0]] = 1; const x = document.createElement('span'); x.className = 'tzex'; x.innerHTML = '<i aria-hidden="true">i</i><span>' + ex[1] + '</span>'; p.appendChild(x); } } const abajo = L.scrollHeight - L.scrollTop - L.clientHeight < 30; L.appendChild(p); while (L.children.length > 60) L.firstChild.remove(); if (abajo) L.scrollTop = L.scrollHeight; }   /* g42: guarda toda la pelea (se puede subir a leer) */
  const B = (id) => `<b style="color:${R.res.U[id].side === 'A' ? '#FFCB3D' : '#FF85B4'}">${esc(nm(id))}</b>`;
  function texto(e) {
    switch (e.k) {
      case 'golpe': if (e.ultimo) return `<b style="color:#FF85B4">¡Golpe final!</b> ${B(e.a)} cae, pero se lleva a ${B(e.b)} con ella · ${e.d}`;
        if (e.ataja) return `${B(e.ataja)} ataja el golpe de ${B(e.a)} con su escudo`; return e.esq ? `${e.tajo === 2 ? '¡Onda de luz! ' : e.tajo ? '¡Tajo de luz! ' : ''}${B(e.b)} esquiva el golpe` : e.clon ? `¡Era un clon de ${B(e.b)}!` : e.falla ? `${B(e.a)} no ve nada y falla` : `${e.tajo === 2 ? '<b style="color:#E0A21E">¡Onda de luz!</b> ' : e.tajo ? '<b style="color:#E0A21E">¡Tajo de luz!</b> ' : ''}${B(e.a)} ${e.tajo === 2 ? 'la lanza de lejos' : e.arma && ARMAS[e.arma] ? (e.arma === 'pluma' && !e.tajo ? 'le tira su bumerán' : e.arma === 'bellota' && !e.tajo ? 'le lanza una bellota' : e.arma === 'gota' && !e.tajo ? 'le sopla un dardo' : 'pega con ' + ARMAS[e.arma].n.toLowerCase()) : '¡da un puñetazo!'} · ${e.d}${e.crit ? ' ¡crítico!' : ''}${e.furia ? ' ¡con furia!' : ''}${e.bloq ? ` · ${B(e.b)} lo bloquea` : ''}${e.d2 ? ` · ¡y a la vuelta otra vez! · ${e.d2}` : ''}`;
      case 'aletazo': if (e.ataja) return `${B(e.ataja)} ataja el aletazo con su escudo`; return e.esq ? `${B(e.b)} esquiva el aletazo` : e.clon ? `¡Era un clon de ${B(e.b)}!` : e.falla ? `${B(e.a)} no ve nada y falla` : `${e.tajo ? '<b style="color:#E0A21E">¡Tajo de luz!</b> ' : ''}${B(e.a)} tira una ${ELN[e.el].toLowerCase()} con las alas · ${e.d}${e.crit ? ' ¡crítico!' : ''}${e.bloq ? ` · ${B(e.b)} lo bloquea` : ''}`;
      case 'pica': return e.esq ? `${B(e.b)} esquiva a ${B(e.a)}` : e.clon ? `${B(e.a)} ataca… ¡era un clon de ${B(e.b)}!` : e.muro2 ? `${B(e.a)} ataca · ¡el muro la frena!` : e.ataja ? `${B(e.ataja)} ataja el golpe con su escudo` : `${B(e.a)} ${e.multi ? '¡pega otra vez!' : e.roca ? 'le tira una piedra a ' + B(e.b) : e.rayo ? 'dispara su rayo dorado a ' + B(e.b) : e.arco ? '¡tajo en arco!' : 'ataca a ' + B(e.b)} · ${e.d}${e.duerme ? ' y la duerme' : ''}${e.atrapa ? ' y la atrapa en su red' : ''}${e.quema ? ' y la quema' : ''}${e.veneno ? ' y la envenena' : ''}${e.moja ? ' y la moja' : ''}${e.marea ? ' y la marea' : ''}${e.arco && e.arco.length ? ' (y a ' + e.arco.length + ' más)' : ''}`;
      case 'hech': { const s = SP[e.sp] || ULT[e.sp];
        /* g45 · habilidades especiales */
        if (e.apagado) return `${B(e.a)} quiere tirar <b>${esc(s ? s.n : e.sp)}</b>, pero <b style="color:#C9B8FF">¡un Chasquido se lo apagó!</b>`;
        const SN = x => esc((SP[x] || {}).n || x);
        if (e.espejo) return `${B(e.a)} tira <b>${esc(s ? s.n : e.sp)}</b> · <b style="color:#DDE6F0">¡${B(e.b)} lo devuelve con el Espejo de luna!</b> · ${e.refH} a ${B(e.a)}`;   /* g58 */
        if (e.corte && !e.esq) return `${B(e.a)} lanza el corte de la <b style="color:#FFE9A0">Espada sagrada</b> · ${e.d}${e.crit ? ' <b style="color:#FFE14D">¡crítico!</b>' : ''} · el corte sigue quemando`;   /* g65 */
        if (e.raiz && !e.esq) return `${B(e.a)} invoca las <b style="color:#8FCB4A">Raíces</b> · ${e.d} · la atrapan${e.cura ? ', le chupan ' + e.cura + ' de vida' : ''} y queda envenenada`;   /* g66 */
        if (e.marca) return `${B(e.a)} dispara el <b style="color:#FFE58A">Haz de los Eones</b> · ${e.d} · le deja una marca de luz en el pecho`;   /* g64 */
        if (e.drena && !e.esq) return `${B(e.a)} lanza la <b style="color:#FF4D6A">Lanza fantasma</b> · ${e.d} · le chupa ${e.drena} de vida${e.cura ? ' (se cura ' + e.cura + ')' : ''} · queda sangrando`;
        if (e.robaT && !e.esq) return `${B(e.a)} parte la tierra con el <b style="color:#FFCB3D">Martillo alado</b> · ${e.d} · ${B(e.b)} queda aturdida y pierde el turno`;
        if (e.muroPone) return `${B(e.a)} levanta un <b style="color:#E0C49A">Muro de piedra</b> · frena los 3 ataques siguientes`;
        if (e.invPone) return `${B(e.a)} invoca una <b style="color:${e.invPone === 'torreta' ? '#9FE8FF' : '#6FD05A'}">${e.invPone === 'torreta' ? 'Torreta de cristal' : 'Planta carnívora'}</b> · ${e.invPone === 'planta' ? 'le dispara sola unos 30 segundos' : 'ataca sola en sus 3 turnos siguientes'}`;
        if (e.hits) { const ok = e.hits.filter(x => x > 0).length; return `${B(e.a)} tira <b>${esc(s ? s.n : e.sp)}</b> · ${ok} de ${e.hits.length} ${ok === 1 ? 'pega' : 'pegan'}${e.d ? ' · ' + e.d : ''}${e.roba ? ' · le roba carga del Definitivo' : ''}${e.maldita ? ' · <b style="color:#B98CFF">queda maldita</b>' : ''}${e.quema ? ' · queda ardiendo' : ''}${e.lava ? ' · <b style="color:#FF8A3C">el suelo queda ardiendo</b>' : ''}${e.defB ? ' · le baja la defensa ×' + e.defB + (e.vul ? ' (defensa rota)' : '') : ''}${e.apaga ? ' · <b style="color:#FFD45A">le apaga el próximo hechizo</b>' : ''}${e.mald ? ' · (maldita: pega menos)' : ''}`; }
        if (e.espPone) return `${B(e.a)} se envuelve en una <b style="color:#FFD27A">Esponja de luz</b> · el próximo hechizo que le tiren pierde más de la mitad`;
        if (e.tpPone) return `${B(e.a)} usa <b style="color:#9FF0E0">Paso de luciérnaga</b> · se deshace en luciérnagas: los 3 ataques siguientes la atraviesan`;
        if (E45[e.sp] && !e.esq && !e.clon && !e.anula) {
          if (e.sp === 'chasquido') return `${B(e.a)} hace un <b>Chasquido</b> · ${e.d}` + (e.esp ? ` · ¡la esponja absorbe ${e.esp}!` : '') + (e.apaga ? ` · <b style="color:#C9B8FF">¡le apaga el próximo hechizo!</b>` : '');
          if (e.sp === 'atrapadora') return e.plop ? `${B(e.a)} tira una <b>Burbuja atrapadora</b> · ¡Plop! Se revienta sola` : `${B(e.a)} atrapa a ${B(e.b)} en una <b style="color:#8FD4FF">Burbuja atrapadora</b> · pierde 2 turnos (un golpe la revienta antes y pega más)`;
          if (e.sp === 'urraca') return e.robo ? `${B(e.a)} manda su <b>Urraca de luz</b> · <b style="color:#FFE9A0">¡le copia ${SN(e.robo)}!</b> (la puede usar una vez)` : e.bloqR ? `${B(e.a)} manda su <b>Urraca de luz</b> · le gasta ${SN(e.bloqR)} a ${B(e.b)}` : e.pico ? `La <b>Urraca de luz</b> de ${B(e.a)} ya robó: solo da un picotazo · ${e.d}` : `${B(e.a)} manda su <b>Urraca de luz</b> · ¡Uy! se trae una hoja seca`;
        }
        return (e.eco ? '<b style="color:#8FD4FF">¡Eco de agua!</b> ' : '') + `${B(e.a)} tira <b>${esc(s ? s.n : e.sp)}</b>` + (e.b && R.res && R.res.U[e.b] && !R.res.U[e.b].main ? ' contra ' + B(e.b) : '') + (e.ortH ? ' · ' + (e.ortH.length ? 'explotan las ortigas · ' + e.ortH.reduce((s2, h) => s2 + h[2], 0) + ' en total' : 'ninguna ortiga la alcanza') : '') + (e.bombH ? ' · ' + (e.bombH.length ? e.bombH.length + ' explosiones la alcanzan · ' + e.bombH.reduce((s2, h) => s2 + h[2], 0) + ' en total' : 'ninguna bomba la alcanza') : '') + (e.olaH ? ' · ' + e.olaH.map(h => B(h[0]) + (h[3] === 'muro' ? ' (la frena el muro)' : h[3] === 'esq' ? ' la esquiva' : ' ' + h[1] + (h[2] ? ' ¡crítico!' : ''))).join(' · ') : '') + (e.agj ? ' · la atrapa (' + e.agj[0] + ') y se estrella (' + e.agj[1] + ')' : '') + (e.cielo === 'inf' ? ' · <b style="color:#FF8A2A">se abre la entrada al infierno</b>' : e.cielo ? ' · <b style="color:#7FE8FF">el cielo se vuelve un campo de estrellas</b>' : '') + (e.cierra ? ' · la otra dimensión se cierra' : '') + (e.d ? ' · ' + e.d : '') + (e.area && e.area.length ? ' (y les cae a ' + e.area.length + ' más)' : '') + (e.m && e.d ? ({ quema: ' y la quema', quieta: ' y la deja quieta un turno', ciega: ' y la deja ciega' }[e.m] || '') : '') + (e.area && e.area.length ? '' : '') + (e.crit ? ' ¡crítico!' : '') + (e.doble ? ' · <b style="color:#B48BFF">¡doble conjuro!</b>' : '') + (e.cura ? ' · se cura ' + e.cura : '') + (e.sh ? ' · se cubre' : '') + (e.anula ? ' · ¡el escudo de hoja lo bloquea!' : '') + (e.esp ? ` · ¡la esponja absorbe ${e.esp}!` : '') + (e.muro2 ? ' · ¡el muro lo frena!' : '') + (e.vul ? ' · le rompe la defensa' : '') + (e.lento ? ' · la vuelve lenta' : '') + (e.m === 'veneno' && e.d ? ' · la envenena' : '') + (e.esqY ? ' · esquiva más' : '') + (e.esq ? (e.tp ? ' · ¡se deshace en luciérnagas y lo atraviesa!' : e.parp ? ' · <b style="color:#9FF0E0">¡Parpadeo!</b> lo esquiva' : e.suerte ? ' · ¡el trébol lo salva!' : ' · ¡lo esquiva!') : '') + (e.clon ? ' · ¡le pega a un clon!' : ''); }
      case 'despierta': { const x = dspK(e.t); return `${B(e.a)} despierta: <b style="color:${x ? x.c : '#FFD24A'}">${esc(x ? x.n : '')}</b>`; }
      case 'despFin': return `Se apaga el despertar de ${B(e.a)}.`;
      case 'choque': { const n1 = esc((SP[e.sp] || {}).n || e.sp), n2 = esc((SP[e.sp2] || {}).n || e.sp2), T = { kaboom: '¡Kaboom! Las dos reciben', cruzan: '¡Se cruzaron!', anulan: '¡Se anularon!', parcial: `¡Choque! Gana ${e.gana ? B(e.gana) : ''}`, rebote: `¡Rebotó! Gana ${e.gana ? B(e.gana) : ''}` }[e.t];
        return `<b>${n1}</b> y <b>${n2}</b> chocan en el aire · ${T}` + (e.dB ? ` · ${B(e.b)} −${e.dB}` : '') + (e.dA ? ` · ${B(e.a)} −${e.dA}` : ''); }
      case 'combo': { const ok = e.hits.filter(x => x > 0).length; return `<b style="color:#FFE38A">¡Combo de ${e.hits.length}!</b> ${B(e.a)} ${e.arma && ARMAS[e.arma] ? 'pega con ' + ARMAS[e.arma].n.toLowerCase() : 'tira alas, puños y bolas de luz'} · ${ok} ${ok === 1 ? 'golpe entra' : 'golpes entran'}${e.d ? ' · ' + e.d : ''}${e.hits.some(x => x === -1) ? ' · el muro frena' : ''}`; }
      case 'invoca': if (e.pulso) return `<b style="color:#9FE8FF">Pulso de la vida ${e.ola}/10</b> · la torreta de ${B(e.a)} pega${e.d ? ' ' + e.d : ''} a ${B(e.b)}${(e.hitsP || []).length > 1 ? ' y a sus compañeros' : ''}${e.def ? ' · defensa −' + e.def * 3 + ' %' : ''} · cura a su familia (${(e.curas || []).reduce((v, c) => v + c[1], 0)})${e.fin ? ' · la torreta se deshace en cristales' : ''}`;   /* g64 */
      case 'invoca': return `${e.t === 'torreta' ? 'La torreta de cristal' : 'La planta carnívora'} de ${B(e.a)} ${e.t === 'torreta' ? 'dispara' : 'le escupe'}` + (e.d ? ' · ' + e.d : e.muro2 ? ' · ¡el muro la frena!' : ' · ¡falla!') + (e.fin ? ' · y se va' : '');
      case 'chasq': { const ac = e.hits.filter(x => x > 0).length, nc = (e.crs || []).filter(Boolean).length; return `${B(e.a)} chasquea los dedos ${e.hits.length} veces · ${ac} explotan en ${B(e.b)}${nc ? ` · <b style="color:#FFE14D">${nc} crítico${nc > 1 ? 's' : ''}</b>` : ''} · ${e.d - (e.rem || 0)}${e.rem ? ` · <b>¡rayo de remate! ${e.rem}</b>` : ''}`; }
      case 'tiros': { const ac = sd => e.S.filter(x => x.s === sd && x.r === 'pega').length, ch = e.S.filter(x => x.s === 'x').length, rf = e.S.filter(x => x.r === 'refl');
        return (e.nB ? `<b style="color:#FFE38A">${e.nA + e.nB >= 5 ? '¡Tiroteo de luz!' : '¡Se disparan!'}</b> ${B(e.a)} y ${B(e.b)} se disparan · ${ch ? ch + ' chocan en el aire · ' : ''}${B(e.a)} acierta ${ac('a')} (${e.d}) · ${B(e.b)} acierta ${ac('b')} (${e.dB})` : e.nA <= 3 ? `${B(e.a)} tira ${e.nA === 1 ? 'un disparo de luz' : e.nA + ' disparos de luz'} · ${ac('a') ? (e.nA === 1 ? 'pega' : 'pegan ' + ac('a')) + ' · ' + e.d : 'no pega ninguno'}` : `<b style="color:#FFE38A">¡Ráfaga de luz!</b> ${B(e.a)} tira ${e.nA} disparos · aciertan ${ac('a')} · ${e.d}`) + (rf.length ? ` · <b style="color:#C9FF9E">¡Reflejo!</b>` : ''); }
      case 'rafaga': return `<b style="color:#6CCBFF">¡Ráfaga!</b> ${B(e.a)} pega ${e.hits.length} veces seguidas a ${B(e.b)} · ${e.d}`;
      case 'talento': { const T = { viento: `<b style="color:#6CCBFF">¡Paso de viento!</b> ${B(e.a)} va a esquivar los 2 ataques siguientes`, carga: `<b style="color:#FF8A5B">¡Puño cargado!</b> ${B(e.a)} junta fuerza para su próximo golpe`, terremoto: `<b style="color:#FF8A5B">¡Terremoto!</b> ${B(e.a)} golpea el suelo` + (e.area ? ' · ' + e.area.map(x => x[1]).join(', ') : ''), revive: `<b style="color:#5AD594">¡Segunda vida!</b> ${e.b ? B(e.b) : ''} vuelve a levantarse`, doma: `<b style="color:#5AD594">¡Domado!</b> ${e.b ? B(e.b) : ''} ahora pelea con ${B(e.a)}`, muralla: `<b style="color:#FFCB3D">¡Muralla!</b> ${B(e.a)} va a recibir la mitad de los 4 golpes siguientes`, rocio: `<b style="color:#FF85B4">¡Rocío!</b> ${B(e.a)} se cura · +${e.d}${e.q ? ` y le quema ${e.q} a ${B(e.b)}` : ''}`, luna: `<b style="color:#FF85B4">¡Luz de luna!</b> ${B(e.a)} se levanta · +${e.d}` }; if (T[e.t]) return T[e.t]; const u0 = R.res.U[e.a] || {}, x = TALC.uno(u0.ty, e.t), c = (TIPOS[u0.ty] || {}).c || '#FFE38A'; return x ? `<b style="color:${c}">¡${esc(x.n)}!</b> ${B(e.a)}${e.sh ? ' se cubre con un escudo de ' + e.sh : e.d ? ' se cura · +' + e.d : e.area ? ' · ' + e.area.map(z => z[1]).join(', ') : ''}` : ''; }
      case 'cielo': { const N = { fruta: 'una fruta de luz', escudo: 'un escudo de hoja (bloquea su próximo hechizo)', estrella: 'una estrella fugaz (sus 2 golpes siguientes pegan más)', trebol: 'un trébol (esquiva el próximo ataque)' }; return `¡Cae del cielo ${N[e.o]}! La agarra ${B(e.a)}` + (e.d ? ` · +${e.d}` : ''); }
      case 'apoyo': { const T = { escudo: `le pone un escudo a ${B(e.b)} · +${e.v}`, cura: `cura a ${B(e.b)} · +${e.v}`, carga: `carga el Definitivo de ${B(e.b)} · ${e.c} %`, furia: `le da furia a ${B(e.b)}`, veneno: `envenena a ${B(e.b)}`, ciega: `deja ciega a ${B(e.b)}`, atrapa: `atrapa a ${B(e.b)}` }; return `${B(e.a)} ${T[e.t] || 'ayuda'}`; }
      case 'choca': if (e.t === 'tajos') return `<b style="color:#E0A21E">¡Choque de súper básicos!</b> ${B(e.a)} y ${B(e.b)} lanzan el suyo al mismo tiempo · onda expansiva de viento · se carga su Definitivo`;
        if (e.t === 'tajoHech') return `<b style="color:#E0A21E">¡Choque!</b> ${e.ta && e.ta[0] === 2 ? 'La Onda' : 'El Tajo'} de luz de ${B(e.a)} contra <b>${esc((SP[e.sp] || {}).n || e.sp)}</b> de ${B(e.b)} · onda expansiva de viento · nadie recibe daño`;
        return `<b style="color:#FFCB3D">¡Kaboom!</b> ${B(e.a)} y ${B(e.b)} chocan ${e.t === 'bolas' ? 'sus bolas de luz' : 'los puños'}` + (e.cura ? ' · las dos se curan un poco' : ' · se carga su Definitivo');
      case 'bola': if (e.falla) return `${B(e.a)} no ve nada y su bola de luz se pierde`; if (e.refl) return `${B(e.b)} se cubre y <b style="color:#C9FF9E">¡le devuelve la bola de luz!</b> · ${e.refl} a ${B(e.a)}`; return e.ataja ? `${B(e.ataja)} ataja la bola de luz` : e.esq ? `${B(e.b)} esquiva la bola de luz` : e.clon ? `¡Era un clon de ${B(e.b)}!` : `${B(e.a)} lanza una <b>bola de luz</b> · ${e.d}${e.crit ? ' ¡crítico!' : ''}${e.furia ? ' ¡con furia!' : ''}${e.cargado ? ' ¡PUÑO CARGADO!' : ''}${e.espinas ? ` · ¡espinas! le devuelve ${e.espinas}` : ''}${e.muralla ? ' · la muralla aguanta' : ''}`;
      case 'pocion': return `${B(e.a)} toma su <b>poción de rocío</b> · +${e.d}`;
      case 'escudo': if (e.luz) return `<b style="color:#FFCB3D">¡Escudo de luz!</b> ${B(e.b)} empieza protegida · +${e.sh}`; return e.a ? `${B(e.a)} ${e.gran ? 'cubre a ' + B(e.b) + ' con su armadura dorada' : 'pone un escudo a ' + B(e.b)} · +${e.sh}` : `${B(e.b)} se cubre · +${e.sh}`;
      case 'veneno': return `${B(e.a)} sufre el veneno · ${e.d}`;
      case 'sangra': return `${B(e.a)} sangra por la Lanza fantasma · ${e.d}`;
      case 'estrellas': return `<b style="color:${e.dim === 'inf' ? '#FF8A2A' : '#7FE8FF'}">${e.dim === 'inf' ? 'Lluvia de meteoritos' : 'Lluvia de estrellas'} ${e.ola}/${e.n}</b>${e.combo ? ' · ¡tres estrellas juntas!' : ''} · ${e.hits.map(h => h[1] ? B(h[0]) + ' ' + h[1] + (h[2] ? ' ¡crítico!' : '') : B(h[0]) + ' la esquiva').join(' · ')}`;
      case 'novaC': return `<b style="color:#FFFFFF;text-shadow:0 0 8px ${e.dim === 'inf' ? '#FF6A1A' : '#7FE8FF'}">${e.dim === 'inf' ? '🔥 ERUPCIÓN INFERNAL 🔥' : '✦ NOVA CELESTIAL ✦'}</b> · ${e.hits.map(h => B(h[0]) + ' ' + h[1]).join(' · ')}`;
      case 'lava': return `${B(e.a)} se quema en el suelo en llamas · ${e.d}${e.crit ? ' <b style="color:#FFE14D">¡crítico!</b>' : ''}${e.fin ? ' · el fuego se apaga' : ''}`;
      case 'corte': return `El corte de la Espada sagrada sigue quemando a ${B(e.a)} · ${e.d}`;
      case 'muroFin': return `El muro de piedra de ${B(e.a)} se desmorona y se hunde en la tierra`;
      case 'marca': return `<b style="color:#FFE58A">¡La marca de luz explota!</b> ${B(e.b)} · ${e.d}`;   /* g64 */
      case 'ult': { const s = ULT[e.sp] || SP[e.sp]; if (e.carga) return `<b style="color:#FFCB3D">¡Definitivo!</b> ${B(e.a)}: <b>${esc(s ? s.n : e.sp)}</b> · ${e.d}`; return `<b style="color:#C9FF9E">¡Despertar!</b> ${e.de ? B(e.de) + ' despierta a ' : ''}${B(e.a)}: <b>${esc(s ? s.n : e.sp)}</b> · ${e.d}`; }
      case 'saca': return `${B(e.a)} saca ${ARMAS[e.arma].n.toLowerCase()}`;
      case 'ae': { const W = AE[e.ae] || { n: 'su arma', c: '#FFE9A0' }, nm = `<b style="color:${W.c}">${esc(W.n)}</b>`;   /* g82 */
        if (e.t === 'saca') return `${B(e.a)} invoca ${nm}`; if (e.t === 'fin') return `${nm} de ${B(e.a)} se esfuma en chispas`;
        const ok = (e.h || []).filter(x => x[1] > 0).length; return `${nm} · ${ok ? (e.h.length > 1 ? ok + ' de ' + e.h.length + ' golpes · ' : '') + e.d + ' de daño' : '¡' + B(e.b) + ' esquiva!'}${e.cura ? ' · recupera ' + e.cura : ''}`; }
      case 'cae': return `¡A ${B(e.a)} se le cae ${ARMAS[e.arma].n.toLowerCase()}!`;
      case 'contra': return `${B(e.a)} contraataca · ${e.d}`;
      case 'cura': return `${B(e.a)} cura a ${B(e.b)} · ${e.d}`;
      case 'aire': return `${B(e.a)} toma un segundo aire · +${e.d}`;
      case 'aliento': return `¡${B(e.a)} saca su último aliento! Pega más fuerte y esquiva más`;
      case 'quema': return `${B(e.a)} se quema · ${e.d}`;
      case 'quieta': return e.flota ? `${B(e.a)} flota en la burbuja y patalea` : e.burb ? `${B(e.a)} flota en la burbuja y no puede hacer nada · ¡Plop!` : `${B(e.a)} no se puede mover`;
      case 'atrapaArma': return `<b style="color:#FFE9A0">¡Manos de urraca!</b> ${B(e.a)} atrapa ${ARMAS[e.arma].n.toLowerCase()} en el aire`;
      case 'tira': return `${B(e.a)} ya usó ${ARMAS[e.arma].n.toLowerCase()} y la tira`;
      case 'rebota': return `¡Plonk! ${ARMAS[e.arma].n.toLowerCase()} le rebota en la cabeza a ${B(e.a)}`;
      case 'espFin': return '';
      case 'muere': return `${B(e.a)} se retira de la pelea`;
      case 'frenesi': return e.ini ? '<b style="color:#FF8A5B">¡FRENESÍ!</b> Por unos segundos las dos tiran básicos sin parar' : '<b style="color:#9FD8FF">Vuelve la calma</b>';
      case 'buff': return e.t === 'elec' ? `<b style="color:#E0B400">¡Cuerpo eléctrico!</b> ${B(e.a)} se carga de rayos: más críticos en sus 5 golpes siguientes` : `<b style="color:#3E9BD8">¡Viento protector!</b> ${B(e.a)} se rodea de ondas de aire azul: recibe menos daño y esquiva más en los 5 golpes siguientes`;
      case 'fin': if (e.gana === 'E') return `<b style="color:#FFE9A0">¡Empate!</b> Las dos quedan K.O.` + (R.enCopa && e.dmg ? ` · En la Copa gana la que hizo más daño: <b>${esc(R.res.U[e.ganaT + '0'].n)}</b> (${e.dmg[0]} a ${e.dmg[1]})` : '');
        return e.gana === 'A' ? `<b style="color:#FFCB3D">¡Ganó ${esc(R.res.U.A0.n)}!</b>` : `<b style="color:#FF85B4">Ganó ${esc(R.res.U.B0.n)}</b>`;
    }
    return '';
  }
  const DUR = { estrellas: .95, novaC: 4.4, lava: .8, corte: .75, muroFin: .9, marca: 1.15, golpe: 1.0, aletazo: .8, pica: .55, hech: 1.15, saca: .7, cae: .8, contra: 1.05, cura: .7, aire: .9, quema: .55, quieta: .5, muere: .7, fin: 1.6, aliento: 1.05 };
  /* H3 · con el motor de efectos (arenas/efectos.js) los hechizos duran más: carga, viaje o invocación, impacto */
  const FX3 = typeof FXH !== 'undefined';
  DUR.choque = 1.3;   /* g37 · choque en el aire */
  DUR.escudo = .9; DUR.veneno = .55; DUR.ult = 1.6;   /* g38 */
  DUR.pocion = 1.1;   /* g40 */
  DUR.cielo = 1.15; DUR.apoyo = .75; DUR.choca = 1.35; DUR.bola = 1;   /* g41 */
  DUR.rafaga = 1.5; DUR.talento = .95;   /* g42 */
  DUR.frenesi = 1.0; DUR.buff = 1.05;   /* g119 · menos pausas: la pelea fluye (pedido de Pablo) */   /* g57h */
  DUR.atrapaArma = 1.1; DUR.tira = .75; DUR.rebota = .95; DUR.espFin = .05;   /* g45 */
  DUR.invoca = .9;   /* g46 */
  DUR.despierta = 2.6; DUR.despFin = .45;   /* g120 */
  for (const k in DUR) DUR[k] *= k === 'despierta' || k === 'fin' ? 1.25 : 1.02;   /* g42 · ×1,25 · g134: Pablo pide peleas frenéticas → los golpes casi sin espera (el despertar y el final siguen con su tiempo) */
  if (FX3) { DUR.hech = 1.75; DUR.aire = 1.4; DUR.choque = 1.75; DUR.ult = 2.3; }
  function fxInfo(e) {
    const la = lugar(e.a), lb = lugar(e.b || e.a), hh = HL(), fa = la.y + 55 * (la.s / .361), fb = lb.y + 55 * (lb.s / .361), sp = e.k === 'aire' ? 'aire' : e.sp;
    const gs = typeof gesto === 'function' && e.k === 'hech' ? gesto(sp) : 'cura';
    return { sp, c: e.k === 'aire' ? '#7BE3A6' : (SP[sp] || ULT[sp] || {}).c || '#FFCB3D', A: { x: la.x + la.dir * hh * (gs === 'invoca' ? .12 : gs === 'cura' ? .34 : .46), y: fa - hh * (gs === 'invoca' ? .95 : gs === 'suelo' ? .25 : gs === 'cura' ? .6 : .44) },   /* g57h · lo que se lanza sale de la mano */ F: { x: la.x, y: fa },
      B: { x: lb.x, y: fb - hh * .5 }, BF: { x: lb.x, y: fb }, dir: la.dir, u: hh / 170, W, H, hh, frame: 'c_quieta0', esq: !!(e.esq || e.clon), bMain: !!(e.b && R.res && R.res.U[e.b] && R.res.U[e.b].main),
      vivo: () => { try { return [lugar(e.a).y - la.y, lugar(e.b || e.a).y - lb.y]; } catch (x) { return null; } } };   /* g54 · los efectos siguen a las dos aunque suban o bajen del aire */
  }
  function siguiente() {
    R.i++; const e = R.res.ev[R.i]; if (!e) { terminar(); return; }
    if (R.tl && R.tl.length) { for (const x of R.tl) try { x.fn(); } catch (er) {} } R.tl = [];   /* g46 · lo que quedó pendiente del evento anterior */
    R.cI = 0; R.e = e; R.t = 0; R.dur = (DUR[e.k] || .8) * (e.tajo === 2 ? 1.6 : e.tajo ? 1.35 : tiraW(e) && e.arma === 'pluma' ? 1.6 : 1); R.pego = false;
    if (e.fren && e.k !== 'frenesi') R.dur *= BAL.frenX;   /* g57h · el frenesí va rápido */
    R.frenOn = e.k === 'frenesi' ? !!e.ini : !!e.fren; if (e.k === 'frenesi' && e.fin) R.dur = .6;
    R.lanz = tiraW(e) && e.b && R.res.U[e.b] ? { e, a: e.a, b: e.b, arma: e.arma, dir: lugar(e.a).dir, hist: [] } : null;   /* g57e · armas que se lanzan */
    R.tajo = e.tajo && e.b && R.res.U[e.a] ? { e, a: e.a, b: e.b, dir: lugar(e.a).dir, hit: 0, tipo: e.tajo, hist: [] } : null;   /* g57c · Tajo / g57e: Onda de luz */
    if (e.k === 'despierta') dspBoom(e); else if (e.k === 'despFin') { R.dsK[e.a] = ''; }
    R.tajo2 = e.k === 'choca' && (e.t === 'tajos' || e.t === 'tajoHech') ? { e, hit: 0 } : null; if (R.tajo2) R.dur = 1.7;   /* g57c · choque */ R.w = e.w || R.w; R.pre = 0; R.preFx = null; R.ult = null; if (typeof ULTIS !== 'undefined') ULTIS.fin();   /* g58 */
    momentoEv(e);   /* g47 · golpe final, K.O. y locutor */
    R.aeK = 0; if (e.k === 'ae' && typeof AESP !== 'undefined') { try { const u = AESP.empieza(e, AEAPI); R.dur = u.dur; R.aeK = u.k; for (const h of u.golpes) R.tl.push({ at: h.at, fn: h.fn }); R.tl.sort((a, b) => a.at - b.at); } catch (x) { R.dur = 1; } }   /* g82 */
    R.olaOk = 0; if (e.ortH && FX3 && typeof ULTIS !== 'undefined' && ULTIS.ortigasTiempos) { try { const L = ULTIS.ortigasTiempos(ULAPI, e); if (L) { R.olaOk = 1; for (const h of L) R.tl.push({ at: h.at, fn: () => olaGolpe(h) }); R.tl.sort((a, b) => a.at - b.at); } } catch (x) { R.olaOk = 0; } } else
    if (e.bombH && FX3 && typeof ULTIS !== 'undefined' && ULTIS.bombasTiempos) { try { const L = ULTIS.bombasTiempos(ULAPI, e); if (L) { R.olaOk = 1; for (const h of L) R.tl.push({ at: h.at, fn: () => olaGolpe(h) }); R.tl.sort((a, b) => a.at - b.at); } } catch (x) { R.olaOk = 0; } } else
    if (e.olaH && FX3 && typeof ULTIS !== 'undefined' && ULTIS.olaTiempos) { try { const L = ULTIS.olaTiempos(ULAPI, e); if (L) { R.olaOk = 1; for (const h of L) R.tl.push({ at: h.at, fn: () => olaGolpe(h) }); R.tl.sort((a, b) => a.at - b.at); } } catch (x) { R.olaOk = 0; } } else R.olaOk = 0;   /* g75 */
    R.estOk = 0; if ((e.k === 'estrellas' || e.k === 'novaC') && FX3 && typeof ULTIS !== 'undefined' && ULTIS.cielo) { try { const L = ULTIS.cielo(ULAPI, e); if (L) { R.estOk = 1; for (const h of L) R.tl.push({ at: h.at, fn: () => estGolpe(h) }); R.tl.sort((a, b) => a.at - b.at); } } catch (x) { R.estOk = 0; } }   /* g69 · Danza celestial: cada estrella pega cuando llega */
    if (e.k === 'combo') R.dur = (.32 + e.hits.length * .2) * 1.25;
    if (e.k === 'hech' && e.sp) usado(e.a, e.sp);   /* g112 · el hechizo usado queda apagado: cada uno una vez por pelea */
    if (e.k === 'hech' && SP[e.sp] && !e.apagado && !(FX3 && typeof ULTIS !== 'undefined' && ULTIS.tiene(e))) { const q = SP[e.sp].q; aura(e.a, 'pilar_' + (q >= 7 ? 'rosa' : q >= 6 ? 'oro' : q >= 5 ? 'luna' : q >= 4 ? 'hielo' : 'hoja'), (q >= 7 ? 1.45 : q >= 6 ? 1.15 : q >= 5 ? .75 : q >= 4 ? .5 : .3) + .45, 'atras', q >= 6 ? 1.2 : 1); }   /* g51 · pilar de luz al castear */
    if (e.k === 'despierta') { const A2 = { sombra: ['pilar_rosa', 'furia'], muralla: ['escudo_luna', 'escudo'], arcano: ['pilar_rosa', 'buff'], torrente: ['tornado_luna', 'buff'], danza: ['tornado_luna', 'viento'], fantasma: ['tornado_luna', 'viento'], titan: ['llama_oro', 'furia'], rompe: ['llama_rosa', 'furia'], bendicion: ['pilar_oro', 'buff'], vida: ['pilar_oro', 'buff'], manada: ['tornado_oro', 'furia'], instinto: ['llama_oro', 'viento'] }[e.t] || ['pilar_oro', 'buff'], X = dspK(e.t);
      try { aura(e.a, A2[0], 1.9, 'atras', 1.4); energia(e.a, A2[1], 1.8, X ? X.c : '#FFD27A'); } catch (x) {} }
    if (e.k === 'ult') { aura(e.a, 'pilar_rosa', 1.8, 'atras', 1.35); aura(e.a, 'tornado_luna', 1.6, 'atras', 1.1); energia(e.a, 'viento', 1.8, '#FF9AE0'); }
    if (e.k === 'aliento') { aura(e.a, 'tornado_oro', 1.6, 'atras', 1.1); energia(e.a, 'viento', 1.7, '#FFD27A'); }
    if (e.k === 'talento' && e.t === 'carga') { aura(e.a, 'llama_oro', 1.6, 'atras', 1.1); energia(e.a, 'furia', 1.6, '#FFB13D'); }
    if (e.k === 'talento' && e.t !== 'carga' && e.a) energia(e.a, 'buff', 1.3, (TIPOS[(R.res.U[e.a] || {}).ty] || {}).c);
    if (e.k === 'escudo' && e.b) { aura(e.b, e.gran ? 'escudo_oro' : 'escudo_hielo', 1.1, 'frente'); energia(e.b, 'escudo', 1.4, e.gran ? '#FFD86A' : null); }
    if (e.k === 'hech' && e.sh && e.a) { aura(e.a, 'escudo_luna', 1.2, 'frente'); energia(e.a, 'escudo', 1.4); }
    if ((e.k === 'cura' && e.b) || (e.k === 'hech' && e.cura) || e.k === 'aire' || e.k === 'pocion') energia(e.k === 'cura' ? e.b : e.a, 'cura', 1.5);
    if (e.k === 'apoyo' && e.b) energia(e.b, { escudo: 'escudo', cura: 'cura', carga: 'buff', furia: 'furia' }[e.t] || 'buff', 1.3, { veneno: '#B8F05A', ciega: '#C9B8FF', atrapa: '#E6E6F0' }[e.t]);
    if (e.furia && e.a) { aura(e.a, 'llama_rosa', .9, 'atras'); energia(e.a, 'furia', 1); }
    if (e.k === 'chasq') guionChasq(e);
    if (e.k === 'hech' || e.k === 'ult') (R.tl = R.tl || []).push({ at: .01, fn: () => { if (R.e === e && R.pre > .15) basCirc(e.a, R.pre + .2); } });
    if (e.k === 'tiros') { R.dur = .36 + Math.max(e.nA, e.nB) * .078 + .34 + (e.S.some(x => x.h) ? 1.45 : 0); R.bal = []; guionTiros(e); }   /* g50 */
    /* g46 · combate aéreo: de vez en cuando una (o las dos) levanta vuelo y pelea desde el aire */
    R.air = R.air || { A0: 0, B0: 0 }; R.alt = R.alt || { A0: 0, B0: 0 };
    if (e.k !== 'fin' && e.k !== 'choque' && Math.random() < .11) { const q2 = Math.random() < .5 ? 'A0' : 'B0'; R.air[q2] = R.air[q2] ? 0 : 1; if (R.air[q2] && Math.random() < .3) R.air[q2 === 'A0' ? 'B0' : 'A0'] = 1; }
    if (e.k === 'fin') R.air = { A0: 0, B0: 0 };
    /* g46 · los poderes se cargan antes de salir; los legendarios y míticos avisan */
    if (FX3 && typeof ULTIS !== 'undefined' && ULTIS.tiene(e)) { const u = ULTIS.empieza(e, ULAPI), q = (SP[e.sp] || {}).q || 3; R.ult = 1; R.pre = u.pre; R.dur = u.pre + u.post; ULTIS.color((SP[e.sp] || {}).c || '#FFE9A0'); FXH.fin(); R.aleV = false;   /* g58 · poder «Ultimate» pintado: guion de 7 partes */
      if (q >= 6 && !e.espejo) { const l = lugar(e.a); R.nums.push({ x: W * .5, y: Math.max(88, l.y - 245), v: q >= 8 ? '✦ HECHIZO TRASCENDENTAL ✦' : q >= 7 ? '✦ HECHIZO MÍTICO ✦' : '✦ HECHIZO LEGENDARIO ✦', c: RCOL[q], t: 0, big: true, vida: R.pre / R.vel + .3, ban: 1 }); vib([20, 40, 20]); } if (!e.espejo && SP[e.sp] && R.res.U[e.a] && R.res.U[e.a].main) { const l = lugar(e.a); R.nums.push({ x: W * .5, y: Math.max(130, l.y - 200), v: SP[e.sp].n, c: RCOL[q] || '#FFE9A0', t: 0, big: true, vida: Math.max(1, R.pre / R.vel + .6), ban: 1 }); }   /* g81 · cartel con el nombre de todo hechizo */ } else
    if (FX3 && e.k === 'hech' && !e.apagado && SP[e.sp]) { const q = SP[e.sp].q; R.pre = e.sp === 'supernova' ? 4 : q >= 7 ? 1.45 : q >= 6 ? 1.15 : q >= 5 ? .75 : q >= 4 ? .5 : .3; R.dur += R.pre;   /* g56c · la Supernova carga 4 s */
      if (q >= 6) { const l = lugar(e.a); R.nums.push({ x: W * .5, y: Math.max(88, l.y - 245), v: q >= 8 ? '✦ HECHIZO TRASCENDENTAL ✦' : q >= 7 ? '✦ HECHIZO MÍTICO ✦' : '✦ HECHIZO LEGENDARIO ✦', c: RCOL[q], t: 0, big: true, vida: R.pre / R.vel + .3, ban: 1 }); vib([20, 40, 20]); } if (!e.espejo && SP[e.sp] && R.res.U[e.a] && R.res.U[e.a].main) { const l = lugar(e.a); R.nums.push({ x: W * .5, y: Math.max(130, l.y - 200), v: SP[e.sp].n, c: RCOL[q] || '#FFE9A0', t: 0, big: true, vida: Math.max(1, R.pre / R.vel + .6), ban: 1 }); }   /* g81 · cartel con el nombre de todo hechizo */ }
    if (R.ult) {} else
    if (FX3 && e.k === 'hech' && e.apagado) { FXH.fin(); R.aleV = false; } else
    if (FX3 && R.pre) { R.aleV = false; FXH.fin(); R.preFx = () => FXH.nuevo(e, fxInfo(e)); if (e.sp === 'supernova' && FXH.precarga) FXH.precarga(e, fxInfo(e), R.pre); } else
    if (FX3) { R.aleV = false; if ((e.k === 'hech' && e.sp) || e.k === 'aire' || (e.k === 'ult' && e.sp)) FXH.nuevo(e, fxInfo(e)); else if (e.k === 'choque' && FXH.choque) FXH.choque(e, fxInfo(e)); else if (e.k === 'aletazo' && FXH.aletazo && FXH.aletazo(e, fxInfo(e))) R.aleV = true; else FXH.fin(); }   /* g32: aletazos con el motor nuevo */
    if (e.k === 'hech' && e.sp && SP[e.sp]) { const l = lugar(e.a); R.nums.push({ x: W * .5, y: l.y - 200, v: '¡' + SP[e.sp].n + '!', c: SP[e.sp].c || '#FFE9A0', t: 0, big: true }); }   /* g40 · el nombre del poder, grande */
    /* g36 · compañeros que atacan de lejos: el disparo lo dibuja el motor de efectos */
    if (FX3 && e.k === 'pica' && FXH.mascota) { const u = R.res.U[e.a]; if (u && !u.main && MASC[u.pet] && (MASC[u.pet].lejos || e.roca || e.rayo)) { const la = lugar(e.a), bb = blanco(e.b); FXH.mascota(e, { pet: u.pet, de: { x: la.x + la.dir * 20, y: la.y - 14 }, a: { x: bb[0], y: bb[1] }, hh: HL(), esq: !!e.esq }); } }
    if (e.multi) R.dur = .42;
    if ((e.k === 'hech' || e.k === 'ult') && e.b && (e.d > 0 || (e.hits && e.hits.some(x => x > 0)) || e.refH) && !e.esq) R.dur += R.ult ? .35 : .55;   /* g60 · la que recibió el hechizo se queda dolida: nadie ataca mientras sigue la explosión */
    rigEvento(e);
    const tx = texto(e); if (tx) { let ex = null; try { ex = explica(e); } catch (er) {} log(tx, ex); }   /* g45 · con su explicación la primera vez */
  }
  /* g46 · chispazo propio de la Copa (estrella de rayitos), por si el motor de efectos no está */
  function chis(x, y, c, s) { if (FX3 && typeof VFX !== 'undefined' && VFX.chispazo) { try { VFX.chispazo(x, y, c, s); return; } catch (er) {} } (R.chis = R.chis || []).push({ x, y, c, s: s || 1, t: 0, d: .28 }); P.burst(x, y, c, 10, 280, .4, 7); }
  function boom(x, y, c, q) { if (FX3 && typeof VFX !== 'undefined' && VFX.explosion) { try { VFX.explosion(x, y, c, q); return; } catch (er) {} } chis(x, y, c, 1.6); P.burst(x, y, c, 30, 380, .6, 9); }
  const ELC2 = { viento: '#B8FFD0', fuego: '#FFB13D', rayo: '#FFF6B0', hielo: '#DFF6FF' };
  /* un golpe del combo: el dibujo según su tipo (ala = media luna, puño = ¡pum!, bola = bola de luz) */
  function golpeCombo(e, i) {
    const d = e.hits[i], tp = e.tipos[i], la = lugar(e.a), lb = lugar(e.b), c = e.arma && ARMAS[e.arma] ? ARMAS[e.arma].c : ELC2[e.el] || '#FFE9A0', qB = cuerpoDe(e.b), bx = qB.x, by = qB.y;
    if (FX3 && typeof VFX !== 'undefined' && !e.arma) { try { const de = manoDe(e.a), hh = HL(); disparo(e.a, e.el, c);
        VFX.conectar({ an: l => l === 'el' ? { x: bx, h: hh, mano: { x: bx, y: by }, pecho: { x: bx, y: by }, pie: { x: bx, y: lb.y + 40 }, alaI: { x: bx, y: by }, alaD: { x: bx, y: by } } : { x: la.x, h: hh, mano: de, pecho: de, pie: { x: la.x, y: la.y + 40 }, alaI: { x: la.x - la.dir * 20, y: la.y - 40 }, alaD: { x: la.x - la.dir * 10, y: la.y - 50 } }, u: () => hh / 300 * 1.9 * 1.25, flat: () => .2, temblor() {}, pausa() {}, destello() {} });
        if (tp === 'ala') VFX.cuchilla('yo', 'el', .14, c, () => d <= 0); else VFX.proyectil({ de, a: { x: bx, y: by }, dur: .14, look: tp === 'bola' ? 'luz' : 'chispa', c, curva: .08, lado: i % 2 ? 1 : -1 }); } catch (er) {} }
    R.tl.push({ at: R.t + .14, fn: () => {
      if (d > 0) { bas(tp === 'arma' ? 'tajo' : tp === 'ala' ? 'aletazo' : 'puno', bx, by, { s: tp === 'arma' ? 100 : 84, fl: la.dir < 0, d: .28, sat: .6, a: .85 }); sensa(e.b, bx, by, e.el || (e.arma ? 'roca' : 'luz'), d, la.dir, 0, tp === 'arma' ? 'arma' : 'basico'); R.anim[e.b] = { k: 'hit', t: 0 }; R.hp = Object.assign({}, R.hp); R.nums.push({ x: bx + (i - 2) * 22, y: lb.y - 118 - i * 12, v: '−' + d, c: '#fff', t: 0 }); if (tp === 'puno' && FX3 && typeof VFX !== 'undefined') VFX.punio(bx, by, c, la.dir); else chis(bx, by, c, tp === 'arma' ? 1 : .8); brillo(bx, by, e.el, 48, .28); R.shake = Math.max(R.shake, 5 + i); R.stop = Math.max(R.stop || 0, .035); vib(8); }
      else { R.anim[e.b] = { k: d === -2 ? 'tp' : 'esq', t: 0 }; R.nums.push({ x: bx, y: lb.y - 140, v: d === -1 ? '¡El muro!' : d === -2 ? '¡Lo atraviesa!' : d === -3 ? '¡Era un clon!' : '¡Esquiva!', c: d === -1 ? '#E0C49A' : '#6CCBFF', t: 0 }); } } });
  }
  /* g50 · Tiroteo de luz: cada disparo es un rayito que viaja; si chocan, chispa blanca en el aire */
  /* g53 · la mano y el cuerpo según dónde está dibujada la luciérnaga ahora (vuele o no) */
  function manoDe(id) { const l = lugar(id), o = pose(id, R.tt || 0), hh = HL(), fy = l.y + 55 * (l.s / .361) + (o.y - l.y); if (esCamp(id)) { const m = CAMP.mano(R.res.U[id].ty); return { x: o.x + l.dir * hh * m[0], y: fy - hh * m[1] }; }   /* g103 · la mano de su campeón */ return { x: o.x + l.dir * hh * (R.jefe && id === 'B0' ? .45 : .46), y: fy - hh * (R.jefe && id === 'B0' ? .45 : .44) }; }   /* g57h · sale de la mano (medido en c_hlanza), no de la frente */
  function cuerpoDe(id) { const l = lugar(id), o = pose(id, R.tt || 0), hh = R.res.U[id].main ? HL() : HL() * .45, fy = l.y + (R.res.U[id].main ? 55 * (l.s / .361) : 0) + (o.y - l.y); return { x: o.x, y: fy - hh * .5 }; }
  function guionTiros(e) {
    const cA = ELC2[e.el] || '#FFE9A0', cB = ELC2[e.el2] || '#FFB4D0';
    let ch = 0, ultT = 0; const T0 = .28, DT = .078; R.haz = null;
    R.cargaT = [e.a].concat(e.nB ? [e.b] : []);   /* brillo en la mano mientras apunta */
    for (const x of e.S) { const t = T0 + x.i * DT + (x.s === 'b' ? .05 : 0) + (x.h ? .2 : 0), dv = .1 + Math.random() * .03; ultT = Math.max(ultT, t);
      if (x.h) { const gana = x.s === 'a' ? e.a : e.b, pierde = x.s === 'a' ? e.b : e.a; R.haz = { t0: t, t1: t + 1.2, gana, pierde, ladoA: x.s === 'a', d: x.d, cA, cB };   /* g75 · choque de hechizos */
        R.tl.push({ at: t, fn: () => { disparo(e.a, e.el, cA); disparo(e.b, e.el2, cB); const a0 = manoDe(e.a), b0 = manoDe(e.b); R.nums.push({ x: (a0.x + b0.x) / 2, y: Math.min(a0.y, b0.y) - 110, v: '¡Choque de hechizos!', c: '#FFE38A', t: 0, big: true }); R.shake = Math.max(R.shake, 8); } });
        R.tl.push({ at: t + 1.2, fn: () => { { const q = cuerpoDe(pierde); bas('ganador', q.x, q.y, { s: 200, d: .55, fl: lugar(pierde).dir > 0, glow: 1, sat: .8 }); basSuelo(pierde, 1); } golpeTiro(pierde, x.s === 'a' ? e.el : e.el2, x.s === 'a' ? cA : cB, x.d, 0, '#FFE38A'); R.shake = Math.max(R.shake, 16); R.stop = Math.max(R.stop || 0, .12); const q = cuerpoDe(pierde); if (FX3 && typeof SENSA !== 'undefined') SENSA.golpe(q.x, q.y, x.s === 'a' ? e.el : e.el2, 1, -lugar(pierde).dir, { crit: true, piso: pieDe(pierde, R.tt || 0).y }); } });
        ultT = Math.max(ultT, t + 1.25); continue; }
      if (x.s === 'x') { ch++; const off = { x: (Math.random() - .5) * W * .08, y: (Math.random() - .5) * 40 }, mid = () => { const a0 = manoDe(e.a), b0 = manoDe(e.b); return { x: (a0.x + b0.x) / 2 + off.x, y: (a0.y + b0.y) / 2 + off.y }; };
        R.bal.push({ de: e.a, a: mid, t0: t, d: .1, c: cA, el: e.el }, { de: e.b, a: mid, t0: t, d: .1, c: cB, el: e.el2 });
        R.tl.push({ at: t, fn: () => { disparo(e.a, e.el, cA); disparo(e.b, e.el2, cB); } });
        R.tl.push({ at: t + .1, fn: () => { const m = mid(); bas('choque', m.x, m.y, { s: 80, d: .32, sat: .55, a: .85 }); if (FX3 && typeof SENSA !== 'undefined') { SENSA.golpe(m.x, m.y, e.el || '', .6, 1, { esc: 1.1 }); SENSA.golpe(m.x, m.y, e.el2 || '', .6, -1, { esc: 1.1 }); } R.shake = Math.max(R.shake, 6); R.stop = Math.max(R.stop || 0, .05); brillo(m.x, m.y, e.el, 64, .36); brillo(m.x, m.y, e.el2, 48, .3); P.burst(m.x, m.y, cA, 9, 260, .32, 5); P.burst(m.x, m.y, cB, 9, 260, .32, 5); (R.anillos = R.anillos || []).push({ x: m.x, y: m.y, c: '#FFFFFF', t: 0, d: .24, r: 30 }); R.shake = Math.max(R.shake, 3); vib(4); } });
        continue; }
      const de = x.s === 'a' ? e.a : e.b, a = x.s === 'a' ? e.b : e.a, c = x.s === 'a' ? cA : cB, el = x.s === 'a' ? e.el : e.el2, ld = () => lugar(de).dir;
      R.tl.push({ at: t, fn: () => disparo(de, el, c) });
      if (x.r === 'esq') { R.bal.push({ de, a: () => { const q = cuerpoDe(a); return { x: q.x + ld() * W * .35, y: q.y - 20 }; }, t0: t, d: dv * 1.6, c, el });
        R.tl.push({ at: t + dv * .55, fn: () => { R.anim[a] = { k: 'esq', t: 0, v: (R.i + (a === 'A0' ? 0 : 3)) % 5 }; if (!R.tEsq) { R.tEsq = 1; const q = cuerpoDe(a); R.nums.push({ x: q.x, y: q.y - 95, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); } } }); continue; }
      R.bal.push({ de, a: () => (x.r === 'muro' && muroPunto(a)) || cuerpoDe(a), t0: t, d: dv, c, el });
      if (x.r === 'muro') { R.tl.push({ at: t + dv, fn: () => { const q = muroPunto(a) || cuerpoDe(a); brillo(q.x, q.y, 'rayo', 40, .25); P.burst(q.x, q.y, '#C9A57A', 10, 220, .4, 5); const mv = R.muroV && R.muroV[a]; if (mv) mv.hit = performance.now(); } }); continue; }   /* g64 · choca contra el muro, no lo atraviesa */
      if (x.r === 'nada') continue;
      if (x.r === 'bloq') { R.tl.push({ at: t + dv, fn: () => { const q0 = cuerpoDe(a), sd = -lugar(a).dir; bas('rebote', q0.x + sd * 26, q0.y - 12, { s: 70, fl: sd > 0, d: .3, sat: .5, a: .75 }); R.bal = R.bal || []; R.bal.push({ o: { x: q0.x + sd * 22, y: q0.y }, a: { x: q0.x + sd * W * .12, y: q0.y - H * .3 + Math.random() * H * .1 }, t0: R.t, d: .22, c, el, z: .8 }); } });   /* g75 · el tiro rebota en el escudo y sale despedido */
        R.tl.push({ at: t + dv, fn: () => { const q = cuerpoDe(a); R.anim[a] = { k: 'bloq', t: 0 }; aura(a, 'escudo_oro', .4, 'frente', .85); brillo(q.x - ld() * 24, q.y, 'rayo', 40, .24); P.burst(q.x - ld() * 24, q.y, '#FFE9A0', 8, 220, .3, 5); if (x.d) R.nums.push({ x: q.x, y: q.y - 80, v: '−' + x.d, c: '#C9FF9E', t: 0 }); if (!R.tBlq) { R.tBlq = 1; R.nums.push({ x: q.x + ld() * 30, y: q.y - 132, v: '¡Bloquea!', c: '#C9FF9E', t: 0 }); } } }); continue; }
      if (x.r === 'refl') { R.tl.push({ at: t + dv, fn: () => { const q = cuerpoDe(a); R.anim[a] = { k: 'bloq', t: 0, bz: 1 }; bas('reflejo', q.x - ld() * 30, q.y, { s: 110, fl: ld() > 0, d: .45, sat: .7 }); brillo(q.x - ld() * 26, q.y, 'viento', 80, .42); (R.anillos = R.anillos || []).push({ x: q.x - ld() * 26, y: q.y, c: '#C9FF9E', t: 0, d: .3, r: 44 }); R.nums.push({ x: q.x, y: q.y - 120, v: '¡Reflejo!', c: '#C9FF9E', t: 0, big: true }); R.stop = Math.max(R.stop || 0, .12); vib([10, 20, 30]); } });
        R.bal.push({ de: a, a: () => cuerpoDe(de), t0: t + dv, d: .18, c: '#C9FF9E', z: 1.3 });
        R.tl.push({ at: t + dv + .18, fn: () => golpeTiro(de, 'viento', '#C9FF9E', x.d, x.i, '#C9FF9E') }); continue; }
      R.tl.push({ at: t + dv, fn: () => golpeTiro(a, el, c, x.d, x.i, '#fff') });
    }
    if (ch >= 3) R.tl.push({ at: ultT + .25, fn: () => { const a0 = manoDe(e.a), b0 = manoDe(e.b); R.nums.push({ x: (a0.x + b0.x) / 2, y: Math.min(a0.y, b0.y) - 70, v: ch === e.S.length ? '¡Chocaron todos!' : '¡' + ch + ' choques en el aire!', c: '#FFE38A', t: 0, big: true }); } });
    R.tl.push({ at: ultT + .3, fn: () => { R.cargaT = null; } });
    R.tEsq = 0; R.tBlq = 0; if (e.nA >= 4 || e.nA + e.nB >= 5) { const la = lugar(e.a), lb = lugar(e.b); R.nums.push({ x: W * .5, y: Math.min(la.y, lb.y) - 150, v: e.nB ? '¡Tiroteo de luz!' : '¡Ráfaga de luz × ' + e.nA + '!', c: '#FFE38A', t: 0, big: true }); }
  }
  /* al disparar: destello en la mano, chispitas hacia adelante, anillito y retroceso */
  function guionChasq(e) { window.__nwOnda = 'chasquido';   /* g134 · CHASQUIDO de verdad: en cada chasquido la mano hace «clic» (destello y retroceso) y enseguida le explota en el cuerpo a la rival; la vida baja golpe a golpe; algunos son críticos */
    const n = e.hits.length, T0 = .3, DT = .13, cr = e.crs || []; R.dur = T0 + n * DT + .1 + (e.rem ? .8 : .4); let esqY = 0;
    const baja = d => { if (!(d > 0) || !R.res.U[e.b]) return; R.hp = Object.assign({}, R.hp); const u = R.res.U[e.b]; R.hp[e.b] = Math.max(0, (R.hp[e.b] == null ? u.max : R.hp[e.b]) - d); };
    e.hits.forEach((d, i) => {
      R.tl.push({ at: T0 + i * DT, fn: () => { if (!R.res.U[e.a]) return; const m = manoDe(e.a), dir = lugar(e.a).dir; R.anim[e.a] = { k: 'tiro', t: 0 };   /* el clic de los dedos */
        (R.anillos = R.anillos || []).push({ x: m.x, y: m.y, c: 'rgba(255,255,255,.95)', t: 0, d: .13, r: 16 }); for (let k = 0; k < 4; k++) P.add({ x: m.x, y: m.y, vx: dir * (60 + Math.random() * 120), vy: -40 - Math.random() * 120, g: 300, life: .18, size: 1.6 + Math.random(), color: '#FFF6DA', drag: .9 }); } });
      R.tl.push({ at: T0 + i * DT + .06, fn: () => { if (!R.res.U[e.b]) return; const q = cuerpoDe(e.b), hh = HL(), x = q.x + (Math.random() - .5) * hh * .4, y = q.y + (Math.random() - .45) * hh * .55, c = cr[i];
        if (d > 0) { baja(d); bas('chasq', x, y, { s: c ? 122 : 84, rot: (Math.random() - .5) * .5, d: c ? .42 : .34, sat: c ? .95 : .72, glow: c ? 1 : 0 }); bas('polvo', x, y + hh * .08, { s: 62, d: .45, a: .5 });
          R.anim[e.b] = { k: 'hit', t: 0, bz: 1, d: c ? .55 : 0 }; R.nums.push({ x: x + (Math.random() - .5) * 26, y: y - 46, v: '−' + d, c: c ? '#FFE14D' : '#FFFFFF', t: 0, big: !!c });
          if (c) { bas('critico', x, y, { s: 120, d: .38, sat: .8, glow: 1 }); R.nums.push({ x, y: y - 82, v: '¡Crítico!', c: '#FFE14D', t: 0 }); R.shake = Math.max(R.shake || 0, 13); R.stop = Math.max(R.stop || 0, .075); try { navigator.vibrate && navigator.vibrate([25, 15, 40]); } catch (er) {} }
          else { R.shake = Math.max(R.shake || 0, 5 + i * .7); R.stop = Math.max(R.stop || 0, .03); try { navigator.vibrate && navigator.vibrate(9); } catch (er) {} }
          P.burst(x, y, c ? '#FFD86A' : '#F4EEE2', c ? 10 : 6, c ? 300 : 210, .28, 3); }
        else if (d === 0 && !esqY) { esqY = 1; R.anim[e.b] = { k: 'esq', t: 0 }; R.nums.push({ x: q.x, y: q.y - 110, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); }
        else if (d === -1) bas('choque', x, y, { s: 80, d: .3, sat: .6 }); } });
    });
    if (e.rem) R.tl.push({ at: T0 + n * DT + .14, fn: () => { if (!R.res.U[e.b]) return; baja(e.rem); const q = cuerpoDe(e.b), pz = pieDe(e.b, R.tt || 0), hh = HL(); bas('rayo_cae', q.x, pz.y - hh * .62, { s: hh * 1.3, d: .5, sat: .75, glow: 1 }); basSuelo(e.b, 1); R.anim[e.b] = { k: 'hit', t: 0, crit: true, bz: 1, d: .9 };
      R.nums.push({ x: q.x, y: q.y - 130, v: '−' + e.rem, c: '#FFFFFF', t: 0, big: true }); R.shake = Math.max(R.shake || 0, 18); R.stop = Math.max(R.stop || 0, .12); try { navigator.vibrate && navigator.vibrate([20, 20, 60]); } catch (er) {} } });
    R.tl.sort((a, b) => a.at - b.at);
    { const la = lugar(e.a), lb = lugar(e.b), ok = e.hits.filter(x => x > 0).length, nc = cr.filter(Boolean).length; if (ok >= 3) R.tl.push({ at: T0 + n * DT, fn: () => R.nums.push({ x: W * .5, y: Math.min(la.y, lb.y) - 150, v: '¡' + ok + ' chasquidos!' + (nc ? ' · ' + nc + ' crítico' + (nc > 1 ? 's' : '') : ''), c: '#F2E4FF', t: 0, big: true }) }); R.tl.sort((a, b) => a.at - b.at); } }
  function disparo(id, el, c) { if (!R.res.U[id]) return; const m = manoDe(id), d = lugar(id).dir; R.anim[id] = { k: 'tiro', t: 0 }; brillo(m.x, m.y, el, 34, .18); (R.anillos = R.anillos || []).push({ x: m.x, y: m.y, c, t: 0, d: .16, r: 16 });
    for (let k = 0; k < 5; k++) P.add({ x: m.x, y: m.y, vx: d * (180 + Math.random() * 220), vy: (Math.random() - .5) * 160, g: 0, life: .18 + Math.random() * .12, size: 2 + Math.random() * 2, color: c, drag: 3 }); }
  /* al pegar: estrellita, anillo, chispas, número y empujón */
  function sensa(id, x, y, el, d, dir, crit, tipo) {   /* g70 · golpe con identidad de elemento y fuerza según el daño (SENSA, vfx/sensacion.js) */
    if (!FX3 || typeof SENSA === 'undefined' || !R.res.U[id]) return; try { const u = R.res.U[id], f = Math.min(1, (d || 0) / Math.max(1, u.max) * 5 + .12); SENSA.golpe(x, y, el || '', f, dir || 1, { crit: !!crit, piso: pieDe(id, R.tt || 0).y, esc: u.main ? 1 : .7, tipo }); } catch (er) {} }
  function golpeTiro(a, el, c, d, i, cn) { if (!R.res.U[a]) return; const q = cuerpoDe(a), jx = (Math.random() - .5) * 16, jy = (Math.random() - .5) * 16; (R.anillos = R.anillos || []).push({ x: q.x + jx, y: q.y + jy, c: 'rgba(255,255,255,.85)', t: 0, d: .2, r: 22 }); P.burst(q.x + jx, q.y + jy, '#F4F1EA', 6, 170, .28, 3);   /* g132 · impacto de aire: anillito y polvo, sin estallido de luces */ sensa(a, q.x + jx * .5, q.y + jy * .5, el, d, -lugar(a).dir, 0, 'basico');
    R.anim[a] = { k: 'hit', t: 0 }; R.nums.push({ x: q.x + (Math.random() - .5) * 40, y: q.y - 70 - (i % 3) * 12, v: '−' + d, c: cn, t: 0 });
    brillo(q.x + jx, q.y + jy, el, 70, .3); chis(q.x + jx, q.y + jy, c, .6); (R.anillos = R.anillos || []).push({ x: q.x, y: q.y, c, t: 0, d: .22, r: 34 }); P.burst(q.x, q.y, c, 10, 280, .35, 5);
    R.shake = Math.max(R.shake, 4 + Math.min(6, d / Math.max(1, R.res.U[a].max) * 60)); R.stop = Math.max(R.stop || 0, .045); vib(6); }   /* g70 · el temblor crece con el daño */
  const AEAPI = { cuerpo: id => cuerpoDe(id), lugar: id => lugar(id), mano: id => manoDe(id), HL: () => HL(),   /* g82 · lo que necesitan las armas espirituales */
    golpe: h => { olaGolpe(h); if (h.d) { const q = cuerpoDe(h.id); sensa(h.id, q.x, q.y, '', h.d, -lugar(h.id).dir, h.cr, 'basico'); } },
    num: (id, v, c) => { if (!R.res.U[id]) return; const q = cuerpoDe(id); R.nums.push({ x: q.x, y: q.y - 95, v, c, t: 0, big: true }); },
    claro: () => R.claro || 0, chispas: (x, y, c, n) => P.burst(x, y, c, n, 320, .55, 6), temblor: f => { R.shake = Math.max(R.shake || 0, f); } };
  function olaGolpe(h) {   /* g75 · la ola alcanza a una */
    if (!R.res.U[h.id]) return; const q = cuerpoDe(h.id);
    if (h.r === 'muro') { R.nums.push({ x: q.x, y: q.y - 95, v: '¡El muro la frena!', c: '#C9A57A', t: 0 }); return; }
    if (h.r === 'esq' || !h.d) { R.anim[h.id] = { k: 'esq', t: 0 }; R.nums.push({ x: q.x, y: q.y - 95, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); return; }
    R.anim[h.id] = { k: 'hit', t: 0, d: .8 }; R.nums.push({ x: q.x + (Math.random() - .5) * 24, y: q.y - 80, v: '−' + h.d, c: h.cr ? '#FFE14D' : '#BFEFFF', t: 0, big: true }); if (h.cr) R.nums.push({ x: q.x, y: q.y - 122, v: '¡Crítico!', c: '#FFE14D', t: 0 });
    R.shake = Math.max(R.shake, h.cr ? 14 : 9); R.stop = Math.max(R.stop || 0, .05); vib(14); }
  function estGolpe(h) {   /* g69 · una estrella (o la Nova) llega a su blanco: número, reacción y temblor */
    if (!R.res.U[h.id]) return; const q = cuerpoDe(h.id);
    if (!h.d) { R.anim[h.id] = { k: 'esq', t: 0 }; R.nums.push({ x: q.x, y: q.y - 95, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); return; }
    R.anim[h.id] = { k: 'hit', t: 0 }; R.nums.push({ x: q.x + (Math.random() - .5) * 30, y: q.y - 75, v: '−' + h.d, c: h.nova ? '#FFFFFF' : h.cr ? '#FFE14D' : '#BFF4FF', t: 0, big: !!(h.cr || h.gig || h.nova) });
    if (h.cr) R.nums.push({ x: q.x, y: q.y - 120, v: '¡Crítico!', c: '#FFE14D', t: 0 }); if (h.nova) R.nums.push({ x: q.x, y: q.y - 125, v: h.inf ? '¡ERUPCIÓN INFERNAL!' : '✦ NOVA CELESTIAL ✦', c: h.inf ? '#FFB060' : '#BFF4FF', t: 0, big: true });
    R.shake = Math.max(R.shake, h.nova ? 30 : h.gig ? 14 : h.cr ? 10 : 6); R.stop = Math.max(R.stop || 0, h.nova ? .2 : h.cr || h.gig ? .06 : .03); vib(h.nova ? [80, 40, 120] : h.gig ? [40, 20, 50] : 10); }
  function impacto(e) {
    if (e.olaH && !R.olaOk) for (const h of e.olaH) olaGolpe({ id: h[0], d: h[1], cr: h[2], r: h[3] });
    if (e.ortH && !R.olaOk) for (const h of e.ortH) olaGolpe({ id: h[1], d: h[2], cr: h[3], r: '' });   /* g77 */
    if (e.bombH && !R.olaOk) for (const h of e.bombH) olaGolpe({ id: h[1], d: h[2], cr: h[3], r: '' });   /* g76 */   /* g75 · sin la ola pintada: los números igual */
    if ((e.k === 'estrellas' || e.k === 'novaC') && !R.estOk) for (const h of e.hits || []) estGolpe({ id: h[0], d: h[1], cr: e.k === 'estrellas' ? h[2] : 0, gig: e.k === 'estrellas' ? h[3] : 1, nova: e.k === 'novaC', inf: e.dim === 'inf' });   /* g69 · sin efectos pintados: los números igual */
    R.pego = true; R.hp = Object.assign({}, e.hp); if (e.es) R.es = e.es; if (e.bf) R.bf = e.bf; if (e.ds) dspHud(e.ds); if (e.a && e.b && e.d > 0 && !e.esq && R.dsK && R.dsK[e.a] && R.res.U[e.b]) { const X = dspK(R.dsK[e.a]), q = cuerpoDe(e.b), L = R.dsPl || (R.dsPl = []), tp = DPT[R.dsK[e.a]] || [8];   /* g125 · con el despertar, cada golpe pega con su color */
      (R.anillos = R.anillos || []).push({ x: q.x, y: q.y, c: X ? X.c : '#fff', t: 0, d: .34, r: 95 }); R.shake = Math.max(R.shake || 0, 10); R.stop = Math.max(R.stop || 0, .06);
      for (let i = 0; i < 7; i++) { const a2 = Math.random() * 6.283, v = 180 + Math.random() * 300; L.push({ id: e.a, q: tp[i % tp.length], x: q.x, y: q.y, vx: Math.cos(a2) * v, vy: Math.sin(a2) * v - 50, r: a2, vr: (Math.random() - .5) * 6, s: 24 + Math.random() * 26, t0: R.dsPt0 || 0, life: .45 + Math.random() * .3 }); } }   /* g57h */
    if (e.crit && e.b && !e.esq && R.res.U[e.b]) (R.elec = R.elec || []).push({ id: e.b, t0: performance.now() });   /* g57h · el crítico la electrocuta */
    if (e.k === 'buff') { const l = lugar(e.a), el = e.t === 'elec'; R.nums.push({ x: l.x, y: l.y - 190, v: el ? '¡Cuerpo eléctrico!' : '¡Viento protector!', c: el ? '#FFE14D' : '#6CCBFF', t: 0, big: true }); R.nums.push({ x: l.x, y: l.y - 150, v: el ? '+críticos · 5 golpes' : '+defensa · 5 golpes', c: '#FFFFFF', t: 0 }); R.shake = Math.max(R.shake, 12); vib([20, 30, 20]);
      const P2 = pieDe(e.a, R.tt || 0), hh = HL(); for (let k = 0; k < 3; k++) P.burst(P2.x, P2.y - hh * .5, el ? ['#FFE14D', '#FFFFFF', '#9FD8FF'][k] : ['#6CCBFF', '#FFFFFF', '#CFEFFF'][k], 18, 420, .6, 6); if (el) (R.elec = R.elec || []).push({ id: e.a, t0: performance.now() }); }
    if (e.k === 'frenesi' && e.ini) { R.shake = Math.max(R.shake, 16); golpeCam(0, 10, .3); vib([30, 30, 30, 30, 60]); for (const id of ['A0', 'B0']) { const l = lugar(id); P.burst(l.x, l.y - 40, '#FFB13D', 20, 420, .6, 6); } }
    if (R.tajo && R.tajo.e === e) { R.tajo.hit = performance.now(); const lb = lugar(e.b); R.nums.push({ x: lb.x, y: lb.y - 190, v: e.tajo === 2 ? '¡Onda de luz!' : '¡Tajo de luz!', c: '#FFD27A', t: 0, big: true }); if (!e.esq) { R.shake = Math.max(R.shake, 20); golpeCam(R.tajo.dir * 26, -8, .34); vib([20, 30, 40]); P.burst(lb.x, lb.y - 10, '#FFD27A', 30, 460, .7, 7); P.burst(lb.x, lb.y - 10, '#FFFFFF', 10, 360, .4, 5); P.burst(lb.x, lb.y - 10, '#9FD8FF', 12, 300, .5, 4); } }
    /* g46 · chispazos y explosiones: cada golpe tiene que sentirse */
    if (e.refl && e.a) { const l = lugar(e.a), lb = lugar(e.b); R.anim[e.a] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x, y: lb.y - 150, v: '¡Reflejo!', c: '#C9FF9E', t: 0, big: true }); R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.refl, c: '#C9FF9E', t: 0 }); chis(l.x, l.y - 52, '#C9FF9E', 1.3); (R.anillos = R.anillos || []).push({ x: lb.x - lb.dir * 26, y: lb.y - 55, c: '#C9FF9E', t: 0, d: .32, r: 46 }); R.stop = Math.max(R.stop || 0, .12); }   /* g50 */
    if (e.b && e.d > 0 && !e.hits && !e.pulso && e.k !== 'tiros' && e.k !== 'ae' && R.res.U[e.b]) { const lb = lugar(e.b), main = R.res.U[e.b].main, y = lb.y - (main ? 52 : 6), c = e.k === 'hech' ? (SP[e.sp] || {}).c || '#FFE9A0' : e.k === 'aletazo' || e.k === 'bola' ? ELC2[e.el] || '#FFE9A0' : e.arma && ARMAS[e.arma] ? ARMAS[e.arma].c : '#FFE9A0';
      if (e.k !== 'hech') (bas(e.arma ? 'tajo' : e.puno ? 'puno' : e.k === 'aletazo' ? 'aletazo' : 'puno', lb.x, y, { s: e.arma ? 110 : 95, fl: lugar(e.a).dir < 0, d: .3, sat: .65, a: .9 }), sensa(e.b, lb.x, y, e.el || (e.arma ? 'roca' : 'luz'), e.d, lugar(e.a).dir, e.crit, e.arma ? 'arma' : 'basico'));   /* g70 */
      if (e.k === 'hech') { if (!(R.ult && typeof ULTIS !== 'undefined' && ULTIS.sinBoom && ULTIS.sinBoom())) boom(lb.x, y, c, (SP[e.sp] || {}).q || 3); } else if (e.k === 'golpe' && e.puno && FX3 && typeof VFX !== 'undefined') VFX.punio(lb.x, y, c, lugar(e.a).dir); else { chis(lb.x, y, c, e.crit ? 1.4 : 1); brillo(lb.x, y, e.el || (e.arma ? 'rayo' : ''), e.crit ? 84 : 60, e.crit ? .4 : .32); }
      if (e.k !== 'hech') { R.stop = Math.max(R.stop || 0, e.crit ? .12 : .065); R.shake = Math.max(R.shake, e.crit ? 13 : 7); (R.anillos = R.anillos || []).push({ x: lb.x, y, c, t: 0, d: e.crit ? .36 : .26, r: e.crit ? 70 : 46 }); P.burst(lb.x, y, c, e.crit ? 26 : 16, e.crit ? 380 : 300, .45, 7); P.burst(lb.x, y, '#FFFFFF', 8, 220, .3, 5); } }   /* g50 · básicos con más impacto */
    if (e.k === 'hech' && e.hits) { const lb = lugar(e.b), c = (SP[e.sp] || {}).c || '#FFE9A0', TT = typeof VFXR !== 'undefined' && VFXR.tiemposCopa ? VFXR.tiemposCopa(e.sp) : e.hits.map((x, i) => .1 + i * .12), t0 = R.t - .56 * (R.dur - R.pre) * 0;
      e.hits.forEach((d, i) => R.tl.push({ at: R.t + Math.max(0, (TT[i] || TT[TT.length - 1]) - TT[0]), fn: () => { if (d > 0) { R.anim[e.b] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x + (i - 2) * 24, y: lb.y - 112 - i * 13, v: '−' + d, c: '#fff', t: 0, big: d > 18 }); R.shake = Math.max(R.shake, 7); } else { R.anim[e.b] = { k: e.fal[i] === 'tp' ? 'tp' : 'esq', t: 0 }; R.nums.push({ x: lb.x + (i - 2) * 24, y: lb.y - 150, v: e.fal[i] === 'muro' ? '¡El muro!' : e.fal[i] === 'clon' ? '¡Clon!' : '¡Esquiva!', c: e.fal[i] === 'muro' ? '#E0C49A' : '#6CCBFF', t: 0 }); } } })); }
    R.muroV = R.muroV || {}; R.invV = R.invV || {};
    if (e.muroPone) { const lm = lugar(e.a), hm = HL(); R.muroV[e.a] = { n: 4, t0: performance.now(), hit: -9, x: lm.x + lm.dir * hm * 1.25, y: lm.y + 55 * (lm.s / .361), dir: lm.dir };   /* g64 · anclado al escenario: NO sigue a la luciérnaga */ try { if (typeof ULTIS !== 'undefined' && ULTIS.muroNace) ULTIS.muroNace(ULAPI, R.muroV[e.a]); } catch (x) {} const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 170, v: '¡Muro de piedra!', c: '#E0C49A', t: 0, big: true }); R.shake = Math.max(R.shake, 8); P.burst(l.x + l.dir * 60, l.y + 40, '#A08A6E', 26, 260, .6, 8); }
    if (e.muro2 && e.b && R.muroV[e.b]) { R.muroV[e.b].n--; R.muroV[e.b].hit = performance.now(); try { if (typeof ULTIS !== 'undefined' && ULTIS.muroGolpe) ULTIS.muroGolpe(ULAPI, R.muroV[e.b], R.muroV[e.b].n <= 0); } catch (x) {} if (R.muroV[e.b].n <= 0) R.muroV[e.b].fin = performance.now(); const l = lugar(e.b); R.nums.push({ x: l.x + l.dir * 40, y: l.y - 150, v: '¡El muro!', c: '#E0C49A', t: 0 }); chis(l.x + l.dir * 70, l.y - 20, '#E0C49A', 1.1); if (R.muroV[e.b].n <= 0) { P.burst(l.x + l.dir * 70, l.y, '#A08A6E', 30, 300, .7, 9); delete R.muroV[e.b]; } }
    if (e.k === 'combo') for (const x of e.hits) if (x === -1 && R.muroV[e.b]) { R.muroV[e.b].n--; R.muroV[e.b].hit = performance.now(); if (R.muroV[e.b].n <= 0) R.muroV[e.b].fin = performance.now(); }
    if (e.k === 'hech' && e.fal) for (const x of e.fal) if (x === 'muro' && R.muroV[e.b]) { R.muroV[e.b].n--; R.muroV[e.b].hit = performance.now(); if (R.muroV[e.b].n <= 0) R.muroV[e.b].fin = performance.now(); }
    if (e.k === 'muroFin' && R.muroV[e.a]) { R.muroV[e.a].fin = performance.now(); const l = lugar(e.a); R.nums.push({ x: R.muroV[e.a].x, y: l.y - 150, v: 'El muro se desmorona', c: '#E0C49A', t: 0 }); }   /* g64 */
    if (e.invPone) { const l0 = lugar(e.a), hh0 = HL(); R.invV[e.a] = { t: e.invPone, ataca: -9, t0: performance.now(), x: l0.x + l0.dir * hh0 * (e.invPone === 'torreta' ? 1.05 : .62), y: l0.y + (l0.alt || 0) + 55 * (l0.s / .361) + hh0 * .02, dir: l0.dir }; const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 170, v: e.invPone === 'torreta' ? '¡Torreta de cristal!' : '¡Planta carnívora!', c: e.invPone === 'torreta' ? '#9FE8FF' : '#8FE07A', t: 0, big: true }); P.burst(l.x + l.dir * 70, l.y + 40, '#7BE36A', 26, 240, .6, 8); }
    if (e.k === 'invoca' && e.pulso) {   /* g64 · Torreta de cristal · Pulso de la vida */
      const iv = R.invV[e.a], la = lugar(e.a), lb = lugar(e.b); if (iv) { iv.ataca = performance.now(); iv.olas = 10 - e.ola; }
      for (const [id, d, f] of e.hitsP || []) { const l = lugar(id), main = R.res.U[id] && R.res.U[id].main; if (d > 0) { R.anim[id] = { k: 'hit', t: 0, d: main ? .5 : 0 }; R.nums.push({ x: l.x + (main ? 0 : 6), y: l.y - (main ? 115 : 40), v: '−' + d, c: '#fff', t: 0 }); } else R.nums.push({ x: l.x, y: l.y - (main ? 120 : 45), v: f === 'muro' ? '¡Muro!' : '¡Esquiva!', c: '#BFE6FF', t: 0 }); }
      for (const [id, v] of e.curas || []) { const l = lugar(id), main = R.res.U[id] && R.res.U[id].main; R.nums.push({ x: l.x + 16, y: l.y - (main ? 145 : 62), v: '+' + v, c: '#7DF0A8', t: 0 }); }
      R.nums.push({ x: la.x, y: la.y - 178, v: 'Pulso de la vida ' + e.ola + '/10', c: '#9FE8FF', t: 0 });
      R.shake = Math.max(R.shake, 7); try { if (typeof ULTIS !== 'undefined' && ULTIS.pulso && iv) ULTIS.pulso(ULAPI, iv, e); } catch (x) {}
      if (e.fin && iv) iv.fin = performance.now(); }
    else if (e.k === 'invoca') { const iv = R.invV[e.a], lb = lugar(e.b), c = e.t === 'torreta' ? '#9FE8FF' : '#7BE36A'; if (iv) { iv.ataca = performance.now(); iv.var = (iv.var == null ? 0 : iv.var + 1) % 3; }
      if (iv && e.t === 'planta' && iv.x != null) { const hh0 = HL(); (R.pBal = R.pBal || []).push({ x0: iv.x + iv.dir * hh0 * .28, y0: iv.y - hh0 * .5, b: e.b, t0: performance.now(), d: .32, esq: !!e.esq }); }   /* g56c · la planta dispara */
      if (e.d) { R.anim[e.b] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x, y: lb.y - 115, v: '−' + e.d, c: '#fff', t: 0 }); chis(lb.x, lb.y - 52, c, 1.2); R.nums.push({ x: lb.x, y: lb.y - 160, v: e.t === 'torreta' ? '¡Zap!' : '¡Ñam!', c, t: 0 }); }
      if (e.fin) { if (iv && iv.t === 'planta') iv.fin = performance.now(); else delete R.invV[e.a]; } }   /* g56 · la planta se marchita antes de irse */
    if (e.vul && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 175, v: '¡Defensa rota!', c: '#E0C49A', t: 0 }); }
    if (e.lento && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 175, v: '¡Lenta!', c: '#FFD27A', t: 0 }); }
    if (e.roba && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 180, v: '−carga', c: '#B48BFF', t: 0 }); }
    if (FX3 && (e.k === 'hech' || e.k === 'aire' || e.k === 'choque' || e.k === 'ult')) { const r = FXH.impacto(); if (r) { const fuerte = e.k === 'hech' && e.d > 0; R.shake = Math.max(R.shake, r.shake * (fuerte ? 1.8 : 1)); R.stop = Math.max(r.stop, fuerte ? .2 : 0); } }
    rigImpacto(e);
    if (e.b && e.d && !e.esq && !e.clon && !e.hits && !e.pulso && e.k !== 'tiros') { const l = lugar(e.b); R.anim[e.b] = { k: 'hit', t: 0, crit: !!(e.crit && R.res.U[e.b] && R.res.U[e.b].main), d: (e.k === 'hech' || e.k === 'ult') ? .95 : 0 }; R.nums.push({ x: l.x, y: l.y - (R.res.U[e.b].main ? 110 : 30), v: '−' + (e.agj && R.ult ? e.agj[1] : e.d), c: e.crit ? '#FFE14D' : '#fff', t: 0, big: e.crit }); R.shake = Math.max(R.shake, e.crit ? 10 : 4); P.burst(l.x, l.y - (R.res.U[e.b].main ? 50 : 4), e.k === 'aletazo' ? ELC[e.el] : e.k === 'hech' ? (SP[e.sp] || ULT[e.sp] || {}).c || '#fff' : '#FFE9A0', e.crit ? 26 : 14, 240, .5, 9); vib(e.crit ? 30 : 10); }
    /* g38 · ayudas de los compañeros */
    if (e.k === 'escudo') { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 130, v: '+' + e.sh + ' escudo', c: e.gran ? '#FFE14D' : '#8FD4FF', t: 0, big: !!e.gran }); P.burst(l.x, l.y - 40, e.gran ? '#FFCB3D' : '#8FD4FF', e.gran ? 34 : 18, 200, .6, 8); if (e.a && R.res.U[e.a]) R.anim[e.a] = { k: 'def', t: 0 }; if (e.gran) R.shake = Math.max(R.shake, 6); }
    /* g42 · talentos */
    if (e.k === 'rafaga') { R.rafI = 0; R.rafT = 0; const l = lugar(e.a); R.nums.push({ x: W * .5, y: l.y - 205, v: '¡Ráfaga!', c: '#6CCBFF', t: 0, big: true }); }
    if (e.k === 'talento') { const l = lugar(e.a), T = { viento: ['¡Paso de viento!', '#6CCBFF'], carga: ['¡Puño cargado!', '#FF8A5B'], terremoto: ['¡Terremoto!', '#FF8A5B'], revive: ['¡Segunda vida!', '#5AD594'], doma: ['¡Domado!', '#5AD594'], muralla: ['¡Muralla!', '#FFCB3D'], rocio: ['¡Rocío!', '#FF85B4'], luna: ['¡Luz de luna!', '#FF85B4'] }[e.t] || (x => x ? ['¡' + x.n + '!', (TIPOS[(R.res.U[e.a] || {}).ty] || {}).c || '#FFE38A'] : ['', '#fff'])(TALC.uno((R.res.U[e.a] || {}).ty, e.t));
      if (e.sh) { R.nums.push({ x: l.x, y: l.y - 140, v: '+' + e.sh + ' escudo', c: '#FFE38A', t: 0 }); aura(e.a, 'escudo_oro', 1.1, 'frente', 1); }
      if (e.t === 'rocio' && e.q && e.b) { const lb = lugar(e.b); R.anim[e.b] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x, y: lb.y - 110, v: '−' + e.q, c: '#FFD0E4', t: 0 }); P.burst(lb.x, lb.y - 40, '#FF85B4', 18, 200, .6, 7); }
      if (e.t === 'enjambre') { R.shake = Math.max(R.shake, 12); for (const [id, d] of e.area || []) { const lb = lugar(id); R.anim[id] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x + (Math.random() - .5) * 60, y: lb.y - 110 - Math.random() * 40, v: '−' + d, c: '#7DF0A8', t: 0 }); } }
      if (e.d && (e.t === 'rocio' || e.t === 'luna')) R.nums.push({ x: l.x, y: l.y - 135, v: '+' + e.d, c: '#7DF0A8', t: 0, big: e.t === 'luna' });
      R.nums.push({ x: W * .5, y: l.y - 205, v: T[0], c: T[1], t: 0, big: true }); P.burst(l.x, l.y - 50, T[1], 28, 220, .7, 9);
      if (e.t === 'terremoto') { R.shake = Math.max(R.shake, 22); R.stop = .18; vib([40, 30, 60]); for (const [id, d] of e.area || []) { const lb = lugar(id); R.anim[id] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x, y: lb.y - (R.res.U[id].main ? 110 : 30), v: '−' + d, c: '#FFB37A', t: 0 }); P.burst(lb.x, lb.y + 10, '#A0703A', 22, 260, .6, 9); } }
      if (e.t === 'revive' && e.b) { const lb = lugar(e.b); R.nums.push({ x: lb.x, y: lb.y - 40, v: '+vida', c: '#7DF0A8', t: 0 }); P.burst(lb.x, lb.y - 10, '#7DF0A8', 30, 200, .9, 8); }
      if (e.t === 'doma' && e.b) { R.lado = R.lado || {}; R.lado[e.b] = e.lado; const lb = lugar(e.b); P.burst(lb.x, lb.y - 10, '#5AD594', 30, 220, .8, 8); } }
    /* g41 */
    if (e.k === 'cielo') { const l = lugar(e.a), N = { fruta: ['¡Fruta de luz!', '#7DF0A8'], escudo: ['¡Escudo de hoja!', '#9BF0BF'], estrella: ['¡Estrella fugaz!', '#FFE14D'], trebol: ['¡Trébol de la suerte!', '#7BE36A'] }[e.o];
      R.nums.push({ x: l.x, y: l.y - 185, v: N[0], c: N[1], t: 0, big: true }); if (e.d) R.nums.push({ x: l.x, y: l.y - 135, v: '+' + e.d, c: '#7DF0A8', t: 0, big: true });
      P.burst(l.x, l.y - 50, N[1], 30, 220, .8, 9); P.burst(l.x, l.y - 50, '#FFFFFF', 12, 160, .5, 6); R.shake = Math.max(R.shake, 5); vib(20); }
    if (e.k === 'apoyo') { const l = lugar(e.b), N = { escudo: ['+' + e.v + ' escudo', '#8FD4FF'], cura: ['+' + e.v, '#7DF0A8'], carga: ['Definitivo ' + e.c + ' %', '#FFCB3D'], furia: ['¡Furia!', '#FF8A3C'], veneno: ['¡Veneno!', '#B8F05A'], ciega: ['¡Ciega!', '#C9B8FF'], atrapa: ['¡Atrapada!', '#E6E6F0'] }[e.t] || ['', '#fff'];
      R.nums.push({ x: l.x, y: l.y - 140, v: N[0], c: N[1], t: 0 }); P.burst(l.x, l.y - 45, N[1], 16, 170, .55, 7); if (R.res.U[e.a]) R.anim[e.a] = { k: 'def', t: 0 }; }
    if (e.k === 'choca' && (e.t === 'tajos' || e.t === 'tajoHech')) { const la = lugar(e.a), lb = lugar(e.b), y = (la.y + lb.y) / 2 - 70;   /* g57c · ¡choque de súper básicos! */
      R.nums.push({ x: W * .5, y: y - 100, v: '¡Choque!', c: '#FFD27A', t: 0, big: true }); R.nums.push({ x: W * .5, y: y - 52, v: '+' + (e.carga || 25) + ' % Definitivo', c: '#FFE9A0', t: 0 });
      if (R.tajo2) R.tajo2.hit = performance.now(); R.shake = Math.max(R.shake, 34); golpeCam(0, 18, .4); vib([30, 40, 60]);
      for (let i = 0; i < 3; i++) P.burst(W * .5, y + 40, ['#FFD27A', '#FFFFFF', '#9FD8FF'][i], 26, 620, .8, 8); }
    else if (e.k === 'choca') { const la = lugar(e.a), lb = lugar(e.b), x = (la.x + lb.x) / 2, y = (la.y + lb.y) / 2 - 70;
      R.nums.push({ x: W * .5, y: y - 90, v: '¡Kaboom!', c: '#FFCB3D', t: 0, big: true }); R.nums.push({ x: W * .5, y: y - 45, v: e.cura ? 'chispas que curan' : '+20 % Definitivo', c: e.cura ? '#7DF0A8' : '#FFE9A0', t: 0 });
      if (e.cura) { if (e.cura[0]) R.nums.push({ x: la.x, y: la.y - 130, v: '+' + e.cura[0], c: '#7DF0A8', t: 0 }); if (e.cura[1]) R.nums.push({ x: lb.x, y: lb.y - 130, v: '+' + e.cura[1], c: '#7DF0A8', t: 0 }); }
      P.burst(x, y, '#FFE9A0', 46, 380, .7, 10); P.burst(x, y, ELC[e.el] || '#fff', 24, 300, .6, 8); P.burst(x, y, ELC[e.el2] || '#fff', 24, 300, .6, 8); R.shake = Math.max(R.shake, 15); R.stop = .16; vib([20, 30, 50]); }
    if (e.anula && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 150, v: '¡Bloqueado!', c: '#9BF0BF', t: 0, big: true }); P.burst(l.x, l.y - 50, '#9BF0BF', 26, 260, .6, 9); }
    if (e.espinas) { const l = lugar(e.a); R.anim[e.a] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - 120, v: '¡Espinas! −' + e.espinas, c: '#FFCB3D', t: 0 }); }
    if (e.muralla && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Muralla!', c: '#FFCB3D', t: 0 }); }
    if (e.suerte && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Suerte!', c: '#7BE36A', t: 0 }); }
    if (e.furia && e.b) { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 165, v: '¡Furia!', c: '#FF8A3C', t: 0 }); }
    if (e.k === 'bola' && e.b) { const l = lugar(e.b); P.burst(l.x, l.y - 55, ELC[e.el] || '#FFE9A0', 22, 260, .5, 8); P.burst(l.x, l.y - 55, '#FFFFFF', 10, 200, .35, 6); }
    if (e.k === 'pocion') { const l = lugar(e.a); R.anim[e.a] = { k: 'cura', t: 0 }; R.nums.push({ x: l.x, y: l.y - 130, v: '+' + e.d, c: '#7DF0A8', t: 0, big: true }); R.nums.push({ x: l.x, y: l.y - 175, v: '¡Poción de rocío!', c: '#C9FFDF', t: 0 }); P.burst(l.x, l.y - 50, '#7DF0A8', 26, 160, .9, 8); P.burst(l.x, l.y - 50, '#FFFFFF', 10, 120, .6, 6); }
    if (e.k === 'marca') { try { if (typeof ULTIS !== 'undefined' && ULTIS.explotaMarca) ULTIS.explotaMarca(e.b, ULAPI); } catch (x) {} R.shake = Math.max(R.shake, 16); }   /* g64 · Haz de los Eones */
    if (e.k === 'lava' || e.k === 'corte') { const l = lugar(e.a); R.anim[e.a] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.d, c: e.crit ? '#FFE14D' : e.k === 'lava' ? '#FF8A3C' : '#FFF0A8', t: 0, big: !!e.crit }); if (e.crit) R.nums.push({ x: l.x, y: l.y - 150, v: '¡Crítico!', c: '#FFE14D', t: 0 }); P.burst(l.x, l.y - 30, e.k === 'lava' ? '#FF7A2A' : '#FFF0A8', 16, 160, .6, 7); try { if (typeof ULTIS !== 'undefined' && ULTIS.tick) ULTIS.tick(ULAPI, e); } catch (x) {} }   /* g65 */
    if (e.k === 'sangra') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.d, c: '#FF4D6A', t: 0 }); P.burst(l.x, l.y - 40, '#FF4D6A', 14, 130, .6, 7); P.burst(l.x, l.y - 40, '#7A0018', 8, 90, .7, 6); }   /* g58 · Lanza fantasma */
    if (e.k === 'veneno') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.d, c: '#B8F05A', t: 0 }); P.burst(l.x, l.y - 30, '#9BE05A', 10, 110, .5, 7); }
    if (e.k === 'ult') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 170, v: e.carga ? '¡Definitivo!' : '¡Despertar!', c: '#C9FF9E', t: 0, big: true }); R.shake = Math.max(R.shake, 16); vib([30, 40, 60]); }
    if (e.veneno && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 150, v: '¡Veneno!', c: '#B8F05A', t: 0 }); }
    if (e.moja && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 150, v: '¡Mojada!', c: '#8FD4FF', t: 0 }); P.burst(l.x, l.y - 40, '#4FB3FF', 16, 180, .5, 7); }
    if (e.marea && e.b && e.roca) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 150, v: '¡Mareada!', c: '#FFE9A0', t: 0 }); }
    if (e.eco) { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Eco de agua!', c: '#8FD4FF', t: 0 }); }
    if (e.area) for (const [id, d] of e.area) { const l = lugar(id); R.anim[id] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - (R.res.U[id].main ? 110 : 30), v: '−' + d, c: '#FFE9A0', t: 0 }); }   /* g40 */
    if (e.arco) for (const [id, d] of e.arco) { const l = lugar(id); R.anim[id] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - (R.res.U[id].main ? 110 : 30), v: '−' + d, c: '#C9FF9E', t: 0 }); P.burst(l.x, l.y - 20, '#9BE05A', 14, 240, .45, 8); }
    if (e.arco) { const l = lugar(e.b); R.nums.push({ x: Math.max(W * .22, Math.min(W * .78, l.x)), y: l.y - 170, v: '¡Tajo en arco!', c: '#C9FF9E', t: 0, big: true }); R.shake = Math.max(R.shake, 9); }
    /* g37 · choque en el aire: daño a las dos (o a la que perdió), esquivas, cartel en el medio */
    if (e.k === 'choque') { try { ondaChoque(e); } catch (x) {}
      for (const [id, d, esq, clon] of [[e.a, e.dA, e.esqA, e.clonA], [e.b, e.dB, e.esqB, e.clonB]]) { const l = lugar(id);
        if (d) { R.anim[id] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - 110, v: '−' + d, c: '#fff', t: 0, big: d > 25 }); P.burst(l.x, l.y - 50, (SP[id === e.a ? e.sp2 : e.sp] || {}).c || '#fff', 16, 240, .5, 9); }
        else if (esq) { R.anim[id] = { k: 'esq', t: 0, v: (R.i + (id === 'A0' ? 0 : 3)) % 5 }; R.nums.push({ x: l.x, y: l.y - 120, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); }
        else if (clon) R.nums.push({ x: l.x, y: l.y - 120, v: '¡Era un clon!', c: '#6CCBFF', t: 0 }); }
      if (!FX3) { const la = lugar(e.a), lb = lugar(e.b), T = { kaboom: '¡Kaboom!', cruzan: '¡Se cruzaron!', anulan: '¡Se anularon!', parcial: '¡Choque!', rebote: '¡Rebotó!' }[e.t]; R.nums.push({ x: (la.x + lb.x) / 2, y: (la.y + lb.y) / 2 - 120, v: T, c: '#FFCB3D', t: 0, big: true }); P.burst((la.x + lb.x) / 2, (la.y + lb.y) / 2 - 60, '#FFE9A0', 30, 300, .6, 9); }
      R.shake = Math.max(R.shake, e.t === 'kaboom' ? 14 : 8); vib(e.t === 'kaboom' ? [20, 30, 40] : 16);
    }
    if (e.esq && e.b) { const l = lugar(e.b); R.anim[e.b] = { k: e.tp || e.parp ? 'tp' : 'esq', t: 0 }; R.nums.push({ x: l.x, y: l.y - 120, v: e.tp ? '¡Lo atraviesa!' : e.parp ? '¡Parpadeo!' : '¡Esquiva!', c: e.tp || e.parp ? '#9FF0E0' : '#6CCBFF', t: 0 }); if (e.tp || e.parp) { P.burst(l.x, l.y - 50, '#FFE38A', 22, 220, .7, 6); P.burst(l.x, l.y - 50, '#9FF0E0', 12, 180, .6, 6); } }
    /* g45 · habilidades especiales */
    R.burb = R.burb || {}; R.espo = R.espo || {};
    if (e.k === 'hech' && e.apagado) { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 170, v: '¡Apagado!', c: '#C9B8FF', t: 0, big: true }); P.burst(l.x + l.dir * 30, l.y - 60, '#8A8FA0', 22, 160, .7, 9); P.burst(l.x + l.dir * 30, l.y - 60, '#C9B8FF', 10, 220, .5, 6); }
    if (e.apaga && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 165, v: '¡Le apaga el próximo!', c: '#C9B8FF', t: 0 }); }
    if (e.burb && e.b) { R.burb[e.b] = 1; const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 175, v: '¡Atrapada!', c: '#8FD4FF', t: 0, big: true }); }
    if (e.plop && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Plop!', c: '#BFE6FF', t: 0 }); P.burst(l.x, l.y - 50, '#BFE6FF', 26, 260, .5, 9); }
    const pop = id => { if (!R.burb[id]) return; R.burb[id] = 0; const l = lugar(id); R.nums.push({ x: l.x, y: l.y - 185, v: '¡Pop!', c: '#BFE6FF', t: 0, big: true }); P.burst(l.x, l.y - 60, '#BFE6FF', 34, 300, .55, 9); P.burst(l.x, l.y - 60, '#FFFFFF', 14, 240, .4, 6); };
    if (e.pop) for (const id of e.pop) pop(id);
    if (e.k === 'quieta' && e.burb) pop(e.a);
    if (e.espPone) R.espo[e.a] = 1;
    if (e.k === 'espFin') R.espo[e.a] = 0;
    if (e.esp && e.espDe) { R.espo[e.espDe] = e.espQ ? 1 : 0; const l = lugar(e.espDe); R.nums.push({ x: l.x, y: l.y - 185, v: '¡Absorbe ' + e.esp + '!', c: '#FFD27A', t: 0, big: true }); if (e.espCura) R.nums.push({ x: l.x, y: l.y - 135, v: '+' + e.espCura, c: '#7DF0A8', t: 0 }); P.burst(l.x, l.y - 55, '#FFD27A', 30, 200, .7, 8); }
    if (e.tpPone) { const l = lugar(e.a); R.anim[e.a] = { k: 'tp', t: 0 }; R.nums.push({ x: l.x, y: l.y - 170, v: '¡Luciérnagas!', c: '#9FF0E0', t: 0 }); }
    if (e.robo || e.bloqR || e.uy) { const l = lugar(e.a), sp = e.robo || e.bloqR; R.nums.push({ x: W * .5, y: l.y - 175, v: e.robo ? '¡Copió ' + ((SP[sp] || {}).n || sp) + '!' : e.bloqR ? '¡Le gastó ' + ((SP[sp] || {}).n || sp) + '!' : '¡Uy! Una hoja seca', c: e.uy ? '#E0C79A' : '#FFE9A0', t: 0, big: !e.uy }); }
    if (e.k === 'atrapaArma') { const l = lugar(e.a), c0 = R.cae || { x: lugar(e.b).x, y: lugar(e.b).y - 60 }; R.vuela = { id: e.arma, x0: c0.x, y0: c0.y, x1: l.x + l.dir * 40, y1: l.y - 30, t: 0, d: .5 }; R.cae = null; R.nums.push({ x: W * .5, y: l.y - 205, v: '¡Manos de urraca!', c: '#FFE9A0', t: 0, big: true }); P.burst(l.x + l.dir * 40, l.y - 30, '#FFE9A0', 22, 200, .6, 7); }
    if (e.k === 'tira') { const l = lugar(e.a); R.cae = { id: e.arma, x: l.x + l.dir * 40, y: l.y - 30, vx: -l.dir * 220, vy: -260, r: 0, t: 0 }; }
    if (e.k === 'rebota') { const l = lugar(e.a), c0 = R.cae; R.cae = { id: e.arma, x: l.x, y: l.y - 120, vx: -l.dir * 160, vy: -300, r: 0, t: 0 }; R.anim[e.a] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - 170, v: '¡Plonk!', c: '#FFE14D', t: 0, big: true }); P.burst(l.x, l.y - 110, '#FFE14D', 14, 160, .6, 7); if (c0) c0.y = H * 2; }
    /* g36: Bellotín ataja */
    if (e.ataja) { const l = lugar(e.ataja), lb = lugar(e.b); R.anim[e.ataja] = { k: 'def', t: 0 }; R.nums.push({ x: (l.x + lb.x) / 2, y: lb.y - 140, v: '¡Atajado!', c: '#C9FF9E', t: 0 }); P.burst((l.x + lb.x) / 2, lb.y - 40, '#C9FF9E', 16, 220, .45, 7); R.shake = Math.max(R.shake, 5); }
    if (e.atrapa && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 150, v: '¡Atrapada!', c: '#E6D6FF', t: 0 }); }
    if (e.quema && e.b) { const l = lugar(e.b); P.burst(l.x, l.y - 30, '#FF8A5B', 18, 200, .5, 8); }
    /* g33: bloqueo, crítico de hechizo y último aliento */
    if (e.bloq && e.b) { aura(e.b, 'escudo_oro', .55, 'frente', .9); const l = lugar(e.b); if (R.res.U[e.b].main) R.anim[e.b] = { k: 'bloq', t: 0 }; R.nums.push({ x: l.x - l.dir * 10, y: l.y - 150, v: '¡Bloquea!', c: '#C9FF9E', t: 0 }); P.burst(l.x + l.dir * 30, l.y - 50, '#FFE9A0', 14, 200, .4, 6); }
    if (e.crit && e.d && e.k === 'hech' && e.b) { const l = lugar(e.b); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Crítico!', c: '#FFE14D', t: 0 }); R.shake = Math.max(R.shake, 12); }
    if (e.k === 'aliento') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 140, v: '¡Último aliento!', c: '#FF9A3B', t: 0, big: true }); P.burst(l.x, l.y - 40, '#FF9A3B', 30, 240, .8, 9); P.burst(l.x, l.y - 40, '#FFE14D', 18, 160, .6, 6); R.shake = Math.max(R.shake, 6); }
    if (e.k === 'cura' || e.k === 'aire' || (e.k === 'hech' && e.cura)) { const id = e.k === 'cura' ? e.b : e.a, l = lugar(id); R.nums.push({ x: l.x, y: l.y - 110, v: '+' + (e.cura || e.d), c: '#5AD594', t: 0 }); P.burst(l.x, l.y - 40, '#5AD594', 18, 160, .6, 8); }
    if (e.k === 'quema') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.d, c: '#FF8A5B', t: 0 }); P.burst(l.x, l.y - 30, '#FF8A5B', 10, 120, .4, 7); }
    if (e.k === 'cae') { const l = lugar(e.a); R.cae = { id: e.arma, x: l.x + l.dir * 40, y: l.y - 30, vx: -l.dir * 120, vy: -240, r: 0, t: 0 }; }
    if (e.k === 'saca') { const l = lugar(e.a); P.burst(l.x + l.dir * 40, l.y - 30, ARMAS[e.arma].c, 16, 160, .5, 8); }
    if (e.k === 'fin' && e.gana === 'E') { R.ko = 'A0'; R.ko2 = 'B0'; }   /* g57c */
    else if (e.k === 'fin') { R.ko = e.gana === 'A' ? 'B0' : 'A0'; if (e.gana === 'A') for (let i = 0; i < 70; i++) P.add({ x: W / 2 + rnd(-40, 40), y: H * .3, vx: rnd(-260, 260), vy: rnd(-380, -80), g: 480, life: rnd(1, 1.8), size: rnd(4, 7), color: ['#FFCB3D', '#FF85B4', '#6FE3C1', '#4FB3FF'][i % 4], drag: .6 }); }
  }
  function paso(dt) {
    if (!R.e) { const nx = R.res && R.res.ev[R.i + 1]; if (nx && FX3 && typeof ULTIS !== 'undefined' && ULTIS.falta && ULTIS.falta(nx)) { R.espW = (R.espW || 0) + dt; if (R.espW < 5) return; } R.espW = 0; siguiente(); }   /* g66 · si el dibujo del poder todavía no bajó, espera (hasta 5 s) en vez de tirarlo sin verse */
    if (!R.e) return;
    if (R.stop > 0) { R.stop -= dt; dt *= .12; }
    if (R.kof) dt *= .5;   /* g47 · el golpe final va en cámara lenta */   /* un instante de cámara lenta en el impacto */
    R.t += dt * (R.e.k === 'despierta' ? Math.min(R.vel, 1.25) : R.vel); if (typeof ULTIS !== 'undefined') ULTIS.paso(dt * R.vel, R.t); const e = R.e, k0 = R.t / R.dur, k = R.pre ? (R.t < R.pre ? 0 : (R.t - R.pre) / (R.dur - R.pre)) : k0;   /* g46: k sin la carga previa */
    if (R.preFx && R.t >= R.pre) { const f0 = R.preFx; R.preFx = null; f0(); }
    while (R.tl && R.tl.length && R.tl[0].at <= R.t) R.tl.shift().fn();
    for (const id of ['A0', 'B0']) R.alt[id] += ((R.air[id] ? H * .17 : 0) - R.alt[id]) * Math.min(1, dt * R.vel * 2.6);
    if (FX3) FXH.paso(dt * R.vel, (e.k === 'hech' || e.k === 'aire' || e.k === 'choque' || e.k === 'ult') ? k : 1);
    rigCue(e, k);
    if (e.k === 'rafaga' && R.pego) { const n = e.hits.length, i = Math.min(n - 1, Math.floor((k - .25) / .55 * n)); while ((R.rafI || 0) <= i && R.rafI < n) { const d = e.hits[R.rafI], lb = lugar(e.b); if (d) { (bas('aletazo', lb.x, lb.y - 55, { s: 90, fl: lugar(e.a).dir < 0, d: .3, sat: .6 }), sensa(e.b, lb.x, lb.y - 55, 'viento', d, lugar(e.a).dir, 0, 'basico')); R.anim[e.b] = { k: 'hit', t: 0 }; R.nums.push({ x: lb.x + (R.rafI - 1.5) * 26, y: lb.y - 110 - R.rafI * 14, v: '−' + d, c: '#fff', t: 0 }); P.burst(lb.x, lb.y - 55, '#BFE6FF', 14, 220, .35, 7); R.shake = Math.max(R.shake, 5); } else { R.anim[e.b] = { k: 'esq', t: 0 }; R.nums.push({ x: lb.x, y: lb.y - 140, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); } R.rafI++; } }
    if (e.k === 'combo' && R.t > .15) { const i = Math.floor((R.t - .15) / .25); while ((R.cI || 0) <= i && R.cI < e.hits.length) { golpeCombo(e, R.cI); R.cI++; } }   /* g46 */
    if (!R.pego && k >= (R.ult && typeof ULTIS !== 'undefined' && ULTIS.activo() ? ULTIS.golpeK() : e.k === 'hech' || e.k === 'choque' || e.k === 'ult' ? (FX3 ? .6 : .55) : FX3 && e.k === 'aire' ? .45 : e.k === 'golpe' || e.k === 'contra' || e.k === 'pica' ? .45 : e.k === 'aletazo' ? .5 : e.k === 'cielo' ? .5 : e.k === 'choca' ? .5 : e.k === 'rafaga' ? .25 : e.k === 'chasq' ? .93 : e.k === 'talento' ? .45 : e.k === 'ae' ? (R.aeK || .7) : e.k === 'estrellas' ? .76 : e.k === 'novaC' ? .42 : e.k === 'bola' ? .55 : e.k === 'apoyo' ? .6 : .3)) impacto(e);
    if ((e.k === 'golpe' || e.k === 'contra') && e.b && R.res.U[e.a] && R.res.U[e.a].main && k < .4 && Math.random() < .55 * R.vel) { const o = pose(e.a, 0); P.burst(o.x - lugar(e.a).dir * 18, lugar(e.a).y + 40, '#C9A57A', 2, 60, .45, 6); }
    if (e.k === 'golpe' && R.res.U[e.a] && R.res.U[e.a].main && k > .58 && k < .6) { const l = lugar(e.a); P.burst(l.x, l.y + 40, '#C9A57A', 6, 90, .5, 7); }
    for (const id in R.anim) { R.anim[id].t += dt * R.vel; if (R.anim[id].t > (R.anim[id].d || .5)) delete R.anim[id]; }   /* g60 · los golpes de hechizo duran más */
    if (R.chis) R.chis = R.chis.filter(c => (c.t += dt * R.vel) < c.d);
    if (typeof SENSA !== 'undefined') SENSA.paso(dt * R.vel); if (typeof AESP !== 'undefined') AESP.paso(dt * R.vel);   /* g82 */   /* g70 · partículas de golpe (se frenan en la micro-pausa) */
    if (R.anillos) R.anillos = R.anillos.filter(c => (c.t += dt * R.vel) < c.d);   /* g50 */
    if (R.brillos) R.brillos = R.brillos.filter(c => (c.t += dt * R.vel) < c.d);   /* g51 */
    if (R.auras) R.auras = R.auras.filter(c => (c.t += dt * R.vel) < c.d);
    if (R.ener) R.ener = R.ener.filter(c => (c.t += dt * R.vel) < c.d);   /* g56c */
    if (R.vuela) { R.vuela.t += dt * R.vel; if (R.vuela.t >= R.vuela.d) R.vuela = null; }   /* g45 */
    if (R.cae) { R.cae.t += dt; R.cae.vy += 700 * dt; R.cae.x += R.cae.vx * dt; R.cae.y += R.cae.vy * dt; R.cae.r += dt * 9; if (R.cae.y > H * .8) R.cae = null; }
    const anc = m => { const dn = /^[−+]\d/.test(m.v); return String(m.v).length * (m.ban ? 16 : m.big ? 15 : dn ? 12 : 11) / 2 + 10; };   /* g134 · ancho real del texto */
    for (const n of R.nums) { if (!n.chk) { n.chk = 1; n.dx = (Math.random() - .5) * 18; let oy = 0;
      if (!/^[−+]\d/.test(n.v)) for (const m of R.nums) if (m !== n && m.chk && !m.ban && !/^[−+]\d/.test(m.v) && m.t < .7 && Math.abs(m.y + (m.oy || 0) - n.y) < 60 && Math.abs(m.x - n.x) < anc(m) + anc(n)) m.t = Math.max(m.t, .82);   /* un cartel nuevo apaga al viejo que pisaría: nunca dos frases encimadas */
      for (let k = 0; k < 6; k++) { const pis = R.nums.some(m => m !== n && m.chk && m.t < .45 && Math.abs((m.x + (m.dx || 0)) - (n.x + n.dx)) < anc(m) + anc(n) && Math.abs((m.y + (m.oy || 0)) - (n.y + oy)) < 26); if (!pis) break; oy -= 25; } n.oy = oy; } n.t += dt / (n.vida || 1); }   /* g67 · los textos no se pisan */
    R.nums = R.nums.filter(n => n.t < 1);
    R.shake = Math.max(0, R.shake - dt * 30); P.step(dt * R.vel, 0);
    if (k >= 1) { if (e.k === 'fin') { R.e = null; R.i = R.res.ev.length; terminar(); return; } R.e = null; }
  }
  /* arte nuevo: qué cuadro va en cada momento (luciérnaga de costado) y dónde lleva el arma: [x, y de la mano (0..1), ángulo] */
  const MANO = { c_quieta0: [.45, .7, -22], c_quieta1: [.455, .7, -22], c_paso0: [.85, .618, 2], c_paso1: [.872, .641, 2], c_prepara: [.245, .65, -150], c_golpe: [.898, .53, 12],
    c_duele: [.815, .496, 62], c_esquiva: [.141, .623, -138], c_festeja: [.077, .396, -93], c_hechizo: [.093, .466, -158] }   /* en el dibujo de cada cuadro (los que miran a la izquierda se espejan solos) */
  /* H2 (primera parte): un gesto según la familia del hechizo. Carga primero; después lanza, invoca, golpea el suelo, defiende o cura */
  const GESTO = { muro: 'suelo', planta: 'suelo', torreta: 'suelo', hojas: 'cura', tormenta: 'invoca', supernova: 'invoca', reloj: 'invoca', caldero: 'invoca', burbuja: 'defensa', espejo: 'defensa', prisma: 'defensa', musgo: 'defensa', clones: 'defensa', sombra: 'lanza', esponja: 'defensa', pasoluz: 'defensa',
    abrazo: 'cura', farol: 'cura', hada: 'cura',
    rayo: 'invoca', trueno: 'invoca', relampago: 'invoca', estrellas: 'invoca', meteoros: 'invoca', granizo: 'invoca', brasas: 'invoca', petalos: 'invoca', enjambre: 'invoca', arcoiris: 'invoca', cometa: 'invoca', luna: 'invoca', aurora: 'invoca',
    hongo: 'suelo', raices: 'suelo', zarza: 'suelo', semilla: 'suelo', ortigas: 'suelo', arbol: 'suelo' };
  const gesto = id => GESTO[id] || 'lanza';
  /* g57j · tercera hoja: 0 flota de costado · 1-4 embestidas · 5 carga de costado · 6 frena · 7 sube · 8 giro en anillo · 9 picada · 10 embestida baja · 11 golpe · 12 poder · 13 salto del círculo · 14 estallido · 15 pilar de luz · 16 alas abiertas */
  /* g64 · hoja nueva de 32 poses (img/vfx/seq/cpose.webp): 0 quieta de costado · 1 camina · 2 corre · 3 salta adelante · 4 señala (chasquido) · 5 guardia, ojos cerrados · 6 en guardia, puños · 7 brazos abiertos, contenta ·
     8 carga, manos atrás · 9 carga, palma adelante · 10 lanza (brazo estirado) · 11 sigue el lanzamiento · 12 prepara el puño · 13 puñetazo · 14 patada voladora · 15 brazos arriba, invoca ·
     16 se cubre (brazos cruzados) · 17 bloquea con un brazo · 18 escudo de alas · 19 esquiva al costado · 20 salta atrás · 21 se agacha · 22 recibe (cabeza atrás) · 23 sale despedida ·
     24 flota · 25 sube · 26 baja en picada · 27 vuela hacia atrás · 28 embestida horizontal · 29 frena en el aire · 30 voltereta · 31 aterriza */
  const YF = (n, alt) => (typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cpose')) ? 'y:' + n : alt, KHY = 1.328;
  const VF3 = (n, alt) => (typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo3')) ? 'x:' + n : alt, KHV3 = 1.67;
  /* alas que aletean: el cuadro quieto separado en alas y cuerpo (img/pelea/c_quieta*_alas / _cuerpo); raíz del ala medida */
  const ALAP = { c_quieta0: [.539, .548], c_quieta1: [.494, .556] };
  try { for (const k in ALAP) { PELEA.S[k + '_alas'] = PELEA.S[k]; PELEA.S[k + '_cuerpo'] = PELEA.S[k]; } } catch (er) {}
  /* ---------- g59 · PULIDO (pedido de Pablo 16/12, «polish pass»): nada se quita, todo se siente más vivo ----------
     respiración · inclinación y estiramiento según la velocidad (resistencia del aire, inercia) · rebote corto al cambiar de pose ·
     anticipación antes de atacar · despegue que primero baja · aterrizaje que absorbe el golpe (polvo y hojas) */
  function pulir(id, o, c, l, hh, t, fy) {
    const F = R.fis = R.fis || {}, now = performance.now(), f0 = F[id], e = R.e;
    let vx = 0, vy = 0;
    if (f0 && now - f0.tm < 200) { const dts = Math.max(.008, (now - f0.tm) / 1000); vx = f0.vx + ((o.x - f0.x) / dts - f0.vx) * .3; vy = f0.vy + ((o.y - f0.y) / dts - f0.vy) * .3; }
    const fam = k => /^y:/.test(k) ? k : String(k).replace(/\d+$/, ''),   /* g64 · cada pose nueva es su propia pose (rebota y se funde al cambiar) */ cambio = f0 && f0.k !== c.k && fam(f0.k) !== fam(c.k) && now - (f0.k0 || 0) > 150;
    const nf = F[id] = { x: o.x, y: o.y, vx, vy, tm: now, k: c.k, k0: f0 && f0.k === c.k ? f0.k0 : now, rb: cambio ? now : f0 ? f0.rb : 0, land: f0 ? f0.land : 0, airP: f0 ? f0.airP : 0, up: f0 ? f0.up : 0 };
    if (c.k === 'c_cae' || c.k === 'z:cae' || (R.ko === id) || (R.ult && typeof ULTIS !== 'undefined' && ULTIS.quien && ULTIS.quien() === id && R.t < (R.pre || 0) * .25)) return;   /* caída y el instante de silencio: quieta */
    const sp = Math.hypot(vx, vy) / hh, st = Math.min(.1, sp * .018);
    if (st > .005) { const hx = Math.abs(vx) / (Math.abs(vx) + Math.abs(vy) + 1e-3); o.sx = (o.sx || 1) * (1 + st * (hx - (1 - hx) * .6)); o.sy = (o.sy || 1) * (1 + st * ((1 - hx) - hx * .6)); }
    o.lean = (o.lean || 0) + Math.max(-.13, Math.min(.13, vx / hh * .022));   /* se inclina hacia donde va, como si empujara el aire */
    o.vel = sp;
    if (nf.rb && now - nf.rb < 300) { const u = (now - nf.rb) / 1000, b = Math.exp(-u * 15) * Math.sin(u * 36) * .055; o.sx = (o.sx || 1) * (1 + b); o.sy = (o.sy || 1) * (1 - b); }   /* rebote al llegar a la pose */
    /* (la respiración ya la da pose(): una sola, lenta y suave) */
    /* despegue y aterrizaje */
    const aire = R.air && R.air[id] ? 1 : 0;
    if (aire !== nf.airP) { if (aire) { nf.up = now; P.burst(o.x, fy, '#C9A57A', 10, 150, .5, 7); P.burst(o.x, fy, '#8CC850', 6, 200, .9, 6); (R.anillos = R.anillos || []).push({ x: o.x, y: fy, c: '#E8D8B0', t: 0, d: .35 }); } nf.airP = aire; }
    if (nf.up && now - nf.up < 160) { const u = (now - nf.up) / 160; o.sy = (o.sy || 1) * (1 - .09 * Math.sin(u * Math.PI)); o.sx = (o.sx || 1) * (1 + .06 * Math.sin(u * Math.PI)); }   /* primero baja, después sube */
    if (f0 && f0.vy > hh * 1.4 && vy < hh * .4 && !aire) { nf.land = now; P.burst(o.x, fy, '#C9A57A', 14, 170, .55, 7); (R.anillos = R.anillos || []).push({ x: o.x, y: fy, c: '#E8D8B0', t: 0, d: .4 }); }
    if (nf.land && now - nf.land < 380) { const u = (now - nf.land) / 1000, s2 = Math.exp(-u * 11) * Math.cos(u * 26) * .11; o.sy = (o.sy || 1) * (1 - s2); o.sx = (o.sx || 1) * (1 + s2 * .7); }   /* absorbe el impacto */
    /* anticipación: antes de atacar junta fuerza (se encoge y se echa atrás un instante) */
    if (e && e.a === id && R.t >= 0 && R.t < .12 && !R.ult && (e.k === 'golpe' || e.k === 'aletazo' || e.k === 'tiros' || e.k === 'bola' || e.k === 'combo' || e.k === 'rafaga' || e.k === 'hech')) { const a = Math.sin(R.t / .12 * Math.PI); o.sy = (o.sy || 1) * (1 - .07 * a); o.sx = (o.sx || 1) * (1 + .05 * a); o.lean = (o.lean || 0) - l.dir * .08 * a; }
  }
  /* g59 · la luz del abdomen late despacio (solo en las poses quietas, que es donde se ve igual) */
  function abdomen(id, o, k, l, hh, fy, t) {
    if (k !== 'c_quieta0' && k !== 'c_quieta1') return; const x = o.x + l.dir * hh * .124 * (o.sx || 1), y = fy - hh * .252 * (o.sy || 1), p = .5 + .5 * Math.sin(t * 2.6 + (id === 'A0' ? 0 : 2));
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, hh * (.14 + .05 * p)); gr.addColorStop(0, 'rgba(255,220,120,.55)'); gr.addColorStop(.5, 'rgba(255,170,50,.22)'); gr.addColorStop(1, 'rgba(255,150,40,0)');
    g.globalAlpha = .5 + .18 * p; g.fillStyle = gr; g.fillRect(x - hh * .2, y - hh * .2, hh * .4, hh * .4); g.restore();
  }
  /* g59 · corrección de tamaño por cuadro: así la luciérnaga pintada mide lo mismo que la de siempre en cualquier pose (área de la armadura comparada con c_quieta0) */
  const CORR = {"cvuelo": [0.95, 1.0, 0.96, 1.09, 1.1, 1.01, 1.01, 1.1, 0.99, 1.09, 0.94, 1.0], "cvuelo2": [0.89, 0.98, 0.97, 1.1, 1.01, 0.99, 0.98, 0.94, 1.02, 1.07, 1.04, 1.01], "cpose": [1.026, 1.014, 1.004, 1.052, 0.996, 1.044, 1.004, 1.034, 0.996, 0.974, 0.906, 0.99, 0.922, 0.951, 1.004, 0.984, 0.863, 0.848, 1.061, 0.929, 0.942, 0.962, 0.871, 0.977, 0.906, 1.032, 0.997, 0.935, 0.982, 0.962, 0.978, 0.899], "cvuelo3": [0.9, 0.86, 0.87, 0.94, 1.06, 0.87, 1.02, 1.06, 1.09, 0.9, 0.98, 0.94, 0.92, 1.1, 1.1, 1.1, 0.89]};
  function dibFrame(k, x, fy, hh, l, o, a, t, id) {   /* dibuja cualquier cuadro (pintado de las hojas o de PELEA), girado sobre el centro del cuerpo */
    const rot = o.rot || 0, al = (o.a == null ? 1 : o.a) * a;
    if (k[0] === 'z' && k[1] === ':') { const cae = k === 'z:cae'; CAMP.dib(g, R.res.U[id].ty, k.slice(2), x, cae ? lugar(id).y + 55 * (l.s / .361) + 6 : fy, hh, { flip: l.dir < 0, a: al, flash: o.hit, sx: cae ? 1 : o.sx, sy: cae ? 1 : o.sy, rot: cae ? 0 : rot }); return; }   /* g103 */
    if (k[1] === ':' && 'xwvpy'.indexOf(k[0]) >= 0 && ((o.sx || 1) !== 1 || (o.sy || 1) !== 1)) { g.save(); g.translate(x, fy); g.scale(o.sx || 1, o.sy || 1); g.translate(-x, -fy); dibFrame(k, x, fy, hh, l, Object.assign({}, o, { sx: 1, sy: 1 }), a, t, id); g.restore(); return; }   /* g59 */
    if (k[0] === 'p' && k[1] === ':') { const [, pz, n] = k.split(':'), C = typeof ULTIS !== 'undefined' && Object.values(ULTIS.conf).find(c => c.pz === pz || c.pz2 === pz); VFX.piezaSQ(pz, +n, x, fy - hh * .45, hh * (C ? (C.pz2 === pz ? C.kh2 : C.kh) : 2) * (CORR[pz] ? CORR[pz][+n] || 1 : 1), { ctx: g, esp: l.dir < 0, rot, a: al }); return; }   /* g58 */
    if (k[1] === ':' && (k[0] === 'v' || k[0] === 'w' || k[0] === 'x' || k[0] === 'y')) { const P3 = { v: ['cvuelo', KHV], w: ['cvuelo2', KHV2], x: ['cvuelo3', KHV3], y: ['cpose', KHY] }[k[0]], wq = hh * P3[1] * ((CORR[P3[0]] || [])[+k.slice(2)] || 1); VFX.piezaSQ(P3[0], +k.slice(2), x, fy - hh * .45, wq, { ctx: g, esp: l.dir < 0, rot, a: al });
      if (o.hit > .05) VFX.piezaSQ(P3[0], +k.slice(2), x, fy - hh * .45, wq, { ctx: g, esp: l.dir < 0, rot, a: Math.min(.55, o.hit) * al, add: true });   /* g64 · destello blanco al recibir, también en las poses pintadas */
      return; }
    const hc = hh * .45, X = rot ? x - Math.sin(rot) * hc : x, Y = rot ? fy - hc + Math.cos(rot) * hc : fy;
    if (ALAP[k] && PELEA.im(k + '_alas') && PELEA.im(k + '_cuerpo')) {   /* g57j · las alas aletean todo el tiempo, apenitas */
      const S0 = PELEA.S[k], f = hh / 330, px = (ALAP[k][0] - .5) * S0[0] * f * (l.dir < 0 ? -1 : 1) * (o.sx || 1), py = -(1 - ALAP[k][1]) * S0[1] * f, ph = t * 2 * Math.PI * 5.2 * (1 + Math.min(.8, (o.vel || 0) * .12)) + (id === 'A0' ? 0 : 1.3), abre = 1 + 1.3 * Math.pow(Math.max(0, Math.sin(t * .55 + (id === 'A0' ? 0 : 2.2))), 14), th = Math.sin(ph) * .11 * abre * (l.dir < 0 ? -1 : 1);   /* g59 */
      g.save(); g.translate(X + px, Y + py); g.rotate(rot + th); g.scale(1, 1 - .07 * (.5 + .5 * Math.sin(ph))); g.rotate(-rot); g.translate(-(X + px), -(Y + py));
      PELEA.pies(g, k + '_alas', X, Y, hh, { flip: l.dir < 0, a: al, sx: o.sx, sy: o.sy, rot }); g.restore();
      PELEA.pies(g, k + '_cuerpo', X, Y, hh, { flip: l.dir < 0, flash: o.hit, a: al, sx: o.sx, sy: o.sy, rot }); return; }
    PELEA.pies(g, k, X, Y, hh, { flip: l.dir < 0, flash: o.hit, a: al, sx: o.sx, sy: o.sy, rot });
  }
  const VF2 = (n, alt) => (typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo2')) ? 'w:' + n : alt, KHV2 = 1.35;   /* g57h · 0 patada · 1 giro · 2 voltereta boca abajo · 3 bolita · 4 vuela atrás · 5 escudo de alas · 6 cae · 7 se levanta · 8 picada · 9 despega · 10 agachada · 11 grito */
  const VF = (n, alt) => (typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo')) ? 'v:' + n : alt, KHV = 1.389;   /* g57g · poses de vuelo (hoja de GPT): 0 flota · 1-2 embestida · 3 sube · 4 giro · 5 corte · 6 lanza · 7 carga · 8 aterriza · 9 salta · 10 duele · 11 contenta */
  /* g103 · ¿esta luciérnaga pelea con el dibujo de su campeón? (el jefe tiene el suyo; si la lámina no bajó, sigue la de siempre) */
  const esCamp = id => !!(window.CAMP && R && R.res && R.res.U[id] && R.res.U[id].main && !(id === 'B0' && R.jefe) && CAMP.ok(R.res.U[id].ty));
  if (window.CAMP) CAMP.figura = () => { if (!R || !R.res) return 0; if (esCamp('A0') && (R.jefe || esCamp('B0'))) return 1; return performance.now() - (R.campT = R.campT || performance.now()) < 6000 ? 2 : 0; };   /* g103 · si en 6 s no bajaron, vuelven las de siempre */
  function cuadroMain(id, t) {
    const u = R.res.U[id], e = R.e, an = R.anim[id], alt = Math.floor(t / .5 + (id[0] === 'A' ? 0 : 1)) % 2, paso = 'c_paso' + (Math.floor(t / .13) % 2);
    let k = 'c_quieta0'; const sinArma = !(R.w && R.w[id[0]]);   /* g35: sin arma se pueden usar las poses nuevas */
    if (R.ko === id || R.ko2 === id) k = 'c_cae';
    else if (R.fin && R.ko) k = id[0] === 'A' ? VF(11, sinArma && PELEA.S.c_fest2 ? 'c_fest2' : 'c_festeja') : sinArma && PELEA.S.c_fest2 ? 'c_fest2' : 'c_festeja';
    else if (an && an.k === 'hit' && (an.crit || (R.e && R.e.crit && R.e.b === id && R.res.U[id].main))) k = an.t < .22 ? YF(23, VF2(6, 'c_duele')) : an.t < .34 ? VF2(6, 'c_duele') : VF2(7, 'c_duele');   /* g64 · crítico: sale despedida, cae y se levanta */   /* g57h */
    else if (an && an.k === 'hit') k = (an.d || 0) > .5 ? (an.t < .3 ? YF(23, 'c_duele') : an.t < .62 ? YF(22, 'c_duele') : YF(31, 'c_duele')) : an.t < .28 ? YF(22, R.i % 3 === 0 ? VF(10, 'c_duele') : 'c_duele') : R.i % 3 === 0 ? VF(10, 'c_duele') : sinArma && PELEA.S.c_duele2 ? 'c_duele2' : 'c_duele';   /* g64 · la cabeza va atrás; un hechizo la despide y aterriza */
    else if (an && an.k === 'esq' && YF(0, '')) k = an.v === 1 ? (an.t < .3 ? 'y:20' : 'y:31') : an.v === 2 ? 'y:19' : an.v === 4 ? (an.t < .35 ? 'y:27' : 'y:29') : an.v === 3 ? (an.t < .3 ? 'y:25' : an.t < .5 ? 'y:30' : 'y:31') : an.v === 0 ? 'y:21' : (R.i % 2 ? 'y:19' : 'y:21');   /* g64 · se corre, salta atrás, se agacha, sube y da una voltereta */
    else if (an && an.k === 'esq') k = an.v === 1 ? VF2(an.t < .22 ? 2 : 3, VF(4, PELEA.S.c_esquiva2 ? 'c_esquiva2' : 'c_esquiva')) : an.v === 2 ? VF(1, 'c_esquiva') : an.v === 4 ? VF2(4, VF(0, 'c_esquiva')) : an.v === 3 ? (an.t < .3 ? VF2(9, VF(9, 'c_esquiva2')) : VF(8, PELEA.S.c_fest2 ? 'c_fest2' : 'c_esquiva2')) : an.v === 0 ? VF2(10, sinArma && PELEA.S.c_esquiva2 ? 'c_esquiva2' : 'c_esquiva') : sinArma && PELEA.S.c_esquiva2 ? 'c_esquiva2' : 'c_esquiva';
    else if (an && an.k === 'bloq') k = YF([16, 17, 18][R.i % 3], VF2(5, PELEA.S.c_hdefensa ? 'c_hdefensa' : 'c_duele'));   /* g64 · brazos cruzados, un brazo o escudo de alas */   /* g57h · se cubre con las alas */   /* g33: bloquea con los brazos */
    else if (e && (e.a === id || ((e.k === 'choque' || e.k === 'choca' || (e.k === 'tiros' && e.nB)) && e.b === id)) && R.t >= 0) {
      const q = Math.min(1, R.t / R.dur);
      if (e.k === 'tiros') k = R.t < .25 ? YF(8, PELEA.S.c_hcarga ? 'c_hcarga' : 'c_prepara') : q > .92 ? 'c_quieta0' : (an && an.k === 'tiro' && an.t < .12 ? YF(10, PELEA.S.c_hlanza ? 'c_hlanza' : 'c_golpe') : an && an.k === 'tiro' && an.t < .22 ? YF(11, 'c_hlanza') : YF(9, PELEA.S.c_hcarga ? 'c_hcarga' : 'c_prepara')); else   /* g64 */
      if (e.k === 'pocion' && PELEA.S.c_hcura) k = q > .9 ? 'c_quieta0' : 'c_hcura'; else
      if (e.k === 'ult' && PELEA.S.c_hcarga) k = q < .12 ? YF(8, VF3(5, 'c_hcarga')) : q < .3 ? YF(15, VF3(5, 'c_hcarga')) : q > .92 ? 'c_quieta0' : PELEA.S.c_hdef ? 'c_hdef' : 'c_hinvoca'; else   /* g64 */   /* g57j · de costado, no de frente */
      if (e.k === 'choque' && PELEA.S.c_hcarga) { const gs = gesto(e.b === id ? e.sp2 : e.sp); k = q < .28 ? 'c_hcarga' : q > .9 ? 'c_quieta0' : 'c_h' + gs; } else
      if (e.k === 'combo') { const i = Math.max(0, Math.floor((R.t - .1) / .25)), tp = e.tipos[Math.min(i, e.tipos.length - 1)]; k = e.arma ? (Math.floor(R.t / .1) % 2 ? 'c_golpe' : 'c_prepara') : R.t < .1 ? 'c_prepara' : tp === 'ala' && PELEA.S.c_ale ? 'c_ale' : tp === 'puno' ? YF(i % 2 ? 12 : 13, PELEA.S.c_golpe ? 'c_golpe' : 'c_hlanza') : tp === 'pata' ? YF(14, 'c_hlanza') : YF(i % 2 ? 10 : 9, 'c_hlanza'); } else   /* g64 */
      if (e.k === 'rafaga') k = q < .25 ? YF(28, paso) : q < .82 ? (Math.floor(R.t / .09) % 2 ? YF(13, 'c_golpe') : YF(12, 'c_prepara')) : YF(27, paso); else   /* g64 */
      if (e.k === 'talento' && PELEA.S.c_hcarga) k = e.t === 'carga' ? 'c_hcarga' : e.t === 'terremoto' ? (q < .4 ? 'c_hcarga' : PELEA.S.c_hsuelo ? 'c_hsuelo' : 'c_golpe') : e.t === 'viento' ? (PELEA.S.c_esquiva2 ? 'c_esquiva2' : 'c_esquiva') : e.t === 'doma' ? 'c_hinvoca' : e.t === 'muralla' ? 'c_hdefensa' : e.t === 'luna' ? 'c_hinvoca' : 'c_hcura'; else
      if (e.a === id && e.k === 'golpe' && e.tajo === 1) k = q < .06 ? YF(8, VF3(7, 'c_esquiva')) : q < .14 ? YF(25, VF3(7, VF2(9, VF(3, 'c_esquiva')))) : q < .3 ? YF(28, VF3([1, 2, 4][Math.floor(R.t / .07) % 3], VF(Math.floor(R.t / .07) % 2 ? 2 : 1, 'c_esquiva'))) : q < .42 ? YF(26, VF3(9, VF2(8, VF(2, 'c_esquiva')))) : q < .6 ? VF(5, 'c_golpe') : q < .75 ? YF(30, VF2(Math.floor(R.t / .09) % 2 ? 3 : 2, VF(4, 'c_esquiva2'))) : q < .9 ? YF(27, VF(4, 'c_esquiva2')) : YF(31, VF(8, 'c_quieta0')); else   /* g64 · sube, embiste, baja en picada, corta, voltereta, vuelve y aterriza */
      if (e.a === id && e.k === 'buff') k = q < .2 ? YF(8, VF3(5, 'c_hcarga')) : q < .6 ? YF(15, VF3(5, 'c_hcarga')) : q < .8 ? YF(7, VF3(0, 'c_quieta0')) : 'c_quieta0'; else   /* g64 */   /* g57j · se carga de costado */
      if (e.k === 'frenesi' && e.ini && R.res.U[id].main) k = q < .5 ? YF(6, VF3(5, 'c_hcarga')) : YF(15, VF3(5, 'c_hcarga')); else   /* g57g · vuela de costado, corta y vuelve con una voltereta */
      if (e.a === id && tiraW(e)) k = R.t < lanzaT() - .14 ? (q < .1 ? 'c_quieta0' : 'c_prepara') : R.t < lanzaT() + .12 ? 'c_golpe' : 'c_quieta0'; else
      if (e.k === 'golpe' && e.tajo === 2 && e.a === id && PELEA.S.c_hcarga) { const tl0 = tajoLanza(); k = R.t < tl0 * .5 ? YF(8, VF3(5, VF(7, 'c_hcarga'))) : R.t < tl0 ? YF(9, VF3(5, VF(7, 'c_hcarga'))) : R.t < tl0 + .16 ? YF(10, VF(6, 'c_hlanza')) : q < .78 ? YF(11, VF(6, PELEA.S.c_hlanza ? 'c_hlanza' : 'c_golpe')) : 'c_quieta0'; } else   /* g64 · junta la luz atrás, la empuja con la palma, la suelta con todo el cuerpo y sigue el movimiento */
      if (e.k === 'choca' && (e.t === 'tajos' || e.t === 'tajoHech') && (e.a === id || e.b === id)) { const tp = (e.ta || [])[id === e.a ? 0 : 1]; k = tp === 1 ? (q < .46 ? VF(Math.floor(R.t / .07) % 2 ? 2 : 1, 'c_esquiva') : q < .62 ? VF(5, 'c_golpe') : q < .9 ? VF(4, 'c_quieta0') : 'c_quieta0') : tp === 2 ? (q < .3 ? VF(7, 'c_hcarga') : q < .7 ? VF(6, 'c_hlanza') : 'c_quieta0') : (q < .3 ? 'c_hcarga' : q < .7 ? (PELEA.S.c_hlanza ? 'c_hlanza' : 'c_golpe') : 'c_quieta0'); } else   /* g57g */
      if (e.k === 'choca' && (e.t === 'punos' || e.t === 'tajos' || e.t === 'tajoHech')) k = q < .38 ? (sinArma ? YF(28, paso) : paso) : q < .45 ? (sinArma ? YF(12, 'c_prepara') : 'c_prepara') : q < .62 ? (sinArma ? YF(13, 'c_golpe') : 'c_golpe') : (sinArma ? YF(q < .85 ? 27 : 31, paso) : paso); else   /* g64 */
      if ((e.k === 'bola' || (e.k === 'choca' && e.t === 'bolas')) && PELEA.S.c_hcarga) k = q < .16 ? YF(8, VF3(5, 'c_hcarga')) : q < .3 ? YF(9, VF3(5, 'c_hcarga')) : q < .5 ? YF(10, 'c_hlanza') : q < .75 ? YF(11, 'c_hlanza') : 'c_quieta0'; else   /* g64 */
      if (e.k === 'cielo' && PELEA.S.c_hcura) k = q < .45 ? 'c_quieta0' : q < .85 ? (e.o === 'fruta' ? 'c_hcura' : 'c_hdefensa') : 'c_quieta0'; else
      if (e.a === id && vuelaBasico(e)) k = q < .06 ? (!e.arma ? YF(8, paso) : paso) : q < .38 ? (!e.arma ? YF(28, VF(Math.floor(R.t / .07) % 2 ? 2 : 1, paso)) : VF(Math.floor(R.t / .07) % 2 ? 2 : 1, paso)) : q < .45 ? (!e.arma ? YF(12, 'c_prepara') : 'c_prepara') : q < .6 ? (!e.arma ? (R.i % 4 === 0 ? VF2(1, 'c_golpe') : YF(R.i % 3 === 0 ? 14 : 13, VF2(0, 'c_golpe'))) : 'c_golpe') : !e.arma ? YF(q < .82 ? 27 : 31, paso) : paso; else   /* g64 · se tira volando, prepara el puño, golpe o patada, vuelve volando de espaldas y aterriza */   /* g57h · a veces el básico va volando (con patada o giro si no tiene arma) */
      if ((e.k === 'golpe' || e.k === 'contra' || e.k === 'pica') && e.b) { const yo = e.a === id && !e.arma && R.res.U[id].main; k = q < .38 ? (yo ? YF(q < .1 ? 1 : Math.floor(R.t / .13) % 2 ? 2 : 3, paso) : paso) : q < .45 ? (yo ? YF(12, 'c_prepara') : 'c_prepara') : q < .6 ? (e.a === id && !e.arma && e.k === 'golpe' && R.i % 5 === 1 ? YF(14, VF2(0, 'c_golpe')) : yo ? YF(13, 'c_golpe') : 'c_golpe') : (yo ? YF(q < .85 ? 27 : 31, paso) : paso); }   /* g64 · corre, prepara, puñetazo (o patada), vuelve y aterriza */
      else if (e.k === 'hech' && PELEA.S.c_hcarga) { const gs = gesto(e.sp), qh = R.pre ? (R.t < R.pre ? 0 : Math.min(1, (R.t - R.pre) / (R.dur - R.pre))) : q;
        k = gs === 'defensa' ? YF(qh < .5 ? 16 : 18, 'c_hdefensa') : qh < .12 ? YF(8, VF3(5, 'c_hcarga')) : qh < .28 ? YF(gs === 'invoca' ? 15 : 9, VF3(5, 'c_hcarga')) : qh > .9 ? 'c_quieta0' : gs === 'lanza' ? (qh < .5 ? YF(10, 'c_hlanza') : YF(11, 'c_hlanza')) : gs === 'invoca' ? YF(15, 'c_hinvoca') : gs === 'golpe' ? YF(4, 'c_hgolpe') : 'c_h' + gs; }   /* g64 · se agacha a juntar fuerza, empuja la palma o levanta los brazos, y lo suelta */
      else if (e.k === 'aire' && PELEA.S.c_hcura) k = q < .25 ? 'c_hcarga' : 'c_hcura';
      else if (e.k === 'aliento' && PELEA.S.c_hcarga) k = PELEA.S.c_aliento ? (q < .85 ? 'c_aliento' : 'c_quieta0') : q < .6 ? 'c_hcarga' : 'c_quieta0';   /* g33 · g35: pose propia */
      else if (e.k === 'aletazo' && PELEA.S.c_ale) k = q < .2 ? YF(12, 'c_prepara') : q < .75 ? 'c_ale' : 'c_quieta0';   /* g35 */
      else if (e.k === 'aletazo' || e.k === 'hech') k = q < .2 ? 'c_prepara' : 'c_hechizo';
      else if (e.k === 'saca') k = 'c_prepara';
      else if (e.k === 'quieta') k = 'c_duele';
    }
    if (R.ult && typeof ULTIS !== 'undefined') { const kk = ULTIS.cuadro(id, R.t); if (kk) k = kk; }   /* g58 · cuadros de la hoja del poder */
    if (esCamp(id)) return { k: 'z:' + CAMP.clave(k, R.ult && R.pre ? (R.t < R.pre * .35 ? 0 : R.t < R.pre ? 1 : 2) : 0), w: null };   /* g103 · su insecto (campeones.js) */
    return { k, w: MANO[k] || null };
  }
  function cuadroPet(id, t) {
    const e = R.e, an = R.anim[id], alt = Math.floor(t / .5 + id.length) % 2, u = R.res.U[id], pf = typeof PELEA !== 'undefined' && PELEA && PELEA.PET[u.pet];
    const hay = f => !!(pf && PELEA.S[pf + '_' + f]), q = e ? Math.min(1, R.t / R.dur) : 0;
    /* g38 · poses propias de cada compañero (si su hoja las trae) */
    if (R.fin && R.ko && !R.ko2 && R.ko[0] !== id[0] && hay('festeja')) return 'festeja';
    if ((R.hp[id] == null ? 1 : R.hp[id]) <= 0 && hay('cae')) return 'cae';   /* g44 · queda tirado (Bellotín) */
    if (an && an.k === 'hit') return hay('duele2') && R.i % 2 ? 'duele2' : 'duele';
    if (e && e.k === 'quieta' && e.a === id && hay('mareo')) return 'mareo';
    if (an && an.k === 'esq' && hay('esquiva')) return 'esquiva';
    if (an && an.k === 'def') return hay('escudo') && e && e.k === 'escudo' ? 'escudo' : hay('defiende') ? 'defiende' : 'prepara';
    if (e && e.k === 'ult' && e.de === id) return hay('despertar') ? 'despertar' : hay('especial') ? 'especial' : 'ataca';
    if (e && e.a === id && e.k === 'apoyo' && R.t >= 0) return e.t === 'escudo' ? (hay('escudo') ? 'escudo' : hay('defiende') ? 'defiende' : 'prepara') : e.t === 'cura' ? (hay('cura') ? 'cura' : 'prepara') : q < .25 ? 'prepara' : hay('especial') ? 'especial' : hay('lanza') ? 'lanza' : 'ataca';   /* g41 */
    if (e && e.a === id && e.k === 'escudo') return hay('escudo') ? 'escudo' : hay('defiende') ? 'defiende' : 'prepara';
    if (e && e.a === id && e.k === 'cura' && R.t >= 0) return hay('cura') ? 'cura' : 'prepara';
    if (e && e.a === id && (e.k === 'pica' || e.k === 'golpe') && R.t >= 0 && (e.roca || e.rayo || e.arco || e.veneno)) return q < .2 ? 'prepara' : q < .6 ? ((e.roca || e.rayo) && hay('lanza') ? 'lanza' : (e.arco || e.veneno) && hay('especial') ? 'especial' : 'ataca') : 'quieta0';
    if (e && e.a === id && (e.k === 'pica' || e.k === 'golpe') && R.t >= 0) { const q = Math.min(1, R.t / R.dur); return q < .2 ? 'prepara' : q < .55 ? 'ataca' : 'paso' + (Math.floor(t / .12) % 2); }
    return 'quieta0';
  }
  /* desplazamiento de cada uno según lo que está haciendo */
  /* g41 · las ayudas del cielo, dibujadas */
  /* g42 · ¿Qué tipo de luciérnaga eres? (la primera vez; después se puede cambiar una vez por semana) */
  function elegirTipoUI(t, soloVer, sel) {
    let ov = $('tzTipo'); if (!ov) { ov = document.createElement('div'); ov.className = 'tzov tzty'; ov.id = 'tzTipo'; $('phone').appendChild(ov); }
    const puede = !t.ty || t.tyCambio, K = Object.keys(TIPOS), k = sel || t.ty || K[0], T0 = TIPOS[k];
    ov.innerHTML = `<div class="ty2"><div style="text-align:center"><span class="tzTag" style="color:#FFCB3D">COPA DEL TOCÓN</span><h2 style="font-size:24px;margin:4px 0 2px">${t.ty ? 'Tu luchador' : 'Elige tu luchador'}</h2><p style="margin:0;font-size:13px">Toca uno para verlo. ${puede ? (t.ty ? 'Puedes cambiarlo ahora (una vez por semana).' : 'Podrás cambiarlo una vez por semana.') : 'Podrás cambiarlo la semana que viene.'}</p></div>
      <div class="tabs" role="tablist">${K.map(x => `<button type="button" role="tab" data-ty="${x}" class="${x === k ? 'on' : ''}" style="--tc:${TIPOS[x].c}" aria-selected="${x === k}"><span class="ty-c" data-c="${x}"></span><b>${esc(CAMP.nombre(x))}</b><small>${esc(CAMP.rol(x))}</small>${t.ty === x ? '<span class="yo">TÚ</span>' : ''}</button>`).join('')}</div>
      <div class="det" style="--tc:${T0.c}"><div class="cab"><span id="tzTyCam" style="width:150px;height:150px;flex:none"></span><div><b>${esc(CAMP.nombre(k))}</b><span class="rl-r" style="--tc:${T0.c}">${esc(CAMP.rol(k))}</span><em>+${T0.mas} ${STN[T0.at][0]}</em><small>${esc(CAMP.frase(k))}</small></div></div>
        <div id="tzTyTal"></div></div>
      <div class="acc">${t.ty ? '<button type="button" class="cl">Cerrar</button>' : ''}<button type="button" class="ok" style="--tc:${T0.c}" ${t.ty === k || !puede ? 'disabled' : ''}>${t.ty === k ? 'Es tu luchador' : puede ? 'Elegir ' + esc(CAMP.nombre(k)) : 'Esta semana no'}</button></div></div>`;
    if (window.MOCH) MOCH.talentos($('tzTyTal'), { ty: k, lv: t.ty === k ? t.lv : 1, c: T0.c, rol: CAMP.rol(k), ch: 1 });
    $('tzTyCam').appendChild(porBat(150, false, k)); ov.querySelectorAll('.ty-c').forEach(z => z.appendChild(porBat(62, false, z.dataset.c)));   /* g103 · g104 */
    ov.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { vib(6); elegirTipoUI(t, soloVer, b.dataset.ty); });
    const ok = ov.querySelector('.acc .ok'); ok.onclick = async () => { if (ok.disabled) return; vib(20); const r = await TZ('elegirTipo', k); if (r && r.ok) { ov.classList.remove('on'); T = r.estado; pintar(); } };
    const c = ov.querySelector('.acc .cl'); if (c) c.onclick = () => ov.classList.remove('on');
    ov.classList.add('on');
  }
  /* g43 · objetos pintados (fruta, escudo, estrella, trébol, bola, poción, cofre, paracaídas, kaboom) y emblemas de tipo */
  const OBJ = {}, OBJV = OBJV0;
  function ob(n) { if (!OBJ[n]) { const i = new Image(); i.decoding = 'async'; i.src = '../img/vfx/' + n + '.webp' + OBJV; OBJ[n] = i; } const i = OBJ[n]; return i.complete && i.naturalWidth ? i : null; }
  ['escarabajo', 'avispa', 'mantis', 'sapo'].forEach(j => ['quieto', 'ataque', 'golpe', 'caido'].forEach(p => ob('../ui/jefe/' + j + '_' + p)));
  ['o_fruta', 'o_escudoH', 'o_estrella', 'o_trebol', 'o_bolaL', 'o_pocion', 'o_paraca', 'o_kaboom', 'a_agil1', 'a_agil2', 'a_fuerte1', 'a_fuerte2', 'a_maga1', 'a_maga2', 'a_doma1', 'a_doma2', 'a_guard1', 'a_guard2', 'a_sana1', 'a_sana2'].forEach(ob);
  const SPR = el => 'tiro/' + ({ fuego: 'bola_oro', hielo: 'bola_hielo', viento: 'bola_hoja', rayo: 'bola_fuego', nat: 'bola_hoja' }[el] || 'bola_luna');   /* g50 · disparos pintados por elemento */
  ['bola_oro', 'bola_hielo', 'bola_hoja', 'bola_fuego', 'bola_luna', 'bola_rosa'].forEach(n => ob('tiro/' + n));
  function sprTiro(n, x, y, x0, y0, x1, y1, L) { const im = ob(n); if (!im) return false; L = Math.max(L, 64); const ang = Math.atan2(y1 - y0, x1 - x0), h = L * im.height / im.width; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(glow('#FFFFFF', 30), -h * .7, -h * .7, h * 1.4, h * 1.4); g.globalAlpha = 1; g.rotate(ang); g.globalCompositeOperation = 'source-over'; g.drawImage(im, -L * .88, -h / 2, L, h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.drawImage(im, -L * .88, -h / 2, L, h); g.restore(); return true; }
  const BRI = el => 'aura/brillo_' + ({ fuego: 'oro', rayo: 'oro', viento: 'hoja', hielo: 'hielo', nat: 'hoja', rosa: 'rosa' }[el] || 'luna');   /* g51 · estrellitas de impacto (arte de GPT) */
  ['oro', 'luna', 'hielo', 'hoja', 'rosa'].forEach(n => ob('aura/brillo_' + n));
  function brillo(x, y, el, s, d) { (R.brillos = R.brillos || []).push({ x, y, n: BRI(el), t: 0, d: d || .32, s: s || 46, rot: Math.random() * .8 - .4 }); }
  /* g51 · auras (hoja de buffs de GPT): pilares, escudos, llamas y tornados */
  'pilar_oro pilar_hielo pilar_luna pilar_hoja pilar_rosa escudo_hielo escudo_luna escudo_oro escudo_rosa llama_oro llama_rosa llama_luna tornado_oro tornado_luna'.split(' ').forEach(n => ob('aura/' + n));
  /* g56c · energía dibujada por código (no solo la imagen): anillos que giran en el piso, columna de luz, viento en espiral, rayitos, cruces o chispas que suben */
  const ENC = { cura: '#4DFF7E', escudo: '#8FD4FF', furia: '#FF8A3C', buff: '#FFD27A', viento: '#D8FFB0' };
  function energia(id, k, d, c) { if (!R || !R.res || !R.res.U[id]) return; (R.ener = R.ener || []).push({ id, k, t: 0, d: d || 1.3, c: c || ENC[k] || '#FFD27A' }); }
  function rayito(x1, y1, x2, y2, c) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; const pts = [[x1, y1]]; for (let i = 1; i < 6; i++) pts.push([x1 + (x2 - x1) * i / 6 + (Math.random() - .5) * 14, y1 + (y2 - y1) * i / 6 + (Math.random() - .5) * 10]); pts.push([x2, y2]);
    for (const [w, col] of [[4, c], [1.5, '#FFFFFF']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.restore(); }
  function dibEnergia(capa, t) {
    for (const e of R.ener || []) { if (!R.res.U[e.id]) continue; const o = pose(e.id, t), l = lugar(e.id), main = R.res.U[e.id].main, hh = HL() * (main ? 1 : .5), fy = l.y + 55 * (l.s / .361) + (o.y - l.y), q = e.t / e.d, al = Math.min(1, q * 6) * Math.min(1, (1 - q) * 3), cx = o.x, cy = fy - hh * .5;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      if (capa === 'atras') {
        g.save(); g.translate(cx, fy); g.scale(1, .28); for (let r = 0; r < 3; r++) { const a0 = t * (r % 2 ? -2.4 : 2) + r; g.globalAlpha = al * (.85 - r * .2); g.strokeStyle = r === 1 ? '#FFFFFF' : e.c; g.lineWidth = 3.5 - r; g.beginPath(); g.arc(0, 0, hh * (.42 + .16 * r + .05 * Math.sin(t * 5 + r)), a0, a0 + Math.PI * 1.5); g.stroke(); } g.restore();
        const alto = hh * (e.k === 'cura' ? 1.7 : 1.35), an = hh * (e.k === 'cura' ? .62 : .5);   /* columna de luz suave, sin bordes rectos */
        g.globalAlpha = al * (e.k === 'cura' ? .7 : .45); g.drawImage(glow(e.c, 64), cx - an / 2, fy - alto, an, alto * 1.15); g.globalAlpha = al * (e.k === 'cura' ? .45 : .3); g.drawImage(glow('#FFFFFF', 64), cx - an * .17, fy - alto * .9, an * .34, alto);
        g.globalAlpha = al * .5; g.drawImage(glow(e.c, 64), cx - hh * .6, cy - hh * .6, hh * 1.2, hh * 1.2);
      } else {
        if (e.k !== 'escudo') for (let j = 0; j < 3; j++) { const ph = t * (e.k === 'viento' || e.k === 'furia' ? 8 : 5) + j * 2.1, y0 = fy - hh * (.12 + .32 * j), rx = hh * (.46 - j * .06), ry = hh * .13;
          g.globalAlpha = al * .8; g.strokeStyle = e.c; g.lineWidth = 3.2 - j * .7; g.beginPath(); g.ellipse(cx, y0, rx, ry, 0, ph, ph + 2.3); g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.1; g.globalAlpha = al * .7; g.beginPath(); g.ellipse(cx, y0, rx, ry, 0, ph + 1.3, ph + 2.2); g.stroke(); }
        if (e.k === 'escudo') { const R0 = hh * .6 * (1 + .035 * Math.sin(t * 7)); g.globalAlpha = al * .22; g.fillStyle = e.c; g.beginPath(); g.ellipse(cx, cy, R0 * .82, R0, 0, 0, 6.283); g.fill(); g.globalAlpha = al * .75; g.strokeStyle = e.c; g.lineWidth = 2.5; g.stroke();
          g.globalAlpha = al * .45; g.lineWidth = 1.2; g.strokeStyle = '#E6F6FF'; for (let a = 0; a < 7; a++) { const an = a / 7 * 6.283 + t * .6, hx = cx + Math.cos(an) * R0 * .5, hy = cy + Math.sin(an) * R0 * .62, s0 = R0 * .2; g.beginPath(); for (let v = 0; v <= 6; v++) { const b = v / 6 * 6.283; g[v ? 'lineTo' : 'moveTo'](hx + Math.cos(b) * s0, hy + Math.sin(b) * s0); } g.stroke(); }
          const bx = cx + Math.cos(t * 3) * R0 * .8, by = cy + Math.sin(t * 3) * R0; g.globalAlpha = al; g.drawImage(glow('#FFFFFF', 64), bx - 10, by - 10, 20, 20); }
        if ((e.k === 'buff' || e.k === 'furia' || e.k === 'escudo' || e.k === 'viento') && Math.random() < (e.k === 'escudo' ? .18 : .3)) { const a = Math.random() * 6.283, r0 = hh * .55; g.globalAlpha = al; rayito(cx + Math.cos(a) * r0 * .3, cy + Math.sin(a) * r0 * .3, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.1, e.c); }
        if (e.k === 'cura') { g.globalAlpha = al; g.fillStyle = '#E8FFF0'; g.font = `900 ${Math.round(hh * .14)}px system-ui`; g.textAlign = 'center'; for (let j = 0; j < 4; j++) { const f = (q * 1.6 + j * .25) % 1, x = cx + Math.sin(j * 2.3 + t * 2) * hh * .32, y = fy - f * hh * 1.3; g.globalAlpha = al * Math.sin(f * Math.PI); g.fillText('+', x, y); } }
        if (Math.random() < .5) P.burst(cx + (Math.random() - .5) * hh * .7, fy - Math.random() * hh * .2, e.c, 1, 120, .7, 5);
      }
      g.restore(); } }
  /* ===================== g57c · g57e · SÚPER BÁSICOS =====================
     Tajo de luz (tipo 1): se lanza volando de frente a toda velocidad, deja copias de luz, líneas de velocidad y viento; corta con la medialuna.
     Onda de luz (tipo 2): carga en la mano con chispazos y rayitos, retrocede al lanzar y sale una onda dorada (la hoja de GPT) con electricidad.
     Al pegar: medialuna, polvo, viento, chispas eléctricas, temblor y golpe de cámara. */
  const tajoLanza = () => Math.max(.25, R.dur * .45 - .34);   /* segundo en que sale la Onda (llega justo cuando pega) */
  const camKick = () => { const c = R.camK; if (!c) return [0, 0]; const q = (performance.now() - c.t0) / 1000 / (c.d || .32); if (q >= 1) { R.camK = null; return [0, 0]; } const f = Math.sin(Math.min(1, q * 3) * Math.PI * .5) * (1 - q) * (1 - q); return [c.dx * f, c.dy * f]; };
  const golpeCam = (dx, dy, d) => { R.camK = { t0: performance.now(), dx, dy, d: d || .32 }; };
  /* g58 · lo que necesita ULTIS (arenas/vfx/ultis.js) de la repetición */
  const ULAPI = { copia: (id, x, y, hh, o) => { if (!esCamp(id)) return false; CAMP.dib(o.ctx, R.res.U[id].ty, 'cubre', x, y + hh * .45, hh, { flip: o.esp, rot: o.rot, a: o.a }); return true; },   /* g103 */ claro: () => R.claro || 0, vivo: id => ((R.hp && R.hp[id] != null) ? R.hp[id] : 1) > 0, esMain: id => !!(R.res && R.res.U[id] && R.res.U[id].main), baja: id => { if (R.air) R.air[id] = 0; }, vuela: id => !!(R.air && R.air[id]), muro: id => muroPunto(id), HL: () => HL(), lugar: id => lugar(id), pose: id => pose(id, R.tt || 0), shake: v => { R.shake = Math.max(R.shake || 0, v); }, cam: (dx, dy, d) => golpeCam(dx, dy, d), vib: p => { try { vib(p); } catch (e) {} },
    num: (id, v, c, big) => { const l = lugar(id); R.nums.push({ x: l.x, y: l.y - 185, v, c, t: 0, big: !!big }); },
    stop: v => { R.stop = Math.max(R.stop || 0, v); },
    ref: e => { const l = lugar(e.a); R.anim[e.a] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.refH, c: '#DDE6F0', t: 0, big: true }); R.nums.push({ x: l.x, y: l.y - 160, v: '¡Reflejado!', c: '#BFE6FF', t: 0, big: true }); } };
  function pieDe(id, t) { const o = pose(id, t), l = lugar(id), rg = R.rig && R.rig[id]; if (rg && rg.M) return { x: rg.x, y: rg.y, dir: l.dir }; return { x: o.x, y: l.y + 55 * (l.s / .361) + (o.y - l.y), dir: l.dir }; }
  function manoSB(id, t) { const P2 = pieDe(id, t), hh = HL(); return { x: P2.x + P2.dir * hh * .46, y: P2.y - hh * .44, dir: P2.dir }; }   /* g57e · (no confundir con manoDe del tiroteo) */
  function vientoTras(P2, hh, al, largo) {   /* cono de viento detrás, líneas de velocidad y arcos de aire adelante */
    const d = P2.dir, cy = P2.y - hh * .45; g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(P2.x, 0, P2.x - d * hh * largo, 0); gr.addColorStop(0, 'rgba(255,250,225,' + (.55 * al) + ')'); gr.addColorStop(.35, 'rgba(190,235,255,' + (.28 * al) + ')'); gr.addColorStop(1, 'rgba(190,235,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(P2.x + d * hh * .12, cy - hh * .2); g.quadraticCurveTo(P2.x - d * hh * largo * .5, cy - hh * .46, P2.x - d * hh * largo, cy - hh * .05); g.quadraticCurveTo(P2.x - d * hh * largo * .5, cy + hh * .42, P2.x + d * hh * .12, cy + hh * .2); g.closePath(); g.fill();
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const yy = cy + (Math.random() - .5) * hh * 1.1, x0 = P2.x - d * hh * (.25 + Math.random() * .4), ln = hh * (.5 + Math.random() * 1.3);
      g.globalAlpha = al * (.35 + Math.random() * .5); g.strokeStyle = Math.random() < .3 ? '#FFE9A0' : '#FFFFFF'; g.lineWidth = 1 + Math.random() * 2.4; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 - d * ln, yy); g.stroke(); }
    for (let i = 0; i < 3; i++) { const r0 = hh * (.42 + i * .12); g.globalAlpha = al * (.7 - i * .18); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3 - i * .7;
      g.beginPath(); if (d > 0) g.arc(P2.x - hh * (.05 + i * .1), cy, r0, -1, 1); else g.arc(P2.x + hh * (.05 + i * .1), cy, r0, Math.PI - 1, Math.PI + 1); g.stroke(); }
    g.restore();
    if (Math.random() < .8) P.add({ x: P2.x - d * hh * .3, y: cy + (Math.random() - .5) * hh * .8, vx: -d * (500 + Math.random() * 400), vy: (Math.random() - .5) * 60, g: 0, life: .3, size: 2 + Math.random() * 2, color: '#FFFFFF', drag: .9 });
  }
  function chispazos(x, y, r, c, n, al) { g.save(); g.globalAlpha = al; for (let i = 0; i < n; i++) { const a0 = Math.random() * 6.283, r1 = r * (.3 + Math.random() * .3), r2 = r * (.8 + Math.random() * .5); rayito(x + Math.cos(a0) * r1, y + Math.sin(a0) * r1, x + Math.cos(a0 + .4) * r2, y + Math.sin(a0 + .4) * r2, c); } g.restore(); }
  function fantasmas(c, ox, oy) {   /* copias de luz que deja la embestida */
    const H2 = R.tajo.hist; if (H2.length < 4) return; const x0 = c.x, y0 = c.y, T0 = g.getTransform();
    for (let k = 0; k < 4; k++) { const p = H2[Math.max(0, H2.length - 4 - k * 3)]; if (!p || Math.abs(p[0] - x0) < 6) continue; g.save(); g.globalAlpha = .34 - k * .07; try { g.filter = 'sepia(1) saturate(4) brightness(1.5)'; } catch (er) {}
      c.x = p[0] + ox; c.y = p[1] + oy; NWRIG.drawChar(g, c); g.setTransform(T0); g.restore(); }
    c.x = x0; c.y = y0; }
  function onda(cabeza, cola, hh, al, i, dir) {   /* la Onda de luz: la hoja de GPT estirada, con brillo, electricidad y viento */
    const L = Math.max(hh * .6, Math.abs(cabeza.x - cola.x));
    if (VFX.okSQ('tajo_estela')) { const wO = Math.max(hh * 1.5, Math.min(hh * 3.2, L * 1.15)); VFX.piezaSQ('tajo_estela', i, cabeza.x, cabeza.y, wO, { ctx: g, esp: dir < 0, a: al }); VFX.piezaSQ('tajo_estela', i, cabeza.x, cabeza.y, wO * 1.08, { ctx: g, esp: dir < 0, a: al * .35, add: true }); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .8; g.drawImage(glow('#FFE38A', 64), cabeza.x - hh * .45, cabeza.y - hh * .45, hh * .9, hh * .9); g.globalAlpha = al; g.drawImage(glow('#FFFFFF', 64), cabeza.x - hh * .16, cabeza.y - hh * .16, hh * .32, hh * .32); g.restore();
    g.save(); g.globalAlpha = al * .9; for (let k = 0; k < 3; k++) { const q = Math.random(), x = cabeza.x - dir * L * q * .9, y = cabeza.y + (Math.random() - .5) * hh * .35; rayito(x, y, x - dir * hh * (.2 + Math.random() * .3), y + (Math.random() - .5) * hh * .5, Math.random() < .5 ? '#FFE38A' : '#9FD8FF'); } g.restore();
    if (Math.random() < .9) P.add({ x: cabeza.x - dir * Math.random() * L * .7, y: cabeza.y + (Math.random() - .5) * hh * .4, vx: -dir * 200 + (Math.random() - .5) * 120, vy: (Math.random() - .5) * 160, g: 0, life: .45, size: 2.5 + Math.random() * 3, color: Math.random() < .5 ? '#FFE38A' : '#FFFFFF', drag: .9 });
  }
  function cargaOnda(M2, hh, q, al) {   /* la carga en la mano: orbe que crece, chispazos, puntitos que se juntan y anillo en el piso */
    const r = hh * (.12 + .22 * q) * (1 + .08 * Math.sin(performance.now() / 40));
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (.3 + .3 * q); g.drawImage(glow('#FFD27A', 64), M2.x - r * 1.6, M2.y - r * 1.6, r * 3.2, r * 3.2); g.globalAlpha = al * .9; g.drawImage(glow('#FFFFFF', 64), M2.x - r * .55, M2.y - r * .55, r * 1.1, r * 1.1);
    for (let k = 0; k < 10; k++) { const a0 = performance.now() / 300 + k * .628, rr = r * (3.2 - 2.4 * ((performance.now() / 500 + k * .1) % 1)); g.globalAlpha = al * .8; g.drawImage(glow(k % 2 ? '#FFE38A' : '#9FD8FF', 32), M2.x + Math.cos(a0) * rr - 4, M2.y + Math.sin(a0) * rr * .7 - 4, 8, 8); }
    g.restore(); chispazos(M2.x, M2.y, r * 2.2, Math.random() < .5 ? '#FFE38A' : '#9FD8FF', 1 + Math.round(q * 3), al);
  }
  function dibTajo(capa, t) {
    const T = R.tajo; if (!T || typeof VFX === 'undefined' || !VFX.piezaSQ || !VFX.okSQ) return; if (!R.res.U[T.a] || !R.res.U[T.b]) { R.tajo = null; return; }
    const hh = HL(), esq = !!T.e.esq;
    if (!T.hit) { if (R.e !== T.e) return;
      if (T.tipo === 1) { const k = R.t / R.dur; if (k < .6 && capa === 'atras') vientoTras(pieDe(T.a, t), hh, Math.min(1, k / .12) * (k < .42 ? .5 + k : 1), 2.4); return; }
      const L = tajoLanza(), M2 = manoSB(T.a, t);
      if (R.t < L) { if (capa === 'frente') cargaOnda(M2, hh, Math.min(1, R.t / L), Math.min(1, R.t / .1)); else if (capa === 'atras') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * Math.min(1, R.t / L); g.strokeStyle = '#FFD27A'; g.lineWidth = 3; const P2 = pieDe(T.a, t); g.beginPath(); g.ellipse(P2.x, P2.y, hh * (.5 + .1 * Math.sin(R.t * 20)), hh * .1, 0, 0, 6.283); g.stroke(); g.restore(); } return; }
      if (!T.lanzo) { T.lanzo = 1; R.shake = Math.max(R.shake, 9); golpeCam(-T.dir * 10, 0, .22); P.burst(M2.x, M2.y, '#FFE38A', 18, 420, .5, 6); }
      if (capa !== 'frente') return;
      const B2 = pieDe(T.b, t), q = Math.min(1, (R.t - L) / Math.max(.05, R.dur * .45 - L)), tx = B2.x - T.dir * hh * .1, ty = B2.y - hh * .5, cab = { x: M2.x + (tx - M2.x) * q, y: M2.y + (ty - M2.y) * q };
      onda(cab, M2, hh, 1, 1 + (Math.floor(R.t * 14) % 3), T.dir); return; }
    const s = (performance.now() - T.hit) / 1000 * (R.vel || 1); if (s > 1.1) { R.tajo = null; return; }
    const B = pieDe(T.b, t);
    if (T.tipo === 2 && esq && capa === 'frente' && s < .4) { const cab = { x: B.x + T.dir * W * s * 1.6, y: B.y - hh * .5 }; onda(cab, { x: cab.x - T.dir * hh * 2, y: cab.y }, hh, 1 - s / .4, 3, T.dir); }
    if (capa === 'frente' && VFX.okSQ('tajo_corte') && s < .5) { const i = Math.min(3, Math.floor(s / .12)); VFX.piezaSQ('tajo_corte', i, B.x - T.dir * hh * (esq ? -.25 : .05), B.y - hh * .5, hh * (T.tipo === 2 ? 1.5 : 1.3), { ctx: g, esp: T.dir < 0, a: (esq ? .55 : 1) * (s > .38 ? Math.max(0, (.5 - s) / .12) : 1) }); }
    if (capa === 'frente' && !esq && s < .45) { chispazos(B.x, B.y - hh * .5, hh * .7, Math.random() < .5 ? '#FFE38A' : '#9FD8FF', 2, 1 - s / .45);
      g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) { const q2 = Math.min(1, s / .35 + j * .15); g.globalAlpha = (1 - q2) * .8; g.strokeStyle = j ? '#FFFFFF' : '#CFEFFF'; g.lineWidth = 4 - j * 1.5; g.beginPath(); g.ellipse(B.x, B.y - hh * .5, hh * (.3 + q2 * 1.1), hh * (.2 + q2 * .6), 0, 0, 6.283); g.stroke(); } g.restore(); }
    if (capa === 'frente' && !esq && !((lugar(T.b).alt || 0) > 10) && VFX.okSQ('tajo_polvo') && s > .06) { const r = s - .06, i = Math.min(3, Math.floor(r / .16)); VFX.piezaSQ('tajo_polvo', i, B.x, B.y + hh * .03, hh * 1.7, { ctx: g, a: .9 * (r > .7 ? Math.max(0, (.94 - r) / .24) : 1) }); }   /* el polvo, solo si la rival está en el piso */
  }
  /* choque de súper básicos (o de un súper básico contra un hechizo): se encuentran en el medio y sale una ONDA EXPANSIVA DE VIENTO */
  function dibChoqueTajos(capa, t) {
    const T = R.tajo2; if (!T || typeof VFX === 'undefined' || !VFX.piezaSQ || !VFX.okSQ) return; const e = T.e; if (!R.res.U[e.a] || !R.res.U[e.b]) { R.tajo2 = null; return; }
    const hh = HL(), ta = e.ta || [1, 1], A = pieDe(e.a, t), B = pieDe(e.b, t), mx = W * .5, piso = Math.max(A.y, B.y) + hh * .03, my = piso - hh * .5;
    if (!T.hit) { if (R.e !== e) return; const k = R.t / R.dur, L = R.dur * .5 - .3;
      [[e.a, ta[0], A], [e.b, ta[1], B]].forEach(([id, tp, P2]) => {
        if (tp === 1) { if (capa === 'atras' && k < .5) vientoTras(P2, hh, Math.min(1, k / .1), 2.4); return; }
        const M2 = manoSB(id, t);
        if (tp === 2) { if (R.t < L) { if (capa === 'frente') cargaOnda(M2, hh, Math.min(1, R.t / L), 1); return; } if (capa !== 'frente') return; const q = Math.min(1, (R.t - L) / .3), cab = { x: M2.x + (mx - M2.x) * q, y: M2.y + (my - M2.y) * q }; onda(cab, M2, hh, 1, 1 + (Math.floor(R.t * 14) % 3), P2.dir); return; }
        /* tp 0: el hechizo de la rival viaja al medio como una esfera de su color */
        if (capa !== 'frente') return; const c = (SP[e.sp] || {}).c || '#B48BFF';
        if (R.t < L) { const q0 = Math.min(1, R.t / L), r0 = hh * (.1 + .15 * q0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9; g.drawImage(glow(c, 64), M2.x - r0 * 2.5, M2.y - r0 * 2.5, r0 * 5, r0 * 5); g.restore(); return; }
        const q = Math.min(1, (R.t - L) / .3), x = M2.x + (mx - M2.x) * q, y = M2.y + (my - M2.y) * q, r0 = hh * .26; g.save(); g.globalCompositeOperation = 'lighter';
        for (let j = 5; j >= 0; j--) { const qq = Math.max(0, q - j * .05), xx = M2.x + (mx - M2.x) * qq, yy = M2.y + (my - M2.y) * qq; g.globalAlpha = .55 - j * .08; g.drawImage(glow(c, 64), xx - r0 * 1.6, yy - r0 * 1.6, r0 * 3.2, r0 * 3.2); }
        g.globalAlpha = 1; g.drawImage(glow('#FFFFFF', 64), x - r0 * .6, y - r0 * .6, r0 * 1.2, r0 * 1.2); g.restore(); if (Math.random() < .8) P.add({ x, y, vx: (Math.random() - .5) * 200, vy: (Math.random() - .5) * 200, g: 0, life: .4, size: 3, color: c, drag: .9 }); });
      return; }
    const s = (performance.now() - T.hit) / 1000 * (R.vel || 1); if (s > 1.4) { R.tajo2 = null; return; }
    const fade = s > 1.1 ? Math.max(0, (1.4 - s) / .3) : 1;
    if (capa === 'atras') {
      g.save(); g.globalCompositeOperation = 'lighter';   /* onda de tierra que corre por el piso */
      for (let j = 0; j < 3; j++) { const q = Math.max(0, s - j * .12); if (q <= 0) continue; const R0 = hh * (.4 + q * 3.4); g.globalAlpha = Math.max(0, .7 - q * .55) * fade; g.strokeStyle = j === 1 ? '#FFFFFF' : '#FFD27A'; g.lineWidth = 6 - j * 1.5; g.beginPath(); g.ellipse(mx, piso, R0, R0 * .16, 0, 0, 6.283); g.stroke(); }
      g.restore();
      if (VFX.okSQ('tajo_polvo')) { const i = Math.min(3, Math.floor(s / .22)); for (const [dx, w, a] of [[0, 2.6, .95], [-1.3, 1.7, .7], [1.3, 1.7, .7]]) VFX.piezaSQ('tajo_polvo', i, mx + dx * hh, piso, hh * w, { ctx: g, esp: dx < 0, a: a * fade }); }
    } else {
      /* ONDA EXPANSIVA DE VIENTO: anillos que se abren por toda la pantalla, rayas de viento que salen del centro */
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let j = 0; j < 4; j++) { const q = Math.max(0, s - j * .09); if (q <= 0 || q > .9) continue; const R0 = Math.max(W, H) * ease(Math.min(1, q / .9)) * .75; g.globalAlpha = (1 - q / .9) * (j === 0 ? .85 : .5); g.strokeStyle = j % 2 ? '#CFEFFF' : '#FFFFFF'; g.lineWidth = (j === 0 ? 14 : 6) * (1 - q / .9) + 1; g.beginPath(); g.ellipse(mx, my, R0, R0 * .62, 0, 0, 6.283); g.stroke(); }
      if (s < .5) for (let j = 0; j < 22; j++) { const a0 = j / 22 * 6.283 + (j % 3) * .07, r1 = hh * (.3 + s * 5), r2 = r1 + hh * (.6 + (j % 4) * .3); g.globalAlpha = (1 - s / .5) * .75; g.strokeStyle = j % 3 ? '#FFFFFF' : '#FFE38A'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx + Math.cos(a0) * r1, my + Math.sin(a0) * r1 * .62); g.lineTo(mx + Math.cos(a0) * r2, my + Math.sin(a0) * r2 * .62); g.stroke(); }
      g.restore();
      if (VFX.okSQ('tajo_corte') && s < .55 && e.t === 'tajos') { const i = Math.min(3, Math.floor(s / .13)), a = s > .42 ? Math.max(0, (.55 - s) / .13) : 1; VFX.piezaSQ('tajo_corte', i, mx - hh * .2, my, hh * 1.5, { ctx: g, a }); VFX.piezaSQ('tajo_corte', i, mx + hh * .2, my, hh * 1.5, { ctx: g, esp: true, a }); }
      if (s < 1.05) { const n = s < .35 ? 4 : 2; for (let j = 0; j < n; j++) { if (Math.random() > .65) continue; const lado = Math.random() < .5 ? -1 : 1, x2 = lado < 0 ? Math.random() * W * .2 : W - Math.random() * W * .2, y2 = H * (.12 + Math.random() * .55);
          g.save(); g.globalAlpha = (.55 + Math.random() * .45) * fade; rayoLargo(mx, my, x2, y2, Math.random() < .5 ? '#FFE38A' : '#9FD8FF'); g.restore(); }
        if (Math.random() < .5) { const x1 = Math.random() * W, y1 = H * (.05 + Math.random() * .3); g.save(); g.globalAlpha = .7 * fade; rayoLargo(x1, y1, x1 + (Math.random() - .5) * W * .25, y1 + H * (.1 + Math.random() * .2), '#CFE8FF'); g.restore(); } }
      if (s < .3) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.3 - s) / .3 * .45; g.fillStyle = '#FFF1C8'; g.fillRect(0, 0, W, H); g.restore(); }
    }
  }
  /* ===================== g57e · ARMAS QUE SE LANZAN =====================
     Bumerán: va girando, pega, da la vuelta por detrás de la rival, pega OTRA VEZ y vuelve a la mano.
     Bellota: sale girando en arco, pega con un «¡toc!» y rebota al piso. Cerbatana: un dardo rápido. */
  const tiraW = e => !!(e && e.k === 'golpe' && !e.tajo && e.arma && ARMAS[e.arma] && ARMAS[e.arma].tira);
  const VU = .3, lanzaT = () => Math.max(.15, R.dur * .45 - (R.lanz && R.lanz.arma === 'gota' ? .2 : VU));
  const IMGA = {}; const imgArma = id => { if (IMGA[id] !== undefined) return IMGA[id]; IMGA[id] = null; try { if (typeof PELEA !== 'undefined' && PELEA.icono) { const im = new Image(); im.src = PELEA.icono(id); im.onload = () => { IMGA[id] = im; }; } } catch (er) {} return null; };
  function armaFuera(id) { const Z = R.lanz; if (!Z || Z.a !== id || R.e !== Z.e) return false; const L = lanzaT(); return R.t >= L && (Z.arma === 'pluma' ? R.t < L + VU * 3 : R.t < L + VU + .35); }
  function dibLanz(t) {
    const Z = R.lanz; if (!Z || R.e !== Z.e || !R.res.U[Z.b]) return; const L = lanzaT(), tt = R.t - L; if (tt < 0) return;
    const hh = HL(), M2 = manoSB(Z.a, t), Bp = pieDe(Z.b, t), T2 = { x: Bp.x - Z.dir * hh * .05, y: Bp.y - hh * .5 }, d = Z.dir, im = imgArma(Z.arma), e = Z.e;
    let x, y, a = 1, giro = tt * 24, tam = hh * .42;
    if (Z.arma === 'pluma') {
      if (tt < VU) { const q = tt / VU; x = M2.x + (T2.x - M2.x) * q; y = M2.y + (T2.y - M2.y) * q - Math.sin(q * Math.PI) * hh * .22; }
      else if (tt < VU * 2) { const q = (tt - VU) / VU, r = hh * .45, cx = T2.x + d * r, an = (d > 0 ? Math.PI : 0) + d * q * 6.283; x = cx + Math.cos(an) * r; y = T2.y + Math.sin(an) * r * .55;
        if (!Z.v2 && q > .97) { Z.v2 = 1; if (e.d2) { R.nums.push({ x: T2.x, y: T2.y - hh * .55, v: '-' + e.d2, c: '#FFFFFF', t: 0 }); R.nums.push({ x: T2.x, y: T2.y - hh * .8, v: '¡Otra vez!', c: '#EDF4F0', t: 0 }); golpeFx('pluma', Z.b, false); R.shake = Math.max(R.shake, 10); golpeCam(d * 10, 0, .2); P.burst(T2.x, T2.y, '#FFFFFF', 14, 320, .4, 5); } } }
      else if (tt < VU * 3) { const q = (tt - VU * 2) / VU; x = T2.x + (M2.x - T2.x) * q; y = T2.y + (M2.y - T2.y) * q + Math.sin(q * Math.PI) * hh * .18; }
      else return;
    } else if (Z.arma === 'bellota') {
      if (tt < VU) { const q = tt / VU; x = M2.x + (T2.x - M2.x) * q; y = M2.y + (T2.y - M2.y) * q - Math.sin(q * Math.PI) * hh * .45; }
      else if (tt < VU + .35) { const q = (tt - VU) / .35, piso = Bp.y - hh * .08; x = T2.x - d * hh * .5 * q; y = T2.y + (piso - T2.y) * q - Math.sin(q * Math.PI) * hh * .3; a = 1 - q * .7; giro = tt * 10;
        if (!Z.toc) { Z.toc = 1; if (!e.esq) { R.nums.push({ x: T2.x, y: T2.y - hh * .7, v: '¡Toc!', c: '#F2C48A', t: 0 }); P.burst(T2.x, T2.y, '#C9925A', 14, 300, .5, 5); } } }
      else return; tam = hh * .36;
    } else {   /* cerbatana: dardo */
      const V2 = .2; if (tt > V2) return; const q = tt / V2; x = M2.x + (T2.x - M2.x) * q; y = M2.y + (T2.y - M2.y) * q - Math.sin(q * Math.PI) * hh * .08;
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#BFF0FF'; g.lineWidth = 3; g.globalAlpha = .7; g.beginPath(); g.moveTo(x - d * hh * .35, y); g.lineTo(x, y); g.stroke(); g.drawImage(glow('#9FE8FF', 32), x - 12, y - 12, 24, 24); g.restore(); return;
    }
    Z.hist.push([x, y, giro]); if (Z.hist.length > 6) Z.hist.shift();
    g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < Z.hist.length - 1; j++) { const h2 = Z.hist[j]; g.globalAlpha = a * (.08 + j * .05); g.drawImage(glow(Z.arma === 'pluma' ? '#FFFFFF' : '#F2C48A', 32), h2[0] - tam * .5, h2[1] - tam * .5, tam, tam); }
    if (Z.arma === 'pluma') { g.globalAlpha = a * .6; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, tam * .62, giro, giro + 2.2); g.stroke(); g.beginPath(); g.arc(x, y, tam * .62, giro + 3.14, giro + 5.3); g.stroke(); }
    g.restore();
    g.save(); g.translate(x, y); g.rotate(giro); g.globalAlpha = a; if (im) g.drawImage(im, -tam / 2, -tam / 2, tam, tam); else { g.fillStyle = Z.arma === 'pluma' ? '#EDF4F0' : '#C9925A'; g.beginPath(); g.ellipse(0, 0, tam * .45, tam * .2, 0, 0, 6.283); g.fill(); } g.restore();
  }
  /* ===================== g57h · BUFFS, ELECTRICIDAD DE CRÍTICO, VIENTO DE ESQUIVES Y FRENESÍ ===================== */
  function rayitoEn(x, y, r, c, al) { const a0 = Math.random() * 6.283, a1 = a0 + (Math.random() - .5) * 1.6, r1 = r * (.2 + Math.random() * .4), r2 = r * (.7 + Math.random() * .5);
    g.save(); g.globalAlpha = al; rayito(x + Math.cos(a0) * r1, y + Math.sin(a0) * r1 * 1.3, x + Math.cos(a1) * r2, y + Math.sin(a1) * r2 * 1.3, c); g.restore(); }
  function dibExtras(capa, t) {
    const hh = HL(), now = performance.now();
    /* buffs que siguen activos (cuerpo eléctrico / ondas de aire azul) */
    if (capa === 'frente') { basCuerpo(); basDib(g); ondaDib(g); }
    if (R.dsCin) dspCine(g, t, capa, hh);
    if (R.dsK) dspDibuja(g, t, capa, hh);
    if (R.bf) [['A0', 0], ['B0', 2]].forEach(([id, i]) => { if (!R.res.U[id] || (R.hp[id] != null && R.hp[id] <= 0)) return; const P2 = pieDe(id, t), cx = P2.x, cy = P2.y - hh * .48;
      if (R.bf[i] > 0) {   /* ELÉCTRICO: rayos que le recorren el cuerpo, chispas y brillo amarillo */
        if (capa === 'atras') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + .15 * Math.sin(t * 20); g.drawImage(glow('#FFE14D', 64), cx - hh * .55, cy - hh * .6, hh * 1.1, hh * 1.2); g.restore(); }
        else { const n = 2 + (Math.random() < .5 ? 1 : 0); for (let k = 0; k < n; k++) rayitoEn(cx, cy, hh * .42, Math.random() < .6 ? '#FFE14D' : '#9FD8FF', .9);
          if (Math.random() < .5) P.add({ x: cx + (Math.random() - .5) * hh * .6, y: cy + (Math.random() - .5) * hh * .8, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 300, g: 0, life: .25, size: 2.5, color: '#FFF6A8', drag: .9 }); } }
      if (R.bf[i + 1] > 0) {   /* VIENTO PROTECTOR: anillos de aire azul que giran y rayas de viento */
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (let j = 0; j < 3; j++) { const ph = t * (3 + j) + j * 2.1, yy = P2.y - hh * (.12 + j * .3), rx = hh * (.55 - j * .05), ry = hh * .14;
          if ((capa === 'atras') === (Math.sin(ph) < 0)) { g.globalAlpha = .55; g.strokeStyle = j === 1 ? '#CFEFFF' : '#6CCBFF'; g.lineWidth = 3.5 - j * .7; g.beginPath(); g.ellipse(cx, yy, rx, ry, 0, ph, ph + 2.6); g.stroke(); } }
        if (capa === 'frente' && Math.random() < .5) { const a0 = Math.random() * 6.283, r0 = hh * .5; g.globalAlpha = .6; g.strokeStyle = '#BFE8FF'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r0, a0, a0 + .9); g.stroke(); }
        g.restore(); } });
    /* ELECTRICIDAD QUE SALE DE LA RIVAL CUANDO LE PEGAN UN CRÍTICO */
    if (R.elec && R.elec.length && capa === 'frente') { R.elec = R.elec.filter(z => now - z.t0 < 700); for (const z of R.elec) { if (!R.res.U[z.id]) continue; const q = (now - z.t0) / 700, P2 = pieDe(z.id, t), main = R.res.U[z.id].main, hz = main ? hh : hh * .5, cx = P2.x, cy = P2.y - hz * .5;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .7; g.drawImage(glow('#9FD8FF', 64), cx - hz * .7, cy - hz * .7, hz * 1.4, hz * 1.4); g.restore();
        for (let k = 0; k < (q < .4 ? 4 : 2); k++) { const a0 = Math.random() * 6.283, r1 = hz * .2, r2 = hz * (.7 + Math.random() * .6); g.save(); g.globalAlpha = 1 - q; rayoLargo(cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1, cx + Math.cos(a0) * r2, cy + Math.sin(a0) * r2, Math.random() < .5 ? '#FFE38A' : '#9FD8FF'); g.restore(); }
        rayitoEn(cx, cy, hz * .4, '#FFFFFF', 1 - q); } }
    /* VIENTO EN LOS ESQUIVES Y EN LAS EMBESTIDAS DE LOS BÁSICOS QUE VUELAN */
    if (capa === 'atras') for (const id of ['A0', 'B0']) { const an = R.anim[id]; if (!R.res.U[id]) continue;
      if (an && an.k === 'esq' && an.v) { const P2 = pieDe(id, t); vientoTras({ x: P2.x, y: P2.y, dir: -P2.dir }, hh, Math.sin(Math.min(1, an.t / .5) * Math.PI) * .9, an.v === 3 ? .9 : 1.6); }
      const e = R.e; if (e && e.a === id && vuelaBasico(e)) { const k = R.t / R.dur; if (k < .42) vientoTras(pieDe(id, t), hh, Math.min(1, k / .1) * .8, 1.8); } }
    /* FRENESÍ: bordes que laten en rojo y dorado, rayas de velocidad por toda la pantalla */
    if (R.frenOn && capa === 'frente') { const pul = .5 + .5 * Math.sin(t * 9);
      g.save(); const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7); gr.addColorStop(0, 'rgba(255,90,40,0)'); gr.addColorStop(1, 'rgba(255,' + Math.round(90 + 60 * pul) + ',40,' + (.32 + .12 * pul) + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { const y = Math.random() * H, x = Math.random() * W, ln = W * (.08 + Math.random() * .18); g.globalAlpha = .18 + Math.random() * .2; g.strokeStyle = Math.random() < .5 ? '#FFFFFF' : '#FFD27A'; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ln, y); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = .9 + .1 * pul; g.font = `900 ${Math.round(Math.min(W, H) * .045)}px 'Bricolage Grotesque', system-ui`; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#4A1A06'; g.fillStyle = '#FFB13D'; g.strokeText('¡FRENESÍ!', W / 2, H * .17); g.fillText('¡FRENESÍ!', W / 2, H * .17); g.restore(); }
  }
  const vuelaBasico = e => !!(e && e.k === 'golpe' && !e.tajo && !tiraW(e) && e.b && R.res.U[e.a] && R.res.U[e.a].main && R.res.U[e.b] && R.res.U[e.b].main && R.i % 2 === 0 && typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo'));
  function rayoLargo(x1, y1, x2, y2, c) { const n = 9, pts = [[x1, y1]]; for (let i = 1; i < n; i++) { const q = i / n; pts.push([x1 + (x2 - x1) * q + (Math.random() - .5) * 34, y1 + (y2 - y1) * q + (Math.random() - .5) * 34]); } pts.push([x2, y2]);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [w, col, al] of [[9, c, .25], [4, c, .8], [1.6, '#FFFFFF', 1]]) { g.strokeStyle = col; g.lineWidth = w; const a0 = g.globalAlpha; g.globalAlpha = a0 * al; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalAlpha = a0; }
    g.restore(); }
  function aura(id, n, d, capa, s) { if (!R.res || !R.res.U[id]) return; (R.auras = R.auras || []).push({ id, n: 'aura/' + n, t: 0, d, capa: capa || 'atras', s: s || 1 }); }
  function dibAuras(capa, t) {
    dibEnergia(capa, t);   /* g56c */
    dibTajo(capa, t); dibChoqueTajos(capa, t); if (capa === 'frente') dibLanz(t); dibExtras(capa, t);   /* g57c · g57e · g57h */
    for (const a of R.auras || []) { if (a.capa !== capa) continue; const im = ob(a.n); if (!im || !R.res.U[a.id]) continue; const o = pose(a.id, t), l = lugar(a.id), hh = HL() * (R.res.U[a.id].main ? 1 : .5), fy = l.y + 55 * (l.s / .361) + (o.y - l.y), q = a.t / a.d;
      const al = Math.min(1, q * 5) * Math.min(1, (1 - q) * 4), pul = 1 + Math.sin(t * 7) * .04; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (capa === 'frente' ? .45 : .62);
      if (a.n.indexOf('pilar') >= 0) { const w = hh * .95 * a.s, h = w * im.height / im.width * 1.3; g.drawImage(im, o.x - w / 2, fy - h + w * .12, w, h); }
      else if (a.n.indexOf('escudo') >= 0) { const w = hh * 1.05 * a.s * pul, h = w * im.height / im.width; g.translate(o.x, fy - hh * .5); g.rotate(Math.sin(t * 2) * .06); g.drawImage(im, -w / 2, -h / 2, w, h); }
      else if (a.n.indexOf('tornado') >= 0) { const h = hh * 1.05 * a.s, w = h * im.width / im.height; g.drawImage(im, o.x - w / 2, fy - h, w * pul, h); }
      else { const w = hh * .8 * a.s, h = w * im.height / im.width; g.drawImage(im, o.x - w / 2, fy - h * .95, w, h * pul); }
      g.restore(); }
  }
  const OCIE = { fruta: 'o_fruta', escudo: 'o_escudoH', estrella: 'o_estrella', trebol: 'o_trebol' };
  function emblema(k, px) { return `<img src="../img/vfx/t_${k}.webp${OBJV}" alt="" aria-hidden="true" width="${px}" height="${px}" style="width:${px}px;height:${px}px;object-fit:contain;display:block" onerror="this.replaceWith(document.createTextNode('${TIPOS[k] ? TIPOS[k].ico : ''}'))">`; }
  function dibujaCielo(g, o, z) {
    const im = ob(OCIE[o]); if (im) { const s = z * 2.6; g.drawImage(im, -s / 2, -s / 2, s, s); return; }
    g.lineJoin = 'round';
    if (o === 'fruta') { const gr = g.createRadialGradient(-z * .3, -z * .3, z * .1, 0, 0, z); gr.addColorStop(0, '#FFF2B0'); gr.addColorStop(.45, '#FF9A3C'); gr.addColorStop(1, '#C8402A'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, z * .82, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#5A2E10'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -z * .8); g.quadraticCurveTo(z * .1, -z * 1.1, z * .05, -z * 1.25); g.stroke(); g.fillStyle = '#5AD594'; g.beginPath(); g.ellipse(z * .35, -z * 1.05, z * .38, z * .17, -.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-z * .32, -z * .3, z * .18, z * .1, -.6, 0, Math.PI * 2); g.fill(); }
    else if (o === 'escudo') { g.fillStyle = '#3FAF6A'; g.strokeStyle = '#1E5A36'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -z); g.quadraticCurveTo(z, -z * .7, z * .8, 0); g.quadraticCurveTo(z * .5, z * .8, 0, z); g.quadraticCurveTo(-z * .5, z * .8, -z * .8, 0); g.quadraticCurveTo(-z, -z * .7, 0, -z); g.fill(); g.stroke();
      g.strokeStyle = '#B8FFD0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -z * .8); g.lineTo(0, z * .8); for (let i = -2; i <= 2; i++) { g.moveTo(0, i * z * .3); g.lineTo(z * .45, i * z * .3 - z * .2); g.moveTo(0, i * z * .3); g.lineTo(-z * .45, i * z * .3 - z * .2); } g.stroke(); }
    else if (o === 'estrella') { g.fillStyle = '#FFE14D'; g.strokeStyle = '#B07A10'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? z * .45 : z, an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFBE0'; g.beginPath(); g.arc(-z * .15, -z * .2, z * .16, 0, Math.PI * 2); g.fill(); }
    else { g.fillStyle = '#5FD06A'; g.strokeStyle = '#236A2E'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-z * .55, -z * .3, -z * .45, -z * .95, 0, -z * .62); g.bezierCurveTo(z * .45, -z * .95, z * .55, -z * .3, 0, 0); g.fill(); g.stroke(); g.restore(); }
      g.strokeStyle = '#236A2E'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(z * .2, z * .6, z * .05, z * 1.05); g.stroke(); }
  }
  /* g45 · burbuja atrapadora y esponja de luz alrededor de la luciérnaga */
  /* g46 · muro de piedra y planta/torreta junto a su luciérnaga */
  function muroPunto(id) { const mv = R.muroV && R.muroV[id]; return mv && mv.x != null && !mv.fin ? { x: mv.x - mv.dir * HL() * -.0, y: mv.y - HL() * .6 } : null; }   /* g64 · dónde chocan las cosas contra el muro */
  function cubre46(id, x, fy, hh, t, dir) {
    if (typeof VFX === 'undefined' || !VFX.dibMuro) return;
    const mv = R.muroV && R.muroV[id]; if (mv && mv.x != null && typeof ULTIS !== 'undefined' && ULTIS.dibMuro) { const now = performance.now(), fz = mv.fin ? (now - mv.fin) / 1000 : -1; if (fz > 1.4) delete R.muroV[id]; else ULTIS.dibMuro(g, mv, hh, t, { nace: (now - mv.t0) / 1000, hit: Math.max(0, 1 - (now - mv.hit) / 300), fin: fz }); }   /* g64 · muro clavado en el escenario (no sigue a la luciérnaga) */
    else if (mv) { const sube = Math.min(1, (performance.now() - mv.t0) / 350), hit = Math.max(0, 1 - (performance.now() - mv.hit) / 300); g.save(); const mx = x + dir * hh * .62; g.beginPath(); g.rect(mx - hh, fy - hh * 1.3, hh * 2, hh * 1.3 + 2); g.clip(); VFX.dibMuro(g, mx, fy + 4 + hh * .9 * (1 - Math.max(0, sube)), hh * .9, 1, t, hit); g.restore(); }
    const iv = R.invV && R.invV[id]; if (iv) { const ix = iv.x != null ? iv.x : x + dir * hh * .55, iy = iv.y != null ? iv.y : fy + hh * .1, ataca = (performance.now() - iv.ataca) / 500; g.save(); g.translate(ix, iy); g.scale(dir, 1); g.translate(-ix, -iy); if (iv.t === 'torreta' && typeof ULTIS !== 'undefined' && ULTIS.dibTorre) { const now = performance.now(), fz = iv.fin ? (now - iv.fin) / 1000 : -1; if (fz > 1.3) delete R.invV[id]; else ULTIS.dibTorre(g, ix, iy, hh * .82, t, { nace: (now - iv.t0) / 1000, ataca: ataca < 1.6 ? ataca : 9, olas: iv.olas == null ? 10 : iv.olas, fin: fz }); }   /* g64 · torreta de cristal de verdad */ else if (iv.t === 'torreta') VFX.dibTorreta(g, ix, iy, hh * .7, t, ataca < 1 ? ataca : 0); else { const now = performance.now(), mu = iv.fin ? (now - iv.fin) / 650 : 0; if (VFX.plantaSQ) VFX.plantaSQ.var = iv.var || 0; if (mu >= 1) delete R.invV[id]; else VFX.dibPlanta(g, ix, iy, hh * .75, t, ataca < 1 ? ataca : 0, iv.t0 ? (now - iv.t0) / 1000 : 9, mu); } g.restore(); }
  }
  function cubre45(id, x, fy, hh, t) {
    if (R.espo && R.espo[id]) { const r0 = hh * .62 * (1 + Math.sin(t * 4) * .03); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.drawImage(glow('#FFD27A', 64), x - r0 * 1.2, fy - hh * .55 - r0 * 1.2, r0 * 2.4, r0 * 2.4); g.globalAlpha = .7; g.strokeStyle = '#FFD27A'; g.lineWidth = 2; g.setLineDash([7, 6]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(x, fy - hh * .55, r0, 0, 6.283); g.stroke(); g.restore(); }
    if (R.burb && R.burb[id]) { const im = ob('burbuja'), w = hh * 1.2, wob = Math.sin(t * 9) * .05; g.save(); g.translate(x, fy - hh * .52); g.scale(1 + wob, 1 - wob); g.globalAlpha = .88; if (im) g.drawImage(im, -w / 2, -w / 2, w, w); else { g.strokeStyle = '#BFE6FF'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, w * .45, 0, 6.283); g.stroke(); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25; g.drawImage(glow('#8FD4FF', 64), -w * .55, -w * .55, w * 1.1, w * 1.1); g.restore(); }
  }
  function pose(id, t) {
    const l = lugar(id), e = R.e, o = { x: l.x, y: l.y, tilt: l.dir * .06, sx: 1, sy: 1, flap: 2.4, amp: .36, cara: null, a: 1, hit: 0, brazo: 0 };
    o.y += Math.sin(t * 2 + (l.dir > 0 ? 0 : 2)) * (R.res.U[id].main ? 6 : 4);
    if (R.res.U[id].main && R.ko !== id && R.ko2 !== id) { const ph = l.dir > 0 ? 0 : 2.4, hq = HL(); o.x += Math.sin(t * .75 + ph) * hq * .07; o.y += Math.sin(t * 1.3 + ph * .7) * hq * .06; o.tilt += Math.sin(t * .75 + ph) * .04; }   /* g57j · vuela en el lugar: sube, baja y se corre de costado */
    if (e && R.t >= 0) {
      const k = Math.min(1, R.t / R.dur);
      if (e.a === id && tiraW(e) && R.res.U[id].main) { const L0 = lanzaT() / R.dur, a = k < L0 ? k / L0 : Math.max(0, 1 - (k - L0) / .2); o.x -= l.dir * (k < L0 ? 10 * a : -8 * a); o.tilt = -l.dir * .15 * a; o.flap = 4; o.amp = .5; }   /* g57e · toma impulso y lanza */
      else if (e.a === id && e.k === 'golpe' && e.tajo === 2 && R.res.U[id].main) { const L0 = tajoLanza() / R.dur, a = k < L0 ? k / L0 : Math.max(0, 1 - (k - L0) / .25); o.x -= l.dir * (k < L0 ? 6 * a : 22 * a); o.tilt = -l.dir * .12 * a; o.flap = 5; o.amp = .6; }   /* g57e · carga y retrocede al lanzar */
      else if (e.a === id && (e.k === 'golpe' || e.k === 'contra') && R.res.U[id].main && e.b) {
        /* como en El Bruto: corre hasta pegarse al rival, golpea y vuelve de un salto */
        const tg = lugar(e.b), mw = e.muro2 && R.muroV && R.muroV[e.b], fx = mw ? mw.x - l.dir * HL() * .42 - l.x : tg.x - l.dir * (R.res.U[e.b].main ? W * .17 : W * .07) - l.x, fy = (tg.y - l.y) * .6;   /* g64 · si hay muro, pega contra el muro */
        let a, hop = 0;
        if (k < .38) { a = ease(k / .38); hop = Math.abs(Math.sin(k / .38 * Math.PI * 3)) * 7; o.tilt = l.dir * (.1 + .32 * a); o.sx = 1 + .05 * a; o.sy = 1 - .05 * a; }
        else if (k < .58) { a = 1; const q = (k - .38) / .2; o.tilt = l.dir * (.42 - .5 * Math.sin(q * Math.PI)); o.sx = 1.08; o.sy = .95; }
        else { const q = (k - .58) / .42; a = 1 - ease(q); hop = Math.sin(q * Math.PI) * 38; o.tilt = -l.dir * .18 * Math.sin(q * Math.PI); }
        o.x += fx * a; o.y += fy * a - hop; o.flap = 4.6; o.amp = .56;
        if (vuelaBasico(e) && e.a === id) { o.y -= Math.sin(Math.min(1, a) * Math.PI * .5) * HL() * .22 * (k < .58 ? 1 : a); if (k < .38) { o.tilt = 0; o.rot = l.dir * .18; } }   /* g57h */
        if (e.tajo === 1) { const hhh = HL(), x0 = l.x, y0 = l.y, ex = l.x + fx, ey = l.y + fy - hhh * .06;   /* g57g · vuela empinada: sube en arco y se tira en picada */
          o.sx = 1; o.sy = 1; o.tilt = 0; o.flap = 6; o.amp = .7;
          if (k < .42) { const q = Math.pow(k / .42, 1.5), ax = x0 + (ex - x0) * .3, ay = Math.min(y0, ey) - hhh * .95, u1 = 1 - q;
            o.x = u1 * u1 * x0 + 2 * u1 * q * ax + q * q * ex; o.y = u1 * u1 * y0 + 2 * u1 * q * ay + q * q * ey;
            const dx = 2 * u1 * (ax - x0) + 2 * q * (ex - ax), dy = 2 * u1 * (ay - y0) + 2 * q * (ey - ay); o.rot = Math.atan2(dy, Math.abs(dx)) * l.dir * .85; o.vuela = 1; }
          else if (k < .6) { o.x = ex; o.y = ey; o.rot = 0; }
          else { const q = (k - .6) / .4, pint = typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo2'); o.x = ex + (x0 - ex) * ease(q); o.y = ey + (y0 - ey) * ease(q) - Math.sin(q * Math.PI) * hhh * .7; o.rot = pint ? -l.dir * Math.sin(q * Math.PI) * .5 : -l.dir * ease(q) * 6.283; o.vuela = 2; }
          if (k >= .28 && k < .42 && typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo2')) o.rot *= .3; }   /* g57h · la picada ya viene pintada */
      } else if (e.a === id && (e.k === 'golpe' || e.k === 'pica' || e.k === 'contra') && !(R.res.U[id].pet && MASC[R.res.U[id].pet] && MASC[R.res.U[id].pet].lejos) && !e.roca && !e.rayo) { const tg = lugar(e.b), dist = (tg.x - l.x) * .55, a = k < .45 ? ease(k / .45) : 1 - ease((k - .45) / .55); o.x += dist * a; o.y += (tg.y - l.y) * .5 * a - Math.sin(a * Math.PI) * 24; o.tilt = l.dir * .25 * a; o.flap = 4.2; o.amp = .52; o.tilt = l.dir * (.06 + .28 * a); o.sx = 1 + .06 * a; o.sy = 1 - .05 * a; }
      if (e.ataja === id && e.b) { const tg = lugar(e.b), a = Math.sin(Math.min(1, k / .5) * Math.PI); o.x += (tg.x - l.x + tg.dir * W * .06) * a; o.y += (tg.y - l.y) * .7 * a - a * 18; }   /* g36 */
      if (e.k === 'combo' && e.a === id && e.b && !e.arma) { const a2 = Math.sin(Math.min(1, k * 1.2) * Math.PI); o.x += l.dir * 18 * a2; o.flap = 5.4; o.amp = .62; }
      if ((e.k === 'rafaga' || (e.k === 'combo' && e.arma)) && e.a === id && e.b) {   /* g42 · se pega a la rival y le da varias veces */
        const tg = lugar(e.b), fx = tg.x - l.dir * W * .15 - l.x; let a; if (k < .25) a = ease(k / .25); else if (k < .82) { a = 1; o.x += l.dir * Math.sin((k - .25) * 40) * 10; } else a = 1 - ease((k - .82) / .18); o.x += fx * a; o.flap = 6; o.amp = .7; o.tilt = l.dir * .3 * a; }
      if (e.k === 'talento' && e.a === id && e.t === 'carga') { o.x += Math.sin(t * 50) * 2.5 * Math.min(1, k * 3); o.sy = 1 - .04 * Math.min(1, k * 2); }
      if (e.k === 'talento' && e.a === id && e.t === 'terremoto') { const a = k < .4 ? ease(k / .4) : 1 - ease((k - .4) / .6); o.y -= 70 * a; }
      if (e.k === 'choca' && (e.t === 'punos' || ((e.t === 'tajos' || e.t === 'tajoHech') && ((e.ta || [])[id === e.a ? 0 : 1]) === 1)) && (e.a === id || e.b === id)) {   /* g41 · las dos corren al medio y chocan los puños · g57c: y los tajos */
        const fx = W * .5 - l.dir * W * .09 - l.x; let a, hop = 0;
        if (k < .4) { a = ease(k / .4); hop = Math.abs(Math.sin(k / .4 * Math.PI * 3)) * 7; o.tilt = l.dir * (.1 + .3 * a); } else if (k < .62) { a = 1; const q = (k - .4) / .22; o.x -= l.dir * 16 * Math.sin(q * Math.PI); } else { const q = (k - .62) / .38; a = 1 - ease(q); hop = Math.sin(q * Math.PI) * 44; }
        o.x += fx * a; o.y -= hop; o.flap = 4.6; o.amp = .56; }
      if (e.a === id && e.k === 'aletazo') { const a = Math.sin(Math.min(1, k / .6) * Math.PI); o.x -= l.dir * 14 * a; o.flap = 5.2; o.amp = .66; o.sy = 1 + .05 * a; o.tilt = -l.dir * .12 * a; }
      if ((e.a === id && (e.k === 'hech' || e.k === 'ult')) || (e.k === 'choque' && (e.a === id || e.b === id))) { const a = Math.sin(Math.min(1, k / .7) * Math.PI), gs = gesto(e.k === 'choque' && e.b === id ? e.sp2 : e.sp); o.y -= (gs === 'suelo' ? 0 : gs === 'invoca' ? 22 : 8) * a; o.flap = 3.6; o.amp = .5; o.sx = 1 + (gs === 'suelo' ? 0 : .04) * a; }
      if (e.a === id && e.k === 'saca') o.tilt = -l.dir * .2 * Math.sin(k * Math.PI);
      if (e.a === id && e.k === 'quieta') o.x += Math.sin(t * 40) * 3;
    }
    /* g46 · respiración natural (luciérnagas y compañeros) y vuelo con aleteo cuando pelea en el aire */
    { const ph0 = t * (R.res.U[id].main ? 1.9 : 2.3) + id.length * 1.7 + (id[0] === 'A' ? 0 : 2), br = Math.sin(ph0) * .75 + Math.sin(ph0 * 2 - .6) * .25; o.sy *= 1 + br * .022; o.sx *= 1 - br * .009;   /* g60 · respira lento y suave (como El Bruto) */ if (R.res.U[id].main && (l.alt || 0) > 4) { o.y += Math.sin(t * 3.1 + (id[0] === 'A' ? 0 : 1.6)) * 7; o.tilt += Math.sin(t * 2.4) * .05; } }
    const an = R.anim[id];
    if (an && an.k === 'tiro') { const a = Math.max(0, 1 - an.t / .14); o.x -= l.dir * 8 * a; o.sx *= 1 + .05 * a; o.tilt -= l.dir * .08 * a; }   /* g52 · retroceso */
    if (an && an.k === 'hit') { const D = an.d || .5, a = 1 - an.t / D, ds = Math.exp(-an.t * (an.d ? 4 : 7)) * Math.cos(an.t * (an.d ? 6 : 10)) * (an.d ? 1.8 : 1); o.x -= l.dir * 26 * ds; if (an.d) o.y += Math.sin(Math.min(1, an.t / D) * Math.PI) * 6; o.tilt -= l.dir * .3 * a; o.lean = (o.lean || 0) - l.dir * .14 * ds; o.hit = .6 * a; o.cara = 'hit'; o.sx *= 1 - .08 * a; }   /* g59 · retrocede, pierde el equilibrio y vuelve */
    if (an && an.k === 'esq') { const q = Math.min(1, an.t / .5), a = Math.sin(q * Math.PI), hhh = HL(), v = an.v || 0;   /* g57g · cinco esquives distintos */
      if (v === 1) { o.x -= l.dir * hhh * .55 * a; o.y -= hhh * .55 * a; o.rot = typeof VFX !== 'undefined' && VFX.okSQ && VFX.okSQ('cvuelo2') && !esCamp(id) ? -l.dir * q * 3.14 : -l.dir * q * 6.283; }                       /* voltereta hacia atrás */
      else if (v === 2) { o.x -= l.dir * hhh * .6 * Math.sin(Math.min(1, q * 2) * Math.PI * .5) * (1 - Math.max(0, q - .5) * 2); o.rot = -l.dir * .25 * a; o.sombra = 1; }   /* esquive de costado, rapidísimo */
      else if (v === 3) { o.y -= hhh * .8 * a; o.rot = l.dir * .15 * a; o.sx = 1 - .06 * a; o.sy = 1 + .08 * a; }               /* salto alto: el golpe pasa por abajo */
      else if (v === 4) { o.x -= l.dir * hhh * .7 * a; o.y -= hhh * .35 * a; o.rot = -l.dir * .45 * a; o.flap = 7; o.amp = .8; }   /* vuela hacia atrás */
      else { o.x -= l.dir * 46 * a; o.y -= 26 * a; o.tilt -= l.dir * .4 * a; } }
    if (an && an.k === 'tp') { const a = Math.sin(an.t / .5 * Math.PI); o.a = 1 - .8 * a; o.x -= l.dir * 36 * a; }   /* g45 · se deshace en luciérnagas */
    if (R.burb && R.burb[id]) { o.y -= 26 + Math.sin(t * 3) * 6; o.tilt += Math.sin(t * 11) * .07; o.x += Math.sin(t * 7) * 2; }   /* g45 · flota en la burbuja */
    const u = R.res.U[id], hp = R.hp[id] == null ? u.max : R.hp[id];
    if (!o.cara && u.main && hp / u.max < .3) o.cara = 'sad';
    if (R.ko && !R.ko2 && R.ko !== id && u.main && R.fin) o.cara = 'win';
    if (R.ko === id) { o.tilt = -l.dir * 1.2; o.y += 26; o.a = .85; o.cara = 'sad'; }
    if (!u.main && hp <= 0) o.a = typeof PELEA !== 'undefined' && PELEA && PELEA.S[(PELEA.PET[u.pet] || '') + '_cae'] ? .9 : Math.max(0, o.a - .7);
    if (R.ult && typeof ULTIS !== 'undefined') ULTIS.mueve(id, o, R.t);   /* g58 */
    { const M = R.mv || (R.mv = {}), now = performance.now(), sm = M[id] || (M[id] = { x: o.x, y: o.y, tl: o.tilt, vx: 0, vy: 0, vt: 0, t: now });   /* g132 · movimiento natural: un resorte suave sigue la pose (inercia, un poquito de rebote al frenar, nada de saltos duros) */
      let dt = Math.min(.05, (now - sm.t) / 1000 * Math.max(1, R.vel || 1)); sm.t = now;
      if (Math.abs(o.x - sm.x) > W * .5 || Math.abs(o.y - sm.y) > H * .5) { sm.x = o.x; sm.y = o.y; sm.vx = sm.vy = 0; }
      const K = 300, C = 2 * Math.sqrt(K) * .7;
      for (let n = 0; n < 2; n++) { const h = dt / 2; for (const [p, v, tg] of [['x', 'vx', o.x], ['y', 'vy', o.y], ['tl', 'vt', o.tilt]]) { sm[v] += (K * (tg - sm[p]) - C * sm[v]) * h; sm[p] += sm[v] * h; } }
      o.x = sm.x; o.y = sm.y; o.tilt = sm.tl; const sp = Math.min(1, Math.hypot(sm.vx, sm.vy) / 1600); o.sx *= 1 + sp * .07; o.sy *= 1 - sp * .06; }
    return o;
  }
  function draw(t) {
    const sh = R.shake, ck = camKick(), ox = rnd(-sh, sh) + ck[0], oy = rnd(-sh, sh) + ck[1];   /* g57e · golpe de cámara */
    { const b0 = (ox || oy) && R.esc && fondoEsc(W, H); if (b0) g.drawImage(b0, 0, 0, W, H); }   /* g103 · cuando tiembla la cámara, el borde no queda cortado */
    g.save(); g.translate(ox, oy);
    { const bg = R.esc && fondoEsc(W, H); if (bg) { g.drawImage(bg, 0, 0, W, H); R.decoT = R.decoT == null ? t : R.decoT; const dd = Math.min(.05, Math.max(0, t - R.decoT)); R.decoT = t; decoEsc(g, W, H, t, dd); } else { g.drawImage(fondo(W, H), 0, 0, W, H); faroles(g, W, H, t); } }   /* g45 · escenarios pintados */
    /* sombras */
    for (const id in R.rig || {}) rigSombra(R.rig[id]);
    for (const id in R.res.U) { if (R.rig && R.rig[id]) continue; const l = lugar(id), u = R.res.U[id]; if (!u.main && (R.hp[id] || 0) <= 0) continue; const o = pose(id, t), al = l.alt || 0, up = Math.max(0, Math.min(1, (l.y - o.y + al) / 60)), sc = (u.main ? l.s / .3 : 1) * (1 - up * .35) * (1 - Math.min(.55, al / (H * .35))); g.fillStyle = 'rgba(30,15,5,' + (.38 - up * .18) + ')'; g.beginPath(); g.ellipse(o.x, l.y + al + (u.main ? 46 * l.s / .3 : 14), (u.main ? 46 : 16) * sc, (u.main ? 10 : 5) * sc, 0, 0, 6.283); g.fill(); }
    if (FX3) FXH.fondo(g, R.e && (R.e.k === 'hech' || R.e.k === 'aire' || R.e.k === 'choque' || R.e.k === 'ult') ? R.t / R.dur : 1);
    if (typeof ULTIS !== 'undefined') ULTIS.fondo(g, W, H, R.t);   /* g58 */
    dibAuras('atras', t);   /* g51 */
    /* compañeros detrás */
    for (const id in R.res.U) { const u = R.res.U[id]; if (u.main) continue; if (R.rig && R.rig[id]) { if ((R.hp[id] == null ? 1 : R.hp[id]) > 0) rigDibuja(R.rig[id], t, ox, oy); continue; } const o = pose(id, t), l = lugar(id); if (o.a <= 0) continue; bicho(g, u.pet, o.x, o.y, l.s, t, l.dir, { a: o.a, hit: o.hit, ph: id.length, fr: cuadroPet(id, t), sx: o.sx, sy: o.sy }); }
    /* g43 · auras de talento: detrás de la luciérnaga que lo activa */
    { const e = R.e; let au = null, quien = null;
      if (e && R.t >= 0) { const AT = { zumbido: 'a_agil1', meta: 'a_maga2', barrera: 'a_maga1', enjambre: 'a_doma2', coraza: 'a_guard1', bastion: 'a_guard2', manto: 'a_sana1', eclipse: 'a_sana2', viento: 'a_agil2', carga: 'a_fuerte1', terremoto: 'a_fuerte2', revive: 'a_doma2', doma: 'a_doma1', muralla: 'a_guard2', rocio: 'a_sana2', luna: 'a_sana1' };
        if (e.k === 'talento' && AT[e.t]) { au = AT[e.t]; quien = e.a; }
        else if (e.k === 'rafaga') { au = 'a_agil1'; quien = e.a; }
        else if (e.k === 'escudo' && e.luz) { au = 'a_guard1'; quien = e.b; }
        else if (e.k === 'hech' && e.doble && !R.ult) { au = 'a_maga1'; quien = e.a; }
        else if (e.k === 'hech' && e.eco && !R.ult && R.res.U[e.a] && R.res.U[e.a].ty === 'maga') { au = 'a_maga2'; quien = e.a; }
        else if (e.espinas && e.b) { au = 'a_guard1'; quien = e.b; } }
      const im = au && (quien === 'A0' || quien === 'B0') ? ob(au) : null;
      if (im) { const q = R.t / R.dur, al = q < .15 ? q / .15 : q > .8 ? Math.max(0, (1 - q) / .2) : 1, o = pose(quien, t), l = lugar(quien), hh = HL(), fy = l.y + 55 * (l.s / .361) + (o.y - l.y), ah = hh * 1.75 * (.9 + .1 * ease(Math.min(1, q / .2))), aw = ah * im.naturalWidth / im.naturalHeight;
        g.save(); g.globalAlpha = .95 * al; g.drawImage(im, o.x - aw / 2, fy - ah + hh * .12, aw, ah); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25 * al * (.6 + .4 * Math.sin(t * 9)); g.drawImage(im, o.x - aw / 2, fy - ah + hh * .12, aw, ah); g.restore(); } }
    /* luciérnagas y armas */
    for (const id of ['A0', 'B0']) {
      if (id === 'B0' && R.jefe && dibujaJefe(id, t)) continue;   /* g51 */
      if (R.rig && R.rig[id]) { if (R.tajo && R.tajo.tipo === 1 && R.tajo.a === id && !R.tajo.hit) fantasmas(R.rig[id], ox, oy); rigDibuja(R.rig[id], t, ox, oy); continue; }
      const o = pose(id, t), l = lugar(id), side = id[0], w = R.w[side], key = (id === 'A0' ? 'yo' : R.key) + '@34', k2 = FF[key] ? key : key.replace('@34', '');
      if (id === 'A0' && !(R.rep && R.rep.esp) && T && T.cos && T.cos.a && R.res.U.A0 && !R.res.U.A0.muerto) { const ac = cosCol('a', T.cos.a); if (ac) { const cb = cuerpoDe(id), rr = HL() * (.62 + .05 * Math.sin(t * 3.1)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * (1 - .4 * (R.claro || 0));   /* g81 · aura comprada en la tienda (solo se ve) */
        const gr = g.createRadialGradient(cb.x, cb.y, rr * .15, cb.x, cb.y, rr); gr.addColorStop(0, ac + '00'); gr.addColorStop(.55, ac + '55'); gr.addColorStop(.8, ac + '22'); gr.addColorStop(1, ac + '00'); g.fillStyle = gr; g.beginPath(); g.ellipse(cb.x, cb.y, rr * .8, rr, 0, 0, 6.283); g.fill();
        for (let q = 0; q < 5; q++) { const an = t * 1.7 + q * 1.2566, px = cb.x + Math.cos(an) * rr * .62, py = cb.y + Math.sin(an * 1.3) * rr * .75 - ((t * 40 + q * 23) % (rr * .6)); g.globalAlpha = .7; g.fillStyle = ac; g.beginPath(); g.arc(px, py, 2.2 + Math.sin(t * 5 + q) * .8, 0, 6.283); g.fill(); }
        g.restore(); } }
      if (typeof PELEA !== 'undefined' && PELEA && PELEA.listo()) {
        /* arte nuevo de costado: un cuadro pintado según lo que hace + el arma en la mano */
        const c = cuadroMain(id, t), hh = HL(), fy = l.y + 55 * (l.s / .361) + (o.y - l.y);
        pulir(id, o, c, l, hh, t, fy);   /* g59 · pulido: respira, se inclina con el movimiento, rebota al cambiar de pose, despega y aterriza con peso */
        const anG = R.anim[id], fantas = !rigDe(id) && ((R.tajo && R.tajo.tipo === 1 && R.tajo.a === id && !R.tajo.hit) || (anG && anG.k === 'esq' && (anG.v === 2 || anG.v === 4))); R.gh = R.gh || {}; if (!fantas) R.gh[id] = [];
        if (fantas) { const HT = R.gh[id] = R.gh[id] || []; HT.push([o.x, o.y]); if (HT.length > 14) HT.shift();   /* g57e · copias de luz que deja la embestida · g57g: y los esquives rápidos */
          for (let q = 0; q < 4; q++) { const p2 = HT[HT.length - 4 - q * 3]; if (!p2 || Math.abs(p2[0] - o.x) < 8) continue; g.save(); try { g.filter = 'sepia(1) saturate(4) brightness(1.6)'; } catch (er) {} g.globalCompositeOperation = 'lighter';
            const hc = hh * .45, rr = o.rot || 0, fy2 = l.y + 55 * (l.s / .361) + (p2[1] - l.y); if (c.k[0] === 'p' && c.k[1] === ':') { g.restore(); continue; } if (c.k[0] === 'z' && c.k[1] === ':') { dibFrame(c.k, p2[0], fy2, hh, l, Object.assign({}, o, { a: 1, hit: 0 }), .3 - q * .065, t, id); g.restore(); continue; } if ((c.k[0] === 'v' || c.k[0] === 'w' || c.k[0] === 'x' || c.k[0] === 'y') && c.k[1] === ':') { VFX.piezaSQ(c.k[0] === 'y' ? 'cpose' : c.k[0] === 'x' ? 'cvuelo3' : c.k[0] === 'w' ? 'cvuelo2' : 'cvuelo', +c.k.slice(2), p2[0], fy2 - hc, hh * (c.k[0] === 'y' ? KHY * (CORR.cpose[+c.k.slice(2)] || 1) : c.k[0] === 'x' ? KHV3 : c.k[0] === 'w' ? KHV2 : KHV), { ctx: g, esp: l.dir < 0, rot: rr, a: .3 - q * .065 }); g.restore(); continue; } PELEA.pies(g, c.k, p2[0] - Math.sin(rr) * hc, fy2 - hc + Math.cos(rr) * hc, hh, { flip: l.dir < 0, a: .3 - q * .065, sx: o.sx, sy: o.sy, rot: rr }); g.restore(); } }
        /* g57j · fundido corto (0,1 s) entre un cuadro y el siguiente: no cambia de golpe como un sticker */
        R.kx = R.kx || {}; const kx = R.kx[id], nowK = performance.now(); if (!kx || kx.k !== c.k) { const famK = k => /^y:/.test(k) ? k : String(k).replace(/\d+$/, ''), corto = kx && (nowK - kx.t0 < 150 || famK(kx.k) === famK(c.k)); R.kx[id] = { k: c.k, t0: nowK, prev: kx && !corto ? kx.k : null }; }   /* g60 · sin fundido en ciclos rápidos */
        const DZ0 = null, gMain = g, RIG0 = rigDe(id), RIGOK = RIG0 && LUCI.ok();   /* g85 · luciérnaga por piezas */
        try {
        g.save(); if (o.lean) { const cy = fy - hh * .45; g.translate(o.x, cy); g.rotate(o.lean); g.translate(-o.x, -cy); }   /* g59 · inclinación (todo junto: cuerpo, alas, arma, luz) */
        if (RIGOK) { R.rgE = R.rgE || {}; const est = R.rgE[id] = R.rgE[id] || {}; LUCI.dib(g, RIG0, LUCI.poseDe(c.k), o.x, fy, hh * .95, l.dir, performance.now() / 1000, est, { a: o.a, rot: o.rot, sx: o.sx, sy: o.sy }); }
        else if (c.k === 'c_cae') PELEA.pies(g, c.k, o.x + l.dir * 20, l.y + 55 * (l.s / .361) + 6, hh, { flip: l.dir < 0, a: o.a });
        else if (c.k[1] === ':' && 'xwvpyz'.indexOf(c.k[0]) >= 0) dibFrame(c.k, o.x, fy, hh, l, o, 1, t, id);   /* g57j · g59: todas las poses pintadas pasan por dibFrame (tamaño corregido) */   /* g57g · pose de vuelo pintada, girada sobre el centro del cuerpo */
        else if (o.rot) { const hc = hh * .45; PELEA.pies(g, c.k, o.x - Math.sin(o.rot) * hc, fy - hc + Math.cos(o.rot) * hc, hh, { flip: l.dir < 0, flash: o.hit, a: o.a, sx: o.sx, sy: o.sy, rot: o.rot }); }   /* g57g · girada (vuelo en picada, voltereta) */
        else { dibFrame(c.k, o.x, fy, hh, l, o, 1, t, id);   /* g57j · (con alas que aletean si es el cuadro quieto) */
          if (w && c.w && !armaFuera(id)) PELEA.arma(g, w, o.x, fy, hh, c.k, c.w, { flip: l.dir < 0 }); }
        if (!DZ0 && !RIGOK) abdomen(id, o, c.k, l, hh, fy, t);   /* g59 */
        { const z = R.kx[id], qz = (nowK - z.t0) / 170; if (!RIGOK && z.prev && qz < 1 && z.prev !== 'c_cae' && c.k !== 'c_cae' && z.prev !== 'z:cae' && c.k !== 'z:cae') dibFrame(z.prev, o.x, fy, hh, l, o, Math.pow(1 - qz, 1.6) * .9, t, id); }   /* g59 · la pose anterior se disuelve encima (170 ms): nada aparece de golpe */
        g.restore();
        } finally { if (DZ0) { g = gMain; try { DISENO.vuelca(g, DZ0, [o.x - hh * 1.4, fy - hh * 1.9, o.x + hh * 1.4, fy + hh * .45]); } catch (er) {} if (c.k === 'c_quieta0' || c.k === 'c_quieta1') DISENO.panza(g, DZ0, o.x + l.dir * hh * .124 * (o.sx || 1), fy - hh * .252 * (o.sy || 1), hh * (.15 + .04 * Math.sin(t * 2.6)), .6); } }
        cubre45(id, o.x, fy, hh, t);   /* g45 */
        cubre46(id, o.x, fy, hh, t, l.dir);   /* g46 */
        if (w && c.w && c.k === 'c_golpe') { const sc = hh / 170; g.save(); g.translate(o.x + l.dir * 62 * sc, fy - 92 * sc); g.scale(l.dir, 1); g.globalCompositeOperation = 'lighter'; const kk = R.e ? Math.min(1, R.t / R.dur) : 1; g.globalAlpha = Math.max(0, 1 - (kk - .45) / .15); g.strokeStyle = ARMAS[w].c; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 48 * sc, -2.1, .7); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
        continue;
      }
      /* la luciérnaga real girada de tres cuartos hacia la derecha; la de la derecha se espeja para mirar a la otra */
      if (R.tajo && R.tajo.tipo === 1 && R.tajo.a === id && !R.tajo.hit) { const HT = R.tajo.hist; HT.push([o.x, o.y]); if (HT.length > 14) HT.shift();   /* g57e */
        for (let q = 0; q < 4; q++) { const p2 = HT[HT.length - 4 - q * 3]; if (!p2 || Math.abs(p2[0] - o.x) < 8) continue; g.save(); try { g.filter = 'sepia(1) saturate(4) brightness(1.6)'; } catch (er) {} g.globalAlpha = .3 - q * .065; g.translate(p2[0], p2[1]); g.scale(l.dir, 1); drawFF(g, k2, 0, 0, l.s, t, { giro: FF2 ? 0 : 1, tilt: o.tilt * l.dir, flap: o.flap, amp: o.amp, sx: o.sx, sy: o.sy }); g.restore(); } }
      g.save(); g.translate(o.x, o.y); g.scale(l.dir, 1);
      drawFF(g, k2, 0, 0, l.s, t, { giro: FF2 ? 0 : 1, tilt: o.tilt * l.dir, flap: o.flap, amp: o.amp, sx: o.sx, sy: o.sy, cara: o.cara, flash: o.hit });
      g.restore();
      if (w) {
        const k2 = R.e && R.e.a === id && (R.e.k === 'golpe' || R.e.k === 'contra') ? Math.min(1, R.t / R.dur) : -1;
        const sw = k2 < 0 ? Math.sin(t * 2.6) * .08 : k2 < .4 ? -1.1 * ease(k2 / .4) : -1.1 + 2.3 * ease(Math.min(1, (k2 - .4) / .2));
        const sc = l.s / .26, hx = o.x + l.dir * 30 * sc, hy = o.y + 14 * sc;
        g.save(); g.translate(hx, hy); g.scale(l.dir, 1); g.rotate(-.6 + sw); arma(g, w, 0, 0, sc * .95, 0); g.restore();
        if (k2 > .4 && k2 < .72) { /* estela del golpe */
          g.save(); g.translate(hx, hy); g.scale(l.dir, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - (k2 - .4) / .32;
          g.strokeStyle = ARMAS[w].c; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 34 * sc, -1.5, 1.0); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
        }
      }
    }
    rfxDraw();
    /* g46 · chispazos (si no hay motor de efectos) */
    if (R.cargaT && R.e && R.e.k === 'tiros') for (const id of R.cargaT) { if (!R.res.U[id]) continue; const m = manoDe(id), c = (id === R.e.a ? ELC2[R.e.el] : ELC2[R.e.el2]) || '#FFE9A0', z = 15 + Math.sin(R.tt * 18) * 3; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9; g.drawImage(glow(c, 30), m.x - z, m.y - z, z * 2, z * 2); g.drawImage(glow('#FFFFFF', 20), m.x - z * .35, m.y - z * .35, z * .7, z * .7); g.restore(); }   /* g53 · luz en la mano */
    if (R.e && R.e.k === 'tiros' && R.haz && R.t >= R.haz.t0 && R.t <= R.haz.t1 + .05) { const H0 = R.haz, A0 = manoDe(R.e.a), B0 = manoDe(R.e.b), q = (R.t - H0.t0) / (H0.t1 - H0.t0), mid = .5 + Math.sin(R.t * 7) * .08 * (1 - q) + Math.sin(R.t * 17) * .025;   /* g75 · los dos rayos se empujan */
      const fin = q > .75 ? (q - .75) / .25 : 0, k = H0.ladoA ? mid + (1 - mid) * fin * fin : mid * (1 - fin * fin), mx = A0.x + (B0.x - A0.x) * k, my = A0.y + (B0.y - A0.y) * k + Math.sin(R.t * 23) * 4;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [o, c, w0] of [[A0, H0.cA, H0.ladoA ? 1 : .85], [B0, H0.cB, H0.ladoA ? .85 : 1]]) { const x2 = o === A0 ? mx : mx, y2 = my;
        for (const [lw, al, col] of [[18, .22, c], [8, .6, c], [3, 1, '#FFFFFF']]) { g.globalAlpha = al * Math.min(1, q * 6); g.strokeStyle = col; g.lineWidth = lw * w0 * (1 + .15 * Math.sin(R.t * 40)); g.beginPath(); g.moveTo(o.x, o.y); const n = 8; for (let i = 1; i <= n; i++) { const u = i / n; g.lineTo(o.x + (x2 - o.x) * u, o.y + (y2 - o.y) * u + (i < n ? Math.sin(R.t * 50 + i * 2) * 5 : 0)); } g.stroke(); } }
      g.globalAlpha = 1; g.drawImage(glow('#FFFFFF', 30), mx - 34, my - 34, 68, 68); g.drawImage(glow(H0.cA, 40), mx - 60, my - 60, 120, 120);
      if (basOk('rayos')) { const M = BASM.rayos, fi = Math.floor(R.t * 12) % M[2], hh2 = 230, ww = hh2 * M[0] / M[1]; g.globalAlpha = Math.min(1, q * 5); g.drawImage(BASI.rayos, fi * M[0], 0, M[0], M[1], mx - ww / 2, my - hh2 / 2, ww, hh2); }
      g.restore(); if (FX3 && typeof SENSA !== 'undefined' && Math.random() < .35) SENSA.golpe(mx, my, Math.random() < .5 ? R.e.el || '' : R.e.el2 || '', .35, Math.random() < .5 ? 1 : -1, { esc: .8 }); }
    if (R.e && R.e.k === 'tiros' && R.bal) for (const b of R.bal) { const k = (R.t - b.t0) / b.d; if (k < 0 || k > 1) continue;   /* g53 · rayitos que salen de la mano */
      if (!b.o) b.o = manoDe(b.de); const A0 = b.o, B1 = typeof b.a === 'function' ? b.a() : b.a, z = (b.z || 1) * 1.4, x = lerp(A0.x, B1.x, k), y = lerp(A0.y, B1.y, k), dx = B1.x - A0.x, dy = B1.y - A0.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, len = Math.min(54, L * .18) * z;
      if (true) basBala(g, x, y, ux, uy, z, b.el); else { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      g.strokeStyle = b.c; g.globalAlpha = .35; g.lineWidth = 8 * z; g.beginPath(); g.moveTo(x - ux * len, y - uy * len); g.lineTo(x, y); g.stroke();
      g.globalAlpha = .95; g.lineWidth = 3.2 * z; g.beginPath(); g.moveTo(x - ux * len * .85, y - uy * len * .85); g.lineTo(x, y); g.stroke();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5 * z; g.beginPath(); g.moveTo(x - ux * len * .5, y - uy * len * .5); g.lineTo(x, y); g.stroke();
      g.globalAlpha = 1; const pz = 1 + .18 * Math.sin(R.tt * 40 + b.t0 * 9); g.drawImage(glow(b.c, 20), x - 10 * z * pz, y - 10 * z * pz, 20 * z * pz, 20 * z * pz); g.drawImage(glow('#FFFFFF', 14), x - 4.5 * z, y - 4.5 * z, 9 * z, 9 * z); g.restore();   /* g70 · núcleo que late */
      if (FX3 && typeof VFX !== 'undefined' && VFX.okSQ) { const el = b.el || '', pz = el === 'fuego' ? 'inf_met2' : el === 'viento' ? 'ort_proy' : 'bom_orbe'; if (VFX.okSQ(pz)) { const ang = Math.atan2(uy, ux), izq = ux < 0;   /* g79 · el disparo básico con arte pintado: bola de energía, hoja o bola de fuego */
          VFX.piezaSQ(pz, 0, x, y, (pz === 'bom_orbe' ? 30 : pz === 'ort_proy' ? 52 : 44) * z, { ctx: g, add: pz !== 'ort_proy', esp: izq, rot: pz === 'inf_met2' ? (izq ? ang - Math.PI + .72 : ang - .72) : pz === 'bom_orbe' ? R.tt * 8 : (izq ? ang - Math.PI : ang), a: 1 - .3 * (R.claro || 0) }); } } }
      if (FX3 && typeof SENSA !== 'undefined' && R.vel) SENSA.estela(x, y, b.el || '', ux * 700, uy * 700, z); }   /* g70 · estela que se apaga sola */
    for (const b of R.brillos || []) { const im = ob(b.n); if (!im) continue; const q = b.t / b.d, z = b.s * (.45 + .85 * ease(Math.min(1, q * 1.6))); g.save(); g.translate(b.x, b.y); g.rotate(b.rot + q * .9); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 1 - q * q) * (1 - .4 * (R.claro || 0)); g.drawImage(im, -z / 2, -z / 2, z, z); g.restore(); }   /* g51 · estrellitas (g78: menos en escenarios claros) */
    for (const c of R.anillos || []) { const q = c.t / c.d; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .85; g.strokeStyle = c.c; g.lineWidth = 5 * (1 - q) + 1; g.beginPath(); g.arc(c.x, c.y, 8 + c.r * ease(q), 0, 6.283); g.stroke(); g.restore(); }
    if (typeof AESP !== 'undefined') try { AESP.dib(g, R.tt || 0); } catch (er) {}   /* g82 · armas espirituales */
    if (typeof SENSA !== 'undefined') { if (SENSA.claro) SENSA.claro(R.claro || 0); SENSA.dib(g); }   /* g70 · g78 */
    for (const c of R.chis || []) { const q = c.t / c.d; g.save(); g.translate(c.x, c.y); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * .785, r0 = (6 + 26 * q) * c.s, r1 = r0 + 22 * c.s * (1 - q); g.globalAlpha = 1 - q; g.strokeStyle = i % 2 ? c.c : '#FFFFFF'; g.lineWidth = 3.5 * c.s * (1 - q * .6); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } g.restore(); }
    /* g46 · carga de un poder: círculo mágico que crece y luz que se junta en la mano; los grandes oscurecen la arena */
    if (R.e && R.e.k === 'hech' && R.pre && !R.ult && R.t < R.pre + .2) { const e = R.e, l = lugar(e.a), q = Math.min(1, R.t / R.pre), sp = SP[e.sp] || {}, c = sp.c || '#FFE9A0', rq = sp.q || 3, hh = HL(), fy = l.y + 55 * (l.s / .361), circ = ob('circulo') || null;
      g.save(); if (rq >= 6) { g.fillStyle = 'rgba(4,8,14,' + (.42 * Math.min(1, q * 2)) + ')'; g.fillRect(0, 0, W, H); }
      g.globalCompositeOperation = 'lighter'; const R0 = hh * (.45 + .4 * q) * (rq >= 6 ? 1.35 : 1);
      g.save(); g.translate(l.x, fy); g.scale(1, .3); g.rotate(R.t * (1.5 + rq * .3)); g.globalAlpha = .55 + .35 * q; if (circ) g.drawImage(circ, -R0, -R0, R0 * 2, R0 * 2); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R0 * .98, 0, 6.283); g.stroke(); g.restore();
      g.globalAlpha = .5 + .5 * q; g.drawImage(glow(c, 64), l.x + l.dir * hh * .2 - hh * .35 * (1 + q), l.y - hh * .25 - hh * .35 * (1 + q), hh * .7 * (1 + q), hh * .7 * (1 + q));
      if (rq >= 6) for (let i = 0; i < 6; i++) { const a = i * 1.047 + R.t * .8; g.globalAlpha = .18 * q; g.fillStyle = c; g.beginPath(); g.moveTo(l.x, l.y - hh * .2); g.lineTo(l.x + Math.cos(a) * W, l.y - hh * .2 + Math.sin(a) * W); g.lineTo(l.x + Math.cos(a + .12) * W, l.y - hh * .2 + Math.sin(a + .12) * W); g.closePath(); g.fill(); }
      g.restore();
      if (Math.random() < .5 * R.vel + rq * .08) { const a = Math.random() * 6.283, rr = hh * (.6 + Math.random() * .5), hx = l.x + l.dir * hh * .2, hy = l.y - hh * .25; P.add({ x: hx + Math.cos(a) * rr, y: hy + Math.sin(a) * rr, vx: -Math.cos(a) * rr * 2.2, vy: -Math.sin(a) * rr * 2.2, life: .42, size: 3 + rq * .6, color: Math.random() < .3 ? '#FFFFFF' : c, drag: .2 }); } }
    if (FX3) FXH.frente(g, R.e && (R.e.k === 'hech' || R.e.k === 'aire' || R.e.k === 'choque' || R.e.k === 'ult') ? R.t / R.dur : 1);
    if (typeof ULTIS !== 'undefined') ULTIS.frente(g, W, H, R.t);   /* g58 */
    if (R.vuela) { const v = R.vuela, q = Math.min(1, v.t / v.d), x = v.x0 + (v.x1 - v.x0) * q, y = v.y0 + (v.y1 - v.y0) * q - Math.sin(q * Math.PI) * 70; arma(g, v.id, x, y, 1, q * 14); }   /* g45 */
    if (R.cae) { const im = R.rig && iconoArma(R.cae.id); if (im && im.complete && im.naturalWidth) { g.save(); g.translate(R.cae.x, R.cae.y); g.rotate(R.cae.r); const z = 150 * RS; g.drawImage(im, -z / 2, -z / 2, z, z); g.restore(); } else arma(g, R.cae.id, R.cae.x, R.cae.y, 1, R.cae.r); }
    /* efectos del evento actual */
    const e = R.e;
    if (e && R.t >= 0 && e.k === 'talento') { const q = R.t / R.dur, la = lugar(e.a);   /* g42 */
      if (e.t === 'carga') { g.globalCompositeOperation = 'lighter'; const z = 30 + 60 * Math.min(1, q * 1.4); g.globalAlpha = .9; g.drawImage(glow('#FF8A3C', 48), la.x + la.dir * 46 - z, la.y - 70 - z, z * 2, z * 2); for (let i = 0; i < 6; i++) { const an = R.t * 4 + i, rr = 70 * (1 - (q * 3 + i / 6) % 1); g.drawImage(glow('#FFE9A0', 10), la.x + la.dir * 46 + Math.cos(an) * rr - 10, la.y - 70 + Math.sin(an) * rr - 10, 20, 20); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (e.t === 'doma' && e.b && q > .2 && q < .8) { const lb = lugar(e.b), k = (q - .2) / .6; g.strokeStyle = '#7DF0A8'; g.lineWidth = 5; g.globalAlpha = .85; g.setLineDash([12, 8]); g.lineDashOffset = -R.t * 80; g.beginPath(); g.moveTo(la.x + la.dir * 40, la.y - 80); g.quadraticCurveTo((la.x + lb.x) / 2, Math.min(la.y, lb.y) - 200, lerp(la.x, lb.x, Math.min(1, k * 1.5)), lerp(la.y - 80, lb.y - 20, Math.min(1, k * 1.5))); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (e.t === 'terremoto' && q > .4 && q < .9) { const k = (q - .4) / .5; g.strokeStyle = '#3A2410'; g.lineWidth = 6 * (1 - k * .5); g.beginPath(); let x = la.x, y = la.y + 20; g.moveTo(x, y); for (let i = 1; i < 9; i++) { x += la.dir * W * .07 * k; y += (i % 2 ? 8 : -8); g.lineTo(x, y); } g.stroke(); }
    }
    if (e && R.t >= 0) { const q = R.t / R.dur;   /* g41 */
      const orbe = (x, y, c, z) => { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(c, 40), x - z * 1.6, y - z * 1.6, z * 3.2, z * 3.2); g.globalAlpha = .95; g.drawImage(glow('#FFFFFF', 20), x - z * .55, y - z * .55, z * 1.1, z * 1.1); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
      const bolaI = ob('o_bolaL'), bola = (x, y, c, z) => { orbe(x, y, c, z * .8); if (bolaI) { g.save(); g.translate(x, y); g.rotate(R.t * 9); g.drawImage(bolaI, -z * 1.35, -z * 1.35, z * 2.7, z * 2.7); g.restore(); } };
      if (e.k === 'bola' && e.b && q > .3 && q < .58) { const a = lugar(e.a), b = lugar(e.b), k = (q - .3) / .28, c = ELC[e.el] || '#FFE9A0';
        { const m = manoDe(e.a), q = cuerpoDe(e.b); for (let i = 5; i >= 0; i--) { const kk = Math.max(0, k - i * .045); g.globalAlpha = (1 - i / 6) * .6; orbe(lerp(m.x, q.x, kk), lerp(m.y, q.y, kk), c, 13 - i * 1.6); } } g.globalAlpha = 1; { const m = manoDe(e.a), q = cuerpoDe(e.b); bola(lerp(m.x, q.x, k), lerp(m.y, q.y, k), c, 22); } }   /* g53 · desde la mano */
      if (e.k === 'choca' && e.t === 'bolas' && q > .3 && q < .52) { const a = lugar(e.a), b = lugar(e.b), k = (q - .3) / .22, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 70;
        { const ma = manoDe(e.a), mb = manoDe(e.b), cx = (ma.x + mb.x) / 2, cy = (ma.y + mb.y) / 2; bola(lerp(ma.x, cx, k), lerp(ma.y, cy, k), ELC[e.el] || '#FFE9A0', 22); bola(lerp(mb.x, cx, k), lerp(mb.y, cy, k), ELC[e.el2] || '#FFE9A0', 22); } }
      const kb = ob('o_kaboom'); if (kb && ((e.k === 'choca' && q > .46 && q < .8) || (e.k === 'choque' && e.t === 'kaboom' && q > .5 && q < .85))) { const a = lugar(e.a), b = lugar(e.b), k = e.k === 'choca' ? (q - .46) / .34 : (q - .5) / .35, z = Math.min(W, 760) * (.08 + .16 * ease(Math.min(1, k * 2.2)));   /* g43 */
        g.save(); g.globalAlpha = .92 * (k < .6 ? 1 : 1 - (k - .6) / .4); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2 - 70); g.rotate(k * .5); g.drawImage(kb, -z, -z, z * 2, z * 2); g.restore(); }
      if (e.k === 'choca' && q > .48 && q < .75) { const a = lugar(e.a), b = lugar(e.b), k = (q - .48) / .27, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 70;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; g.drawImage(glow('#FFE9A0', 60), mx - 160 * (.5 + k), my - 160 * (.5 + k), 320 * (.5 + k), 320 * (.5 + k)); g.strokeStyle = '#FFF6D0'; g.lineWidth = 6 * (1 - k); g.beginPath(); g.arc(mx, my, 30 + 160 * k, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (e.k === 'cielo' && q < .62) { const l = lugar(e.a), k = Math.min(1, q / .5), x = l.x + l.dir * 30 + Math.sin(R.t * 2.2) * 26 * (1 - k), y = lerp(-90, l.y - 80, ease(k)), C = { fruta: '#7DF0A8', escudo: '#9BF0BF', estrella: '#FFE14D', trebol: '#7BE36A' }[e.o], pa = ob('o_paraca');
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.drawImage(glow(C, 44), x - 75, y - 75, 150, 150); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if (pa && k < 1) { g.save(); g.translate(x, y - 58); g.rotate(Math.sin(R.t * 2.2 + 1) * .12); g.drawImage(pa, -48, -50, 96, 96); g.restore(); }   /* g43 · baja colgada de una hoja */
        else if (pa && q < .6) { const k2 = (q - .5) / .1; g.save(); g.globalAlpha = Math.max(0, 1 - k2); g.translate(x + 40 * k2, y - 58 - 90 * k2); g.rotate(.5 * k2); g.drawImage(pa, -48, -50, 96, 96); g.restore(); }
        g.translate(x, y); g.rotate(Math.sin(R.t * 2.2) * .15); const s0 = k >= 1 ? 1 + .15 * Math.sin(Math.min(1, (q - .5) / .12) * Math.PI) : 1; g.scale(s0, s0); dibujaCielo(g, e.o, 30); g.restore(); }
      if (e.k === 'pocion' && q < .7 && ob('o_pocion')) { const l = lugar(e.a), k = q / .7, al = k < .15 ? k / .15 : k > .85 ? (1 - k) / .15 : 1;   /* g43 */
        g.save(); g.globalAlpha = al; g.translate(l.x + l.dir * 52, l.y - 110 - 18 * Math.sin(k * Math.PI)); g.rotate(-l.dir * 1.2 * ease(Math.max(0, (k - .3) / .5))); g.drawImage(ob('o_pocion'), -34, -34, 68, 68); g.restore(); }
      if (e.k === 'apoyo' && q > .25 && q < .62) { const a = lugar(e.a), b = lugar(e.b), k = (q - .25) / .37, C = { escudo: '#8FD4FF', cura: '#7DF0A8', carga: '#FFCB3D', furia: '#FF8A3C', veneno: '#B8F05A', ciega: '#C9B8FF', atrapa: '#E6E6F0' }[e.t] || '#fff', ay = a.y - 20, by = b.y - 60;
        for (let i = 0; i < 7; i++) { const kk = Math.max(0, Math.min(1, k - i * .05)); g.globalAlpha = 1 - i / 8; orbe(lerp(a.x, b.x, kk), lerp(ay, by, kk) - Math.sin(kk * Math.PI) * 70, C, 12 - i); } g.globalAlpha = 1; }
    }
    if (e && (e.k === 'aletazo') && !R.aleV && R.t / R.dur > .25 && R.t / R.dur < .7) {
      const a = lugar(e.a), b = lugar(e.b), k = (R.t / R.dur - .25) / .45, c = ELC[e.el];
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const kk = Math.min(1, k + i * .06), x = lerp(a.x, b.x, kk), y = lerp(a.y - 50, b.y - 50, kk) + (i - 1.5) * 12; g.strokeStyle = c; g.globalAlpha = .75 * (1 - k * .5); g.lineWidth = 4 - i * .6; g.beginPath(); g.arc(x - (b.x > a.x ? 18 : -18), y, 20, b.x > a.x ? -1 : Math.PI - 1, b.x > a.x ? 1 : Math.PI + 1); g.stroke(); }
      if (e.el === 'rayo') { g.strokeStyle = '#FFF6B0'; g.lineWidth = 2; g.beginPath(); let x = a.x, y = a.y - 50; g.moveTo(x, y); for (let i = 1; i <= 6; i++) { x = lerp(a.x, b.x, i / 6 * k); y = lerp(a.y - 50, b.y - 50, i / 6 * k) + rnd(-12, 12); g.lineTo(x, y); } g.stroke(); }
      g.drawImage(glow(c, 32), lerp(a.x, b.x, k) - 40, lerp(a.y, b.y, k) - 90, 80, 80); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (!FX3 && e && e.k === 'hech' && R.t / R.dur > .2 && R.t / R.dur < .62 && e.b) {
      const a = lugar(e.a), b = lugar(e.b), k = (R.t / R.dur - .2) / .42, s = SP[e.sp] || ULT[e.sp] || { c: '#fff' };
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) { const kk = Math.max(0, Math.min(1, k - i * .04)), x = lerp(a.x, b.x, kk), y = lerp(a.y - 60, b.y - 60, kk) - Math.sin(kk * Math.PI) * 60; g.globalAlpha = 1 - i / 9; g.drawImage(glow(s.c, 32), x - 18 + i, y - 18, 36, 36); }
      g.globalAlpha = 1; g.drawImage(core(32), lerp(a.x, b.x, k) - 8, lerp(a.y - 60, b.y - 60, k) - Math.sin(k * Math.PI) * 60 - 8, 16, 16); g.globalCompositeOperation = 'source-over';
    }
    if (!FX3 && e && e.k === 'hech' && R.t / R.dur < .5) { const a = lugar(e.a), s = SP[e.sp] || ULT[e.sp] || { c: '#fff' }; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6 * Math.sin(R.t / R.dur / .5 * Math.PI); g.strokeStyle = s.c; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, a.y + 30, 60, 14, 0, 0, 6.283); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    P.draw(g);
    dibAuras('frente', t);   /* g51 */
    if (R.pBal && R.pBal.length) { const now = performance.now(); for (const b of R.pBal) { const q = Math.min(1, (now - b.t0) / 1000 * R.vel / b.d), tg = cuerpoDe(b.b), x1 = b.esq ? tg.x + (tg.x - b.x0) * .25 : tg.x, y1 = b.esq ? tg.y + 30 : tg.y, x = b.x0 + (x1 - b.x0) * q, y = b.y0 + (y1 - b.y0) * q - Math.sin(q * Math.PI) * 24;
        g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 5; j >= 0; j--) { const qq = Math.max(0, q - j * .04), xx = b.x0 + (x1 - b.x0) * qq, yy = b.y0 + (y1 - b.y0) * qq - Math.sin(qq * Math.PI) * 24; g.globalAlpha = .55 - j * .08; g.drawImage(glow('#D86BFF', 64), xx - 14 + j, yy - 14 + j, 28 - j * 2, 28 - j * 2); }
        g.globalAlpha = 1; g.drawImage(glow('#FFFFFF', 64), x - 7, y - 7, 14, 14); g.restore();
        if (q >= 1 && !b.ok) { b.ok = 1; b.fin = now; if (!b.esq) { chis(x, y, '#D86BFF', 1); P.burst(x, y, '#E8A6FF', 12, 200, .45, 6); } } }
      R.pBal = R.pBal.filter(b => !b.fin || now - b.fin < 60); }   /* g56c · disparos de la planta */
    g.textAlign = 'center';
    for (const n of R.nums) { const k = n.t, dano = /^[−+]\d/.test(n.v), cr = n.big && dano, sz0 = n.ban ? Math.min(30, W / 15) : cr ? 36 : n.big ? 30 : dano ? 25 : 21;
      const pop = k < .12 ? 1 + (1 - k / .12) * (dano ? .7 : .35) : 1 + Math.sin(Math.min(1, (k - .12) / .15) * Math.PI) * .08;   /* g67 · aparece con un golpe (grande → normal) */
      g.save(); g.globalAlpha = 1 - Math.max(0, k - .62) / .38; g.font = '800 ' + Math.round(sz0) + 'px "Bricolage Grotesque",system-ui'; g.lineWidth = n.ban ? 7 : 5; g.lineJoin = 'round';
      const y = Math.max((W < 600 ? 66 : 70) + sz0 * pop, n.y + (n.oy || 0) - ease(Math.min(1, k * 1.4)) * (dano ? 42 : 34)), hw = g.measureText(n.v).width / 2 * pop + 10, x0 = n.x + (n.dx || 0) * Math.min(1, k * 3), nx = hw * 2 < W ? Math.max(hw, Math.min(W - hw, x0)) : W / 2, sh = cr && k < .2 ? (Math.random() - .5) * 6 : 0;
      g.translate(nx + sh, y); g.scale(pop, pop); if (n.ban || cr) { g.shadowColor = n.c; g.shadowBlur = cr ? 22 : 18; }
      g.strokeStyle = 'rgba(10,18,22,.88)'; g.strokeText(n.v, 0, 0); g.shadowBlur = 0;
      if (dano && n.v[0] === '−') { const gr = g.createLinearGradient(0, -sz0 * .7, 0, sz0 * .3); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, n.c === '#fff' || n.c === '#FFFFFF' ? '#FFD9A0' : n.c); g.fillStyle = gr; } else g.fillStyle = n.c;
      g.fillText(n.v, 0, 0); g.restore(); }   /* g47 · el texto no se sale de la pantalla · g67 · números con degradé, los críticos tiemblan y brillan */
    g.globalAlpha = 1; g.restore();
    momentos();   /* g47 */
    /* vidas */
    const A0 = R.res.U.A0, B0 = R.res.U.B0;
    for (const [k, U] of [['A', A0], ['B', B0]]) { const hp = Math.max(0, R.hp[k + '0'] == null ? U.max : R.hp[k + '0']), w = hp / U.max * 100 + '%', el = $('tz' + k + 'h');
      if (el.style.width !== w) { el.style.width = w; $('tz' + k + 'g').style.width = w; el.classList.toggle('baja', hp / U.max < .3); const v = $('tz' + k + 'v'); if (v) v.textContent = Math.ceil(hp) + ' / ' + U.max; } }   /* g112 · la parte que pierde queda roja un momento y «se cae» */
    /* g56c · el escudo se ve en azul, pegado a la vida (si no entra, por encima del final de la barra) */
    for (const [k, U, i] of [['A', A0, 0], ['B', B0, 1]]) { const el = $('tz' + k + 's'); if (!el) continue; const hp = Math.max(0, (R.hp[k + '0'] == null ? U.max : R.hp[k + '0']) / U.max * 100), sh = Math.min(100, ((R.es && R.es[i]) || 0) / U.max * 100), x = hp + sh <= 100 ? hp : 100 - sh;
      el.style.width = sh + '%'; el.style[k === 'A' ? 'left' : 'right'] = x + '%'; el.style.opacity = sh > 0 ? 1 : 0;
      { const hb = el.parentNode, dsO = $('tz' + k + 'ds'), st = dsO && dsO.classList.contains('on') ? 'oro' : sh > 0 ? 'hielo' : hp < 30 ? 'fuego' : 'verde';   /* g131 · marco pintado de la barra según su estado */
        if (hb.dataset.st !== st) hb.dataset.st = st; const pv = hb._hp == null ? hp : hb._hp; hb._hp = hp;
        if (hp > pv + .4 || hp < pv - .4) { const c = hp > pv ? 'cura' : 'golpe'; hb.classList.remove('cura', 'golpe'); void hb.offsetWidth; hb.classList.add(c); clearTimeout(hb._t); hb._t = setTimeout(() => hb.classList.remove(c), 650); } } }
  }
  /* g112 · debajo de la vida: sus hechizos (se apagan al usarlos) y sus atributos; tocando el cartel se ve todo con nombres */
  /* g116 · HUD: sus hechizos con un contador de usos; al pasar el cursor (o tocar) cada uno muestra una ficha con qué hace y si todavía lo tiene. Tocar el nombre muestra sus atributos. Nada se despliega dentro de la barra */
  /* ===== g120 · DESPERTAR en la reproducción: orbe que se llena, estallido al despertar y aura de la clase mientras dura ===== */
  function dspHud(ds) { [['A', 0, 2], ['B', 1, 3]].forEach(([k, i, j]) => { const o = $('tz' + k + 'ds'); if (!o) return; const p = Math.min(100, ds[i] | 0), n = ds[j] | 0;
    o.style.setProperty('--p', p); o.style.setProperty('--q', n ? n / BAL.dspN * 100 : 0); o.style.setProperty('--cp', (1 - Math.min(p, 60) / 60) * 100 + '%'); o.style.setProperty('--cf', (1 - Math.max(p - 50, 0) / 50) * 100 + '%'); o.style.setProperty('--ln', 12 + (1 - p / 100) * 76 + '%'); o.style.setProperty('--lo', p > 2 && p < 100 ? .9 : 0); if (n > 0) o.classList.add('usd');
    o.classList.toggle('mid', p >= 34 && !n); o.classList.toggle('full', p >= 100 && !n && !o.classList.contains('usd')); o.classList.toggle('on', n > 0);
    if (!n && o.classList.contains('usd')) { o.classList.remove('full'); o.classList.add('gast'); } }); }
  function dspBoom(e) { const X = dspK(e.t), c = X ? X.c : '#FFD24A'; R.dsK[e.a] = e.t; R.shake = Math.max(R.shake || 0, 6); R.dsCin = { id: e.a, k: e.t, c, c2: X ? X.c2 : '#140A20', b: 0 }; basCirc(e.a, .55); /* g125 · carga (0–.45 s) → ESTALLIDO → poder */
    try { navigator.vibrate && navigator.vibrate([20, 40, 30]); } catch (x) {}
    try { const p = cuerpoDe(e.a), L = R.dsPl || (R.dsPl = []), tp = DPT[e.t] || [8], now = R.dsPt0 || 0; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r0 = 220 + Math.random() * 160, q = tp[i % tp.length]; L.push({ id: e.a, q, x: p.x + Math.cos(a) * r0, y: p.y + Math.sin(a) * r0, vx: -Math.cos(a) * r0 / .45, vy: -Math.sin(a) * r0 / .45, r: a, vr: 4, s: 26 + Math.random() * 20, t0: now, life: .45 }); } } catch (x) {}
    const T0 = R.t || 0; (R.tl = R.tl || []).push({ at: T0 + .45, fn: () => dspEstalla(e, c) }, { at: T0 + .62, fn: () => (R.anillos = R.anillos || []).push(Object.assign(cuerpoDe(e.a), { c: '#FFFFFF', t: 0, d: .5, r: 260 })) }, { at: T0 + .8, fn: () => (R.anillos = R.anillos || []).push(Object.assign(cuerpoDe(e.a), { c, t: 0, d: .65, r: 380 })) }); R.tl.sort((a, b) => a.at - b.at);
    const o = $('tz' + e.a[0] + 'ds'); if (o) { const b = document.createElement('img'); b.className = 'tzdsb'; b.src = DIMG(e.t).boom; b.alt = ''; o.appendChild(b); setTimeout(() => b.remove(), 1300);
      for (let q = 0; q < 10; q++) { const sp = document.createElement('i'); sp.className = 'tzdsk'; sp.style.setProperty('--a', (q * 36 + Math.random() * 20) + 'deg'); o.appendChild(sp); setTimeout(() => sp.remove(), 900); } }
    if (!R.dsAu) R.dsAu = {}; const I = DIMG(e.t); if (I.au) R.dsAu[e.a] = I.au.map(u => { const im = new Image(); im.src = u; return im; }); }
  function dspEstalla(e, c) { if (!R.dsCin) return; R.dsCin.b = R.t; basSuelo(e.a, 1.5); R.shake = Math.max(R.shake || 0, 30); R.stop = Math.max(R.stop || 0, .22); try { navigator.vibrate && navigator.vibrate([60, 30, 140, 40, 220]); } catch (x) {}
    const p = cuerpoDe(e.a); try { golpeCam(e.a[0] === 'A' ? -14 : 14, -10, .5); } catch (x) {}
    (R.anillos = R.anillos || []).push({ x: p.x, y: p.y, c, t: 0, d: .45, r: 170 });
    try { for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, v = 220 + Math.random() * 620; P.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 160, life: .7 + Math.random() * .8, size: 2 + Math.random() * 5, color: i % 3 ? c : '#FFFFFF', drag: .9 }); } } catch (x) {}
    try { const L = R.dsPl || (R.dsPl = []), tp = DPT[e.t] || [8], now = R.dsPt0 || 0; for (let i = 0; i < 34; i++) { const a = Math.random() * 6.283, v = 260 + Math.random() * 520, q = tp[i % tp.length]; L.push({ id: e.a, q, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: a, vr: (Math.random() - .5) * 8, s: 34 + Math.random() * 44, t0: now, life: .7 + Math.random() * .5 }); } } catch (x) {}
    const rv = e.a[0] === 'A' ? 'B0' : 'A0'; if (R.res.U[rv]) R.anim[rv] = { k: 'hit', t: 0 }; }
  function dspCine(g, t, capa, hh) {   /* g125 · la pantalla se oscurece, columna de luz, estallido gigante del arte y destello */
    const C = R.dsCin; if (!C || !R.e || R.e.k !== 'despierta') { if (C && (!R.e || R.e.k !== 'despierta')) R.dsCin = null; return; }
    const u = R.t, P2 = pieDe(C.id, t), cx = P2.x, cy = P2.y - hh * .5, B = C.b ? u - C.b : -1, fin = Math.max(0, Math.min(1, (2.6 - u) / .6));
    if (capa === 'atras') {
      if (B >= 0) { const k = Math.min(1, B / .25), w = hh * (.55 + .5 * k) * (1 + .08 * Math.sin(t * 30)), al = (B < .2 ? 1 : Math.max(0, 1 - (B - .2) / 1.4)) * .85; g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(cx - w, 0, cx + w, 0); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.35, C.c); lg.addColorStop(.5, '#FFFFFF'); lg.addColorStop(.65, C.c); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = al; g.fillStyle = lg; g.fillRect(cx - w, -H, w * 2, P2.y + H); g.restore(); }
      else { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, u / .45) * .8; dspGl(g, cx, cy, hh * (1.4 - u * 1.4), C.c); g.restore(); } }
    else { { const a = Math.min(1, u / .35) * .8 * fin; g.save(); const gr = g.createRadialGradient(cx, cy, hh * .55, cx, cy, hh * 4.2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.3, C.c2); gr.addColorStop(1, '#000'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); }
      if (B < 0) return; const I = DIMG(C.k), im = C.im || (C.im = Object.assign(new Image(), { src: I.boom })); const q = Math.min(1, B / .9), ez = 1 - Math.pow(1 - q, 3);
      if (im.complete && im.naturalWidth && q < 1) { const w = hh * (1.2 + 2.6 * ez), h = w * im.naturalHeight / im.naturalWidth; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q * q); g.drawImage(im, cx - w / 2, cy - h * .55, w, h); g.restore(); }
      if (B < .35) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - B / .35) * .42; g.fillStyle = B < .06 ? '#FFFFFF' : C.c; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); } } }
  /* ===== g129 · BÁSICOS PINTADOS (GIF de GPT que mandó Pablo, img/basicos/: tira de cuadros por efecto) =====
     chispa (proyectil) · impacto · choque (en el aire) · rebote · dash + polvo (esquiva) · tajo · puno · aletazo · critico · rayos/ganador (choque tipo Harry Potter) · escudo · reflejo */
  const BASM = {"chispa": [190, 200, 6], "impacto": [165, 200, 6], "choque": [145, 200, 6], "rebote": [173, 200, 6], "dash": [200, 184, 6], "polvo": [186, 200, 6], "tajo": [115, 200, 6], "puno": [177, 200, 6], "aletazo": [141, 200, 6], "critico": [140, 200, 6], "rayos": [135, 200, 6], "ganador": [135, 200, 6], "escudo": [136, 200, 6], "reflejo": [140, 200, 5], "chasq": [163, 200, 6], "rayo_cae": [179, 260, 6], "t_fuego": [180, 129, 1], "t_hielo": [180, 135, 1], "t_sombra": [180, 129, 1], "t_viento": [180, 132, 1], "t_luz": [180, 125, 1], "t_rayo": [180, 122, 1], "i_fuego": [180, 118, 1], "i_hielo": [180, 107, 1], "i_viento": [180, 145, 1], "i_rayo": [180, 127, 1], "i_luz": [180, 106, 1], "i_sombra": [180, 123, 1], "i_roca": [180, 126, 1], "circulo": [260, 137, 6], "suelo": [280, 141, 6]}, BASI = {};
  const basIm = n => BASI[n] || (BASI[n] = Object.assign(new Image(), { src: '../img/basicos/' + n + '.webp?v=g131' }));
  const basOk = n => { const im = basIm(n); return im.complete && im.naturalWidth > 0; };
  function bas(n, x, y, o) { o = o || {}; if (!BASM[n] || !R) return; basIm(n); (R.bfx = R.bfx || []).push({ n, x, y, s: o.s || 110, rot: o.rot || 0, fl: !!o.fl, t0: performance.now(), d: o.d || .42, a: o.a == null ? 1 : o.a, glow: !!o.glow, sat: o.sat || 0 }); if (R.bfx.length > 60) R.bfx.shift(); }
  function basDib(g) { const L = R && R.bfx; if (!L || !L.length) return; const now = performance.now(), v = Math.max(1, R.vel || 1);
    for (let i = L.length - 1; i >= 0; i--) { const f = L[i], q = (now - f.t0) / 1000 * v / f.d; if (q >= 1) { L.splice(i, 1); continue; } const M = BASM[f.n], im = BASI[f.n]; if (!im || !im.complete || !im.naturalWidth) continue;
      const fi = Math.min(M[2] - 1, Math.floor(q * M[2])), sc = M[2] === 1 ? .6 + .6 * (1 - (1 - q) * (1 - q)) : 1, h = f.s * sc, w = h * M[0] / M[1];   /* los de un solo cuadro crecen y se apagan */ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f.a * (q > .78 ? (1 - q) / .22 : 1) * (1 - .35 * (R.claro || 0));
      g.translate(f.x, f.y); if (f.rot) g.rotate(f.rot); if (f.fl) g.scale(-1, 1); const al = g.globalAlpha; g.globalCompositeOperation = 'source-over'; if (f.sat) g.filter = 'saturate(' + f.sat + ')'; g.globalAlpha = al * .92; g.drawImage(im, fi * M[0], 0, M[0], M[1], -w / 2, -h / 2, w, h); if (f.glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .4; g.drawImage(im, fi * M[0], 0, M[0], M[1], -w / 2, -h / 2, w, h); } g.restore(); } }   /* g132 · sobrio: color pleno, brillo sumado solo en los momentos grandes */   /* g130 · color pleno encima + brillo sumado: en escenarios claros ya no se lavan a blanco */
  function basCuerpo() {   /* esquiva → estela de dash + polvo del paso · bloqueo → escudo que se quiebra · crítico → estallido rojo y dorado */
    for (const id of ['A0', 'B0']) { const an = R.anim && R.anim[id]; if (!an || an.bz || !R.res.U[id]) continue; an.bz = 1; const q = cuerpoDe(id), pz = pieDe(id, R.tt || 0), dir = lugar(id).dir;
      if (an.k === 'esq') { bas('dash', q.x + dir * -20, q.y + 6, { s: 110, fl: dir > 0, d: .3, sat: .35, a: .6 }); bas('polvo', pz.x, pz.y - 20, { s: 70, d: .45, a: .7 }); }
      else if (an.k === 'bloq') { bas('escudo', q.x + dir * 30, q.y, { s: 100, d: .4, sat: .6, a: .85 }); }
      else if (an.k === 'hit' && an.crit) { bas('critico', q.x, q.y, { s: 130, d: .4, sat: .75, glow: 1 }); basSuelo(id, .6); } } }
  /* ===== g134 · CHOQUE DE PODERES (Pablo: «que choquen y hagan una onda expansiva de viento; los láseres, de otra forma; algo innovador, fresco»)
     viento: tres ondas de presión que se abren, ráfagas que salen disparadas a los costados, polvo que se levanta del piso y las dos luchadoras empujadas hacia atrás (el resorte de g132 las devuelve).
     láser: núcleo blanco que late, se comprime (implosión) y estalla en un abanico de rayos de prisma con onda cromática (rojo, verde y azul apenas corridos). */
  const LASER = /rayo|haz|laser|luz|lanza|cristal|estrella|cometa|meteor|trueno|relamp|prisma|sol/;
  function ondaChoque(e) {
    const a0 = manoDe(e.a), b0 = manoDe(e.b), x = (a0.x + b0.x) / 2, y = (a0.y + b0.y) / 2, c1 = (SP[e.sp] || {}).c || '#FFE9A0', c2 = (SP[e.sp2] || {}).c || '#BFE6FF';
    const tipo = LASER.test(e.sp + ' ' + e.sp2) ? 'laser' : 'viento'; window.__nwOnda = tipo; const piso = H * ((R.escD && R.escD.piso) || .78);
    (R.ondas = R.ondas || []).push({ tipo, x, y, piso, c1, c2, t0: performance.now(), d: tipo === 'laser' ? 1.05 : .9, rs: Array.from({ length: tipo === 'laser' ? 7 : 22 }, (_, i) => ({ a: tipo === 'laser' ? -Math.PI / 2 + (i - 3) * .42 + (Math.random() - .5) * .15 : (i % 2 ? 0 : Math.PI) + (Math.random() - .5) * 1.1, v: .6 + Math.random() * .6, l: .5 + Math.random() * .7 })) });
    R.shake = Math.max(R.shake || 0, tipo === 'laser' ? 12 : 16); R.stop = Math.max(R.stop || 0, .12);
    if (tipo === 'viento') { for (const id of [e.a, e.b]) { const m = R.mv && R.mv[id]; if (m) m.vx += -lugar(id).dir * 1100; }   /* las dos salen empujadas */
      for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) P.add({ x: x + sd * Math.random() * 30, y: piso - Math.random() * 10, vx: sd * (240 + Math.random() * 380), vy: -30 - Math.random() * 90, g: 120, life: .7 + Math.random() * .5, size: 5 + Math.random() * 9, color: '#E6DCC6', a: .55, drag: .93 });
      bas('polvo', x - 70, piso - 22, { s: 90, d: .6, a: .7 }); bas('polvo', x + 70, piso - 22, { s: 90, d: .6, a: .7, fl: 1 }); }
    else for (let i = 0; i < 14; i++) { const an = (Math.random() < .5 ? -1 : 1) * Math.PI / 2 + (Math.random() - .5) * .6; P.add({ x, y, vx: Math.cos(an) * (300 + Math.random() * 400), vy: Math.sin(an) * (300 + Math.random() * 400), g: 200, life: .35 + Math.random() * .3, size: 1.5 + Math.random() * 2, color: Math.random() < .5 ? '#FFFFFF' : c1, drag: .9 }); } }
  function ondaDib(g) { const L = R && R.ondas; if (!L || !L.length) return; const now = performance.now(), v = Math.max(1, R.vel || 1);
    for (let i = L.length - 1; i >= 0; i--) { const o = L[i], q = (now - o.t0) / 1000 * v / o.d; if (q >= 1) { L.splice(i, 1); continue; } const hh = HL(); g.save();
      if (o.tipo === 'viento') {
        g.globalCompositeOperation = 'source-over'; const pr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, hh * (.4 + 1.6 * q)); pr.addColorStop(0, `rgba(255,255,255,${.28 * (1 - q)})`); pr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = pr; g.beginPath(); g.arc(o.x, o.y, hh * (.4 + 1.6 * q), 0, 6.283); g.fill();
        for (let k = 0; k < 3; k++) { const qk = Math.max(0, Math.min(1, (q - k * .09) / .7)); if (qk <= 0 || qk >= 1) continue; const r = hh * (.25 + 2.1 * (1 - Math.pow(1 - qk, 3))); g.globalAlpha = (1 - qk) * (.85 - k * .2); g.strokeStyle = '#FFFFFF'; g.lineWidth = (5 - k) * (1 - qk) + 1; g.beginPath(); g.ellipse(o.x, o.y, r, r * .42, 0, 0, 6.283); g.stroke();
          g.globalAlpha *= .5; g.strokeStyle = k ? o.c2 : o.c1; g.lineWidth = 2; g.beginPath(); g.ellipse(o.x, o.y, r * .96, r * .4, 0, 0, 6.283); g.stroke(); }
        g.lineCap = 'round'; for (const s0 of o.rs) { const d0 = hh * (.2 + 2.4 * q * s0.v), d1 = d0 - hh * .35 * s0.l * (1 - q); g.globalAlpha = (1 - q) * .8; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.2 * (1 - q) + .6; g.beginPath(); g.moveTo(o.x + Math.cos(s0.a) * d1, o.y + Math.sin(s0.a) * d1 * .55); g.quadraticCurveTo(o.x + Math.cos(s0.a + .15) * (d0 + d1) / 2, o.y + Math.sin(s0.a + .15) * (d0 + d1) / 2 * .55, o.x + Math.cos(s0.a) * d0, o.y + Math.sin(s0.a) * d0 * .55); g.stroke(); }
        const gq = Math.min(1, q * 1.6); g.globalAlpha = (1 - q) * .55; g.strokeStyle = 'rgba(240,230,210,1)'; g.lineWidth = 3; g.beginPath(); g.ellipse(o.x, o.piso, hh * (.3 + 2.2 * gq), hh * .12 * (1 + gq), 0, 0, 6.283); g.stroke(); }
      else {
        const imp = q < .28 ? q / .28 : 1, bq = q < .28 ? 0 : (q - .28) / .72, core = q < .28 ? hh * (.32 - .22 * imp) * (1 + .12 * Math.sin(q * 90)) : hh * (.1 + .5 * bq);
        g.globalCompositeOperation = 'lighter';
        if (q < .3) { g.globalAlpha = .9; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.beginPath(); g.arc(o.x, o.y, hh * (1.1 - imp), 0, 6.283); g.stroke(); }   /* implosión */
        const cg = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, Math.max(1, core * 2.2)); cg.addColorStop(0, `rgba(255,255,255,${q < .28 ? 1 : 1 - bq})`); cg.addColorStop(.35, o.c1); cg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = q < .28 ? .95 : (1 - bq) * .8; g.fillStyle = cg; g.beginPath(); g.arc(o.x, o.y, core * 2.2, 0, 6.283); g.fill();
        if (bq > 0) { const RGB = ['#FF4D6D', '#5CFF9A', '#5CA8FF'];   /* onda cromática */
          for (let k = 0; k < 3; k++) { const r = hh * (.2 + 2 * (1 - Math.pow(1 - bq, 2))) + (k - 1) * 4; g.globalAlpha = (1 - bq) * .7; g.strokeStyle = RGB[k]; g.lineWidth = 3 * (1 - bq) + 1; g.beginPath(); g.arc(o.x, o.y, r, 0, 6.283); g.stroke(); }
          g.lineCap = 'round'; const SPEC = ['#FF6A6A', '#FFB45A', '#FFF06A', '#7CFF8A', '#6AD8FF', '#8A8CFF', '#D07CFF'];   /* abanico de prisma */
          o.rs.forEach((s0, k) => { const L0 = hh * (.4 + 2.6 * bq * s0.v); g.globalAlpha = (1 - bq) * .85; g.strokeStyle = SPEC[k % 7]; g.lineWidth = 3.4 * (1 - bq) + .8; g.beginPath(); g.moveTo(o.x + Math.cos(s0.a) * L0 * .25, o.y + Math.sin(s0.a) * L0 * .25); g.lineTo(o.x + Math.cos(s0.a) * L0, o.y + Math.sin(s0.a) * L0); g.stroke(); }); } }
      g.restore(); } }
  function basCirc(id, d) { if (!R.res.U[id]) return; const pz = pieDe(id, R.tt || 0), s = HL() * 1.75 * 137 / 260; bas('circulo', pz.x, pz.y - s * .3, { s, d: Math.max(.35, d) }); }   /* g131 · círculo mágico en el piso mientras carga un ataque fuerte */
  function basSuelo(id, k) { if (!R.res.U[id]) return; const pz = pieDe(id, R.tt || 0), s = HL() * 1.2 * (k || 1); bas('suelo', pz.x, pz.y - s * .36, { s, d: .75 }); }   /* g131 · golpe contra el piso: onda, polvo, piedras y grietas */
  function basBala(g, x, y, ux, uy, z, el) {   /* g132 · TIRO DE AIRE (Pablo: «básicos normales y rápidos, sin tantas luces»): bala de aire compacta con estela suave; el elemento solo tiñe apenas la estela */
    { const c = { fuego: '255,170,120', hielo: '170,220,255', viento: '190,255,210', rayo: '220,190,255' }[el] || '235,240,255', L = 34 * z, ang = Math.atan2(uy, ux); g.save(); g.translate(x, y); g.rotate(ang);
      const gr = g.createLinearGradient(-L, 0, 0, 0); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},.55)`); g.fillStyle = gr; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * .4, -4.2 * z, 0, -3.6 * z); g.lineTo(0, 3.6 * z); g.quadraticCurveTo(-L * .4, 4.2 * z, -L, 0); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(0, 0, 5.6 * z, 3.8 * z, 0, 0, 6.283); g.fill(); g.strokeStyle = `rgba(${c},.8)`; g.lineWidth = 1.3 * z; g.beginPath(); g.ellipse(-1.5 * z, 0, 7.5 * z, 5.2 * z, 0, -1.2, 1.2); g.stroke(); g.restore(); return; }
    if (el && BASM['t_' + el] && basOk('t_' + el)) { const im = BASI['t_' + el], M = BASM['t_' + el], pz = 1 + .08 * Math.sin((R.tt || 0) * 38), h = 46 * z * pz, w = h * M[0] / M[1]; g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux)); g.globalAlpha = .92; g.drawImage(im, -w * .85, -h / 2, w, h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(im, -w * .85, -h / 2, w, h); g.restore(); return; }   /* g130 · tiro con el color de su elemento (hoja de efectos de Pablo) */
    const im = basIm('chispa'), M = BASM.chispa, fi = 3 + (Math.floor((R.tt || 0) * 24) % 3), h = 58 * z, w = h * M[0] / M[1]; g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux)); g.globalAlpha = .9; g.drawImage(im, fi * M[0], 0, M[0], M[1], -w * .78, -h / 2, w, h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(im, fi * M[0], 0, M[0], M[1], -w * .78, -h / 2, w, h); g.restore(); }
  function dspGl(g, x, y, r, c) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  function dspRayoN(x, y, r, c) { const a = Math.random() * 6.283, r1 = r * .15, r2 = r * (.75 + Math.random() * .45); g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 1.3);
    for (let i = 1; i <= 6; i++) { const q = r1 + (r2 - r1) * i / 6, aa = a + (Math.random() - .5) * .35; g.lineTo(x + Math.cos(aa) * q, y + Math.sin(aa) * q * 1.3); }
    g.shadowColor = c; g.shadowBlur = 12; g.strokeStyle = 'rgba(10,0,22,.92)'; g.lineWidth = 4.5; g.stroke(); g.shadowBlur = 0; g.strokeStyle = c; g.globalAlpha = .7; g.lineWidth = 1.2; g.stroke(); g.restore(); }
  function dspPts(g, t) { const L = R.dsPl; if (!L || !L.length) return; if (R.dsPt0 === t) return; const dt = Math.min(.05, Math.max(0, t - (R.dsPt0 || t))); R.dsPt0 = t;
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i], u = (t - p.t0) / p.life; if (u >= 1 || u < 0 || !R.dsK[p.id]) { L.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; const im = dspPt(p.q); if (!im.complete || !im.naturalWidth) continue;
      const k = p.s / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(u * Math.PI) * .9; g.translate(p.x, p.y); g.rotate(p.r); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); } }
  function dspDibuja(g, t, capa, hh) {   /* g122 · aura pintada (sprite) que respira y titila + brasas/chispas/pétalos sueltos; sin líneas de vector */
    for (const id of ['A0', 'B0']) { const k = R.dsK[id]; if (!k || !R.res.U[id] || (R.hp[id] != null && R.hp[id] <= 0)) continue; const X = dspK(k); if (!X) continue; const P2 = pieDe(id, t), cx = P2.x, cy = P2.y - hh * .48, c = X.c;
      const AU = R.dsAu && R.dsAu[id], im = AU && AU[Math.floor(t * (AU.length > 4 ? 8 : 9)) % AU.length], ok = im && im.complete && im.naturalWidth, sd = (id === 'A0' ? 1.3 : 4.1);
      if (capa === 'atras') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + .12 * Math.sin(t * 5 + sd); dspGl(g, cx, cy, hh * .85, c); g.restore();
        if (ok) { const w = hh * 2.05 * (1 + .04 * Math.sin(t * 2.3 + sd)), h = w * im.naturalHeight / im.naturalWidth; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .28 + .1 * Math.sin(t * 3.1 + sd); g.filter = 'blur(6px)'; g.translate(cx, P2.y - h * .45); g.rotate(.06 * Math.sin(t * 1.7 + sd)); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); } }
      else {
        if (ok) { const br = 1 + .045 * Math.sin(t * 4.2 + sd), w = hh * 1.6 * br, h = w * im.naturalHeight / im.naturalWidth; g.save(); g.globalCompositeOperation = 'lighter';
          g.globalAlpha = .62 + .18 * Math.sin(t * 7.3 + sd) * Math.sin(t * 3.1); g.drawImage(im, cx - w / 2, P2.y - h * .92, w, h);
          if (AU.length === 1) { const w2 = w * 1.08; g.globalAlpha = .18 + .14 * Math.sin(t * 5.6 + sd + 1.5); g.translate(cx, P2.y - h * .46); g.scale(-1, 1); g.drawImage(im, -w2 / 2, -h * .54, w2, h * 1.08); }
          g.restore(); }
        const L = R.dsPl || (R.dsPl = []), tp = DPT[k] || [8], up = { titan: 1, rompe: 1, manada: 1, bendicion: 1, vida: 1 }[k];
        if (L.length < 40 && Math.random() < .3) { const q = tp[Math.floor(Math.random() * tp.length)], a = Math.random() * 6.283, r0 = hh * (.3 + Math.random() * .35);
          L.push({ id, q, x: cx + Math.cos(a) * r0, y: up ? P2.y - Math.random() * hh * .3 : cy + Math.sin(a) * r0 * 1.15, vx: (Math.random() - .5) * 40, vy: up ? -70 - Math.random() * 90 : -20 - Math.random() * 30, r: Math.random() * 6.283, vr: (Math.random() - .5) * 3, s: hh * (q < 3 ? .32 : q === 9 ? .26 : .18) * (.7 + Math.random() * .6), t0: t, life: .7 + Math.random() * .6 }); }
        dspPts(g, t);
      } } }
  const USOS = U => (BAL.hUsos | 0) + (U && U.main && U.tv && U.tv.fuente ? 1 : 0) || 1;
  function hudPelea(res) {
    for (const k of ['A', 'B']) { const U = res.U[k + '0'], box = $('tz' + k + 'sp'), x = $('tz' + k + 'x'); if (!U || !box) continue; const um = USOS(U);
      box.innerHTML = (U.sp || []).filter(id => SP[id]).map(id => `<span class="tzspi" data-sp="${id}" data-u="${um}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(SP[id].n)}" style="--rc:${RCOL[SP[id].q] || '#A3AEB2'}">${ico(id, SP[id].c)}<em class="tzu">${um}</em></span>`).join('');
      x.innerHTML = ''; const pan = box.parentNode; pan.classList.remove('ab'); pan.onclick = null; pan.removeAttribute('title');
      { const X = U.dsK ? dspK(U.dsK) : null; if (X) { box.insertAdjacentHTML('afterbegin', dspIco(U.dsK, '', 0).replace('<span class="tzds ', `<span id="tz${k}ds" tabindex="0" role="button" aria-label="Despertar: ${esc(X.n)}" class="tzds `));
        { const I = DIMG(U.dsK); [I.boom, ...(I.au || [])].forEach(u => { const im = new Image(); im.src = u; }); (DPT[U.dsK] || []).forEach(dspPt); Object.keys(BASM).forEach(basIm);  }
        const o = $('tz' + k + 'ds'), tip = () => `<div class="tt-h" style="--rc:${X.c}"><img class="tt-ic tt-ds" src="${DIMG(U.dsK).em}" alt=""><span><b>${esc(X.n)}</b><small>Despertar · ${esc(CAMP.rol(U.ty))}</small></span></div><p>${esc(X.d)}</p><div class="tt-f"><span class="tt-cd">⚡ Se carga al pegar y al recibir golpes</span><span class="tt-u si">1 vez · 7 turnos</span></div>`;
        o.onpointerenter = ev => { if (ev.pointerType === 'mouse') tipAt(o, tip()); }; o.onpointerleave = ev => { if (ev.pointerType === 'mouse') tipOff(); }; o.onclick = ev => { ev.stopPropagation(); tipAt(o, tip()); }; } }
      const v0 = $('tz' + k + 'v'); if (v0) v0.textContent = U.max + ' / ' + U.max;
      const nm = $('tz' + k + 'n'); if (nm) { nm.classList.add('tznm'); nm.tabIndex = 0; nm.onclick = ev => { ev.stopPropagation(); tipAt(nm, tipStats(U)); }; nm.onpointerenter = ev => { if (ev.pointerType === 'mouse') tipAt(nm, tipStats(U)); }; nm.onpointerleave = ev => { if (ev.pointerType === 'mouse') tipOff(); }; }
      box.onpointerover = ev => { const i = ev.target.closest('.tzspi'); if (i && ev.pointerType === 'mouse') tipAt(i, tipSp(i, U)); };
      box.onpointerout = ev => { if (ev.pointerType === 'mouse' && !box.contains(ev.relatedTarget)) tipOff(); };
      box.onclick = ev => { const i = ev.target.closest('.tzspi'); if (!i) return; ev.stopPropagation(); if (TIP.el === i && $('tzTip').classList.contains('on')) tipOff(); else tipAt(i, tipSp(i, U)); };
      box.onfocusin = ev => { const i = ev.target.closest('.tzspi'); if (i) tipAt(i, tipSp(i, U)); }; box.onfocusout = () => tipOff(); }
  }
  const TIP = { el: null, t: 0 };
  function tipEl() { let t = $('tzTip'); if (!t) { t = document.createElement('div'); t.id = 'tzTip'; t.className = 'tztip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t); document.addEventListener('pointerdown', ev => { if (!ev.target.closest('.tzspi,.tznm,#tzTip')) tipOff(); }, true); } return t; }
  function tipSp(i, U) { const id = i.dataset.sp, s = SP[id], q = s.q, left = +i.dataset.u, um = USOS(U), rama = window.NW_RAMAS && NW_RAMAS.esDe && NW_RAMAS.esDe(id, U.ty);
    return `<div class="tt-h" style="--rc:${RCOL[q]}"><span class="tt-ic">${ico(id, s.c)}</span><span><b>${esc(s.n)}</b><small>${esc(RNOM[q] || '')}${rama ? ' · ★ de su rama, +10 %' : ''}</small></span></div><p>${esc(s.d || '')}</p>
      <div class="tt-f"><span class="tt-cd">⏱ Sale al azar · se enfría unos turnos · hasta ${um} por pelea</span><span class="tt-u ${left ? 'si' : 'no'}">${left ? (left === um ? 'Listo' : 'Le quedan ' + left) : 'Ya lo usó'}</span></div>`; }
  function tipStats(U) { const ty = U.ty && TIPOS[U.ty]; return `<div class="tt-h"><span><b>${esc(U.n)}</b><small>${ty ? esc(CAMP.nombre(U.ty)) + ' · ' + esc(CAMP.rol(U.ty)) : 'Luchador'}</small></span></div>
      <div class="tt-st">${[['fu', 'Fuerza', '#FF7A5A', 'pega más fuerte'], ['ag', 'Agilidad', '#5AA8FF', 'esquiva y bloquea'], ['ra', 'Rapidez', '#FFC24A', 'ataca más seguido'], ['vi', 'Vida', '#6FD65A', 'aguanta más']].map(([a, n, c, d]) => `<span style="--ac:${c}"><b>${U[a] | 0}</b><em>${n}</em><small>${d}</small></span>`).join('')}</div>`; }
  function tipAt(el, html) { const t = tipEl(); TIP.el = el; clearTimeout(TIP.t); t.innerHTML = html; t.classList.add('on'); const r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    let x = r.left + r.width / 2 - w / 2, y = r.bottom + 8; x = Math.max(8, Math.min(innerWidth - w - 8, x)); if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 8);
    t.style.left = x + 'px'; t.style.top = y + 'px'; if (!matchMedia('(hover:hover)').matches) TIP.t = setTimeout(tipOff, 4500); }
  function tipOff() { const t = $('tzTip'); if (t) t.classList.remove('on'); TIP.el = null; }
  function usado(id, sp) { const k = String(id)[0], el = $('tz' + k + 'sp'); if (!el || String(id).slice(1) !== '0') return; const i = el.querySelector(`[data-sp="${sp}"]:not(.us)`); if (!i) return;
    const u = Math.max(0, (+i.dataset.u || 1) - 1); i.dataset.u = u; const e = i.querySelector('.tzu'); if (e) e.textContent = u; i.classList.add('fl', 'cd'); setTimeout(() => i.classList.remove('fl'), 700); setTimeout(() => i.classList.remove('cd'), 1200); if (!u) i.classList.add('us');
    if (TIP.el === i) tipAt(i, tipSp(i, R.res.U[k + '0'])); }
  function loop(now) {
    if (!on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; R.tt += dt;
    if (!R.fin) paso(dt); else { P.step(dt, 0); for (const id in R.anim) delete R.anim[id]; }
    rigStep(dt * (R.fin ? 1 : R.vel));
    draw(R.tt);
  }
  $('tzVel').onclick = () => { if (!R) return; R.vel = R.vel >= 4 ? 1 : R.vel + 1; $('tzVel').textContent = '×' + R.vel; };
  $('tzSkip').onclick = () => { if (!R || R.fin) return; const L = R.res.ev; R.i = L.length - 2; R.e = null; R.hp = Object.assign({}, L[L.length - 1].hp); R.es = L[L.length - 1].es; R.bf = L[L.length - 1].bf; R.dsK = {}; R.dsAu = {}; if (L[L.length - 1].ds) dspHud([0, 0, 0, 0].map((v, q) => q < 2 ? Math.min(99, L[L.length - 1].ds[q]) : 0)); R.frenOn = false; R.w = L[L.length - 1].w; siguiente(); };
  $('tzSal').onclick = () => salir();
  /* ── g47 · Momentos de la pelea ── */
  const LADO = id => id && id[0];
  function momentoEv(e) {
    const L = R.res.ev, sig = L[R.i + 1];
    R.kof = !!(sig && sig.k === 'fin' && e.k !== 'fin');
    if (e.k === 'fin' && e.gana === 'E') { R.koT = R.tt; R.koTx = (e.hp && e.hp.A0 <= 0 && e.hp.B0 <= 0) ? '¡Doble K.O.!' : '¡Empate!'; R.koC = '#FFE9A0'; R.shake = Math.max(R.shake, 18); vib([30, 40, 30, 40, 80]); return; }   /* g57c */
    if (e.k === 'fin') { const per = e.gana === 'A' ? 'B0' : 'A0'; R.koT = R.tt; R.koTx = (e.hp && e.hp[per] <= 0) ? '¡K.O.!' : '¡Por puntos!'; R.koC = e.gana === 'A' ? '#FFCB3D' : '#FF85B4'; R.shake = Math.max(R.shake, 14); vib([30, 40, 80]); return; }
    /* locutor: frases cortas en los momentos que importan, sin saturar */
    const ant = L[R.i - 1], U = R.res.U; if (!ant || !e.hp || !ant.hp) return;
    const pc = (hp, id) => Math.max(0, hp[id] == null ? 1 : hp[id] / U[id].max);
    const a0 = pc(ant.hp, 'A0'), b0 = pc(ant.hp, 'B0'), a1 = pc(e.hp, 'A0'), b1 = pc(e.hp, 'B0');
    R.locN = (R.locN || 0) + 1; R.locU = R.locU || {};
    const di = (R.locN - (R.locL || -9)) >= 4, dec = (k, v, c) => { if (!di && k !== 'remonta') return; if (R.locU[k] && k !== 'racha') return; R.locU[k] = 1; R.locL = R.locN; R.loc = { v, c, t0: R.tt }; };
    const nom = id => U[id] ? U[id].n : '';
    /* racha: el mismo lado pega 3 eventos seguidos */
    const pego = (a, b) => (LADO(e.a) === 'A' ? b1 < b - .001 : LADO(e.a) === 'B' ? a1 < a - .001 : false);
    if (e.a && pego(a0, b0)) { R.rachaL === LADO(e.a) ? R.rachaN++ : (R.rachaL = LADO(e.a), R.rachaN = 1); } else if (e.a) R.rachaN = 0;
    const dano = Math.max(b0 - b1, a0 - a1);
    if (a0 + .001 < b0 - .25 && a1 > b1) dec('remonta', '¡REMONTADA de ' + nom('A0') + '!', '#FFCB3D');
    else if (b0 + .001 < a0 - .25 && b1 > a1) dec('remonta', '¡REMONTADA de ' + nom('B0') + '!', '#FF85B4');
    else if (a1 < .25 && b1 < .25 && a1 > 0 && b1 > 0) dec('limite', '¡LAS DOS AL LÍMITE!', '#FF9A3B');
    else if (dano >= .2) dec('brutal', '¡GOLPAZO!', '#FFE14D');
    else if (R.rachaN === 3) dec('racha', '¡' + nom(R.rachaL + '0') + ' está imparable!', R.rachaL === 'A' ? '#FFCB3D' : '#FF85B4');
    else if (R.i > 2 && !R.locU.primera && (a1 < 1 || b1 < 1)) { R.locU.primera = 1; }
  }
  function momentos() {
    const tt = R.tt, ease2 = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    /* barras de cine en el golpe final */
    const cine = R.kof || (R.koT != null && tt - R.koT < 1.9);
    R.cineK = (R.cineK || 0) + ((cine ? 1 : 0) - (R.cineK || 0)) * .14;
    if (R.cineK > .01) { const bh = H * .075 * R.cineK; g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh);
      if (R.kof) { const vg = g.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + .45 * R.cineK + ')'); g.fillStyle = vg; g.fillRect(0, 0, W, H); } }
    /* destello y sello de K.O. */
    if (R.koT != null) { const k = tt - R.koT;
      if (k < .4) { g.globalAlpha = (1 - k / .4) * .8; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (k < 2.3) { const s = k < .22 ? 2.4 - 1.4 * ease2(k / .22) : 1 + Math.sin(Math.min(1, (k - .22) / .35) * Math.PI) * .07, a = k > 1.8 ? Math.max(0, 1 - (k - 1.8) / .5) : 1, fs = Math.min(R.koTx.length > 7 ? 54 : 86, W / (R.koTx.length > 7 ? 7.5 : 4.4));
        g.save(); g.globalAlpha = a; g.translate(W / 2, H * .4); g.rotate(-.07); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 ' + fs + 'px "Bricolage Grotesque",system-ui';
        g.lineJoin = 'round'; g.lineWidth = fs * .2; g.strokeStyle = 'rgba(20,10,4,.9)'; g.strokeText(R.koTx, 0, 0);
        const gr = g.createLinearGradient(0, -fs * .5, 0, fs * .5); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.45, R.koC); gr.addColorStop(1, '#B4541C'); g.fillStyle = gr; g.shadowColor = R.koC; g.shadowBlur = 30; g.fillText(R.koTx, 0, 0); g.restore(); g.textBaseline = 'alphabetic'; } }
    /* locutor: una cinta que entra de costado */
    if (R.loc) { const k = tt - R.loc.t0; if (k > 1.9) R.loc = null; else {
      const fs = Math.min(22, W / 17); g.save(); g.font = '900 ' + fs + 'px "Bricolage Grotesque",system-ui'; const tw = g.measureText(R.loc.v).width + fs * 2, x = W / 2 + (1 - ease2(k / .2)) * -W * .8 + (k > 1.6 ? (k - 1.6) / .3 * W * .8 : 0), y = H * .25;
      g.globalAlpha = k > 1.6 ? 1 - (k - 1.6) / .3 : 1; g.translate(x, y); g.rotate(-.03);
      g.fillStyle = 'rgba(14,10,6,.82)'; g.beginPath(); g.moveTo(-tw / 2 - 12, -fs * .95); g.lineTo(tw / 2 + 4, -fs * .95); g.lineTo(tw / 2 + 16, fs * .95); g.lineTo(-tw / 2, fs * .95); g.closePath(); g.fill();
      g.fillStyle = R.loc.c; g.fillRect(-tw / 2 - 6, -fs * .95, 5, fs * 1.9);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = R.loc.c; g.shadowColor = R.loc.c; g.shadowBlur = 12; g.fillText(R.loc.v, 2, 1); g.restore(); g.textBaseline = 'alphabetic'; } }
  }
  function resumen() {
    const L = R.res.ev, U = R.res.U, S = { A: { d: 0, top: 0, topN: '', hech: 0, combo: 0, esq: 0, crit: 0 }, B: { d: 0, top: 0, topN: '', hech: 0, combo: 0, esq: 0, crit: 0 } };
    let jug = { d: 0, x: '' };
    for (let i = 1; i < L.length; i++) { const e = L[i], p = L[i - 1].hp || {}, h = e.hp || {};
      const baja = sd => { let t = 0; for (const id in U) if (LADO(id) === sd && p[id] != null && h[id] != null && h[id] < p[id]) t += p[id] - h[id]; return t; };
      const la = LADO(e.a);
      if (la === 'A' || la === 'B') { const o = la === 'A' ? 'B' : 'A', d = Math.round(baja(o)); S[la].d += d;
        const nm = e.k === 'hech' ? ((SP[e.sp] || {}).n || 'Hechizo') : e.k === 'ult' ? ((ULT[e.sp] || SP[e.sp] || {}).n || 'Definitivo') : e.k === 'combo' ? 'Combo de ' + e.hits.length : e.k === 'aletazo' ? 'Aletazo' : U[e.a] && !U[e.a].main ? 'Mascota' : 'Golpe';
        if (d > S[la].top) { S[la].top = d; S[la].topN = nm; }
        if (d > jug.d) jug = { d, x: (U[e.a] ? U[e.a].n : '') + ' · ' + nm };
        if (e.k === 'hech' || e.k === 'ult') S[la].hech++; if (e.k === 'combo') S[la].combo++; if (e.crit) S[la].crit++; }
      const lb = LADO(e.b); if ((lb === 'A' || lb === 'B') && (e.esq || e.clon)) S[lb].esq++;
      if (e.fal) for (const f of e.fal) if (f && (lb === 'A' || lb === 'B')) S[lb].esq++; }
    return { S, jug };
  }
  function pintarResumen() {
    const el = $('tzRes'); if (!el) return; let r; try { r = resumen(); } catch (er) { el.innerHTML = ''; return; }
    const { S, jug } = r, U = R.res.U, f = (t, a, b) => `<span>${t}</span><span class="n">${a}</span><span class="n">${b}</span>`;
    el.innerHTML = `<span class="h">Resumen</span><b style="color:#FFCB3D;text-align:right">${esc(U.A0.n)}</b><b style="color:#FF85B4;text-align:right">${esc(U.B0.n)}</b>`
      + f('Daño total', R.res.dmg ? R.res.dmg[0] : S.A.d, R.res.dmg ? R.res.dmg[1] : S.B.d) +   /* g57c · el mismo número que decide la Copa */ f('Hechizos', S.A.hech, S.B.hech) + f('Combos', S.A.combo, S.B.combo) + f('Esquivas', S.A.esq, S.B.esq) + f('Críticos', S.A.crit, S.B.crit)
      + (jug.d ? `<span class="jug">✦ Jugada de la pelea: <b style="color:#FFE38A">${esc(jug.x)}</b> · ${jug.d} de daño</span>` : '');
  }
  function pintarHojas(h, st) {
    const el = $('tzHoj'); if (!el) return; if (!h) { el.innerHTML = ''; return; }
    const L = h.liga, chips = [];
    if (h.base > 0) chips.push(`<span class="chip">+${h.base} victoria</span>`); if (h.racha) chips.push(`<span class="chip r">+${h.racha} racha de ${h.rachaN}</span>`);
    if (h.base < 0) chips.push(`<span class="chip r">−${-h.base} derrota</span>`); if (!h.base && !h.racha) chips.push(`<span class="chip">En esta liga las derrotas no restan</span>`);
    el.innerHTML = `<div class="n${h.d > 0 ? '' : h.d < 0 ? ' m' : ' z'}">${h.d > 0 ? '+' + h.d : h.d < 0 ? '−' + -h.d : '±0'} hojas</div><div class="chips" style="justify-content:center">${chips.join('')}</div>`
      + (h.sube ? `<div class="tzasc" style="--lc:${L.c}"><span class="tg">${h.sube === 'liga' ? '¡SUBISTE DE LIGA!' : '¡SUBISTE DE DIVISIÓN!'}</span><img src="${LGI(L.i)}" alt=""><b>${ligaTxt(L)}</b><small>${L.i === 9 ? '¡Estás entre las leyendas del Tocón!' : L.en + ' de 300 · faltan ' + L.falta + ' para ' + (L.div > 1 ? L.n + ' ' + ['', '', 'I', 'II'][L.div] : L.sig)}</small></div>` : `<small style="color:var(--ink2)">${ligaTxt(L)} · ${L.en} de 300 hojas</small>`);
    if (h.sube) { vib([30, 50, 30, 50, 90]); for (let i = 0; i < 60; i++) P.add({ x: W / 2 + rnd(-30, 30), y: H * .45, vx: rnd(-280, 280), vy: rnd(-420, -120), g: 520, life: rnd(1, 1.8), size: rnd(4, 7), color: [L.c, '#FFE38A', '#FFFFFF'][i % 3], drag: .6 }); }
  }
  /* ===== g114 · DESAFÍO POR LINK: «combate con quien quieras pasándole el link de tu luchador» ===== */
  const b64e = x => btoa(unescape(encodeURIComponent(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = x => { try { return decodeURIComponent(escape(atob(String(x).replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) { return ''; } };
  var RETO = null, RETOV = false, SOCT = 'mias';
  try { const P0 = parent.location, q = new URLSearchParams(P0.search), z = q.get('reto') || sessionStorage.getItem('nw:reto');
    if (z) { const p = b64d(z).split('~'); if (p.length >= 3 && p[2]) RETO = { uid: p[0] || '', ln: p[1] || '', tz: p[2], th: +p[3] || 0 }; sessionStorage.setItem('nw:reto', z);
      if (q.has('reto')) { q.delete('reto'); parent.history.replaceState(null, '', P0.pathname + (q.toString() ? '?' + q.toString().replace(/=(&|$)/g, '$1') : '') + P0.hash); } } } catch (e) {}
  async function miLink() { const m = await TZ('miReto').catch(() => null); if (!m || !m.tz) return ''; let base = ''; try { base = parent.location.origin + parent.location.pathname; } catch (e) { base = 'https://mi-luciernaga.github.io/'; } return base + '?arenas&reto=' + b64e([m.uid, m.ln || nombreYo(), m.tz, m.th | 0].join('~')); }
  async function copiar(txt) { try { await (parent.navigator.clipboard || navigator.clipboard).writeText(txt); return true; } catch (e) {}
    try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; } }
  /* ===== g120 · DESPERTAR: eliges 1 de 2 antes de pelear; se carga pegando y recibiendo golpes; 1 vez por pelea ===== */
  const dspOrb = (X, p) => dspIco(X.k, 'dsx full', 100);
  function dspCard(t) { if (!t.ty || !DESP[t.ty]) return ''; const v = t.dsp === 'b' ? 1 : 0;
    return `<div class="pap ds-c" id="dsCard"><div class="an-h"><b>Despertar</b><small>1 vez por pelea</small></div>
      <p class="ds-in">Se carga cuando pegas y cuando te pegan. Al llenarse, tu luchador despierta su poder durante 7 de sus turnos. Elige cuál llevar según el rival.</p>
      <div class="ds-op">${DESP[t.ty].map((X, i) => `<button type="button" class="ds-b${i === v ? ' on' : ''}" data-v="${i ? 'b' : 'a'}" aria-pressed="${i === v}" style="--dc:${X.c};--dc2:${X.c2}">${dspOrb(X, 100)}<span><b>${esc(X.n)}</b><small>${esc(X.d)}</small></span>${i === v ? '<em>Elegido</em>' : ''}</button>`).join('')}</div></div>`; }
  function dspPinta(t) { const C = $('dsCard'); if (!C) return; C.querySelectorAll('.ds-b').forEach(b => b.onclick = async () => { if (b.classList.contains('on')) return; const v = b.dataset.v; t.dsp = v; C.outerHTML = dspCard(t); dspPinta(t); try { const r = await TZ('elegirDsp', v); if (r && r.ok && r.estado) T = r.estado; } catch (e) {} const X = dspDe(t.ty, v); toast('Despertar: ' + X.n); }); }
  function socCard() {
    return `<div class="pap so-lk"><div class="so-hd"><img src="${UI('espadas')}" alt=""><span><b>Desafía a quien quieras</b><small>Combate con quien quieras pasándole el link de tu luchador. Lo abre, acepta el desafío y pelean.</small></span></div>
      <div class="so-bt"><button type="button" id="soCom">${uii('regalo', 20)} Compartir mi luchador</button><button type="button" id="soCop" class="alt">Copiar link</button></div><input class="so-in" id="soIn" readonly hidden aria-label="Link de tu luchador"></div>
      <p class="so-nota">Las peleas por tu link y las de quienes te desafían aparecen en <b>Pelear › Historial de peleas</b>, con su repetición.</p>`;
  }
  const hace = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'recién' : m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' d'; };
  async function socPinta() {
    const c = $('soCom'), k = $('soCop'), I = $('soIn'); if (!c) return;
    c.onclick = async () => { const u = await miLink(); if (!u) return toast('Elige tu luchador primero'); const tx = '¡Te desafío en Mi Luciérnaga! Pelea contra mi luchador:'; try { const N = parent.navigator.share ? parent.navigator : navigator; if (N.share) { await N.share({ title: 'Mi Luciérnaga · Arenas', text: tx, url: u }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const ok = await copiar(u); I.value = u; I.hidden = false; toast(ok ? '¡Link copiado! Pégalo en un chat' : 'Copia el link de abajo'); if (!ok) I.select(); };
    k.onclick = async () => { const u = await miLink(); if (!u) return; const ok = await copiar(u); I.value = u; I.hidden = false; vib(10); toast(ok ? '¡Link copiado! Pégalo en un chat' : 'Copia el link de abajo'); if (!ok) { I.focus(); I.select(); } };
  }
  const chipR = g => g === 1 ? '<span class="so-r g">Ganaste</span>' : g === 2 ? '<span class="so-r e">Empate</span>' : g === 0 ? '<span class="so-r p">Perdiste</span>' : '<span class="so-r">—</span>';
  /* g118 · UN solo historial (pedido de Pablo: «veo 2 historiales y confunde»): en Pelear, con pestañas Todas · Liga · Copa y jefe · Desafíos. Cada pelea dice de qué tipo fue y, si se guardó, se puede ver otra vez */
  var HIT = 'todas';
  const HTY = { liga: ['Liga', '#7BD65A'], copa: ['Copa', '#FFD24A'], jefe: ['Jefe', '#C58BFF'], reto: ['Desafío por link', '#FF85B4'], ellos: ['Te desafió', '#FF85B4'] };
  async function histPinta() {
    const B = $('hiL'); if (!B) return; const t = T || {};
    document.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => { HIT = b.dataset.hi; document.querySelectorAll('[data-hi]').forEach(x => x.classList.toggle('on', x === b)); vib(6); histPinta(); });
    const M = REPS().map((o, i) => ({ t: o.t, ln: o.riv ? o.riv.ln : '', g: o.g, ty: o.copa ? 'copa' : o.jefe ? 'jefe' : o.riv && o.riv.tipo === 'reto' ? 'reto' : 'liga', rep: i }));
    const viejo = M.length ? Math.min(...M.map(x => x.t)) : Infinity;
    (t.hist || []).forEach(h => { if (h.t && h.t < viejo - 5e3) M.push({ t: h.t, ln: h.ln, g: h.g, ty: h.c ? 'copa' : 'liga' }); });
    let E = []; if (HIT === 'todas' || HIT === 'reto') { const r = await TZ('desafiaron').catch(() => null); if (r && r.ok) E = r.l.map((x, i) => ({ t: x.t, ln: x.ln, g: x.emp ? 2 : x.gano ? 0 : 1, ty: 'ellos', dv: x.sd != null && x.za && x.zb ? i : -1, x })); }
    let L = M.concat(E).sort((a, b) => b.t - a.t); if (HIT === 'liga') L = L.filter(x => x.ty === 'liga'); else if (HIT === 'copa') L = L.filter(x => x.ty === 'copa' || x.ty === 'jefe'); else if (HIT === 'reto') L = L.filter(x => x.ty === 'reto' || x.ty === 'ellos');
    L = L.slice(0, 8);
    if (!L.length) { B.innerHTML = `<p class="an-v">${HIT === 'reto' ? 'Todavía no hay desafíos. Comparte el link de tu luchador (en Luchador) y aquí verás cada pelea.' : 'Todavía no hay peleas aquí. ¡Tu primera victoria te espera!'}</p>`; return; }
    B.innerHTML = L.map((x, k) => { const T2 = HTY[x.ty], txt = x.ty === 'ellos' ? (x.g === 1 ? `<b>${esc(x.ln)}</b> te desafió y ganaste` : x.g === 2 ? `<b>${esc(x.ln)}</b> te desafió: empate` : `<b>${esc(x.ln)}</b> te desafió y te ganó`) : (x.g === 2 ? `Empataste con <b>${esc(x.ln)}</b>` : x.g ? `Le ganaste a <b>${esc(x.ln)}</b>` : `Perdiste contra <b>${esc(x.ln)}</b>`);
      const ok = x.rep != null || x.dv >= 0;
      return `<div class="hi-it ${x.g === 2 ? 'e' : x.g ? 'g' : 'p'}"><i class="hi-r">${x.g === 2 ? '=' : x.g ? '✓' : '✕'}</i><span class="hi-x"><span>${txt}</span><small><em style="--tc:${T2[1]}">${T2[0]}</em>${hace(x.t)}</small></span>${ok ? `<button type="button" data-hk="${k}" aria-label="Ver la repetición">▶ Ver</button>` : ''}</div>`; }).join('');
    B.querySelectorAll('[data-hk]').forEach(b => b.onclick = async () => { const x = L[+b.dataset.hk]; if (x.rep != null) return repetir(REPS()[x.rep]);
      const y = x.x, ya = await TZ('leer', y.za).catch(() => null), me = await TZ('miReto').catch(() => ({})), yo = await TZ('rivalDe', { uid: me.uid, ln: nombreYo(), tz: y.zb }).catch(() => null);
      if (!ya || !yo) return toast('No se puede ver esta repetición');
      repetir({ def: 1, t: y.t, sd: y.sd, yo: { ln: y.ln, av: '', b: [], hs: (ya.h || []).filter(id => SP[id]), f: ya, u: 'cometa' }, riv: yo, n: null }); });
  }
  async function socLista() {
    const B = $('soRL'); if (!B) return;
    if (SOCT === 'mias') { const L = REPS();
      B.innerHTML = L.length ? L.map((o, i) => { const ty = o.riv && o.riv.f && o.riv.f.ty, H = o.riv && !o.riv.jefe ? null : null; return `<div class="so-it">${chipR(o.g)}<span class="so-x"><b>${esc(o.riv ? o.riv.ln : '')}</b><small>${o.copa ? 'Copa del día · ' : o.jefe ? 'Jefe del día · ' : o.riv && o.riv.tipo === 'reto' ? 'Desafío por link · ' : ''}${hace(o.t)}${ty && TIPOS[ty] ? ' · ' + esc(CAMP.nombre(ty)) : ''}</small></span><button type="button" data-rp="${i}" aria-label="Ver la repetición">▶ Ver</button></div>`; }).join('') : '<p class="so-v">Todavía no peleaste. Tus 5 últimas peleas aparecerán aquí.</p>';
      B.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => repetir(REPS()[+b.dataset.rp])); return; }
    B.innerHTML = '<p class="so-v">Buscando…</p>'; const r = await TZ('desafiaron').catch(() => null);
    if (!r || !r.ok) { B.innerHTML = '<p class="so-v">Para ver quién te desafió necesitas tu cuenta y estar en la liga de las Arenas.</p>'; return; }
    if (!r.l.length) { B.innerHTML = '<p class="so-v">Nadie te desafió todavía. ¡Comparte tu link!</p>'; return; }
    B.innerHTML = r.l.slice(0, 5).map((x, i) => `<div class="so-it">${chipR(x.emp ? 2 : x.gano ? 0 : 1)}<span class="so-x"><b>${esc(x.ln)} te desafió</b><small>${x.k === 'entreno' ? 'Por tu link · ' : ''}${hace(x.t)}</small></span>${x.sd != null && x.za && x.zb ? `<button type="button" data-dv="${i}">▶ Ver</button>` : '<small class="so-nv">sin repetición</small>'}</div>`).join('');
    B.querySelectorAll('[data-dv]').forEach(b => b.onclick = async () => { const x = r.l[+b.dataset.dv], ya = await TZ('leer', x.za).catch(() => null), me = await TZ('miReto').catch(() => ({})), yo = await TZ('rivalDe', { uid: me.uid, ln: nombreYo(), tz: x.zb }).catch(() => null);
      if (!ya || !yo) return toast('No se puede ver esta repetición');
      repetir({ def: 1, t: x.t, sd: x.sd, yo: { ln: x.ln, av: '', b: [], hs: (ya.h || []).filter(id => SP[id]), f: ya, u: 'cometa' }, riv: yo, n: null }); });
  }
  /* cuando alguien abre tu link: cartel VS con los dos luchadores, el historial entre ustedes y «Aceptar el desafío» */
  async function retoUI() {
    if (!RETO || RETOV) return; if (!T || !T.ty) return; RETOV = true; const z = await TZ('retoRival', RETO).catch(() => null); try { sessionStorage.removeItem('nw:reto'); } catch (e) {}
    const o = ovCof(); o.className = 'tzcof so-rt';
    if (!z || !z.ok) { o.innerHTML = `<div class="so-rc"><h2>Link de desafío</h2><p>Este link no funciona o está incompleto. Pídele a quien te lo pasó que lo copie otra vez.</p><button type="button" class="so-ok" data-x="1">Entendido</button></div>`; }
    else if (z.yo) { o.innerHTML = `<div class="so-rc"><h2>Este es tu propio link</h2><p>Pásaselo a un amigo o una amiga: cuando lo abra, va a poder pelear contra tu luchador.</p><button type="button" class="so-ok" data-x="1">Entendido</button></div>`; }
    else { const R0 = z.rival, f = R0.f, ty = f.ty, H = z.h2h, me = T, dif = (a, b) => a > b ? 'mas' : a < b ? 'menos' : '';
      const fila = (k, n) => { const a = me[k] + (TIPOS[me.ty] && TIPOS[me.ty].at === k ? TIPOS[me.ty].mas : 0), b = f[k]; return `<div class="so-st"><b class="${dif(a, b)}">${a}</b><span>${n}</span><b class="${dif(b, a)}">${b}</b></div>`; };
      o.innerHTML = `<div class="so-rc vs"><span class="so-tg">DESAFÍO</span><h2>¡${esc(R0.ln)} te desafía!</h2>
        <div class="so-vs"><div class="so-lu so-a"><span class="so-pf" id="soPA"></span><b>${esc(nombreYo())}</b><small>Nivel ${me.lv}${TIPOS[me.ty] ? ' · ' + esc(CAMP.nombre(me.ty)) : ''}</small></div><span class="so-vi" aria-label="contra">VS</span><div class="so-lu so-b"><span class="so-pf" id="soPB"></span><b>${esc(R0.ln)}</b><small>Nivel ${f.lv}${TIPOS[ty] ? ' · ' + esc(CAMP.nombre(ty)) : ''}</small></div></div>
        <div class="so-sts">${fila('fu', 'Fuerza')}${fila('ag', 'Agilidad')}${fila('ra', 'Rapidez')}${fila('vi', 'Vida')}</div>
        ${H && (H.g + H.p + H.e) ? `<p class="so-h2">Entre ustedes: <b>${H.g}</b> ganada${H.g === 1 ? '' : 's'} · <b>${H.p}</b> perdida${H.p === 1 ? '' : 's'}${H.e ? ' · <b>' + H.e + '</b> empate' + (H.e === 1 ? '' : 's') : ''}</p>` : '<p class="so-h2">Primera vez que se enfrentan</p>'}
        <button type="button" class="so-go" data-go="1">¡Aceptar el desafío!</button><div class="so-bt2"><button type="button" data-pf="1">Ver su perfil</button><button type="button" data-x="1">Ahora no</button></div></div>`;
      o.querySelector('#soPA').appendChild(porBat(118, false, me.ty)); o.querySelector('#soPB').appendChild(porBat(118, true, ty));
      o.querySelector('[data-go]').onclick = () => { o.classList.remove('on'); vib([20, 40, 60]); pelear(R0, false); };
      o.querySelector('[data-pf]').onclick = () => { o.classList.remove('on'); perfilUI(R0); }; }
    o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => o.classList.remove('on')); o.classList.add('on');
  }
  /* ===== g114 · REPETICIONES: se guardan las 5 últimas peleas (las luchadoras, la semilla y el escenario; la pelea se vuelve a calcular igual) ===== */
  const REPK = 'a1:nw:rep', REPS = () => { try { const L = JSON.parse(localStorage.getItem(REPK) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  const repRiv = r => ({ key: r.key, uid: r.uid || '', ln: r.ln, p: r.p || '', av: r.av || '', b: r.b || [], u: r.u || 'cometa', hs: r.hs || null, tipo: r.tipo || '', f: r.f, jefe: r.jefe || '', dif: r.dif || '', tz: r.tz || '', real: !!r.real });
  function repGuarda(o) { try { const L = REPS(); L.unshift(o); localStorage.setItem(REPK, JSON.stringify(L.slice(0, 10))); } catch (e) {} }
  function repFin(g) { try { const L = REPS(); if (L[0] && L[0].g == null) { L[0].g = g; localStorage.setItem(REPK, JSON.stringify(L)); } } catch (e) {} }
  async function repetir(o) { if (!o || !o.yo || !o.riv || !o.riv.f) { toast('No se puede ver esta repetición'); return; } vib(10); await pelear(o.riv, !!o.copa, o); }
  function finRep() {
    try { if (window.TZFIN) TZFIN.limpiar(); } catch (x) {}
    const g = R.res.gana, nA = R.res.U.A0.n, nB = R.res.U.B0.n, o = R.rep, cambio = o.n != null && o.n !== R.res.ev.length;
    $('tzFt').textContent = o.esp ? 'COPA DEL DÍA · ' + String(o.ronda || '').toUpperCase() : 'REPETICIÓN'; $('tzFt').style.color = '#8FD3FF';
    $('tzFh').textContent = g === 'E' ? '¡Empate!' : o.esp ? 'Ganó ' + (g === 'A' ? nA : nB) : o.def ? (g === 'A' ? 'Ganó ' + nA : '¡Ganaste!') : (g === 'A' ? '¡Ganaste!' : 'Ganó ' + nB);
    $('tzFp').textContent = new Date(o.t).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + (cambio ? ' · las Arenas se actualizaron desde esta pelea: puede verse un poco distinta' : '');
    pintarResumen(); $('tzHoj').innerHTML = ''; $('tzFx').style.width = '0%'; $('tzFxs').textContent = '';
    const bs = $('tzFb'); bs.innerHTML = ''; const btn = (t2, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t2; b.onclick = fn; bs.appendChild(b); };
    btn('Ver otra vez', 'btn', () => { $('tzFin').classList.remove('on'); repetir(o); }); btn('Volver', 'btn alt', () => salir());
    $('tzFin').classList.add('on');
  }
  async function terminar() {
    if (R.fin) return; R.fin = true;
    if (R.rep) { setTimeout(finRep, R.koT != null ? 1600 : 700); return; }   /* g114 · una repetición no da ni quita nada */
    const emp = R.res.gana === 'E', porDano = emp && R.enCopa, empate = emp && !R.enCopa && !R.jefe;   /* g57c · empates (en la Copa del día gana la que hizo más daño) */
    const gano = R.enCopa ? (R.res.ganaT || R.res.gana) === 'A' : R.res.gana === 'A', dm = R.res.dmg || [0, 0];
    setTimeout(async () => {
      const r = await TZ('resultado', { gano, empate, ln: R.rival.ln, key: R.rival.key, copa: R.enCopa, jefe: R.jefe ? (R.rival.dif || 'normal') : '', st: statsPelea() }).catch(() => null);
      repFin(gano ? 1 : empate ? 2 : 0);   /* g114 */
      if (R.rival.uid && !R.enCopa && !R.jefe) { const L0 = REPS()[0]; TZ('avisar', { uid: R.rival.uid, gano, emp: empate, tr: r && r.hojas ? Math.max(0, (r.hojas.base | 0) + (r.hojas.racha | 0)) : 0, sd: L0 && L0.sd, za: await TZ('codigo').catch(() => ''), zb: R.rival.tz || '', amistoso: R.rival.tipo === 'reto' }).then(ok => { if (!ok && R.rival.tipo === 'reto') toast('Para que ' + R.rival.ln + ' vea esta pelea en su historial, entra con tu cuenta'); }).catch(() => {}); }
      try { if (window.TZFIN) TZFIN.limpiar(); } catch (x) {}   /* g99 */
      $('tzFt').textContent = R.enCopa ? 'COPA DEL DÍA' : 'COPA DEL TOCÓN'; $('tzFt').style.color = empate ? '#FFE9A0' : gano ? '#FFCB3D' : '#FF85B4';
      $('tzFh').textContent = empate ? '¡Empate!' : porDano ? (gano ? '¡Ganaste por daño!' : 'Perdiste por daño') : gano ? '¡Victoria!' : 'Esta vez no';
      const st = r && r.estado ? r.estado : T; T = st;
      let p = r ? (r.vic ? (gano ? '+1 victoria para subir de nivel' : 'Hasta el nivel 4 solo cuentan las victorias') : r.xp ? '+' + r.xp + ' de experiencia' : 'Sin farolitos: esta pelea fue por diversión. Se recargan solos (1 cada 90 min) o en la tienda') : '';
      if (emp) p = `Daño total: ${esc(R.res.U.A0.n)} ${dm[0]} · ${esc(R.res.U.B0.n)} ${dm[1]}` + (empate ? ' · El empate no suma ni resta hojas' : ' · En la Copa del día no hay empate: pasa la que hizo más daño') + (p ? ' · ' + p : '');
      if (r && r.copa) { if (r.copa.gano) p += ' · ¡Ganaste la copa! +1 copa' + (r.diam ? ' · +' + r.diam + ' puntos de batalla' : ''); else if (r.copa.out) p += ' · Te eliminó ' + R.rival.ln; else p += ' · Pasaste a la ronda ' + (r.copa.r + 1); }
      $('tzFp').textContent = p; pintarResumen();   /* g47 */
      pintarHojas(r && r.hojas, st);   /* g48 */
      if (r && r.llave) $('tzHoj').insertAdjacentHTML('beforeend', `<div class="tzmok" style="display:flex;align-items:center;gap:6px"><img src="${UI('llave')}" alt="" style="width:22px;height:22px"> +1 llave · tienes ${r.llave}${r.llave >= 3 ? ' · ¡puedes abrir un cofre!' : ''}</div>`);   /* g51 */
      if (r && r.caja) $('tzHoj').insertAdjacentHTML('beforeend', `<div class="tzmok" style="display:flex;align-items:center;gap:6px"><img src="${COFI(r.caja, 1)}" alt="" style="width:26px;height:26px"> +1 ${cofNom(r.caja).toLowerCase()} · ábrelo en Premios › Cofres</div>`);   /* g81 */
      if (r && r.jefe) setTimeout(() => mostrarCofre(r.jefe, '¡LE GANASTE AL JEFE · ' + (r.jefe.dif || '').toUpperCase() + '!'), 900);
      if (r && r.mis && r.mis.length) $('tzHoj').insertAdjacentHTML('beforeend', r.mis.map(n => `<div class="tzmok mi-ok">✓ Misión cumplida: <b>${esc(n)}</b> · cóbrala en la portada</div>`).join(''));   /* g49 */
      $('tzFx').style.width = '0%'; requestAnimationFrame(() => { $('tzFx').style.width = Math.min(100, st.xp / st.need * 100) + '%'; });
      $('tzFxs').textContent = 'Nivel ' + st.lv + ' · ' + st.xp + ' de ' + st.need + (st.vic ? ' victorias' : '');
      const bs = $('tzFb'); bs.innerHTML = '';
      const btn = (t2, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t2; b.onclick = fn; bs.appendChild(b); };
      if (r && r.sube) btn('¡Subiste al nivel ' + r.lv + '! Elige tu premio', 'btn', () => premios(st.pend, st.lv));
      else if (R.enCopa && r && r.copa && !r.copa.out && !r.copa.gano) btn('Pelear la ronda ' + (r.copa.r + 1), 'btn', () => { $('tzFin').classList.remove('on'); copa(); });
      else if (R.enCopa && r && r.copa) btn('Ver el cuadro', 'btn', () => { $('tzFin').classList.remove('on'); salir(); cuadroUI(); });   /* g81 · quién siguió y quién ganó */
      else btn('Otra pelea', 'btn', () => { $('tzFin').classList.remove('on'); salir(true); });
      btn('Volver', 'btn alt', () => salir());
      try { if (window.TZFIN) finPremium(r, st, gano, empate); } catch (x) {}   /* g99 · escenario de victoria, premios y barras */
      $('tzFin').classList.add('on');
    }, R.koT != null ? 1900 : 900);
  }
  /* g99 · datos para la pantalla de fin premium (arenas/fin.js) */
  function finPremium(r, st, gano, empate) {
    const U = R.res.U, P = [], NB = { madera: 'madera', plata: 'plata', oro: 'oro', leyenda: 'leyenda' };
    if (r) {
      if (r.copa && r.copa.gano) P.push({ img: UI('copa'), txt: '+1', t: 'Copa', c: '#FFD45A', big: 1 });
      if (r.caja) P.push({ img: COFI(r.caja, 1), txt: '+1', t: cofNom(r.caja), c: (COFN[cofK(r.caja)] || COFN.comun)[1], big: 1 });
      if (r.diam || r.pb) P.push({ html: `<span class="f2-pbi">${window.PBI || '🛡'}</span>`, v: (r.diam | 0) + (r.pb | 0), pre: '+', t: 'Puntos de batalla', c: '#FFD45A', big: !!r.diam });
      if (r.vic && gano) P.push({ img: UI('espadas'), txt: '+1', t: 'Victoria', c: '#FFE38A' }); else if (r.xp) P.push({ img: UI('estrella'), v: r.xp, pre: '+', t: 'Experiencia', c: '#FFE38A' });
      /* g112 · las hojas se ven abajo, en la barra de la liga */
      if (r.llave) P.push({ img: UI('llave'), txt: '+1', t: 'Llave', c: '#FFD45A' });
    }
    let S = null, jug = null; try { const z = resumen(); S = z.S; jug = z.jug; } catch (x) {}
    const dm = R.res.dmg, stats = S ? [['Daño', dm ? dm[0] : S.A.d, dm ? dm[1] : S.B.d], ['Hechizos', S.A.hech, S.B.hech], ['Combos', S.A.combo, S.B.combo], ['Esquivas', S.A.esq, S.B.esq], ['Críticos', S.A.crit, S.B.crit]] : [];
    const jx = jug && jug.x ? String(jug.x).split(' · ') : [];
    const kr = 't:' + (R.rival && R.rival.key), lvR = R.rival && R.rival.f && R.rival.f.lv;
    /* g112 · la liga: cuánto te falta para la siguiente, con la barra que avanza */
    let liga = null; try { if (r && r.hojas && r.hojas.liga) { const h = r.hojas, Lg = h.liga, sig = Lg.falta ? Lg.h + Lg.falta : 0, base = sig ? sig - 100 : 0, pc = x => sig ? Math.max(0, Math.min(100, (x - base) / 100 * 100)) : 100;
      liga = { n: (Lg.n || '') + (Lg.divN ? ' ' + Lg.divN : ''), a: pc(h.antes), b: pc(h.despues), d: h.d | 0, h: h.despues, falta: Lg.falta | 0, sigN: Lg.divN && Lg.divN !== 'I' ? Lg.n + ' ' + ['', '', 'I', 'II'][['', 'I', 'II', 'III'].indexOf(Lg.divN)] : Lg.sig, sube: h.sube, baja: h.baja, racha: (r && r.racha | 0) || (h.rachaN | 0), img: Lg.i != null ? LGI(Lg.i) : '' }; } } catch (x) {}
    const clN = ty => TIPOS[ty] ? ' · ' + CAMP.nombre(ty) : '';
    TZFIN.pintar({ tipo: empate ? 'empate' : gano ? 'gana' : 'pierde', tag: R.jefe ? 'Jefe del día' : R.enCopa ? 'Copa del día' : R.rival && R.rival.tipo === 'reto' ? 'Desafío' : 'Pelea de liga', bg: '../img/escenarios/' + R.esc + '.webp' + OBJV,
      yo: { n: U.A0.n, s: 'Nivel ' + st.lv + clN(U.A0.ty), por: z => porBat(z, false, U.A0.ty), au: auraYo() },   /* g112 · sin el marco encima del cuerpo (quedaba roto); el aura brilla atrás */
      riv: { n: U.B0.n, s: R.jefe ? 'Jefe' : (lvR ? 'Nivel ' + lvR : '') + clN(U.B0.ty), por: z => { if (!R.jefe) return porBat(z, true, U.B0.ty); const im = new Image(); im.src = '../img/ui/jefe/' + R.jefe + '_quieto.webp' + OBJV; im.alt = ''; im.style.cssText = `width:${z}px;height:${z}px;object-fit:contain;position:relative;z-index:1`; return im; } }   /* g103 · el jefe, con su dibujo */,
      premios: P, siGana: R.jefe ? null : [{ html: `<span class="f2-pbi">${window.PBI || '🛡'}</span>`, txt: '+' + (R.enCopa ? 8 : 5), t: 'Puntos de batalla' }, { img: UI('llave'), txt: '+1', t: 'Llave' }, { img: UI('espadas'), txt: '+1', t: 'Victoria' }], stats, liga, pbQ: r && r.pbQ, h2h: r && r.h2h && (r.h2h.g + r.h2h.p + r.h2h.e) > 1 ? r.h2h : null, verRiv: R.rival && !R.jefe ? () => perfilUI(R.rival) : null, jug: jug && jug.d ? { d: jug.d, quien: jx[0] || '', n: jx.slice(1).join(' · ') } : null });
  }
  function salir(otra) { tipOff(); if ($('tzPop')) $('tzPop').classList.remove('on'); if (window.MOCH) MOCH.cerrar(); on = false; cancelAnimationFrame(raf); full(false); $('tzFin').classList.remove('on'); $('tzNiv').classList.remove('on'); if (otra) elegirRival(); else { mostrar('sTorneo'); pintar(); } }

  /* ---------- premio al subir de nivel ---------- */
  function opHtml(o) {
    if (o.t === 'stat') return { c: STN[o.s][1], pill: 'ATRIBUTO', n: '+' + o.n + ' ' + STN[o.s][0] + (o.s2 ? ' · +' + o.n2 + ' ' + STN[o.s2][0] : ''), d: { fu: 'Pega más fuerte, con golpes y hechizos.', ag: 'Esquiva y bloquea más.', ra: 'Ataca más veces.', vi: 'Tiene más vida.' }[o.s], ic: IC[o.s](STN[o.s][1]) };
    if (o.t === 'ae' && AE[o.id]) return { c: AE[o.id].c, q: AE[o.id].q, pill: 'ARMA ESPIRITUAL', n: AE[o.id].n, d: AE[o.id].d + ' Aparece hasta 2 veces por pelea.', ic: aeIco(o.id, 64).outerHTML };   /* g82 */
    if (o.t === 'arma') return { c: ARMAS[o.id].c, q: ARMAS[o.id].q, pill: 'ARMA', n: ARMAS[o.id].n, d: ARMAS[o.id].d, cv: ['arma', o.id] };
    if (o.t === 'masc') return { c: MASC[o.id].c, q: MASC[o.id].q, pill: 'COMPAÑERO', n: MASC[o.id].n + ' · ' + MASC[o.id].t, d: MASC[o.id].d + (PAS[o.id] ? ` Ayuda «${PAS[o.id].n}»: ${PAS[o.id].d}.` : ''), cv: ['masc', o.id] };   /* g38: su ayuda */
    const s = SP[o.id] || ULT[o.id] || { n: o.id, c: '#fff', d: '' }; if (o.t === 'cofre') return { c: '#FFCB3D', pill: 'COFRE', n: 'Cofre de compañero', d: 'Adentro hay un compañero para pelear a tu lado. ¡Ábrelo!', ic: '' };
    return { c: s.c, q: s.q, pill: 'HECHIZO', n: s.n, d: s.d + ' (hechizo de la Copa)', ic: ico(o.id, s.c) };
  }
  function premios(L, lv) {
    if (!L || !L.length) return;
    if (!$('sTzPel').classList.contains('on')) { full(true); mostrar('sTzPel'); ({ g, w: W, h: H } = setupCanvas(cv)); g.drawImage(fondo(W, H), 0, 0, W, H); }
    $('tzFin').classList.remove('on'); $('tzNt').textContent = '¡SUBISTE AL NIVEL ' + lv + '!';
    const box = $('tzOps'); box.innerHTML = ''; box.style.gridTemplateColumns = '';
    { const vj = $('tzNiv').querySelector('.tzntal'); if (vj) vj.remove(); const ty = T && T.ty, Nn = ty ? TALC.nuevos(ty, lv) : []; if (Nn.length) box.insertAdjacentHTML('beforebegin', `<div class="tzntal" style="--tc:${TIPOS[ty].c}">${Nn.map(z => `<span><img src="${TALC.ic(z.x)}" alt=""><b>${z.r === 1 ? 'Talento nuevo' : 'Sube a rango ' + TALC.ROM[z.r - 1]}</b><i>${esc(z.x.n)}</i></span>`).join('')}</div>`); } $('tzNh').textContent = 'Elige 1 de 2 premios'; $('tzNp').textContent = 'El otro puede volver a salir más adelante.';
    /* g39 · nivel 2: cofre de compañero (se abre y aparece uno al azar) */
    if (L.length === 1 && L[0].t === 'cofre') { $('tzNt').textContent = '¡NIVEL ' + lv + '!'; $('tzNh').textContent = 'Abre tu cofre de compañero'; $('tzNp').textContent = 'Un compañero al azar para pelear a tu lado.'; box.style.gridTemplateColumns = '1fr';
      const o = L[0], m = MASC[o.id], b = document.createElement('button'); b.type = 'button'; b.className = 'tzop tzcofre'; b.style.setProperty('--oc', '#FFCB3D');
      b.innerHTML = `<span class="pap2"><em>Cofre de compañero</em><span class="ic" style="font-size:64px;line-height:1"><img src="../img/vfx/o_cofre.webp${OBJV}" alt="" aria-hidden="true" width="104" height="104" style="width:104px;height:104px;object-fit:contain" onerror="this.replaceWith('🎁')"></span><b>¿Quién será?</b><small>Todas las luciérnagas abren uno al llegar al nivel 2: un compañero al azar para pelear a tu lado.</small></span><span class="eleg">Abrir</span>`;
      b.onclick = async () => { if (b.dataset.ab) return; b.dataset.ab = 1; vib([20, 40, 60]); b.classList.add('abre');
        const ic = b.querySelector('.ic'); ic.textContent = ''; ic.appendChild(mini('masc', o.id, 96));
        b.querySelector('em').textContent = '¡Nuevo compañero!'; b.querySelector('b').textContent = m.n; b.style.setProperty('--oc', m.c);
        b.querySelector('small').textContent = m.d + (PAS[o.id] ? ` Ayuda «${PAS[o.id].n}»: ${PAS[o.id].d}.` : ''); b.querySelector('.eleg').textContent = '¡A pelear juntos!';
        const r2 = b.getBoundingClientRect(); if (typeof confeti === 'function') try { confeti(r2.left + r2.width / 2, r2.top + r2.height / 3); } catch (e) {}
        T = await TZ('elegir', 0); setTimeout(() => { b.onclick = () => { $('tzNiv').classList.remove('on'); salir(); }; }, 400); };
      box.appendChild(b); $('tzNiv').classList.add('on'); return; }
    L.forEach((o, i) => {
      const h = opHtml(o), b = document.createElement('button'); b.type = 'button'; b.className = 'tzop'; b.style.setProperty('--oc', h.c);
      b.innerHTML = `<span class="pap2"><em>${{ ATRIBUTO: 'Mejora', ARMA: 'Nueva arma', COMPAÑERO: 'Nuevo compañero', TALENTO: 'Nuevo talento', HECHIZO: 'Nuevo hechizo' }[h.pill] || h.pill}</em><span class="ic">${h.ic || ''}</span>${h.q ? `<span class="rar" style="--rc:${RCOL[h.q]}">${RNOM[h.q]}</span>` : ''}<b>${esc(h.n)}</b><small>${esc(h.d)}</small></span><span class="eleg">Elegir</span>`;
      if (h.cv) b.querySelector('.ic').appendChild(mini(h.cv[0], h.cv[1], 60));
      b.onclick = async () => { box.querySelectorAll('button').forEach(x => x.disabled = true); T = await TZ('elegir', i); toast('¡' + h.n + '!'); vib(30); $('tzNiv').classList.remove('on'); salir(); };
      box.appendChild(b);
    });
    /* H1 · «Ver otros 2 premios»: una vez por nivel, con puntos de batalla */
    TZ('estado').then(e => { if (e) T = e; const ot = T && T.tienda && T.tienda.otros; if (!ot || !ot.puede || box.querySelector('.tzotros')) return;
      const v = document.createElement('button'); v.type = 'button'; v.className = 'tzotros';
      v.innerHTML = `Ver otros 2 premios <b>${window.PBI} ${ot.p}</b>`;
      v.onclick = async () => {
        if (!v.dataset.ok) { v.dataset.ok = 1; v.innerHTML = `¿Seguro? Cambian los 2 · <b>${window.PBI} ${ot.p}</b>`; return; }
        v.disabled = true; const r = await TZ('comprar', 'otros').catch(() => null);
        if (r && r.ok) { T = r.estado; vib(20); premios(r.pend, lv); refrescar(); }
        else { v.disabled = false; delete v.dataset.ok; v.innerHTML = `Ver otros 2 premios <b>${window.PBI} ${ot.p}</b>`; toast(r && r.falta ? 'Te faltan § ' + r.falta : 'No se pudo cambiar'); }
      };
      box.appendChild(v);
    }).catch(() => {});
    $('tzNiv').classList.add('on');
  }

  /* g107 · aviso único: los talentos sueltos se fueron (cada uno pasó a ser una caja de plata) y llegaron los de la clase */
  function talAviso(t) { const ty = TIPOS[t.ty]; if (!ty || typeof Hoja === 'undefined') return;
    Hoja.abrir(`<div class="pb-bono"><small class="pbb-k">Talentos nuevos</small><h2>Cada clase, sus 10 talentos</h2><p style="margin:0">Los talentos sueltos se fueron. Ahora tu ${esc(CAMP.rol(t.ty))} tiene 10 propios que se abren al subir de nivel y mejoran hasta el rango III.</p><div class="pbb-t"><span><em style="font-style:normal">Por tus talentos de antes</em><b>${t.talUni} ${t.talUni === 1 ? 'caja' : 'cajas'} de plata</b></span></div><button type="button" class="btn" data-x="ok">¡A verlos!</button></div>`, () => { TZ('talVisto').catch(() => {}); });
  }

  /* ---------- entrada desde la portada de las Arenas ---------- */
  async function abrir() { await cargar(); if (T && !/^l/.test(T.dz || '') && HAYLU()) { creaUI(true); TZ('visto').catch(() => {}); return; } await pintar(); TZ('visto').catch(() => {}); }
  /* g83 · CREADOR (como El Bruto): tocas el dado, sale otra luciérnaga; cuando te gusta, le pones nombre y la creas */
  let CR = null;
  function creaUI(primera) {
    if (!HAYLU()) return; LUCI.cargar(); mostrar('sTzCrea'); const B = $('tzCreaB');
    CR = { dz: T && /^l/.test(T.dz || '') ? T.dz : LUCI.azar(), hist: [], n: 1, raf: 0, t0: performance.now(), est: {} }; CR.hist.push(CR.dz);
    B.innerHTML = `<div class="crea">
      <p class="crea-in">${primera ? '¡Bienvenida al Tocón! Toca el dado hasta encontrar la luciérnaga que te guste. Cada una es única.' : 'Toca el dado para ver otras. Tu nivel, tus hechizos y tus copas no cambian: solo su aspecto.'}</p>
      <div class="crea-esc"><canvas id="tzCreaCv" width="520" height="560"></canvas><span class="crea-tag" id="tzCreaTag"></span></div>
      <div class="crea-bt"><button type="button" class="crea-dado" id="tzCreaOtra">🎲 Otra luciérnaga</button><button type="button" class="crea-atr" id="tzCreaAtr" disabled>↩ La anterior</button></div>
      <div class="crea-hist" id="tzCreaHist"></div>
      <label class="crea-l" for="tzCreaNom">Su nombre</label>
      <div class="crea-nom"><input id="tzCreaNom" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(T && T.nom ? T.nom : DISENO.nombre())}"><button type="button" id="tzCreaNomAz" aria-label="Otro nombre al azar">🎲</button></div>
      <button type="button" class="tzgo" id="tzCreaOk">${T && T.dz ? 'Guardar mi luciérnaga' : '¡Crear mi luciérnaga!'}</button>
      ${T && T.dz ? '<button type="button" class="crea-no" data-go="sTorneo">Dejarla como estaba</button>' : ''}</div>`;
    const cv2 = $('tzCreaCv'), tag = $('tzCreaTag'), hist = $('tzCreaHist');
    const etiqueta = () => { tag.textContent = LUCI.describe(LUCI.leer(CR.dz)); };
    const pintaHist = () => { hist.innerHTML = ''; CR.hist.slice(-6).forEach(dz => { const b = document.createElement('button'); b.type = 'button'; b.className = 'crea-mini' + (dz === CR.dz ? ' on' : ''); b.appendChild(dzMini(dz, 52)); b.onclick = () => { CR.dz = dz; etiqueta(); pintaHist(); }; hist.appendChild(b); }); $('tzCreaAtr').disabled = CR.hist.length < 2; };
    $('tzCreaOtra').onclick = () => { CR.dz = LUCI.azar(); CR.fest = performance.now(); CR.hist.push(CR.dz); if (CR.hist.length > 30) CR.hist.shift(); CR.n++; CR.t0 = performance.now(); vib(12); etiqueta(); pintaHist(); };
    $('tzCreaAtr').onclick = () => { const i = CR.hist.indexOf(CR.dz); if (i > 0) { CR.dz = CR.hist[i - 1]; etiqueta(); pintaHist(); } };
    $('tzCreaNomAz').onclick = () => { $('tzCreaNom').value = DISENO.nombre(); vib(8); };
    $('tzCreaOk').onclick = async () => { const nom = $('tzCreaNom').value.trim(); if (nom.length < 2) { toast('Ponle un nombre (2 letras o más)'); $('tzCreaNom').focus(); return; }
      const rr = await TZ('crear', CR.dz, nom).catch(() => null); if (!rr || !rr.ok) { toast(rr && rr.no === 'nombre' ? 'Ese nombre no sirve: prueba con otro' : 'No se pudo guardar'); return; }
      T = rr.estado; vib([20, 40, 80]); toast('¡' + T.nom + ' está lista para pelear!'); cancelAnimationFrame(CR.raf); mostrar('sTorneo'); pintar(); };
    etiqueta(); pintaHist();
    const anima = () => { if (!$('sTzCrea').classList.contains('on')) return; const now = performance.now(), pose = CR.fest && now - CR.fest < 650 ? 'festeja' : 'quieta'; cv2._est = CR.est; LUCI.lienzo(cv2, CR.dz, now / 1000, { alto: .7, pie: .9, pose }); CR.raf = requestAnimationFrame(anima); };
    cancelAnimationFrame(CR.raf); CR.raf = requestAnimationFrame(anima);
  }
  function atras() {
    if ($('tzNiv').classList.contains('on')) return true;
    if (on || $('sTzPel').classList.contains('on')) { salir(); return true; }
    for (const id of ['sTzRiv', 'sTzComo', 'sTzEnt', 'sTzLiga', 'sTzCam', 'sTzCdr']) if ($(id).classList.contains('on')) { mostrar('sTorneo'); pintar(); return true; }
    return false;
  }
  return { abrir, atras, simular, pintar, _cuadro: () => cuadroUI(), _cofres: () => cofreUI(), posUI, activo: () => on, _R: () => R, _ESC: ESC, _texto: e => texto(e), _cofre: (p, t) => mostrarCofre(p, t),   /* g57c · _texto: para las pruebas (buscar textos con «undefined») */
    ARMAS, MASC };
})();
