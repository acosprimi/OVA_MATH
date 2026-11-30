/**
 * Capa de entrada independiente (Doc. 4 §9): teclado, ratón y táctil → acciones comunes.
 * Ejes de movimiento, giro de cámara, saltar/correr, pulsos (interactuar, pausa, mapa, bitácora, cámara) y mandos del carrito.
 */
export interface ElementosInput {
  joystick: HTMLElement; zonaCamara: HTMLElement; canvas: HTMLElement;
  btnSaltar: HTMLElement; btnCorrer: HTMLElement; btnInteractuar: HTMLElement; btnAcel: HTMLElement; btnFreno: HTMLElement;
  /** Mandos táctiles de conducción (solo existen y se muestran durante el viaje en todoterreno). */
  conduccion?: { izq: HTMLElement; der: HTMLElement; acel: HTMLElement; freno: HTMLElement; mano: HTMLElement };
}
export class Input {
  moveX = 0; moveY = 0; yawDelta = 0; pitchDelta = 0; saltar = false; correr = false;
  acelerar = false; frenar = false; activo = true;
  private teclas = new Set<string>();
  private pulsos = new Set<string>();
  private joyId: number | null = null; private camId: number | null = null;
  private camLast = { x: 0, y: 0 };
  private joyX = 0; private joyY = 0; private correrToggle = false;
  private joyEl: HTMLElement; private knob: HTMLElement; private btnCorrer: HTMLElement;
  private bAcel = false; private bFreno = false;
  /** Conducción: acelerador −1…1 (negativo = freno/reversa), giro −1…1 (positivo = izquierda), freno de mano. */
  vAcel = 0; vGiro = 0; vMano = false;
  private tc = { izq: false, der: false, acel: false, freno: false, mano: false };

  constructor(el: ElementosInput) {
    this.joyEl = el.joystick; this.knob = el.joystick.firstElementChild as HTMLElement; this.btnCorrer = el.btnCorrer;
    const mapa: Record<string, string> = { KeyE: 'interactuar', KeyF: 'interactuar', Enter: 'interactuar', Escape: 'pausa', KeyP: 'pausa', KeyM: 'mapa', KeyB: 'bitacora', KeyC: 'camara', KeyV: 'camara', KeyH: 'nodo', KeyR: 'repetir' };
    window.addEventListener('keydown', (e) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA' || (e.target as HTMLElement)?.tagName === 'SELECT') return;
      if (!e.repeat) { const p = mapa[e.code]; if (p) this.pulsos.add(p); if (e.code === 'Space') { this.saltar = true; this.pulsos.add('espacio'); } }
      this.teclas.add(e.code); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.teclas.delete(e.code));
    window.addEventListener('blur', () => this.teclas.clear());

    const j = el.joystick;
    j.addEventListener('pointerdown', (e) => { this.joyId = e.pointerId; j.setPointerCapture(e.pointerId); this.joyMove(e); });
    j.addEventListener('pointermove', (e) => { if (e.pointerId === this.joyId) this.joyMove(e); });
    const joyFin = (e: PointerEvent) => { if (e.pointerId === this.joyId) { this.joyId = null; this.joyX = 0; this.joyY = 0; this.knob.style.transform = ''; } };
    j.addEventListener('pointerup', joyFin); j.addEventListener('pointercancel', joyFin);

    const camDown = (e: PointerEvent) => { if (this.camId !== null) return; this.camId = e.pointerId; this.camLast = { x: e.clientX, y: e.clientY }; try { (e.target as HTMLElement).setPointerCapture(e.pointerId); } catch { /* sin captura */ } };
    const camMove = (e: PointerEvent) => { if (e.pointerId !== this.camId) return; this.yawDelta -= (e.clientX - this.camLast.x) * 0.006; this.pitchDelta += (e.clientY - this.camLast.y) * 0.0042; this.camLast = { x: e.clientX, y: e.clientY }; };
    const camFin = (e: PointerEvent) => { if (e.pointerId === this.camId) this.camId = null; };
    for (const n of [el.zonaCamara, el.canvas]) { n.addEventListener('pointerdown', camDown); n.addEventListener('pointermove', camMove); n.addEventListener('pointerup', camFin); n.addEventListener('pointercancel', camFin); }

    el.btnSaltar.addEventListener('pointerdown', (e) => { e.preventDefault(); this.saltar = true; });
    el.btnInteractuar.addEventListener('pointerdown', (e) => { e.preventDefault(); this.pulsos.add('interactuar'); });
    el.btnCorrer.addEventListener('click', () => { this.correrToggle = !this.correrToggle; el.btnCorrer.classList.toggle('activo', this.correrToggle); el.btnCorrer.setAttribute('aria-pressed', String(this.correrToggle)); });
    const mantener = (b: HTMLElement, set: (v: boolean) => void) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); set(true); b.setPointerCapture(e.pointerId); b.classList.add('activo'); }); const f = () => { set(false); b.classList.remove('activo'); }; b.addEventListener('pointerup', f); b.addEventListener('pointercancel', f); b.addEventListener('lostpointercapture', f); };
    mantener(el.btnAcel, (v) => { this.bAcel = v; }); mantener(el.btnFreno, (v) => { this.bFreno = v; });
    if (el.conduccion) { const c = el.conduccion; mantener(c.izq, (v) => { this.tc.izq = v; }); mantener(c.der, (v) => { this.tc.der = v; }); mantener(c.acel, (v) => { this.tc.acel = v; }); mantener(c.freno, (v) => { this.tc.freno = v; }); mantener(c.mano, (v) => { this.tc.mano = v; }); }
  }

  private joyMove(e: PointerEvent): void {
    const r = this.joyEl.getBoundingClientRect(), R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    this.joyX = dx / R; this.joyY = -dy / R; this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  /** Llamar una vez por fotograma. */
  actualizar(): void {
    const k = this.teclas;
    const kx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const ky = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    let x = kx + this.joyX, y = ky + this.joyY; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    this.moveX = this.activo ? x : 0; this.moveY = this.activo ? y : 0;
    this.correr = this.correrToggle || k.has('ShiftLeft') || k.has('ShiftRight');
    this.acelerar = this.bAcel || k.has('KeyW') || k.has('ArrowUp') || k.has('Space');
    this.frenar = this.bFreno || k.has('KeyS') || k.has('ArrowDown');
    if (!this.activo) { this.saltar = false; }
    const acel = k.has('KeyW') || k.has('ArrowUp') || this.tc.acel, fre = k.has('KeyS') || k.has('ArrowDown') || this.tc.freno;
    this.vAcel = this.activo ? (acel ? 1 : 0) - (fre ? 1 : 0) : 0;
    this.vGiro = this.activo ? (k.has('KeyA') || k.has('ArrowLeft') || this.tc.izq ? 1 : 0) - (k.has('KeyD') || k.has('ArrowRight') || this.tc.der ? 1 : 0) : 0;
    this.vMano = this.activo && (k.has('Space') || this.tc.mano);
  }
  pulso(n: string): boolean { const t = this.pulsos.has(n); this.pulsos.delete(n); return t; }
  limpiarPulsos(): void { this.pulsos.clear(); this.saltar = false; this.yawDelta = 0; this.pitchDelta = 0; }
  consumirCamara(): { yaw: number; pitch: number } { const r = { yaw: this.yawDelta, pitch: this.pitchDelta }; this.yawDelta = 0; this.pitchDelta = 0; return r; }
  consumirSalto(): boolean { const s = this.saltar; this.saltar = false; return s && this.activo; }
  reiniciarCorrer(): void { this.correrToggle = false; this.btnCorrer.classList.remove('activo'); }
}
