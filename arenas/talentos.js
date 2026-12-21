'use strict';
/* =====================================================================
   Arenas · g107 · TALENTOS DE CLASE (pedido de Pablo 20/12: «cada clase va a tener talentos únicos, unos 10, que suben con el nivel»).
   Reemplazan a los talentos sueltos (Contraataque, Furia, Manada…), que se borraron.
   - Cada clase tiene 10. Se abren en los niveles de NIV y suben a rango II y III 10 y 20 niveles después (el último llega a III en el 50).
   - v = [rango I, II, III]. t(v) = lo que se lee. ic = dibujo de img/hechizos/ic.
   - Los efectos están en simular() de torneo.js: tv(luchador, 'id') devuelve el valor de su rango, o 0 si todavía no lo abrió.
   - AJ = ajuste fino de daño por clase, medido con docs/herramientas/medir_clases.js (miles de peleas por nivel).
   ===================================================================== */
const TALC = (() => {
  const NIV = [1, 3, 6, 9, 12, 15, 18, 22, 26, 30];
  const L = {
    agil: [
      ['raf', 'Ráfaga', 'vendaval', [13, 15, 17], v => `Hasta 3 veces por pelea pega 3 o 4 golpes seguidos (${v} % en cada turno).`],
      ['alas', 'Alas livianas', 'xpluma', [4, 6, 8], v => `Esquiva ${v} % más de golpes.`],
      ['viento', 'Paso de viento', 'viento', [2, 3, 4], v => `La primera vez que baja de la mitad de vida, esquiva los ${v} ataques siguientes.`],
      ['ojo', 'Ojo compuesto', 'xdestello', [5, 7, 9], v => `Ve el punto débil: ${v} % más de golpes críticos.`],
      ['contra', 'Contra relámpago', 'relampago', [20, 25, 30], v => `Después de esquivar contraataca ${v} % más seguido.`],
      ['primer', 'Primer vuelo', 'chispa', [40, 60, 80], v => `Siempre empieza la pelea, y su primer golpe pega ${v} % más.`],
      ['estela', 'Estela', 'cometa', [20, 30, 40], v => `Cada vez que esquiva, su golpe siguiente pega ${v} % más.`],
      ['tornasol', 'Reflejo tornasol', 'prisma', [5, 7, 10], v => `Esquiva ${v} % más de hechizos.`],
      ['favor', 'Viento a favor', 'tornado', [40, 55, 70], v => `Después de una Ráfaga, ${v} % de probabilidad de atacar otra vez enseguida.`],
      ['zumbido', 'Zumbido final', 'trueno', [20, 28, 36], v => `Con menos del 30 % de vida se mueve ${v} % más rápido.`]],
    fuerte: [
      ['carga', 'Puño cargado', 'martillo', [110, 125, 140], v => `Dos veces por pelea junta fuerza y su golpe siguiente pega ${v} % más.`],
      ['filo', 'Filo de guadaña', 'espada', [15, 25, 35], v => `Sus golpes críticos pegan ${v} % más fuerte.`],
      ['roble', 'Piel de roble', 'arbol', [14, 16, 18], v => `Los golpes le hacen ${v} % menos de daño.`],
      ['sed', 'Sed de pelea', 'infierno', [2, 3, 4], v => `Cada golpe que acierta la enciende: pega ${v} % más, hasta juntar 5.`],
      ['terremoto', 'Terremoto', 'roca', [100, 115, 130], v => `Una vez por pelea golpea el suelo: daña a todas las rivales y las marea${v > 100 ? ` (con ${v - 100} % más de fuerza)` : ''}. Además, su puño cargado sale 3 veces.`],
      ['rompe', 'Rompecorazas', 'xcristal', [50, 75, 100], v => `Destroza los escudos: les hace ${v} % más de daño.`],
      ['corte', 'Corte profundo', 'latigo', [25, 35, 45], v => `Sus críticos tienen ${v} % de probabilidad de dejar una herida que sigue doliendo 2 turnos.`],
      ['caza', 'Olfato de cazadora', 'flechas', [6, 9, 12], v => `Pega ${v} % más cuando a la rival le queda menos de media vida.`],
      ['embest', 'Segunda embestida', 'rodamiento', [8, 12, 16], v => `Después de acertar un golpe, ${v} % de probabilidad de atacar otra vez.`],
      ['ejec', 'Última guadaña', 'odin', [20, 28, 36], v => `Cuando a la rival le queda un cuarto de vida, pega ${v} % más.`]],
    maga: [
      ['arcano', 'Escudo arcano', 'burbuja', [35, 38, 41], v => `Los hechizos le hacen ${v} % menos de daño.`],
      ['polvo', 'Polvo brillante', 'polen', [8, 12, 16], v => `Sus hechizos son críticos ${v} % más seguido.`],
      ['doble', 'Doble conjuro', 'clones', [26, 30, 34], v => `${v} % de probabilidad de tirar otro hechizo enseguida.`],
      ['prisma', 'Alas prismáticas', 'arcoiris', [5, 8, 11], v => `A la rival le cuesta ${v} % más esquivar sus hechizos.`],
      ['fuente', 'Fuente de magia', 'xcaldero', [8, 12, 16], v => `Puede usar cada hechizo una vez más por pelea, y pegan ${v} % más.`],
      ['violeta', 'Néctar violeta', 'petalos', [2, 3, 4], v => `Cada hechizo que lanza la cura un ${String(v).replace('.', ',')} % de su vida.`],
      ['mente', 'Mente clara', 'luna', [30, 45, 60], v => `Su primer hechizo de la pelea pega ${v} % más.`],
      ['chispa', 'Chispa residual', 'brasas', [25, 35, 45], v => `Cuando acierta un hechizo, ${v} % de probabilidad de dejar a la rival ardiendo 3 turnos.`],
      ['barrera', 'Capullo', 'hada', [14, 18, 22], v => `La primera vez que baja de la mitad de vida se envuelve en un escudo del ${v} % de su vida.`],
      ['meta', 'Metamorfosis', 'aurora', [25, 35, 45], v => `Con menos del 35 % de vida se transforma: sus hechizos pegan ${v} % más hasta el final.`]],
    domadora: [
      ['revive', 'Segunda vida', 'fenix', [50, 60, 70], v => `El primer compañero que cae vuelve con el ${v} % de su vida.`],
      ['llamado', 'Llamado de luz', 'farol', [8, 12, 16], v => `Sus compañeros llegan con ${v} % más de vida.`],
      ['doma', 'Domar', 'iman', [8, 10, 12], v => `Una vez por pelea puede llevarse a su lado a un compañero de la rival, menos los míticos (${v} % en cada turno).`],
      ['colm', 'Colmillos de luz', 'dragon', [10, 15, 20], v => `Sus compañeros pegan ${v} % más fuerte.`],
      ['manada', 'Manada salvaje', 'enjambre', [90, 110, 130], v => `Sus compañeros la ayudan ${v} % más seguido.`],
      ['vinculo', 'Vínculo', 'abrazo', [6, 9, 12], v => `Mientras tenga un compañero en pie, recibe ${v} % menos de daño.`],
      ['canto', 'Canto de aliento', 'campana', [1, 1.5, 2], v => `Cada vez que un compañero pega, ella se cura un ${String(v).replace('.', ',')} % de su vida.`],
      ['furiam', 'Por mi manada', 'fuego', [12, 18, 24], v => `Si cae un compañero, pega ${v} % más el resto de la pelea.`],
      ['guardia', 'Guardia viva', 'xhojas', [8, 12, 16], v => `${v} % de probabilidad de que un compañero se ponga adelante y ataje el golpe.`],
      ['enjambre', 'Enjambre final', 'avispitas', [130, 160, 190], v => `Una vez, con menos del 40 % de vida, todos sus compañeros atacan juntos con ${v - 100} % más de fuerza.`]],
    guardiana: [
      ['luz', 'Escudo de luz', 'sagrado', [20, 23, 26], v => `Empieza cada pelea con un escudo del ${v} % de su vida.`],
      ['capa', 'Caparazón grueso', 'cristal', [3, 5, 7], v => `Todo le hace ${v} % menos de daño.`],
      ['espinas', 'Espinas', 'ortigas', [125, 145, 165], v => `Cuando bloquea un golpe, devuelve el ${v} % de lo que recibió.`],
      ['firme', 'Pies firmes', 'raices', [35, 50, 65], v => `${v} % de probabilidad de no quedar congelada, mareada ni dormida.`],
      ['muralla', 'Muralla', 'muro', [4, 5, 6], v => `La primera vez que baja del 40 % de vida, los ${v} golpes siguientes le hacen la mitad.`],
      ['embate', 'Embate de cuernos', 'canon', [25, 35, 45], v => `Después de bloquear, su golpe siguiente pega ${v} % más.`],
      ['aguante', 'Aguante', 'musgo', [30, 45, 60], v => `El veneno, el fuego y las heridas le hacen ${v} % menos de daño.`],
      ['espejoC', 'Caparazón espejo', 'espejo', [3, 5, 7], v => `Devuelve ${v} % más de disparos a quien los tiró.`],
      ['coraza', 'Coraza nueva', 'solar', [10, 13, 16], v => `La primera vez que baja de la mitad de vida gana un escudo del ${v} % de su vida.`],
      ['bastion', 'Último bastión', 'torreta', [4, 7, 10], v => `Una vez por pelea, el golpe que la haría caer la deja en pie, con un escudo del ${v} % de su vida.`]],
    sanadora: [
      ['rocio', 'Rocío', 'rocio', [6.5, 7.2, 8], v => `Hasta 5 veces por pelea se cura un ${String(v).replace('.', ',')} % de su vida sin gastar el turno.`],
      ['sedante', 'Polvo sedante', 'siesta', [4, 6, 8], v => `Cuando le pegan, ${v} % de probabilidad de dormir un turno a quien la atacó.`],
      ['dospoc', 'Dos pociones', 'xpocion', [1.5, 2, 2.5], v => `Lleva 2 pociones en vez de 1, y cada Rocío cura un ${String(v).replace('.', ',')} % más de su vida.`],
      ['farol', 'Farol cálido', 'solar', [6, 9, 12], v => `Todas sus curas curan ${v} % más.`],
      ['luna', 'Luz de luna', 'luna', [4, 6, 8], v => `Una vez por pelea, cuando cae, se levanta con el ${v} % de su vida.`],
      ['calma', 'Polen calmante', 'polen', [3, 4, 5], v => `Su poción también le quita veneno, fuego y heridas, y le da un escudo del ${v} % de su vida.`],
      ['luzq', 'Luz que quema', 'celestial', [30, 40, 50], v => `Cada Rocío también le pega a la rival: el ${v} % de lo que se curó.`],
      ['manto', 'Manto de alas', 'abanico', [5, 7, 9], v => `La primera vez que baja del 60 % de vida se cubre con un escudo del ${v} % de su vida.`],
      ['fase', 'Fase lunar', 'xreloj', [.3, .45, .6], v => `Con menos de media vida, se cura un ${String(v).replace('.', ',')} % en cada turno.`],
      ['eclipse', 'Eclipse', 'sombra', [4, 6, 8], v => `Una vez, con menos del 35 % de vida, oscurece todo: se cura un ${v} % y los 2 golpes siguientes de la rival pueden fallar.`]]
  };
  const D = {}; for (const ty in L) D[ty] = L[ty].map(([id, n, ic, v, t], i) => ({ id, n, ic, v, t, nv: NIV[i] }));
  const ROM = ['I', 'II', 'III'], rango = (x, lv) => lv < x.nv ? 0 : lv >= x.nv + 20 ? 3 : lv >= x.nv + 10 ? 2 : 1;
  /* los de una clase a cierto nivel: { x, r: rango 0–3, txt, sig: nivel en que sube, sigTxt } */
  const lista = (ty, lv) => (D[ty] || []).map(x => { const r = rango(x, lv); return { x, r, rom: ROM[r - 1] || '', txt: x.t(x.v[Math.max(0, r - 1)]), sig: r === 0 ? x.nv : r < 3 ? x.nv + 10 * r : 0, sigTxt: r > 0 && r < 3 ? x.t(x.v[r]) : '' }; });
  const valores = (ty, lv) => { const o = {}; for (const x of D[ty] || []) { const r = rango(x, lv); if (r) o[x.id] = x.v[r - 1]; } return o; };
  const uno = (ty, id) => (D[ty] || []).find(x => x.id === id);
  const nuevos = (ty, lv) => (D[ty] || []).filter(x => x.nv === lv || x.nv + 10 === lv || x.nv + 20 === lv).map(x => ({ x, r: rango(x, lv) }));
  const AJ = { agil: [.98, .77], fuerte: [1.03, 1.11], maga: [.94, 1.18], domadora: [1.064, 1.09], guardiana: [.936, 1.033], sanadora: [1.06, .87] };   /* [nivel 1, nivel 30 o más] · g120 · medido CON hechizos (antes medir_clases.js no les daba hechizos) */
  const aj = (ty, lv) => { const a = AJ[ty]; return a ? a[0] + (a[1] - a[0]) * Math.min(1, (lv - 1) / 29) : 1; };
  return { D, NIV, ROM, rango, lista, valores, uno, nuevos, AJ, aj, ic: x => '../img/hechizos/ic/' + x.ic + '.webp' };
})();
if (typeof window !== 'undefined') window.TALC = TALC;
