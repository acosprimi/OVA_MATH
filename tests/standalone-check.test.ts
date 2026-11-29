import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// @ts-expect-error módulo .mjs sin tipos
import { inspect } from '../scripts/check-standalone.mjs';

const read = (n: string) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), 'utf8');

test('HTML autónomo válido: sin errores ni patrones a revisar', () => {
  const r = inspect(read('ok.html'));
  assert.deepEqual(r.errors, []); assert.deepEqual(r.review, []);
});
test('HTML con dependencias externas: se detectan', () => {
  const r = inspect(read('bad.html')) as { errors: string[]; review: string[] };
  const e = r.errors.join('\n');
  for (const s of ['googleapis', 'assets/index.js', '@import x.css', 'img/a.png', 'logo.png']) assert.ok(e.includes(s), `falta ${s}`);
  const v = r.review.join('\n');
  for (const s of ['fetch(', 'new Worker(', 'api.example.com']) assert.ok(v.includes(s), `falta ${s}`);
});
test('url( dentro de JS no es CSS: no genera falsos positivos', () => {
  const r = inspect('<html><body><script>const u=URL.createObjectURL(b);x.url(t)</script></body></html>') as { errors: string[] };
  assert.deepEqual(r.errors, []);
});
