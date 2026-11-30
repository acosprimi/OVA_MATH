import type { Caja, Suelo } from './Plano';

/** Colisiones cinemáticas sencillas (Doc. 4 §5): cajas alineadas a ejes + regiones de suelo con rampas. */
export class Colisiones {
  readonly abiertas = new Set<string>();
  readonly dinamicos = new Map<string, number>();
  /** Prólogo: al sur del complejo (z ≥ z0) el terreno natural es caminable a nivel 0 aunque no haya losa definida. */
  terreno: { z0: number } | null = null;
  private macizas: Caja[];
  constructor(readonly cajas: readonly Caja[], readonly suelos: readonly Suelo[]) {
    this.macizas = cajas.filter((c) => c.col);
  }

  /** Mayor superficie caminable ≤ yPies + paso en (x,z); null si hay vacío. */
  suelo(x: number, z: number, yPies: number, paso = 0.55): number | null {
    let best: number | null = null;
    for (const s of this.suelos) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      if (s.huecos.some((h) => x > h[0] && x < h[2] && z > h[1] && z < h[3])) continue;
      let y: number;
      if (s.dinamico) y = this.dinamicos.get(s.dinamico) ?? s.ya;
      else if (s.ya === s.yb) y = s.ya;
      else {
        const f = s.eje === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
        y = s.ya + (s.yb - s.ya) * f;
      }
      if (y <= yPies + paso && (best === null || y > best)) best = y;
    }
    if (best === null && this.terreno && z >= this.terreno.z0 && yPies + paso >= 0) return 0;
    return best;
  }

  /** ¿El cilindro (x,z,r) a la altura yPies choca con alguna caja maciza? */
  bloquea(x: number, z: number, r: number, yPies: number, alto = 1.8): boolean {
    for (const c of this.macizas) {
      if (c.puerta && this.abiertas.has(c.puerta)) continue;
      if (x + r <= c.x0 || x - r >= c.x1 || z + r <= c.z0 || z - r >= c.z1) continue;
      if (yPies >= c.y1 - 0.4 || yPies + alto <= c.y0) continue;
      return true;
    }
    return false;
  }

  /** Movimiento con deslizamiento por ejes. */
  mover(p: { x: number; y: number; z: number }, dx: number, dz: number, r = 0.35): void {
    const y = p.y;
    if (!this.bloquea(p.x + dx, p.z, r, y)) p.x += dx;
    if (!this.bloquea(p.x, p.z + dz, r, y)) p.z += dz;
  }

  /** Segmento libre para la cámara (solo estructuras altas, sin vidrio). */
  rayo(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    // devuelve fracción t∈[0,1] del primer impacto (1 = libre)
    let tmin = 1;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    for (const c of this.macizas) {
      if (c.mat === 'vidrio' || c.mat === 'baranda' || c.y1 - c.y0 < 1.4) continue;
      if (c.puerta && this.abiertas.has(c.puerta)) continue;
      let t0 = 0, t1 = 1;
      const sl = (o: number, d: number, lo: number, hi: number): boolean => {
        if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
        let a = (lo - o) / d, b = (hi - o) / d;
        if (a > b) { const t = a; a = b; b = t; }
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
        return t0 <= t1;
      };
      if (sl(ax, dx, c.x0, c.x1) && sl(ay, dy, c.y0, c.y1) && sl(az, dz, c.z0, c.z1) && t0 < tmin) tmin = t0;
    }
    return tmin;
  }
}
