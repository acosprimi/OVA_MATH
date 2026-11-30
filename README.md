# Sinú Quest · El misterio de los siete registros

OVA 3D de aventura y misterio científico para grado décimo: interpretación, representación y análisis de datos mediante gráficas.
Three.js + TypeScript + Vite · **un único HTML autónomo** (`dist/index.html`, ≈ 1,1 MiB; copia lista para repartir en `Entrega/SinuQuest.html`) que funciona sin internet, sin servidor y sin carpetas adicionales.

> Requisitos oficiales: [`Documentacion/`](Documentacion/) (no se modifica). Reglas de trabajo: `PaqueteIA/REGLAS_NO_NEGOCIABLES.md`.

## Para el estudiante (Android)
1. Copia `dist/index.html` al teléfono (USB, Drive, WhatsApp…).
2. Ábrelo con Chrome (Archivos → «Abrir con» Chrome, o `file:///storage/emulated/0/Download/index.html`). No requiere conexión.
3. Gira el teléfono a **horizontal** para explorar (la bitácora se puede leer en vertical).
4. Si el navegador no conserva el progreso en `file://`, el menú **Datos y respaldo** permite **exportar/importar** un JSON.

Controles según el dispositivo (ver «Entrada» abajo). En táctil: joystick con zona muerta y curva de respuesta (izq.), arrastre en la mitad derecha para la cámara (independiente del joystick), botones de interactuar, saltar y correr; en Configuración: sensibilidad, tamaño de botones, modo zurdo, volumen, movimiento reducido y calidad «Optimizada». Teclado: WASD/flechas, ratón, Espacio, **E** interactuar, Shift correr, Esc pausa, M mapa, B bitácora, **G** línea guía, **V** primera/tercera persona, C cámara del carrito, H ayuda NODO-7.

**Modo 2D** (Menú → Contenidos → Modo 2D): consulta de la bitácora y todas las actividades de la investigación (diagnóstico, capítulos 1–6, verificación final, historial y un laboratorio opcional sobre escalas) sin crear el mundo 3D, con el mismo progreso. Si WebGL falla o la carga tarda, el juego ofrece este modo automáticamente.

## Novedades de la entrega final

- **Menú principal** con escena real del CES-07 (el atrio con su riel, el carrito y la maquinaria, cámara lenta) construida **solo con la zona «atrio»** del escenario existente; no se crea el resto del mundo hasta pulsar Jugar/Continuar. Android de gama baja (≤ 4 GB o ≤ 4 núcleos), dispositivos sin WebGL o la opción «Fondo del menú → Simplificado» muestran una ilustración SVG estática; **Modo 2D** y **Contenidos** funcionan siempre sin 3D. Música ambiental opcional (icono de altavoz).
- **Créditos**: «Desarrollado por Acosprimi Polo Romero · Proyecto: Sinú Quest — El misterio de los siete registros», más las atribuciones de herramientas y recursos externos. Sin integrantes ni instituciones inventadas.
- **Entrada** (`interface/Entrada.ts`): Automático / Teclado y ratón / Táctil (Configuración → Controles). En automático se parte de las capacidades del dispositivo (puntero principal grueso y sin hover = táctil) y se corrige con eventos reales: un toque muestra los mandos táctiles; el teclado físico o el movimiento del ratón los ocultan (portátiles táctiles y móviles con teclado externo incluidos). En PC no aparecen joystick, botones ni zona de cámara; solo indicaciones contextuales de teclas. Pausa, ayuda, pantalla completa y cambio de cámara siguen visibles.
- **Prólogo jugable** («Viaje hacia el CES-07»): cinemática narrada sobre un paisaje de Córdoba (palmas, ceibas, carretera, río lejano, mástil con baliza) → el protagonista aparece junto a la carretera (tutorial natural de movimiento e interacción) → todoterreno estilizado (puerta, subir, acelerar, frenar, marcha atrás, girar, freno de mano, primera/tercera persona, estacionar, bajar) → trayecto de ≈ 60–90 s con curvas, señales y vistas parciales del complejo, guiado por la línea dorada → cinemática de llegada (fachada, identificación, arquitectura) → estacionar en la zona marcada, bajar, caminar al portón → apertura del portón (credencial) → historia existente (atrio, capítulos sin cambios). Narrador y asistente conservan voces y canales independientes; «Saltar cinemática» y «Omitir prólogo» siempre disponibles (y la opción «Omitir el prólogo en las partidas nuevas»). Recuperación segura: tecla **R** / botón «Recolocar» (también automática si queda atrapado ~9 s). El paisaje y el vehículo se **liberan** (geometrías, materiales, texturas, cielo y niebla restaurados) al cruzar el portón. Modo de pruebas: «Prólogo», «Probar el vehículo» y «Llegada al CES-07».
- Controles de PC en conducción: **W/↑** acelerar, **S/↓** frenar y marcha atrás, **A/D** o **←/→** girar, **Espacio** freno de mano, **V/C** cámara, **R** recolocar, **E** bajar, **Esc** pausa. En táctil, mandos específicos (giro, acelerador, freno, freno de mano, bajar y recolocar) que solo existen durante la conducción.

## Para el desarrollador
```bash
npm ci                 # versiones fijadas por package-lock.json
npm run dev            # desarrollo (NO es la prueba del HTML local)
npm run typecheck
npm test               # 94 pruebas automáticas (matemáticas, riel, frenado del carrito, navegación/progresión caminando, retos, guardado, aislamiento del modo de pruebas, voces/cinemáticas, interfaz, móvil y modo 2D con jsdom, verificador)
npm run test:track | test:world | test:pedagogy | test:integration
npm run build          # genera dist/index.html (vite-plugin-singlefile)
npm run verify:html    # inspección estática: 0 referencias externas de ejecución
npm run verify:offline # Chromium con file:// sin red; si no hay navegador, inspección estática y aviso explícito
npm run verify:recursos# comprueba enlaces externos con internet (marca PENDIENTE si no hay acceso)
npm run check          # typecheck + tests + build + verify:html + entrega (copia a Entrega/SinuQuest.html)
npm run verify:browser # Chromium con Playwright (requiere `npx playwright install chromium` y sus librerías del sistema): abre file://, comprueba menú, bitácora, caminar, línea guía, modo 2D, actividades y vista vertical
```

V4.1: proyecto `sinu-quest` sin React ni Tailwind; modo de pruebas con copia profunda y exportación bloqueada; narrador y asistente sin locuciones superpuestas ni subtítulos desincronizados; progresión y línea guía verificadas caminando; arrastre de puntos y teclados propios en móvil; liberación de geometrías/materiales al descargar zonas. Los enlaces del Centro de conocimiento son complementarios: en el entorno de compilación no se pudo verificar su disponibilidad HTTP y están marcados como **PENDIENTES** (no se inventaron recursos). La falta de internet no impide completar la experiencia.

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


## Novedades (narrativa, voces, pruebas y contenidos)
Narrador cinematográfico y asistente de voz independientes (voces locales; subtítulos siempre), cinemáticas saltables, línea guía que respeta puertas y paredes, modo de pruebas con progreso independiente (Configuración → avanzada), perfiles gráficos Bajo/Medio/Alto, escenarios con maquinaria viva, teclados propios para móvil, Centro de conocimiento (vídeos, lecturas y actividades externas bajo demanda) y modo 2D con plano ilustrado. Detalle y límites verificados en `PROGRESO_DESARROLLO.md`.
