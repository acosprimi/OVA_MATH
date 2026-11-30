import test from 'node:test';
import assert from 'node:assert/strict';
import { generarPlano, zonaDe } from '../src/world/Plano';
import { Colisiones } from '../src/world/Colisiones';

const plano = generarPlano();
const col = new Colisiones(plano.cajas, plano.suelos);
plano.puertas.forEach((p) => col.abiertas.add(p.id));
const PASO = 0.5;
type Est = { x: number; z: number; y: number };
const key = (e: Est) => `${Math.round(e.x / PASO)}|${Math.round(e.z / PASO)}|${Math.round(e.y * 2)}`;

function explorar(inicios: Est[], visto: Map<string, Est>) {
  const cola = [...inicios];
  inicios.forEach((e) => visto.set(key(e), e));
  while (cola.length) {
    const c = cola.pop()!;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const x = c.x + dx * PASO, z = c.z + dz * PASO;
      if (col.bloquea(x, z, 0.35, c.y)) continue;
      const y = col.suelo(x, z, c.y, 0.55);
      if (y === null || c.y - y > 0.6) continue;
      const n = { x, z, y };
      if (!visto.has(key(n))) { visto.set(key(n), n); cola.push(n); }
    }
  }
}

const visto = new Map<string, Est>();
col.dinamicos.set('ascensor', 0);
explorar([{ x: plano.spawn.x, z: plano.spawn.z, y: 0 }], visto);
col.dinamicos.set('ascensor', 4.5);
explorar([{ x: -10.5, z: 4.5, y: 4.5 }], visto); // viaje en ascensor
col.dinamicos.set('ascensor', 0);
const alcanzable = (x: number, y: number, z: number, r: number) => [...visto.values()].some((e) => Math.hypot(e.x - x, e.z - z) <= r && Math.abs(e.y - y) < 1.2);

test('todos los interactivos son alcanzables caminando desde la entrada', () => {
  const fallos = plano.interactivos.filter((i) => !alcanzable(i.x, i.y, i.z, i.r)).map((i) => i.id);
  assert.deepEqual(fallos, []);
});
test('las zonas, la plataforma de salida y la de llegada son alcanzables', () => {
  assert.ok(alcanzable(plano.salida.x, plano.salida.y, plano.salida.z, 0.8), 'salida');
  assert.ok(alcanzable(plano.llegada.x, plano.llegada.y, plano.llegada.z, 0.8), 'llegada');
  for (const z of plano.zonas) {
    const ok = [...visto.values()].some((e) => zonaDe(plano, e.x, e.y, e.z)?.id === z.id);
    assert.ok(ok, `zona ${z.id}`);
  }
});
test('no hay acceso imposible: sin puertas abiertas el archivo está cerrado', () => {
  const c2 = new Colisiones(plano.cajas, plano.suelos);
  c2.dinamicos.set('ascensor', 0);
  const v2 = new Map<string, Est>();
  const orig = col; void orig;
  const cola: Est[] = [{ x: 0, z: 50, y: 0 }]; v2.set(key(cola[0]!), cola[0]!);
  while (cola.length) {
    const c = cola.pop()!;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const x = c.x + dx * PASO, z = c.z + dz * PASO;
      if (c2.bloquea(x, z, 0.35, c.y)) continue;
      const y = c2.suelo(x, z, c.y, 0.55);
      if (y === null || c.y - y > 0.6) continue;
      const n = { x, z, y }; if (!v2.has(key(n))) { v2.set(key(n), n); cola.push(n); }
    }
  }
  assert.ok(![...v2.values()].some((e) => e.y < -3), 'no debe llegarse al sector técnico con las puertas cerradas');
});
test('el plano no tiene interactivos fuera de su zona', () => {
  for (const i of plano.interactivos) assert.ok(zonaDe(plano, i.x, i.y + 0.1, i.z), `zona de ${i.id}`);
});
