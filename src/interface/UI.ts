import type { Estado, Ajustes } from '../core/Estado';
import { CAPITULOS } from '../core/Estado';
import { DATASET_DISENO } from '../coaster/Dataset';
import { calcular, formatear } from '../pedagogy/MathEngine';
import { CREDITOS, DOCUMENTOS, PISTAS_TEXTO, PISTAS_TOTAL } from '../narrative/Historia';
import type { Plano } from '../world/Plano';
import { h, $, esc } from './Dom';
import { svgGrafica } from './Graficas';
import { instalarIconos } from './Iconos';

/** Interfaz: HUD, menús, mapa, configuración, datos, informe y documentos (Doc. 3). Integrada con el mundo, no una web convencional. */
export interface AccionesUI {
  nueva: () => void; continuar: () => void; bitacora: (s?: string) => void; reanudar: () => void; volverMenu: () => void; aplicarAjustes: () => void;
  leerDoc: (id: string) => void; clic: () => void; importar: (json: string) => string | null; reiniciar: () => void; guardar: () => boolean;
  nodoNivel: (n: number) => string; salirRide: () => void; modo2d: () => void; guia: () => void; camara: () => void;
}

const NIVEL_ZONA: Record<string, number> = { exterior: 0, vestibulo: 0, atrio: 0, laboratorio: 0, hangar: 0, archivo: -1, camara: -1, mantenimiento: -1, nucleo: 1 };
const PUERTA_ZONA: Record<string, string> = { archivo: 'diag', laboratorio: 'ch1', camara: 'ch2', mantenimiento: 'ch3', hangar: 'ch4', nucleo: 'ch5' };

export class UI {
  readonly capas: HTMLElement;
  private root: HTMLElement;
  els: Record<string, HTMLElement> = {};
  private subT: ReturnType<typeof setTimeout> | null = null;
  private toastT: ReturnType<typeof setTimeout> | null = null;
  panelAbierto = false;

