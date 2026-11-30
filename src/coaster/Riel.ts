import type { Dataset } from './Dataset';
import { pchipEvaluar, pchipPendientes } from './Pchip';

/**
 * Riel generado dinámicamente desde la MISMA serie que la tabla y la gráfica (Doc. 4 §6).
 *  - Eje vertical: nivel registrado con transformación LINEAL y constante (yRef + (nivel − nivelRef)·escala).
 *  - Eje longitudinal: tiempo. Los días están equiespaciados sobre la longitud de arco de la ruta HORIZONTAL.
 *  - La curvatura lateral (ruta) NO introduce cambios matemáticos: solo desplaza en planta.
 *  - Interpolación PCHIP: pasa por los 7 puntos y no crea extremos artificiales.
 * Módulo sin dependencias de Three.js (probable en Node).
 */
export interface OpcionesRiel {
  /** Puntos de control (x,z) de la ruta en planta. */
  ruta: ReadonlyArray<readonly [number, number]>;
  /** Metros de altura del riel por cada metro de nivel. */
  escala: number;
  /** Nivel (m) que se hace corresponder con yRef. */
  nivelRef: number;
  yRef: number;
}

export interface MuestraRiel { x: number; y: number; z: number; t: number; tx: number; ty: number; tz: number }

const SEG = 100; // muestras por intervalo entre registros → los registros caen EXACTAMENTE en una muestra

export class Riel {
  readonly n: number;
  readonly dias: number[];
  readonly niveles: number[];
  private readonly d: number[];
  readonly M: number;
  readonly px: Float64Array; readonly py: Float64Array; readonly pz: Float64Array; readonly pt: Float64Array;
  readonly acum: Float64Array;
  readonly longitud: number;
  /** Distancia (m) a lo largo del riel donde está cada registro original. */
  readonly sOriginal: number[];
  readonly longitudPlanta: number;

  constructor(readonly ds: Dataset, readonly op: OpcionesRiel) {
    this.n = ds.registros.length;
    this.dias = ds.registros.map((_, i) => i);
    this.niveles = ds.registros.map((r) => r.nivel);
    this.d = pchipPendientes(this.dias, this.niveles);
    this.M = SEG * (this.n - 1);

    // Ruta en planta: Catmull-Rom uniforme, remuestreada por longitud de arco.
    const P = op.ruta;
    const dens: Array<[number, number]> = [];
    const K = 40;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)]!, p1 = P[i]!, p2 = P[i + 1]!, p3 = P[Math.min(P.length - 1, i + 2)]!;
      for (let k = 0; k < K; k++) {
        const s = k / K, s2 = s * s, s3 = s2 * s;
        const f = (a: number, b: number, c: number, e: number) => 0.5 * (2 * b + (-a + c) * s + (2 * a - 5 * b + 4 * c - e) * s2 + (-a + 3 * b - 3 * c + e) * s3);
        dens.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    dens.push([P[P.length - 1]![0], P[P.length - 1]![1]]);
    const L: number[] = [0];
    for (let i = 1; i < dens.length; i++) L.push(L[i - 1]! + Math.hypot(dens[i]![0] - dens[i - 1]![0], dens[i]![1] - dens[i - 1]![1]));
    this.longitudPlanta = L[L.length - 1]!;

    const M = this.M;
    this.px = new Float64Array(M + 1); this.py = new Float64Array(M + 1); this.pz = new Float64Array(M + 1); this.pt = new Float64Array(M + 1);
    let j = 0;
    for (let k = 0; k <= M; k++) {
      const u = k / M;
      const target = u * this.longitudPlanta;
      while (j < L.length - 2 && L[j + 1]! < target) j++;
      const seg = L[j + 1]! - L[j]!;
      const f = seg > 0 ? (target - L[j]!) / seg : 0;
      this.px[k] = dens[j]![0] + (dens[j + 1]![0] - dens[j]![0]) * f;
      this.pz[k] = dens[j]![1] + (dens[j + 1]![1] - dens[j]![1]) * f;
      const t = u * (this.n - 1);
      this.pt[k] = t;
      this.py[k] = this.alturaDe(this.nivelEn(t));
    }
    this.acum = new Float64Array(M + 1);
    for (let k = 1; k <= M; k++) {
      this.acum[k] = this.acum[k - 1]! + Math.hypot(this.px[k]! - this.px[k - 1]!, this.py[k]! - this.py[k - 1]!, this.pz[k]! - this.pz[k - 1]!);
    }
    this.longitud = this.acum[M]!;
    this.sOriginal = this.dias.map((i) => this.acum[i * SEG]!);
  }

  /** Transformación lineal nivel → altura (constante para todo el riel). */
  alturaDe(nivel: number): number { return this.op.yRef + (nivel - this.op.nivelRef) * this.op.escala; }
  nivelDe(y: number): number { return this.op.nivelRef + (y - this.op.yRef) / this.op.escala; }
  /** Nivel interpolado (estimación visual) en el parámetro de tiempo t ∈ [0, n−1]. */
  nivelEn(t: number): number { return pchipEvaluar(this.dias, this.niveles, this.d, t); }
  /** Índice de muestra que corresponde al registro i. */
  indiceDe(i: number): number { return i * SEG; }

  private buscar(s: number): number {
    let lo = 0, hi = this.M;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (this.acum[m]! <= s) lo = m; else hi = m; }
    return lo;
  }

  /** Posición, parámetro temporal y tangente a la distancia s (m) a lo largo del riel. */
  en(s: number, o: MuestraRiel = { x: 0, y: 0, z: 0, t: 0, tx: 1, ty: 0, tz: 0 }): MuestraRiel {
    const sc = Math.min(Math.max(s, 0), this.longitud);
    const k = this.buscar(sc);
    const k1 = Math.min(k + 1, this.M);
    const seg = this.acum[k1]! - this.acum[k]!;
    const f = seg > 0 ? (sc - this.acum[k]!) / seg : 0;
    o.x = this.px[k]! + (this.px[k1]! - this.px[k]!) * f;
    o.y = this.py[k]! + (this.py[k1]! - this.py[k]!) * f;
    o.z = this.pz[k]! + (this.pz[k1]! - this.pz[k]!) * f;
    o.t = this.pt[k]! + (this.pt[k1]! - this.pt[k]!) * f;
    const a = Math.max(0, k - 1), b = Math.min(this.M, k1 + 1);
    let tx = this.px[b]! - this.px[a]!, ty = this.py[b]! - this.py[a]!, tz = this.pz[b]! - this.pz[a]!;
    const m = Math.hypot(tx, ty, tz) || 1;
    o.tx = tx / m; o.ty = ty / m; o.tz = tz / m;
    return o;
  }
}
