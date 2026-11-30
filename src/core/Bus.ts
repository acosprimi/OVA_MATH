/**
 * Capa de comunicación entre las actividades HTML y los mecanismos 3D.
 * Las actividades EMITEN eventos de vista previa (punto colocado, niveles de depósitos…) y los mecanismos 3D los
 * REPRESENTAN. No contiene cálculos matemáticos: el motor sigue siendo el de pedagogy/MathEngine y las actividades.
 */
export type EventoVivo =
  | { t: 'punto'; dia: number; nivel: number }                     // vista previa en la mesa de trazado (no es un intento)
  | { t: 'tanques'; v: number[] }                                 // niveles 0–1 de los depósitos
  | { t: 'paso'; act: string; paso: string; ok: boolean }         // paso verificado por el estudiante
  | { t: 'registro'; i: number }
  | { t: 'carrito'; fase: 'prep' | 'inicio' | 'fin' }
  | { t: 'mt'; n: number }                                        // módulos colocados en vivo en el panel de mantenimiento
  | { t: 'capitulo'; n: number };

type Oyente = (e: EventoVivo) => void;
const oyentes = new Set<Oyente>();

export const Bus = {
  on(f: Oyente): () => void { oyentes.add(f); return () => oyentes.delete(f); },
  emit(e: EventoVivo): void { for (const f of [...oyentes]) { try { f(e); } catch (err) { console.error(err); } } },
  limpiar(): void { oyentes.clear(); },
};
