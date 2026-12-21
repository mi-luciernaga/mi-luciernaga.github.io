# CLAUDE.md · Mi Luciérnaga (lo lee primero cualquier Claude que trabaje en este repo)

> **REGLA DE ORO: con cada commit que subas, actualizá este archivo** (la versión actual, el historial y los pendientes).
> El 20/12/2026 se perdió el hilo porque un Claude subió de g54 a g102 sin dejar notas: que no vuelva a pasar.
> Documentos largos en `docs/`: `MAPA_PROYECTO.md` (detalle hasta g53, sección 70 en adelante), `PROMPT_PARA_CLAUDE.md` (historia de cada entrega) y `reglas-firestore-g48.txt` (últimas reglas conocidas).
> Las de g103 están en `docs/herramientas/` (recorte de hojas de GPT, medidor de equilibrio y pruebas con Playwright). Las viejas (`herramientas_g53.zip`) no están en el repo: pedíselas a Pablo si las tiene; si no, armá pruebas nuevas con Playwright.

## Para Claude: quién es Pablo y qué es esto
- Pablo (Río Cuarto, Argentina) arma **Mi Luciérnaga**: una app web para aprender jugando (empezó con alemán A1, *Nicos Weg* de la DW), con una luciérnaga como mascota y un mundo de **Arenas** para pelear.
- Habla en español rioplatense, pero **todo el texto de la app va en español neutro con «tú»**.
- Le gusta que Claude tome decisiones y pula por su cuenta: «te doy libertad de mejorar»; «que todo se vea lindo y las batallas se disfruten»; «adictivo, atrapante, intuitivo y que se entienda». Manda arte hecho con GPT (hojas de sprites, íconos, escenarios) para que Claude lo recorte, lo use y lo mejore.
- Los efectos de los hechizos y los «ultis» los quiere vistosos (estilo anime / El Bruto / Harry Potter). Los disparos básicos tienen que ser **rayitos finos, rápidos y de colores**, que salgan **de la mano** (también volando), nunca estelas gordas.

## Dónde vive
- Repo público: `https://github.com/mi-luciernaga/mi-luciernaga.github.io` (rama `main`). Se publica solo en GitHub Pages: `https://mi-luciernaga.github.io/`.
- Sitio estático + Firebase plan **Spark** (gratis): cuidar las lecturas y escrituras de Firestore.
- Claude sube cada entrega directo a `main`. Si el push da 503: `git -c push.negotiate=true push origin main` y reintentar a los 20 s.
- Estado al 20/12: versión **g112** (pelea y menú: botón PELEAR nuevo, pestaña marcada, HUD con hechizos y vida que se cae, final premium con liga y puntos) · antes **g111** (Arenas: ramas de hechizos por clase, auras visibles, precio claro en el vestidor, tienda más clara) · antes **g110b** (tocar algo ya no manda la pantalla arriba) · antes **g110** (juegos de estudio arreglados: Lluvia cae, vidas, la IA corrige «Dilo en voz alta», «¿Qué practicas?»; Arenas en pausa al volver a Estudio). Para ver qué cambió: `git log --oneline`.

## Reglas de trabajo (siguen vigentes)
1. Trabajar por etapas. Cada entrega va con capturas de celular (390 px de ancho) y de PC, los resultados de las pruebas y una **lista honesta de lo que NO se probó**.
2. No romper ni recortar código que ya existe.
3. Probar con Playwright + Chrome contra un servidor http local (`python3 -m http.server`), no abriendo el archivo suelto.
4. Nunca decir que algo anda con el Firebase real si solo se probó simulado.
5. Si cambian las reglas de Firestore: entregar las reglas **completas** y recordarle a Pablo que las publique.
6. Privacidad: la comunidad nunca ve los errores de nadie.
7. Subir la versión (`?v=gNN`) en las etiquetas `<script>` de lo que se toque, para que los celulares no usen lo viejo.
8. Después de cada entrega, actualizar **este `CLAUDE.md`** (versión, historial y pendientes) en el mismo commit, y el MAPA si el cambio es grande.
9. **Siempre optimizado para celular y PC** (pedido de Pablo, 20/12): comparar cada entrega con la anterior (`docs/herramientas/rendimiento.py`: cuadros por segundo, costo por cuadro y MB que baja) y no bajar imágenes que no se usan.

## Lecciones técnicas (aprendidas a los golpes)
- `node --check` NO detecta errores de orden de carga (por ejemplo, usar una `const` antes de declararla). Siempre probar en el navegador.
- El CSS de `torneo.js` son líneas larguísimas: **contar las llaves de cada `@media`**. En g101 quedó uno sin cerrar y los estilos de íconos y retratos solo llegaban a la PC (arreglado en g103).
- Rendimiento: lo que mata a Chrome son las capas grandes con `filter:blur`, `mix-blend-mode` y `backdrop-filter` encima de algo que se mueve (el portal viejo iba a 10–28 cuadros por segundo). Medir TODAS las pantallas, también el portal (`docs/herramientas/lento.py` simula una PC floja).
- `arenas/index.html` tiene `canvas{position:absolute}` global: todo lienzo nuevo necesita su propia `position`.
- Las clases CSS genéricas chocan con las globales de `arenas/index.html` (`.top` ya existe). Usar nombres propios (`.jug`, `.cab`, ...).
- Para ubicar los efectos usar `manoDe(id)` / `cuerpoDe(id)` en `torneo.js`, no `lugar().y` con números fijos (si no, se rompen cuando la luciérnaga vuela).
- En las pruebas de la app completa (`index.html?arenas`) hay que cerrar el cartel de bienvenida: botón «¡A pelear!» dentro de `.pb-bono` y `NW_ARENA.bonoVisto()`.
- Equilibrio: medir con el núcleo de Node (en `herramientas_g53.zip`, fuera del repo: `t/hacer_nucleo51.py` arma `nucleo.js` desde `torneo.js`; `medir3.js` y `tipos.js` miden duración, peleas parejas y % de victorias por tipo). **Ojo: desde g54 `torneo.js` cambió mucho; el script que arma el núcleo puede necesitar ajustes.**

