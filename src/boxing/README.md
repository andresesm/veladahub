# Runtime modular de Boxing

Desde esta fase, `index.html` carga directamente los archivos JavaScript de esta carpeta como **classic scripts** y en orden numerico. `boxing.js` deja de ser el runtime principal y queda unicamente como bundle de compatibilidad/rollback generado desde estos mismos modulos.

No se usan ES Modules, npm ni bundler. Esto conserva compatibilidad con el despliegue actual y evita introducir una herramienta de build obligatoria para ejecutar el juego.

## Regla principal

Edita los archivos `.js` de esta carpeta. El orden numerico forma parte del contrato de arranque y no debe alterarse sin revisar dependencias.

Despues de cualquier cambio:

```powershell
.\tools\build-source.ps1
.\tools\verify-project.ps1
```

`build-source.ps1` reconstruye `boxing.js` como bundle de compatibilidad y mantiene `styles.css` sincronizado con `src/styles/`. El navegador, sin embargo, ejecuta estos modulos directamente.

## Mapa rapido

| Archivo | Responsabilidad |
|---|---|
| `000-bootstrap-dom.js` | CONFIG, canvas, registro DOM y utilidades base |
| `010-run-mode.js` | Estado del modo actual |
| `020-fighters.js` | Roster, portraits, stats, traits y orden de fighters |
| `030-runtime-state.js` | Cache, volumen, estado mobile y variables compartidas |
| `035-combat-stats.js` | Factory de estadisticas requerido antes de crear `state` |
| `040-commentary-and-game-state.js` | Progreso de preload, comentarios y `state` principal |
| `050-assets-and-fighter-loading.js` | Imagenes, manifests y activacion de fighters |
| `060-audio-system.js` | Web Audio, buses, tracks, SFX, musica y crowd ducking |
| `070-intro-and-quickplay.js` | Subtitulos, portraits y selector Quickplay |
| `080-medals-stats-and-trainer-card.js` | Medallas, estadisticas, save UI y Trainer Card |
| `090-cinematics-and-modes.js` | Intro, videos, Ibai Challenge y Torre |
| `100-ai-scoring-and-skills.js` | Dificultad, jueces, traits y tactica AI |
| `110-fight-lifecycle-and-menus.js` | Reset/start/end fight, rounds, overlays, pausa y menus |
| `120-player-and-opponent-combat.js` | Inputs de combate, ataques, stamina y AI por frame |
| `130-referee-phase-and-hud.js` | Referee, floaters, fases y HUD |
| `140-render-and-loop.js` | Seleccion de sprites, render del canvas y game loop |
| `150-input-and-mobile.js` | Teclado, touch, fullscreen, wake lock y runtime mobile |
| `160-loading-and-startup.js` | Sliders, preload global y pantallas de startup |
| `170-init-and-bindings.js` | Inicializacion final y todos los event listeners |

## Por que existe `035-combat-stats.js`

En el antiguo archivo monolitico, `freshStats()` estaba declarado despues de la creacion de `state`, pero las declaraciones `function` eran hoisted por el IIFE completo. Al convertir cada area en un script independiente, esa funcion debe existir antes de inicializar `state`. Moverla a `035` conserva el comportamiento original y hace explicita la dependencia.

## Contrato de scripts clasicos

Todos estos archivos comparten el mismo entorno global lexico del documento. Por ello:

- no dupliques nombres top-level entre modulos;
- no cargues `boxing.js` junto con `src/boxing/*.js`;
- no cambies el orden de los `<script>` sin ejecutar `tools\verify-project.ps1`;
- cualquier inicializacion eager debe depender solo de archivos ya cargados;
- las funciones pueden referenciar funciones/estado de modulos posteriores siempre que no se ejecuten antes de finalizar la carga del runtime.

`tools/verify-project.mjs` valida nombres duplicados, orden de scripts, sintaxis y contratos DOM. `tools/smoke-runtime.mjs` ejecuta los modulos secuencialmente en un DOM simulado para detectar roturas de carga antes del playthrough real.
