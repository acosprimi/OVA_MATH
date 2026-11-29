# Fases de desarrollo — Sinú Quest

Las fases se ejecutan en orden. Una fase crítica no se considera aprobada solo porque el código compile.

| Fase | Nombre | Resultado verificable |
|---|---|---|
| 0 | Preparación | Repositorio organizado, dependencias y scripts |
| 1 | Viabilidad HTML/Android | Prototipo mínimo en un HTML y prueba offline |
| 2 | Prototipo jugable | Atrio provisional, personaje, movimiento y cámara |
| 3 | Mundo y navegación | Blockout completo, conexiones y carga progresiva |
| 4 | Personajes e interacción | Protagonista, NODO-7 y objetos interactivos |
| 5 | Motor pedagógico | Datos, cálculos, gráficas y actividades aisladas |
| 6 | Montaña rusa | Riel y carrito sincronizados con los datos |
| 7 | Actividades integradas | Retos conectados con los escenarios |
| 8 | Narrativa | Introducción, documentos, giro y epílogo |
| 9 | Arte definitivo | Modelos, materiales, animación y sonido |
| 10 | UI/UX y optimización | Android, bitácora, controles y rendimiento |
| 11 | Entrega | HTML autónomo, offline, fuente y ZIP |

## Fase 0 — Preparación

- Inspeccionar repositorio, rama, historial y cambios.
- Leer los documentos de `Documentacion/`.
- No asumir que existe código previo.
- Crear Vite + TypeScript + Three.js si falta la aplicación.
- Configurar scripts reales de verificación.
- Conservar la documentación intacta.

**Aprobación:** el proyecto instala dependencias, ejecuta el entorno de desarrollo y compila una escena mínima.

## Fase 1 — Viabilidad HTML/Android

- Crear escena Three.js.
- Integrar modelo GLB.
- Controles táctiles.
- UI HTML.
- Gráfica SVG.
- Audio activado por interacción.
- Guardado de prueba.
- Compilar un único HTML.
- Abrirlo localmente sin internet en Android.

**Aprobación:** el HTML abre y ejecuta la demostración offline en el dispositivo y navegador objetivo. Si no hay Android físico, queda pendiente la aprobación de dispositivo.

**Bloqueo:** no construir el mundo completo hasta resolver las restricciones críticas de `file://`, recursos y controles.

## Fase 2 — Prototipo jugable

Atrio provisional, pasarela, personaje temporal, movimiento, colisiones, cámara, terminal y pausa.

**Aprobación:** recorrer el atrio sin atravesar estructuras ni quedar atrapado.

## Fase 3 — Mundo y navegación

Construir blockout del CES-07, conexiones, niveles, escaleras, ascensores y carga progresiva.

**Aprobación:** completar el recorrido entre zonas desbloqueadas y conservar progreso al cambiar de zona.

## Fase 4 — Personajes e interacción

Integrar protagonista definitivo, rig, animaciones, NODO-7 y objetos.

**Aprobación:** animaciones y acciones contextuales sin errores críticos.

## Fase 5 — Motor pedagógico

Implementar fuente única, cálculos, gráficas, actividades, diagnóstico y evaluación.

**Aprobación:** resultados matemáticos correctos y coherentes con la fuente.

## Fase 6 — Montaña rusa

Generar riel, soportes, carrito, modos guiado/manual y dos cámaras.

**Aprobación:** los siete puntos originales se conservan; la interpolación no crea extremos; gráfica y riel permanecen sincronizados.

## Fase 7 — Actividades integradas

Conectar los módulos pedagógicos con las zonas del mundo, guardar evidencias y mostrar retroalimentación.

**Aprobación:** la progresión puede completarse y las actividades no son repetitivas.

## Fase 8 — Narrativa

Integrar escenas, documentos, subtítulos, pistas, giro final y epílogo.

**Aprobación:** la historia se entiende y las pistas preparan el desenlace.

## Fase 9 — Arte definitivo

Sustituir placeholders y optimizar modelos, materiales, texturas, animaciones y sonido.

**Aprobación:** identidad visual coherente y rendimiento dentro del presupuesto medido.

## Fase 10 — UI/UX y optimización

Completar menús, HUD, mapa, bitácora, accesibilidad, controles, configuración y rendimiento.

**Aprobación:** interfaz legible y utilizable en los dispositivos de prueba.

## Fase 11 — Entrega

Compilar HTML único, verificar dependencias, desconectar internet, probar en Android y generar ZIP del código fuente.

**Aprobación:** no hay errores críticos conocidos y se documentan las limitaciones restantes.

## Regla de paso entre fases

Cada fase termina con un informe corto:
- Estado.
- Criterios aprobados.
- Criterios pendientes.
- Pruebas ejecutadas.
- Archivos relevantes.
- Riesgos.

No iniciar una fase posterior si existe un fallo crítico que invalide la anterior.
