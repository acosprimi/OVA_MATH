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
