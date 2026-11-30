/**
 * Método de entrada activo: teclado y ratón o táctil.
 * La decisión NO depende del ancho de pantalla. Parte de las capacidades del dispositivo (puntero principal grueso y sin hover = móvil o
 * tableta) y se corrige con eventos reales: un toque activa los controles táctiles; el teclado o el movimiento del ratón los ocultan.
 * Cubre portátiles con pantalla táctil (arrancan en teclado y ratón) y móviles con teclado o ratón externos (cambian al usarlos).
 * Con la preferencia «teclado» o «táctil» la elección es fija.
 */
export type PrefControles = 'auto' | 'teclado' | 'tactil';
export type MetodoEntrada = 'teclado' | 'tactil';

interface VentanaLike {
  matchMedia?: (q: string) => { matches: boolean };
  addEventListener: (t: string, f: (e: never) => void, o?: unknown) => void;
  navigator?: { maxTouchPoints?: number };
}

export class Entrada {
  actual: MetodoEntrada;
  private pref: PrefControles = 'auto';
  private ultimoToque = -1e9;
  private oyentes: Array<(m: MetodoEntrada) => void> = [];

  constructor(private readonly win: VentanaLike = window as unknown as VentanaLike, pref: PrefControles = 'auto', private readonly reloj: () => number = () => Date.now()) {
    this.actual = Entrada.detectar(win);
    this.fijarPreferencia(pref);
    const marcarToque = () => { this.ultimoToque = this.reloj(); };
    win.addEventListener('pointerdown', ((e: PointerEvent) => {
      if (e.pointerType === 'touch') { marcarToque(); this.proponer('tactil'); }
      else if (e.pointerType === 'mouse' && this.reloj() - this.ultimoToque > 700) this.proponer('teclado');
    }) as (e: never) => void, { capture: true, passive: true });
    win.addEventListener('pointermove', ((e: PointerEvent) => {
      if (e.pointerType === 'touch') { marcarToque(); return; }
      if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && this.reloj() - this.ultimoToque > 700) this.proponer('teclado');
    }) as (e: never) => void, { capture: true, passive: true });
    win.addEventListener('keydown', ((e: KeyboardEvent) => {
      // Los teclados virtuales del sistema envían códigos vacíos o «Unidentified»: no cuentan como teclado físico.
      if (!e.code || e.code === 'Unidentified' || e.isTrusted === false) return;
      this.proponer('teclado');
    }) as (e: never) => void, { capture: true });
  }

  /** Capacidades del dispositivo: móvil/tableta (puntero principal grueso y sin hover) → táctil; en otro caso teclado y ratón. */
  static detectar(win: Pick<VentanaLike, 'matchMedia' | 'navigator'>): MetodoEntrada {
    const mm = (q: string): boolean => win.matchMedia?.(q).matches ?? false;
    const grueso = mm('(pointer: coarse)'), fino = mm('(any-pointer: fine)'), hover = mm('(hover: hover)');
    if (grueso && (!hover || !fino)) return 'tactil';
    if (!win.matchMedia && (win.navigator?.maxTouchPoints ?? 0) > 0) return 'tactil';
    return 'teclado';
  }

  get preferencia(): PrefControles { return this.pref; }
  get tactil(): boolean { return this.actual === 'tactil'; }
  get automatico(): boolean { return this.pref === 'auto'; }

  /** Cambia la preferencia. «auto» vuelve a la detección por capacidades. */
  fijarPreferencia(p: PrefControles): void {
    this.pref = p;
    this.aplicar(p === 'auto' ? Entrada.detectar(this.win) : p);
  }
  /** Sugerencia nacida de un evento real; solo se acepta en modo automático. */
  private proponer(m: MetodoEntrada): void { if (this.pref === 'auto') this.aplicar(m); }
  private aplicar(m: MetodoEntrada): void {
    const cambio = m !== this.actual; this.actual = m;
    if (typeof document !== 'undefined' && document.body) { document.body.classList.toggle('tactil', m === 'tactil'); document.body.classList.toggle('teclado', m === 'teclado'); }
    if (cambio) for (const f of this.oyentes) f(m);
  }
  alCambiar(f: (m: MetodoEntrada) => void): void { this.oyentes.push(f); }
}
