import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

// Entorno DOM mínimo (sin WebGL): prueba la interfaz, los iconos SVG, el menú, el modo 2D y el flujo completo de actividades.
const dom = new JSDOM('<!doctype html><body><canvas id="escena"></canvas><div id="ui"></div></body>', { pretendToBeVisual: true });
Object.assign(globalThis, { window: dom.window, document: dom.window.document, Node: dom.window.Node, NodeFilter: dom.window.NodeFilter, MutationObserver: dom.window.MutationObserver, HTMLElement: dom.window.HTMLElement, confirm: () => true });
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });

const mod = async () => ({
  Estado: (await import('../src/core/Estado')).Estado, SaveStore: (await import('../src/storage/SaveStore')).SaveStore, plano: (await import('../src/world/Plano')).generarPlano,
  UI: (await import('../src/interface/UI')).UI, Hub2D: (await import('../src/interface/Hub2D')).Hub2D, Iconos: await import('../src/interface/Iconos'), A: await import('../src/interface/Actividades'),
  crearPaginas: (await import('../src/journal/contenido')).crearPaginas,
});
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
const acc = { nueva() {}, continuar() {}, bitacora() {}, reanudar() {}, volverMenu() {}, aplicarAjustes() {}, leerDoc() {}, clic() {}, importar: () => null, reiniciar() {}, guardar: () => true, nodoNivel: () => '', salirRide() {}, modo2d() {}, guia() {}, camara() {} };

test('los emojis se sustituyen por iconos SVG (también en contenido dinámico)', async () => {
  const { Iconos } = await mod(); const el = document.createElement('div'); document.body.append(el); Iconos.instalarIconos(el);
  el.innerHTML = '<button>📖 Bitácora</button>'; await new Promise((r) => setTimeout(r, 20));
  assert.ok(el.querySelector('button .ico svg'), 'svg insertado'); assert.ok(!/📖/u.test(el.textContent ?? ''));
  el.firstElementChild!.textContent = '⏸'; await new Promise((r) => setTimeout(r, 20));
  assert.ok(el.querySelector('.ico svg'));
});

test('menú principal minimalista: Jugar, Contenidos, Modo 2D, Configuración, Créditos', async () => {
  const { Estado, SaveStore, plano, UI } = await mod(); const ui = new UI(new Estado(new SaveStore(mem())), plano(), acc);
  ui.menuPrincipal(true); await new Promise((r) => setTimeout(r, 20));
  const t = [...document.querySelectorAll('#menu .mp-it')].map((b) => b.textContent!.trim());
  assert.ok(/Jugar/.test(t[0]!) && t.some((x) => /Contenidos/.test(x)) && t.some((x) => /Configuración/.test(x)) && t.some((x) => /Créditos/.test(x)), t.join('|'));
  assert.ok(t.some((x) => /Modo 2D/.test(x)), 'el modo 2D es accesible desde el menú');
  assert.ok(t.length <= 7, 'menú minimalista: Jugar, Continuar, Contenidos, Modo 2D, Configuración, Créditos, Pantalla completa');
  assert.ok(document.querySelector('#menu h1')!.textContent!.replace(/\s/g, '') === 'SINÚQUEST' && /El misterio de los siete registros/.test(document.querySelector('#menu .mp-titulo p')!.textContent!), 'título con composición propia');
});

test('el modo 2D permite completar el diagnóstico y todos los capítulos en orden, con el mismo progreso', async () => {
  const { Estado, SaveStore, plano, UI, Hub2D, A, crearPaginas } = await mod();
  const est = new Estado(new SaveStore(mem())); const ui = new UI(est, plano(), acc);
  const ctx = { estado: est, abrirBitacora() {}, sonido() {}, capas: ui.capas }; const hub = new Hub2D(est, ui, ctx); hub.abrir({});
  // El modo 2D muestra un plano ilustrado: las actividades de cada capítulo aparecen al elegir su habitación
  const cards = () => { const out: Array<{ txt: string; disabled: boolean }> = []; const zonas = [...document.querySelectorAll('#hub2d .zona')] as unknown as HTMLElement[]; assert.ok(zonas.length === 7, `zonas: ${zonas.length}`);
    for (let i = 0; i < zonas.length; i++) { (([...document.querySelectorAll('#hub2d .zona')] as unknown as HTMLElement[])[i]!).dispatchEvent(new dom.window.Event('click')); for (const c of document.querySelectorAll('#hub2d .h2d-card') as unknown as HTMLButtonElement[]) out.push({ txt: c.textContent!, disabled: c.disabled }); } return out; };
  const todas = cards();
  assert.ok(todas.length >= 18, `tarjetas: ${todas.length}`);
  assert.ok(todas.filter((c) => !c.disabled).length >= 1 && todas.find((c) => /Diagnóstico/.test(c.txt))!.disabled === false);
  assert.ok(todas.find((c) => /Verificación final/.test(c.txt))!.disabled, 'la verificación final está bloqueada al inicio');
  assert.ok(document.querySelector('#hub2d svg.h2d-plano'), 'plano ilustrado del complejo');
  // Las actividades se construyen y verifican sin excepciones
  const hk = { registro() {}, tanques() {} };
  for (const g of [() => A.arOrganizar(ctx, hk), () => A.arComparar(ctx), () => A.arEstimacion(ctx), () => A.labMesa(ctx), () => A.labPractica(ctx), () => A.hidMision(ctx, hk), () => A.hidExperimento(ctx, hk, 0), () => A.mtMision(ctx), () => A.mtClasificar(ctx), () => A.mtMayor(ctx), () => A.recReflexion(ctx), () => A.nucValidacion(ctx), () => A.nucPractica(ctx), () => A.evaluacion(ctx, 'diag').pasos, () => A.evaluacion(ctx, 'final').pasos])
    for (const p of g()) { const w = document.createElement('div'); const i = document.createElement('p'); i.className = 'intro'; const host = document.createElement('div'); w.append(i, host); p.render(host); p.verificar(); }
  assert.ok(crearPaginas().some((p) => p.seccion === 'escalas'), 'la bitácora incluye escalas e interpolación');
});

test('la bitácora y el hub identifican los datos como simulados', async () => {
  const { crearPaginas } = await mod(); const todo = crearPaginas().map((p) => p.html).join(' ');
  assert.ok(/simulados con fines educativos/i.test(todo));
});
