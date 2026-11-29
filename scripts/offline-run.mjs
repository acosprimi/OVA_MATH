#!/usr/bin/env node
// Abre el HTML con file://, bloquea toda solicitud que no sea file:/data:/blob: y registra
// solicitudes, errores de consola y excepciones. Es una prueba de ESCRITORIO (Chromium):
// NO sustituye la prueba en un Android real.
// Requiere Playwright (npm i -D playwright, o NODE_PATH con una instalación global).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2];
if (!file) { console.error('Uso: node scripts/offline-run.mjs <archivo.html> [ms]'); process.exit(2); }
const waitMs = Number(process.argv[3] ?? 4000);
const { chromium } = createRequire(import.meta.url)('playwright');

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ offline: true, viewport: { width: 844, height: 390 } });
const page = await ctx.newPage();
const external = [], logs = [], errors = [];
await page.route('**/*', (route) => {
  const u = route.request().url();
  if (/^(file|data|blob):/i.test(u)) return route.continue();
  external.push(u); return route.abort();
});
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
await page.goto(pathToFileURL(resolve(file)).href);
await page.waitForTimeout(waitMs);
const info = await page.evaluate(() => ({
  title: document.title,
  canvases: document.querySelectorAll('canvas').length,
  svgs: document.querySelectorAll('svg').length,
  gl: !!document.createElement('canvas').getContext('webgl2'),
}));
await browser.close();
console.log(JSON.stringify({ info, solicitudesExternasBloqueadas: external, erroresConsola: logs, excepciones: errors }, null, 2));
process.exit(external.length || errors.length ? 1 : 0);
