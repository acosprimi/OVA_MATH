import type { Estado } from '../core/Estado';
import { leerNumero } from '../pedagogy/Retos';
import { Bus } from '../core/Bus';
import { h, mezclar } from './Dom';

/**
 * Motor de pasos para las consolas: cada actividad se compone de pasos con construcción, verificación,
 * retroalimentación explicativa y pistas graduadas que no revelan la solución completa (Doc. 2 §8).
 */
export interface Resultado { ok: boolean; msg: string }
export interface Paso {
  id: string; titulo: string; intro?: string; seccion?: string;
  /** Texto del botón principal para este paso (por defecto «Comprobar ✓»; p. ej. «Comenzar ▶» en pasos de demostración). */
  boton?: string;
  render: (host: HTMLElement) => void;
  verificar: () => Resultado;
  pistas?: string[];
}
export interface CtxAsistente { estado: Estado; abrirBitacora: (seccion?: string) => void; sonido: (n: 'ok' | 'mal' | 'clic') => void; capas: HTMLElement }
export interface OpcionesAsistente { sinPistas?: boolean; ocultarResultado?: boolean; alCerrar?: () => void; claseExtra?: string }

export function abrirAsistente(ctx: CtxAsistente, actId: string, titulo: string, pasos: Paso[], op: OpcionesAsistente = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const est = ctx.estado;
    let i = Math.max(0, pasos.findIndex((p) => !est.paso(actId, p.id).ok));
    if (est.hecha(actId)) i = 0;
    let verificado = false, pistasMostradas = 0;

    const tituloEl = h('h2', null, titulo), sub = h('p', { class: 'sub' }), barra = h('i'), intro = h('p', { class: 'intro' });
    const host = h('div', { class: 'host' }), fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
    const bPista = h('button', { class: 'btn sec', type: 'button' });
    const bBit = h('button', { class: 'btn sec', type: 'button', onclick: () => ctx.abrirBitacora(pasos[i]?.seccion) }, '📖 Bitácora');
    const bOk = h('button', { class: 'btn pri', type: 'button' });
    const bCerrar = h('button', { class: 'cerrar', type: 'button', 'aria-label': 'Cerrar', onclick: () => cerrar(false) }, '✕');
    const panel = h('section', { class: `panel act ${op.claseExtra ?? ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
      h('header', { class: 'cab' }, h('div', null, tituloEl, sub), bCerrar),
      h('div', { class: 'progreso' }, barra),
      h('div', { class: 'cuerpo' }, intro, host, fb),
      h('footer', { class: 'pie' }, op.sinPistas ? null : bPista, bBit, bOk));
    const capa = h('div', { class: 'capa' }, panel);
    ctx.capas.appendChild(capa);

    function cerrar(fin: boolean): void { capa.remove(); op.alCerrar?.(); resolve(fin); }
    function mostrarFb(clase: string, html: string): void { fb.className = `fb ${clase}`; fb.innerHTML = html; fb.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }

    function cargar(): void {
      const p = pasos[i]!; verificado = false; pistasMostradas = est.paso(actId, p.id).pistas;
      sub.textContent = `Paso ${i + 1} de ${pasos.length} · ${p.titulo}`;
      barra.style.width = `${(i / pasos.length) * 100}%`;
      intro.innerHTML = p.intro ?? ''; host.innerHTML = ''; fb.className = 'fb'; fb.innerHTML = '';
      p.render(host);
      bOk.textContent = p.boton ?? 'Comprobar ✓'; bOk.disabled = false;
      const total = p.pistas?.length ?? 0;
      bPista.style.display = total ? '' : 'none'; bPista.disabled = false; bPista.textContent = `💡 Pista (${Math.min(pistasMostradas, total)}/${total})`;
      (panel.querySelector('.cuerpo') as HTMLElement).scrollTop = 0;
    }

    bPista.addEventListener('click', () => {
      const p = pasos[i]!, total = p.pistas?.length ?? 0;
      if (!total || verificado) return;
      if (pistasMostradas < total) { pistasMostradas++; est.pista(actId, p.id); }
      const lista = (p.pistas ?? []).slice(0, pistasMostradas).map((t, k) => `<li><b>Pista ${k + 1}.</b> ${t}</li>`).join('');
      mostrarFb('info', `<ul class="pistas">${lista}</ul>`);
      bPista.textContent = `💡 Pista (${pistasMostradas}/${total})`; ctx.sonido('clic');
    });

    bOk.addEventListener('click', () => {
      const p = pasos[i]!;
      if (verificado) {
        if (i < pasos.length - 1) { i++; cargar(); ctx.sonido('clic'); }
        else { est.completar(actId); barra.style.width = '100%'; cerrar(true); }
        return;
      }
      const r = p.verificar();
      est.intento(actId, p.id, r.ok);
      Bus.emit({ t: 'paso', act: actId, paso: p.id, ok: r.ok });
      if (op.ocultarResultado) { mostrarFb('info', r.msg); }
      else mostrarFb(r.ok ? 'ok' : 'mal', `<b>${r.ok ? '✔ Correcto.' : '✖ Aún no.'}</b> ${r.msg}`);
      ctx.sonido(r.ok ? 'ok' : 'mal');
      if (r.ok) {
        verificado = true; bPista.disabled = true; barra.style.width = `${((i + 1) / pasos.length) * 100}%`;
        bOk.textContent = i < pasos.length - 1 ? (pasos[i + 1]?.boton ?? 'Siguiente ›') : 'Finalizar ✔';
      }
    });
    cargar();
  });
}

/* ================= Componentes de entrada reutilizables ================= */

/** Lista de opciones excluyentes (tarjetas con radio). */
export function opciones(host: HTMLElement, nombre: string, items: string[], alCambiar?: (i: number) => void, inicial: number | null = null): { valor: () => number | null; fijar: (i: number | null) => void } {
  let v: number | null = inicial;
  const cont = h('div', { class: 'opciones', role: 'radiogroup', 'aria-label': nombre });
  const pintar = () => cont.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('sel', v === k); b.setAttribute('aria-checked', String(v === k)); });
  items.forEach((t, k) => cont.append(h('button', { type: 'button', class: 'opcion', role: 'radio', 'aria-checked': 'false', onclick: () => { v = k; pintar(); alCambiar?.(k); } }, h('span', { class: 'marca' }), h('span', { html: t }))));
  host.append(cont); pintar();
  return { valor: () => v, fijar: (i) => { v = i; pintar(); } };
}

/** Casillas múltiples. */
export function multiple(host: HTMLElement, nombre: string, items: string[], alCambiar?: () => void): { valores: () => number[] } {
  const sel = new Set<number>();
  const cont = h('div', { class: 'opciones multi', role: 'group', 'aria-label': nombre });
  items.forEach((t, k) => cont.append(h('button', { type: 'button', class: 'opcion', role: 'checkbox', 'aria-checked': 'false', onclick: (e: Event) => { const b = e.currentTarget as HTMLElement; if (sel.has(k)) sel.delete(k); else sel.add(k); b.classList.toggle('sel', sel.has(k)); b.setAttribute('aria-checked', String(sel.has(k))); alCambiar?.(); } }, h('span', { class: 'marca cuadro' }), h('span', { html: t }))));
  host.append(cont);
  return { valores: () => [...sel].sort((a, b) => a - b) };
}

/** Campo numérico con coma decimal. */
export function campoNumero(host: HTMLElement, etiqueta: string, unidad = '', ayuda = '', reg?: { min: number; max: number; paso: number }): { valor: () => number | null; texto: () => string } {
  const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'campo', 'aria-label': etiqueta, placeholder: '0,0' }) as HTMLInputElement;
  const lleno: Node[] = [h('span', null, etiqueta), h('span', { class: 'entrada' }, inp, unidad ? h('b', null, unidad) : null)];
  if (reg) {
    // regulador opcional: mover el control solo prepara el valor; el intento se cuenta al «Comprobar»
    const rg = h('input', { type: 'range', min: reg.min, max: reg.max, step: reg.paso, value: reg.min, class: 'rango', 'aria-label': `${etiqueta} (regulador)`, 'data-unidad': unidad }) as HTMLInputElement;
    rg.addEventListener('input', () => { inp.value = String(Number(rg.value)).replace('.', ','); });
    inp.addEventListener('input', () => { const v = leerNumero(inp.value); if (v !== null) rg.value = String(Math.max(reg.min, Math.min(reg.max, v))); });
    lleno.push(rg);
  }
  if (ayuda) lleno.push(h('small', null, ayuda));
  host.append(h('div', { class: 'campo-num' }, ...lleno));
  return { valor: () => leerNumero(inp.value), texto: () => inp.value };
}

/** Selector desplegable accesible (select nativo). */
export function selector(host: HTMLElement, etiqueta: string, items: string[]): { valor: () => number } {
  const s = h('select', { class: 'campo', 'aria-label': etiqueta }, h('option', { value: '-1' }, '— elegir —'), ...items.map((t, k) => h('option', { value: String(k) }, t)));
  host.append(h('label', { class: 'campo-sel' }, h('span', null, etiqueta), s));
  return { valor: () => Number((s as HTMLSelectElement).value) };
}

/** Texto libre (respuesta abierta; se conserva para revisión docente). */
export function textoLibre(host: HTMLElement, etiqueta: string, minimo: number, inicial = ''): { valor: () => string; ok: () => boolean } {
  const ta = h('textarea', { rows: 4, class: 'campo texto', 'aria-label': etiqueta, placeholder: 'Escribe tu respuesta con tus palabras…' }) as HTMLTextAreaElement;
  ta.value = inicial;
  const cnt = h('small', { class: 'cnt' }, `${ta.value.length}/${minimo} caracteres mínimos`);
  ta.addEventListener('input', () => { cnt.textContent = `${ta.value.length}/${minimo} caracteres mínimos`; });
  host.append(h('label', { class: 'campo-texto' }, h('span', null, etiqueta), ta, cnt));
  return { valor: () => ta.value.trim(), ok: () => ta.value.trim().length >= minimo };
}

/** Ordenar tarjetas en ranuras mediante selección táctil (alternativa al arrastre). */
export function ordenar(host: HTMLElement, tarjetas: string[], ranuras: string[], sem = 3, alCambiar?: () => void): { colocadas: () => (number | null)[]; limpiar: () => void } {
  const orden = mezclar(tarjetas.map((_, i) => i), sem);
  const slots: (number | null)[] = ranuras.map(() => null);
  let sel: number | null = null;
  const pool = h('div', { class: 'pool', 'aria-label': 'Tarjetas disponibles' }), lista = h('div', { class: 'ranuras', 'aria-label': 'Posiciones' });
  host.append(h('p', { class: 'ayuda-ord' }, 'Toca una tarjeta y luego la posición donde va. Toca una posición ocupada para devolver la tarjeta.'), pool, lista);
  const pintar = () => {
    pool.innerHTML = ''; lista.innerHTML = '';
    // Las tarjetas y sus contenidos los genera el propio juego (HTML de confianza: día en negrita, signos de variación…)
    for (const c of orden) if (!slots.includes(c)) pool.append(h('button', { type: 'button', class: `tarjeta ${sel === c ? 'sel' : ''}`, onclick: () => { sel = sel === c ? null : c; pintar(); } }, h('span', { html: tarjetas[c] })));
    if (!pool.children.length) pool.append(h('span', { class: 'vacio' }, 'Todas las tarjetas están colocadas.'));
    ranuras.forEach((r, k) => lista.append(h('button', { type: 'button', class: `ranura ${slots[k] !== null ? 'llena' : ''} ${sel !== null && slots[k] === null ? 'libre' : ''}`, 'aria-label': `${r}: ${slots[k] !== null ? tarjetas[slots[k]!]!.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ') : 'vacía'}`, onclick: () => {
      if (sel !== null) { slots[k] = sel; sel = null; } else if (slots[k] !== null) slots[k] = null; pintar(); alCambiar?.();
    } }, h('small', null, r), h('b', { html: slots[k] !== null ? tarjetas[slots[k]!]! : '＋' }))));
  };
  pintar();
  return { colocadas: () => [...slots], limpiar: () => { slots.fill(null); sel = null; pintar(); } };
}