- **Los nombres cortos de CSS chocan entre pantallas** (pasó en g104 y g105: `.ab-m`, `.tg`, `.vs-*`, `.psr .av.ic{background…!important}` dejó los íconos del ranking invisibles). Antes de crear una clase, buscarla en `torneo.js`, `tema.css`, `h1.css` e `index.html`.
- Un lienzo que mide su caja una sola vez se estira cuando la caja cambia de tamaño: usar `ResizeObserver` (portada, g105).
- **Mirar cada captura como jugador, no solo buscar errores:** de qué lado se ve el personaje, si algo está tapado, si un botón se entiende. Pablo (20/12): «esas cosas tenés que darte cuenta solo», por el luchador de frente en la Defensa.
- **Probar SIEMPRE con la pantalla de Pablo: 1265×599 con escala 1.5** (Windows al 150 %), además de celular 390×844 y PC grande. En g105 se probó solo a 1440×860 y en la suya el menú tapaba el selector de luchador y los botones del portal quedaban abajo. Las pruebas lo aceptan con la etiqueta `pab`.
- Capas en `#phone`: barra 18, menú 19, carteles (`.tzov`) 20. Nada del menú puede pasar de 19.
- `docs/herramientas/agranda.py` agranda dibujos con Real-ESRGAN en el procesador (bajar el zip de xinntao/Real-ESRGAN; hay que copiar la memoria del `ncnn.Mat`, si no salen cuadros negros).
- Las pruebas de `docs/herramientas/` tienen rutas fijas (`/home/claude/repo`, `/home/claude/cap/g105`): cambiarlas al usarlas.

## Mapa rápido del código (g105)
**Un solo progreso (g105, pedido de Pablo):** en las Arenas hay UN luchador con un nivel, unos atributos y una mochila de hechizos. Pelea, Copa, jefe y Defensa dan y usan lo mismo. **No agregar modos con poderes, monedas o niveles propios.** El Duelo, «Tu mano», el Grimorio y las pociones se borraron del todo.
**Cinco lugares (g105):** Tienda · Luchador · **Pelear** (en el medio, más grande) · Premios · Ranking. Menú `#anav` y barra `#abar` en `arenas/index.html` (`TABS`, `irA()`); `torneo.js` → `pintar()` llena las pestañas. No sumar un sexto lugar ni menús escondidos.
- `arenas/defensa.js` (g105): **Defensa del Tocón** (reemplaza El Canto). 18 niveles, jefes en 6/12/18, tu luchador con sus atributos y sus 6 hechizos más raros (`COMO` dice cómo se comporta cada uno). Premios por `NW_TORNEO.defensa()`: experiencia, llave y cajas.
- `arenas/inicio.css` (g105): barra, menú, inicio, tarjeta de jugador y tienda. La **tarjeta** (`tarjeta()` en `torneo.js`) usa la portada comprada como fondo del nombre, ícono, marco, nivel y estandarte: se ve en perfil, tienda, ranking y rivales.
- **g106 · portal:** `historia()` es la escena «Nadie estudia solo» (`ESC` = pasos con cara, alas, accesorio y aviso; usa las piezas de `img/ff/`; se frena si no se ve y se puede pausar); `cartel()` es la ilustración de GPT (`img/portal/arte_arenas*.webp`, la arma `portada_arenas.py`: mariposa pasada a violeta y luciérnaga sumada); `lucir()` muestra portada, marco, ícono y estandarte por separado.
- **TALENTOS DE CLASE (g107):** `arenas/talentos.js` (TALC): 10 por clase, se abren en los niveles 1, 3, 6, 9, 12, 15, 18, 22, 26 y 30 y suben a rango II y III 10 y 20 niveles después. En `simular()`, `tv(luchador, 'id')` da el valor del rango (0 si no lo tiene). Los talentos sueltos viejos (`TAL`, `st.tal`) se borraron: cada uno se cambió una vez por una caja de plata (`st.talUni`, aviso `talAviso`). `TALC.AJ` = ajuste fino de daño por clase [nivel 1, nivel 30+], calculado con `docs/herramientas/medir_clases.js` (arma el núcleo `hacer_nucleo.py`). **Si se toca cualquier número de la pelea, volver a medir:** el 20/12 quedó todo entre 44 % y 55 % por nivel (antes la Maga andaba en 20–34 %).
- **Mochila (g107):** `arenas/mochila.js` es otra: ficha fija arriba que cambia al pasar el cursor o tocar (sin cartelitos flotantes), lo tuyo primero y lo que falta plegado. También pinta el camino de talentos (`MOCH.talentos`) y los hechizos del perfil (`MOCH.hechizos`). La pantalla «Tu colección» (`sTzLib`) se borró.
- **Portal g108:** «Nadie estudia solo» tiene 4 capítulos (`CAP` con su explicación abajo) y muestra la misión del regalo (Gabriel, Alas del Fénix, Célula · Órganos de 10 a 100, como el sistema real «Gracias a ti» de `nw-gv-js`). `torre()` = bloque «Torre de la Luna Rota» con la imagen de la Espada sagrada (`img/portal/torre.webp`, `docs/herramientas/torre_img.py`). El nombre de la Torre todavía no existe dentro del juego. El portal se arma con `docs/herramientas/arma_portal.py` sobre `git show 3d5ffea:js/portal.js` + `hist.js`/`hist.css`. **Ojo: `.tw` ya existe en index.html (parpadea): usar nombres propios.**
- **Volver (g106):** toda pestaña lleva `TITU()` con botón de volver; `atras()` usa `PILA` para regresar a donde estabas.
- `js/portal.js` (g105): además de las dos puertas, vitrinas de fotos reales para tocar (`img/portal/v_*`, `m_*`; se arman con `docs/herramientas/portal_fotos.py`) y la historia «Nadie estudia solo». **Solo prometer lo que existe** (en la app «Fotos» de apuntes dice «Muy pronto»).
**Dos mundos (g104, pedido de Pablo):** la app es «Mi Luciérnaga» y adentro hay ESTUDIO y ARENAS, que tiene que sentirse como algo aparte y recreativo. Se elige en el portal y se cambia por dentro (puerta redonda «Arenas» en el menú de estudio; botón «Estudiar» en las Arenas). El personaje de las Arenas se llama **luchador**, no luciérnaga.
- `js/portal.js` (g104): portal nuevo y liviano con las dos puertas (`img/portal/`). El anterior quedó en `js/portal-viejo.js`, sin cargar.
- `js/liviano.js` (g104): **modo liviano automático** (`html.nw-liv`) si el navegador no tiene placa de video o va a menos de 36 cuadros por segundo. Probar con `?liviano=1` / `?liviano=0`. Ojo: el Chrome de las pruebas no tiene placa, así que entra solo en modo liviano.
- `arenas/mundo.css` (g104): menú ancho de las Arenas en PC, filas de rivales, selector y **perfil del luchador** (`px-*`). En `js/arenas-entrada.js`, `mundo(on)` pone las Arenas a pantalla completa.

