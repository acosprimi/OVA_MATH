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

/**
 * FUENTE ÚNICA DE VERDAD del escenario exterior (carretera, corredor, entrada vehicular y estacionamiento).
 * Prologo (dibujo y colisiones), Juego (objetivos y estacionamiento) y las pruebas leen solo estas constantes.
 */
export const CALZADA = 8.4;       // anchura del asfalto (m)
export const BERMA = 15;          // anchura de asfalto + berma practicable (m)
export const HOLGURA = 1.4;       // margen libre más allá de la berma antes de cualquier obstáculo decorativo (m)
export const LIM_VEH = 25;        // distancia lateral máxima (m) a la que llega el vehículo: línea de la cerca de potrero
/** Entrada vehicular en la reja perimetral del CES-07 (siempre abierta: el portón principal es otro elemento, en z = 24). */
export const ACCESO = { z: 56, semi: 6 } as const;
/** Explanada pavimentada tras la entrada vehicular y límites de conducción dentro del recinto. */
export const EXPLANADA = { x0: -14, x1: 24, z0: 33, z1: 57 } as const;
export const DOMINIO_VEH = { xMax: 41.6, zMin: 29.5, zFuera: 60 } as const;
/** Plaza de estacionamiento: dibujo y tolerancias coinciden (la plaza es más amplia que el vehículo). El vehículo puede entrar de frente o de espaldas. */
export const PLAZA = { x: 5.4, z: 43, ancho: 4.8, largo: 8.8, tolX: 1.5, tolZ: 2.6, tolYaw: 0.6, vMax: 1.5 } as const;
/** Trayectoria de aproximación desde la entrada vehicular hasta el centro de la plaza (curva suave; la línea guía y las pruebas la usan). */
export const RUTA_PLAZA: Array<{ x: number; z: number }> = [{ x: 0.4, z: 58 }, { x: 1.4, z: 53 }, { x: 3.4, z: 48.5 }, { x: PLAZA.x, z: 44.5 }, { x: PLAZA.x, z: PLAZA.z }];
export function estacionado(x: number, z: number, yaw: number, v: number): boolean {
  const dy = Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))); // 0 = mira a +Z, π = mira a −Z; ambos sentidos valen
  const alin = Math.min(Math.abs(dy - Math.PI), dy);
  return Math.abs(x - PLAZA.x) <= PLAZA.tolX && Math.abs(z - PLAZA.z) <= PLAZA.tolZ && alin <= PLAZA.tolYaw && Math.abs(v) <= PLAZA.vMax;
}
export function enPlaza(x: number, z: number): boolean { return Math.abs(x - PLAZA.x) <= PLAZA.ancho / 2 + 0.8 && Math.abs(z - PLAZA.z) <= PLAZA.largo / 2 + 0.8; }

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
  /** Distancia euclídea exacta (a los segmentos de la polilínea) del punto al eje. */
  dist(x: number, z: number): number {
    const c = this.masCercano(x, z); let best = c.d;
    for (let k = Math.max(0, c.i - 1); k <= Math.min(this.m.length - 2, c.i); k++) {
      const a = this.m[k]!, b = this.m[k + 1]!, vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / l2));
      best = Math.min(best, Math.hypot(x - (a.x + vx * t), z - (a.z + vz * t)));
    }
    return best;
  }
  /** Posición a un lado del eje (positivo = izquierda) a la distancia s. */
  lado(s: number, lat: number): { x: number; z: number; yaw: number } { const q = this.en(s); return { x: q.x + q.tz * lat, z: q.z - q.tx * lat, yaw: Math.atan2(q.tx, q.tz) }; }
}
