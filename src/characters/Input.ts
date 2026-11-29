/**
 * Capa de entrada independiente (Doc. 4 §9): traduce teclado, ratón y táctil a acciones comunes.
 * Salida: eje de movimiento (x,y en [-1,1]), giro de cámara acumulado, saltar, correr.
 */
export class Input {
  moveX = 0;
  moveY = 0; // +1 = adelante
  yawDelta = 0;
  pitchDelta = 0;
  saltar = false;
  correr = false;
  private teclas = new Set<string>();
  private joyId: number | null = null;
  private camId: number | null = null;
  private camLast = { x: 0, y: 0 };
  private joyEl: HTMLElement;
  private knob: HTMLElement;

  constructor(
    joystick: HTMLElement,
    zonaCamara: HTMLElement,
    btnSaltar: HTMLElement,
    btnCorrer: HTMLElement,
    canvas: HTMLElement,
  ) {
    this.joyEl = joystick;
    this.knob = joystick.firstElementChild as HTMLElement;

    window.addEventListener('keydown', (e) => { this.teclas.add(e.code); if (e.code === 'Space') this.saltar = true; });
    window.addEventListener('keyup', (e) => this.teclas.delete(e.code));
    window.addEventListener('blur', () => this.teclas.clear());

    // Joystick virtual (pointer events: táctil y ratón).
    joystick.addEventListener('pointerdown', (e) => { this.joyId = e.pointerId; joystick.setPointerCapture(e.pointerId); this.joyMove(e); });
    joystick.addEventListener('pointermove', (e) => { if (e.pointerId === this.joyId) this.joyMove(e); });
    const joyFin = (e: PointerEvent) => { if (e.pointerId === this.joyId) { this.joyId = null; this.moveJoyX = 0; this.moveJoyY = 0; this.knob.style.transform = ''; } };
    joystick.addEventListener('pointerup', joyFin);
    joystick.addEventListener('pointercancel', joyFin);

    // Cámara: arrastre en el área derecha (táctil) o en el lienzo (ratón).
    const camDown = (e: PointerEvent) => { if (this.camId !== null) return; this.camId = e.pointerId; this.camLast = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); };
    const camMove = (e: PointerEvent) => {
      if (e.pointerId !== this.camId) return;
      this.yawDelta -= (e.clientX - this.camLast.x) * 0.006;
      this.pitchDelta += (e.clientY - this.camLast.y) * 0.004;
      this.camLast = { x: e.clientX, y: e.clientY };
    };
    const camFin = (e: PointerEvent) => { if (e.pointerId === this.camId) this.camId = null; };
    for (const el of [zonaCamara, canvas]) {
      el.addEventListener('pointerdown', camDown);
      el.addEventListener('pointermove', camMove);
      el.addEventListener('pointerup', camFin);
      el.addEventListener('pointercancel', camFin);
    }

    btnSaltar.addEventListener('pointerdown', () => { this.saltar = true; });
    btnCorrer.addEventListener('click', () => { this.correrToggle = !this.correrToggle; btnCorrer.classList.toggle('activo', this.correrToggle); });
  }

  private moveJoyX = 0;
  private moveJoyY = 0;
  private correrToggle = false;

  private joyMove(e: PointerEvent): void {
    const r = this.joyEl.getBoundingClientRect();
    const R = r.width / 2;
    let dx = e.clientX - (r.left + R);
    let dy = e.clientY - (r.top + R);
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    this.moveJoyX = dx / R;
    this.moveJoyY = -dy / R;
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  /** Llamar una vez por fotograma; devuelve y consume los acumulados. */
  actualizar(): void {
    const k = this.teclas;
    const kx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const ky = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    let x = kx + this.moveJoyX;
    let y = ky + this.moveJoyY;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    this.moveX = x; this.moveY = y;
    this.correr = this.correrToggle || k.has('ShiftLeft') || k.has('ShiftRight');
  }

  consumirCamara(): { yaw: number; pitch: number } {
    const r = { yaw: this.yawDelta, pitch: this.pitchDelta };
    this.yawDelta = 0; this.pitchDelta = 0;
    return r;
  }

  consumirSalto(): boolean { const s = this.saltar; this.saltar = false; return s; }
}