**App principal**
- `index.html` (~12 200 líneas): la app de estudio, la luciérnaga, la cuenta y Firebase (`API.*`, `NWACC.*`).
- `js/`: `catalogo.js` (hechizos), `torneo-datos.js` (todo lo guardado del Tocón: niveles, entrenamiento, ligas por hojas, farolitos, misiones, llaves y cofres, calendario, jefe del día, camino de temporada, **empate**), `arenas-datos.js` (g105: puntos de batalla, caja del día, mudanza única de lo que quedaba del Duelo y publicar `arena/{uid}`; manda `b`, `u` y `tr` porque las reglas g48 los piden), `arenas-entrada.js` (carga las Arenas en un iframe y el ícono del menú), y los módulos de estudio (`cuadernos*`, `cursos*`, `camino.js`, `materias.js`, ...).

**Arenas** (iframe `arenas/index.html`, ~2 500 líneas)
- `arenas/torneo.js` (~3 400 líneas): **Copa del Tocón** (pelea automática estilo El Bruto). `simular(A,B,seed)` genera los eventos `ev`, después la repetición dibuja en canvas. Pantallas: menú del Tocón, entrenamiento, ligas, posiciones, cuadro de la Copa, jefe, camino, perfil.
- `arenas/campeones.js` (g103): **cada tipo pelea con su insecto** (solo dibujo, no toca `simular`). Guardiana = escarabajo, Maga = mariposa, Ágil = libélula, Fuerte = mantis, Sanadora = polilla, Domadora o sin tipo = luciérnaga. Láminas en `img/campeones/*.webp`. `cuadroMain` sigue eligiendo los cuadros de siempre (`c_*`, `y:n`, `v:n`…) y `CAMP.clave` los traduce a una de las 16 poses; el cuadro final es `z:<pose>`. Si la lámina no bajó, se dibuja la luciérnaga de antes. `CAMP.figura()` evita bajar las láminas de la luciérnaga vieja (`cpose`, `cvuelo*`, `ccel`…) cuando las dos pelean con su campeón.
- `arenas/fin.js` (g99): pantalla premium de fin de pelea (`TZFIN.pintar`).
- `arenas/portada.js` (g100): portada nocturna del Tocón con tu luciérnaga de batalla.
- `arenas/mochila.js` (g57): mochila de madera con hechizos, compañeros y demás.
- `arenas/diseno.js` (g83) y `arenas/luci.js` (g85): luciérnaga de batalla por piezas (marioneta estilo El Bruto). **En g86 se volvió a la luciérnaga de siempre** (creador al azar apagado), y en g84 se apagó el recoloreo: revisar antes de reactivar.
- `arenas/tienda.js`: tienda y vestidor (unidos en g95).
- `arenas/vfx/`: `motor.js` (VFX), `recetas.js` (VFXR), `copa.js` (FXH), `ultis.js` (g58, ultis pintados con guion de 7 partes), `sensacion.js` (g70, partículas de golpe por elemento), `cometa.js` (g97), `armas-esp.js` (g82, armas espirituales de GPT; en g83 quedaron apagadas). Leer también `arenas/vfx/leeme.txt`.
- **Desde g81 no hay armas físicas.** La lógica vieja de agarres (`PELEA.arma`) ya no corre.
- **Empate (g57c):** si la que cae se lleva a la otra con el «golpe final» → doble K.O. = `gana: 'E'`. En la Copa del día no hay empate: pasa la que hizo más daño (`ganaT`). En `torneo-datos.js` un empate no suma ni resta hojas y la racha sigue.

