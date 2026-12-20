# Prompt para retomar: "Mi Luciérnaga · aprende lo que quieras, jugando"

Pegá este texto en una conversación nueva y adjuntá:
1. **El sitio completo en un .zip** (último: `mi-luciernaga-sitio-l1.zip`). Si no llega, Claude puede bajarlo de GitHub (`git clone` del repo público): en GitHub, repo `mi-luciernaga.github.io` → botón verde **Code → Download ZIP** (trae `index.html`, `audio/`, `js/`, `css/`). Ya no alcanza con el `index.html` solo.
2. `reglas-firestore.txt` (las reglas publicadas).
3. `MAPA_PROYECTO.md`.
4. Opcional: `herramientas_pruebas.zip` (arnés de pruebas: Firebase simulado, capturas, CPU) y capturas de lo que quieras que mire.

Agregá abajo lo que quieras hacer (ver "Próxima instrucción sugerida").

---

## ⭐⭐⭐ EMPEZAR ACÁ (20/12/2026) · g102 PUBLICADA · leer primero `EMPEZAR_ACA_g102.md`
- Otro Claude siguió de g54 a g102 (64 commits: ultis pintados, partículas de golpe, empate, sin armas físicas, cuadro estilo El Bruto, perfil y vestidor, fin de pelea premium, portada nueva). La lista está en `EMPEZAR_ACA_g102.md`.
- Las secciones de abajo son historia: lo actual es lo que está en el repo.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (14/12/2026, 23:50) · g53 PUBLICADA · disparos desde la mano, muro nuevo, jefes con 3 dificultades
- Leer MAPA secciones 68 y 69. Firestore: publicar `reglas-firestore-g48.txt` si Pablo no lo hizo.
- Regla aprendida: para posiciones de efectos usar `manoDe(id)` / `cuerpoDe(id)` (no `lugar().y` con números fijos). Probar siempre en navegador antes de subir (`node --check` no detecta errores de orden de carga).
- Herramientas: `herramientas_g53.zip` (suma `g53_app.py`, `g53_copa.py`, `patch_g53_*.py`).

## (antes) EMPEZAR ACÁ (14/12/2026, 23:30) · g52 PUBLICADA · tandas de disparos y jefes animados
- Leer MAPA secciones 67 y 68. Firestore: publicar `reglas-firestore-g48.txt` si Pablo no lo hizo.
- Pablo quiere peleas «estilo Harry Potter»: muchas tandas de disparos finos, choques, esquivas y devoluciones. Mantener los disparos como rayitos finos y rápidos.
- Vigilar equilibrio de tipos en niveles altos (Sanadora 62 %, Guardiana 42 %). Siguiente posible: el 1v1 (Duelo), pulso de hechizos, títulos y rachas.
- Herramientas: `herramientas_g52.zip` (suma `g52_app.py`, `g52_copa.py`, `patch_g52.py`).

## (antes) EMPEZAR ACÁ (14/12/2026, 23:00) · g51 PUBLICADA · cofres, calendario, jefe del día, camino, flechas y auras
- Leer MAPA secciones 66 y 67. Firestore: publicar `reglas-firestore-g48.txt` si Pablo no lo hizo.
- Pablo pidió que los básicos sean rayitos finos y rápidos (no estelas grandes): respetarlo.
- Siguiente: animar mejor a los jefes cuando Pablo mande las poses de GPT (quieto, ataque, golpeado, caído); el 1v1 (Duelo) quedó para después; ideas: pulso de hechizos, títulos y rachas, archienemiga.
- Herramientas: `herramientas_g51.zip` (suma `g51_app.py`, `g51_copa*.py`, `g51_duel.py`, `t/g51_datos.js`, `t/hacer_nucleo51.py`, `patch_g51_*.py`).

## (antes) EMPEZAR ACÁ (14/12/2026, 22:15) · g50 PUBLICADA · tiroteo de luz, reflejo, íconos pintados
- Leer MAPA secciones 65 y 66. Firestore: publicar `reglas-firestore-g48.txt` si Pablo no lo hizo.
- **Siguiente, g51** (todo el arte ya está en `img/ui/` y en `herramientas_g50.zip/arte_gpt/`): cofres con llaves (1 llave por victoria, 3 abren un cofre madera/plata/oro/leyenda), jefe del día (Escarabajo Rey, Reina Avispa, Mantis Sombra, Gran Sapo; 1 intento gratis por día), calendario de 7 días, camino de temporada, poderes nuevos con flechas/abanicos, auras de buff/defensa/casteo con la hoja de buffs. Pablo dio libertad total; prioridad Tocón.
- Herramientas: `herramientas_g50.zip` (suma `g50_app.py`, `g50_copa.py`, `t/hacer_nucleo50.py`, `patch_g50_*.py`, `arte_gpt/`).

## (antes) EMPEZAR ACÁ (14/12/2026, 22:00) · g49 PUBLICADA · farolitos y misiones del Tocón
- Leer MAPA secciones 64 y 65. Firestore: publicar `reglas-firestore-g48.txt` si Pablo no lo hizo.
- Siguiente, g50 (con el arte de GPT que Pablo va a mandar): íconos nuevos de Duelo, El Canto y cofres; cofres con llaves (1 llave por victoria, 3 abren un cofre), jefe del día, calendario de 7 días, camino de temporada. Pablo dio libertad total para mejorar combate y menús («adictivo, atrapante, intuitivo, que se entienda»), priorizando el Tocón.
- Herramientas: `herramientas_g49.zip` (suma `g49_app.py`, `t/g49_datos.js`, `patch_g49_*.py`).

## (antes) EMPEZAR ACÁ (14/12/2026, noche) · g48 PUBLICADA · entrenamiento, 10 ligas, posiciones y menú premium
- Publicado por Claude (commit `00a2021`). Leer MAPA sección 64. **Firestore CAMBIA:** `reglas-firestore-g48.txt` (campo `th`). Si Pablo todavía no las publicó, el sitio sigue andando (publica sin `th` y reintenta), pero la tabla solo muestra luciérnagas de práctica.
- Prioridad de Pablo: **todo en Tocón**, es el modo donde más se invierte; el 1v1 después. Pablo aceptó la maqueta y pidió estética premium, intuitiva y fácil de navegar.
- Herramientas: `herramientas_g48.zip` (`g48_app.py` prueba en la app real, `t/g48_datos.js` prueba la lógica en Node, parches `patch_g48_*.py`).
- Ideas que esperan OK de Pablo: pulso de hechizos, poses de victoria/burla (GPT), títulos y rachas, archienemiga, eventos de escenario.
- Chicos: `DIA_XP` de 12 a 6 cuando Pablo termine de probar; Supernova 57 %; escenario muy de cerca en el celu.

## (antes) EMPEZAR ACÁ (14/12/2026, 21:00) · g47 PUBLICADA · momentos de la pelea en la Copa
- Publicado por Claude en `main`. Leer MAPA secciones 62 y 63. **Firestore: sin cambios.** Prioridad de Pablo: todo en Tocón, el 1v1 después.
- Hecho en g47: golpe final en cámara lenta con barras de cine, sello «¡K.O.!»/«¡Por puntos!», locutor de momentos, resumen de la pelea con jugada destacada.
- Herramientas: `herramientas_g47.zip` (suma `g47_copa.py` y `patch_g47_momentos.py` a lo de g46).
- **Siguiente, g48 (maqueta de diseño primero, esperar OK):** 50 puntos base estilo MU, posiciones del torneo, 10 ligas estilo El Bruto. Preguntas abiertas a Pablo: ¿los 50 puntos se suman o reemplazan los de subir de nivel? ¿cómo se sube/baja de liga y cada cuánto se reinicia?
- Ideas que Claude le propuso a Pablo (esperan su OK): pulso de hechizos (choque de rayos estilo Harry Potter que se gana por empuje), poses de victoria/burla, títulos y rachas, rival archienemigo, eventos de escenario.
- Pendiente de ChatGPT: iconos de Tormenta, Cañón del alma, Roca gigante, Muro de piedra, Planta carnívora y Torreta de cristal.

## (antes) EMPEZAR ACÁ (14/12/2026, 20:30) · g46 PUBLICADA · Copa del Tocón con combos, casteo y 13 poderes
- Publicado por Claude (commit `74b0f02`). Leer MAPA sección 62. **Firestore: sin cambios.** Prioridad de Pablo: **todo en Tocón**, el 1v1 después.
- Herramientas: `herramientas_g46.zip` (`g46_copa.py`, `g46_duel.py`, `auto46.py`, `cartas46.py` rehace las 68 cartas, `esp46.js` mide cada poder nuevo, `nucleo46.js`).
- **Siguiente, g47 (maqueta de diseño primero, esperar OK):** 50 puntos base estilo MU (fuerza/agilidad/etc., reasignables cuando quieras, mini apartado), tabla de posiciones del torneo, 10 ligas estilo El Bruto. Preguntar a Pablo: ¿los 50 puntos se suman a los de subir de nivel o los reemplazan? ¿cómo se sube/baja de liga y cada cuánto se reinicia?
- ChatGPT: iconos de Tormenta de rayos, Cañón del alma, Roca gigante, Muro de piedra, Planta carnívora y Torreta de cristal (hoy son SVG), y si quiere, arte de batalla del muro, la planta y la torreta.
- Chicos: Supernova gana 57,5 % (vigilar); `DIA_XP` de 12 a 6; escenario muy de cerca en el celu.

