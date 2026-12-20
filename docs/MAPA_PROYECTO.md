# Mapa del proyecto — Mi Luciérnaga · Alemán A1 (Nicos Weg)
Actualizado: 10/12/2026 (**navegación más rápida y cómoda**, sección 32 · Etapa D4, sección 31) · antes: Etapa A · B · Portal · D1 · D2 · alas premium · Luces y Colección v2 · D3 · Arenas entrega 1 · **Arenas entrega 2: luciérnagas reales, duelo manual con combos, liga, hechizos coleccionables, pestaña propia, juegos de cuadernos siempre a la vista**). Las líneas cambian con cada versión: buscá por los textos indicados.

## 1. Dónde está publicado
| Qué | Dónde |
|---|---|
| App | https://mi-luciernaga.github.io/ |
| Código | GitHub: organización `mi-luciernaga`, repo `mi-luciernaga.github.io`, rama `main`, raíz. **Desde la Etapa A es una carpeta**: `index.html` + `audio/` + `js/` + `css/` (ver sección 2) |
| Firebase | proyecto `mi-luciernaga-nw-a1` (Spark). Auth: Correo/contraseña + Google. Dominios autorizados: `localhost`, `mi-luciernaga-nw-a1.firebaseapp.com`, `mi-luciernaga-nw-a1.web.app`, `mi-luciernaga.github.io` |
| SDK | Firebase 10.14.1 cargado con `import()` dinámico desde `https://www.gstatic.com/firebasejs/10.14.1/` (solo cuando hace falta cuenta) |
| Reglas | `reglas-firestore.txt`. D1 sumó `cuadernos/{uid}/c/{c1..c5}`. **Arenas entrega 2 sumó `arena/{uid}` y `arena/{uid}/ev/{id}`** (publicar las reglas ANTES de subir el sitio). `rankOk` acepta `lv` (1–99) |

## 2. Estructura del sitio (Etapa A)
```
index.html            ~1,6 MB · 12.012 líneas · toda la app (marcado, estilos y scripts de siempre)
audio/normal/*.mp3    44 frases de Voces a velocidad normal  (antes iban dentro del index, en base64)
audio/lento/*.mp3     44 frases a velocidad lenta
js/arte3.js           NWART3: ropa, accesorios nuevos, premium, marcos, regalos, caras (~228 KB)
js/eventos.js         NUEVO · canal de eventos NW_BUS (sección 10)
js/catalogo.js        NUEVO · catálogo único NW_CAT con una sola escala de rareza (sección 10)
js/rareza.js          NUEVO · Etapa B: rareza y precio de accesorios, movimiento por rareza (sección 11)
css/rareza.css        NUEVO · Etapa B: animaciones por rareza
js/accesorios.js      NUEVO · Etapa B3/B4: arte de los 34 accesorios y capa de la ropa que se mueve (sección 11)
css/accesorios.css    NUEVO · Etapa B3/B4: movimiento de ese arte y pausas
js/portal.js          NUEVO · Portal de inicio (se carga solo la primera vez o con ?portal) · sección 12
img/portal-vitrina.webp NUEVO · carrusel del portal: 8 alas + 7 conjuntos de ropa mítica + 6 marcos (una sola imagen)
img/portal-juegos.webp NUEVO · carrusel del portal: 5 capturas reales de juegos
img/compartir.jpg     NUEVO · vista previa al compartir el link (WhatsApp, Instagram…), 1200×630
css/fuentes.css       Bricolage Grotesque + Atkinson Hyperlegible Next (base64, ~144 KB)
js/cuadernos.js       NUEVO · D1 · datos de los cuadernos (NW_CUAD) · sección 13
js/cuadernos-ui.js    NUEVO · D1 · pantallas de los cuadernos (NW_CUADUI)
css/cuadernos.css     NUEVO · D1 · estilos de esas pantallas
js/cuaderno-lector.js NUEVO · D1 · lector de apuntes en el celu, sin IA (NW_LECTOR). Se descarga recién al sumar apuntes
js/cuaderno-pdf.js    NUEVO · D1 · abre PDF con pdf.js (NW_PDF). Se descarga recién al elegir un PDF
js/ritmo.js           NUEVO · D2 · motor de dificultad «Tu ritmo» (NW_RITMO) · sección 14
js/cuaderno-juegos.js NUEVO · D2 · Estudiar, Cadena de parejas, Preguntas, Lluvia de cartas y pantalla Tu ritmo con cuadernos (NW_CJUEGOS)
css/cuaderno-juegos.css NUEVO · D2 · estilos de esos juegos
js/cuaderno-juegos3.js NUEVO · D3 · Cartas misteriosas, Duelo de preguntas, Ordená la idea, Rompecabezas del tema, Escuchá tus apuntes (NW_CJ3) · sección 17. Se descarga al abrir uno de esos juegos
js/cuaderno-voz.js    NUEVO · D3 · Decilo en voz alta: Explicar, Pronunciar, Modo oral (NW_CVOZ). Se descarga al abrirlo
js/aventuras.js       NUEVO · D3 · Aventuras con tu cuaderno: 8 mundos escritos a mano, mapa, misiones, guardián (NW_AVENT). Se descarga al abrirlo
js/laminas.js         NUEVO · D3 · 12 láminas, álbum por cuaderno en Colección (NW_LAM). Se descarga con el Rompecabezas, las Aventuras o la Colección (si hay cuadernos)
js/cuadernos-hoy.js   NUEVO · D4 · tus cuadernos en toda la app (NW_D4): Plan de hoy, Misión de hoy, Consejos, Mi progreso, Hoy, columna de PC, avisos, logros, desafío de regalo, láminas en el perfil · sección 31
css/cuadernos-hoy.css NUEVO · D4 · estilos de lo anterior (pergamino, botones verdes)
js/navegacion.js      NUEVO · 10/12 · navegación cómoda (NW_NAV): arriba al cambiar de sección, pestañas de Mi luciérnaga a la vista, probador flotante en la Tienda, espejito en el Armario · sección 32
css/navegacion.css    NUEVO · 10/12 · estilos de lo anterior
js/arenas-entrada.js  NUEVO · Etapa G entrega 1 · cartel de Arenas en Juegos + ventana con iframe (NW_ARENAS) · sección 18
arenas/index.html     NUEVO · Etapa G entrega 1 · las Arenas (Duelo automático con builds, El Canto, Tu build), un solo archivo con canvas
arenas/img/           NUEVO · 20 PNG: alas izq/der y cuerpo de 5 luciérnagas (yo, tomi, ana, leo, sol) + 4 completas (ff-*)
css/cuaderno-juegos3.css NUEVO · D3 · estilos de todo lo anterior (se descarga junto con esos archivos)
js/alas-premium.js    NUEVO · 8/12 · alas premium de la portada (NW_PWING). Lo descarga js/portal.js · sección 15
js/vendor/pdfjs/      NUEVO · D1 · pdf.js 4.10.38 de Mozilla (legacy, licencia Apache 2.0): pdf.min.mjs + pdf.worker.min.mjs (1,8 MB, solo si alguien sube un PDF)
```
- Son **144 archivos** (con `arenas/` y los 2 js nuevos de la entrega 2): pasa el límite de 100 por subida web de GitHub. Como `audio/` no cambia, alcanza con subir `index.html`, `js/` (con `js/vendor/`), `css/` e `img/` (25 archivos). Si alguna vez hay que subir todo, en dos tandas (primero `audio/`, después el resto).
- **Se suben juntos.** Si falta `js/arte3.js` o `css/fuentes.css`, la app pierde la ropa y las fuentes. Si falta `audio/`, Voces usa la voz del navegador. Si faltan `eventos.js` o `catalogo.js`, hoy no se rompe nada visible.
- Funciona igual por `file://` (probado): todos los scripts nuevos son clásicos (`<script src>`), no módulos.
- Peso inicial: 3,7 MB → 2,0 MB (Etapa A) → **2,15 MB** con el arte de la Etapa B (`accesorios.js` pesa 160 KB, 22 KB comprimido). Los audios se descargan recién cuando se reproducen.

### Dentro de `index.html`
- **Arriba de todo:** `<script id="nw-dom-hub">` = `window.NWDOM` (planificador único del DOM, sección 6). Justo después: `<script id="nw-bus" src="js/eventos.js">`, `<script id="nw-rar" src="js/rareza.js">` y `<script id="nw-acc" src="js/accesorios.js">`. Después `<link id="nw-fonts">` y `<script id="nw-art3-data" src="js/arte3.js">`.
- **86 bloques `<style>`** y **62 `<script>` en línea**, acumulados por versión (`v34-shell`, `v48-layout`, `nwacc-css`, `nw-s3*`, `nw-sA…sH`, …). Hay ~2.990 `!important`. A consolidar en la etapa H.
- **Al final del `<body>`:** `<link id="nw-rar-css" href="css/rareza.css">`, `<link id="nw-acc-css" href="css/accesorios.css">` y `<script id="nw-cat" src="js/catalogo.js">`.
- Imágenes en base64: **ninguna** (el mapa anterior decía 88: eran los audios). Todo el arte es SVG: `NWART3` en `js/arte3.js` y `NWART` (accesorios viejos) dentro de `<script id="v76-js">`.
- **Secciones `<main>`:** `hub` (Aprender, también dibuja Juegos y Aventuras), `duelo` (Duelo de verbos), `frases`, `estudiar`, `final`, `maestro`, `quiz`, `parejas`, `puzzle`, `cartas`, `lluvia`, `progreso`, `aventuras`. La pantalla social (Amigos, Ranking, Tienda, Más, perfiles) vive en `#amigos` y la dibuja el módulo de cuentas.
- **Armazón de PC (v34):** `.v34-app` = `#v34-nav` (menú izquierdo) + `.v34-center` (secciones) + `#v34-right` (columna derecha).
- **Menú celular (≤760 px):** Aprender · Juegos · Mi luciérnaga · Amigos · Más. Tienda y Ranking viven en Más.
- **Menú:** botones `[data-nav="aprender|juegos|recompensas|aventuras|desafios|estudiar|voces|progreso"]` + `#nwnav` (Amigos), `#nwrank` (Ranking), `#nwshop` (Tienda), `#nwmas` (Más). Se arma en `function navBtn()` del módulo de cuentas.
- **Tema:** SOLO Noche. `applyTheme()` pone siempre `data-theme="dark"`.
- **PC:** `html,body{overflow-x:clip}` (con `hidden` se rompía el `position:sticky`).

## 3. Módulo de cuentas: `<script type="module" id="nw-account">`
Queda en línea a propósito: un módulo externo no carga por `file://`.
Configuración arriba: `CFG` (Firebase), `APP_URL='https://mi-luciernaga.github.io/'`, `envBad()` (detecta `file://`), `withTimeout()`, `errMsg()`.

**Capa de datos** `real()` → objeto `API` (reemplazable con `window.__NW_API` para pruebas). Métodos: `warm, onUser, signUp, signIn, signOut, deleteUser, google, googleBack, setUserName, getUser, createProfile, getSave, putSave, findName, listFriends, listInbox, sendReq, acceptReq, declineReq, putPub, getPubs, sendNote, listNotes, countNew, markRead, putFeed, delFeed, putRank, delRank, listRank, rankPos, hasFeed, listFeed, putProfile, getProfile (lee profiles), delProfile, removeFriend`.
- Hay dos `getProfile` en el objeto; gana la de `profiles`. Para `users/{uid}` usar `getUser`.
- La cuenta arranca solo si hay `a1:acc:meta` en el guardado local (así no se gasta cuota sin cuenta).

**Registro / ingreso:** `openAuth` → `drawAuth` (Google + @usuario/código) → `submit` · Google: `gStart` → `API.google()` → `gAfter` → `drawSetup` "Último paso" → `setupSubmit` → `mkProfile` → `afterAuth(uid, nombreReal, id, nombreLuciérnaga)`. Mail interno: `<@usuario>@luciernaga.nwa1.app`.
**Google:** precarga Firebase al abrir la ventana; aviso `#nwgh` a los 7 s; ventana bloqueada → mismo aviso (no redirección, salvo `auth/operation-not-supported-in-this-environment`).
**Pantallas sociales** (`am.v`): `home, friends, prof, add, vit, pts, rank, cprof, shop, cat, item, done, mas, me`. Acciones en `act()` (`data-a="…"`).
**Datos del módulo:** stickers y regalos de cariño `STK` (id → [nombre, rareza 1–7, c1, c2, contexto, 'g' si es regalo, precio]); frases de apoyo `PH` (38, tonos a ánimo, k constancia, g gramática, f festejo, c compañía); cariño ♥ (`hGet/hAdd/hSpend`); ánimo (`window.NW_MOOD_SET`); avisos (`window.NW_AVISOS`).
**`window.NWACC`:** `shop, bell, friends, open, me, sync, publish, state, hearts, hadd, check, week, vit, stk, tell, avatar, sets, plaque, ped, trPts` y, desde la Etapa A, `stkKeys, stkCost, phrases` (solo lectura, para el catálogo).

## 4. Datos en Firestore (ver `reglas-firestore.txt`)
| Colección | Contenido | Quién lee |
|---|---|---|
| `names/{@usuario}` | `{uid, name, t}` — reserva única del @usuario | con sesión |
| `users/{uid}` | `{id, name, t}` — `name` se puede actualizar | con sesión |
| `profiles/{uid}` | `{real, cc, ph (≤12 KB), ff, t}` | dueño, amigos, comunidad |
| `saves/{uid}` | `{data (todo el localStorage a1:*), t, prev}` — **data < 700.000 caracteres** | solo dueño |
| `users/{uid}/inbox/{fid}` | pedidos de amistad | dueño |
| `users/{uid}/friends/{fid}` | amigos | dueño |
| `users/{uid}/notes/{nid}` | mensajes (`p_…`, 10 por amigo y día) y regalos (`g_…_n`) | dueño |
| `pub/{uid}` | resumen para amigos (`sm` < 3000) | dueño y amigos |
| `feed/{uid}` | "momento" de la comunidad | con sesión |
| `rank/{uid}`, `rankw/{semana}/u/{uid}` | rankings, con `lv` | con sesión |
| `cuadernos/{uid}/c/{c1..c5}` | **D1** · `{n, col, v, t, d (JSON < 300.000), src}` — máx. 5 por persona (los ids c1–c5 lo aseguran) | solo dueño |
| `pub/{uid}.sm.cu` | **D4** · dentro del resumen para amigos (texto de siempre, sin reglas nuevas): `{d tarjetas dominadas, t temas terminados, g guardianes, l [láminas a la vista ≤6], n nombre del cuaderno (solo si la persona lo prende)}` | dueño y amigos |
| `arena/{uid}` | **Arenas** · `{name, ln (luciérnaga ≤20), av (look ≤60), lv, b [4 hechizos], u (Definitivo), tr (trofeos), w, t}` — solo si entró a la liga | con sesión |
| `arena/{uid}/ev/e_{atacante}_{AAAAMMDD}_{0-9}` | **Arenas** · aviso al defensor `{from, name, ln, av, g a/d, tr 0–40, gg, k liga/entreno, d, t}` — lo escribe quien ataca (también en la liga), lo lee y lo borra la dueña/o | dueño |
Los campos `name` de inbox/friends/notes/feed/rank/pub deben ser **igual** a `users/{uid}.name`.
**Etapa D1:** los cuadernos NO entran en `saves` (límite de 700.000 caracteres): van en `cuadernos/` y en el celu con prefijo `nwc:` (no `a1:`).

## 5. Datos locales (localStorage, prefijo `a1:`)
- Cuenta: `a1:acc:meta` (uid, name, id, exp, comm…), `a1:acc:me`, `a1:acc:profs`, `a1:acc:cache`, `a1:acc:sent`, `a1:acc:sent2`, `a1:acc:acted`, `a1:acc:localbackup`, `a1:acc:cloudbackup`.
- Progreso: `a1:v26-learning` (misión diaria, repasos), `a1:nicosweg:course:v38` (camino), `a1:v34-days` (racha), `a1:prog`, `a1:days`, `a1:t`, `a1:vz:ok` (Voces).
- Economía: `a1:wallet:v1` (◆), `a1:v90:hearts` (♥), `a1:v76:earned`, `a1:v78:paid`, `a1:v76:wardrobe` (todo lo que tiene y lleva puesto la luciérnaga), `a1:v81:pay`, `a1:v82:daily`, `a1:v79:claim`.
- Corazón y premios: `a1:v95:mood` (ánimo), `a1:v95:glog`, `a1:v95:pr`, `a1:v95:open`, `a1:v95:smax`, `a1:v90:vit` (vitrina), `a1:nw:pr` (Premios / Caja de la suerte), `a1:nw:gv` (Gracias a vos), `a1:nw:tm` (tiempo de estudio), `a1:nw:av:lv`, `a1:nw:avisos`, `a1:nw:sets`.
- Luciérnaga: `a1:v80:name`. Tema: `a1:theme`.
- **D4:** `a1:nw:d4` (viaja en saves): `mis` (misión de hoy por cuaderno, `paid`), `c` (aciertos, explicaciones en voz alta, último juego), `day` (rondas y dominadas al empezar el día), `wk` (minutos por día y cuaderno, 15 días), `av` (avisos ya dados), `sh` (qué ven tus amigos: `l` láminas, `n` nombre del cuaderno, `e` números), `lm` (láminas elegidas para el perfil).
- **Arenas:** `a1:nw:arena` (trofeos, hechizos `h`, builds `b/sel/def`, cofre, misiones `mis`, avisos pendientes `out`, caché de rivales `rv`, feed, récord del Canto; viaja en `saves`), `a1:nw:arena:est` (minutos de estudio de hoy para la misión). En el iframe: `nwp:tut2` (cartel de ayuda del duelo, una vez).
- **Cuadernos (D1, prefijo `nwc:`, fuera de saves):** `nwc:idx` (lista), `nwc:c:<id>` (cuaderno completo), `nwc:act` (`a1` o id del cuaderno elegido), `nwc:own` (uid dueño), `nwc:del` (borrados pendientes de la nube).
El progreso local depende de la dirección: lo guardado con `file://` no aparece en la web; con cuenta se recupera de la nube.

## 6. Rendimiento
- **Un solo observador del DOM:** los módulos se registran con `NWDOM.watch(nombre, fn[, {delay}])`. `NWDOM.stats()` en consola.
- Escrituras solo-si-cambió: `NWDOM.attr / text / hidden / cls / html`.
- Animaciones solo con `transform/opacity`; todo respeta "reducir movimiento".
- **Medido el 7/12 (Chrome, CPU 4× más lenta, promedio de 3):**

| | Antes de la Etapa A | Después |
|---|---|---|
| Peso inicial | 3.724 KB | 1.978 KB |
| Carga, celular sin sesión | ~1,9 s | ~1,5 s |
| CPU en reposo, celular sin sesión | 2,4 ms/s | 2,8 ms/s |
| CPU en reposo, celular con sesión (simulada, 15 s después de cargar) | 3,0 ms/s | 3,1 ms/s |
| CPU en reposo, PC con sesión (ídem) | 12,4 ms/s | 12,7 ms/s |
- Los primeros ~10 s con sesión la CPU sube a 80–115 ms/s en las dos versiones: es el arranque de la cuenta (sincronización, regalo del día, avisos). Candidato para la etapa H.

## 7. Cómo probar
- Servidor: `python3 -m http.server` en la carpeta del sitio. Por `file://` también anda (sin cuenta).
- Herramientas en `herramientas_pruebas.zip`: `harness.py` (servidor, reloj y azar fijos, bloqueo de Google), `mock_api.js` (Firebase simulado con sesión, 2 amigos, pedido de amistad, regalo y ranking), `seed.py` (sesión guardada), `snap.py` (captura 14 pantallas × celular/PC × con/sin sesión y su firma), `cpu.py` y `cpu_idle.py` (CPU y carga), `smoke_a.py` (catálogo, eventos, audio, `file://`), `split.py` + `patch_a.py` (cómo se armó la Etapa A desde el index viejo).
- Firebase simulado: `window.__NW_MOCK_ON='in'` + `mock_api.js` como init script, y `a1:acc:meta` sembrado.
- **Con sesión las pantallas varían solas entre corridas** (regalo del día, avisos que llegan en distinto momento): comparar contra DOS corridas del original y, si difiere, esperar la carga completa.
- Firebase real: solo desde https://mi-luciernaga.github.io/ en un navegador de verdad.

## 8. Sistema de diseño "Noche"
- **Referencias:** https://claude.ai/artifact/6zDWk4i8zBUGGA4gKeGMr6 · maquetas https://claude.ai/artifact/FKU72zQKbzLgYbVropcdpD · escalera de calidad (Etapa B) https://claude.ai/artifact/BBizrEkU48TToQ5yAMUvLu
- Tokens (`nw-s3`): `--bg #0E1A1F`, `--surface-1 #15242B`, `--surface-2 #1C2F37`, `--surface-3 #263C45`, `--line #2B434D`, `--ink #EDF4F0`, `--ink-2 #B1C4BC`, `--ink-3 #8FA69D`, `--luz #FFCB3D`, `--hoja #5AD594`, `--cielo #6CCBFF`, `--carino #FF85B4`, `--brasa #FF8576`, `--rar-1..7`, radios 10/16/24/32.
- Fuentes: Bricolage Grotesque (títulos, números, alemán) y Atkinson Hyperlegible Next (texto), en `css/fuentes.css`.
- Capas `nw-s3*`, scripts `nw-de`, `nw-s3-js`, `nw-s3-luci`, `nw-s3-shop`, `nw-s3-scan` (detalle en la versión anterior de este mapa).

## 9. Etapa 3 · El corazón de la app (diciembre 2026)
- **Volver atrás** (`#nw-hist`, `window.NW_HIST`): historial único; juegos = hojas; cierra ventanas `[data-nw-ov]`.
- **Arte** (`NWART3`): 5 caras, 10 marcos en capas, 41 prendas, 11 accesorios nuevos, 7 premium con movimiento propio, 32 regalos.
- **Ánimo automático** (`#nw-uff-js`): 3 errores seguidos → "Uff, esta costó" y `sm.md` para amigos. También triste (perdió la racha), querida (regalo) y orgullosa (nivel). Dura 24 h.
- **Amigos**: "Necesitan un empujón" y "Para festejar"; Regalar con motivo (`sticker.frase.motivo`, ≤20 caracteres) y Mandar ánimo.
- **Abrir el regalo** (`openGift`), **perfil de amigo** con pestañas (`prof3H`), **niveles** (`#nw-lv-js`, `window.NW_LV`, `NW_EMBLEM`): XP = ◆ ganados × 3 + regalos hechos × 5 + racha máxima × 10.
- **Emblema de nivel en el ranking:** hecho. `rankDocs()` publica `lv` y `rkWho()` dibuja el emblema; si Firestore rechazara `lv`, se publica sin él.

### 9c. Fases A–H (estaban en el código y no en el mapa)
| Bloque | Qué hace |
|---|---|
| `nw-sA-js` | modo foco (`html[data-focus]`) y panel de consejos con tu luciérnaga (ya no hay maestra) |
| `nw-sB-js` | tu luciérnaga acompaña: plan de hoy, cartel de acierto/error, fin de ronda |
| `nw-sC1-js` | Mi luciérnaga en pestañas Hoy · Armario · Colección · Logros |
| `nw-sD2-js` | la lección empieza con tu luciérnaga |
| `nw-sE2-js` | aviso de nivel nuevo y +1 ♥ cada 10 min de estudio activo (máx. 5/día, automático, solo con cuenta) |
| `nw-sG2/G3-js` | pausa de alas fuera de pantalla; scroll a lo que te estás probando |
| `nw-sH2-js` | Armario (lo puesto, en grande) y Colección (lo que tenés, lo que falta, lo regalado) |
| `nw-prem-js` | Premios: regalo del día, logros con premio, Caja de la suerte (probabilidades `ODDS`, `PITY` 10), Gratis hoy |
| `nw-gv-js` | «Gracias a vos»: cada regalo trae un desafío de 7 días; si lo superás, al amigo le llega «¡Tu regalo funcionó!» |
| `nw-cer-js` | `NW_BOX` y `NW_CER`: cajas y ceremonia; cuanto más rara, más larga la espera y más fuerte el festejo |
| `nw-wings-js` | `NW_WINGS`: alas dibujadas por capas (3 niveles de detalle) |
| `nw-wtier-js` | `NW_MYWT`: alas comunes que cambian cada 10 niveles |
| `nw-s9-js` | `NW_RARMV`: movimiento por rareza **en las tarjetas** (épica/legendaria/mítica). Lee la rareza del color `--rc` |

## 10. Etapa A · Cimientos (7/12/2026)
Nada cambia a la vista: los módulos nuevos solo leen y avisan. Comparado pantalla por pantalla contra el original (sección 7).

### `js/catalogo.js` → `window.NW_CAT`
- Todos los objetos en un solo lugar con **una escala de rareza 1–7**: 1 Común · 2 Poco común · 3 Especial · 4 Rara · 5 Épica · 6 Legendaria · 7 Mítica. `NW_CAT.RAR[q]` = `{n, c (color de tarjeta), tk (var(--rar-q)), mv ('' | e | l | m)}`.
- Códigos de siempre (viajan en regalos y perfiles, NO cambiarlos): `o:` accesorio, `r:` ropa, `w:` alas, `p:` premium, `f:` marco, `b:` fondo, `s:` sticker/regalo de cariño, `fr:` frase de apoyo, `h:` hechizo de arena (definidos sin precio, no aparecen en pantalla: `viento, rayo, fuego, ciclon`).
- Hoy: 226 objetos = 32 accesorios (31 a la venta + Gorro de aprendiz de bienvenida) · 41 ropa · 15 alas · 10 premium · 11 marcos · 6 fondos · 69 stickers y regalos · 38 frases · 4 hechizos.
- Uso: `NW_CAT.all()`, `get(code)`, `q(code)`, `byType('o')`, `rar(q)`, `old('Dorado')` → 6, `check()` (debe dar `diferencias: []`), `setQ(code, q)` (para la Etapa B).
- Lee de `NW_SOCIAL.src()` (agregado en `v76-js`: devuelve `ITEMS(), FR, BG, PR, wgList()`), `NWART3.ropa` y `NWACC.stkKeys/stk/stkCost/phrases`.
- **Escalas viejas que todavía usa el código** (a migrar en la Etapa B, todas traducidas en `NW_CAT`): nombres de color `Gris/Marrón/Verde/Azul/Morado/Dorado/Legendario` (`NWRC`, `RN()`; ojo: "Legendario" = Mítica); `NWART3.rar` con 6 niveles (sin Poco común, se convierte con `R7=[0,1,3,4,5,6,7]`); accesorios con rareza por precio (`rOf(p)`); marcos con tabla `FRR`; `nw-s9` que adivina la rareza por el color.

### `js/eventos.js` → `window.NW_BUS`
- `on(evento, fn)` (devuelve la función para dejar de escuchar), `on('*', fn)`, `once`, `emit`, `last(n)`.
- Eventos que ya salen: `estudio:respuesta {ok, juego}` (de `snd.ok/snd.bad`) · `estudio:minuto {n}` (foco + pestaña visible + uso en el último minuto) · `economia:diamantes {antes, ahora, delta}` y `economia:carino {…}` (mirando `a1:wallet:v1` y `a1:v90:hearts` al guardarse) · `nav:pantalla {de, a, juego}` (lugar = `data-scr` + vista: `hub:juegos`, `amigos:shop`…) · `animo:cambia {m, motivo, privado}` · `social:aviso {k,…}` · `nivel:sube {lv}` (sale de los avisos: hoy solo con cuenta) · `catalogo:listo`.
- Pendiente para la Etapa C: `estudio:ronda` (fin de ronda), `leccion:fin`, `social:regalo-enviado` y `nivel:sube` sin cuenta.

### Arreglo incluido
- **Alas por nivel** (`nw-wtier-js`): `NW_MYWT` guardaba en caché por 4 s el escalón calculado mientras la página cargaba; si la luciérnaga se dibujaba en ese momento, quedaba con alas comunes y no se corregía. Ahora la caché se usa solo con la página ya cargada.

### Cómo se armó
`split.py` (saca audios, arte y fuentes del index viejo) → `patch_a.py` (adaptadores `NWACC.stkKeys/stkCost/phrases`, `NW_SOCIAL.src`, carga de `eventos.js` y `catalogo.js`, arreglo de alas). Desde ahora **el sitio es la fuente**: se edita directamente; lo nuevo va en archivos propios dentro de `js/`.

## 11. Etapa B · Rareza (pasos 1 y 2, 7/12/2026)
Escalera aprobada: https://claude.ai/artifact/BBizrEkU48TToQ5yAMUvLu

### Paso 1 · rareza nueva y precios de accesorios (`js/rareza.js` → `NW_RAR_ACC`)
- La rareza ya no sale del precio: está escrita a mano en `NW_RAR_ACC` (id → [rareza 1–7, precio ◆]). Franjas: Común 6–15 · Poco común 18–30 · Especial 35–60 · Rara 60–100 · Épica 110–170 · Legendaria 200–320 · Mítica 380–600.
- Común: Gorro de lana, Moño, Gorra, Lentes · Poco común: Margarita, Gorro de cumpleaños, Gafas de sol, Safari, Gorro de dormir · Especial: Cinta guerrera, Bufanda, Boina, Gorro de chef, Sombrero vaquero, Birrete · Rara: Vincha de gatito, Auriculares, Corona de laurel, Sombrero pirata, Corona de flores · Épica: Corona de hielo, Galera mágica, Halo angelical, Casco alado · Legendaria: Corona real, Tiara de luna, Cuernos de dragón · Mítica: Corona de fuego, Corona de cristal, Corona estelar, Corona de luciérnagas.
- Enganche en `ITEMS()` (`v76-js`): `if(window.NW_RAR_ITEMS)base=NW_RAR_ITEMS(base)`. Lo comprado y los códigos `o:<id>` no cambian.

### Paso 2 · movimiento según rareza (`js/rareza.js` + `css/rareza.css`)
- `nwFx` (en `v76-js`) pasa por `NW_RARFIG`: agrega `nwq nwq-<1–7>` a `.v65-fig`, envuelve la capa del accesorio (`svg.v65-prop`) en `<x-mv class="nwpw">` y suma chispas `<x-mv class="nwq-p">` desde Épica. (Las chispas son `x-mv`, nunca `<b>`/`<i>`: otro código toma la primera `<b>` de la tarjeta como nombre.)
- Rara respira · Épica flota y titila una chispa · Legendaria se mece, late el aura y suben 3 chispas · Mítica flota y se mece, suben chispas y dos luces orbitan.
- Solo se mueve dentro de `.v76-i` (tarjetas de tienda) y `.nwav-mv` (avatar de 72 px o más: Mi luciérnaga, Armario, perfil, podio, Gratis hoy). En chico, quieto.
- Al tocar: Poco común salta, Especial se balancea, Rara y Legendaria/Mítica laten (y estallan chispas), Épica gira un poco.
- Aura y brillo de color solo desde Épica (`NWG` y la línea del aura en `nwFx`, usando `NW_RARQ`).
- Pausa fuera de pantalla (`nwq-off`, IntersectionObserver registrado en `NWDOM.watch('rareza')`), con la pestaña oculta (`html.nw-paused`) y con "reducir movimiento".
- Medido con la corona mítica puesta (CPU 4×, reposo): Mi luciérnaga 7,1 ms/s (igual que antes), Tienda 5,7 ms/s (antes 4,7).
- Armado con `patch_b.py` (en `herramientas_pruebas.zip`).

### Paso 3 · accesorios redibujados (`js/accesorios.js` → `NW_RAR_ITEMS`)
Maqueta aprobada: https://claude.ai/artifact/BBizrEkU48TToQ5yAMUvLu (secciones "Paso 3" y "Paso 4").
- Los 31 accesorios con arte nuevo según su escalón + 3 legendarios nuevos: Corona de faroles (`o:faroles`, ◆ 240), Diadema de cometa (`o:cometa`, ◆ 280), Galera de noche estrellada (`o:galera`, ◆ 320). Hoy: **35 accesorios** (34 a la venta + Gorro de aprendiz).
- Escalones: Común 2–3 colores planos · Poco común + sombra y brillo · Especial + costura/patrón/hebilla · Rara metal, cristal o raso con luz · Épica segunda capa + aura propia · Legendaria partículas propias (`nwz-up`) + reflejo que cruza (`nwz-sh`) · Mítica partes que se mueven solas (llamas, astillas, órbitas) + aura viva.
- `accesorios.js` envuelve `NW_RAR_ITEMS`: agrega los 3 nuevos (y su rareza/precio en `NW_RAR_ACC`) y cambia `h` y `fx` de cada uno. Inserta una sola vez los gradientes y recortes (`<div id="nwz-defs">`, ids `nwz_*`).
- En Legendaria y Mítica, las chispas genéricas de `nwq-p` se ocultan (quedan solo para el estallido al tocar) y el accesorio en movimiento no lleva filtro de sombra/brillo (su aura lo reemplaza; así no se recalcula el filtro en cada cuadro).

### Paso 4 · ropa que se mueve (`NW_ROPA`)
- Las 19 prendas Legendaria/Mítica mantienen su dibujo; sus detalles pasan a `svg.nwz-rd` (encima de la luciérnaga, recortado al torso) y las míticas suman `svg.nwz-ra` (aura detrás). `NW_ROPA(svgLuciérnaga, idRopa)` saca los `nwsh-*` de esa prenda y agrega las dos capas.
- Enganches en `index.html`: `figure(o)` (≈ línea 4252) y `fig(o)` de `NW_V68` (≈ línea 10971). Fuera de esas figuras (por ejemplo el avatar chico de 62 px) la prenda se ve como siempre, con sus detalles de hoy.
- Se pausa fuera de pantalla (IntersectionObserver `NWDOM.watch('rareza-arte')`), con la pestaña oculta y con "reducir movimiento".

### Cómo se armó
`patch_b34.py` (enganches) + `gen_app.py` (genera `js/accesorios.js` y `css/accesorios.css` desde `acc_art.py` y `ropa_art.py`). Todo en `herramientas_pruebas.zip`. Para retocar un dibujo: editar `acc_art.py`/`ropa_art.py` y volver a correr `gen_app.py <sitio>`.

