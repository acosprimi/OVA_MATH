import { PRUEBAS, ACTIVIDADES_PRUEBA } from '../engine/Pruebas';
import { PERFILES, type Calidad } from '../engine/Perfiles';
import { NOMBRES_ESCENA } from '../narrative/Escenas';
import { h } from './Dom';

/** Acciones que el modo de pruebas pide al juego (las implementa Juego.accPruebas). */
export interface AccPruebas {
  activo: () => boolean; actual: () => string; desbloqueado: () => boolean; fps: () => boolean;
  ir: (id: string) => void; siguiente: () => void; reiniciarCap: () => void; saltarAct: () => void; cine: (n: string) => void; carrito: () => void; camaras: () => void;
  desbloquear: (v: boolean) => boolean; objetivo: () => string; posicion: () => void; stats: (v: boolean) => void; habitacion: (id: string) => void; actividad: (id: string) => void; completarCap: () => void; maquinaria: () => void; zonas: () => Array<[string, string]>; probarVoz: (c: 'narrador' | 'asistente') => void; perfil: (c: Calidad) => void; salir: () => void;
}
type PanelFn = (titulo: string, contenido: HTMLElement, botones?: HTMLElement[], cls?: string) => { cerrar: () => void; el: HTMLElement };

/** Panel del Modo de pruebas (Configuración avanzada). Todo ocurre sobre un progreso independiente: no genera calificaciones. */
export function abrirPanelPruebas(panel: PanelFn, acc: AccPruebas): void {
  const salida = h('pre', { class: 'pr-salida', 'aria-live': 'polite' }, 'Elige un punto de la historia para iniciar. Los objetivos, puertas, eventos y objetos se preparan automáticamente.');
  let p: { cerrar: () => void; el: HTMLElement };
  const cerrarYHacer = (f: () => void) => () => { p.cerrar(); f(); };
  const sel = h('select', { class: 'campo', 'aria-label': 'Capítulo o punto de la historia' }, ...PRUEBAS.map((x) => h('option', { value: x.id, selected: x.id === acc.actual() ? true : null }, x.nombre))) as HTMLSelectElement;
  const selCine = h('select', { class: 'campo', 'aria-label': 'Cinemática' }, ...Object.entries(NOMBRES_ESCENA).map(([k, v]) => h('option', { value: k }, v))) as HTMLSelectElement;
  const selHab = h('select', { class: 'campo', 'aria-label': 'Habitación' }, ...acc.zonas().map(([k, v]) => h('option', { value: k }, v))) as HTMLSelectElement;
  const selAct = h('select', { class: 'campo', 'aria-label': 'Actividad' }, ...ACTIVIDADES_PRUEBA.map((x) => h('option', { value: x.id }, x.nombre))) as HTMLSelectElement;
  const b = (t: string, f: () => void, cls = 'btn sec') => h('button', { type: 'button', class: cls, onclick: f }, t);
  let desbl = acc.desbloqueado(), fps = acc.fps();
  const bDes = b(desbl ? '🔓 Habitaciones desbloqueadas' : '🔒 Desbloquear habitaciones', () => { desbl = acc.desbloquear(!desbl); bDes.textContent = desbl ? '🔓 Habitaciones desbloqueadas' : '🔒 Desbloquear habitaciones'; });
  const bFps = b(fps ? '📈 FPS: activado' : '📈 Mostrar FPS y estadísticas', () => { fps = !fps; acc.stats(fps); bFps.textContent = fps ? '📈 FPS: activado' : '📈 Mostrar FPS y estadísticas'; });
  const cuerpo = h('div', { class: 'pruebas' },
    h('p', { class: 'candado' }, '🧪 Modo de pruebas (el informe docente y el respaldo quedan deshabilitados o marcados como DIAGNÓSTICO TÉCNICO): usa un progreso INDEPENDIENTE. No genera calificaciones, no altera los resultados del estudiante y no marca actividades superadas en la partida real. Al salir, la partida se restaura exactamente como estaba.'),
    h('h3', null, 'Ir a un punto de la historia'), h('div', { class: 'fila' }, sel, b('Ir ▶', cerrarYHacer(() => acc.ir(sel.value)), 'btn pri')),
    h('h3', null, 'Capítulo actual'), h('div', { class: 'pr-grid' }, b('⏭ Siguiente capítulo', cerrarYHacer(() => acc.siguiente())), b('↺ Reiniciar capítulo', cerrarYHacer(() => acc.reiniciarCap())), b('✔ Saltar actividad', cerrarYHacer(() => acc.saltarAct())), b('📍 Restablecer posición', cerrarYHacer(() => acc.posicion())), b('🎯 Consultar objetivo', () => { salida.textContent = acc.objetivo(); }), bDes),
    h('h3', null, 'Habitaciones (se desbloquean temporalmente)'), h('div', { class: 'fila' }, selHab, b('Ir ▶', cerrarYHacer(() => acc.habitacion(selHab.value)), 'btn pri')),
    h('h3', null, 'Actividades (prepara capítulos previos, puertas y objetivo)'), h('div', { class: 'fila' }, selAct, b('Abrir ▶', cerrarYHacer(() => acc.actividad(selAct.value)), 'btn pri')),
    h('div', { class: 'pr-grid' }, b('📝 Evaluación final', cerrarYHacer(() => acc.actividad('nuc_final'))), b('🏁 Epílogo', cerrarYHacer(() => acc.ir('epilogo'))), b('🎢 Montaña rusa', cerrarYHacer(() => acc.carrito())), b('⚙ Demostrar maquinaria', cerrarYHacer(() => acc.maquinaria())), b('⏩ Completar capítulo (temporal)', cerrarYHacer(() => acc.completarCap()))),
    h('h3', null, 'Cinemáticas'), h('div', { class: 'fila' }, selCine, b('Reproducir ▶', cerrarYHacer(() => acc.cine(selCine.value)), 'btn pri')),
    h('h3', null, 'Mecanismos y cámaras'), h('div', { class: 'pr-grid' }, b('🎢 Probar el carrito', cerrarYHacer(() => acc.carrito())), b('🎥 Probar cámaras', cerrarYHacer(() => acc.camaras())), b('🚙 Probar el vehículo', cerrarYHacer(() => acc.ir('vehiculo'))), b('🏁 Llegada al CES-07', cerrarYHacer(() => acc.ir('llegada'))), b('🌄 Prólogo completo', cerrarYHacer(() => acc.ir('prologo')))),
    h('h3', null, 'Voces'), h('div', { class: 'pr-grid' }, b('🎙 Probar narrador', () => acc.probarVoz('narrador')), b('🗣 Probar asistente', () => acc.probarVoz('asistente'))),
    h('h3', null, 'Rendimiento y perfil gráfico'), h('div', { class: 'pr-grid' }, bFps, ...(['baja', 'media', 'alta'] as Calidad[]).map((c) => b(`Perfil ${PERFILES[c].nombre}`, () => { acc.perfil(c); salida.textContent = PERFILES[c].etiqueta; }))),
    salida, h('hr'), b('⏏ Salir del modo de pruebas y restaurar la partida', cerrarYHacer(() => acc.salir()), 'btn peligro'));
  p = panel('🧪 Modo de pruebas', cuerpo, [], 'pruebas-panel');
}