## (antes) EMPEZAR ACÁ (14/12/2026, noche) · g45 PUBLICADA · habilidades especiales + escenarios de la Copa
- **Publicado por Claude en GitHub** (rama `main`). El repo `mi-luciernaga/mi-luciernaga.github.io` es la fuente de verdad: clonarlo con `add_repo` (acceso `push`). Leer MAPA sección 61. **Firestore: sin cambios.**
- Hecho: las 5 habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga, Burbuja atrapadora, Urraca de luz) en Duelo y Copa + talentos Parpadeo y Manos de urraca; 6 escenarios pintados de Pablo en la Copa con decoración animada; luciérnagas más grandes y al centro, compañeros más chicos; tipo de luciérnaga en las tarjetas de rivales y bots; explicaciones para la gente nueva en el registro de la Copa y en el anuncio del Duelo; arreglo del «undefined» de la bola de luz.
- Herramientas: `herramientas_g45.zip` (`hacer_nucleo45.py` arma el núcleo de simulación para Node, `esp45.js` mide cada habilidad, `g45_duel.py`, `g45_copa.py`, `auto45.py`, `cartas45.py` rehace las cartas de `img/hechizos`). Las de g44 siguen sirviendo (`medir3.js`, `ritmo.js`, `tipos.js`).
- Siguiente (lo de antes): alas de la tienda en la pelea (pedir a ChatGPT poses sin alas), pose «lanzar el arma», equipo para lucirte, tienda (ropa, luces, 27 alas, 9 accesorios), portal de inicio con arte nuevo, Etapa 4 Desafíos + C, D5, etapa H.
- Chicos: volver `DIA_XP` de 12 a 6 cuando Pablo termine de probar; el Duelo podría usar los escenarios nuevos (hoy solo la Copa); en el celu el escenario se ve muy de cerca (es una imagen muy ancha): si Pablo quiere, pedir a ChatGPT versiones verticales; ChatGPT: 7 poses de espaldas viejas (carga, invoca, escudo, cura, suelo, festeja, def).

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (14/12/2026, 18:30) · g44 PUBLICADA · siguiente: g45 habilidades especiales
- **Publicado:** g44 está en GitHub (commit `3da1e74`, subido por Claude directo al repo; trae g42 + g43 + g44 y la limpieza de la raíz). El repo `mi-luciernaga/mi-luciernaga.github.io` es la fuente de verdad: clonarlo (`add_repo` con acceso `push`) en vez de pedir el zip del sitio.
- **Desde ahora Claude sube cada entrega directo al repo** (Pablo instaló la app de Claude en GitHub). Igual: capturas de celu y PC, qué se probó y qué no, y si cambian las reglas de Firestore, darlas completas para que Pablo las publique ANTES de subir el sitio.
- Herramientas de prueba: `herramientas_g44.zip` (scripts Playwright y de medición en `/home/claude/scripts`: `hacer_nucleo3.py`, `medir3.js`, `ritmo.js`, `tipos.js`, `mascotas2.js`, `g43_test.py`, `g43_auras.py`, `g44_raton.py`, `g44_duel.py`, `tipo_test.py`, `cofre_test43.py`…).
- **Siguiente, g45:** las 5 habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca). Los hechizos de la Copa se ganan en la Copa: van al final de `HB` (bits del código público) y a `QH`. Medir con `medir3.js`/`ritmo.js`/`tipos.js` que sigan parejas y sin spam.
- **Después:** alas de la tienda en la pelea (Pablo decidió que se vean sí o sí; pedir a ChatGPT poses sin alas); pose «lanzar el arma»; equipo para lucirte; tienda (ropa, luces, 27 alas, 9 accesorios); portal de inicio con arte nuevo + imagen para compartir e íconos; Etapa 4 Desafíos + C (maqueta primero); D5; etapa H.
- **Chicos:** volver `DIA_XP` de 12 a 6 cuando Pablo termine de probar; balance con peleas reales (Mantis gana 68 %); ChatGPT: 7 poses de espaldas viejas (carga, invoca, escudo, cura, suelo, festeja, def) con la hoja del casco de hojas como referencia, y hoja de objetos de las habilidades especiales.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 18:30) · Poses de espaldas y Bellotín herido (Arenas `g44`)
- Leer MAPA sección 60. Subir g44 (5 zips: `arenas/`, `js/`, raíz, `img/pelea/`, `img/vfx/`); trae g42 y g43 (Pablo no las subió).
- Pendiente ChatGPT: 7 poses de espaldas que faltan (carga, invoca, escudo, cura, suelo, festeja, def) y la hoja de las habilidades especiales.
- Pendiente código: g45 = habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca); volver `DIA_XP` a 6; balance con peleas reales (Mantis 68 %); limpiar raíz del repo.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 17:30) · Objetos pintados, emblemas y auras (Arenas `g43`, trae g42)
- Leer MAPA sección 59. **No subir g42: subir g43** (4 zips: `arenas/`, `js/`, raíz, `img/vfx/`).
- Hecho lo de ChatGPT de objetos/emblemas/auras. Pendiente: g44 = habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca); volver `DIA_XP` a 6 cuando Pablo termine de probar; poses de espaldas más grandes y ratón «duele» (ChatGPT); limpiar raíz del repo.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 16:00) · Tipos de luciérnaga y Tocón divertido (Arenas `g42`)
- Leer MAPA secciones 56, 57 y 58. Publicado: g42 (3 zips: `arenas/`, `js/`, raíz) si Pablo lo subió.
- Pendiente de ChatGPT (Pablo lo pide): dibujos de las ayudas del cielo (fruta, escudo de hoja, estrella fugaz, trébol), bola de luz, poción, cofre y 6 emblemas de tipo → reemplazar `dibujaCielo` y los emojis de `TIPOS`.
- Pendiente: g43 = habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca); volver `DIA_XP` a 6; revisar balance de tipos con peleas reales.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 13:00) · Copa reseteada + hechizos propios de la Copa (Arenas `g39`, trae g37 y g38)
- Leer MAPA secciones 53, 54 y 55. **No subir g38: subir g39** (6 zips por carpeta) y borrar `head-snippet.html` de la raíz.
- La Copa se resetea una vez en cada celu (`V_COPA = 2` en `js/torneo-datos.js`). La Copa tiene sus propios hechizos (`st.hs`); el Grimorio es para el Duelo.
- Siguiente: g40 = habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca). Ojo: ahora los hechizos de la Copa se ganan en la Copa; los 5 nuevos van al final de `HB` (bits) y a `QH`.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 12:30) · Compañeros de Pablo + ayudas (Arenas `g38`, trae g37)
- Leer MAPA secciones 53 y 54. g38 = choques con daño en la Copa (g37) + Mari, Hormigas, Avispón, Libélula, Mantis y Escarabajo dorado con dibujo y habilidades + ayudas pasivas de los 14 compañeros.
- Pablo sube g37 y g38 juntos (los 6 zips de g38 ya traen todo lo de g37) y borra `head-snippet.html` de la raíz.
- Siguiente: g39 = habilidades especiales (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca), aprobadas el 14/12.

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (14/12/2026, 11:30) · Choques con daño en la Copa (Arenas `g37`)
- Leer MAPA sección 53. Publicado si Pablo subió los 4 zips de g37 (vfx, arenas, js, raíz) y borró `head-snippet.html` de la raíz.
- Decidido por Pablo (14/12): choques «Normal» (50 %); Definitivo: el Espejo frena 30 % y un clon la mitad; las 5 habilidades en orden (Chasquido, Esponja de luz, Paso de luciérnaga + Parpadeo, Burbuja atrapadora, Urraca de luz + Manos de urraca); «¡Ups!» no se agregó.
- **Compañeros viejos: NO borrarlos** (hecho en g38 con sus dibujos). Pablo mandó dibujos (hojas en `herramientas_g37.zip`: hoja.png, mantis.png, mantis2.png): Mari (fuego; pone escudo a su luciérnaga y cura apenas), Hormigas (atacan muchas veces y tiran rocas), Avispón (velocidad, picadas, electricidad; envenena de a poco), Libélula (magia de agua a distancia; libertad creativa), Mantis (la mítica más poderosa; 2 hojas).
- Siguiente: g38 = los 5 compañeros con su dibujo y sus habilidades; después g39 = las 5 habilidades especiales.
- Sigue pendiente de ChatGPT: poses de espaldas más grandes para el Duelo y la pose «duele» del ratón. Limpieza de la raíz del repo (ver respuesta del 14/12).

## ⭐⭐⭐⭐⭐⭐⭐⭐⭐ EMPEZAR ACÁ (13/12/2026, 23:30) · Los 50 hechizos con el motor nuevo (Arenas `g32`)

- Leer MAPA sección 47 (y 46 para el motor). Pablo probó la Copa g30 en su sitio y le encantó («igual que la muestra»).
- g32 = todos los hechizos con efecto nuevo (Duelo y Copa), aletazos de viento/fuego/rayo/hielo, escudos que quedan puestos (burbuja de color), choques solo visuales en la Copa. El arte sigue siendo el lote 1 (recoloreado por código); cuando llegue el lote 2 de ChatGPT se cambian las piezas en `motor.js` (LOOK y piezas por código).
- Pendiente: lote 2 de ChatGPT (poses hechizo de frente/espaldas, definitivo, alas), choques reales con daño en la Copa (cambia la simulación: pedir aprobación), habilidades especiales (decisiones 6–8), limpiar la raíz del repo.
- **14/12, 11:30 · g36:** compañeros nuevos programados (Pablo dio libertad: «pulí lo que creas»), atributos como El Bruto, poses de frente del Duelo corregidas (MAPA 52). Falta de ChatGPT: poses de espaldas más grandes y la pose «duele» del ratón.
- **14/12, 11:00 · g35:** poses de perfil nuevas en la Copa (MAPA 51). g35 es acumulada (g33 + g34 + g35).
- **14/12, 10:30 · g34:** lote 2 metido en el Duelo y la Copa, poses nuevas del Duelo y paneles más chicos (MAPA sección 50). Siguiente: compañeros nuevos (sección 48), poses de perfil para la Copa (pedir a ChatGPT).
- **14/12, 09:30 · g33:** balance de las peleas en la Copa y el Duelo (MAPA sección 49). Pablo ya mandó el **lote 2** (5 hojas de objetos/definitivos/poses de definitivo y alas) y 3 hojas extra de poses de la luciérnaga (12 de frente, 15 mezcla, 34 de espaldas) para usar en los dos modos: están en `lote2/in`; siguiente entrega g34 = meterlas.
- **14/12, 09:00:** Pablo mandó los dibujos de 6 compañeros nuevos (ratón, abeja, araña, lagartija, escorpión, oruga). Pidió guardarlos y anotarlos (MAPA sección 48, `mascotas_nuevas.zip`) y seguir primero con lo pendiente (prompts del lote 2 para ChatGPT). Cuando termine eso: mostrarle la maqueta de los compañeros, pedir OK a las reglas propuestas y programarlos.