### Medido el 7/12 (Chrome, CPU 4× más lenta, celular con sesión simulada, promedio de 3, con Corona de luciérnagas + Buzo de llamas azules puestos)
| | Antes (pasos 1–2) | Después |
|---|---|---|
| Mi luciérnaga, reposo | 94 ms/s | 84 ms/s |
| Tienda (accesorios legendarios y míticos a la vista) | 174 ms/s | 158 ms/s |
| Reposo general con sesión, celular / PC | 3,1 / 12,7 ms/s | 2,4 / 9,0 ms/s |
- Ojo: Mi luciérnaga y Tienda con varias míticas a la vista son las pantallas más caras de la app. Candidatas para la etapa H.

### Pendiente
- `nw-s9` (efectos de tarjeta) sigue leyendo la rareza por el color: migrarlo a `NW_CAT` cuando se toque.
- Avatares chicos fuera de `figure`/`fig` (62 px en el menú) no usan la capa de ropa: están quietos, se ven bien.

## 12. Portal de inicio y cuerpito natural (7/12/2026)
Maqueta: https://claude.ai/artifact/BBizrEkU48TToQ5yAMUvLu (sección "Portal de inicio"). La app tiene la versión 3 (estructura de la primera maqueta + carrusel); el lienzo todavía muestra la versión 2.
- **Cuándo aparece:** `<script id="nw-portal-boot">` (arriba en `index.html`). Solo si la persona es nueva de verdad (sin `a1:acc:meta`, `a1:portal:v1`, `a1:wallet:v1`, `a1:v26-learning`, `a1:nicosweg:course:v38`, `a1:prog`, `a1:v76:wardrobe`) o con **`?portal`** en la dirección (para mirarlo: https://mi-luciernaga.github.io/?portal). Mientras carga `js/portal.js`, una tapa oscura evita que se vea la app de fondo (máx. 4 s).
- **Qué tiene (versión 3, la elegida):** la estructura de la primera maqueta + la luciérnaga de alas de luz que cambia de look sola, con chips "Probá en la cabeza / y la ropa" para cambiársela al toque · botones "Probar sin cuenta" y "Continuar con Google" (Google directo con `NWACC.google()`); "¿Preferís @usuario y código? Creá tu cuenta" abre el registro de siempre (`NWACC.auth('new')`) · **carrusel "Lo mejor de la app"** (26 imágenes que pasan solas: Alas · Camperas y trajes · Marcos · Juegos con capturas reales; flechas, deslizar, barra de progreso, el color de fondo sigue la rareza) · "Todo esto se gana estudiando… y te lo pueden regalar" · Cómo funciona · Apoyo (con la nota de privacidad) | Juegos + Tu luciérnaga (4 luciérnagas dibujadas por la app) · cierre.
- **"Probar sin cuenta"** → "¿Qué querés estudiar?": Alemán A1 (listo) o Mis apuntes (**Muy pronto**, hasta la Etapa D) → cierra el portal y va a Aprender. Guarda `a1:portal:v1 = {t, via}`.
- **"Guardá tu progreso":** hoja que aparece una sola vez después de 10 respuestas sin cuenta (`a1:portal:hoja`).
- **Cuerpito natural:** la luciérnaga sin remera (`NWART3.shirt.natural`, prenda `r:natural` "Cuerpito natural", gratis). Las personas nuevas arrancan con ella (`a1:v76:wardrobe = {ro:['natural'], rp:'natural'}`); la Remera Alemania sigue siendo la de siempre para quien ya usaba la app y está en Ropa para quien la quiera. Con el cuerpito natural puesto, la luciérnaga se ve así en toda la app (logo, plan de hoy, juegos): `NW_RPDEF` envuelve `NW_firefly`.
- **Enganches en `index.html`:** `nw-portal-boot` (+ estilo `nw-portal-wait`), `nw-natural` (después de `arte3.js`), `nw-natural2` (antes de `<style id="nw-s5">`), `NWACC.auth` y `NWACC.google` (al final del módulo de cuentas).
- **Medido:** portal abierto, celular, CPU 4× más lenta: ~43 ms/s (las animaciones se pausan fuera de pantalla). `portal.js` 85 KB + imágenes 585 KB, que solo descarga quien ve el portal (la primera vez).

### Ajustes del 7/12 a la noche
- **Título honesto** mientras no esté "Mis apuntes": "Aprendé alemán jugando." + cartelito "Muy pronto: también tus propios apuntes". En `build_portal_app.py`, `APUNTES = True` vuelve a "Estudiá lo que quieras, jugando." (hacerlo al terminar la Etapa D).
- **Vista previa al compartir:** etiquetas `og:*` y `twitter:*` en el `<head>` con `img/compartir.jpg`, descripción y un ícono (dibujado dentro de `index.html`, sin archivo). Armado con `patch_meta.py` y `og_image.py`.
- **Carga liviana:** las imágenes del carrusel se descargan recién cuando la persona se acerca a esa parte (las de juegos, cuando aparece un juego).
- **Franja "Nadie estudia solo"** justo debajo de los botones de arriba: te alientan si algo te cuesta, te festejan si te sale, y te regalan alas, marcos, trofeos y frases con ♥ cariño.
- **Alas que cambian + carteles (7/12, 19:50):** la luciérnaga de la portada cambia de look completo cada ~5 s (alas de luz, noche, fuego, aurora y oro: `hero_art.py` → `PALS`, `wings_for(k)`) y en cada vuelta aparecen 2 carteles de ejemplo (regalo de un amigo, misión, "completá lo que no te salió", "Tomi llegó a 30 días, regalale algo", "la comunidad festejó tu nivel"). Están en `TOASTS` de `build_portal_app.py`; clases `.pt-avs`/`.pt-aviso`. **Ojo:** no usar la palabra "toast" en clases nuevas: la app tiene una regla `[class*="toast"]` que les pone fondo claro a la fuerza. Nota visible: "Los carteles son ejemplos de cómo te alientan en la app".

## 13. Etapa D1 · Tus cuadernos (7/12/2026)
Maqueta aprobada: https://claude.ai/artifact/VJohEEPDXciAq4WY9MtEra (lienzo "Etapa D · Mis apuntes", 4 filas: cuaderno, juegos y ritmo, biblioteca y amigos, toda la app conectada).

### Decisiones (7/12)
- Se llama **Cuaderno**. Máximo **5 propios** por cuenta (los de la biblioteca, en D5, no cuentan).
- La app lee **en el celu, sin IA**: gratis, privado, sin internet, para todas las edades. **IA (Gemini) solo mayores de 18** (D5): los términos de la API de Gemini (vigentes desde el 23/3/2026) piden 18+ y prohíben apps usadas por menores; en el nivel gratis Google puede leer y usar lo que se manda.
- PDF hasta **30 páginas y 10 MB**. Word/PowerPoint: guardar como PDF. Fotos y PDF escaneados (leer letras): D5.
- Todos los juegos (los de hoy y los que vengan) usan cualquier cuaderno, con un **motor de dificultad** común por persona y por cuaderno (D2). Lo social (avisos, regalos con desafío, ánimo) funciona igual con cualquier materia (D4).
- Firebase: AI Logic activado (Gemini Developer API, AI Monitoring apagado). App Check registrado con **Fraud Defense** (reCAPTCHA Enterprise; el reCAPTCHA v3 clásico ya no se acepta), clave del sitio `6Lc43kEuAAAAAOnz3vSbifmzPyokg0b77WJk6KMA`, **sin "Aplicar"** todavía.

### Entregas
D1 tus cuadernos (hecha) · D2 ritmo + Estudiar, Parejas, Preguntas, Lluvia · D3 resto de juegos + Escuchá + Aventuras · D4 Hoy/misión/consejos/progreso/logros/avisos/regalos con cualquier cuaderno · D5 biblioteca, compartir, fotos con reconocimiento de letras, IA +18.

### `js/cuaderno-lector.js` → `NW_LECTOR` (sin IA)
- `leer(paginas, {nombre})` → `{titulo, lang:{f,b}, temas:[{n, cards:[{f,b,x,revisar?}], frases, pasos, grupos, preguntas, huecos}], stats}`. `desdeTexto(txt)`, `desdePlanilla(txt)` (dos columnas con tab), `lang(s)` (de/es/en/pt/fr/it aproximado), `partir(renglón)`.
- Detecta: encabezados y pies repetidos (solo en los 3 primeros/últimos renglones de cada página), títulos (por tamaño de letra, numerados, "Vocabulario…", o renglón corto seguido de contenido cuando no hay tamaños), `palabra – significado` (– — = → - :), renglones de detalle (letra más chica, "Kurzform…", conjugaciones), significados partidos en dos renglones, viñetas y pasos numerados, "• Palabra:" vacía (tarjeta para completar), preguntas con respuesta (fuera de diálogos), frases de diálogos (con quién habla) y frases para completar con la palabra o sus formas (verlieren → verloren).
- Probado con los PDF de Nicos Weg L2–L4: **68 de 68** palabras con su significado, 66 frases, 6 para completar. En Chrome con CPU 4× más lenta: 0,3–0,4 s por PDF.

### `js/cuaderno-pdf.js` → `NW_PDF.lineas(archivo, {alAvanzar})`
Carga `js/vendor/pdfjs/pdf.min.mjs` con `import()` la primera vez (por eso **por `file://` no abre PDF**: avisa con `code:'file'`). Errores con `code`: `largo` (>30 págs.), `grande` (>10 MB), `imagen` (escaneo sin texto), `file`. `isEvalSupported:false`.

### `js/cuadernos.js` → `NW_CUAD` (datos)
`list, get, active, setActive('a1'|id), libre, nuevo({n,col,src,lang,titulo,temas}), sumar(id, doc), guardar(c), borrar(id), lecciones(c)` (cada tema con tarjetas → lecciones de hasta 8), `stats, dominadas, marcarLeccion(id, lec, {ok,n,cards})` (guarda `prog.lec` y `prog.k[cardId]={n,ok}` para D2), `sync()`.
- **Nube (cuidar Spark):** 1 lectura de la colección (máx. 5 docs) por sesión, recién al abrir "¿Qué estudiás hoy?"; escritura 2 s después del último cambio; gana el más nuevo (`t`); si otra cuenta entra en el mismo celu, sus cuadernos no se mezclan (`nwc:own`).
- Eventos `NW_BUS`: `cuaderno:activo|guarda|nuevo|borra|leccion|sync|grande`.

### `js/cuadernos-ui.js` → `NW_CUADUI` (pantallas)
- Botón `.nwc-chip` debajo de "Tu camino" ("Alemán A1 · Nicos Weg ▾" o el cuaderno elegido) → hoja **¿Qué estudiás hoy?** (elegir, ⋯ Revisar y completar / Sumar apuntes / Borrar, Nuevo cuaderno, "x de 5").
- **Sumar:** PDF · Pegar texto · Escribir o dictar (dictado con `SpeechRecognition` si el navegador lo tiene) · Copiar de una planilla · Fotos (Muy pronto). Cuaderno nuevo (nombre y color) o sumar al elegido.
- **Leyendo** (pasos reales; páginas del PDF) → **Revisá y completá** (Temas / Tarjetas / Preguntas: editar, borrar, agregar, renombrar; marca las que faltan completar).
- Con un cuaderno elegido, Aprender muestra **su camino** (`#nwc-path`, `html.nwc-on` oculta lo de A1 menos "Para alegrar el día") y la lección abre **Estudiar** (tarjeta que se da vuelta, Escuchar con la voz del navegador en el idioma detectado, Todavía no / ¡La sé!, lo errado vuelve al final). Usa `snd.ok/bad/done` y emite `estudio:respuesta {juego:'cuaderno'}`, así el ánimo "Uff" y los sonidos funcionan igual.
- En Juegos, con un cuaderno elegido, aparece el aviso honesto "Muy pronto todos estos juegos van a usar tu cuaderno" (hasta D2/D3).
- Ventanas `#nwc-ov[data-nw-ov]`: el Volver del celular las cierra. Clases propias con prefijo `nwc-`/`is-` (la app ya usa `.sec`, `.ok`, `.on`, `.big`…). Mientras están abiertas, `.nwtoast` baja para no tapar.
- Enganche en `index.html`: 3 renglones después de `nw-cat` (`nw-cuad-css`, `nw-cuad`, `nw-cuadui`) + `listCuad/putCuad/delCuad` en la capa de datos y `NWACC.cuad` al final del módulo de cuentas.

### Medido (Chrome, CPU 4×, promedio de 3, con sesión simulada, 15 s después de cargar)
| | Antes | D1 con Alemán A1 | D1 con un cuaderno |
|---|---|---|---|
| Reposo celular | 1,5 ms/s | 1,6 ms/s | 1,7 ms/s |
| Reposo PC | 4,9 ms/s | 4,6 ms/s | 1,8 ms/s |
| Peso inicial | 2.157 KB | 2.226 KB | 2.226 KB |
- Pantallas de A1 comparadas (14 × celular/PC con sesión): iguales salvo el botón nuevo en Aprender; los globitos de avisos llegan en otro momento durante el arranque, y a los 10 s son idénticas.

### D3 · "Decilo en voz alta" (reemplaza Voces y frases según el cuaderno)
Idiomas: pronunciación como hoy. Otras materias: explicar en voz alta y la app marca las palabras clave nombradas y las que faltaron. Modo oral: grabarse y escucharse (solo en el celu). Alemán A1 no cambia.

### Pendiente de D1 / a mirar
- ~~Al pasar el mouse por «Elegir PDF»…~~ hecho en D2.
- PC: la columna derecha ("Para hoy", "Tu curso A1") sigue mostrando A1 con un cuaderno elegido (se adapta en D4).
- Probado por Pablo en la web real (PC, Brave): PDF leído, 23 tarjetas, `.mjs` servido bien por GitHub Pages. Falta: Safari de iPhone y la nube real entre dos dispositivos.
- Al pasar el mouse por "Elegir PDF" el navegador muestra "Sin archivos seleccionados": poner `title=""` (D2).

## 14. Etapa D2 · Tu ritmo y los primeros juegos con cuadernos (8/12/2026)
Maqueta aprobada: https://claude.ai/artifact/VJohEEPDXciAq4WY9MtEra (tableros Juegos, Parejas y Ritmo).

### `js/ritmo.js` → `NW_RITMO` (motor de dificultad)
- **Un ritmo por persona y por cuaderno**, de 1 a 5: sube con 3 aciertos seguidos, baja con un error. **Modo tranquilo**: sin reloj ni velocidad (igual se adapta).
- Va en `c.prog.r = {lv, run, calm, t}` del cuaderno (viaja a la nube con él: no hace falta tocar reglas). El de **Alemán A1** va en `a1:nw:ritmo` (entra en `saves`, es chiquito) y **solo se mide**: escucha `estudio:respuesta` de los juegos de A1; los juegos de A1 no cambian.
- Dominio por tarjeta en `c.prog.k[id] = {n, ok (0–5), e (errores), t}` (lo mismo que la D1: `ok >= 2` = dominada). Acierto +1, error −2.
- `params(cid)` según el ritmo: opciones 2→6, parecido de las incorrectas 0→0,9, escribir (solo en dominadas) 0→60 %, pista tras 1→3 errores, Lluvia 12→5,5 s, parejas 4→6, ronda 6→10 tarjetas. Tabla en `NW_RITMO.TAB`.
- `elegir(c, n)`: primero lo que cuesta y lo que hace rato no ves, después lo nuevo, y algo dominado para no olvidarlo. `distractores(c, k, cant, parecido)`: del mismo cuaderno; con más ritmo, más parecidas (letras en común, largo, mismo tema). `corregir(escrito, correcta)`: perdona tildes, mayúsculas, signos y un error de tipeo cada 6 letras; vale una de las partes («a, b / c»). `cuesta(c)`, `resumen(c)`, `explicar(cid)` (textos de Tu ritmo).
- Guarda 1,5 s después del último cambio (y el cuaderno sube a la nube 2 s después, como en D1).

### `js/cuaderno-juegos.js` → `NW_CJUEGOS` + `css/cuaderno-juegos.css`
- **Juegos con un cuaderno elegido:** arriba aparece «Con <cuaderno> ▾», la tarjeta «Todos estos juegos usan tu cuaderno · Ver tu ritmo» y los 4 juegos con sus barritas de ritmo. Se ocultan las tarjetas de A1 de Cadena de parejas, Lluvia y Estudiar (vuelven con Alemán A1). El resto lleva el cartel honesto «Estos juegos todavía son de Alemán A1».
- **Estudiar:** tarjeta que se da vuelta + Todavía no / ¡La sé!; en lo dominado, a veces hay que **escribir** (con Pista). Lo que no salió vuelve al final.
- **Cadena de parejas:** 4–6 parejas; con ritmo alto, parejas parecidas entre sí. Error → baja el ritmo y, según el ritmo, **pista** (detalle o comienzo).
- **Preguntas:** las del cuaderno (`tema.preguntas`) + armadas con las tarjetas («¿Qué significa…?», y desde el ritmo 3 al revés «¿Cuál es…?»). Opciones según ritmo; pista = sacar la mitad de las incorrectas; a veces, escribir.
- **Lluvia de cartas:** las opciones caen (Web Animations, solo `transform`), 3 vidas. Modo tranquilo: no caen ni hay vidas. Se pausa con la pestaña oculta y mientras está el cartel «Uff».
- **Tu ritmo:** tarjetas dominadas/aprendiendo/nuevas, «Lo que ajusto ahora» (5 filas), interruptor Modo tranquilo, «Lo que te cuesta · solo lo ves vos» + Repasar ahora, y el ritmo de A1. Se abre desde Juegos, desde el fin de ronda y con el botón **Tu ritmo** del camino (Aprender).
- **◆ como siempre:** al terminar una ronda con 60 % o más a la primera: 8/10/12/14/16 según el ritmo, +5 si no hubo errores (pasa por `walletAdd`, así se ve el cartel «¡GANASTE PUNTOS!»). **Tope: 60 ◆ por día** con cuadernos (`a1:nwj:pay`), para que nadie arme cuadernos solo para juntar puntos. Los repasos de «lo que costó» no pagan.
- Sonidos y ánimo: usa `snd.ok/bad/done` (que ya avisan `estudio:respuesta` y disparan el «Uff» a los 3 errores). Emite `estudio:ronda {juego:'cuaderno-…', cuaderno, ok, n, gano, perfecta, pts}` (nuevo) y `ritmo:cambia`.
- Ventana `#nwj-ov[data-nw-ov]` (el Volver del celular la cierra), z-index 8500 (debajo del «Uff» y del cartel de puntos). `.nwtoast` baja mientras está abierta.
- **Arreglo de la D1:** `cuadernos-ui.js` usaba `window.snd`, que no existe (`snd` es `const`): Estudiar de la D1 no sonaba. Ahora suena. También: botón **Tu ritmo** en el camino, `title=""` en «Elegir PDF», y el cartel «Muy pronto…» de Juegos se reemplaza por la sección nueva.
- **Enganches en `index.html`:** 3 renglones después de `nw-cuadui` (`nw-ritmo`, `nw-cj-css`, `nw-cj`).

### Rendimiento (Chrome, CPU 4×, promedio de 3)
- Pantallas de A1 (14 × celular/PC con sesión, `snap_in.py`): texto idéntico; solo difiere un contador de avisos que llega en otro momento.
- Juegos con un cuaderno elegido, reposo (15 s después de cargar, con sesión simulada): celular 2,3 → 3,0 ms/s; PC 2,4 → 2,9 ms/s.
- Probado por `file://` y por http: Juegos con cuaderno, los 4 juegos, Tu ritmo y la portada.

## 15. Pedidos del 7–8/12
### Alas premium en la portada (`js/alas-premium.js` → `NW_PWING`, integrado en `js/portal.js`)
- Pasan **todas las legendarias y míticas (9), una cada 2 s**, en orden al azar; después las épicas y raras (6); y otra vuelta en otro orden. Con «reducir movimiento», cada 5 s. Debajo de la luciérnaga, el nombre del ala y su rareza (`.pt-wn`). La ropa y el accesorio siguen cambiando como antes (5,2 s).
- Usa el dibujo real de `NW_WINGS` (lod 2) agrandado 1,36× y le suma: borde que respira (silueta con desenfoque), nervaduras finas, dos capas de nácar que se turnan con el aleteo (`mix-blend-mode:screen`), destellos en las puntas (`TIPS`, calculadas con `tips.py`), chispas en el borde de ataque, polvo de luz que cae, chispas que quedan atrás y una partícula propia por ala (brasas, velos, estrellas y estrella fugaz, corona, prisma, astillas, rayos, letras, hojas).
- **Para no trabar:** cada capa quieta se pasa a **PNG una sola vez por sesión** (`NW_PWING.prep`, de a una capa por cuadro) y el ala siguiente se prepara mientras se ve la actual. Además, `NWDOM` ya **no se despierta** con cambios adentro de `#nw-portal` ni de `#nwj-ov` (cambio de 2 renglones en `nw-dom-hub`).
- Medido (portal abierto, celular, CPU 4×, 34 s después de abrir, tres corridas): antes 129–146 ms/s, ahora 199–294 ms/s (cambiar de ala cada 2 s cuesta). Se pausa fuera de pantalla y con la pestaña oculta.
- Maqueta: lienzo «Escalera de calidad» › fila «Pedidos del 7–8/12» (https://claude.ai/artifact/BBizrEkU48TToQ5yAMUvLu).

### Arreglo Fénix bebé (`js/arte3.js`)
- Las llamas de la cola tenían `transform` (posición) y la animación `a-flick` en el mismo elemento: la animación pisaba la posición y salían volando a la esquina. Ahora cada una va dentro de su propio `<g transform>`. Pasaba igual con las notas de la Caja musical (`a-steam`). Probado en `.am-bigst` antes/después.

### Pendiente de lo pedido
- **Raya en las Alas de la Tienda:** en Fragmento son los destellos `p-bolt` (rayitas blancas en lugares fijos). En Eclipse no se vio en Chrome: falta una captura del iPhone.

## 16. Luces y Colección premium v2 (integradas el 8/12)
### Luces (`js/luces.js` → `NW_LUZ`) · reemplazan a los Fondos
- **La luz de la panza** de la luciérnaga. Código nuevo `l:` (tipo `l` en `NW_CAT`, «Luces»). 11 luces en la escalera de 7: Luz de siempre (gratis) · Vela (Común) · Amanecer (Poco común) · Bosque (Especial) · Luna y Brasa (Rara) · Aurora (Épica) · Prisma y Faro (Legendaria) · Constelación que late y Nebulosa (Mítica).
- Capas: adentro del vidrio (lo propio de cada luz), vidrio con sombra, borde de luz, reflejo, cáustica y polvo de luz; detrás, charco de luz en el piso, aura (Épica+), rayos (Legendaria+) y anillos (Mítica); adelante, chispas y partículas.
- **De cerca** (`NW_LUZ.zoom`, tienda/armario/colección): la joya sola con **engarce de joyería según rareza** — cobre (Poco común/Especial), plata con perlas (Rara), oro con perlas (Épica), oro con gemas en los 4 puntos y piedras a los costados (Legendaria), y además filigrana y diamante arriba (Mítica).
- Guardado en `a1:v76:wardrobe`: `lz` (puesta), `lzo` (compradas), `lzm` (migración hecha). **Migración:** cada fondo comprado pasa a su luz (dawn→amanecer, wood→bosque, lake→luna, nightsky→aurora, dusk→prisma, galaxy→constelacion) y el fondo puesto pasa a luz puesta. `b:` se sigue leyendo (regalos y perfiles viejos) y se traduce a `l:`.
- Dónde se ve: en la luciérnaga en todos lados (envuelve `NW_FIREFLY`), Tienda › Luces (con probador), Armario › Luces, Colección › Luces, regalos (`l:`), Premios y Caja de la suerte. El perfil manda `av.b = lz`.
- Movimiento solo en luciérnaga grande (≥72 px) y tarjetas; quieto con «reducir movimiento», con la pestaña oculta (`html.nw-paused`) y fuera de pantalla.
- Enganches en `index.html`: `nw-luz` (después de `nw-acc`), `nw-luz-hook`, migración en `W()`, `avatar()` (`window.__NW_LZ`), pestaña Luces de la Tienda, `NW_SOCIAL` (find/has/preview/wear/give/catalog), Armario/Colección (`nw-sH2`), Premios y `luckPick`. `js/catalogo.js`: tipo `l`.
- **Firestore:** sin cambios (los códigos viajan como texto de hasta 20 letras).

### Colección premium v2 (`js/coleccion-premium.js` → `NW_COL2`) · generado
- **Archivo generado** por `gen/build_col2.py` a partir de `gen/coleccion.py` + `gen/objetos-mv.js` (herramientas). No editarlo a mano.
- **Trofeos (regalos de cariño):** 10 con dibujo nuevo y el **mismo código** (carta, tulipanes, osito, trofeo = Copa de campeón, caja, dragoncito, fenix, galaxia, corazon, arbol) y **4 nuevos**: `brujula` (Épica, ♥160), `reloj` (Legendaria, ♥300), `faro` (Legendaria, ♥320), `corona` (Mítica, ♥450). Total del catálogo: 238.
- Cada trofeo: base de mármol con filo dorado y plaquita (si la tiene, se esconde la base de CSS `.nwt-base`), partes que se mueven solas y, según rareza, aura (Épica), anillo de luz y rayos (Legendaria), dos anillos y luces que orbitan (Mítica), con chispas.
- Se carga después de `js/arte3.js` y antes de que `accesorios`/`NWACC` registre los regalos: reemplaza `NWART3.gift[id]` (con un *getter* que da id internos nuevos en cada uso) y agrega los nuevos a `NWART3.regalos`.
- **Premium:** Aura de luciérnagas (más grande y brillante, dos anillos), Luciérnaguita amiga, Cometa (la cola sigue el borde del marco, por afuera de la luciérnaga), Búho sabio (encima, `NWART3.prem`) y **Capa de fuego** `cape3` (detrás del disco: llamas de tres capas que asoman abajo y brasas a los costados). Enganche: 1 cambio en `avatar()` → `(window.NW_COL2&&NW_COL2.back(bk))||BACKS[bk]`.
- Movimiento solo en tarjetas, vitrina, ceremonias y luciérnaga grande; pausa como las Luces.

### Rendimiento (Chrome, CPU 4×, promedio de 3)
- Mi luciérnaga: luz de siempre 6,0 ms/s · Constelación 4,7 ms/s. Tienda › Luces (79 animaciones corriendo): 2,1 → 2,8 ms/s (todo `transform`/`opacity`, lo hace el compositor).
- Trofeos › Mítica: antes 4,2 ms/s, ahora 2,3 ms/s (una corrida suelta dio 25,4; repetida, 1,9–2,7). Mi luciérnaga con Aura + Búho + Capa: antes 4,3, ahora 5,0 ms/s.

## 17. Etapa D3 · Más juegos con tu cuaderno, Decilo en voz alta, Aventuras y Láminas (8/12/2026)
Maqueta aprobada: https://claude.ai/artifact/VJohEEPDXciAq4WY9MtEra (fila «Etapa D3»). Decisiones de Pablo (8/12, 10:16): Duelo contra Chispa **y** tu récord; Rompecabezas da ◆ **y** una lámina; Aventuras con plantillas sin IA.

### Cómo se engancha (sin tocar `index.html`)
- `js/cuaderno-juegos.js` (D2) ganó una **API de extensión**: `NW_CJUEGOS.ext(clave, {ini, v, clic, despues, alTerminar, fin, otra, limpiar, enter})` y `NW_CJUEGOS.h` (ayudas: `nuevaRonda, responder, terminar, decir, topJ, capJ, msgJ, ff, pagar, timer, every…`). Los juegos nuevos usan la misma ventana `#nwj-ov`, el mismo ritmo, el mismo pago de ◆ (tope 60/día) y el mismo fin de ronda.
- **Carga diferida:** cada juego nuevo tiene `f` (archivo) en `GJ`; al tocarlo aparece «Preparando…» y se descarga con `<script src>` (anda por `file://`). El CSS `css/cuaderno-juegos3.css` se descarga con él. **Peso inicial: igual que antes** (solo crecieron 4 KB `cuaderno-juegos.js` y `cuaderno-juegos.css`).
- **Juegos con un cuaderno elegido**: agrupado como la maqueta (Memoria y repaso · Rapidez · Entender · En voz alta · Historias), 11 juegos. De Alemán A1 quedan visibles solo Duelo de verbos y Construcción de frases (los otros tienen su versión con cuaderno; se ocultan con `:has`, solo con `html.nwj-on`).
- **Voces** (A1) con un cuaderno elegido: arriba aparece «Con «X»: Decilo en voz alta» (`#nwj-voz`). **Aventuras** (A1): «Aventuras con «X»» (`#nwj-avb`). Alemán A1 no cambia.
- Arreglo de la D2: «Repasar lo que costó» ya no aparece si lo que costó no son tarjetas (antes podía abrir un Estudiar vacío).

### Los juegos (`js/cuaderno-juegos3.js`)
| Juego | Qué hace | Ritmo |
|---|---|---|
| Cartas misteriosas (`car`) | memoria palabra ↔ significado. Equivocarse de lugar no baja el ritmo; cuenta para el repaso si la pareja ya se había visto | 4→8 pares, mirar 1,8→0,8 s, textos parecidos desde 3, en 5 se mezclan dos cartas. Tranquilo: quedan a la vista |
| Duelo de preguntas (`due`) | contra **Chispa** (luciérnaga de práctica, la luciérnaga con otro color): V/F y opción múltiple (+ preguntas del cuaderno), al mejor de 7. **Récord** por cuaderno en `c.prog.du = {j, g, rec:{yo, el, ms}}` | reloj 14→6,5 s (Web Animations, se pausa con el «Uff» y la pestaña oculta); Chispa acierta 50→82 %. Tranquilo: sin reloj, suman los dos, sin récord |
| Ordená la idea (`ord`) | Pasos de un proceso (listas numeradas del cuaderno) o Armar una idea (concepto + definición en partes; en idiomas, una frase del cuaderno). Rojas/verdes al revisar, Deshacer, pista «ubicar una» | más partes (3→7) y desde 4 se cuela una que no va |
| Rompecabezas del tema (`rom`) | cada concepto a su tema (o a su lista con nombre); cada acierto destapa una pieza (3×3) de la lámina. Con 60 % a la primera: ◆ + lámina | 2→4 grupos; desde 4 a veces muestra la definición en vez del concepto |
| Escuchá tus apuntes (`esc`) | la voz del navegador lee (en idiomas, la palabra en ese idioma; en otras materias, la definición o la pregunta). Repetir / Más lento; responder tocando o «O decilo en voz alta» | opciones 2→4; desde 3 el texto queda oculto («Ver el texto») |

### Decilo en voz alta (`js/cuaderno-voz.js`)
- **Explicar:** la luciérnaga dice el concepto; reconocimiento de voz del navegador (`SpeechRecognition`, sigue escuchando si Chrome corta) o «Prefiero escribirlo». Palabras clave = palabras de la tarjeta (`b` + `x`) sin palabras vacías (es/en/de/pt/fr/it), siglas como ATP/ADN, hasta 5; se compara por raíz y un error de tipeo. Muestra «✓ energía» / «Te faltó: …». Aprueba con 34→75 % de las claves según ritmo.
- **Pronunciar** (solo cuadernos de idiomas): escuchar (normal/lento) y decirlo; marca en verde las palabras que se entendieron y en amarillo las que no. Sin reconocimiento: «¿Te salió?». En cuadernos que no son de idioma, explica que es para idiomas.
- **Modo oral:** elegís un tema, ves los conceptos (se marcan si los nombrás, cuando el navegador lo permite) y grabás con `MediaRecorder` (máx. 5 min). Se guarda **solo en el celu** en IndexedDB `nw-oral` (store `g`, índice `cid`), últimas 8 por cuaderno. Escuchar y borrar. No da ◆.
- ◆ en Explicar y Pronunciar como cualquier ronda.

### Aventuras (`js/aventuras.js`)
- 8 mundos escritos a mano (`M`): pueblo de los faroles, bosque que susurra, isla de las mareas, castillo en las nubes, ciudad de los relojes, desierto de las estrellas, puerto de los barcos de papel, montaña del eco. Cada uno: 6 lugares, ayudante, objeto, intro, guardián, frase de victoria. 8 frases de historia comunes (`BEATS`).
- Cada tema con tarjetas (hasta 6) es un lugar; se abren en orden. Misión = 3–5 preguntas del tema con historia; la escena se va encendiendo con cada acierto. Guardián = 7 preguntas de todos los temas: **+40 ◆ una sola vez** (fuera del tope diario, porque no se repite) **y una lámina** (en lugar del «trofeo» de la maqueta: los trofeos son regalos de cariño).
- Avance en `c.prog.av = {m, h:{tema: t}, g, t}`. «Cambiar de mundo» cambia la historia y conserva el avance.

### Láminas (`js/laminas.js`)
- 12 láminas dibujadas en SVG (quietas): Faro de la bahía, La casa del árbol, Luna sobre el lago, Aurora del norte, Puente de faroles, La noche del cometa, Jardín de luciérnagas, Cumbre al amanecer, Mar de nubes, La biblioteca mágica, Viaje en globo, Constelación de la luciérnaga. Cada cuaderno empieza en un orden distinto.
- `c.prog.lam = [ids]`, `c.prog.lamt = {id: t}`. Evento `lamina:gana`.
- **Colección › «Láminas de tus cuadernos»** al final de la Colección: un álbum por cuaderno; las que faltan, como silueta; tocar abre la lámina en grande (`#nwl-ov`, se cierra con el Volver del celu).
- No se regalan. **Mostrarlas en el perfil: queda para la D4** (necesita pasar por `pub`/perfil).

### Datos y nube
- Todo lo nuevo va dentro del cuaderno (`c.prog.du`, `c.prog.av`, `c.prog.lam`): viaja a `cuadernos/{uid}/c/{id}` en `d`. **Sin cambios de reglas.** Las grabaciones del Modo oral nunca salen del celu.
- Eventos nuevos: `estudio:oral`, `aventura:mision`, `lamina:gana`.

### Probado (Chrome, Firebase simulado)
- `scripts/d3flow.py` celular y PC: los 5 juegos hasta el final, Decilo (escrito, Pronunciar, grabación con micrófono falso y reproducción), Aventuras completas con guardián, Láminas en Colección, avisos en Voces/Aventuras, cuaderno de alemán, A1 sin cambios. Sin errores de JS. La nube simulada recibe `lam`, `du` y `av`.
- `scripts/d3file.py`: los 7 abren por `file://`.
- Pantallas de A1 (`snap_in.py`, 14 × celular/PC con sesión): solo difiere el contador de avisos, igual que entre dos corridas del original.
- CPU en reposo (CPU 4×, celular con sesión, promedio de 3): Juegos con cuaderno 2,5 → 2,6 ms/s; con Cartas abierta 5,0; Duelo 4,0; Escuchá 2,3; Aventuras (mapa) 3,6; Rompecabezas 2,3.

### No probado / pendiente
- Reconocimiento de voz real (en el entorno de prueba no hay servicio de voz: se probó el camino escrito y el aviso de error). En iPhone, Safari necesita Siri/dictado activado y puede no dejar reconocer y grabar a la vez (la app avisa y sigue grabando).
- Grabación real en iPhone (MediaRecorder graba en `audio/mp4`; probado solo en Chrome con micrófono falso).
- La primera vez que se abre «Escuchá tus apuntes» en iPhone puede no hablar sola (el juego se descarga y se pierde el «toque»): con «Repetir» anda.
- Firebase real entre dos dispositivos (que el récord, las láminas y las aventuras aparezcan en el otro).
- Láminas en el perfil (D4). Columna derecha de PC con cuaderno (D4).

## 18. Etapa G · Arenas, entrega 1 (8/12/2026)
- Maqueta: https://claude.ai/artifact/FhoAb2PocZWdZ653T5rp2P · prototipo: https://claude.ai/artifact/8oRsKjksUEpY57QHLBUiQU (el mismo código que `arenas/index.html`).
- **Decisiones de Pablo (8/12):** inspirarse en El Bruto (MyBrute) y superarlo; pocos modos y fáciles de encontrar; sin energía (tope solo en premios); luciérnaga de espaldas que vuela de verdad; hechizos literales y locos (estilo ARAM), no solo de elementos; builds infinitas, una defiende.
- **Arenas = 3 entradas:** Duelo · El Canto · Tu build.
- **Duelo 1v1 automático y asincrónico:** build = 4 hechizos (salen solos con su recarga) + 1 Definitivo (se carga ~16 s, más rápido si te pegan; lo toca la persona, el rival lo usa solo). Vida 220. Azar: crítico 15 % ×1,6, ceguera (falla 1 de 3), espejo, clones, sapo (+20 % daño). Máx. 75 s. Golpe básico cada 1,4 s (3). Sin elementos.
- **16 hechizos** (`SP`): Ráfaga de hielo, Ráfaga de fuego, Rayo del cielo, Burbuja, Tornado de alas, Polvo de risa, Avispas mensajeras, Espejo de luna, Tormenta de confeti, Hongo gigante, Canción de cuna, Abrazo de luz, ¡Sapo!, Clones de luz, Imán de brillo, Lluvia de estrellas. **4 Definitivos** (`ULT`): Cometa, Renacer de Fénix, Luna llena, Dragón de papel. Builds en `localStorage nwp:builds` (3; la marcada defiende).
- **El Canto:** survivor vertical; arrastre relativo; Canto de 6 casilleros que lanza uno por latido (Resonancia y Vapor); polen → nivel → elegir 1 de 3 mejoras; Reina avispa a los 120 s; récord en `nwp:canto`.
- **Motor:** brillos radiales cacheados con mezcla aditiva, partículas, temblor, «hit-stop», `drawFF()` (alas reales que aletean; la espalda del jugador está dibujada a mano en `hacerEspalda()`).
- **Entrada en la app:** `js/arenas-entrada.js` (cartel `#nwa-ban` arriba de Juegos, ventana `#nwa-ov` con iframe).
- **Ejemplo, todavía no real:** rivales, avisos, trofeos, ◆ y la ropa de tu luciérnaga. Firestore sin cambios.

## 19. Etapa G · Arenas, entrega 2 (9/12/2026)
Pedido de Pablo (9/12, 10:14): usar SU luciérnaga (ropa, alas, accesorios); duelo NO automático para quien ataca (vos tirás los hechizos, recargas de 10/20/40 s, Definitivo una vez, combos, lo más lindo posible); la luciérnaga del rival sí pelea sola con su build; hechizos que se compran, se ganan con misiones y en la Arena; y un modo tipo El Bruto (propuesto como **Torneo**, falta maqueta).

### Cómo se arma (sin tocar la lógica vieja)
- `index.html`: solo la capa de datos (`getArena, putArena, delArena, listArena, getArenas, listArenaEv, putArenaEv, delArenaEv`) y `NWACC.arena` (al final del módulo de cuentas). Script: `herramientas/etapaG2/patch_g2.py`.
- `js/arenas-entrada.js` (siempre cargado): botón `#nwarena` en el menú; `<main id="arenas">` registrado en `SCR/RENDER/LEAVE`; iframe `arenas/index.html?emb=1`; en duelos y Canto la caja `#nwa-box` pasa a `.full` (pantalla completa, `data-nw-ov`: el Volver del celu le manda `nw-arenas-atras` al iframe). Puente: el iframe manda `{nwa:1,id,m,a}` y la app responde `{nwa:1,id,r}` (anda por `file://`). Métodos: `estado, rivales, arte, resultado, gg, listo, cofre, canto, guardar, comprar, mision, reclamar, unirse, salir, full, cuenta, tienda, estudiar, pendiente`.
- Celu: Aprender · Juegos · Mi luciérnaga · **Arenas** · Amigos; «Más» = botón **≡** (`#nwmenu`) arriba a la derecha. PC: Arenas debajo de Juegos con «Nuevo» (se va al entrar la primera vez).
- `?arenas` en la dirección abre la pestaña.

### Arte real (`js/arenas-arte.js`)
`NW_ARENA_ART.partes(av)`: dibuja con `NW_SOCIAL.avatar` en una caja escondida (sin animaciones), copia cada `<svg>` con los estilos calculados escritos adentro, suma las definiciones que vivían afuera (degradados `nwz_*`), y devuelve `body` (todo menos alas y marco), `wl/wr` (alas de afuera) y `acc` (accesorio), con sus cajas en px. ~25–90 ms por luciérnaga, una vez por sesión. En el iframe se pasan a `<canvas>` (Blob URL) y se achican una vez al tamaño en pantalla (`pre`). **De espaldas** (tu luciérnaga): cuerpo dibujado con los colores de TU remera y TU luz (medidos del dibujo) + tu accesorio real (menos anteojos) + tus alas reales.

### Duelo manual (`arenas/index.html`)
- 4 cartas abajo (rareza, brillo, recarga con número) + Definitivo (se carga ~24 s y por daño, **una vez por duelo**, escena: franjas negras, título, cámara lenta). Golpe básico automático cada 1,6 s. 90 s; si no hay KO gana la que tiene más vida en %.
- Hechizos: recarga 10 s (confeti, abrazo, rayo, hongo, fuego), 20 s (burbuja, hielo, avispitas, imán, estrellas, tornado, risa, clones, espejo), 40 s (siesta, sapo). Marcas: congelada, mojada, quemada, dormida, sapo, girando, tentada, ciega, cargada.
- **Combos** (`CB`, 18): p. ej. Rayo sobre mojada = ¡Electrocución! ×2; Hielo sobre mojada = ¡Congelación total!; Fuego sobre congelada = ¡Vapor!; Hongo sobre dormida = ¡Despertador! ×2,5… La carta que haría combo se marca «COMBO» y late. **Cadena**: hechizos tuyos seguidos (≤3,5 s) suben ×2, ×3… (+8 % de daño cada uno, tope +40 %). Definitivo sobre 2 marcas = «¡Golpe final!».
- El rival juega solo con su defensa: prefiere combos, se cura si está abajo del 70 %, usa su Definitivo cuando le conviene.
- KO con cámara lenta y zoom; resultado con trofeos (conteo), ◆, mejor combo, barra del cofre, «Mandarle ¡Buena batalla!» (+1 ♥ al que lo manda, máx. 3/día; +1 ♥ al que lo recibe, máx. 5/día).
- Rendirse (✕) cuenta como derrota.

### Liga y premios (`js/arenas-datos.js`)
- Ligas por trofeos: Chispa 0 · Farol 200 · Linterna 500 · Luna 900 · Estrella 1400 · Aurora 2000 · Constelación 2800.
- Ganar: +8 a +32 (más si el rival tiene más trofeos). Perder: −4 a −16 (nunca bajo 0). Contra la misma luciérnaga, trofeos 3 veces por día. Defender: si tu defensa gana, +3 a +10 al abrir las Arenas; si pierde, 0.
- Amigas/os: «entrenamiento» (sin trofeos, igual les llega el aviso). Práctica: 4 luciérnagas de la app (Titila, Brasita, Escarchita, Nebulita), sin trofeos.
- ◆: ganar 6 (liga) o 3; perder 1; El Canto hasta 10; **tope 40 ◆ por día** en Arenas. Sin el cartel de la app (`__NW_PAY`): el premio se ve en la pantalla de resultado.
- **Cofre de hechizos** cada 3 victorias (máx. 5 por día): un hechizo que no tenés (más probable lo común) o ◆ 15 si ya tenés todos.
- **Grimorio**: comprar con ◆ (Poco común 40 · Especial 70 · Rara 120 · Épica 200 · Legendaria 320 · Mítica 480). Acceso desde Arenas, desde «Tu build» y desde la Tienda (`#nwa-grim`).
- **Misiones de hoy**: Estudiá 10 minutos (cofre; cuenta `estudio:minuto`), Ganá 2 duelos (◆ 20, fuera del tope), Hacé un combo de 3 (cofre).
- Para empezar: 8 hechizos + Cometa. Los hechizos son `h:` en `NW_CAT` (20, con rareza). **Todavía no se regalan.**
- Lecturas/escrituras (Spark): al abrir Arenas 1 lectura de avisos (si hay, 1 borrado en lote) + 1 escritura de tu foto si cambió; rivales 2 consultas (hasta 16 docs) + hasta 8 amigos **una vez por día** (2 refrescos más por día); cada duelo en la liga = 1 escritura de aviso (+3 lecturas de las reglas) y tu foto se actualiza 3 s después.

### Juegos de cuadernos siempre a la vista (`js/cuaderno-juegos.js`)
- Con Alemán A1 elegido, Juegos muestra «Con tus cuadernos»: el cuaderno (≷ para cambiar, `nwj:pick`), 4 juegos (Cartas, Duelo de preguntas, Rompecabezas, Aventuras) y «Ver los 11» (elige ese cuaderno). Sin cuadernos: tarjeta para crear el primero.
- Se juega con ese cuaderno **sin cambiar lo elegido** (`abrir(g, {cid})` → `TMP`).

### Probado (Firebase SIMULADO, Chrome)
`herramientas/etapaG2/g2flow.py` (celu y PC): entrar a la liga, rivales con su arte real, duelo con combo y Definitivo, resultado, aviso al rival, «¡Buena batalla!», avisos de defensa (+8 y ♥), cofre, Grimorio y compra, Tu build, El Canto, Tienda. `g2file.py`: por `file://` (práctica). `cuadA1.py`: juegos de cuadernos con A1 elegido. `snap_in2.py`: pantallas de siempre iguales salvo lo nuevo. Sin errores de JS.
CPU (CPU 4×, sin GPU en el entorno de prueba): portada de Arenas 551 ms/s (antes 960), duelo ~980 ms/s (antes ~1000). Es el lienzo animado; en el celu real lo hace la GPU: **medirlo en el iPhone**.

### Pendiente
- Probar con Firebase real entre dos cuentas (reglas nuevas) y en iPhone (rendimiento del lienzo, vibración, Safari dibujando los SVG).
- Regalar hechizos (por `notes` como regalo `h:`): falta la ceremonia de regalo para el tipo `h`.
- Modo **Torneo** (tipo El Bruto): maqueta primero.

## 20. Etapa G · Arenas, entrega 3 (9/12/2026, tarde): pulido de pelea, El Canto largo, portada ordenada
Pedidos de Pablo de las 11:13–11:22. **No cambian las reglas de Firestore** (pociones y avance del Canto viven en `a1:nw:arena`, que ya se guarda con el resto).

### Menús sin lío
- Juegos ya **no** muestra el cartel de Arenas: estudio y juegos de cuadernos en Juegos; todo lo de pelear en la pestaña Arenas.
- Portada de Arenas en 3 bloques: **Jugar** (Duelo · El Canto con tu avance · Torneo «Muy pronto»), **Tu colección** (Tu defensa · Grimorio con pociones), **Hoy** (cofre + misiones). Después, lo que pasó mientras no estabas.
- Tienda en PC: las pestañas (`.v77-tabs`) ahora bajan de renglón; antes quedaban botones escondidos a la derecha.

### Cartas de hechizo «botánicas»
- `marco(q)` dibuja la carta en SVG: ramas, enredaderas y hojas; flores desde Épica; destellos desde Legendaria; gema de rareza arriba. Se usa en el Grimorio, el detalle, el cofre (carta grande que aparece al abrirlo), Tu defensa y el duelo.
- Título largo: se achica solo (`.ct-n.lg`), nunca se corta.

### Pelea con cuerpo (`arenas/index.html`, Duelo)
- Al lanzar: la luciérnaga se impulsa hacia adelante, se estira y deja estelas; ráfaga de viento. Al recibir: retrocede, se aplasta, chispazo de impacto.
- Caras: sorprendida al recibir, triste con menos del 30 % de vida o en KO (dibujadas con el `mood` real de la app).
- Capa con vaivén suave (gira y se tuerce con el tiempo), en la portada, en las cartas de rival y en la pelea.
- **Pociones de luz**: botón en el duelo (hasta 2 por duelo, +35 de vida, 6 s entre una y otra). Se ganan en cofres (50 %) o se compran en el Grimorio (◆ 25); el rival tiene 1. Empezás con 5.
- Definitivo con líneas de velocidad y cámara lenta.

### El Canto: la Senda (contenido largo)
- **3 mundos × 6 niveles = 18** (Bosque de faroles · Lago de la luna · Tormenta de estrellas), cada uno con su cielo. Mapa con caminito, nodos y 3 estrellas por nivel: terminarlo · con la mitad de los corazones · sin que te toquen (54 ★).
- **Jefes**: nivel 3 Reina avispa · 6 Escarabajo blindado (carga marcada con línea roja) · 9 Polilla de la tormenta (marca círculos y cae un rayo) · 12 Reina (más fuerte) · 15 Escarabajo (más fuerte, al chocar suelta aguijones) · 18 **Avispón rey** (espiral de aguijones y llama avispas; 2 fases).
- **Avispas nuevas** (se van sumando por nivel): zigzag, escupidora (tira aguijones), kamikaze (avisa titilando y se tira), enjambre (5 juntas), divisora (se parte en 2), blindada (resta 1 de daño). **Élites** (más grandes, dorado): dejan un regalo = mejora extra.
- **18 mejoras** con niveles (hasta 5): hojas filosas, tormenta, escarcha, avispas explosivas, brillo crítico, luciérnaguitas que giran, onda de luz, eco, polen dorado, néctar (cura), etc. «Ver otras 3» una vez por partida.
- **Desafío del día**: un nivel con una regla distinta (avispas apuradas, un solo corazón, enjambre, jefe sorpresa, lluvia de polen). Premio ◆ 15 y +1 al cofre.
- **Sin fin**: no termina; la dificultad sube con el tiempo y cada 2 min llega un jefe. Guarda el récord.
- Premios (`NW_ARENA.canto`): ◆ por puntos (dentro del tope), ◆ 4 por cada estrella nueva, **cofre** al terminar cada mundo la primera vez.

### Probado (Firebase SIMULADO, Chrome)
`g2flow.py` celu y PC (liga, duelo con golpe, combo, Definitivo, poción, victoria +23, aviso, cofre, Grimorio, compra, defensa, Senda, nivel 1), `canto.py` (portada, Senda, nivel 8, jefes de los niveles 9, 12 y 18, final con 3 estrellas y cofre de mundo), `cartas.py`, `g2file.py` (file://), `cuadA1.py`, `snap_in2.py` (29 pantallas de siempre iguales). Sin errores de JS.

### Decidido para el Torneo (próxima entrega, maqueta primero)
- 6 peleas por día que dan experiencia (+2 si estudiaste 10 min). Tu luciérnaga pelea sola y la mirás; en cada nivel elegís 1 de 2 premios.
- Talentos y compañeros **solo** en el Torneo; los hechizos son los mismos del Grimorio.
- Copa propia del Torneo (no usa los trofeos de la liga).
- Aprendices: quien entra invitada/o recibe un hechizo Raro de bienvenida; quien invitó recibe un cofre cuando su aprendiz llega a nivel 5.

### Arreglos (9/12, mediodía) · pedido de Pablo
- **Alas comunes**: si la luciérnaga no tiene alas compradas, las alas de siempre (`g.ffp-w`) se sacan del dibujo y se dibujan aparte: ahora se ven de espaldas (duelo y El Canto) y aletean en todas las vistas.
- **Aleteo de vuelo**: más lento y amplio (≈2 por segundo; hasta ≈4 al lanzar), con fase acumulada (no salta al cambiar de velocidad).
- **Emociones**: además de sorprendida (golpe) y triste (poca vida), **orgullosa** al hacer combo, crítico o ganar. La cara de golpe dura ~0,7 s. Las dos luciérnagas flotan, respiran y se balancean; con poca vida tambalean.
- **Carteles nuevos**: el hechizo del rival sale como anuncio de vidrio «Titila usó Rayo del cielo» (con su ícono y color); ¡Crítico!, ¡Reflejado!, Poción, combos del rival: texto con brillo que salta en un lugar libre junto a cada luciérnaga. Se sacaron las pastillas de colores.
- **Tienda en el celu**: las pestañas (Premium, Alas, Luces…) ya no quedan escondidas a la derecha: bajan de renglón.
- **Versión en los archivos** (`?v=g4` en `arenas-entrada.js`, `arenas-arte.js`, `arenas-datos.js` y el marco de Arenas): el navegador no usa archivos viejos guardados. Subir el número (`VER` en `js/arenas-entrada.js` y en `index.html`) en cada entrega.

## 21. App ordenada (9/12/2026, tarde) · `js/orden-app.js` (archivo nuevo)
Pedido de Pablo: cómoda, nada escondido, que se entienda de qué va la app. Todo en un archivo propio; si se saca la línea `<script id="nw-orden">` de `index.html`, la app queda como antes. Maqueta: «Mi Luciérnaga · App ordenada (celu y PC)».
- **Las mismas 5 secciones en celu y PC**: Aprender · Juegos · Mi luciérnaga · Arenas · Amigos. En PC, debajo y separadas: Tienda · Mi progreso · Más. Se sacaron del menú de PC Aventuras (está en Juegos) y Ranking (está en Amigos).
- **Aprender** tiene arriba las pestañas **Camino · Estudiar · Voces** (también en las pantallas de Estudiar y Voces; la pestaña Aprender queda marcada).
- **«De qué va»** arriba de Aprender: «Estudiá lo que quieras, jugando» + 3 botones redondos: **Tus apuntes** (abre los cuadernos: subir PDF/texto), **Corazón** (Amigos: se regalan marcos y ropa para alentarse), **Recreo** (Arenas). Botón «–» la achica a solo los 3 círculos (se recuerda en `a1:nw:orden:intro`).
- **Amigos** tiene arriba **Amigos · Ranking**.
- **Más** (≡ en el celu): Tienda, Mi progreso, Desafíos, Tu cuenta y Sonido. Se sacaron Ranking, Estudiar, Voces y Aventuras (ya están en su pestaña).
- **Sin «Volver»** en las pestañas principales (sí adentro de juegos y subpantallas).
- **Mi luciérnaga**: la tarjeta grande solo en «Hoy»; en Armario, Colección y Logros, cabecera chica (Chispa, nombre) y las pestañas pegadas arriba al bajar. En Armario se saca la vista previa repetida (la cabecera se actualiza al ponerte algo).
- **Juegos**: «Cómo ganás puntos» pasa a un botón «?» al lado del título.
- **PC**: la columna derecha «Para hoy» solo en Aprender; en el resto, el contenido usa ese lugar.
- Versión de archivos: `g5` (`VER` en `js/arenas-entrada.js` y `?v=g5` en `index.html`).
- Probado (Firebase simulado, Chrome, celu 390 y PC 1366): todas las pantallas, Arenas completo, file://, cuadernos con A1. Sin errores de JS.

## 22. Esquivar en el Duelo + diseño del Torneo con compañeros y armas (9/12/2026, noche)
**Esquivar (hecho, `arenas/index.html`)**: botón doble ◀ ▶ abajo a la izquierda (la poción queda a la derecha), deslizar el dedo a un costado sobre la pelea, o ← → / A D en la PC. La luciérnaga salta al costado 0,55 s: el hechizo o golpe que llegue en ese momento no pega ni deja marca («¡Esquivado!» y +12 % de carga del Definitivo). Espera de 8 s (el botón se llena). Cuando el rival lanza algo, el botón brilla («¡ahora!»). El Definitivo no se puede esquivar. El rival también esquiva solo (30 % de las veces que lo atacás, si lo tiene listo). Primera vez: aviso «Cuando brille ◀ ▶: deslizá o tocá para esquivar». Versión de archivos `g6`.

**Torneo (maqueta, sin programar)**: «Etapa G · Torneo (tipo El Bruto)», tableros 3, 4, 7 y 8 nuevos. Escenario: el Tocón (tronco con anillos, público de bichitos con faroles). Pelea automática cuerpo a cuerpo (embestir, esquivar por agilidad, contraatacar) + hechizos del Grimorio desde lejos. 8 compañeros (abeja, mariquita, 3 hormigas, escarabajo, avispón, libélula, mantis, grillo), 9 armas del bosque (espina de rosa, aguijón, bellota, ramita, pétalo, gota de rocío, pluma, piedrita, pinza). Atributos fuerza/agilidad/rapidez/vida. Velocidad ×1/×2 y Saltar; registro corto de la pelea. Historia del Tocón en «¿Cómo se juega?».

## 23. Copa del Tocón (modo tipo El Bruto) · primera entrega jugable (9/12/2026, tarde-noche)
Archivos nuevos: `js/torneo-datos.js` (NW_TORNEO: estado, rivales, resultado, premios, copa del día, código público) y `arenas/torneo.js` (pantallas, pelea, dibujos). Cambian: `arenas/index.html` (portada: botón «Copa del Tocón»; 30 hechizos nuevos; aletazo; giro de tres cuartos), `js/arenas-datos.js` (publica `tz`, exporta `dar` y `pagar`), `js/arenas-entrada.js` (carga torneo-datos, puente `torneo`), `js/catalogo.js` (50 hechizos).
- **Firestore: CAMBIA la regla de `arena/{uid}`** (campo opcional `tz`, texto ≤ 120). Publicar `reglas-firestore.txt` ANTES de subir el sitio.
- Pelea automática en el Tocón con **la luciérnaga real** de cada persona (su dibujo de la app, girada de tres cuartos hacia la rival, alas que aletean, respiración, caras sorprendida/triste/orgullosa). Cuerpo a cuerpo con arma (estela del golpe), **aletazo** (ráfaga de viento, eléctrica, de fuego o helada según sus alas) cuando no tiene arma, esquiva por agilidad, contraataque, compañeros que atacan, hechizos de su defensa desde lejos. Se calcula entera con semilla y se reproduce (×1/×2/×4, saltar al final, registro de 3 líneas).
- Atributos fuerza/agilidad/rapidez/vida; nivel 1–50 (necesita 2 + 1,5 × nivel); ganar 2, perder 1; 6 peleas con experiencia por día (+2 si estudió 10 min). Premio al subir: 1 de 2 (atributo, arma, compañero —máx. 3—, talento o hechizo nuevo del Grimorio). Raros: avispón, mantis, segundo aire, manada.
- 9 armas, 8 compañeros, 8 talentos (solo en la Copa). **50 hechizos** (44 + 6 Definitivos): los 30 nuevos usan un motor general (`fx`: rayo, chorro, proyectil, lluvia, marca, cura, escudo, refleja, clones, limpia, carga) y 12 combos nuevos; sirven en el Duelo y en la Copa.
- «Tu colección»: grilla de los 50 hechizos (los que no tenés, oscuros), pestañas Armas, Compañeros y Talentos.
- Copa del día: 8 luciérnagas (semilla del día), 3 rondas; ganar las 3 = copa y ◆ 30 (dentro del tope del día).
- **Duelo**: el ataque básico ahora es un aletazo con el elemento de las alas (viento, rayo, fuego o hielo).
- Probado (Firebase simulado, Chrome, celu y PC): portada, colección, cómo se juega, rivales, pelea completa, resultado, subir de nivel y elegir premio; Duelo, file://, 29 pantallas de siempre. Sin errores.

### Pedido de Pablo para el Duelo 1v1 (siguiente)
Se siente aburrido («solo clickeás hechizos»). Quiere: hechizos con tiempo de lanzamiento visible (saber qué viene y defenderse), cartas para guardar y usar de defensa (tapar, devolver con espejo), ataques básicos que se sientan, combos reales, saber cuándo atacar o defender, Definitivo 2 veces por duelo, efectos visuales mejores. Arena «actual, linda, aesthetic, que den ganas de estar».

## 24. Duelo 1v1 con más juego (9/12/2026, noche)
Pedido de Pablo: «solo clickeás hechizos». Cambios en `arenas/index.html` (Duelo):
- **Preparar**: los hechizos de ataque tardan en salir (0,65 s los de 10 s de espera, 0,95 s los de 20, 1,3 s los de 40) con barra y runa debajo; la rival anuncia «X prepara …». Se cortan con un golpe de 14 o más, o si te congelan/dormís/girás/tentás/sapo («¡Interrumpido!»).
- **Defensa**: burbuja, espejo, prisma, musgo, clones y sombra salen al instante; usados en el último medio segundo del hechizo rival = **¡Defensa perfecta!** (+10 de escudo, +15 % de Definitivo, suma al combo). La rival hace lo mismo (42 %) o esquiva (30 %).
- **Aletazo a mano**: tocar la arena (o espacio / W / ↑) = ráfaga de alas del elemento propio, cada 0,8 s, suma al combo. La rival sigue con su aletazo automático cada 1,5 s.
- **Definitivo 2 veces** por duelo (insignia con los que quedan).
- Probado: barras de preparación, anuncio de la rival, aletazo a mano, combo, Definitivo 2 veces, victoria +23 (Firebase simulado). Versión `g9`.
- **Automático y ×2** (9/12, noche): botones AUTO y ×1/×2 arriba a la derecha del Duelo (se recuerdan: `nwp:auto`, `nwp:vel`). En AUTO tu luciérnaga usa la misma cabeza que la rival: aletea sola, prepara hechizos, se defiende con sus cartas, esquiva, toma pociones (se descuentan) y tira el Definitivo; igual podés tocar cualquier hechizo cuando quieras. ×2 corre la simulación dos veces por cuadro. Versión `g10`.

## 25. Copa del Tocón con look de «celda» y pelea de costado (9/12/2026, noche)
- **Portada estilo El Bruto (con arte propio)**: pergamino y tablas de madera con clavos. Ficha con retrato, nivel, puntos de vida, barra de experiencia y **atributos en barras de casilleros** (Fuerza, Agilidad, Rapidez, Vida); botón verde «¡A la Arena!»; grilla de los 50 hechizos (apagados los que faltan, tocar = qué hace); tabla de madera con los casilleros de armas (9) y compañeros (8); Copa del día; últimos combates en verde/rojo. Rivales, colección y «cómo se juega» con el mismo estilo. Subir de nivel: dos carteles de madera con pergamino («Nueva arma: Piedrita» / «Mejora: +2 Vida») y botón «Elegir».
- **Progreso lento a propósito**: experiencia para subir = 3 + 2 × nivel (llegar a 50 lleva meses con 6–8 combates por día).
- **La luciérnaga real, girada de tres cuartos** (`js/arenas-arte.js`, `partes(av, mood, giro)`): se toca su propio SVG: la cara se corre al costado, el ojo de atrás se achica, se esconden el cachete y la mano de atrás, las antenas acompañan y el cuerpo se angosta (todas las capas: ropa y accesorio). La de la derecha se espeja. Alas de adelante/atrás con perspectiva, capa angosta.
- **Escenario nuevo del Tocón**: nebulosa, luna con cráteres, tres capas de bosque con luciérnagas lejanas, tribuna de madera con dos filas de público (bichitos de colores con alas), dos guirnaldas que titilan, luciérnagas sueltas en el aire, tronco con corteza, raíces, anillos, grietas y musgo, pasto, hongos que brillan y helechos. Luchadoras más grandes.
- **Ataque cuerpo a cuerpo como El Bruto**: al pegar con arma o contraatacar, la luciérnaga corre (con pasitos y polvo) hasta quedar pegada al rival, golpea y vuelve de un salto a su lugar; la sombra la acompaña y se achica cuando salta. Las mascotas siguen con su embestida corta. Versión `g12`.

## 26. Toda la Arena con look de luciérnaga (9/12/2026, tarde) · versión `g13`
- **Archivos nuevos**: `arenas/tema.css` (paleta y adornos) y `arenas/tema.js` (luciérnagas que flotan sobre las páginas y dibujo de enredaderas, rosas y maleza en los lienzos). Se cargan al final del `<head>` de `arenas/index.html`. Para volver al look anterior alcanza con sacar esas dos líneas.
- **Misma estética que la Copa del Tocón en todos los modos**: pergamino (texto oscuro) para tarjetas de lectura (liga, rivales, misiones, info de hechizo, Desafío del día, hoja de detalle, estadísticas de victoria) y tablas de madera con clavitos de luz (El Canto, Copa, Tu defensa, Grimorio, cofre, mundos de la Senda, pestañas de builds). Botones principales verdes como «¡A la Arena!», secundarios de pergamino; títulos de sección en cartelitos de madera con hojita; título con florón de enredadera.
- **Paleta**: noche de bosque verde azulada, dorado de luciérnaga, verde hoja, rosa. Se fue el violeta.
- **Adornos**: guirnalda de enredadera con rosas y lucecitas arriba de cada página, maleza con rosas, hongos que brillan y helechos al pie, enredaderas con rosa abrazando algunas esquinas (portada, Duelo, Copa, tablas), luciérnagas que flotan (se apagan con «reducir movimiento»).
- **Escenarios**: Duelo en un claro del bosque (luna, dos filas de árboles, cerco de maleza con rosas, enredaderas a los costados, tocones de musgo como plataformas); El Canto con enredaderas que bajan por los costados mientras volás y el primer mundo en verde de bosque; Copa del Tocón con cielo verde, rosas en el borde del tocón, maleza adelante y enredaderas; portada con jardín de noche.
- **Arreglo**: en el celu, durante las peleas el recuadro de la Arena quedaba 16 px corrido y cortaba los bordes del HUD (corazones, barra del Canto). Corregido en `js/arenas-entrada.js` (`#nwa-box.full`).

## 27. Copa: vitrinas de gemas para hechizos, armas y compañeros (9/12/2026) · versión `g14`
- En la portada de la Copa, los 50 hechizos, las 9 armas y los 8 compañeros se muestran como **gemas** en una vitrina oscura con marco de madera (estilos en `arenas/tema.css`, armado en `arenas/torneo.js`).
- **Lo que tenés** brilla: el ícono se ve como una luz adentro de la gema, con el color de su elemento. El borde y la rayita de abajo llevan el color de la rareza. Los épicos, legendarios, míticos y definitivos tienen un destello que pasa.
- **Lo que falta** se ve como **silueta oscura** con un contorno del color de su rareza: se adivina la forma pero no se sabe qué es. Los compañeros que no tenés dicen «???». Los raros laten despacio. Al tocarlos dice la rareza y dónde se consigue, sin revelar cuál es (los hechizos sí muestran el nombre).
- Compañeros y armas en dos vitrinas separadas, primero los compañeros (más grandes). Antes, lo que no tenías era un casillero vacío.
- La Colección usa las mismas gemas y siluetas.

## 28. Alas completas y lentas, sin Premium en los modos, perfil con aire (9/12/2026) · versión `g15`
- **Alas compradas completas**: se dibujan saliéndose de su caja, y al pasarlas a las Arenas se cortaban arriba. Ahora `js/arenas-arte.js` mide todo el dibujo del ala (`getBBox`) y agranda la caja, sin mover el punto donde el ala se une al cuerpo.
- **Aleteo**: las alas compradas (grandes) baten a menos de la mitad de velocidad, con un movimiento suave y una onda leve, como planeando. Las alas comunes siguen igual (`drawFF` en `arenas/index.html`).
- **Premium solo en el perfil**: en todos los modos de las Arenas (portada, Duelo, El Canto, Copa, rivales) la luciérnaga se ve con su ropa, su accesorio y sus alas, sin capas, auras ni mascotas de adorno. En el perfil se siguen viendo. Los juegos de estudio ya no las mostraban.
- **Encabezado de Mi luciérnaga** (`js/orden-app.js`): más espacio alrededor de la luciérnaga (columna de 150 px, figura de 104 px y más margen), para que la capa y las mascotas de adorno no tapen el nombre ni se salgan.

## 29. Copa: niveles nuevos, premios al azar por rareza y Tienda de la Arena (9/12/2026) · versión `g16`
- **Niveles** (`js/torneo-datos.js`): los niveles 2, 3 y 4 se ganan con **3 victorias cada uno**; las derrotas no cuentan. Desde el 4 funciona como El Bruto: ganar da 2 de experiencia, perder 1, y cada nivel pide 5 + 2 × nivel (el 4 pide 13, el 10 pide 25, el 30 pide 65). La portada dice «Ganá N peleas más para el nivel X» en la primera etapa y la experiencia después. Nadie elige un premio después de cada pelea: solo al subir de nivel.
- **Premios al subir de nivel**: salen 2 al azar entre todo lo que te falta (mejoras de atributo, las 9 armas, los 8 compañeros, los 8 talentos y los 50 hechizos, definitivos incluidos) y elegís 1. Cada cosa pesa según su rareza (común 10 … legendaria 1, mítica 0,45), así que lo raro sale poco pero puede salir. Nunca salen dos mejoras de atributo juntas. Cada tarjeta muestra la rareza.
- **Tienda de la Arena** (`arenas/tienda.js`, pantalla `sTienda`), todo con ◆ y con confirmación en dos toques:
  - 3 peleas más con experiencia: ◆ 25, hasta 2 veces por día.
  - Segunda oportunidad en la Copa del día (solo si te eliminaron): ◆ 40, una vez por día.
  - Poción de luz para el Duelo: ◆ 25.
  - Cofre de hechizos: ◆ 90, hasta 2 por día, con la ceremonia del cofre.
  - Acceso al Grimorio para elegir un hechizo.
- **Dónde se abre la tienda**: cartel de madera en la portada de las Arenas (debajo de «Tu colección») y botón de bolsa en el encabezado de la Copa. En la Copa, cuando ya no quedan peleas con experiencia aparece «Comprar 3 peleas más · ◆ 25», y si te eliminan, «Segunda oportunidad · ◆ 40».
- **Código**: `NW_TORNEO.comprar('peleas'|'revancha')`, `NW_ARENA.cofreComprar()` y `cofreTienda()` (puente: `cofreComprar`, `cofreTienda`). El tope diario de peleas con experiencia suma 3 por cada compra. Las reglas de Firestore no cambian.

## 30. Identidad «jardín de luciérnagas» en toda la app (9/12/2026, noche) · `identidad i1`
- **Archivos nuevos**: `css/identidad.css` y `js/identidad.js`. Se carga con una línea al final de `index.html` (`<script src="js/identidad.js?v=i1">`). Para volver al look anterior alcanza con sacar esa línea.
- **Cómo funciona**:
  - Cambia las variables de color de siempre (`--bg`, `--panel`, `--ink`, `--mute`, `--line`, `--accent`) a la paleta de noche de bosque, y la mayoría de la app se pinta sola.
  - Encabezado y barra de abajo de madera (celu), con una enredadera finita con rosas bajo el encabezado, solo en las pestañas de inicio.
  - Menú lateral de PC oscuro, con la sección activa en una tabla de madera. En la barra de abajo, la sección activa lleva una lucecita dorada.
  - Títulos crema con el florón debajo. Las secciones («Para hoy», «Recompensas»…) llevan una hojita.
- **`js/identidad.js`** se encarga de lo que los estilos viejos pisan con selectores muy fuertes, poniéndolo en línea:
  - **Pergamino** (texto oscuro) en las tarjetas que se leen: intro «Estudiá lo que quieras», Plan de hoy, progreso del camino, tarjetas de juegos, cuadernos, Premios de hoy, nivel, misiones, filas de amigos y avisos, lista de «Más» y las tarjetas de Mi progreso. Adentro, el texto que venía claro pasa a tinta oscura, y los globos y filas oscuras pasan a pergamino claro (los recuadros que solo tienen un dibujo quedan de noche).
  - **Madera con clavitos de luz** en el cartel de la luciérnaga (Mi luciérnaga) y en los carteles de cada unidad.
  - **Botones principales verdes**: cualquier botón amarillo de la app pasa a verde hoja.
  - Vigila los cambios de pantalla y no vuelve a revisar lo que no cambió.
- **Estudio**: lecciones y juegos quedan de noche, limpios, sin adornos que se muevan y sin la enredadera del encabezado. Solo cambian los colores y los botones.
- Las Arenas no se tocan: tienen su propio tema (`arenas/tema.css`).

## 31. Etapa D4 · Tus cuadernos en toda la app (9/12/2026, noche)
Boceto aprobado: lienzo «Etapa D4 · Tus cuadernos en toda la app» (https://claude.ai/artifact/XnmBjpS5azphcTejG4ykQu, 10 tableros). Decisiones de Pablo (9/12, 22:48): **una sola misión por día** que sigue lo que estás estudiando; **láminas solo para amigos** (sin tocar reglas); **«Qué estudio» apagado por defecto**; los 4 logros nuevos tal cual.

### Archivos
- **Nuevos:** `js/cuadernos-hoy.js` (`window.NW_D4`) y `css/cuadernos-hoy.css`. Se cargan con 2 líneas después de `nw-orden` (`?v=d4`).
- **`index.html`:** solo enganches de una línea (todos llaman a `NW_D4` si existe; sin él la app queda como antes):
  - `nw-prem-js`: `window.NW_PREM_M=M` (la lista de logros queda a la vista) y un título de sección (`m.sec`) en `medH`.
  - `nw-sA-js` (modo foco): `NW_D4.focus()`. Mientras jugás con un cuaderno, `data-focus=1`: cuentan los minutos (`estudio:minuto`), el ♥ cada 10 min y la misión «Estudiá 10 minutos» de las Arenas. Antes no contaban.
  - `nw-s3-luci`: la tarjeta «Misión diaria» de Mi luciérnaga usa `NW_D4.misCard()` con un cuaderno elegido (`data-nwd4m`; el clic abre la misión del cuaderno).
  - `nw-gv-js` («Gracias a vos»): desafío tipo `k:'C'` (`pick`, `cur`, `what`, `goalTxt`, `preview`, `celebrate`, `cardH`, el botón Practicar y las historias guardan `tn`).
  - Módulo de cuentas: `buildSm` llama a `NW_D4.sm(sm)`; `prof3H` (Resumen) suma `NW_D4.profH(sm,self)`; `avisosH` dibuja los avisos `k:'cu'`; `impWhat`/`impSub`, las historias y la ceremonia «¡Tu regalo funcionó!» entienden `!C…` («dominó N tarjetas más de sus apuntes»).

### Qué hace
- **Plan de hoy (Aprender con un cuaderno):** va al final de `.course-heading` (`#nwd4-plan`). Tiene 3 pasos: 1) repasar lo que te cuesta (`NW_RITMO.cuesta`, abre Estudiar con esas tarjetas), 2) la próxima lección (hace clic en el nodo del camino), 3) la misión. Tocar a Chispa abre los Consejos.
- **Misión de hoy:** 3 actividades elegidas por día y cuaderno (semilla fecha + id). Estudiar va siempre; las otras dos salen de Preguntas, Decilo, Escuchá y, con 4 tarjetas o más, Parejas, Cartas, Lluvia y Duelo. Una actividad se cumple al terminar una ronda de ese juego con ese cuaderno (`estudio:ronda`, `n>0`). Se puede cambiar 1 actividad por día. Al completar: ◆ 15 por `walletAdd` (sale el cartel de siempre) y ♥ 3 si hay cuenta. **Se cobra una vez por día en toda la app**: marca `a1:v82:daily.got.daily` (la misión de A1 ya no vuelve a pagar) y, si la de A1 ya se cobró, la del cuaderno avisa «Hoy ya cobraste la misión con Alemán A1».
- **Consejos de Chispa** (hoja): lo que te cuesta (privado), tu ritmo, el tema que no ves hace 3 días o más, y un juego para cambiar (el menos jugado; el Duelo muestra tu récord).
- **Mi luciérnaga › Hoy:** «Lo que hiciste hoy con tus cuadernos» (minutos, tarjetas dominadas hoy, rondas) va **adentro de `#nwp-hoy`**, al final. Un vigía liviano sin demora (`NWDOM.watch('d4-hoy')`) lo vuelve a poner después de que «Premios de hoy» se redibuja (ese módulo reescribe todo su contenido en cada pasada). **Ojo:** no usar un MutationObserver propio ahí: arma un bucle con ese módulo (se probó: CPU al 100 %).
- **Mi progreso:** selector `#nwd4-psel` (Alemán A1 · cada cuaderno) debajo del título. Con un cuaderno, `#progreso.nwd4-pcu` esconde lo de A1 y muestra `#nwd4-prog`: avance, por tema, mis fuertes / qué falta mejorar (privado), «Qué jugar ahora», la semana (minutos de lunes a domingo) y tus juegos (récord del Duelo, lugares de Aventuras, láminas, explicaciones). El selector no cambia el cuaderno elegido.
- **PC, columna derecha:** con un cuaderno en Aprender (`html.nwd4-pc`) se esconden las tarjetas de A1 y aparecen Para hoy, Tu cuaderno, Láminas y «Cambiar a Alemán A1».
- **Avisos** (`k:'cu'`): lámina ganada (con «Mostrar en mi perfil»), tema dominado (3 tarjetas o más), ritmo que sube (1 por día y cuaderno) y «X te espera» (como mucho 1 por día, solo si estudiaste ese cuaderno esa semana; nunca reta). Se ven en Avisos › Tu progreso (con cuenta, como los de siempre).
- **Logros nuevos** (sección «Con tus cuadernos»): Tus apuntes (dominadas 10/50/200), Álbum de láminas (1/6/12), Aventurera/o (guardianes **1/3/5**: con 5 cuadernos como máximo, 8 era imposible), Lo digo en voz alta (aciertos en Decilo 5/25/100). Premios ◆ 15/40/100. «Buena puntería» suma los aciertos con cuadernos; «Constancia» y el regalo del día cuentan los días con cuadernos (`a1:days`).
- **Regalo con desafío:** con un cuaderno elegido, el desafío del regalo es dominar N tarjetas más (2 a 5) del tema que más cuesta. Al lograrlo: ceremonia «¡Lo lograste! Dominaste N tarjetas más de «tema»» y aviso al amigo con el código `!C0.b.a.`.
- **Perfil:** en Mi perfil están «Mis láminas» (hasta 6 a la vista, hoja para elegir) y «Qué ven tus amigos de tus apuntes», con 3 interruptores: láminas (sí), qué estudio (no), cuánto estudio (sí). Al cambiar algo se publica el resumen (`NWACC.publish()`, 1 escritura, 2,5 s después). En el perfil de un amigo aparecen «Estudia: …» (si lo comparte), «Sus láminas» y «Con sus apuntes». Las láminas se dibujan con `js/laminas.js`, que se descarga solo cuando hace falta.
- **Clases:** todo con prefijo `nwd4-` y modificadores `is-*`. La app ya usa `.big`, `.on`, `.sec`, `.ok`, `.sm`: se probó y `.big` pisaba la barra de la misión.

### Probado (Firebase SIMULADO, Chrome; scripts en `herramientas_pruebas/etapaD4/`)
- `d4flow.py` celu y PC: Plan de hoy, Consejos, Misión (3 rondas → ◆ +15 y cartel; una cuarta no paga), repaso real con 5 tarjetas y modo foco, Mi luciérnaga (tarjeta de misión, «Lo que hiciste hoy», logros), Mi progreso con selector, desafío de regalo, resumen para amigos y avisos. Sin errores de JS.
- `d4social.py`: Avisos con lámina/ritmo/«te espera», Mi perfil (láminas, interruptores, hoja para elegir, publica `cu`), perfil de Ana con láminas y números (`mock_api.js` simula `cu` con `window.__NW_MOCK_CU` y guarda lo publicado en `window.__NW_PUB`), desafío en Hoy y ceremonia al cumplirlo.
- `d4file.py`: por `file://` y sin cuenta (paga ◆, sin ♥). Misión de A1 ya cobrada → la del cuaderno no paga.
- Regresión: `snap_in2.py` (29 pantallas de A1 iguales al original, salvo la sección nueva de logros y lo que cambia solo con sesión), `cuadA1.py`, `d3flow.py`, `d3file.py`, `g2flow.py`, `g2file.py`: todo bien.
- CPU en reposo (4× más lenta, promedio de 3, con «La célula» elegida): Aprender celu 6,2 → 6,4 ms/s, PC 5,8 → 5,7 ms/s. Con Alemán A1 (sin cuadernos): Aprender celu 20,4 → 13,8, PC 15,2 → 14,2 ms/s (diferencias de corrida). Mi luciérnaga varía mucho entre corridas por las animaciones (orig 185–199, nuevo 112–217 ms/s), sin cambios en reposo (0 mutaciones en 2 s). Peso inicial +86 KB sin comprimir (`cuadernos-hoy.js` 45 KB + css 14 KB).

### No probado / pendiente
- Firebase real: que el resumen con `cu` llegue al amigo y que el «¡Tu regalo funcionó!» con `!C` se vea en el otro celu.
- iPhone (Safari): hojas, interruptores y la columna de PC en iPad.
- La misión de A1 en el Plan de hoy de A1 sigue diciendo «◆ +15» aunque ya se haya cobrado con el cuaderno (el cobro sí se respeta).
- «Para alegrar el día» de los amigos todavía no muestra momentos de cuadernos («terminó un tema»): se necesita un evento nuevo en el resumen y cuidar que no llegue al feed de la comunidad (sus reglas aceptan solo algunos tipos).

## 32. Navegación más rápida y cómoda (10/12/2026)
Pedido de Pablo: la navegación en PC se siente lenta; en el Armario y la Tienda hay que tocar dos veces y la pantalla salta para arriba para ver cómo te queda algo.

### Qué trababa (medido con CPU 4× más lenta, perfil de JS y tiempo por módulo de NWDOM)
- **La tienda vieja escondida:** `#v32-rewards` vive guardada en `#v34-stash` (`display:none`), pero el módulo `v77` le armaba la Tienda entera (≈3.800 elementos) cada vez que se dibujaban Aprender o Juegos. Después, otros módulos (`s9`, `s3-scan`) la recorrían. **Ahora no se arma si está guardada.** La página pasó de 6.245 a 2.435 elementos.
- **`s9` (brillos por rareza):** medía cada tarjeta intercalando lecturas y escrituras, y volvía a medir en cada cuadro las que estaban ocultas. Ahora lee todas las medidas juntas y las ocultas esperan al IntersectionObserver (`data-nwmv="p"`).
- **`v77`:** calculaba su firma ~10 veces por pasada (cada vez leía el armario guardado). Ahora una sola vez (`SG`).
- **«Probar» en la Tienda** rearmaba toda la Tienda. Ahora, si lo único que cambió es lo que te estás probando (`sigNT()`), se cambia solo el probador (`gtry`). La ropa (`data-rt`) sigue rearmando todo.
- **«Premios de hoy»** (`nw-prem-js`) se rearmaba en cada cuadro (sus cajitas generan ids nuevos). Ahora solo si cambió su firma (`dataset.sg`).
- **`s3-scan`:** primero lee los estilos y después escribe las clases y marcas.
- **`orden-app` (juegosQ):** leía el texto de todos los recuadros de Juegos cada 350 ms aunque ya estuviera armado. Ahora sale enseguida.
- Tiempo de los módulos en 4 cambios de pestaña (PC, sin frenar la CPU): **605 → 155 ms**.

### Resultados (CPU 4×, «quieto» = desde el clic hasta que la pantalla deja de cambiar)
| | Antes | Después |
|---|---|---|
| PC · Juegos | 1,2 s | 0,75–0,87 s |
| PC · Mi luciérnaga | 1,4–1,6 s | 0,70–0,80 s |
| PC · Aprender | 0,7–1,0 s | 0,47–0,54 s |
| Celu · Mi luciérnaga | 1,5–1,6 s | 0,49–0,66 s |
| Celu · Aprender | 1,1 s | 0,57–0,60 s |
| Probar en la Tienda (PC) | 1,0–5,0 s | 0,65–1,6 s |
| Probar en la Tienda (celu) | 2,1–5,7 s | 0,39–1,2 s |
CPU en reposo sin cambios (Aprender 14–17 ms/s; Mi luciérnaga 106–113 ms/s, antes 115–185).

### `js/navegacion.js` + `css/navegacion.css` (nuevos, `?v=n1`)
- **Arriba al cambiar de sección** (menú de abajo, menú de PC, ≡, Camino·Estudiar·Voces, Amigos·Ranking). Antes, Aprender quedaba a mitad de camino.
- **Pestañas de Mi luciérnaga** (Hoy · Armario · Colección · Logros): pegadas arriba también en «Hoy», y al cambiar de pestaña quedan a la vista justo debajo del encabezado (`acomodarPestanas`). **Arreglo:** lo pegajoso usaba `top:64px` pensando en un encabezado fijo, pero el encabezado de madera (`#bar`) no es fijo en el celu, y quedaba un hueco por donde pasaba el contenido. Ahora va a `top:0` (pestañas de Mi luciérnaga, barra de la Tienda y de la tienda de cariño).
- **Probador flotante (Tienda):** el `.nw-try` que arma la Tienda se **mueve** (no se copia, así no se duplican los ids de los dibujos) a `#nwpr-flot`, fijo abajo en el celu (encima del menú) y abajo a la derecha en PC. Comprar y Ponérmelo funcionan igual (los clics van por `document`). Tiene una ✕ (`html.nwpr-off`) y vuelve con el próximo «Probar». Mientras está abierto, la pantalla no se mueve sola (`quedarse`: 0,9 s, se cancela si la persona scrollea). Desaparece al salir de la Tienda.
  - Se mueve a `body` porque algún contenedor de la Tienda rompe `position:fixed`: adentro quedaba en el medio de la lista.
- **Tienda en el celu:** la barra pegajosa (saldo + pestañas) es más compacta (2 filas). «Hechizos de arena» va antes de la barra, no adentro (`js/arenas-entrada.js`, `VER = 'g17'`): antes la barra ocupaba media pantalla.
- **Espejito en el Armario (`#nwpr-esp`):** cuando bajás y el encabezado ya no se ve, aparece abajo a la derecha tu luciérnaga como está vestida. Usa `.v76-me`, que `v77` mantiene al día. Al ponerte algo titila; tocarlo te sube.

### Probado (Firebase SIMULADO, Chrome, celu y PC; scripts en `herramientas_pruebas/navegacion/`)
- `navtime.py` (tiempo por pestaña), `trytime.py` (Probar), `watchtime.py` (costo de cada módulo), `navprof.py` (perfil de JS), `navtrace.py` (JS, estilos, layout), `frames.py` (qué despierta a los módulos), `scrolltest.py` (dónde queda la pantalla), `probador.py` (probar, comprar desde el probador, ropa, ✕, salir), `armtest2.py` (espejito).
- Regresión: `snap_in2.py` (29 pantallas: solo cambian el espejito, el lugar de «Hechizos de arena» y los contadores que llegan en otro momento), `d4flow`, `d4file`, `cuadA1`, `d3flow`, `d3file`, `g2flow`, `g2file`: todo bien, sin errores.

### Segunda tanda (10/12, mañana) · `?v=n2`
- **Probar ropa, alas y luces:** si lo único que cambió es lo que te probás (`sigNoTry()`), la Tienda se arma en un `<template>` fuera de la página y solo se cambian el probador y las tarjetas cuya clase cambió. Medido en el celu (CPU 4×): ropa 1,2–2,1 → 1,2–1,6 s; alas 1,9–3,2 → 1,2–2,0 s; luces 0,7–1,0 → 0,6–0,9 s. Lo que queda es armar el texto de la Tienda (los dibujos de todas las alas).
- **Mi luciérnaga quieta:** el destello que gira en el marco (`.v78-sw`, un círculo adentro del SVG) obligaba a recalcular estilos en cada cuadro (≈100 ms de CPU por segundo). Se probó moverlo a una capa propia y Chrome igual no lo giraba con la placa de video. Ahora **da 2 vueltas y se queda quieto** (vuelve a girar cuando el dibujo cambia). Después de ~11 s la pantalla queda en reposo real (UpdateLayoutTree 300 → 14 por 5 s).
- **Juegos:** lo que queda es el primer clic de la sesión (se crea el sonido, ~40 ms una sola vez), `identidad.js` (`tinta`, ~25 ms) y el recálculo de estilos de ~1.800 elementos (CSS acumulado: etapa H).
- **Respuesta al tocar:** `touch-action:manipulation` en botones, enlaces y pestañas (el iPhone deja de esperar un posible doble toque), y brillo al apretar (`:active`) en menú, pestañas, tarjetas y botones (con un `touchstart` vacío para que Safari lo muestre).

### No probado / pendiente
- iPhone real: Safari no tiene «scroll anchoring» y cambia la altura de la pantalla al mostrar u ocultar la barra; revisar que el probador y el espejito no tapen botones.
- El primer clic de la sesión crea el sonido (`AudioContext`, ~50 ms): es una sola vez.

## 33. Español global en toda la app (10/12/2026)
**Decisión de Pablo (10/12):** la app habla en **español global con «tú»** (nada de voseo ni expresiones argentinas). **El curso A1 de Nicos Weg no se toca:** sus traducciones y explicaciones siguen como estaban (por ejemplo «du = vos / tú», «¿De dónde sos?», «colectivo»), y las respuestas que acepta el corrector siguen aceptando las dos formas.
(Antes, ese mismo día, se había pasado todo a rioplatense: quedó descartado.)

### Qué cambió (solo textos; nada de lógica)
- ~1.530 palabras: «Probá → Prueba», «Tocá → Toca», «Elegí → Elige», «podés → puedes», «tenés → tienes», «sos → eres», «Mandale → Mándale», «Decilo → Dilo», «vos → tú / ti», «con vos → contigo», «acá → aquí», «celu → teléfono», «compu → computadora».
- Expresiones: «¡Dale con todo!» → «¡Con todo!», «Sos un crack» → «Eres increíble», «¡Bien ahí!» → «¡Muy bien!», «de a una» → «una a una», «Tranqui» → «Calma», «Sin apuro» → «Sin prisa», «Dale vuelta a las cartas» → «Voltea las cartas», «te banca» → «te apoya», «facha / pinta» → «estilo / look», «te recibes» → «te gradúas», «este celular» → «este dispositivo», «Remera Alemania» → «Camiseta Alemania», «Torta de cumpleaños» → «Pastel de cumpleaños», «vas parejo» → «vas constante».
- Frases de apoyo (`PH`): «¡Tú puedes!», «Ese verbo no te va a ganar», «¡Con todo! Sé cómo eres, sé que puedes», «Qué suerte tenerte cerca» (neutro)… **Los códigos (`a01`, `c03`…) no cambian**: viajan en los regalos ya enviados, que ahora muestran la frase nueva.
- Persona ≠ luciérnaga (del mismo día): la racha, el nivel y el podio son de la luciérnaga en motivos de regalo, historia del perfil, fortalezas y ranking.
- Versiones: `arenas-entrada.js?v=g18` (y `VER = 'g18'` para Arenas), `orden-app.js?v=g18`, `cuadernos-hoy.js?v=es1`.

### Qué NO se tocó (a propósito)
- Datos del curso: bloques «CONTENIDO EDUCATIVO» y «AMPLIACIÓN» de `index.html`, tarjetas de Cartas misteriosas (respuestas aceptadas), listas de vocabulario, glosas «alemán — español», frases de Voces, diálogos y opciones que repiten una glosa del curso.
- Expresiones regulares que reconocen lo que escribe la persona: aceptan las dos formas (`te llamás|te llamas`, `ordená|ordena`…).
- Comentarios para programadores (no se ven) y `sw.js`.
- `js/portal.js` se editó directo: **`build_portal_app.py` quedó desactualizado**. Si alguna vez se regenera el portal, pasar después `herramientas_pruebas/espanol_global/conv.py` y `post.py`.

### Herramienta (`herramientas_pruebas/espanol_global/`)
- `conv.py SITIO dry|apply`: cambia voseo → tú con un diccionario, salteando el curso (zonas de datos, glosas con alemán al lado, regex) y deja un registro de cada cambio y cada salto.
- `post.py SITIO`: arreglos a mano (expresiones argentinas y coherencia con el curso).
- `scan.py` / `ctx.py`: buscan lo que quede de voseo y muestran el contexto.
- **Texto nuevo de aquí en adelante:** escribirlo directamente en español global con «tú».

### Probado (Firebase SIMULADO)
- `snap_in2.py`: 29 pantallas; solo cambian palabras y contadores. `d4flow`, `cuadA1`, `g2flow`, `d3flow`, `d4social`, `d4file`, `g2file`, `d3file`: sin errores. Sintaxis de todos los scripts revisada.

## 34. Orden nuevo · paso 1: sin curso de alemán, inicio claro, Ranking en el menú (10/12/2026)
Maqueta aprobada: https://claude.ai/artifact/JLKnbE5GDnd2ysywQu6FBB (7 pantallas + notas). Pablo: «el curso de alemán es mío, sácalo; yo subo mis PDFs». Plan en 3 pasos: **1** (esto) · **2** camino por materia (unidades = PDFs, lecciones Aprende/Practica/Comprueba con 80 %, desafío por unidad, examen para saltar, examen final), Estudiar con Temas · Tarjetas · Preguntas · Errores, Juegos según la materia, «Hoy» en una sola tarjeta · **3** biblioteca «Cursos listos» (hechos por Mi Luciérnaga y por usuarios; reglas de Firestore nuevas, denunciar, aviso de derechos).

### Archivos nuevos
- `css/materias.css` (`?v=o1`, en el `<head>`) y `js/materias.js` (`?v=o1`, `window.NW_MAT`).
- Un script chico en el `<head>` pone `html.nw-sin-a1` siempre y `html.nw-vacio` si no hay materias (`nwc:idx` vacío) **antes de pintar**: así no aparece nada del curso viejo ni un instante.

### Qué hace
- **Sin curso de alemán:** `html.nw-sin-a1` esconde por CSS todo lo del A1 (camino, «Para hoy» y misión A1, Aventuras A1, tarjeta «Estudia lo que quieras», juegos de verbos y frases, columna derecha A1, Camino · Estudiar · Voces, «Desafíos», opción «Alemán A1» en el selector de cuadernos y en Mi progreso). El código del A1 sigue en `index.html` (no se borró: se puede volver o convertirlo en un curso listo).
- Si quedó elegido «Alemán A1» y hay materias, se pasa sola a la primera. Si se borra la última materia, vuelve «¿Qué quieres aprender?».
- **Sin materia (`nw-vacio`):** Aprender muestra «¿Qué quieres aprender?» con «Elegir un curso listo» (PRONTO, avisa) y «Subir mis apuntes» (abre `NW_CUADUI.sumar()`), la tarjeta **«Tus amigos y la comunidad · Nunca estudias solo»** (mala racha → ánimo; gran logro → felicitación con regalos; metas «si apruebas…, estas alas son tuyas») y **Recreo** (abre Arenas). Juegos: «Primero elige qué estudiar». Mi progreso: «Todavía no hay avance».
- **Con materia:** debajo del plan de hoy va **«Tus amigos te apoyan»** (`#nwmt-apoyo`): metas activas de amigos (`NW_GV.state().a`, texto con `NW_GV.goal`, avance con `NW_GV.cur`, ahora exportados), avisos nuevos (número de la campanita) o, si no hay nada, la invitación a Amigos. La columna derecha de PC ya no repite «Para hoy» ni «Cambiar a Alemán A1».
- **Ranking** sale de Amigos (sin pestañas Amigos · Ranking): entrada propia en el menú de PC (entre Tienda y Mi progreso) y en «Más» (≡ en el celu). `js/orden-app.js` (`?v=o1`).
- **«Gracias a ti» sin materia:** ya no inventa metas del curso de alemán (`pick()` devuelve nada).
- Textos: título de la página, `manifest.json`, portada (`js/portal.js`: «Aprende lo que quieras, jugando», opciones «Mis apuntes · Recomendado» y «Un curso listo · Muy pronto», «Empezar»), frases de apoyo de la categoría «Estudio» (antes «Alemán»), frases de los regalos (sin verbos ni alemán), ropa: Camisetas / Sudaderas / Chaquetas (antes Remeras / Buzos / Camperas; los ids no cambian), «Diadema de gatito», «Chaqueta vaquera».

### Errores arreglados
- **«Reclamar» en Avisos** solo llevaba a Logros (y la pantalla subía): ahora cobra ahí mismo (`NW_PREM.claimAll()`). En Mi luciérnaga › Hoy, «N logros listos» tiene **Reclamar** (antes «Ver ›», que llevaba a Logros).
- **Titileo al cambiar de sección:** se veía primero la pantalla del curso viejo y después la nueva, y luego los módulos acomodándola (2–3 cambios visibles). Ahora: (1) lo del A1 está escondido desde el primer pintado; (2) `cuadernos-ui` y `cuadernos-hoy` pintan al instante (sin la espera de 120 ms); (3) al tocar una sección del menú, la vista queda invisible ~0,17 s mientras se arma y aparece de una (`html.nw-entra`, en `orden-app.js`). Medido con captura de cuadros (`orden1/flick.py`).

### Probado (Firebase SIMULADO; scripts en `herramientas_pruebas/orden1/`)
- Pantallas sin y con materia en celu y PC, Juegos, Mi progreso, Más, Ranking (PC y celu), sin textos de alemán a la vista (`vis.js`).
- Crear materia → desaparece «¿Qué quieres aprender?», queda elegida, aparece el camino y la tarjeta de amigos; borrarla → vuelve la pantalla vacía (`nuevo.js`). «Subir mis apuntes» abre la carga (`sub.js`).
- Reclamar desde Avisos y desde Hoy (`av.js`, `rec4.js`).
- Regresión: `d4flow`, `d3flow`, `g2flow`, `d4social`, `d4file`, `g2file`, `d3file`, `probador` (celu y PC): sin errores. `cuadA1.py` ya no aplica (probaba el curso A1).

### Pendiente (paso 2 y 3)
- Unificar el nombre: la app todavía dice «cuaderno» en varios lugares; en la maqueta es «materia».
- Plan de hoy en una sola tarjeta («Hoy: Lección 3 · Seguir»), camino por unidades/PDF con desafíos y examen, Estudiar con 4 pestañas, Pronunciación solo en idiomas.
- Biblioteca de cursos listos.

## 35. Orden nuevo · paso 2: el camino de cada materia (10/12/2026)
### Archivos
- Nuevos: `js/camino.js` (`?v=o2`, `window.NW_CAMINO`, se carga después de `cuaderno-juegos.js`) y `css/camino.css` (`?v=o2`, en el `<head>`).
- Cambiados: `js/cuadernos-ui.js` (el camino lo dibuja `NW_CAMINO.pathH`; «Aprende» de una lección ya no la aprueba; exporta `NW_CUADUI.estudiar`), `js/cuadernos-hoy.js` («Hoy» en una tarjeta, `planH2`), `js/ritmo.js` (`NW_RITMO.foco(cid, ids)`: mientras se practica una lección, los juegos eligen primero sus conceptos), textos «cuaderno» → «materia» en `cuadernos-ui`, `cuaderno-juegos`, `cuaderno-juegos3`, `cuaderno-voz`, `cuadernos-hoy`, `aventuras`, `laminas`, `ritmo` e `index.html` (solo textos; los nombres de código, eventos `cuaderno:*` y la colección `cuadernos` de Firestore **no cambian**).

### Cómo funciona el camino
- **Unidad = tema** de la materia (cada PDF o bloque de apuntes). Lecciones de ~8 conceptos (como antes: `NW_CUAD.lecciones`).
- **Lección = 3 pasos:** 1 **Aprende** (las tarjetas de la lección, «¡La sé!/Todavía no») · 2 **Practica** (2 juegos con esos conceptos: Cadena de parejas + Preguntas o Lluvia; cada ronda terminada cuenta y al cerrar el juego vuelve la hoja) · 3 **Comprueba** (4 a 10 preguntas de opción múltiple con esos conceptos y las preguntas del tema; **80 % para aprobar**). Al aprobar: `NW_CUAD.marcarLeccion`, ◆ +10 la primera vez, y se abre la siguiente.
- **Desafío de la unidad:** 12 preguntas de toda la unidad; con 80 % se abre la unidad siguiente (◆ +25 la primera vez).
- **Examen para saltar:** en la unidad actual; con 80 % marca todas sus lecciones y la unidad (◆ +25).
- **Examen final:** 20 preguntas de toda la materia (◆ +60). Después, «Hoy» propone repasar o jugar.
- Lo que se falla en las preguntas baja el dominio de esos conceptos y vuelve en los repasos (`c.prog.k`).
- Progreso: `c.prog.cam = { l: {lec: {a, p: {juego:1}, c}}, u: {tema: {d, s}}, f }` (viaja con la materia, también a la nube).
- Materias de antes: las lecciones ya hechas siguen hechas; si una unidad tiene todo hecho, primero toca su desafío.

### Aprender
- **Hoy** (una tarjeta): «HOY · Lección 3 · …» + «Seguir»; o «Desafío de la unidad», «Examen final» o «¡Terminaste la materia!». Abajo: «Además: N tarjetas para repasar · misión del día x de 3».
- Debajo, «Tus amigos te apoyan» (paso 1) y las pestañas **Camino · Estudiar**.
- **Estudiar**: Temas (con avance y «Repasar»), Tarjetas (buscador que filtra sin redibujar), Preguntas, Errores («Repasar»), y **Pronunciación** solo en materias de idioma (`c.lang.f` distinto de español), con la voz del navegador.

### Probado (Firebase SIMULADO; `herramientas_pruebas/orden1/`)
- `flujo.js`: lección completa (Aprende → Practica con 2 juegos reales abiertos → Comprueba al 100 %), premio, siguiente lección; examen para saltar fallado.
- `flujo2.js`: saltar unidad aprobado, desafío fallado y aprobado, examen final, «¡Terminaste la materia!», pestañas de Estudiar y buscador.
- `vis3.js`: ningún «cuaderno» a la vista (Aprender, Juegos, Mi luciérnaga, Logros, selector, misión).
- Regresión: `d4flow` (actualizado: «Hoy» abre el camino y ya no hay opción A1 en Mi progreso), `d3flow`, `g2flow`, `d4social`, `d4file`, `g2file`, `d3file`, `probador`: sin errores.
- `shots2.py`: capturas con una materia de ejemplo (Derecho Civil I).

### No probado / pendiente
- iPhone real y Firebase real. Materias muy grandes (10 PDFs): el camino se dibuja entero (si se siente lento, plegar unidades terminadas).
- Juegos que no sirven para una materia (por ejemplo «Ordena la idea» sin definiciones largas) muestran su aviso al abrirlos; falta esconderlos o marcarlos antes.
- Paso 3: biblioteca de cursos listos.


## 36. Orden nuevo · paso 3: biblioteca «Cursos listos» (10/12/2026)
### Archivos
- Nuevos: `js/cursos.js` (`?v=o3`, `window.NW_CURSOS`: `abrir`, `cerrar`, `publicar(cid)`, `oficiales`), `js/cursos-oficiales.js` (`window.NW_CURSOS_OF`; se carga solo al abrir la biblioteca, funciona sin cuenta y con `file://`), `css/cursos.css` (`?v=o3`, en el `<head>`).
- Cambiados: `index.html` (API: `listCursos`, `listMisCursos`, `getCurso`, `putCurso`, `delCurso`, `denCurso`; `NWACC.cursos` = `{ok, me, list, mios, get, put(slot,o,d), del, den}`; versiones `?v=o3`; «¡Modo imparable!» sin alemán), `js/materias.js` (botón «Elegir un curso listo» sin PRONTO), `js/cuadernos-ui.js` (selector: «Con mis apuntes» · «Curso listo»; «Materia borrada»), `js/camino.js` (Estudiar › Temas: «Compartir como curso» / «Actualizar»), `js/portal.js` (opción «Un curso listo» activa, etiqueta «Nuevo»).
### Cómo funciona
- **Hechos por Mi Luciérnaga:** Biología básica, Biología avanzada, Psicología básica, Psicología avanzada, Inglés básico (`lang {f:'en'}`, con Pronunciación). Contenido escrito para la app. Formato: `{id, n, cat, col, desc, lang?, temas:[{n, c:[[concepto, significado]], q:[[pregunta, respuesta]]}]}`. Para sumar un curso: agregar un objeto.
- **Elegir un curso** = `NW_CUAD.nuevo({n, col, src:'curso', lang, temas})` + `c.curso = id` (para «Ya lo tienes» e «Ir a esta materia»). Respeta el máximo de 5 materias.
- **Hechos por otros usuarios (solo con sesión):** ficha `cursos/{uid}_{1..5}` = `{by, name, n, cat, desc, nt, nc, nq, lang, t, dr}`; contenido `cursos/{id}/c/d` = `{d (texto JSON {v, lang, temas}), t}`; denuncias `cursos/{id}/den/{uid}` = `{m, t}` (una por persona; nadie las lee desde la app, se ven en la consola). Lista: 40 fichas más nuevas, guardadas 10 min en `sessionStorage` (`nwcu:lista`) para cuidar la cuota; el contenido se lee solo al elegir.
- **Compartir:** desde Aprender › Estudiar › Temas (materias propias con 6 conceptos o más; no las que vienen de un curso). Nombre, categoría (Ciencias, Salud, Idiomas, Derecho, Arte, Otros), descripción opcional y casilla obligatoria «Son mis propios apuntes…». Se comparte solo el material (sin progreso ni errores). `c.pub` guarda el lugar (1–5) para «Actualizar». «Dejar de compartir» en la biblioteca.
- **Reglas de Firestore:** NUEVO bloque `match /cursos/{id}` (ver `reglas-firestore.txt`). Hay que publicarlas **antes** de subir el sitio.
### Probado (Firebase SIMULADO; `herramientas_pruebas/orden3/`)
- `cu1.js`: biblioteca desde la pantalla vacía, 5 oficiales + 1 de la comunidad, buscador (mantiene el foco), categorías, detalle, «Estudiar este curso» (Inglés: 5 unidades, 47 tarjetas, 10 preguntas, Pronunciación), «Ya lo tienes», curso de la comunidad descargado y creado, denuncia.
- `cu2.js`: compartir (validaciones de categoría y derechos), ficha y contenido guardados con las mismas condiciones que las reglas, «Actualizar» en el mismo lugar, «Dejar de compartir».
- `shots3.py`: capturas celu y PC (con y sin sesión). `file://`: oficiales funcionan sin servidor.
- Regresión: `flujo.js`, `flujo2.js`, `vis.js`, `vis3.js`, `nuevo.js`, `d4flow`, `d4file`: sin errores.
### No probado
- Reglas nuevas con Firebase real (la simulación imita las condiciones, no es el emulador). iPhone real. Un curso compartido muy grande (cerca de 600.000 letras).
- Las denuncias quedan en la consola de Firebase (Firestore › cursos › … › den); no hay pantalla de moderación. Si se borra un curso, sus denuncias quedan guardadas.


## 37. Etapas 1 y 2 del pedido del 10/12: pantalla de carga y ropa inicial sin bandera (10/12/2026, tarde)
Maqueta aprobada: lienzo «Mi Luciérnaga · Arranque y ropa inicial» (https://claude.ai/artifact/DGkZyz1hXd7CTBk6K4REVy). Pablo eligió la Camiseta atardecer; las otras 3, gratis. La carga A (Faro de luz) la eligió Claude (Pablo no la marcó); cambiar a la B es corto.
### Archivos
- Nuevos: `js/carga.js` (`?v=c1`, `defer` en el `<head>`), `js/ropa-inicial.js` (`?v=r1`, después de `js/accesorios.js`).
- Cambiados: `index.html` (estilo `#nw-carga-css` y `<script id="nw-carga-js">` al principio del `<head>`; cartel `#nw-carga` + `<script id="nw-carga-foto">` al principio del `<body>`; `#ai-fab,#ai-panel{display:none}`; enganches de ropa en Armario, Tienda › Ropa, vitrina/regalos, Coleccionista y arranque del portal; `aria-label` de la luciérnaga sin «camiseta alemana»; `og:image:alt`; versiones `portal.js?v=r1`, `identidad.js?v=i2`), `js/portal.js` (texto del regalo: «Te regalamos 4 prendas para empezar…»), `js/identidad.js` (`V='i2'`), `css/identidad.css` (al final: franjas negra-roja-dorada de pantallas viejas → colores del atardecer), `sw.js` (v2), `icons/*` (todos) e `img/compartir.jpg` (luciérnaga con Camiseta atardecer; texto «Aprende lo que quieras, jugando.»).
- Script que aplica los cambios de `index.html`: `herramientas_pruebas/etapa_e12/patch_e12.py <sitio>/index.html ff_def.html` (desde el `index.html` de `orden3`).
### Pantalla de carga
- Se pinta antes que todo: `html.nw-carga` esconde el resto (`visibility:hidden`) y muestra `#nw-carga` (noche, halo que late, chispas, luciérnaga que flota, «Mi Luciérnaga», «Aprende lo que quieras, jugando.», barrita de luz). Con «reducir movimiento», quieta.
- `js/carga.js` la saca cuando: terminó de leerse la página, `css/identidad.css` cargó (`#nwi-css`), el portal está listo (`html.nw-pw` ya no está) y la pantalla quedó 180 ms sin cambios (máx. 1,4 s más). Tope duro: 8 s. Fundido de 0,3 s. Avisa `NW_BUS` `carga:lista`. `NW_CARGA_FIN()` la saca a mano.
- **Tu luciérnaga te recibe:** a los 6 s de entrar, al ocultar la pestaña o al cerrar, guarda en `localStorage['nw:carga:ff']` una imagen (WebP, o PNG en Safari) de `NW_SOCIAL.me(170)` sin el marco (ropa, accesorio, luz y alas), ~45 KB. Solo vuelve a guardarla si cambió el look (`nw:carga:ffk` = `base().av`). La primera vez sale la luciérnaga con Camiseta atardecer (SVG en el HTML, ids `nwcg-…`). Nada va a la nube.
- Medido (CPU 4×, red de celu simulada): antes se veían 2,5 s de pantallas sin estilo y del curso de alemán y la identidad cambiaba ~1 s después de aparecer Aprender; ahora la carga se ve desde el primer cuadro y al irse (~5,6 s) la pantalla ya está final. En reposo, igual que antes (3–4 ms/s).
### Ropa inicial
- `NWART3.shirt`: `atardecer` (Camiseta atardecer), `miel` (Sudadera de miel), `lunita` (Suéter lunita), `cardigan` (Cárdigan turquesa); formato `[defs, torso, detalles, capucha, cuello, encima]`. En `NWART3.ropa` van primero, Común, precio 0, junto al Cuerpito natural. `alemania` ya no existe en la lista.
- `NW_ROPA_FREE` (las 5 gratis), `NW_RO(w)` (gratis + compradas, sin `alemania`), `NW_ROPA_DEF='atardecer'`.
- Migración en cada arranque: `rp` vacío o `'alemania'` → `'atardecer'`; las 5 gratis se suman a `ro`. Cuentas nuevas: `{ro:[las 5], rp:'atardecer'}`.
- Dibujo (`NW_ROPA0`, envuelve `NW_firefly` después de `NW_RPDEF`): `shirt` sin dar (logo, mascotas) → tu ropa o atardecer; `shirt` `''`/`'alemania'` (otra persona con la camiseta vieja) → atardecer. Así amigos, rivales de la Arena y la Copa se ven con atardecer aunque su guardado diga `''`.
- Coleccionista no cuenta las 5 prendas gratis (como no cuenta el Gorro de aprendiz).
- Firestore: sin cambios (los ids de ropa son cortos; `av` sigue igual).
### Otros
- «Ayuda de alemán» (`#ai-fab`, `#ai-panel`) escondida con CSS (el código sigue, sin uso).
- `sw.js` v2: `index.html` hoy NO lo registra, pero quien lo tenía instalado de antes lo sigue usando. Ahora: página, .js, .css y .json a la red primero (con `cache:'no-cache'`); imágenes, audio y fuentes, copia primero; borra versiones viejas de cada archivo con `?v=`. Esto explica parte del «PRONTO» que seguía apareciendo.
### Probado
- `etapa_e12/carga.py <sitio> <salida> <puerto> cel|pc [seg]` (tira de cuadros del arranque con CPU 4× y red lenta; `seg` = segunda visita con foto; `WARD='{…}'` siembra un guardarropa; `NUEVO=1` = persona nueva, con portal): celu, PC, segunda visita con Camiseta marinera + alas Fénix + gorro, persona nueva con portal.
- `etapa_e12/ropa_test.py <sitio> <salida> <puerto> cel|pc`: guardado con camiseta vieja → atardecer; Armario (6 prendas, «Puesto»), cambiar a miel, Tienda › Ropa (gratis = «Ponerme»), sin «Alemania» en pantalla. `arena_test.py`: Arenas con atardecer. `file_test.py`: `file://` celu y PC (carga fuera en ~1 s, foto guardada). `orden1/vis.js` con y sin sesión: nada de alemán a la vista (antes: «Camiseta Alemania» en el Armario). `etapaG2/snap_in2.py` antes/después: sin errores, mismas pantallas (cambia solo la ropa). `cpu.py` y `cpu_idle.py`.
- `etapa_e12/iconos.py <sitio>`: rehace `icons/*` e `img/compartir.jpg`.
### No probado
- iPhone real (Safari: la foto se guarda como PNG; el fundido y la carga con «reducir movimiento»). Instalada como app en la pantalla de inicio (ícono nuevo; el sistema puede tardar en cambiarlo).
- Firebase real: que un amigo con la versión vieja vea tu Camiseta atardecer (la versión vieja no la conoce: te dibuja con la camiseta de antes hasta que actualice).


## 38. Etapa 3: puntos de batalla y hechizos para regalar (10/12/2026, noche)
Maqueta aprobada: lienzo «Mi Luciérnaga · Etapa 3 · Puntos de batalla» (https://claude.ai/artifact/YW5qXsh2LaU5hrDp4NNreu). Pablo: puntos de batalla solo en la Arena; ◆ y ♥ para todo lo demás; pestaña para regalar hechizos en la Tienda común; libertad creativa.
### Archivos
- Nuevos: `js/hechizos-regalo.js` (`?v=h1`, al final del `<body>`, antes de `identidad.js`), `img/hechizos/<id>.webp` (las 50 cartas, ~17 KB cada una, se bajan solo al verlas).
- Cambiados: `js/arenas-datos.js` (billetera, bono, tope 60), `js/torneo-datos.js` (Copa cobra con puntos de batalla), `js/arenas-entrada.js` (`VER='g19'`, puente `bonoVisto`, `NW_ARENAS.grimorio()`, tarjeta de la Tienda «Hechizos para regalar»), `arenas/index.html` (ícono, chip de saldo, textos, cartel del bono, `?v=g19`), `arenas/tienda.js`, `arenas/torneo.js`, `index.html` (pestaña `data-tab="h"` en la Tienda, `arenas-entrada.js?v=g19`, script nuevo).
- Scripts (herramientas `etapa_e3/`): `patch_e3_datos.py`, `patch_e3_ui.py`, `patch_e3_index.py` (en ese orden, desde el sitio `e12`, y después copiar `js/hechizos-regalo.js`); `hech_img.py SITIO PUERTO` rehace las cartas.
### Puntos de batalla
- Viven en `a1:nw:arena` → `st.pb` (se guardan en la nube con la partida, como los ◆; **Firestore sin cambios**). `st.pbh` = total ganado (para Desafíos). `NW_ARENA.pb()`, `pbAdd(n, por qué)`, `pbSpend(n)`; `window.NW_PB = {get, add, spend}`. Evento `NW_BUS` `arena:pb`.
- Se ganan: duelo de liga 6, con amigo 3, perder 1, El Canto hasta 10 por partida + estrellas, desafío del día de El Canto 15, Copa ganada 30, misión «Gana 2 duelos» 20. Tope diario 60 (`TOPE`), salvo estrellas, desafío del Canto, misiones y regalos.
- Se gastan: 3 peleas más 25, segunda oportunidad 40, poción 25, cofre 90, Grimorio 40–480 (Poco común 40 · Especial 70 · Rara 120 · Épica 200 · Legendaria 320 · Mítica 480).
- La Arena ya no da ◆ ni cobra ◆.
- Ícono: escudito naranja con una chispa (`.pbi` en las Arenas, `.nwh-pbi` en la app, SVG en `data:`). Chip de saldo al lado de los trofeos en la portada de la Arena, en el Grimorio y en la Tienda de la Arena. En los avisos chiquitos se escribe «§» y se cambia por el ícono.
- **Bono de bienvenida** (una vez, `st.pbb`): 50 + 1 por cada 4 trofeos (récord `mx`) + 15 por cada nivel de Copa desde el 2, máximo 500. Se suma al abrir la Arena; el cartel sale una sola vez («¡A pelear!» → `bonoVisto`).
### Hechizos para regalar
- Tienda › pestaña «✦ Hechizos para regalar» (y la tarjeta violeta de arriba abre esa pestaña): las 50 cartas por rareza, con su precio en ◆. Tocar una abre la hoja de regalo de siempre: elegir amigo/a y pagar con ◆ (precio del Grimorio) o con ♥ (como cualquier regalo de esa rareza).
- Código del regalo: `h:<id>` (+ `~p`/`~h`), en `users/{uid}/notes` como los demás: **sin reglas nuevas**.
- `NW_SOCIAL.find/label/preview/has/give/wear` entienden `h:`. Al abrirlo: si no lo tenía, va al Grimorio; si ya lo tenía, recibe la mitad del precio en puntos de batalla y un aviso arriba. En la ceremonia, «Ver mi Grimorio» (abre la Arena en el Grimorio) en vez de «Ponérmelo».
- Si las Arenas todavía no se cargaron, se escribe directo en `a1:nw:arena` (ellas lo leen al abrir).
### Probado (Firebase SIMULADO; `etapa_e3/e3_test.py SITIO SALIDA PUERTO cel|pc`)
- Bono 225 con 400 trofeos y Copa 6; chip 225; poción −25 (◆ sin tocar); Grimorio −40; tope 60 por día; tarjeta y pestaña en la Tienda (50 cartas); regalo «Ráfaga de fuego» a Ana con ◆ (−120 ◆, código `h:fuego~p` enviado); quien recibe: «Rayo del cielo» repetido → +35 y aviso, «Ráfaga de fuego» nuevo → al Grimorio.
- `etapaG3/tour.py` y `tienda.py` (copias `tour_e3.py`, `tienda_e3.py` con el bono ya visto): todas las pantallas de la Arena y compra de peleas con puntos de batalla, sin errores. `snap_in2.py`: mismas pantallas que la e12, sin errores. `file://`: Arena y bono. CPU en reposo 3–4 ms/s.
### No probado
- iPhone real. Firebase real entre dos cuentas (que el regalo `h:` llegue de verdad: usa la misma regla que los demás regalos).
- Una persona con la versión vieja que recibe un hechizo de regalo no lo puede abrir (su app no conoce `h:`); al actualizar, sí.

## 39. Arenas · arte nuevo, entrega 2: motor de esqueleto en la Copa del Tocón (10/12/2026, noche) · versión `g20`
Propuesta aprobada: doc «Arenas de Mi Luciérnaga · Propuesta artística y técnica» (https://claude.ai/artifact/YDHmxGXBbSjD4WoNY9XAuL). Prueba de estilo aprobada («me está gustando»): https://claude.ai/artifact/6Xe4nzsAkgrpi4SVRsgm96 (Chispa contra Bruma, Espina de rosa y Mantis). **Firestore: sin cambios. La lógica de combate no se tocó.**
### Decisiones de Pablo (10/12)
- Producción híbrida si conviene: ilustración para personajes, armas, mascotas y equipo; código para animaciones, efectos e interfaz. Se puede usar ChatGPT y otras herramientas sin depender de cuotas gratis. Hoy todo es vector hecho por Claude.
- El Duelo 1v1 pasa a pelea de costado con el mismo motor (entrega 5). El Canto sigue de espaldas.
- Compañeros: los 8 de siempre, con el sistema listo para un bestiario grande (dragones, gólems, elementales).
- Equipamiento (armaduras, cascos, guantes, arcos) solo visual en esta etapa, sin atributos.
- Se conserva la cara de la luciérnaga. Ropa, accesorios, alas y luces de la app se ven en la Arena (Premium sigue solo en el perfil). Armas, compañeros, hechizos y equipo son solo de la Arena.
- Pendiente de decidir: si una luchadora lleva casco de Arena y accesorio en la cabeza, cuál se ve (propuesta: el casco tapa el accesorio en la pelea, con opción de mostrar el accesorio).
### Archivos
- Nuevos: `arenas/arte/piezas.js` (`window.NWPZ`: piezas SVG de la luchadora, caras, Espina, Mantis y equipo), `arenas/arte/clips.js` (`window.NWCLIPS`: animaciones por cuadros clave), `arenas/arte/rig.js` (`window.NWRIG`: piezas → imágenes una sola vez, huesos, mezcla de animaciones, eventos de impacto, estela del arma).
- Cambiados: `js/arenas-arte.js` (nuevo `NW_ARENA_ART.look(av)`: la prenda en capas de `NWART3.shirt`, el ala izquierda —comprada vía `NW_WINGS.sides` o común del dibujo— y el accesorio de frente; códigos de ala de 2 letras con `WGC`), `js/arenas-entrada.js` (puente `look`, `VER='g20'`), `arenas/torneo.js` (bloque «ARTE NUEVO»: `rigPrep`, `rigEvento`, `rigCue`, `rigImpacto`, `rigPos`, `rigStep`, `rigDibuja`), `arenas/index.html` (carga los 3 archivos, `?v=g20`), `index.html` (`arenas-entrada.js?v=g20`).
### Cómo funciona
- La luchadora: 18 huesos, ~20 piezas, 7 caras (neutra, fiera, grito, dolor, feliz, ko, triste). Cabeza + cara + accesorio se juntan en una imagen por cara. Tamaño: `RS = min(H·0,29, W·0,40) / 290` px por unidad.
- Look real: la prenda de la app se dibuja en el torso (fondo estirado, estampado en el pecho sin deformar); el ala real engancha en la espalda y aletea; el accesorio va en la cabeza (los anteojos `glass/sun` quedan fuera: en tres cuartos no coinciden con los ojos); la luz de la panza toma el color medido de la app (`colores(e).luz`). Pantalón y botas: iguales para todas por ahora.
- Eventos → animaciones: golpe/contraataque = correr + corte (o remate cada 3) + salto de vuelta; sin arma = puñetazo; aletazo = batido de alas; hechizo y segundo aire = canalizar y soltar; saca = salto; quema y se le cae el arma = recibir; esquiva = esquivar; KO y victoria al final. El daño, el orden y el azar salen de `simular`, igual que antes.
- Armas: la Espina es nueva; las otras 8 usan su dibujo de antes agarrado por la mano (`dibujaArma`) hasta la entrega 3. Compañeros: la Mantis es nueva; los otros 7 siguen con `bicho()` hasta la entrega 4.
- Volver al dibujo de antes: `localStorage['nwp:arte'] = 'viejo'` (o `?arte=viejo` en la dirección de `arenas/index.html`). Si falta el look de una luciérnaga, esa se dibuja como antes.
### Error viejo encontrado (NO arreglado: cambia el combate)
- En `simular` (torneo.js, `armar`), los compañeros se suman con `for (j < (m.n || 1))`, pero en `MASC` el campo `n` es el **nombre** («Mantis», «Zumbi»), salvo las hormigas (que lo pisan con `n: 3`). Resultado: **en la Copa nunca pelean los compañeros, salvo las hormigas.** Arreglo de una línea: `j < (typeof m.n === 'number' ? m.n : 1)`. Cambia el equilibrio de la Copa: espera el OK de Pablo.
### Probado (Firebase SIMULADO, Chrome; scripts en `herramientas_pruebas/arte_g20/`)
- `copa2.py` celu y PC: pelea completa con el look por defecto, con alas de Fénix + Suéter lunita, con corona y buzo, contra Titila y Escarchita; armas viejas en la mano; final. Mantis peleando solo en una copia de prueba con el arreglo del error de arriba (`site_test`).
- Regresión: `tour_e3.py` celu y PC, `e3_test.py` celu y PC, `torneo_g20.py` (copia de `etapaG2/torneo.py` con el bono visto) celu y PC, `copafile.py` (Copa por `file://`), interruptor `nwp:arte=viejo`. Sin errores de JS.
- Cuadros por segundo en la pelea (CPU 4× más lenta, sin placa de video): dibujo viejo 32–39, arte nuevo 24–26 (era 20–23 antes de juntar la cabeza). **Medir en el iPhone**: allí el lienzo usa la placa de video.
### No probado / pendiente
- iPhone real (fluidez y Safari pasando los SVG a imagen), Firebase real con rivales de la liga con alas compradas.
- `g2flow.py` y `g2file.py` viejos se traban con el cartel del bono (desde la etapa 3): usar las copias con el bono visto.
- Siguiente: entrega 3 (las 9 armas con su animación), 4 (8 compañeros), 5 (Duelo de costado y El Canto), 6 (escenarios por capas), 7 (ropa propia de luchadora en legendarias y míticas), 8 (pulido e iPhone).

## 40. Arenas · arte nuevo, entrega 3: las 9 armas ilustradas con su ataque + compañeros en la Copa (10/12/2026, noche) · versión `g22`
**Firestore: sin cambios.** Zip único `mi-luciernaga-g22-cambios.zip` (reemplaza al `g21`, que no hay que subir).
- **Arreglo autorizado por Pablo (10/12, 20:50):** en `simular` (`armar`), los compañeros ahora se suman con `j < (typeof m.n === 'number' ? m.n : 1)`. Antes `n` (el nombre) cortaba el bucle y solo peleaban las hormigas. Ahora pelean todos los compañeros que tenga cada luciérnaga (también los de las rivales). Probado con Libélula + Mantis.
### Archivos (7)
- `arenas/arte/piezas.js`: las 8 armas que faltaban (`pRamita`, `pPluma`, `pPetalo`, `pGota` —con versión sin gota—, `pPiedra`, `pAguijon`, `pBellota`, `pPinza`) + `ARMAS_PZ`, `ARMA_TIP` (punta y base para la estela) y `ARMA_ICO` (inclinación del ícono). Empuñadura en (0,0), hoja o cabeza hacia arriba. Materiales según rareza (bronce desde Rara; segunda capa y gema en la Pinza, Épica).
- `arenas/arte/clips.js`: ataques nuevos `stab` (estocada), `heavy` (golpe pesado), `staff` (giro de bastón), `claw` (tenaza), `throw` (lanzamiento, eventos `soltar` y `recarga`), `bash` (embestida con escudo).
- `arenas/arte/rig.js`: cada luchadora lleva las 9 armas como piezas del hueso `weapon` y dibuja solo la que tiene (`ch.arma`); la gota sin gota después de tirarla (`ch.sinGota`); la estela usa la punta de cada arma; la mezcla de ángulos va por el camino corto (el giro del bastón no vuelve para atrás).
- `arenas/torneo.js`: `ARMA_CLIP` (espina corte/remate · ramita bastón · pluma y aguijón estocada · bellota y piedrita golpe pesado · pinza tenaza · gota lanzamiento · pétalo embestida); el ataque arranca en el momento justo para que su impacto coincida con el de la pelea (`impactoDe`); la Gota no corre: tira desde su lugar y la gota vuela (`tiraGota`); efectos por arma (`golpeFx`: pétalos, plumas, hojas, chispas doradas, polvo y astillas, estrellitas de mareo con la piedrita, chispas azules, salpicadura); íconos nuevos en vitrinas, colección y premios (`miniArma`, a 48 px la versión sin detalles finos) y el arma que se cae con su dibujo nuevo.
- `arenas/index.html`, `js/arenas-entrada.js`, `index.html`: versión `g22`.
### Probado (Firebase SIMULADO)
- Hoja de armas (en la mano, ícono 110/48 y silueta) y hoja de ataques congelados en anticipación/impacto/seguimiento (`herramientas_pruebas/arte_g21/accion.html`, `armas.html`).
- Copa con la Gota (tira de lejos, salpica) contra el Pétalo; `torneo_g20.py` celu y PC, `tour_e3.py` celu y PC, `copafile.py` (`file://`). Sin errores de JS. Íconos nuevos en la colección y la portada de la Copa.
### No probado / pendiente
- iPhone real (fluidez con las armas nuevas y sus efectos). Firebase real.
- Siguiente: entrega 4 (los otros 7 compañeros con esqueleto, incluida la Libélula).

## 41. Luciérnaga nueva (pintada, en piezas) en toda la app (13/12/2026) · versión `l1` · Arenas `g23`
Arte de Pablo hecho con ChatGPT (hojas en `herramientas_pruebas_7/arte_l1/hojas/`). Pruebas publicadas: «Prueba · luciérnaga nueva» https://claude.ai/artifact/6hqJXVmoM2KG9wDJPehwMk (con trajes y 27 accesorios). Propuesta de hechizos (aprobada «sí a todo»): https://claude.ai/artifact/3XJh3hxg7kZ6W9h2Wa6ais — **la entrega H1 (caja del día, Grimorio sin compra, Copa al azar, Tienda nueva) sigue pendiente**; los gestos de batalla (H2/H3) esperan el arte de costado.
**Firestore: sin cambios.**
### Archivos
- Nuevos: `js/luciernaga2.js` (`window.NW_FF2`, en el `<head>` después de `js/luces.js`), `css/luciernaga2.css`, `img/ff/` (65 WebP: cuerpo, cuello, cabeza, 6 caras, 11 luces, 4 alas, 27 accesorios, 13 poses, `carga.webp`).
- Cambiados: `js/portal.js` (figura sin alas base; alas premium esperan `NW_FF2.alas()`), `js/arenas-arte.js` (alas aparte), `index.html` (2 líneas en el `<head>`; `portal.js?v=l1`; la luciérnaga de la pantalla de carga es `img/ff/carga.webp`; `carga.js?v=c2`, `arenas-entrada.js?v=g23`), `js/carga.js` (la foto guardada mete las piezas adentro del SVG; sin piezas no guarda), `js/arenas-entrada.js` (`VER='g23'`; puente `arte` con piezas incrustadas y sin alas aparte; puente nuevo `espalda`), `arenas/index.html` (`?v=g23`; usa la vista de espaldas nueva), `arenas/torneo.js` (con `NW_FF2` la Copa no usa el esqueleto viejo: pelean las luciérnagas nuevas de frente).
- Interruptor: `localStorage['nw:ff']='viejo'` o `?ff=viejo` = luciérnaga de antes.
### Cómo funciona
- `NW_firefly` queda fijado (getter) a la función nueva: los envoltorios de antes (ropa, luces, alas por nivel) se ignoran. `NW_ROPA` y `NW_fireflyMood` también.
- **Llamadas directas** a `NW_firefly` (consejos, juegos, materias, logo, pantalla vacía) = **poses** de Chispa según el ánimo (`POSE`: happy→señalar, joy→festejo, wink→enseñar, loved→estrella, proud→alegría, determined→magia, thinking/surprised/sad→pensar, frustrated→poción, serene→flores, tired→dormir, sin ánimo→volar). Con `{yo:1}` se dibuja la figura.
- **Avatares** (`NW_V68.fig` → disco de perfil, Mi luciérnaga, amigos, ranking, tienda, armario) = **figura** armada: alas (4, aletean en avatares ≥72 px), cuello, cuerpo, panza con la luz puesta (11 colores pre-teñidos), cabeza recortada redonda (sin la «pera»), cara según el ánimo (con parpadeo) y accesorio. Encuadre «retrato» en discos (`CAJA.retrato`).
- El accesorio llega con su id recién en `NW_RARFIG(fig, item)`: ahí se vuelve a armar la figura con él (los sombreros esconden las antenas). Mapa id viejo → dibujo nuevo en `D.acc` (26 de 35; faltan: gorro de aprendiz, gorro de lana, moño, gorra, lentes, margarita, gorro de cumpleaños, gafas de sol, safari).
- **Ropa y alas viejas**: quedan guardadas, no se dibujan (CSS `html.ff2-on .nwwg{display:none}`). Lo Premium del perfil (capas, auras) sigue igual.
- Arenas: portada, rivales y Copa con la figura nueva (SVG con piezas incrustadas como data: → `NW_FF2.ready()/embedDeep`); Duelo y El Canto con `NW_FF2.espalda()` (alas por delante, casco, luz y accesorio).
- Pantalla de carga: la foto vieja se borra una vez (`nw:carga:ffv='l1'`).
### Datos (en unidades del cuerpo armado, ver `gen_ff.py`)
Cuerpo ×1.9 (310×779), cuello en (104.5, 282), cabeza en (2, −16), caras ancho 294 apoyadas en la punta (150, 362), panza ×0.85 en y 440, alas (raíz → `at`), accesorios `[x, y, ancho, alto, modo]` (`h` sombrero, `n` cuello). Piezas exportadas a 0,6 px por unidad.
### Alas (13/12, misma entrega)
- **Alas de la tienda puestas = sin alas base** (pedido de Pablo): CSS `.v77-av.has-wg .ff2 .ff2-w{display:none}`; portada de inicio con `figura({sinAlas:1})`; Arenas: el cuerpo va sin alas base y las alas compradas van aparte (aletean).
- **12 alas con dibujo nuevo** (hoja de Pablo, `arte_l1/hojas/alas12.png`) → `img/ff/ala_t_<id>.webp` (ala izquierda; la derecha es su espejo). Reemplazan el dibujo de: rocío, aurora, brisa, fénix, cristal, constelación, ocaso, espíritu, sol, dragón, vitral y luna (`TW` en `luciernaga2.js`: ancho, alto y raíz del ala; raíz en (50, 80) de la caja de 120 (hombros, en el encuadre «retrato» de los avatares), alto 104; en la portada de inicio (encuadre de cuerpo entero) la capa de alas premium sube 8 % (`.pt-pws .pw` en `portal.js`)). Palabras, eclipse y fragmento salen de la segunda hoja (30 alas, `arte_l1/hojas/alas30.png`, piezas limpias sin puntitos en `arte_l1/alas30/`): palabras = 15, eclipse = 19, fragmento = 23. **Las otras 27 de esa hoja esperan** para sumarse a la Tienda como alas nuevas (falta decidir nombres, rareza y precio; cada una necesita código en `WGC` para las Arenas).
- Cómo: `NW_WINGS` se engancha con un setter apenas se crea y a esas alas se les cambia `draw` por una `<image>` (sin `back`). Todo lo que usa `NW_WINGS` (avatares, tienda, armario, alas premium de la portada `NW_PWING`, Arenas) toma el dibujo nuevo y su aleteo de siempre (CSS `nwgflapL/R`, aleteo de las Arenas, portada).
- La portada (`NW_PWING`, imágenes armadas con Blob) necesita las alas adentro: `NW_FF2.alas()` las baja como data: (≈230 KB) antes de arrancar (`pwInit` en `js/portal.js`, `?v=l1`).
- Arenas: las alas base de la luciérnaga nueva ahora también salen aparte (`js/arenas-arte.js`, rama `NW_FF2`): aletean de frente (detrás del cuerpo) y de espaldas (por delante). `espalda()` ya no dibuja alas.
### Arenas de frente (13/12, `l1d`, Arenas `g24`)
- Pablo: «no tiene que verse de costado». En la Copa la luciérnaga nueva ya no se gira de tres cuartos (`giro: FF2 ? 0 : 1` en `torneo.js`). En el Duelo y El Canto la tuya también se ve de frente (`FF2N` en `arenas/index.html`: sin dibujo de espaldas, que se veía como un error).
- Versiones: `luciernaga2.js?v=l2`, `portal.js?v=l2`, `arenas-entrada.js?v=g24`, Arenas `g24`.
- **H1 (hechizos) empezado, NO entregado:** `work/h1/arenas-datos.js` (caja del día, tabla de cofres, sin compra, bits de hechizos). Falta: la pantalla de la caja, Grimorio sin compra, Tienda sin cofre, Copa con todos los hechizos (bits en `tz`), «ver otros 2 premios» y el límite de regalos.
### Probado (Firebase SIMULADO, Chrome)
Celu y PC: Aprender, Mi luciérnaga, Juegos, Amigos, Tienda, Armario, Arenas (portada, rivales, Duelo, El Canto, Copa). Sin luciérnagas viejas en pantalla, sin errores de JS. `tour_e3.py`, `d4flow.py`, `copa2.py` sin errores. `file://`: abre (portal) sin errores. CPU en reposo en Mi luciérnaga (4×): igual que g22 (≈6 ms/s).
### No probado / pendiente
- iPhone real (SVG con `<image>` y animaciones de alas en Safari), Firebase real (un amigo con la versión vieja te ve con la luciérnaga vieja hasta actualizar).
- **Portal de inicio** (primera visita): mezcla la pose nueva con sombreros y alas premium viejos y el carrusel muestra ropa vieja → rehacer con el arte nuevo.
- Imagen para compartir (`img/compartir.jpg`) e íconos de la app: siguen con la luciérnaga vieja.
- Arenas por `file://`: las piezas no se pueden incrustar (fetch de file://) → figuras en blanco en las Arenas.
- Alas en la Tienda (lista de compra) y en el Armario: no las miré una por una (usan el mismo `NW_WINGS`).
- Arte que espera: hoja 1 de accesorios comunes, ropa (las 9 camisetas/sudaderas y los trajes ya mandados: `arte_l1/hojas/`), 12 luces con diseño propio, poses de costado para la Copa (las 3 imágenes de batalla son otro diseño de personaje), armas y compañeros nuevos (decidir si reemplazan o se suman).

## 42. Peleas nuevas con el arte de ChatGPT · MAQUETA (13/12/2026, tarde)
Pablo: la Copa del Tocón es **de costado**; el Duelo 1v1, la rival **de frente** y la tuya **de espaldas**. Las armas y los compañeros nuevos **reemplazan** a los vectores (armas: ramita→garrote, aguijón→cuchillo, espina→lanza, pinza→maza, gota→cerbatana, pluma→bumerán, pétalo→escudo de hojas, bellota→bellota, piedra→hacha). Compañeros: por ahora solo **tortuga y rana**; los otros 6 (oruga, escorpión, salamandra, araña, abejorro, ratón) bloqueados hasta tener sus hojas.
- Maqueta (animada, con los dibujos reales y el fondo de la app): «Prueba · peleas nuevas» https://claude.ai/artifact/SvWWPhYByywQrqtdceccms — fuente `work/bat/maq/` (cuadros en `img/`, `sprites.json`).
- Hojas: `png/batalla/` (hoja1–3: frente, espaldas y perfil en piezas y poses; `perfil7.png`: perfil quieta/pasos/prepara/golpe/duele; `poses_frente.png`; `piezas_frente_armadura.png`; `armas.png` → `armas/*.png`), `png/mascotas/tr_alpha/` (tortuga y rana, 7 cuadros cada una; el fondo de damero era pintado: `limpiar.py`).
- Cómo se anima: cuadros enteros (no esqueleto) + movimiento (caminar, embestida, temblor, destello) + arma en la mano con su punto de agarre y ángulo por cuadro.
- Esperando: OK de Pablo a la maqueta; hojas de los otros 6 compañeros; decidir si en la pelea se ven las alas y el accesorio de la tienda o la armadura («traje de pelea»).
### B1 · programado (13/12, Arenas `g25`) — Pablo aprobó la maqueta («sí, continúa»)
- `img/pelea/` (47 WebP, tamaños en `PELEA.S` a 2×): `c_*` de costado (Copa), `f_*` de frente (rival del Duelo), `e_*` de espaldas (la tuya en Duelo y El Canto), `tort_*`, `rana_*`, `a_*` armas.
- `arenas/index.html`: `PELEA` (cargador + `pies()`, `centro()`, `arma()`, silueta blanca para el destello). Duelo: `luchador()` elige el cuadro (quieta/hechizo/duele/esquiva/festeja); El Canto: `e_quieta2`.
- `arenas/torneo.js`: `cuadroMain()` (pasos → prepara → golpe → vuelta; hechizo; duele; esquiva; cae; festeja) con el arma en la mano (`MANO`), `cuadroPet()`; `bicho()` dibuja tortuga/rana; íconos de armas nuevos (`mini`, `iconoArma`). Nombres nuevos de armas (ids iguales: ramita=Garrote, aguijón=Cuchillo de piedra, espina=Lanza, pinza=Maza de púas, gota=Cerbatana, pluma=Bumerán, pétalo=Escudo de hojas, piedra=Hacha de piedra) y compañeros (escarabajo=**Tortuga**, grillo=**Rana**).
- `js/torneo-datos.js`: `PET_OK` = solo tortuga y rana se pueden conseguir (y las usan las rivales armadas solas). Quien ya tenía otro compañero lo sigue usando con el dibujo viejo hasta que llegue su hoja.
- Sin cambios en Firestore. Probado (simulado, Chrome): Copa con tortuga, rana, garrote y lanza; Duelo; El Canto; colección de la Copa. Sin errores.

## 43. H1 · Hechizos nuevos: caja del día, cofres al azar, Grimorio colección, Copa al azar (13/12/2026, tarde) · Arenas `g26`
Propuesta aprobada («sí a todo»): lienzo «Mi Luciérnaga · Hechizos nuevos» (https://claude.ai/artifact/3XJh3hxg7kZ6W9h2Wa6ais), tableros 4 a 9. Se programó directo sobre esos tableros (Pablo, 13/12, 16:59). **Firestore: sin cambios** (la lista de hechizos viaja en el `tz` que ya se publica).
### Archivos
- Nuevo: `arenas/h1.css` (estilos de la caja, el Grimorio colección, el lugar cerrado de la mano y la ceremonia; se carga después de `tema.js`).
- Cambiados: `js/arenas-datos.js`, `js/torneo-datos.js`, `js/arenas-entrada.js` (`VER='g26'`, puente `caja` y `abrirCaja`), `js/hechizos-regalo.js` (`?v=h2`), `arenas/index.html`, `arenas/torneo.js`, `arenas/tienda.js` (`?v=g26`), `index.html` (versiones + `s.give(código, remitente)` en los dos lugares donde se abre un regalo).
### Qué cambió
- **Inicio:** Rayo del cielo, Burbuja, Abrazo de luz + Cometa (`INICIO`). Nadie pierde nada: quien ya tenía hechizos (también comprados) los conserva. La mano del Duelo puede tener 3: el cuarto lugar sale «cerrado · Pronto» (en Tu mano y en el Duelo) y se llena solo al ganar el próximo hechizo (`sanear()` después de cada hechizo nuevo).
- **Caja del día** (portada de Arenas › Hoy, arriba del cofre): gratis, una por día (fecha local). Tabla `TAB_CAJA`: atributo de la Copa 45 % · puntos de batalla 15–40 22 % · poción 12 % · dos atributos (brillo dorado) 7 % · hechizo 12 % · Definitivo 2 %. **Seguro:** la primera caja de la vida trae un hechizo (no Definitivo); después, si pasan 8 cajas sin hechizo, la novena trae uno (`SEGURO = 9`). Barra «Hechizo seguro en N cajas más» y desplegable «¿Qué puede traer?». Los hechizos se eligen entre los que faltan con peso por rareza (`PESO_Q`, el mismo de la Copa). Con los 50, trae puntos de batalla. Guardado en `st.caja = {d, n, sin, r}`.
- **Cofres** (3 victorias, misiones, mundos de El Canto): misma ceremonia, tabla `TAB_COFRE` 48 / 26 / 14 / 6 / hechizo 5 / Definitivo 1 (la de Pablo). Ya no traen hechizo seguro. El cartel dice «Cofre de la Arena».
- Los puntos de batalla de cajas y cofres van **fuera del tope** de 60 por día (como misiones y regalos). Los atributos se suman con `NW_TORNEO.sumar(k, n)` (si la Copa todavía no cargó, se escribe en `a1:nw:torneo`).
- **Grimorio = tu colección:** ya no se compra (`NW_ARENA.comprar` y `cofreComprar` devuelven `{no:'cerrado'}`). «N de 50 hechizos», línea Copa/Duelo, pestañas Todos · Ataque · Defensa · Cura · Definitivos (`catH`: defensa = burbuja, espejo, prisma, musgo, clones, sombra; cura = abrazo, farol, hada). Lo que falta es una **silueta** (`carta(id, {sil:1})`) con el nombre; al tocarla: dónde se consigue. Lo que tienes: «Ponerlo en mi mano».
- **Tu mano** (antes «Tu defensa / Tu build»): línea «En el Duelo eliges 4… En la Copa no se eligen». Abajo solo los hechizos que tienes.
- **Copa del Tocón:** los hechizos **salen solos, al azar entre todos los que tiene** (`simular` usa `o.hs`; si la rival no publicó su lista, usa su defensa de 4 como antes). Los Definitivos no salen en la Copa. El código público suma una quinta parte: `…|<bits>` (`NW_TORNEO.bits/deBits`, orden fijo `HB` de 50, 6 bits por letra → ≤ 9 letras; un `tz` completo queda en ~85 de 120). Las versiones viejas de la app ignoran esa parte.
- **«Ver otros 2 premios»** (◆ de batalla 30): al subir de nivel en la Copa, una vez por nivel (`st.pendR`). Botón debajo de los 2 premios y fila en la Tienda de la Arena (si hay premio pendiente, cobra y abre la Copa con las opciones nuevas). Las nuevas no repiten las anteriores.
- **Tienda de la Arena:** 3 peleas más · Ver otros 2 premios · Segunda oportunidad · Poción · Grimorio (enlace). Ya no vende cofres ni hechizos.
- **Hechizos para regalar (Tienda común):** límite anti-trampa del lado de quien recibe: suma al Grimorio **1 hechizo de regalo por semana** y **de un mismo amigo, 1 cada 4 semanas**. Si llega otro, se convierte en la mitad del precio en puntos de batalla (como un repetido) con un aviso que explica por qué. Registro en `a1:nw:hreg` (viaja con la partida). Regalos sin remitente (Caja de la suerte, Gratis hoy) no cuentan.
- Equipo para lucirte (casco, peto, baile): **no entra en H1**, espera el arte de pelea.
### Probado (Firebase SIMULADO, Chrome; `herramientas_pruebas_8/h1/`)
- `h1_test.py SITIO SALIDA PUERTO cel|pc`: persona nueva (4 de inicio, primera caja con hechizo seguro, «Hoy te tocó», no abre dos veces, Grimorio 5/50 con 45 siluetas, pestaña Defensa, detalle de uno que falta, Tu mano llena, Tienda sin cofre, compra cerrada, línea de la Copa); veterana (seguro «en 3 cajas más», cofre, caja con puntos, `tz` con bits que se leen bien, «Ver otros 2 premios» −30 y no se repite, 13 hechizos distintos usados en 40 peleas simuladas, Tienda); regalos (Ana y Leo en la misma semana: el primero al Grimorio, el segundo +60 puntos con aviso). Sin errores de JS en celu ni PC.
- `h1_file.py SITIO SALIDA`: por `file://`, caja, Grimorio y pelea de la Copa usando los hechizos propios.
- Simulación en Node (`h1/stats.js`): seguro nunca pasa de 8 cajas sin hechizo; solo con la caja, los 50 se completan en ~239 días (promedio de 200 corridas).
- Regresión: `tour_e3.py`, `torneo_g20.py`, `copafile.py`, `e3_test.py` (la compra en el Grimorio ahora falla a propósito), `d4flow.py`: sin errores.
- CPU en reposo, portada de Arenas (celu, CPU 4×, sin placa de video, promedio de 3): 782 → 807 ms/s (lo pesa el lienzo de la luciérnaga de arriba, como antes; la caja se mueve solo con `transform`).
### Arreglo de textos (13/12, 17:55) · Arenas `g27`
- «Cómo se juega» de la Copa decía «Los 4 de tu defensa… en la tienda»: ahora «Salen solos, al azar entre todos los que tiene». Tres avisos decían «cofre de hechizos»: ahora «cofre de la Arena». Cambian `arenas/index.html`, `arenas/torneo.js` (`?v=g27`), `js/arenas-entrada.js` (`VER='g27'`) e `index.html`.
- Publicación: el primer intento de H1 falló en GitHub con «Deployment failed, try again later» (error de GitHub Pages, no de los archivos); al volver a subir, anduvo.
### No probado / pendiente
- iPhone real y Firebase real entre dos cuentas (que la rival use tus hechizos en la Copa; el límite de regalos con remitentes reales).
- El límite de regalos se controla en el teléfono de quien recibe: quien regala no sabe si a su amigo ya le llegó uno esta semana (el texto de la Tienda lo explica).
- H2 (los 10 gestos en la Copa) y H3 (efectos propios de los 50) esperan el arte de pelea; «Ver cómo se lanza» del tablero 5 llega con ellos.

## 44. Copa: gestos de hechizo y armas bien agarradas (13/12/2026, noche) · Arenas `g28`
Hoja de Pablo con 6 poses de costado (ChatGPT), ya con fondo transparente → `img/pelea/c_hcarga`, `c_hlanza`, `c_hinvoca`, `c_hsuelo`, `c_hdefensa`, `c_hcura` (.webp, escala 0,61 de la hoja, centradas en los pies). Herramientas: `herramientas_h1/pelea/` (`calib.py`: hoja de calibración de armas por cuadro).
- **Gestos (primera parte de H2, solo la Copa):** cada hechizo arranca con «carga» (agachada juntando luz) y sigue con el gesto de su familia (`GESTO` en `arenas/torneo.js`): defensa (burbuja, espejo, prisma, musgo, clones, sombra; sin carga, es instantánea) · cura (abrazo, farol, hada; también el talento Segundo aire) · invocar al cielo (rayo, trueno, relámpago, estrellas, meteoros, granizo, brasas, pétalos, enjambre, arcoíris) · golpe al suelo (hongo, raíces, zarza, semilla, ortigas) · lanzar al frente (el resto). Mientras lanza, el arma no se ve (manos ocupadas). Los efectos siguen siendo los de antes (H3).
- **Arreglo «salta para atrás»:** `c_hechizo`, `c_esquiva` y `c_festeja` estaban dibujados mirando a la izquierda; ahora se espejan solos (`INV` en `PELEA`). El aletazo sigue usando `c_hechizo`.
- **Armas:** se agarran un poco más arriba del final del mango (`GRIP`), un 10 % más chicas (`ARMA_ESC = .72`), con el **puño dibujado encima del mango** (un círculo del mismo cuadro alrededor de la mano, `PUNO`), y con la mano bien ubicada en cada cuadro (`MANO`); ahora también se ven al recibir un golpe, al esquivar, al festejar (arma en alto) y en el aletazo. El escudo y la bellota no llevan puño encima.
- Probado (Firebase simulado): `gestos.py SITIO SALIDA PUERTO cel|pc arma` (capturas de carga, cura, suelo, invocar, defensa, corrida y golpe), `torneo_g20.py`, `tour_e3.py`. Sin errores.
- Para el Duelo (rival de frente, tú de espaldas) hacen falta las mismas 6 poses de frente y de espaldas.

## 45. H3 · efectos de los hechizos en la Copa + armas en el puño (13/12/2026, noche) · Arenas `g29`
Pedido de Pablo: efectos «lindos, aesthetic, premium», que se sienta una batalla de verdad. Decisión de Pablo: **en la pelea se ven las alas sí o sí** (lo demás se verá después; hoy los cuadros pintados traen sus alas base, para las alas de la tienda hacen falta cuadros sin alas).
### Archivos
- Nuevo: `arenas/efectos.js` (`FXH`, motor de efectos; se carga antes de `torneo.js`).
- Cambiados: `arenas/torneo.js` (enganches con `FX3`, `fxInfo`, `MANO` medido), `arenas/index.html` (carga `efectos.js?v=g29`, `PUNO = .07`), `js/arenas-entrada.js` (`VER='g29'`), `index.html`.
### Cómo funciona
- Cada hechizo dura 1,75 s (antes 1,15): **carga** 0–28 % (círculo mágico con runas que gira bajo los pies y luz que se junta en espiral en las manos), **acción** 28–60 % (viaje, invocación o erupción) e **impacto** al 60 % (destello, onda en el piso, chispas, humo o astillas según el hechizo, temblor y 0,05–0,11 s de cámara lenta: `R.stop`). El Segundo aire usa la cura (1,4 s).
- Familias (`FAM`): bola de fuego con cola de llamas · ráfaga de cristales de hielo · ola en capas con cresta y espuma · torbellino con hojas · rayo/trueno/relámpago (nubes de tormenta y rayo con ramas, pantalla blanca) · lluvias (meteoros con cola, estrellas fugaces, granizo, pétalos) · suelo (grieta que corre por el piso y erupción: hongo gigante que rebota, raíces o zarza con espinas, brote) · escudos (burbuja iridiscente, placas de espejo/prisma, cúpula de musgo, clones) · cura (columna de luz, corazones/estrellas que suben, anillo) · avispas, confeti, notas, telaraña, sol, nube, arcoíris, lanza de cristal y orbe con cola para el resto.
- Todo con luces pre-dibujadas y mezcla aditiva (sin filtros por cuadro), máx. 520 partículas.
- Si `efectos.js` no está, la Copa vuelve a los efectos de antes.
### Armas
- Posición del puño medida píxel por píxel en cada cuadro (`MANO`); en reposo la lleva con la mano de adelante, a un costado; al caminar, hacia adelante; al recibir un golpe, hacia abajo (antes el hacha le tapaba la cara). Puño dibujado encima del mango (`PUNO = .07`). Hoja de prueba: `herramientas_h1/pelea/calib.py` (+ `mano.json`).
### Probado (Firebase simulado, Chrome celu)
- `fx_test.py SITIO SALIDA PUERTO cel|pc lista`: 18 hechizos en 3 momentos (carga, viaje, impacto): fuego, hielo, ola, viento, hongo, raíces, zarza, meteoros, estrellas, burbuja, abrazo, espejo, avispas, confeti, rayo, siesta, cristal. Sin errores. `torneo_g20.py` sin errores.
### No probado / pendiente
- Fluidez en iPhone (el entorno de prueba no tiene placa de video).
- El **Duelo** sigue con sus efectos de antes: falta llevar este motor al Duelo (y las poses de frente y espaldas).

## 46. Motor de efectos único (VFX) con el arte de ChatGPT + choques en el aire en el Duelo (13/12/2026, noche) · Arenas `g30`
Propuesta aprobada (doc «Mi Luciérnaga · Auditoría y propuesta de efectos de hechizos (VFX)», https://claude.ai/artifact/VTzDTt1ETAFW657ygHrxRb): **motor único** para Duelo y Copa y **choques encendidos** (Pablo, 13/12: «que choquen y se hagan daño ambos»). Maqueta: «Mi Luciérnaga · prueba de efectos» https://claude.ai/artifact/RW4wLBuz1c9jDXUaSYmZdM. **Firestore: sin cambios.**
### Archivos
- Nuevos: `arenas/vfx/motor.js` (`VFX`: carga, salida, proyectil, impacto, lluvia, rayo, haz, suelo, burbuja, cura, choque, partículas, luces), `arenas/vfx/recetas.js` (`VFXR`: qué dibuja cada hechizo), `arenas/vfx/copa.js` (puente sobre `FXH` para la Copa), `img/vfx/` (31 WebP del lote 1 de ChatGPT, ya cortados, centrados y limpios: bola de fuego y su animación, explosión 4×4, círculo mágico, burbuja, llama, destello, ráfaga, 4 humos, 9 hojas y pétalos, sellos de naturaleza y estelar, grieta, cráter, 4 tiras de estela, impactos de luz y eléctrico).
- Cambiados: `arenas/index.html` (carga los 3 archivos; enganches en el Duelo), `js/arenas-entrada.js` (`VER='g30'`), `index.html` (`arenas-entrada.js?v=g30`).
### Cómo se engancha (sin cambiar daño, marcas ni tiempos)
- En el Duelo todo `S.fx.push` pasa por `fxp()`. `CTX` marca el hechizo que se está lanzando; `en()` guarda ese contexto en sus callbacks. Si el hechizo tiene receta, sus dibujos viejos (`gust`, `stream`, `dot`, `bolt`, `star`, `rune`, `impact`, `ring`…) y sus `P.burst` no se agregan; los números de daño y los carteles sí.
- `lanzar()` corre el lanzamiento de siempre (`lanzar0`), junta los tiempos de daño que agenda (`hits`) y le pide a la receta que llegue justo ahí. La barra de preparación = carga del motor (círculo mágico teñido y luz que se junta en la mano). El motor avanza dentro de `step()` (con la cámara lenta y las pausas de la pelea) y dibuja en dos capas: `piso` (antes de las luchadoras) y `frente` (después de las partículas).
- Con receta: Fuego, Viento, Vendaval, Tornado, Semilla, Ortigas, Zarza, Enjambre, Girasol, Brasas, Meteoros, Estrellas, Pétalos, Rayo, Chispa, Relámpago, Trueno, Raíces, Burbuja, Abrazo, Farol, Polvo de hada, Gota de rocío, Segundo aire (Copa) y el Definitivo Cometa; aletazo de viento y de fuego. **El resto sigue con los efectos de antes** hasta que lleguen sus dibujos (hielo, ola, cristal, hongo, avispas, sapo, risa, Luna, Fénix, Dragón…).
- Si la rival esquiva, el proyectil no estalla (pasa). Interruptor de emergencia: sacar las 4 líneas `vfx/` de `arenas/index.html` deja todo como `g29`.
### Choques en el aire (Duelo) · regla nueva aprobada
- Pueden chocar los que viajan: Fuego, Viento, Vendaval, Tornado, Semilla, Ortigas, Zarza, Enjambre. Si dos (uno de cada lado) están en el aire a la vez: 50 % de choque; como máximo 1 cada 5 s y 2 seguidos sin un impacto de hechizo en el medio. Los Definitivos no chocan.
- Peso = rareza + 2 por ventaja (agua > fuego > naturaleza > rayo > agua; viento > magia; el fuego +2 contra viento). Resultados (tabla del doc): diferencia 0–1 → Kaboom 50 % · se cruzan 25 % · se anulan 25 %; 2–3 → Kaboom 25 % · parcial 50 % · rebote 15 % · anulan 10 %; 4+ → Kaboom 10 % · parcial 70 % · rebote 20 %.
- Kaboom: cada una recibe el 40 % del hechizo que iba hacia ella (mín. 3). Anulan: sin daño, +5 % de Definitivo a las dos. Parcial: el fuerte llega con daño × (1 − débil/fuerte), mín. 30 %, marca solo si ≥ 50 %; la onda le hace 3 a quien lanzó el débil. Rebote: el débil vuelve con la mitad y su marca. El tiempo del encuentro sale de los tiempos de los dos vuelos (fórmula en el doc), no de los píxeles.
- Código: `VUELOS`, `registrarVuelo`, `resolverChoque`, `cancelar` (saca los eventos de daño agendados), `azarChq` (las pruebas lo fijan con `window.__nwChq`). Ganchos de prueba: `Duelo._lanzar`, `_prep`, `_aletazo`.
- Detalle conocido: el combo («¡Llamarada!») se anuncia al lanzar; si después ese hechizo se anula en un choque, el cartel ya salió.
### Copa
- `vfx/copa.js` envuelve `FXH.nuevo/paso/fondo/frente/impacto/fin`: si el hechizo tiene receta, carga 0–0,49 s, sale a los 0,49 s y llega a los 1,05 s (= 60 % de 1,75 s, como antes); si no, `FXH` como siempre. `torneo.js` no cambió. **Los choques todavía no están en la Copa** (necesitan un evento nuevo en `simular`).
### Probado (Chrome; sin Firebase: Arenas abiertas solas con `window.NW_FF2` y datos de práctica)
- `duel_test.py SITIO SALIDA PUERTO cel|pc`: fuego, rayo, viento, estrellas, burbuja contra fuego, semilla, Cometa, aletazos y los 5 choques forzados (Kaboom −5/−5, anulan 0/0, se cruzan, parcial, rebote). Sin errores de JS.
- `auto_test.py PUERTO cel|pc`: 3 duelos automáticos completos a ×2 con manos mezcladas (con y sin receta); terminan, hay choques naturales, sin errores.
- `test/arenas/copa.html` + `copa_test.py`: puente de la Copa de costado (fuego, viento, rayo, meteoros, raíces, abrazo, burbuja y confeti con `FXH` viejo). Sin errores.
### No probado / pendiente
- iPhone real (fluidez con las piezas nuevas), la Copa dentro de la app real (solo en el banco de prueba), Firebase real, `file://`.
- Faltan dibujos para el resto de los hechizos (lotes 2–4), las 6 poses de hechizo de frente y espaldas, la pose de Definitivo y los cuadros sin alas (alas que se encienden y alas de la tienda).


## 47. Los 50 hechizos con el motor nuevo + aletazos de 4 elementos + choques en la Copa (13/12/2026, 23:30) · Arenas `g31`/`g32`

**g31 (arreglo):** la Burbuja del Duelo quedaba 1,7 s y después volvía el hexágono viejo. Ahora `VFX.burbuja(lado, 0)` queda puesta hasta `cerrar()`; `dano()` la cierra cuando el escudo llega a 0; el hexágono (`f.sh > 0`) solo se dibuja si no hay `f.vBur`.

**g32:**
- `arenas/vfx/motor.js`: piezas recoloreadas con `'nombre@#color'` (blend `color`, mantiene luces y sombras del arte de ChatGPT). Looks nuevos: hielo, hieloChico, agua, rayito, cristal, nube, eco, tela, chispa, dragon. Impactos `hielo` y `agua`; lluvia `hielo`; `haz` con tira, corrimiento y alfa (arcoíris). Piezas nuevas por código: `texto`, `nube`, `hongo`, `notas`, `tela`, `luna`, `fenix`, `drenar`, `confeti`, `espejo`, `clones`, `aurora`, `escarcha`. `burbuja(lado, dur, color)`.
- `arenas/vfx/recetas.js`: receta para los 50 hechizos (antes 24). `ESCUDO` (burbuja, musgo, prisma, arbol quedan puestas como burbuja de color), `PROPIO` (los que se tira a sí misma), `tiemposCopa(id)`, `aletazoTiene(el)` (viento, fuego, rayo, hielo). Pueden chocar en el aire también: hielo, cristal, polen, campana, telaraña.
- `arenas/index.html` (Duelo): `fija: id in VFXR.ESCUDO`; aletazos de los 4 elementos; `DMG`/`ELEM` con hielo 18, cristal 34, polen 6, campana 8, telaraña 6 (peso de los choques). **No cambia ninguna probabilidad ni daño de los hechizos**; solo se suman esos 5 a los que pueden chocar (los choques ya estaban aprobados en el Duelo).
- `arenas/vfx/copa.js`: todos los hechizos; `FXH.aletazo(e, inf)` para los aletazos; **choques de la Copa solo visuales**: si el hechizo viaja, no es esquivado y el blanco es la luciérnaga rival, 35 % (como mucho 1 cada 6 s) la rival tira una bola de luz que se rompe contra el hechizo («¡Choque!»); el hechizo sigue y pega igual (la Copa ya decidió el turno: no cambia daño ni probabilidades). Pruebas: `window.__nwChqCopa = [0]`.
- `arenas/torneo.js` (3 líneas, marcadas g32): `siguiente()` llama `FXH.aletazo` si existe (`R.aleV`), el dibujo viejo del aletazo se saltea si `R.aleV`, y `fxInfo` manda `bMain`.
- Versiones: `vfx/*.js?v=g32`, `torneo.js?v=g32`, `VER = 'g32'`. El index de la raíz no cambia.
- Probado: los 26 hechizos nuevos y los aletazos de rayo y hielo en el Duelo (celu), choque hielo-fuego, la tanda vieja de choques (mismos números), 3 peleas automáticas con hechizos nuevos sin errores; en la Copa (arnés aparte) 15 hechizos nuevos, los 4 aletazos y el choque. **No probado:** la Copa real dentro de la app con g32, iPhone, Firebase real.


## 48. Compañeros nuevos de la Copa · GUARDADO, sin programar (14/12/2026, 09:00)

Pablo mandó 9 hojas de ChatGPT (7 poses cada una, fondo ya transparente). Pidió **guardarlas y anotarlas** y seguir primero con lo pendiente; después se programan.
- Hoy en el juego real (con la luciérnaga nueva, `NW_FF2`) solo se pueden conseguir los compañeros con dibujo: `PET_OK = ['escarabajo', 'grillo']` en `js/torneo-datos.js` (tortuga y rana). Pablo dice que hoy tiene **solo la tortuga**. La hoja de la rana que mandó es el mismo dibujo que ya está (`img/pelea/rana_*`): no hace falta.
- Lo guardado está en `mascotas_nuevas.zip` (entrega del 14/12): `poses/` (49 webp ya recortados y a escala: «quieta» = 170 px de alto, igual que tort/rana), `originales/` (las 9 hojas), `maqueta/` (Copa con los 6 en acción + fichas de colección; `index.html` con `motor.js`), capturas.
- Nombres de pose (igual que tort/rana): `quieta0, quieta1, paso0, paso1, prepara, ataca, duele` + extras `defiende`, `festeja`, `esquiva`. Mapa de cuadros usado: ratón 0,6,0,6,2,3,1 (+defiende 1, festeja 5) · abeja 0,1,1,2,3,4,5 (+festeja 6) · araña 0,1,2,1,3,4,6 (+defiende 5) · lagarto = hoja B (la de cola con hojas) 0,1,2,3,2,3,6 (+esquiva 4, festeja 5) · escorpión = hoja A 0,1,2,0,3,4,5 (+festeja 6) · oruga 0,1,2,3,4,5,6. `raton_disco.webp` = escudo-bumerán recortado (tapa un poco la pata: pedir uno limpio a ChatGPT). Al ratón **le falta la pose «duele»** (se usa «defiende»).
- Propuesta de reglas (Pablo dijo «jugá vos con eso»; mostrar la maqueta y pedir OK antes de programar):

| id (nuevo) | nombre | rol | vida | daño | rapidez | habilidad | rareza |
|---|---|---|---|---|---|---|---|
| `abeja` (ya existe, código `ab`) | Zumbi | Rápida | 30 | 4 | 6 | mismos números; ahora pica de lejos (bolitas de luz) | 3 |
| `raton` | Bellotín | Defensor | 46 | 5 | 3,5 | 25 % de los golpes a tu luciérnaga los ataja él (0 daño); ataca con el escudo-bumerán | 4 |
| `arana` | Tejedora | Atrapa | 34 | 4 | 4 | 25 % deja a la rival atrapada (pierde el turno); si le pegan, a veces recibe la mitad | 5 |
| `lagarto` | Lagartija | Ráfaga | 26 | 3 | 6,5 | después de pegar, 50 % pega otra vez (máx. 3 seguidos); agilidad 11 | 4 |
| `escorpion` | Farolito | Pesado | 58 | 16 | 1,8 | 25 % además quema (cola-farol) | 6 |
| `oruga` | Orugui | Cura | 40 | 2 | 3,5 | si tu luciérnaga baja de 70 %, a veces cura 10 % de su vida; también cura compañeros | 4 |

- Para programar: `MASC` en `arenas/torneo.js` y en `js/torneo-datos.js` (códigos nuevos de 2 letras al final, Q de rareza, `PET_OK` + los nuevos), `PELEA.PET` + tamaños `S` en `arenas/index.html`, `simular()` (bloqueo, multi, quema, cura a compañeros), dibujos de ataque a distancia (abeja, ratón, araña) con el motor VFX. Sumar compañeros cambia un poco qué sale al subir de nivel y qué compañeros tienen las rivales armadas solas (es contenido nuevo; avisar). Revisar si las reglas de Firestore limitan el `tz` (≤ 120 letras: con 3 compañeros alcanza).


## 49. Balance de las peleas (Copa y Duelo) · 14/12/2026 · Arenas `g33`

Pedido de Pablo: batallas más dinámicas, poderes que peguen más («algunos no pegan nada»), muchas esquivas y bloqueos, críticos de hechizos, que se usen todos los hechizos sin spamear, y que no se sepa quién gana hasta el final. Aprobó cambiar las probabilidades en **los dos modos**.

**Copa (`arenas/torneo.js`, tabla `BAL` al lado de `efecto()`):** vida ×1,3; hechizo con probabilidad ,5 cada 2 turnos (antes ,32 cada 3); **mazo** (`sacar()`): salen sin repetir hasta usar todos; las curas no salen con la vida > 80 %; daño de hechizo = 6 + d × 1,15, los de solo estado (Risa, Siesta, Niebla…) hacen 10 y aplican su estado (antes 0 y **no aplicaban nada** por el `if (fx.d)`); `efecto()` lee `m2` (Niebla ciega); crítico de hechizo 14 % ×1,7; esquiva de hechizo 8 % + agilidad (máx. 30 %); esquiva de golpe 15 % + 2 % por punto de agilidad (7–50 %); **bloqueo** 11 % (+12 escudo, +6 garrote, +4 corteza) deja 30 % del daño (`e.bloq`); contraataque 14 % para todas (45 % con el talento); crítico de golpe 13 %; **último aliento** (< 35 % de vida, evento `aliento`): pega ×1,3 y esquiva +10 %; **empuje** ,8 en `herir()`: la que va perdiendo pega hasta ×1,35, la que va ganando hasta ×,75. Tope 220 pasos. Dibujo: «¡Bloquea!» + pose `c_hdefensa`, «¡Crítico!» en hechizos, «¡Último aliento!» + pose `c_hcarga`, textos en el registro.
Medido (3.000 peleas, `herramientas_g33/medir.js`): ganadora termina con 21 % de vida (antes 37 %); peleas cerradas 60 % (antes 33 %); la que perdió iba ganando en el último tercio 53 % (antes 28 %); hechizos por pelea 12 (antes 7), distintos 53 % (antes 28 %); esquivas 21 %, bloqueos 7 %; con un nivel más se gana el 57 % (antes 62 %); dura ~57 s (antes 43). Las peleas de la Copa no se recalculan después (semilla con la hora), así que no rompe nada guardado.

**Duelo (`arenas/index.html`, tabla `DBAL` antes de `dano()`):** evade sola 12 % golpes / 7 % hechizos («¡Evade!», no contra definitivos); bloqueo 10 % → 30 % del daño («¡Bloquea!»); hechizos ×1,3; crítico 12 % golpes / 18 % hechizos ×1,55; empuje ,95; último aliento < 30 %: ×1,25 y +8 % de evade; los hechizos de tipo `marca` ahora pegan 6; la IA elige al azar entre los listos prefiriendo el menos usado (`s.usos`) y usa defensas con < 75 % de vida; la rival esquiva hechizos 42 % (antes 30 %). Los carteles de tu luciérnaga bajaron (no tapan «… prepara»). Hooks de prueba `Duelo._step`, `Duelo._auto`.
Medido (80 peleas automáticas): ganadora con 23 % (antes 35 %), cerradas 57 % (antes 28 %), ~2,8 cambios de líder, por pelea ~11 evade, 6 bloqueos, 10 críticos. En automático tu luciérnaga gana ~80 % (ya era así: pega cada 1,05 s con cadena; la rival cada 1,5 s; no se tocó).


## 50. Lote 2 de ChatGPT en los dos modos + poses nuevas del Duelo + paneles · 14/12/2026 · Arenas `g34`

- **Objetos** (`img/vfx/o_*.webp`, 22, recortados de 3 hojas; la hoja B traía el cuadriculado pintado y se limpió por el contorno): hongo, meteorito, raíz, lanza (cristal), hielo, nube, gota, campana, telaraña, tornado, girasol, avispa, semilla, nota, luna, pluma, escudo (bellota, para el ratón), hoja_oro, fénix, dragón (cabeza) + dragon_cuerpo, árbol. `motor.js` los carga (`N`, `?v=g34`).
- **Motor:** proyectiles con objeto pintado (`derecho`, `voltea`, `rot0`, `nucleo: 0`, `cuerpo` = segmentos del dragón sobre la estela). Looks: meteoro, hieloO, lanzaO, gotaO, tornadoO, semillaO, avispaO, dragonO, fenixO. Pieza `objeto()` (aparece, se mueve y se va) y con ella `campana`, `girasol`, `arbol`, `raices`. Con dibujo pintado: hongo, luna, telaraña, nube del rayo, notas. Lluvia `meteoro`. Si una imagen no carga, vuelve al efecto anterior.
- **Recetas:** meteoros (meteoritos), tornado, semilla (con raíz), girasol (flor que gira + rayo), campana, hielo/granizo, lanza de cristal, ola (gota), avispitas, dragón, fénix (el ave vuela), árbol (crece detrás). Tornado y semilla pueden chocar en el aire.
- **Poses del Duelo** (`img/pelea/e2_*` tuya de espaldas, `f2_*` rival de frente, 14 cada una: quieta0/1, carga, lanza, invoca, golpe, escudo, cura, suelo, esquiva, duele, cae, festeja, def). Salen de las hojas «12 de frente», «15 mezcla», «34 de espaldas» y «definitivo». `PELEA.S` suma sus tamaños; `PELEA.listo2()`; `pose2(f)` elige: KO → cae, al tirar → gesto según el tipo de hechizo (`GESTO2`; definitivo → def), preparando → carga, golpe recibido → duele, esquiva, aletazo (`f.ale`) → golpe, festeja, si no quieta (aletea 2,6 por s). `f.an` guarda `id` y `ult`. Tamaño: tuya H×,21, rival H×,15. Si las poses nuevas no cargan, usa las de antes.
- **Paneles del Duelo:** más chicos y transparentes (`#sBat .plate`); tu panel bajó arriba de la poción (antes en la mitad de la pantalla, sobre tus alas).
- **Copa:** usa los mismos objetos (mismo motor). Las poses nuevas son de frente/espaldas: la Copa es de perfil, así que sigue con sus poses (`c_*`) hasta tener poses de perfil.
- Pendiente: poses de perfil para la Copa; las de espaldas de la hoja de 34 son chicas (~200 px): pedir algunas más grandes; pose «duele» del ratón; compañeros nuevos (sección 48).


## 51. Poses de perfil nuevas en la Copa · 14/12/2026 · Arenas `g35` (trae g33 + g34)

- Hoja «12 poses de perfil» de ChatGPT → `img/pelea/`: reemplazan `c_hcarga, c_hinvoca, c_hlanza, c_hsuelo, c_hdefensa, c_hcura` (los gestos de hechizo no llevan arma, así que no se rompe la mano) y suman `c_ale` (aletazo), `c_aliento` (último aliento), `c_hdef` (definitivo, para más adelante) y, **solo sin arma**, `c_esquiva2`, `c_duele2`, `c_fest2`. Tamaños en `PELEA.S` (×0,82 para igualar la cabeza con `c_quieta0`). `PELEA` `V = '?v=b4'`.
- `torneo.js`: `cuadroMain()` usa `sinArma` (`R.w[lado]` vacío) para las *2; aletazo → `c_prepara` → `c_ale`; `aliento` → `c_aliento`.
- Entrega acumulada: Pablo todavía no había subido g33/g34; los zips de g35 traen todo lo cambiado desde g32.


## 52. Compañeros nuevos en la Copa + atributos + poses de frente corregidas · 14/12/2026 · Arenas `g36`

- **Atributos** (como El Bruto): fuerza también sube los hechizos (+3 % por punto sobre 3, `BAL.hFu`); agilidad también bloquea (+1 % por punto de diferencia, entre −6 y +12 %, `BAL.bloqAg`). Textos al subir de nivel actualizados. Rapidez = más turnos (ya estaba), vida = más vida.
- **Compañeros** (`MASC` en `torneo.js` y `js/torneo-datos.js`; códigos nuevos al final: raton `rt`, arana `ar`, lagarto `lg`, escorpion `sc`, oruga `or`; `PET_OK` suma abeja + los 5): Zumbi (abeja, mismos números, ahora `lejos`), Bellotín (`escudo` ,22: ataja golpes a su luciérnaga → `e.ataja`, salta delante, pose `defiende`; dispara el escudo-bumerán), Tejedora (`atrapa` ,2 → quieta; `red` ,25 recibe la mitad; dispara red), Lagartija (`multi` ,42: hasta 3 golpes seguidos, eventos `pica` con `multi`, duran ,42 s), Farolito (16 de daño, `quema` ,25), Orugui (`cura: 2`: 10 % a su luciérnaga si < 70 %, o 25 % a un compañero herido). Dibujos en `img/pelea/{id}_{pose}.webp` (49), `PELEA.PET` y tamaños (quieta = 160). Los de lejos no corren: `FXH.mascota()` en `vfx/copa.js` dibuja el disparo (look `escudoO` nuevo en el motor).
- Medido (2.500 peleas por compañero, misma luciérnaga con y sin): con compañero se gana 64–71 % (tortuga 67, rana 68); el balance general sigue igual (ganadora con ~20 %, 60 % cerradas).
- **Duelo:** la rival usaba poses de la hoja de 12 que están giradas de costado: ahora usa poses de frente (carga, lanza, golpe, invoca, cura, escudo, suelo, festeja); tu «duele» ya no queda acostada; tu panel quedó anclado con CSS arriba de la poción (antes podía taparla). `PELEA` `V = '?v=b6'`.
- **Probado con la Copa real** dentro de `arenas/index.html` (con `api` simulada y `js/torneo-datos.js`): pelea completa con 3 compañeros por lado, sin errores (`herramientas_g36/copa_real.py`).


## 53. Choques con daño en la Copa + Definitivo contra Espejo y clones · 14/12/2026 · Arenas `g37`

Aprobado por Pablo (14/12, 11:16): choques «Normal», Definitivo que siempre se siente, las 5 habilidades especiales en orden (van en la próxima entrega) y los compañeros viejos **no se tocan** (Pablo está dibujándolos: Mari, Hormigas, Avispón, Libélula y Mantis; hojas en `herramientas_g37.zip`: hoja.png, mantis.png, mantis2.png).
**Firestore: sin cambios.**

### Archivos
- `arenas/torneo.js`: `BAL.chq .5, chqCd 1, chqGap 5, chqMax 2`; tablas `VIAJA` y `GANA_E` (las mismas del Duelo); en `simular()` el evento nuevo `choque` (`choque()`, `pesoC`, `dmgH`, `marcaC`, `esqH`); el registro, los cuadros (las dos lanzan), el impacto (números a las dos, esquivas, clones) y `DUR.choque = 1,75 s`.
- `arenas/vfx/copa.js`: `FXH.choque(e, inf)` dibuja las dos cargas, los dos hechizos, el encuentro en el medio (al 55 % del vuelo) y el resultado. Se sacó el choque «de mentira» de g32.
- `arenas/index.html` (Duelo, `dano()`): el Espejo ya no devuelve un Definitivo (frena el 30 %) y un clon frena la mitad (antes, todo). Versiones `?v=g37`.
- `js/arenas-entrada.js` (`VER = 'g37'`), `index.html` (`arenas-entrada.js?v=g37`).
- Se borró `head-snippet.html` de la raíz (sobrante, nadie lo usaba).

### Cómo funciona el choque en la Copa
- Cuando una luciérnaga tira un hechizo que viaja (Fuego, Viento, Vendaval, Tornado, Semilla, Ortigas, Zarza, Enjambre, Hielo, Cristal, Polen, Campana, Telaraña), si la rival tiene alguno que viaja y su próximo hechizo está casi listo, 50 % de que conteste. Máximo 2 por pelea, con 5 turnos entre uno y otro. Contestar le gasta su hechizo.
- Peso = rareza + 2 por ventaja (agua > fuego > naturaleza > rayo > agua; viento > magia; fuego +2 contra viento). Tabla del Duelo: diferencia 0–1 → Kaboom 50 · se cruzan 25 · se anulan 25; 2–3 → Kaboom 25 · parcial 50 · rebote 15 · anulan 10; 4+ → Kaboom 10 · parcial 70 · rebote 20.
- Kaboom: cada una recibe el 40 % del hechizo que iba hacia ella (mín. 3). Se cruzan: los dos pegan (cada una puede esquivar o tener un clon). Anulan: nada. Parcial: el fuerte llega con daño × (1 − débil/fuerte), mín. 30 %, +3 de la onda; marca solo si ≥ 50 %. Rebote: el fuerte pega entero y el débil vuelve con la mitad y su marca.
- Medido (3.000 peleas, `medir2.js`): 1,06 choques por pelea, en el 71 % de las peleas; peleas cerradas 58 → 61 %; la de más nivel gana 57 % (igual); duración 53 → 54 s; el resto igual.

### Probado (sin Firebase: Arenas abiertas solas con datos de práctica)
- `chq_test.py SITIO SALIDA PUERTO cel|pc`: Copa real con los 5 tipos de choque (busca semillas con cada tipo), capturas en carga, encuentro e impacto, registro. Sin errores de JS (el único 404 ya pasaba en g36 con este banco de prueba).
- `ult_test.py`: Cometa contra la rival sin nada / con Espejo / con 2 clones: daño 68–91 / 49–64 / 38–71, nunca vuelve a quien lo tiró.
- `duel_test.py` (choques del Duelo, mismos números) y `auto_test.py` (3 duelos automáticos completos): sin errores.

### No probado
- iPhone real, Firebase real, la Copa dentro de la app con sesión.
- Los rivales con la versión vieja ven sus peleas sin choques hasta actualizar (cada celu calcula su propia pelea: no rompe nada).


## 54. Compañeros con dibujo de Pablo + ayudas pasivas para todos · 14/12/2026 · Arenas `g38` (trae g37)

Pedido de Pablo (14/12, 11:24–11:33): no borrar a los compañeros viejos; él los dibujó (Mari, Hormigas, Avispón, Libélula, Mantis) y sumó un segundo mítico, el **Escarabajo dorado** («equivale al oso o al lobo de El Bruto»). Que todos den ayudas a su luciérnaga (menos daño, más defensa, otro hechizo, hacerle tirar el Definitivo…). Libertad creativa. **Firestore: sin cambios** (el dorado usa el código nuevo `do` dentro de `tz`).

### Archivos
- `img/pelea/{mari,hormiga,avispon,libelula,mantis,dorado}_<pose>.webp` (70): cortados de las hojas de Pablo con `cortar_hoja.py` y escalados con `poses_g38.py` (quieta0 = 170 px; hormiga 112 porque son tres; Mantis 215 y Dorado 205, más grandes por míticos). Poses: quieta0/1, paso0/1, prepara, ataca y, según la hoja, lanza, especial, escudo, cura, defiende, esquiva, duele, cae, festeja, despertar.
- `img/vfx/o_roca.webp` (piedra de la hormiga) y `o_aguaL.webp` (bola de agua de la libélula); `arenas/vfx/motor.js` los carga (looks `rocaO` y `aguaL`).
- `arenas/index.html`: `PELEA.S` con los 70 tamaños, `PELEA.PET` con los 6 nuevos, `PELEA.iconoPet(id)`; versión de imágenes `?v=b7`.
- `arenas/torneo.js`: `MASC` nuevo/actualizado, tabla `PAS` (ayudas), `simular()` (ver abajo), registro, impactos, cuadros de los compañeros (`cuadroPet` elige la pose propia si la hoja la trae), ícono del compañero con su dibujo (`mini`), la ayuda en la vitrina y la Colección. `hormigas` ahora usa `cant: 3` (antes `n: 3` pisaba el nombre).
- `arenas/vfx/copa.js`: disparos de Mari (fuego), Libélula (agua), piedras de las Hormigas y rayo dorado.
- `js/torneo-datos.js`: `dorado: 'do'` (al final), rareza 7, `RARAS` (no sale en las rivales armadas solas), `PET_OK` con los 14.
- Versiones `g38` (`VER`, `?v=g38`).

### Compañeros nuevos (todos se consiguen al subir de nivel, con su peso por rareza)
| id | nombre | rareza | qué hace | ayuda a su luciérnaga |
|---|---|---|---|---|
| `mariquita` | Mari | 4 | escupe fuego de lejos (15 % quema); 35 % pone escudo (7 + nivel/2) si la luciérnaga tiene menos de 6; con menos de 50 % de vida, 22 % cura 5 % | Caparazón de fuego: empieza la pelea con escudo del 8 % de la vida |
| `hormigas` | Hormigas (3) | 4 | 20 % tiran una piedra de lejos (×1,6, 15 % marea); 15 % pegan otra vez | Trabajo en equipo: golpes +6 % |
| `avispon` | Avispón | 6 | 35 % envenena: 4 turnos, sube hasta 5 por turno si sigue picando | Zumbido eléctrico: +6 % crítico |
| `libelula` | Libélula | 5 | agua de lejos; 35 % moja: el próximo golpe contra la mojada pega ×1,25 | Eco de agua: 18 % de tirar otro hechizo enseguida |
| `mantis` | Mantis | 7 | 20 % tajo en arco: además pega 60 % a todas las demás de la rival | Despertar: con menos de 45 % de vida, una vez, la luciérnaga tira su Definitivo (26 + 1,1 × nivel, con la fuerza); +4 % crítico |
| `dorado` | Escarabajo dorado | 7 | tanque (se pone delante); 30 % rayo dorado de lejos (×1,7) | Armadura dorada: −10 % de daño y, una vez, escudo del 20 % de la vida al bajar de 30 % |

Ayudas de los de antes: Tortuga −7 % daño · Rana +5 % esquiva · Zumbi +1 rapidez · Bellotín +5 % bloqueo · Tejedora −4 % esquiva de la rival · Lagartija +8 % contraataque · Farolito hechizos +10 % · Orugui curas +25 % y −3 % daño. Una ayuda vale mientras el compañero sigue en pie.
El Definitivo que usa el Despertar es el de la mano del Duelo (`YO.b[YO.def].u`; las rivales, su `u` de la liga; si no hay, Cometa).

### Medido (2.500 peleas por compañero, misma luciérnaga con y sin, `mascotas2.js`)
Sin compañero 50 % · comunes y raros 66–73 % (antes 64–71 %) · Hormigas 75 · Avispón 77 · Libélula 74 · Mantis 85 · Escarabajo dorado 85. Balance general (`medir2.js`): ganadora con 20 % de vida, 60 % de peleas cerradas, 55 % de vueltas en el último tercio, 58 s.

### Probado (sin Firebase: Arenas solas con datos de práctica)
- `pet_test.py SITIO SALIDA PUERTO cel|pc A,B,C D,E,F`: busca peleas con cada cosa (fuego de Mari, piedra, veneno, mojada, rayo dorado, tajo en arco, Despertar con Cometa, escudo dorado, eco de agua, veneno que pica) y saca capturas; registro correcto. Celu y PC sin errores nuevos.
- `vit_test.py`: vitrina de la Copa (siluetas con la forma de cada uno, los que tienes en color) y Colección › Compañeros con su ayuda.
- Regresión: `chq_test.py` (choques), `duel_test.py`. Sin errores (el 404 del banco de prueba ya estaba en g36).

### No probado / pendiente
- iPhone real, Firebase real, `file://`.
- La Mantis y el Dorado son más grandes: con 3 compañeros por lado puede quedar apretado en el celu chico.
- Falta de ChatGPT: poses de espaldas más grandes (Duelo) y «duele» del ratón. Siguiente: g39, las 5 habilidades especiales.


## 55. Copa reseteada, hechizos propios de la Copa, cofre de compañero y peleas más dinámicas · 14/12/2026 · Arenas `g39` (trae g37 y g38)

Pedido de Pablo (14/12, 11:58): resetear, que al llegar al nivel 2 todas abran un cofre con un compañero al azar, que los hechizos se usen varias veces en la pelea, mínimo 4 hechizos a nivel 5, atributos como relleno, más vida, hechizos que peguen más, peleas dinámicas y parejas («cuando crees que vas a ganar, pierdes»). Decidido con Pablo: **se resetea solo la Copa**; **la Copa tiene sus propios hechizos** (como las habilidades de El Bruto) y el Grimorio queda para el Duelo (cambia lo de H1). **Firestore: sin cambios.**

### Reseteo (una vez, en cada celu al abrir la Copa)
- `js/torneo-datos.js`: `V_COPA = 2`. Si el guardado de la Copa (`a1:nw:torneo`) tiene otra versión, vuelve a empezar: nivel 1, experiencia, atributos 3, armas, compañeros, talentos, hechizos de la Copa, copas, victorias e historial. Se conservan los contadores del día (peleas de hoy y cambios de rivales), para que nadie gane peleas extra ese día. Guarda `reset: 1` → cartel «¡La Copa del Tocón empieza de nuevo!» una vez (`resetVisto`).
- No se tocan: Grimorio, mano del Duelo, trofeos de la liga, puntos de batalla, diamantes, caja del día.

### Hechizos de la Copa (`st.hs`)
- Se empieza con 1 al azar entre `INICIO_COPA` (rayo, fuego, viento, semilla, chispa, hielo, confeti, pétalos). Los Definitivos no salen en la Copa (`NO_COPA`).
- Premios al subir: nivel 2 = **cofre de compañero** (uno solo, sale al azar con el peso de su rareza; no se puede cambiar con «Ver otros 2 premios»). Niveles 3, 4 y 5 = si tiene menos de (nivel − 1) hechizos, **los dos premios son hechizos** (así a nivel 5 tiene 4 como mínimo). Desde ahí, los hechizos están en la bolsa de premios con más peso que antes (×0,9 en vez de ×0,55).
- Los premios de hechizo van a `st.hs` (ya no al Grimorio). El código público `tz` publica estos hechizos. Rarezas en `QH` (o las del Grimorio si están cargadas).
- Rivales armados solos (`armar`): compañero desde el nivel 2 y 1 + (niveles 3, 4, 5) + 1 cada 3 niveles de hechizos (tope 14).
- Pantallas: portada de la Copa («Tus hechizos» = los de la Copa, sin Definitivos), Colección › Hechizos, «Cómo se juega», premio «(hechizo de la Copa)», cofre con animación («Abrir» → aparece el compañero → «¡A pelear juntos!»).

### Balance (`BAL` en `arenas/torneo.js`)
`vida 1,3 → 1,65` · `hProb ,5 → ,75` y `hCd 2 → 1` (hechizos más seguidos) · `hMult 1,15 → 1,45`, `hMin 6 → 8` · `empuje ,8 → 1,25` · último aliento desde 40 % (antes 35 %), ×1,5 y +14 % de esquiva · tope 260 pasos. Compañeros: vida × (1,65/1,3) y daño ×1,15; Despertar 34 + 1,4 × nivel; Mantis 56 de vida, 13 de daño, tajo 30 %. La vida que muestra la portada ahora es la misma de la pelea.
Medido (`medir3.js`, 2.000–3.000 peleas con hechizos como los de la Copa): cada luciérnaga tira ~6,9 hechizos por pelea y a nivel 3–6 **cada hechizo se repite ~2,6 veces** (antes 1,4); la que perdió iba ganando en el último tercio **65 %** (antes 55 %); 2,15 cambios de quién va ganando; ganadora con 23 % de vida; dura ~66 s; con un nivel más se gana el 57 %. Choques: 1,1 por pelea. Compañeros (`mascotas2.js`): comunes y raros 59–67 %, Mantis 72 %, Escarabajo dorado 77 % (sin compañero 50 %).

### Probado (sin Firebase: Arenas solas con datos de práctica)
- Node: guardado viejo (nivel 6, 2 compañeros, 30 victorias) → nivel 1, 1 hechizo, cartel; subiendo: nivel 2 cofre, niveles 3–5 dos hechizos, nivel 5 con 4 hechizos, nivel 6 en adelante premios mezclados; `codigo()` con los hechizos de la Copa.
- `cofre_test.py` celu y PC: cofre cerrado → abierto (Escarabajo dorado), cartel de reseteo, premios de hechizo en el nivel 3. `pet_test.py`, `chq_test.py`, `duel_test.py`: sin errores nuevos.

### No probado
- iPhone real, Firebase real: el reseteo pasa en cada celu la primera vez que abre la Copa con esta versión; un rival con la versión vieja sigue mostrando su nivel viejo hasta que actualice y abra la Copa.


## 56. Arreglos y combate como El Bruto · 14/12/2026 · `g39b`, `g39c`, `g40`, `g40b`
- **g39b:** 12 peleas con experiencia por día (`DIA_XP = 12`, volver a 6 cuando Pablo termine de probar), 12 luciérnagas de práctica más en la Copa (`bot:<nombre>`), 10 cambios de rivales por día (`DIA_CAMBIOS`).
- **g39c (`index.html`):** los regalos ya abiertos no vuelven a salir: `cerNew` respeta `r:true` de la nube (en iPhone la lista local `a1:v95:open` se perdía) y los trofeos se marcan leídos al abrirlos (`API.markRead`).
- **g40/g40b (`arenas/torneo.js`, `js/torneo-datos.js`):** se empieza con 3 hechizos de la Copa (y quien tenía menos se completa); cada hechizo hasta 2 veces por pelea (`hUsos`), con al menos 2 golpes de la luciérnaga entre hechizo y hechizo (`hGolpes`), nunca el mismo seguido; un hechizo nunca saca más del 40 % de la vida de una luciérnaga; 30 % van contra un compañero de la rival (`hMasc`) y pueden matarlo; lluvias (`AREA`) caen sobre todas; esquiva de hechizos 13 % base; Poción de rocío (1 por pelea, 22 %, con menos de 35 % de vida); compañeros pegan menos seguido y más fuerte (`sp × .62`, `dmg × 1.6`); nombre del poder grande en el centro, temblor y cámara lenta; nunca más el dibujo viejo de un compañero (`bicho` usa su pose quieta o nada).

## 57. Tocón más divertido · 14/12/2026 · `g41`
- **Ayudas del cielo** (evento `cielo`, hasta 3 por pelea, 70 % cerca de la que va perdiendo): fruta de luz (cura 20 %/30 %), escudo de hoja (`anula` el próximo hechizo), estrella fugaz (`furia` 2 golpes ×1,6), trébol (`suerte`: esquiva el próximo ataque). Se dibujan con canvas (`dibujaCielo`) hasta que lleguen los dibujos de ChatGPT.
- **Básicos:** Bola de luz (`bola`, 22 %, orbe del color de las alas), puñetazos sin arma (`golpe` con `puno`), choque de básicos (`choca`: puños o bolas en el medio, ¡Kaboom!, sin daño; cura 5 % o +20 % de Definitivo).
- **Apoyo de los compañeros** (`apoyo`, 32 % de sus turnos, tabla `APOYO`): escudo, cura, carga del Definitivo (+25 %), furia, veneno, ceguera, atrapar. **Definitivo por carga** al 100 % (`ult` con `carga: 1`).
- `BAL.vida 1,3`; Escarabajo dorado reforzado (82 de vida, rayo 40 %).

## 58. Tipos de luciérnaga + pelea más tranquila + registro debajo · 14/12/2026 · `g42`
Idea de Pablo (Ágil, Fuerte, Maga, Domadora) pulida y ampliada con Guardiana y Sanadora. **Firestore: sin cambios** (el tipo viaja como sexta parte del `tz`: `|a|f|m|d|g|s`).
- **Datos (`js/torneo-datos.js`):** `st.ty`, `st.tyT`; `elegirTipo(t)` (la primera vez, o una vez cada 7 días); `estado()` da `ty` y `tyCambio`; `yoFicha().ty`; rivales armados solos con tipo al azar.
- **Tipos (`TIPOS` en `arenas/torneo.js`):** cada uno suma a un atributo (Ágil +7 agilidad, Fuerte +5 fuerza, Maga +3 rapidez, Domadora +4 vida, Guardiana +6 vida, Sanadora +6 vida) y libera talentos en los niveles 1, 6 y 12:
  - Ágil: Ráfaga (evento `rafaga`, 3–4 golpes seguidos, hasta 3 veces) · Paso de viento (esquiva 2 ataques al bajar del 50 %) · Contra relámpago (+20 % contraataque).
  - Fuerte: Puño cargado (`talento:carga`, 2 veces, golpe siguiente ×2,1) · Piel de roble (−10 % de los golpes) · Terremoto (una vez, daña a todas y marea).
  - Maga: hechizos +20 % y más seguidos (×1,3); Escudo arcano (−35 % de hechizos) · Doble conjuro (22 %) · Fuente de magia (3 usos por hechizo).
  - Domadora: compañeros +22 %; Segunda vida (revive al primero que cae) · Domar (una vez, se lleva un compañero no mítico de la rival; `R.lado` lo cambia de lado en la reproducción) · Manada salvaje (apoyo ×1,7).
  - Guardiana: +20 % de bloqueo; Escudo de luz (empieza con escudo del 20 %) · Espinas (al bloquear devuelve daño) · Muralla (4 golpes a la mitad al bajar del 40 %).
  - Sanadora: Rocío (se cura 6,5 %, hasta 5 veces) · Dos pociones (y rocío 8 %) · Luz de luna (una vez, se levanta con 15 %).
- **Pantallas:** «¿Qué tipo de luciérnaga eres?» (`elegirTipoUI`, sale sola si no tiene tipo; desde la ficha con «Ver ›»), caja del tipo en la ficha con los talentos (★ liberado, 🔒 nivel), atributo con «+N», «Cómo se juega».
- **Pelea:** todas las duraciones × 1,25 (más tranquila en ×1); velocidades ×1 → ×2 → ×3 → ×4. El registro va **debajo** de la arena (no encima), guarda toda la pelea (60 líneas, se puede subir a leer) y cuenta hechizos con su efecto, ayudas del cielo, apoyos y talentos. En PC la pelea se abre ancha (`#phone:has(#sTzPel.on)` hasta 1040 px).
- **Medido** (`tipos.js`: cada tipo contra los demás con la misma ficha): entre 43 % y 60 % según tipo y nivel (Maga más floja al principio, Sanadora más fuerte desde el nivel 12; a revisar con peleas reales). Balance general: 3,9 cambios de líder por pelea, la que pierde iba ganando en el último tercio 78 %, un nivel más gana 56 %.
- **No probado:** iPhone real, Firebase real.

## 59 · g43 (14/12/2026) · Objetos pintados, emblemas, auras de talento y peleas más parejas
- **Imágenes nuevas** en `img/vfx/` (recortadas de las hojas de ChatGPT de Pablo, fondo transparente real):
  - Objetos: `o_fruta`, `o_escudoH`, `o_estrella`, `o_trebol` (ayudas del cielo), `o_paraca` (paracaídas de hoja), `o_bolaL` (bola de luz), `o_pocion`, `o_cofre`, `o_kaboom`.
  - Emblemas de tipo: `t_agil`, `t_fuerte`, `t_maga`, `t_domadora`, `t_guardiana`, `t_sanadora` (en la pantalla «¿Qué tipo de luciérnaga eres?» y en la ficha; si no cargan, vuelve el emoji de `TIPOS[k].ico`).
  - Auras de talento: `a_agil1/2`, `a_fuerte1/2`, `a_maga1/2`, `a_doma1/2`, `a_guard1/2`, `a_sana1/2`.
- `arenas/torneo.js`: cargador `ob(n)` (`OBJV = '?v=g43'`), `emblema(k, px)`. `dibujaCielo` usa la imagen y deja el dibujo vectorial como respaldo. Las ayudas bajan colgadas del paracaídas de hoja (se suelta al llegar). Bola de luz pintada girando (también en el choque de bolas). Imagen de ¡Kaboom! en `choca` y en `choque` tipo kaboom (tamaño según el ancho del lienzo). Poción: la botella aparece y se inclina. Cofre del nivel 2 pintado.
- **Auras** (se dibujan detrás de la luciérnaga, antes de `/* luciérnagas y armas */`): ráfaga→agil1, viento→agil2, carga→fuerte1, terremoto→fuerte2, doma→doma1, revive→doma2, escudo de luz y espinas→guard1, muralla→guard2, luna→sana1, rocío→sana2, doble conjuro→maga1, el segundo hechizo de la Maga (eco)→maga2. `simular()` ahora devuelve `U[id].ty`.
- **Ritmo:** `segH()` en `simular`: nunca 3 hechizos seguidos sin un golpe en medio (peleas con racha de 3: 8,5 % → 5,5 %). Medido: ~89 cosas por pelea, 11,6 % son hechizos; el mismo hechizo dos veces seguidas 1,7 %; 78 % de las peleas tienen remontada en el último tercio; la ganadora termina con 29 % de vida (mediana).
- **Balance de tipos:** Maga +4 rapidez (antes +3); Piel de roble 14 % (antes 10 %); Fuerte nv 12: puño cargado hasta 3 veces y Terremoto más probable (.14); Domadora nv 12 manada ×1,9; Doble conjuro .16 desde nv 12; Sanadora: rocío .21 de prob., cura .095 desde nv 6, Luz de luna levanta con 5 %; Espinas 4 + daño×1,25. Resultado con la misma ficha: nv 2–5 45–54 %, nv 6–11 45–53 %, nv 12–25 47–55 % (antes 43–60 %).
- PC: la portada de la Copa también se abre ancha (`#phone:has(#sTorneo.on)`), antes la ficha quedaba aplastada en 2 columnas angostas.

## 60 · g44 (14/12/2026) · Poses de espaldas nuevas (Duelo) y Bellotín herido
- De las 3 hojas de espaldas que mandó Pablo se usa la del **casco de hojas** (la de 6 poses con alas simétricas: es el mismo personaje que las `e2_` de antes). Las otras dos (pelo largo, y la de 3/4) no se usan: son otro diseño.
- `img/pelea/e2_quieta0` (= `e2_quieta1`), `e2_lanza`, `e2_golpe`, `e2_duele`, `e2_esquiva`, `e2_cae`: reemplazadas, a resolución completa (~480 px; antes ~200–300 px). Tamaños en `PELEA.S` con quieta = 470 de alto. Versión de imágenes `V = '?v=b8'`.
- Siguen viejas (para pedir a ChatGPT con la misma referencia): `e2_carga`, `e2_invoca`, `e2_escudo`, `e2_cura`, `e2_suelo`, `e2_festeja`, `e2_def`.
- Bellotín: `raton_duele` (nuevo; antes era copia de defiende), `raton_duele2` (escudo roto), `raton_mareo`, `raton_cae` (quieta = 160 → 165 de alto).
- `cuadroPet`: compañero sin vida con pose `cae` queda tirado (alpha .9) en vez de desaparecer; golpe alterna `duele`/`duele2`; evento `quieta` del compañero → `mareo`. Sirve para cualquier compañero que traiga esas poses.

## 61 · g45 (14/12/2026) · Habilidades especiales, escenarios pintados en la Copa y explicaciones para la gente nueva
**Firestore: sin cambios.** El código público `tz` crece 1 letra (55 bits de hechizos = 10 letras; ~86 de 120).
### Las 5 habilidades (doc de VFX, aprobadas el 14/12)
| id | nombre | rareza | Duelo | Copa |
|---|---|---|---|---|
| `chasquido` | Chasquido | Poco común | al instante: si la rival prepara, se lo corta y su carta vuelve con media recarga; si no, 6 de daño | pega (≈ hMin + 6 × hMult) y 60 % le apaga el próximo hechizo (`b.apaga` → evento `hech` con `apagado`) |
| `esponja` | Esponja de luz | Rara | defensa al instante: el próximo hechizo en 3 s pierde 60 % (perfecta: 100 %); mitad cura, mitad carga | se traga los 2 hechizos siguientes (60 %), 10 turnos; `absorbe()`; evento `espFin` cuando se seca |
| `pasoluz` | Paso de luciérnaga | Épica | defensa al instante: 1,2 s sin daño ni marcas (salvo Definitivo); perfecta → reaparece detrás y su próximo aletazo es crítico ×3 | los 3 ataques siguientes la atraviesan (`tpN`, 5 turnos) |
| `atrapadora` | Burbuja atrapadora | Épica | 1,3 s de preparación: la rival flota 2 s (marca `bubble`, no lanza ni aletea); un golpe la revienta y pega +20 %; 15 % se revienta sola | pega un poco y 2 turnos quieta (`burb`); un golpe la revienta y pega +50 %; 15 % «¡Plop!» |
| `urraca` | Urraca de luz | Rara | copia una carta de la rival (quinta carta de un uso, 10 s) 60 % · solo la deja en recarga 25 % · «¡Uy!» 15 %; un robo por pelea; con espejo te roba a ti | picotazo + copia un hechizo para esa pelea (1 uso) 60 % · le gasta uno 25 % · ¡Uy! 15 %; un robo por pelea |
- Talentos nuevos de la Copa: **Parpadeo** (`parpadeo`, código `pp`, +8 de esquiva de hechizos) y **Manos de urraca** (`manos`, código `mu`: cuando a la rival se le cae el arma, 50 % la atrapa y la usa en 2 golpes; si no, «¡Plonk!»; eventos `atrapaArma`, `tira`, `rebota`).
- Datos: `js/catalogo.js` (SPELLS al final), `js/torneo-datos.js` (HB y QH al final; TAL y Q), `arenas/index.html` (`ESPECIALES`, `ST.bubble`, `DEFENSA` + esponja y paso, `INSTANTE`, `gastar`, `pintarMano`, `robar`, `atrapar`, `reventar`, `elegirDef`; la rival usa Chasquido cuando tú preparas, Esponja contra hechizos grandes y Paso con poca vida), `arenas/torneo.js` (`E45`, `esp45`, `absorbe`, `parp`, burbuja en `herir`, `POP`).
- Efectos por código (`arenas/vfx/motor.js`): `chasquear`, `romper` (el círculo se rompe como vidrio), `esponja` (esfera que respira y `absorber`), `parpadeo` (luciérnagas que se van y vuelven), `urraca` (manita de luz que va, agarra una carta o una hoja seca y vuelve); `reventar` exportado. Recetas en `recetas.js`; la Copa le pasa el evento a la receta (`info: e`).
- Cartas para la Tienda › Hechizos para regalar: `img/hechizos/{chasquido,esponja,pasoluz,atrapadora,urraca}.webp` (renderizadas con `carta()`, 300 × 420).
- Medido (`esp45.js`, 4.000 peleas, cambiar un hechizo por el nuevo): Chasquido 50 %, Esponja 51 %, Paso 50 %, Burbuja 49 %, Urraca 48 % (base 51 %, control con Rayo 51 %); Parpadeo 52 %, Manos 51 % (Ojo de lince 54 %). `medir3.js`: ganadora con 29 %, 77 % de remontadas, 3,7 cambios de líder (igual que g44). `ritmo.js`: 4,5 % de rachas de 3 hechizos. `tipos.js`: 44–55 %.
### Copa: escenarios y tamaños (pedido de Pablo 14/12, 18:38)
- 6 escenarios pintados de Pablo → `img/escenarios/{a,b}_{dia,noche,otono}.webp` (cortados de las 2 hojas, ×2 con Lanczos). Uno al azar por pelea (`ESC`, semilla de la pelea). La imagen cubre el alto y se centra (en el celu se ve el centro del tocón). Si no carga en 2,5 s, el fondo viejo.
- Decoración animada (`decoEsc`): faroles que titilan, cascadas con brillitos, luna/sol que laten, rayos de sol de día, flores y cristales que laten de noche, hojas / pétalos / hojas de arce con viento y ráfagas, mariposas, pájaros que cruzan y luciérnagas de noche.
- Luciérnagas más grandes (`HL() = min(H × ,27, W × ,36)`, antes H × ,205) y al centro del tocón (x ,31/,69, pies en `piso`); compañeros siempre más chicos (su «quieta» = 46 % de la luciérnaga).
- Tipo de luciérnaga en la tarjeta de cada rival y bot (emblema en el retrato + nombre del tipo) y en la barra de la pelea.
### Explicaciones para la gente nueva (pedido de Pablo 14/12, 18:47)
- Copa: la primera vez que algo pasa en la pelea, debajo de la línea del registro aparece una explicación corta (`explica(e)`): talentos de cada tipo (con tipo y nivel), veneno, quemada, quieta, ciega, mojada, ayudas del cielo, apoyos de compañeros, choques, último aliento, poción, Definitivo, contraataque, bloqueo, esquiva, armas, las 5 habilidades, Parpadeo y Manos de urraca. El registro mide 128 px (antes 104).
- Duelo: el anuncio «X usó …» trae una línea con qué hace el hechizo la primera vez que la rival lo usa en ese duelo (dura 1,4 s más).
- Arreglo: «lanza una bola de luz · undefined» (bola de luz que falla por ceguera).
### Probado (sin Firebase: Arenas solas con datos de práctica; scripts en `herramientas_g45.zip`)
- `g45_duel.py` celu y PC: Chasquido corta (recarga a la mitad) y pega 6 sin preparación, Esponja (60 % y perfecta 100 %), Paso (0 daño) y por la espalda, Urraca copia y la carta copiada se usa y se va, Burbuja atrapa, bloquea la mano y revienta con +20 %. `auto45.py`: 4 duelos automáticos con las nuevas en las dos manos, sin errores.
- `g45_copa.py` celu y PC: robo, apaga/apagado, burbuja/pop, esponja/absorbe, paso/atraviesa, Parpadeo, Manos de urraca, los 6 escenarios, rivales con tipo, explicaciones. Regresión: `auto_test`, `vit_test`, `tipo_test`, `cofre_test43`, `duel_test` sin errores nuevos (el 404 del banco de prueba ya estaba).
- App: catálogo con 55 hechizos, Grimorio «4 de 55».
### No probado
- iPhone real (fluidez con los escenarios pintados y las partículas), Firebase real (una rival con la versión vieja no conoce los hechizos nuevos de tu `tz`: los ignora).
- Visto en el banco de prueba y que ya pasaba en g44: al abrir el Duelo, un aletazo de la rival agendado antes de empezar puede pegar una vez aunque el banco la «calme».

## 62 · g46 (14/12/2026) · Copa del Tocón más «Harry Potter»: combos, chispazos, casteo, 13 poderes nuevos, combate aéreo
- **Publicado:** commit `74b0f02` en `main`. **Firestore: sin cambios.** Versiones: `VER='g46'`, `?v=g46` en index.html, arenas/index.html y `OBJV` de torneo.js.
- **Prioridad de Pablo (20:09): todo en Tocón; el 1v1 (Duelo) se mira después.** Igual el Duelo ya lanza los 13 poderes y pasó sus pruebas.
- **Combos:** evento `combo` en la simulación (`BAL.combo .2`, `comboMax .36`, `comboX .46`): 3 a 5 básicos seguidos mezclando ala (media luna de viento `VFX.cuchilla`), puño (`VFX.punio`) y bola de luz, o el arma. Promedio 4,4 combos por pelea, ~33 de daño cada uno.
- **Se siente el golpe:** `chis()` (VFX.chispazo) en cada impacto, `boom()` (VFX.explosion) en los poderes fuertes; los números de los golpes múltiples salen de a uno.
- **Casteo:** `R.pre` = carga previa según rareza (mítico 1,45 s, legendario 1,15, épico .75, raro .5, resto .3): oscurece, círculo mágico, rayos y partículas que convergen. Mítico/legendario muestran el cartel «✦ HECHIZO MÍTICO/LEGENDARIO ✦», que dura toda la carga (`vida`) y no se sale del lienzo (y ≥ 88).
- **13 poderes nuevos** (al final de `SPELLS`, `HB` — ahora 68 bits = 12 letras — y `QH`): Tormenta de rayos (5 rayos, cada uno esquivable), Cañón del alma (5 cañones de luz), Roca gigante (rompe la defensa: ×1,35 y sin bloqueo 2 turnos), Muro de piedra (bloquea todo 3 turnos en la Copa / 5 s en el Duelo; un Definitivo lo rompe a mitad de daño), Planta carnívora y Torreta de cristal (invocaciones que atacan solas 3 turnos sin gastar el del dueño), Supernova (ciega), Vórtice del vacío (roba carga del Definitivo), Reloj de arena (lenta), Caldero burbujeante (veneno), Prisión de cristal (congela), Esfera de hojas (cura + escudo), Pluma celestial (esquiva). Lógica en `esp46()`; tope por golpe 45 % de la vida.
- **Combate aéreo:** `R.air`/`R.alt`, 11 % de cambio por evento (uno en el aire y otro en el suelo, o los dos); las sombras quedan en el piso.
- **Respiración:** `sx/sy` en la pose de luciérnagas y mascotas.
- **Iconos:** 63 iconos de las hojas de ChatGPT recortados en `img/hechizos/ic/*.webp` (96 px) + objetos de batalla `img/vfx/o_x*.webp`. Tormenta, cañón, roca, muro, planta y torreta usan por ahora iconos SVG dibujados por Claude (falta pedirlos a ChatGPT). Las 68 cartas de regalo `img/hechizos/<id>.webp` se rehicieron con `cartas46.py`.
- **Balance (núcleo Node, 3-4k peleas por poder):** peleas ~81 s (antes ~94), 45 % parejas, 76 % remontadas, el de más nivel gana 59 %. Poderes entre 48 y 54 % salvo Supernova 57,5 % (igual que Meteoros 57,2 %): vigilar.
- **Probado:** g46_copa cel y pc (todos los casos), g46_duel cel, auto46, auto_test, duel_test, vit_test, tipo_test, cofre_test43, app (catálogo 68, Grimorio «4 de 68»). Sin errores salvo el 404 viejo del arnés. **No probado:** iPhone real, Firebase real.
- **Siguiente (g48, maqueta primero):** 50 puntos base estilo MU reasignables (mini apartado), ver posiciones del torneo, 10 ligas estilo El Bruto.

## 63 · g47 (14/12/2026) · Momentos de la pelea en la Copa
- **Publicado** en `main`. **Firestore: sin cambios.** Solo cambia `arenas/torneo.js` (+ `?v=g47` en arenas/index.html, `VER='g47'`, index.html). `OBJV` sigue en g46 (los objetos no cambiaron).
- **Golpe final:** `momentoEv(e)` marca `R.kof` en el evento anterior a `fin`; `paso()` va a mitad de velocidad, barras de cine y viñeta (`momentos()`, dibujado sin temblor encima de todo).
- **Sello final:** al llegar `fin`, destello blanco y sello «¡K.O.!» (si la perdedora quedó en 0) o «¡Por puntos!» (si terminó por límite de turnos), dorado si ganas, rosa si pierdes. La pantalla final espera 1,9 s en vez de 0,9.
- **Locutor:** cinta que entra de costado con frases de momento, como mucho una cada 4 eventos y cada frase una vez por pelea (la remontada siempre entra): «¡REMONTADA de X!» (venía perdiendo por más de 25 % y pasa adelante), «¡LAS DOS AL LÍMITE!» (ambas bajo 25 %), «¡GOLPAZO!» (un evento saca 20 % o más), «¡X está imparable!» (3 eventos seguidos pegando).
- **Resumen de la pelea** (`resumen()`/`pintarResumen()`, `#tzRes`): daño total, hechizos, combos, esquivas y críticos de cada una, más «✦ Jugada de la pelea» (el evento que más vida sacó). El daño se calcula por diferencia de vida entre eventos. Ojo: la clase `.top` ya existe en arenas/index.html (barra de arriba); por eso la fila destacada usa `.jug`.
- **Arreglo:** los textos flotantes (nombres de hechizos, números) ya no se salen por el borde (antes «¡Planta carnívora» se cortaba en el celu).
- **Probado:** `g47_copa.py` cel y pc (remontada, al límite, K.O. y pantalla final), auto_test, duel_test, vit_test, tipo_test, cofre_test43, g46_copa, app. En la primera corrida apareció 2 veces «Cannot read properties of null (reading 'u')» y no volvió a salir en 6 corridas más: no se encontró el origen (posible carrera del arnés al saltar de evento). **No probado:** iPhone real, Firebase real; el caso «¡Por puntos!» (el arnés no encontró una pelea que termine por turnos).
- **Siguiente (g48, maqueta primero):** 50 puntos base estilo MU, posiciones del torneo, 10 ligas estilo El Bruto.

## 64 · g48 (14/12/2026) · Tocón: entrenamiento, 10 ligas, posiciones, cuadro de la Copa y menú de Arenas premium
- **Publicado:** commit `00a2021` en `main`. **Firestore: CAMBIA** (campo opcional `th` en `arena/{uid}`): reglas completas en `reglas-firestore-g48.txt`. El código no se rompe con las reglas viejas: si Firestore rechaza `th` (permission-denied), `arenas-datos.js` publica sin `th`, guarda `sinTH` y reintenta al día siguiente. Sin índice compuesto: la tabla usa rango y orden sobre el mismo campo (`where th >= a`, `where th < b`, `orderBy th desc`, `limit 30`), con caché de 10 minutos.
- Maqueta aprobada por Pablo: https://claude.ai/artifact/UwCcqbCP5Sg7frbgTDFhsY («SÍ, me gustan todos tus cambios… acepto todo»). Prioridad: **Tocón**, el 1v1 después.
- **Entrenamiento** (`torneo-datos.js`): `st.ent` = {fu,ag,ra,vi} en pasos de 5, máx. 25 por atributo, total 50; cada 5 = +1. Se SUMA a lo de subir de nivel (`efec(k)` = base + bono). La ficha y el código público `tz` llevan los valores con bono (sin cambiar el formato). Por defecto «Equilibrada» (15/10/15/10) y `entNuevo` muestra «¡Nuevo!». No se cambia en plena Copa del día (ronda > 0). Las de práctica (`armar`) reparten con uno de los 4 repartos rápidos. API: `entrenar`, `entVisto`.
- **Ligas por hojas:** `st.lg` = {m: AAAAMM, h, best, racha, cofre}. Victoria +20, +2 por cada victoria seguida previa (máx. +10); derrota −10, salvo en Brote, Musgo y Helecho (no restan). Solo suman los combates con experiencia del día. 10 ligas × 3 divisiones de 100 (Leyenda sin divisiones, desde 2700). Piso: nunca bajas de la mejor liga alcanzada en la temporada. Temporada mensual: al cambiar de mes bajas 2 ligas y queda `cofre` con puntos de batalla según la mejor liga (10, 15, 20, 30, 40, 55, 70, 90, 120, 150); se cobra con `cofreTemporada`. `estado().liga` trae todo para la UI.
- **Escudos:** 10 de ChatGPT recortados por su transparencia → `img/ligas/l0..l9.webp` (176 px).
- **Posiciones:** `tabla('liga'|'ley')` lee las de la liga (personas con `th`) y completa con luciérnagas «práctica» (bots con hojas fijas por mes y nombre, repartidas con `azar`) para que nunca esté vacía; se marcan con la etiqueta «práctica».
- **Pantallas nuevas en `torneo.js`:** tarjeta de liga en la portada (+ botones Posiciones / Las 10 ligas), barras con el bono de entrenamiento (bloques claros con borde) y botón Entrenamiento; `sTzEnt`, `sTzLiga`, `sTzPos`, `sTzCdr` (cuadro de la Copa del día: los partidos de las demás se resuelven con `simular` y semilla del día; tus rivales de semis y final siempre pasan); final de la pelea con «+N hojas», chips (victoria/racha/derrota) y tarjeta «¡SUBISTE DE DIVISIÓN/LIGA!» con confeti; aviso del cofre de temporada. `vida()` usa la ficha con bono.
- **Menú de Arenas:** sección «Elige tu modo»: Copa del Tocón como tarjeta grande (escenario pintado de fondo, escudo de su liga flotando, luciérnagas animadas, chips de liga/nivel/combates vía `tzChips()`, botón dorado «Jugar»), Duelo (carmesí arcano, ícono nuevo de varitas cruzadas) y El Canto (índigo musical). La tarjeta «Pelea contra luciérnagas de verdad» pasó debajo de los modos. Ícono nuevo de Arenas en la barra de la app (un coliseo con arco, `js/arenas-entrada.js`).
- **Arreglo:** el error «Cannot read properties of null (reading 'u')» de g47 venía de `VFX.punio` (combos) cuando el motor no estaba conectado; `motor.js` ahora usa escala 1 sin conexión.
- Versiones: `VER='g48'`, `torneo.js?v=g48`, `motor.js?v=g48`, `OBJV0='?v=g48'`.
- **Probado:** `g48_app.py` en la app real (celu y PC): menú, portada, entrenamiento (guardar → ficha con bono), ligas, posiciones (mi liga y leyendas), cuadro, final con ascenso; `t/g48_datos.js` (hojas, racha, divisiones, temporada, cofre, tabla); regresiones auto_test, duel_test, vit_test, tipo_test, cofre_test43, g46_copa, g47_copa, g46_duel, app. **No probado:** Firebase real (la tabla con personas reales y la escritura de `th` solo se probaron con el respaldo sin cuenta), iPhone real, el cambio de mes real (se simuló).
- **Siguiente:** que Pablo publique `reglas-firestore-g48.txt`; ideas propuestas (pulso de hechizos, poses de victoria, títulos y rachas, archienemiga, eventos de escenario); el 1v1 (Duelo) después.

## 65 · g49 (14/12/2026) · Un día en el Tocón: farolitos, misiones, tipos cómodos y barra de vida compacta
- **Publicado** en `main`. **Firestore: sin cambios** (siguen pendientes de publicar las reglas de g48 con `th`).
- **Farolitos** (`torneo-datos.js`, `st.en` = {n, t, estD}): hasta 10, se recarga 1 cada 90 min (`farol()`). Estudiar 10 min da +2 una vez por día; la tienda («peleas») da +3; pueden pasar de 10. Cada pelea normal gasta 1 (`gastaFarol`); **la Copa del día no gasta** y siempre suma experiencia y hojas. Sin farolitos se pelea por diversión. `DIA_XP`/`tope()` quedan solo por compatibilidad. `estado().hoy` trae quedan, max, prox (ms al próximo).
- **Misiones del Tocón** (`st.mis`): 3 por día elegidas con semilla del día entre 10 (gana 3, pelea 5, combo de 5, hechizo legendario/mítico, remontada, gana con el compañero en pie ×2, pasa una ronda de la Copa, 4 críticos, 12 esquivas, 3 seguidas) + semanal «Gana 15 peleas» (45). Pagan puntos de batalla (`cobrarMision`). La UI manda `st` con las estadísticas de la pelea (`statsPelea()` en `torneo.js`). Tarjeta «Misiones del Tocón» en la portada (columna derecha) con «Cobrar»; al final de la pelea, «✓ Misión cumplida»; en el menú de Arenas, chip «¡Misión para cobrar!». Íconos provisorios con emoji, hasta tener los de GPT.
- **Portada:** botón «¡A la Arena!» con «N farolitos · cada pelea usa 1 · +1 en X min» y fila de farolitos dibujados; se repinta sola cuando llega el próximo.
- **Ventana de tipos:** fila de 6 emblemas (3×2 en celu) + un solo detalle + botones Cerrar / Elegir; fija a la pantalla (`position:fixed`). La clase `.top` choca con la barra de arriba de arenas/index.html: dentro usar `.cab`.
- **Pelea:** tarjetas de vida compactas, una en cada esquina (máx. 300 px, barra de 6 px), registro de 112 px.
- **Probado:** `g49_app.py` (celu y PC), `t/g49_datos.js` (farolitos, recarga, Copa sin gasto, misiones, cobro único, semanal) y regresiones. **No probado:** Firebase real, iPhone, la recarga en tiempo real (simulada).
- **Pendiente de GPT:** íconos de Duelo, El Canto, caja del día/cofres, íconos de misiones y farolito, cofres de llaves y jefes del día (g50: cofres con llaves, jefe del día, calendario de 7 días, camino de temporada).

## 66 · g50 (14/12/2026) · Tiroteo de luz, Reflejo, básicos con más impacto, explicación flotante e íconos pintados
- **Publicado:** commit `3fa05de` en `main`. **Firestore: sin cambios** (siguen pendientes las reglas de g48 con `th`).
- **Tiroteo de luz** (simulación en `torneo.js`, evento `tiros`): `BAL.tiros .075` (+.003 por rapidez sobre 4), cada 6 turnos como mínimo. Ráfaga de 3–5 (55 %) o 5–8 disparos; 55 % de las veces la rival contesta (duelo, 2–8 tiros) y cada par choca en el aire con probabilidad `pc` 30–85 % (sorteada por tiroteo: a veces chocan casi todos, a veces casi ninguno). Cada tiro: esquiva (60 % de la esquiva normal), muro, o daño `(3 + fu·.85)·.46`. `S` = lista de tiros {s: 'a'|'b'|'x', r: pega/esq/refl/muro}. Medido con 3000 peleas: 1,4 tiroteos por pelea, 1,5 choques por tiroteo, duración 75 s, 46 % parejas, tipos dentro de lo habitual (Sanadora alta en niveles 12–25: vigilar).
- **Reflejo:** `refl(y, x)` = 5 % + agilidad (±) + Guardiana 6 % + pétalo 4 % + Corteza 2 %; máx. 2 por luchadora y pelea. En tiros (×0,6) devuelve el disparo; en bola de luz o aletazo bloqueados (×1,8) anula el daño y devuelve el 80 %. ~0,3 reflejos por pelea. Textos y explicación para nuevos.
- **Replay:** `guionTiros(e)` agenda cada disparo (`R.bal`, `R.tl`): choque = chispa blanca y anillo en el medio; pega = número y chispa; esquiva = el tiro sigue de largo; reflejo = «¡Reflejo!», el tiro vuelve. Carteles «¡Tiroteo de luz!», «¡Ráfaga de luz × N!», «¡N choques en el aire!» / «¡Chocaron todos!». Pose de disparo alternada en las dos.
- **Básicos más potentes:** chispazo más grande, onda de choque (`R.anillos`), más parada y temblor, más partículas.
- **Disparos pintados:** `img/vfx/tiro/bola_*.webp` (6 colores) para tiros, bola de luz y choque de bolas según el elemento (`SPR(el)`: fuego→oro (rojo), hielo, viento→hoja, rayo→fuego (dorado), resto→luna). También `flecha_*` y `abanico_*` listos para poderes nuevos (a 2 flechas les falta la punta: recortar de nuevo de la hoja original si se usan).
- **Explicación flotante:** al tocar un hechizo, arma o compañero en la portada del Tocón, la explicación aparece en una tarjeta fija abajo (`popDet`, `#tzPop`), con su ícono; se cierra tocando afuera o con ✕.
- **Arte de GPT recortado** en `img/ui/`: duelo, canto, caja, caja_abierta, tienda, farol, farol_off (versión apagada hecha por Claude), farol_oro, farol_azul, llave, mision, mision_sem, calendario, regalo, corona, archienemiga, racha, medalla, estrella, cofre_{madera,plata,oro,leyenda}(_ab), jefe_{escarabajo,avispa,mantis,sapo}. Usados ya: Duelo y El Canto en el menú, cofre de la Arena (madera / oro si está listo), caja del día (cerrada/abierta), tienda, farolitos, íconos de misiones. Clase `.uiimg` (sombra + flote suave).
- **Hojas originales de GPT** guardadas en `herramientas_g50.zip/arte_gpt/` (cofres/jefes/íconos, modos, efectos de disparos, elementales, chicos y de buffs). La de buffs (estrellas, anillos, pilares de luz, infinitos, tornados, llamas, estallidos) es para g51: auras de buff/defensa/casteo en la Copa.
- Versiones: `VER='g50'`, `torneo.js?v=g50`, `tienda.js?v=g50`.
- **Probado:** `g50_copa.py` (tiroteo duelo/solo, reflejo, bola), `g50_app.py` celu y PC (menú con íconos, explicación flotante, misiones), núcleo Node (`t/hacer_nucleo50.py` + medir3/tipos) y regresiones. **No probado:** Firebase real, iPhone.
- **Siguiente (g51):** cofres con llaves, jefe del día (4 jefes pintados), calendario de 7 días, camino de temporada, poderes nuevos con flechas/abanicos (p. ej. «Lluvia de flechas de luz»), auras de buff/casteo con la hoja de buffs.

## 67 · g51 (14/12/2026) · Cofres con llaves, calendario, jefe del día, camino de temporada, flechas y auras
- **Publicado:** g51a `e9ea094` (disparos finos) y g51 `3f677d1` en `main`. **Firestore: sin cambios** (siguen pendientes las reglas de g48 con `th`).
- **Disparos básicos (g51a, pedido de Pablo «nada de chorizos»):** tiros del tiroteo = rayitos finos de color (línea de 3 px con brillo, ~46 px de largo) y más rápidos (0,12–0,15 s); bola de luz y choque de bolas vuelven a la esfera chica (estela 13 px). Impactos y choques en el aire con estrellitas pintadas (`img/vfx/aura/brillo_*.webp`, `brillo(x, y, el, tamaño, dur)`), también en golpes básicos y combos. Los sprites `img/vfx/tiro/bola_*` quedan sin usar.
- **Llaves y cofres** (`torneo-datos.js`): 1 llave por victoria (máx. 6 por día; el jefe no da llave); 3 llaves abren un cofre: madera 60 %, plata 28 %, oro 10 %, leyenda 2 %. Premio (`premio(tier)`): puntos de batalla (8–12 / 15–22 / 28–40 / 55–70), +1 atributo (20/45/80/100 %) y algo raro (0/6/18/60 %: un hechizo de la Copa que falta según su rareza, o un arma). UI: casilla «Cofres» con 3 llaves y animación (tiembla → se abre con rayos → premios uno por uno) con los cofres pintados de GPT.
- **Calendario de 7 días** (`st.cal`): 10 pb, 1 llave, 15 pb, 3 farolitos, 20 pb, 2 llaves, cofre de oro. Si faltas un día no se pierde lo avanzado.
- **Jefe del día** (`jefeDia()` según el día del año): Escarabajo Rey (Guardiana: roca, muro, granizo, zarza), Reina Avispa (Ágil: avispitas, enjambre, tormenta, rayo), Mantis Sombra (Fuerte: cañón, prisión, vórtice, ortigas), Gran Sapo del Pantano (Sanadora: caldero, planta, ola, telaraña). Stats = los tuyos con entrenamiento + bono del jefe × (0,5 + nivel·0,02), nivel +1, vida + nivel/4. Medido: se le gana 33–61 % según nivel. 1 intento gratis por día + 1 por 20 pb. No gasta farolitos ni da hojas/experiencia; si ganas: cofre de oro + 25 pb. En la pelea se dibuja con su imagen (`dibujaJefe`, sin esqueleto; respira, destello al recibir golpes, cae al perder).
- **Camino de temporada** (`st.lg.gan`, `st.lg.cam`): cada 60 hojas ganadas en el mes, un premio de 15 (pb, llaves, farolitos, cofres hasta leyenda). Se reinicia con la temporada. Pantalla `sTzCam`.
- **Panel «Hoy en el Tocón»** en la portada (arriba de las misiones): calendario, cofres, jefe y camino, con un punto rojo cuando hay algo para hacer.
- **Poderes nuevos** (`PODERES51` en arenas/index.html, al final de `HB` → 70 bits, catálogo 70): **Lluvia de flechas de luz** (mítica… legendaria q6, 6 × 5, flechas doradas en arco) y **Abanico de luz** (épica q5, 5 × 5, flechas de hoja en abanico). Looks `flechaOro`/`flechaHoja` en motor.js (`img/vfx/tiro/flecha_oro` espejada para que la punta vaya adelante), recetas `flechas`/`abanico`, íconos `img/hechizos/ic/flechas|abanico.webp`, cartas de regalo rehechas (70). Medido: rinden como Cañón y Tormenta.
- **Auras** (`aura(id, nombre, dur, capa)`, `dibAuras`): pilar de luz bajo quien castea (color por rareza), escudo pintado al bloquear / escudo de Mari / hechizo con escudo, llamas al cargar el puño o con furia, tornado en el Último aliento y en el Definitivo (+ pilar rosa). Sprites en `img/vfx/aura/`.
- Versiones: `VER='g51'`, `torneo.js`, `motor.js`, `recetas.js`, `catalogo.js` con `?v=g51`.
- **Probado:** `g51_app.py` (celu y PC: panel, calendario, cofre, camino, jefe y su pelea), `g51_copa.py`/`g51_copa2.py` (flechas, abanico, pilar, bloqueo, aliento), `g51_duel.py`, `t/g51_datos.js`, núcleo Node (`t/hacer_nucleo51.py`) y regresiones; catálogo 70. **No probado:** Firebase real, iPhone.
- **Pendiente de GPT:** poses de los 4 jefes (quieto, ataque, golpeado, caído) para animarlos mejor.

## 68 · g52 (14/12/2026) · Disparos básicos estilo Harry Potter y jefes animados
- **Publicado** en `main`. **Firestore: sin cambios** (siguen pendientes las reglas de g48).
- **Tandas de disparos** (pedido de Pablo: «tienen que tirar 2 o 3, 1, 2, ráfaga 4, 5, 6…»): `BAL.tiros .6`, `tirosGap 1`, `tiroX .58`, `bola .1`. Tamaño de tanda: 1 (20 %), 2 (25 %), 3 (25 %), 4–6 (25 %), 7–8 (5 %); la rival contesta ~50 % (menos en tandas de 1). Medido: ~11 tandas y ~9 choques en el aire por pelea, duración 75–76 s, 45 % parejas. Tipos 12–25: Sanadora 62 % (ya venía alta), Guardiana 42 %, Fuerte 44 %: vigilar.
- **Bloqueo de disparos:** 6 % (Guardiana 30 %, pétalo +10 %, Corteza +4 %) → 30 % del daño, escudo pintado y «¡Bloquea!»; Fuerte nivel 6 con piel de roble (×0,86).
- **Animación al disparar:** destello y chispitas en la mano en cada tiro, retroceso (`R.anim` 'tiro'), cuadro de «lanzar» sincronizado con cada disparo; al pegar, estrellita más grande, anillo chico, parada y temblor. Carteles grandes solo en tandas grandes (≥4 o duelo ≥5); el registro dice «tira un disparo / 2 disparos de luz».
- **Jefes con 4 poses** (`img/ui/jefe/<jefe>_{quieto,ataque,golpe,caido}.webp`, misma escala por jefe): `poseJefe()` elige según golpe recibido, ataque en curso, disparo o K.O. Más chico y corrido a su lado en celu (×1,12, +6 % W).
- **Bug encontrado y corregido antes de subir:** precargar imágenes con `ob()` antes de `const OBJ` rompe la Copa (TDZ) aunque `node --check` pase: siempre probar en navegador.
- **Probado:** `g52_copa.py` (duelo, tanda corta, bloqueo), `g52_app.py` celu y PC (incluye pelea con jefe y sus poses), núcleo Node (`nucleo52`), regresiones. **No probado:** Firebase real, iPhone.

## 69 · g53 (14/12/2026) · Disparos desde la mano, más efectos, muro nuevo y jefes con 3 dificultades
- **Publicado** en `main`. **Firestore: sin cambios** (siguen pendientes las reglas de g48).
- **Bug de los disparos (Pablo: «salen como de arriba, no de la mano; cuando vuelan se bugea»):** el origen era `l.y − 68` fijo, que no escala con el tamaño de la luciérnaga (en celu quedaba muy arriba) ni la sigue en vuelo. Ahora `manoDe(id)` y `cuerpoDe(id)` se calculan desde dónde está dibujada (pose + vuelo + tamaño) **en cada cuadro**; los disparos guardan el origen al salir y persiguen el cuerpo. También la bola de luz, el choque de bolas y los combos.
- **Más efectos:** luz que late en la mano mientras apunta (`R.cargaT`), `disparo()` = estrellita, anillito, chispas hacia adelante y retroceso; `golpeTiro()` = estrellita grande, chispazo, anillo, chispas, número, empujón, parada y temblor.
- **Muro de piedra nuevo** (`motor.js dibMuro`, Copa y Duelo): tres losas de roca irregulares con vetas y musgo, runa dorada que late, borde de luz, polvo que flota, piedritas que caen y destello al recibir golpes.
- **Jefe con 3 dificultades** (`JDIF`): Fácil (bono ×0, −1 a cada atributo; cofre de plata + 10), Normal (bono ×0,75, nivel +1; cofre de oro + 25), Difícil (bono ×1,35, nivel +2, +1 a cada atributo, más vida; cofre de oro + 50, 35 % legendario). Medido: se gana ~70–80 %, ~43–54 %, ~19–32 % (niveles 4 y 12). 3 intentos gratis por día (+1 por 20 pb); cada dificultad se gana una vez por día. Ventana con las 3 opciones y su premio.
- **Atlas de jefes (2.ª hoja de GPT):** vino sin transparencia (cuadriculado pintado) y con cuadros chicos (~120 px): recortados se veían borrosos y con manchas, así que no se usan. Si Pablo quiere animación por cuadros: pedir a GPT «fondo transparente real, un cuadro grande por casilla (≥300 px), sin efectos de brillo pegados al cuerpo».
- **Probado:** `g53_copa.py` (tiroteo con una luciérnaga en vuelo, muro, combo), `g53_app.py` celu y PC (jefe en Fácil), `t/g51_datos.js`, regresiones. **No probado:** Firebase real, iPhone.


## 70. g54 → g102 (16 al 18/12/2026, trabajo de otro Claude)
El detalle de cada versión está en los mensajes de commit (`git log 5778eec..4b7ca75`) y en el encabezado de cada módulo nuevo: `arenas/fin.js`, `portada.js`, `mochila.js`, `diseno.js`, `luci.js`, `vfx/ultis.js`, `vfx/sensacion.js`, `vfx/cometa.js`, `vfx/armas-esp.js`. Resumen y mapa rápido en `EMPEZAR_ACA_g102.md`. Cambios clave: sin armas físicas (g81); empate con «golpe final» y desempate por daño en la Copa (g57c); luciérnaga de siempre (g86); modo prueba apagado para el lanzamiento (g98).

## 71. g105 (20/12/2026) · Un solo progreso en las Arenas
Lo que este MAPA cuenta del Duelo, la mano, el Grimorio, las pociones y El Canto es **historia**: se borró en g105. Lo vigente está en `CLAUDE.md` › Mapa rápido.

## 72. g107 (20/12/2026) · Talentos de clase
Lo que este MAPA cuenta de los talentos sueltos (Contraataque, Furia, Manada, Ojo de lince…) y de las 3 habilidades por tipo (niveles 1, 6 y 12) es historia: ahora hay 10 talentos por clase en `arenas/talentos.js`. Ver `CLAUDE.md`.
