# Documento 3. Diseño de interfaz y experiencia de usuario
## Sinú Quest: El misterio de los siete registros

**Versión:** 1.0  
**Estilo:** 3D estilizado cinematográfico.  
**Plataforma prioritaria:** Android.  
**Orientación de exploración:** Horizontal.  
**Bitácora:** Vertical permitida.

## 1. Principios de diseño

La interfaz debe integrarse con el mundo 3D y no parecer una página web convencional superpuesta al videojuego.

Principios:
- Limpia y poco invasiva.
- Información contextual.
- Controles táctiles amplios.
- Tipografía legible.
- Jerarquía visual clara.
- Animaciones breves.
- Adaptación real a pantallas pequeñas.
- Sin dependencia de instrucciones habladas.
- Sin paneles que oculten innecesariamente al personaje o los objetos.

## 2. Identidad visual

### 2.1. Paleta

| Color | Código | Uso |
|---|---|---|
| Azul petróleo | `#123B43` | Fondos y paneles |
| Turquesa | `#176C70` | Interacción y sistemas activos |
| Ámbar | `#E5A84B` | Advertencias y hallazgos |
| Gris claro | `#B9C6C1` | Textos secundarios |
| Grafito | `#28343A` | Superficies |
| Blanco cálido | `#F0F0E8` | Textos principales |

Los estados no dependerán únicamente del color; tendrán iconos, etiquetas o símbolos.

### 2.2. Tipografía

- Interfaz: sans serif legible.
- Bitácora: tipografía editorial para títulos y texto de lectura cómodo.
- Fórmulas y tablas: sans serif clara.
- Evitar fuentes decorativas y tamaños pequeños.

### 2.3. Materiales de interfaz

Paneles oscuros ligeramente translúcidos, bordes discretos, indicadores luminosos moderados y sombras controladas. No abusar de hologramas ni brillos.

## 3. Menú principal

El fondo será una escena 3D del atrio. La cámara mostrará lentamente el edificio, las pasarelas y el riel suspendido.

Opciones:
- Continuar investigación (solo si existe progreso recuperable).
- Nueva investigación.
- Bitácora.
- Configuración.
- Créditos.

No incluir tiendas, monedas, anuncios ni pagos.

## 4. Introducción cinematográfica

Durante la introducción:
- No aparecerán controles de exploración.
- Se mostrarán subtítulos.
- La cámara tendrá movimientos suaves.
- La secuencia podrá omitirse.
- Al terminar se activarán los controles del dispositivo.

La introducción no se repetirá automáticamente en cada sesión.

## 5. HUD de exploración

### 5.1. Computador

- Superior izquierda: objetivo actual.
- Superior derecha: progreso 0/7, mapa y bitácora.
- Inferior: indicación contextual y teclas.
- Centro: indicador discreto de interacción cuando sea necesario.

### 5.2. Android

La exploración se diseñará principalmente en horizontal:
- Superior izquierda: objetivo compacto.
- Superior derecha: progreso, mapa y bitácora.
- Inferior izquierda: joystick virtual.
- Inferior derecha: interacción, salto y carrera.
- Centro: información contextual breve.

El joystick permitirá movimiento progresivo. La cámara tendrá un área táctil independiente. Los botones respetarán las zonas seguras de la pantalla.

## 6. Orientación del dispositivo

No se obligará a mantener el teléfono horizontal durante toda la experiencia.

- Exploración 3D: horizontal recomendada y solicitada mediante aviso visual si el dispositivo está vertical.
- Bitácora: vertical permitida, con una página por pantalla.
- Menús: adaptables a ambas orientaciones.
- Tabletas y computadores: distribución según el espacio disponible.

No se dependerá de una API de bloqueo de orientación que pueda estar restringida al abrir un archivo local. Se detectará la orientación y se mostrarán indicaciones. El retorno a la exploración recordará al usuario que vuelva a horizontal.

## 7. Interacción

Al acercarse a un objeto aparece una indicación contextual, por ejemplo: **EXAMINAR TERMINAL**.

Al interactuar:
1. El personaje deja de desplazarse.
2. La cámara se ajusta si es necesario.
3. Se abre el panel correspondiente.
4. El mundo se pausa cuando la tarea requiera atención.
5. Al cerrar, se restaura el estado de exploración.

