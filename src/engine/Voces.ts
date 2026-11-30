/**
 * Voces del OVA con SpeechSynthesis, usando EXCLUSIVAMENTE voces locales en español (localService === true).
 * Dos canales independientes: «narrador» (cinemáticas, prioridad) y «asistente» (guía de exploración).
 *  - Nunca hablan a la vez: el narrador interrumpe y cancela al asistente.
 *  - Cada frase se pronuncia por separado y su subtítulo se muestra en sincronía.
 *  - Sin voz instalada (o canal silenciado) los subtítulos siguen avanzando con una duración estimada: jamás bloquea.
 *  - Con dos voces locales se usan voces distintas; con una sola se diferencian por tono y ritmo.
 */
export type Canal = 'narrador' | 'asistente';
export type Tono = 'narrador' | 'nodo' | 'sistema' | 'grabacion' | 'asistente';
const TONOS: Record<Tono, { pitch: number; rate: number }> = {
  narrador: { pitch: 0.55, rate: 0.82 }, nodo: { pitch: 1.3, rate: 1.04 }, sistema: { pitch: 0.95, rate: 0.93 },
  grabacion: { pitch: 0.7, rate: 0.87 }, asistente: { pitch: 1.12, rate: 1.03 },
};
const HOMBRE = /jorge|diego|pablo|enrique|juan|carlos|ra[uú]l|miguel|antonio|male|hombre|[aá]lvaro|andr[eé]s|sergio|luis|david|alonso|tom[aá]s/i;
const MUJER = /m[oó]nica|paulina|helena|laura|sabina|luc[ií]a|elena|mar[ií]a|female|mujer|marisol|carmen|camila|valentina|esperanza|sof[ií]a|catalina|dalia|elvira|paloma|paola/i;

export type SubCb = (canal: Canal, quien: string, texto: string | null) => void;
export interface OpcionesDecir { quien?: string; tono?: Tono; forzar?: boolean }

/** Divide en frases (sin lookbehind para ser compatible con Safari antiguo). */
export function frases(texto: string): string[] {
  const out: string[] = [];
  for (const linea of texto.replace(/[ \t]+/g, ' ').split('\n')) {
    const m = linea.match(/[^.!?…:;]+[.!?…:;]*/g);
    if (m) for (const f of m) { const t = f.trim(); if (t) out.push(t); }
  }
  return out.length ? out : [texto.trim()].filter(Boolean);
}
export const estimarMs = (texto: string, rate = 0.9): number => Math.max(1200, (texto.replace(/\s+/g, ' ').length * 70) / rate);

export class Voces {
  readonly soporte: boolean;
  private lista: SpeechSynthesisVoice[] = [];
  private vN: SpeechSynthesisVoice | null = null; private vA: SpeechSynthesisVoice | null = null;
  vol: Record<Canal, number> = { narrador: 1, asistente: 1 };
  mute: Record<Canal, boolean> = { narrador: false, asistente: false };
  onSub: SubCb = () => { /* sin subtítulos */ };
  hablandoN = false; hablandoA = false;
  private pendN = 0;
  private epoch: Record<Canal, number> = { narrador: 0, asistente: 0 };
  private actual: { canal: Canal; fin: () => void } | null = null;
  private colaN: Promise<unknown> = Promise.resolve();
  private subSeq = 0;
  private ultima: Record<Canal, { texto: string; op: OpcionesDecir }> = { narrador: { texto: '', op: {} }, asistente: { texto: '', op: {} } };

  constructor() {
    this.soporte = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
    if (this.soporte) {
      this.cargar();
      try { speechSynthesis.addEventListener('voiceschanged', () => this.cargar()); } catch { /* navegador sin eventos */ }
    }
  }
  private cargar(): void {
    try {
      this.lista = speechSynthesis.getVoices().filter((v) => v.localService && /^es/i.test(v.lang));
      const hom = this.lista.filter((v) => HOMBRE.test(v.name)), muj = this.lista.filter((v) => MUJER.test(v.name));
      const otras = this.lista.filter((v) => !hom.includes(v) && !muj.includes(v));
      const n = hom[0] ?? otras[0] ?? this.lista[0] ?? null;
      this.vN = n; this.vA = muj.find((v) => v !== n) ?? otras.find((v) => v !== n) ?? this.lista.find((v) => v !== n) ?? n;
    } catch { this.lista = []; this.vN = this.vA = null; }
  }
  /** Descripción para Configuración (honesta: no se afirma voz si no hay). */
  get resumen(): string {
    if (!this.soporte) return 'Este navegador no ofrece síntesis de voz: se usarán solo subtítulos.';
    if (!this.lista.length) return 'No hay voces locales en español instaladas: se usarán solo subtítulos (el juego funciona igual).';
    return `Voces locales en español: ${this.lista.length}. Narrador: ${this.vN?.name ?? '—'} · Asistente: ${this.vA?.name ?? '—'}${this.vN === this.vA ? ' (misma voz, diferenciada por tono y ritmo)' : ''}.`;
  }
  get hayVoz(): boolean { return this.soporte && !!this.vN; }
  get ocupadoNarrador(): boolean { return this.hablandoN || this.pendN > 0; }
  fijar(canal: Canal, vol: number, mute: boolean): void { this.vol[canal] = Math.max(0, Math.min(1, vol)); this.mute[canal] = mute; if (this.actual?.canal === canal && (mute || vol <= 0.01)) { try { speechSynthesis.cancel(); } catch { /* */ } } }