  constructor(readonly estado: Estado, readonly plano: Plano, readonly a: AccionesUI) {
    this.root = $('ui');
    const b = (id: string, txt: string, label: string, cls = 'ib') => h('button', { id, class: cls, type: 'button', 'aria-label': label, title: label }, txt);
    const e = this.els;
    e.joystick = h('div', { id: 'joystick', 'aria-label': 'Joystick de movimiento' }, h('div', { id: 'joystick-knob' }));
    e.zonaCamara = h('div', { id: 'zona-camara', 'aria-label': 'Área de cámara' });
    e.btnInteractuar = b('b-inter', '✋', 'Interactuar', 'ab grande'); e.btnSaltar = b('b-salto', '⤒', 'Saltar', 'ab'); e.btnCorrer = b('b-correr', '⏩', 'Correr', 'ab');
    e.tactil = h('div', { id: 'tactil' }, e.joystick, e.zonaCamara, h('div', { id: 'acciones' }, e.btnCorrer, e.btnSaltar, e.btnInteractuar));
    e.objT = h('span', { id: 'obj-t' }); e.objZ = h('small', { id: 'obj-z' });
    e.prog = h('button', { id: 'b-prog', class: 'ib txt', type: 'button', 'aria-label': 'Registros recuperados', onclick: () => { a.clic(); this.informe(); } }, '🗂 0/7');
    e.bGuia = b('b-guia', '⤳', 'Línea guía hacia el objetivo (G)'); e.bGuia.onclick = () => { a.clic(); a.guia(); };
    e.bCam = b('b-camx', '🎥', 'Primera / tercera persona (V)'); e.bCam.onclick = () => { a.clic(); a.camara(); };
    e.bNodo = b('b-nodo', '🤖', 'NODO-7 (ayuda opcional)'); e.bNodo.style.display = 'none';
    e.zonaEtq = h('div', { id: 'zona-etq' });
    e.prompt = h('div', { id: 'prompt', hidden: true });
    e.hud = h('div', { id: 'hud', hidden: true },
      h('div', { id: 'obj', class: 'caja' }, h('small', null, 'OBJETIVO'), e.objT, e.objZ),
      h('div', { id: 'der' }, e.prog, e.bGuia, e.bCam, b('b-mapa', '🗺', 'Mapa (M)', 'ib'), b('b-bit', '📖', 'Bitácora (B)', 'ib'), e.bNodo, b('b-pausa', '⏸', 'Pausa (Esc)', 'ib')), e.zonaEtq, e.prompt);
    // HUD del recorrido
    e.rVel = h('b', { id: 'r-vel' }, '0,0 m/s'); e.rEstado = h('span', { id: 'r-estado' }); e.rGraf = h('div', { id: 'r-graf', 'aria-label': 'Gráfica compacta' }); e.rLect = h('div', { id: 'r-lect' });
    e.rPausa = b('r-pausa', '⏸', 'Pausar / reanudar', 'ib'); e.rCam = b('r-cam', '🎥', 'Cambiar cámara (C)', 'ib txt'); e.rRep = b('r-rep', '↺', 'Repetir recorrido', 'ib'); e.rSalir = b('r-salir', '⏏', 'Salir del carrito', 'ib');
    e.bAcel = h('button', { id: 'b-acel', class: 'ab grande', type: 'button', 'aria-label': 'Acelerar (W)' }, '▲ Acelerar'); e.bFreno = h('button', { id: 'b-freno', class: 'ab grande', type: 'button', 'aria-label': 'Frenar (S)' }, '■ Frenar');
    e.rManual = h('div', { id: 'r-manual' }, e.bFreno, e.bAcel);
    e.ride = h('div', { id: 'ride-hud', hidden: true }, h('div', { id: 'r-izq', class: 'caja' }, e.rGraf, e.rLect), h('div', { id: 'r-top' }, e.rVel, e.rEstado, e.rCam, e.rPausa, e.rRep, e.rSalir), e.rManual);
    // subtítulos, cine, capas, toast
    e.subQ = h('b'); e.subT = h('span');
    e.sub = h('div', { id: 'sub', hidden: true, 'aria-live': 'polite' }, e.subQ, e.subT);
    e.cineTitulo = h('div', { id: 'cine-titulo' });
    e.omitir = h('button', { id: 'omitir', class: 'btn sec', type: 'button' }, 'Omitir ⏭');
    e.cine = h('div', { id: 'cine', hidden: true }, h('div', { class: 'barra sup' }), h('div', { class: 'barra inf' }), e.cineTitulo, e.omitir);
    e.fundido = h('div', { id: 'fundido' });
    e.toast = h('div', { id: 'toast', role: 'status' });
    e.orient = h('div', { id: 'orient', hidden: true }, h('div', null, h('div', { class: 'tel' }, '📱↻'), h('p', null, 'Gira tu dispositivo a horizontal para explorar.'), h('button', { class: 'btn sec', type: 'button', onclick: () => { e.orient!.hidden = true; e.orient!.dataset.omitido = '1'; } }, 'Continuar así')));
    this.capas = h('div', { id: 'capas' });
    e.menu = h('div', { id: 'menu', hidden: true });
    e.carga = h('div', { id: 'carga' }, h('div', { class: 'carga-cont' }, h('div', { class: 'logo' }, 'CES-07'), h('p', null, 'Preparando el Centro Experimental Sinú…'), h('div', { class: 'progreso' }, h('i', { id: 'carga-barra' })), h('small', { id: 'carga-txt' }, 'Cargando atrio central')));
    instalarIconos(this.root);
    this.root.append(e.hud, e.tactil, e.ride, e.sub, e.cine, e.fundido, this.capas, e.menu, e.orient, e.toast, e.carga);
    $('b-mapa').onclick = () => { a.clic(); this.mapa(); }; $('b-bit').onclick = () => { a.clic(); a.bitacora(); }; $('b-pausa').onclick = () => { a.clic(); this.pausa(); };
  }

