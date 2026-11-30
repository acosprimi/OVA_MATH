import type { Estado } from '../core/Estado';
import { h } from '../interface/Dom';
import { crearPaginas, SECCIONES, type PaginaBit } from './contenido';

/**
 * Bitácora educativa con apariencia de libro interactivo (HTML/CSS, no 3D; Doc. 3 §9 y Doc. 4 §11).
 * Pantallas amplias: libro abierto de dos páginas con hoja que gira. Teléfono vertical: una página por pantalla.
 * Índice, marcadores, deslizamiento, teclado, progreso de lectura y texto seleccionable.
 */
export class Bitacora {
  private paginas: PaginaBit[];
  private capa: HTMLElement | null = null;
  private cierre: (() => void) | null = null;
  private i = 0;
  private doble = false;
  private ocupado = false;
  private areaLibro!: HTMLElement;
  private info!: HTMLElement;
  private star!: HTMLButtonElement;
  private barra!: HTMLElement;
  private teclado = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') this.mover(1); else if (e.key === 'ArrowLeft') this.mover(-1); else if (e.key === 'Escape') this.cerrar(); };
  private resize = () => { const d = this.calcDoble(); if (d !== this.doble) { this.doble = d; if (d) this.i -= this.i % 2; this.pintar(); } };

  constructor(private estado: Estado, private host: HTMLElement, private sonido: (n: 'clic') => void) {
    this.paginas = crearPaginas();
  }
  get abierta(): boolean { return !!this.capa; }
  private total = () => this.paginas.length + 2; // portada + índice + contenido
  private calcDoble = () => window.innerWidth >= 1000 && window.innerHeight >= 560;

  private paginaDe(seccion: string): number { const k = this.paginas.findIndex((p) => p.seccion === seccion); return k < 0 ? 1 : k + 2; }

  abrir(seccion?: string): Promise<void> {
    if (this.capa) return Promise.resolve();
    return new Promise((resolve) => {
      this.cierre = resolve; this.doble = this.calcDoble();
      this.i = seccion ? this.paginaDe(seccion) : Math.min(this.estado.p.lectura ?? 0, this.total() - 1) > 1 ? 1 : 0;
      if (this.doble) this.i -= this.i % 2;
      this.info = h('span', { class: 'info' }); this.barra = h('i');
      this.star = h('button', { class: 'btn sec', type: 'button', 'aria-label': 'Marcar página', onclick: () => this.marcar() }, '☆') as HTMLButtonElement;
      this.areaLibro = h('div', { class: 'libro', tabindex: '0', 'aria-label': 'Libro de la bitácora' });
      const prev = h('button', { class: 'btn pag-btn', type: 'button', 'aria-label': 'Página anterior', onclick: () => this.mover(-1) }, '‹');
      const next = h('button', { class: 'btn pag-btn', type: 'button', 'aria-label': 'Página siguiente', onclick: () => this.mover(1) }, '›');
      this.capa = h('div', { class: 'capa bitacora-capa' }, h('section', { class: 'bit', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bitácora educativa' },
        h('header', { class: 'bit-cab' }, h('b', null, '📖 Bitácora · CES-07'), h('span', { class: 'esp' }),
          h('button', { class: 'btn sec', type: 'button', onclick: () => this.ir(1) }, '☰ Índice'), this.star, h('button', { class: 'cerrar', type: 'button', 'aria-label': 'Cerrar bitácora', onclick: () => this.cerrar() }, '✕')),
        h('div', { class: 'bit-medio' }, prev, this.areaLibro, next),
        h('footer', { class: 'bit-pie' }, this.info, h('div', { class: 'progreso lect' }, this.barra))));
      this.host.appendChild(this.capa);
      window.addEventListener('keydown', this.teclado); window.addEventListener('resize', this.resize);
      let x0 = 0, y0 = 0;
      this.areaLibro.addEventListener('touchstart', (e) => { x0 = e.touches[0]!.clientX; y0 = e.touches[0]!.clientY; }, { passive: true });
      this.areaLibro.addEventListener('touchend', (e) => { const dx = e.changedTouches[0]!.clientX - x0, dy = e.changedTouches[0]!.clientY - y0; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) this.mover(dx < 0 ? 1 : -1); }, { passive: true });
      this.pintar();
    });
  }

  cerrar(): void {
    if (!this.capa) return;
    window.removeEventListener('keydown', this.teclado); window.removeEventListener('resize', this.resize);
    this.capa.remove(); this.capa = null; this.estado.guardar(); const c = this.cierre; this.cierre = null; c?.();
  }

  private marcar(): void {
    const m = this.estado.p.marcadores, k = this.i; const j = m.indexOf(k);
    if (j >= 0) m.splice(j, 1); else m.push(k);
    this.estado.guardar(); this.sonido('clic'); this.pintar(false);
  }

