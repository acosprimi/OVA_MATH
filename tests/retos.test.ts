import test from 'node:test';
import assert from 'node:assert/strict';
import { DATASET_DISENO, SERIE_DIAGNOSTICO, SERIE_FINAL } from '../src/coaster/Dataset';
import { generarRetos, verificarReto, leerNumero } from '../src/pedagogy/Retos';

for (const [nombre, ds, m] of [['diagnóstico', SERIE_DIAGNOSTICO, 'diag'], ['final', SERIE_FINAL, 'final']] as const) {
  test(`retos ${nombre}: cinco habilidades y respuestas derivadas de la serie`, () => {
    const retos = generarRetos(ds, m);
    assert.equal(retos.length, 5);
    assert.deepEqual(retos.map((r) => r.habilidad), ['comparar', 'ubicar', 'intervalo', 'tasa', 'argumentar']);
    for (const r of retos) {
      if (r.tipo === 'opcion' || r.tipo === 'punto') assert.ok(verificarReto(r, r.correcta));
      if (r.tipo === 'numero') { assert.ok(verificarReto(r, r.correcta)); assert.ok(!verificarReto(r, r.correcta + 0.5)); }
      if (r.tipo === 'conclusion') { assert.ok(verificarReto(r, { op: 1, ev: r.evidencias })); assert.ok(!verificarReto(r, { op: 0, ev: r.evidencias })); assert.ok(!verificarReto(r, { op: 1, ev: [0] })); }
    }
  });
}
test('diagnóstico y verificación final no son repetición literal', () => {
  const a = generarRetos(SERIE_DIAGNOSTICO, 'diag'), b = generarRetos(SERIE_FINAL, 'final');
  assert.notEqual(a[0]!.enunciado, b[0]!.enunciado); assert.notEqual(a[3]!.enunciado, b[3]!.enunciado);
});
test('la serie original sigue intacta', () => { assert.deepEqual(DATASET_DISENO.registros.map((r) => r.nivel), [2.4, 2.8, 3.3, 3.0, 3.6, 3.2, 2.7]); });
test('lectura de números con coma', () => { assert.equal(leerNumero('0,05'), 0.05); assert.equal(leerNumero('−0,5'), -0.5); assert.equal(leerNumero('abc'), null); });
