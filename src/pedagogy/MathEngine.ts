import type { Dataset, Registro } from '../coaster/Dataset';

/** Cálculos derivados exclusivamente de un Dataset. El motor 3D no calcula respuestas. */
export interface Variacion {
  readonly desde: string;
  readonly hasta: string;
  readonly delta: number;
}

export interface Resultados {
  readonly maximo: Registro;
  readonly minimo: Registro;
  readonly rango: number;
  readonly variaciones: readonly Variacion[];
  readonly variacionNeta: number;
  readonly mayorAumento: Variacion;
  readonly mayorDisminucion: Variacion;
  /** Tasa media por día entre el primer y el último registro. */
  readonly tasaMedia: number;
}

// Los niveles tienen una cifra decimal: se opera en décimas (enteros) para evitar
// errores de coma flotante y se convierte a metros al devolver el resultado.
const aDecimas = (m: number): number => Math.round(m * 10);
const deDecimas = (d: number): number => d / 10;

export function calcular(ds: Dataset): Resultados {
  const r = ds.registros;
  if (r.length < 2) throw new Error('El dataset necesita al menos dos registros');
  const d = r.map((x) => aDecimas(x.nivel));

  let iMax = 0;
  let iMin = 0;
  d.forEach((v, i) => {
    if (v > (d[iMax] as number)) iMax = i;
    if (v < (d[iMin] as number)) iMin = i;
  });

  const variaciones: Variacion[] = [];
  for (let i = 1; i < r.length; i++) {
    variaciones.push({
      desde: (r[i - 1] as Registro).dia,
      hasta: (r[i] as Registro).dia,
      delta: deDecimas((d[i] as number) - (d[i - 1] as number)),
    });
  }
  const mayorAumento = variaciones.reduce((a, b) => (b.delta > a.delta ? b : a));
  const mayorDisminucion = variaciones.reduce((a, b) => (b.delta < a.delta ? b : a));
  const netaDecimas = (d[d.length - 1] as number) - (d[0] as number);

  return {
    maximo: r[iMax] as Registro,
    minimo: r[iMin] as Registro,
    rango: deDecimas((d[iMax] as number) - (d[iMin] as number)),
    variaciones,
    variacionNeta: deDecimas(netaDecimas),
    mayorAumento,
    mayorDisminucion,
    tasaMedia: Math.round((netaDecimas / (r.length - 1)) * 10) / 100, // m/día, 2 decimales
  };
}

/** Formato es-CO con coma decimal y signo menos tipográfico. */
export function formatear(valor: number, decimales = 1, conSigno = false): string {
  const s = Math.abs(valor).toFixed(decimales).replace('.', ',');
  if (valor < 0) return `−${s}`;
  return conSigno && valor > 0 ? `+${s}` : s;
}
