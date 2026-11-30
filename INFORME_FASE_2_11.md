# Informe — Fases 2 a 11 (Sinú Quest)

Estado: **historia completa jugable de principio a fin, compilada en un único HTML (`dist/index.html`, ≈ 840 KiB)**.
Distinción exigida por `REGLAS_NO_NEGOCIABLES.md` §F: *implementado / compilado / probado automáticamente / probado manualmente / probado en Android real / pendiente*.

## Funcionalidades implementadas
- **Mundo CES-07** (Doc. 6): exterior con lluvia y río, vestíbulo, **atrio de tres niveles** (planta, galería en anillo, vacío central de 15 m, escalera industrial, ascensor panorámico, columnas, ventanales, claraboyas, consola central y tablero de siete registros que se ilumina al recuperar datos), laboratorio, archivo subterráneo, cámara hidráulica (cinco depósitos 3D ligados al simulador), mantenimiento, hangar y núcleo. Puertas con lámpara de estado y mensajes de bloqueo, señalización A-00/AR-01/LB-02/CH-03/MT-04/HG-05/NC-07, tres niveles conectados.
- **Circuito experimental** sobre el vacío del atrio, atravesando una abertura del hangar y terminando en la galería; carriles ámbar (registros originales) y turquesa (interpolación), aros y etiquetas de los 7 registros, soportes derivados del propio riel.
- **Protagonista nuevo**: malla suave *skinned* (≈ 5 000 triángulos), esqueleto humanoide de 17 huesos con mezcla de pesos, rostro con parpadeo y expresiones, mochila, credencial y dispositivo de muñeca; 12 clips (idle, caminar, correr, saltar, caer, aterrizar, girar, interactuar, examinar, sentarse, salir, conducir) con transiciones suaves.
- **NODO-7**: unidad blanca/grafito con lente turquesa, indicadores ámbar, propulsores y haz de escaneo; silencioso. La ayuda en tres niveles (orientación, procedimiento, pista específica) es **opcional y está desactivada por defecto** (Configuración).
- **Carrito y montaña rusa**: riel generado desde la serie (transformación lineal constante + PCHIP), modos **guiado** (pausa, repetición) y **manual** (acelerar/frenar), cámaras **primera y tercera persona** intercambiables sin reiniciar, gráfica compacta con posición, etiqueta *REGISTRADO/ESTIMADO*.
- **Actividades variadas** (Doc. 2): diagnóstico de 5 retos sin pistas; Archivo (variables, ordenar/restaurar registros, tabla vs. gráfica con punto desplazado, sonda registrado/estimado y clasificación); Laboratorio (ejes, escala, ubicar 7 puntos con alternativa numérica, unir en orden, detectar inconsistencia); Cámara hidráulica (4 experimentos con ciclo predicción→modificación→observación→comparación→explicación); Mantenimiento (clasificar variaciones incluyendo «sin cambio», reconstruir módulos, mayor aumento justificado); Recorrido (reflexión con respuesta abierta); Núcleo (7 pasos de validación + conclusión propia) y **verificación final con otra serie** y comparación con el diagnóstico. Retroalimentación explicativa, pistas graduadas que no revelan la solución, registro de intentos/pistas/primer intento/evidencias.
- **Bitácora** con aspecto de libro: 20 páginas (10 secciones, ejemplos resueltos, gráficas SVG, glosario y fórmulas), índice, marcadores, progreso de lectura, deslizamiento, teclado y **hoja que gira**; dos páginas en pantallas amplias, una en teléfono/vertical.
- **Narrativa**: intro omitible, activación de NODO-7, 8 pistas progresivas en documentos, 12 documentos, escena del hangar, **revelación final** (grabación, orden de suspensión, «RESPONSABLE IDENTIFICADO: USTED»), epílogo y «SESIÓN 08». Subtítulos siempre; sin voz obligatoria.
- **UI/Android**: menú sobre el atrio animado, HUD, mapa por niveles, documentos y pistas, informe exportable, configuración (calidad, sensibilidades, tamaño de botones, audio, subtítulos, movimiento reducido, contraste, texto grande), aviso de orientación, controles táctiles automáticos, zonas seguras.
- **Guardado** con verificación real (escribe y lee), exportación/importación JSON y aviso si no es persistente.
- **Optimización**: geometría estática fusionada por material y zona, materiales/texturas compartidos, carga progresiva (3 zonas primero, el resto en segundo plano), solo se dibuja la zona actual y vecinas, 4 luces dinámicas que siguen al jugador (2 en calidad baja), sin sombras ni posprocesado, resolución de render por perfil y bajada automática si hay <20 FPS.

## Pruebas ejecutadas (resultado real)
| Prueba | Nivel | Resultado |
|---|---|---|
| `tsc --noEmit` | compilación | correcto |
| `npm test` (43 pruebas: matemáticas, gráfica, guardado, verificador, **riel**, **carrito**, **navegación**, **retos**) | automática | 43/43 |
| Navegación: BFS con colisiones reales; todos los interactivos, zonas y plataformas alcanzables; el sector técnico no es alcanzable con puertas cerradas | automática | aprobada |
| Riel: 7 puntos exactos, máx/mín, orden, diferencias, sin sobreoscilación, continuidad, no atraviesa estructuras | automática | aprobada |
| `verify:html` | estática | 0 referencias externas |
| Chromium headless (file://, GL por software, emulación táctil 844×390 y 390×844, 1280×720): arranque, menú, intro, 11 vistas del mundo, diagnóstico por DOM, Terminal 1, mesa de trazado, hidráulica, bitácora (doble y vertical, animación), recorrido guiado en 3ª y 1ª persona hasta la llegada, final y epílogo; render + verificación de los 49 pasos de actividades | manual/automática de escritorio | sin excepciones ni solicitudes externas |

## NO probado / limitaciones (honestidad técnica)
- **No se probó en un Android físico en estas fases** (la apertura de la base técnica sí fue validada por el usuario en Fase 1). Rendimiento (FPS, calentamiento, memoria), táctil real, audio audible y persistencia de `localStorage` en `file://` del navegador objetivo siguen **pendientes**; seguir `PRUEBA_ANDROID.md`.
- Los modelos (protagonista, NODO-7, carrito, arquitectura) se **generan por código**; no son GLB autorales modelados en un DCC. El protagonista sí es una malla suave con rig y animaciones propias, pero su calidad artística es la de un modelo procedural.
- Arrastrar y soltar se sustituyó por **selección táctil** (permitida por el Doc. 3 §10); no hay arrastre con puntero.
- La carga progresiva construye zonas por etapas y oculta las lejanas, pero **no libera** geometrías de zonas ya construidas (el complejo es pequeño).
- El «laboratorio de profundización» opcional (Doc. 2 §5) no se implementó. La Dra. Salcedo aparece solo en documentos/grabaciones (por diseño).
- Los iconos del HUD usan emojis: dependen de las fuentes del dispositivo (en el entorno de pruebas no había fuente de emojis y se veían como cuadros).
- `scripts/offline-run.mjs` es de Fase 1 y no conoce los selectores nuevos; use `npm run verify:browser`.
