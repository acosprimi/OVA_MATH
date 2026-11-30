import './interface/style.css';
import { Estado } from './core/Estado';
import { SaveStore, browserStorage } from './storage/SaveStore';
import { AudioFx } from './engine/AudioFx';
import { generarPlano } from './world/Plano';
import { UI, type AccionesUI } from './interface/UI';
import { Hub2D } from './interface/Hub2D';
import { Bitacora } from './journal/Bitacora';
import { h } from './interface/Dom';
import { Juego } from './Juego';

/**
 * Punto de entrada. Crea primero lo que NO necesita WebGL (estado, interfaz, bitácora, modo 2D) y después intenta crear el
 * mundo 3D. Si WebGL falla o la carga se bloquea, la persona usuaria nunca ve una pantalla negra: pasa al modo 2D, que
 * permite consultar los contenidos y completar las actividades esenciales con el mismo progreso.
 */
const canvas = document.getElementById('escena') as HTMLCanvasElement;
const raiz = document.getElementById('ui')!;

function falloFatal(e: unknown): void {
  raiz.innerHTML = `<div style="position:fixed;inset:0;display:grid;place-items:center;background:#0B1F26;color:#F0F0E8;font:16px system-ui;padding:24px;text-align:center;pointer-events:auto"><div><h2>No se pudo iniciar Sinú Quest</h2><p>Ocurrió un error al preparar la interfaz.</p><p><button style="font:inherit;padding:10px 18px;border-radius:10px" onclick="location.reload()">Reintentar</button></p><small>${String(e).slice(0, 160).replace(/</g, '&lt;')}</small></div></div>`;
  console.error(e);
}

let destino: AccionesUI | null = null;
const proxy = new Proxy({} as AccionesUI, { get: (_t, k: string) => (...args: unknown[]) => (destino as unknown as Record<string, (...a: unknown[]) => unknown> | null)?.[k]?.(...args) });

try {
  const estado = new Estado(new SaveStore(browserStorage()));
  const plano = generarPlano(), audio = new AudioFx();
  const ui = new UI(estado, plano, proxy);
  const bit = new Bitacora(estado, ui.capas, () => audio.clic());
  const ctx2d = { estado, abrirBitacora: (s?: string) => { void bit.abrir(s); }, sonido: (n: 'ok' | 'mal' | 'clic') => { if (n === 'ok') audio.ok(); else if (n === 'mal') audio.mal(); else audio.clic(); }, capas: ui.capas };
  const hub = new Hub2D(estado, ui, ctx2d);
  let listo = false;
  const base = (): AccionesUI => ({
    nueva: () => { /* sin 3D */ }, continuar: () => { /* sin 3D */ }, bitacora: (s) => { void bit.abrir(s); }, reanudar: () => { /* */ }, volverMenu: () => { /* */ },
    aplicarAjustes: () => { ui.aplicarAjustesVisuales(estado.p.ajustes); audio.ajustes(estado.p.ajustes.musica, estado.p.ajustes.efectos, estado.p.ajustes.volumen); estado.guardar(); },
    leerDoc: (id) => { void import('./interface/Actividades').then((A) => A.mostrarDoc(ctx2d, id)); }, clic: () => audio.clic(), importar: (j) => estado.importar(j),
    reiniciar: () => { estado.reiniciar(); estado.p.iniciado = false; estado.guardar(true); hub.pintar(); }, guardar: () => { estado.guardar(true); return estado.guardadoOk === true; },
    nodoNivel: () => '', salirRide: () => { /* */ }, modo2d: () => hub.abrir({}), guia: () => { /* */ }, camara: () => { /* */ },
  });
  const activar2D = (motivo: string) => {
    destino = base(); ui.aplicarAjustesVisuales(estado.p.ajustes); ui.ocultarCarga(); ui.els.menu!.hidden = true; hub.abrir({ aviso: motivo });
  };
  document.addEventListener('pointerdown', () => { if (audio.estado !== 'activo' && !listo) void audio.activar(); }, { passive: true, once: true });

  // Si la carga tarda demasiado se ofrece el modo 2D (nunca se deja al usuario esperando una pantalla negra)
  const vigilante = window.setTimeout(() => {
    const c = document.querySelector('#carga .carga-cont'); if (!c || listo) return;
    c.append(h('p', null, h('button', { class: 'btn sec', type: 'button', onclick: () => activar2D('La carga del mundo 3D tardó demasiado; puedes seguir en modo 2D con el mismo progreso.') }, '¿Tarda demasiado? Abrir modo 2D')));
  }, 12000);

  const shell = { estado, ui, audio, plano, hub, delegar: (a: AccionesUI) => { destino = a; } };
  try {
    const juego = new Juego(canvas, shell);
    juego.iniciar().then(() => { listo = true; window.clearTimeout(vigilante); }).catch((e) => { window.clearTimeout(vigilante); console.error(e); activar2D('No se pudo preparar el mundo 3D en este dispositivo. Puedes completar toda la investigación en modo 2D.'); });
  } catch (e) {
    window.clearTimeout(vigilante); console.error(e);
    activar2D('Tu navegador no pudo crear el contexto WebGL (activa la aceleración por hardware o prueba con Chrome actualizado). Mientras tanto, la versión 2D funciona con el mismo progreso.');
  }
  window.addEventListener('unhandledrejection', (ev) => { console.error(ev.reason); });
  window.addEventListener('error', (ev) => { console.error(ev.error ?? ev.message); });
} catch (e) { falloFatal(e); }
