# PunchHUB — Fase 1: intro de texto y perfil

## Aplicación del parche

Este ZIP conserva el mismo conjunto de archivos de Fase 1 del paquete recibido `PunchHUB_Fase1_Texto_Perfil.zip`, ya con esta ronda de correcciones integrada. Puede extraerse directamente sobre el proyecto y reemplazar los archivos coincidentes.

1. Haz una copia de tu proyecto actual.
2. Extrae el contenido del ZIP en su raíz, donde está `index.html`. Combina las carpetas `src` y `tools` y reemplaza los archivos coincidentes. No borres los demás archivos del proyecto.
3. Conserva tu carpeta `assets` exactamente donde está. Este parche no incluye ni sustituye assets, fuentes, manifests de personajes o videos. `personajes.zip` no se integra en esta fase.
4. Sirve el proyecto por HTTP/HTTPS y recarga la página. Los scripts y CSS afectados llevan un nuevo identificador de caché en `index.html`.

Para una prueba local, desde la raíz del proyecto:

```sh
python -m http.server 8000
```

Abre `http://127.0.0.1:8000/`. No uses el protocolo `file://` para la ejecución normal: el juego carga manifests y otros recursos mediante `fetch`.

## Comportamiento implementado

El arranque de una partida sin nombre sigue este orden: **carga de assets → aviso de IA → aviso de pantalla completa → intro de texto → PRESENTA → menú actual**. Si ya existe un nombre guardado, conserva **IA → pantalla completa** y desde ahí salta directamente a **PRESENTA**, sin reproducir la narración.

El aviso de IA **no tiene espera mínima**. El aviso de pantalla completa, el formulario y los cuadros narrativos manuales se habilitan tras **3 segundos visibles** y luego esperan indefinidamente una entrada nueva. Enter, Espacio y las teclas de texto sirven para avanzar fuera del formulario. Tab, desplazamiento y F11 conservan su función.

Solo los cuadros cuyo contenido completo es `...` o `…` son automáticos a **3 segundos** y no muestran flecha. Una elipsis integrada dentro de una frase o de un cuadro con más texto **no** activa el avance automático; esos cuadros se comportan como cualquier cuadro manual de 3 segundos mínimos y luego esperan una entrada nueva. `Nada demasiado importante, claro.`, `quizás podamos cambiar las cosas durante un rato. / Sólo un rato.` y `¿qué daño podría hacer un sueño?` continúan como excepciones explícitas automáticas de **5 segundos**. En los cuadros automáticos el fade-out de **0,75 s** termina dentro del plazo total. Los cuadros manuales mantienen fade de entrada/salida de 0,75 s. La flecha está posicionada de forma absoluta e independiente del texto, así que su aparición no desplaza el contenido.

No se guardan pulsaciones anticipadas. Una tecla mantenida no avanza mediante repetición. Un clic/toque que comienza antes del plazo tampoco se acepta al soltarlo después. Cambiar a otra pestaña pausa el tiempo de lectura. En el formulario, escribir y seleccionar no avanza: hay que confirmar.

La carga sigue durando lo que requieran los assets. PRESENTA conserva los 2,6 segundos configurados y el fundido existentes; no se convierte en otro cuadro de lectura. La música de menú comienza en PRESENTA. Durante el arranque, el menú permanece inerte y las teclas no llegan a los controles de combate.

### Textos del Word

La fuente es exclusivamente **INICIO DE JUEGO**, primera tabla de `Inicio_fin_PunchHub_V2.docx`. No se integra FIN DE JUEGO.

Se conservan las variantes Hombre/Mujer y el texto del Word salvo una excepción editorial solicitada en esta revisión: se elimina el cuadro `...` que aparecía inmediatamente después de `¿Cuál es tu nombre?`. Los hashes originales de las 15 filas se mantienen en `tools/phase1-text-source.json` como referencia y la prueba reconstruye esa única supresión conocida antes de compararlos.

La versión corregida tiene **38 cuadros narrativos**. Cada uno mantiene un máximo de 2-3 párrafos visibles; los cuadros compuestos únicamente por `...` siguen funcionando como pausas automáticas; las elipsis integradas en otros textos permanecen manuales. Ningún cuadro narrativo debe requerir scroll, incluido móvil horizontal.

### Identidad y recarga

Al terminar los cuadros de la pregunta y llegar al marcador, se abre un formulario mínimo. Solo muestra `¿Cuál es tu nombre?`, el campo de nombre, los dos iconos de género y `CONFIRMAR`; se eliminaron los títulos, ayudas y notas redundantes. Nombre y género siguen siendo obligatorios. El nombre mantiene internamente la regla del proyecto: letras, números y espacios, hasta 25 caracteres. La identidad se guarda antes de mostrar el cuadro con el nombre sustituido.

La elección determina las variantes del texto y se guarda como `male`/`female`, con `main-male`/`main-female` como identificador estable. **Esos identificadores son solo metadatos en esta fase: no seleccionan ni cargan nuevos sprites.**

