# Reglas no negociables — Sinú Quest

Estas reglas prevalecen sobre cualquier sugerencia de optimización, preferencia de implementación o decisión improvisada de una IA.

## A. Arquitectura y entrega

1. Three.js es el motor 3D obligatorio.
2. TypeScript y Vite se utilizan para desarrollo y compilación.
3. El código fuente debe ser modular.
4. La entrega final debe ser un único HTML autónomo.
5. El HTML debe funcionar sin internet.
6. No se permiten CDN, APIs remotas, fuentes remotas ni recursos externos en tiempo de ejecución.
7. No utilizar Nuxt, Vue, React, Babylon.js, Pinia, bases de datos ni backend.
8. No cambiar la arquitectura sin aprobación del usuario.
9. No confundir `npm run dev` con la prueba del HTML local.
10. Probar las restricciones de `file://` en el navegador Android objetivo.

## B. Integridad del repositorio

1. Repositorio: `https://github.com/acosprimi/OVA_MATH.git`.
2. Documentación: `Documentacion/`.
3. No borrar, mover, renombrar ni sobrescribir esa carpeta.
4. No reescribir los documentos de diseño sin autorización.
5. No realizar push, despliegue o cambios remotos sin autorización.
6. Antes de modificar, revisar `git status`.
7. No descartar cambios del usuario.

## C. Mundo y experiencia

1. Estilo 3D estilizado cinematográfico.
2. Atmósfera misteriosa y tecnológica.
3. Protagonista nuevo y único.
4. NODO-7 opcional y silencioso por defecto.
5. Atrio central de varios niveles.
6. Mundo visualmente conectado y con carga progresiva.
7. Carrito individual, modo guiado y manual.
8. Cámaras de primera y tercera persona para el recorrido.
9. Exploración adaptada a Android.
10. Bitácora legible y utilizable en vertical.
11. No recuperar el vehículo o movimiento descartado de Sketchbook.
12. No utilizar Ultimate Nature Pack.

## D. Integridad pedagógica y matemática

1. Respetar el Documento 2.
2. Mantener una fuente única de datos.
3. No modificar valores para que una prueba pase.
4. Diferenciar registros originales, simulaciones e interpolaciones.
5. No presentar los datos de diseño como mediciones reales del río Sinú.
6. La gráfica y el riel deben derivarse de la misma fuente.
7. El riel debe conservar los siete puntos originales, su orden, máximo, mínimo y diferencias.
8. La interpolación no debe introducir máximos o mínimos artificiales.
9. No reducir las actividades a cuestionarios repetitivos.
10. Incluir retroalimentación explicativa y evidencias de aprendizaje.

## E. Rendimiento y calidad

1. Android es la plataforma prioritaria.
2. Medir rendimiento en un dispositivo real.
3. No sacrificar la legibilidad por efectos visuales.
4. No utilizar sombras, transparencias, partículas o posprocesado de forma indiscriminada.
5. No declarar una prueba aprobada si no se ejecutó.
6. No enviar registros gigantes a la IA cuando basta un error resumido.
7. No repetir la suite completa tras cada cambio menor.
8. No hacer ciclos indefinidos de corrección.

## F. Honestidad técnica

La IA debe distinguir claramente:
- Implementado.
- Compilado.
- Probado automáticamente.
- Probado manualmente.
- Probado en Android real.
- Pendiente de validación.

Una compilación correcta no demuestra que el juego funcione offline ni que rinda bien en Android.
