// Verificación en Chromium (escritorio y emulación táctil horizontal/vertical) del HTML autónomo.
// Requiere `npm i -D playwright` y un Chromium (`npx playwright install chromium`).
// Uso: node scripts/verificar-navegador.mjs dist/index.html [carpeta_capturas]
// Comprueba: carga por file:// sin solicitudes externas, menú minimalista (Jugar/Continuar, Contenidos, Configuración, Créditos),
// bitácora desde el menú, partida nueva + omitir cinemática, caminar con teclado, línea guía, pausa del 3D con la bitácora,
// modo 2D con actividades, y que todas las actividades puedan construirse y verificarse sin excepciones.
// NO sustituye la prueba en un Android real (ver PRUEBA_ANDROID.md).
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const html = resolve(process.argv[2] ?? 'dist/index.html'), out = resolve(process.argv[3] ?? 'capturas');
mkdirSync(out, { recursive: true });
const fallos = [], ok = (c, m) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + m); if (!c) fallos.push(m); };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const errs = [];
async function abrir(ancho, alto, tactil) {
  const page = await (await b.newContext({ viewport: { width: ancho, height: alto }, hasTouch: tactil, isMobile: tactil })).newPage();
  page.on('pageerror', (e) => errs.push('EXCEPCIÓN ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|swiftshader|WebGL/i.test(m.text())) errs.push('consola ' + m.text()); });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) errs.push('SOLICITUD EXTERNA ' + r.url()); });
  await page.goto('file://' + html);
  await page.waitForSelector('#menu:not([hidden])', { timeout: 120000 });
  return page;
}
const btnTxt = (page) => page.$$eval('#menu .mp-it', (n) => n.map((x) => x.textContent.trim()));

// ---------- 1. Escritorio / móvil horizontal ----------
let page = await abrir(844, 390, true);
await page.waitForFunction(() => !document.querySelector('#menu .mp-it.pri')?.disabled, null, { timeout: 120000 });
const t = await btnTxt(page);
ok(t.some((x) => /Jugar|Continuar/.test(x)) && t.some((x) => /Contenidos/.test(x)) && t.some((x) => /Configuración/.test(x)) && t.some((x) => /Créditos/.test(x)), 'menú minimalista: ' + t.join(' | '));
ok((await page.$$eval('#ui *', (n) => n.filter((e) => /[\u{1F300}-\u{1FAFF}]/u.test(e.textContent) && e.children.length === 0).length)) === 0, 'sin emojis en la interfaz (iconos SVG)');
await page.screenshot({ path: `${out}/menu.png` });
await page.click('text=Contenidos'); await page.click('text=Bitácora'); await page.waitForSelector('#bit, .bitacora, .libro', { timeout: 8000 }).catch(() => {});
await page.screenshot({ path: `${out}/bitacora_menu.png` });
ok(await page.evaluate(() => window.__sinu.juego.pausa3D === true), 'el 3D se pausa mientras se consulta la bitácora');
await page.keyboard.press('Escape'); await page.evaluate(() => document.querySelectorAll('.capa .cerrar,.bit-cerrar,#bit .cerrar').forEach((e) => e.click())); await page.waitForTimeout(500);
await page.evaluate(() => { document.querySelectorAll('.capa').forEach((c) => c.remove()); });
await page.evaluate(() => { window.__sinu.estado.p.ajustes.omitirPrologo = true; }); // esta sección prueba la historia sin el viaje; el prólogo se prueba más abajo
await page.click('.mp-it.pri'); await page.waitForTimeout(2500);
await page.click('#omitir'); await page.waitForTimeout(1800);
ok(await page.evaluate(() => window.__sinu.juego.modo === 'explorar'), 'tras omitir la cinemática se puede explorar');
const p0 = await page.evaluate(() => ({ ...window.__sinu.juego.pos }));
await page.keyboard.down('w'); await page.waitForTimeout(1800); await page.keyboard.up('w');
const p1 = await page.evaluate(() => ({ ...window.__sinu.juego.pos }));
ok(Math.hypot(p1.x - p0.x, p1.z - p0.z) > 1.5, `el personaje camina (${Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(1)} m en 1,8 s)`);
await page.screenshot({ path: `${out}/exploracion.png` });
const g0 = await page.evaluate(() => window.__sinu.estado.p.ajustes.guiaNavegacion); await page.keyboard.press('g');
ok((await page.evaluate(() => window.__sinu.estado.p.ajustes.guiaNavegacion)) !== g0, 'la línea guía se puede activar/desactivar');
await page.keyboard.press('g'); await page.waitForTimeout(1500);
ok(await page.evaluate(() => window.__sinu.juego.guia.malla.visible || window.__sinu.juego.guia.restante < 2.6), 'la línea guía se muestra hacia el objetivo');
await page.screenshot({ path: `${out}/guia.png` });
await page.close();

// ---------- 1b. Prólogo jugable: viaje en todoterreno y controles de PC (sin controles táctiles) ----------
page = await abrir(1280, 720, false);
await page.waitForFunction(() => !document.querySelector('#menu .mp-it.pri')?.disabled, null, { timeout: 120000 });
await page.click('.mp-it.pri'); await page.waitForSelector('#omitir', { state: 'visible', timeout: 120000 }); await page.waitForTimeout(1500);
await page.click('#omitir'); await page.waitForTimeout(2500);
ok(await page.evaluate(() => window.__sinu.juego.pr.activo && window.__sinu.juego.modo === 'explorar'), 'prólogo: el protagonista aparece junto a la carretera con el control devuelto');
ok(await page.evaluate(() => getComputedStyle(document.getElementById('tactil')).display === 'none'), 'PC: sin joystick ni botones táctiles');
await page.evaluate(() => window.__sinu.juego.subirVehiculo(true)); await page.waitForTimeout(800);
await page.keyboard.down('w'); await page.waitForTimeout(4000);
ok(await page.evaluate(() => window.__sinu.juego.ctl.kmh > 15 && getComputedStyle(document.getElementById('d-touch')).display === 'none'), 'el todoterreno acelera con W y no se muestran mandos táctiles');
await page.screenshot({ path: `${out}/conduccion.png` }); await page.keyboard.up('w'); await page.close();

// ---------- 2. Modo 2D y actividades ----------
page = await abrir(844, 390, true);
await page.waitForFunction(() => !document.querySelector('#menu .mp-it.pri')?.disabled, null, { timeout: 120000 });
await page.click('text=Contenidos'); await page.click('text=Modo 2D'); await page.waitForSelector('#hub2d:not([hidden]) .h2d-card', { timeout: 8000 });
ok((await page.$$('#hub2d .h2d-card')).length >= 18, 'modo 2D lista todas las actividades');
await page.screenshot({ path: `${out}/modo2d.png` });
await page.click('#hub2d .h2d-card:not([disabled])'); await page.waitForSelector('.panel.act', { timeout: 8000 });
await page.screenshot({ path: `${out}/actividad2d.png` });
const log = await page.evaluate(() => {
  const { juego, act: A } = window.__sinu, ctx = juego.ctx, hk = juego.hooks, r = [];
  const f = { ar_org: () => A.arOrganizar(ctx, hk), ar_cmp: () => A.arComparar(ctx), ar_est: () => A.arEstimacion(ctx), lab: () => A.labMesa(ctx), hid1: () => A.hidExperimento(ctx, hk, 0), hid2: () => A.hidExperimento(ctx, hk, 1), hid3: () => A.hidExperimento(ctx, hk, 2), hid4: () => A.hidExperimento(ctx, hk, 3), mt1: () => A.mtClasificar(ctx), mt2: () => A.mtModulos(ctx), mt3: () => A.mtMayor(ctx), refl: () => A.recReflexion(ctx), val: () => A.nucValidacion(ctx), diag: () => A.evaluacion(ctx, 'diag').pasos, final: () => A.evaluacion(ctx, 'final').pasos };
  for (const [k, g] of Object.entries(f)) { try { for (const p of g()) { const h = document.createElement('div'); p.render(h); p.verificar(); } r.push(k); } catch (e) { r.push(k + ' ERROR ' + e.message); } }
  return r;
});
ok(log.every((x) => !x.includes('ERROR')), 'actividades construibles: ' + log.join(' · '));
await page.close();

// ---------- 3. Móvil vertical: bitácora legible ----------
page = await abrir(390, 800, true);
await page.waitForFunction(() => !document.querySelector('#menu .mp-it.pri')?.disabled, null, { timeout: 120000 });
await page.click('text=Contenidos'); await page.click('text=Bitácora'); await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/bitacora_vertical.png` });
const desborda = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
ok(!desborda, 'vertical: sin desbordamiento horizontal');
await page.close();

console.log(errs.length ? errs.join('\n') : 'Sin errores de consola ni solicitudes externas.');
ok(errs.length === 0, 'sin errores ni solicitudes externas');
await b.close();
console.log(fallos.length ? `\n${fallos.length} FALLO(S)` : '\nTodo correcto');
process.exit(fallos.length ? 1 : 0);
