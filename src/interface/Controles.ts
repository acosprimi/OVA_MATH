import type { Estado } from '../core/Estado';
import { h } from './Dom';

/**
 * Controles de entrada propios (sin depender del teclado nativo del dispositivo):
 *  · Reguladores: todo <input type="range"> de las actividades recibe botones de ajuste fino (±), lectura inmediata con unidad
 *    y repetición al mantener pulsado. Mover un regulador solo es una VISTA PREVIA: el intento se cuenta al «Comprobar».
 *  · Teclado numérico compacto (0–9, coma/punto decimal, signo, borrar, limpiar, confirmar, cancelar) anclado abajo a la derecha.
 *  · Teclado alfanumérico (Ñ, tildes, mayúsculas, signos) y editor de texto propio para respuestas extensas.
 *  En táctil (o si se elige «siempre») los campos pasan a ser de solo lectura + inputmode="none" ANTES de recibir el foco, de modo
 *  que Android no abre su teclado. No dependemos solo de inputmode: readonly es lo que realmente lo impide. El teclado nativo solo
 *  se usa si la persona lo pide expresamente (Configuración o botón «Teclado del sistema»). En PC con teclado físico, los campos
 *  siguen siendo normales.
 */
type Campo = HTMLInputElement | HTMLTextAreaElement;
const FILAS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
const SIMB = ['1234567890', '-+=×÷%²√()', ':;?!¿¡"\'/&'];
const ACENTOS = 'áéíóúü';

export class Controles {
  private root: HTMLElement; private vk: HTMLElement; private cuerpo: HTMLElement; private cab: HTMLElement;
  private editor: HTMLElement | null = null;
  private obj: Campo | null = null; private modo: 'num' | 'txt' = 'txt'; private mayus = false; private simb = false; private inicial = '';
  private mo: MutationObserver; private repetir: ReturnType<typeof setInterval> | null = null; private espera: ReturnType<typeof setTimeout> | null = null;

  constructor(private estado: Estado, private readonly esTactil: boolean | (() => boolean), root: HTMLElement) {
    this.root = root;
    this.cab = h('div', { class: 'vk-cab' }); this.cuerpo = h('div', { class: 'vk-cuerpo' });
    this.vk = h('div', { id: 'vk', class: 'vk', hidden: true, role: 'group', 'aria-label': 'Teclado en pantalla' }, this.cab, this.cuerpo);
    root.append(this.vk);
    const evitarFoco = (e: Event) => e.preventDefault();
    this.vk.addEventListener('pointerdown', evitarFoco); this.vk.addEventListener('mousedown', evitarFoco);
    document.addEventListener('pointerdown', (e) => this.alToque(e), true);
    document.addEventListener('focusin', (e) => this.alFoco(e.target));
    document.addEventListener('keydown', (e) => this.alTecla(e), true);
    this.mo = new MutationObserver((ms) => { for (const m of ms) { m.addedNodes.forEach((n) => this.escanear(n)); } if (this.obj && !this.obj.isConnected) this.cerrar(false); });
    this.mo.observe(document.body, { childList: true, subtree: true });
    this.escanear(document.body);
  }

  /** ¿Se usan los teclados propios? */
  /** El método de entrada puede cambiar durante la partida (toque, teclado, ratón): se consulta cada vez. */
  get tactil(): boolean { return typeof this.esTactil === 'function' ? this.esTactil() : this.esTactil; }
  get activo(): boolean { const t = this.estado.p.ajustes.teclado ?? 'auto'; return t === 'siempre' || (t === 'auto' && this.tactil); }
  /** Reaplica (p. ej. al cambiar la preferencia de teclado en Configuración). */
  refrescar(): void {
    document.querySelectorAll<Campo>('[data-vk]').forEach((c) => { if (!this.activo) this.devolverNativo(c); });
    if (!this.activo) this.cerrar(false); this.escanear(document.body);
  }

