import test from 'node:test';
import assert from 'node:assert/strict';
import { generarPlano } from '../src/world/Plano';
import { Navegador, suavizar } from '../src/world/Navegador';

const plano = generarPlano();
const nav = new Navegador(plano);
const desde = { x: plano.spawn.x, y: 0, z: plano.spawn.z };

test('la línea guía encuentra ruta transitable a cada interactivo desde la entrada', () => {
  const fallos: string[] = [];
  for (const it of plano.interactivos) {
    if (it.tipo === 'puerta') continue;
    const r = nav.ruta(desde, { x: it.x, y: it.y, z: it.z });
    if (!r) fallos.push(it.id);
  }
  assert.deepEqual(fallos, []);
});
test('la ruta suavizada conserva inicio y fin y longitudes crecientes', () => {
  const it = plano.interactivos.find((i) => i.id === 'nc_val')!;
  const r = nav.ruta(desde, { x: it.x, y: it.y, z: it.z })!;
  const s = suavizar(r);
  assert.ok(s.len.length === s.pts.length && s.len.every((v, i) => i === 0 || v >= s.len[i - 1]!));
  assert.ok(Math.hypot(s.pts[0]!.x - desde.x, s.pts[0]!.z - desde.z) < 0.01);
});

import * as THREE from 'three';
import { LineaGuia } from '../src/world/LineaGuia';
test('la línea guía instanciada se actualiza sin errores y muestra chevrones hacia el objetivo', () => {
  const scene = new THREE.Scene(), guia = new LineaGuia(nav, scene), it = plano.interactivos.find((i) => i.id === 'consola_central')!;
  guia.fijarDestino({ x: it.x, y: it.y, z: it.z });
  const j = { x: 0, y: 0, z: 22 };
  guia.actualizar(0.016, 0, j, true, false);
  assert.ok(guia.malla.visible && guia.malla.count > 3, `chevrones: ${guia.malla.count}`);
  const m = new THREE.Matrix4(); guia.malla.getMatrixAt(0, m); assert.ok(m.elements.every((v) => Number.isFinite(v)));
  guia.fijarActiva(false); guia.actualizar(0.016, 1, j, true, false); assert.equal(guia.malla.visible, false, 'se puede desactivar');
  guia.fijarActiva(true); guia.actualizar(0.016, 2, { x: it.x, y: it.y, z: it.z + 1 }, true, false); assert.equal(guia.malla.visible, false, 'se oculta al llegar');
  guia.liberar(); assert.equal(scene.children.length, 0);
});
