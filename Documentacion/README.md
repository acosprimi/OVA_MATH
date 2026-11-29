# SINÚ QUEST — Documentación maestra

**Versión:** 1.0  
**Estado:** Especificación consolidada para iniciar el desarrollo  
**Plataforma prioritaria:** Android  
**Entrega prevista:** Un único archivo HTML autónomo, ejecutable sin conexión en un navegador compatible.

## Propósito

Este paquete reúne los siete documentos de diseño de **Sinú Quest: El misterio de los siete registros**. Su función es servir como fuente común de requisitos para el desarrollo, las revisiones y las decisiones técnicas.

Los documentos se han armonizado para evitar diferencias entre la historia, las actividades, los espacios y la implementación.

## Índice

| Archivo | Contenido |
|---|---|
| `01_Guion_Narrativo.md` | Premisa, personajes, capítulos, pistas y desenlace |
| `02_Diseno_Pedagogico.md` | Objetivos, datos, actividades, evaluación y evidencias |
| `03_Diseno_UI_UX.md` | Interfaz, controles, bitácora, orientación y accesibilidad |
| `04_Arquitectura_Tecnica.md` | Tecnologías, módulos, generación del riel, offline y HTML único |
| `05_Direccion_Artistica.md` | Identidad visual, personajes, escenarios y recursos |
| `06_Plano_Maestro_CES07.md` | Distribución espacial, niveles, conexiones y navegación |
| `07_Implementacion_y_Pruebas.md` | Fases, criterios de aceptación y estrategia de pruebas |

## Decisiones consolidadas

- Motor 3D: **Three.js**.
- Lenguaje: **TypeScript**.
- Herramienta de desarrollo y compilación: **Vite**.
- Modelos 3D: preferentemente **GLB/glTF**.
- Sin Nuxt, Babylon.js, Pinia, bases de datos ni servicios backend.
- El desarrollo será modular; la entrega final deberá ser un solo HTML.
- El juego debe funcionar sin internet y no depender de CDN, fuentes remotas ni recursos externos.
- La exploración 3D se diseñará principalmente para orientación horizontal en Android.
- La bitácora podrá consultarse en vertical, con una página por pantalla.
- El protagonista será un personaje nuevo.
- NODO-7 se conservará como asistente opcional, silencioso y no intrusivo.
- El mundo tendrá un atrio central de varios niveles y un circuito elevado visible desde distintas zonas.
- Se descartan el movimiento/vehículo de Sketchbook y Ultimate Nature Pack.
- La serie de datos será centralizada y nunca se duplicarán manualmente los resultados en diferentes módulos.

## Fuente única de datos matemáticos

La serie de referencia de diseño es:

| Día | Nivel simulado |
|---|---:|
| Lunes | 2,4 m |
| Martes | 2,8 m |
| Miércoles | 3,3 m |
| Jueves | 3,0 m |
| Viernes | 3,6 m |
| Sábado | 3,2 m |
| Domingo | 2,7 m |

Resultados derivados:

- Máximo: viernes, 3,6 m.
- Mínimo: lunes, 2,4 m.
- Rango: 1,2 m.
- Variación neta: +0,3 m.
- Variaciones consecutivas: +0,4; +0,5; −0,3; +0,6; −0,4; −0,5 m.
- Mayor aumento: jueves a viernes, +0,6 m.
- Mayor disminución: sábado a domingo, −0,5 m.
- Tasa media de lunes a domingo: +0,05 m/día.

**Importante:** son datos simulados para fines educativos. No representan mediciones reales del río Sinú ni permiten elaborar pronósticos hidrológicos. Antes de programar las actividades definitivas, se debe contrastar esta serie con los archivos originales de la versión previa del proyecto si se decide recuperar sus datos. Si se detecta una discrepancia, se actualizará primero este README y el Documento 2; después se regenerarán los resultados desde la fuente única.

## Estructura narrativa consolidada

La experiencia tendrá un prólogo, seis capítulos y un epílogo:

1. Prólogo: La señal y el atrio central.
2. Capítulo 1: Los archivos perdidos.
3. Capítulo 2: El laboratorio de calibración.
4. Capítulo 3: La cámara hidráulica.
5. Capítulo 4: El sistema de mantenimiento.
6. Capítulo 5: El circuito experimental.
7. Capítulo 6: El núcleo de control.
8. Epílogo: Una nueva sesión.

El diagnóstico inicial ocurre en el atrio durante el prólogo. No constituye un capítulo adicional.

## Jerarquía para resolver contradicciones

1. Este README contiene las decisiones globales y la versión vigente de la serie.
2. El Documento 2 es la referencia pedagógica y matemática.
3. El Documento 4 define las restricciones técnicas.
4. Los demás documentos desarrollan los aspectos narrativos, visuales y espaciales.
5. Ninguna IA puede modificar una decisión global de forma unilateral. Debe señalar el conflicto y proponer el cambio antes de implementarlo.

## Pendientes que requieren validación durante el prototipo

- Comprobar en un Android real la apertura de un HTML local completamente autónomo.
- Comprobar qué mecanismos de almacenamiento funcionan en el navegador objetivo. El almacenamiento bajo `file://` puede variar; por ello la exportación/importación de respaldo es obligatoria.
- Medir el peso final del HTML y establecer un presupuesto real de recursos.
- Validar el rendimiento del dispositivo Android de referencia.
- Contrastar la serie de diseño con los archivos originales si se recupera contenido de una versión anterior.
- Definir los modelos y recursos definitivos mediante prototipos visuales, no por suposiciones.

## Cómo utilizar esta documentación

- Leer primero este README.
- Consultar el documento correspondiente a la tarea.
- No cargar los siete documentos completos en cada solicitud de modificación si la IA puede trabajar con el documento relevante y un resumen de requisitos globales.
- Mantener una sola rama estable del proyecto.
- Registrar cambios de decisiones mediante una actualización de versión.