  /* ---------- HUD ---------- */
  mostrarHud(v: boolean): void { this.els.hud!.hidden = !v; }
  mostrarTactil(v: boolean): void { this.els.tactil!.style.display = v ? '' : 'none'; }
  mostrarRide(v: boolean): void { this.els.ride!.hidden = !v; }
  setObjetivo(t: string, zona: string): void { this.els.objT!.textContent = t; this.els.objZ!.textContent = zona; }
  setProgreso(n: number): void { this.els.prog!.textContent = `🗂 ${n}/7`; }
  setPrompt(t: string | null, bloq = false): void { const p = this.els.prompt!; if (!t) { p.hidden = true; return; } p.hidden = false; p.className = bloq ? 'bloq' : ''; p.innerHTML = `<span class="ico">${bloq ? '🔒' : '✋'}</span> ${esc(t)}${bloq ? '' : '<small class="tecla">E</small>'}`; }
  setZonaEtq(t: string): void { const z = this.els.zonaEtq!; z.textContent = t; z.classList.remove('v'); void z.offsetWidth; z.classList.add('v'); }
  subtitulo(quien: string, texto: string, ms = 0, forzar = false): void {
    if (!forzar && !this.estado.p.ajustes.subtitulos) return;
    this.els.subQ!.textContent = quien ? `${quien}: ` : ''; this.els.subT!.innerHTML = esc(texto).replace(/\n/g, '<br>'); this.els.sub!.hidden = false;
    if (this.subT) clearTimeout(this.subT); if (ms) this.subT = setTimeout(() => { this.els.sub!.hidden = true; }, ms);
  }
  ocultarSub(): void { this.els.sub!.hidden = true; }
  toast(t: string, ms = 3200): void { const e = this.els.toast!; e.textContent = t; e.classList.add('v'); if (this.toastT) clearTimeout(this.toastT); this.toastT = setTimeout(() => e.classList.remove('v'), ms); }
  fundido(o: number, ms = 600): void { const f = this.els.fundido!; f.style.transition = `opacity ${ms}ms`; f.style.opacity = String(o); }
  cargaProgreso(p: number, txt: string): void { ($('carga-barra') as HTMLElement).style.width = `${p * 100}%`; $('carga-txt').textContent = txt; }
  ocultarCarga(): void { this.els.carga!.classList.add('fuera'); setTimeout(() => this.els.carga!.remove(), 700); }
  aplicarAjustesVisuales(aj: Ajustes): void {
    document.body.classList.toggle('contraste', aj.contraste); document.body.classList.toggle('texto-grande', aj.textoGrande); document.body.classList.toggle('mov-reducido', aj.movReducido); document.body.classList.toggle('zurdo', aj.zurdo); this.els.bGuia!.classList.toggle('activo', aj.guiaNavegacion);
    document.documentElement.style.setProperty('--btn', String(aj.tamBotones));
    this.els.bNodo!.style.display = aj.nodoAyuda ? '' : 'none';
  }

