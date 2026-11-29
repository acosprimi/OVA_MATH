# Protocolo de pruebas y ahorro de tokens — Sinú Quest

## 1. Principio

Las pruebas locales no consumen por sí mismas tokens de IA. El consumo aparece al enviar contexto innecesario, logs extensos o solicitar análisis repetidos.

Por tanto:
- Automatizar las comprobaciones.
- Resumir resultados.
- Enviar solo errores relevantes.
- Ejecutar la suite completa en hitos, no tras cada cambio pequeño.

## 2. Niveles

| Nivel | Prueba | Cuándo |
|---|---|---|
| P0 | Tipos, lint/sintaxis y build rápido | Tras cambios relevantes |
| P1 | Prueba unitaria del módulo | Al completar un módulo |
| P2 | Integración entre módulos | Al conectar funcionalidades |
| P3 | Suite completa y validación manual | Al cerrar una fase o preparar entrega |

## 3. Scripts esperados

Definir scripts equivalentes a:
- `npm run typecheck`
- `npm run test:math`
- `npm run test:track`
- `npm run test:world`
- `npm run test:ui`
- `npm run test:integration`
- `npm test`
- `npm run build`
- `npm run check`

Los nombres pueden adaptarse a la configuración real. No crear scripts vacíos para aparentar cobertura.

## 4. Pruebas específicas

Ejemplos:
- `MathEngine` modificado: ejecutar pruebas matemáticas.
- `TrackGenerator` modificado: ejecutar pruebas del riel.
- Control del personaje modificado: ejecutar pruebas de movimiento y colisión.
- Bitácora modificada: ejecutar pruebas de interfaz.
- Guardado modificado: ejecutar pruebas de persistencia y exportación/importación.

## 5. Corrección de fallos

Cuando una prueba falle:
1. Capturar nombre y primer error relevante.
2. Identificar archivo y función.
3. Leer solo el contexto necesario.
4. Corregir causa raíz.
5. Repetir prueba específica.
6. Ejecutar typecheck o build.

Si el mismo error persiste después de dos intentos razonables, detenerse y presentar diagnóstico. No iniciar una cadena indefinida de cambios.

## 6. Salida resumida

Éxito:

```text
PRUEBAS: MathEngine
Estado: APROBADO
Ejecutadas: 12
Correctas: 12
Fallidas: 0
Tiempo: 0.8 s
```

Fallo:

```text
PRUEBAS: TrackGenerator
Estado: FALLIDO
Ejecutadas: 8
Correctas: 7
Fallidas: 1
Prueba: preservesOriginalMaximum
Error: el punto máximo no coincide con la coordenada original.
Archivo: TrackGenerator.ts
```

No enviar stack traces completos salvo que sean necesarios para localizar la causa.

## 7. Qué no hacer

- No ejecutar toda la suite por un cambio de texto.
- No repetir build varias veces si no hubo cambios.
- No leer logs completos si hay un resumen.
- No crear pruebas duplicadas.
- No desactivar pruebas para conseguir un resultado verde.
- No modificar datos esperados para hacer pasar una prueba.
- No afirmar que una prueba manual se ejecutó si no se hizo.

## 8. Validación del HTML autónomo

Es una prueba de aceptación, no solo de compilación.

Comprobar:
- Un único HTML generado.
- CSS y JavaScript integrados.
- Recursos embebidos.
- Sin solicitudes externas.
- Apertura local.
- Funcionamiento sin internet.
- Controles táctiles.
- Gráfica.
- Modelo 3D.
- Audio después de interacción.
- Comportamiento de guardado.
- Exportación e importación de respaldo.

La prueba debe realizarse en el Android y navegador objetivo. Si no se dispone de dispositivo físico, indicar “pendiente de validación física”.

## 9. Rendimiento

Medir en dispositivo real:
- FPS y tiempo de cuadro.
- Memoria.
- Tiempo de carga.
- Estabilidad.
- Temperatura cuando sea posible.
- Cambios de zona.

Objetivo inicial: alrededor de 30 FPS estables en el Android de referencia. Ajustar después de medir; no prometer rendimiento universal.
