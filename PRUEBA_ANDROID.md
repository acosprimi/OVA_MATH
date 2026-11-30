# Cómo probar el HTML en Android (cuando exista `dist/index.html`)

Estado: **no se ha realizado ninguna prueba en Android**. Esta guía es el procedimiento para hacerla.

## Preparación
1. Copia `dist/index.html` al teléfono (USB, Drive o similar) a una carpeta de almacenamiento interno, p. ej. `Descargas/`.
2. Anota: modelo, versión de Android, navegador y versión (Chrome u otro).
3. **Activa el modo avión** (y desconecta Wi-Fi) antes de abrirlo.

## Apertura
- Chrome: escribe `file:///storage/emulated/0/Download/index.html` en la barra de direcciones, o abre el archivo desde la app Archivos → «Abrir con» Chrome.
- Si el navegador no puede abrir `file://`, anótalo: es un hallazgo crítico de la Fase 1.

## Lista de comprobación (marcar APROBADO / FALLIDO / NO PROBADO)
- [ ] Abre sin conexión y no muestra pantalla en blanco ni errores
- [ ] Se ve la escena 3D con el modelo GLB
- [ ] Joystick virtual y área táctil de cámara responden
- [ ] La interfaz HTML es legible en horizontal y vertical
- [ ] La gráfica SVG se muestra con los 7 puntos
- [ ] El sonido suena tras tocar la pantalla
- [ ] Guardado de prueba: guardar, cerrar pestaña, reabrir → ¿persiste? (anotar resultado real)
- [ ] Exportar e importar el respaldo JSON
- [ ] Rendimiento: FPS aproximados, tiempo de carga, calentamiento tras 5 min
- [ ] Sin solicitudes externas (en Chrome de escritorio: `chrome://inspect` → Network, para depurar)

Registra los resultados tal cual, incluso los negativos.

## Actualización (Fases 2–11)
Además de la lista anterior, comprobar en el Android real: (1) la exploración horizontal con joystick y cámara táctil, (2) el aviso de orientación en vertical, (3) la bitácora en vertical (una página por pantalla) y la hoja que gira, (4) completar el diagnóstico y el Capítulo 1, (5) el recorrido guiado y manual con ambas cámaras, (6) el FPS aproximado en el atrio y en el recorrido, (7) guardar, cerrar, reabrir y **Exportar/Importar** respaldo. Registrar resultados tal cual, incluso negativos. **Estado: NO PROBADO por quien implementó estas fases.**
