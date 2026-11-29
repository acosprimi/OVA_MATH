# Documento 5. Dirección artística y producción de recursos
## Sinú Quest: El misterio de los siete registros

**Versión:** 1.0  
**Estilo:** 3D estilizado cinematográfico.  
**Atmósfera:** Misteriosa y tecnológica.  
**Formato preferido:** GLB/glTF optimizado.

## 1. Identidad artística

Sinú Quest combinará arquitectura científica industrial, tecnología experimental, materiales deteriorados y composición cinematográfica.

No busca hiperrealismo. Busca un mundo estilizado, reconocible y coherente.

Características:
- Geometría cuidada.
- Proporciones naturales con estilización moderada.
- Materiales diferenciados.
- Iluminación cinematográfica legible.
- Siluetas reconocibles.
- Escenarios con profundidad.
- Objetos con función narrativa o interactiva.

Evitar:
- Personajes geométricos básicos.
- Escenarios vacíos.
- Objetos repetidos sin variación.
- Brillos excesivos.
- Oscuridad que dificulte jugar.
- Hologramas decorativos sin función.
- Efectos costosos que no aporten.

## 2. Paleta visual

| Color | Código | Uso |
|---|---|---|
| Azul petróleo | `#123B43` | Arquitectura |
| Turquesa | `#176C70` | Sistemas activos |
| Ámbar | `#E5A84B` | Alertas e iluminación |
| Grafito | `#28343A` | Estructuras |
| Gris claro | `#B9C6C1` | Metales |
| Blanco cálido | `#F0F0E8` | Señalización |

La iluminación variará entre espacios, pero la identidad cromática se mantendrá.

## 3. Protagonista

Se creará un personaje nuevo. No se reutilizará Ribera ni se tomará el personaje de Sketchbook como base.

### Concepto visual
- Investigador joven.
- Chaqueta técnica azul petróleo.
- Pantalón de exploración.
- Botas funcionales.
- Mochila compacta.
- Dispositivo de identificación.
- Anatomía estilizada y coherente.
- Rostro y expresiones trabajados.

No debe parecer un personaje infantil ni hiperrealista.

### Requisitos
- Modelo GLB.
- Rig humanoide.
- Escala y pivote correctos.
- Materiales y texturas integrados.
- Animaciones independientes.

### Animaciones necesarias
Idle, caminar, correr, saltar, caer, aterrizar, girar, interactuar, examinar, sentarse en el carrito y salir del vehículo.

Las transiciones deben evitar cambios bruscos y sincronizarse con el movimiento.

## 4. NODO-7

Unidad compacta de mantenimiento:
- Carcasa blanca y grafito.
- Lente turquesa.
- Indicadores ámbar.
- Propulsores discretos.
- Silueta tecnológica funcional.

No debe parecer una mascota infantil.

Animaciones: espera, activación, desplazamiento, giro, escaneo, proyección y desactivación.

Permanecerá quieto cuando no tenga una función.

## 5. Dra. Elena Salcedo

No requiere modelo 3D completo en la primera versión. Se representará mediante retratos, fotografías, documentos y grabaciones. Una aparición holográfica será opcional y posterior.

## 6. Carrito experimental

Vehículo individual diseñado para el CES-07:
- Asiento ergonómico.
- Estructura compacta.
- Carcasa industrial.
- Ruedas adaptadas al riel.
- Sistema de seguridad.
- Panel de control.
- Indicadores.

Animaciones: espera, activación, entrada, inicio, frenado, detención y salida.

No debe parecer un carrito genérico de parque de diversiones.

## 7. Escenarios

### Acceso exterior
Fachada, portón, señalización, ventanas, estructuras metálicas y vegetación limitada.

### Atrio central
Espacio de varios niveles, pasarelas, escaleras, ascensor panorámico, columnas, ventanales, consola central, tablero de registros y riel suspendido.

### Archivo
Archivadores, estanterías, terminales, mesas, documentos y pantallas.

### Laboratorio
Mesa de trazado, consolas, pantallas e instrumentos científicos.

### Cámara hidráulica
Depósitos transparentes, tuberías, válvulas, pasarelas e indicadores. El agua tendrá representación controlada; no se requiere simulación fluida compleja.

