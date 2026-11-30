import type * as T from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body><canvas id="escena"></canvas><div id="ui"></div></body>', { pretendToBeVisual: true });
Object.assign(globalThis, { window: dom.window, document: dom.window.document, Node: dom.window.Node, NodeFilter: dom.window.NodeFilter, MutationObserver: dom.window.MutationObserver, HTMLElement: dom.window.HTMLElement, HTMLInputElement: dom.window.HTMLInputElement, HTMLTextAreaElement: dom.window.HTMLTextAreaElement, Element: dom.window.Element, Event: dom.window.Event, confirm: () => true });
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
// jsdom no implementa el lienzo 2D: contexto inerte para las texturas de pantallas
const ctxInerte = () => new Proxy({}, { get: (_t: object, k: string | symbol) => (k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop: () => undefined })), set: () => true });
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

test('modo de pruebas: progreso independiente y la partida real se restaura exactamente', async () => {
  const { Estado } = await import('../src/core/Estado'); const { SaveStore } = await import('../src/storage/SaveStore'); const { prepararPrueba, saltarActividad, PRUEBAS } = await import('../src/engine/Pruebas');
  const store = new SaveStore(mem()); const e = new Estado(store);
  e.reiniciar(); e.setFlag('intro'); e.setFlag('diag'); e.p.registros[0] = true; e.intento('ar_org', 'orden', true); e.guardar(true);
  const antes = JSON.stringify(e.p), guardadoAntes = JSON.stringify(store.load()?.progress);
  e.entrarPruebas();
  for (const d of PRUEBAS) { prepararPrueba(e, d.id); e.guardar(true); }
  prepararPrueba(e, 'cap4'); assert.ok(e.flag('ch3') && !e.flag('ch4') && e.hecha('hid_1') && e.p.registros.every(Boolean), 'cap4 inicializa objetivos y estado');
  assert.ok(e.p.docs.includes('mt_doc') && e.p.docs.includes('hid_doc') && !e.p.docs.includes('hg_nota'), 'documentos del hito');
  assert.equal(saltarActividad(e), 'mt_mod'); assert.equal(JSON.stringify(store.load()?.progress), guardadoAntes, 'nada se guardó durante las pruebas');
  assert.equal(e.informe().completadas > 0, true);
  e.salirPruebas();
  assert.equal(JSON.stringify(e.p), antes, 'la partida real queda idéntica'); assert.equal(e.enPruebas, false);
  assert.equal(e.hecha('hid_3'), false, 'ninguna actividad quedó superada en la partida real');
});

test('navegación: las puertas bloqueadas cuentan como muros y el suavizado no atraviesa paredes', async () => {
  const { generarPlano } = await import('../src/world/Plano'); const { Navegador, suavizar } = await import('../src/world/Navegador');
  const pl = generarPlano(), nav = new Navegador(pl, () => true), desde = { x: 0, y: 0, z: 14 };
  const it = pl.interactivos.find((i) => i.id === 'ar_term1')!, dest = { x: it.x, y: it.y, z: it.z };
  const r = nav.ruta(desde, dest); assert.ok(r, 'con puertas abiertas hay ruta');
  nav.fijarPuertas((id) => id === 'porton'); assert.equal(nav.ruta(desde, dest), null, 'puertas bloqueadas: el archivo no es alcanzable');
  nav.fijarPuertas(() => true); const s = nav.suavizar(nav.ruta(desde, dest)!);
  for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1]!, b = s.pts[i]!; if (b.lift || Math.abs(a.y - b.y) > 0.25) continue; assert.ok(nav.libre(a, b, a.y > 2 ? 1 : 0), `segmento ${i} libre`); }
  const lift = r!.some((p) => p.lift); void lift; assert.ok(suavizar(r!).len.length === suavizar(r!).pts.length);
  const t0 = nav.busquedas; nav.ruta(desde, dest); assert.equal(nav.busquedas, t0, 'la segunda consulta usa la caché');
});

