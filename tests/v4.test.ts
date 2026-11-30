import test from 'node:test';
import assert from 'node:assert/strict';
import { Estado } from '../src/core/Estado';
import { SaveStore, type StorageLike } from '../src/storage/SaveStore';
import { ACTIVIDADES_PRUEBA, prepararActividad, completarCapituloActual, prepararPrueba } from '../src/engine/Pruebas';
import { ESCENAS } from '../src/narrative/Escenas';

const fake = (): StorageLike & { m: Map<string, string> } => { const m = new Map<string, string>(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('un guardado diferido pendiente NO puede escribir datos de pruebas sobre la partida real', async () => {
  const be = fake(), e = new Estado(new SaveStore(be)); e.p.iniciado = true; e.setFlag('intro'); e.guardar(true);
  const real = be.m.get('sinuquest.save');
  e.setFlag('diag'); // deja un guardado diferido pendiente (400 ms)
  e.entrarPruebas(); prepararPrueba(e, 'cap3'); e.completar('hid_1'); e.guardar();
  await esperar(700);
  const tras = JSON.parse(be.m.get('sinuquest.save')!).progress;
  assert.ok(!tras.act?.hid_1, 'los datos de pruebas no se guardaron');
  e.salirPruebas(); assert.equal(e.hecha('hid_1'), false, 'progreso real restaurado');
  assert.ok(real !== undefined);
});
test('guardados diferidos creados durante las pruebas no se ejecutan tras salir', async () => {
  const be = fake(), e = new Estado(new SaveStore(be)); e.p.iniciado = true; e.guardar(true);
  e.entrarPruebas(); e.setFlag('x_pruebas'); e.salirPruebas(); await esperar(600);
  assert.equal(JSON.parse(be.m.get('sinuquest.save')!).progress.flags.x_pruebas, undefined);
});
test('cada actividad del modo de pruebas deja el estado coherente (previas completas, la propia pendiente)', () => {
  for (const a of ACTIVIDADES_PRUEBA) {
    const e = new Estado(new SaveStore(fake())); e.entrarPruebas();
    const d = prepararActividad(e, a.id);
    assert.ok(d.objetivoId);
    if (a.id !== 'historial') assert.equal(e.hecha(a.id), false, `${a.id} debe quedar pendiente`);
    for (const p of a.previas ?? []) assert.equal(e.hecha(p), true, `${a.id} requiere ${p}`);
    assert.equal(e.enPruebas, true);
  }
});
test('completar capítulo temporal solo afecta al progreso de pruebas', () => {
  const e = new Estado(new SaveStore(fake())); e.p.iniciado = true; const antes = JSON.stringify(e.p);
  e.entrarPruebas(); prepararPrueba(e, 'cap1'); assert.equal(completarCapituloActual(e), 1); assert.ok(e.flag('ch1'));
  e.salirPruebas(); assert.equal(JSON.stringify(e.p), antes);
});
test('las cinemáticas usan planos variados y recursos cinematográficos (no solo texto y cámara)', () => {
  const todos = Object.values(ESCENAS).flat();
  const tipos = new Set(todos.map((s) => s.plano).filter(Boolean));
  assert.ok(tipos.size >= 6, `tipos de plano: ${[...tipos]}`);
  for (const k of ['fov', 'pausa', 'rotulo', 'sfx', 'musica', 'luz', 'sacudida'] as const) assert.ok(todos.some((s) => s[k] !== undefined), k);
  for (const n of ['intro', 'nodo', 'circuito', 'revelacion']) assert.ok(ESCENAS[n]!.filter((s) => s.musica || s.sfx || s.luz !== undefined).length >= 2, n);
});
