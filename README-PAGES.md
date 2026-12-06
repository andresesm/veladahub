# Publicación de borrador — GitHub Pages

Este paquete está preparado como sitio estático. No requiere npm, backend,
compilación ni un nombre de repositorio codificado en el juego.

## 1. Subir el proyecto

Descomprime el ZIP completo en una carpeta `veladahub`. `index.html`, `.nojekyll`,
`assets/`, `src/` y los demás archivos deben quedar directamente en la raíz de
esa carpeta. No subas el ZIP como único archivo ni muevas `assets/` a otro sitio.

Crea un repositorio vacío llamado `veladahub` en GitHub (sin README inicial).
Si ya tienes un repositorio, usa su copia local y aplica los cambios sin
sobrescribir el historial. Para uno nuevo, abre PowerShell dentro de la carpeta:

```powershell
git init -b main
git add --all
git commit -m "Prepare VeladaHUB Pages draft"
git remote add origin https://github.com/TU_USUARIO/veladahub.git
git push -u origin main
```

Sustituye `TU_USUARIO` por tu cuenta. Si tienes GitHub Desktop, también puedes
añadir la carpeta como repositorio local y publicar desde allí. Git es preferible
a la carga de archivos individual desde el navegador: el proyecto incluye
muchos recursos.

## 2. Activar Pages

En el repositorio: **Settings > Pages > Build and deployment**.
Selecciona **Deploy from a branch**, rama **main**, carpeta **/(root)** y **Save**.
Cuando el despliegue termine, abre la URL que GitHub muestra en Pages:

`https://TU_USUARIO.github.io/veladahub/`

El enlace final depende de tu cuenta y nombre del repositorio. No es necesario
editar el juego si decides cambiar ese nombre. Para siguientes actualizaciones,
conserva la rama y la URL, ejecuta `git add --all`, `git commit` y `git push`.

Referencia oficial:
https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 3. Probar antes de publicar

En la raíz del proyecto:

```powershell
python tools/verify-pages.py
node tools/verify-project.mjs
node tools/smoke-runtime.mjs
node tools/test-combo.mjs
node tools/test-phase34.mjs
```

Python 3 y Node.js son únicamente para las verificaciones locales; no son
necesarios para alojar el juego. Para probar la ruta de subcarpeta con el mismo
patrón de Pages, desde el directorio padre de `veladahub` ejecuta:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000/veladahub/` en tu navegador. No abras `index.html`
por doble clic: el juego usa fetch para manifests, imágenes y audio.

Prueba la primera carga, selección de protagonista, guardado y recarga,
tutorial, Historia, selección rápida y cinemática de combate. Revisa también
Safari/iOS y Android, especialmente audio, controles y memoria.

## 4. Rutas y guardado

- HTML, CSS, módulos JavaScript, sprites, audio y manifests se resuelven por
  rutas relativas al sitio; se conserva la estructura original de directorios.
- `.nojekyll` permite servir archivos estáticos sin transformación de Jekyll.
- El manifiesto de la aplicación conserva `start_url: "./"` y `scope: "./"`.
- No hay servidor ni un router de URLs independiente; las pantallas son
  internas de la misma página. El enlace compartible es el de entrada.
- El progreso original se guarda en `localStorage` del navegador. No existe
  sincronización de partidas entre dispositivos ni cuentas. Se conserva la
  exportación/importación existente; exporta desde la build antigua e importa
  en Pages si deseas trasladar una partida. No borres datos del sitio sin copia.
- Los archivos CSS de runtime se conservan byte por byte; las partes fuente
  están sincronizadas para que una recompilación no pierda reglas.
- La carga inicial sigue utilizando la precarga original del juego; puede
  consumir bastante ancho de banda y memoria. El proyecto completo ocupa
  aproximadamente 486 MB sin comprimir. No se han recomprimido sprites ni audio.

## 5. Cinemáticas no incluidas

El ZIP original no contiene `assets/audio/creditos.mp4`,
`assets/audio/tutorial.mp4` ni `assets/audio/ibaichallenge.mp4`. Se han dejado
desactivadas sus referencias en `asset-config.js`; las funciones mantienen
el flujo sin vídeo. La cinemática principal `sequence.mp4` sí está presente.
Si el navegador no puede precargarla, se conserva la transición alternativa.

Cuando consigas los tres vídeos, cópialos en las rutas anteriores con el mismo
nombre exacto y vuelve a establecer las propiedades `credits.video`,
`modes.tutorial.video` y `modes.ibaiChallenge.video` en `asset-config.js`.
Actualiza la versión de caché de ese script en `index.html` y verifica.

El manifest de protagonista femenino limita el descubrimiento de `front-idle`
a los cuatro frames incluidos; si añades más frames, ajusta `maxFrames` y
ejecuta el verificador. El protagonista masculino conserva sus tres frames.

## 6. Alcance del borrador

Se añadió `noindex, nofollow` en el HTML para solicitar a buscadores que no
indexen esta versión; **no es autenticación**. Pages normalmente es público,
aunque un enlace no se anuncie. Comprueba `THIRD_PARTY.md` y los permisos
de distribución de imágenes, voces, vídeos, música y otros recursos antes
de hacer público el repositorio o la página. El paquete conserva los archivos
originales, incluida la licencia suministrada con la fuente. No se añadió
publicidad, rastreo ni un servicio externo.

Límites de Pages: https://docs.github.com/es/pages/getting-started-with-github-pages/github-pages-limits