- **ESTUDIO · IA (g109):** `js/ia.js` (NW_IA) usa **Firebase AI Logic** con la API para desarrolladores de Gemini (gratis, plan Spark). El SDK 13.5.1 está copiado en `js/vendor/firebase-13.5.1/` (app aparte «nw-ia»; la cuenta sigue con 10.14.1 del CDN). **App Check está APLICADO para AI Logic** (Fraud Defense = reCAPTCHA Enterprise, clave pública del sitio `6Lc43kEuAAAAAOnz3vSbifmzPyokg0b77WJk6KMA`, en `SITEKEY`). Modelos en orden: `gemini-3.5-flash-lite`, `3.1-flash-lite`, `2.5-flash-lite`, `2.5-flash` (guarda el que anduvo en `nwia:modelo`). Tope 60 pedidos por persona y día (`nwia:dia`); si Google responde 429 se pausa 10 min. Sin internet, sin cuota o con error: quedan las reglas de `cuaderno-lector.js` (nunca se queda sin materia). `?ia=0` apaga la IA. Lo que arma: tarjetas con tipo (`tp: formula|lista`, grupo `g`), preguntas con 3 opciones falsas (`mal`) y explicación (`por`), verdadero o falso (`vf`), pasos y huecos. Los PDF escaneados se mandan enteros a Gemini (`armarPdf`).
- **Preguntas según la tarjeta (g109):** `NW_RITMO.pregunta(c, k, lado)` y `rotulo()` arman el texto: idioma → «¿Qué significa…?/¿Cómo se dice…?», fórmula → «¿Cuál es la fórmula?», lista → «¿cuáles son?», concepto → ««X»: ¿qué es/son?». Usarlas en todo juego nuevo en vez de escribir «¿Qué significa?» a mano.
- **Subir apuntes (g109):** hasta 10 PDF de una vez (`MAXF`), 60 páginas y 20 MB cada uno; cada PDF da uno o más temas de la misma materia; el nombre sale del archivo (`nombreArchivo`, `nombreMateria`). Prueba: `docs/herramientas/est109.py PUERTO cel|pab|pc reglas|ia` (con `ia` simula Gemini, App Check y reCAPTCHA con `mock_ia.json`); apuntes de prueba en `docs/herramientas/apuntes_prueba/`.

- **Juegos de estudio (g110):** `NW_RITMO.practica(cid, v)` guarda «¿Qué practicas?» (`todo`, `visto` = temas ya empezados en Aprender + el que sigue, o un id de tema) y `elegir()` lo respeta en todos los juegos. Vidas: Lluvia 3, Cartas misteriosas 5 (4 desde ritmo 4; solo se pierde si la pareja ya se había visto), Ordena la idea 3. Lluvia tiene 3 velocidades (`nwj:llvel`). «Escuchar», «Escucha tus apuntes» y «Pronunciar» solo aparecen en materias de idioma (`R.esIdioma`). En «Dilo en voz alta» (Explicar y Modo oral) la IA corrige con `NW_IA.evaluar` (nota 0–100, qué estuvo bien, qué faltó, una forma de decirlo); sin IA quedan las palabras clave. El reconocimiento de voz del navegador **no anda en Brave** (da error `network`): se pasa a escribir con aviso.
- **Ojo con tildes en nombres de funciones:** hasta g109 Lluvia de cartas y el reloj del Duelo no andaban porque decía `.anímate(` en vez de `.animate(` (y el `try` lo escondía). Buscar `[áéíóú]\w*\(` antes de subir.
- **Rendimiento (g110):** al volver de las Arenas a Estudio el iframe queda en pausa (`__nwPausa` en `arenas/index.html` retiene todos los `requestAnimationFrame`; `volver()` manda `{nwa:'pausa'}`). Los retratos que respiran (`porBat`) solo se dibujan si se ven (`verVis`). Medir con `docs/herramientas/perf110.py` y `perf_ar.py`.

- **RAMAS DE HECHIZOS (g111, pedido de Pablo):** `js/ramas.js` (NW_RAMAS) reparte los 69 hechizos de la Copa en 6 ramas (Guardiana = Defensa, Maga = Magia, Ágil = Velocidad, Fuerte = Fuerza, Sanadora = Cuidado, Domadora = Naturaleza). **Nadie pierde hechizos ni se prohíbe ninguno:** los de tu rama salen 3 veces más seguido (`pesoH` en `torneo-datos.js`), rinden un 10 % más en la pelea (`AF` en `simular`, solo el luchador principal) y en la mochila van primero con ★ y el cartel «Rama de tu clase». Medido el 20/12 con `medir_clases.js` (250 peleas por cruce): todas las clases entre 45 % y 54 % por nivel. Se carga en la app (`arenas-entrada.js`) y en las Arenas (`../js/ramas.js`); el núcleo de medición necesita `require('.../js/ramas.js')` arriba.
- **Vestidor y auras (g111):** lo que no te alcanza muestra el precio («🛡 60 · te faltan 20»). El aura puesta brilla detrás del luchador en Luchador y en tu perfil (`auraEn`, clase `.au-on`) y en la pelea (ya estaba); en la pestaña Auras se ve tu insecto con cada aura. Botón «Vestidor» en Luchador. En el celular la ficha de la mochila queda fija arriba al tocar (`@media (pointer:coarse)`). Tienda: saldo y «cómo funciona» en 3 pasos arriba, «Para lucirte» y «Para pelear» con su título. Prueba: `docs/herramientas/ar111.py`.

- **Pelea y menú (g112):** en `#anav` la pestaña actual lleva barra dorada y PELEAR es un botón gema (antes `#anav button:hover:not(.on)` le borraba el verde). En la pelea, debajo de cada vida: sus 5 hechizos (`hudPelea`, se apagan con ✓ al usarlos: `usado()`; cada hechizo se usa una vez por pelea, así que no hay «spam») y, tocando el cartel, sus atributos y qué hace cada hechizo. La vida tiene una barra roja detrás que «se cae» (`.gh`) y el número de vida. `simular()` ahora devuelve `sp, fu, ag, ra, vi` de cada luchador. **Cada victoria da 5 puntos de batalla (8 en la Copa), las primeras 12 del día** (`PB_GANA`, `PB_TOPE`, `st.pbd`). Final (`arenas/fin.js`): cinta con brillo, aura detrás de tu luchador (ya no el marco encima, que se veía roto), puntos/experiencia/llave, barra de la liga con cuánto falta, «Ver su perfil» del rival; lo viejo de `#tzHoj` queda oculto salvo las misiones cumplidas (`.mi-ok`). Rivales con atributos con nombre y barra, y botón «Ver perfil». Misiones con «Reclamar todo». Prueba: `docs/herramientas/ar112.py`.

