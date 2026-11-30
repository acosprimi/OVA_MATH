# Progreso de desarrollo

**Fases 0–1:** hechas (informe `INFORME_FASE_0_1.md`). **Fases 2–11:** implementadas en esta entrega (ver `INFORME_FASE_2_11.md`).

## Estado actual
Juego completo y jugable de extremo a extremo; HTML único en `dist/index.html`.

## Punto exacto de continuación (si se retoma)
1. **Prueba en Android real** siguiendo `PRUEBA_ANDROID.md`: carga, FPS (medir en el HUD de Chrome o con `?` inspector remoto), calentamiento a 5 min, joystick/cámara táctil, orientación, audio tras el primer toque, guardado en `file://` y exportar/importar. Si el FPS < 30: bajar `Calidad` (ya hay bajada automática < 20 FPS); candidatos: reducir `numLuces` en `Mundo`, quitar lluvia, reducir texturas (`Texturas.textura(size)`).
2. Sustituir arte procedural por GLB autorales **sin cambiar mecánicas** (`Protagonista.ts` conserva nombres de huesos y clips; `Mundo.decorar` es el único lugar con props).
3. Opcionales no hechos: laboratorio de profundización (Doc. 2 §5), liberación de zonas lejanas (`Mundo.construidas`), arrastre con puntero en las actividades de ordenar.
4. Mejoras de pulido: más variedad de props por zona, voz opcional de NODO-7 (desactivada por defecto según el Doc. 1).

## Mapa rápido de archivos clave
`src/Juego.ts` (flujo) · `src/world/Plano.ts` (plano maestro) · `src/coaster/Riel.ts` (riel matemático) · `src/interface/Actividades.ts` (todas las actividades) · `src/narrative/Historia.ts` (guion) · `src/journal/contenido.ts` (bitácora).
