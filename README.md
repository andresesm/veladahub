> **GitHub Pages:** consulta [README-PAGES.md](README-PAGES.md) para publicar el borrador y verificar las rutas.

# StreamHUB Boxing Prototype v0.9

Proof of concept privado del minijuego de La Velada StreamHub.

## Estado de esta revision

- Canvas logico 16:9 de 960x540, escalado de forma responsive dentro del bloque del juego.
- Escenario separado en `people1/2/3.jpg` + `ring.png`.
- Menu principal con JUGAR, CAROLA, dificultad, OPCIONES e INFORMACION.
- INFORMACION tiene dos paginas navegables, boton VOLVER arriba a la izquierda y `logos.png` centrado en la parte inferior.
- Los sliders de MUSICA, PUBLICO y EFECTOS ya controlan volumen real y se sincronizan entre menu y pausa.
- `P` pausa/reanuda. El menu de pausa conserva REANUDAR, OPCIONES y VOLVER AL MENU.
- Intro del rival seleccionado mediante `assets/audio/sequence.mp4` cada vez que se inicia una pelea desde el menu principal. El menu cierra a negro, reproduce el MP4 y al final revela el combate mediante un flash inverso blanco -> juego. `REPETIR COMBATE` desde el resultado final es la unica ruta que omite la intro.
- El MP4 se intenta precargar antes de habilitar JUGAR para reducir el riesgo de buffering durante la cinematica.

## Audio

- `Crowd.aac` reemplaza el antiguo `fight.mp3` como ambiente continuo del publico.
- `Charge1/2/3.mp3` se seleccionan al azar cuando el rival prepara un ataque.
- `block1/2/3.mp3` se seleccionan al azar para cualquier bloqueo, tanto del rival como del streamer.
- `jab1/2.mp3` se usan al azar en golpes suaves de cualquiera de los dos peleadores.
- `hard.mp3` se usa para golpes fuertes de cualquiera de los dos peleadores.
- `dodge1/2.mp3` se seleccionan al azar solo cuando el streamer consigue una esquiva.
- Al quedar menos de 50% de vida por primera vez, el publico baja 30%, `shout.mp3` suena al 50% y al terminar se restaura el ambiente.
- `pause.mp3` suena al 40% al entrar en pausa.
- `clapper.mp3` suena una vez cuando quedan 11 segundos de cada round.
- `bell.mp3` reemplaza a `bell.wav` y suena al 65% del slider EFECTOS al iniciar cada round.
- `Bellend.mp3` suena al 65% del slider EFECTOS al finalizar cada round.
- `countgo.mp3` suena al 40% del slider EFECTOS desde que aparece el `3` del conteo.
- `win.mp3` y `lose.mp3` se mantienen sin cambios.

Todos esos niveles relativos se multiplican por los porcentajes que el jugador haya elegido en los sliders.

## Controles

- A / D: movimiento lateral.
- S: cubrirse.
- J: jab.
- K: golpe fuerte.
- P: pausar / reanudar.

## Assets

Consulta `ASSETS.md` para nombres y rutas exactas.

### Nuevo set visual del jugador

- `idle-1.png` a `idle-4.png` conservan el loop de espera actual.
- A/D usan primero `dodge-left.png` / `dodge-right.png`; si se mantiene la tecla, cambian a `walkL.png` / `walkR.png` tras `game.playerDodgeToWalkSeconds` (0.16 s por defecto).
- S muestra `block.png`; un impacto bloqueado muestra `block-hit.png` durante la reaccion.
- Los impactos normales eligen una sola variante aleatoria entre `hit-1.png` y `hit-2.png`.
- J elige una sola variante aleatoria entre `jab-1.png` y `jab-2.png`.
- K elige una sola variante aleatoria entre `hard-l.png` y `hard-2.png`.
- La variante se fija al comenzar el golpe/impacto para que el sprite no cambie aleatoriamente en cada frame de render.

## HUD, narracion textual y audio de rounds

