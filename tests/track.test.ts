import test from 'node:test';
import assert from 'node:assert/strict';
import { DATASET_DISENO } from '../src/coaster/Dataset';
import { crearRiel, ESCALA_RIEL } from '../src/coaster/Circuito';
import { generarPlano } from '../src/world/Plano';

const riel = crearRiel();
const r = DATASET_DISENO.registros;

test('los siete puntos originales están en el riel (tabla = riel)', () => {
  assert.equal(riel.n, 7);
  r.forEach((x, i) => {
    const m = riel.en(riel.sOriginal[i]!);
    assert.ok(Math.abs(m.y - riel.alturaDe(x.nivel)) < 1e-9, `punto ${i}`);
    assert.ok(Math.abs(riel.nivelDe(m.y) - x.nivel) < 1e-9);
    assert.ok(Math.abs(m.t - i) < 1e-9);
  });
});
test('conserva máximo y mínimo (sin extremos artificiales)', () => {
  let ymax = -1e9, ymin = 1e9, kmax = 0, kmin = 0;
  for (let k = 0; k <= riel.M; k++) { const y = riel.py[k]!; if (y > ymax) { ymax = y; kmax = k; } if (y < ymin) { ymin = y; kmin = k; } }
  assert.ok(Math.abs(riel.nivelDe(ymax) - 3.6) < 1e-9, 'máximo 3,6');
  assert.ok(Math.abs(riel.nivelDe(ymin) - 2.4) < 1e-9, 'mínimo 2,4');
  assert.equal(kmax, riel.indiceDe(4)); assert.equal(kmin, riel.indiceDe(0));
});
test('orden temporal y diferencias relativas (transformación lineal constante)', () => {
  for (let k = 1; k <= riel.M; k++) assert.ok(riel.pt[k]! > riel.pt[k - 1]!);
  for (let i = 1; i < 7; i++) {
    const dy = riel.py[riel.indiceDe(i)]! - riel.py[riel.indiceDe(i - 1)]!;
    assert.ok(Math.abs(dy - (r[i]!.nivel - r[i - 1]!.nivel) * ESCALA_RIEL) < 1e-9);
  }
});
test('monotonía por tramo: PCHIP no sobreoscila', () => {
  for (let i = 0; i < 6; i++) {
    const a = r[i]!.nivel, b = r[i + 1]!.nivel;
    for (let k = riel.indiceDe(i); k <= riel.indiceDe(i + 1); k++) {
      const n = riel.nivelDe(riel.py[k]!);
      assert.ok(n >= Math.min(a, b) - 1e-9 && n <= Math.max(a, b) + 1e-9, `tramo ${i} muestra ${k}`);
    }
  }
});
test('continuidad y días equiespaciados en planta', () => {
  for (let k = 1; k <= riel.M; k++) {
    const d = Math.hypot(riel.px[k]! - riel.px[k - 1]!, riel.py[k]! - riel.py[k - 1]!, riel.pz[k]! - riel.pz[k - 1]!);
    assert.ok(d < 0.6, `salto ${d} en ${k}`);
  }
  const L = riel.longitudPlanta, h = (k: number) => { let s = 0; for (let j = 1; j <= k; j++) s += Math.hypot(riel.px[j]! - riel.px[j - 1]!, riel.pz[j]! - riel.pz[j - 1]!); return s; };
  assert.ok(Math.abs(h(riel.indiceDe(3)) - L / 2) / L < 0.01);
});
test('la planta del riel no cruza estructuras macizas visibles', () => {
  const p = generarPlano();
  const cajas = p.cajas.filter((c) => c.col && !['baranda', 'oculta', 'vidrio', 'puerta'].includes(c.mat));
  const choques: string[] = [];
  for (let s = 0; s <= riel.longitud; s += 0.25) {
    const m = riel.en(s);
    for (const c of cajas) if (m.x > c.x0 - 0.5 && m.x < c.x1 + 0.5 && m.z > c.z0 - 0.5 && m.z < c.z1 + 0.5 && m.y > c.y0 - 0.5 && m.y < c.y1 + 0.5) choques.push(`${c.mat}@${m.x.toFixed(1)},${m.y.toFixed(1)},${m.z.toFixed(1)}`);
    for (const c of p.cils) if (c.col && Math.hypot(m.x - c.x, m.z - c.z) < c.r + 0.5 && m.y > c.y0 - 0.5 && m.y < c.y1 + 0.5 && !c.mat.includes('metal')) choques.push(`cil ${c.mat}@${m.x.toFixed(1)},${m.z.toFixed(1)}`);
  }
  assert.deepEqual([...new Set(choques)].slice(0, 6), []);
});