test('voces: sin voz instalada nunca bloquea; el narrador cancela y no se superpone con el asistente', async () => {
  const { Voces, frases } = await import('../src/engine/Voces'); const v = new Voces();
  assert.equal(v.hayVoz, false); assert.ok(/subtítulos|navegador/.test(v.resumen));
  assert.deepEqual(frases('Hola. ¿Todo bien? Sí\nOtra línea.'), ['Hola.', '¿Todo bien?', 'Sí', 'Otra línea.']);
  const subs: string[] = []; v.onSub = (c, q, t) => { if (t) subs.push(`${c}:${t}`); };
  const p = v.decirNarrador('Primera frase. Segunda frase.'); await new Promise((r) => setTimeout(r, 30));
  assert.equal(await v.decirAsistente('Esto no debe hablarse mientras el narrador está activo.'), false, 'prioridad del narrador');
  v.cancelar('narrador'); assert.equal(await p, false, 'cancelar resuelve sin bloquear'); assert.ok(subs.some((s) => s.startsWith('narrador:Primera')));
  const a = await v.decirAsistente('Acércate a la terminal.', { forzar: true }); assert.equal(a, true);
});

test('perfiles gráficos: tres perfiles, Alto distingue visibilidad de plano lejano, y ajustes individuales', async () => {
  const { PERFILES, resolverGrafico, grafico } = await import('../src/engine/Perfiles');
  assert.ok(PERFILES.baja.far < PERFILES.media.far && PERFILES.media.far < PERFILES.alta.far); assert.ok(PERFILES.baja.dist === 1 && PERFILES.alta.dist >= 2);
  assert.equal(PERFILES.baja.sombras, 'off'); assert.ok(PERFILES.alta.res > PERFILES.baja.res);
  assert.deepEqual(resolverGrafico('media', undefined), grafico('media')); assert.equal(resolverGrafico('baja', { dist: 3 }).dist, 3);
});

test('teclados propios: en táctil los campos no abren el teclado nativo; coma/punto decimal y signo', async () => {
  const { Estado } = await import('../src/core/Estado'); const { SaveStore } = await import('../src/storage/SaveStore'); const { Controles } = await import('../src/interface/Controles');
  const e = new Estado(new SaveStore(mem())); const ctl = new Controles(e, true, document.getElementById('ui')!);
  const capa = document.createElement('div'); capa.className = 'capa'; capa.innerHTML = '<section class="panel"><input class="campo" type="text" inputmode="decimal" aria-label="Valor"><input type="range" min="0" max="5" step="0.5" value="2" aria-label="Depósito 1"><textarea aria-label="Texto"></textarea></section>'; document.body.append(capa);
  await new Promise((r) => setTimeout(r, 20));
  const inp = capa.querySelector('input.campo') as HTMLInputElement; assert.equal(inp.readOnly, true, 'readonly impide el teclado nativo'); assert.equal(inp.getAttribute('inputmode'), 'none');
  assert.ok(capa.querySelector('.reg .reg-b'), 'regulador con ajuste fino'); assert.ok((capa.querySelector('textarea') as HTMLTextAreaElement).readOnly);
  ctl.abrir(inp); const tecla = (t: string) => ([...document.querySelectorAll('.vk .vk-k')] as HTMLElement[]).find((b) => b.textContent === t)!.click();
  tecla('1'); tecla(','); tecla('5'); tecla('5'); assert.equal(inp.value, '1,55'); tecla('±'); assert.equal(inp.value, '-1,55'); tecla('⌫'); assert.equal(inp.value, '-1,5');
  tecla('✓'); assert.equal((document.getElementById('vk') as HTMLElement).hidden, true);
  const { leerNumero } = await import('../src/pedagogy/Retos'); assert.equal(leerNumero('-1,5'), -1.5);
  const r = capa.querySelector('input[type=range]') as HTMLInputElement; let n = 0; r.addEventListener('input', () => n++); (capa.querySelectorAll('.reg-b')[1] as HTMLElement).dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true, cancelable: true })); assert.equal(r.value, '2.5'); assert.ok(n >= 1); (capa.querySelectorAll('.reg-b')[1] as HTMLElement).dispatchEvent(new dom.window.Event('pointerup', { bubbles: true }));
});