- El viewport 16:9 mantiene la misma posicion al iniciar el combate: el HUD aparece debajo del canvas, por lo que ya no desplaza la vista del juego.
- Las notificaciones de combate aparecen superpuestas en la parte superior del juego. Se generan como comentarios textuales aleatorios atribuidos a Ibai, Luzu o Reven y se desvanecen progresivamente.
- Estas lineas son texto de ambientacion del juego; no reproducen voces ni audios de los comentaristas.
- La campana inicial usa `bell.mp3` al 65% del slider EFECTOS.
- `Bellend.mp3` se reproduce al terminar cada round al 65% del slider EFECTOS.
- `countgo.mp3` comienza junto al numero `3` del conteo al 40% del slider EFECTOS, sin retirar los sonidos existentes del inicio del round.

## Ajustes de intro, publico, rival y replay

- Durante `sequence.mp4` aparece un control `MANTEN 3s PARA SALTAR` en la esquina inferior derecha. Solo salta si se mantiene presionado durante 3 segundos completos; soltar antes reinicia el progreso.
- El ambiente continuo `Crowd.aac` usa ahora un gain interno de `0.75`, es decir, suena 25% mas bajo que antes y ese factor se multiplica por el slider PUBLICO elegido por el jugador.
- Las lineas de Ibai, Luzu y Reven usan el nombre del fighter activo definido en `FIGHTERS`; la misma identidad se usa tambien para los subtitulos dinamicos de la intro.
- `REPETIR COMBATE` reconstruye completamente el estado de la pelea, detiene sonidos transitorios previos, reinicia el reloj del loop y vuelve a lanzar el countdown desde cero.
- El game loop agenda el siguiente frame antes de actualizar/renderizar y captura errores recuperables, evitando que un fallo aislado deje un replay congelado en el conteo.


### Subtítulos de `sequence.mp4`

La introducción usa una línea de tiempo integrada en `asset-config.js`, basada en timecode `HH:MM:SS:FF` a 30 fps. Los textos se muestran con el mismo lenguaje visual que los comentarios de combate. `{opponent}` se resuelve desde el rival seleccionado en el menú y `{streamerName}` usa `(inaudible)` en esta build; una integración futura puede inyectar `window.STREAMHUB_STREAMER_NAME`.

El sonido `pause.mp3` ahora se corta y vuelve a `0:00` inmediatamente al reanudar el combate o al abandonar la pausa para regresar al menú principal.

## v0.9 - primer fighter por manifest

CAROLA es el primer rival migrado a la estructura `assets/sprites/fighters/<id>/manifest.json`.
El roster, estrellas y stats de gameplay viven en `src/boxing/020-fighters.js` dentro de `FIGHTERS`.
El `manifest.json` solo inventaria sprites; no contiene dificultad ni reglas de combate.

Esta entrega NO incluye los PNG de CAROLA ni el resto de `assets`; solo incluye el manifest en su ruta final.
Copia el contenido de `Carola.zip` dentro de `assets/sprites/fighters/carola/` respetando sus subcarpetas.


## Resultado del rival

Cuando el jugador gana, el rival usa una sola imagen elegida al azar entre las disponibles en `sprites.lose` del manifest. Esa imagen queda fija durante el resultado; no se recorren todas las variantes como una animacion.


## Quickplay: seleccion en dos pasos

- Mouse o WASD mueve el cursor de vista previa sin cambiar el rival confirmado.
- El rival confirmado queda marcado de forma persistente. Si la vista está sobre otro rival, el botón muestra `SELECCIONAR`; si está sobre el rival confirmado, muestra `JUGAR`.
- `ENTER` o `ESPACIO` ejecutan la misma acción del botón para permitir el flujo completo por teclado.
- Al confirmar un rival, `victory` se reproduce una sola vez como SEQUENCE exclusivamente dentro del preview de Quickplay; después vuelve al `idle` en LOOP. Esto no cambia la regla de gameplay: `victory` sigue siendo RANDOM_POOL durante el combate.
- Cada fighter puede declarar `selectAudio` justo debajo de `manifest`. Esos clips pertenecen a EFECTOS y se esperan bajo `assets/audio/select/`.

## Canales de audio

