# Sinú Quest — proyecto técnico

OVA 3D «El misterio de los siete registros». Requisitos oficiales: carpeta [`Documentacion/`](Documentacion/) (no se modifica desde código).
Reglas de trabajo: `REGLAS_NO_NEGOCIABLES.md` del paquete de IA.

## Estado (Fases 0–1)

| Elemento | Estado |
|---|---|
| Esqueleto Vite + TS + estructura modular | Implementado; compilado; probado |
| Fuente única de datos, MathEngine, GraphEngine, SaveStore | Implementado; probado automáticamente |
| Escena Three.js + GLB de prueba + controles táctiles + UI + SVG + audio + guardado | Implementado; probado en Chromium de escritorio (emulación táctil) |
| HTML único (`dist/index.html`) sin dependencias externas | Compilado; verificado estática y offline en escritorio |
| Prueba en Android real | **PENDIENTE de validación física** |

Ver `INFORME_FASE_0_1.md`.

## Comandos

```bash
npm install            # primera vez con red; luego fijar versiones y commitear package-lock.json
npm run dev            # entorno de desarrollo (NO es la prueba del HTML local)
npm run typecheck
npm test               # matemáticas, gráfica, guardado, verificador
npm run build          # genera dist/index.html (un solo archivo)
npm run verify:html    # inspección estática de dist/index.html
npm run check          # todo lo anterior
node scripts/offline-run.mjs dist/index.html   # Chromium de escritorio, sin red (requiere playwright)
```

Versiones fijadas con `package-lock.json`. Pruebas de navegador: `npm run verify:offline` y `npm run verify:browser` (requieren Playwright).

## Estructura

`src/{core,engine,world,characters,coaster,pedagogy,journal,interface,narrative,storage}` — responsabilidades separadas (Doc. 4 §3).
`scripts/` verificación del HTML · `tests/` pruebas · `public/assets/` recursos fuente.
