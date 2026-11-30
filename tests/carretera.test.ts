import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import * as THREE from 'three';

const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const ctx2d = new Proxy({}, { get: (_t, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() { /* sin efecto */ } }) : () => undefined), set: () => true });
(dom.window.HTMLCanvasElement.prototype as unknown as { getContext: () => unknown }).getContext = () => ctx2d;
Object.assign(globalThis, { window: dom.window, document: dom.window.document });

async function mundo(dens = 1) {
  const { Prologo } = await import('../src/world/Prologo');
  const scene = new THREE.Scene(); const p = new Prologo(scene, { densidad: dens, efectos: 1 }); await p.construir(() => undefined); return { p, scene };
}

test('la carretera es visible: todas las caras miran hacia arriba y las capas están ordenadas sin z-fighting', async () => {
  const { p } = await mundo();
  let tri = 0, abajo = 0; const capas: Array<{ y: number; off: number; nombre: string }> = [];
  p.grupo.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || !m.geometry.index) return;
    const pos = m.geometry.getAttribute('position'), nor = m.geometry.getAttribute('normal'), idx = m.geometry.index!; if (!nor) return;
    // solo cintas viales: planas y casi a ras de suelo
    let ymin = Infinity, ymax = -Infinity; for (let i = 0; i < pos.count; i++) { ymin = Math.min(ymin, pos.getY(i)); ymax = Math.max(ymax, pos.getY(i)); }
    if (ymax - ymin > 1e-6 || Math.abs(ymax) > 0.1) return;
    const mat = m.material as THREE.Material; capas.push({ y: ymax, off: mat.polygonOffset ? mat.polygonOffsetFactor : 0, nombre: m.geometry.getAttribute('uv') ? 'cinta' : 'plano' });
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2), ux = pos.getX(b) - pos.getX(a), uz = pos.getZ(b) - pos.getZ(a), vx = pos.getX(c) - pos.getX(a), vz = pos.getZ(c) - pos.getZ(a);
      const ny = uz * vx - ux * vz; tri++; if (ny <= 0) abajo++; assert.ok(nor.getY(a) > 0.99, 'normal explícita +Y');
    }
  });
  assert.ok(tri > 600, `hay cintas viales (${tri} triángulos)`); assert.equal(abajo, 0, 'ninguna cara viales queda boca abajo (culling)');
  // orden vertical: suelo < cuneta < berma < calzada < marcas, cada capa con su polygonOffset
  const ys = [...new Set(capas.map((c) => c.y))].sort((a, b) => a - b); const viales = [-0.03, 0, 0.03, 0.05].filter((v) => ys.some((y) => Math.abs(y - v) < 1e-6));
  assert.equal(viales.length, 4, 'cuneta, berma, calzada y marcas en capas distintas'); for (let i = 1; i < viales.length; i++) assert.ok(viales[i]! - viales[i - 1]! >= 0.02, 'separación vertical mínima entre capas viales');
  const calzada = capas.filter((c) => Math.abs(c.y - 0.03) < 1e-6)[0]!; assert.ok(calzada.off < 0, 'la calzada empuja su profundidad hacia la cámara');
  const suelo = p.grupo.children.find((o) => Math.abs(o.position.y + 0.08) < 1e-6) as THREE.Mesh; assert.ok(suelo && (suelo.material as THREE.Material).polygonOffsetFactor > 0, 'el suelo queda por debajo del asfalto');
});