La mezcla queda centralizada en tres canales: `music`, `crowd` y `sfx`. Los sliders del menú y de pausa permanecen sincronizados y ahora actualizan también audios que ya estén reproduciéndose. `sequence.mp4`, `win.mp3`, `lose.mp3` y `menu.mp3` pertenecen a MUSICA; `Crowd.aac` y `shout.mp3` a PUBLICO; el resto de sonidos de combate, interfaz y selección pertenecen a EFECTOS. `menu.mp3` es opcional para no bloquear builds que todavía no lo incluyan.


## Controles Quickplay / Intro (actualizado)
- W/A/S/D mueve el cursor de Quickplay. J o K ejecutan SELECCIONAR/JUGAR segun el estado actual. Enter/Espacio siguen disponibles.
- Click sobre la foto/casilla del creador preselecciona ese personaje; click sobre la previsualizacion grande tambien puede preseleccionar al personaje visible.
- Durante sequence.mp4, mantener W, A, S, D, J o K durante 3 segundos activa el mismo salto que mantener pulsado el control visual. Al soltar antes de 3 segundos se cancela.

## Personalizacion de tamano y anti-spam

Cada entrada de `FIGHTERS` en `src/boxing/020-fighters.js` dispone de `size`. `1` mantiene el tamano normal, `1.15` renderiza al rival un 15% mas grande y `0.90` un 10% mas pequeno. El escalado se aplica al gameplay y al preview de Quickplay manteniendo los pies anclados al suelo.

Los cooldowns globales del jugador se ajustan en `asset-config.js`: `playerSideSwitchCooldownSeconds` limita cambios A/D consecutivos, `playerBlockCooldownSeconds` limita defensas consecutivas y `playerSameAttackCooldownSeconds.left/right` agrega un tiempo extra despues de cada J/K antes de permitir repetir ese mismo golpe. J y K usan cooldowns separados y la estamina sigue siendo un requisito adicional independiente.



## Ajustes v5

- Los audios de seleccion de Quickplay usan `selectVolume` por personaje. El valor base es `0.60`; Westcol conserva `1.00`. El slider de EFECTOS sigue actuando como volumen maestro de esta categoria.
- Los valores de dano flotantes muestran un maximo de dos decimales y permanecen opacos durante la mayor parte de su vida para mejorar la lectura sin aumentar el tamano del texto.
- El conteo visual de los ultimos 10 segundos del round se dibujo mas abajo para separarlo de los comentarios de combate.

## Medallas, portraits y save state

Esta build incorpora `progression.js` para progreso persistente con `localStorage`, el menu MEDALLAS y un primer borrador exportable de FIGHTERCARD.
Los portraits de cada oponente se declaran en `src/boxing/020-fighters.js` bajo `FIGHTERS.<id>.portraits` y se colocan junto al manifest del personaje en una carpeta `portraits/`.
Consulta `ASSETS.md` para las rutas y nombres exactos.

## Borrador v0.11 - Estadisticas, perfil y partida portable

- El boton ESTADISTICAS aparece debajo de MEDALLAS en el menu principal.
- MEDALLAS ya no muestra el boton de descarga de Fightercard en esta build; la funcion de generacion sigue conservada en `src/boxing/080-medals-stats-and-trainer-card.js` para retomarla despues.
- Debajo del nombre/estrellas del oponente inspeccionado en MEDALLAS se muestra su record individual `xWyL`.
- ESTADISTICAS muestra record global, mejor K/O, cantidad total de combates iniciados (incluye abandonados), wins perfectas y medallas obtenidas.
- El lado derecho usa provisionalmente el `idle` LOOP de Faceless como avatar del jugador.
- El nombre del jugador se guarda en la partida. Si el save no tiene nombre, se solicita una sola vez entre el aviso de IA y la pantalla PRESENTA. Se permiten letras, numeros y espacios, con maximo de 25 caracteres.
- El nombre puede editarse desde ESTADISTICAS. La pantalla de edicion usa el mosaico del menu y contiene solo el campo de texto y CONFIRMAR.
- EXPORTAR PARTIDA descarga un archivo `.shub`. Internamente sigue siendo JSON legible.
- IMPORTAR PARTIDA acepta `.shub`/JSON y normaliza saves antiguos. La clave de `localStorage` permanece estable para conservar compatibilidad.
- El schema de progreso pasa a `version: 2`; saves v1 se migran por normalizacion conservando record, medallas, tiempos y progreso por fighter.

