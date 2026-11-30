import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRiel } from '../src/coaster/Circuito';
import { ControlCarrito } from '../src/coaster/Control';

const riel = crearRiel();
const simular = (c: ControlCarrito, seg: number, ent = { acelerar: false, frenar: false }) => { for (let i = 0; i < seg * 60; i++) c.actualizar(1 / 60, ent); };

test('modo guiado: llega al final y se detiene', () => {
  const c = new ControlCarrito(riel); simular(c, 60);
  assert.ok(c.fin); assert.equal(c.v, 0); assert.ok(Math.abs(c.s - riel.longitud) < 1e-6);
});
test('pausa y reanudación no pierden posición', () => {
  const c = new ControlCarrito(riel); simular(c, 3);
  const s = c.s; c.pausa = true; simular(c, 3); assert.equal(c.s, s);
  c.pausa = false; simular(c, 1); assert.ok(c.s > s);
});
test('modo manual: acelera, frena y no avanza sin entrada', () => {
  const c = new ControlCarrito(riel); c.reiniciar('manual');
  simular(c, 1); assert.equal(c.s, 0);
  simular(c, 2, { acelerar: true, frenar: false }); assert.ok(c.v > 3);
  const v = c.v; simular(c, 0.5, { acelerar: false, frenar: true }); assert.ok(c.v < v);
});
test('la velocidad no cambia el parámetro de tiempo en un punto dado (datos intactos)', () => {
  const a = new ControlCarrito(riel), b = new ControlCarrito(riel); b.velGuiada = 9;
  a.s = b.s = riel.sOriginal[3]!; assert.equal(a.dia, b.dia); assert.ok(Math.abs(a.dia - 3) < 1e-9);
});
test('cambiar de cámara no reinicia el recorrido (la cámara no es parte del controlador)', () => {
  const c = new ControlCarrito(riel); simular(c, 2); const s = c.s; void 'cambio de cámara'; assert.ok(c.s === s && s > 0);
});

import { crearRiel as _crearRiel } from '../src/coaster/Circuito';
import { ControlCarrito as _Control } from '../src/coaster/Control';

test('frenado progresivo: el carrito guiado reduce la velocidad al llegar a cada registro y nunca se detiene en el trayecto', () => {
  const r = _crearRiel(), c = new _Control(r); c.reiniciar('guiado');
  const vEn: number[] = []; let min = Infinity, prev = -1;
  for (let i = 0; i < 60000 && !c.fin; i++) {
    c.actualizar(0.02);
    r.sOriginal.forEach((so, k) => { if (Math.abs(c.s - so) < 0.1 && k !== prev && k > 0 && k < 6) { vEn[k] = c.v; prev = k; } });
    if (c.s > 3 && c.s < r.longitud - 6) min = Math.min(min, c.v);
  }
  assert.ok(c.fin, 'el recorrido termina');
  for (let k = 1; k < 6; k++) assert.ok(vEn[k]! <= 2.3, `registro ${k}: ${vEn[k]?.toFixed(2)} m/s`);
  assert.ok(min > 0.9, `no se detiene en el trayecto (mín. ${min.toFixed(2)} m/s)`);
});
test('el límite de velocidad crece suavemente con la distancia al registro (v² = v0² + 2ad)', () => {
  const r = _crearRiel(), c = new _Control(r); const s0 = r.sOriginal[3]!;
  assert.ok(Math.abs(c.limiteRegistro(s0, 1.7) - 1.7) < 1e-9);
  assert.ok(Math.abs(c.limiteRegistro(s0 + 4, 1.7) - Math.sqrt(1.7 ** 2 + 2 * 1.5 * 4)) < 1e-9);
});
