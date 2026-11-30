import { crearRiel } from '../coaster/Circuito';

/**
 * Plano maestro del CES-07 (Doc. 6) como DATOS PUROS (sin Three.js): cajas, losas, suelos, zonas e interactivos.
 * El mismo plano alimenta el render (Mundo.ts), las colisiones y las pruebas de navegación.
 * x = este, z = sur (norte = −z), y = altura. Niveles: −4 (técnico), 0 (principal), +4,5 (galería/núcleo).
 */
export type Rect = readonly [number, number, number, number]; // x0,z0,x1,z1

export interface Caja { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; mat: string; col: boolean; zona: string; puerta?: string }
export interface Cil { x: number; z: number; y0: number; y1: number; r: number; mat: string; col: boolean; zona: string }
export interface Losa { x0: number; z0: number; x1: number; z1: number; y: number; esp: number; huecos: Rect[]; mat: string; zona: string; techo: boolean }
export interface Suelo { id: string; x0: number; z0: number; x1: number; z1: number; ya: number; yb: number; eje: 'x' | 'z'; huecos: Rect[]; zona: string; escalera?: boolean; dinamico?: string }
export interface Interactivo { id: string; zona: string; x: number; y: number; z: number; r: number; nombre: string; tipo: 'terminal' | 'documento' | 'puerta' | 'consola' | 'objeto' | 'vehiculo' | 'asistente' }
export interface ZonaDef { id: string; codigo: string; nombre: string; rects: Rect[]; y0: number; y1: number; vecinas: string[] }
export interface Luz { x: number; y: number; z: number; color: number; intensidad: number; zona: string; emergencia: boolean }
export interface Soporte { x: number; z: number; y0: number; y1: number }
export interface PuertaDef { id: string; x: number; y: number; z: number; w: number; h: number; eje: 'x' | 'z'; zona: string }

export interface Plano {
  cajas: Caja[]; cils: Cil[]; losas: Losa[]; suelos: Suelo[]; zonas: ZonaDef[]; interactivos: Interactivo[]; luces: Luz[];
  soportes: Soporte[]; puertas: PuertaDef[]; spawn: { x: number; y: number; z: number; yaw: number };
  llegada: { x: number; y: number; z: number }; salida: { x: number; y: number; z: number };
}

/* ---------------- Carretera del prólogo (viaje hacia el CES-07) ---------------- */
/** Puntos de control (x, z) de la carretera, de LEJOS (z alto, arranque del viaje) hacia el CES-07 (z bajo). */
export const CAMINO_PTS: ReadonlyArray<readonly [number, number]> = [
  [0, 434], [0, 424], [9, 406], [8, 392], [-4, 378], [-13, 362], [-13, 346], [-2, 332], [12, 318], [17, 302],
  [9, 288], [-6, 276], [-17, 262], [-18, 246], [-10, 232], [3, 220], [14, 206], [15, 192], [7, 178], [-5, 166],
  [-14, 152], [-15, 138], [-7, 124], [7, 112], [14, 98], [9, 84], [3, 72], [0, 62], [0, 56],
];
/** Ancho de la calzada (m). */
export const CAMINO_ANCHO = 6.6;
/** Longitud total de la carretera (m, aproximación por segmentos). */
export const CAMINO_LONG: number = CAMINO_PTS.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - CAMINO_PTS[i]![0], p[1] - CAMINO_PTS[i]![1]), 0);
const CAMINO_ACUM: number[] = (() => { const a = [0]; for (let i = 1; i < CAMINO_PTS.length; i++) a.push(a[i - 1]! + Math.hypot(CAMINO_PTS[i]![0] - CAMINO_PTS[i - 1]![0], CAMINO_PTS[i]![1] - CAMINO_PTS[i - 1]![1])); return a; })();
/** Punto y tangente (normalizada, hacia el CES-07) de la carretera en la distancia s ∈ [0, CAMINO_LONG]. */
export function puntoCamino(s: number): { x: number; z: number; tx: number; tz: number } {
  const t = Math.max(0, Math.min(CAMINO_LONG, s));
  let i = 1; while (i < CAMINO_ACUM.length - 1 && CAMINO_ACUM[i]! < t) i++;
  const a = CAMINO_PTS[i - 1]!, b = CAMINO_PTS[i]!, l = Math.max(1e-6, CAMINO_ACUM[i]! - CAMINO_ACUM[i - 1]!), f = (t - CAMINO_ACUM[i - 1]!) / l;
  const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
  return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, tx, tz };
}
/** Distancia aproximada de un punto a la carretera (m). */
export function distanciaCamino(x: number, z: number): number {
  let md = 1e9;
  for (let i = 1; i < CAMINO_PTS.length; i++) {
    const a = CAMINO_PTS[i - 1]!, b = CAMINO_PTS[i]!, dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const f = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
    md = Math.min(md, Math.hypot(x - (a[0] + dx * f), z - (a[1] + dz * f)));
  }
  return md;
}
/** Posición y orientación de arranque del vehículo (arcén junto a la calzada, mirando hacia el CES-07). */
export const VEHICULO_INICIO = (() => {
  const m = puntoCamino(42.6); // ≈ z 393, tras la primera curva
  const px = -m.tz, pz = m.tx;
  return { x: m.x + px * 2.9, z: m.z + pz * 2.9, yaw: Math.atan2(m.tx, m.tz) };
})();
/** Zona de estacionamiento frente al portón del CES-07. */
export const VEHICULO_ESTACIONAR = { x: 10.6, z: 45.2, yaw: 3.14 };
/** Zonas de la carretera, de lejos a cerca. */
export const ZONAS_CAMINO = ['sendero', 'carretera', 'camino'] as const;
export const zonaCaminoDe = (z: number): 'sendero' | 'carretera' | 'camino' => (z > 300 ? 'sendero' : z > 196 ? 'carretera' : 'camino');

