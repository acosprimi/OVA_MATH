// Verificación en Chromium de escritorio (requiere `npm i -D playwright` y un Chromium instalado).
// Uso: node scripts/verificar-navegador.mjs dist/index.html [carpeta_capturas]
// Abre el HTML por file://, bloquea cualquier solicitud externa, arranca la partida, omite la cinemática,
// recorre las zonas, renderiza y verifica TODOS los pasos de actividades y ejecuta el recorrido del carrito.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const html = resolve(process.argv[2] ?? 'dist/index.html'), out = resolve(process.argv[3] ?? 'capturas');
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('EXCEPCIÓN ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push('consola ' + m.text()); });
page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) errs.push('SOLICITUD EXTERNA ' + r.url()); });
await page.goto('file://' + html);
await page.waitForSelector('#menu:not([hidden])', { timeout: 90000 }); await page.waitForTimeout(3000);
await page.screenshot({ path: `${out}/menu.png` });
await page.click('text=Comenzar investigación'); await page.waitForTimeout(1500); await page.click('#omitir'); await page.waitForTimeout(1500);
await page.evaluate(() => { const e = window.__sinu.estado; Object.assign(e.p.flags, { intro: true, nodoIntro: true, diag: true, ch1: true, ch2: true, ch3: true, ch4: true }); window.__sinu.juego.sincronizarMundo(); });
for (const [n, x, y, z, yaw] of [['atrio', 0, 0, 9, Math.PI], ['archivo', -4, -4, -24, Math.PI], ['lab', 0, 0, -15, Math.PI], ['camara', 0, -4, -4, 0], ['hangar', 22, 0, 4, -1.57], ['nucleo', 0, 4.5, -15, Math.PI]]) {
  await page.evaluate(([x, y, z, yaw]) => window.__sinu.juego.ponerProta(x, y, z, yaw), [x, y, z, yaw]); await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/zona_${n}.png` });
}
const log = await page.evaluate(() => {
  const { juego, act: A } = window.__sinu, ctx = juego.ctx, hk = juego.hooks, r = [];
  const f = { ar_org: () => A.arOrganizar(ctx, hk), ar_cmp: () => A.arComparar(ctx), ar_est: () => A.arEstimacion(ctx), lab: () => A.labMesa(ctx), hid1: () => A.hidExperimento(ctx, hk, 0), hid2: () => A.hidExperimento(ctx, hk, 1), hid3: () => A.hidExperimento(ctx, hk, 2), hid4: () => A.hidExperimento(ctx, hk, 3), mt1: () => A.mtClasificar(ctx), mt2: () => A.mtModulos(ctx), mt3: () => A.mtMayor(ctx), refl: () => A.recReflexion(ctx), nuc: () => A.nucValidacion(ctx), diag: () => A.evaluacion(ctx, 'diag').pasos, fin: () => A.evaluacion(ctx, 'final').pasos };
  for (const [k, g] of Object.entries(f)) { try { for (const p of g()) { const h = document.createElement('div'); const i = document.createElement('p'); i.className = 'intro'; document.createElement('div').append(i, h); p.render(h); p.verificar(); } r.push(k + ' ok'); } catch (e) { r.push(k + ' ERROR ' + e.message); } }
  return r;
});
console.log(log.join(' · '));
await page.evaluate(() => { const j = window.__sinu.juego; j.ponerProta(39, 3.3, -1.2, 1.57); j.iniciarRecorrido('guiado'); });
await page.waitForTimeout(2500); await page.screenshot({ path: `${out}/recorrido_tercera.png` });
await page.evaluate(() => { const j = window.__sinu.juego; j.cambiarCamara(); j.control.s = 62; }); await page.waitForTimeout(1000); await page.screenshot({ path: `${out}/recorrido_primera.png` });
await page.evaluate(() => { const j = window.__sinu.juego; j.control.s = j.riel.longitud - 3; }); await page.waitForTimeout(6000);
console.log('recorrido guiado completado:', await page.evaluate(() => !!window.__sinu.estado.p.act.rec_guiado?.completa));
console.log(errs.length ? errs.join('\n') : 'Sin errores ni solicitudes externas.');
await b.close();
process.exit(errs.length ? 1 : 0);
