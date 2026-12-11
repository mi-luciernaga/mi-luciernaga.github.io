/* Mi Luciérnaga · Arenas · animaciones por cuadros clave de la luchadora y de la Mantis. */
(function () {
'use strict';
/* =====================================================================
   ANIMACIONES · cuadros clave (ángulos en grados, sumados a la pose de reposo)
   Mirando a la derecha: brazos y piernas con ángulo negativo van hacia adelante;
   torso y cabeza con ángulo positivo se inclinan hacia adelante.
   Cada ataque: anticipación → impacto (evento) → seguimiento → recuperación.
   ===================================================================== */
const GUARD = { armNu: -40, armNl: -70, weapon: 40, armFu: -24, armFl: -64, legNu: -16, legNl: 12, legFu: 18, legFl: -4, torso: 4, head: -4 };
const FISTS = { armNu: -52, armNl: -96, weapon: 0, armFu: -30, armFl: -98, legNu: -16, legNl: 12, legFu: 18, legFl: -4, torso: 4, head: -4 };

function mkClips(G, sfx) {
  const C = {};
  C['idle' + sfx] = { dur: 1.6, loop: true, flap: 2, flapAmp: 12, face: [[0, 'neutra']], k: {
    root: { y: [[0, 2], [.8, -1], [1.6, 2]] }, torso: { r: [[0, G.torso], [.8, G.torso + 3], [1.6, G.torso]] },
    head: { r: [[0, G.head], [.8, G.head + 3], [1.6, G.head]] }, abd: { r: [[0, 0], [.8, 5], [1.6, 0]] },
    armNu: { r: [[0, G.armNu], [.8, G.armNu - 4], [1.6, G.armNu]] }, armNl: { r: [[0, G.armNl], [.8, G.armNl + 4], [1.6, G.armNl]] },
    weapon: { r: [[0, G.weapon], [.8, G.weapon - 4], [1.6, G.weapon]] },
    armFu: { r: [[0, G.armFu], [.8, G.armFu - 4], [1.6, G.armFu]] }, armFl: { r: [[0, G.armFl]] },
    legNu: { r: [[0, G.legNu]] }, legNl: { r: [[0, G.legNl]] }, legFu: { r: [[0, G.legFu]] }, legFl: { r: [[0, G.legFl]] }
  } };
  C['run' + sfx] = { dur: .42, loop: true, flap: 5, flapAmp: 20, face: [[0, 'fiera']], k: {
    root: { y: [[0, 0], [.105, -8], [.21, 0], [.315, -8], [.42, 0]] }, torso: { r: [[0, 16]] }, head: { r: [[0, -12]] },
    legNu: { r: [[0, -42], [.21, 32], [.42, -42]] }, legNl: { r: [[0, 18], [.105, 64], [.21, 10], [.315, 24], [.42, 18]] },
    legFu: { r: [[0, 32], [.21, -42], [.42, 32]] }, legFl: { r: [[0, 10], [.21, 18], [.315, 64], [.42, 10]] },
    armFu: { r: [[0, -46], [.21, 26], [.42, -46]] }, armFl: { r: [[0, -60]] },
    armNu: { r: [[0, G.armNu + 8], [.21, G.armNu - 12], [.42, G.armNu + 8]] }, armNl: { r: [[0, G.armNl + 10]] }, weapon: { r: [[0, G.weapon + 14]] },
    abd: { r: [[0, -8], [.21, 4], [.42, -8]] }
  } };
  C['hurt' + sfx] = { dur: .55, flap: 4, flapAmp: 18, face: [[0, 'dolor'], [.46, 'fiera']], k: {
    root: { x: [[0, 0], [.07, -16, 'out'], [.55, 0]] }, torso: { r: [[0, G.torso], [.07, -20, 'out'], [.55, G.torso]], sy: [[0, 1], [.06, .9], [.18, 1.04], [.3, 1]], sx: [[0, 1], [.06, 1.08], [.18, .97], [.3, 1]] },
    head: { r: [[0, G.head], [.07, -20, 'out'], [.55, G.head]] }, abd: { r: [[0, 0], [.07, -16], [.55, 0]] },
    armNu: { r: [[0, G.armNu], [.07, G.armNu + 34], [.55, G.armNu]] }, armNl: { r: [[0, G.armNl], [.07, G.armNl + 30], [.55, G.armNl]] }, weapon: { r: [[0, G.weapon]] },
    armFu: { r: [[0, G.armFu], [.07, 34], [.55, G.armFu]] }, armFl: { r: [[0, G.armFl], [.07, -30], [.55, G.armFl]] },
    legNu: { r: [[0, G.legNu], [.07, -34], [.55, G.legNu]] }, legNl: { r: [[0, G.legNl], [.07, 26], [.55, G.legNl]] },
    legFu: { r: [[0, G.legFu], [.07, 26], [.55, G.legFu]] }, legFl: { r: [[0, G.legFl]] }
  } };
  C['dodge' + sfx] = { dur: .62, flap: 7, flapAmp: 26, face: [[0, 'fiera']], k: {
    root: { x: [[0, 0], [.2, -52, 'out'], [.42, -48], [.62, 0]], y: [[0, 0], [.1, -34, 'out'], [.2, 0, 'in'], [.62, 0]] },
    torso: { r: [[0, G.torso], [.1, -18], [.3, -6], [.62, G.torso]] }, head: { r: [[0, G.head], [.1, 10], [.62, G.head]] },
    legNu: { r: [[0, G.legNu], [.1, -56], [.2, G.legNu], [.62, G.legNu]] }, legNl: { r: [[0, G.legNl], [.1, 80], [.2, G.legNl]] },
    legFu: { r: [[0, G.legFu], [.1, -24], [.2, G.legFu]] }, legFl: { r: [[0, G.legFl], [.1, 70], [.2, G.legFl]] },
    armNu: { r: [[0, G.armNu], [.1, G.armNu + 20], [.62, G.armNu]] }, armNl: { r: [[0, G.armNl]] }, weapon: { r: [[0, G.weapon]] },
    armFu: { r: [[0, G.armFu], [.1, 20], [.62, G.armFu]] }, armFl: { r: [[0, G.armFl]] }
  } };
  C['hop' + sfx] = { dur: .5, flap: 6, flapAmp: 24, face: [[0, 'fiera']], k: {
    root: { y: [[0, 0], [.25, -36, 'out'], [.5, 0, 'in']] }, torso: { r: [[0, G.torso], [.25, -8], [.5, G.torso]] },
    legNu: { r: [[0, G.legNu], [.25, -50], [.5, G.legNu]] }, legNl: { r: [[0, G.legNl], [.25, 70], [.5, G.legNl]] },
    legFu: { r: [[0, G.legFu], [.25, -20], [.5, G.legFu]] }, legFl: { r: [[0, G.legFl], [.25, 64], [.5, G.legFl]] },
    armNu: { r: [[0, G.armNu]] }, armNl: { r: [[0, G.armNl]] }, weapon: { r: [[0, G.weapon]] }, armFu: { r: [[0, G.armFu]] }, armFl: { r: [[0, G.armFl]] }
  } };
  C['ko' + sfx] = { dur: 1.3, flap: .6, flapAmp: 4, face: [[0, 'dolor'], [.4, 'ko']], k: {
    root: { x: [[0, 0], [.15, -26, 'out'], [.9, -44], [1.3, -46]], y: [[0, 0], [.15, -16], [.55, 0, 'in'], [1.3, 2]], r: [[0, 0], [.15, -10], [.6, -64, 'in'], [.85, -84, 'out'], [1, -80], [1.3, -82]] },
    torso: { r: [[0, G.torso], [.15, -22], [1.3, -4]] }, head: { r: [[0, G.head], [.3, -24], [.9, -6], [1.3, -10]] },
    armNu: { r: [[0, G.armNu], [.4, 26], [1.3, -16]] }, armNl: { r: [[0, G.armNl], [1.3, -16]] }, weapon: { r: [[0, G.weapon], [1.3, 120]] },
    armFu: { r: [[0, G.armFu], [.4, 30], [1.3, 0]] }, armFl: { r: [[0, G.armFl], [1.3, -10]] },
    legNu: { r: [[0, G.legNu], [.6, -54], [1.3, -36]] }, legNl: { r: [[0, G.legNl], [1.3, 40]] },
    legFu: { r: [[0, G.legFu], [.6, -20], [1.3, -10]] }, legFl: { r: [[0, G.legFl], [1.3, 30]] },
    wingN: { r: [[0, 0], [1.3, 36]] }, wingF: { r: [[0, 0], [1.3, 30]] }, abd: { r: [[0, 0], [1.3, 10]] }
  } };
  C['victory' + sfx] = { dur: 1.1, loop: true, flap: 3.4, flapAmp: 20, face: [[0, 'feliz']], k: {
    root: { y: [[0, 0], [.25, -28, 'out'], [.5, 0, 'in'], [1.1, 0]] }, torso: { r: [[0, -4], [.25, -9], [.5, -4]] }, head: { r: [[0, -12], [.25, -16], [.5, -12]] },
    armNu: { r: [[0, -166], [.55, -174], [1.1, -166]] }, armNl: { r: [[0, -6]] }, weapon: { r: [[0, 86]] },
    armFu: { r: [[0, -140], [.55, -152], [1.1, -140]] }, armFl: { r: [[0, -24]] },
    legNu: { r: [[0, -10], [.25, -40], [.5, -10]] }, legNl: { r: [[0, 6], [.25, 56], [.5, 6]] },
    legFu: { r: [[0, 10], [.25, -16], [.5, 10]] }, legFl: { r: [[0, -2], [.25, 50], [.5, -2]] }
  } };
  return C;
}
const CLIPS = Object.assign({}, mkClips(GUARD, ''), mkClips(FISTS, '_u'));

/* ataques con arma: Espina de rosa (corte de arriba hacia adelante y remate ascendente) */
CLIPS.slash = { dur: .72, flap: 3, flapAmp: 16, trail: [.15, .38], ev: [[.27, 'impacto']], face: [[0, 'fiera'], [.12, 'grito'], [.52, 'fiera']], k: {
  root: { x: [[0, 0], [.16, -8, 'out'], [.26, 30, 'in'], [.45, 36], [.72, 0]], y: [[0, 2], [.16, 4], [.26, -2], [.72, 2]] },
  torso: { r: [[0, 4], [.16, -12, 'out'], [.26, 18, 'in'], [.45, 22], [.72, 4]] }, head: { r: [[0, -4], [.16, 8], [.26, -10], [.45, -8], [.72, -4]] },
  armNu: { r: [[0, -40], [.16, -200, 'out'], [.26, -36, 'in'], [.45, -16], [.72, -40]] }, armNl: { r: [[0, -70], [.16, -30], [.26, -8, 'in'], [.45, -20], [.72, -70]] },
  weapon: { r: [[0, 40], [.16, 84], [.26, 74, 'in'], [.45, 92], [.72, 40]] },
  armFu: { r: [[0, -24], [.16, -64], [.26, 30], [.72, -24]] }, armFl: { r: [[0, -64], [.26, -30], [.72, -64]] },
  legNu: { r: [[0, -16], [.16, -22], [.26, -42], [.45, -42], [.72, -16]] }, legNl: { r: [[0, 12], [.26, 30], [.72, 12]] },
  legFu: { r: [[0, 18], [.26, 36], [.72, 18]] }, legFl: { r: [[0, -4], [.26, 10], [.72, -4]] }, abd: { r: [[0, 0], [.16, -10], [.26, 14], [.72, 0]] }
} };
CLIPS.slash2 = { dur: .84, flap: 5, flapAmp: 22, trail: [.2, .4], ev: [[.31, 'impacto']], face: [[0, 'fiera'], [.16, 'grito'], [.6, 'fiera']], k: {
  root: { x: [[0, 0], [.2, -6, 'out'], [.3, 30, 'in'], [.84, 18]], y: [[0, 2], [.2, 8, 'out'], [.32, -30, 'out'], [.6, 0, 'in'], [.84, 0]] },
  torso: { r: [[0, 4], [.2, 22, 'out'], [.3, -14, 'in'], [.84, 4]] }, head: { r: [[0, -4], [.2, 10], [.3, -16], [.84, -4]] },
  armNu: { r: [[0, -40], [.2, 40, 'out'], [.3, -168, 'in'], [.5, -176], [.84, -40]] }, armNl: { r: [[0, -70], [.2, -20], [.3, -10], [.84, -70]] },
  weapon: { r: [[0, 40], [.2, 100], [.3, 70, 'in'], [.5, 60], [.84, 40]] },
  armFu: { r: [[0, -24], [.2, 30], [.3, -90], [.84, -24]] }, armFl: { r: [[0, -64], [.3, -20], [.84, -64]] },
  legNu: { r: [[0, -16], [.2, -40], [.32, -50], [.6, -16]] }, legNl: { r: [[0, 12], [.2, 50], [.32, 60], [.6, 12]] },
  legFu: { r: [[0, 18], [.2, 30], [.32, -10], [.6, 18]] }, legFl: { r: [[0, -4], [.32, 50], [.6, -4]] }
} };
/* sin arma: puñetazo con guante y aletazo (ráfaga con las alas) */
CLIPS.punch = { dur: .62, flap: 3, flapAmp: 16, ev: [[.22, 'impacto']], face: [[0, 'fiera'], [.1, 'grito'], [.45, 'fiera']], k: {
  root: { x: [[0, 0], [.12, -8, 'out'], [.22, 26, 'in'], [.4, 26], [.62, 0]], y: [[0, 2]] },
  torso: { r: [[0, 4], [.12, -10, 'out'], [.22, 18, 'in'], [.62, 4]] }, head: { r: [[0, -4], [.12, 4], [.22, -10], [.62, -4]] },
  armNu: { r: [[0, -52], [.12, 4, 'out'], [.22, -92, 'in'], [.4, -88], [.62, -52]] }, armNl: { r: [[0, -96], [.12, -112], [.22, -2, 'in'], [.4, -6], [.62, -96]] },
  armFu: { r: [[0, -30], [.22, 14], [.62, -30]] }, armFl: { r: [[0, -98], [.22, -70], [.62, -98]] },
  legNu: { r: [[0, -16], [.22, -42], [.62, -16]] }, legNl: { r: [[0, 12], [.22, 24], [.62, 12]] }, legFu: { r: [[0, 18], [.22, 32], [.62, 18]] }, legFl: { r: [[0, -4]] }
} };
CLIPS.gust = { dur: 1.0, flap: .8, flapAmp: 4, ev: [[.44, 'viento']], face: [[0, 'fiera'], [.3, 'grito'], [.7, 'fiera']], k: {
  root: { y: [[0, 2], [.3, -18, 'out'], [.46, -8], [1, 2]] }, torso: { r: [[0, 4], [.3, -14, 'out'], [.46, 18, 'in'], [1, 4]] },
  head: { r: [[0, -4], [.3, 8], [.46, -12], [1, -4]] },
  wingN: { r: [[0, 0], [.3, 34, 'out'], [.46, -42, 'in'], [.7, -14], [1, 0]], sx: [[0, 1], [.3, 1.06], [.46, .72, 'in'], [.7, .95], [1, 1]] },
  wingF: { r: [[0, 0], [.3, 30, 'out'], [.46, -46, 'in'], [.7, -16], [1, 0]], sx: [[0, 1], [.3, 1.04], [.46, .7, 'in'], [.7, .95], [1, 1]] },
  armNu: { r: [[0, -52], [.3, -130], [.46, -70], [1, -52]] }, armNl: { r: [[0, -96], [.3, -30], [.46, -40], [1, -96]] },
  armFu: { r: [[0, -30], [.3, -120], [.46, -60], [1, -30]] }, armFl: { r: [[0, -98], [.3, -30], [1, -98]] },
  legNu: { r: [[0, -16], [.3, -30], [1, -16]] }, legNl: { r: [[0, 12], [.3, 40], [1, 12]] }, legFu: { r: [[0, 18], [.3, 4], [1, 18]] }, legFl: { r: [[0, -4], [.3, 30], [1, -4]] }
} };

/* MANTIS */
CLIPS.m_idle = { dur: 1.8, loop: true, k: {
  root: { y: [[0, 0], [.9, -3], [1.8, 0]] }, thorax: { r: [[0, 0], [.9, 4], [1.8, 0]] }, head: { r: [[0, -4], [.9, 6], [1.8, -4]] },
  femN: { r: [[0, -22], [.9, -28], [1.8, -22]] }, tibN: { r: [[0, -8], [.9, -14], [1.8, -8]] },
  femF: { r: [[0, -16], [.9, -22], [1.8, -16]] }, tibF: { r: [[0, -8], [.9, -12], [1.8, -8]] }, body: { r: [[0, 0], [.9, -1.5], [1.8, 0]] }
} };
CLIPS.m_run = { dur: .36, loop: true, k: {
  root: { y: [[0, 0], [.09, -6], [.18, 0], [.27, -6], [.36, 0]] }, thorax: { r: [[0, 12]] }, head: { r: [[0, -10]] },
  femN: { r: [[0, -30]] }, tibN: { r: [[0, -10]] }, femF: { r: [[0, -24]] }, tibF: { r: [[0, -10]] },
  legN1: { r: [[0, -18], [.18, 18], [.36, -18]] }, legF1: { r: [[0, 18], [.18, -18], [.36, 18]] },
  legN2: { r: [[0, 14], [.18, -14], [.36, 14]] }, legF2: { r: [[0, -14], [.18, 14], [.36, -14]] }
} };
CLIPS.m_strike = { dur: .82, trail: [.27, .46], ev: [[.36, 'impacto']], k: {
  root: { x: [[0, 0], [.26, -12, 'out'], [.36, 36, 'in'], [.56, 40], [.82, 0]], y: [[0, 0], [.26, 2], [.36, -6], [.82, 0]] },
  body: { r: [[0, 0], [.26, 4], [.36, -6], [.82, 0]] },
  thorax: { r: [[0, 0], [.26, -24, 'out'], [.36, 28, 'in'], [.56, 24], [.82, 0]] }, head: { r: [[0, -4], [.26, -14], [.36, 16], [.82, -4]] },
  femN: { r: [[0, -22], [.26, -76, 'out'], [.36, 30, 'in'], [.56, 36], [.82, -22]] }, tibN: { r: [[0, -8], [.26, -34], [.36, 118, 'in'], [.56, 110], [.82, -8]] },
  femF: { r: [[0, -16], [.28, -60, 'out'], [.4, 20, 'in'], [.82, -16]] }, tibF: { r: [[0, -8], [.28, -30], [.4, 90, 'in'], [.82, -8]] },
  legN1: { r: [[0, 0], [.36, -20], [.82, 0]] }, legN2: { r: [[0, 0], [.36, 16], [.82, 0]] }
} };
CLIPS.m_cheer = { dur: .8, loop: true, k: {
  root: { y: [[0, 0], [.2, -22, 'out'], [.4, 0, 'in'], [.8, 0]] }, thorax: { r: [[0, -6], [.2, -12], [.4, -6]] }, head: { r: [[0, -10], [.2, -16], [.4, -10]] },
  femN: { r: [[0, -84], [.4, -64], [.8, -84]] }, tibN: { r: [[0, -36], [.4, -20], [.8, -36]] },
  femF: { r: [[0, -70], [.4, -56], [.8, -70]] }, tibF: { r: [[0, -30]] }
} };

/* hechizos: canalizar (brazos y antenas cargan la luz) y soltar hacia adelante */
function mkCast(G, sfx) {
  CLIPS['cast' + sfx] = { dur: 1.15, flap: 3, flapAmp: 16, ev: [[.6, 'soltar']], face: [[0, 'fiera'], [.45, 'grito'], [.85, 'fiera']], k: {
    root: { y: [[0, 2], [.45, -14, 'out'], [.62, -4], [1.15, 2]], x: [[0, 0], [.45, -8], [.62, 10, 'in'], [1.15, 0]] },
    torso: { r: [[0, G.torso], [.45, -12, 'out'], [.62, 14, 'in'], [1.15, G.torso]] }, head: { r: [[0, G.head], [.45, 10], [.62, -10], [1.15, G.head]] },
    armNu: { r: [[0, G.armNu], [.45, -150, 'out'], [.62, -96, 'in'], [.9, -90], [1.15, G.armNu]] }, armNl: { r: [[0, G.armNl], [.45, -20], [.62, -6], [1.15, G.armNl]] },
    weapon: { r: [[0, G.weapon], [.45, 60], [1.15, G.weapon]] },
    armFu: { r: [[0, G.armFu], [.45, -140, 'out'], [.62, -84, 'in'], [1.15, G.armFu]] }, armFl: { r: [[0, G.armFl], [.45, -20], [.62, -10], [1.15, G.armFl]] },
    legNu: { r: [[0, G.legNu], [.45, -8], [.62, -34], [1.15, G.legNu]] }, legNl: { r: [[0, G.legNl], [.62, 22], [1.15, G.legNl]] },
    legFu: { r: [[0, G.legFu], [.62, 30], [1.15, G.legFu]] }, legFl: { r: [[0, G.legFl]] }
  } };
}
mkCast(GUARD, ''); mkCast(FISTS, '_u');

/* ---------- ataques según el arma (entrega 3) ---------- */
const LEGS_LUNGE = t => ({ legNu: { r: [[0, -16], [t, -46], [t + .38, -16]] }, legNl: { r: [[0, 12], [t, 36], [t + .38, 12]] }, legFu: { r: [[0, 18], [t, 40], [t + .38, 18]] }, legFl: { r: [[0, -4], [t, 8], [t + .38, -4]] } });
/* estocada: Pluma y Aguijón (la hoja va horizontal hacia adelante) */
CLIPS.stab = { dur: .62, flap: 3, flapAmp: 16, trail: [.14, .3], ev: [[.24, 'impacto']], face: [[0, 'fiera'], [.1, 'grito'], [.45, 'fiera']], k: Object.assign({
  root: { x: [[0, 0], [.14, -10, 'out'], [.24, 38, 'in'], [.4, 40], [.62, 0]], y: [[0, 2]] },
  torso: { r: [[0, 4], [.14, -8, 'out'], [.24, 20, 'in'], [.62, 4]] }, head: { r: [[0, -4], [.14, 4], [.24, -8], [.62, -4]] },
  armNu: { r: [[0, -40], [.14, 10, 'out'], [.24, -82, 'in'], [.4, -80], [.62, -40]] }, armNl: { r: [[0, -70], [.14, -100], [.24, -8, 'in'], [.4, -10], [.62, -70]] },
  weapon: { r: [[0, 40], [.14, 90], [.4, 90], [.62, 40]] }, armFu: { r: [[0, -24], [.24, 40], [.62, -24]] }, armFl: { r: [[0, -64], [.24, -20], [.62, -64]] }
}, LEGS_LUNGE(.24)) };
/* golpe pesado: Bellota y Piedrita (se levanta por detrás y cae contra el piso) */
CLIPS.heavy = { dur: .92, flap: 2, flapAmp: 12, trail: [.34, .5], ev: [[.44, 'impacto']], face: [[0, 'fiera'], [.26, 'grito'], [.62, 'fiera']], k: Object.assign({
  root: { x: [[0, 0], [.3, -10, 'out'], [.44, 26, 'in'], [.62, 28], [.92, 0]], y: [[0, 2], [.3, -8], [.44, 6, 'in'], [.62, 4], [.92, 2]] },
  torso: { r: [[0, 4], [.3, -18, 'out'], [.44, 26, 'in'], [.62, 24], [.92, 4]], sy: [[0, 1], [.44, 1], [.48, .9], [.6, 1]], sx: [[0, 1], [.44, 1], [.48, 1.08], [.6, 1]] },
  head: { r: [[0, -4], [.3, 10], [.44, -14], [.92, -4]] },
  armNu: { r: [[0, -40], [.3, -210, 'out'], [.44, -44, 'in'], [.62, -36], [.92, -40]] }, armNl: { r: [[0, -70], [.3, -20], [.44, -6], [.92, -70]] },
  weapon: { r: [[0, 40], [.3, 70], [.44, 66, 'in'], [.62, 78], [.92, 40]] },
  armFu: { r: [[0, -24], [.3, -180, 'out'], [.44, -30, 'in'], [.92, -24]] }, armFl: { r: [[0, -64], [.3, -30], [.92, -64]] }
}, { legNu: { r: [[0, -16], [.44, -40], [.92, -16]] }, legNl: { r: [[0, 12], [.44, 30], [.92, 12]] }, legFu: { r: [[0, 18], [.44, 34], [.92, 18]] }, legFl: { r: [[0, -4], [.44, 10], [.92, -4]] } }) };
/* giro de bastón: Ramita (una vuelta entera y golpe) */
CLIPS.staff = { dur: .72, flap: 4, flapAmp: 18, trail: [.1, .34], ev: [[.3, 'impacto']], face: [[0, 'fiera'], [.14, 'grito'], [.5, 'fiera']], k: Object.assign({
  root: { x: [[0, 0], [.1, -6], [.3, 30, 'in'], [.46, 30], [.72, 0]] }, torso: { r: [[0, 4], [.1, -6], [.3, 18], [.72, 4]] },
  armNu: { r: [[0, -40], [.1, -60], [.3, -76], [.46, -70], [.72, -40]] }, armNl: { r: [[0, -70], [.3, -24], [.72, -70]] },
  weapon: { r: [[0, 40], [.08, 10, 'out'], [.3, 400, 'in'], [.46, 418], [.72, 400]] },
  armFu: { r: [[0, -24], [.3, 30], [.72, -24]] }, armFl: { r: [[0, -64]] }
}, LEGS_LUNGE(.3)) };
/* tenaza: Pinza de escarabajo (adelante, aprieta y sacude) */
CLIPS.claw = { dur: .72, flap: 3, flapAmp: 16, trail: [.2, .34], ev: [[.3, 'impacto']], face: [[0, 'fiera'], [.16, 'grito'], [.52, 'fiera']], k: Object.assign({
  root: { x: [[0, 0], [.18, -8, 'out'], [.3, 34, 'in'], [.5, 34], [.72, 0]] }, torso: { r: [[0, 4], [.18, -8], [.3, 18, 'in'], [.72, 4]] },
  armNu: { r: [[0, -40], [.18, 0, 'out'], [.3, -86, 'in'], [.5, -84], [.72, -40]] }, armNl: { r: [[0, -70], [.18, -110], [.3, -6, 'in'], [.72, -70]] },
  weapon: { r: [[0, 40], [.18, 90], [.3, 90], [.34, 78], [.38, 98], [.42, 82], [.46, 94], [.5, 90], [.72, 40]] },
  armFu: { r: [[0, -24], [.3, 30], [.72, -24]] }, armFl: { r: [[0, -64]] }
}, LEGS_LUNGE(.3)) };
/* lanzamiento: Gota de rocío (la gota sale volando; vuelve a formarse en la honda) */
CLIPS.throw = { dur: .8, flap: 3, flapAmp: 16, ev: [[.26, 'soltar'], [.66, 'recarga']], face: [[0, 'fiera'], [.12, 'grito'], [.5, 'fiera']], k: {
  root: { x: [[0, 0], [.16, -8, 'out'], [.26, 10, 'in'], [.8, 0]], y: [[0, 2]] }, torso: { r: [[0, 4], [.16, -14, 'out'], [.26, 16, 'in'], [.8, 4]] },
  head: { r: [[0, -4], [.16, 6], [.26, -8], [.8, -4]] },
  armNu: { r: [[0, -40], [.16, 30, 'out'], [.26, -150, 'in'], [.42, -120], [.8, -40]] }, armNl: { r: [[0, -70], [.16, -40], [.26, -10], [.8, -70]] },
  weapon: { r: [[0, 40], [.16, 140], [.26, 40], [.8, 40]] }, armFu: { r: [[0, -24], [.16, -60], [.26, 30], [.8, -24]] }, armFl: { r: [[0, -64]] },
  legNu: { r: [[0, -16], [.26, -34], [.8, -16]] }, legNl: { r: [[0, 12], [.26, 24], [.8, 12]] }, legFu: { r: [[0, 18], [.26, 30], [.8, 18]] }, legFl: { r: [[0, -4]] }
} };
/* embestida con escudo: Pétalo */
CLIPS.bash = { dur: .66, flap: 3, flapAmp: 16, ev: [[.28, 'impacto']], face: [[0, 'fiera'], [.12, 'grito'], [.48, 'fiera']], k: Object.assign({
  root: { x: [[0, 0], [.16, -10, 'out'], [.28, 42, 'in'], [.42, 42], [.66, 0]] }, torso: { r: [[0, 4], [.16, -10, 'out'], [.28, 22, 'in'], [.66, 4]] },
  head: { r: [[0, -4], [.28, -12], [.66, -4]] },
  armNu: { r: [[0, -40], [.16, -20], [.28, -82, 'in'], [.66, -40]] }, armNl: { r: [[0, -70], [.16, -110], [.28, -40, 'in'], [.66, -70]] },
  weapon: { r: [[0, 40], [.28, 52], [.66, 40]] }, armFu: { r: [[0, -24], [.28, 26], [.66, -24]] }, armFl: { r: [[0, -64]] }
}, LEGS_LUNGE(.28)) };

window.NWCLIPS = CLIPS;
})();
