# Assets esperados - v0.9

## Escenario 16:9

```text
assets/sprites/
|- menu.png
|- logoc.png
|- logos.png
|- ring.png
|- people1.jpg
|- people2.jpg
`- people3.jpg
```

- `menu.png`: fondo del menu principal.
- `logoc.png`: logo principal del menu.
- `logos.png`: logo pequeno usado al pie de INFORMACION.
- `people1.jpg` a `people3.jpg`: frames del publico, rotados automaticamente.
- `ring.png`: capa del ring dibujada por encima del publico.
- La posicion actual del publico usa `game.crowdBottomYRatio: 0.66`.
- Los fondos pueden tener cualquier resolucion natural preparada para 16:9.

## Streamer / jugador

```text
assets/sprites/player/
|- idle-1.png
|- idle-2.png
|- idle-3.png
|- idle-4.png
|- dodge-left.png
|- dodge-right.png
|- walkL.png
|- walkR.png
|- block.png
|- block-hit.png
|- hit-1.png
|- hit-2.png
|- jab-1.png
|- jab-2.png
|- hard-1.png
`- hard-2.png
```

Logica visual del jugador:

- A/D muestran primero `dodge-left.png` / `dodge-right.png`. Si la tecla sigue pulsada durante `game.playerDodgeToWalkSeconds`, cambia a `walkL.png` / `walkR.png`.
- `block.png` se usa al mantener S; si entra un golpe mientras se bloquea, se muestra temporalmente `block-hit.png`.
- Un golpe recibido sin bloqueo elige al azar entre `hit-1.png` y `hit-2.png` una sola vez por impacto.
- J elige al azar entre `jab-1.png` y `jab-2.png` una sola vez por ataque.
- K elige al azar entre `hard-l.png` y `hard-2.png` una sola vez por ataque.
- Los antiguos `punch-left.png`, `punch-right.png` y `hit.png` ya no son referenciados por el runtime.

## Enemigo

```text
assets/sprites/opponent/
|- block.png
|- hit-1.png
|- hit-2.png
|- idle-1.png
|- idle-2.png
|- idle-3.png
|- idle-4.png
|- prep-1.png
|- prep-2.png
`- punch.png
```

## Referee

```text
assets/sprites/referee/
|- walk.png
|- stand.png
`- fight.png
```

## Audio nuevo

Los nombres son sensibles a mayusculas/minusculas en hosting Linux.

```text
assets/audio/
|- bell.mp3
|- Bellend.mp3
|- countgo.mp3
|- Crowd.aac
|- shout.mp3
|- pause.mp3
|- clapper.mp3
|- Charge1.mp3
|- Charge2.mp3
|- Charge3.mp3
|- block1.mp3
|- block2.mp3
|- block3.mp3
|- jab1.mp3
|- jab2.mp3
|- hard.mp3
|- dodge1.mp3
|- dodge2.mp3
|- win.mp3
|- lose.mp3
`- sequence.mp4
```

### Mezcla

Los porcentajes internos se multiplican por el slider del jugador:

- `PUBLICO`: controla `Crowd.aac` y `shout.mp3`.
- `EFECTOS`: controla campana, cargas, bloqueos, golpes, esquivas, pausa, clapper y los audios de selección de personaje.
- `MUSICA`: controla `menu.mp3`, `win.mp3`, `lose.mp3` y el audio integrado de `sequence.mp4`.
- Al bajar de 50% de vida por primera vez en una pelea, `Crowd.aac` baja al 70% de su nivel actual mientras `shout.mp3` se reproduce al 50% del slider PUBLICO. Luego vuelve al 100% del nivel elegido por el jugador.
- `pause.mp3` se reproduce al 40% del slider EFECTOS.

## Intro MP4

`assets/audio/sequence.mp4` debe ser 1920x1080 (16:9). La intro se reproduce siempre que el combate se inicia desde el menu principal. La unica excepcion es `REPETIR COMBATE` desde la pantalla final, que inicia directamente el rematch.

Flujo:

```text
MENU -> VIGNETTE A NEGRO -> sequence.mp4 -> BLANCO -> FADE BLANCO A PELEA
```

El video se intenta precargar por completo antes de habilitar JUGAR. Si la precarga completa no es posible (por ejemplo al abrir el proyecto con `file://`), el motor usa la ruta del video directamente y conserva un fallback para no bloquear el combate.

## Encuadre y escalado