  /* ---------- Paneles genéricos ---------- */
  panel(titulo: string, contenido: HTMLElement | string, botones: HTMLElement[] = [], cls = ''): { cerrar: () => void; el: HTMLElement } {
    this.panelAbierto = true;
    const cuerpo = h('div', { class: 'cuerpo' }); if (typeof contenido === 'string') cuerpo.innerHTML = contenido; else cuerpo.append(contenido);
    const cerrar = () => { capa.remove(); this.panelAbierto = this.capas.querySelector('.capa') !== null; };
    const capa = h('div', { class: 'capa' }, h('section', { class: `panel ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo },
      h('header', { class: 'cab' }, h('div', null, h('h2', null, titulo)), h('button', { class: 'cerrar', type: 'button', 'aria-label': 'Cerrar', onclick: cerrar }, '✕')),
      cuerpo, h('footer', { class: 'pie' }, ...botones, h('button', { class: 'btn pri', type: 'button', onclick: cerrar }, 'Cerrar'))));
    this.capas.appendChild(capa);
    return { cerrar, el: cuerpo };
  }

  pausa(): void {
    const a = this.a;
    const btn = (t: string, f: () => void, cls = 'btn menu-b') => h('button', { class: cls, type: 'button', onclick: () => { a.clic(); f(); } }, t);
    let p: { cerrar: () => void; el: HTMLElement };
    const wrap = h('div', { class: 'menu-lista' },
      btn('▶ Continuar', () => { p.cerrar(); a.reanudar(); }), btn('📖 Bitácora', () => a.bitacora()), btn('🗺 Mapa', () => this.mapa()), btn('📂 Documentos y pistas', () => this.documentos()),
      btn('📊 Informe', () => this.informe()), btn('⚙ Configuración', () => this.config()), btn('💾 Datos y respaldo', () => this.datos()), btn('🏠 Volver al menú', () => { p.cerrar(); a.volverMenu(); }));
    p = this.panel('Pausa', wrap, [], 'pausa'); p.el.parentElement?.querySelector('.btn.pri')?.addEventListener('click', () => a.reanudar());
  }

  menuPrincipal(listo: boolean, aviso = ''): void {
    const m = this.els.menu!, a = this.a; m.hidden = false; m.innerHTML = '';
    const btn = (t: string, f: () => void, cls = 'btn menu-b', dis = false) => h('button', { class: cls, type: 'button', disabled: dis || null, onclick: () => { a.clic(); f(); } }, t);
    const hay = this.estado.hayProgreso;
    const nueva = () => { if (hay && !confirm('Se perderá el progreso guardado. ¿Empezar una nueva investigación?')) return; this.cerrarMenu(a.nueva); };
    if (this.pantallaCompletaDisponible) m.append(
      h('button', { class: 'ib menu-fs', type: 'button', 'aria-label': 'Pantalla completa', title: 'Pantalla completa', onclick: () => { a.clic(); this.pantallaCompleta(); } }, '⛶'));
    m.append(
      h('div', { class: 'menu-cont' },
        h('div', { class: 'titulo' }, h('small', null, 'CENTRO EXPERIMENTAL SINÚ · CES-07'), h('h1', null, 'SINÚ QUEST'), h('p', null, 'El misterio de los siete registros')),
        aviso ? h('p', { class: 'h2d-aviso' }, '⚠ ', aviso) : null,
        h('div', { class: 'menu-lista' },
          btn(!listo ? 'Preparando el centro…' : hay ? '▶ Continuar' : '▶ Iniciar', () => this.cerrarMenu(hay ? a.continuar : a.nueva), 'btn menu-b pri', !listo),
          btn('📚 Contenidos', () => this.contenidos()), btn('⚙ Configuración', () => this.config()), btn('ℹ Créditos', () => this.creditos()),
          hay && listo ? btn('Nueva investigación', nueva, 'btn menu-b ter') : null),
        h('small', { class: 'pie-menu' }, `Datos simulados con fines educativos. Guardado: ${this.estado.store.status === 'persistente' ? 'persistente en este navegador' : 'solo esta sesión (usa «Datos» → «Exportar respaldo»)'}.`)));
  }

  /** «Contenidos»: bitácora, actividades en 2D, documentos, informe y datos, sin entrar al mundo 3D. */
  contenidos(): void {
    const a = this.a; let p: { cerrar: () => void; el: HTMLElement };
    const fila = (ico: string, t: string, d: string, f: () => void) => h('button', { class: 'btn menu-b fila-cont', type: 'button', onclick: () => { a.clic(); f(); } }, h('span', { class: 'fc-t' }, `${ico} ${t}`), h('small', null, d));
    p = this.panel('Contenidos', h('div', { class: 'menu-lista' },
      fila('📖', 'Bitácora', 'Libro interactivo: conceptos, fórmulas, ejemplos resueltos y gráficas.', () => a.bitacora()),
      fila('▦', 'Modo 2D · actividades', 'Todas las actividades y la historia sin el mundo 3D (ideal en equipos modestos).', () => { p.cerrar(); a.modo2d(); }),
      fila('📄', 'Documentos y pistas', 'Lo que has encontrado en la investigación.', () => this.documentos()),
      fila('📊', 'Informe de desempeño', 'Resumen para ti y para tu docente.', () => this.informe()),
      fila('💾', 'Datos y respaldo', 'Guardar, exportar, importar o reiniciar.', () => this.datos())));
  }

  pantallaCompleta(): void {
    const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void }, r = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) { void (d.exitFullscreen?.() ?? d.webkitExitFullscreen?.()); }
      else { const p = r.requestFullscreen?.() ?? r.webkitRequestFullscreen?.(); void p?.catch?.(() => this.toast('Tu navegador no permitió la pantalla completa.')); const o = screen.orientation as ScreenOrientation & { lock?: (t: string) => Promise<void> }; if (this.estado.p.ajustes.zurdo !== undefined) void o?.lock?.('landscape')?.catch(() => { /* no disponible */ }); }
    } catch { this.toast('Pantalla completa no disponible en este navegador.'); }
  }
  get pantallaCompletaDisponible(): boolean { const d = document as Document & { webkitFullscreenEnabled?: boolean }; return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled); }
  cerrarMenu(f?: () => void): void { this.els.menu!.hidden = true; f?.(); }

  creditos(): void { this.panel('Créditos', `<div class="documento">${CREDITOS.map((c) => `<p>${esc(c)}</p>`).join('')}</div>`); }

  config(): void {
    const aj = this.estado.p.ajustes, a = this.a;
    const cont = h('div', { class: 'config' });
    const cambiar = () => { this.estado.guardar(); a.aplicarAjustes(); };
    const check = (k: keyof Ajustes, txt: string, ayuda = '') => h('label', { class: 'fila-cfg' }, h('input', { type: 'checkbox', checked: aj[k] ? true : null, onchange: (e: Event) => { (aj as unknown as Record<string, unknown>)[k] = (e.target as HTMLInputElement).checked; cambiar(); } }), h('span', null, txt, ayuda ? h('small', null, ayuda) : null));
    const rango = (k: 'sensCamara' | 'sensJoystick' | 'tamBotones' | 'volumen', txt: string, min: number, max: number) => { const o = h('output', null, aj[k].toFixed(1)); return h('label', { class: 'fila-cfg col' }, h('span', null, txt, ' ', o), h('input', { type: 'range', min, max, step: 0.1, value: aj[k], oninput: (e: Event) => { aj[k] = Number((e.target as HTMLInputElement).value); o.textContent = aj[k].toFixed(1); cambiar(); } })); };
    const cal = h('select', { class: 'campo', 'aria-label': 'Calidad gráfica', onchange: (e: Event) => { aj.calidad = (e.target as HTMLSelectElement).value as Ajustes['calidad']; cambiar(); } }, ...(['baja', 'media', 'alta'] as const).map((q) => h('option', { value: q, selected: aj.calidad === q ? true : null }, q === 'baja' ? 'Optimizada (celulares)' : q === 'media' ? 'Equilibrada' : 'Alta')));
    cont.append(h('h3', null, 'Gráficos'), h('label', { class: 'fila-cfg col' }, h('span', null, 'Calidad (resolución de render, luces y lluvia)'), cal),
      h('h3', null, 'Controles'), check('zurdo', 'Controles para zurdos', 'Intercambia el lado del joystick y de los botones.'), check('vibracion', 'Vibración al tocar botones'), rango('sensCamara', 'Sensibilidad de cámara', 0.4, 2.2), rango('sensJoystick', 'Sensibilidad del joystick', 0.5, 1.5), rango('tamBotones', 'Tamaño de los botones táctiles', 0.8, 1.5),
      h('h3', null, 'Audio y accesibilidad'), rango('volumen', 'Volumen general', 0, 1), check('musica', 'Música ambiental'), check('efectos', 'Efectos de sonido'), check('subtitulos', 'Subtítulos'), check('movReducido', 'Reducir movimiento', 'Sin balanceo de cámara ni sacudidas; la bitácora cambia de página sin animación.'), check('contraste', 'Alto contraste'), check('textoGrande', 'Texto grande'),
      h('h3', null, 'Navegación, asistente y recorrido'), check('guiaNavegacion', 'Línea guía hacia el objetivo', 'Muestra un camino luminoso en el suelo hacia el objetivo actual. Puedes activarla también con el botón de ruta del HUD o con G.'), check('nodoAyuda', 'Activar ayuda opcional de NODO-7', 'Silencioso: solo ofrece pistas en tres niveles cuando tú las pides.'), check('camaraPrimeraPersona', 'Iniciar el recorrido en primera persona'));
    this.panel('Configuración', cont);
  }

  datos(): void {
    const a = this.a, est = this.estado;
    const estado = h('p', { class: 'nota' }, `Almacenamiento: ${est.store.status === 'persistente' ? '✔ persistente (se verificó escribiendo y leyendo)' : '⚠ no persistente: el progreso solo vive en esta sesión. Exporta un respaldo para no perderlo.'}`);
    const ta = h('textarea', { class: 'campo texto', rows: 5, spellcheck: 'false', 'aria-label': 'Respaldo JSON', placeholder: 'Aquí aparece el respaldo. Pega uno para importarlo.' }) as HTMLTextAreaElement;
    const res = h('p', { role: 'status', class: 'nota' });
    const exportar = () => { est.guardar(true); const j = est.store.exportJson(); if (!j) { res.textContent = 'No hay progreso que exportar todavía.'; return; } ta.value = j; try { const bl = new Blob([j], { type: 'application/json' }); const u = URL.createObjectURL(bl); const l = h('a', { href: u, download: `sinuquest-respaldo-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); res.textContent = 'Respaldo generado. Si la descarga no se inició, copia el texto de la caja.'; } catch { res.textContent = 'Copia el texto de la caja y guárdalo en un archivo.'; } };
    const cont = h('div', null, estado, h('div', { class: 'fila' },
      h('button', { class: 'btn sec', type: 'button', onclick: () => { res.textContent = a.guardar() ? '✔ Guardado verificado en el navegador.' : '⚠ No se pudo guardar de forma persistente. Usa «Exportar respaldo».'; } }, '💾 Guardar ahora'), h('button', { class: 'btn sec', type: 'button', onclick: exportar }, '⬇ Exportar respaldo')), ta,
      h('div', { class: 'fila' }, h('button', { class: 'btn sec', type: 'button', onclick: () => { const e = a.importar(ta.value); res.textContent = e ?? '✔ Progreso importado.'; } }, '⬆ Importar pegado'),
        h('label', { class: 'btn sec archivo' }, 'Importar archivo', h('input', { type: 'file', accept: 'application/json,.json', onchange: async (e: Event) => { const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return; const t = await f.text(); ta.value = t; res.textContent = a.importar(t) ?? '✔ Progreso importado.'; } }))),
      res, h('hr'), h('button', { class: 'btn peligro', type: 'button', onclick: () => { if (confirm('¿Borrar TODO el progreso de esta investigación?')) { a.reiniciar(); res.textContent = 'Progreso reiniciado.'; } } }, '🗑 Reiniciar progreso'));
    this.panel('Datos y respaldo', cont);
  }