Desde que existe un nombre guardado, una recarga ya no repite la narración: después del aviso de pantalla completa pasa a PRESENTA. Esto se aplica incluso si la página se recargó inmediatamente después de crear el perfil y antes de que `intro.completed` llegara a guardarse. Para volver a ver el flujo de creación desde cero hay que eliminar la partida desde Estadísticas.

### Móvil y pantalla completa

El aviso de pantalla completa aparece también en móvil y permite continuar sin solicitar ese permiso. Se eliminaron el texto “Puedes usar F11…”, el botón `PANTALLA COMPLETA`, el botón `CONTINUAR` y el texto de instrucción para avanzar. En escritorio queda el título, la imagen de F11 y la flecha animada cuando se cumplen 3 segundos; en móvil se mantiene la adaptación existente y el consejo de audio de iPhone cuando corresponde.

El consejo de audio de iPhone se conserva dentro de este aviso, con su recordatorio de una sola vez. Ya no se interpone una pantalla de audio antes del aviso de IA. No se cambia el sistema de mezcla de audio. El bloqueo de orientación móvil del juego se vuelve a aplicar al terminar PRESENTA, no delante de la nueva intro.

## Nuevo guardado: sin migración

Clave exclusiva: `streamhub:punchhub:progress:v2`.
Formato: `punchhub-save`. Versión de esquema: `6`.

Fragmento del nuevo formato:

```json
{
  "format": "punchhub-save",
  "version": 6,
  "profile": {
    "name": "Lucia",
    "gender": "female",
    "protagonistId": "main-female"
  },
  "intro": {
    "revision": "opening-v1",
    "completed": true
  }
}
```

Este fragmento es ilustrativo, no un archivo importable completo: el guardado también contiene los campos actuales de progreso, estadísticas, desbloqueos y modos.

No se consulta ni migra `streamhub:punchhub:progress:v1`. Una partida antigua no aporta nombre, resultados ni desbloqueos al nuevo juego. Su clave se deja sin usar, en lugar de borrar datos ajenos al nuevo formato. Las importaciones antiguas, futuras o con una identidad inconsistente se rechazan sin reemplazar la partida actual.

Exportar incluye el perfil y la finalización de la intro. Importar un guardado nuevo válido recarga la página para aplicar una sola identidad coherente en todo el arranque. El borrado reinicia identidad, intro y progreso. Si el navegador impide guardar, el formulario informa del error y permanece abierto; no afirma que la identidad esté guardada. Un fallo al importar o borrar tampoco sustituye silenciosamente el estado anterior.

## IDs preparados para la fase 2

Los datos están en `src/boxing/155-startup-story-data.js`; el controlador está en `src/boxing/157-startup-story-flow.js`.

Los IDs no dependen del índice del array ni cambian entre Hombre y Mujer. Los nuevos subcuadros usan IDs semánticos estables para la futura sincronización con video:

```text
notice.ai
notice.fullscreen
opening.fate
opening.unexpected-meeting
opening.search
opening.lost-trail
opening.lost-trail-found
opening.different-path
opening.identity-pause
opening.identity-question
opening.identity-ask
opening.identity-form       [interactivo, solo si no existe perfil]
opening.identity-name
opening.name-memory         [variantes]
opening.name-memory-details [variantes]
opening.name-memory-afterimage [variantes]
opening.time
opening.time-abundance
opening.time-plans
opening.time-someday
opening.time-someday-echo
opening.time-precious
opening.time-yet
opening.destinations-pause
opening.destinations-observe
opening.destinations-crossings
opening.destinations-wants
opening.unfinished-paths      [variantes]
opening.unfinished-paths-list [variantes]
opening.unfinished-paths-time [variantes]
opening.last-time
opening.last-time-examples
opening.fragility              [variantes]
opening.fragility-reminder     [variantes]
opening.possibility-pause
opening.possibility-apology
opening.possibility-thought
opening.possibility-offer
opening.a-while
opening.a-while-only
opening.dream
presentation
menu.home
```

`window.PUNCHHUB_STARTUP.frames` expone los cuadros congelados y `getState()` devuelve una copia del estado actual. El evento `punchhub:startup-frame` informa los cambios de cuadro. No hay controles públicos de salto ni de reducción del tiempo mínimo.

No se añade ninguna referencia de reproducción a `assets/audio/intro.mp4`. La cinemática previa a los combates, `sequence.mp4`, y sus controles siguen siendo independientes y no se modifican. Tampoco cambian los sprites del jugador, los portraits ni la previsualización de Faceless en Estadísticas.

## Pruebas automáticas

Desde la raíz del proyecto, con Node:

```sh
node tools/verify-project.mjs
node tools/smoke-runtime.mjs
node tools/test-phase1.mjs
```

La tercera orden ejecuta **21 pruebas** sin dependencias adicionales: validación de los hashes del Word con la única supresión editorial declarada, límites manuales de 2.999/3.000 ms, regla de autoavance solo para cuadros de elipsis pura, excepciones automáticas de 5 s sin flecha, aviso de IA sin espera, ausencia de cuenta regresiva/botones eliminados, ambas ramas completas, salto por nombre guardado, importaciones incompatibles, fallos de almacenamiento, limpieza de listeners, espera indefinida, teclas mantenidas, clics anticipados, gestos cancelados, eventos antiguos, composición de texto y pausa al ocultar la pestaña. Sus temporizadores y almacenamiento son simulados para comprobar los límites sin esperar varios minutos.

