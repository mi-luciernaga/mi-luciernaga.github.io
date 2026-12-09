/* Mi Luciérnaga · Copa del Tocón (modo tipo El Bruto) — parte visual.
   Tu luciérnaga pelea SOLA en el Tocón: cuerpo a cuerpo con su arma (o a aletazos), esquiva según su agilidad,
   sus compañeros atacan y cada tanto tira un hechizo de tu Grimorio. Vos mirás, alentás y la hacés crecer.
   Usa lo de arenas/index.html: api, FF, registrar, drawFF, retrato, Parts, glow, SP, ULT, ico, mostrar, full, esc… */
const Torneo = (() => {
  const TZ = (m, x, y) => api('torneo', m, x, y);
  /* ---------- catálogo ---------- */
  const ARMAS = {
    espina: { n: 'Espina de rosa', d: 'Rápida y filosa.', c: '#FF85B4', q: 3, dmg: 4, sp: 1.2 },
    aguijon: { n: 'Aguijón', d: 'Pica como una lanza.', c: '#FFCB3D', q: 4, dmg: 6, sp: .5 },
    bellota: { n: 'Bellota', d: 'Una maza pesada: lenta pero fuerte.', c: '#C9925A', q: 4, dmg: 9, sp: -1 },
    ramita: { n: 'Ramita', d: 'Un bastón: pega y desvía golpes.', c: '#B98A5A', q: 2, dmg: 3, sp: .5, par: .06 },
    petalo: { n: 'Pétalo escudo', d: 'Frena parte de los golpes.', c: '#FF9AC0', q: 3, dmg: 1, sp: 0, def: .15 },
    gota: { n: 'Gota de rocío', d: 'La tira de lejos.', c: '#8FD4FF', q: 3, dmg: 4, sp: 1, tira: 1 },
    pluma: { n: 'Pluma', d: 'Livianísima: ataca seguido.', c: '#EDF4F0', q: 2, dmg: 2, sp: 2.2 },
    piedra: { n: 'Piedrita', d: 'Un golpe seco que marea.', c: '#B1C4BC', q: 3, dmg: 7, sp: -.5, mar: .15 },
    pinza: { n: 'Pinza de escarabajo', d: 'Agarra fuerte: mucho daño.', c: '#6FA3FF', q: 5, dmg: 8, sp: 0 }
  };
  const MASC = {
    abeja: { n: 'Zumbi', t: 'abeja', rol: 'Rápida', d: 'Pica seguido, poco daño.', c: '#FFD84D', q: 3, hp: 30, dmg: 4, sp: 6, ag: 8 },
    mariquita: { n: 'Mari', t: 'mariquita', rol: 'Cura', d: 'Cada tanto te cura un poco.', c: '#FF6B6B', q: 4, hp: 36, dmg: 2, sp: 4, ag: 4, cura: 1 },
    hormigas: { n: 'Hormigas', t: 'tres hormigas', rol: 'Equipo', d: 'Tres hormiguitas que atacan juntas.', c: '#B1C4BC', q: 4, hp: 18, dmg: 3, sp: 4.5, ag: 5, n: 3 },
    escarabajo: { n: 'Pinzas', t: 'escarabajo', rol: 'Tanque', d: 'Lento y duro: se pone delante de los golpes.', c: '#6FA3FF', q: 5, hp: 80, dmg: 5, sp: 2.5, ag: 1, tanque: 1 },
    avispon: { n: 'Avispón', t: 'avispón', rol: 'Feroz', d: 'Muerde fuerte y no para.', c: '#FF8A5B', q: 6, hp: 44, dmg: 9, sp: 5, ag: 6 },
    libelula: { n: 'Libélula', t: 'libélula', rol: 'Veloz', d: 'La más rápida del bosque.', c: '#6FE3C1', q: 5, hp: 28, dmg: 5, sp: 8, ag: 12 },
    mantis: { n: 'Mantis', t: 'mantis', rol: 'Épica', d: 'Pocos golpes, pero cada uno vale por tres.', c: '#8FCB4A', q: 7, hp: 50, dmg: 14, sp: 2.4, ag: 6 },
    grillo: { n: 'Grillo', t: 'grillo', rol: 'Canta', d: 'Su canto duerme a la rival un ratito.', c: '#C9925A', q: 5, hp: 32, dmg: 3, sp: 4, ag: 5, duerme: 1 }
  };
  const TAL = {
    contra: { n: 'Contraataque', d: 'Después de esquivar, a veces devuelve el golpe.', c: '#6CCBFF', q: 4 },
    corteza: { n: 'Piel de corteza', d: 'Recibe 15 % menos de daño.', c: '#C9925A', q: 3 },
    aire: { n: 'Segundo aire', d: 'Una vez por pelea, con poca vida se cura un 25 %.', c: '#5AD594', q: 6 },
    furia: { n: 'Furia', d: 'Con menos de la mitad de vida pega 25 % más.', c: '#FF6B6B', q: 4 },
    hechicera: { n: 'Hechicera', d: 'Tira hechizos el doble de seguido.', c: '#B48BFF', q: 5 },
    lince: { n: 'Ojo de lince', d: 'Más golpes críticos.', c: '#FFCB3D', q: 4 },
    desarme: { n: 'Desarme', d: 'A veces le tira el arma a la rival.', c: '#B1C4BC', q: 4 },
    manada: { n: 'Manada', d: 'Tus compañeros tienen 40 % más de vida.', c: '#FFD84D', q: 6 }
  };
  const STN = { fu: ['Fuerza', '#FF8A5B'], ag: ['Agilidad', '#6CCBFF'], ra: ['Rapidez', '#FFE14D'], vi: ['Vida', '#5AD594'] };
  /* efectos de hechizo para la pelea automática (los 50 del Grimorio) */
  const VIEJOS = { confeti: { d: 8, m: 'ciega' }, abrazo: { heal: 18 }, rayo: { d: 12 }, burbuja: { sh: 24 }, hongo: { d: 15 }, hielo: { d: 18, m: 'quieta' }, fuego: { d: 12, m: 'quema' }, avispitas: { d: 21 }, iman: { d: 10 }, estrellas: { d: 25 }, tornado: { d: 14, m: 'quieta' }, risa: { m: 'quieta' }, siesta: { m: 'quieta' }, clones: { cl: 2 }, espejo: { sh: 14 }, sapo: { m: 'quieta', d: 4 } };
  function efecto(id) {
    if (VIEJOS[id]) return VIEJOS[id];
    const s = SP[id], fx = s && s.fx; if (!fx) return { d: 10 };
    const n = fx.k === 'lluvia' || fx.k === 'rayo' ? fx.n || 1 : 1, M = { frozen: 'quieta', sleep: 'quieta', spin: 'quieta', laugh: 'quieta', burn: 'quema', blind: 'ciega' };
    return { d: (fx.d || 0) * n, heal: fx.heal, sh: fx.sh, cl: fx.cl, m: M[fx.m] || '' };
  }

  /* ---------- azar con semilla ---------- */
  function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hs(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* =====================================================================
     LA PELEA (se calcula entera antes de mostrarla: siempre da lo mismo con la misma semilla)
     ===================================================================== */
  function simular(A, B, seed) {
    const r = azar(seed), ev = [], U = {};
    const pick = L => L[Math.floor(r() * L.length)];
    function armar(o, side) {
      const f = o.f, tal = {}; (f.tal || []).forEach(t => tal[t] = 1);
      const hp = 60 + f.vi * 8 + f.lv * 4;
      const u = { id: side + '0', side, main: 1, n: o.ln, hp, max: hp, fu: f.fu, ag: f.ag, ra: f.ra, lv: f.lv, tal, arm: (f.arm || []).slice(), w: '', sp: (o.b || []).filter(id => SP[id] || VIEJOS[id]).slice(0, 4), cdS: 2, aire: !!tal.aire, sh: 0, cl: 0, quema: 0, quieta: 0, ciega: 0, el: elemDe(o.av), t: r() * .4 };
      const L = [u]; let i = 1;
      (f.pet || []).forEach(id => { const m = MASC[id]; if (!m) return; const k = (tal.manada ? 1.4 : 1) * (1 + f.lv * .04); for (let j = 0; j < (m.n || 1); j++) L.push({ id: side + (i++), side, main: 0, pet: id, n: m.n === 3 ? 'Hormiga' : m.n, hp: Math.round(m.hp * k), max: Math.round(m.hp * k), dmg: m.dmg * (1 + f.lv * .03), ag: m.ag, sp: m.sp, quieta: 0, t: r() * .6 + .2 }); });
      L.forEach(x => U[x.id] = x); return L;
    }
    const LA = armar(A, 'A'), LB = armar(B, 'B'), M = { A: LA[0], B: LB[0] };
    const vivos = s => (s === 'A' ? LA : LB).filter(x => x.hp > 0);
    const snap = () => { const o = {}; for (const k in U) o[k] = Math.max(0, Math.round(U[k].hp)); return o; };
    const vel = x => x.main ? 3 + x.ra * .35 + (x.w ? ARMAS[x.w].sp : 0) : x.sp;
    const push = e => { e.hp = snap(); e.w = { A: M.A.w, B: M.B.w }; ev.push(e); };
    function herir(a, b, d, k) {
      if (b.main) { if (b.tal.corteza) d *= .85; if (b.w === 'petalo') d *= .85; if (b.sh > 0) { const s = Math.min(b.sh, d); b.sh -= s; d -= s; } }
      d = Math.max(1, Math.round(d)); b.hp -= d; return d;
    }
    function despues(b) {
      if (b.main && b.aire && b.hp > 0 && b.hp < b.max * .25) { b.aire = false; const c = Math.round(b.max * .25); b.hp += c; push({ k: 'aire', a: b.id, d: c }); }
      if (b.hp <= 0 && !b.main) push({ k: 'muere', a: b.id });
    }
    function blanco(a) {
      const en = a.side === 'A' ? 'B' : 'A', L = vivos(en), main = M[en];
      const tq = L.find(x => !x.main && MASC[x.pet].tanque);
      if (tq && r() < .35) return tq;
      if (main.hp > 0 && (r() < .7 || L.length === 1)) return main;
      return pick(L);
    }
    for (let paso = 0; paso < 160; paso++) {
      if (M.A.hp <= 0 || M.B.hp <= 0) break;
      const vs = vivos('A').concat(vivos('B')); vs.sort((x, y) => x.t - y.t); const a = vs[0]; a.t += 10 / vel(a);
      if (a.quieta > 0) { a.quieta--; push({ k: 'quieta', a: a.id }); continue; }
      if (a.main && a.quema > 0) { a.quema--; const d = herir(a, a, 3); push({ k: 'quema', a: a.id, d }); despues(a); if (a.hp <= 0) break; }
      if (a.main) {
        if (!a.w && a.arm.length && r() < .5) { a.w = pick(a.arm); a.arm = a.arm.filter(x => x !== a.w); push({ k: 'saca', a: a.id, arma: a.w }); continue; }
        a.cdS--;
        if (a.sp.length && a.cdS <= 0 && r() < (a.tal.hechicera ? .55 : .32)) {
          a.cdS = a.tal.hechicera ? 1 : 3; const id = pick(a.sp), fx = efecto(id), b = M[a.side === 'A' ? 'B' : 'A'];
          const e = { k: 'hech', a: a.id, b: b.id, sp: id };
          if (fx.d) { if (b.cl > 0) { b.cl--; e.clon = 1; } else if (r() < Math.min(.25, .03 + (b.ag - a.ag) * .01)) e.esq = 1; else { e.d = herir(a, b, fx.d * (1 + a.lv * .02)); if (fx.m === 'quema') b.quema = 3; if (fx.m === 'quieta') b.quieta = 1; if (fx.m === 'ciega') b.ciega = 2; e.m = fx.m || ''; } }
          if (fx.heal) { const c = Math.round(Math.min(a.max - a.hp, fx.heal * (1 + a.lv * .02))); a.hp += c; e.cura = c; }
          if (fx.sh) { a.sh += fx.sh; e.sh = fx.sh; }
          if (fx.cl) { a.cl = fx.cl; e.cl = fx.cl; }
          push(e); despues(b); continue;
        }
      }
      /* golpe: con arma, aletazo o picotazo de compañero */
      const b = blanco(a); if (!b) break;
      const tipo = a.main ? (a.w ? 'golpe' : 'aletazo') : 'pica';
      const e = { k: tipo, a: a.id, b: b.id, arma: a.main ? a.w : '', el: a.main ? a.el : '' };
      if (a.main && a.ciega > 0) { a.ciega--; if (r() < .33) { e.falla = 1; push(e); continue; } }
      const bAg = b.main ? b.ag : b.ag, aAg = a.main ? a.ag : a.ag;
      let pEsq = Math.max(.03, Math.min(.42, .06 + (bAg - aAg) * .022 + (b.main && b.w === 'ramita' ? .06 : 0)));
      if (b.main && b.cl > 0) { b.cl--; e.clon = 1; push(e); continue; }
      if (r() < pEsq) {
        e.esq = 1; push(e);
        if (b.main && b.tal.contra && r() < .45 && a.hp > 0) { const d = herir(b, a, (3 + b.fu * 1.1) * (.85 + r() * .3)); push({ k: 'contra', a: b.id, b: a.id, d }); despues(a); }
        continue;
      }
      let d;
      if (a.main) {
        d = (a.w ? 4 + a.fu * 1.3 + ARMAS[a.w].dmg : 3 + a.fu * 1.15) * (.85 + r() * .3) * (1 + a.lv * .015);
        if (a.tal.furia && a.hp < a.max / 2) d *= 1.25;
        if (r() < .07 + (a.tal.lince ? .09 : 0)) { d *= 2; e.crit = 1; }
      } else d = a.dmg * (.8 + r() * .4);
      e.d = herir(a, b, d);
      if (a.main && a.w === 'piedra' && r() < .15) { b.quieta = 1; e.marea = 1; }
      if (!a.main && MASC[a.pet].duerme && r() < .2) { b.quieta = 1; e.duerme = 1; }
      push(e);
      if (b.main && b.w && b.hp > 0 && ((a.main && a.tal.desarme && r() < .15) || (e.d > b.max * .16 && r() < .2))) { push({ k: 'cae', a: b.id, arma: b.w }); b.w = ''; }
      if (!a.main && MASC[a.pet].cura) { const o = M[a.side]; if (o.hp > 0 && o.hp < o.max * .6 && r() < .35) { const c = Math.round(o.max * .07); o.hp += c; push({ k: 'cura', a: a.id, b: o.id, d: c }); } }
      despues(b);
    }
    const gana = M.A.hp <= 0 ? 'B' : M.B.hp <= 0 ? 'A' : (M.A.hp / M.A.max >= M.B.hp / M.B.max ? 'A' : 'B');
    push({ k: 'fin', gana });
    return { ev, gana, U: Object.fromEntries(Object.entries(U).map(([k, x]) => [k, { id: k, side: x.side, main: x.main, pet: x.pet || '', n: x.n, max: x.max }])) };
  }

  /* =====================================================================
     DIBUJOS: bichitos, armas y el Tocón
     ===================================================================== */
  function bicho(g, id, x, y, s, t, dir, o) {
    o = o || {}; const m = MASC[id]; if (!m) return;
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
  function mini(kind, id, px) {
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = px * d; c.height = px * d; c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('2d'); g.scale(d, d);
    if (kind === 'masc') bicho(g, id, px / 2, px / 2 + 2, px / 46, .3, 1); else arma(g, id, px * .16, px * .62, px / 58, -.55);
    return c;
  }
  /* el Tocón: cielo, luna, árboles, tribuna con faroles y el tronco con sus anillos (se cachea) */
  let BG = null, BGk = '';
  function fondo(W, H) {
    const k = W + 'x' + H; if (BG && BGk === k) return BG; BGk = k;
    const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d);
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1A1240'); gr.addColorStop(.45, '#2A2060'); gr.addColorStop(.62, '#1C2A44'); gr.addColorStop(1, '#0E1A1F'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = azar(7); for (let i = 0; i < 90; i++) { g.globalAlpha = .3 + r() * .7; g.fillStyle = '#fff'; g.fillRect(r() * W, r() * H * .45, r() < .1 ? 2 : 1, r() < .1 ? 2 : 1); } g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(glow('#FFE9A0', 64), W * .5 - 120, H * .08 - 60, 240, 240); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#FFF4D0'; g.beginPath(); g.arc(W * .5, H * .17, 30, 0, 6.283); g.fill(); g.fillStyle = 'rgba(220,200,150,.35)'; g.beginPath(); g.arc(W * .5 - 9, H * .17 - 6, 7, 0, 6.283); g.arc(W * .5 + 10, H * .17 + 8, 5, 0, 6.283); g.fill();
    /* árboles lejos */
    g.fillStyle = '#140F2E'; for (let i = 0; i < 9; i++) { const x = i * W / 8 + (r() - .5) * 30, h = H * (.16 + r() * .1); g.beginPath(); g.moveTo(x - 40, H * .48); g.quadraticCurveTo(x - 30, H * .48 - h, x, H * .48 - h - 20); g.quadraticCurveTo(x + 30, H * .48 - h, x + 40, H * .48); g.fill(); }
    /* tribuna */
    gr = g.createLinearGradient(0, H * .42, 0, H * .56); gr.addColorStop(0, '#2A1E3A'); gr.addColorStop(1, '#1A1428'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-20, H * .56); g.quadraticCurveTo(W / 2, H * .36, W + 20, H * .56); g.lineTo(W + 20, H * .62); g.lineTo(-20, H * .62); g.fill();
    /* público: cabecitas de bichos */
    for (let i = 0; i < 26; i++) { const x = 8 + i * (W - 16) / 25, y = H * .5 - Math.sin(i / 25 * Math.PI) * H * .055 + (i % 2) * 6; g.fillStyle = ['#3A2A5A', '#2E3A5A', '#4A2A4A'][i % 3]; g.beginPath(); g.arc(x, y, 9, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x + 3, y - 2, 1.6, 0, 6.283); g.fill(); }
    /* guirnalda */
    g.strokeStyle = 'rgba(255,230,160,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, H * .3); g.quadraticCurveTo(W / 2, H * .38, W, H * .3); g.stroke();
    /* el tronco */
    const cx = W / 2, cy = H * .72, rx = W * .56, ry = H * .14;
    g.fillStyle = '#4A2E18'; g.beginPath(); g.ellipse(cx, cy + 14, rx, ry, 0, 0, 6.283); g.fill();
    const rings = ['#C9925A', '#A9733F', '#C08850', '#9A6535', '#B9824A', '#8E5A30', '#C9925A'];
    rings.forEach((col, i) => { const k = 1 - i / rings.length; g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx * k, ry * k, 0, 0, 6.283); g.fill(); });
    g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { const a = r() * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * .2, cy + Math.sin(a) * ry * .2); g.lineTo(cx + Math.cos(a) * rx * .9, cy + Math.sin(a) * ry * .9); g.stroke(); }
    gr = g.createRadialGradient(cx, cy, ry * .2, cx, cy, rx); gr.addColorStop(0, 'rgba(255,230,170,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.283); g.fill();
    BG = c; return c;
  }
  function faroles(g, W, H, t) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const x = 20 + i * (W - 40) / 8, y = H * .3 + Math.sin(i / 8 * Math.PI) * H * .08 * 0 + (i / 8 - .5) ** 2 * -H * .3 + H * .075 + Math.sin(t * 1.6 + i) * 2, col = ['#FFCB3D', '#FF85B4', '#6CCBFF'][i % 3];
      g.globalAlpha = .55 + .25 * Math.sin(t * 3 + i * 1.7); g.drawImage(glow(col, 32), x - 16, y - 16, 32, 32); g.globalAlpha = 1; g.fillStyle = col; g.fillRect(x - 3, y - 4, 6, 8); }
    g.globalCompositeOperation = 'source-over';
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
.tzr .mk{display:flex;gap:4px}.tzr .mk canvas{border-radius:50%;background:#0E1A1F}
.tzr button{flex:none;min-height:48px;padding:0 16px;border-radius:16px;border:0;background:var(--luz);color:#0E1A1F;font:800 16px 'Bricolage Grotesque';cursor:pointer}
#sTzPel{padding:0;background:#0E1A1F}#tzCv{position:absolute;inset:0;width:100%;height:100%}
.tzpl{position:absolute;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));display:flex;gap:10px;z-index:3}
.tzpl>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;padding:8px 10px;border-radius:16px;background:rgba(14,26,31,.72);border:1px solid rgba(255,255,255,.08);backdrop-filter:blur(8px)}
.tzpl>div.r{align-items:flex-end;text-align:right}.tzpl b{font:800 15px 'Bricolage Grotesque';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.tzpl small{font-size:11.5px;color:var(--ink2)}
.tzpl .hp{width:100%;height:9px;border-radius:5px;background:#0E1A1F;overflow:hidden}.tzpl .hp i{display:block;height:100%;background:linear-gradient(90deg,#5AD594,#B6F09C);transition:width .25s}.tzpl .r .hp{direction:rtl}
.tzbar{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;gap:8px}
.tzlog{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:16px;background:rgba(14,26,31,.78);border:1px solid rgba(255,255,255,.08);min-height:66px;font-size:13.5px;line-height:1.3}
.tzlog p{margin:0;animation:tzIn .25s ease-out}.tzlog p:not(:last-child){opacity:.55}@keyframes tzIn{from{opacity:0;transform:translateY(6px)}}
.tzctl{display:flex;gap:8px}.tzctl button{flex:1;min-height:46px;border-radius:14px;border:1px solid var(--line);background:rgba(14,26,31,.78);color:var(--ink);font:800 15px 'Bricolage Grotesque';cursor:pointer}
.tzx{position:absolute;right:12px;top:calc(84px + env(safe-area-inset-top));z-index:3;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:rgba(14,26,31,.7);color:var(--ink);font-size:18px;cursor:pointer}
.tzov{position:absolute;inset:0;z-index:20;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:rgba(8,14,18,.82);backdrop-filter:blur(8px);text-align:center}
.tzov.on{display:flex}.tzov h2{margin:0;font:800 34px 'Bricolage Grotesque'}.tzov p{margin:0;color:var(--ink2);font-size:15px}
.tzov .tzTag{font:800 13px 'Bricolage Grotesque';letter-spacing:.1em}
.tzops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:420px}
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
`;
  document.head.appendChild(css);
  const PH0 = $('sRiv').parentNode, BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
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
  scr('sTorneo', `<div class="hd"><button type="button" class="back glass" data-go="menu" aria-label="Volver">${BACK}</button><h1 style="font-size:24px;flex:1">Copa del Tocón</h1><button type="button" class="back glass" id="tzQ" aria-label="¿Cómo se juega?">${IC.q('#EDF4F0')}</button></div><div id="tzMain" style="display:flex;flex-direction:column;gap:14px"></div>`);
  scr('sTzRiv', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Elegí rival</h1></div><p style="margin:0;color:var(--ink2);font-size:14px">Tu luciérnaga pelea sola. Mirá su nivel, su arma y sus compañeros antes de elegir.</p><div id="tzRivL" style="display:flex;flex-direction:column;gap:12px"></div><button type="button" class="btn alt" id="tzRivMas">Ver otras 3</button>`);
  scr('sTzLib', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">Tu colección</h1></div><div class="tzseg" role="tablist" id="tzLibT"><button type="button" data-t="h" class="on">Hechizos</button><button type="button" data-t="a">Armas</button><button type="button" data-t="m">Compañeros</button><button type="button" data-t="t">Talentos</button></div><div id="tzLibB" style="display:flex;flex-direction:column;gap:12px"></div>`);
  scr('sTzComo', `<div class="hd"><button type="button" class="back glass" data-go="sTorneo" aria-label="Volver">${BACK}</button><h1 style="font-size:24px">¿Cómo se juega?</h1></div>
<div class="tzc"><span style="font:800 12px 'Bricolage Grotesque';letter-spacing:.08em;color:#B48BFF">LA HISTORIA</span><p style="margin:0;font-size:14.5px;line-height:1.5">Cada noche, en el <b>Tocón</b> —un árbol viejo en el medio del bosque— las luciérnagas se juntan a medir su luz. Las abejas, las mariquitas y los escarabajos llegan con faroles a mirar. La que gana la Copa enciende el farol grande hasta la noche siguiente.</p></div>
${[['#FFCB3D', 'Tu luciérnaga pelea sola', 'Vos elegís el rival y mirás. Se acerca, pega cuerpo a cuerpo (con su arma o a aletazos), esquiva y contraataca.'], ['#B48BFF', 'Tus hechizos también sirven acá', 'Los 4 de tu defensa los tira desde lejos, cada tanto. Los consigue en cofres, en la tienda o subiendo de nivel.'], ['#FF85B4', 'Armas del bosque (solo en la Copa)', 'Espina, aguijón, bellota, pinza… Cada una pega distinto. Si la golpean fuerte, a veces se le cae.'], ['#FFD84D', 'Compañeros', 'Una abeja, hormigas o un escarabajo pelean a su lado (hasta 3). Son lo más difícil de conseguir.'], ['#5AD594', 'Subí de nivel y elegí', 'Ganar da 2 de experiencia y perder 1. En cada nivel elegís 1 de 2 premios.'], ['#6CCBFF', 'Peleas del día', '6 peleas por día suman experiencia (+2 si estudiaste 10 minutos). Después podés seguir por diversión.'], ['#FF8A5B', 'La Copa del día', '8 luciérnagas, 3 rondas. Si ganás las 3, copa en tu perfil y ◆ 30.']].map((p, i) => `<div class="tzpaso"><span style="background:${p[0]}">${i + 1}</span><div><b>${p[1]}</b><small>${p[2]}</small></div></div>`).join('')}
<button type="button" class="tzgo" data-go="sTorneo">¡A pelear!</button>`);
  const pel = document.createElement('div'); pel.id = 'sTzPel'; pel.className = 'scr';
  pel.innerHTML = `<canvas id="tzCv" aria-hidden="true"></canvas><div class="tzpl"><div><b id="tzAn">—</b><small id="tzAl"></small><span class="hp"><i id="tzAh" style="width:100%"></i></span></div><div class="r"><b id="tzBn">—</b><small id="tzBl"></small><span class="hp"><i id="tzBh" style="width:100%"></i></span></div></div>
<button type="button" class="tzx" id="tzSal" aria-label="Salir de la pelea">✕</button>
<div class="tzbar"><div class="tzlog" id="tzLog" aria-live="polite"></div><div class="tzctl"><button type="button" id="tzVel">×1</button><button type="button" id="tzSkip">Saltar al final</button></div></div>
<div class="tzov" id="tzFin"><span class="tzTag" id="tzFt"></span><h2 id="tzFh"></h2><p id="tzFp"></p><div style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:6px"><div class="tzxp"><i id="tzFx"></i></div><small id="tzFxs" style="color:var(--ink2)"></small></div><div style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px" id="tzFb"></div></div>
<div class="tzov" id="tzNiv"><span class="tzTag" style="color:#FFCB3D" id="tzNt">¡SUBISTE DE NIVEL!</span><h2 style="font-size:28px">Elegí 1 de 2 premios</h2><p>El otro puede volver a salir más adelante.</p><div class="tzops" id="tzOps"></div></div>`;
  PH0.appendChild(pel);

  /* ---------- estado ---------- */
  let T = null, RIV = [], COPA = null;
  async function cargar() { T = await TZ('estado'); return T; }
  function nombreYo() { return (YO && YO.yo && YO.yo.ln) || 'Tu luciérnaga'; }
  function kit(t, px) {
    const w = document.createElement('div'); w.className = 'tzkit';
    (t.arm || []).forEach(id => { const k = document.createElement('span'); k.className = 'k'; k.style.setProperty('--kc', ARMAS[id].c); k.title = ARMAS[id].n; k.appendChild(mini('arma', id, px)); w.appendChild(k); });
    (t.pet || []).forEach(id => { const k = document.createElement('span'); k.className = 'k'; k.style.setProperty('--kc', MASC[id].c); k.title = MASC[id].n; k.appendChild(mini('masc', id, px)); w.appendChild(k); });
    return w;
  }
  async function pintar() {
    await cargar(); const t = T, m = $('tzMain');
    const quedan = t.hoy.quedan, est = t.hoy.estudio;
    m.innerHTML = `<div class="tzh"><span id="tzPor"></span><div class="tx"><b>${esc(nombreYo())}</b><small>Nivel ${t.lv} de la Copa · ${t.w} victorias · ${t.copas} copa${t.copas === 1 ? '' : 's'}</small><div class="tzxp" role="img" aria-label="${t.xp} de ${t.need} de experiencia"><i style="width:${Math.min(100, t.xp / t.need * 100)}%"></i></div><small>${t.xp} de ${t.need} para el nivel ${t.lv + 1}</small></div></div>
<div class="tzst">${['fu', 'ag', 'ra', 'vi'].map(k => `<span><b style="background:${STN[k][1]}">${t[k]}</b>${STN[k][0]}</span>`).join('')}</div>
<div id="tzKit"></div>
<button type="button" class="tzgo${quedan ? '' : ' alt'}" id="tzPelear">Pelear<small>${quedan ? 'Te quedan ' + quedan + ' pelea' + (quedan === 1 ? '' : 's') + ' con experiencia hoy' : 'Hoy ya no suma experiencia · se juega por diversión'}</small></button>
${!est && quedan >= 0 ? `<p style="margin:-4px 0 0;font-size:13px;color:var(--ink3);text-align:center">Estudiá 10 minutos y sumás ${t.hoy.extra} peleas más con experiencia.</p>` : ''}
<div class="tzc"><div style="display:flex;align-items:center;gap:10px"><span style="flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#FFCB3D">${IC.copa('#0E1A1F')}</span><span style="flex:1"><b style="font:800 17px 'Bricolage Grotesque'">Copa del día</b><small style="display:block;color:var(--ink2);font-size:13px">${copaTxt(t.copa)}</small></span></div><div class="rd">${[0, 1, 2].map(i => `<i class="${i < t.copa.r ? 'ok' : t.copa.out && i === t.copa.r ? 'x' : ''}"></i>`).join('')}</div>${t.copa.gano || t.copa.out ? '' : `<button type="button" class="btn" id="tzCopa">${t.copa.on ? 'Pelear la ronda ' + (t.copa.r + 1) : 'Entrar a la copa'}</button>`}</div>
<div class="tzrow"><button type="button" class="tzt" id="tzLib" style="--oc:#B48BFF"><span class="o">${IC.libro('#0E1A1F')}</span><span><b>Tu colección</b><small style="display:block;color:var(--ink2);font-size:12.5px">${(YO && YO.h ? YO.h.length : 0)} de 50 hechizos</small></span></button><button type="button" class="tzt" id="tzComo" style="--oc:#6CCBFF"><span class="o">${IC.q('#0E1A1F')}</span><span><b>Cómo se juega</b><small style="display:block;color:var(--ink2);font-size:12.5px">y la historia</small></span></button></div>
${t.hist.length ? '<h3 style="margin:4px 0 -4px;font:800 14px Bricolage Grotesque;color:var(--ink3)">Últimas peleas</h3><div class="tzhist">' + t.hist.slice(0, 5).map(h => `<div><span>${h.c ? 'Copa · ' : ''}contra ${esc(h.ln)}</span><b class="${h.g ? 'g' : 'p'}">${h.g ? 'Ganó' : 'Perdió'}</b></div>`).join('') + '</div>' : ''}`;
    if (FF.yo) $('tzPor').appendChild(retrato('yo', 104, 104));
    const k = kit(t, 40); if (!t.arm.length && !t.pet.length) k.innerHTML = '<span class="k no" title="Arma"></span><span class="k no" title="Compañero"></span><small style="align-self:center;color:var(--ink3);font-size:13px">Armas y compañeros: se ganan subiendo de nivel</small>'; $('tzKit').appendChild(k);
    $('tzPelear').onclick = () => elegirRival();
    if ($('tzCopa')) $('tzCopa').onclick = () => copa();
    $('tzLib').onclick = () => { lib('h'); mostrar('sTzLib'); };
    $('tzComo').onclick = () => mostrar('sTzComo');
    if (t.pend) setTimeout(() => premios(t.pend, t.lv), 200);
  }
  function copaTxt(c) { if (c.gano) return '¡Ganaste la copa de hoy! Mañana hay otra.'; if (c.out) return 'Quedaste afuera en la ronda ' + (c.r + 1) + '. Mañana hay otra.'; if (c.on) return 'Ronda ' + (c.r + 1) + ' de 3 · ganá las 3 y te llevás ◆ 30'; return '8 luciérnagas, 3 rondas. Ganá las 3: copa y ◆ 30.'; }
  $('tzQ').onclick = () => mostrar('sTzComo');

  /* ---------- rivales ---------- */
  async function elegirRival(otros) {
    mostrar('sTzRiv'); $('tzRivL').innerHTML = '<p style="color:var(--ink2)">Buscando luciérnagas…</p>';
    const r = await TZ('rivales', !!otros).catch(() => ({ l: [] }));
    if (otros && r.sinCambios) { toast('Por hoy ya viste otras luciérnagas'); }
    if (r.l && r.l.length) RIV = r.l;
    $('tzRivMas').disabled = !r.cambios; $('tzRivMas').textContent = r.cambios ? 'Ver otras 3 · te quedan ' + r.cambios : 'Mañana hay otras';
    $('tzRivL').innerHTML = '';
    for (const x of RIV) {
      const d = document.createElement('div'); d.className = 'tzr';
      d.innerHTML = `<span class="por"></span><div class="tx"><b>${esc(x.ln)}</b><small>Nivel ${x.f.lv}${x.p ? ' · de ' + esc(x.p) : ''}</small><small>${['fu', 'ag', 'ra', 'vi'].map(k => STN[k][0].slice(0, 3) + ' ' + x.f[k]).join(' · ')}</small><div class="mk"></div></div><button type="button">Pelear</button>`;
      $('tzRivL').appendChild(d);
      (x.f.arm || []).slice(0, 3).forEach(id => d.querySelector('.mk').appendChild(mini('arma', id, 26)));
      (x.f.pet || []).forEach(id => d.querySelector('.mk').appendChild(mini('masc', id, 26)));
      d.querySelector('button').onclick = () => pelear(x, false);
      const key = 't:' + x.key; if (!FF[key] || FF[key]._av !== x.av) { registrar(key, x.av).then(() => { if (FF[key]) { FF[key]._av = x.av; d.querySelector('.por').appendChild(retrato(key, 68, 68)); } }); } else d.querySelector('.por').appendChild(retrato(key, 68, 68));
    }
    if (!RIV.length) $('tzRivL').innerHTML = '<p style="color:var(--ink2)">No encontramos rivales ahora. Probá en un rato.</p>';
  }
  $('tzRivMas').onclick = () => elegirRival(true);

  /* ---------- copa ---------- */
  async function copa() {
    const c = await TZ('copa', true); COPA = c;
    if (c.gano || c.out) { pintar(); return; }
    const L = await TZ('porKey', c.riv); const rival = L[c.r] || L.find(Boolean);
    if (!rival) { toast('No hay rivales para la copa todavía'); return; }
    const key = 't:' + rival.key; if (!FF[key]) await registrar(key, rival.av);
    pelear(rival, true);
  }

  /* =====================================================================
     MOTOR DE LA PELEA (reproduce los eventos)
     ===================================================================== */
  const cv = $('tzCv'); let g, W, H, raf = 0, on = false, last = 0, R = null; const P = new Parts(420);
  function nm(id) { const u = R.res.U[id]; return u.main ? u.n : (MASC[u.pet].n === 'Hormigas' ? 'Una hormiga' : MASC[u.pet].n); }
  function lugar(id) {
    const u = R.res.U[id], A = u.side === 'A', dir = A ? 1 : -1;
    if (u.main) return { x: W * (A ? .27 : .73), y: H * .62, dir, s: Math.min(.27, W / 1500) };
    const i = Object.keys(R.res.U).filter(k => R.res.U[k].side === u.side && !R.res.U[k].main).indexOf(id);
    return { x: W * (A ? .13 : .87) + dir * (i % 2) * 22 - dir * Math.floor(i / 2) * 6, y: H * .7 + (i % 3) * 14 - 10, dir, s: Math.min(1.15, W / 340) };
  }
  async function pelear(rival, enCopa) {
    if (!FF.yo) await registrar('yo', YO.yo.av);
    const t = T || await cargar(); const key = 't:' + rival.key; if (!FF[key]) await registrar(key, rival.av);
    caras('yo', YO.yo.av).catch(() => {}); caras(key, rival.av).catch(() => {});
    const yoD = { ln: nombreYo(), av: YO.yo.av, b: (YO.b && YO.b[YO.def] ? YO.b[YO.def].s : []), f: t.ficha };
    const seed = hs(rival.key + ':' + Date.now());
    const res = simular(yoD, rival, seed);
    R = { res, i: -1, t: 0, dur: 0, vel: 1, rival, key, enCopa, hp: res.ev.length ? Object.assign({}, res.ev[0].hp) : {}, anim: {}, txt: [], fin: false, ko: '', w: { A: '', B: '' }, shake: 0, nums: [], tt: 0 };
    for (const id in res.U) R.hp[id] = res.U[id].max;
    $('tzAn').textContent = yoD.ln; $('tzAl').textContent = 'Nivel ' + t.lv; $('tzBn').textContent = rival.ln; $('tzBl').textContent = 'Nivel ' + rival.f.lv;
    $('tzLog').innerHTML = ''; $('tzVel').textContent = '×1'; $('tzFin').classList.remove('on'); $('tzNiv').classList.remove('on');
    await full(true); mostrar('sTzPel'); ({ g, w: W, h: H } = setupCanvas(cv)); BG = null; P.a = [];
    log(enCopa ? `<b style="color:#FFCB3D">Copa del día · ronda ${(COPA ? COPA.r : 0) + 1}</b>` : `¡Empieza la pelea en el Tocón!`);
    on = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function log(h) { const L = $('tzLog'), p = document.createElement('p'); p.innerHTML = h; L.appendChild(p); while (L.children.length > 3) L.firstChild.remove(); }
  const B = (id) => `<b style="color:${R.res.U[id].side === 'A' ? '#FFCB3D' : '#FF85B4'}">${esc(nm(id))}</b>`;
  function texto(e) {
    switch (e.k) {
      case 'golpe': return e.esq ? `${B(e.b)} esquiva el golpe` : e.clon ? `¡Era un clon de ${B(e.b)}!` : e.falla ? `${B(e.a)} no ve nada y falla` : `${B(e.a)} pega con ${ARMAS[e.arma].n.toLowerCase()} · ${e.d}${e.crit ? ' ¡crítico!' : ''}`;
      case 'aletazo': return e.esq ? `${B(e.b)} esquiva el aletazo` : e.clon ? `¡Era un clon de ${B(e.b)}!` : e.falla ? `${B(e.a)} no ve nada y falla` : `${B(e.a)} tira una ${ELN[e.el].toLowerCase()} con las alas · ${e.d}${e.crit ? ' ¡crítico!' : ''}`;
      case 'pica': return e.esq ? `${B(e.b)} esquiva a ${B(e.a)}` : `${B(e.a)} ataca a ${B(e.b)} · ${e.d}${e.duerme ? ' y la duerme' : ''}`;
      case 'hech': { const s = SP[e.sp] || ULT[e.sp]; return `${B(e.a)} tira <b>${esc(s ? s.n : e.sp)}</b>` + (e.d ? ' · ' + e.d : '') + (e.cura ? ' · se cura ' + e.cura : '') + (e.sh ? ' · se cubre' : '') + (e.esq ? ' · ¡lo esquiva!' : '') + (e.clon ? ' · ¡le pega a un clon!' : ''); }
      case 'saca': return `${B(e.a)} saca ${ARMAS[e.arma].n.toLowerCase()}`;
      case 'cae': return `¡A ${B(e.a)} se le cae ${ARMAS[e.arma].n.toLowerCase()}!`;
      case 'contra': return `${B(e.a)} contraataca · ${e.d}`;
      case 'cura': return `${B(e.a)} cura a ${B(e.b)} · ${e.d}`;
      case 'aire': return `${B(e.a)} toma un segundo aire · +${e.d}`;
      case 'quema': return `${B(e.a)} se quema · ${e.d}`;
      case 'quieta': return `${B(e.a)} no se puede mover`;
      case 'muere': return `${B(e.a)} se retira de la pelea`;
      case 'fin': return e.gana === 'A' ? `<b style="color:#FFCB3D">¡Ganó ${esc(R.res.U.A0.n)}!</b>` : `<b style="color:#FF85B4">Ganó ${esc(R.res.U.B0.n)}</b>`;
    }
    return '';
  }
  const DUR = { golpe: .95, aletazo: .85, pica: .7, hech: 1.15, saca: .7, cae: .8, contra: .75, cura: .7, aire: .9, quema: .55, quieta: .5, muere: .7, fin: 1.6 };
  function siguiente() {
    R.i++; const e = R.res.ev[R.i]; if (!e) { terminar(); return; }
    R.e = e; R.t = 0; R.dur = DUR[e.k] || .8; R.pego = false; R.w = e.w || R.w;
    const tx = texto(e); if (tx) log(tx);
  }
  function impacto(e) {
    R.pego = true; R.hp = Object.assign({}, e.hp);
    if (e.b && e.d && !e.esq && !e.clon) { const l = lugar(e.b); R.anim[e.b] = { k: 'hit', t: 0 }; R.nums.push({ x: l.x, y: l.y - (R.res.U[e.b].main ? 110 : 30), v: '−' + e.d, c: e.crit ? '#FFE14D' : '#fff', t: 0, big: e.crit }); R.shake = Math.max(R.shake, e.crit ? 10 : 4); P.burst(l.x, l.y - (R.res.U[e.b].main ? 50 : 4), e.k === 'aletazo' ? ELC[e.el] : e.k === 'hech' ? (SP[e.sp] || ULT[e.sp] || {}).c || '#fff' : '#FFE9A0', e.crit ? 26 : 14, 240, .5, 9); vib(e.crit ? 30 : 10); }
    if (e.esq && e.b) { const l = lugar(e.b); R.anim[e.b] = { k: 'esq', t: 0 }; R.nums.push({ x: l.x, y: l.y - 120, v: '¡Esquiva!', c: '#6CCBFF', t: 0 }); }
    if (e.k === 'cura' || e.k === 'aire' || (e.k === 'hech' && e.cura)) { const id = e.k === 'cura' ? e.b : e.a, l = lugar(id); R.nums.push({ x: l.x, y: l.y - 110, v: '+' + (e.cura || e.d), c: '#5AD594', t: 0 }); P.burst(l.x, l.y - 40, '#5AD594', 18, 160, .6, 8); }
    if (e.k === 'quema') { const l = lugar(e.a); R.nums.push({ x: l.x, y: l.y - 110, v: '−' + e.d, c: '#FF8A5B', t: 0 }); P.burst(l.x, l.y - 30, '#FF8A5B', 10, 120, .4, 7); }
    if (e.k === 'cae') { const l = lugar(e.a); R.cae = { id: e.arma, x: l.x + l.dir * 40, y: l.y - 30, vx: -l.dir * 120, vy: -240, r: 0, t: 0 }; }
    if (e.k === 'saca') { const l = lugar(e.a); P.burst(l.x + l.dir * 40, l.y - 30, ARMAS[e.arma].c, 16, 160, .5, 8); }
    if (e.k === 'fin') { R.ko = e.gana === 'A' ? 'B0' : 'A0'; if (e.gana === 'A') for (let i = 0; i < 70; i++) P.add({ x: W / 2 + rnd(-40, 40), y: H * .3, vx: rnd(-260, 260), vy: rnd(-380, -80), g: 480, life: rnd(1, 1.8), size: rnd(4, 7), color: ['#FFCB3D', '#FF85B4', '#6FE3C1', '#4FB3FF'][i % 4], drag: .6 }); }
  }
  function paso(dt) {
    if (!R.e) siguiente(); if (!R.e) return;
    R.t += dt * R.vel; const e = R.e, k = R.t / R.dur;
    if (!R.pego && k >= (e.k === 'hech' ? .55 : e.k === 'golpe' || e.k === 'contra' || e.k === 'pica' ? .45 : e.k === 'aletazo' ? .5 : .3)) impacto(e);
    for (const id in R.anim) { R.anim[id].t += dt * R.vel; if (R.anim[id].t > .5) delete R.anim[id]; }
    if (R.cae) { R.cae.t += dt; R.cae.vy += 700 * dt; R.cae.x += R.cae.vx * dt; R.cae.y += R.cae.vy * dt; R.cae.r += dt * 9; if (R.cae.y > H * .8) R.cae = null; }
    for (const n of R.nums) n.t += dt; R.nums = R.nums.filter(n => n.t < 1);
    R.shake = Math.max(0, R.shake - dt * 30); P.step(dt * R.vel, 0);
    if (k >= 1) { if (e.k === 'fin') { R.e = null; R.i = R.res.ev.length; terminar(); return; } R.e = null; }
  }
  /* desplazamiento de cada uno según lo que está haciendo */
  function pose(id, t) {
    const l = lugar(id), e = R.e, o = { x: l.x, y: l.y, tilt: l.dir * .06, sx: 1, sy: 1, flap: 2.4, amp: .36, cara: null, a: 1, hit: 0, brazo: 0 };
    o.y += Math.sin(t * 2 + (l.dir > 0 ? 0 : 2)) * (R.res.U[id].main ? 6 : 4);
    if (e && R.t >= 0) {
      const k = Math.min(1, R.t / R.dur);
      if (e.a === id && (e.k === 'golpe' || e.k === 'pica' || e.k === 'contra')) { const tg = lugar(e.b), dist = (tg.x - l.x) * .55, a = k < .45 ? ease(k / .45) : 1 - ease((k - .45) / .55); o.x += dist * a; o.y += (tg.y - l.y) * .5 * a - Math.sin(a * Math.PI) * 24; o.tilt = l.dir * .25 * a; o.flap = 4.2; o.amp = .52; o.tilt = l.dir * (.06 + .28 * a); o.sx = 1 + .06 * a; o.sy = 1 - .05 * a; }
      if (e.a === id && e.k === 'aletazo') { const a = Math.sin(Math.min(1, k / .6) * Math.PI); o.x -= l.dir * 14 * a; o.flap = 5.2; o.amp = .66; o.sy = 1 + .05 * a; o.tilt = -l.dir * .12 * a; }
      if (e.a === id && e.k === 'hech') { const a = Math.sin(Math.min(1, k / .7) * Math.PI); o.y -= 18 * a; o.flap = 3.6; o.amp = .5; o.sx = 1 + .06 * a; }
      if (e.a === id && e.k === 'saca') o.tilt = -l.dir * .2 * Math.sin(k * Math.PI);
      if (e.a === id && e.k === 'quieta') o.x += Math.sin(t * 40) * 3;
    }
    const an = R.anim[id];
    if (an && an.k === 'hit') { const a = 1 - an.t / .5; o.x -= l.dir * 22 * a; o.tilt -= l.dir * .3 * a; o.hit = .6 * a; o.cara = 'hit'; o.sx *= 1 - .08 * a; }
    if (an && an.k === 'esq') { const a = Math.sin(an.t / .5 * Math.PI); o.x -= l.dir * 46 * a; o.y -= 26 * a; o.tilt -= l.dir * .4 * a; }
    const u = R.res.U[id], hp = R.hp[id] == null ? u.max : R.hp[id];
    if (!o.cara && u.main && hp / u.max < .3) o.cara = 'sad';
    if (R.ko && R.ko !== id && u.main && R.fin) o.cara = 'win';
    if (R.ko === id) { o.tilt = -l.dir * 1.2; o.y += 26; o.a = .85; o.cara = 'sad'; }
    if (!u.main && hp <= 0) o.a = Math.max(0, o.a - .7);
    return o;
  }
  function draw(t) {
    const sh = R.shake, ox = rnd(-sh, sh), oy = rnd(-sh, sh);
    g.save(); g.translate(ox, oy);
    g.drawImage(fondo(W, H), 0, 0, W, H); faroles(g, W, H, t);
    /* sombras */
    for (const id in R.res.U) { const l = lugar(id), u = R.res.U[id]; if (!u.main && (R.hp[id] || 0) <= 0) continue; g.fillStyle = 'rgba(30,15,5,.35)'; g.beginPath(); g.ellipse(l.x, l.y + (u.main ? 34 : 14), u.main ? 46 : 16, u.main ? 10 : 5, 0, 0, 6.283); g.fill(); }
    /* compañeros detrás */
    for (const id in R.res.U) { const u = R.res.U[id]; if (u.main) continue; const o = pose(id, t), l = lugar(id); if (o.a <= 0) continue; bicho(g, u.pet, o.x, o.y, l.s, t, l.dir, { a: o.a, hit: o.hit, ph: id.length }); }
    /* luciérnagas y armas */
    for (const id of ['A0', 'B0']) {
      const o = pose(id, t), l = lugar(id), key = id === 'A0' ? 'yo' : R.key, side = id[0], w = R.w[side];
      drawFF(g, key, o.x, o.y, l.s, t, { giro: l.dir, tilt: o.tilt, flap: o.flap, amp: o.amp, sx: o.sx, sy: o.sy, cara: o.cara, flash: o.hit });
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
    if (R.cae) arma(g, R.cae.id, R.cae.x, R.cae.y, 1, R.cae.r);
    /* efectos del evento actual */
    const e = R.e;
    if (e && (e.k === 'aletazo') && R.t / R.dur > .25 && R.t / R.dur < .7) {
      const a = lugar(e.a), b = lugar(e.b), k = (R.t / R.dur - .25) / .45, c = ELC[e.el];
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const kk = Math.min(1, k + i * .06), x = lerp(a.x, b.x, kk), y = lerp(a.y - 50, b.y - 50, kk) + (i - 1.5) * 12; g.strokeStyle = c; g.globalAlpha = .75 * (1 - k * .5); g.lineWidth = 4 - i * .6; g.beginPath(); g.arc(x - (b.x > a.x ? 18 : -18), y, 20, b.x > a.x ? -1 : Math.PI - 1, b.x > a.x ? 1 : Math.PI + 1); g.stroke(); }
      if (e.el === 'rayo') { g.strokeStyle = '#FFF6B0'; g.lineWidth = 2; g.beginPath(); let x = a.x, y = a.y - 50; g.moveTo(x, y); for (let i = 1; i <= 6; i++) { x = lerp(a.x, b.x, i / 6 * k); y = lerp(a.y - 50, b.y - 50, i / 6 * k) + rnd(-12, 12); g.lineTo(x, y); } g.stroke(); }
      g.drawImage(glow(c, 32), lerp(a.x, b.x, k) - 40, lerp(a.y, b.y, k) - 90, 80, 80); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (e && e.k === 'hech' && R.t / R.dur > .2 && R.t / R.dur < .62 && e.b) {
      const a = lugar(e.a), b = lugar(e.b), k = (R.t / R.dur - .2) / .42, s = SP[e.sp] || ULT[e.sp] || { c: '#fff' };
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) { const kk = Math.max(0, Math.min(1, k - i * .04)), x = lerp(a.x, b.x, kk), y = lerp(a.y - 60, b.y - 60, kk) - Math.sin(kk * Math.PI) * 60; g.globalAlpha = 1 - i / 9; g.drawImage(glow(s.c, 32), x - 18 + i, y - 18, 36, 36); }
      g.globalAlpha = 1; g.drawImage(core(32), lerp(a.x, b.x, k) - 8, lerp(a.y - 60, b.y - 60, k) - Math.sin(k * Math.PI) * 60 - 8, 16, 16); g.globalCompositeOperation = 'source-over';
    }
    if (e && e.k === 'hech' && R.t / R.dur < .5) { const a = lugar(e.a), s = SP[e.sp] || ULT[e.sp] || { c: '#fff' }; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6 * Math.sin(R.t / R.dur / .5 * Math.PI); g.strokeStyle = s.c; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, a.y + 30, 60, 14, 0, 0, 6.283); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    P.draw(g);
    g.textAlign = 'center';
    for (const n of R.nums) { const k = n.t; g.globalAlpha = 1 - Math.max(0, k - .6) / .4; g.font = '800 ' + (n.big ? 30 : 22) + 'px "Bricolage Grotesque",system-ui'; g.lineWidth = 5; g.strokeStyle = 'rgba(10,18,22,.85)'; const y = n.y - ease(Math.min(1, k * 1.4)) * 34; g.strokeText(n.v, n.x, y); g.fillStyle = n.c; g.fillText(n.v, n.x, y); }
    g.globalAlpha = 1; g.restore();
    /* vidas */
    const A0 = R.res.U.A0, B0 = R.res.U.B0;
    $('tzAh').style.width = Math.max(0, (R.hp.A0 == null ? A0.max : R.hp.A0) / A0.max * 100) + '%'; $('tzBh').style.width = Math.max(0, (R.hp.B0 == null ? B0.max : R.hp.B0) / B0.max * 100) + '%';
  }
  function loop(now) {
    if (!on) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; R.tt += dt;
    if (!R.fin) paso(dt); else { P.step(dt, 0); for (const id in R.anim) delete R.anim[id]; }
    draw(R.tt);
  }
  $('tzVel').onclick = () => { if (!R) return; R.vel = R.vel === 1 ? 2 : R.vel === 2 ? 4 : 1; $('tzVel').textContent = '×' + R.vel; };
  $('tzSkip').onclick = () => { if (!R || R.fin) return; const L = R.res.ev; R.i = L.length - 2; R.e = null; R.hp = Object.assign({}, L[L.length - 1].hp); R.w = L[L.length - 1].w; siguiente(); };
  $('tzSal').onclick = () => salir();
  async function terminar() {
    if (R.fin) return; R.fin = true;
    const gano = R.res.gana === 'A';
    setTimeout(async () => {
      const r = await TZ('resultado', { gano, ln: R.rival.ln, copa: R.enCopa }).catch(() => null);
      $('tzFt').textContent = R.enCopa ? 'COPA DEL DÍA' : 'COPA DEL TOCÓN'; $('tzFt').style.color = gano ? '#FFCB3D' : '#FF85B4';
      $('tzFh').textContent = gano ? '¡Victoria!' : 'Esta vez no';
      const st = r && r.estado ? r.estado : T; T = st;
      let p = r ? (r.xp ? '+' + r.xp + ' de experiencia' : 'Hoy ya no suma experiencia (se juega por diversión)') : '';
      if (r && r.copa) { if (r.copa.gano) p += ' · ¡Ganaste la copa!' + (r.diam ? ' +◆ ' + r.diam : ''); else if (r.copa.out) p += ' · Quedaste afuera de la copa'; else p += ' · Pasaste a la ronda ' + (r.copa.r + 1); }
      $('tzFp').textContent = p;
      $('tzFx').style.width = '0%'; requestAnimationFrame(() => { $('tzFx').style.width = Math.min(100, st.xp / st.need * 100) + '%'; });
      $('tzFxs').textContent = 'Nivel ' + st.lv + ' · ' + st.xp + ' de ' + st.need;
      const bs = $('tzFb'); bs.innerHTML = '';
      const btn = (t2, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t2; b.onclick = fn; bs.appendChild(b); };
      if (r && r.sube) btn('¡Subiste al nivel ' + r.lv + '! Elegí tu premio', 'btn', () => premios(st.pend, st.lv));
      else if (R.enCopa && r && r.copa && !r.copa.out && !r.copa.gano) btn('Pelear la ronda ' + (r.copa.r + 1), 'btn', () => { $('tzFin').classList.remove('on'); copa(); });
      else btn('Otra pelea', 'btn', () => { $('tzFin').classList.remove('on'); salir(true); });
      btn('Volver', 'btn alt', () => salir());
      $('tzFin').classList.add('on');
    }, 900);
  }
  function salir(otra) { on = false; cancelAnimationFrame(raf); full(false); $('tzFin').classList.remove('on'); $('tzNiv').classList.remove('on'); if (otra) elegirRival(); else { mostrar('sTorneo'); pintar(); } }

  /* ---------- premio al subir de nivel ---------- */
  function opHtml(o) {
    if (o.t === 'stat') return { c: STN[o.s][1], pill: 'ATRIBUTO', n: '+' + o.n + ' ' + STN[o.s][0] + (o.s2 ? ' · +' + o.n2 + ' ' + STN[o.s2][0] : ''), d: { fu: 'Pega más fuerte.', ag: 'Esquiva más y pega más seguido.', ra: 'Ataca más veces.', vi: 'Aguanta más golpes.' }[o.s], ic: IC[o.s](STN[o.s][1]) };
    if (o.t === 'arma') return { c: ARMAS[o.id].c, pill: 'ARMA', n: ARMAS[o.id].n, d: ARMAS[o.id].d, cv: ['arma', o.id] };
    if (o.t === 'masc') return { c: MASC[o.id].c, pill: 'COMPAÑERO', n: MASC[o.id].n + ' · ' + MASC[o.id].t, d: MASC[o.id].d, cv: ['masc', o.id] };
    if (o.t === 'tal') return { c: TAL[o.id].c, pill: 'TALENTO', n: TAL[o.id].n, d: TAL[o.id].d, ic: IC.tal(TAL[o.id].c) };
    const s = SP[o.id] || ULT[o.id] || { n: o.id, c: '#fff', d: '' }; return { c: s.c, pill: 'HECHIZO', n: s.n, d: s.d + ' (también para el Duelo)', ic: ico(o.id, s.c) };
  }
  function premios(L, lv) {
    if (!L || !L.length) return;
    if (!$('sTzPel').classList.contains('on')) { full(true); mostrar('sTzPel'); ({ g, w: W, h: H } = setupCanvas(cv)); g.drawImage(fondo(W, H), 0, 0, W, H); }
    $('tzFin').classList.remove('on'); $('tzNt').textContent = '¡SUBISTE AL NIVEL ' + lv + '!';
    const box = $('tzOps'); box.innerHTML = '';
    L.forEach((o, i) => {
      const h = opHtml(o), b = document.createElement('button'); b.type = 'button'; b.className = 'tzop'; b.style.setProperty('--oc', h.c);
      b.innerHTML = `<span class="pill">${h.pill}</span><span class="ic">${h.ic || ''}</span><b>${esc(h.n)}</b><small>${esc(h.d)}</small>`;
      if (h.cv) b.querySelector('.ic').appendChild(mini(h.cv[0], h.cv[1], 64));
      b.onclick = async () => { box.querySelectorAll('button').forEach(x => x.disabled = true); T = await TZ('elegir', i); toast('¡' + h.n + '!'); vib(30); $('tzNiv').classList.remove('on'); salir(); };
      box.appendChild(b);
    });
    $('tzNiv').classList.add('on');
  }

  /* ---------- tu colección: 50 hechizos, armas, compañeros y talentos ---------- */
  function lib(tab) {
    document.querySelectorAll('#tzLibT button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const box = $('tzLibB'), t = T || { arm: [], pet: [], tal: [] }; box.innerHTML = '';
    if (tab === 'h') {
      const tengo = new Set((YO && YO.h) || []), ids = Object.keys(SP).sort((a, b) => SP[a].q - SP[b].q).concat(Object.keys(ULT));
      box.innerHTML = `<p style="margin:0;color:var(--ink2);font-size:14px">Tenés <b style="color:var(--ink)">${ids.filter(i => tengo.has(i)).length} de ${ids.length}</b>. Los oscuros se consiguen en cofres, en la tienda (Grimorio) o subiendo de nivel en la Copa. Sirven en el Duelo y en la Copa.</p><div class="tzdet" id="tzDet"><span class="o"></span><span><b>Tocá un hechizo</b><small>para ver qué hace.</small></span></div><div class="tzlib">${ids.map(id => { const s = SP[id] || ULT[id]; return `<button type="button" class="tzs${tengo.has(id) ? '' : ' no'}${ULT[id] ? ' u' : ''}" data-s="${id}" style="--rc:${RCOL[s.q]}" aria-label="${esc(s.n)}${tengo.has(id) ? '' : ', no lo tenés'}">${ico(id, s.c)}</button>`; }).join('')}</div>`;
      box.querySelector('.tzlib').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; box.querySelectorAll('.tzs.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); const id = b.dataset.s, s = SP[id] || ULT[id], d = $('tzDet'); d.style.setProperty('--rc', RCOL[s.q]); d.innerHTML = `<span class="o">${ico(id, s.c)}</span><span><b>${esc(s.n)}</b> <em style="color:${RCOL[s.q]}">${RNOM[s.q]}${ULT[id] ? ' · Definitivo' : ''}</em><small>${esc(s.d)}</small><em style="color:${tengo.has(id) ? '#5AD594' : 'var(--ink3)'}">${tengo.has(id) ? 'Lo tenés' : 'Todavía no lo tenés'}</em></span>`; };
      return;
    }
    const M2 = tab === 'a' ? ARMAS : tab === 'm' ? MASC : TAL, mio = new Set(tab === 'a' ? t.arm : tab === 'm' ? t.pet : t.tal);
    const intro = { a: 'Solo en la Copa. Se ganan subiendo de nivel.', m: 'Pelean a su lado (hasta 3). Son lo más difícil de conseguir.', t: 'Habilidades especiales de tu luciérnaga.' }[tab];
    box.innerHTML = `<p style="margin:0;color:var(--ink2);font-size:14px">${intro} Tenés <b style="color:var(--ink)">${Object.keys(M2).filter(k => mio.has(k)).length} de ${Object.keys(M2).length}</b>.</p>`;
    Object.keys(M2).sort((a, b) => M2[a].q - M2[b].q).forEach(id => {
      const x = M2[id], d = document.createElement('div'); d.className = 'tzli' + (mio.has(id) ? '' : ' no'); d.style.setProperty('--oc', x.c);
      d.innerHTML = `<span class="o">${tab === 't' ? IC.tal(x.c) : ''}</span><div class="tx"><b>${esc(x.n)}</b><span class="rol">${tab === 'm' ? x.rol.toUpperCase() : RNOM[x.q].toUpperCase()}</span><small>${esc(x.d)}${mio.has(id) ? '' : ' · Todavía no lo tenés'}</small></div>`;
      if (tab !== 't') d.querySelector('.o').appendChild(mini(tab === 'a' ? 'arma' : 'masc', id, 48)); else d.querySelector('.o svg').style.cssText = 'width:30px;height:30px';
      box.appendChild(d);
    });
  }
  $('tzLibT').onclick = e => { const b = e.target.closest('[data-t]'); if (b) lib(b.dataset.t); };

  /* ---------- entrada desde la portada de las Arenas ---------- */
  async function abrir() { if (!FF.yo && YO && YO.yo) await registrar('yo', YO.yo.av); mostrar('sTorneo'); pintar(); TZ('visto').catch(() => {}); }
  function atras() {
    if ($('tzNiv').classList.contains('on')) return true;
    if (on || $('sTzPel').classList.contains('on')) { salir(); return true; }
    for (const id of ['sTzRiv', 'sTzLib', 'sTzComo']) if ($(id).classList.contains('on')) { mostrar('sTorneo'); pintar(); return true; }
    return false;
  }
  return { abrir, atras, simular, activo: () => on, _R: () => R, ARMAS, MASC, TAL };
})();
