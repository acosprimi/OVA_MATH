# Progreso de desarrollo

**Fases 0–11:** hechas (ver `INFORME_FASE_0_1.md` e `INFORME_FASE_2_11.md`). **Fase de calidad (esta entrega):** ver `INFORME_FASE_CALIDAD.md`.

## Estado actual
Juego completo y jugable de extremo a extremo; HTML único en `dist/index.html` (copia en `Entrega/SinuQuest.html`, versionada en git; `dist/` ya no está en `.gitignore`).

## Hecho en la fase de calidad
- Arranque robusto: interfaz/bitácora/modo 2D no dependen de WebGL; error de WebGL o carga lenta (12 s) → modo 2D con el mismo progreso. Contexto WebGL perdido/recuperado y pestaña oculta pausan el render.
- Modo 2D funcional (todas las actividades esenciales + bitácora + documentos + informe + laboratorio de escalas).
- Menú principal minimalista (Iniciar/Continuar, Contenidos, Configuración, Créditos, pantalla completa). Bitácora accesible desde el menú.
- Iconos SVG propios (`interface/Iconos.ts`) en lugar de emojis (sustitución automática, también en contenido dinámico).
- Línea guía al objetivo (A* con las mismas colisiones, ascensor incluido; chevrones instanciados; se desactiva con G / botón / Configuración).
- Movimiento: joystick con zona muerta y curva, aceleración suave, subpasos de colisión, coyote time y buffer de salto, rescate al último punto seguro (sin teletransportes de depuración), desatasco, cámara que no atraviesa muros, primera/tercera persona también al explorar (V).
- Animación: cadencia de marcha ligada a la velocidad real del suelo (sin patinar) y pelvis que sigue la fase de paso (pies en el suelo).
- Carrito: frenado progresivo y simétrico en los siete registros (v² = v0² + 2ad), guiado y manual; la geometría del riel y los datos no cambian.
- Rendimiento: bitácora/modo 2D pausan el 3D; presupuesto de píxeles por calidad (tope de DPR en celulares); calidad «Optimizada» por defecto en táctil la primera vez; bajada automática de calidad si <26 FPS medidos; las salas se construyen bajo demanda y se liberan (geometrías, materiales propios y texturas) 12 s después de dejar de verse; el estado dinámico (puertas, tanques, pantallas) se reaplica al reconstruir.
- Visual: ambientación por sala (paleta y objetos propios) con equipos colisionables pegados a muros (solo si hay espacio y sin tapar puertas ni interactivos) y detalles en techo/muros/suelo, todo fusionado por material.
- Pedagogía: bitácora ampliada (escalas, interpolación con ejemplo resuelto y fórmula, procedimiento de lectura en 5 pasos); laboratorio de profundización (predicción + manipulación + argumentación sin calificación automática del texto).
- Pruebas: `tests/ui.test.ts` (jsdom), `tests/navegador.test.ts`, frenado en `tests/coaster.test.ts`; verificador de navegador reescrito con los selectores actuales; `playwright` y `jsdom` añadidos como devDependencies.

## PENDIENTE / no verificado en este entorno (honestidad)
1. **No se pudo ejecutar un navegador aquí** (faltan librerías del sistema para Chromium): `npm run verify:browser` está actualizado pero NO se ejecutó. Hay que correrlo en un equipo con Chromium y, sobre todo, hacer la prueba en Android real (`PRUEBA_ANDROID.md`). **No se ha medido ningún FPS.** El objetivo (~30 FPS en gama media) es un objetivo de diseño, no un resultado.
2. Calidad visual: la ambientación es por código (primitivas fusionadas); sigue pendiente revisar capturas reales y ajustar posiciones de detalles murales, y sustituir arte procedural por GLB autorales si se desea más fidelidad (rostro/cabello del protagonista, texturas).
3. Instancing real (`InstancedMesh`) solo en la línea guía y el riel; el resto usa fusión por material (pocas llamadas de dibujo). Auditar con `renderer.info` en dispositivo.
4. El recorrido del carrito sigue requiriendo el 3D; en 2D hay un recorrido equivalente sobre la gráfica (misma serie, curva y relación altura–nivel).
5. Opcional: arrastre con puntero en actividades de ordenar (hoy selección táctil), voz opcional de NODO-7.

## Mapa rápido de archivos clave
`src/main.ts` (arranque y plan B 2D) · `src/Juego.ts` (flujo) · `src/interface/Hub2D.ts` (modo 2D) · `src/interface/UI.ts` · `src/world/Plano.ts` (plano + props) · `src/world/Ambientacion.ts` · `src/world/Navegador.ts` + `LineaGuia.ts` · `src/coaster/Riel.ts` / `Control.ts` · `src/interface/Actividades.ts` · `src/narrative/Historia.ts` · `src/journal/contenido.ts`.