## ⭐⭐⭐⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (13/12/2026, noche) · Motor de efectos único + choques (Arenas `g30`)
**Adjuntar en el chat nuevo:** `mi-luciernaga-sitio-g30.zip` (= lo publicado si Pablo subió los 5 zips de cambios) · `reglas-firestore.txt` (sin cambios) · `MAPA_PROYECTO.md` (sección 46) · este archivo · `herramientas_g30.zip` (+ `herramientas_pruebas_7.zip` y `herramientas_h1.zip`) · las hojas nuevas de ChatGPT.
**Links:** propuesta y auditoría (doc) https://claude.ai/artifact/VTzDTt1ETAFW657ygHrxRb · maqueta de efectos https://claude.ai/artifact/RW4wLBuz1c9jDXUaSYmZdM
**Hecho hoy:** auditoría y propuesta VFX (aprobadas: motor único, choques con daño a las dos); lote 1 de ChatGPT completo (14 piezas) → `img/vfx/`; motor `arenas/vfx/` en el Duelo (23 hechizos + Cometa + aletazos de viento y fuego) y en la Copa (puente sobre `FXH`); choques en el aire en el Duelo (Kaboom, se cruzan, se anulan, parcial, rebote).
**Cómo pedirle a ChatGPT (aprendido):** grillas exactas de 2 × 2 o 3 × 3 en 1024 × 1024 (cada pieza en su celda, sin tocar el borde), secuencias en una sola imagen PNG (nunca GIF), proyectiles sin cola, lo del piso visto desde arriba, transparencia real con bordes suaves. Así el cupo gratis rinde 4 a 9 piezas por imagen.
**Pendiente, en orden:**
1. Lote 2 de ChatGPT (meteorito, hongo, raíces, tornado, salpicadura, hielo, lanza de cristal, nube, avispita, semilla/nota/campana/telaraña, girasol) y recetas para los hechizos que siguen con efectos viejos.
2. Poses de hechizo de frente y espaldas (Duelo), pose de Definitivo y cuadros sin alas → alas que se encienden y alas de la tienda en la pelea.
3. Lote 3 (defensa y cura) y lote 4 (Definitivos: Luna, Fénix, Dragón, Aurora, Árbol).
4. Choques en la Copa (evento nuevo en `simular`) y las habilidades especiales del doc (Urraca de luz, Paso de luciérnaga, Burbuja atrapadora, Chasquido, Esponja de luz; decisiones 6–8 del doc).
5. Lo que seguía: pose «lanzar el arma», los 6 compañeros, equipo para lucirte, ropa, luces, alas nuevas, portal, etapa 4, D5, H.
**Chico:** limpiar la raíz del repositorio (sobran `efectos.js`, `torneo.js`, `arenas-entrada.js` y las carpetas `pelea` y `ff`).

## ⭐⭐⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (13/12/2026, 19:20) · H1 + gestos + H3 efectos en la Copa (Arenas `g29`)
**Adjuntar en el chat nuevo:** `mi-luciernaga-sitio-h1.zip` (= lo publicado, versión g29) · `reglas-firestore.txt` (sin cambios) · `MAPA_PROYECTO.md` (secciones 43, 44 y 45) · este archivo · `herramientas_pruebas_7.zip` + `herramientas_h1.zip` · las hojas de ChatGPT nuevas que haya.
**Hecho hoy (todo con Firebase simulado):** H1 hechizos (caja del día, cofres al azar, Grimorio colección, Tu mano, Copa con todos los hechizos, «Ver otros 2 premios», límite de regalos) · 6 poses de hechizo de costado en la Copa (carga, lanzar, invocar, suelo, defensa, cura) · arreglo de cuadros que miraban al revés · armas tomadas del puño (posición medida por cuadro) · H3: motor de efectos `arenas/efectos.js` (carga con círculo mágico, viaje, impacto con destello, temblor y cámara lenta; familias fuego, hielo, ola, viento, rayo, lluvias, suelo, escudos, cura…).
**Decidido por Pablo (13/12):** en la pelea se ven **las alas sí o sí** (las de la tienda); lo demás (accesorio, traje) se decide después. Efectos «aesthetic, premium, que se sienta una batalla de verdad».
**Pendiente, en orden:**
1. **Duelo con el motor de efectos** (`FXH`) y con poses de hechizo **de frente** (rival) y **de espaldas** (tú): pedir a ChatGPT las 6 poses en esas dos vistas (mismo texto que las de perfil).
2. **Alas de la tienda en la pelea:** pedir a ChatGPT los cuadros de costado (quieta, pasos, prepara, golpe, duele, esquiva, festeja, cae y las 6 de hechizo) **sin alas**, y dibujar encima las alas compradas (`NW_WINGS` / `img/ff/ala_t_*`).
3. **Pose «lanzar el arma»** (cerbatana, bumerán, bellota).
4. **Los 6 compañeros** (oruga, escorpión, salamandra, araña, abejorro, ratón: 7 cuadros de perfil cada uno; decidir a quién reemplaza cada uno) + rana golpeada.
5. Equipo para lucirte (casco, peto, baile) después de lo de las alas.
6. Ropa nueva, luces, 27 alas más, 9 accesorios; portal de inicio, imagen para compartir e íconos.
7. Etapa 4 Desafíos + C (maqueta primero), D5, etapa H.
**Chico:** limpiar la raíz del repositorio: sobran `efectos.js`, `torneo.js`, `arenas-entrada.js` y las carpetas `pelea` y `ff` (se subieron por error a la raíz; las buenas están en `arenas/`, `js/`, `img/pelea` e `img/ff`). Verificado el 13/12 21:20: lo publicado en las carpetas correctas es igual a `mi-luciernaga-sitio-h1.zip` (g29). En las herramientas, `stats.js`/`stats2.js` usan rutas fijas (`/home/claude/sitio`).
**Subir a GitHub (aprendido el 13/12):** arrastrar carpetas desde la raíz a veces deja los archivos sueltos en la raíz. Lo seguro: un zip por carpeta con archivos sueltos, entrar a esa carpeta en GitHub (arriba debe decir `/ arenas /`, `/ js /`, `/ img / pelea /`) y recién ahí Upload files; esperar el verde entre tandas. Antes decía: siempre en una sola tanda (menos de 100 archivos) y esperar el verde. Si sale «Deployment failed, try again later», es de GitHub: Actions → Re-run.

## ⭐⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (13/12/2026, noche) · H1 hechizos (Arenas `g27`)
**Adjuntar:** `mi-luciernaga-sitio-h1.zip` (= lo publicado si Pablo subió `mi-luciernaga-h1-cambios.zip`) · `reglas-firestore.txt` (sin cambios) · `MAPA_PROYECTO.md` (sección 43) · este archivo · `herramientas_pruebas_7.zip` + `herramientas_h1.zip`.
**Hecho (H1):** se empieza con Rayo, Burbuja, Abrazo + Cometa; caja del día gratis (tabla 45/22/12/7/12/2, seguro a las 9 y en la primera); cofres con la misma ceremonia (48/26/14/6/5/1); Grimorio = colección (siluetas, pestañas, sin compra); Tu mano con lugar cerrado; Copa con todos los hechizos al azar (bits en `tz`); «Ver otros 2 premios» (30); Tienda de la Arena sin cofres ni hechizos; regalos de hechizos: 1 por semana y 1 cada 4 semanas del mismo amigo.
**Pendiente, en orden:**
1. Los 6 compañeros que faltan (Pablo pide las hojas a ChatGPT). La rana golpeada usa el cuadro de la tortuga.
2. Decisión de Pablo: ¿en la pelea se ven alas/accesorio de la tienda o «traje de pelea»?
3. H2 (10 gestos en la Copa) y H3 (efectos de los 50) cuando haya arte de pelea; equipo para lucirte (casco/peto/baile) también.
4. Ropa nueva, luces, 27 alas más, hoja 1 de accesorios.
5. Portal de inicio, imagen para compartir e íconos con la luciérnaga nueva.
6. Antes: etapa 4 Desafíos + C, D5, entregas del arte de Arenas, etapa H.

## ⭐⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (13/12/2026, 16:50) · Peleas nuevas `b1` (Arenas `g25`)
**Adjuntar:** `mi-luciernaga-sitio-l1.zip` (incluye b1) · `reglas-firestore.txt` (sin cambios) · `MAPA_PROYECTO.md` (secciones 41 y 42) · este archivo · `herramientas_pruebas_7.zip`.
**Hecho hoy:** luciérnaga pintada en toda la app (l1), 15 alas de la tienda con dibujo nuevo y saliendo de los hombros, Arenas: Copa de costado y Duelo (rival de frente, la tuya de espaldas) con cuadros pintados, 9 armas nuevas, tortuga (=escarabajo) y rana (=grillo); los otros 6 compañeros bloqueados.
**Pendiente, en orden:**
1. Los 6 compañeros que faltan (oruga y escorpión, salamandra y araña, abejorro y ratón): Pablo los pide a ChatGPT (7 cuadros de perfil). Reemplazan a abeja, mariquita, hormigas, avispón, libélula y mantis (decidir cuál a cuál). La rana golpeada salió mal (usa el cuadro de la tortuga).
2. Decisión de Pablo: ¿en la pelea se ven las alas/accesorio de la tienda o la armadura («traje de pelea»)? Opcional: poses de espaldas más grandes (se ven algo borrosas).
3. ~~**H1 hechizos**~~ HECHO (ver arriba). Antes decía: empezado y NO entregado: `work/h1/arenas-datos.js` (también en herramientas `arte_l1/arenas-datos.js`): caja del día, tabla de cofres, sin compra, bits de hechizos. Falta la pantalla de la caja, Grimorio sin compra, Tienda sin cofre, Copa con todos los hechizos (bits en `tz`), «ver otros 2 premios», límite de regalos (1 por semana, amigos distintos). Equipo para lucirte (casco/peto/baile) espera el arte de pelea.
4. Ropa nueva (hoja de 9 camisetas/sudaderas + trajes), luces con diseño propio (hoja de 12), 27 alas más (hoja de 30: nombres, rareza y precio), hoja 1 de accesorios (9 sin dibujo).
5. Portal de inicio (carrusel viejo), imagen para compartir e íconos con la luciérnaga nueva.
6. Antes: etapa 4 Desafíos + C, D5, entregas del arte de Arenas, etapa H.

