# FM1 Open · Guía de Ariel

Trabajá en [desarrollo](https://github.com/acarielcoria-glitch/fm1_open/tree/desarrollo). Para editar desde GitHub, elegí esa rama, abrí un archivo y pulsá el lápiz. Revisá la vista previa del cambio y elegí **Commit changes** sobre `desarrollo`. Para traerlo a la PC, con la carpeta limpia ejecutá `git switch desarrollo` y `git pull --ff-only origin desarrollo`. El Workbench publicado por M-VAVE sigue siendo independiente.

## Qué podés cambiar

| Objetivo | Dónde mirar |
| --- | --- |
| Colores, fuentes y distribución | [sdk/Update.html.in](sdk/Update.html.in). Buscá los bloques `<style>`, la variable `--accent`, la grilla `.workspace` y las reglas `@media` para pantallas chicas. |
| Encabezado, pestañas y manual | En la misma plantilla, buscá `site-header`, `app-nav`, `tab-sim`, `tab-library`, `tab-manual` y `tab-update`. Conservá los identificadores que usa JavaScript. |
| Textos e idiomas | [sdk/I18n.js](sdk/I18n.js) y los textos de la plantilla. Revisá la traducción en el idioma seleccionado. |
| Panel virtual, controles y audio | [sdk/Simulator.js](sdk/Simulator.js) conecta el navegador con [web/engine/Simulator.c](web/engine/Simulator.c). El dibujo del LCD está en [app/screen.c](app/screen.c). |
| Muestras | [sdk/Samples.js](sdk/Samples.js) gestiona las muestras en el navegador. |
| Actualización del equipo | [sdk/WebUpdate.js](sdk/WebUpdate.js) maneja el protocolo MIDI. Dejalo intacto para las pruebas visuales. |

Una primera prueba sencilla sería cambiar el color de `--accent` en la plantilla y comparar el resultado en dos anchos de ventana. No edites `build/preview/index.html` directamente porque se regenera. Mantené el FM1 desconectado y evitá los controles de conexión, escritura y actualización.

## Secuenciador de batería de Ariel

Esta adaptación toma como referencia la [grilla de Felucca](https://fuleo.github.io/fm1-guide/felucca.html) y sus [herramientas de ritmo](https://github.com/hugelton/Felucca/blob/main/firmware/src/ui_tools.c). Usa el motor y el formato de proyectos de FM1 Open. Los resultados aleatorios pueden diferir de Felucca.

1. En una vista previa nueva y sin dispositivo, elegí una pista con **DRUM 808** (11 filas) o **SAMPLER** (8 filas). Cambiar una pista melódica a batería puede borrar los pasos incompatibles. Probá en un proyecto de prueba.
2. Pulsá **SEQ**. En la primera página, K2 o las teclas negras seleccionan una fila. K3 mueve el cursor. Las 16 teclas blancas alternan golpes. En el navegador también podés pulsar la celda directamente o moverte con flechas y pulsar Enter.
3. Usá **OCT− / OCT+** para cambiar de página de 16 pasos, hasta 64 según la longitud del patrón. Las otras páginas de parámetros siguen accesibles con ALGORITHM. Desactivá REC para editar con las teclas.
4. Mantené **SEQ** unos 600 ms hasta ver el menú. Elegí una herramienta con SELECT. También podés mantener SEQ y usar las teclas blancas 5 a 8 una vez abierto el menú. En la web también podés entrar por **More editing → Copy & more**.
5. Revisá la selección. Pulsá **SAVE del panel virtual** dos veces para aplicar el cambio en memoria. HOME cancela la confirmación. No uses **Save to device**. Para deshacer la última operación, abrí de nuevo el menú, elegí **UNDO / REDO** y pulsá SAVE una vez.

| Tecla blanca con SEQ | Herramienta | Efecto sobre el bucle activo |
| --- | --- | --- |
| 5 | RANDOM | Genera un patrón nuevo con bombo, caja, hi-hat y otros golpes. |
| 6 | COOK | Hace pequeñas variaciones, conservando el bombo inicial si lo había. |
| 7 | BEAT | Reemplaza el ritmo con bombo en 1, 5, 9 y 13, caja en 5 y 13 y hi-hat en los pasos impares. |
| 8 | EUCLID | Reescribe solo la fila elegida. K1 ajusta golpes, K2 la longitud del ciclo, K3 la rotación y K4 la fila. |

Ejemplo para probar EUCLID sobre BEAT en la 808: elegí CLAP con K4, ajustá 3 golpes, 8 pasos y rotación 1. Vas a ver golpes en 2, 5 y 8, repetidos en 10, 13 y 16. Las demás filas conservan el ritmo.

La pantalla y las acciones están en `app/screen.c`. El simulador usa `web/engine/Simulator.c` y `sdk/Simulator.js`. Si modificás este último, actualizá su SHA-256 en `sdk/manifest.json`. Después de compilar la web, con Node.js instalado ejecutá `node --test tests/drum-grid.test.js`. Esta versión se probó en simulación. Queda pendiente validar la compilación y el funcionamiento en hardware.

Para probar sin cambiar el motor de ninguna pista, empezá en el proyecto inicial UNTITLED con **Track 8 → Step sequencer** para la 808 o **Track 5 → Step sequencer** para el sampler.

## Mapa del proyecto

- **app/** contiene la lógica en C de proyectos, MIDI, pantalla, presets y muestras. **board/** controla el hardware y **synth/** define interfaces y parámetros de síntesis.
- **web/engine/** contiene el simulador, la edición, el secuenciador, los efectos y el sonido. **web/synth/** implementa voces, mezcla, envolventes, DX7 y códecs.
- **sdk/** reúne la interfaz web y las herramientas del dispositivo. **config/** contiene la distribución de memoria y el guion de enlace. **include/** contiene cabeceras, con adaptaciones de la biblioteca C en **libc/**, **libc/machine/** y **libc/sys/**. **lib/** guarda bibliotecas binarias, **firmware/** la imagen de recuperación y **tools/pack/** los recursos de empaquetado.
- **third_party/synth/** contiene componentes de síntesis de terceros como 303, 808, Pluck y PSG.
- **tools/** contiene el compilador web en PowerShell y el generador del banco DX7. **tests/** reúne pruebas de idioma y deshacer, con una prueba en C en **host/**.
- **build/** se genera localmente. **build/tools/** guarda WASI SDK, **build/web/** contiene WebAssembly y metadatos, y **build/preview/** el HTML para abrir en Edge o Chrome. **.git/** mantiene el historial y la configuración local.

## Compilar solo la web

Abrí Windows PowerShell en la raíz del clon. Para probar cambios locales sin publicar, usá el modo de vista previa que ofrece el proyecto.

```powershell
.\tools\Build-Web.ps1 -LocalPreview
```

Para generar la web con un enlace al código, usá un commit ya subido al fork y sin modificaciones pendientes. Comprobá que `git status --short` esté vacío.

```powershell
$env:FM1_SOURCE_URL = "https://github.com/acarielcoria-glitch/fm1_open/archive/$(git rev-parse HEAD).zip"
.\build.bat --web
```

El script descarga WASI SDK 27 la primera vez (unos 518 MiB). Si falta `Get-FileHash`, abrí Windows PowerShell 5.1 sin perfil y repetí los pasos. Abrí **build/preview/index.html** en Edge o Chrome y revisá las pestañas. No ejecutes el BAT sin argumentos ni con `--package` porque compilan firmware.

Para comprobar la carga sin conectar el equipo, buscá **Browser preview · no device** y **Ready to play** en la interfaz en inglés. Abrí **Help**, verificá que aparezca **FM1 User Manual** y volvé a **Play & edit**.

## Subir un cambio local

Antes de editar, verificá el usuario en el avatar de GitHub y en `gh auth status`. En ambos debe estar activo `acarielcoria-glitch`. Si no coincide, frená. Confirmá con `git remote -v` que **origin** sea el fork de Ariel y **upstream** el original de M-VAVE.

```powershell
git switch desarrollo
git pull --ff-only origin desarrollo
# Editá y probá. Este ejemplo supone que solo cambiaste la plantilla.
git status --short
git add -- sdk/Update.html.in
git diff --cached
git commit -m "Ajustar el color de acento del Workbench"
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin desarrollo
```

El último comando usa la cuenta activa de GitHub CLI solo para ese envío. No subas el directorio de compilación. Conservá [LICENSE.md](LICENSE.md), [THIRD_PARTY.md](THIRD_PARTY.md) y los avisos de autoría. Antes de distribuir una versión, revisá las condiciones del SDK y proporcioná las fuentes y scripts correspondientes.

## Traer novedades de M-VAVE

Empezá con los cambios guardados y el árbol limpio. Revisá los commits antes de integrar.

```powershell
git switch desarrollo
git pull --ff-only origin desarrollo
git fetch upstream
git log --oneline HEAD..upstream/main
git merge upstream/main
```

Si hay conflictos, resolvelos y completá el merge o usá `git merge --abort` para cancelarlo. Probá la vista previa y repetí el comando de push anterior. Esto mantiene los cambios de Ariel en `desarrollo`.

## Clonar en otra PC

Con Git y GitHub CLI disponibles, verificá la cuenta de Ariel en el navegador y con `gh auth status`. Desde la carpeta que contendrá el proyecto, ejecutá lo siguiente.

```powershell
git clone --branch desarrollo https://github.com/acarielcoria-glitch/fm1_open.git
Set-Location fm1_open
git remote add upstream https://github.com/m-vave/fm1_open.git
git config --local user.name "Ariel"
git config --local user.email "372053575+acarielcoria-glitch@users.noreply.github.com"
git remote -v
git status -sb
```

El clon incluye el historial y los archivos versionados. Volvé a compilar para generar el HTML en esa PC.