## Draft v8: estadisticas, Torre e Ibai Challenge

- Estadisticas ahora guarda el rival contra el que mas combates se han iniciado, incluyendo combates abandonados.
- El nombre del jugador sigue guardado en el save; el boton de edicion permanece implementado pero oculto.
- BORRAR PARTIDA elimina el save local y recarga para volver al flujo inicial de creacion de nombre.
- Ibai Challenge usa `assets/audio/ibaichallenge.mp4` y encadena `ibai1` -> `ibai6`. El primer rival usa dificultad base y cada rival posterior suma +5% acumulativo; el sexto llega a +25%.
- Torre selecciona un rival aleatorio por piso. El piso 1 usa dificultad base y cada piso posterior suma +3% acumulativo. La run termina con la primera derrota.
- El save schema v3 conserva compatibilidad con saves anteriores y anade conteo de combates por fighter, mejor tiempo del Ibai Challenge y mejor cantidad de rivales derrotados en Torre.


## v0.13 draft
- Ibai Challenge now stores the furthest reached rival (1-6) and hides accumulated difficulty text between fights.
- Tower result screens hide difficulty math and use `DESAFÍO DE LA TORRE`; statistics show `NO JUGADO` or `PISO N`.
- Tower grants a hidden +1.5% player damage boost for each current floor while opponent scaling remains +3% per floor after floor 1.
- Fighters expose `damageTaken` in `src/boxing/020-fighters.js` (`1.00` normal, `1.05` = receives 5% more player damage) across every mode.
- Blocking fully disables lateral walking.
- Save deletion uses an in-game confirmation screen instead of `window.confirm`.
- Images/canvas are protected against browser drag-out behavior.

## Web fullscreen, movil y PWA

- La pagina ya no muestra el tutorial inferior: el viewport se dedica al juego.
- En escritorio el escenario 16:9 crece de forma responsiva hasta un maximo visual de 1920x1080.
- En movil se mantiene el mismo canvas/logica de combate, con controles tactiles superpuestos.
- Movil en vertical queda bloqueado por una pantalla de rotacion; horizontal habilita el acceso al juego.
- El boton inicial intenta fullscreen y `screen.orientation.lock('landscape')` cuando el navegador lo permite. Si no lo permite, el juego continua en horizontal dentro del viewport.
- Se solicita Screen Wake Lock durante combate cuando esta disponible.
- `manifest.webmanifest` permite instalar la misma web como PWA/standalone. No se incluye cache offline ni Service Worker en esta fase, por lo que no existe una segunda build del juego ni se duplican assets.
- La PWA usa `assets/sprites/logo-crown.png` como icono de instalacion.

## v0.9.6-mobile

- Estadísticas en móvil: lista superior desplazable sin scrollbar y acciones Exportar/Importar/Borrar siempre visibles.
- Título de Estadísticas centrado y etiquetas ligeramente más grandes en teléfono.
- Opciones móviles separadas en JUEGO y SONIDOS.
- JUEGO permite ajustar tamaño/opacidad de controles, tamaño del HUD y vibración; se guarda en localStorage.
- Medallas: preview derecho reducido para dejar más espacio al nombre/record.
- Pantalla inicial móvil: añade IGNORAR para jugar sin solicitar fullscreen.

## Ajustes mobile UI v3

- Estadísticas en móvil: 4-5 filas visibles con desplazamiento vertical local sin barra; botones Exportar/Importar en primera fila y Borrar partida en segunda, siempre visibles.
- Opciones móviles: paneles enmarcados con estilo del juego.
- Pausa móvil: acceso a JUEGO (tamaño/opacidad de controles, tamaño HUD, vibración) y SONIDOS durante el combate.
- Introducción: control visible `SOSTÉN PARA SALTAR` con tipografía aumentada.
- Volver al menú desde una pelea: confirmación ingame en escritorio y móvil antes de abandonar el combate.


## v0.9.8-mobile

