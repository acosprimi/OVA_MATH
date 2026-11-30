import type { Plano } from './Plano';
import { Colisiones } from './Colisiones';

/**
 * Navegación para la línea guía (sin Three.js, probable en Node).
 * A* sobre una malla de 0,75 m que usa las MISMAS colisiones y alturas de suelo que la persona jugadora, de modo que
 * la ruta mostrada es siempre transitable. Mejoras:
 *  - Las puertas BLOQUEADAS cuentan como muros (solo se cruzan las que `fijarPuertas` declara abiertas o desbloqueadas).
 *  - El suavizado comprueba obstáculos: nunca se acepta un atajo ni una esquina redondeada que atraviese una pared.
 *  - Los cambios de nivel quedan marcados (`lift` en el ascensor; las escaleras se detectan por la pendiente).
 *  - Caché de rutas y tope de expansiones (las rutas más largas del complejo necesitan ≈19 000) para evitar búsquedas costosas.
 */
export interface P3 { x: number; y: number; z: number; lift?: boolean }
const PASO = 0.75, R = 0.34;
interface Nodo { x: number; z: number; y: number; capa: number; g: number; f: number; padre: Nodo | null; lift?: boolean }
const DIRS: ReadonlyArray<readonly [number, number, number]> = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

export class Navegador {
  private col: Colisiones;
  private lift: { x0: number; x1: number; z0: number; z1: number; ya: number; yb: number } | null = null;
  private permitida: (id: string) => boolean = () => true;
  private firma = '*';
  private cache = new Map<string, P3[] | null>();
  /** Expansiones de la última búsqueda (diagnóstico y pruebas). */
  expansiones = 0; busquedas = 0;

  constructor(private plano: Plano, permitida?: (id: string) => boolean) {
    this.col = new Colisiones(plano.cajas, plano.suelos);
    const s = plano.suelos.find((q) => q.dinamico === 'ascensor');
    if (s) { const ys = [s.ya, s.yb, 0, 4.5]; this.lift = { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1, ya: Math.min(...ys), yb: Math.max(...ys) }; }
    this.fijarPuertas(permitida ?? (() => true));
  }
  /** Declara qué puertas se pueden cruzar (abiertas o ya desbloqueadas). Invalida la caché si cambió algo. */
  fijarPuertas(permitida: (id: string) => boolean): void {
    this.permitida = permitida; let f = '';
    for (const p of this.plano.puertas) { const ok = permitida(p.id); f += ok ? '1' : '0'; if (ok) this.col.abiertas.add(p.id); else this.col.abiertas.delete(p.id); }
    if (f !== this.firma) { this.firma = f; this.cache.clear(); }
  }
  puertaPermitida(id: string): boolean { return this.permitida(id); }
  /** Huella de las puertas permitidas (cambia cuando se desbloquea o bloquea una). */
  get huella(): string { return this.firma; }

  private fijarCapa(capa: number): void { this.col.dinamicos.set('ascensor', capa === 0 ? (this.lift?.ya ?? 0) : (this.lift?.yb ?? 4.5)); }
  private suelo(x: number, z: number, y: number, capa: number): number | null { this.fijarCapa(capa); return this.col.suelo(x, z, y, 0.55); }
  private enLift(x: number, z: number): boolean { const l = this.lift; return !!l && x > l.x0 && x < l.x1 && z > l.z0 && z < l.z1; }

