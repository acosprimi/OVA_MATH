import test from 'node:test';
import assert from 'node:assert/strict';
import { SaveStore, parseSave, type StorageLike } from '../src/storage/SaveStore';

const fake = (): StorageLike => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
const throwing: StorageLike = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); }, removeItem() { throw new Error('x'); } };
const lossy: StorageLike = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }; // acepta pero no conserva

test('almacenamiento funcional: guarda y carga', () => {
  const s = new SaveStore(fake());
  assert.equal(s.status, 'persistente');
  assert.equal(s.save({ registros: 3 }), true);
  assert.deepEqual(s.load()?.progress, { registros: 3 });
});
test('almacenamiento que lanza error: modo solo-sesión y save() devuelve false', () => {
  const s = new SaveStore(throwing);
  assert.equal(s.status, 'solo-sesion');
  assert.equal(s.save({ a: 1 }), false);
  assert.deepEqual(s.load()?.progress, { a: 1 }); // sigue en memoria de la sesión
});
test('almacenamiento que acepta pero no conserva: se detecta con lectura de vuelta', () => {
  const s = new SaveStore(lossy);
  assert.equal(s.status, 'solo-sesion');
});
test('sin almacenamiento (null)', () => assert.equal(new SaveStore(null).status, 'solo-sesion'));
test('exportar e importar respaldo', () => {
  const a = new SaveStore(fake()); a.save({ cap: 2 });
  const json = a.exportJson()!; const b = new SaveStore(fake());
  assert.equal(b.importJson(json), null);
  assert.deepEqual(b.load()?.progress, { cap: 2 });
});
test('importación rechaza basura', () => {
  const s = new SaveStore(fake());
  for (const t of ['', 'no json', '{}', '{"schema":99,"savedAt":"x","progress":{}}', '{"schema":1,"savedAt":"x","progress":[]}']) assert.match(s.importJson(t) ?? '', /no es un respaldo/);
  assert.equal(parseSave('null'), null);
});
