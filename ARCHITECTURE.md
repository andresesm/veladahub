# VeladaHUB - arquitectura y guia de mantenimiento

## Estado de esta revision

La primera fase separo `boxing.js` y `styles.css` en fuentes tematicas sin cambiar el runtime. Tras validar manualmente que esa revision se comportaba igual que la build anterior, esta segunda fase convierte **Boxing en un runtime realmente modular**.

`index.html` ya no ejecuta el monolito `boxing.js`. Carga en orden los archivos de `src/boxing/`. `boxing.js` se mantiene solo como bundle de compatibilidad/rollback generado automaticamente desde esos mismos modulos.

No se introdujeron npm, framework, bundler ni ES Modules. Se usan scripts clasicos para conservar el despliegue estatico y evitar nuevas restricciones de servidor/CORS.

## Orden de arranque

El contrato de carga es:

1. `asset-config.js`: configuracion de gameplay, imagenes, audio, cinematica y modos.
2. `progression.js`: save state, perfil, estadisticas, medallas y progreso de modos.
3. `src/boxing/000-bootstrap-dom.js`.
4. resto de `src/boxing/*.js` en orden numerico.
5. `src/boxing/170-init-and-bindings.js`, que registra listeners y ejecuta `init()` al final.

El orden se valida automaticamente con `tools/verify-project.ps1`.

### Dependencia especial `freshStats -> state`

En el antiguo IIFE monolitico, `freshStats()` se beneficiaba del hoisting de declaraciones `function`, aunque su codigo aparecia despues de `state`. Al ejecutar archivos separados eso ya no es valido. Por eso `freshStats()` vive ahora en `035-combat-stats.js`, antes de que `040-commentary-and-game-state.js` cree `state`.

Es la unica dependencia eager que requirio reubicacion para separar el runtime; el resto de funciones se ejecutan despues de que todos los modulos hayan sido cargados.

## Mapa de Boxing

| Modulo | Responsabilidad |
|---|---|
| `000-bootstrap-dom.js` | CONFIG, canvas, registro DOM y helpers matematicos |
| `010-run-mode.js` | Estado mutable del modo actual |
| `020-fighters.js` | Roster, portraits, stats, traits, tamanos y orden de fighters |
| `030-runtime-state.js` | Caches, variables compartidas, mobile, volumen y runtime flags |
| `035-combat-stats.js` | Factory de estadisticas de combate |
| `040-commentary-and-game-state.js` | Progreso de preload, comentarios y `state` principal |
| `050-assets-and-fighter-loading.js` | Imagenes, manifests, cache y activacion de fighters |
| `055-player-protagonist-assets.js` | Protagonistas main-male/main-female, manifests, portraits, normalizacion de escala y activacion por perfil |
| `060-audio-system.js` | Web Audio, buses, ManagedAudioTrack, musica, SFX y crowd |
| `070-intro-and-quickplay.js` | Subtitulos, portraits y selector Quickplay |
| `080-medals-stats-and-trainer-card.js` | Medallas, estadisticas, save UI y Trainer Card |
| `090-cinematics-and-modes.js` | Intro, videos, Quickplay start, Ibai Challenge y Torre |
| `100-ai-scoring-and-skills.js` | Dificultad, jueces, skills y tactica AI |
| `110-fight-lifecycle-and-menus.js` | Lifecycle de pelea, rounds, overlays, pausa y menus |
| `120-player-and-opponent-combat.js` | Movimiento, ataques, stamina y comportamiento por frame |
| `130-referee-phase-and-hud.js` | Referee, floaters, update de fases y HUD |
| `140-render-and-loop.js` | Seleccion de sprites, render y game loop |
| `150-input-and-mobile.js` | Teclado, touch, fullscreen, Wake Lock y UI mobile |
| `155-startup-story-data.js` | Texto exacto de inicio, variantes y IDs estables |
| `157-startup-story-flow.js` | Temporizacion, fades, entradas nuevas, formulario y sincronizacion de `intro.mp4` por ID |
| `160-loading-and-startup.js` | Sliders, preload global, preload condicional de `intro.mp4` y orden de arranque |
| `170-init-and-bindings.js` | Inicializacion final y event listeners |

## Flujo principal del runtime

### Startup (fases 1-2)

