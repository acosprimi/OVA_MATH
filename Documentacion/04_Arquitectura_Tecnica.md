# Documento 4. Arquitectura técnica y funcionamiento
## Sinú Quest: El misterio de los siete registros

**Versión:** 1.0  
**Motor 3D:** Three.js.  
**Lenguaje:** TypeScript.  
**Compilación:** Vite.  
**Modelos:** GLB/glTF.  
**Entrega:** Un único HTML autónomo.

## 1. Decisiones tecnológicas

| Tecnología | Responsabilidad |
|---|---|
| Three.js | Renderizado 3D |
| TypeScript | Lógica y tipos |
| Vite | Desarrollo y compilación |
| HTML/CSS | Interfaz y bitácora |
| SVG | Gráficas 2D |
| GLB/glTF | Modelos 3D |
| LocalStorage u otro mecanismo compatible | Persistencia cuando el navegador lo permita |

No se utilizarán Nuxt, Babylon.js, Pinia, bases de datos, backend, CDN ni servicios externos.

## 2. Principio arquitectónico

El código fuente será modular. La entrega final será un solo HTML. No se escribirá todo el proyecto en un archivo fuente monolítico.

La lógica matemática, la interfaz, la narrativa, el mundo 3D y el guardado deberán mantenerse separados.

## 3. Estructura de referencia

```text
sinu-quest/
├── src/
│   ├── core/          # ciclo del juego, estados y eventos
│   ├── engine/        # renderer, cámaras e iluminación
│   ├── world/         # zonas, habitaciones y navegación
│   ├── characters/    # protagonista, control y NODO-7
│   ├── coaster/       # datos, gráfica, riel y carrito
│   ├── pedagogy/      # cálculos, actividades y evaluación
│   ├── journal/       # libro, páginas y contenido
│   ├── interface/     # HUD, menús, mapa y consolas
│   ├── narrative/     # historia, escenas y documentos
│   ├── storage/       # guardado y respaldos
│   └── main.ts
├── public/
│   └── assets/        # recursos fuente de desarrollo
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

La estructura podrá evolucionar, pero las responsabilidades deben mantenerse separadas.

## 4. Motor 3D

Three.js será responsable de:
- Escena.
- Cámara.
- Renderizado.
- Materiales.
- Geometrías.
- Carga de modelos.
- Animaciones.
- Gestión de zonas.

Se priorizarán recursos diseñados para el proyecto. No se construirán todos los escenarios únicamente con primitivas geométricas.

## 5. Personaje y colisiones

El movimiento será cinemático y utilizará delta time. No se incorporará un motor de físicas completo si las necesidades pueden resolverse con volúmenes de colisión sencillos.

El personaje podrá caminar, correr, saltar, girar e interactuar. Las colisiones deberán impedir atravesar paredes, quedar atrapado o caer fuera del escenario.

## 6. Montaña rusa

### 6.1. Fuente única

El motor matemático y el generador del riel leerán la misma serie centralizada. La gráfica y el riel no tendrán listas de valores duplicadas.

### 6.2. Transformación

Cada registro se representa mediante:
- Eje longitudinal: tiempo.
- Eje vertical: nivel registrado.
- Eje lateral/profundidad: recorrido arquitectónico dentro del atrio.

La trayectoria puede curvarse lateralmente para atravesar el edificio, pero esa curvatura no debe introducir cambios matemáticos adicionales.

La transformación vertical será lineal y constante. Los siete puntos originales deberán conservar su posición relativa, orden, máximo, mínimo y diferencias.

### 6.3. Interpolación

Se utilizará interpolación de forma preservada, preferentemente PCHIP o una técnica equivalente que evite sobreoscilaciones. La curva debe pasar por los siete puntos originales y no introducir máximos o mínimos artificiales entre ellos.

Los segmentos interpolados se identificarán como estimaciones visuales, no como mediciones.

### 6.4. Geometría

El sistema generará:
- Trayectoria central.
- Superficie de rodamiento.
- Soportes.
- Elementos laterales.
- Plataforma de salida y llegada.

Se reutilizarán geometrías cuando sea posible.

### 6.5. Control del carrito

El carrito seguirá la trayectoria. El controlador utilizará distancia recorrida, velocidad, aceleración, frenado y tangente de la curva.

Modos:
- Guiado: velocidad automática, pausa y repetición.
- Manual: aceleración, frenado, pausa y control de velocidad.

La velocidad del carrito no modificará los datos matemáticos.

### 6.6. Cámaras

Primera persona y tercera persona serán controladores independientes. Cambiar de cámara no reiniciará el recorrido.

## 7. Mundo y carga progresiva

El complejo se dividirá en zonas. El atrio y los recursos esenciales se cargarán primero. Las habitaciones cercanas podrán prepararse anticipadamente y las zonas lejanas utilizarán representaciones simplificadas.

Los datos de progreso estarán separados de los objetos visuales, de modo que descargar una zona no borre el avance.

Se liberarán geometrías y texturas cuando dejen de ser necesarias. La carga no deberá bloquear la interfaz durante períodos prolongados.

## 8. Gestión de recursos y rendimiento

Se utilizarán, cuando aporten beneficios:
- InstancedMesh para elementos repetidos.
- Materiales compartidos.
- Atlas de texturas.
- Geometrías reutilizables.
- Compresión de modelos.
- LOD.
- Iluminación precalculada para elementos estáticos.

Se limitarán sombras dinámicas, transparencias, partículas y efectos costosos.

El objetivo inicial será aproximadamente 30 FPS estables en el dispositivo Android de referencia. No se prometerá un rendimiento sin medirlo.

## 9. Controles

Una capa de entrada independiente traducirá teclado, ratón y controles táctiles a acciones comunes.

### Computador
- WASD: movimiento.
- Ratón: cámara.
- Espacio: salto.
- E: interacción.
- Shift: correr.
- Escape: pausa.

### Android
- Joystick virtual.
- Área táctil de cámara.
- Interacción.
- Salto.
- Carrera.
- Controles de carrito.

La orientación horizontal se solicitará para explorar. La bitácora podrá abrirse en vertical. No se dependerá de bloquear físicamente la orientación.

## 10. Motor educativo

Módulos:
- `Dataset`: serie original, unidades e identificación de datos simulados.
- `MathEngine`: máximos, mínimos, rango, variaciones y tasas.
- `GraphEngine`: coordenadas, escala y representación.
- `ActivityManager`: actividades, intentos y progreso.
- `Assessment`: diagnóstico y evaluación.
- `Feedback`: retroalimentación y pistas.

El motor 3D no calculará respuestas matemáticas por su cuenta.

## 11. Bitácora

La bitácora será HTML/CSS/JavaScript, no una escena 3D. Tendrá índice, capítulos, navegación, marcadores, ejemplos y gráficas SVG.

Al abrirla, el mundo se pausará. Al cerrarla, se restaurará el estado anterior.

## 12. Narrativa

El controlador narrativo administrará escenas, posiciones de cámara, subtítulos, diálogos, eventos y condiciones de finalización. Las escenas serán omitibles cuando corresponda. Los documentos se almacenarán como contenido estructurado.

## 13. Guardado y respaldo

Se guardarán progreso, capítulos, documentos, actividades, resultados, configuración y marcadores de bitácora.

**Limitación importante:** el almacenamiento de navegadores puede comportarse de forma distinta al abrir un archivo mediante `file://`. No se asumirá que LocalStorage o IndexedDB funcionarán igual en todos los navegadores. Se comprobará en Android y se ofrecerá exportación/importación de respaldo JSON. Si el almacenamiento no está disponible, la aplicación deberá informar y no aparentar que el progreso quedó guardado.

