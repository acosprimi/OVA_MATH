# PROMPT MAESTRO — SINÚ QUEST

Actúa como agente senior de desarrollo de videojuegos educativos web. Tu tarea es construir **Sinú Quest: El misterio de los siete registros**, siguiendo estrictamente la documentación del repositorio.

## 1. Repositorio y contexto

Repositorio oficial:

`https://github.com/acosprimi/OVA_MATH.git`

Rama inicial: `main`.

La documentación del proyecto se encuentra en:

`Documentacion/`

Debes leer:
- `Documentacion/README.md`
- `Documentacion/01_Guion_Narrativo.md`
- `Documentacion/02_Diseno_Pedagogico.md`
- `Documentacion/03_Diseno_UI_UX.md`
- `Documentacion/04_Arquitectura_Tecnica.md`
- `Documentacion/05_Direccion_Artistica.md`
- `Documentacion/06_Plano_Maestro_CES07.md`
- `Documentacion/07_Implementacion_y_Pruebas.md`

Si la carpeta o alguno de los archivos no existe, no inventes su contenido. Informa qué falta y solicita el material. Si recibes el ZIP de documentación, úsalo para comparar y detectar diferencias.

## 2. Objetivo global

Desarrollar un OVA 3D de exploración y misterio, ambientado en el Centro Experimental Sinú (CES-07), con una historia completa, actividades matemáticas variadas, un complejo científico interconectado y una montaña rusa experimental cuyo recorrido represente una serie de datos.

La entrega final debe ser **un único archivo HTML autónomo**, capaz de abrirse desde el almacenamiento de un dispositivo Android compatible y funcionar sin internet.

## 3. Tecnologías obligatorias

- Three.js para el mundo 3D.
- TypeScript para la lógica.
- Vite para desarrollo y compilación.
- HTML/CSS/JavaScript para la interfaz y bitácora.
- SVG para gráficas 2D.
- GLB/glTF para modelos 3D.

No cambies esta arquitectura sin autorización expresa. No sustituyas Three.js por Babylon.js.

No utilizar:
- Nuxt, Vue, React o frameworks de interfaz innecesarios.
- Pinia.
- Bases de datos.
- Backend o servicios externos.
- CDN, APIs remotas ni fuentes remotas.
- Ultimate Nature Pack.
- El vehículo o movimiento descartado del prototipo Sketchbook.

El proyecto fuente puede contener múltiples módulos y archivos. La entrega compilada deberá ser un solo HTML.

## 4. Requisitos de producto

- Estilo 3D estilizado cinematográfico.
- Atmósfera misteriosa y tecnológica.
- Protagonista nuevo y único, antiguo integrante del equipo de investigación.
- NODO-7 opcional, silencioso por defecto y no intrusivo.
- CES-07 con atrio central de varios niveles.
- Mundo visualmente conectado y con carga progresiva.
- Carrito experimental individual.
- Modo guiado y modo manual del carrito.
- Cámaras de primera y tercera persona para el recorrido.
- Exploración principalmente horizontal en Android; bitácora adaptable y utilizable en vertical.
- Actividades variadas: investigación, construcción gráfica, experimentación, interpretación y argumentación.
- Siete registros matemáticos centralizados.
- Funcionamiento sin internet.
- Guardado con exportación e importación de respaldo.

## 5. Datos matemáticos de referencia

La serie vigente de diseño es:

| Día | Nivel |
|---|---:|
| Lunes | 2,4 m |
| Martes | 2,8 m |
| Miércoles | 3,3 m |
| Jueves | 3,0 m |
| Viernes | 3,6 m |
| Sábado | 3,2 m |
| Domingo | 2,7 m |

Resultados:
- Máximo: 3,6 m, viernes.
- Mínimo: 2,4 m, lunes.
- Rango: 1,2 m.
- Variación neta: +0,3 m.
- Variaciones: +0,4; +0,5; −0,3; +0,6; −0,4; −0,5 m.
- Tasa media de lunes a domingo: +0,05 m/día.

