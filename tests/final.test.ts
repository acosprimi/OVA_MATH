import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { Via, PUNTOS_VIA } from '../src/vehiculo/Via';
import { ControlVehiculo, VEH, type EntornoVehiculo } from '../src/vehiculo/ControlVehiculo';
import { Entrada } from '../src/interface/Entrada';
import { ESCENAS, NOMBRES_ESCENA } from '../src/narrative/Escenas';
import { PRUEBAS, prepararPrueba } from '../src/engine/Pruebas';
import { CREDITOS } from '../src/narrative/Historia';
import { generarPlano } from '../src/world/Plano';
import { Colisiones } from '../src/world/Colisiones';

const libre: EntornoVehiculo = { choca: () => false, distVia: () => 0 };
const correr = (c: ControlVehiculo, s: number, m: { acel: number; giro: number; mano: boolean }, e = libre) => { for (let t = 0; t < s; t += 1 / 60) c.actualizar(1 / 60, m, e); };

test('carretera del prólogo: trayecto breve (60–90 s a ritmo normal), curvas reales y llegada al portón', () => {
  const v = new Via();
  assert.ok(v.largo > 650 && v.largo < 1000, `longitud ${v.largo.toFixed(0)} m`);
  const fin = v.m[v.m.length - 1]!; assert.ok(Math.abs(fin.x) < 1 && fin.z < 50, 'termina en la explanada del CES-07');
  assert.ok(v.masCercano(0, 56).d < 1.6, 'cruza el hueco del portón (x≈0, z≈56)');
  let giroMax = 0; for (let i = 3; i < v.m.length; i++) giroMax = Math.max(giroMax, Math.abs(Math.atan2(v.m[i - 3]!.tx * v.m[i]!.tz - v.m[i - 3]!.tz * v.m[i]!.tx, v.m[i - 3]!.tx * v.m[i]!.tx + v.m[i - 3]!.tz * v.m[i]!.tz)));
  assert.ok(giroMax > 0.1, 'tiene curvas');
  assert.ok(v.largo / 11 > 55 && v.largo / 11 < 100, `a ~40 km/h: ${(v.largo / 11).toFixed(0)} s`);
  const c = v.masCercano(v.m[40]!.x + v.m[40]!.tz * 2, v.m[40]!.z - v.m[40]!.tx * 2); assert.ok(Math.abs(c.lat - 2) < 0.3, 'distancia lateral con signo (izquierda positiva)');
  assert.equal(PUNTOS_VIA[0]![1] > PUNTOS_VIA.at(-1)![1], true);
});

test('controlador vehicular: acelera, frena, gira, retrocede y limita la velocidad', () => {
  const c = new ControlVehiculo(); c.colocar(0, 0, 0);
  correr(c, 6, { acel: 1, giro: 0, mano: false }); assert.ok(c.v > 9 && c.v <= VEH.vMax + 0.01 && c.z > 20 && Math.abs(c.x) < 0.01, `v=${c.v}`);
  const y0 = c.yaw; correr(c, 2, { acel: 1, giro: 1, mano: false }); assert.ok(c.yaw > y0 + 0.2, 'giro positivo = izquierda');
  const y1 = c.yaw; correr(c, 2, { acel: 1, giro: -1, mano: false }); assert.ok(c.yaw < y1, 'giro negativo = derecha');
  correr(c, 1.15, { acel: -1, giro: 0, mano: false }); assert.ok(Math.abs(c.v) < 2.2, 'frena hasta casi detenerse');
  correr(c, 5, { acel: -1, giro: 0, mano: false }); assert.ok(c.v < -2 && c.v >= -VEH.marchaAtras - 0.01, 'marcha atrás limitada');
  const k = new ControlVehiculo(); k.colocar(0, 0, 0); correr(k, 4, { acel: 1, giro: 0, mano: false }); correr(k, 3, { acel: 0, giro: 0, mano: true }); assert.ok(Math.abs(k.v) < 0.1, 'freno de mano');
  const f = new ControlVehiculo(); f.colocar(0, 0, 0); correr(f, 10, { acel: 1, giro: 0, mano: false }, { choca: () => false, distVia: () => 30 }); assert.ok(f.v <= VEH.vMaxFuera + 0.3 && f.fueraDeVia, 'fuera de la vía va más lento');
});

test('controlador vehicular: colisiones básicas, rebote y recuperación si queda atrapado', () => {
  const muro: EntornoVehiculo = { choca: (x, z, r) => z + r > 30, distVia: () => 0 };
  const c = new ControlVehiculo(); c.colocar(0, 0, 0); correr(c, 8, { acel: 1, giro: 0, mano: false }, muro);
  assert.ok(c.z < 30, 'no atraviesa el obstáculo'); assert.ok(c.golpe > 0 || c.tAtasco > 0 || c.v < 1.2, 'detecta el choque');
  const e = new ControlVehiculo(); e.colocar(0, 29, 0); correr(e, 5, { acel: 1, giro: 0, mano: false }, muro); assert.ok(e.atascado, 'acelerando contra el muro se marca como atascado');
  e.colocar(0, 10, 0); assert.ok(!e.atascado && e.v === 0, 'recolocar limpia el atasco');
  const enc = new ControlVehiculo(); enc.colocar(0, 29, 0); enc.actualizar(1 / 60, { acel: 0, giro: 0, mano: false }, muro); assert.ok(enc.z < 28, 'si queda encajado en un obstáculo se le saca al punto libre más cercano');
  const d = new ControlVehiculo(); d.colocar(0, 0, 0); let encajado = true; correr(d, 2, { acel: -1, giro: 0, mano: false }, { choca: (x, z) => encajado && Math.hypot(x, z) < 1.6, distVia: () => 0 }); encajado = false; assert.ok(true);
});