La resolucion logica del juego se controla con:

```js
game.canvasWidth
game.canvasHeight
```

Las alturas visuales de personajes se controlan con:

```js
game.spriteRender.playerHeight
game.spriteRender.opponentHeight
game.spriteRender.refereeHeight
```

## Sonidos de round adicionales

- `bell.mp3`: campana de inicio de round, al 65% del slider EFECTOS.
- `Bellend.mp3`: campana de fin de round, al 65% del slider EFECTOS.
- `countgo.mp3`: arranca al mostrarse el `3` del conteo, al 40% del slider EFECTOS.
- `bell.wav` queda obsoleto y ya no es referenciado por el runtime.

## Mezcla de publico y selector de rival

El ambiente base aplica un factor interno adicional:

```js
audioMix.crowdBaseGain = 0.75
```

Por ejemplo, con el slider PUBLICO al 80%, `Crowd.aac` se reproduce normalmente al 60% efectivo antes de cualquier duck temporal (`0.80 x 0.75`).

El rival actualmente seleccionado se describe en el boton del menu mediante:

```html
data-opponent-id="carola"
data-opponent-name="CAROLA"
```

El runtime sincroniza esos atributos desde el fighter activo registrado en `src/boxing/020-fighters.js`. Los comentarios narrados y los subtitulos dinamicos de la intro toman su identidad desde ese registro.

## Saltar intro

El boton inferior derecho de la intro requiere mantener pulsado durante `intro.skipHoldSeconds` (actualmente 3 segundos). Un click rapido no omite el video.


## Subtítulos de la intro

No se requiere un archivo SRT adicional en producción: los tiempos y textos de `sequence.mp4` están declarados en `asset-config.js` dentro de `intro.subtitles`. El formato de tiempo es `HH:MM:SS:FF` a 30 fps.

## Fighters por manifest

Primer fighter integrado:

- `assets/sprites/fighters/carola/manifest.json`

Los PNG esperados son los definidos por ese JSON. Los archivos binarios de CAROLA no se incluyen en esta entrega.


## Resultado LOSE aleatorio

Al perder el rival, el runtime elige una sola imagen al azar de `sprites.lose` en su `manifest.json` y la mantiene durante la pantalla final. No reproduce todos los sprites de LOSE como una secuencia.


## Audio de menu y seleccion de personaje

La build reconoce `assets/audio/menu.aac` como música de menú. Es un asset opcional: si aún no existe, la carga inicial continúa normalmente.

Los clips de confirmación de Quickplay se declaran por fighter mediante `selectAudio` y pertenecen al canal EFECTOS. Los nombres configurados actualmente son:

- `assets/audio/select/Carola.mp3`
- `assets/audio/select/Westcol.mp3`
- `assets/audio/select/Viruzz.mp3`
- `assets/audio/select/Mr. Jagger.mp3`
- `assets/audio/select/Faceless.mp3`
- `assets/audio/select/IShowSpeed.mp3`
- `assets/audio/select/Gigante noble.mp3`
- `assets/audio/select/Velada Ibai.mp3`
- `assets/audio/select/Ibai.mp3`
- `assets/audio/select/Ibai flaco.mp3`
- `assets/audio/select/Ibai SSJ.mp3`
- `assets/audio/select/Ibai SSJG.mp3`

Los clips de selección se precargan mediante `Audio.preload=auto`, pero no son obligatorios para completar el loader de inicio; así un clip ausente no impide arrancar el juego.

## Portraits de UI por fighter

Cada set de portraits vive junto al `manifest.json` del fighter, dentro de una carpeta `portraits/`.
Los cuatro nombres son fijos:

```text
portraits/
|- select-large.png   # Quickplay: retrato contenido dentro de la casilla
|- hud-small.png      # HUD: mini retrato junto a la vida del rival
|- badge-win.png      # Medallas: rival aun no derrotado; se muestra en B/N
`- badge-lose.png     # Medallas: rival ya derrotado; se muestra a color
```

Ejemplos:

```text
assets/sprites/fighters/westcol/portraits/select-large.png
assets/sprites/fighters/westcol/portraits/hud-small.png
assets/sprites/fighters/westcol/portraits/badge-win.png
assets/sprites/fighters/westcol/portraits/badge-lose.png

assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/select-large.png
assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/hud-small.png
assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/badge-win.png
assets/sprites/fighters/IBAI/1-Gigante-noble/portraits/badge-lose.png
```

Las rutas concretas de los 12 personajes estan declaradas dentro de `FIGHTERS` en `src/boxing/020-fighters.js`, inmediatamente debajo de `manifest`.
Los portraits son opcionales durante la carga: si uno falta, el juego continua arrancando y usa un fallback textual donde sea posible.

## Progreso persistente / Medallas

`progression.js` guarda el progreso en `localStorage` bajo la clave:

```text
streamhub:punchhub:progress:v1
```

Se conservan entre sesiones en el mismo origen del navegador:

- victorias y derrotas globales;
- victorias y derrotas por fighter;
- si cada fighter ya fue derrotado al menos una vez;
- K/O mas rapido global y por fighter;
- tiempo acumulado dentro de la fase real de pelea (no menu, intro, countdown, pausas ni descansos).

Si se prueba el juego cambiando de dominio/puerto/origen, el navegador lo tratara como otro almacenamiento independiente.

## Save state portable (.shub)

La partida local sigue usando la clave estable:

```text
streamhub:punchhub:progress:v1
```

El contenido actual usa schema `version: 2`. La extension exportada `.shub` es solo un contenedor/nombre de archivo: el contenido es JSON UTF-8 y puede inspeccionarse como texto.

Campos nuevos del schema:

- `profile.name`: nombre editable del luchador del jugador.
- `totalFights`: cantidad de combates iniciados, incluidos los que no llegaron a resultado.
- `perfectWins`: victorias terminadas sin recibir ningun dano.

No se requiere ningun asset nuevo para el preview del jugador en ESTADISTICAS por ahora: usa temporalmente el `idle` de `faceless` ya cargado por el roster.

## Modos adicionales

- `assets/audio/ibaichallenge.mp4`: cinematica de entrada del modo Ibai Challenge. Se reproduce con el canal de MUSICA y, si falta, el modo continua directamente a los combates.
- El modo Torre no requiere assets nuevos: usa el roster cargado y selecciona oponentes aleatoriamente.


### Fighter gameplay tuning
Each fighter in `src/boxing/020-fighters.js` can define `damageTaken`. `1.00` is neutral; `1.05` means the player deals 5% more damage to that opponent in Quickplay, Ibai Challenge and Tower.

## Controles moviles

La version movil espera estos cinco PNG transparentes:

- `assets/sprites/buttons/arrows.png` - cruceta horizontal izquierda/derecha con hueco central.
- `assets/sprites/buttons/block.png` - boton central de bloqueo.
- `assets/sprites/buttons/a.png` - boton A, equivalente a J / golpe rapido.
- `assets/sprites/buttons/b.png` - boton B, equivalente a K / golpe fuerte.
- `assets/sprites/buttons/start.png` - boton START, pausa/reanudar.

Los controles se superponen sobre el juego solo durante countdown, pelea, descanso y pausa en dispositivos tactiles. El juego exige orientacion horizontal a nivel de interfaz.

### PWA

`manifest.webmanifest` usa `assets/sprites/logo-crown.png` como icono de instalacion. Ese asset ya forma parte del logo por capas del menu y debe mantenerse en esa ruta.

## Referee - set expresivo v1.0.0-mobile

Rutas esperadas dentro del proyecto:

```text
assets/sprites/referee/three.png
assets/sprites/referee/two.png
assets/sprites/referee/one.png
assets/sprites/referee/fight.png
assets/sprites/referee/serious.png
assets/sprites/referee/brows.png
assets/sprites/referee/alert.png
assets/sprites/referee/blink.png
assets/sprites/referee/crossarms.png
assets/sprites/referee/happy.png
assets/sprites/referee/happymax.png
assets/sprites/referee/suprise.png
assets/sprites/referee/suprisemax.png
```

Se mantienen también `walk.png` y `stand.png` como fallback/movimiento del referee.

## iOS audio notice

The one-time iPhone/iPad audio notice expects this existing project asset:

```text
assets/Iphone-Selector-w.webp
```

It is shown only on iOS/iPadOS and is stored with the localStorage key
`streamhub-ios-audio-notice-v1` after the user confirms it.


## Audio de menú

- `assets/audio/menu.aac`: música del home/menús, base interna 55% antes del slider MUSIC.
- `assets/audio/click.mp3`: click de botones de menú y pausa, canal SFX.
- `assets/sprites/logoc.png`: logo usado también por PRESENTA y la Trainer Card.