  private pronunciar(frase: string, canal: Canal, tono: Tono): Promise<void> {
    return new Promise((res) => {
      const t = TONOS[tono], voz = canal === 'narrador' ? this.vN : this.vA, est = estimarMs(frase, t.rate);
      let hecho = false; let tm: ReturnType<typeof setTimeout> | undefined;
      const fin = () => { if (hecho) return; hecho = true; if (tm) clearTimeout(tm); if (this.actual?.fin === fin) this.actual = null; res(); };
      this.actual = { canal, fin };
      const audible = this.soporte && !!voz && !this.mute[canal] && this.vol[canal] > 0.01;
      if (audible) {
        try {
          const u = new SpeechSynthesisUtterance(frase); u.voice = voz; u.lang = voz!.lang || 'es-ES'; u.pitch = t.pitch; u.rate = t.rate; u.volume = this.vol[canal];
          u.onend = fin; u.onerror = fin; speechSynthesis.speak(u); tm = setTimeout(fin, est * 2.6 + 2500);
        } catch { tm = setTimeout(fin, est); }
      } else tm = setTimeout(fin, est);
    });
  }
  private mostrar(canal: Canal, quien: string, texto: string | null): void { const s = ++this.subSeq; this.onSub(canal, quien, texto); if (texto === null) return; void s; }
  private ocultarTras(canal: Canal, quien: string, ms: number): void { const s = this.subSeq; setTimeout(() => { if (s === this.subSeq) this.onSub(canal, quien, null); }, ms); }

  /** Narrador: se encola, tiene prioridad y detiene al asistente. Resuelve true si terminó, false si se canceló. */
  decirNarrador(texto: string, op: OpcionesDecir = {}): Promise<boolean> {
    const tk = this.epoch.narrador, tono = op.tono ?? 'narrador', quien = op.quien ?? 'Narrador';
    this.ultima.narrador = { texto, op }; this.pendN++; this.cancelar('asistente');
    const prev = this.colaN;
    const p = (async () => {
      await prev.catch(() => { /* */ });
      let ok = true;
      try {
        if (tk !== this.epoch.narrador) { ok = false; return false; }
        this.hablandoN = true;
        for (const f of frases(texto)) {
          if (tk !== this.epoch.narrador) { ok = false; break; }
          this.mostrar('narrador', quien, f); await this.pronunciar(f, 'narrador', tono);
        }
        if (tk !== this.epoch.narrador) ok = false;
        return ok;
      } finally { this.pendN = Math.max(0, this.pendN - 1); this.hablandoN = this.pendN > 0 && ok ? true : false; if (ok) this.ocultarTras('narrador', quien, 900); }
    })();
    this.colaN = p; return p;
  }

  /** Asistente: una sola voz a la vez; no habla si el narrador está activo o pendiente. */
  async decirAsistente(texto: string, op: OpcionesDecir = {}): Promise<boolean> {
    if (this.ocupadoNarrador) return false;
    if (this.hablandoA) { if (!op.forzar) return false; this.cancelar('asistente'); }
    const tk = ++this.epoch.asistente, quien = op.quien ?? 'Asistente'; this.ultima.asistente = { texto, op };
    this.hablandoA = true;
    try {
      for (const f of frases(texto)) {
        if (tk !== this.epoch.asistente || this.ocupadoNarrador) return false;
        this.mostrar('asistente', quien, f); await this.pronunciar(f, 'asistente', op.tono ?? 'asistente');
      }
      if (tk !== this.epoch.asistente) return false;
      this.ocultarTras('asistente', quien, 1600); return true;
    } finally { if (tk === this.epoch.asistente) this.hablandoA = false; }
  }

  repetir(canal: Canal): Promise<boolean> { const u = this.ultima[canal]; if (!u.texto) return Promise.resolve(false); return canal === 'narrador' ? this.decirNarrador(u.texto, u.op) : this.decirAsistente(u.texto, { ...u.op, forzar: true }); }

  /** Cancela narraciones pendientes (cambio de capítulo, omitir escena, abandonar actividad, volver al menú). */
  cancelar(canal?: Canal): void {
    const cs: Canal[] = canal ? [canal] : ['narrador', 'asistente'];
    for (const c of cs) { this.epoch[c]++; if (c === 'narrador') { this.pendN = 0; this.hablandoN = false; this.colaN = Promise.resolve(); } else this.hablandoA = false; }
    if (this.actual && cs.includes(this.actual.canal)) { try { speechSynthesis.cancel(); } catch { /* */ } this.actual.fin(); }
    for (const c of cs) this.onSub(c, '', null);
  }
  detener(): void { this.cancelar(); }
  pausar(v: boolean): void { if (!this.soporte) return; try { if (v) speechSynthesis.pause(); else speechSynthesis.resume(); } catch { /* */ } }
  probar(canal: Canal): Promise<boolean> {
    return canal === 'narrador'
      ? this.decirNarrador('Esto es una prueba de la voz del narrador. Los archivos del CES-07 guardan más de lo que parece.', { quien: 'Narrador (prueba)' })
      : this.decirAsistente('Esto es una prueba de la voz del asistente. Sigue la ruta iluminada hasta el objetivo.', { quien: 'Asistente (prueba)', forzar: true });
  }
}
