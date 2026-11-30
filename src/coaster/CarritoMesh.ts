import * as THREE from 'three';
import { pantallaTex } from '../engine/Texturas';

/** Carrito experimental individual del CES-07 (Doc. 5 §6): carcasa industrial, asiento, barra de seguridad, panel y ruedas al riel. */
export class CarritoMesh {
  readonly grupo = new THREE.Group();
  readonly asiento = new THREE.Object3D(); // origen para el/la protagonista sentada
  readonly ojo = new THREE.Object3D(); // cámara de primera persona
  private ruedas: THREE.Mesh[] = [];
  private luces: THREE.MeshBasicMaterial[] = [];
  private t = 0;

  constructor() {
    const mt = (c: number, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
    const carcasa = mt(0x1f7a82), grafito = mt(0x2a3338), metal = mt(0xb9c6c1), ambar = mt(0xe5a84b), cuero = mt(0x20282c);
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rx = 0) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.x = rx; this.grupo.add(b); return b;
    };
    box(1.0, 0.1, 2.1, grafito, 0, 0.3, 0);
    box(0.92, 0.22, 1.9, carcasa, 0, 0.45, -0.05);
    box(0.96, 0.18, 0.7, carcasa, 0, 0.5, 0.85, -0.25); // morro inclinado
    for (const sx of [1, -1]) { box(0.07, 0.34, 1.5, carcasa, sx * 0.5, 0.66, -0.1); box(0.075, 0.05, 1.52, ambar, sx * 0.5, 0.52, -0.1); }
    box(0.9, 0.5, 0.08, carcasa, 0, 0.78, -0.95); // respaldo trasero / caja de batería
    box(0.5, 0.1, 0.5, cuero, 0, 0.62, -0.1); // cojín
    box(0.5, 0.58, 0.09, cuero, 0, 0.95, -0.42, -0.15); // respaldo
    // barra de seguridad en U
    box(0.05, 0.4, 0.05, metal, 0.36, 0.86, 0.22); box(0.05, 0.4, 0.05, metal, -0.36, 0.86, 0.22); box(0.77, 0.05, 0.05, metal, 0, 1.06, 0.22);
    // panel de control con pantalla
    box(0.62, 0.14, 0.22, grafito, 0, 0.78, 0.62, -0.5);
    const pan = pantallaTex(128, 64, (c, w, h) => { c.fillStyle = '#071a1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#2ab7bd'; c.font = '14px monospace'; c.fillText('CES-07 · CARRO', 8, 22); c.fillStyle = '#e5a84b'; c.fillText('RIEL OK', 8, 46); });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.1), new THREE.MeshBasicMaterial({ map: pan.tex }));
    sc.position.set(0, 0.8, 0.66); sc.rotation.x = -0.5 - Math.PI / 2 + Math.PI / 2; sc.rotation.x = -0.5; sc.position.z = 0.664; sc.position.y = 0.835; this.grupo.add(sc);
    // ruedas (sobre los dos rieles) y ruedas guía
    const rg = new THREE.CylinderGeometry(0.19, 0.19, 0.1, 14); rg.rotateZ(Math.PI / 2);
    for (const sx of [1, -1]) for (const z of [-0.75, 0.75]) {
      const r = new THREE.Mesh(rg, grafito); r.position.set(sx * 0.45, 0.2, z); this.grupo.add(r); this.ruedas.push(r);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8), metal); h.rotation.z = Math.PI / 2; h.position.copy(r.position); this.grupo.add(h);
    }
    // luces
    const faro = new THREE.MeshBasicMaterial({ color: 0xbff4f6 }), alerta = new THREE.MeshBasicMaterial({ color: 0xe5a84b }), estado = new THREE.MeshBasicMaterial({ color: 0x2ab7bd });
    this.luces.push(alerta, estado);
    for (const sx of [1, -1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), faro); f.position.set(sx * 0.3, 0.55, 1.2); this.grupo.add(f); const a = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), alerta); a.position.set(sx * 0.4, 0.95, -1.0); this.grupo.add(a); }
    const luzEstado = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.02), estado); luzEstado.position.set(0, 0.585, 1.015); this.grupo.add(luzEstado);
    this.asiento.position.set(0, 0.64, -0.14); this.grupo.add(this.asiento);
    this.ojo.position.set(0, 1.52, 0.06); this.grupo.add(this.ojo);
  }

  /** Avance visual: giro de ruedas e indicadores. */
  actualizar(dt: number, v: number, activo: boolean): void {
    this.t += dt;
    for (const r of this.ruedas) r.rotation.x += (v * dt) / 0.19;
    this.luces[0]!.color.setRGB(0.9, 0.66, 0.3).multiplyScalar(activo ? 0.6 + 0.4 * Math.sin(this.t * 6) : 0.4);
  }
}
