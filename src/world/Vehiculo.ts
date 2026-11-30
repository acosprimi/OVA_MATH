import * as THREE from 'three';
import { pantallaTex } from '../engine/Texturas';

/**
 * Vehículo todoterreno del prólogo (Doc. 5: «camioneta científica»): malla estilizada por primitivas
 * fusionadas por grupos, ruedas con giro de dirección y rodadura reales, faros con haz opcional y
 * matrícula «SINÚ-07». Controlador cinemático sencillo (sin físicas pesadas) vive en Juego.ts.
 * Frente del vehículo = +Z local (misma convención que el resto del mundo).
 */
export class Vehiculo {
  readonly grupo = new THREE.Group();
  /** Estado cinemático (lo integra el controlador de Juego). */
  x = 0; z = 0; yaw = 0; vel = 0; steer = 0; pitch = 0; roll = 0;
  private ruedas: THREE.Mesh[] = [];
  private direccion: THREE.Group[] = [];
  private focos: THREE.SpotLight[] = [];
  private chasis: THREE.Group;
  readonly radio = 1.15; // radio de colisión aproximado

  constructor() {
    this.chasis = new THREE.Group(); this.grupo.add(this.chasis);
    const carro = new THREE.MeshStandardMaterial({ color: 0x1d6a70, roughness: 0.42, metalness: 0.35 });
    const oscuro = new THREE.MeshStandardMaterial({ color: 0x1b2a2e, roughness: 0.7, metalness: 0.2 });
    const vidrio = new THREE.MeshStandardMaterial({ color: 0x0e262c, roughness: 0.15, metalness: 0.6 });
    const goma = new THREE.MeshStandardMaterial({ color: 0x14181a, roughness: 0.95 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x8fa3a1, roughness: 0.35, metalness: 0.8 });
    const ambar = new THREE.MeshStandardMaterial({ color: 0xe5a84b, roughness: 0.4, metalness: 0.3, emissive: 0x3a2204 });
    const caja = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = this.chasis): THREE.Mesh => {
      const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); mm.position.set(x, y, z); p.add(mm); return mm;
    };
    // bastidor y carrocería
    caja(1.72, 0.5, 4.1, carro, 0, 0.68, 0);
    caja(1.62, 0.62, 2.15, carro, 0, 1.2, -0.55); // cabina
    caja(1.66, 0.36, 1.05, carro, 0, 1.14, 0.95); // capó alto
    caja(1.56, 0.5, 1.98, vidrio, 0, 1.5, -0.52); // cristales
    caja(1.44, 0.3, 0.06, vidrio, 0, 1.42, 0.52); // parabrisas
    // parachoques, estribos y defensa trasera con rueda de repuesto
    caja(1.8, 0.22, 0.3, oscuro, 0, 0.44, 2.12); caja(1.8, 0.22, 0.3, oscuro, 0, 0.44, -2.12);
    caja(0.16, 0.1, 2.6, oscuro, 0.92, 0.3, 0); caja(0.16, 0.1, 2.6, oscuro, -0.92, 0.3, 0);
    const repuesto = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10), goma);
    repuesto.rotation.x = Math.PI / 2; repuesto.position.set(0, 1.05, -2.16); this.chasis.add(repuesto);
    // parrilla y faros
    caja(1.2, 0.24, 0.06, oscuro, 0, 0.78, 2.17);
    for (const sx of [1, -1]) {
      caja(0.34, 0.14, 0.06, ambar, sx * 0.62, 0.78, 2.18);
      const foco = new THREE.SpotLight(0xffe9c0, 0, 26, 0.5, 0.55, 1.2);
      foco.position.set(sx * 0.62, 0.8, 2.2); foco.target.position.set(sx * 0.7, 0.1, 12);
      this.chasis.add(foco); this.chasis.add(foco.target); this.focos.push(foco);
      const piloto = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.05), new THREE.MeshStandardMaterial({ color: 0xd04a3c, emissive: 0x5a1109 }));
      piloto.position.set(sx * 0.62, 0.8, -2.17); this.chasis.add(piloto);
      // retrovisor y antena
      caja(0.08, 0.1, 0.16, oscuro, sx * 0.92, 1.42, 0.42);
    }
    const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.9, 5), metal);
    antena.position.set(-0.7, 1.95, -1.2); this.chasis.add(antena);
    // parrilla portaequipajes científica (caja de instrumental ámbar)
    caja(1.4, 0.06, 1.5, metal, 0, 1.56, -0.5);
    caja(0.62, 0.24, 0.9, ambar, 0, 1.7, -0.5);
    // matrícula
    const placa = pantallaTex(128, 48, (c, w, h) => { c.fillStyle = '#e8e6d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2a2e'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.fillText('SINÚ-07', w / 2, 32); });
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshBasicMaterial({ map: placa.tex, toneMapped: false }));
    mp.position.set(0, 0.5, 2.28); this.chasis.add(mp);
    // ruedas: geometría con el eje horadado en X (girar = rotation.x), delanteras en pivote (dirección)
    const geoR = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 12); geoR.rotateZ(Math.PI / 2);
    const geoHub = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 8); geoHub.rotateZ(Math.PI / 2);
    for (const [wx, wz, del] of [[0.86, 1.32, true], [-0.86, 1.32, true], [0.86, -1.32, false], [-0.86, -1.32, false]] as const) {
      const pivote = new THREE.Group(); pivote.position.set(wx, 0.4, wz); this.chasis.add(pivote);
      const rueda = new THREE.Mesh(geoR, goma); rueda.add(new THREE.Mesh(geoHub, metal));
      pivote.add(rueda); this.ruedas.push(rueda);
      if (del) this.direccion.push(pivote);
    }
    this.grupo.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = false; });
  }

  /** Enciende/apaga los faros (según calidad gráfica: solo media/alta). */
  setFocos(on: boolean): void { for (const f of this.focos) f.intensity = on ? 14 : 0; }

  colocar(x: number, z: number, yaw: number): void { this.x = x; this.z = z; this.yaw = yaw; this.vel = 0; this.sincronizar(); }

  sincronizar(): void {
    this.grupo.position.set(this.x, 0, this.z);
    this.grupo.rotation.y = this.yaw;
    this.chasis.rotation.x = this.pitch; this.chasis.rotation.z = this.roll;
    for (const p of this.direccion) p.rotation.y = this.steer * 0.42;
    const spin = (this.vel * 2.5) / 0.4;
    for (const r of this.ruedas) r.rotation.x += spin * 0.016;
  }

  /** Punto local → mundo (para colocar a la protagonista entrando/saliendo). */
  puntoLocal(lx: number, lz: number): { x: number; z: number } {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    return { x: this.x + lx * c + lz * s, z: this.z - lx * s + lz * c };
  }

  get asiento(): { x: number; z: number } { return this.puntoLocal(-0.44, 0.3); }
}
