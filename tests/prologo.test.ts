import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import * as THREE from 'three';

// Three.js construye el grafo de escena sin WebGL; solo se simula el contexto 2D de los lienzos de textura.
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
const ctx2d = new Proxy({}, { get: (_t, k) => (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() { /* sin efecto */ } }) : () => undefined), set: () => true });
(dom.window.HTMLCanvasElement.prototype as unknown as { getContext: () => unknown }).getContext = () => ctx2d;
Object.assign(globalThis, { window: dom.window, document: dom.window.document });

test('paisaje del prólogo: se construye por etapas, respeta los perfiles y se libera por completo', async () => {
  const { Prologo, GuiaVia } = await import('../src/world/Prologo');
  const cuenta = (g: THREE.Object3D) => { let m = 0, inst = 0; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) m++; if ((o as THREE.InstancedMesh).isInstancedMesh) inst += (o as THREE.InstancedMesh).count; }); return { m, inst }; };
  const res: Record<string, { m: number; inst: number; c: number }> = {};
  for (const [nombre, dens, ef] of [['baja', 0.6, 0], ['media', 1, 1], ['alta', 1, 2]] as const) {
    const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x0b2229, 0.01); scene.background = new THREE.Color(0x07161b);
    const p = new Prologo(scene, { densidad: dens, efectos: ef }); const pasos: string[] = [];
    await p.construir((f, t) => pasos.push(`${f}:${t}`));
    assert.ok(pasos.length >= 5 && pasos.at(-1)!.startsWith('1:'), 'carga progresiva con etapas');
    const c = cuenta(p.grupo); res[nombre] = { ...c, c: p.circulos.length }; assert.ok(c.m < 80, `pocos dibujos (${c.m} mallas)`);
    assert.ok(scene.fog instanceof THREE.FogExp2 && scene.getObjectByName('prologo'), 'niebla y grupo activos');
    p.setAtmosfera(0); const f0 = (scene.fog as THREE.FogExp2).density; p.setAtmosfera(1); assert.ok((scene.fog as THREE.FogExp2).density > f0, 'anochece hacia el complejo');
    p.actualizar(0.016, 1, new THREE.Vector3(0, 2, 600));
    assert.ok(p.choca(p.circulos[0]!.x, p.circulos[0]!.z, 0.3) && !p.choca(p.coche.x, p.coche.z, 0.5) && p.choca(0, 700, 1), 'colisiones y muros del trayecto');
    const q = { x: 400, z: 300 }; p.limitarAPie(q); assert.ok(p.via.distancia(q.x, q.z) < 46, 'a pie no se aleja de la carretera');
    const g = new GuiaVia(scene); g.fijar(p.via.m.map((m) => ({ x: m.x, z: m.z })), 4.2, 48); g.actualizar(1, p.via.m[10]!.x, p.via.m[10]!.z, false); assert.ok((g.grupo.children[0] as THREE.InstancedMesh).count > 5, 'chevrones de la línea guía');
    g.ocultar(true); assert.equal(g.grupo.visible, false); g.ocultar(false); assert.equal(g.grupo.visible, true); g.liberar(scene);
    p.liberar(); assert.equal(scene.getObjectByName('prologo'), undefined, 'grupo retirado'); assert.ok(scene.fog instanceof THREE.FogExp2 && (scene.fog as THREE.FogExp2).density === 0.01 && (scene.background as THREE.Color).getHex() === 0x07161b, 'cielo y niebla del complejo restaurados');
  }
  assert.ok(res.baja!.inst < res.media!.inst, 'el perfil Bajo usa menos vegetación'); assert.ok(res.alta!.inst >= res.media!.inst);
});

test('todoterreno: modelo ligero, puerta articulada, dirección y liberación', async () => {
  const { Todoterreno } = await import('../src/vehiculo/Todoterreno');
  const v = new Todoterreno(); const scene = new THREE.Scene(); scene.add(v.grupo); let mallas = 0; v.grupo.traverse((o) => { if ((o as THREE.Mesh).isMesh) mallas++; });
  assert.ok(mallas > 20 && mallas < 80, `mallas: ${mallas}`);
  v.puerta(1); for (let i = 0; i < 60; i++) v.actualizar(1 / 60, 0, 0, 0, false); assert.ok(v.puertaAbierta, 'la puerta se abre'); v.puerta(0); for (let i = 0; i < 90; i++) v.actualizar(1 / 60, 0, 0, 0, false); assert.ok(!v.puertaAbierta, 'y se cierra');
  v.grupo.position.set(10, 0, 20); v.grupo.rotation.y = Math.PI / 2; v.grupo.updateMatrixWorld(true);
  const izq = v.lado(1.8, 0), der = v.lado(-1.8, 0); assert.ok(Math.hypot(izq.x - der.x, izq.z - der.z) > 3.4, 'lados del vehículo');
  const ojo = new THREE.Vector3(); v.ojo.getWorldPosition(ojo); assert.ok(ojo.y > 1.2, 'ojo de la primera persona');
  v.luces(true); v.luces(false); v.liberar(); assert.equal(v.grupo.parent, null);
});
