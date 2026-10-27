# PunchHUB - Fase 2: video sincronizado

## Alcance de esta entrega

Esta ronda parte de `PunchHUB_Fase1_Correcciones_v3.zip` y conserva la Fase 1. Se agregan las ultimas correcciones narrativas y la infraestructura de Fase 2 para `assets/audio/intro.mp4`.

Correcciones de texto/comportamiento incluidas:

- `opening.time-someday-echo` (`Algún día...`) avanza automaticamente a los 3 s.
- `opening.time-yet` (`Y, sin embargo...`) avanza automaticamente a los 3 s.
- `opening.fragility-reminder` avanza automaticamente a los 3 s en ambas variantes.
- los cuadros cuyo contenido completo es `...`/`…` siguen avanzando solos a los 3 s.
- los demas cuadros con elipsis integrada siguen siendo manuales, salvo las excepciones de 5 s ya definidas: `opening.a-while`, `opening.a-while-only` y `opening.dream`.
- `¿Cuál es tu nombre?` permanece solo durante 3 s visibles. El formulario ocupa espacio desde el primer frame pero sus controles estan invisibles/inertes; al revelarse no existe reflow ni salto de posicion.

La Fase 2 agrega una capa `<video>` detras del texto/perfil y usa los IDs estables de la narracion como contrato de sincronizacion. Los puntos se encuentran en:

```text
asset-config.js
  startup.storyVideo.pausePoints
```

Cada valor es un segundo absoluto de `intro.mp4`. El flujo avanza solo cuando se cumplen las dos compuertas del cuadro:

1. se alcanzo el minimo visible del texto (3 s o 5 s para excepciones);
2. el video alcanzo el punto configurado para ese ID.

En cuadros manuales el video se pausa al llegar al cue y la flecha/confirmacion solo se habilita cuando ambas compuertas estan abiertas. En cuadros automaticos no aparece flecha; si el cue llega tarde, el cuadro se prolonga solo hasta ese punto. Si el cue llega temprano, nunca reduce el minimo de texto.

El formulario es una excepcion visual, no temporal: sus controles se revelan al cumplir 3 s de texto aunque el cue de video todavia este pendiente. La confirmacion permanece deshabilitada hasta que la compuerta de video tambien se abra.

Si ya existe cualquier nombre guardado, el recorrido continua siendo `IA -> pantalla completa -> PRESENTA -> menu`. En ese caso la narracion y `intro.mp4` se omiten y el MP4 no se precarga.

`sequence.mp4`, combate, sprites y Estadisticas no se modifican en esta fase.

## Configuracion de cues

La entrega incluye un punto para cada ID narrativo. La tabla inicial es monotona y termina a los 120 s. Para sincronizar con el montaje definitivo, modifica unicamente los segundos de `pausePoints`; no cambies los IDs del texto.

Ejemplo:

```js
storyVideo: {
  video: 'assets/audio/intro.mp4',
  pausePoints: {
    'opening.fate': 3,
    'opening.unexpected-meeting': 6,
    // ...
    'opening.dream': 120,
  }
}
```

El ZIP de archivos afectados no contiene `assets/audio/intro.mp4`, por lo que la validacion automatica verifica la logica de sincronizacion con un video simulado y no puede certificar que esos segundos coincidan visualmente con el montaje real. En el proyecto completo, coloca/mantiene el archivo exactamente en `assets/audio/intro.mp4` y calibra la tabla contra ese MP4.

## Pruebas automaticas

Desde la raiz del parche:

```sh
node tools/test-phase1.mjs
```

Resultado de esta entrega: **26/26 pruebas superadas**. Incluyen, entre otras:

- persistencia y rechazo de saves incompatibles;
- limites de 2.999/3.000 ms;
- elipsis pura vs. elipsis integrada;
- los tres autoavances nuevos de 3 s;
- las tres excepciones de 5 s;
- ambas ramas hombre/mujer completas;
- formulario revelado tras 3 s sin depender del cue del video;
- gate manual `texto + video`;
- cue temprano que no acorta el minimo;
- cue tardio que prolonga solo lo necesario;
- cuadros automaticos sin flecha;
- salto completo de la intro cuando existe un nombre guardado.

## Verificacion de layout del formulario

Se ejecuto:

```sh
python tools/test-phase2-layout.py
```

Resultados:

```text
LAYOUT PASS desktop delta_y 0.0 delta_h 0.0
LAYOUT PASS mobile-landscape delta_y 0.0 delta_h 0.0
```

Esto comprueba que la caja del formulario conserva exactamente su posicion y altura entre el estado `solo pregunta` y el estado `controles visibles`.

## Recorrido manual recomendado con el MP4 real

| Comprobacion | Resultado esperado |
| --- | --- |
| Partida nueva | IA -> pantalla completa -> video/textos sincronizados. |
| Cuadro manual cuyo cue llega antes de 3 s | El video se pausa en el cue, pero la flecha no aparece hasta cumplir 3 s. |
| Cuadro manual cuyo cue llega despues de 3 s | A los 3 s todavia no aparece la flecha; aparece al alcanzar el cue y el video queda pausado. |
| `Algún día...`, `Y, sin embargo...`, `opening.fragility-reminder` | Sin flecha; autoavance a los 3 s si el cue ya fue alcanzado. |
| `Nada demasiado...`, `quizás podamos... / Sólo un rato`, `¿qué daño...` | Sin flecha; autoavance a los 5 s si el cue ya fue alcanzado. |
| `¿Cuál es tu nombre?` | Solo la pregunta durante 3 s; despues aparecen campo/genero/confirmar sin mover el bloque. Si falta el cue, confirmar sigue deshabilitado. |
| Ocultar la pestaña | Se congelan el tiempo visible y el video; al volver se reanudan sin regalar tiempo. |
| Navegador bloquea autoplay | Una entrada nueva intenta reanudar el MP4; no consume un avance anticipado. |
| Recargar tras guardar nombre | IA -> pantalla completa -> PRESENTA. No se carga ni reproduce `intro.mp4`. |
| Comenzar una pelea | `sequence.mp4` y el combate conservan el comportamiento anterior. |

## Limites de la validacion

El runtime, la tabla de cues, los gates, el formulario y el layout fueron probados. La sincronizacion visual exacta de cada cue con el contenido de `intro.mp4` necesita el archivo real en el proyecto completo; este parche no lo incluye.


## Corrección adicional verificada

- Reemplazo de `intro.mp4` por frames PNG desde `assets/intro/`.
- Secuencia inicial 1→6 sin texto y con audio loop.
- Secuencias ambientales tras `opening.search`, `opening.lost-trail-found`, `opening.time` y previa a `opening.dream`.
- Los cuadros `Algún día...` (`opening.time-someday-echo`) y `Y, sin embargo...` (`opening.time-yet`) avanzan solos a los 3 s.

- Ajuste visual: los bloques con efecto de pestañeo (1→6, 7→8→7, 7→10→7 y 7→11) mantienen cada imagen un poco más y agregan breves intervalos negros entre imágenes.
- La animación 12→19 sigue sin pestañeo y conserva su aceleración progresiva.

- `opening.a-while-only`: la animación 12→19 empieza simultáneamente con el texto y no añade espera.
- `loop.mp3`: fade-out de 4,2 s durante ese mismo cuadro; queda en silencio antes de `opening.dream`.
- Tras completar los 5 s de `opening.dream`: negro total durante 2 s.
- `PRESENTA`: imagen y música de menú hacen fade-in sincronizado de 0 a su nivel configurado durante 6 s.