- En Estadísticas, el nombre del jugador se muestra debajo del sprite y con mayor tamaño.
- La lista móvil de estadísticas mantiene el scroll invisible y añade indicadores dinámicos arriba/abajo cuando existen más filas fuera de vista.
- Se aumenta el aire superior de la pantalla de Estadísticas y el bloque fijo Exportar/Importar/Borrar queda ligeramente más alto.
- El texto de salto de intro pasa a `MANTÉN PARA SALTAR` con mayor tamaño sin agrandar el botón.
- Los controles A/B/START se desplazan ligeramente hacia arriba y hacia la izquierda en landscape móvil.

### v0.9.9-mobile
- Estadísticas móviles: tipografía y preview del jugador ampliados sustancialmente, manteniendo scroll local.
- Escritorio: eliminado el límite fijo 1920x1080 del contenedor 16:9.
- Menús/HUD de escritorio ahora escalan con la altura de la pantalla para mejorar lectura en 1080p, 1440p y superiores.

## v1.0.0-mobile - menu compacto, transición entre rounds y referee expresivo

- En teléfono, el menú principal usa dos columnas para ocupar menos altura y dejar más visible el fondo; el logo crece proporcionalmente.
- Entre rounds, el rival se fija en el extremo izquierdo con `cornerSit`; al terminar el descanso entra en una fase `roundEntry`, vuelve al centro usando `moveRight` y solo después comienza el conteo del siguiente round.
- El referee usa `three.png`, `two.png`, `one.png` durante el conteo y `fight.png` al arrancar el round.
- Durante la pelea alterna expresiones ambientales (`serious`, `brows`, `alert`, `blink`) y reacciona a bloqueos, golpes fuertes, contras, esquivas y resultados. Las variantes `happymax` y `suprisemax` se reservan para momentos de mayor intensidad.

## Audio runtime (1.0.2-audio)

- Short audio assets are decoded into Web Audio `AudioBuffer`s when possible.
- MUSIC / CROWD / SFX use independent Web Audio gain buses, so the three existing sliders control real output gain.
- `navigator.audioSession.type = "ambient"` is requested when the Audio Session API exists, allowing iOS to mix Velada with audio from other apps.
- The shared cinematic video is routed through the MUSIC Web Audio bus when supported.
- AudioContext resume is retried on real pointer/touch/keyboard gestures for mobile browser autoplay policies.
- Codec decode failures fall back to an `HTMLMediaElement` routed through the same Web Audio bus when possible.
- iPhone/iPad users see a one-time selector/silent-mode notice immediately after asset loading.


## 1.0.3-trainer

- PRESENTA usa `assets/sprites/logoc.png`.
- Música de menú en `assets/audio/menu.aac`, con ganancia base 0.55 y solo activa en menú/submenús.
- Botones de menú reproducen `assets/audio/click.mp3` por el bus SFX.
- Estadísticas incorpora `DESCARGAR TRAINER CARD`, que exporta un PNG 1600x900 con nombre de la partida, estadísticas, las 12 medallas con nombre, URL del sitio, `logoc.png` y versión del juego.

---

## Refactor de mantenibilidad de fuente

`index.html` carga ahora directamente los módulos clásicos de `src/boxing/` en orden numérico. El antiguo `boxing.js` ya no forma parte del arranque normal: se conserva como **bundle de compatibilidad/rollback**, generado desde los mismos módulos. `styles.css` continúa siendo el runtime CSS único para preservar estrictamente su cascada actual y se reconstruye desde `src/styles/`.

No se añadieron npm, frameworks, ES Modules ni dependencias de build obligatorias. El juego sigue pudiendo desplegarse como archivos estáticos.

Después de modificar código de boxing o estilos:

```powershell
.\tools\build-source.ps1
.\tools\verify-project.ps1
```

La verificación incluye sintaxis de cada módulo, orden de carga, contratos DOM, nombres top-level duplicados, sincronización del bundle legacy y un smoke test de carga secuencial sin assets.

Consulta `ARCHITECTURE.md` para el mapa completo y `REFACTOR-NOTES.md` para las decisiones de esta revisión.