test('corredor vial libre: ninguna montaña, árbol, roca ni poste invade calzada, berma ni holgura (huella completa)', async () => {
  const { BERMA, CALZADA, HOLGURA } = await import('../src/vehiculo/Via');
  for (const dens of [0.6, 1]) {
    const { p } = await mundo(dens);
    for (const c of p.circulos) {
      const d = p.via.dist(c.x, c.z);
      if (c.t === 'senal') assert.ok(d - c.r >= CALZADA / 2 + 0.3, `señal sobre la calzada (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
      else if (c.t === 'obra') assert.ok(d - c.r >= CALZADA / 2 + 0.3, 'obra fuera del asfalto');
      else if (c.t === 'poste') assert.ok(d - c.r >= BERMA / 2 || c.z < 74, `poste en la berma (${d.toFixed(1)})`);
      else assert.ok(d - c.r >= BERMA / 2 + HOLGURA - 0.01 || c.z < 74, `vegetación/roca invade el corredor: ${d.toFixed(1)} - ${c.r.toFixed(1)}`);
    }
    assert.ok(p.cerros.length >= 8, 'se conservan las colinas');
    for (const h of p.cerros) { assert.ok(p.via.dist(h.x, h.z) - h.r >= 70, `colina a ${(p.via.dist(h.x, h.z) - h.r).toFixed(0)} m de la carretera`); assert.ok(p.rioVia.dist(h.x, h.z) - h.r >= 40, 'colina fuera del río'); }
    assert.ok(p.circulos.filter((c) => c.t === 'veg').length > 40, 'queda vegetación sólida junto al camino');
  }
});

test('entorno de Mundo: sus colinas del anillo de 230 m (una sobre la carretera) se ocultan durante el prólogo', async () => {
  const { Mundo } = await import('../src/world/Mundo'); assert.ok(Mundo);
  const src = (await import('node:fs')).readFileSync(new URL('../src/world/Mundo.ts', import.meta.url), 'utf8');
  assert.ok(/this\.cieloObjs\.push\(colinas\)/.test(src) && /this\.cieloObjs\.push\(suelo\(rect\(150, 58\), matSuelo\)\)/.test(src), 'colinas y franja lejana controladas por setCielo');
});

test('curvas transitables y cerca visible: el vehículo recorre la ruta guía hasta la plaza con el plano real, sin golpes ni atascos', async () => {
  const { p } = await mundo(); const { generarPlano } = await import('../src/world/Plano'); const { Colisiones } = await import('../src/world/Colisiones');
  const { ControlVehiculo } = await import('../src/vehiculo/ControlVehiculo'); const { RUTA_PLAZA, PLAZA, estacionado } = await import('../src/vehiculo/Via');
  const pl = generarPlano(), col = new Colisiones(pl.cajas, pl.suelos); // 'porton' cerrado: nada se abre
  const env = { choca: (x: number, z: number, r: number) => p.choca(x, z, r) || col.bloquea(x, z, r, 0, 1.2), distVia: (x: number, z: number) => (z < 57 ? 0 : p.via.dist(x, z)) };
  const ruta = [...p.via.m.filter((q) => q.z >= 60), ...RUTA_PLAZA], c = new ControlVehiculo(); c.colocar(p.coche.x, p.coche.z, p.coche.yaw);
  let i = 0; { let bd = 1e9; ruta.forEach((q, k) => { const d = Math.hypot(q.x - c.x, q.z - c.z); if (d < bd) { bd = d; i = k; } }); } let golpes = 0, t = 0, vmax = 0, minLat = 99;
  while (t < 240) {
    const dp = Math.hypot(c.x - PLAZA.x, c.z - PLAZA.z); if (dp < 2.4 && Math.abs(c.v) < 0.3) break;
    while (i < ruta.length - 1 && Math.hypot(ruta[i]!.x - c.x, ruta[i]!.z - c.z) < 9) i++;
    const o = ruta[Math.min(ruta.length - 1, i + 1)]!; let d = Math.atan2(o.x - c.x, o.z - c.z) - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    const cerca = Math.hypot(c.x - PLAZA.x, c.z - PLAZA.z), vObj = cerca < 16 ? Math.max(1.2, cerca * 0.35) : 11;
    c.actualizar(1 / 60, { acel: cerca < 2.0 ? -1 : c.v < vObj ? 0.8 : c.v > vObj + 1 ? -0.6 : 0, giro: Math.max(-1, Math.min(1, d * 2.5)), mano: false }, env); t += 1 / 60;
    if (c.golpe > 0.05) { golpes++; if (golpes < 4) console.log('golpe en', c.x.toFixed(1), c.z.toFixed(1), 'v', c.v.toFixed(1), 'lat', p.via.dist(c.x, c.z).toFixed(1)); } c.golpe = 0; vmax = Math.max(vmax, c.v); if (c.z > 60) minLat = Math.min(minLat, p.via.dist(c.x, c.z));
  }
  assert.equal(golpes, 0, 'sin colisiones a lo largo de todo el trayecto'); assert.ok(vmax > 8, `alcanza velocidad de crucero (${vmax.toFixed(1)} m/s)`); assert.ok(t < 200 && !c.atascado, `llega en ${t.toFixed(0)} s`);
  // detenerse del todo dentro de la plaza
  for (let k = 0; k < 240; k++) c.actualizar(1 / 60, { acel: -1, giro: 0, mano: true }, env);
  assert.ok(estacionado(c.x, c.z, c.yaw, c.v), `estacionado en (${c.x.toFixed(1)}, ${c.z.toFixed(1)}) yaw ${c.yaw.toFixed(2)}`);
  assert.ok(!env.choca(PLAZA.x, PLAZA.z, 1.0), 'la plaza está libre de obstáculos');
});

test('la plaza de estacionamiento es tolerante y tiene sentido físico', async () => {
  const { PLAZA, estacionado, enPlaza, EXPLANADA } = await import('../src/vehiculo/Via');
  assert.ok(estacionado(PLAZA.x, PLAZA.z, Math.PI, 0) && estacionado(PLAZA.x, PLAZA.z, 0, 0), 'de frente o de espaldas');
  assert.ok(estacionado(PLAZA.x + 1.4, PLAZA.z + 2.0, Math.PI - 0.5, 1.0), 'tolera descentrado y ángulo');
  assert.ok(!estacionado(PLAZA.x + 2.2, PLAZA.z, Math.PI, 0) && !estacionado(PLAZA.x, PLAZA.z, Math.PI / 2, 0) && !estacionado(PLAZA.x, PLAZA.z, Math.PI, 5), 'fuera de la plaza, de través o en marcha no vale');
  assert.ok(enPlaza(PLAZA.x, PLAZA.z) && PLAZA.x - PLAZA.ancho / 2 > EXPLANADA.x0 && PLAZA.x + PLAZA.ancho / 2 < EXPLANADA.x1 && PLAZA.z - PLAZA.largo / 2 > EXPLANADA.z0 && PLAZA.z + PLAZA.largo / 2 < EXPLANADA.z1, 'la plaza cabe en la explanada');
  assert.ok(PLAZA.tolX + 0.95 <= PLAZA.ancho / 2 + 0.2, 'la tolerancia no saca el vehículo de las líneas dibujadas');
});

test('rejas, fachada, pilares y portón: no se atraviesan; la entrada vehicular está abierta', async () => {
  const { p } = await mundo(); const { generarPlano } = await import('../src/world/Plano'); const { Colisiones } = await import('../src/world/Colisiones'); const { ACCESO } = await import('../src/vehiculo/Via');
  const pl = generarPlano(), col = new Colisiones(pl.cajas, pl.suelos); const hit = (x: number, z: number, r = 1.0) => p.choca(x, z, r) || col.bloquea(x, z, r, 0, 1.2);
  for (const x of [-30, -12, 8, 20, 38]) assert.ok(hit(x, ACCESO.z), `reja cerrada en x=${x}`);
  for (const x of [-4, -2, 0, 2, 4]) assert.ok(!hit(x, ACCESO.z), `entrada vehicular abierta en x=${x}`);
  assert.ok(hit(6.8, ACCESO.z) && hit(-6.8, ACCESO.z), 'pilares de la entrada sólidos');
  assert.ok(hit(0, 24.5) && hit(0, 26.5), 'portón principal cerrado y fachada sólidos'); col.abiertas.add('porton'); assert.ok(p.choca(0, 28, 1.0), 'aun abierto, el vehículo no entra al vestíbulo');
  assert.ok(hit(45, 40) && hit(0, 700) && hit(61, 640) === p.choca(61, 640, 1), 'límites del recinto, cierre de vía y cerca lateral');
  assert.ok(p.choca(p.via.en(300).x + 40, p.via.en(300).z, 1), 'cerca lateral');
});

test('no se atraviesa ningún obstáculo real a máxima velocidad (ataque desde 8 direcciones)', async () => {
  const { p } = await mundo(); const { ControlVehiculo, VEH } = await import('../src/vehiculo/ControlVehiculo');
  const env = { choca: (x: number, z: number, r: number) => p.choca(x, z, r), distVia: () => 0 };
  let probados = 0;
  const cercanos = p.circulos.filter((c) => p.via.dist(c.x, c.z) < 14 && c.z < 650).slice(0, 40);
  for (const o of cercanos) for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, d0 = 18, c = new ControlVehiculo(); c.colocar(o.x + Math.sin(a) * d0, o.z + Math.cos(a) * d0, a + Math.PI); // mira al obstáculo
    if (env.choca(c.x, c.z, VEH.radio)) continue; probados++;
    for (let i = 0; i < 360; i++) { c.actualizar(1 / 30, { acel: 1, giro: 0, mano: false }, env); for (const off of [1.35, 0, -1.35]) { const cx = c.x + Math.sin(c.yaw) * off, cz = c.z + Math.cos(c.yaw) * off; assert.ok(Math.hypot(cx - o.x, cz - o.z) >= o.r + VEH.radio - 0.02, `penetró ${o.t} en (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`); } }
  }
  assert.ok(probados > 100, `obstáculos reales probados: ${probados}`);
});