## Firestore
- Las últimas reglas que conozco son las de `reglas-firestore-g48.txt` (permiten `th` en `arena/{uid}`). Pablo las publicó el 14/12.
- No sé si entre g54 y g102 hizo falta cambiarlas. **Lo primero:** pedirle a Pablo las reglas que tiene publicadas hoy y compararlas con lo que escribe el código (buscar `permission-denied` en `js/`).

## Historial · qué se hizo de g54 a g102 (64 commits, del más viejo al más nuevo)
- 3e58abd 2026-12-16 · g54 · Tocón: efectos pintados (GIF de GPT) para Granizo (tormenta de hielo detrás de la rival), Tormenta de rayos, Trueno y Relámpago (nube de tormenta que suelta los rayos y explosión en el suelo), Lluvia de meteoros y Cometa (meteoritos de lava que caen girando y explotan); rayos y meteoritos caen al costado si la rival esquiva; los hechizos siguen a la rival cuando sube o baja del aire
- 98c37bc 2026-12-16 · g55 · Polvo de risa con la flor pintada de GPT: se forma en un círculo mágico frente a la mano, vuela hacia la rival (girada hacia ella y espejada si va a la izquierda) y estalla con su cara; el humo queda detrás de la rival. Molde general «se forma · vuela · explota» (lanzaSQ) para los próximos poderes que se lanzan
- 5b926f0 2026-12-16 · g55 · Tocón en el celu: luciérnagas más chicas y separadas (25 % / 75 %), compañeros en los bordes y lienzo de la pelea casi cuadrado (se ve casi el doble de escenario y el registro tiene más lugar). En PC no cambia
- 775ced2 2026-12-16 · g56 · Tocón: hojas pintadas de GPT para 15 poderes (Lluvia de pétalos, Confeti, Nube de polen, Trueno, Caldero, Hongo gigante, Lluvia de meteoros, Brasas, Semilla saltarina, Lanza de cristal, Roca gigante, Clones de luz, Prisión de cristal, Arcoíris mítico con carga multicolor y chorro ondulante, Planta carnívora animada que aparece, muerde y se marchita); golpe premium en cada impacto; las hojas se bajan solo si el poder está en la pelea
- 1c6cf9d 2026-12-16 · g56b · los poderes pintados se ven completos: cada cuadro con su tiempo (caldero ~2 s: aparece, se inclina, vuelca, salpica, nube de calaveras), la parte del golpe va adelante de la luciérnaga, arrancan durante la carga para que el golpe coincida con el daño, gotas/burbujas/confeti/esporas extra, estallidos más lentos, y en la Copa el efecto nunca queda cortado en el borde de la pantalla
- b2223c7 2026-12-16 · g56c: tornado de alas y supernova pintados (carga 4 s), meteoros y brasas con hojas nuevas, planta en el suelo que dispara ~30 s, escudo azul en la barra, curas y buffs con energía por código, sin contornos cuadrados, hechizos pegan más según la rareza
- cbf7569 2026-12-16 · g57: mochila del Tocón estilo El Bruto (tabla de madera con enredaderas, casilleros chicos de armas, hechizos y compañeros, sombra en lo que falta, tarjetita al pasar el mouse o tocar con qué hace y su rareza)
- 25348d3 2026-12-16 · g57b: Rayo del cielo pintado (2 hojas que se alternan: nube, rayo, estallido de cristales), lo que queda del rayo en Chispa, Relámpago, Trueno y Tormenta, y Burbuja con bola de agua que se arma, vuela y salpica
- 08a0942 2026-12-16 · g57d: Tajo de luz (golpe especial pintado, 3 por pelea en el 90 %), choque de tajos con onda de tierra, rayos por todo el tocón y temblor, empates (doble K.O.) y en la Copa del día gana la que hizo más daño; arreglo del texto «undefined» cuando un compañero le pega a un clon
- adf07f7 2026-12-16 · g57e: súper básicos de dos tipos (Tajo de luz: embestida volando con copias de luz, viento y líneas de velocidad; Onda de luz: carga con chispazos y onda dorada estilo Ezreal), choques contra otro súper básico o contra un hechizo con onda expansiva de viento, golpe de cámara; bumerán que pega a la ida y a la vuelta, bellota y cerbatana que se lanzan
- 95acb45 2026-12-16 · g57f: arreglo urgente: los disparos del tiroteo vuelven a verse en el aire (una función nueva de g57e pisaba manoDe)
- 5345d09 2026-12-16 · g57g: el Tajo de luz vuela empinado (sube en arco y se tira en picada, girada) con las poses de vuelo pintadas de GPT; Onda de luz con poses de carga y lanzamiento; 5 esquives distintos (voltereta, de costado, salto alto, vuelo hacia atrás, clásico); poses de dolor y festejo nuevas
- 4864262 2026-12-16 · g57h: 12 poses nuevas pintadas (patada, giro, volteretas, escudo de alas, caída y levantarse, picada, despegue, agachada, grito); viento en esquives y básicos que vuelan; electricidad en la rival con cada crítico; frenesí de básicos una vez por pelea; buffs de clase (cuerpo eléctrico +críticos, viento protector +defensa); disparos y hechizos salen de la mano
- 061d464 2026-12-16 · g57i: pantalla de carga: la foto de la luciérnaga ya no corta las alas premium en un rectángulo (cada capa se dibuja con espacio extra y el encuadre usa el dibujo real); se rehace la foto guardada
- 2b6169d 2026-12-16 · g57j: alas que aletean, crossfade de poses, flotación, cargas de costado (cvuelo3)
- 1b9fd2e 2026-12-16 · g58: poderes Ultimate pintados en la Copa (ultis.js), Martillo alado, Lanza fantasma, Lanza celestial, Árbol sagrado, Lanza de Odín, Espejo automático
- 58ed55b 2026-12-16 · g59: Latigazo infernal, Nova celestial, Lanza fantasma rehecha, tamaño de poses corregido y pulido del combate
- d671eca 2026-12-16 · g60: sin titileo (pose quieta única y respiración suave), golpe de hechizo que se siente, celular más ancho y nítido, cofres nuevos
- f76ca8f 2026-12-16 · g60b: versión nueva de las imágenes de los cofres (que el navegador no muestre las viejas)
- dfde244 2026-12-16 · g61: modo prueba de la Copa (peleas baratas sin tope diario) y 10 rivales para elegir
- d8430a4 2026-12-17 · g62: Sombras vivientes reemplaza a Paso de sombra (3 disparos distintos, maldición)
- 613aa53 2026-12-17 · g63: nuevo Vórtice del vacío (disco de vacío pegado al pecho, defensa rota 3 turnos), mismo ícono
- 041d901 2026-12-17 · g64: 32 poses nuevas de la luciérnaga, IA usa todos sus hechizos, modo prueba (2 míticos + 2 legendarios), Haz de los Eones, Enjambre real, Chasquido triple juicio, Torreta pulso de la vida, Muro de piedra anclado
- 9b9dda1 2026-12-17 · g65: arte de GPT como base (abejas, colmena, torreta, muro, meteoros, fuego, espada), Espada sagrada (reemplaza Paso de luciérnaga), Lluvia de meteoros · Cataclismo ígneo
- 24b7127 2026-12-17 · g66: Raíces · Abrazo de la naturaleza (raíces de GPT, ancladas, bajan a la que vuela, chupan vida y envenenan); los poderes pintados esperan a que baje su dibujo
- e5aa166 2026-12-17 · g66b: torreta de cristal recortada entera (las dos alas, sin el pilar de luz cortado)
- 14ddbd1 2026-12-17 · g67: números de daño premium (sin pisarse), explosión de meteoros naranja, poderes pintados contra mascotas en su lugar real (las Raíces no se veían)
- 8f6a003 2026-12-17 · g68: Enjambre real más rápido (~4 s) y cada abeja explota con un escudo que se rompe (−DEF)
- ecdc1b1 2026-12-17 · g69: Danza celestial (Trascendental), Semilla solar, ritmo de hechizos y fuego del piso natural
- 0cfef86 2026-12-17 · g70: SENSA, partículas de golpe por elemento (chispas, brasas, humo, esquirlas, hojas, arcos), estela en los disparos, fuerza según el daño
- d2a2bd8 2026-12-17 · g70: Agujero negro (reemplaza Farol de cura): arrastra, levanta y estrella a la rival; ULTIS mueve a la rival
- 550774d 2026-12-17 · g71: Rodamiento espinoso, escenario estelar con arte de GPT, tiroteos de 3 a 10 tiros con choques en el aire
- 53d348c 2026-12-17 · g72: Latigazo infernal con el fuego de GPT (se despliega desde la mano) y cielo estelar nítido con piezas de GPT
- de98363 2026-12-17 · g73: Danza celestial con el escenario estelar de GPT (se abre como portal, con vida en código)
- 0fe9998 2026-12-17 · g74: Entrada al infierno (Trascendental): portal de fuego, dimensión volcánica, meteoritos y erupción; una sola dimensión a la vez
- 6ed33c2 2026-12-17 · g75: Ola devastadora (reemplaza Burbuja), Dragón de papel con el arte de GPT, tiroteos rápidos con rebotes, reflejos y choque de hechizos
- 509a991 2026-12-17 · g76: Bombas saltarinas de luz (reemplaza Urraca de luz): 10 bombas que rebotan, titilan y explotan
- f8cbfed 2026-12-17 · g77: Ortigas explosivas (5 bombas vegetales que se pegan, brillan 5 s y ella las detona con la mano)
- 659993c 2026-12-17 · g78: los efectos de luz se moderan en escenarios claros (no se queman a blanco)
- 4fa51e0 2026-12-17 · g79: disparos básicos con piezas pintadas según el elemento
- e6f296a 2026-12-17 · g80: menú del Tocón con barra rápida y botón de pelear arriba
- 6f9f39f 2026-12-17 · g81: sin armas físicas, cuadro estilo El Bruto, cajas y fusión, ranking de copas, tienda con entrenamiento y cosméticos, mochila plegable
- 3d940d4 2026-12-17 · g82: armas espirituales con arte de GPT, menos hechizos y más golpes, tienda arreglada y botón Tienda
- daa3e44 2026-12-17 · g83: Mi luciérnaga de batalla con creador al azar (estilo El Bruto) y nombre; armas espirituales apagadas
- a960546 2026-12-17 · g84: recoloreo de la luciérnaga apagado (queda nombre y color de luz)
- df61dd1 2026-12-17 · g85: luciérnaga por piezas (marioneta estilo El Bruto) con pelo, casco, antenas, alas, armadura y luz al azar
- 8d10c17 2026-12-17 · g86: vuelve la luciérnaga de siempre (creador al azar apagado)
- dda5b54 2026-12-17 · g87: cuadro de la Copa estilo El Bruto (escalones, VS, podio, historial, ranking de copas)
- c1250d9 2026-12-17 · g88: cuadro del torneo en espejo como El Bruto, con pedestal de la campeona
- c458167 2026-12-17 · g89: nombres en el cuadro y perfil de cada luciérnaga al tocarla
- c11f72b 2026-12-17 · g90: perfil estilo juegos actuales (copas, liga, victorias), accesos a Copa, Ranking y Mi perfil
- 15f0586 2026-12-17 · g90b: 'Peleas ganadas' en el perfil
- 60fc7a5 2026-12-17 · g91: íconos pintados para 13 hechizos y para el menú, perfil, cuadro y tienda
- 93c14a6 2026-12-17 · g92: vitrina de trofeos, perfil desde el ranking y retrato centrado
- 3d648fd 2026-12-17 · g93: marcos, portadas y estandartes pintados para el perfil y la tienda
- 10e207c 2026-12-17 · g94: perfil premium con pestañas y vestidor, barra del Tocón en dos filas en PC
- 276f668 2026-12-17 · g95: perfil en el inicio del Tocón, copa que evoluciona, tienda y vestidor unidos
- 63d4ff7 2026-12-17 · g96: la vida pasa a las estadísticas; barra del Tocón fija solo en celular
- abb1498 2026-12-17 · g97: Cometa nuevo con arte de GPT (portal, caída con fuego y brasas, cámara lenta, estallido, cráter ardiendo); copas del vestidor se ganan, no se gastan
- 87d7c62 2026-12-17 · g98: lanzamiento — modo prueba apagado (hechizos regalados, peleas baratas sin tope), cajas en el celular, pestañas de Posiciones, ficha de copas, ícono de Arenas
- bb35287 2026-12-18 · g99: fin de pelea premium (escenario de victoria, premios que cuentan, barras), menú del Tocón grande sin deslizar, perfil que se desplaza entero y más grande en PC, entrenamiento extra con precio claro
- 1b94f2d 2026-12-18 · g100: portada de Arenas con el Tocón pintado y la luciérnaga de batalla (luz, farolitos, brasas y luciérnagas por código)
- 6e24b3b 2026-12-18 · g101: íconos de perfil por rareza (16 emblemas) en vestidor, ranking, cuadro, perfil y tarjeta; retratos con la luciérnaga de batalla; respira y mueve las alas despacio (sin cambiar de dibujo)
- 4b7ca75 2026-12-18 · g102: respiración más amplia y suave (un solo dibujo, se estira desde los pies, alas lentas)