  /** Contenido de la página n (0 = portada, 1 = índice). */
  private pagina(n: number): HTMLElement {
    if (n < 0 || n >= this.total()) return h('div', { class: 'pag vacia' });
    if (n === 0) return h('div', { class: 'pag portada' }, h('div', { class: 'sello-lib' }, 'CES-07'), h('h1', null, 'Bitácora de investigación'), h('p', null, 'Sinú Quest · El misterio de los siete registros'), h('p', { class: 'nota' }, 'Datos simulados con fines educativos.'), h('p', { class: 'nota' }, 'Pasa la página ›'));
    if (n === 1) {
      const m = this.estado.p.marcadores.slice().sort((a, b) => a - b);
      return h('div', { class: 'pag' }, h('h3', null, 'Índice'), h('ol', { class: 'indice' }, ...SECCIONES.map((s) => h('li', null, h('button', { type: 'button', onclick: () => this.ir(this.paginaDe(s.id)) }, h('span', null, `${s.icono} ${s.titulo}`), h('small', null, `pág. ${this.paginaDe(s.id) - 1}`))))),
        m.length ? h('div', null, h('h4', null, '★ Marcadores'), ...m.map((p) => h('button', { type: 'button', class: 'chip', onclick: () => this.ir(p) }, `Pág. ${p < 2 ? 'índice' : p - 1}`))) : h('p', { class: 'nota' }, 'Marca páginas con ☆ para volver a ellas.'));
    }
    const p = this.paginas[n - 2]!;
    const s = SECCIONES.find((x) => x.id === p.seccion)!;
    return h('div', { class: 'pag', tabindex: '-1' }, h('div', { class: 'pag-cab' }, h('span', null, `${s.icono} ${s.titulo}`), h('small', null, `pág. ${n - 1}`)), h('h3', null, p.titulo), h('div', { class: 'pag-cuerpo', html: p.html }));
  }

  private ir(n: number): void { if (this.ocupado) return; this.i = Math.max(0, Math.min(this.total() - 1, n)); if (this.doble) this.i -= this.i % 2; this.sonido('clic'); this.pintar(); }

  private pintar(registrar = true): void {
    const a = this.areaLibro; a.innerHTML = ''; a.className = `libro ${this.doble ? 'doble' : 'simple'}`;
    if (this.doble) a.append(h('div', { class: 'cara izq' }, this.pagina(this.i)), h('div', { class: 'lomo' }), h('div', { class: 'cara der' }, this.pagina(this.i + 1)));
    else a.append(h('div', { class: 'cara unica' }, this.pagina(this.i)));
    const vis = this.doble ? Math.min(this.i + 1, this.total() - 1) : this.i;
    if (registrar && vis > (this.estado.p.lectura ?? 0)) { this.estado.p.lectura = vis; this.estado.guardar(); }
    const marcada = this.estado.p.marcadores.includes(this.i);
    this.star.textContent = marcada ? '★' : '☆'; this.star.classList.toggle('on', marcada);
    const N = this.total() - 2; this.info.textContent = this.doble ? `Páginas ${Math.max(this.i - 1, 0)}–${Math.min(Math.max(this.i, 0), N)} de ${N}` : `Página ${Math.max(this.i - 1, 0)} de ${N}`;
    this.barra.style.width = `${(((this.estado.p.lectura ?? 0)) / (this.total() - 1)) * 100}%`;
  }

  private mover(d: 1 | -1): void {
    if (this.ocupado || !this.capa) return;
    const paso = this.doble ? 2 : 1, destino = this.i + d * paso;
    if (destino < 0 || destino >= this.total()) return;
    this.sonido('clic');
    if (this.estado.p.ajustes.movReducido) { this.i = destino; this.pintar(); return; }
    this.ocupado = true;
    const a = this.areaLibro, seg = 640;
    const hoja = (front: HTMLElement, back: HTMLElement, cls: string) => h('div', { class: `hoja ${cls}` }, h('div', { class: 'f frente' }, front), h('div', { class: 'f dorso' }, back));
    let leaf: HTMLElement;
    if (this.doble) {
      if (d === 1) {
        // hoja derecha gira hacia la izquierda: frente = página derecha actual, dorso = próxima izquierda
        (a.querySelector('.cara.der') as HTMLElement).replaceChildren(this.pagina(this.i + 3));
        leaf = hoja(this.pagina(this.i + 1), this.pagina(this.i + 2), 'der');
      } else {
        (a.querySelector('.cara.izq') as HTMLElement).replaceChildren(this.pagina(this.i - 2));
        leaf = hoja(this.pagina(this.i), this.pagina(this.i - 1), 'izq');
      }
    } else {
      if (d === 1) { (a.querySelector('.cara.unica') as HTMLElement).replaceChildren(this.pagina(destino)); leaf = hoja(this.pagina(this.i), h('div', { class: 'pag vacia' }), 'unica'); }
      else { leaf = hoja(this.pagina(destino), h('div', { class: 'pag vacia' }), 'unica'); }
    }
    a.append(leaf);
    const dorsoDer = d === 1;
    const desde = this.doble ? 0 : d === 1 ? 0 : -180, hasta = this.doble ? (dorsoDer ? -180 : 180) : d === 1 ? -180 : 0;
    leaf.style.transition = 'none'; leaf.style.transform = `rotateY(${desde}deg)`;
    void leaf.offsetWidth;
    leaf.style.transition = `transform ${seg}ms cubic-bezier(.45,.05,.25,1)`; leaf.style.transform = `rotateY(${hasta}deg)`;
    const fin = () => { this.i = destino; this.ocupado = false; this.pintar(); };
    setTimeout(fin, seg + 40);
  }
}
