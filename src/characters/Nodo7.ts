import * as THREE from 'three';
import { pantallaTex } from '../engine/Texturas';

/**
 * NODO-7: unidad compacta de mantenimiento (carcasa blanca y grafito, lente turquesa, indicadores ámbar,
 * propulsores discretos). Permanece QUIETA salvo que cumpla una función; no habla ni interrumpe (Doc. 1 §2.2).
 */
export type EstadoNodo = 'apagado' | 'espera' | 'activacion' | 'desplazamiento' | 'escaneo' | 'proyeccion';

export class Nodo7 {
  readonly grupo = new THREE.Group();
  estado: EstadoNodo = 'espera';
  private cuerpo = new THREE.Group();
  private lente: THREE.Mesh;
  private haz: THREE.Mesh;
  private holo: THREE.Mesh;
  private propulsores: THREE.Mesh[] = [];
  private indic: THREE.MeshBasicMaterial[] = [];
  private t = 0;
  private tEstado = 0;
  private yaw = 0;
  private holoTex: ReturnType<typeof pantallaTex>;
  private pos = new THREE.Vector3();
  private vel = new THREE.Vector3();
  anclaje = new THREE.Vector3();

  constructor() {
    const blanco = new THREE.MeshLambertMaterial({ color: 0xe8efe8 }), grafito = new THREE.MeshLambertMaterial({ color: 0x2a3338 });
    const turq = new THREE.MeshBasicMaterial({ color: 0x2ab7bd });
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); this.cuerpo.add(o); return o; };
    const casco = mk(new THREE.SphereGeometry(0.25, 20, 14), blanco); casco.scale.set(1, 0.82, 1.05);
    mk(new THREE.TorusGeometry(0.25, 0.028, 8, 28), grafito).rotation.x = Math.PI / 2;
    const bajo = mk(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), grafito, 0, -0.03, 0); bajo.scale.set(1, 0.7, 1);
    const marco = mk(new THREE.CylinderGeometry(0.105, 0.105, 0.05, 20), grafito, 0, 0.02, 0.235); marco.rotation.x = Math.PI / 2;
    this.lente = mk(new THREE.SphereGeometry(0.075, 14, 10), turq, 0, 0.02, 0.262); this.lente.scale.z = 0.6;
    for (const sx of [1, -1]) {
      const a = new THREE.MeshBasicMaterial({ color: 0xe5a84b }); this.indic.push(a);
      mk(new THREE.SphereGeometry(0.02, 8, 6), a, sx * 0.17, 0.12, 0.17);
      const p = mk(new THREE.CylinderGeometry(0.05, 0.065, 0.12, 10), grafito, sx * 0.17, 0.06, -0.2);
      p.rotation.x = Math.PI / 2;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0x2ab7bd, transparent: true, opacity: 0.55 }));
      f.rotation.x = -Math.PI / 2; f.position.set(sx * 0.17, 0.06, -0.34); this.cuerpo.add(f); this.propulsores.push(f);
    }
    mk(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), grafito, 0, 0.3, -0.05);
    mk(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe5a84b }), 0, 0.42, -0.05);
    this.haz = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.4, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x2ab7bd, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    this.haz.rotation.x = Math.PI / 2; this.haz.position.set(0, 0.02, 1.4); this.haz.visible = false; this.cuerpo.add(this.haz);
    this.holoTex = pantallaTex(256, 128, (c, w, h) => { c.fillStyle = 'rgba(7,26,31,.8)'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2ab7bd'; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#2ab7bd'; c.font = '18px monospace'; c.fillText('NODO-7 · en espera', 12, 40); });
    this.holo = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: this.holoTex.tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    this.holo.position.set(0, 0.6, 0.35); this.holo.visible = false; this.cuerpo.add(this.holo);
    this.grupo.add(this.cuerpo);
  }

  colocar(x: number, y: number, z: number): void { this.pos.set(x, y, z); this.anclaje.set(x, y, z); this.grupo.position.copy(this.pos); }
  setEstado(e: EstadoNodo): void { this.estado = e; this.tEstado = 0; this.haz.visible = e === 'escaneo'; this.holo.visible = e === 'proyeccion'; this.grupo.visible = e !== 'apagado'; }
  proyectar(texto: string): void {
    this.holoTex.redibujar((c, w, h) => { c.fillStyle = 'rgba(7,26,31,.85)'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2ab7bd'; c.lineWidth = 2; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#e5a84b'; c.font = 'bold 16px monospace'; c.fillText('NODO-7', 12, 26); c.fillStyle = '#f0f0e8'; c.font = '15px monospace'; texto.split('\n').forEach((l, i) => c.fillText(l, 12, 54 + i * 22)); });
    this.setEstado('proyeccion');
  }

  /** `objetivo`: punto hacia el que flota si debe seguir; `mirar`: punto que observa. */
  actualizar(dt: number, objetivo: THREE.Vector3 | null, mirar: THREE.Vector3 | null): void {
    this.t += dt; this.tEstado += dt;
    if (this.estado === 'apagado') return;
    const meta = objetivo ?? this.anclaje;
    const d = meta.clone().sub(this.pos); const dist = d.length();
    if (dist > 0.35 && (objetivo || this.estado === 'desplazamiento')) {
      this.vel.lerp(d.normalize().multiplyScalar(Math.min(3.2, dist * 1.5)), Math.min(1, dt * 3));
    } else this.vel.multiplyScalar(Math.max(0, 1 - dt * 5));
    this.pos.addScaledVector(this.vel, dt);
    const flota = Math.sin(this.t * 1.8) * (this.estado === 'espera' ? 0.025 : 0.04);
    this.grupo.position.set(this.pos.x, this.pos.y + flota, this.pos.z);
    if (mirar) { const a = Math.atan2(mirar.x - this.pos.x, mirar.z - this.pos.z); let da = a - this.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); this.yaw += da * Math.min(1, dt * 3.5); }
    this.cuerpo.rotation.set(this.vel.z * 0.08, this.yaw, -this.vel.x * 0.08, 'YXZ');
    const act = this.estado === 'activacion' ? Math.min(1, this.tEstado / 1.2) : 1;
    (this.lente.material as THREE.MeshBasicMaterial).color.setRGB(0.15 + 0.1 * act, 0.72 * (0.4 + 0.6 * act), 0.74 * (0.4 + 0.6 * act));
    this.lente.scale.setScalar(this.estado === 'escaneo' ? 1 + 0.15 * Math.sin(this.t * 12) : 1);
    this.propulsores.forEach((p) => { p.scale.y = 0.6 + 0.4 * Math.abs(Math.sin(this.t * 25)) + this.vel.length() * 0.2; });
    this.indic.forEach((m, i) => m.color.setRGB(0.9, 0.66, 0.3).multiplyScalar(this.estado === 'espera' ? 0.5 : 0.55 + 0.45 * Math.sin(this.t * 5 + i * 2)));
    if (this.estado === 'escaneo') { this.haz.rotation.z = Math.sin(this.t * 2.2) * 0.5; if (this.tEstado > 3) this.setEstado('espera'); }
    if (this.estado === 'activacion' && this.tEstado > 1.6) this.setEstado('espera');
  }
}