## Pendientes e ideas que quedaron sueltas
- **Defensa: el luchador va DE ESPALDAS.** Hoy se ve de frente/costado. Pablo va a mandar las imágenes de espaldas (20/12: «ya te paso foto de espaldas, por ahora dejalo así»). Cuando lleguen: `img/campeones/espalda/<insecto>.webp`, cambiar el dibujo del jugador en `draw()` de `arenas/defensa.js` y rehacer `v_defensa`/`m_defensa` del portal. La luciérnaga ya tiene una de espaldas en la historia de git: `git show 71dc1ca:img/pelea/e2_quieta0.webp`.
- Pablo está probando otra versión de la portada en Seedream: si la manda, reemplaza `arte_arenas.webp` / `_cel` / `arenas.webp`. La luciérnaga actual está pegada desde su lámina.
- El accesorio «Lentes/Gafas» no tiene dibujo en la luciérnaga nueva: en el portal se muestra el Birrete.
- **Preguntas abiertas a Pablo:** si se saca la ropa que no se ve y se devuelven los puntos; si el regalo de un amigo se entrega ya (como hoy, con desafío de 7 días) o queda bloqueado hasta cumplirlo.
- Equilibrio de la Defensa: probado solo con un robot en los niveles 1, 3, 6, 9, 15 y 18. Ajustar cuando la jueguen personas.
- **Plan con Pablo (20/12):** los dos mundos ya están (g104). Falta: sacar de la Tienda, el Armario y la Caja de la suerte la ropa que no se ve en el cuerpo nuevo (y devolver los puntos), y premios en las Arenas por estudiar, con tope diario (Pablo lo está pensando: no hacerlo sin preguntarle).
- Muchos textos del registro dicen «luciérnaga» en femenino.
- **Equilibrio medido el 20/12 (4.000 peleas por nivel; parejo ≈ 46 % porque hay 8 % de empates):** Maga 30–34 % (floja), Sanadora hasta 59 % en nivel 25. Falta corregirlo.
- Arte guardado para después: mosquito (jefe), mantis roja, mantis azul y mariposa dorada (aspectos raros).
- Vigilar el equilibrio de tipos en niveles altos (a g53 andaba en: Sanadora 62 %, Guardiana 42 %, Fuerte 44 %). Volver a medir después de todos los cambios hasta g102.
- Ideas que salieron: pulso de hechizos, títulos y rachas, archienemiga.
- **Estudio, próximas etapas (Pablo, 20/12: «que un profesor de primaria, secundaria y universidad recomiende Mi Luciérnaga»):** rediseñar Aprender y Juegos con la calidad del portal (menos saturado, que se entienda solo), modos por materia (idiomas, matemática con problemas, anatomía con imágenes), repaso espaciado visible y examen de práctica con la IA. El límite de 5 materias (`NW_CUAD.MAX`) sigue: pensar si subirlo (cada materia es un documento de Firestore, máx. 300 000 caracteres).
- **Gemini real no se probó desde acá** (este entorno no llega a Google): si no arma tarjetas, mirar la consola del navegador y `NW_IA.estado()`. Causas probables: dominio `mi-luciernaga.github.io` no agregado a la clave de reCAPTCHA Enterprise, API de Gemini no habilitada o nombre de modelo.
- Lo que no se puede probar acá: el Firebase real, un iPhone de verdad y la cuota Spark con muchos usuarios.