  private elegible(el: Element | null): el is Campo {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return false;
    if (el instanceof HTMLInputElement && !['text', 'number', 'search', 'tel', ''].includes(el.type)) return false;
    if (el.dataset.nativo === '1' || el.getAttribute('spellcheck') === 'false' || el.closest('.vk, .vk-editor')) return false;
    return !!el.closest('.panel, #hub2d, #bit, .capa, #centro');
  }
  private esNumerico(el: Campo): boolean { return el instanceof HTMLInputElement && (el.dataset.vk === 'num' || el.type === 'number' || el.getAttribute('inputmode') === 'decimal' || el.getAttribute('inputmode') === 'numeric' || el.dataset.teclado === 'num'); }
  private escanear(n: Node): void {
    if (!(n instanceof Element)) return;
    n.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((r) => this.regulador(r)); if (n instanceof HTMLInputElement && n.type === 'range') this.regulador(n);
    if (!this.activo) return;
    const marcar = (e: Element) => { if (this.elegible(e) && !e.dataset.vk) this.bloquearNativo(e); };
    n.querySelectorAll('input,textarea').forEach(marcar); marcar(n);
  }
  private bloquearNativo(c: Campo): void {
    c.dataset.vk = this.esNumerico(c) ? 'num' : 'txt'; c.dataset.vkRo = c.readOnly ? '1' : '0'; c.dataset.vkIm = c.getAttribute('inputmode') ?? '';
    if (c instanceof HTMLInputElement && c.type === 'number') c.type = 'text';
    c.readOnly = true; c.setAttribute('inputmode', 'none'); c.setAttribute('autocomplete', 'off'); c.classList.add('vk-campo');
  }
  private devolverNativo(c: Campo): void {
    c.readOnly = c.dataset.vkRo === '1'; if (c.dataset.vkIm) c.setAttribute('inputmode', c.dataset.vkIm); else c.removeAttribute('inputmode'); c.classList.remove('vk-campo'); delete c.dataset.vk;
  }

  private alToque(e: Event): void {
    if (!this.activo) return; const t = e.target as Element | null; if (!t) return;
    const el = t.closest?.('input,textarea') ?? null;
    if (this.elegible(el)) { if (!el.dataset.vk) this.bloquearNativo(el); e.preventDefault(); this.abrir(el); return; }
    if (this.obj && !t.closest('.vk, .vk-editor')) this.cerrar(true);
  }
  private alFoco(t: EventTarget | null): void {
    if (!this.activo || !(t instanceof Element)) return;
    if (this.elegible(t)) { if (!t.dataset.vk) this.bloquearNativo(t); if (t !== this.obj) this.abrir(t); }
  }

  /* ---------------------------------------------------------- teclado acoplado y editor */
  abrir(c: Campo): void {
    this.obj = c; this.inicial = c.value; this.modo = c.dataset.vk === 'num' ? 'num' : 'txt'; this.mayus = this.modo === 'txt' && c.value === '' && c instanceof HTMLTextAreaElement; this.simb = false;
    if (c instanceof HTMLTextAreaElement) { this.abrirEditor(c); return; }
    this.cerrarEditor(); this.pintar(); this.vk.hidden = false; this.vk.classList.toggle('num', this.modo === 'num'); document.body.classList.add('vk-abierto');
    document.documentElement.style.setProperty('--vk-alto', `${this.vk.offsetHeight}px`);
    setTimeout(() => { try { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* */ } }, 60);
  }
  cerrar(confirmar: boolean): void {
    const c = this.obj; if (c && confirmar) c.dispatchEvent(new Event('change', { bubbles: true }));
    this.obj = null; this.vk.hidden = true; document.body.classList.remove('vk-abierto'); this.cerrarEditor();
  }
  private cerrarEditor(): void { this.editor?.remove(); this.editor = null; }

