# Documento 7. Plan de implementación y pruebas
## Sinú Quest: El misterio de los siete registros

**Versión:** 1.0  
**Objetivo:** Construir una experiencia completa, estable, optimizada y distribuible en un único HTML autónomo.

## 1. Estrategia general

El desarrollo será incremental. Cada fase producirá una versión funcional que servirá como base para la siguiente.

Reglas:
1. No avanzar si una fase crítica no supera sus criterios de aceptación.
2. No producir modelos definitivos antes de validar las mecánicas y dimensiones.
3. No ejecutar la suite completa después de cada cambio menor.
4. Mantener una sola versión principal del proyecto.
5. Probar el HTML autónomo en Android desde el inicio, no al final.

## 2. Fases de implementación

### Fase 0 — Preparación
- Crear Vite + TypeScript.
- Instalar Three.js.
- Configurar compilación.
- Crear estructura modular.
- Definir estados y eventos.
- Centralizar la serie matemática.
- Preparar scripts de pruebas.

**Salida:** proyecto organizado y compilable.

### Fase 1 — Viabilidad técnica y HTML autónomo
Crear una escena mínima con:
- Un personaje provisional.
- Una cámara.
- Controles táctiles.
- Una interfaz.
- Una gráfica SVG.
- Un modelo GLB.
- Un sonido.
- Un guardado de prueba.

Compilar a un HTML y abrirlo desde un Android real sin conexión.

**Pruebas obligatorias:** renderizado, controles, recursos embebidos, apertura offline y comportamiento del almacenamiento.

**Salida:** prueba real de viabilidad. No continuar con producción completa si esta fase falla.

### Fase 2 — Prototipo jugable
- Atrio provisional.
- Pasarela.
- Personaje.
- Movimiento y colisiones.
- Cámara.
- Interacciones.
- Terminal.
- Menú de pausa.

**Salida:** el jugador puede explorar el atrio e interactuar.

### Fase 3 — Mundo y navegación
- Blockout de todas las habitaciones.
- Niveles y conexiones.
- Escaleras y ascensores.
- Puertas y pasarelas.
- Carga progresiva.
- Pruebas de navegación.

Después de aprobar el blockout, se integran modelos definitivos.

### Fase 4 — Personajes e interacción
- Protagonista definitivo.
- Rig y animaciones.
- NODO-7.
- Objetos interactivos.
- Documentos.
- Terminales.
- Sistema de objetivos.

### Fase 5 — Motor pedagógico
- Fuente única de datos.
- Cálculos.
- Tablas.
- Coordenadas.
- Gráficas.
- Variaciones.
- Máximos, mínimos y rango.
- Tasa media.
- Diagnóstico y evaluación.
- Retroalimentación.

Las actividades deben funcionar antes de conectarlas con el mundo 3D.

### Fase 6 — Montaña rusa
- Transformación de coordenadas.
- Interpolación de forma preservada.
- Generación del riel.
- Geometría y soportes.
- Carrito.
- Movimiento y velocidad.
- Modo guiado y manual.
- Cámaras.
- Sincronización con la gráfica.

**Salida:** riel matemáticamente verificable y carrito funcional.

### Fase 7 — Actividades integradas
Conectar las actividades con archivo, laboratorio, cámara hidráulica, mantenimiento, hangar y núcleo.

Implementar progreso, intentos, pistas, evidencias e informe.

### Fase 8 — Narrativa
- Introducción.
- Diálogos y subtítulos.
- Documentos.
- Grabaciones.
- Pistas.
- Giro final.
- Epílogo.

### Fase 9 — Arte definitivo
Sustituir recursos provisionales por modelos, materiales, iluminación, animaciones y sonidos definitivos. No cambiar mecánicas estables sin justificación.

### Fase 10 — UI/UX y optimización
- Menús.
- HUD.
- Mapa.
- Bitácora.
- Consolas.
- Configuración.
- Accesibilidad.
- Perfiles gráficos.
- Guardado y respaldo.
- Optimización para Android.

### Fase 11 — Compilación y entrega
- Integrar recursos.
- Generar un único HTML.
- Inspeccionar dependencias.
- Probar sin internet.
- Validar en Android.
- Entregar código fuente y ZIP de respaldo.

## 3. Estrategia de pruebas para reducir consumo de tokens

### Distinción importante

Ejecutar scripts locales como TypeScript, pruebas unitarias o compilación no consume por sí mismo tokens de la IA. El consumo de IA aparece cuando se vuelve a enviar contexto extenso, registros completos o se solicita análisis repetido.

Por eso, los scripts deben producir resultados breves y la IA recibirá solo la información necesaria para corregir.

### Niveles de prueba

| Nivel | Tipo | Uso |
|---|---|---|
| P0 | Verificación rápida | Después de cambios relevantes |
| P1 | Prueba específica | Al terminar un módulo |
| P2 | Integración | Al conectar módulos |
| P3 | Suite completa | En hitos y antes de entregar |

**P0:** comprobación de TypeScript, sintaxis, compilación rápida y archivos afectados.

**P1:** pruebas del módulo modificado.

**P2:** pruebas entre módulos conectados, por ejemplo gráfica + riel + carrito.

**P3:** suite completa, build final y validación integral.

### Scripts recomendados

El proyecto deberá definir scripts equivalentes a:
- `typecheck`
- `test:math`
- `test:track`
- `test:world`
- `test:ui`
- `test:integration`
- `test`
- `build`
- `check`