  /** ¿El segmento a→b (mismo nivel) está libre de muros y mantiene un suelo transitable? */
  libre(a: P3, b: P3, capa = 0): boolean {
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.25)); this.fijarCapa(capa); let yPrev = a.y;
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u;
      if (this.col.bloquea(x, z, R * 0.9, yPrev)) return false;
      const y = this.col.suelo(x, z, yPrev, 0.55); if (y === null || Math.abs(y - yPrev) > 0.45) return false; yPrev = y;
    }
    return true;
  }

  /** Ruta (puntos separados ≈ 0,75 m) desde `a` hasta `b`; null si no se encuentra o si una puerta bloqueada lo impide. */
  ruta(a: P3, b: P3, maxExp = 40000): P3[] | null {
    const clave = `${Math.round(a.x / PASO)},${Math.round(a.z / PASO)},${Math.round(a.y * 2)}|${Math.round(b.x)},${Math.round(b.z)},${Math.round(b.y * 2)}|${this.firma}`;
    if (this.cache.has(clave)) { const c = this.cache.get(clave)!; return c ? c.map((p) => ({ ...p })) : null; }
    const r = this.buscar(a, b, maxExp);
    if (this.cache.size > 40) this.cache.delete(this.cache.keys().next().value as string);
    this.cache.set(clave, r); return r ? r.map((p) => ({ ...p })) : null;
  }

  private buscar(a: P3, b: P3, maxExp: number): P3[] | null {
    this.busquedas++;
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
        this.expansiones = exp;
        const pts: P3[] = []; for (let n: Nodo | null = c; n; n = n.padre) pts.push(n.lift ? { x: n.x, y: n.y, z: n.z, lift: true } : { x: n.x, y: n.y, z: n.z });
        pts.reverse(); pts.push({ x: b.x, y: c.y, z: b.z }); return pts;
      }
      const gv = mejor.get(k(c.x, c.z, c.y, c.capa)); if (gv !== undefined && gv < c.g - 1e-6) continue;
      // conexión del ascensor: misma posición, otra capa
      if (this.lift && this.enLift(c.x, c.z)) {
        const c2 = 1 - c.capa, y2 = this.suelo(c.x, c.z, c2 === 1 ? this.lift.yb + 0.1 : this.lift.ya + 0.1, c2);
        if (y2 !== null) { const g = c.g + 6, key = k(c.x, c.z, y2, c2); if (g < (mejor.get(key) ?? 1e9)) { mejor.set(key, g); const n: Nodo = { x: c.x, z: c.z, y: y2, capa: c2, g, f: 0, padre: c, lift: true }; n.f = g + h(n) * 1.4; push(n); } }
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
    this.expansiones = exp; return null;
  }

  /** Suaviza comprobando obstáculos con este navegador. */
  suavizar(pts: P3[]): { pts: P3[]; len: number[] } { return suavizar(pts, (p, q) => this.libre(p, q, p.y > 2 ? 1 : 0)); }
}

/** Suaviza y remuestrea una ruta en tramos de longitud constante (devuelve también la longitud acumulada).
 *  Con `libre`, cada esquina redondeada y cada atajo se acepta solo si el segmento resultante no atraviesa obstáculos. */
export function suavizar(pts: P3[], libre?: (a: P3, b: P3) => boolean): { pts: P3[]; len: number[] } {
  // 1) divide en tramos en los puntos de cambio de nivel (el ascensor no se suaviza)
  const tramos: P3[][] = []; let cur: P3[] = [];
  for (const p of pts) { if (p.lift && cur.length) { tramos.push(cur); cur = []; } cur.push(p); }
  if (cur.length) tramos.push(cur);
  const out: P3[] = [];
  for (const t of tramos) {
    let q = t;
    if (libre && q.length > 3) { // atajos de línea de visión (string pulling)
      const r: P3[] = [q[0]!]; let i = 0;
      while (i < q.length - 1) { let j = q.length - 1; while (j > i + 1 && !(Math.abs(q[j]!.y - q[i]!.y) < 0.2 && libre(q[i]!, q[j]!))) j--; r.push(q[j]!); i = j; }
      q = r;
    }
    for (let it = 0; it < 3 && q.length >= 3; it++) {
      const r: P3[] = [q[0]!];
      for (let i = 0; i < q.length - 1; i++) {
        const a = q[i]!, b = q[i + 1]!;
        const p1 = { x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, z: a.z * 0.75 + b.z * 0.25 }, p2 = { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, z: a.z * 0.25 + b.z * 0.75 };
        r.push(p1, p2);
      }
      r.push(q[q.length - 1]!);
      // rechaza el redondeo si algún segmento nuevo cruza un obstáculo
      if (libre && r.some((p, i) => i > 0 && Math.abs(p.y - r[i - 1]!.y) < 0.2 && !libre(r[i - 1]!, p))) break;
      q = r;
    }
    if (tramos.length > 1 && t[0]!.lift && q[0]) q[0] = { ...q[0], lift: true };
    out.push(...q);
  }
  const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1]! + (out[i]!.lift ? 0.01 : Math.hypot(out[i]!.x - out[i - 1]!.x, out[i]!.z - out[i - 1]!.z, out[i]!.y - out[i - 1]!.y)));
  return { pts: out, len };
}