### Mantenimiento
Paneles eléctricos, módulos, cableado organizado, herramientas y puertas industriales.

### Hangar
Rieles, soportes, carrito, plataforma de salida, consola y pasarelas.

### Núcleo
Consola central, pantallas, archivo histórico y arquitectura monumental.

## 8. Arquitectura modular

Se producirán piezas reutilizables: paredes, esquinas, pisos, techos, columnas, puertas, ventanas, barandillas, escaleras, pasarelas y elementos tecnológicos.

Los modelos deberán tener dimensiones, pivotes, nombres y materiales coherentes. No se construirán todos los espacios únicamente con cajas primitivas.

## 9. Objetos interactivos

Terminales, archivadores, mesa de trazado, depósitos, válvulas, panel eléctrico, consolas, carrito y tablero central.

Los objetos relevantes tendrán estados visuales:
- Inactivo.
- Disponible.
- En interacción.
- Completado.
- Bloqueado.

Los estados también se comunicarán mediante iconos o etiquetas, no solo color.

## 10. Texturas y materiales

Materiales PBR cuando aporten valor:
- Metal pintado.
- Metal deteriorado.
- Hormigón.
- Cristal.
- Plástico técnico.
- Papel.
- Superficies luminosas.
- Agua estilizada.

Se reutilizarán materiales y texturas. Las resoluciones se decidirán según pruebas de rendimiento, no por costumbre.

## 11. Iluminación y efectos

Efectos permitidos: luces de emergencia, pantallas, indicadores, reflejos controlados, partículas limitadas y pequeños efectos eléctricos.

Limitar: bloom excesivo, niebla volumétrica costosa, sombras dinámicas generalizadas, reflejos en tiempo real múltiples y partículas numerosas.

Se priorizará iluminación precalculada para elementos estáticos y luces sencillas.

## 12. Animación ambiental

Movimientos moderados:
- Luces de emergencia.
- Ventiladores.
- Puertas.
- Indicadores.
- Maquinaria.
- Agua estilizada.

No se animarán todos los objetos a la vez. Las zonas lejanas reducirán o detendrán actualizaciones.

## 13. Sonido

Ambientes: zumbido eléctrico, ventilación, lluvia exterior, maquinaria y resonancia industrial.

Interacciones: terminales, puertas, mecanismos, registros, alertas, pasos y carrito.

Música: ambiental, discreta y opcional. Se utilizarán composiciones originales o recursos con licencia compatible.

NODO-7 no tendrá voz predeterminada. Los diálogos se mostrarán mediante subtítulos.

## 14. Presupuesto inicial de recursos

Valores orientativos que deberán validarse con pruebas:

| Recurso | Presupuesto inicial |
|---|---|
| Protagonista | 20.000–35.000 triángulos |
| NODO-7 | 3.000–8.000 triángulos |
| Carrito | 8.000–15.000 triángulos |
| Objetos secundarios | 500–5.000 triángulos |
| Texturas principales | 512–1024 px |
| Texturas del protagonista | Hasta 2048 px si se justifica |

El rendimiento dependerá del conjunto visible, materiales, texturas, transparencias, luces y llamadas de dibujo, no solo del número de triángulos.

## 15. Licencias

Se priorizarán recursos originales. Todo recurso de terceros deberá tener licencia compatible con modificación, integración y redistribución dentro de un HTML.

No se utilizará Ultimate Nature Pack. No se incorporarán recursos protegidos sin autorización.

## 16. Orden de producción

1. Referencias y dirección visual.
2. Protagonista y NODO-7.
3. Blockout del atrio.
4. Escenarios modulares.
5. Objetos interactivos.
6. Carrito y riel.
7. Animaciones.
8. Sonido.
9. Optimización.

Los modelos definitivos se producirán después de validar proporciones y navegación mediante blockout.

## 17. Criterios de aceptación artística

Cada recurso deberá tener:
- Coherencia visual.
- Modelado adecuado.
- Materiales correctos.
- Escala y pivote.
- Geometría sin errores.
- Animaciones funcionales cuando correspondan.
- Rendimiento aceptable.
- Compatibilidad con Three.js.
- Licencia compatible.