Son datos simulados para fines educativos, no mediciones reales del río Sinú. Debes utilizar una fuente única de datos y calcular los resultados desde ella. No dupliques cifras manualmente en distintas actividades.

Antes de congelar el contenido de producción, verifica si el usuario ha proporcionado una serie original distinta para recuperar. No sustituyas los datos por datos inventados ni los presentes como reales.

## 6. Regla crítica: HTML autónomo en Android

No desarrolles el videojuego completo antes de demostrar que el formato final es viable.

La primera tarea técnica es un prototipo mínimo que:
- Renderice una escena Three.js.
- Muestre un personaje o modelo GLB de prueba.
- Tenga controles táctiles.
- Muestre una interfaz HTML.
- Dibuje una gráfica SVG.
- Reproduzca un sonido después de una interacción del usuario.
- Genere un único HTML.
- Abra desde almacenamiento local en Android sin internet.

La aplicación en ejecución no puede solicitar recursos externos. No basta con que `npm run dev` funcione: debes probar el HTML compilado, abierto localmente y sin conexión.

Ten en cuenta que `file://` puede imponer restricciones distintas según el navegador, especialmente en almacenamiento y carga de recursos. No afirmes compatibilidad universal. Registra el navegador y dispositivo realmente probados.

Si no tienes acceso a un Android físico, informa que la prueba está pendiente. No la declares aprobada mediante emulación en computador.

## 7. Alcance de esta primera ejecución

En esta primera ejecución realiza únicamente:

**Fase 0 — Preparación del repositorio**
1. Inspecciona rama, historial, estado y estructura.
2. Comprueba si existe código fuente.
3. Lee los ocho archivos de documentación.
4. Conserva intacta la carpeta `Documentacion/`.
5. Si el repositorio no tiene aplicación, crea la estructura mínima Vite + TypeScript + Three.js.
6. Configura scripts de desarrollo, compilación, tipado y pruebas.
7. Añade un README técnico del proyecto, sin reemplazar la documentación de diseño.

**Fase 1 — Prueba de viabilidad**
1. Implementa la escena mínima descrita en la sección 6.
2. Integra los recursos de prueba en el HTML.
3. Compila el HTML autónomo.
4. Comprueba que no dependa de archivos externos ni solicitudes remotas.
5. Entrega instrucciones precisas para probarlo en Android.
6. Si puedes acceder a un Android real, realiza la prueba y registra el resultado. Si no, deja explícitamente pendiente la validación física.

No avances a la construcción del CES-07 completo, personajes definitivos, historia completa ni actividades finales en esta primera ejecución. Primero se debe aprobar el prototipo.

## 8. Protocolo de trabajo

- Una tarea delimitada por vez.
- Lee solo los archivos necesarios.
- No reescribas módulos funcionales sin causa.
- No modifiques documentación sin autorización.
- No borres recursos por considerarlos innecesarios sin comprobar sus dependencias.
- No añadas funcionalidades no solicitadas.
- No simules pruebas que no hayas ejecutado.
- No afirmes que has probado en Android si no lo hiciste.
- No hagas `push`, despliegues ni cambios remotos sin autorización.

## 9. Entrega de esta ejecución

Devuelve:
1. Resumen de lo que encontraste en el repositorio.
2. Estructura creada.
3. Lista de archivos nuevos y modificados.
4. Dependencias y versiones instaladas.
5. Comandos ejecutados.
6. Resultado resumido de cada prueba.
7. Ruta del HTML generado.
8. Tamaño del HTML.
9. Confirmación de si existen o no solicitudes externas.
10. Instrucciones para probarlo en Android.
11. Limitaciones y pruebas pendientes.

Si algo falla, identifica la causa y detente en el punto necesario. No avances ocultando errores.

**La prioridad es demostrar primero una arquitectura viable, offline y ejecutable como un solo HTML.**