  documentos(): void {
    const e = this.estado.p, cont = h('div', null,
      h('p', { class: 'nota' }, `Documentos encontrados: ${e.docs.length}/${Object.keys(DOCUMENTOS).length}.`),
      h('div', { class: 'lista-docs' }, ...Object.entries(DOCUMENTOS).map(([id, d]) => e.docs.includes(id) ? h('button', { class: 'btn sec doc-b', type: 'button', onclick: () => { this.a.clic(); this.a.leerDoc(id); } }, `📄 ${d.titulo}`) : h('div', { class: 'doc-b bloq' }, '▒▒▒ documento sin recuperar'))),
      h('h3', null, `Pistas reunidas (${e.pistasVistas.length}/${PISTAS_TOTAL.length})`), h('ul', { class: 'pistas' }, ...PISTAS_TOTAL.map((p) => h('li', { class: e.pistasVistas.includes(p) ? '' : 'bloq' }, e.pistasVistas.includes(p) ? PISTAS_TEXTO[p]! : '— pista sin descubrir —'))));
    this.panel('Documentos y pistas', cont);
  }

  mapa(pos?: { x: number; y: number; z: number }, objetivo?: { x: number; y: number; z: number; texto: string }): void {
    const est = this.estado, pl = this.plano;
    const nivelActual = pos ? (pos.y < -1.5 ? -1 : pos.y > 3 && pos.z < -12 ? 1 : 0) : 0;
    let nivel = nivelActual;
    const cont = h('div', { class: 'mapa' }); const svgHost = h('div'); const tabs = h('div', { class: 'chips' });
    const dib = () => {
      tabs.innerHTML = ''; ([[-1, 'Nivel −1 · técnico'], [0, 'Nivel 0 · principal'], [1, 'Nivel +1 · galería']] as const).forEach(([n, t]) => tabs.append(h('button', { class: `chip ${n === nivel ? 'sel' : ''}`, type: 'button', onclick: () => { nivel = n; dib(); } }, t)));
      const rects = pl.zonas.filter((z) => NIVEL_ZONA[z.id] === nivel || (z.id === 'atrio' && nivel === 1)).map((z) => {
        const unl = !PUERTA_ZONA[z.id] || est.flag(PUERTA_ZONA[z.id]!); const atrioG = z.id === 'atrio' && nivel === 1;
        return z.rects.map((r) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" rx="1" fill="${atrioG ? 'none' : unl ? '#176C70' : '#28343A'}" fill-opacity="${atrioG ? 1 : 0.75}" stroke="${atrioG ? '#E5A84B' : '#B9C6C1'}" stroke-dasharray="${atrioG ? '2 1' : ''}" stroke-width=".5"/>`).join('') +
          `<text x="${(z.rects[0]![0] + z.rects[0]![2]) / 2}" y="${(z.rects[0]![1] + z.rects[0]![3]) / 2}" text-anchor="middle" font-size="3.2" fill="#F0F0E8" font-weight="700">${esc(z.codigo)}${unl ? '' : ' 🔒'}</text>`;
      }).join('');
      const me = pos && nivelActual === nivel ? `<circle cx="${pos.x}" cy="${pos.z}" r="1.6" fill="#E5A84B" stroke="#fff" stroke-width=".5"/><text x="${pos.x + 2.2}" y="${pos.z + 1}" font-size="2.6" fill="#fff">Tú</text>` : '';
      const ob = objetivo && ((objetivo.y < -1.5 ? -1 : objetivo.y > 3 && objetivo.z < -12 ? 1 : 0) === nivel) ? `<path d="M${objetivo.x} ${objetivo.z - 2.6} l1.3 2.6 2.6 .3 -2 1.8 .6 2.6 -2.5 -1.4 -2.5 1.4 .6 -2.6 -2 -1.8 2.6 -.3z" fill="#2ab7bd" stroke="#fff" stroke-width=".3"/>` : '';
      svgHost.innerHTML = `<svg viewBox="-46 -34 92 94" role="img" aria-label="Mapa esquemático del CES-07" class="mapa-svg"><rect x="-46" y="-34" width="92" height="94" fill="#0B1F26"/>${rects}${ob}${me}</svg>`;
    };
    dib();
    cont.append(tabs, svgHost, h('p', { class: 'nota' }, objetivo ? `★ Objetivo: ${objetivo.texto}` : 'Mapa esquemático. No revela acertijos ni documentos.'), h('p', { class: 'nota' }, 'Conexiones: Atrio ↔ Laboratorio · Atrio ↓ Archivo (escalera) ↔ Cámara ↔ Mantenimiento ↑ Hangar · Atrio ↑ Galería ↔ Núcleo.'));
    this.panel('Mapa', cont);
  }

  /** Informe de desempeño y evidencias (Doc. 3 §13). No califica respuestas abiertas. */
  informe(): void {
    const e = this.estado, inf = e.informe(), r = calcular(DATASET_DISENO), f = (n: number) => formatear(n);
    const dg = Object.values(e.p.diag), fn = Object.values(e.p.final);
    const sc = (a: (boolean | null)[]) => (a.length ? `${a.filter(Boolean).length}/${a.length}` : '—');
    const textos: string[] = [];
    for (const [id, a] of Object.entries(e.p.act)) for (const [k, v] of Object.entries(a.evidencias)) if (typeof v === 'string' && v.length > 20) textos.push(`<li><b>${esc(id)} · ${esc(k)}:</b> ${esc(v)}</li>`);
    const html = `<div class="informe"><p class="nota">Evidencias de desempeño dentro del OVA; no son prueba suficiente de una mejora educativa general. Las respuestas abiertas no se califican automáticamente.</p>
      <table class="tabla"><tbody><tr><td>Registros recuperados</td><td><b>${inf.registros}/7</b></td></tr><tr><td>Actividades completadas</td><td><b>${inf.completadas}/${inf.totalActs}</b></td></tr>
      <tr><td>Pasos acertados al primer intento</td><td>${inf.primero}/${inf.pasos}</td></tr><tr><td>Respuestas corregidas tras errar</td><td>${inf.corregidas}</td></tr><tr><td>Pistas utilizadas</td><td>${inf.pistas}</td></tr><tr><td>Diagnóstico (retos correctos)</td><td>${sc(dg)}</td></tr><tr><td>Verificación final (retos correctos)</td><td>${sc(fn)}</td></tr></tbody></table>
      <h3>Resultados matemáticos de la serie simulada</h3><p>Máximo ${f(r.maximo.nivel)} m (${r.maximo.dia}) · mínimo ${f(r.minimo.nivel)} m (${r.minimo.dia}) · rango ${f(r.rango)} m · variación neta ${formatear(r.variacionNeta, 1, true)} m · tasa media ${formatear(r.tasaMedia, 2, true)} m/día.</p>
      <h3>Capítulos</h3><ul>${Object.entries(CAPITULOS).map(([n, c]) => `<li>${e.flag('ch' + n) ? '✔' : '○'} Capítulo ${n}: ${esc(c.titulo)}</li>`).join('')}</ul>
      <h3>Explicaciones escritas (para revisión docente)</h3>${textos.length ? `<ul>${textos.join('')}</ul>` : '<p class="nota">Aún no hay explicaciones.</p>'}</div>`;
    const texto = () => `SINÚ QUEST — INFORME\nRegistros: ${inf.registros}/7\nActividades: ${inf.completadas}/${inf.totalActs}\nPrimer intento: ${inf.primero}/${inf.pasos}\nCorregidas: ${inf.corregidas}\nPistas: ${inf.pistas}\nDiagnóstico: ${sc(dg)}\nFinal: ${sc(fn)}\n\n` + Object.entries(e.p.act).flatMap(([id, a]) => Object.entries(a.evidencias).map(([k, v]) => `${id}.${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)).join('\n');
    const descargar = () => { const bl = new Blob([texto()], { type: 'text/plain;charset=utf-8' }); const u = URL.createObjectURL(bl); const l = h('a', { href: u, download: 'sinuquest-informe.txt' }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
    const p = this.panel('Informe', html, [h('button', { class: 'btn sec', type: 'button', onclick: descargar }, '⬇ Exportar informe (.txt)'), h('button', { class: 'btn sec', type: 'button', onclick: () => { const ta = h('textarea', { class: 'campo texto', rows: 8 }) as HTMLTextAreaElement; ta.value = texto(); p.el.append(ta); ta.select(); try { document.execCommand('copy'); } catch { /* manual */ } } }, '📋 Mostrar texto para copiar')]);
  }

  /** Panel de ayuda opcional de NODO-7: 3 niveles (orientación, procedimiento, pista específica). */
  panelNodo(clave: string): void {
    const cont = h('div'); const salida = h('div', { class: 'fb info' }, 'NODO-7 está en silencio. Pide ayuda solo si la necesitas; no resolveré la actividad por ti.');
    const nivel = (n: number, t: string) => h('button', { class: 'btn sec', type: 'button', onclick: () => { this.estado.p.nodoUsos++; this.estado.guardar(); salida.innerHTML = `<b>NODO-7 · nivel ${n + 1}.</b> ${esc(this.a.nodoNivel(n))}`; } }, t);
    cont.append(h('div', { class: 'fila' }, nivel(0, '1 · Orientación'), nivel(1, '2 · Procedimiento'), nivel(2, '3 · Pista específica')), salida, h('small', { class: 'nota' }, `Objetivo actual: ${clave}`));
    this.panel('🤖 NODO-7 · ayuda opcional', cont);
  }
}

export { svgGrafica };
