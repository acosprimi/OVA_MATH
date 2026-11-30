/**
 * FUENTE ÚNICA de datos matemáticos (README y Documento 2 §3).
 * Ningún otro módulo puede copiar estas cifras: todo se calcula desde aquí.
 * Son datos SIMULADOS con fines educativos; NO son mediciones del río Sinú.
 */
export interface Registro {
  readonly dia: string;
  readonly nivel: number; // metros
}

export interface Dataset {
  readonly id: string;
  readonly unidad: 'm';
  readonly simulado: true;
  readonly aviso: string;
  readonly registros: readonly Registro[];
}

export const DATASET_DISENO: Dataset = Object.freeze({
  id: 'serie-diseno-v1',
  unidad: 'm',
  simulado: true,
  aviso: 'Datos simulados con fines educativos; no son mediciones reales del río Sinú.',
  registros: Object.freeze([
    Object.freeze({ dia: 'Lunes', nivel: 2.4 }),
    Object.freeze({ dia: 'Martes', nivel: 2.8 }),
    Object.freeze({ dia: 'Miércoles', nivel: 3.3 }),
    Object.freeze({ dia: 'Jueves', nivel: 3.0 }),
    Object.freeze({ dia: 'Viernes', nivel: 3.6 }),
    Object.freeze({ dia: 'Sábado', nivel: 3.2 }),
    Object.freeze({ dia: 'Domingo', nivel: 2.7 }),
  ]),
}) as Dataset;

/* ---------- Series auxiliares (también SIMULADAS; la serie original NO se modifica) ---------- */
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;

function serie(id: string, valores: readonly number[], aviso = 'Serie hipotética simulada para práctica; no son mediciones reales.'): Dataset {
  return Object.freeze({
    id,
    unidad: 'm',
    simulado: true,
    aviso,
    registros: Object.freeze(valores.map((nivel, i) => Object.freeze({ dia: DIAS[i] as string, nivel }))),
  }) as Dataset;
}

/** Diagnóstico inicial (prólogo). Propiedades comparables a las de la serie original. */
export const SERIE_DIAGNOSTICO: Dataset = serie('serie-diagnostico-v1', [1.6, 2.0, 2.2, 1.8, 2.6, 2.4, 2.0]);
/** Verificación final (capítulo 6): otra serie con propiedades comparables, no una repetición literal. */
export const SERIE_FINAL: Dataset = serie('serie-final-v1', [1.9, 2.5, 2.2, 3.0, 3.4, 2.9, 2.5]);
/** Práctica de mantenimiento (incluye intervalos sin cambio). */
export const SERIE_MANTENIMIENTO: Dataset = serie('serie-mantenimiento-v1', [3.0, 3.0, 2.8, 2.8, 3.1]);
export const NOMBRES_DIAS: readonly string[] = DIAS;