interface Abertura { a0: number; a1: number; y0: number; y1: number; puerta?: string; vidrio?: boolean }

export const SPAWN = { x: 0, y: 0, z: 50, yaw: Math.PI };

export function generarPlano(): Plano {
  const cajas: Caja[] = [], cils: Cil[] = [], losas: Losa[] = [], suelos: Suelo[] = [], luces: Luz[] = [], puertas: PuertaDef[] = [];
  const interactivos: Interactivo[] = [];
  let Z = 'exterior';
  const zona = (z: string) => { Z = z; };

  const caja = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: string, col = true, puerta?: string) => {
    cajas.push({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), z1: Math.max(z0, z1), mat, col, zona: Z, puerta });
  };
  /** Caja centrada en (cx,cz) con base y0. */
  const bloque = (cx: number, cz: number, w: number, d: number, y0: number, h: number, mat: string, col = true) => caja(cx - w / 2, y0, cz - d / 2, cx + w / 2, y0 + h, cz + d / 2, mat, col);
  const cil = (x: number, z: number, y0: number, y1: number, r: number, mat: string, col = true) => cils.push({ x, z, y0, y1, r, mat, col, zona: Z });
  const losa = (x0: number, z0: number, x1: number, z1: number, y: number, huecos: Rect[] = [], mat = 'piso', esp = 0.4, techo = false) => losas.push({ x0, z0, x1, z1, y, esp, huecos, mat, zona: Z, techo });
  const suelo = (id: string, x0: number, z0: number, x1: number, z1: number, ya: number, yb = ya, eje: 'x' | 'z' = 'z', huecos: Rect[] = [], extra: Partial<Suelo> = {}) =>
    suelos.push({ id, x0, z0, x1, z1, ya, yb, eje, huecos, zona: Z, ...extra });
  /** Piso + suelo caminable. */
  const planta = (id: string, x0: number, z0: number, x1: number, z1: number, y: number, huecos: Rect[] = [], mat = 'piso') => { losa(x0, z0, x1, z1, y, huecos, mat); suelo(id, x0, z0, x1, z1, y, y, 'z', huecos); };
  const techo = (x0: number, z0: number, x1: number, z1: number, y: number, huecos: Rect[] = []) => losa(x0, z0, x1, z1, y, huecos, 'techo', 0.4, true);

  /** Muro axial con aberturas (puertas, ventanas de vidrio, huecos). */
  const muro = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: string, aber: Abertura[] = [], esp = 0.5, col = true) => {
    const alongX = z0 === z1;
    const A0 = Math.min(alongX ? x0 : z0, alongX ? x1 : z1), A1 = Math.max(alongX ? x0 : z0, alongX ? x1 : z1);
    const fix = alongX ? z0 : x0;
    const emit = (a: number, b: number, ya: number, yb: number, m: string, c: boolean, puerta?: string, e = esp) => {
      if (b - a < 0.01 || yb - ya < 0.01) return;
      if (alongX) caja(a, ya, fix - e / 2, b, yb, fix + e / 2, m, c, puerta); else caja(fix - e / 2, ya, a, fix + e / 2, yb, b, m, c, puerta);
    };
    const ys = [...new Set([y0, y1, ...aber.flatMap((a) => [a.y0, a.y1]).filter((v) => v > y0 && v < y1)])].sort((a, b) => a - b);
    for (let i = 0; i < ys.length - 1; i++) {
      const ya = ys[i]!, yb = ys[i + 1]!;
      const bl = aber.filter((a) => a.y0 <= ya + 1e-6 && a.y1 >= yb - 1e-6).map((a) => [Math.max(A0, a.a0), Math.min(A1, a.a1)] as [number, number]).sort((p, q) => p[0] - q[0]);
      let cur = A0;
      for (const [s, e] of bl) { if (s > cur) emit(cur, s, ya, yb, mat, col); cur = Math.max(cur, e); }
      if (cur < A1) emit(cur, A1, ya, yb, mat, col);
    }
    for (const a of aber) {
      if (a.puerta) { emit(a.a0, a.a1, a.y0, a.y1, 'puerta', true, a.puerta, 0.3); puertas.push({ id: a.puerta, x: alongX ? (a.a0 + a.a1) / 2 : fix, y: a.y0, z: alongX ? fix : (a.a0 + a.a1) / 2, w: a.a1 - a.a0, h: a.y1 - a.y0, eje: alongX ? 'x' : 'z', zona: Z }); }
      else if (a.vidrio) emit(a.a0, a.a1, a.y0, a.y1, 'vidrio', true, undefined, 0.12);
    }
  };
  /** Baranda: colisión alta (1,8 m) para que no se pueda saltar, dibujo de 1,1 m. */
  const baranda = (x0: number, z0: number, x1: number, z1: number, yBase: number) => muro(x0, z0, x1, z1, yBase, yBase + 1.8, 'baranda', [], 0.1);
  const interactivo = (id: string, z: string, x: number, y: number, zz: number, r: number, nombre: string, tipo: Interactivo['tipo']) => interactivos.push({ id, zona: z, x, y, z: zz, r, nombre, tipo });
  const luz = (x: number, y: number, z: number, color: number, intensidad: number, emergencia = false) => luces.push({ x, y, z, color, intensidad, zona: Z, emergencia });

  const AMBAR = 0xe5a84b, TURQ = 0x2ab7bd, BLANCO = 0xe8efe8;
  const HUECO_PASILLO: Rect = [-14.5, -11, -10.5, -3];
  const HUECO_HANGAR: Rect = [28, -4, 36, -1];

  /* ===================== EXTERIOR ===================== */
  zona('exterior');
  suelo('ext', -42, 24, 42, 56, 0);
  muro(-42, 24, -42, 56, 0, 2.6, 'reja', [], 0.3);
  muro(42, 24, 42, 56, 0, 2.6, 'reja', [], 0.3);
  muro(-42, 56, -5, 56, 0, 2.6, 'reja', [], 0.3); muro(5, 56, 42, 56, 0, 2.6, 'reja', [], 0.3); // vano de la carretera
  muro(-42, 24, 42, 24, 0, 7, 'fachada', [
    { a0: -3, a1: 3, y0: 0, y1: 4, puerta: 'porton' },
    { a0: -20, a1: -10, y0: 2.2, y1: 5.6, vidrio: true }, { a0: 10, a1: 20, y0: 2.2, y1: 5.6, vidrio: true },
    { a0: -36, a1: -28, y0: 2.2, y1: 5.6, vidrio: true }, { a0: 28, a1: 36, y0: 2.2, y1: 5.6, vidrio: true },
  ], 0.6);
  bloque(-14, 36, 4, 2.4, 0, 2.4, 'metalOx'); bloque(-17.5, 36.5, 2.4, 2.4, 0, 2.4, 'metal'); bloque(15, 33, 3, 2, 0, 1.6, 'metalOx');
  bloque(26, 44, 5, 1.2, 0, 1.0, 'hormigon'); bloque(-26, 46, 5, 1.2, 0, 1.0, 'hormigon');
  for (const x of [-14, 14]) { cil(x, 29, 0, 4.5, 0.12, 'metal', true); luz(x, 4.2, 29, AMBAR, 7); }
  luz(0, 5.5, 30, AMBAR, 8, true);

  /* ===================== CARRETERA DEL PRÓLOGO (viaje hacia el CES-07) ===================== */
  // Suelo pisable: mosaicos de 7 m cada 2,2 m a lo largo del eje (la visual es una cinta continua construida por Mundo).
  for (let s = 0.4; s < CAMINO_LONG - 0.4; s += 2.2) {
    const m = puntoCamino(s);
    zona(zonaCaminoDe(m.z));
    suelo(`cam${Math.round(s * 10)}`, m.x - 3.5, m.z - 3.5, m.x + 3.5, m.z + 3.5, 0);
  }
  // Rocas y postes con colisión (obstáculos básicos para el vehículo; SIEMPRE fuera de la calzada)
  for (let s = 14; s < CAMINO_LONG - 20; s += 17) {
    const m = puntoCamino(s + ((Math.round(s) % 34) ? 0 : 6)), lado = (Math.round(s / 17) % 2 ? 1 : -1), px = -m.tz, pz = m.tx;
    zona(zonaCaminoDe(m.z));
    const off = 5.4 + ((Math.round(s) % 5) * 0.6);
    bloque(m.x + px * lado * off, m.z + pz * lado * off, 1.1, 1.1, 0, 0.9 + ((Math.round(s) % 3) * 0.25), 'roca');
    cil(m.x + px * lado * 4.5, m.z + pz * lado * 4.5, 0, 0.75, 0.07, 'metal', true); // poste guía (delgado)
  }
  zona('sendero');
  { const vi = VEHICULO_INICIO; suelo('berma_vi', vi.x - 4.6, vi.z - 5.2, vi.x + 4.6, vi.z + 5.2, 0); } // berma de arranque (arcén pisable)
  interactivo('vehiculo_ces', 'sendero', VEHICULO_INICIO.x, 0, VEHICULO_INICIO.z, 3.8, 'Vehículo todoterreno', 'vehiculo');
  zona('exterior');
  interactivo('vehiculo_meta', 'exterior', VEHICULO_ESTACIONAR.x, 0, VEHICULO_ESTACIONAR.z, 3.2, 'Zona de estacionamiento', 'objeto');
  luz(VEHICULO_ESTACIONAR.x, 3.2, VEHICULO_ESTACIONAR.z - 3, TURQ, 4);

  /* ===================== VESTÍBULO ===================== */
  zona('vestibulo');
  planta('vest', -7, 12, 7, 24, 0);
  muro(-7, 12, -7, 24, 0, 5, 'pared'); muro(7, 12, 7, 24, 0, 5, 'pared');
  techo(-7, 12, 7, 24, 5);
  bloque(0, 18, 5, 1.0, 0, 1.05, 'metal');
  bloque(-5.5, 20.5, 1.2, 4, 0, 0.5, 'madera'); bloque(5.5, 20.5, 1.2, 4, 0, 0.5, 'madera');
  bloque(-6.4, 14, 0.8, 1.6, 0, 2.0, 'metalOx'); bloque(-6.4, 16, 0.8, 1.6, 0, 2.0, 'metalOx');
  luz(0, 4.3, 16, AMBAR, 6, true); luz(0, 4.3, 21, TURQ, 4);
  interactivo('vest_credencial', 'vestibulo', 0, 0, 15.6, 2.4, 'Mostrador de recepción', 'objeto');
  interactivo('puerta_porton', 'vestibulo', 0, 0, 22.5, 3.2, 'Portón principal', 'puerta');

  /* ===================== ATRIO CENTRAL (A-00) ===================== */
  zona('atrio');
  planta('atrio0', -15, -12, 15, 12, 0, [HUECO_PASILLO]);
  losa(-15, -12, 15, 12, 4.5, [[-12, -9, 12, 9]], 'pisoTech', 0.4);
  suelo('gal_n', -15, -12, 15, -9, 4.5); suelo('gal_s', -15, 9, 15, 12, 4.5); suelo('gal_w', -15, -9, -12, 9, 4.5); suelo('gal_e', 12, -9, 15, 9, 4.5);
  losa(9, -9, 12, -4, 4.5, [], 'pisoTech', 0.4); suelo('gal_desc', 9, -9, 12, -4, 4.5);
  techo(-15, -12, 15, 12, 15, [[-9.5, -7, -6, 7], [6, -7, 9.5, 7]]);
  muro(-15, -12, 15, -12, 0, 15, 'pared', [
    { a0: -2.5, a1: 2.5, y0: 0, y1: 3.6, puerta: 'lb' }, { a0: -2.5, a1: 2.5, y0: 4.5, y1: 8.1, puerta: 'nc' },
  ]);
  muro(-15, 12, 15, 12, 0, 15, 'pared', [
    { a0: -3, a1: 3, y0: 0, y1: 4 }, { a0: -13, a1: -5, y0: 2.4, y1: 11, vidrio: true }, { a0: 5, a1: 13, y0: 2.4, y1: 11, vidrio: true },
  ]);
  muro(-15, -12, -15, 12, 0, 15, 'pared', [{ a0: -9, a1: 9, y0: 2.2, y1: 12, vidrio: true }]);
  muro(15, -12, 15, 12, 0, 15, 'pared', [
    { a0: -2.5, a1: 2.5, y0: 0, y1: 3.6, puerta: 'hg' }, { a0: -4, a1: 4, y0: 4.2, y1: 9.6 },
    { a0: 5, a1: 10, y0: 2.2, y1: 12, vidrio: true }, { a0: -10, a1: -5, y0: 2.2, y1: 12, vidrio: true },
  ]);
  for (const [x, z] of [[-13.5, -10.5], [13.5, -10.5], [-13.5, 10.5], [13.5, 10.5]] as const) { cil(x, z, 0, 15, 0.55, 'hormigon'); cil(x, z, 0, 0.5, 0.75, 'metal', false); }
  bloque(-6.2, -5.9, 1.2, 1.2, 0, 5.4, 'hormigon'); bloque(6.2, -5.9, 1.2, 1.2, 0, 5.4, 'hormigon');
  bloque(0, -2, 2.8, 1.2, 0, 1.1, 'metal');
  bloque(0, -6.05, 9, 0.3, 0.3, 5.0, 'tablero');
  suelo('esc_gal', 9, -4, 12, 8, 4.5, 0, 'z', [], { escalera: true });
  caja(8.95, 0, -4, 9.05, 5.7, 8, 'oculta'); caja(12.0, 0, -4, 12.1, 5.7, 8, 'oculta');
  baranda(9, -9, 9, -4, 4.5);
  baranda(-12, -9, -12, 3, 4.5); baranda(-12, 6, -12, 9, 4.5); baranda(12, -9, 12, -4, 4.5); baranda(12, 8, 12, 9, 4.5);
  baranda(-12, 9, 12, 9, 4.5); baranda(-12, -9, -11, -9, 4.5); baranda(-4, -9, 9, -9, 4.5);
  suelo('asc', -12, 3, -9, 6, 0, 0, 'z', [], { dinamico: 'ascensor' });
  caja(-12, 0, 2.9, -8.9, 5.8, 3.0, 'vidrio'); caja(-12, 0, 6.0, -8.9, 5.8, 6.1, 'vidrio'); caja(-9.0, 0, 3, -8.9, 5.8, 6, 'vidrio');
  muro(-14.5, -11, -14.5, -3, -4, 0, 'pared', [], 0.3); muro(-10.5, -11, -10.5, -3, -4, 0, 'pared', [], 0.3);
  baranda(-14.5, -11, -14.5, -3, 0); baranda(-10.5, -11, -10.5, -3, 0);
  suelo('desc', -14.5, -11, -10.5, -3, -4, 0, 'z', [], { escalera: true });
  bloque(-9, 8, 2.6, 0.7, 0, 0.5, 'madera'); bloque(9.5, 10.7, 2.6, 0.7, 4.5, 1.0, 'metal');
  bloque(-5, 10.8, 1.4, 0.5, 4.5, 1.0, 'metal'); bloque(6, -11.4, 2, 0.6, 4.5, 1.0, 'metal');
  for (const [x, z] of [[-3.2, 7.6], [3.2, 7.6], [-9.5, 10.6], [9.5, 10.6]] as const) bloque(x, z, 1.4, 1.4, 0, 0.7, 'jardinera');
  for (const [x, z] of [[-10, -8], [10, -8], [-10, 8], [10, 8]] as const) luz(x, 9, z, AMBAR, 9, true);
  luz(0, 6, -4, TURQ, 8); luz(0, 12, 0, BLANCO, 9);
  interactivo('consola_central', 'atrio', 0, 0, -0.1, 2.3, 'Consola central', 'consola');
  interactivo('tablero', 'atrio', 0, 0, -4.4, 2.2, 'Tablero de registros', 'objeto');
  interactivo('nodo7', 'atrio', 3, 0, 1.4, 2.0, 'NODO-7', 'asistente');
  interactivo('ascensor', 'atrio', -10.5, 0, 4.5, 2.4, 'Ascensor panorámico', 'objeto');
  interactivo('puerta_lb', 'atrio', 0, 0, -10.6, 3.0, 'Acceso LB-02', 'puerta');
  interactivo('puerta_hg', 'atrio', 12.6, 0, 0, 3.0, 'Acceso HG-05', 'puerta');
  interactivo('puerta_nc', 'atrio', 0, 4.5, -10.4, 3.0, 'Acceso NC-07', 'puerta');
  interactivo('bajar_tecnico', 'atrio', -12.5, 0, -2.2, 1.8, 'Escalera al sector técnico', 'objeto');
  interactivo('gal_doc', 'atrio', 6, 4.5, -10.2, 1.9, 'Consola de supervisión', 'documento');

  /* ===================== LABORATORIO (LB-02) ===================== */
  zona('laboratorio');
  planta('lab', -10, -27, 10, -12, 0);
  losa(-10, -27, 10, -12, 4.5, [], 'techo', 0.5, true);
  muro(-10, -27, -10, -12, 0, 4, 'pared'); muro(10, -27, 10, -12, 0, 4, 'pared'); muro(-10, -27, 10, -27, 0, 4, 'pared');
  bloque(0, -19, 5, 3, 0, 0.95, 'mesaTrazado');
  bloque(-9.2, -20, 1.2, 4, 0, 1.0, 'metal'); bloque(9.2, -20, 1.2, 4, 0, 1.0, 'metal');
  bloque(-5, -26, 3, 0.8, 0, 1.0, 'metal'); bloque(5, -26, 3, 0.8, 0, 1.0, 'metal');
  bloque(-7, -14.5, 2, 1.0, 0, 0.9, 'madera'); bloque(7, -14.5, 2, 1.0, 0, 0.9, 'madera');
  luz(0, 3.6, -19, BLANCO, 7); luz(-6, 3.6, -22, TURQ, 5); luz(6, 3.6, -22, AMBAR, 5, true);
  interactivo('lb_mesa', 'laboratorio', 0, 0, -16.0, 2.4, 'Mesa de trazado', 'consola');
  interactivo('lb_doc1', 'laboratorio', -7.8, 0, -20, 2.0, 'Consola de calibración', 'documento');
  interactivo('lb_doc2', 'laboratorio', 7.8, 0, -20, 2.0, 'Grabación de E. Salcedo', 'documento');
  interactivo('lb_pantalla', 'laboratorio', 0, 0, -24.4, 2.4, 'Gráfica antigua', 'documento');

  /* ===================== NÚCLEO DE CONTROL (NC-07) ===================== */
  zona('nucleo');
  suelo('nuc', -8, -27, 8, -12, 4.5);
  muro(-8, -27, -8, -12, 4.5, 9.5, 'pared'); muro(8, -27, 8, -12, 4.5, 9.5, 'pared'); muro(-8, -27, 8, -27, 4.5, 9.5, 'pared');
  techo(-8, -27, 8, -12, 9.5);
  bloque(-4.5, -25.7, 3.2, 1.0, 4.5, 1.05, 'metal'); bloque(4.5, -25.7, 3.2, 1.0, 4.5, 1.05, 'metal');
  bloque(0, -20, 2.4, 2.0, 4.5, 1.1, 'metal');
  for (const x of [-6.2, 6.2]) for (const z of [-15, -20]) cil(x, z, 4.5, 9.5, 0.4, 'hormigon');
  luz(0, 8.4, -20, TURQ, 8); luz(-5, 8.4, -16, BLANCO, 5); luz(5, 8.4, -16, AMBAR, 5, true);
  interactivo('nc_val', 'nucleo', -4.5, 4.5, -24, 2.2, 'Consola de validación', 'consola');
  interactivo('nc_final', 'nucleo', 4.5, 4.5, -24, 2.2, 'Consola de verificación final', 'consola');
  interactivo('nc_historial', 'nucleo', 0, 4.5, -17.9, 2.2, 'Historial restringido', 'consola');

  /* ===================== HANGAR (HG-05) ===================== */
  zona('hangar');
  planta('hangar', 15, -10, 43, 10, 0, [HUECO_HANGAR]);
  muro(15, -10, 43, -10, 0, 10, 'metalPared'); muro(15, 10, 43, 10, 0, 10, 'metalPared'); muro(43, -10, 43, 10, 0, 10, 'metalPared');
  techo(15, -10, 43, 10, 10, [[22, -6, 27, 6], [31, -6, 36, 6]]);
  losa(36.5, -3, 42, 3, 3.3, [], 'pisoTech', 0.3); suelo('plat', 36.5, -3, 42, 3, 3.3);
  for (const [x, z] of [[37, -2.5], [41.5, -2.5], [37, 2.5], [41.5, 2.5]] as const) cil(x, z, 0, 3.0, 0.15, 'metal', true);
  suelo('esc_plat', 38, -9.5, 41, -3, 0, 3.3, 'z', [], { escalera: true });
  caja(37.9, 0, -9.5, 38.0, 5.1, -3, 'oculta'); caja(41.0, 0, -9.5, 41.1, 5.1, -3, 'oculta');
  baranda(36.5, -3, 38, -3, 3.3); baranda(41, -3, 42, -3, 3.3); baranda(36.5, 3, 42, 3, 3.3); baranda(36.5, -3, 36.5, -1, 3.3); baranda(36.5, 1, 36.5, 3, 3.3);
  suelo('rampa_mt', 28, -4, 36, -1, -4, 0, 'x', [], { escalera: true });
  muro(28, -4, 36, -4, -4, 0, 'pared', [], 0.3); muro(28, -1, 36, -1, -4, 0, 'pared', [], 0.3);
  baranda(28, -4, 36, -4, 0); baranda(28, -1, 36, -1, 0);
  bloque(20.5, -6.4, 3.2, 1.0, 0, 0.9, 'madera'); bloque(22, 7.5, 2.4, 1.6, 0, 1.6, 'metalOx'); bloque(24.8, 7.5, 2.4, 1.6, 0, 1.6, 'metal');
  bloque(30, 7.8, 1.6, 1.6, 0, 1.2, 'metalOx'); bloque(19, 6.8, 1.6, 1.6, 0, 1.0, 'metal');
  for (const x of [20, 30]) for (const z of [-8, 8]) cil(x, z, 0, 10, 0.4, 'metal', true);
  for (const x of [22, 30, 38]) luz(x, 9, 0, x === 30 ? AMBAR : BLANCO, 8, x === 30);
  luz(40, 6, 0, TURQ, 6);
  interactivo('carrito', 'hangar', 40.4, 3.3, 0.2, 2.6, 'Carrito experimental', 'vehiculo');
  interactivo('hg_consola', 'hangar', 38.2, 3.3, 2.1, 1.6, 'Consola del circuito', 'consola');
  interactivo('hg_nota', 'hangar', 20.5, 0, -4.7, 2.2, 'Escritorio de campo', 'documento');
  interactivo('puerta_hg2', 'hangar', 17.2, 0, 0, 3.0, 'Acceso al atrio', 'puerta');

  /* ===================== SECTOR TÉCNICO (nivel −1) ===================== */
  const YT = -4, YC = -0.5;
  zona('archivo');
  planta('c1', -14.5, -26, -10.5, -11, YT, [], 'pisoTech');
  planta('archivo', -10.5, -30, 7.5, -16, YT, [], 'pisoTech');
  planta('c2', -2, -16, 2, -13, YT, [], 'pisoTech');
  techo(-14.5, -26, -10.5, -11, YC); techo(-10.5, -30, 7.5, -16, YC); techo(-2, -16, 2, -13, YC);
  muro(-14.5, -26, -14.5, -11, YT, YC, 'pared'); muro(-14.5, -26, -10.5, -26, YT, YC, 'pared');
  muro(-10.5, -30, -10.5, -11, YT, YC, 'pared', [{ a0: -22.5, a1: -19.5, y0: YT, y1: -1, puerta: 'ar' }]);
  muro(-10.5, -30, 7.5, -30, YT, YC, 'pared'); muro(7.5, -30, 7.5, -16, YT, YC, 'pared');
  muro(-10.5, -16, 7.5, -16, YT, YC, 'pared', [{ a0: -2, a1: 2, y0: YT, y1: -1, puerta: 'ch' }]);
  muro(-2, -16, -2, -13, YT, YC, 'pared'); muro(2, -16, 2, -13, YT, YC, 'pared');
  bloque(-7.1, -23, 1.0, 8, YT, 2.4, 'estanteria'); bloque(3.1, -23, 1.0, 8, YT, 2.4, 'estanteria');
  bloque(-2, -20.5, 2.6, 1.4, YT, 0.9, 'madera');
  bloque(-9.7, -28, 0.8, 3.6, YT, 1.7, 'archivador'); bloque(6.9, -21, 0.8, 7, YT, 1.7, 'archivador');
  for (const x of [-4, 0, 4]) bloque(x, -29.4, 1.4, 0.8, YT, 1.15, 'terminal');
  luz(-4, -1.3, -23, AMBAR, 5, true); luz(2, -1.3, -26, TURQ, 5); luz(-12.5, -1.3, -18, AMBAR, 4, true);
  interactivo('puerta_ar', 'archivo', -12.5, YT, -21, 2.6, 'Puerta AR-01', 'puerta');
  interactivo('ar_term1', 'archivo', -4, YT, -27.8, 2.0, 'Terminal 1 · Archivo', 'terminal');
  interactivo('ar_term2', 'archivo', 0, YT, -27.8, 2.0, 'Terminal 2 · Comparación', 'terminal');
  interactivo('ar_term3', 'archivo', 4, YT, -27.8, 2.0, 'Terminal 3 · Integridad', 'terminal');
  interactivo('ar_doc1', 'archivo', -8.1, YT, -27, 2.0, 'Archivador A', 'documento');
  interactivo('ar_doc2', 'archivo', 5.9, YT, -21, 2.0, 'Archivador B', 'documento');
  interactivo('puerta_ch', 'archivo', 0, YT, -14.6, 2.6, 'Puerta CH-03', 'puerta');

  zona('camara');
  planta('camara', -8, -13, 10, 1, YT, [], 'pisoTech');
  techo(-8, -13, 10, 1, YC);
  muro(-8, -13, -2, -13, YT, YC, 'pared'); muro(2, -13, 10, -13, YT, YC, 'pared');
  muro(-8, -13, -8, 1, YT, YC, 'pared'); muro(-8, 1, 10, 1, YT, YC, 'pared');
  muro(10, -13, 10, 1, YT, YC, 'pared', [{ a0: -5, a1: -2, y0: YT, y1: -1, puerta: 'mt' }]);
  planta('c3', 10, -5, 14, -2, YT, [], 'pisoTech'); techo(10, -5, 14, -2, YC);
  muro(10, -5, 14, -5, YT, YC, 'pared'); muro(10, -2, 14, -2, YT, YC, 'pared');
  for (const z of [-10.5, -6.5, -2.5]) cil(-6, z, YT, -0.6, 0.95, 'tanque', true);
  for (const z of [-10.5, -7.5]) cil(8, z, YT, -0.6, 0.95, 'tanque', true);
  bloque(1.2, -5.5, 2.2, 1.0, YT, 1.0, 'metal'); bloque(-2, -0.1, 2.2, 1.0, YT, 0.9, 'madera'); bloque(5.5, -0.2, 2.5, 0.8, YT, 1.0, 'metalOx');
  luz(-3, -1.3, -6, TURQ, 6); luz(5, -1.3, -6, TURQ, 5); luz(2, -1.3, -1, AMBAR, 4, true);
  interactivo('hid_consola', 'camara', 1.2, YT, -3.9, 2.2, 'Consola hidráulica', 'consola');
  interactivo('hid_doc', 'camara', -2, YT, -1.8, 2.0, 'Informe de cámara', 'documento');
  interactivo('puerta_mt', 'camara', 8.0, YT, -3.5, 2.6, 'Puerta MT-04', 'puerta');

  zona('mantenimiento');
  planta('mant', 14, -9, 28, 1, YT, [], 'pisoTech');
  techo(14, -9, 28, 1, YC);
  muro(14, -9, 28, -9, YT, YC, 'pared'); muro(14, 1, 28, 1, YT, YC, 'pared');
  muro(14, -9, 14, 1, YT, YC, 'pared', [{ a0: -5, a1: -2, y0: YT, y1: -1 }]);
  muro(28, -9, 28, 1, YT, YC, 'pared', [{ a0: -4, a1: -1, y0: YT, y1: -1, puerta: 'hgi' }]);
  bloque(22, -8.5, 6, 0.5, YT, 2.5, 'panel'); bloque(15.2, -7, 1.0, 3.4, YT, 2.2, 'rack'); bloque(19.5, 0.1, 5, 0.9, YT, 0.95, 'madera');
  bloque(26.2, -7.4, 1.6, 1.6, YT, 1.1, 'metalOx'); bloque(26.6, -0.4, 1.4, 1.4, YT, 0.8, 'metal');
  luz(18, -1.3, -3, AMBAR, 5, true); luz(24, -1.3, -4, TURQ, 5);
  interactivo('mt_panel', 'mantenimiento', 22, YT, -7.0, 2.4, 'Panel eléctrico', 'consola');
  interactivo('mt_doc', 'mantenimiento', 19.5, YT, -1.5, 2.0, 'Banco de trabajo', 'documento');
  interactivo('puerta_hgi', 'mantenimiento', 26.0, YT, -2.5, 2.6, 'Acceso industrial', 'puerta');

  /* ===================== SOPORTES DEL RIEL (derivados del propio riel) ===================== */
  const riel = crearRiel();
  const sinSoporte: Rect[] = [[8.6, -4.5, 12.4, 8.5], [-12.6, 2.4, -8.4, 6.6], [-15, -11.5, -10, -2.5], [-3, -12.5, 3, -8], [35.5, -10, 43, 3.5], [12.5, -4.5, 17, 4.5], [-13, -12.5, 13, -8.4]];
  const soportes: Soporte[] = [];
  for (let s = 5; s < riel.longitud - 6; s += 6.5) {
    const m = riel.en(s);
    if (m.y < 2 || sinSoporte.some((r) => m.x > r[0] && m.x < r[2] && m.z > r[1] && m.z < r[3])) continue;
    soportes.push({ x: m.x, z: m.z, y0: 0, y1: m.y - 0.1 });
  }
  for (const s of soportes) { zona(s.x > 15 ? 'hangar' : 'atrio'); cil(s.x, s.z, s.y0, s.y1, 0.17, 'metal', true); }

  // ---------- Ambientación con volumen (Fase visual): equipos y mobiliario pegados a los muros ----------
  // Solo se coloca una pieza si no solapa nada existente, no tapa una puerta ni un interactivo y no toca una rampa/escalera.
  {
    const MUROS = new Set(['pared', 'metalPared', 'fachada', 'hormigon', 'baranda', 'vidrio']);
    const libre = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number): boolean => {
      for (const c of cajas) { const m = MUROS.has(c.mat) ? 0 : 0.5; if (c.col && x0 - m < c.x1 && x1 + m > c.x0 && z0 - m < c.z1 && z1 + m > c.z0 && y0 < c.y1 && y1 > c.y0) return false; }
      for (const i of interactivos) if (Math.abs(i.y - y0) < 2.6 && Math.hypot(Math.max(x0 - i.x, 0, i.x - x1), Math.max(z0 - i.z, 0, i.z - z1)) < 2.0) return false;
      for (const d of puertas) if (Math.abs(d.y - y0) < 2.6 && Math.hypot(Math.max(x0 - d.x, 0, d.x - x1), Math.max(z0 - d.z, 0, d.z - z1)) < 2.6) return false;
      for (const q of suelos) if (q.ya !== q.yb && x0 - 0.8 < q.x1 && x1 + 0.8 > q.x0 && z0 - 0.8 < q.z1 && z1 + 0.8 > q.z0) return false;
      for (const q of suelos) if (q.huecos.some((h) => x0 - 0.8 < h[2] && x1 + 0.8 > h[0] && z0 - 0.8 < h[3] && z1 + 0.8 > h[1])) return false;
      return true;
    };
    const CICLO = [['rack', 2.2], ['terminal', 1.3], ['estanteria', 2.0], ['panel', 1.7], ['metal', 1.1], ['archivador', 1.6]] as const;
    /** Fila de equipos pegada a un muro. lado: 'n' (z mínima), 's' (z máxima), 'o' (x mínima), 'e' (x máxima). */
    const fila = (zn: string, lado: 'n' | 's' | 'o' | 'e', x0: number, z0: number, x1: number, z1: number, y0: number, prof: number, paso: number, largo: number, ciclo: ReadonlyArray<readonly [string, number]> = CICLO, sem = 0) => {
      zona(zn); let k = sem;
      const horiz = lado === 'n' || lado === 's', a0 = horiz ? x0 : z0, a1 = horiz ? x1 : z1;
      for (let a = a0 + largo / 2; a <= a1 - largo / 2 + 1e-6; a += paso, k++) {
        const [mat, h] = ciclo[k % ciclo.length]!; const alto = h + ((k * 7) % 3) * 0.1;
        let bx0: number, bz0: number, bx1: number, bz1: number;
        if (lado === 'n') { bx0 = a - largo / 2; bx1 = a + largo / 2; bz0 = z0; bz1 = z0 + prof; }
        else if (lado === 's') { bx0 = a - largo / 2; bx1 = a + largo / 2; bz1 = z0; bz0 = z0 - prof; }
        else if (lado === 'o') { bz0 = a - largo / 2; bz1 = a + largo / 2; bx0 = x0; bx1 = x0 + prof; }
        else { bz0 = a - largo / 2; bz1 = a + largo / 2; bx1 = x0; bx0 = x0 - prof; }
        if (libre(bx0, bz0, bx1, bz1, y0, y0 + alto)) caja(bx0, y0, bz0, bx1, y0 + alto, bz1, mat, true);
      }
    };
    // Laboratorio (LB-02): armarios y equipos de calibración
    fila('laboratorio', 'n', -9.5, -26.75, 9.5, 0, 0, 0.7, 2.3, 1.6, [['estanteria', 2.1], ['terminal', 1.3], ['rack', 2.0], ['mesaTrazado', 0.95]], 1);
    fila('laboratorio', 'o', -9.75, -25, 0, -14, 0, 0.8, 2.6, 1.6, [['terminal', 1.4], ['rack', 2.2], ['metal', 1.0]], 0);
    fila('laboratorio', 'e', 9.75, -25, 0, -14, 0, 0.8, 2.6, 1.6, [['rack', 2.2], ['terminal', 1.4], ['metal', 1.0]], 1);
    // Archivo (AR-01): estanterías y archivadores
    fila('archivo', 'e', 7.25, -29.4, 0, -16.5, -4, 0.8, 1.9, 1.3, [['archivador', 1.7], ['estanteria', 2.1], ['archivador', 1.4]], 0);
    fila('archivo', 'o', -10.25, -29.4, 0, -16.5, -4, 0.7, 1.9, 1.3, [['estanteria', 2.2], ['archivador', 1.5]], 1);
    // Cámara hidráulica (CH-03): bombas y armarios de control
    fila('camara', 'n', -7.5, -12.75, 9.5, 0, -4, 0.8, 2.4, 1.5, [['metal', 1.3], ['panel', 1.9], ['metalOx', 1.0], ['rack', 2.0]], 0);
    fila('camara', 'o', -7.75, -11.5, 0, 0, -4, 0.8, 2.4, 1.5, [['panel', 1.8], ['metal', 1.2]], 1);
    fila('camara', 's', 0.75, -7.5, 8.5, 0, -4, 0.7, 2.4, 1.5, [['panel', 1.8], ['metalOx', 1.0], ['metal', 1.3]], 0);
    // Mantenimiento (MT-04): racks eléctricos y bancos
    fila('mantenimiento', 'n', 14.5, -8.75, 27.5, 0, -4, 0.8, 1.7, 1.2, [['rack', 2.2], ['rack', 2.1], ['panel', 1.8]], 0);
    fila('mantenimiento', 's', 14.5, 0.75, 27, 0, -4, 0.7, 2.2, 1.4, [['metalOx', 1.0], ['terminal', 1.3], ['metal', 1.1]], 1);
    // Hangar (HG-05): cajas, bidones y máquinas
    fila('hangar', 'n', 15.5, -9.75, 42.5, 0, 0, 1.2, 3.4, 1.8, [['madera', 1.2], ['metalOx', 1.0], ['madera', 2.1], ['metal', 1.6]], 0);
    fila('hangar', 's', 15.5, 9.75, 42.5, 0, 0, 1.2, 3.8, 1.8, [['metalOx', 1.0], ['madera', 1.2], ['metal', 1.6], ['madera', 2.1]], 1);
    // Núcleo (NC-07): servidores
    fila('nucleo', 'n', -7.5, -26.75, 7.5, 0, 4.5, 0.8, 1.4, 1.1, [['rack', 2.3], ['rack', 2.0], ['terminal', 1.4]], 0);
    fila('nucleo', 'o', -7.75, -25, 0, -14, 4.5, 0.8, 1.5, 1.1, [['rack', 2.2], ['rack', 2.0]], 1);
    fila('nucleo', 'e', 7.75, -25, 0, -14, 4.5, 0.8, 1.5, 1.1, [['rack', 2.0], ['rack', 2.2]], 0);
  }

  const zonas: ZonaDef[] = [
    { id: 'exterior', codigo: 'EXT', nombre: 'Acceso exterior', rects: [[-42, 24, 42, 56]], y0: -1, y1: 6, vecinas: ['vestibulo', 'camino'] },
    { id: 'vestibulo', codigo: 'VS', nombre: 'Vestíbulo', rects: [[-7, 12, 7, 24]], y0: -1, y1: 6, vecinas: ['exterior', 'atrio'] },
    { id: 'camino', codigo: 'C-01', nombre: 'Camino de acceso', rects: [[-30, 52, 30, 196]], y0: -2, y1: 10, vecinas: ['exterior', 'carretera'] },
    { id: 'carretera', codigo: 'C-02', nombre: 'Carretera Sinú', rects: [[-34, 196, 34, 300]], y0: -2, y1: 10, vecinas: ['camino', 'sendero'] },
    { id: 'sendero', codigo: 'C-03', nombre: 'Acceso antiguo', rects: [[-30, 300, 30, 436]], y0: -2, y1: 10, vecinas: ['carretera'] },
    { id: 'atrio', codigo: 'A-00', nombre: 'Atrio central', rects: [[-15, -12, 15, 12]], y0: -1, y1: 16, vecinas: ['vestibulo', 'laboratorio', 'nucleo', 'hangar', 'archivo'] },
    { id: 'laboratorio', codigo: 'LB-02', nombre: 'Laboratorio de calibración', rects: [[-10, -27, 10, -12]], y0: -1, y1: 4.4, vecinas: ['atrio'] },
    { id: 'nucleo', codigo: 'NC-07', nombre: 'Núcleo de control', rects: [[-8, -27, 8, -12]], y0: 4.2, y1: 12, vecinas: ['atrio'] },
    { id: 'hangar', codigo: 'HG-05', nombre: 'Hangar experimental', rects: [[15, -10, 43, 10]], y0: -1, y1: 12, vecinas: ['atrio', 'mantenimiento'] },
    { id: 'archivo', codigo: 'AR-01', nombre: 'Archivo subterráneo', rects: [[-14.5, -30, 7.5, -11], [-2, -16, 2, -13]], y0: -6, y1: -1, vecinas: ['atrio', 'camara'] },
    { id: 'camara', codigo: 'CH-03', nombre: 'Cámara hidráulica', rects: [[-8, -13, 10, 1]], y0: -6, y1: -1, vecinas: ['archivo', 'mantenimiento'] },
    { id: 'mantenimiento', codigo: 'MT-04', nombre: 'Mantenimiento', rects: [[10, -9, 36, 1]], y0: -6, y1: -1, vecinas: ['camara', 'hangar'] },
  ];

  return {
    cajas, cils, losas, suelos, zonas, interactivos, luces, soportes, puertas,
    spawn: SPAWN, llegada: { x: -10.8, y: 4.5, z: -9.6 }, salida: { x: 39.2, y: 3.3, z: -1.4 },
  };
}

/** Zona que contiene el punto (x, yPies, z). */
export function zonaDe(p: Plano, x: number, y: number, z: number): ZonaDef | null {
  for (const zd of p.zonas) {
    if (y < zd.y0 || y >= zd.y1) continue;
    if (zd.rects.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3])) return zd;
  }
  return null;
}