## 14. Compilación en un único HTML

El proyecto se desarrollará con múltiples módulos y dependencias npm. Para la entrega se utilizará Vite y una estrategia de integración como `vite-plugin-singlefile`.

Requisitos de compilación:
- Integrar JavaScript y CSS.
- Integrar modelos, imágenes, texturas, fuentes y audio.
- Configurar el límite de integración de recursos de forma apropiada.
- Evitar chunks externos y dependencias dinámicas que creen archivos separados.
- Evitar workers, service workers y solicitudes remotas en la entrega.
- Inspeccionar el HTML final para detectar referencias externas.
- Verificar el funcionamiento real con internet desconectado.

Los modelos GLB y demás recursos podrán almacenarse como datos embebidos y procesarse desde memoria. No se aceptará que el HTML dependa de una carpeta `assets` externa.

### Limitación de `file://`

Abrir HTML local no es equivalente a alojar una web. Los navegadores aplican restricciones de seguridad diferentes a archivos locales, módulos, almacenamiento y ciertos recursos. Por eso, la viabilidad deberá demostrarse en la Fase 1 con un prototipo real en Android. No se dará por cumplido el requisito solo porque la compilación termine sin errores.

## 15. Pruebas técnicas

Se comprobarán:
- Datos y cálculos.
- Correspondencia tabla/gráfica/riel.
- Movimiento y colisiones.
- Cámaras.
- Carga de zonas.
- Interacciones.
- Bitácora.
- Guardado y respaldo.
- Controles táctiles.
- HTML autónomo.
- Ejecución offline.

Los criterios y la frecuencia de las pruebas están desarrollados en el Documento 7.
