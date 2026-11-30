/**
 * Controlador vehicular sencillo (modelo de bicicleta cinemático, sin motor de física).
 * Sistema de coordenadas del juego: el vehículo avanza hacia (sin yaw, cos yaw); yaw positivo = giro a la izquierda.
 * Colisiones básicas con tres círculos (morro, centro, cola) contra obstáculos que aporta quien lo use.
 * Sin dependencias de Three.js ni del DOM: se puede probar en Node.
 */
export interface MandosVehiculo { /** −1…1: negativo = freno / marcha atrás. */ acel: number; /** −1…1: positivo = izquierda. */ giro: number; mano: boolean }
export interface EntornoVehiculo {
  /** ¿Un círculo (x, z, r) choca con algo sólido? */ choca: (x: number, z: number, r: number) => boolean;
  /** Distancia lateral del punto al eje de la carretera. */ distVia: (x: number, z: number) => number;
}
export const VEH = { vMax: 14.5, vMaxFuera: 7, marchaAtras: 4.5, aceleracion: 6.2, freno: 13, manoFreno: 9, distancia: 2.7, radio: 1.0, semiAncho: 6.2, anguloMax: 0.62 } as const;

export class ControlVehiculo {
  x = 0; z = 0; yaw = 0; v = 0; volante = 0;
  /** Intensidad (0–1) del último choque; el consumidor la pone a 0 tras reaccionar. */ golpe = 0;
  /** Segundos acelerando sin avanzar. */ tAtasco = 0; atascado = false; fueraDeVia = false;

  colocar(x: number, z: number, yaw: number): void { this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.volante = 0; this.tAtasco = 0; this.atascado = false; this.golpe = 0; }
  get kmh(): number { return Math.abs(this.v) * 3.6; }
  get dirX(): number { return Math.sin(this.yaw); }
  get dirZ(): number { return Math.cos(this.yaw); }

  private chocaEn(x: number, z: number, yaw: number, e: EntornoVehiculo): boolean {
    const sx = Math.sin(yaw), cz = Math.cos(yaw);
    for (const o of [1.35, 0, -1.35]) if (e.choca(x + sx * o, z + cz * o, VEH.radio)) return true;
    return false;
  }

  /** Si quedó encajado dentro de un obstáculo (p. ej. tras recolocarlo o por una puerta que se cierra), lo saca al punto libre más cercano. */
  private desencajar(e: EntornoVehiculo): void {
    for (let d = 0.3; d <= 5; d += 0.3) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d;
      if (!this.chocaEn(x, z, this.yaw, e)) { this.x = x; this.z = z; this.v = 0; return; }
    }
  }
  /**
   * Avance con sub-pasos: ningún paso desplaza más de ~0,3 m, menos que el hueco mínimo entre un obstáculo y el radio del vehículo,
   * así que no se atraviesa nada ni a máxima velocidad ni con fotogramas lentos.
   */
  actualizar(dt: number, m: MandosVehiculo, e: EntornoVehiculo): void {
    dt = Math.min(dt, 0.05); if (dt <= 0) return;
    const n = Math.max(1, Math.min(5, Math.ceil((Math.abs(this.v) * dt) / 0.3))), h = dt / n;
    for (let i = 0; i < n; i++) this.paso(h, m, e);
  }
  private paso(dt: number, m: MandosVehiculo, e: EntornoVehiculo): void {
    if (this.chocaEn(this.x, this.z, this.yaw, e)) this.desencajar(e);
    this.fueraDeVia = e.distVia(this.x, this.z) > VEH.semiAncho;
    const vmax = this.fueraDeVia ? VEH.vMaxFuera : VEH.vMax;
    // --- velocidad longitudinal ---
    let v = this.v;
    if (m.acel > 0.05) {
      if (v < -0.2) v += VEH.freno * dt;
      else v += VEH.aceleracion * m.acel * (1 - Math.pow(Math.max(0, Math.min(1, v / vmax)), 2)) * dt;
    } else if (m.acel < -0.05) {
      if (v > 0.3) v -= VEH.freno * -m.acel * dt;
      else v -= 3.4 * -m.acel * (1 - Math.max(0, Math.min(1, -v / VEH.marchaAtras))) * dt;
    } else {
      const roce = (1.4 + 0.012 * v * v) * dt; v = Math.abs(v) <= roce ? 0 : v - Math.sign(v) * roce;
    }
    if (m.mano) { const f = VEH.manoFreno * dt; v = Math.abs(v) <= f ? 0 : v - Math.sign(v) * f; }
    if (v > vmax) v = Math.max(vmax, v - 6 * dt);
    v = Math.max(-VEH.marchaAtras, v);
    // --- dirección ---
    this.volante += (Math.max(-1, Math.min(1, m.giro)) - this.volante) * (1 - Math.exp(-8 * dt));
    const ang = this.volante * VEH.anguloMax / (1 + 0.075 * Math.abs(v));
    const yaw = this.yaw + (v / VEH.distancia) * Math.tan(ang) * dt;
    // --- movimiento con colisiones ---
    const nx = this.x + Math.sin(yaw) * v * dt, nz = this.z + Math.cos(yaw) * v * dt;
    if (!this.chocaEn(nx, nz, yaw, e)) { this.x = nx; this.z = nz; this.yaw = yaw; this.v = v; }
    else {
      // roce: intenta avanzar la mitad o la cuarta parte (desliza junto al obstáculo); si no cabe, gira sin avanzar o rebota
      let ok = false;
      for (const f of [0.5, 0.25]) { const px = this.x + (nx - this.x) * f, pz = this.z + (nz - this.z) * f; if (!this.chocaEn(px, pz, yaw, e)) { this.x = px; this.z = pz; this.yaw = yaw; this.v = v * 0.55; ok = true; break; } }
      if (Math.abs(v) > 2.5) this.golpe = Math.max(this.golpe, Math.min(1, Math.abs(v) / 9));
      if (!ok) { if (!this.chocaEn(this.x, this.z, yaw, e)) this.yaw = yaw; this.golpe = Math.max(this.golpe, Math.min(1, Math.abs(v) / 9)); this.v = Math.abs(v) < 1.2 ? 0 : -v * 0.3; }
    }
    // --- atasco ---
    if (Math.abs(m.acel) > 0.3 && Math.abs(this.v) < 0.35) this.tAtasco += dt; else this.tAtasco = Math.max(0, this.tAtasco - dt * 2);
    this.atascado = this.tAtasco > 3.5;
  }
}
