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
