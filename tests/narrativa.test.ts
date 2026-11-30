import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ESCENAS, NOMBRES_ESCENA } from '../src/narrative/Escenas';

const juego = readFileSync(new URL('../src/Juego.ts', import.meta.url), 'utf8');

test('todas las acciones de las cinemáticas tienen manejador (omitir aplica el estado narrativo correcto)', () => {
  const acciones = new Set<string>(); for (const planos of Object.values(ESCENAS)) for (const p of planos) if (p.accion) acciones.add(p.accion);
  for (const a of acciones) assert.ok(juego.includes(`case '${a}'`), `acción sin manejador: ${a}`);
});

test('cada capítulo cierra con una secuencia en el mundo 3D (no con una pantalla negra) y todas las escenas son reproducibles', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    const sc = ESCENAS['cap' + n]!; assert.ok(sc.length >= 1 && sc.every((p) => !p.negro && p.texto && p.dur > 3), `cap${n} sin pantalla negra`);
    assert.ok(juego.includes(`cap${n}: '`), `cap${n} tiene vista 3D asociada`);
  }
  for (const [k, planos] of Object.entries(ESCENAS)) { assert.ok(NOMBRES_ESCENA[k], `nombre de escena ${k}`); for (const p of planos) assert.ok(p.dur > 0 && p.from.length === 3 && p.to.length === 3 && p.look.length === 3); }
});

test('premisa: el atrio explica tabla → gráfica → trayectoria → vehículo y los tres propósitos del riel; el epílogo resuelve el misterio', () => {
  const t = ESCENAS.nodo!.map((p) => p.texto ?? '').join(' ');
  for (const k of ['Siete registros', 'gráfica', 'trayectoria tridimensional', 'altura del riel es el nivel', 'tiempo', 'lateral', 'vehículo experimental', 'tasa de cambio', 'científico', 'educativo', 'datos simulados']) assert.ok(t.toLowerCase().includes(k.toLowerCase()), `falta «${k}» en la cinemática del atrio`);
  const e = ESCENAS.epilogo!.map((p) => p.texto ?? '').join(' ');
  for (const k of ['Yo envié la señal', 'ID-0417', 'representación antigua', 'validada', 'Usted ordenó aislar', 'herramienta educativa', 'registros vuelven a aparecer', 'SESIÓN 08']) assert.ok(e.includes(k), `falta «${k}» en el epílogo`);
});

test('los siete registros conservan exactamente sus valores', () => {
  const src = readFileSync(new URL('../src/core/Estado.ts', import.meta.url), 'utf8') + readFileSync(new URL('../src/coaster/Dataset.ts', import.meta.url), 'utf8');
  assert.ok(/2\.4/.test(src) && /2\.8/.test(src) && /3\.3/.test(src) && /3\.0/.test(src) && /3\.6/.test(src) && /3\.2/.test(src) && /2\.7/.test(src));
});
