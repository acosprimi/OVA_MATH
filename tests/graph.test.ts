import test from 'node:test';
import assert from 'node:assert/strict';
import { DATASET_DISENO } from '../src/coaster/Dataset';
import { layout, renderSvg } from '../src/coaster/GraphEngine';

test('el SVG tiene un punto por registro, con los valores del dataset', () => {
  const svg = renderSvg(DATASET_DISENO);
  const pts = [...svg.matchAll(/data-dia="([^"]+)" data-nivel="([^"]+)"/g)].map((m) => [m[1], Number(m[2])]);
  assert.deepEqual(pts, DATASET_DISENO.registros.map((r) => [r.dia, r.nivel]));
});
test('escala monótona: mayor nivel = menor y de pantalla; máximo y mínimo se conservan', () => {
  const { puntos } = layout(DATASET_DISENO, 520, 300);
  const max = puntos.reduce((a, b) => (b.nivel > a.nivel ? b : a));
  const min = puntos.reduce((a, b) => (b.nivel < a.nivel ? b : a));
  assert.equal(max.dia, 'Viernes'); assert.equal(min.dia, 'Lunes');
  assert.ok(max.y < min.y);
  for (let i = 1; i < puntos.length; i++) assert.ok(puntos[i]!.x > puntos[i - 1]!.x);
});
test('proporcionalidad lineal: diferencias de nivel iguales dan diferencias de y iguales', () => {
  const { sy } = layout(DATASET_DISENO, 520, 300);
  assert.ok(Math.abs((sy(3.0) - sy(2.5)) - (sy(3.5) - sy(3.0))) < 1e-9);
});
test('SVG sin recursos externos y con etiqueta accesible', () => {
  const svg = renderSvg(DATASET_DISENO);
  assert.ok(!/href=|src=|url\(/.test(svg));
  assert.match(svg, /role="img"/);
  assert.match(svg, /simulados/);
});