`boxing.js` se entrega regenerado y sincronizado, pero `index.html` sigue cargando los módulos individuales. `styles.css` también coincide con la concatenación de `src/styles/*.part.css`. No cargues simultáneamente el bundle y los módulos.

### Prueba de navegador reproducible

`tools/test-phase1-browser.py` usa Python y Playwright. Ejecuta las dos ramas en contextos temporales separados, verifica los tiempos reales manuales y automáticos, confirma que la flecha no desplaza el texto, comprueba el aviso de IA inmediato y deja que los fades de 0,75 s terminen según corresponda, sin atajos en el código de producción.

Preparación opcional de este entorno de pruebas:

```sh
python -m pip install playwright
python -m playwright install chromium
```

Con el servidor local y los assets del proyecto disponibles:

```sh
python tools/test-phase1-browser.py --url http://127.0.0.1:8000/
```

Con un Chromium instalado, se puede indicar su ejecutable mediante `--chromium RUTA_AL_EJECUTABLE`. Las capturas y resultados se escriben en `test-results/phase1`; `--output RUTA` cambia ese destino. Son resultados de prueba, no assets del juego.

Existe un modo aislado para comprobar la interfaz sin la descarga completa de assets ni un origen HTTP:

```sh
python tools/test-phase1-browser.py --offline --chromium RUTA_AL_EJECUTABLE
```

Ese modo inyecta el HTML, CSS y scripts reales, omite la inicialización de assets y adapta el almacenamiento a memoria. No equivale a probar el despliegue completo. No introduce ningún modo especial dentro del juego ni modifica sus archivos al ejecutarse.

## Recorrido manual de aceptación

| Comprobación | Resultado esperado |
| --- | --- |
| Abrir con una partida antigua en el navegador | Carga → IA → pantalla completa → primer texto. No se recupera el nombre ni el progreso antiguo. |
| Pulsar rápidamente antes de tres segundos en un cuadro manual | El cuadro sigue visible al llegar al plazo y espera indefinidamente; la flecha aparece sin mover el texto. |
| Llegar a un cuadro cuyo único contenido es `...` | No aparece flecha ni acepta salto manual; comienza el fade-out a tiempo para pasar automáticamente a los 3 s. |
| Llegar a un cuadro con `...` integrado dentro de otro texto | Se comporta como cuadro manual: tras 3 s aparece la flecha y espera una entrada nueva; no avanza solo. |
| Llegar a los tres cierres especiales (`Nada demasiado...`, `quizás podamos... / Sólo un rato`, `¿qué daño...`) | No aparece flecha; cada uno pasa automáticamente a los 5 s. |
| Mantener Enter o el dedo/ratón desde antes del plazo | No avanza por mantener ni por soltar tarde; una entrada nueva sí lo hace. |
| Llegar a la pregunta de nombre | El formulario mínimo aparece antes de mostrar `{Nombre}...`. Solo hay pregunta, campo, dos iconos de género y confirmar. Vacío o sin género no confirma. |
| Probar ambos géneros | Se muestran las variantes correctas y se conserva el resto del texto común. Ningún cuadro narrativo requiere desplazamiento. |
| Recargar después de guardar la identidad, aunque la intro no haya terminado | IA → pantalla completa → PRESENTA. No se reproduce ningún cuadro narrativo ni vuelve a aparecer el formulario. |
| Terminar todos los textos | Aparece PRESENTA, suena la música de menú y queda disponible el menú actual. Nombre correcto en Estadísticas; su sprite sigue siendo el anterior. |
| Exportar, borrar e importar el nuevo archivo | Perfil, intro y progreso se conservan. Una importación antigua se rechaza sin alterar la partida activa. |
| Probar la primera pelea y REPETIR COMBATE | El comportamiento anterior del video de combate, sprites, controles y Estadísticas no cambia. |
| Probar iPhone/Android reales | IA primero sin espera, aviso de pantalla completa sin botones, formulario compacto utilizable, orientación correcta al entrar al juego y audio conforme al sistema anterior. |

## Validación de esta entrega y límites

La base de esta ronda es `PunchHUB_Fase1_Correcciones.zip`. Esta entrega vuelve a tocar únicamente la Fase 1 y mantiene intacto el resto del proyecto.

Los resultados efectivos se incluyen en `FASE1-RESULTADOS.txt`. En esta corrección se ejecutaron las **21 pruebas deterministas**, incluyendo una prueba específica que distingue elipsis pura de elipsis integrada y recorridos completos Hombre/Mujer. La prueba Playwright real se inició, pero el recorrido completo de ambas ramas excede el tiempo disponible de esta ejecución al haber más cuadros manuales; debe repetirse sobre el proyecto completo. Este ZIP sigue siendo un parche de Fase 1 y no contiene el resto de módulos sin cambios ni la carpeta `assets`. Audio/video, permisos nativos y Safari/iPhone físicos requieren esa prueba integrada/manual.
