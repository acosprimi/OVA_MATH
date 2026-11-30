import type { Plano } from './Plano';
import { Colisiones } from './Colisiones';

/**
 * Navegación para la línea guía (sin Three.js, probable en Node).
 * A* sobre una malla de 0,75 m que usa las MISMAS colisiones y alturas de suelo que la persona jugadora, de modo que
 * la ruta mostrada es siempre transitable. Las puertas se consideran abiertas (el objetivo ya está desbloqueado) y el
 * ascensor se modela como una conexión entre su altura baja y su altura alta.
 */
export interface P3 { x: number; y: number; z: number }
const PASO = 0.75, R = 0.34;
interface Nodo { x: number; z: number; y: number; capa: number; g: number; f: number; padre: Nodo | null }
const DIRS: ReadonlyArray<readonly [number, number, number]> = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

export class Navegador {
  private col: Colisiones;
  private lift: { x0: number; x1: number; z0: number; z1: number; ya: number; yb: number } | null = null;
  constructor(private plano: Plano) {
    this.col = new Colisiones(plano.cajas, plano.suelos);
    plano.puertas.forEach((p) => this.col.abiertas.add(p.id));
    const s = plano.suelos.find((q) => q.dinamico === 'ascensor');
    if (s) { const ys = [s.ya, s.yb, 0, 4.5]; this.lift = { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, ya: Math.min(...ys), yb: Math.max(...ys) }; }
  }
  private fijarCapa(capa: number): void { this.col.dinamicos.set('ascensor', capa === 0 ? (this.lift?.ya ?? 0) : (this.lift?.yb ?? 4.5)); }
  private suelo(x: number, z: number, y: number, capa: number): number | null { this.fijarCapa(capa); return this.col.suelo(x, z, y, 0.55); }
  private enLift(x: number, z: number): boolean { const l = this.lift; return !!l && x > l.x0 && x < l.x1 && z > l.z0 && z < l.z1; }

  /** Ruta (puntos separados ≈ 0,75 m) desde `a` hasta `b`; null si no se encuentra. */
  ruta(a: P3, b: P3, maxExp = 60000): P3[] | null {
    const k = (x: number, z: number, y: number, c: number) => `${Math.round(x / PASO)}|${Math.round(z / PASO)}|${Math.round(y * 2)}|${c}`;
    const capaIni = this.lift && Math.abs(a.y - this.lift.yb) < 0.6 && a.y > 2 ? 1 : 0;
    const ini: Nodo = { x: a.x, z: a.z, y: a.y, capa: capaIni, g: 0, f: 0, padre: null };
    const h = (n: { x: number; z: number; y: number }) => Math.hypot(n.x - b.x, n.z - b.z) + Math.abs(n.y - b.y) * 0.6;
    ini.f = h(ini) * 1.4;
    const abiertos: Nodo[] = [ini], mejor = new Map<string, number>([[k(ini.x, ini.z, ini.y, ini.capa), 0]]);
    const push = (n: Nodo) => { abiertos.push(n); let i = abiertos.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (abiertos[p]!.f <= abiertos[i]!.f) break; [abiertos[p], abiertos[i]] = [abiertos[i]!, abiertos[p]!]; i = p; } };
    const pop = (): Nodo => { const t = abiertos[0]!, u = abiertos.pop()!; if (abiertos.length) { abiertos[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < abiertos.length && abiertos[l]!.f < abiertos[m]!.f) m = l; if (r < abiertos.length && abiertos[r]!.f < abiertos[m]!.f) m = r; if (m === i) break; [abiertos[m], abiertos[i]] = [abiertos[i]!, abiertos[m]!]; i = m; } } return t; };
    let exp = 0;
    while (abiertos.length && exp++ < maxExp) {
      const c = pop();
      if (Math.hypot(c.x - b.x, c.z - b.z) < 1.3 && Math.abs(c.y - b.y) < 2.4) {
        const pts: P3[] = []; for (let n: Nodo | null = c; n; n = n.padre) pts.push({ x: n.x, y: n.y, z: n.z });
        pts.reverse(); pts.push({ x: b.x, y: c.y, z: b.z }); return pts;
      }
      const gv = mejor.get(k(c.x, c.z, c.y, c.capa)); if (gv !== undefined && gv < c.g - 1e-6) continue;
      // conexión del ascensor: misma posición, otra capa
      if (this.lift && this.enLift(c.x, c.z)) {
        const c2 = 1 - c.capa, y2 = this.suelo(c.x, c.z, c2 === 1 ? this.lift.yb + 0.1 : this.lift.ya + 0.1, c2);
        if (y2 !== null) { const g = c.g + 6, key = k(c.x, c.z, y2, c2); if (g < (mejor.get(key) ?? 1e9)) { mejor.set(key, g); const n = { x: c.x, z: c.z, y: y2, capa: c2, g, f: 0, padre: c }; n.f = g + h(n) * 1.4; push(n); } }
      }
      for (const [dx, dz, w] of DIRS) {
        const x = c.x + dx * PASO, z = c.z + dz * PASO;
        this.fijarCapa(c.capa);
        if (this.col.bloquea(x, z, R, c.y)) continue;
        if (dx !== 0 && dz !== 0 && (this.col.bloquea(c.x + dx * PASO, c.z, R, c.y) || this.col.bloquea(c.x, c.z + dz * PASO, R, c.y))) continue;
        const y = this.col.suelo(x, z, c.y, 0.55); if (y === null || c.y - y > 0.6) continue;
        const g = c.g + w * PASO + Math.abs(y - c.y) * 0.5, key = k(x, z, y, c.capa);
        if (g >= (mejor.get(key) ?? 1e9)) continue;
        mejor.set(key, g); const n: Nodo = { x, z, y, capa: c.capa, g, f: 0, padre: c }; n.f = g + h(n) * 1.4; push(n);
      }
    }
    return null;
  }
}

/** Suaviza y remuestrea una ruta en tramos de longitud constante (devuelve también la longitud acumulada). */
export function suavizar(pts: P3[]): { pts: P3[]; len: number[] } {
  let q = pts;
  for (let it = 0; it < 2; it++) {
    if (q.length < 3) break; const r: P3[] = [q[0]!];
    for (let i = 0; i < q.length - 1; i++) { const a = q[i]!, b = q[i + 1]!; r.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, z: a.z * 0.75 + b.z * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, z: a.z * 0.25 + b.z * 0.75 }); }
    r.push(q[q.length - 1]!); q = r;
  }
  const len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1]! + Math.hypot(q[i]!.x - q[i - 1]!.x, q[i]!.z - q[i - 1]!.z, q[i]!.y - q[i - 1]!.y));
  return { pts: q, len };
}
