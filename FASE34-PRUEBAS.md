# Fases 3-4 - pruebas

## Alcance de este parche

- `main-male` y `main-female` continúan en las rutas definitivas `assets/sprites/player/` y se seleccionan desde `profile.protagonistId`.
- Combate conserva los estados `idle`, movimiento, esquivas, bloqueo, bloqueo impactado, hit, ataque ligero/pesado, victoria y derrota.
- Modos explícitos: LOOP (`idle`, `moveLeft`, `moveRight`, `frontIdle`), RANDOM (`attackLight`, `attackHeavy`, `blockHit`, `hit`) y SEQUENCE (`block`, esquivas, `lose`, `victory` y cinturones).
- Estadísticas sin Historia completada usa específicamente `front-idle` en LOOP.
- Estadísticas con Historia completada sortea UNA familia de cinturón al entrar, la reproduce una sola vez y mantiene su último frame.
- `main-male/belt-shoulder/01` y `/02` son dos animaciones independientes (`beltShoulder01` y `beltShoulder02`).
- Persistencia de género/protagonista/campeón se mantiene también tras exportar e importar partida.
- La normalización de escala existente se conserva; no se fuerza cada PNG a la altura de `idle`.

## Fuente sin PNG

El ZIP base `veladahub - 9-10 v2.zip` fue entregado deliberadamente sin los PNG de protagonistas. Por ello, el harness detecta esta condición y omite únicamente las comprobaciones físicas que requieren leer dimensiones reales de PNG.

`front-idle` se declara en cada manifest como una carpeta de frames numerados contiguamente (`01.png`, `02.png`, ...). El loader descubre y precarga los frames existentes hasta encontrar el primer número ausente, de modo que no se inventa una cantidad de frames.

## Prueba automatizada

Ejecutar:

```bash
node tools/test-phase34.mjs
```

Resultado esperado para esta fuente sin assets:

```text
16/16 phase-3/4 tests passed.
```

También ejecutar:

```bash
node tools/smoke-runtime.mjs
node tools/verify-project.mjs
```

El smoke modular debe terminar en `Sequential classic-script smoke test PASS`.

`verify-project.mjs` conserva dos fallos que ya existen en el ZIP base y no pertenecen a este parche: la referencia DOM `startupStoryVideo` y la desincronización previa de `styles.css` frente a `src/styles`. La desincronización previa de `boxing.js` sí queda corregida al regenerar el bundle desde `src/boxing`.

## Comprobaciones funcionales cubiertas

- Hombre y mujer enlazados a protagonistas estables.
- RANDOM elige una pose una vez por acción/reacción y la conserva.
- SEQUENCE se limita al último frame y no reinicia.
- `frontIdle` es LOOP y no usa Faceless.
- Campeón hombre: sorteo entre `beltVictoryRaise`, `beltShoulder01`, `beltShoulder02`.
- Campeona mujer: sorteo entre `beltVictoryRaise`, `beltIdle`, `beltShoulderIdle`, `beltShoulderRise`.
- Permanecer en Estadísticas no vuelve a sortear; reentrar sí solicita un nuevo sorteo.
- Ninguna familia de cinturón se concatena con otra.
- Perfil, género y `story.endingSeen` sobreviven recarga y export/import.
- Orden de scripts, sintaxis, bundle y layout de Estadísticas se mantienen.

## Correccion v4 de rutas de Estadisticas

- `front-idle` permanece en su ubicacion real del pack fuente: `assets/sprites/main-male/front-idle/` y `assets/sprites/main-female/front-idle/`.
- Los manifests runtime bajo `assets/sprites/player/` apuntan a esas carpetas mediante ruta relativa; no duplican PNG ni asumen que `front-idle` fue movido a `player/`.
- Se elimina la referencia opcional a `assets/audio/select/Misho Amoli.mp3` porque ese archivo no existe en la base de assets.
- `index.html` declara `assets/sprites/logo-crown.png` como favicon para evitar la peticion automatica a `/favicon.ico`.
- Cache key de esta correccion: `phase34-stats-dynamic-champion-v4`.