- precarga los assets existentes y prepara el runtime bajo el overlay;
- aviso de IA con avance manual inmediato, sin espera minima;
- aviso de pantalla completa tambien en movil, sin copia auxiliar ni botones; se avanza con una entrada nueva tras 3 segundos;
- el consejo de audio de iOS se integra en ese aviso, sin alterar el enrutamiento de audio;
- reproduce INICIO DE JUEGO desde el Word: celdas combinadas comunes, izquierda hombre y derecha mujer, con la eliminacion editorial solicitada del `...` inmediatamente posterior a `¿Cuál es tu nombre?`;
- los renglones largos se dividen en cuadros de hasta 2-3 parrafos;
- antes del primer `{Nombre}`, solicita y guarda nombre y personaje si no hay identidad;
- en `opening.identity-ask`, `¿Cuál es tu nombre?` queda visible solo durante los primeros 3 segundos. El espacio del formulario ya esta reservado y los controles aparecen despues sin cambiar la altura ni la posicion del bloque. Mostrar los controles no cuenta como avance; en fase 2 el boton de confirmar sigue bloqueado hasta que tambien se alcance el cue del video;
- los cuadros normales esperan al menos 3 segundos visibles y despues una entrada nueva;
- los cuadros cuyo texto completo sea `...`/`…` avanzan solos a los 3 segundos, sin flecha. Ademas `opening.time-someday-echo`, `opening.time-yet` y `opening.fragility-reminder` son autoavances explicitos de 3 segundos aunque contengan mas texto;
- `opening.a-while`, `opening.a-while-only` y `opening.dream` son las excepciones explicitas de 5 segundos y tambien avanzan solas;
- cualquier otro texto que integre `...` dentro de una frase sigue siendo manual;
- los cuadros automaticos incorporan el fade-out de 0,75 s dentro de su plazo; los manuales mantienen fade-in/out de 0,75 s y esperan indefinidamente una entrada nueva despues de habilitarse;
- la flecha animada es absoluta e independiente del bloque de texto, por lo que aparecer/desaparecer no cambia la posicion de la narracion;
- en fase 2, `assets/audio/intro.mp4` se reproduce como fondo del tramo narrativo y del formulario. Cada cuadro tiene un punto de pausa configurable en `startup.storyVideo.pausePoints`, indexado por el ID estable del texto;
- un cuadro manual solo habilita la flecha/confirmacion cuando se cumplen **ambas** condiciones: el minimo visible del texto y el punto de video configurado. Al llegar al cue, el video se pausa y espera la entrada del usuario;
- un cuadro automatico tampoco muestra flecha y avanza cuando se cumplen ambos limites. Si el video llega antes, nunca acorta los 3/5 segundos; si llega despues, extiende solo lo necesario;
- ocultar la pestaña detiene tanto el tiempo visible como el video. Si el navegador bloquea autoplay, una nueva pulsacion/clic intenta reanudar el MP4 pero no se reutiliza como salto prematuro;
- al terminar, guarda `intro.completed`, detiene el video de inicio y ejecuta PRESENTA y el menu actuales;
- el menu permanece inerte y los controles de combate aislados durante todo el arranque.

Los puntos de pausa se editan en `asset-config.js` sin tocar el flujo. La tabla incluida en esta revision cubre todos los IDs narrativos y termina en 120 s. Son valores configurables de integracion; deben calibrarse contra el montaje definitivo de `assets/audio/intro.mp4` cuando se pruebe el proyecto completo con ese archivo.

En una partida nueva se reproduce la intro y se crea la identidad en el marcador correspondiente. Desde que existe cualquier nombre guardado en el formato actual, las siguientes cargas conservan IA y pantalla completa pero saltan toda la narracion directamente a PRESENTA. Ese recorrido tampoco precarga `intro.mp4`, para no descargar un asset que no se utilizara. El salto depende de la existencia del nombre, no de `intro.completed`.

La cinematica anterior al combate (`sequence.mp4`) permanece independiente y sin cambios.

### Menu

El home gestiona JUGAR, modos, Quickplay, Medallas, Estadisticas, Opciones e Informacion. Quickplay mantiene separado el fighter que se previsualiza del fighter confirmado.

### Inicio de combate

Las peleas iniciadas desde menu reproducen la cinematica completa. `REPETIR COMBATE` desde resultados es la ruta que omite la intro. Los modos especiales pueden introducir su propia cinematica antes de activar su secuencia de fighters.

### Maquina de estados de pelea

`state.phase` es la columna vertebral del combate. Los estados relevantes incluyen `menu`, `countdown`, `fighting`, `break`, `finished` y pausa gestionada mediante `pausedPhase`.

El estado mutable principal esta concentrado en `state.player`, `state.opponent`, `state.referee` y `state.stats`.

### Combate

- jugador: movimiento A/D, bloqueo S, jab J y fuerte K;
- rival: decision tactica, distancia, guardia, esquiva, ataques directos/cargados y traits ocultos;
- jueces: se derivan de las estadisticas del combate y del round;
- rounds: countdown -> fighting -> break, con el rival yendo a la esquina y regresando durante 3-2-1;
- resultado: KO o decision, luego registro en `progression.js`.

