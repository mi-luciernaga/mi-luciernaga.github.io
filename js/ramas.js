/* Mi Luciérnaga · g111 · RAMAS DE HECHIZOS: cada clase tiene su rama (pedido de Pablo, 20/12).
   Todas pueden tener cualquier hechizo (nadie pierde lo que ya ganó), pero:
   - los de tu rama salen 3 veces más seguido en cajas, cofres y al subir de nivel (torneo-datos.js, hechAzar);
   - en la pelea pegan, curan y protegen un 10 % más (torneo.js, AFIN);
   - en la mochila se ven primero, con la marca de tu clase.
   Se carga en la app (js/) y en las Arenas (../js/ramas.js). */
(function () {
  'use strict';
  var R = {
    guardiana: { n: 'Defensa', d: 'Escudos, muros y reflejos: aguantar y devolver.', ids: ['muro', 'espejo', 'esponja', 'cristal', 'prision', 'roca', 'musgo', 'reloj', 'rodamiento', 'telarana', 'sagrado'] },
    maga: { n: 'Magia', d: 'Fuego, hielo, rayos y estrellas: el daño mágico más grande.', ids: ['fuego', 'rayo', 'hielo', 'celestial', 'estrellas', 'meteoros', 'relampago', 'trueno', 'tormenta', 'supernova', 'nova', 'vortice', 'agujero', 'prisma', 'infierno', 'granizo', 'brasas'] },
    agil: { n: 'Velocidad', d: 'Viento, flechas y sombras: golpes rápidos, esquives y engaños.', ids: ['viento', 'vendaval', 'tornado', 'flechas', 'abanico', 'pluma', 'sombra', 'clones', 'niebla', 'bombas', 'chasquido'] },
    fuerte: { n: 'Fuerza', d: 'Martillos, espadas y látigos: golpes que rompen.', ids: ['martillo', 'espada', 'latigo', 'odin', 'canon', 'zarza', 'ortigas', 'atrapadora', 'oleada', 'ola'] },
    sanadora: { n: 'Cuidado', d: 'Curar, dormir y calmar: ganar aguantando más que la otra.', ids: ['abrazo', 'rocio', 'polen', 'petalos', 'hada', 'arcoiris', 'solar', 'risa', 'siesta', 'confeti'] },
    domadora: { n: 'Naturaleza', d: 'Plantas, bichos y criaturas que pelean por ti.', ids: ['torreta', 'planta', 'hongo', 'sapo', 'fantasma', 'raices', 'semilla', 'caldero', 'avispitas', 'enjambre'] }
  };
  var DE = {};
  Object.keys(R).forEach(function (ty) { R[ty].ids.forEach(function (id) { DE[id] = ty; }); });
  window.NW_RAMAS = {
    R: R, AFIN: 1.1, PESO: 3,
    de: function (id) { return DE[id] || ''; },
    esDe: function (id, ty) { return !!ty && DE[id] === ty; },
    nombre: function (ty) { return R[ty] ? R[ty].n : ''; },
    desc: function (ty) { return R[ty] ? R[ty].d : ''; },
    ids: function (ty) { return R[ty] ? R[ty].ids.slice() : []; }
  };
})();
