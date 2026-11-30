import * as THREE from 'three';

/**
 * Todoterreno estilizado del CES-07 (≈ 40 mallas simples, sin texturas pesadas). Avanza hacia +Z local; el conductor va a la izquierda (+X).
 * La puerta del conductor es articulada, las ruedas delanteras giran con el volante y la carrocería cabecea y se inclina un poco.
 */
export class Todoterreno {
  readonly grupo = new THREE.Group();
  /** Posición del conductor (el protagonista se acopla aquí) y ojo de la vista en primera persona. */
  readonly asiento = new THREE.Object3D(); readonly ojo = new THREE.Object3D();
  private readonly cuerpo = new THREE.Group(); private readonly puertaPivote = new THREE.Group();
  private readonly ruedas: THREE.Group[] = []; private readonly delanteras: THREE.Group[] = [];
  private readonly faros: THREE.Mesh[] = []; private readonly luzRoja: THREE.Mesh[] = [];
  private readonly mats: THREE.Material[] = []; private readonly geos: THREE.BufferGeometry[] = []; private readonly texs: THREE.Texture[] = [];
  private angPuerta = 0; private objPuerta = 0; private ac = 0; private giroRueda = 0; private t = 0;

  constructor() {
    const M = (c: number, o: Partial<THREE.MeshLambertMaterialParameters> = {}) => { const m = new THREE.MeshLambertMaterial({ color: c, ...o }); this.mats.push(m); return m; };
    const carro = M(0x3b7a7c), oscuro = M(0x1b2427), goma = M(0x15191a), techo = M(0xd9dbd1), cromo = M(0x9fa8a6), ambar = M(0xe5a84b, { emissive: 0x6b4a14 });
    const cristal = M(0x1f3a41, { emissive: 0x0a2a30, transparent: true, opacity: 0.78 });
    const farMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9 }), rojoMat = new THREE.MeshBasicMaterial({ color: 0x7a1c16 }); this.mats.push(farMat, rojoMat);
    const caja = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, padre: THREE.Object3D = this.cuerpo) => { const g = new THREE.BoxGeometry(w, h, d); this.geos.push(g); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); padre.add(o); return o; };
    // chasis, capó, paragolpes, estribos
    caja(1.9, 0.5, 4.3, carro, 0, 0.78, 0); caja(1.84, 0.26, 1.25, carro, 0, 1.1, 1.5); caja(1.96, 0.28, 0.3, oscuro, 0, 0.55, 2.2); caja(1.96, 0.28, 0.3, oscuro, 0, 0.55, -2.2);
    caja(0.16, 0.08, 3.0, oscuro, 1.0, 0.5, 0); caja(0.16, 0.08, 3.0, oscuro, -1.0, 0.5, 0);
    // cabina: cristal + montantes + techo
    caja(1.76, 0.62, 2.35, cristal, 0, 1.45, -0.35); for (const x of [-0.9, 0.9]) for (const z of [0.82, -0.2, -1.5]) caja(0.07, 0.66, 0.09, carro, x, 1.45, z);
    caja(1.9, 0.1, 2.5, techo, 0, 1.82, -0.35);
    // baca, barra de luces ámbar y rueda de repuesto
    for (const z of [0.5, -0.4, -1.2]) caja(1.6, 0.05, 0.05, oscuro, 0, 1.93, z); for (const x of [-0.7, 0.7]) caja(0.05, 0.05, 2.0, oscuro, x, 1.93, -0.35);
    caja(1.2, 0.1, 0.12, ambar, 0, 1.92, 0.78);
    const gr = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 14); gr.rotateX(Math.PI / 2); this.geos.push(gr); const rep = new THREE.Mesh(gr, goma); rep.position.set(0, 1.0, -2.42); this.cuerpo.add(rep);
    // faros, calaveras y antena
    for (const x of [-0.65, 0.65]) { this.faros.push(caja(0.4, 0.2, 0.06, farMat, x, 0.98, 2.16) as THREE.Mesh); this.luzRoja.push(caja(0.34, 0.16, 0.06, rojoMat, x, 0.98, -2.2) as THREE.Mesh); }
    caja(0.02, 0.9, 0.02, oscuro, -0.8, 2.3, -1.2);
    // franja y rótulo CES-07
    caja(1.92, 0.07, 4.32, ambar, 0, 0.9, 0).scale.set(1, 1, 1);
    const tx = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d')!; g.fillStyle = '#f0f0e8'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CES-07', 64, 26); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.texs.push(t); return t; })();
    const rm = new THREE.MeshBasicMaterial({ map: tx, transparent: true }); this.mats.push(rm);
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(0.8, 0.3); this.geos.push(g); const p = new THREE.Mesh(g, rm); p.position.set(sx * 0.961, 1.12, -0.2); p.rotation.y = sx * Math.PI / 2; this.cuerpo.add(p); }
    // ruedas (las delanteras con pivote de dirección)
    const gn = new THREE.CylinderGeometry(0.43, 0.43, 0.3, 14); gn.rotateZ(Math.PI / 2); const gh = new THREE.CylinderGeometry(0.2, 0.2, 0.32, 8); gh.rotateZ(Math.PI / 2); this.geos.push(gn, gh);
    for (const [x, z] of [[1, 1.45], [-1, 1.45], [1, -1.45], [-1, -1.45]] as const) {
      const piv = new THREE.Group(); piv.position.set(x * 0.98, 0.43, z); const rod = new THREE.Group(); rod.add(new THREE.Mesh(gn, goma), new THREE.Mesh(gh, cromo)); piv.add(rod); this.grupo.add(piv);
      this.ruedas.push(rod); if (z > 0) this.delanteras.push(piv);
      caja(0.34, 0.08, 1.1, oscuro, x * 0.98, 1.0, z, this.cuerpo); // pasarruedas
    }
    // puerta del conductor (+X), articulada por el borde delantero
    this.puertaPivote.position.set(0.96, 1.05, 0.6); this.cuerpo.add(this.puertaPivote);
    caja(0.07, 0.66, 1.2, carro, 0, 0, -0.62, this.puertaPivote); caja(0.075, 0.42, 0.95, cristal, 0, 0.42, -0.62, this.puertaPivote); caja(0.1, 0.05, 0.2, cromo, 0.02, 0.05, -1.05, this.puertaPivote);
    // sombra blanda
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sg = sc.getContext('2d')!; const rg = sg.createRadialGradient(32, 32, 4, 32, 32, 31); rg.addColorStop(0, 'rgba(0,0,0,.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 64, 64);
    const st = new THREE.CanvasTexture(sc); this.texs.push(st); const sm = new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }); this.mats.push(sm);
    const sgm = new THREE.PlaneGeometry(2.9, 5.4).rotateX(-Math.PI / 2); this.geos.push(sgm); const sombra = new THREE.Mesh(sgm, sm); sombra.position.y = 0.06; this.grupo.add(sombra);
    this.cuerpo.position.y = 0.0; this.grupo.add(this.cuerpo);
    this.asiento.position.set(0.45, 0.55, 0.0); this.ojo.position.set(0.45, 1.52, 0.35); this.cuerpo.add(this.asiento, this.ojo);
    this.luces(false);
  }

  /** Abre (1) o cierra (0) la puerta del conductor. */
  puerta(v: 0 | 1): void { this.objPuerta = v; }
  get puertaAbierta(): boolean { return this.angPuerta > 0.5; }
  luces(on: boolean): void { for (const f of this.faros) (f.material as THREE.MeshBasicMaterial).color.setHex(on ? 0xfff1c9 : 0xb9b39c); for (const r of this.luzRoja) (r.material as THREE.MeshBasicMaterial).color.setHex(on ? 0xd8281c : 0x5a1713); }
  /** Posición mundial a un lado del vehículo (lado > 0 = izquierda/conductor). */
  lado(l: number, dz = 0.2): THREE.Vector3 { return new THREE.Vector3(l, 0, dz).applyMatrix4(this.grupo.matrixWorld); }

  actualizar(dt: number, v: number, volante: number, acel: number, frenando: boolean): void {
    this.t += dt;
    this.angPuerta += (this.objPuerta - this.angPuerta) * (1 - Math.exp(-7 * dt)); this.puertaPivote.rotation.y = -1.05 * this.angPuerta;
    this.giroRueda += (v / 0.43) * dt; for (const r of this.ruedas) r.rotation.x = this.giroRueda;
    for (const p of this.delanteras) p.rotation.y = volante * 0.5;
    this.ac += (acel - this.ac) * (1 - Math.exp(-4 * dt));
    const vib = Math.min(1, Math.abs(v) / 6) * 0.004;
    this.cuerpo.rotation.x = -this.ac * 0.025 + (frenando ? 0.02 : 0); this.cuerpo.rotation.z = -volante * Math.min(1, Math.abs(v) / 10) * 0.04 * Math.sign(v || 1);
    this.cuerpo.position.y = Math.sin(this.t * 31) * vib;
  }
  liberar(): void { this.grupo.parent?.remove(this.grupo); for (const g of this.geos) g.dispose(); for (const m of this.mats) m.dispose(); for (const t of this.texs) t.dispose(); }
}
