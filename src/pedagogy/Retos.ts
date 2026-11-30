import type { Dataset } from '../coaster/Dataset';
import { calcular, formatear } from './MathEngine';

/**
 * Retos del diagnóstico (prólogo) y de la verificación final (cap. 6). Se GENERAN desde la serie recibida:
 * no hay respuestas numéricas copiadas. Misma estructura y habilidades en ambos momentos (Doc. 2 §7).
 */
export type Habilidad = 'comparar' | 'ubicar' | 'intervalo' | 'tasa' | 'argumentar';
interface Base { id: string; habilidad: Habilidad; enunciado: string; explica: string }
export interface RetoOpcion extends Base { tipo: 'opcion'; opciones: string[]; correcta: number }
export interface RetoPunto extends Base { tipo: 'punto'; correcta: number }
export interface RetoNumero extends Base { tipo: 'numero'; correcta: number; tol: number; unidad: string }
export interface RetoConclusion extends Base { tipo: 'conclusion'; opciones: string[]; correcta: number; evidenciaTexto: string; dias: string[]; evidencias: number[] }
export type Reto = RetoOpcion | RetoPunto | RetoNumero | RetoConclusion;

const f = (n: number) => formatear(n);
const intervalo = (a: string, b: string) => `${a} → ${b}`;

export function generarRetos(ds: Dataset, momento: 'diag' | 'final'): Reto[] {
  const r = ds.registros, res = calcular(ds);
  const [ia, ib] = momento === 'diag' ? [1, 3] : [2, 4];
  const mayor = r[ia]!.nivel === r[ib]!.nivel ? 2 : r[ia]!.nivel > r[ib]!.nivel ? 0 : 1;
  const compare: RetoOpcion = {
    tipo: 'opcion', id: `${momento}_comparar`, habilidad: 'comparar',
    enunciado: `Según la tabla, ¿en qué día el nivel fue mayor: ${r[ia]!.dia} (${f(r[ia]!.nivel)} m) o ${r[ib]!.dia} (${f(r[ib]!.nivel)} m)?`,
    opciones: [r[ia]!.dia, r[ib]!.dia, 'Fue igual'], correcta: mayor,
    explica: `Se comparan los valores: ${f(r[ia]!.nivel)} m y ${f(r[ib]!.nivel)} m. El mayor es el de ${mayor === 2 ? 'ambos (iguales)' : r[mayor === 0 ? ia : ib]!.dia}.`,
  };
  const ip = momento === 'diag' ? 4 : 5;
  const punto: RetoPunto = {
    tipo: 'punto', id: `${momento}_ubicar`, habilidad: 'ubicar', correcta: ip,
    enunciado: `Toca en la gráfica el punto que representa ${r[ip]!.dia} (${f(r[ip]!.nivel)} m).`,
    explica: `${r[ip]!.dia} está en el eje horizontal y su nivel (${f(r[ip]!.nivel)} m) se lee en el eje vertical: el punto se ubica en la intersección.`,
  };
  const dec = res.variaciones.findIndex((v) => v.delta < 0);
  const aum = res.variaciones.map((v, i) => ({ v, i })).filter((x) => x.v.delta > 0).slice(0, 3);
  const opts = [dec, ...aum.map((x) => x.i)].sort((a, b) => a - b);
  const interv: RetoOpcion = {
    tipo: 'opcion', id: `${momento}_intervalo`, habilidad: 'intervalo',
    enunciado: 'Observa la gráfica. ¿En cuál de estos intervalos el nivel DISMINUYE?',
    opciones: opts.map((i) => intervalo(res.variaciones[i]!.desde, res.variaciones[i]!.hasta)), correcta: opts.indexOf(dec),
    explica: `Entre ${res.variaciones[dec]!.desde} y ${res.variaciones[dec]!.hasta} el valor final es menor que el inicial (${formatear(res.variaciones[dec]!.delta, 1, true)} m): la línea baja.`,
  };
  const [ta, tb] = momento === 'diag' ? [0, 2] : [2, 4];
  const tasa: RetoNumero = {
    tipo: 'numero', id: `${momento}_tasa`, habilidad: 'tasa', unidad: 'm/día', tol: 0.011,
    correcta: Math.round(((r[tb]!.nivel - r[ta]!.nivel) / (tb - ta)) * 100) / 100,
    enunciado: `El nivel pasó de ${f(r[ta]!.nivel)} m (${r[ta]!.dia}) a ${f(r[tb]!.nivel)} m (${r[tb]!.dia}). ¿Cuál fue la tasa media de variación, en m/día?`,
    explica: `Tasa media = (${f(r[tb]!.nivel)} − ${f(r[ta]!.nivel)}) ÷ ${tb - ta} días = ${formatear((r[tb]!.nivel - r[ta]!.nivel) / (tb - ta), 2)} m/día.`,
  };
  const conc: RetoConclusion = {
    tipo: 'conclusion', id: `${momento}_conclusion`, habilidad: 'argumentar',
    enunciado: 'Elige la conclusión que los datos SÍ permiten sostener y marca los registros que la respaldan.',
    opciones: [
      'El nivel aumentó todos los días de la semana.',
      `El nivel más alto fue el ${res.maximo.dia.toLowerCase()} (${f(res.maximo.nivel)} m) y el más bajo el ${res.minimo.dia.toLowerCase()} (${f(res.minimo.nivel)} m).`,
      'La semana siguiente el nivel será mayor que esta semana.',
    ],
    correcta: 1, evidenciaTexto: 'Registros que respaldan la conclusión:', dias: r.map((x) => x.dia),
    evidencias: [r.indexOf(res.maximo), r.indexOf(res.minimo)].sort((a, b) => a - b),
    explica: 'Una conclusión válida se apoya en datos registrados (máximo y mínimo). La primera es falsa (hubo descensos) y la tercera es un pronóstico que estos datos no permiten.',
  };
  return [compare, punto, interv, tasa, conc];
}

export function verificarReto(reto: Reto, resp: unknown): boolean {
  switch (reto.tipo) {
    case 'opcion': case 'punto': return resp === reto.correcta;
    case 'numero': return typeof resp === 'number' && Math.abs(resp - reto.correcta) <= reto.tol;
    case 'conclusion': {
      const r = resp as { op: number; ev: number[] };
      return r.op === reto.correcta && [...r.ev].sort((a, b) => a - b).join() === reto.evidencias.join();
    }
  }
}

/** Lee un número escrito con coma o punto decimal; null si no es válido. */
export function leerNumero(txt: string): number | null {
  const t = txt.trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
  if (!/^[+-]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}