## ⭐⭐⭐⭐ (antes) EMPEZAR ACÁ (13/12/2026, 12:15) · Luciérnaga nueva en toda la app (`l1`)
**Adjuntar en el chat nuevo:** 1) `mi-luciernaga-sitio-l1.zip` (= lo publicado si Pablo subió `mi-luciernaga-l1-cambios.zip`) · 2) `reglas-firestore.txt` (sin cambios) · 3) `MAPA_PROYECTO.md` (sección 41) · 4) este archivo · 5) `herramientas_pruebas_7.zip` (incluye `arte_l1/`: hojas de ChatGPT, piezas recortadas y scripts) · 6) opcional: capturas y hojas nuevas.
**Links:** prueba de la luciérnaga https://claude.ai/artifact/6hqJXVmoM2KG9wDJPehwMk · hechizos nuevos (aprobado «sí a todo») https://claude.ai/artifact/3XJh3hxg7kZ6W9h2Wa6ais
**Hecho (l1):** la luciérnaga pintada en piezas reemplaza a la vieja en toda la app (avatares con cara según ánimo, luz de 11 colores, 26 accesorios nuevos, alas que aletean; poses de Chispa en consejos, juegos y materias; Arenas: portada, rivales, Copa y vista de espaldas). Ropa vieja guardada sin dibujarse. Alas de la tienda: las 15 con dibujo nuevo; 27 alas más de la hoja 2 esperan para sumarse; con alas compradas puestas se le sacan las alas base.
**Decidido por Pablo (13/12):** «sí a todo» en hechizos (empezar con Rayo, Burbuja, Abrazo + Cometa; caja del día 12 % + 2 %, seguro a las 9; cofres 6 %; hechizos para regalar: 1 por semana de amigos distintos; equipo en la Tienda de la Arena con casco que tapa el accesorio e interruptor), pero **los gestos de batalla esperan el arte en PNG**. Lo comprado que ya tiene dibujo se ve; Arenas cambian en portada y rivales. Trajes que tapan la luz no: la panza siempre se ve.
**Ojo al subir:** la carpeta `ff` va adentro de `img` (la primera vez quedó en la raíz y no se veía nada). Subir desde https://github.com/mi-luciernaga/mi-luciernaga.github.io/upload/main/img
**Copa:** a Pablo no le gusta cómo pelean (figuras de frente con alas grandes). Le pasé un pedido para ChatGPT: piezas de costado (3/4) para animar, poses de referencia, armas y compañeros. Con eso se rehace la Copa.
**Siguiente (en este orden, salvo que Pablo diga otra cosa):**
1. Entrega **H1** de hechizos (no depende del arte): caja del día, Grimorio sin compra, Copa al azar con la lista de hechizos en el código `tz` (bits), Duelo con 4, Tienda de la Arena nueva, inicio con 3 + Cometa.
2. Ropa nueva: camisetas/sudaderas (hoja de 9, torso + brazos con guantes, cortar la panza amarilla que traen) y trajes (pedido 1 × 2 con cuello abierto y dos piernas). Decidir catálogo con Pablo (¿reemplaza las 45 prendas viejas?).
3. Luces con diseño propio (hoja de 12) y hoja 1 de accesorios comunes (9 que faltan).
4. Portal de inicio, imagen para compartir e íconos con la luciérnaga nueva.
5. Copa del Tocón con poses de costado (pedírselas a Pablo con el personaje chibi; las 3 de batalla son otro diseño) y armas/compañeros nuevos (decidir si reemplazan o se suman).
6. Pendientes de antes: etapa 4 Desafíos + C, D5, entregas 5–8 del arte de Arenas, etapa H.

## ⭐⭐⭐ (antes) EMPEZAR ACÁ (10/12/2026, 21 h) · Arenas con arte nuevo
**Adjuntar en el chat nuevo:** 1) `mi-luciernaga-sitio-g22.zip` (sitio completo = lo publicado si Pablo subió `mi-luciernaga-g22-cambios.zip`) · 2) `reglas-firestore.txt` (sin cambios) · 3) `MAPA_PROYECTO.md` (secciones 39 y 40) · 4) este archivo · 5) `herramientas_pruebas_6.zip` (incluye `arte_g22/` con su LEEME) · 6) opcional: capturas.
**Links:** propuesta (doc) https://claude.ai/artifact/YDHmxGXBbSjD4WoNY9XAuL · prueba de estilo aprobada https://claude.ai/artifact/6Xe4nzsAkgrpi4SVRsgm96
**Hecho (g20–g22, Firebase simulado):** motor de esqueleto (`arenas/arte/piezas.js`, `clips.js`, `rig.js`) en la Copa del Tocón con el look real de cada luciérnaga; las 9 armas ilustradas con su ataque, efecto e íconos nuevos; la Mantis nueva; arreglo (con OK de Pablo) para que los compañeros peleen en la Copa.
**Falta del pedido nuevo (Arenas, en este orden salvo que Pablo diga otra cosa):**
1. Entrega 4 · los otros 7 compañeros con esqueleto y 6 animaciones (Zumbi abeja, Mari mariquita, Hormigas, Pinzas escarabajo, Avispón, Libélula, Grillo), íconos nuevos en `mini('masc')`, y la base para un bestiario grande (dragones, gólems, elementales) como colección.
2. Entrega 5 · Duelo 1v1 de costado con el mismo motor (hoy es de espaldas contra frente) y El Canto con la luchadora de espaldas.
3. Entrega 6 · escenarios por capas (Tocón, claro del Duelo, cielo del Canto) con luz de borde y sombras.
4. Entrega 7 · ropa propia de luchadora para las 19 prendas legendarias y míticas, accesorios de tres cuartos y anteojos (hoy no se dibujan).
5. Entrega 8 · pulido, fluidez en iPhone (en el entorno de prueba: 24–26 cuadros/s el arte nuevo contra 32–39 el viejo, sin placa de video), íconos de hechizos.
6. Equipamiento visual sin estadísticas (cascos, armaduras, guantes, arcos; ya dibujados casco de bellota, peto, hombrera y guante en `piezas.js`): decidir con Pablo dónde se consigue y si el casco tapa el accesorio en la pelea.
7. Camino híbrido opcional: pedidos para ChatGPT en la prueba de estilo.
**Pedido nuevo de Pablo (10/12, 21:07) · hechizos (va antes o junto con la entrega 4; maqueta primero):**
- **Cada hechizo tiene que verse:** animación propia de la luchadora al lanzarlo y efecto propio del poder (hoy casi todos son una bolita de luz y se confunden con las ráfagas de alas). Que se disfrute cada poder.
- **No empezar con 10 hechizos** (hoy se empieza con 8 + Cometa): empezar con muy pocos.
- **Los hechizos no se compran:** sacar la compra del Grimorio con puntos de batalla; la tienda de la Arena vende otras cosas (proponer qué).
- **Una caja al azar por día** que puede dar cualquier cosa: lo más común, puntos de atributo (fuerza, agilidad, rapidez, vida); lo raro, hechizos. Así no se consigue todo rápido.
- A decidir con Pablo: qué pasa con quien ya tiene hechizos (no quitarle nada) y con los «hechizos para regalar» de la Tienda común (◆/♥).
- **Como en El Bruto (Pablo, 21:08):** en la Copa los hechizos NO se equipan. Todos los que la luciérnaga tiene pueden salir solos durante la pelea, al azar. Se saca la elección de 4 hechizos de «Tu defensa» para la Copa El Duelo 1v1 SIGUE con su build de 4 (decidido por Pablo, 21:09).
- **Propuesta para que no confunda (confirmar con Pablo):** una sola colección de hechizos (el Grimorio) para los dos modos, usada de dos formas: en la Copa salen solos al azar entre todos los que tienes; en el Duelo eliges 4 de esa misma colección y los tiras tú. Explicarlo en pantalla con una línea en cada modo («En la Copa tus hechizos salen solos» / «En el Duelo eliges 4 y los tiras tú»).

**Pendientes de antes:** etapa 4 · Desafíos + C (maqueta Design primero; ver «⭐⭐ (antes)» abajo) · D5 tras pruebas de Pablo en iPhone y 2 cuentas · esconder juegos que no sirven para una materia · plegar unidades terminadas · Aprendices de la Copa · progreso largo de El Canto y el Duelo · trofeos viejos · etapa H.
**Primero en el chat nuevo:** preguntarle a Pablo si subió el g22 y qué sigue (entrega 4 o etapa 4 Desafíos).

