import * as THREE from 'three';
import { Navegador, suavizar, type P3 } from './Navegador';

/**
 * Línea guía hacia el objetivo actual: una hilera de chevrones luminosos pegados al suelo que «fluyen» hacia el destino.
 * Un único InstancedMesh (1 llamada de dibujo, sin sombras, sin luces). La ruta se recalcula solo si cambia el objetivo
 * o la persona jugadora se aleja de ella, nunca en cada cuadro.
 */
const N = 26, SEP = 1.35, ALCANCE = N * SEP;
export class LineaGuia {
  readonly malla: THREE.InstancedMesh;
  private ruta: { pts: P3[]; len: number[] } | null = null;
  private destino: P3 | null = null; private origenRuta: P3 | null = null;
  private activa = true; private tRecalc = 0; private fase = 0;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3(); private readonly e = new THREE.Euler();
  private readonly nav: Navegador;
  restante = 0;

  constructor(nav: Navegador, scene: THREE.Scene) {
    this.nav = nav;
    const sh = new THREE.Shape(); sh.moveTo(0, 0.36); sh.lineTo(0.3, -0.18); sh.lineTo(0.3, -0.34); sh.lineTo(0, 0.02); sh.lineTo(-0.3, -0.34); sh.lineTo(-0.3, -0.18); sh.closePath();
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.malla = new THREE.InstancedMesh(g, mat, N); this.malla.frustumCulled = false; this.malla.renderOrder = 4; this.malla.visible = false; this.malla.count = 0;
    scene.add(this.malla);
  }

  fijarActiva(v: boolean): void { this.activa = v; if (!v) this.malla.visible = false; }
  /** Cambia el objetivo (null = sin guía). */
  fijarDestino(d: P3 | null): void { this.destino = d; this.ruta = null; this.origenRuta = null; this.tRecalc = 0; if (!d) this.malla.visible = false; }

  actualizar(dt: number, t: number, jugador: P3, visible: boolean, reducido: boolean): void {
    const mostrar = visible && this.activa && !!this.destino;
    if (!mostrar) { this.malla.visible = false; return; }
    this.tRecalc -= dt;
    const lejos = this.origenRuta ? Math.hypot(jugador.x - this.origenRuta.x, jugador.z - this.origenRuta.z) > 3.2 || Math.abs(jugador.y - this.origenRuta.y) > 1.5 : true;
    if (this.tRecalc <= 0 && (lejos || !this.ruta)) {
      this.tRecalc = 1.2; this.origenRuta = { ...jugador };
      const r = this.nav.ruta(jugador, this.destino!); this.ruta = r ? suavizar(r) : null;
    }
    const R = this.ruta; if (!R || R.pts.length < 2) { this.malla.visible = false; return; }
    // punto de la ruta más cercano al jugador
    let k = 0, md = 1e9; for (let i = 0; i < R.pts.length; i++) { const d = (R.pts[i]!.x - jugador.x) ** 2 + (R.pts[i]!.z - jugador.z) ** 2 + (R.pts[i]!.y - jugador.y) ** 2 * 4; if (d < md) { md = d; k = i; } }
    const s0 = R.len[k]!, total = R.len[R.len.length - 1]!; this.restante = total - s0;
    if (this.restante < 2.6) { this.malla.visible = false; return; }
    this.fase = reducido ? 0 : (t * 1.1) % 1;
    let n = 0, idx = k;
    for (let j = 0; j < N; j++) {
      const s = s0 + 1.2 + (j + this.fase) * SEP; if (s > total - 1.0) break;
      while (idx < R.pts.length - 2 && R.len[idx + 1]! < s) idx++;
      const a = R.pts[idx]!, b = R.pts[idx + 1]!, seg = Math.max(1e-4, R.len[idx + 1]! - R.len[idx]!), u = Math.min(1, Math.max(0, (s - R.len[idx]!) / seg));
      this.p.set(a.x + (b.x - a.x) * u, Math.max(a.y, b.y) * 0 + a.y + (b.y - a.y) * u + 0.07, a.z + (b.z - a.z) * u);
      const yaw = Math.atan2(b.x - a.x, b.z - a.z); this.e.set(0, yaw + Math.PI, 0); this.q.setFromEuler(this.e);
      const fade = Math.min(1, (s - s0 - 1.0) / 2.5, (ALCANCE - (s - s0)) / 5); const sc = 0.55 + 0.45 * Math.max(0.1, fade);
      this.s.set(sc, 1, sc); this.m.compose(this.p, this.q, this.s); this.malla.setMatrixAt(n++, this.m);
    }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true; this.malla.visible = n > 0;
  }

  liberar(): void { this.malla.removeFromParent(); this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); this.malla.dispose(); }
}