test('Centro de conocimiento: 10 temas, recursos reales con metadatos completos y sin peticiones al abrir', async () => {
  const { TEMAS, GLOSARIO } = await import('../src/contenido/Temas'); const { VIDEOS, EXTERNOS, LECTURAS_EXT } = await import('../src/contenido/Recursos');
  assert.equal(TEMAS.length, 10); assert.ok(GLOSARIO.length >= 20);
  for (const v of VIDEOS) { assert.match(v.id, /^[\w-]{11}$/); assert.ok(v.titulo && v.canal && v.desc && v.proposito && v.tema); assert.ok(TEMAS.some((t) => t.id === v.tema), v.tema); }
  assert.ok(EXTERNOS.some((x) => x.plataforma === 'H5P') && EXTERNOS.some((x) => x.plataforma === 'Educaplay') && EXTERNOS.some((x) => x.plataforma === 'PhET') && EXTERNOS.some((x) => x.plataforma === 'GeoGebra'));
  for (const x of EXTERNOS) { assert.ok(x.nombre && x.autor && x.instrucciones && x.proposito && /^https:\/\//.test(x.url)); assert.ok(TEMAS.some((t) => t.id === x.tema), x.tema); }
  for (const l of LECTURAS_EXT) assert.ok(l.titulo && l.autor && l.fuente && l.referencia && /^https:\/\//.test(l.url));
  let peticiones = 0; (globalThis as unknown as { fetch: unknown }).fetch = () => { peticiones++; return Promise.reject(new Error('sin red')); };
  const { Estado } = await import('../src/core/Estado'); const { SaveStore } = await import('../src/storage/SaveStore'); const { Centro } = await import('../src/interface/Centro');
  const c = new Centro(new Estado(new SaveStore(mem())), { toast() {}, pantallaCompleta() {}, pantallaCompletaDisponible: true }, () => {});
  c.abrir(); for (const s of ['biblioteca', 'indice', 'leccion', 'videos', 'lecturas', 'simuladores', 'actividades', 'glosario', 'ejemplos', 'bitacora'] as const) c.ir(s);
  assert.equal(document.querySelectorAll('#centro iframe').length, 0, 'ningún reproductor se carga hasta pedirlo'); assert.equal(peticiones, 0);
  c.ir('videos'); (document.querySelector('#centro .ct-card .btn.pri') as HTMLElement).click(); await new Promise((r) => setTimeout(r, 10));
  assert.ok(document.querySelector('#centro iframe') || document.querySelector('#centro .ct-error'), 'al pedirlo: reproductor o mensaje de reintento');
  for (const t of TEMAS) { c.ir('leccion', t.id); for (const p of ['demo', 'practica', 'recursos']) { (document.querySelectorAll('#centro .ct-tab') as unknown as HTMLElement[])[['explicacion', 'ejemplo', 'demo', 'practica', 'recursos'].indexOf(p)]!.click(); } }
  c.cerrar(); assert.equal(c.abierto, false);
});

test('escenas: todas tienen voz/subtítulo, acciones conocidas y botón de saltar cubre cada plano', async () => {
  const { ESCENAS, NOMBRES_ESCENA } = await import('../src/narrative/Escenas');
  for (const [n, shots] of Object.entries(ESCENAS)) { assert.ok(NOMBRES_ESCENA[n], n); assert.ok(shots.length >= 1); for (const s of shots) { assert.ok(s.dur > 0 && s.texto, `${n}: plano sin texto`); } }
  for (const n of ['intro', 'nodo', 'circuito', 'hangar', 'revelacion', 'epilogo', 'cap1', 'cap2', 'cap3', 'cap4', 'cap5']) assert.ok(ESCENAS[n], n);
  const antes = ESCENAS.nodo!.slice(0, 3).map((s) => s.texto).join(' ').toLowerCase(); assert.ok(!/usted ordenó|responsable identificado/.test(antes), 'no se revela el giro antes de tiempo');
});

test('humo 3D: maquinaria viva, línea guía (llegada) y asistente de voz funcionan sin errores', async () => {
  // jsdom no implementa el lienzo 2D: se sustituye por un contexto inerte
  (dom.window.HTMLCanvasElement.prototype as unknown as { getContext: unknown }).getContext = ctxInerte;
  const THREE = await import('three'); const { Estado } = await import('../src/core/Estado'); const { SaveStore } = await import('../src/storage/SaveStore'); const { generarPlano } = await import('../src/world/Plano');
  const { Maquinaria } = await import('../src/world/Maquinaria'); const { Bus } = await import('../src/core/Bus'); const { Navegador } = await import('../src/world/Navegador'); const { LineaGuia } = await import('../src/world/LineaGuia');
  const { AsistenteVoz } = await import('../src/interface/AsistenteVoz'); const { Voces } = await import('../src/engine/Voces'); const { prepararPrueba } = await import('../src/engine/Pruebas');
  const est = new Estado(new SaveStore(mem())); est.entrarPruebas(); prepararPrueba(est, 'cap3'); const pl = generarPlano(), sc = new THREE.Scene();
  const llamadas: string[] = []; const audio = { maq: (...a: unknown[]) => { llamadas.push('maq' + a.length); } } as never;
  const maq = new Maquinaria(sc, pl, est, audio); const vis = new Set(['archivo', 'laboratorio', 'camara', 'mantenimiento', 'hangar', 'nucleo']);
  Bus.emit({ t: 'punto', dia: 2, nivel: 3.3 }); Bus.emit({ t: 'tanques', v: [0.2, 0.8, 0.5, 0.9, 0.1] }); Bus.emit({ t: 'paso', act: 'lab_mesa', paso: 'puntos', ok: false }); Bus.emit({ t: 'carrito', fase: 'prep' });
  for (let i = 0; i < 400; i++) maq.actualizar(1 / 60, i / 60, vis, new THREE.Vector3(10, 0, -10), { deco: i % 2 ? 1 : 0.5, efectos: 2 });
  let visibles = 0; maq.grupo.traverse((o) => { if ((o as T.Mesh).isMesh && o.visible) visibles++; }); assert.ok(visibles > 50, `meshes visibles: ${visibles}`); assert.ok(llamadas.length >= 3);
  maq.actualizar(1 / 60, 10, new Set(), new THREE.Vector3(10, 0, -10), { deco: 1, efectos: 1 }); const g0 = maq.grupo.children.some((c) => c.visible); assert.equal(g0, false, 'habitaciones no visibles se pausan y se ocultan');
  // línea guía: ruta, indicación, llegada y desaparición
  const nav = new Navegador(pl, () => true), guia = new LineaGuia(nav, sc), it = pl.interactivos.find((i) => i.id === 'hid_consola')!; let llegadas = 0; guia.onLlegada = () => { llegadas++; };
  guia.fijarDestino({ x: it.x, y: it.y, z: it.z, nombre: it.nombre, r: it.r }); const pos = { x: 0, y: 0, z: 10 };
  guia.actualizar(0.016, 0, pos, true, false); assert.ok(guia.malla.visible && guia.malla.count > 3, 'chevrones hacia el objetivo'); assert.ok(guia.siguiente, 'siguiente punto para el asistente');
  const av = new AsistenteVoz(est, pl, new Voces(), () => { /* */ });
  const t1 = av.texto({ modo: 'explorar', zonaId: 'atrio', pos: { ...pos, camYaw: 0 }, guia }); assert.match(t1, /Cámara hidráulica/i);
  const r = nav.ruta(pos, { x: it.x, y: it.y, z: it.z })!; for (const p of nav.suavizar(r).pts) { pos.x = p.x; pos.y = p.y; pos.z = p.z; guia.actualizar(0.05, 1, pos, true, false); }
  assert.equal(guia.llegado, true); assert.equal(guia.malla.visible, false, 'la ruta desaparece al llegar'); assert.ok(llegadas >= 1);
  guia.fijarDestino({ x: it.x, y: it.y, z: it.z, nombre: it.nombre, r: it.r }); guia.actualizar(0.05, 2, pos, true, false); assert.equal(guia.llegado, true, 'mismo destino: sigue llegado');
  guia.fijarDestino({ x: 0, y: 0, z: -0.1, nombre: 'Consola central', r: 2.3 }); assert.equal(guia.llegado, false, 'nuevo objetivo: se actualiza');
  guia.fijarDestino({ x: it.x, y: it.y, z: it.z, nombre: it.nombre, r: it.r }); guia.actualizar(0.05, 3, { x: 0, y: 0, z: 8 }, true, false);
  assert.match(av.texto({ modo: 'explorar', zonaId: 'atrio', pos: { x: 0, y: 0, z: 8, camYaw: 0 }, guia }), /La ruta continúa (frente a ti|a tu derecha|a tu izquierda|detrás de ti)/);
  const aj = est.p.ajustes; assert.equal(aj.guiaNavegacion, true); assert.equal(Object.keys(aj.audio).length, 6);
});

test('humo Mundo: los tres perfiles se aplican sin reiniciar y la visibilidad real depende del radio de habitaciones', async () => {
  (dom.window.HTMLCanvasElement.prototype as unknown as { getContext: unknown }).getContext = ctxInerte;
  const THREE = await import('three'); const { generarPlano } = await import('../src/world/Plano'); const { Colisiones } = await import('../src/world/Colisiones'); const { Mundo } = await import('../src/world/Mundo'); const { grafico, PERFILES } = await import('../src/engine/Perfiles');
  const pl = generarPlano(), sc = new THREE.Scene(), m = new Mundo(pl, new Colisiones(pl.cajas, pl.suelos), sc, 8);
  m.aplicarGrafico(grafico('baja'), 'baja', PERFILES.baja.densidad); m.mostrar('atrio'); const bajo = m.zonasVisibles();
  assert.ok(bajo.has('laboratorio') && bajo.has('archivo') && !bajo.has('camara') && !bajo.has('mantenimiento'), [...bajo].join());
  m.aplicarGrafico(grafico('alta'), 'alta', 1); m.mostrar('atrio'); const alto = m.zonasVisibles();
  assert.ok(alto.has('camara') && alto.has('mantenimiento') && alto.size > bajo.size, 'Alto ve la arquitectura conectada más lejos: ' + [...alto].join());
  assert.equal(m.radioVisibilidad, 2); const luces = sc.children.filter((c) => (c as T.PointLight).isPointLight && c.visible).length; assert.equal(luces, 6);
  assert.ok(sc.children.some((c) => (c as T.SpotLight).isSpotLight && (c as T.SpotLight).castShadow), 'sombras de alta calidad');
  m.aplicarGrafico(grafico('media'), 'media', 1); assert.equal(sc.children.filter((c) => (c as T.PointLight).isPointLight && c.visible).length, 4);
  for (let i = 0; i < 20; i++) m.actualizar(0.05, i * 0.05, new THREE.Vector3(0, 1, 0), 'atrio');
  m.aplicarGrafico(grafico('baja'), 'baja', 0.6); assert.equal(sc.children.filter((c) => (c as T.SpotLight).isSpotLight && c.visible).length, 0, 'Bajo sin sombras');
});

test('interfaz: pantalla completa al pulsar Iniciar (en el gesto), configuración con perfiles y canales, panel del modo de pruebas', async () => {
  const { Estado } = await import('../src/core/Estado'); const { SaveStore } = await import('../src/storage/SaveStore'); const { generarPlano } = await import('../src/world/Plano'); const { UI } = await import('../src/interface/UI');
  const { Voces } = await import('../src/engine/Voces');
  Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true }); const orden: string[] = []; (document.documentElement as unknown as { requestFullscreen: unknown }).requestFullscreen = () => { orden.push('fs'); return Promise.resolve(); };
  const est = new Estado(new SaveStore(mem())); const llamadas: string[] = [];
  const acc = { nueva: () => orden.push('nueva'), continuar: () => orden.push('continuar'), bitacora() {}, reanudar() {}, volverMenu() {}, aplicarAjustes: () => llamadas.push('aj'), leerDoc() {}, clic() {}, importar: () => null, reiniciar() {}, guardar: () => true, nodoNivel: () => '', salirRide() {}, modo2d() {}, guia() {}, camara() {}, pruebas: () => llamadas.push('pruebas'), pausa3D: () => {} };
  const ui = new UI(est, generarPlano(), acc as never); ui.voces = new Voces();
  ui.menuPrincipal(true); (document.querySelector('#menu .mp-it.pri') as HTMLElement).click(); assert.deepEqual(orden.slice(0, 2), ['fs', 'nueva'], 'pantalla completa solicitada primero, dentro del gesto');
  assert.ok(document.querySelector('#menu [aria-label="Pantalla completa"]'), 'botón de pantalla completa en el menú'); assert.ok(document.querySelector('#b-fs') && document.querySelector('#b-ayuda') && document.querySelector('#b-centro'), 'HUD: pantalla completa, ayuda y contenidos');
  assert.equal((document.getElementById('omitir') as HTMLElement).textContent!.includes('Saltar cinemática'), true);
  ui.config(); const sel = document.querySelector('select[aria-label^="Perfil gráfico"]') as HTMLSelectElement; assert.ok(sel && sel.options.length === 3);
  sel.value = 'alta'; sel.dispatchEvent(new dom.window.Event('change')); assert.equal(est.p.ajustes.calidad, 'alta'); assert.equal(est.p.ajustes.grafico.dist, 2); assert.ok(llamadas.includes('aj'), 'se aplica sin reiniciar');
  const sel2 = document.querySelector('select[aria-label^="Perfil gráfico"]') as HTMLSelectElement; sel2.value = 'baja'; sel2.dispatchEvent(new dom.window.Event('change')); assert.equal(est.p.ajustes.grafico.sombras, 'off');
  for (const n of ['Narrador', 'Asistente de voz', 'Música', 'Sonidos ambientales', 'Efectos de interacción', 'Maquinaria']) assert.ok(document.body.textContent!.includes(n), n);
  const mudo = document.querySelector('.fila-cfg.canal .mudo input') as HTMLInputElement; mudo.checked = true; mudo.dispatchEvent(new dom.window.Event('change')); assert.equal(est.p.ajustes.audio.narrador.mute, true);
  (document.querySelector('details.avanzado:last-of-type button.btn') as HTMLElement).click(); assert.ok(llamadas.includes('pruebas'), 'Modo de pruebas dentro de Configuración avanzada');
  const acciones: string[] = []; const ac = { activo: () => true, actual: () => 'atrio', desbloqueado: () => false, fps: () => false, ir: (i: string) => acciones.push('ir:' + i), siguiente() {}, reiniciarCap() {}, saltarAct() {}, cine: (n: string) => acciones.push('cine:' + n), carrito() {}, camaras() {}, desbloquear: (v: boolean) => v, objetivo: () => 'obj', posicion() {}, stats() {}, habitacion() {}, actividad() {}, completarCap() {}, maquinaria() {}, zonas: () => [['atrio', 'A-00 · Atrio']] as Array<[string, string]>, probarVoz() {}, perfil() {}, salir: () => acciones.push('salir') };
  ui.panelPruebas(ac); const s2 = document.querySelector('.pruebas select') as HTMLSelectElement; assert.equal(s2.options.length, 11); s2.value = 'cap5'; (document.querySelector('.pruebas .btn.pri') as HTMLElement).click(); assert.deepEqual(acciones, ['ir:cap5']);
  ui.pruebasInd(true); assert.equal((document.getElementById('pruebas-ind') as HTMLElement).hidden, false); ui.subtituloCanal('asistente', 'Asistente', 'Sigue la ruta.'); assert.equal((document.getElementById('sub-as') as HTMLElement).hidden, false); ui.subtituloCanal('asistente', '', null); assert.equal((document.getElementById('sub-as') as HTMLElement).hidden, true);
});