## ⭐⭐ (antes) EMPEZAR ACÁ (10/12/2026, 18 h)
- Lo publicado en GitHub = `mi-luciernaga-sitio-e3.zip` (etapas 1, 2 y 3). Pablo lo subió en 3 tandas porque GitHub acepta menos de 100 archivos por subida: **en cada entrega, armá zips de «solo cambios» de menos de 100 archivos** (y avisá el orden: primero imágenes y js/css, `index.html` al final).
- Si Pablo cuenta que algo se ve raro después de subir: Ctrl+F5 y esperar unos minutos (GitHub Pages tarda); `sw.js` v2 ya no sirve archivos viejos.
- **Siguiente etapa: 4 · Desafíos + C (corazón conectado).** Primero maqueta Design (lienzos anteriores: arranque y ropa https://claude.ai/artifact/DGkZyz1hXd7CTBk6K4REVy · puntos de batalla https://claude.ai/artifact/YW5qXsh2LaU5hrDp4NNreu), esperar el OK, después programar en 2 entregas (4a: desafíos de estudio, retos sociales por escalones 5·10·20·40, recompensa por tiempo; 4b: metas entre amigos a la vista con «qué le cuesta» solo entre amigos, frases/apoyos como regalos, avisos unificados). Pedidos de Pablo para esta etapa: misiones de las **3 monedas** (◆, ♥ y puntos de batalla) en todos lados, premios grandes y **cofres con algo dorado**, el **Gorro de aprendiz** que se gane con un desafío fácil (hoy se regala al empezar), todo «cómodo y prolijo, sin saturar»; cuidar trampas (personas distintas, topes por día), privacidad y cuota Spark. Ojo: en el A1 escondido ya existía una pestaña «Desafíos» (ids viejos): usar ids nuevos.
- Decisión que Pablo puede cambiar: los hechizos para regalar se pagan con ◆ **o** ♥ (como cualquier regalo); si quiere solo ◆, es un cambio chico en `js/hechizos-regalo.js` / hoja de regalo.
- Pendientes de antes (sin cambios): pruebas de Pablo en iPhone y con 2 cuentas → D5; esconder juegos que no sirven para una materia; plegar unidades terminadas; Aprendices de la Copa; progreso largo de El Canto y el Duelo; arena del Duelo más linda; trofeos viejos; etapa H.

## ✅ Hecho el 10/12 (noche): etapa 3 · puntos de batalla (ver MAPA, sección 38)
- Zip: `mi-luciernaga-sitio-e3.zip`. **Reglas de Firestore: sin cambios.**
- La Arena paga y cobra solo con puntos de batalla (tope 60/día); bono de bienvenida único; ◆ y ♥ para todo lo demás.
- Tienda › «Hechizos para regalar» (◆ o ♥); si ya lo tenía, la mitad en puntos de batalla.
- **Siguiente:** etapa 4 · Desafíos + C (maqueta Design primero). Pablo pidió: misiones de las 3 monedas en todos lados, premios grandes y cofres con algo dorado, el Gorro de aprendiz con un desafío fácil, retos sociales por escalones, metas entre amigos, todo «cómodo y prolijo». `st.pbh` (total de puntos de batalla ganados) sirve para desafíos de Arena.

## ✅ Hecho el 10/12 (tarde): etapas 1 y 2 de «LO PRIMERO» (ver MAPA, sección 37)
- Zip: `mi-luciernaga-sitio-e12.zip`. **Reglas de Firestore: sin cambios.**
- El «PRONTO» era la publicación de GitHub Pages todavía en curso (el commit y la captura fueron del mismo minuto) + caché; el sitio publicado ya está bien. `sw.js` v2 ya no sirve archivos viejos.
- Pantalla de carga A (Faro de luz) desde el primer instante, con **tu propia luciérnaga** desde la segunda visita; fuera «Ayuda de alemán».
- Ropa inicial **Camiseta atardecer** (la eligió Pablo); Sudadera de miel, Suéter lunita y Cárdigan turquesa gratis en el Armario y la Tienda; fuera la Camiseta Alemania (Tienda, Armario, portal, íconos, imagen para compartir).
- Pablo pidió además (para la etapa Desafíos): el **Gorro de aprendiz** que se gane con un desafío fácil (hoy se regala al empezar) y **misiones/desafíos en todos lados** para ganar puntos de tienda y cosméticos, «encajado cómodo y prolijo».
- **Siguiente:** etapa 3 · puntos de batalla. Pregunta abierta para Pablo: ¿la Arena da solo puntos de batalla, o las misiones del día de la Arena siguen dando unos pocos ◆?

## ⭐ LO PRIMERO: pedidos nuevos de Pablo (10/12/2026, 14:24) — leer antes que todo
Estado: está subido el paso 3 (Cursos listos). Pablo ya publicó las reglas nuevas. Capturas que mandó: `captura-1-pronto.png`, `captura-2-f5-negro.png`, `captura-3-tienda-arena.png`.

Trabajá por etapas como siempre (maqueta Design antes de pantallas clave, entrega con zip completo + lista de archivos cambiados + capturas celu 390 px y PC + pruebas + lo que NO probaste; reglas de Firestore completas si cambian, recordando publicarlas antes de subir el sitio). Proponé el orden y esperá el OK de Pablo antes de programar cada etapa.

### 1. Revisar primero (bugs vistos en las capturas)
- **«PRONTO» sigue en «Elegir un curso listo»** (captura 1). En el zip `orden3` ya no está (`js/materias.js?v=o3`): puede ser caché de GitHub Pages (hasta ~10 min) o que no se subió `index.html`/`js/materias.js`. Verificar en el sitio publicado (`curl`/abrir `js/materias.js` en GitHub) antes de tocar código.
- **Al entrar o tocar F5 se ve una pantalla negra con íconos gigantes sin estilo** («Sonido», «Tema», «Ayuda de alemán»; captura 2): es contenido sin CSS mientras carga. Arreglar con una **pantalla de carga linda y llamativa** desde el primer instante (CSS mínimo en línea en el `<head>`, la luciérnaga animada sobre el fondo de noche, nombre «Mi Luciérnaga»), escondiendo el resto hasta que esté listo. Que dure lo justo (no agregar espera). Y sacar el texto «Ayuda de alemán» (y cualquier rastro de alemán visible).

### 2. Ropa de la luciérnaga: fuera la bandera alemana
- La luciérnaga aparece con la **camiseta de Alemania** (franjas negra, roja y amarilla) por defecto: sacarla del todo (de la ropa inicial, de la tienda y del portal). Quien la tenga puesta pasa a la nueva ropa inicial.
- Diseñar una **ropa inicial linda, agradable para todos los gustos**: sirve para cualquier género y cualquier edad, colores cálidos y alegres que combinen con la noche, nada de banderas, marcas ni personajes conocidos. Mostrar 3–4 opciones en una maqueta Design para que Pablo elija.

### 3. Monedas: puntos de batalla solo para las Arenas
- Hoy la **Tienda de la Arena cobra con ◆** (captura 3). Pablo quiere **puntos de batalla** (moneda propia, ícono propio): se ganan en las Arenas y se gastan solo en cosas de Arena (peleas extra, segunda oportunidad, pociones, hechizos…).
- **◆ y ♥ (puntos de cariño) son para todo lo demás** (tienda, regalos, apoyo, cosméticos).
- Pensar la conversión para quien ya tiene cosas compradas o ◆ ganados en Arena (no quitarle nada a nadie) y explicarle a Pablo la propuesta antes de programar. Si cambian datos en Firestore (ranking/arena), dar las reglas completas.

### 4. Nueva sección «Desafíos» (fácil de ver y linda)
Objetivo: **obligar con cariño a estudiar y a ayudarse**, que la comunidad se mueva. Premios = **cosméticos lindos** (alas, marcos, accesorios, cajas con algo dorado), nunca cosas que den ventaja injusta.
- **Desafíos de estudio:** que de verdad sirvan (terminar lecciones, aprobar desafíos de unidad, repasar errores, racha de días, examen final de una materia…), con premios cosméticos.
- **Retos sociales por escalones**, por ejemplo:
  - Regalar 5 ítems a amigos → **caja sorpresa con algo dorado**.
  - Apoyar o felicitar 10 veces → un premio muy lindo.
  - Regalar + apoyar + felicitar 20 veces → otro mejor, y así sucesivamente (escalones 5 · 10 · 20 · 40…).
- **Metas entre amigos** (ya existe la base: «te doy estas alas si apruebas estos temas»; ver «Tus amigos te apoyan», `NW_GV`): reforzarlas y ponerlas a la vista. Quien regala elige la misión; **la app le muestra a su amigo/a qué le cuesta a esa persona** (solo entre amigos, nunca a la comunidad) y le sugiere la misión; el regalo se recibe al cumplirla. Esto es lo que mueve el intercambio en la comunidad.
- La sección se ve en el menú (entrada «Desafíos») y un resumen corto en Aprender, sin saturar: barras de progreso, el próximo premio a la vista, botón «Reclamar».
- Cuidar: **trampas** (dos cuentas regalándose entre sí: contar personas distintas, topes por día), **privacidad** (la comunidad nunca ve errores de nadie) y **cuota Spark** (contar en local/sumar en documentos ya existentes, no lecturas extra por cada acción).
- Encaja con la **etapa C · Apoyo conectado** (recompensa por tiempo, frases/apoyos como regalos, avisos unificados): hacerlas juntas o una después de la otra, como te parezca mejor, explicándoselo a Pablo.

### 5. Lo que seguía igual
- Pablo prueba en iPhone y con 2 cuentas (Cursos listos con Firebase real: compartir, elegir, denunciar) → después **D5**.
- Pendientes chicos: esconder juegos que no sirven para una materia; plegar unidades terminadas en materias grandes.
- **H · Pulido y velocidad final.**

---

## Quién soy y qué es la app
Soy Pablo (Argentina). La app habla en español global con «tú». Tengo una app web para estudiar **cualquier materia** (nació para alemán A1 con Nicos Weg; desde el 10/12 el curso de alemán está escondido y la app se arma con los PDFs/apuntes de cada persona o con «Cursos listos»): mascota luciérnaga, juegos, camino de lecciones, tienda, cuentas con Firebase (plan Spark gratuito), amigos, comunidad, rankings y regalos.

Objetivo: app social y cálida, diseño **premium, mejor que Duolingo**: espaciosa, ordenada, intuitiva, una pantalla = un propósito. Sobre todo **en celular** (iPhone, Safari). Solo tema **Noche** (oscuro). Tenés libertad creativa.

**El corazón de la app es el apoyo emocional** entre amigos y comunidad (regalos, objetos, frases, ánimo). Todo lo demás —estudio adaptable, vuelo, arenas— se conecta a eso.

## Visión completa (para que la arquitectura encaje)
- **Estudio adaptable:** los juegos y apartados absorben lo que la persona quiera estudiar (PDF, apuntes, temas propios). Primero lo probamos y pulimos conmigo; después, para cualquiera que use la app, con opción de compartir con amigos o comunidad.
- **Corazón de apoyo y comunidad:** ítems, regalos, frases y apoyos conectados con todo.
- **Portal y modos:** portal de inicio, casa del árbol (volar la luciérnaga con su ropa y alas puestas), modo vuelo para sumar puntos, y arenas/duelos con hechizos exclusivos de arena (ráfaga de viento con alas, de rayo, de fuego, de ciclón) que se compran o se regalan.

## Dónde vive
- **App:** https://mi-luciernaga.github.io/ (GitHub Pages; organización `mi-luciernaga`, repo `mi-luciernaga.github.io`, rama `main`, raíz).
- **Desde la Etapa A el sitio es una carpeta** (`index.html` + `audio/` + `js/` + `css/` + `img/`, 120 archivos desde la D3). Para actualizar: Add file → Upload files → arrastrar el contenido de la carpeta → Commit changes. Ver `GUIA_PUBLICACION.md`.
- **Firebase:** proyecto `mi-luciernaga-nw-a1`. Authentication con Correo/contraseña y Google; dominio autorizado `mi-luciernaga.github.io`.
- Confirmado con Firebase real (3/12/2026): registro con Google en PC y en el celular de un amigo.

## Concepto que NO se puede confundir: PERSONA ≠ LUCIÉRNAGA
- **Persona:** nombre real, @usuario único, foto opcional, país.
- **Luciérnaga:** la mascota, con su propio nombre. Lo que se compra con ◆ es de la luciérnaga. Ánimo, racha, podio y accesorios son de la luciérnaga, y los textos lo dicen así ("La luciérnaga de Ana subió al podio").
- Tono cálido, neutro en género, sin "en línea" (solo "activo/a hace X"). **Español global con «tú»** en toda la interfaz (nada de voseo ni expresiones argentinas; decisión del 10/12). El curso A1 de Nicos Weg queda como está (sus glosas usan «vos»).

## Estado al 8/12/2026 (tarde)
**Hecho y probado (Firebase simulado):** etapas 1, 2 y 3, A, B, Portal, D1 y **D2** (ritmo + Estudiar, Cadena de parejas, Preguntas y Lluvia con cuadernos + Tu ritmo). **Alas premium en la portada**. **Arreglo Fénix bebé**. **Luces** en vez de Fondos (`js/luces.js`, código `l:`, migración de fondos). **Colección premium v2** integrada (`js/coleccion-premium.js`): 14 trofeos redibujados (4 nuevos) y 5 Premium. Ver mapa, secciones 14, 15 y 16.

**Trofeos tanda 2 (integrada):** ballena, gatito, choco, unicornio, planeta y cofre redibujados en `gen/coleccion2.py` (que suma la tanda a `coleccion.py`); `gen/build_col2.py` ya usa `coleccion2`. Pablo: "después seguimos con los trofeos, avancemos con la app".

**Etapa D3 · HECHA y probada con Firebase simulado (8/12), esperando OK de Pablo:** 5 juegos más (Cartas misteriosas, Duelo de preguntas contra Chispa + récord, Ordená la idea, Rompecabezas del tema con láminas, Escuchá tus apuntes), Decilo en voz alta (Explicar, Pronunciar, Modo oral grabado solo en el celu), Aventuras (8 mundos escritos a mano, guardián +40 ◆ y lámina) y Láminas en Colección. Sin cambios de reglas ni de `index.html`. Ver mapa, sección 17.
Antes (maqueta): fila "Etapa D3" en el lienzo de la Etapa D (https://claude.ai/artifact/VJohEEPDXciAq4WY9MtEra): Cartas misteriosas, Duelo de preguntas (contra Chispa, luciérnaga de práctica a tu ritmo), Ordená la idea (pasos o armar definición; en idiomas, la frase), Rompecabezas del tema (cada acierto pone una pieza de un dibujo), Decilo en voz alta (Explicar con palabras clave · Pronunciar · Modo oral grabado solo en el celu), Aventuras (mapa: cada tema un lugar, guardián al final). Escuchá tus apuntes = tablero 12 de antes. Generador: `mockd3/gen_d3.py` (herramientas).
Respuestas de Pablo (8/12, 10:16) y lo que quedó decidido:
1) **Duelo de preguntas (D3):** Chispa (práctica a tu ritmo) **y** tu propio récord. Pablo pide además un modo nuevo, **Batalla de luciérnagas**, que va en su PROPIA etapa después de la D3 (primero maqueta; Pablo va a pasar "la base" en el chat nuevo: pedírsela antes de diseñar; **VESPERAL no tiene nada que ver** con esto): pelea **por turnos** estilo Pokémon contra la luciérnaga de otro usuario, **no en vivo** (asincrónica: peleás contra una "foto" de su luciérnaga —nivel, alas, luz, hechizos— que maneja la app; después a esa persona le llega "X luchó contra tu luciérnaga" con el resultado). **Hechizos** nuevos (ej.: Ráfaga de rayo, Ráfaga de fuego que sale de las alas) que se consiguen como **coleccionables**, se pueden **regalar**, y dan puntos. Más enfocado a jugar, juntar puntos y entretener; el estudio puede dar energía extra (opcional, a definir con Pablo). Pablo pide ayuda para pensar **más modos con luciérnagas de otros jugadores**.
   **Agregado (Pablo, 10:23):** le gusta sumar el **juego del Canto adaptado a la luciérnaga**, con **avispas en vez de bolitas**, y que use los hechizos. Los **hechizos = poderes**: un **tipo de ítem coleccionable nuevo**, con **muchísimos tipos** y **grados de rareza como los demás ítems** (la escalera de 7: Común… Mítica). Viven en un **apartado nuevo: Arenas** (luchas y juegos nuevos). Ojo Firestore (Spark): leer la foto del rival = 1 lectura; avisarle el resultado = 1 escritura; habrá que cambiar reglas → dar reglas completas y recordar publicarlas ANTES de subir el sitio.
2) **Rompecabezas:** decisión de Claude (Pablo: "lo que sea mejor para el usuario"): cada tema terminado da ◆ **y** una **lámina** que se guarda en Colección › Láminas, en un álbum por cuaderno (las que faltan se ven como silueta). No se regalan (son de tu estudio), se pueden mostrar en el perfil.
3) **Aventuras:** decisión de Claude: **plantillas sin IA** (funcionan sin internet, gratis, para todas las edades, sin gastar cuota y con calidad pareja). 8–10 "mundos" escritos a mano con lugares para los conceptos del cuaderno; el guardián mezcla todo el tema. La IA (solo +18) puede sumar historias más adelante, como extra.

