# Informe — Fases 0 y 1

**Fecha:** 2026-11-29 · Se retomó el trabajo parcial sin rehacerlo (Dataset, MathEngine, GraphEngine, SaveStore, verificador y `Documentacion/` intactos; solo se acotó el verificador, ver abajo).

## Estado
- **Fase 0: APROBADA** (instala, compila, el servidor de desarrollo responde, 23 pruebas, `tsc` limpio).
- **Fase 1: IMPLEMENTADA y probada en Chromium de escritorio. APROBACIÓN DE DISPOSITIVO PENDIENTE** (Android real no probado).

## Versiones fijadas (con lockfile)
three 0.187.0 · vite 8.4.0 · vite-plugin-singlefile 2.3.4 · typescript 7.0.2 · tsx 4.23.15 · @types/three 0.187.0 · @types/node 26.6.11

## Implementado
Escena Three.js (sin sombras ni posprocesado) · GLB de prueba generado por script y decodificado desde memoria (sin fetch) · 7 columnas con altura derivada del dataset · joystick virtual + arrastre de cámara + saltar/correr + teclado · UI HTML · gráfica SVG y resultados desde la fuente única · audio generado por código, activado por toque · guardado de prueba verificado con exportar/importar JSON · HTML único (≈632 KiB) en `dist/index.html`.

## Pruebas ejecutadas (resultado real)
| Prueba | Nivel | Resultado |
|---|---|---|
| `tsc --noEmit` | compilación | correcto |
| 23 pruebas automáticas | automática | 23/23 |
| `verify:html` sobre `dist/index.html` | estática | 0 dependencias externas; a revisar: `fetch(` (código de Three, no se invoca) y `<script type="module">` |
| `offline-run` (Chromium, `file://`, red bloqueada) | automática escritorio | 0 solicitudes externas, 0 excepciones |
| `interactive-check` (emulación táctil, horizontal 844×390 y vertical 390×844) | automática escritorio | 26/26: GLB cargado, joystick, salto, cámara, SVG con 7 puntos, audio tras toque, guardar/exportar/importar, paneles dentro de pantalla |

Corrección hecha al verificador: detectaba como CSS `url(` el JS minificado (9 falsos positivos); ahora solo revisa `<style>` y atributos `style`, con prueba de regresión.

## NO probado (pendiente)
- **Android real**: apertura por `file://`, `<script type="module">` inline, localStorage, audio, táctil real, FPS, calentamiento. Seguir `PRUEBA_ANDROID.md`. **No debe darse por aprobado.**
- Rendimiento: los ~20 FPS medidos son de renderizado por software en el contenedor; no representan un móvil.
- Persistencia tras recarga se observó en Chromium de escritorio; no extrapolable a Android.

## Riesgos
- Peso: 632 KiB con GLB mínimo; medir cuando entren modelos reales.
- `file://` en el navegador Android objetivo (crítico: si falla, replantear antes de la Fase 2).
- Modelo y atrio son provisionales (no son arte definitivo).

## Siguiente paso
Probar `dist/index.html` en el Android objetivo con `PRUEBA_ANDROID.md` y reportar resultados. Solo con eso aprobado se inicia la Fase 2.