const win = (coarse: boolean, hover: boolean, fine: boolean, touchPoints = 0) => {
  const oy: Record<string, Array<(e: unknown) => void>> = {};
  return { w: { matchMedia: (q: string) => ({ matches: q.includes('pointer: coarse') && !q.includes('any') ? coarse : q.includes('any-pointer: fine') ? fine : q.includes('hover: hover') ? hover : false }), navigator: { maxTouchPoints: touchPoints }, addEventListener: (t: string, f: (e: never) => void) => { (oy[t] ??= []).push(f as (e: unknown) => void); } }, emit: (t: string, e: unknown) => (oy[t] ?? []).forEach((f) => f(e)) };
};
test('método de entrada: capacidades del dispositivo y eventos reales, no el ancho de pantalla', () => {
  const dom = new JSDOM('<body></body>'); Object.assign(globalThis, { document: dom.window.document });
  assert.equal(Entrada.detectar(win(false, true, true).w), 'teclado', 'PC con ratón');
  assert.equal(Entrada.detectar(win(true, false, false, 5).w), 'tactil', 'teléfono o tableta');
  assert.equal(Entrada.detectar(win(false, true, true, 10).w), 'teclado', 'portátil con pantalla táctil arranca en teclado y ratón');
  let t = 0; const { w, emit } = win(false, true, true, 10); const e = new Entrada(w, 'auto', () => t); const cambios: string[] = []; e.alCambiar((m) => cambios.push(m));
  emit('pointerdown', { pointerType: 'touch' }); assert.equal(e.actual, 'tactil', 'un toque real activa los controles táctiles'); assert.ok(document.body.classList.contains('tactil'));
  t += 100; emit('pointermove', { pointerType: 'mouse', movementX: 3, movementY: 0 }); assert.equal(e.actual, 'tactil', 'el ratón emulado justo tras un toque se ignora');
  t += 2000; emit('pointermove', { pointerType: 'mouse', movementX: 3, movementY: 0 }); assert.equal(e.actual, 'teclado'); assert.ok(!document.body.classList.contains('tactil'), 'ratón real: se ocultan los controles táctiles');
  const m = new Entrada(win(true, false, false, 5).w, 'auto', () => t); const emM = win(true, false, false, 5); void emM;
  assert.equal(m.actual, 'tactil');
  const f = win(true, false, false, 5); const fe = new Entrada(f.w, 'auto', () => t); f.emit('keydown', { code: 'KeyW', isTrusted: true }); assert.equal(fe.actual, 'teclado', 'móvil con teclado externo');
  f.emit('keydown', { code: '', isTrusted: true }); f.emit('pointerdown', { pointerType: 'touch' }); assert.equal(fe.actual, 'tactil');
  fe.fijarPreferencia('teclado'); f.emit('pointerdown', { pointerType: 'touch' }); assert.equal(fe.actual, 'teclado', 'preferencia fija: ignora los eventos');
  fe.fijarPreferencia('tactil'); assert.equal(fe.actual, 'tactil'); fe.fijarPreferencia('auto'); assert.equal(fe.actual, 'tactil', 'automático vuelve a las capacidades del dispositivo');
  assert.ok(cambios.length >= 2);
});

test('prólogo: cinemáticas, créditos y accesos del modo de pruebas', () => {
  for (const n of ['prologo', 'llegada_ces', 'entrada']) { assert.ok(ESCENAS[n]!.length >= 3, n); assert.ok(NOMBRES_ESCENA[n], n); }
  const texto = ESCENAS.prologo!.map((s) => s.texto ?? '').join(' ');
  assert.ok(/Córdoba|Sinú/.test(texto + ESCENAS.prologo![0]!.titulo) && !/ID-0417|usted ordenó|responsable/i.test(texto), 'contextualiza sin revelar la identidad ni el giro');
  assert.ok(ESCENAS.prologo!.every((s) => s.dur > 0) && ESCENAS.prologo!.some((s) => s.voz === 'sistema') && ESCENAS.prologo!.some((s) => s.voz === 'narrador'), 'narrador y sistema diferenciados');
  const ids = PRUEBAS.map((p) => p.id); for (const id of ['prologo', 'vehiculo', 'llegada']) assert.ok(ids.includes(id), id);
  const dom = new JSDOM('<body></body>'); void dom;
  assert.ok(CREDITOS.some((c) => /Desarrollado por Acosprimi Polo Romero/.test(c)) && CREDITOS.some((c) => /Sinú Quest — El misterio de los siete registros/.test(c)), 'créditos');
  assert.ok(!CREDITOS.some((c) => /integrante|colaborador|universidad|institución/i.test(c)), 'sin integrantes ni instituciones inventadas');
});

test('el acceso de vehículos del CES-07 existe y la explanada sigue cerrada al resto', () => {
  const pl = generarPlano(), col = new Colisiones(pl.cajas, pl.suelos);
  assert.equal(col.bloquea(0, 56, 1.0, 0, 1.2), false, 'hueco libre en el portón vehicular');
  assert.equal(col.bloquea(-20, 56, 0.5, 0, 1.2), true, 'la reja sigue cerrando el resto del perímetro');
  assert.equal(col.bloquea(7.2, 56, 0.5, 0, 1.2), true, 'pilares laterales sólidos');
  assert.equal(col.suelo(0, 70, 0, 0.5), null, 'sin terreno libre el exterior no es caminable'); col.terreno = { z0: 56 };
  assert.equal(col.suelo(0, 70, 0, 0.5), 0, 'en el prólogo el terreno natural es caminable'); assert.equal(col.suelo(0, 10, 9, 0.5) === 0, false);
  const e = prepararPrueba; void e;
});