**Falta de lo que pidió Pablo (7–8/12):**
- Redibujar con el mismo nivel los **16 trofeos que siguen con el dibujo viejo** (cupcake, globo, chocolate, girasoles, globos, pastel, mate, bombones, rosas, medalla, farol, flores, arcoiris, estrella, frasco, torta). Ya hechos en `gen/coleccion2.py` (tanda 2): ballena, gatito, choco, unicornio, planeta, cofre, los **stickers de Épica para arriba** y los **5 Premium viejos** (varita, escudo, espada, capas roja/estelar, alas de la espalda).
- **Raya en Alas de la Tienda**: en Fragmento son los destellos `p-bolt`; en Eclipse falta una captura del iPhone.

**Etapa D:** D1 ✔, D2 ✔, D3 ✔ (8/12, falta el OK de Pablo y probar voz/grabación en el iPhone). Sigue D4 (Hoy, misión, consejos, progreso, logros, avisos y regalos con cualquier cuaderno; láminas en el perfil; columna derecha de PC). Después la etapa propia de **Batalla de luciérnagas** (pedirle a Pablo «la base» antes de diseñar).
Firebase: AI Logic activado; App Check con Fraud Defense registrado, todavía sin «Aplicar» (D5).

**Pendiente de otras etapas:** probar Firebase real entre dos cuentas (incluye ver el ritmo de un cuaderno en otro dispositivo); audios de letras y frases fuera de Voces; textos persona ≠ luciérnaga; en PC la columna derecha sigue con A1 con un cuaderno elegido (D4).

**Etapa G · Arenas · maqueta publicada (8/12), esperando OK de Pablo:** lienzo https://claude.ai/artifact/FhoAb2PocZWdZ653T5rp2P (9 tableros: Arenas, Elegí rival, Tu canto de batalla, Batalla por turnos jugable, Resultado, Aviso al otro, Grimorio, Hechizo Mítico, El Canto de las avispas + 3 notas: cómo funciona, Firebase y 4 preguntas). Generador: `mockG/gen.py` (herramientas). Pablo pidió adelantar las Arenas antes de la D4. Decisiones propuestas: elemento = alas; rueda Fuego>Viento>Rayo>Agua>Fuego; brillo por turno; 5 batallas/día + 1 por ronda de estudio; defender nunca resta; aviso diario con repetición por semilla; hechizos `h:` con 7 rarezas (48 en la primera tanda); reglas nuevas `arena/{uid}` y `arena/{uid}/ev/{id}`.

**Arenas · PROTOTIPO JUGABLE (8/12, tarde):** https://claude.ai/artifact/8oRsKjksUEpY57QHLBUiQU (código en herramientas `protoG/index.html`, un solo archivo + `img/`). Pablo pidió: que se sienta premium y que vuele (luciérnaga DE ESPALDAS, alas que aletean), inspirarse en El Bruto (MyBrute) y superarlo, NO saturar de modos. Quedó: Arenas = 3 entradas (Duelo · El Canto · Tu build). **Duelo 1v1 automático y asincrónico**: cada luciérnaga deja una build (4 hechizos + 1 Definitivo) que la defiende; los hechizos salen solos con su recarga (rápidos ~10 veces por duelo, lentos 3–4); el Definitivo se carga ~16 s y lo toca la persona (el rival lo usa solo). Azar: críticos 15 %, ceguera, espejo, clones. 16 hechizos literales y locos (Ráfaga de hielo, Polvo de risa, ¡Sapo!, Hongo gigante, Avispas mensajeras…) + 4 Definitivos (Cometa, Renacer de Fénix, Luna llena, Dragón de papel). Builds guardadas (3 en el prototipo, la elegida defiende). Sin elementos en el duelo (más simple). El Canto: survivor vertical con draft de mejoras y Reina avispa. Falta: el OK de Pablo, pasarlo a la app (js/arenas.js) y reglas de Firestore.

