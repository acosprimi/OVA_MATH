/** Audio de prueba generado por código (sin archivos). Solo se activa tras un gesto del usuario. */
export class AudioFx {
  private ctx: AudioContext | null = null;
  estado: 'sin-activar' | 'activo' | 'no-disponible' = 'sin-activar';

  /** Debe llamarse desde un manejador de toque/clic. Devuelve el estado real del AudioContext. */
  async activar(): Promise<string> {
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) { this.estado = 'no-disponible'; return 'Este navegador no ofrece Web Audio.'; }
      this.ctx ??= new Ctor();
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      this.estado = this.ctx.state === 'running' ? 'activo' : 'sin-activar';
      if (this.estado === 'activo') this.pitido([523.25, 659.25, 783.99]);
      return this.estado === 'activo' ? 'Sonido activo.' : `AudioContext en estado «${this.ctx.state}».`;
    } catch (e) {
      this.estado = 'no-disponible';
      return `Audio no disponible: ${String(e).slice(0, 80)}`;
    }
  }

  pitido(notas: number[], dur = 0.14): void {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    notas.forEach((f, i) => {
      const t = c.currentTime + i * dur;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + dur + 0.02);
    });
  }
}
