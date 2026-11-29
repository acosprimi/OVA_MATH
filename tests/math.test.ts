import test from 'node:test';
import assert from 'node:assert/strict';
import { DATASET_DISENO } from '../src/coaster/Dataset';
import { calcular, formatear } from '../src/pedagogy/MathEngine';

const r = calcular(DATASET_DISENO);

test('dataset: siete registros en orden cronológico, simulados, en metros', () => {
  assert.deepEqual(DATASET_DISENO.registros.map((x) => x.dia), ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
  assert.equal(DATASET_DISENO.unidad, 'm');
  assert.equal(DATASET_DISENO.simulado, true);
});
test('dataset inmutable', () => {
  assert.throws(() => { (DATASET_DISENO.registros[0] as { nivel: number }).nivel = 9; }, TypeError);
});
test('máximo y mínimo', () => {
  assert.deepEqual([r.maximo.dia, r.maximo.nivel], ['Viernes', 3.6]);
  assert.deepEqual([r.minimo.dia, r.minimo.nivel], ['Lunes', 2.4]);
});
test('rango 1,2 m', () => assert.equal(r.rango, 1.2));
test('variaciones consecutivas', () => assert.deepEqual(r.variaciones.map((v) => v.delta), [0.4, 0.5, -0.3, 0.6, -0.4, -0.5]));
test('variación neta +0,3 m', () => assert.equal(r.variacionNeta, 0.3));
test('mayor aumento y disminución', () => {
  assert.deepEqual([r.mayorAumento.desde, r.mayorAumento.hasta, r.mayorAumento.delta], ['Jueves', 'Viernes', 0.6]);
  assert.deepEqual([r.mayorDisminucion.desde, r.mayorDisminucion.hasta, r.mayorDisminucion.delta], ['Sábado', 'Domingo', -0.5]);
});
test('tasa media +0,05 m/día', () => assert.equal(r.tasaMedia, 0.05));
test('formato es-CO', () => {
  assert.equal(formatear(2.4), '2,4');
  assert.equal(formatear(-0.3, 1, true), '−0,3');
  assert.equal(formatear(0.4, 1, true), '+0,4');
  assert.equal(formatear(0.05, 2, true), '+0,05');
});
test('MathEngine calcula desde cualquier dataset (sin cifras incrustadas)', () => {
  const alt = { ...DATASET_DISENO, registros: [{ dia: 'A', nivel: 1.0 }, { dia: 'B', nivel: 1.5 }, { dia: 'C', nivel: 1.2 }] };
  const x = calcular(alt);
  assert.equal(x.maximo.dia, 'B'); assert.equal(x.rango, 0.5); assert.equal(x.variacionNeta, 0.2); assert.equal(x.tasaMedia, 0.1);
});