**Arenas · ENTREGA 1 EN LA APP (8/12, 12:12):** el prototipo vive en la carpeta `arenas/` del sitio (`arenas/index.html` + `arenas/img/`, 20 imágenes). `js/arenas-entrada.js` (cargado en `index.html` después de `nw-cj`, id `nw-arenas`) dibuja un cartel grande «Arenas · NUEVO» arriba de Juegos (`#nwa-ban`) y abre las Arenas en un iframe a pantalla completa (`#nwa-ov[data-nw-ov]`; el Volver del celu lo cierra; la flecha de las Arenas manda `postMessage('nw-arenas-cerrar')`). Rivales, avisos, trofeos y ◆ son DE EJEMPLO; tu luciérnaga se ve siempre con alas Aurora. **Sin cambios en Firestore.**
**Siguiente en el chat nuevo (en este orden):**
1. Conectar las Arenas a datos reales: «foto» pública de cada luciérnaga con su build de defensa (`arena/{uid}`), rivales reales de la liga (1 consulta por día, caché), avisos al defensor (`arena/{uid}/ev/{id}`), trofeos y ◆ reales (◆ por `walletAdd`, con tope), hechizos como coleccionables `h:` (cofres, regalos). Dar las reglas COMPLETAS y recordar publicarlas ANTES de subir. Usar la ropa, el accesorio y las alas reales de cada luciérnaga (exportar partes como en `protoG/expparts.py` o dibujar con `NW_firefly`/`NW_WINGS`).
2. Pestaña propia «Arenas» en el menú del celu (Aprender · Juegos · Mi luciérnaga · Arenas · Amigos; «Más» pasa a un botón ≡ arriba) y en el menú de PC debajo de Juegos.
3. Juegos de cuadernos siempre a la vista en Juegos (aunque esté elegido Alemán A1), como en el tablero 10 del lienzo de las Arenas.
4. Lo que falta de antes: pruebas en iPhone (voz, micrófono, grabación, PDF) y Firebase real entre dos cuentas; D4; trofeos viejos; textos en español global ✔; D5; etapas C, E, F y H.

## Estado al 9/12/2026 · Arenas entrega 2 (HECHA con Firebase simulado, esperando OK de Pablo)
- Arenas conectadas a luciérnagas reales (su ropa, accesorio, luz y alas, dibujadas con el código de la app), liga con trofeos, rivales reales con caché (1 consulta por día), avisos al defensor, ◆ con tope 40/día, cofres, Grimorio (comprar hechizos con ◆), misiones del día, pestaña propia en el menú (≡ «Más» arriba en el celu) y juegos de cuadernos siempre a la vista en Juegos. Ver mapa, sección 19.
- **Pedido de Pablo (9/12, 10:14) ya aplicado:** duelo manual (vos tirás tus hechizos; recargas 10/20/40 s; Definitivo una vez con escena propia; 18 combos por marcas y cadena ×2, ×3…). El rival pelea solo con su build.
- **Reglas nuevas** (`arena/{uid}` y `arena/{uid}/ev/{id}`): publicarlas ANTES de subir el sitio.
- **Siguiente:** 1) que Pablo pruebe en el iPhone y con 2 cuentas reales; 2) maqueta del modo **Torneo** (tipo El Bruto: peleas automáticas que se miran, tu luciérnaga sube de nivel y en cada nivel elegís 1 de 2 premios —hechizo, talento pasivo, más vida/velocidad, compañero—, torneo diario de 8; usa los mismos hechizos + talentos y compañeros propios); 3) regalar hechizos; 4) lo pendiente de antes (D4, trofeos viejos, textos en español global ✔, D5, C, E, F, H).

## Estado al 9/12/2026 (tarde) · Arenas entrega 3 (HECHA con Firebase simulado)
- Pelea con cuerpo (impulso, retroceso, estelas, viento, impacto, caras sorprendida/triste), pociones de luz, capa que se mueve, cartas de hechizo con ramas y hojas, portada de Arenas ordenada (Jugar · Tu colección · Hoy), Juegos sin cartel de Arenas, Tienda de PC sin botones escondidos.
- **El Canto largo**: 18 niveles en 3 mundos con estrellas, 4 jefes distintos, 6 avispas nuevas + élites, 18 mejoras con niveles, desafío del día y modo sin fin. Ver mapa, sección 20.
- **Sin reglas nuevas** de Firestore en esta entrega (las de la entrega 2 siguen siendo las que hay que tener publicadas).
- **Siguiente:** 1) Pablo prueba en el iPhone y con 2 cuentas; 2) **Torneo** (decisiones en el mapa, sección 20): maqueta Design primero; 3) regalar hechizos; 4) lo pendiente de antes (D4, trofeos viejos, textos en español global ✔, D5, C, E, F, H).

## Estado al 9/12/2026 (noche) · lo último (ver MAPA, secciones 20 a 24)
- **App ordenada** (`js/orden-app.js`): 5 secciones iguales en celu y PC (Aprender · Juegos · Mi luciérnaga · Arenas · Amigos), «de qué va» arriba de Aprender con 3 botones redondos, Camino·Estudiar·Voces, Amigos·Ranking, menú ≡ corto, sin «Volver» en pestañas principales, Mi luciérnaga con cabecera chica.
- **Arenas**: alas comunes arregladas (aletean y se ven de espaldas), caras (sorpresa, tristeza, orgullo), carteles nuevos, Tienda sin pestañas escondidas, número de versión `?v=` en los archivos (hoy `g9`; subirlo en cada entrega).
- **Duelo 1v1 nuevo**: los hechizos se preparan (barra visible arriba: 0,65 / 0,95 / 1,3 s) y se pueden **interrumpir** (golpe de 14+ o marca que inmoviliza); **hechizos de defensa al instante** (burbuja, espejo, prisma, musgo, clones, sombra) con **defensa perfecta** si llegan justo; **esquivar** ◀ ▶ (8 s); **aletazo a mano** (tocar la arena o espacio/W/↑, cada 0,8 s) con el elemento de las alas; **Definitivo 2 veces**; la rival se defiende y esquiva sola.
- **50 hechizos** (44 + 6 Definitivos) en Grimorio, Duelo y Copa (motor general `fx`).
- **Copa del Tocón** (tipo El Bruto, `arenas/torneo.js` + `js/torneo-datos.js`): pelea automática con la luciérnaga real girada de tres cuartos, armas, compañeros, talentos, niveles 1–50, premio 1 de 2, Copa del día, colección (grilla de 50 hechizos + armas + compañeros + talentos). **Regla nueva de Firestore: campo `tz` en `arena/{uid}`** (`reglas-firestore.txt`).
- **Falta**: Pablo prueba en iPhone y con 2 cuentas · Aprendices (invitar, necesita regla) · copas en el perfil · regalar hechizos · mejorar la arena del Duelo (más linda/actual) · lo pendiente de antes (D4, D5, trofeos viejos, textos en español global ✔, C, E, F, H, pruebas de voz/micro/PDF en iPhone).

