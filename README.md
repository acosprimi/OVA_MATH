# Sinú Quest
### El misterio de los siete registros

**Objeto Virtual de Aprendizaje (OVA) interactivo para grado décimo.**

Sinú Quest es una aventura educativa en 3D que integra la interpretación, representación y análisis de datos matemáticos mediante una investigación científica ambientada en el Centro Experimental Sinú (CES-07).

A través de la exploración, la experimentación y la resolución de actividades, el estudiante reconstruye registros, analiza gráficas y descubre las causas de la suspensión de un proyecto científico.

## Objetivos de aprendizaje

- Interpretar tablas y gráficas.
- Representar series de datos en el plano cartesiano.
- Identificar valores máximos, mínimos y rangos.
- Analizar intervalos de crecimiento y decrecimiento.
- Comprender las tasas de cambio.
- Formular conclusiones sustentadas en evidencias matemáticas.

Los datos utilizados son simulados con fines educativos.

## Características

- Entorno tridimensional interactivo.
- Historia de misterio científico con secuencias cinematográficas.
- Prólogo jugable con conducción vehicular.
- Circuito experimental que representa gráficas mediante un recorrido físico.
- Actividades matemáticas interactivas.
- Maquinaria que responde a las acciones del estudiante.
- Narrador, asistente de voz y sistema de navegación.
- Bitácora interactiva y centro de conocimiento.
- Recursos educativos complementarios.
- Diagnóstico y evaluación final.
- Informe de resultados para el docente.
- Modo 2D como alternativa a la experiencia tridimensional.
- Controles adaptados a computadores y dispositivos móviles.
- Guardado local y respaldo del progreso.
- Funcionamiento autónomo sin conexión a internet.

## Ejecutar el OVA

Descarga el archivo:

**[Sinú Quest — HTML autónomo](Entrega/SinuQuest.html)**

Abre el archivo con un navegador compatible.

No es necesario instalar dependencias, configurar servidores ni disponer de conexión a internet para utilizar las funcionalidades esenciales.

Los vídeos y recursos educativos externos requieren conexión y son complementarios.

## Controles en computador

| Tecla | Acción |
|---|---|
| W, A, S, D / Flechas | Movimiento |
| Ratón | Control de cámara |
| E | Interactuar |
| Espacio | Saltar |
| Shift | Correr |
| Esc | Pausa |
| B | Bitácora |
| M | Mapa |
| G | Línea guía |
| V | Cambiar perspectiva |
| C | Cámara del carrito |
| H | Ayuda |

Durante la conducción, utiliza las teclas de movimiento para acelerar, frenar y girar. La tecla R permite recolocar el vehículo cuando sea necesario.

## Dispositivos móviles

El OVA incluye controles táctiles y perfiles gráficos Bajo, Medio y Alto.

Se recomienda utilizar la orientación horizontal durante la exploración tridimensional y la conducción. La bitácora y los contenidos pueden consultarse en orientación vertical.

En dispositivos con recursos limitados, se recomienda utilizar el perfil gráfico Bajo o el modo 2D.

Consulta la [guía de ejecución y pruebas en Android](PRUEBA_ANDROID.md).

## Tecnologías utilizadas

- Three.js
- TypeScript
- Vite
- HTML5
- CSS3
- SVG
- WebGL
- Web Audio API
- LocalStorage

El proyecto no requiere bases de datos, servidores externos ni frameworks de interfaz adicionales.

## Desarrollo y compilación

Para ejecutar el proyecto desde su código fuente, instala una versión de Node.js compatible con Vite.

```bash
npm ci
npm run dev
```

Para ejecutar las comprobaciones automáticas y generar la versión distribuible:

```bash
npm run check
```

Para compilar y actualizar únicamente el archivo de entrega:

```bash
npm run build
npm run entrega
```

Archivos generados:

- `dist/index.html`
- `Entrega/SinuQuest.html`

## Verificación

```bash
npm run typecheck
npm test
npm run verify:html
npm run verify:offline
```

Las pruebas automatizadas permiten comprobar componentes matemáticos, pedagógicos y técnicos. La compatibilidad y el rendimiento deben verificarse también en los dispositivos donde se utilizará el OVA.

## Estructura del repositorio

```text
OVA_MATH/
├── Documentacion/
├── Entrega/
│   └── SinuQuest.html
├── dist/
├── scripts/
├── src/
├── tests/
├── PRUEBA_ANDROID.md
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Documentación pedagógica

La carpeta [Documentacion](Documentacion/) contiene los fundamentos, objetivos, diseño pedagógico y especificaciones del proyecto.

## Autoría

**Desarrollado por Acosprimi Polo Romero.**

Sinú Quest — El misterio de los siete registros.

Proyecto educativo, 2026.