  private escribir(v: string): void {
    const c = this.obj; if (!c) return; c.value = v; c.dispatchEvent(new Event('input', { bubbles: true })); this.actualizarCab();
    if (this.editor) { const a = this.editor.querySelector<HTMLTextAreaElement>('textarea'); if (a) { a.value = v; a.scrollTop = a.scrollHeight; } const n = this.editor.querySelector('.vk-cnt'); if (n) n.textContent = `${v.length} caracteres`; }
  }
  private tecla(k: string): void {
    const c = this.obj; if (!c) return; let v = c.value;
    if (this.modo === 'num') {
      if (/^\d$/.test(k)) { if (v.replace('-', '').length < 12) v += k; }
      else if (k === ',' || k === '.') { if (!v.includes(',')) v += v === '' || v === '-' ? '0,' : ','; }
      else if (k === '±') v = v.startsWith('-') ? v.slice(1) : '-' + v;
    } else v += this.mayus && k.length === 1 ? k.toUpperCase() : k;
    this.escribir(v); if (this.mayus && this.modo === 'txt' && k !== ' ' && !(c instanceof HTMLTextAreaElement && c.value.length < 2)) { /* mayúscula de un solo uso */ this.mayus = false; this.pintar(); }
  }
  private borrar(): void { const c = this.obj; if (c) this.escribir(Array.from(c.value).slice(0, -1).join('')); }
  private limpiar(): void { this.escribir(''); }
  private confirmar(): void { const c = this.obj; if (!c) return; if (this.modo === 'num') c.value = c.value.replace(/,$/, '').replace(/^-$/, ''); c.dispatchEvent(new Event('input', { bubbles: true })); this.cerrar(true); }
  private cancelar(): void { const c = this.obj; if (c) { c.value = this.inicial; c.dispatchEvent(new Event('input', { bubbles: true })); } this.cerrar(false); }
  private teclaFisica(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && !(this.obj instanceof HTMLTextAreaElement)) { e.preventDefault(); this.confirmar(); } else if (e.key === 'Escape') { e.preventDefault(); this.cancelar(); }
    else if (e.key === 'Backspace') { e.preventDefault(); this.borrar(); }
    else if (e.key.length === 1) { if (this.modo === 'num' && !/[\d.,\-−]/.test(e.key)) return; e.preventDefault(); this.tecla(e.key === '-' || e.key === '−' ? (this.modo === 'num' ? '±' : '-') : e.key === 'Enter' ? '\n' : e.key); }
    else if (e.key === 'Enter' && this.obj instanceof HTMLTextAreaElement) { e.preventDefault(); this.escribir(this.obj.value + '\n'); }
  }
  private alTecla(e: KeyboardEvent): void { if (this.obj && this.activo && (this.vk.hidden === false || this.editor)) this.teclaFisica(e); }

  private btn(txt: string, cls: string, f: () => void, etq?: string): HTMLElement {
    const b = h('button', { type: 'button', class: `vk-k ${cls}`, 'aria-label': etq ?? txt }, txt);
    const act = () => { f(); try { navigator.vibrate?.(6); } catch { /* */ } };
    b.addEventListener('click', act); return b;
  }
  private actualizarCab(): void {
    const c = this.obj; if (!c) return; const et = c.getAttribute('aria-label') ?? 'Campo';
    const pre = this.cab.querySelector('.vk-val'); if (pre) pre.textContent = c.value === '' ? '—' : c.value;
    const u = c.closest('.entrada')?.querySelector('b')?.textContent; const un = this.cab.querySelector('.vk-un'); if (un) un.textContent = u ?? '';
    const l = this.cab.querySelector('.vk-etq'); if (l) l.textContent = et;
  }
  private pintar(): void {
    this.cab.innerHTML = ''; this.cuerpo.innerHTML = '';
    const c = this.obj!;
    this.cab.append(h('span', { class: 'vk-etq' }), h('span', { class: 'vk-val' }), h('span', { class: 'vk-un' }),
      h('button', { type: 'button', class: 'vk-nat', title: 'Usar el teclado del sistema (accesibilidad)', onclick: () => this.usarNativo() }, '⌨ Sistema'));
    if (this.modo === 'num') {
      const f = (t: string, cls = '', fn?: () => void, et?: string) => this.btn(t, cls, fn ?? (() => this.tecla(t)), et);
      this.cuerpo.append(f('7'), f('8'), f('9'), f('⌫', 'op', () => this.borrar(), 'Borrar'), f('4'), f('5'), f('6'), f('Limpiar', 'op sm', () => this.limpiar()), f('1'), f('2'), f('3'), f('Cancelar', 'op sm mal', () => this.cancelar()), f('±', 'op', undefined, 'Cambiar signo'), f('0'), f(',', '', () => this.tecla(','), 'Coma decimal'), f('✓', 'ok', () => this.confirmar(), 'Confirmar'));
    } else {
      const filas = this.simb ? SIMB : FILAS;
      filas.forEach((fila, i) => {
        const r = h('div', { class: 'vk-fila' });
        if (i === 2 && !this.simb) r.append(this.btn('⇧', `op ${this.mayus ? 'on' : ''}`, () => { this.mayus = !this.mayus; this.pintar(); }, 'Mayúsculas'));
        for (const ch of fila) r.append(this.btn(this.mayus && !this.simb ? ch.toUpperCase() : ch, '', () => this.tecla(ch)));
        if (i === 2 && !this.simb) r.append(this.btn('⌫', 'op', () => this.borrar(), 'Borrar'));
        this.cuerpo.append(r);
      });
      if (this.simb) this.cuerpo.lastElementChild!.append(this.btn('⌫', 'op', () => this.borrar(), 'Borrar'));
      const ac = h('div', { class: 'vk-fila' }); for (const a of ACENTOS) ac.append(this.btn(this.mayus ? a.toUpperCase() : a, 'ac', () => this.tecla(a))); ac.append(this.btn(',', '', () => this.tecla(',')), this.btn('.', '', () => this.tecla('.')));
      const es = this.simb ? null : ac;
      const ult = h('div', { class: 'vk-fila' }, this.btn(this.simb ? 'abc' : '123', 'op sm', () => { this.simb = !this.simb; this.pintar(); }), this.btn('espacio', 'esp', () => this.tecla(' '), 'Espacio'), this.btn('Limpiar', 'op sm', () => this.limpiar()), this.btn('Cancelar', 'op sm mal', () => this.cancelar()), this.btn('✓', 'ok', () => this.confirmar(), 'Confirmar'));
      if (es) this.cuerpo.append(es); this.cuerpo.append(ult);
    }
    this.actualizarCab(); void c;
  }
  private usarNativo(): void {
    const c = this.obj; if (!c) return; c.readOnly = false; c.setAttribute('inputmode', this.modo === 'num' ? 'decimal' : 'text'); this.vk.hidden = true; document.body.classList.remove('vk-abierto'); this.cerrarEditor();
    this.obj = null; setTimeout(() => c.focus(), 30);
  }

  /** Editor propio para respuestas extensas: área amplia para leer y corregir, con el teclado alfanumérico debajo. */
  private abrirEditor(c: HTMLTextAreaElement): void {
    this.cerrarEditor(); this.vk.hidden = false; this.vk.classList.remove('num'); this.pintar();
    const etq = c.getAttribute('aria-label') ?? 'Tu respuesta';
    const area = h('textarea', { class: 'vk-area', readonly: true, 'aria-label': etq, placeholder: 'Escribe con el teclado de abajo…', inputmode: 'none' }) as HTMLTextAreaElement; area.value = c.value; area.dataset.nativo = '1';
    this.editor = h('div', { class: 'vk-editor', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Editor de texto' },
      h('div', { class: 'vk-ed-cab' }, h('b', null, `✎ ${etq}`), h('span', { class: 'vk-cnt' }, `${c.value.length} caracteres`)), area,
      h('div', { class: 'vk-ed-pie' }, h('small', null, 'Revisa y corrige antes de aceptar. Tu texto se guarda para revisión docente.'), h('button', { class: 'btn sec', type: 'button', onclick: () => this.cancelar() }, 'Cancelar'), h('button', { class: 'btn pri', type: 'button', onclick: () => this.confirmar() }, 'Aceptar ✓')));
    this.root.append(this.editor); this.root.append(this.vk); document.body.classList.add('vk-abierto');
    document.documentElement.style.setProperty('--vk-alto', `${this.vk.offsetHeight}px`);
  }

  /* ---------------------------------------------------------- reguladores con ajuste fino */
  private regulador(r: HTMLInputElement): void {
    if (r.dataset.reg || !r.closest('.panel, #hub2d, #bit, .capa, #centro')) return; r.dataset.reg = '1';
    const paso = Number(r.step) > 0 ? Number(r.step) : 1, min = Number(r.min || 0), max = Number(r.max || 100);
    const unidad = r.dataset.unidad ?? (/dep[oó]sito|nivel|altura|diferencia|escala|eje|l[ií]mite/i.test(r.getAttribute('aria-label') ?? '') ? 'm' : '');
    const dec = Math.max(0, Math.min(3, (String(paso).split('.')[1] ?? '').length));
    const fmt = (v: number) => `${v.toFixed(dec).replace('.', ',')}${unidad ? ' ' + unidad : ''}`;
    const out = r.parentElement?.querySelector('output') ?? null;
    const lectura = out ?? h('output', { class: 'reg-val', 'aria-live': 'off' });
    const poner = (v: number) => { const x = Math.max(min, Math.min(max, Math.round(v / paso) * paso)); r.value = String(+x.toFixed(4)); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); if (!out) lectura.textContent = fmt(Number(r.value)); };
    const parar = () => { if (this.espera) clearTimeout(this.espera); if (this.repetir) clearInterval(this.repetir); this.espera = null; this.repetir = null; };
    const bt = (t: string, s: number, et: string) => {
      const b = h('button', { type: 'button', class: 'reg-b', 'aria-label': et }, t);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); poner(Number(r.value) + s * paso); parar(); this.espera = setTimeout(() => { this.repetir = setInterval(() => poner(Number(r.value) + s * paso), 110); }, 420); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, parar); return b;
    };
    const wrap = h('div', { class: 'reg' }); r.replaceWith(wrap);
    wrap.append(bt('−', -1, `Disminuir ${fmt(paso)}`), r, bt('+', 1, `Aumentar ${fmt(paso)}`)); if (!out) { wrap.append(lectura); lectura.textContent = fmt(Number(r.value)); }
    r.addEventListener('input', () => { if (!out) lectura.textContent = fmt(Number(r.value)); });
  }
}