## Estado al 9/12/2026 (22 h) · lo último de este chat (ver MAPA, secciones 25 a 30)
- **Último zip**: `mi-luciernaga-sitio-identidad.zip`. Arenas en versión `g16`; identidad de la app `i1`. Las reglas de Firestore no cambiaron desde las del campo `tz` (Copa).
- **Identidad «jardín de luciérnagas» en toda la app** (aprobada por Pablo; boceto en el lienzo «Mi Luciérnaga · Identidad para toda la app», https://claude.ai/artifact/KFtoGJgNx1Wo8m6pJyiDn2): noche de bosque, luz dorada, madera en el encabezado y las barras, pergamino para lo que se lee, botones verdes, florón bajo los títulos, hojita en las secciones y clavitos de luz en las tablas. **Versión liviana en estudio**: sin adornos que se muevan. Vive en `css/identidad.css` y `js/identidad.js` (que pone el pergamino, la madera y los botones verdes en línea, porque los estilos viejos usan selectores muy fuertes). Las Arenas tienen su tema propio, más decorado (`arenas/tema.css` y `arenas/tema.js`: enredaderas, rosas, maleza y luciérnagas).
- **Copa del Tocón**:
  - Niveles 2, 3 y 4 con 3 victorias cada uno; después experiencia como El Bruto (5 + 2 × nivel).
  - Al subir, 2 premios al azar entre todo lo que falta, con peso por rareza (lo mítico sale poco, pero puede salir); se elige 1.
  - Pelea de costado (tres cuartos) con embestida cuerpo a cuerpo, sombra que sigue y escenario del Tocón.
  - Vitrinas de gemas: lo que tenés brilla; lo que falta es una silueta con «???».
- **Tienda de la Arena** (`arenas/tienda.js`), todo con ◆:
  - 3 peleas más: ◆ 25, hasta 2 por día.
  - Segunda oportunidad en la Copa del día: ◆ 40, una por día.
  - Poción: ◆ 25.
  - Cofre de hechizos: ◆ 90, hasta 2 por día.
  - Acceso al Grimorio.
- **En los modos de juego** la luciérnaga muestra su ropa, su accesorio y sus alas. **Lo Premium (capas, auras, mascotas de adorno) va solo en el perfil.** Las alas compradas se ven completas y baten lento ("las alas son lo más hermoso del juego").
- **Pablo pidió**: progresión larga en **todos** los modos de Arena (meses, nada que se termine en una semana); los modos de estudio van aparte.
- **Siguiente (propuesto a Pablo)**: D4 (cuadernos conectados con Hoy, misión, progreso, logros, avisos y regalos; láminas en el perfil; columna derecha de PC), después la etapa C.
- **Sigue faltando**:
  - Pruebas en el iPhone y con 2 cuentas reales.
  - Aprendices (necesita regla); copas en el perfil; regalar hechizos.
  - Progreso largo en El Canto y el Duelo; arena del Duelo más linda.
  - Capa de costado y arma agarrada en la Copa.
  - Trofeos viejos, textos en español global ✔, D5, Batalla de luciérnagas (pedir la base), E, F, H.
  - Actualizar el sistema de diseño guardado con la paleta nueva.

## Estado al 9/12/2026 (23:50) · Etapa D4 HECHA con Firebase simulado (ver MAPA, sección 31)
- **Último zip:** `mi-luciernaga-sitio-d4.zip`. Cambiaron: `index.html` (solo enganches de una línea) + nuevos `js/cuadernos-hoy.js` y `css/cuadernos-hoy.css` (`?v=d4`). **Reglas de Firestore: sin cambios.**
- Boceto aprobado: https://claude.ai/artifact/XnmBjpS5azphcTejG4ykQu. Pablo decidió: una sola misión por día que sigue lo elegido; láminas solo para amigos; «Qué estudio» apagado por defecto; los 4 logros nuevos.
- **Qué quedó:**
  - Plan de hoy con el cuaderno y Misión de hoy con juegos de cuadernos (◆ 15 + ♥ 3, una vez por día con A1 o con el cuaderno).
  - Consejos de Chispa.
  - «Lo que hiciste hoy» en Mi luciérnaga.
  - Mi progreso con selector A1/cuaderno.
  - Columna derecha de PC con el cuaderno.
  - Avisos de cuaderno.
  - 4 logros nuevos (Aventurera/o queda en 1/3/5 guardianes).
  - Desafío de regalo con cuaderno y «¡Tu regalo funcionó!».
  - Láminas y números en el perfil, con interruptores.
  - Estudiar con cuadernos ya cuenta para minutos, ♥ cada 10 min, misión de las Arenas, regalo del día y Constancia.
- **Falta probar:** en el iPhone y con Firebase real entre dos cuentas (el `cu` del resumen y el aviso `!C`).
- **Pendientes chicos:**
  - Momentos de cuaderno en «Para alegrar el día».
  - El Plan de hoy de A1 sigue diciendo «◆ +15» aunque ya se cobró con el cuaderno.
- **Al terminar la D (D5):** `APUNTES = True` en `build_portal_app.py` y sacar «Muy pronto» de Mis apuntes.
- **Siguiente propuesto:** D5 (biblioteca, compartir, fotos con reconocimiento de letras, IA +18) o etapa C (corazón conectado). Pendientes de antes: Aprendices de la Copa, progreso largo de El Canto y el Duelo, arena del Duelo más linda, trofeos viejos, textos en español global ✔, actualizar el sistema de diseño guardado con la paleta nueva.

## Estado al 10/12/2026 (madrugada) · navegación más rápida y cómoda (ver MAPA, sección 32)
- **Último zip:** `mi-luciernaga-sitio-nav2.zip` (incluye la D4). Cambiaron: `index.html`, `js/orden-app.js`, `js/arenas-entrada.js` (`?v=g17`) y los nuevos `js/navegacion.js` y `css/navegacion.css` (`?v=n1`), más los de la D4 (`js/cuadernos-hoy.js`, `css/cuadernos-hoy.css`). **Reglas de Firestore: sin cambios.**
- **Más rápido:** la tienda vieja escondida ya no se arma (la página pasó de 6.245 a 2.435 elementos). Los cambios de pestaña tardan cerca de la mitad, y «Probar» de 3 a 5 veces menos (medido con CPU 4×).
- **Más cómodo:**
  - Cada sección arranca arriba.
  - Las pestañas de Mi luciérnaga siempre a la vista.
  - Probador flotante en la Tienda (sin saltos, con ✕).
  - Espejito en el Armario.
  - Barra de la Tienda compacta en el celu.
- **Segunda tanda (10/12, mañana, `?v=n2`):**
  - Probar ropa, alas y luces sin redibujar la Tienda en pantalla.
  - El destello del marco da 2 vueltas y para: Mi luciérnaga ya no gasta CPU en reposo.
  - Respuesta inmediata al tocar (sin la demora del doble toque del iPhone).
- **Falta:** probar en el iPhone. Lo que queda de lentitud es el CSS acumulado (etapa H).

## Estado al 10/12/2026 · español global (ver MAPA, sección 33)
- **Último zip:** `mi-luciernaga-sitio-global.zip` (incluye D4 y navegación). **Reglas de Firestore: sin cambios.** El zip `mi-luciernaga-sitio-textos.zip` (rioplatense) quedó descartado: no subirlo.
- Toda la app habla con «tú». El curso A1 no se tocó. Persona ≠ luciérnaga en los textos sociales.
- **Orden siguiente acordado:** 1) etapa **C · Corazón conectado** (maqueta Design primero, Pablo aprueba); 2) D5, después de que Pablo pruebe D1–D4 en el iPhone y con 2 cuentas; 3) etapa H al final.

## Estado al 10/12/2026 (noche) · orden nuevo, pasos 1, 2 y 3 (ver MAPA, secciones 34 a 36)
- **Último zip:** `mi-luciernaga-sitio-orden3.zip` (incluye todo lo anterior). **Reglas de Firestore: CAMBIARON** (bloque nuevo `cursos`): publicarlas antes de subir el sitio.
- **Paso 3:** biblioteca «Cursos listos»: 5 cursos de Mi Luciérnaga (Biología básica y avanzada, Psicología básica y avanzada, Inglés básico) y cursos compartidos por usuarios (con sesión), «Compartir como curso» desde Estudiar, aviso de derechos obligatorio y denuncia.
- **Paso 1:** sin curso de alemán (escondido con `html.nw-sin-a1`), «¿Qué quieres aprender?», «Tus amigos te apoyan · Nunca estudias solo» y Recreo a la vista (no usar «Corazón» en pantalla), Ranking en el menú, «Reclamar» y titileo arreglados.
- **Paso 2:** camino por materia (unidades = temas/PDFs, lecciones Aprende · Practica · Comprueba con 80 %, desafío por unidad, examen para saltar, examen final), «Hoy» en una tarjeta, Aprender con Camino · Estudiar, «materia» en vez de «cuaderno» en pantalla.
- **Siguiente:** etapa C, D5 (tras pruebas de Pablo en iPhone y 2 cuentas) y H. Pendientes chicos: esconder juegos que no sirven para una materia; plegar unidades terminadas en materias grandes.

## Orden de etapas (acordado el 7/12)
- **A · Cimientos** ✔ · **B · Rareza** ✔ · **Portal de inicio** ✔
- **D · Cuadernos** (en curso: D1 ✔, D2 ✔, D3 ✔ el 8/12, D4 ✔ el 9/12; sigue D5). Al terminar la D: `APUNTES = True` en `build_portal_app.py` y sacar "Muy pronto" de Mis apuntes.
- **C · Corazón conectado:** recompensa por tiempo reclamable (♥ y ◆), frases y apoyos como objetos regalables, avisos unificados escuchando `NW_BUS`.
- **E · Portal y casa del árbol** · **F · Modo vuelo** · **G · Arenas y hechizos** · **H · Pulido y rendimiento final** (como antes).

## Reglas de trabajo
- Por etapas con entrega: archivos, capturas (celular 390 px y PC), resultados de pruebas y lista honesta de **lo que NO pudiste probar**. Esperá mi OK antes de pasar a la siguiente.
- Antes de programar una pantalla clave, maqueta con el tipo de artefacto **Design** y mostrámela.
- No romper ni cortar código: lo nuevo va en archivos propios dentro de `js/`; lo viejo se reemplaza recién cuando lo nuevo está probado. Comparar pantallas antes/después.
- Probá con `file://` y con servidor http.
- No digas que algo funciona con Firebase real si solo lo probaste con una simulación.
- Si cambiás datos o reglas de Firestore, dame las reglas completas y recordame publicarlas **antes** de subir el sitio.
- Cuidar la cuota gratuita (Spark): evitar lecturas innecesarias, usar caché.
- Privacidad: la comunidad nunca ve los errores de nadie; fortalezas/para mejorar solo para amigos. El mail de Google queda solo en Firebase Auth.
- Si algo es ambiguo o contradictorio, avisame en vez de adivinar.
- Entregá el sitio completo como .zip (con `index.html` en la raíz del zip) y decime qué archivos cambiaron.

## Herramientas
- Verificación: Playwright con Chrome; capturas 390 px y PC. Firebase simulado: `herramientas_pruebas.zip` (`mock_api.js`, `snap.py`, `cpu.py`…). Bloqueá `googleapis`/`gstatic`.
- Medición: CPU 4× más lenta por CDP, `TaskDuration` en 5 s de reposo **después de que termine el arranque** (con sesión, esperar ~15 s).
- Si alguna herramienta no está disponible, decímelo al principio.

## Próxima instrucción sugerida
1. Leer «⭐⭐ EMPEZAR ACÁ» y hacer la maqueta de la etapa 4 (Desafíos + C). Esperar el OK antes de programar. (Las etapas 1, 2 y 3 de «LO PRIMERO» ya están hechas y publicadas.)
2. Pendientes viejos: D5 (tras pruebas de Pablo), etapa H, Aprendices de la Copa (maqueta en el lienzo «Etapa G · Torneo»), progreso largo de El Canto y el Duelo, arena del Duelo más linda.

### Anotado para la D3 (pedido de Pablo, 7/12)
**Ojo (Pablo, 8/12):** va a haber muchos juegos más; los de la D3 son solo los primeros. Todo juego con cuadernos tiene que servir para cualquier materia, no solo idiomas.
**Voces y frases → "Decilo en voz alta", según el cuaderno:**
- Idiomas: como hoy (escuchás, repetís, te corrige la pronunciación).
- Otras materias: la luciérnaga dice "Mitocondria" y la persona explica en voz alta qué es; la app busca las palabras clave de la tarjeta ("energía", "ATP") y dice cuáles nombró y cuáles faltaron.
- Modo oral: grabarse explicando un tema entero y escucharse (queda en el celu, nadie más lo ve).
- Alemán A1 no se toca.

### Ya probado por Pablo en la web real (7/12, 22:10)
Publicó reglas y sitio D1. En PC (Brave) subió un PDF de Nicos Weg y salieron 23 tarjetas: el lector y pdf.js (`.mjs`) funcionan desde GitHub Pages. Falta confirmar: celu (Safari) y que el cuaderno aparezca en otro dispositivo (nube real).
