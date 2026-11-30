import * as THREE from 'three';
import { pantallaTex } from '../engine/Texturas';
import { formatear } from '../pedagogy/MathEngine';
import type { Riel } from './Riel';
import type { Soporte } from '../world/Plano';

/**
 * Geometría del riel generada DINÁMICAMENTE desde el objeto Riel (que a su vez sale de la serie única).
 * Distingue visualmente registros ORIGINALES (aros y tramos ámbar) de tramos INTERPOLADOS (turquesa).
 */
export class RielMesh {
  readonly grupo = new THREE.Group();

  constructor(riel: Riel, soportes: readonly Soporte[]) {
    const paso = 4; // una muestra cada 4 (0,25–0,4 m)
    const ks: number[] = []; for (let k = 0; k <= riel.M; k += paso) ks.push(k); if (ks[ks.length - 1] !== riel.M) ks.push(riel.M);
    const orig = riel.dias.map((i) => riel.indiceDe(i));
    const esOriginal = (k: number) => orig.some((o) => Math.abs(k - o) * (riel.longitud / riel.M) < 1.1);
    const up = new THREE.Vector3(0, 1, 0), tan = new THREE.Vector3(), lat = new THREE.Vector3();
    const frame = (k: number) => {
      const a = riel.acum[Math.max(0, k - 2)]!, b = riel.acum[Math.min(riel.M, k + 2)]!;
      const m = riel.en((a + b) / 2);
      tan.set(m.tx, m.ty, m.tz); lat.crossVectors(up, tan).normalize();
      return { m: riel.en(riel.acum[k]!), lat: lat.clone(), tan: tan.clone() };
    };
    // carriles
    const col = (k: number) => (esOriginal(k) ? new THREE.Color(0xe5a84b) : new THREE.Color(0x35c7cc));
    for (const side of [1, -1]) {
      const sides = 6, R = 0.07, pos: number[] = [], cols: number[] = [], idx: number[] = [];
      ks.forEach((k, i) => {
        const f = frame(k), c = col(k);
        const cx = f.m.x + f.lat.x * 0.45 * side, cy = f.m.y - 0.02, cz = f.m.z + f.lat.z * 0.45 * side;
        const nrm = new THREE.Vector3().crossVectors(f.tan, f.lat).normalize();
        for (let s = 0; s < sides; s++) {
          const a = (s / sides) * Math.PI * 2, ox = Math.cos(a) * R, oy = Math.sin(a) * R;
          pos.push(cx + f.lat.x * ox + nrm.x * oy, cy + f.lat.y * ox + nrm.y * oy, cz + f.lat.z * ox + nrm.z * oy); cols.push(c.r, c.g, c.b);
        }
        if (i > 0) for (let s = 0; s < sides; s++) { const s1 = (s + 1) % sides, a = (i - 1) * sides, b = i * sides; idx.push(a + s, b + s, a + s1, a + s1, b + s, b + s1); }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.grupo.add(m);
    }
    // superficie de rodamiento (cinta oscura entre carriles)
    {
      const pos: number[] = [], idx: number[] = [];
      ks.forEach((k, i) => { const f = frame(k); for (const s of [1, -1]) pos.push(f.m.x + f.lat.x * 0.42 * s, f.m.y - 0.1, f.m.z + f.lat.z * 0.42 * s); if (i > 0) { const a = (i - 1) * 2, b = i * 2; idx.push(a, b, a + 1, a + 1, b, b + 1); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      this.grupo.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x1e292e, side: THREE.DoubleSide })));
    }
    // travesaños instanciados
    const nT = Math.floor(riel.longitud / 1.1);
    const tr = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.05, 0.1), new THREE.MeshLambertMaterial({ color: 0x8c9a9a }), nT);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < nT; i++) {
      const s = (i + 0.5) * 1.1, m = riel.en(s);
      const t = new THREE.Vector3(m.tx, m.ty, m.tz); const l = new THREE.Vector3().crossVectors(up, t).normalize(); const u = new THREE.Vector3().crossVectors(t, l);
      m4.makeBasis(l, u, t); q.setFromRotationMatrix(m4);
      m4.compose(new THREE.Vector3(m.x, m.y - 0.1, m.z), q, sc); tr.setMatrixAt(i, m4);
    }
    this.grupo.add(tr);
    // soportes: travesaño superior sobre cada columna
    const arm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.12, 0.2), new THREE.MeshLambertMaterial({ color: 0xcad4d1 }), Math.max(1, soportes.length));
    soportes.forEach((s, i) => {
      let best = 0, bd = 1e9; for (let k = 0; k <= riel.M; k += 4) { const d = (riel.px[k]! - s.x) ** 2 + (riel.pz[k]! - s.z) ** 2; if (d < bd) { bd = d; best = k; } }
      const f = frame(best); m4.makeBasis(f.lat, up, f.tan); q.setFromRotationMatrix(m4); m4.compose(new THREE.Vector3(s.x, s.y1 - 0.02, s.z), q, sc); arm.setMatrixAt(i, m4);
    });
    this.grupo.add(arm);
    // aros y etiquetas de los 7 registros originales
    const aroGeo = new THREE.TorusGeometry(0.95, 0.045, 8, 28), aroMat = new THREE.MeshBasicMaterial({ color: 0xe5a84b });
    riel.ds.registros.forEach((r, i) => {
      const f = frame(riel.indiceDe(i));
      const aro = new THREE.Mesh(aroGeo, aroMat);
      aro.position.set(f.m.x, f.m.y + 0.55, f.m.z);
      aro.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), f.tan, up));
      this.grupo.add(aro);
      const tex = pantallaTex(256, 96, (c, w, h) => { c.fillStyle = 'rgba(7,26,31,.88)'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e5a84b'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#f0f0e8'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText(r.dia.slice(0, 3).toUpperCase() + ' · ' + formatear(r.nivel) + ' m', w / 2, 40); c.fillStyle = '#e5a84b'; c.font = '20px sans-serif'; c.fillText('REGISTRO ORIGINAL', w / 2, 72); });
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.tex, transparent: true, depthWrite: false }));
      sp.position.set(f.m.x, f.m.y + 2.15, f.m.z); sp.scale.set(2.2, 0.82, 1); this.grupo.add(sp);
    });
    // topes en los extremos
    for (const s of [0, riel.longitud]) { const m = riel.en(s); const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.18), new THREE.MeshLambertMaterial({ color: 0xe5a84b })); b.position.set(m.x, m.y + 0.1, m.z); b.rotation.y = Math.atan2(m.tx, m.tz); b.translateZ(s === 0 ? -1.25 : 1.1); this.grupo.add(b); }
  }
}