### Render

Canvas logico 960x540. El orden general es crowd -> ring -> shading -> referee -> rival -> player -> floaters. Los sprites mantienen pixel art con `imageSmoothingEnabled = false`.

### Audio

Existe un unico `AudioContext` con buses `music`, `crowd` y `sfx`. `ManagedAudioTrack` abstrae buffer Web Audio y fallback HTMLMediaElement. Los sliders controlan los buses y los niveles relativos de cada asset se aplican dentro del runtime.

### Persistencia

`progression.js` es independiente del renderer y expone `window.PUNCHHUB_PROGRESS`. Desde esta fase usa exclusivamente `streamhub:punchhub:progress:v2`, `format: punchhub-save` y `version: 6`. No lee ni migra la clave antigua; rechaza importaciones de formatos anteriores. La identidad atomica incluye `name`, `gender` y `protagonistId`. Desde las fases 3-4, `protagonistId` selecciona los sprites reales del jugador durante combate y Estadisticas. `intro` registra revision y finalizacion. Exportar/importar incluye estos campos y el progreso existente. Una importacion correcta recarga el arranque; borrar reinicia identidad, intro y progreso.

## Como agregar un fighter

1. Editar `src/boxing/020-fighters.js`.
2. Agregar una entrada a `FIGHTERS` con `id`, `name`, `stars`, `manifest`, `portraits`, `selectAudio`, `selectVolume`, `size`, `damageTaken`, `skills` y `stats`.
3. Crear/mantener su `manifest.json` en assets. El manifest inventaria sprites; gameplay/dificultad permanece en el roster.
4. Ejecutar build y verificacion.

Los estados de sprites que el runtime intenta cargar son `idle`, `block`, `moveLeft`, `moveRight`, `charge`, `attack`, `hit`, `lose`, `victory` y `cornerSit`; los obligatorios actuales son `idle`, `block`, `charge`, `attack` y `hit`.

## Como ajustar combate/AI

- numeros globales: `asset-config.js`;
- traits, scoring y decisiones tacticas: `src/boxing/100-ai-scoring-and-skills.js`;
- ataques y resolucion de impactos: `src/boxing/120-player-and-opponent-combat.js`;
- rounds/resultados: `src/boxing/110-fight-lifecycle-and-menus.js`.

Evita introducir numeros de balance directamente en funciones si pueden vivir en `asset-config.js`.

## Como agregar un modo

Los modos existentes se coordinan en `src/boxing/090-cinematics-and-modes.js` y se apoyan en `runMode`. Cualquier modo nuevo deberia:

- tener un `runMode.type` propio;
- centralizar multiplicadores/configuracion en `asset-config.js`;
- reutilizar `activateFighterById`, `startFightFromMenu`/lifecycle equivalente y la salida de `finishFight`;
- definir claramente como avanza o termina en `advanceModeAfterResult`.

## CSS

`styles.css` sigue siendo un unico runtime deliberadamente. Su cascada contiene varias capas historicas de overrides ya validadas visualmente. Las fuentes siguen separadas bajo `src/styles/`, pero `index.html` carga unicamente `styles.css` para no introducir cambios de orden/cascada en esta fase.

## Bundle `boxing.js`

`boxing.js` ya no es la fuente que debes editar y tampoco lo carga `index.html`. `tools/build-source.ps1` lo regenera envolviendo los modulos de `src/boxing/` en un IIFE. Sirve para:

- rollback rapido a un unico script;
- comparar/parchear builds antiguas;
- conservar compatibilidad con herramientas que aun esperan el archivo.

Nunca cargues simultaneamente `boxing.js` y los modulos `src/boxing/*.js`.

## Verificacion

```powershell
.\tools\build-source.ps1
.\tools\verify-project.ps1
```

La verificacion comprueba:

- sintaxis de cada modulo y del bundle;
- IDs del DOM y claves `dom.*`;
- orden exacto de scripts en `index.html`;
- ausencia de scripts duplicados;
- ausencia de nombres top-level duplicados entre modulos;
- roster clave/id;
- sincronizacion de `boxing.js` con los modulos;
- sincronizacion de `styles.css` con `src/styles/`;
- dependencia `freshStats -> state`;
- smoke test secuencial de todos los modulos con DOM simulado.
- pruebas de fase 1 con `node tools/test-phase1.mjs` (reloj determinista y almacenamiento simulado).

El smoke test no sustituye una pelea real con assets; su objetivo es detectar errores de sintaxis, redeclaraciones y roturas de orden de carga antes de abrir el juego.

## Contrato de sincronizacion de la intro

