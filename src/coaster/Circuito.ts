import { DATASET_DISENO, type Dataset } from './Dataset';
import { Riel } from './Riel';

/**
 * Parámetros del circuito del CES-07 (Doc. 6 §6): sale del hangar, atraviesa el vacío del atrio,
 * pasa junto a la galería y termina en la plataforma de llegada. La ruta solo define la PLANTA.
 */
export const RUTA_CIRCUITO: ReadonlyArray<readonly [number, number]> = [
  [41.5, 0], [34, 0], [26, 0], [18, 0], [11, 2.5], [4, 6.2], [-4, 6.6], [-9.5, 1.8],
  [-8.2, -4.6], [-3.5, -8], [-6.5, -10.4], [-10, -10.5],
];

/** Transformación vertical constante: Domingo (2,7 m) → 4,5 m (nivel de la galería); 4 m de riel por metro de nivel. */
export const ESCALA_RIEL = 4;
export const NIVEL_REF = 2.7;
export const Y_REF = 4.5;

export function crearRiel(ds: Dataset = DATASET_DISENO): Riel {
  return new Riel(ds, { ruta: RUTA_CIRCUITO, escala: ESCALA_RIEL, nivelRef: NIVEL_REF, yRef: Y_REF });
}