## Cómo arrancar (para Claude)
1. `git clone https://github.com/mi-luciernaga/mi-luciernaga.github.io` y `git log --oneline | head -20`.
2. Leer esta guía; después las secciones de `docs/MAPA_PROYECTO.md` que hagan falta (el MAPA llega con detalle hasta g53, sección 69).
3. Servir con `python3 -m http.server` y abrir `index.html?arenas` con Playwright (celular 390 px y PC) para ver el estado actual **antes** de cambiar nada.
4. Hacer lo que pida Pablo, probar, subir (gNN+1) **actualizando este archivo en el mismo commit**, y entregar con capturas + lista honesta de lo no probado.

## Historial desde g103 (agregar una línea por cada commit)
- 2026-12-20 · g103 · Campeones: cada tipo pelea con su insecto (6 personajes de 16 poses con arte de GPT), también en la portada, los retratos, el perfil, la pantalla final y al elegir tipo; disparos desde la mano de cada uno; el jefe sale con su dibujo en la pantalla final; arreglo de estilos de g101 que no llegaban al celular; cuando tiembla la cámara el borde se rellena con el escenario (en los temblores fuertes todavía se nota la unión)
- 2026-12-20 · g104 · Dos mundos: portal nuevo con dos puertas (Estudio y Arenas), Arenas a pantalla completa sin los menús de estudio y con botón para volver; arreglo de la lentitud en Chrome (portal de 23 a 60 cuadros por segundo en PC floja) y modo liviano automático; perfil del luchador con su insecto grande y su rol, filas de rivales y selector nuevos, menú de Arenas ancho en PC; barras de vida de lado a lado y carteles por debajo
- 2026-12-20 · g105 · Arenas ordenadas: Duelo, «Tu mano», Grimorio y pociones borrados (lo guardado se convierte una vez en puntos y cajas); El Canto pasa a ser la Defensa del Tocón con el mismo luchador, atributos y hechizos; cinco lugares fijos con Pelear al medio y Tienda a la vista; tarjeta de jugador con la portada de fondo; íconos del ranking arreglados; portada que ya no se estira; portal con fotos para tocar de los dos mundos y la historia del apoyo y los regalos
- 2026-12-20 · g106 · Portal: la historia del apoyo se cuenta sola (la luciérnaga cambia de cara, alas y accesorio), cartel grande con la ilustración de Arenas y «Lúcete» por piezas; botón de volver en todas las pestañas de Arenas; el menú ya no tapa el selector de luchador; todo ajustado a pantallas bajas (1265×599); portadas de perfil sin la rayita y más nítidas; barras de desplazamiento del color del bosque
- 2026-12-20 · g107 · Talentos: cada clase tiene 10 propios con rangos I, II y III que se abren con el nivel (se ven en Luchador, perfil y al elegir luchador; se anuncian al subir de nivel); los talentos sueltos se borraron y cada uno pasó a ser una caja de plata; las clases quedaron parejas (44–55 % en todos los niveles); mochila nueva con la ficha que cambia al pasar el cursor; se borró «Tu colección»; ilustración de Seedream de fondo al elegir luchador
- 2026-12-20 · g108 · Portal: «Nadie estudia solo» en 4 capítulos con una explicación debajo, la misión del regalo (Gabriel regala Alas del Fénix y deja la misión Célula · Órganos de 10 a 100; al cumplirla le llega «¡Tu regalo me ayudó!»), alas del regalo completas; bloque «Destruye jefes en la Torre de la Luna Rota» con la imagen de la Espada sagrada pulida (sangre pasada a energía violeta)
- 2026-12-20 · g108b · Selector: si la lámina de un insecto tardaba más de 12 s, se dibujaba la luciérnaga (pasaba con la Libélula). Ahora hay retratos livianos (`img/campeones/r_*.webp`, `CAMP.rim`) y nunca se cae a otro insecto
- 2026-12-20 · g109 · Estudio: IA con Gemini (Firebase AI Logic + App Check) que arma tarjetas, preguntas que hacen pensar con explicación, verdadero o falso y pasos, con respaldo por reglas; hasta 10 PDF de una vez (60 páginas c/u) y los escaneos los lee la IA; las fórmulas ya no se cortan en el «=», «Ejemplo:» no es un concepto, listas con su grupo, preguntas según el tipo de tarjeta; los temas de solo pasos ya no se pierden; «Dilo en voz alta» abre con cualquier materia; títulos en mayúsculas pasan a forma normal; fila de temas que se aplastaba en pantallas bajas
- 2026-12-20 · g110 · Juegos de estudio: Lluvia de cartas vuelve a caer (y el reloj del Duelo) con 3 velocidades; vidas en Cartas misteriosas y Ordena la idea; «Escuchar» y «Escucha tus apuntes» solo en idiomas; la IA corrige lo que explicas en «Dilo en voz alta» y el Modo oral; aviso claro si el navegador no reconoce la voz (Brave); «¿Qué practicas?» (toda la materia, lo que ya viste o un tema) y explicación de cómo se adaptan; las Arenas quedan en pausa al volver a Estudio y los retratos dejan de dibujarse escondidos
- 2026-12-20 · g110b · Tocar un interruptor, una pestaña o un botón dentro de la misma pantalla ya no la manda arriba (ventanas de materias y juegos guardan el desplazamiento; las pestañas Camino/Estudiar salen de la lista de «cambio de sección» en `navegacion.js`). Prueba: `docs/herramientas/scroll.py`
- 2026-12-20 · g111 · Arenas: cada clase tiene su rama de hechizos (salen más seguido y rinden 10 % más, nadie pierde nada; equilibrio 45–54 %); auras visibles detrás del luchador y en el vestidor; precio a la vista en lo que todavía no te alcanza; botón Vestidor en Luchador; tocar un hechizo en el celular muestra la ficha arriba; tienda con saldo y 3 pasos de cómo funciona
- 2026-12-20 · g112 · Pelea y menú: PELEAR como botón gema y la pestaña actual marcada; misiones con «Reclamar todo»; rivales con atributos explicados y «Ver perfil»; en la pelea se ven los hechizos de cada uno (se apagan al usarlos), sus atributos al tocar y la vida que se cae; cada victoria da puntos de batalla; final de pelea premium (liga con barra, premios, aura, ver perfil del rival, sin el marco roto)
