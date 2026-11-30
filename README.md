# Sinú Quest · El misterio de los siete registros

OVA 3D de aventura y misterio científico para grado décimo: interpretación, representación y análisis de datos mediante gráficas.
Three.js + TypeScript + Vite · **un único HTML autónomo** (`dist/index.html`, ≈ 840 KiB) que funciona sin internet, sin servidor y sin carpetas adicionales.

> Requisitos oficiales: [`Documentacion/`](Documentacion/) (no se modifica). Reglas de trabajo: `PaqueteIA/REGLAS_NO_NEGOCIABLES.md`.

## Para el estudiante (Android)
1. Copia `dist/index.html` al teléfono (USB, Drive, WhatsApp…).
2. Ábrelo con Chrome (Archivos → «Abrir con» Chrome, o `file:///storage/emulated/0/Download/index.html`). No requiere conexión.
3. Gira el teléfono a **horizontal** para explorar (la bitácora se puede leer en vertical).
4. Si el navegador no conserva el progreso en `file://`, el menú **Datos y respaldo** permite **exportar/importar** un JSON.

Controles táctiles automáticos: joystick (izq.), arrastre en la mitad derecha para la cámara, ✋ interactuar, ⤒ saltar, » correr. Teclado: WASD/flechas, ratón, Espacio, **E** interactuar, Shift correr, Esc pausa, M mapa, B bitácora, C cámara del carrito, H ayuda NODO-7.

## Para el desarrollador
```bash
npm ci                 # versiones fijadas por package-lock.json
npm run dev            # desarrollo (NO es la prueba del HTML local)
npm run typecheck
npm test               # 43 pruebas automáticas (matemáticas, riel, carrito, navegación, retos, guardado, verificador)
npm run test:track | test:world | test:pedagogy | test:integration
npm run build          # genera dist/index.html (vite-plugin-singlefile)
npm run verify:html    # inspección estática: 0 referencias externas
npm run check          # typecheck + tests + build + verify:html
npm run verify:browser # opcional: Chromium con Playwright (npm i -D playwright), abre file://, recorre zonas, actividades y recorrido
```

## Arquitectura (`src/`)
| Carpeta | Contenido |
|---|---|
| `core/` | `Estado` (progreso, intentos, pistas, evidencias, ajustes, guardado con verificación) |
| `coaster/` | `Dataset` (fuente única de datos), `Pchip` (interpolación que preserva la forma), `Riel` (transformación lineal constante), `Circuito` (ruta), `Control` (carrito: guiado/manual), `RielMesh`, `CarritoMesh` |
| `world/` | `Plano` (plano maestro CES-07 como datos puros), `Colisiones`, `Mundo` (zonas fusionadas por material, luces, puertas, ascensor, tablero, entorno) |
| `characters/` | `Protagonista` (malla *skinned* suave, esqueleto de 17 huesos, 12 clips), `Nodo7`, `Input` |
| `pedagogy/` | `MathEngine`, `Retos` (diagnóstico y verificación final generados desde la serie) |
| `interface/` | `UI` (HUD, menú, mapa, informe…), `Asistente` (motor de pasos con pistas graduadas), `Actividades`, `Graficas` (SVG) |
| `journal/` | `Bitacora` (libro interactivo) y `contenido` (20 páginas con ejemplos y gráficas) |
| `narrative/` | `Historia` (documentos, pistas, escenas, objetivos, ayuda de NODO-7, créditos) |
| `storage/` | `SaveStore` (localStorage verificado + exportación/importación JSON) |
| `engine/` | `AudioFx` (todo el audio generado por código), `Texturas` (procedurales) |
| `Juego.ts` | Orquestación: estados (menú, cine, exploración, panel, recorrido), cinemáticas, interacciones |

## Correspondencia tabla ↔ gráfica ↔ riel
Una sola serie (`DATASET_DISENO`). El riel usa `altura = 4,5 + (nivel − 2,7)·4` (lineal y constante), tiempo equiespaciado en planta y PCHIP entre registros. Las pruebas `tests/track.test.ts` comprueban: los 7 puntos exactos, máximo/mínimo, orden, diferencias relativas, ausencia de sobreoscilación, continuidad y que la ruta no atraviesa estructuras.

Informe de funcionalidades, pruebas y limitaciones: [`INFORME_FASE_2_11.md`](INFORME_FASE_2_11.md). Punto de continuación: [`PROGRESO_DESARROLLO.md`](PROGRESO_DESARROLLO.md).
