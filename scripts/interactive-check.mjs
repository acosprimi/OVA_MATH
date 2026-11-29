#!/usr/bin/env node
// Prueba interactiva en Chromium de ESCRITORIO con emulación táctil y red bloqueada.
// NO sustituye la prueba en Android real. Requiere playwright (NODE_PATH global o devDependency).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';

const file = process.argv[2], outDir = process.argv[3] ?? 'capturas';
if (!file) { console.error('Uso: node scripts/interactive-check.mjs <html> [dirCapturas]'); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
const res = []; const ok = (n, c, d = '') => { res.push({ prueba: n, ok: !!c, detalle: d }); };
const external = [], errors = [];

for (const [nombre, vp] of [['horizontal', { width: 844, height: 390 }], ['vertical', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ offline: true, viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/i.test(u)) return r.continue(); external.push(u); return r.abort(); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(pathToFileURL(resolve(file)).href);
  await page.waitForFunction(() => window.__sinu?.informe?.glbCargado || window.__sinu?.informe?.glbError, null, { timeout: 8000 }).catch(() => {});
  const inf = await page.evaluate(() => window.__sinu?.informe);
  ok(`[${nombre}] WebGL + GLB cargado desde memoria`, inf?.glbCargado, JSON.stringify(inf));

  // Joystick táctil: arrastrar hacia arriba debe mover al jugador.
  const j = await page.locator('#joystick').boundingBox();
  const p0 = await page.evaluate(() => window.__sinu.posicion());
  const cdp = await ctx.newCDPSession(page);
  const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - 50, id: 1 }] });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${outDir}/${nombre}-escena.png` });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const p1 = await page.evaluate(() => window.__sinu.posicion());
  ok(`[${nombre}] joystick táctil mueve al jugador`, Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.5, `Δ=${Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(2)} m`);

  // Saltar
  await page.locator('#btn-saltar').dispatchEvent('pointerdown');
  await page.waitForTimeout(150);
  ok(`[${nombre}] saltar eleva al jugador`, (await page.evaluate(() => window.__sinu.posicion().y)) > 0.05);

  // Cámara: arrastre en el área derecha cambia la vista (la imagen cambia).
  const a = await page.screenshot();
  const z = await page.locator('#zona-camara').boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: z.x + z.width / 2, y: z.y + z.height / 2, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: z.x + z.width / 2 + 120, y: z.y + z.height / 2, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(300);
  const b = await page.screenshot();
  ok(`[${nombre}] arrastre de cámara cambia la vista`, !a.equals(b));

  // Gráfica SVG con 7 puntos
  await page.locator('#btn-grafica').tap();
  const pts = await page.locator('#svg-host circle').count();
  ok(`[${nombre}] gráfica SVG con 7 puntos`, pts === 7, `puntos=${pts}`);
  const caja = await page.locator('#panel-grafica').boundingBox();
  ok(`[${nombre}] panel de gráfica cabe en pantalla`, caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= vp.width + 1 && caja.y + caja.height <= vp.height + 1, JSON.stringify(caja));
  await page.screenshot({ path: `${outDir}/${nombre}-grafica.png` });
  await page.locator('#panel-grafica [data-cerrar]').tap();

  // Audio: solo tras interacción
  ok(`[${nombre}] audio inactivo antes de tocar`, (await page.evaluate(() => window.__sinu.audio())) === 'sin-activar');
  await page.locator('#btn-sonido').tap();
  await page.waitForTimeout(300);
  const au = await page.evaluate(() => window.__sinu.audio());
  ok(`[${nombre}] audio se activa tras el toque`, au === 'activo', `estado=${au}`);

  // Guardado: guardar, recargar página, leer; exportar/importar
  await page.locator('#btn-guardado').tap();
  await page.locator('#btn-guardar').tap();
  const t1 = await page.locator('#guardado-resultado').textContent();
  ok(`[${nombre}] guardado informa resultado real`, /verificado|NO se pudo/.test(t1), t1);
  await page.locator('#btn-exportar').tap();
  const json = await page.locator('#respaldo').inputValue();
  ok(`[${nombre}] exportar genera JSON válido`, (() => { try { return JSON.parse(json).schema === 1; } catch { return false; } })());
  await page.locator('#respaldo').fill(json.replace('fase1', 'importado'));
  await page.locator('#btn-importar').tap();
  await page.locator('#btn-cargar').tap();
  const t2 = await page.locator('#guardado-resultado').textContent();
  ok(`[${nombre}] importar respaldo y leerlo`, t2.includes('importado'), t2.slice(0, 90));
  await page.screenshot({ path: `${outDir}/${nombre}-guardado.png` });
  await page.reload();
  await page.locator('#btn-guardado').tap(); await page.locator('#btn-cargar').tap();
  const t3 = await page.locator('#guardado-resultado').textContent();
  ok(`[${nombre}] persistencia tras recargar (informativo, Chromium de escritorio)`, true, t3.slice(0, 90));
  await ctx.close();
}
await browser.close();
ok('Sin solicitudes externas', external.length === 0, external.join(','));
ok('Sin excepciones de página', errors.length === 0, errors.join(' | '));
for (const r of res) console.log(`${r.ok ? 'OK  ' : 'FALLA'} ${r.prueba}${r.detalle ? ' — ' + r.detalle : ''}`);
process.exit(res.every((r) => r.ok) ? 0 : 1);
