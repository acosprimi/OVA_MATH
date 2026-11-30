# Corrección final: carretera, colisiones, estacionamiento y narrativa

Base: rama `main` de OVA_MATH. `Max.zip` se extrajo en un directorio temporal y se usó solo como referencia técnica (no se copió código, ni `package.json`, ni configuración; no está en `dist/` ni en `Entrega/`).

## Causas reales encontradas
1. **Carretera invisible**: en `Prologo.cinta()` el orden de vértices daba normales hacia −Y (la vía avanza hacia −Z). Las 259 caras se descartaban por *backface culling*. Además las capas estaban a 2–4,5 cm del suelo (z-fighting con near 0,1 / far 420) y el plano lejano bajaba a 150 m en el perfil Bajo.
2. **Montaña sobre la vía**: el anillo de colinas de `Mundo.construirEntorno` (una a 1 m del eje, radio 82 m) seguía visible durante el prólogo; además había una franja de terreno superpuesta (z 58–150).
3. **Objetos atravesables**: solo había colisión para palmas/acacias a < 18–20 m del eje; arbustos sin colisión; el vehículo podía rodear la reja por fuera del patio.

## Soluciones (adaptadas, sin duplicar sistemas)
- `vehiculo/Via.ts`: **fuente única** de calzada, berma, corredor, entrada vehicular, explanada, plaza y ruta de aproximación.
- Cinta con normales +Y explícitas, capas con `polygonOffset` (suelo < cuneta < berma < asfalto < marcas), líneas laterales y central como geometría (idea tomada de Max), explanada pavimentada, pórtico «ACCESO VEHICULAR», cercas de potrero que materializan el límite lateral, cierre de vía al inicio.
- Vegetación y colinas se colocan comprobando la **huella completa** frente al corredor (calzada + berma + holgura); colinas ≥ 70 m del borde de la berma y fuera del río; el entorno de Mundo (colinas, árboles, franja lejana) se oculta durante el prólogo.
- Colisiones: rejilla espacial para todo lo alcanzable, límites visibles (fachada, reja, cerca), sub-pasos en `ControlVehiculo` (nunca > 0,3 m por paso) y deslizamiento al rozar. El carrito de la montaña rusa no se tocó.
- Estacionamiento: plaza rectangular tolerante (de frente o de espaldas), marcas, flecha, «P», bolardos con baliza, señal vertical, estado visual (ámbar → verde), ayuda por voz, objetivo y línea guía hacia el portón al completarlo. Portón principal cerrado hasta la cinemática de entrada (también al repetir el prólogo); entrada vehicular siempre abierta.
- Plano lejano de la cámara ≥ 520 m y near 0,3 durante el prólogo (cualquier perfil gráfico); se restaura al liberar el paisaje.

## Narrativa (Proyecto SINÚ-07)
- Cinemática del atrio: tabla de siete registros → gráfica → trayectoria 3D → circuito → vehículo experimental → tres propósitos del riel (altura = nivel, avance = tiempo, lateral = arquitectura, velocidad ≠ tasa de cambio).
- Los cierres de capítulo ya no son pantallas negras: son secuencias en la sala correspondiente (cap1–cap5), con descubrimiento y motivo para continuar.
- Epílogo: quién envió la señal, por qué la credencial, qué pasó con los registros, para qué el riel, comparación antigua/validada, reactivación del complejo y referencia a la sesión 08.
- Títulos de capítulo, documentos, bitácora 2D y textos del modo 2D alineados. Motor matemático, riel, siete valores y actividades: sin cambios.

## Pruebas
`npm run typecheck` · `npm test` (nuevas: `carretera.test.ts`, `narrativa.test.ts`) · `npm run build` · `npm run verify:html` · `npm run entrega`.
Prueba visual en Chromium headless (SwiftShader): perfiles Medio y Bajo, carretera, curva, entrada, explanada, atrio, epílogo y omitir cinemática. No se midieron FPS ni se probó en Android físico.