Toda interacción importante tendrá alternativa táctil y de teclado. No se exigirá precisión extrema.

## 8. Mapa

El mapa será esquemático y mostrará:
- Atrio.
- Archivo.
- Laboratorio.
- Cámara hidráulica.
- Mantenimiento.
- Hangar.
- Núcleo.
- Posición actual.
- Objetivo activo.
- Zonas desbloqueadas.

No revelará automáticamente acertijos ni documentos secretos.

## 9. Bitácora

La bitácora se inspirará en el prototipo de libro interactivo de referencia, pero se adaptará a cada pantalla.

- Pantallas amplias: libro abierto de dos páginas.
- Teléfonos en vertical: una página por pantalla.
- Teléfonos en horizontal: una o dos páginas según el espacio real y la legibilidad.

Funciones:
- Índice.
- Navegación por botones.
- Deslizamiento opcional.
- Marcadores.
- Gráficas ampliables.
- Ejemplos.
- Texto seleccionable.
- Progreso de lectura.

Al abrirla, el mundo se pausa. Al cerrarla, se restaura el estado anterior.

## 10. Consolas y actividades

### Consola del archivo
Documentos, tabla, integridad y comparación.

### Mesa de calibración
- Tabla de datos.
- Plano cartesiano.
- Ejes y escala.
- Herramientas para colocar puntos.
- Comprobación.

En móvil, las áreas se presentarán mediante pestañas o paneles alternables. Habrá alternativa numérica a la interacción por arrastre.

### Consola hidráulica
- Variable modificable.
- Valor actual.
- Tabla y gráfica sincronizadas.
- Resultado de simulación.
- Reinicio.

Se distinguirán claramente los registros originales de los datos hipotéticos.

### Panel de mantenimiento
Módulos con símbolo, etiqueta, estado y posición. La solución podrá realizarse mediante arrastre o selección táctil.

## 11. Interfaz de la montaña rusa

### Modo guiado
- Velocidad.
- Estado del recorrido.
- Gráfica compacta.
- Posición actual.
- Pausa, reanudación y repetición.
- Cambio de cámara.

### Modo manual
- Aceleración.
- Freno.
- Velocidad.
- Pausa.
- Cambio de cámara.

En Android, los controles estarán en la zona inferior derecha y tendrán dimensiones táctiles adecuadas.

### Cámaras
- Primera persona: desde el carrito, con horizonte estable y movimiento configurable.
- Tercera persona: seguimiento detrás del carrito, con distancia controlada.

Cambiar de cámara no reiniciará el recorrido.

### Comodidad visual
Opciones para reducir movimiento, sacudidas y efectos intensos. El recorrido podrá pausarse en cualquier momento.

## 12. NODO-7

NODO-7 tendrá un panel pequeño y discreto. Estará desactivado por defecto o podrá silenciarse desde configuración.

Funciones:
- Orientación contextual.
- Pistas opcionales.
- Señalización de objetos.
- Ayuda en tres niveles: orientación general, procedimiento y pista específica.

No hablará automáticamente, no interrumpirá la exploración y no resolverá actividades.

## 13. Evaluación e informe

El informe mostrará:
- Actividades completadas.
- Registros recuperados.
- Resultados matemáticos.
- Desempeño diagnóstico y final.
- Aciertos al primer intento.
- Correcciones.
- Pistas utilizadas.
- Explicación escrita.

No asignará automáticamente una nota a respuestas abiertas. Permitirá exportar el informe para revisión docente.

## 14. Configuración

### Gráficos
Calidad baja, media y alta; resolución de renderizado; sombras y efectos.

### Controles
Sensibilidad de cámara y joystick, tamaño de botones y controles de teclado.

### Audio y accesibilidad
Música, efectos, subtítulos, movimiento reducido, contraste y tamaño de texto. La voz de NODO-7 estará desactivada por defecto.

### Datos
Progreso, reinicio y exportación/importación de respaldo.

## 15. Criterios de aceptación UI/UX

- Menús consistentes.
- Botones con estados claros.
- Textos legibles.
- Controles que no tapen al personaje.
- Bitácora funcional en móvil.
- Consolas adaptables.
- Gráficas legibles.
- Paneles no invasivos.
- Transiciones fluidas.
- Sin desbordamientos ni superposiciones en las resoluciones de prueba.
