/**
 * Audio 100 % generado por código (sin archivos): ambiente (zumbido eléctrico, ventilación, lluvia), música ambiental
 * discreta y efectos (interfaz, pasos, puertas, carrito). Solo se activa tras un gesto del usuario (política de Android).
 */
export class AudioFx {
  private ctx: AudioContext | null = null;
  private master!: GainNode; private gAmb!: GainNode; private gMus!: GainNode; private gFx!: GainNode; private gLluvia!: GainNode; private gRiel!: GainNode; private gMaq!: GainNode;
  private ch: Record<string, number> = { musica: 1, ambiente: 1, efectos: 1, maquinaria: 1 }; private mu: Record<string, boolean> = {};
  private k(n: string): number { return this.mu[n] ? 0 : (this.ch[n] ?? 1); }
  private buffer: AudioBuffer | null = null;
  estado: 'sin-activar' | 'activo' | 'no-disponible' = 'sin-activar';
  musica = true; efectos = true; volumen = 0.8;
  private tMus = 0;

  async activar(): Promise<string> {
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) { this.estado = 'no-disponible'; return 'Este navegador no ofrece Web Audio.'; }
      if (!this.ctx) { this.ctx = new Ctor(); this.montar(); }
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      this.estado = this.ctx.state === 'running' ? 'activo' : 'sin-activar';
      this.aplicar();
      return this.estado === 'activo' ? 'Audio activo.' : 'El audio sigue en pausa; toca de nuevo.';
    } catch (e) { this.estado = 'no-disponible'; return `Audio no disponible: ${String(e).slice(0, 60)}`; }
  }

  private ruido(): AudioBuffer {
    const c = this.ctx!; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  private montar(): void {
    const c = this.ctx!;
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination);
    this.gAmb = c.createGain(); this.gMus = c.createGain(); this.gFx = c.createGain(); this.gLluvia = c.createGain(); this.gRiel = c.createGain(); this.gMaq = c.createGain(); this.gMaq.gain.value = 0.5; this.gMaq.connect(this.master);
    this.gAmb.gain.value = 0.18; this.gMus.gain.value = 0.16; this.gFx.gain.value = 0.5; this.gLluvia.gain.value = 0.0; this.gRiel.gain.value = 0;
    [this.gAmb, this.gMus, this.gFx, this.gLluvia, this.gRiel].forEach((g) => g.connect(this.master));
    this.buffer = this.ruido();
    // zumbido eléctrico (50/100 Hz) + resonancia industrial
    for (const [f, g] of [[50, 0.5], [100.4, 0.25], [151, 0.08]] as const) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const gg = c.createGain(); gg.gain.value = g; o.connect(gg).connect(this.gAmb); o.start(); }
    // ventilación: ruido filtrado con modulación lenta
    const nv = c.createBufferSource(); nv.buffer = this.buffer; nv.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.6; const gv = c.createGain(); gv.gain.value = 0.35;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.11; const lg = c.createGain(); lg.gain.value = 0.15; lfo.connect(lg).connect(gv.gain); lfo.start();
    nv.connect(bp).connect(gv).connect(this.gAmb); nv.start();
    // lluvia exterior
    const nl = c.createBufferSource(); nl.buffer = this.buffer; nl.loop = true; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800; nl.connect(hp).connect(this.gLluvia); nl.start();
    // rumor del carrito sobre el riel
    const nr = c.createBufferSource(); nr.buffer = this.buffer; nr.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; nr.connect(lp).connect(this.gRiel); nr.start();
  }
  private aplicar(): void {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.volumen, t, 0.05);
    this.gMus.gain.setTargetAtTime(this.musica ? 0.16 * this.k('musica') : 0, t, 0.3);
    this.gFx.gain.setTargetAtTime(this.efectos ? 0.5 * this.k('efectos') : 0, t, 0.05);
    this.gAmb.gain.setTargetAtTime((this.efectos ? 0.18 : 0.05) * this.k('ambiente'), t, 0.3);
    this.gMaq.gain.setTargetAtTime(0.5 * this.k('maquinaria'), t, 0.05);
  }
  /** Canal independiente: musica · ambiente · efectos · maquinaria (el narrador y el asistente se gestionan en Voces). */
  canal(n: 'musica' | 'ambiente' | 'efectos' | 'maquinaria', vol: number, mute: boolean): void { this.ch[n] = Math.max(0, Math.min(1, vol)); this.mu[n] = mute; this.aplicar(); }
  /** Sonido de maquinaria (servo, pistón, válvula) por el canal de maquinaria. */
  maq(f0 = 140, f1 = 90, dur = 0.35, vol = 0.18): void {
    if (!this.ctx || this.estado !== 'activo') return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.gMaq); o.start(t); o.stop(t + dur + 0.05);
  }
  ajustes(musica: boolean, efectos: boolean, volumen = this.volumen): void { this.musica = musica; this.efectos = efectos; this.volumen = Math.max(0, Math.min(1, volumen)); this.aplicar(); }
  /** Suspende o reanuda el contexto (pestaña oculta, bitácora, etc.) para ahorrar batería. */
  suspender(v: boolean): void { if (!this.ctx) return; try { if (v && this.ctx.state === 'running') void this.ctx.suspend(); else if (!v && this.ctx.state === 'suspended' && this.estado === 'activo') void this.ctx.resume(); } catch { /* sin audio */ } }
  /** Zona actual: la lluvia se oye con fuerza en el exterior y amortiguada dentro. */
  setZona(z: string | null): void { if (!this.ctx) return; const v = z === 'exterior' ? 0.12 : z === 'vestibulo' ? 0.05 : z === 'atrio' ? 0.025 : 0; this.gLluvia.gain.setTargetAtTime(this.efectos ? v * this.k('ambiente') : 0, this.ctx.currentTime, 0.4); }
  /** Motor del todoterreno (canal «maquinaria»): vel 0–1 y acelerador 0–1; vel < 0 lo apaga. Se genera por código. */
  private motorN: { o1: OscillatorNode; o2: OscillatorNode; f: BiquadFilterNode; g: GainNode } | null = null;
  motor(vel: number, acel = 0): void {
    if (!this.ctx || this.estado !== 'activo') return; const c = this.ctx, t = c.currentTime;
    if (vel < 0) { if (this.motorN) this.motorN.g.gain.setTargetAtTime(0, t, 0.15); return; }
    if (!this.motorN) {
      const o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 14; f.type = 'lowpass'; g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g).connect(this.gMaq); o1.start(); o2.start(); this.motorN = { o1, o2, f, g };
    }
    const m = this.motorN, fr = 36 + vel * 92 + acel * 9; m.o1.frequency.setTargetAtTime(fr, t, 0.08); m.o2.frequency.setTargetAtTime(fr * 0.5, t, 0.08); m.f.frequency.setTargetAtTime(240 + vel * 1100 + acel * 300, t, 0.1);
    m.g.gain.setTargetAtTime(this.efectos ? (0.05 + 0.07 * vel + 0.03 * acel) * this.k('maquinaria') : 0, t, 0.1);
  }
  /** Choque del vehículo (f = 0–1). */
  impacto(f = 0.5): void { this.golpe(0.3, 420, 0.3 * f + 0.05); this.tono(130, 48, 0.22, 'square', 0.12 * f + 0.03); }
  rumble(vel: number): void { if (!this.ctx) return; this.gRiel.gain.setTargetAtTime(this.efectos ? Math.min(0.4, vel * 0.04) * this.k('maquinaria') : 0, this.ctx.currentTime, 0.1); }

  private tono(f0: number, f1: number, dur: number, tipo: OscillatorType = 'sine', vol = 0.3, ret = 0): void {
    if (!this.ctx || this.estado !== 'activo') return; const c = this.ctx, t = c.currentTime + ret;
    const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.gFx); o.start(t); o.stop(t + dur + 0.05);
  }
  private golpe(dur: number, freq: number, vol: number): void {
    if (!this.ctx || this.estado !== 'activo' || !this.buffer) return; const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.buffer; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; const g = c.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(this.gFx); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  /** Colchón armónico (canal de música). */
  private pad(fs: number[], dur: number, vol = 0.55, tipo: OscillatorType = 'sine', ret = 0): void {
    if (!this.ctx || this.estado !== 'activo' || !this.musica) return; const c = this.ctx, t = c.currentTime + ret;
    for (const f of fs) {
      const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = tipo; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol / fs.length, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(this.gMus); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  /** Piezas breves para las cinemáticas: se generan por código (sin archivos) y respetan el canal «Música». */
  cine(t: 'misterio' | 'esperanza' | 'tension' | 'revelacion' | 'calma' | 'activacion'): void {
    switch (t) {
      case 'misterio': this.pad([110, 130.8, 164.8], 9, 1); this.pad([55], 9, 0.8); break;
      case 'calma': this.pad([130.8, 196, 246.9], 9, 0.9); break;
      case 'esperanza': this.pad([130.8, 196, 261.6, 329.6], 9, 1); this.pad([523.3], 5, 0.25, 'triangle', 1.5); break;
      case 'tension': this.pad([87.3, 92.5, 130.8], 8, 1, 'triangle'); this.latido(); break;
      case 'revelacion': this.pad([98, 146.8, 185, 196], 11, 1.1, 'sawtooth'); this.pad([49], 11, 0.9); break;
      case 'activacion': this.tono(110, 440, 1.4, 'sawtooth', 0.08); this.pad([146.8, 220, 293.7], 8, 0.9, 'triangle', 0.6); break;
    }
  }
  /** Latido grave (dos golpes). */
  latido(): void { this.tono(62, 38, 0.22, 'sine', 0.35); this.tono(58, 36, 0.26, 'sine', 0.28, 0.22); }
  clic(): void { this.tono(660, 880, 0.07, 'triangle', 0.18); }
  ok(): void { this.tono(520, 660, 0.12, 'triangle', 0.25); this.tono(780, 990, 0.18, 'triangle', 0.25, 0.1); }
  mal(): void { this.tono(220, 150, 0.28, 'sawtooth', 0.14); }
  paso(): void { this.golpe(0.08, 700, 0.18); }
  puerta(): void { this.tono(90, 50, 0.7, 'sawtooth', 0.12); this.golpe(0.5, 500, 0.2); }
  notificar(): void { this.tono(440, 440, 0.1, 'sine', 0.2); this.tono(660, 660, 0.14, 'sine', 0.2, 0.12); }
  salto(): void { this.tono(260, 520, 0.14, 'triangle', 0.15); }
  /** Música ambiental discreta y generativa (acordes lentos). */
  actualizar(dt: number): void {
    if (!this.ctx || this.estado !== 'activo' || !this.musica) return;
    this.tMus -= dt; if (this.tMus > 0) return; this.tMus = 7.5;
    const c = this.ctx, t = c.currentTime; const base = [110, 98, 130.8, 123.5][Math.floor(Math.random() * 4)]!;
    for (const [mult, v] of [[1, 0.5], [1.5, 0.3], [2.0, 0.22], [2.4, 0.12]] as const) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = base * mult; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 3); g.gain.linearRampToValueAtTime(0.0001, t + 8);
      o.connect(g).connect(this.gMus); o.start(t); o.stop(t + 8.2);
    }
  }
}
