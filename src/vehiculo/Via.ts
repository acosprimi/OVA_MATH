/**
 * Eje de la carretera del prólogo (puro, sin Three.js). Spline Catmull-Rom muestreada cada ~3 m.
 * La vía llega por el sur (z grande) hasta el portón del CES-07 (z = 56) y continúa recta por la explanada hasta el aparcamiento.
 */
export interface MuestraVia { x: number; z: number; s: number; tx: number; tz: number }
export interface Cercano extends MuestraVia { i: number; /** Distancia con signo: positiva a la izquierda del sentido de marcha. */ lat: number; d: number }

export const PUNTOS_VIA: Array<[number, number]> = [
  [58, 700], [58, 650], [52, 600], [30, 556], [-12, 520], [-50, 482], [-66, 430], [-52, 378], [-14, 336], [28, 300], [52, 254], [44, 206],
  [14, 170], [-14, 140], [-22, 108], [-10, 82], [0, 66], [0, 56], [0, 46],
];

export class Via {
  readonly m: MuestraVia[] = [];
  readonly largo: number;
  constructor(pts: Array<[number, number]> = PUNTOS_VIA, paso = 3) {
    const P = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]!;
    const crudo: Array<[number, number]> = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / paso));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        crudo.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    crudo.push(pts[pts.length - 1]!);
    let s = 0;
    for (let i = 0; i < crudo.length; i++) {
      if (i > 0) s += Math.hypot(crudo[i]![0] - crudo[i - 1]![0], crudo[i]![1] - crudo[i - 1]![1]);
      const a = crudo[Math.max(0, i - 1)]!, b = crudo[Math.min(crudo.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      this.m.push({ x: crudo[i]![0], z: crudo[i]![1], s, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l });
    }
    this.largo = s;
  }
  /** Muestra interpolada a la distancia s a lo largo de la vía. */
  en(s: number): MuestraVia {
    s = Math.max(0, Math.min(this.largo, s));
    let lo = 0, hi = this.m.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (this.m[mid]!.s <= s) lo = mid; else hi = mid; }
    const a = this.m[lo]!, b = this.m[hi]!, f = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
    const tx = a.tx + (b.tx - a.tx) * f, tz = a.tz + (b.tz - a.tz) * f, l = Math.hypot(tx, tz) || 1;
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, s, tx: tx / l, tz: tz / l };
  }
  /** Punto del eje más cercano a (x, z). */
  masCercano(x: number, z: number): Cercano {
    let bi = 0, bd = Infinity;
    for (let i = 0; i < this.m.length; i++) { const q = this.m[i]!, d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; bi = i; } }
    const q = this.m[bi]!, lat = (x - q.x) * q.tz - (z - q.z) * q.tx;
    return { ...q, i: bi, lat, d: Math.sqrt(bd) };
  }
  distancia(x: number, z: number): number { return Math.abs(this.masCercano(x, z).lat); }
  /** Posición a un lado del eje (positivo = izquierda) a la distancia s. */
  lado(s: number, lat: number): { x: number; z: number; yaw: number } { const q = this.en(s); return { x: q.x + q.tz * lat, z: q.z - q.tx * lat, yaw: Math.atan2(q.tx, q.tz) }; }
}
