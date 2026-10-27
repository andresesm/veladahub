# Refactor de mantenibilidad

## Fase 1 - fuente tematica, runtime intacto

La primera revision:

- separo el contenido de `boxing.js` en partes tematicas bajo `src/boxing/`;
- separo `styles.css` en partes tematicas bajo `src/styles/`;
- mantuvo `index.html` cargando los monolitos originales;
- retiro codigo muerto/obsoleto sin cambiar gameplay;
- agrego build, verificaciones estructurales y documentacion.

Esta fase fue validada posteriormente mediante playthrough real: el usuario confirmo que funcionaba igual que la version anterior.

## Fase 2 - runtime Boxing realmente separado

Con la fase 1 ya validada, esta revision avanza al cambio arquitectonico que se habia pospuesto por seguridad:

- `index.html` deja de cargar `boxing.js`;
- carga directamente 19 scripts clasicos bajo `src/boxing/`, en orden numerico;
- cada archivo es sintacticamente independiente;
- se retiro el IIFE que antes empezaba en el primer fragmento y terminaba en el ultimo;
- `freshStats()` se movio a `035-combat-stats.js` porque el monolito dependia de function-hoisting para usarla al crear `state`;
- no se cambio ninguna regla de gameplay, AI, audio, menus, render, save, mobile ni modos;
- `boxing.js` sigue existiendo, pero ahora es un bundle de compatibilidad generado y **no se carga durante el juego normal**;
- `styles.css` permanece como runtime CSS unico para no tocar la cascada visual ya validada.

## Por que scripts clasicos y no ES Modules

ES Modules aportarian encapsulacion mas fuerte, pero tambien cambian el modelo de carga, el scope, el acceso desde `file://` y obligarian a convertir explicitamente cientos de dependencias internas a imports/exports. Para esta fase se priorizo una separacion real de archivos con el menor cambio semantico posible.

Los scripts clasicos permiten que las declaraciones sigan compartiendo el mismo entorno global lexico, que es lo mas cercano al scope compartido del antiguo IIFE. El orden queda explicitamente fijado y verificado.

## Seguridad agregada

`tools/verify-project.mjs` ahora valida cada modulo por separado, el orden exacto de runtime, nombres top-level duplicados, DOM, roster y paridad del bundle legacy.

`tools/smoke-runtime.mjs` ejecuta secuencialmente los 19 modulos con un DOM simulado y con `init()` desactivado. De esta forma comprueba que la separacion de archivos no introdujo `ReferenceError`, redeclaraciones ni dependencias eager mal ordenadas. El startup completo sigue requiriendo los assets reales y debe validarse en navegador.

## Archivos que debes editar a partir de ahora

- roster: `src/boxing/020-fighters.js`;
- audio: `src/boxing/060-audio-system.js`;
- Quickplay/intro UI: `src/boxing/070-intro-and-quickplay.js`;
- estadisticas/medallas/Trainer Card: `src/boxing/080-medals-stats-and-trainer-card.js`;
- modos/cinematicas: `src/boxing/090-cinematics-and-modes.js`;
- AI/skills/jueces: `src/boxing/100-ai-scoring-and-skills.js`;
- lifecycle, rounds, menus y pausa: `src/boxing/110-fight-lifecycle-and-menus.js`;
- combate jugador/rival: `src/boxing/120-player-and-opponent-combat.js`;
- referee/HUD/fases: `src/boxing/130-referee-phase-and-hud.js`;
- render/game loop: `src/boxing/140-render-and-loop.js`;
- input/mobile: `src/boxing/150-input-and-mobile.js`;
- preload/startup: `src/boxing/160-loading-and-startup.js`;
- listeners/init: `src/boxing/170-init-and-bindings.js`.

No edites `boxing.js` manualmente.