Los IDs de `155-startup-story-data.js` son el contrato estable entre texto y video. `opening.identity-wait` permanece retirado por la eliminacion del `...` posterior a la pregunta del nombre; los demas IDs no dependen de su posicion en el array. Las variantes hombre/mujer comparten el mismo ID y, por tanto, el mismo cue.

`asset-config.js -> startup.storyVideo` define:

- `video`: ruta de `assets/audio/intro.mp4`;
- `enabled`: permite desactivar la sincronizacion sin borrar la tabla;
- `preloadFully`: intenta precargar el MP4 completo antes de la narracion;
- `cueToleranceSeconds`: tolerancia de deteccion del punto de pausa;
- `pausePoints[id]`: segundo absoluto del MP4 en el que debe quedar pausado ese cuadro.

`window.PUNCHHUB_STARTUP.frames` expone los cuadros congelados. `getState()` muestra el cuadro activo y sus dos compuertas (`textMinimumReached`/`videoReady`), y `getVideoState()` expone el cue, tiempo actual y estado del video para diagnostico. El evento `punchhub:startup-frame` sigue informando cada cambio de cuadro. No existe una API publica para saltarse las compuertas.

Consulta `FASE2-PRUEBAS.md` para alcance, casos manuales y resultados de validacion de esta entrega.


## Fase 2 corrección: fondos ambientales de la intro

Se sustituyó el uso de `assets/audio/intro.mp4` por un sistema de frames PNG en `assets/intro/1.png`…`19.png`, renderizados al 50% de tamaño y 25% de opacidad sobre un fondo negro. El loop `assets/intro/loop.mp3` se reproduce en bucle con fade-in hasta 75% de volumen. Las animaciones pedidas (`1→6`, `7→8→7`, `7→10→7`, `7→11`, `12→19`) se orquestan en `src/boxing/157-startup-story-flow.js`.


### Transición final de la intro
La secuencia 12→19 ya no bloquea antes de `opening.dream`: se dispara en paralelo al cuadro `opening.a-while-only`. En ese mismo intervalo, `loop.mp3` baja a cero. Después del cuadro final hay 2 s de negro y `PRESENTA` entra durante 6 s, sincronizando opacidad visual y ganancia relativa de la música de menú.


## Fases 3-4: protagonista jugable y campeon

Los assets entregados `main-male` y `main-female` viven definitivamente bajo `assets/sprites/player/`. No forman parte de `FIGHTERS`: son exclusivamente el avatar del jugador y se resuelven desde `profile.protagonistId`.

`055-player-protagonist-assets.js` carga los manifests, sprites y cuatro portraits del protagonista. En una partida existente solo precarga el protagonista guardado; en una partida nueva precarga ambos porque el genero se elige despues de la pantalla de carga. Al finalizar el arranque, `activatePlayerProtagonist()` deja activo el bundle elegido.

El renderer usa los estados `idle`, `attackLight`, `attackHeavy`, `block`, `blockHit`, `dodgeLeft`, `dodgeRight`, `hit`, `moveLeft`, `moveRight`, `lose` y `victory`. Los ataques recorren todos sus frames segun el progreso real de la accion; las esquivas y reacciones hacen lo mismo en su ventana temporal.

Los PNG de origen no comparten la misma densidad de pixeles. `playerProtagonists.*.renderScaleByCategory` normaliza primero esas diferencias de fuente. Despues se conserva la altura relativa de cada frame dentro de su familia. Asi una pose arrodillada/derrotada sigue siendo realmente mas baja y nunca se estira artificialmente hasta la altura del idle.

En Estadisticas ya no se usa Faceless. Antes de completar Historia se muestra el `idle` sin cinturon del protagonista elegido. Cuando `story.endingSeen` queda persistido, la misma vista cambia a las animaciones de cinturon disponibles para cada genero. El estado de campeon se deriva del save, por lo que sobrevive a recargas y exportar/importar. Los portraits `selectLarge`, `hudSmall`, `badgeWin` y `badgeLose` tambien se precargan desde las rutas definitivas y quedan disponibles como fallback/UI.


### Correccion de reproduccion de animaciones de protagonistas

Los manifests de `main-male` y `main-female` declaran ahora `animationModes` por categoria. `loop` cicla mientras el estado permanezca activo; `random` sortea una sola pose al iniciar cada accion/reaccion y mantiene esa pose hasta terminar; `sequence` recorre los frames en orden una sola vez y, mientras el estado continue, conserva el ultimo frame. Ataques, `blockHit` y `hit` son `random`; idle y movimiento son `loop`; bloqueo, esquivas, resultados y todas las animaciones de cinturon son `sequence`. Estadisticas reproduce la coreografia de cinturon una sola vez y queda en su ultimo frame.
