import type { Riel } from './Riel';

/**
 * Controlador del carrito (Doc. 4 §6.5): distancia recorrida, velocidad, aceleración, frenado y tangente.
 * La velocidad NO modifica los datos matemáticos. Sin dependencias de Three.js (probable en Node).
 */
export type ModoCarrito = 'guiado' | 'manual';
export interface EntradaCarrito { acelerar: boolean; frenar: boolean }

export class ControlCarrito {
  s = 0;
  v = 0;
  modo: ModoCarrito = 'guiado';
  pausa = false;
  fin = false;
  /** Velocidad objetivo del modo guiado (m/s), ajustable. */
  velGuiada = 5.5;
  readonly velMax = 10;
  /** Frenado progresivo en los puntos matemáticamente relevantes (los siete registros originales). */
  readonly freno = { vGuiado: 1.7, vManual: 3.2, decel: 1.5 };
  /**
   * Velocidad máxima permitida en la posición s: v² = vReg² + 2·a·d (d = distancia al registro más cercano).
   * Es decir, una desaceleración constante y cómoda al acercarse a cada registro y una aceleración gradual al alejarse.
   * Solo afecta a la velocidad del carrito, nunca a la forma del riel ni a los datos.
   */
  limiteRegistro(s: number, vReg: number): number {
    let d = Infinity; for (const so of this.riel.sOriginal) d = Math.min(d, Math.abs(s - so));
    return Math.sqrt(vReg * vReg + 2 * this.freno.decel * d);
  }
  constructor(readonly riel: Riel) {}

  reiniciar(modo: ModoCarrito): void { this.s = 0; this.v = 0; this.fin = false; this.pausa = false; this.modo = modo; }

  /** Parámetro de tiempo (día) en la posición actual: 0 = lunes … 6 = domingo. */
  get dia(): number { return this.riel.en(this.s).t; }

  actualizar(dt: number, entrada: EntradaCarrito = { acelerar: false, frenar: false }): void {
    if (this.pausa || this.fin) return;
    const resto = this.riel.longitud - this.s;
    if (this.modo === 'guiado') {
      let vt = Math.min(this.velGuiada, this.limiteRegistro(this.s, this.freno.vGuiado));
      vt = Math.min(vt, Math.sqrt(2 * 2.5 * Math.max(resto, 0)) + 0.35); // frenado suave al llegar
      const dv = vt - this.v;
      this.v += Math.max(-4 * dt, Math.min(2.2 * dt, dv));
    } else {
      const m = this.riel.en(this.s);
      const pendiente = m.ty; // >0 sube
      let a = -9.8 * pendiente * 0.3; // la gravedad ayuda o frena un poco
      if (entrada.acelerar) a += 4.2;
      if (entrada.frenar) a -= 9;
      else if (!entrada.acelerar) a -= 1.1;
      this.v = Math.max(0, Math.min(this.velMax, this.v + a * dt));
      const lim = this.limiteRegistro(this.s, this.freno.vManual); if (this.v > lim) this.v = Math.max(lim, this.v - 6 * dt); // freno asistido y progresivo
      if (this.v < 0.0001 && !entrada.acelerar) this.v = 0;
      if (resto < this.v * this.v / (2 * 6) && !entrada.frenar && resto < 4) this.v = Math.max(this.v - 5 * dt, 0.6); // tope amortiguado
    }
    this.s = Math.min(this.riel.longitud, this.s + this.v * dt);
    if (this.s >= this.riel.longitud - 0.02 || (resto < 0.4 && this.v < 0.7 && this.modo === 'guiado')) { this.s = this.riel.longitud; this.v = 0; this.fin = true; }
  }
}
