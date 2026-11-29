#!/usr/bin/env node
// Genera un GLB de PRUEBA (figura provisional de cajas, 2 materiales) y lo escribe como módulo TS en base64,
// para decodificarlo desde memoria (sin fetch ni archivos externos en tiempo de ejecución).
// Uso: node scripts/make-test-glb.mjs   → public/assets/prueba.glb + src/assets/pruebaGlb.ts
import { writeFileSync } from 'node:fs';

const pos = [], nor = [], idx = [], mat = [[], []];
function box(cx, cy, cz, sx, sy, sz, m) {
  const faces = [ // normal, 4 vértices (antihorario visto desde fuera)
    [[1,0,0], [[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]], [[-1,0,0], [[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],
    [[0,1,0], [[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]], [[0,-1,0], [[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]],
    [[0,0,1], [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]], [[0,0,-1], [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],
  ];
  for (const [n, vs] of faces) {
    const b = pos.length / 3;
    for (const v of vs) { pos.push(cx + v[0]*sx/2, cy + v[1]*sy/2, cz + v[2]*sz/2); nor.push(...n); }
    mat[m].push(b, b+1, b+2, b, b+2, b+3);
  }
}
// Figura: piernas, torso, cabeza, visor (ámbar), mochila. Altura ≈ 1.8 m, pies en y=0, mira hacia +Z.
box(-0.14, 0.40, 0, 0.22, 0.80, 0.24, 0); box(0.14, 0.40, 0, 0.22, 0.80, 0.24, 0);
box(0, 1.10, 0, 0.60, 0.62, 0.34, 0);
box(-0.40, 1.10, 0, 0.16, 0.60, 0.20, 0); box(0.40, 1.10, 0, 0.16, 0.60, 0.20, 0);
box(0, 1.60, 0, 0.36, 0.36, 0.36, 0);
box(0, 1.62, 0.19, 0.30, 0.12, 0.04, 1);  // visor
box(0, 1.12, -0.26, 0.36, 0.44, 0.18, 1); // mochila

const idxAll = [...mat[0], ...mat[1]];
const nIdx0 = mat[0].length, nIdx1 = mat[1].length;
const posB = Buffer.from(new Float32Array(pos).buffer);
const norB = Buffer.from(new Float32Array(nor).buffer);
const idxB = Buffer.from(new Uint16Array(idxAll).buffer);
const pad4 = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const bin = Buffer.concat([pad4(posB), pad4(norB), pad4(idxB)]);
const offN = pad4(posB).length, offI = offN + pad4(norB).length;
const mins = [0,1,2].map(a => Math.min(...pos.filter((_, i) => i % 3 === a)));
const maxs = [0,1,2].map(a => Math.max(...pos.filter((_, i) => i % 3 === a)));
const gltf = {
  asset: { version: '2.0', generator: 'sinu-quest make-test-glb (prueba provisional)' },
  scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Protagonista_prueba', mesh: 0 }],
  meshes: [{ name: 'figura', primitives: [
    { attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0, mode: 4 },
    { attributes: { POSITION: 0, NORMAL: 1 }, indices: 3, material: 1, mode: 4 }] }],
  materials: [
    { name: 'traje', pbrMetallicRoughness: { baseColorFactor: [0.09, 0.42, 0.44, 1], metallicFactor: 0, roughnessFactor: 0.8 } },
    { name: 'visor', pbrMetallicRoughness: { baseColorFactor: [0.90, 0.66, 0.29, 1], metallicFactor: 0, roughnessFactor: 0.5 }, emissiveFactor: [0.45, 0.30, 0.08] }],
  accessors: [
    { bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3', min: mins, max: maxs },
    { bufferView: 1, componentType: 5126, count: nor.length / 3, type: 'VEC3' },
    { bufferView: 2, byteOffset: 0, componentType: 5123, count: nIdx0, type: 'SCALAR' },
    { bufferView: 2, byteOffset: nIdx0 * 2, componentType: 5123, count: nIdx1, type: 'SCALAR' }],
  bufferViews: [
    { buffer: 0, byteOffset: 0, byteLength: posB.length, target: 34962 },
    { buffer: 0, byteOffset: offN, byteLength: norB.length, target: 34962 },
    { buffer: 0, byteOffset: offI, byteLength: idxB.length, target: 34963 }],
  buffers: [{ byteLength: bin.length }],
};
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const hdr = Buffer.alloc(12); hdr.write('glTF', 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
const glb = Buffer.concat([hdr, ch(json.length, 0x4e4f534a), json, ch(bin.length, 0x004e4942), bin]);
writeFileSync('public/assets/prueba.glb', glb);
writeFileSync('src/assets/pruebaGlb.ts',
  `// GENERADO por scripts/make-test-glb.mjs — modelo de PRUEBA provisional (no es el protagonista definitivo).\n` +
  `export const PRUEBA_GLB_BASE64 = '${glb.toString('base64')}';\n`);
console.log(`GLB de prueba: ${glb.length} bytes, vértices=${pos.length / 3}`);