Los nombres pueden ajustarse al configurar el proyecto, pero las responsabilidades deben mantenerse.

## 4. Protocolo de corrección

Cuando una prueba falle:

1. Identificar la primera prueba fallida.
2. Extraer el mensaje relevante.
3. Identificar el archivo responsable.
4. Leer ese archivo y sus dependencias directas.
5. Corregir la causa.
6. Repetir la prueba específica.
7. Ejecutar una verificación de tipo o compilación.

Si el mismo error persiste tras dos intentos razonables, detener cambios automáticos y presentar un diagnóstico. No seguir modificando archivos sin entender la causa.

## 5. Formato de resultados

Las IA deberán resumir resultados. Ejemplo:

```text
PRUEBAS: MOTOR MATEMÁTICO
Estado: APROBADO
Ejecutadas: 12
Correctas: 12
Fallidas: 0
Archivos modificados:
- MathEngine.ts
```

En caso de error:

```text
PRUEBAS: GENERADOR DE RIELES
Estado: FALLIDO
Ejecutadas: 8
Correctas: 7
Fallidas: 1
Error:
El punto máximo no coincide con la coordenada original.
Prueba:
preservesOriginalMaximum
Archivo:
TrackGenerator.ts
```

No enviar registros completos de cientos de líneas si bastan el nombre de la prueba y el mensaje relevante.

## 6. Pruebas matemáticas obligatorias

Con la serie del Documento 2 se comprobará:
- Orden cronológico.
- Unidades.
- Máximo y mínimo.
- Rango.
- Variaciones consecutivas.
- Variación neta.
- Tasa media.
- Redondeo.
- Correspondencia tabla/gráfica.

Los datos originales no podrán alterarse para hacer pasar una prueba.

## 7. Pruebas del riel

Comprobar:
1. Los siete puntos originales.
2. Conservación del máximo y mínimo.
3. Orden temporal.
4. Diferencias relativas.
5. Ausencia de extremos artificiales.
6. Continuidad.
7. Sincronización con la gráfica.
8. Pausa y reanudación.
9. Aceleración y frenado.
10. Dos cámaras sin reinicio.

La apariencia visual no basta para aprobar el riel.

## 8. Pruebas del mundo

Movimiento, colisiones, escaleras, ascensores, puertas, interacciones, carga de zonas, descarga de recursos y conservación del progreso.

## 9. Pruebas UI/UX y Android

Probar menú, HUD, joystick, cámara táctil, bitácora, consolas, orientación, zonas seguras, tamaños de texto y superposiciones.

Dispositivos:
- Computador con teclado y ratón.
- Android de pantalla pequeña.
- Android de pantalla mayor.
- Tableta si está disponible.

## 10. Rendimiento

Medir en Android real:
- FPS y tiempo de cuadro.
- Memoria.
- Tiempo de carga.
- Fluidez.
- Estabilidad en sesiones prolongadas.
- Comportamiento al cambiar de zona.

Objetivo inicial: aproximadamente 30 FPS estables en el dispositivo Android de referencia. No se dará por cumplido mediante una estimación en computador.

## 11. Pruebas del HTML autónomo

1. Generar el HTML.
2. Desconectar internet.
3. Abrirlo desde el almacenamiento de Android.
4. Iniciar una partida.
5. Completar una actividad.
6. Abrir la bitácora.
7. Recorrer la montaña rusa.
8. Cerrar y volver a abrir.
9. Comprobar el comportamiento del guardado.
10. Probar exportación e importación.
11. Verificar ausencia de solicitudes externas y archivos requeridos.

## 12. Trabajo con tres IA

Las tres IA no modificarán simultáneamente la misma copia de trabajo.

Distribución inicial propuesta:
- ChatGPT: coordinación, arquitectura e integración.
- Claude: implementación de tareas delimitadas.
- Gemini: revisión independiente y auditorías específicas.

Esta distribución es provisional y podrá cambiar tras una prueba técnica comparativa.

Solo habrá una IA implementadora por tarea. Las demás actuarán como revisoras de lectura o se reservarán para tareas diferentes.

## 13. Control de versiones

Utilizar Git:
- `main`: versión estable.
- `development`: integración.
- `feature/nombre`: funcionalidades delimitadas.

Cada fase aprobada tendrá un commit. Las IA deberán indicar archivos modificados, pruebas ejecutadas, errores pendientes y estado de compilación.

## 14. Control de alcance

### Obligatorio
- Historia completa.
- Siete registros.
- Actividades.
- Montaña rusa.
- Protagonista.
- NODO-7 opcional.
- Mundo 3D.
- Bitácora.
- Controles Android.
- Funcionamiento offline.
- HTML único.

### Secundario
- Efectos ambientales adicionales.
- Animaciones decorativas.
- Detalles de ambientación.
- Personalización estética.
- Contenido opcional.

Si una función secundaria perjudica el rendimiento o la estabilidad, se pospondrá.

## 15. Criterios de entrega

El proyecto estará listo cuando:
- La historia pueda completarse.
- Las actividades funcionen.
- Los cálculos sean correctos.
- El riel represente los datos.
- El personaje y las cámaras funcionen.
- Los controles Android respondan.
- La bitácora sea legible.
- El mundo sea navegable.
- El rendimiento sea aceptable.
- El HTML sea autónomo.
- La experiencia funcione sin internet.
- No existan errores críticos conocidos.

La compilación correcta en computador no equivale a una entrega terminada. La validación final requiere pruebas en el dispositivo objetivo.
