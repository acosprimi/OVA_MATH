import './interface/style.css';
import './interface/centro.css';
import './interface/menu.css';
import { Entrada } from './interface/Entrada';
import { Estado } from './core/Estado';
import { SaveStore, browserStorage } from './storage/SaveStore';
import { AudioFx } from './engine/AudioFx';
import { Voces } from './engine/Voces';
import { generarPlano } from './world/Plano';
import { UI, type AccionesUI } from './interface/UI';
import { Hub2D } from './interface/Hub2D';
import { Centro } from './interface/Centro';
import { Controles } from './interface/Controles';
import { Bitacora } from './journal/Bitacora';
import { h } from './interface/Dom';
import { Juego } from './Juego';

/**
 * Punto de entrada. Crea primero lo que NO necesita WebGL (estado, interfaz, bitácora, centro de conocimiento, modo 2D, teclados
 * propios y voces) y después intenta crear el mundo 3D. Si WebGL falla o la carga se bloquea, la persona usuaria nunca ve una
 * pantalla negra: pasa al modo 2D, que usa el mismo progreso. NO se hace ninguna petición externa al iniciar.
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
  const plano = generarPlano(), audio = new AudioFx(), voces = new Voces();
  const ui = new UI(estado, plano, proxy);
  // Método de entrada: capacidades del dispositivo + eventos reales (toque, teclado, ratón); nunca el ancho de pantalla.
  const entrada = new Entrada(undefined, estado.p.ajustes.controles ?? 'auto');
  const controles = new Controles(estado, () => entrada.tactil, raiz);
  const bit = new Bitacora(estado, ui.capas, () => audio.clic());
  const ctx2d = { estado, abrirBitacora: (s?: string) => { void bit.abrir(s); }, sonido: (n: 'ok' | 'mal' | 'clic') => { if (n === 'ok') audio.ok(); else if (n === 'mal') audio.mal(); else audio.clic(); }, capas: ui.capas };
  const hub = new Hub2D(estado, ui, ctx2d);
  ui.voces = voces; voces.onSub = (c, q, t) => ui.subtituloCanal(c, q, t);
  ui.centro = new Centro(estado, ui, (s) => { void bit.abrir(s); });
  let listo = false;
  const aplicarAudio = () => {
    const aj = estado.p.ajustes; audio.ajustes(aj.musica, aj.efectos, aj.volumen);
    for (const c of ['musica', 'ambiente', 'efectos', 'maquinaria'] as const) audio.canal(c, aj.audio[c].vol, aj.audio[c].mute);
    for (const c of ['narrador', 'asistente'] as const) voces.fijar(c, aj.audio[c].vol, aj.audio[c].mute);
  };
  let juego: Juego | null = null, arrancando = false, menuP: Promise<void> | null = null;
  const volverAlMenu = () => { ui.menuPrincipal(true); };
  /**
   * El mundo 3D se crea SOLO bajo demanda (Jugar/Continuar). El menú, el modo 2D, los contenidos, la bitácora y la configuración
   * funcionan sin inicializar Three.js, WebGL, modelos, texturas ni el mundo. La pantalla completa ya se pidió dentro del gesto.
   */
  const arrancar3D = async (inicio: 'nueva' | 'continuar') => {
    if (arrancando) return; arrancando = true;
    ui.els.menu!.hidden = true; ui.mostrarCarga('Preparando el mundo 3D…');
    const vig = window.setTimeout(() => {
      const c = document.querySelector('#carga .carga-cont'); if (!c || listo) return;
      c.append(h('p', { class: 'carga-vigia' }, h('button', { class: 'btn sec', type: 'button', onclick: () => activar2D('La carga del mundo 3D tardó demasiado; puedes seguir en modo 2D con el mismo progreso.') }, '¿Tarda demasiado? Abrir modo 2D')));
    }, 12000);
    try {
      await new Promise((r) => setTimeout(r, 30)); // deja pintar la pantalla de carga
      if (menuP) await menuP.catch(() => { /* el fondo del menú falló: se intenta el juego completo */ });
      if (!juego) juego = new Juego(canvas, shell);
      await juego.iniciar(inicio); listo = true; document.body.classList.add('mundo3d');
    } catch (e) {
      console.error(e); juego = null; activar2D('No se pudo preparar el mundo 3D en este dispositivo (WebGL no disponible o sin memoria). Puedes completar toda la investigación en modo 2D con el mismo progreso.');
    } finally { window.clearTimeout(vig); arrancando = false; }
  };
  const base = (): AccionesUI => ({
    nueva: () => { void arrancar3D('nueva'); }, continuar: () => { void arrancar3D('continuar'); }, bitacora: (s) => { void bit.abrir(s); }, reanudar: () => { /* */ }, volverMenu: () => { /* */ },
    aplicarAjustes: () => { entrada.fijarPreferencia(estado.p.ajustes.controles ?? 'auto'); ui.aplicarAjustesVisuales(estado.p.ajustes); aplicarAudio(); controles.refrescar(); estado.guardar(); },
    leerDoc: (id) => { void import('./interface/Actividades').then((A) => A.mostrarDoc(ctx2d, id)); }, clic: () => audio.clic(), importar: (j) => estado.importar(j),
    reiniciar: () => { estado.reiniciar(); estado.p.iniciado = false; estado.guardar(true); hub.pintar(); volverAlMenu(); }, guardar: () => { estado.guardar(true); return estado.guardadoOk === true; },
    nodoNivel: () => '', salirRide: () => { /* */ }, modo2d: () => hub.abrir({ volver: volverAlMenu }), guia: () => { /* */ }, camara: () => { /* */ },
    pruebas: () => ui.toast('El modo de pruebas requiere el mundo 3D: pulsa Jugar o Continuar primero.'), ayuda: () => { /* */ }, salirPruebas: () => { /* */ }, pausa3D: () => { /* */ },
  });
  const activar2D = (motivo: string) => {
    destino = base(); ui.aplicarAjustesVisuales(estado.p.ajustes); aplicarAudio(); ui.ocultarCarga(); ui.els.menu!.hidden = true; hub.abrir({ aviso: motivo, volver: volverAlMenu });
  };
  document.addEventListener('pointerdown', () => { if (audio.estado !== 'activo' && !listo) void audio.activar(); }, { passive: true, once: true });
  aplicarAudio();

  const shell = { estado, ui, audio, plano, hub, voces, controles, entrada, delegar: (a: AccionesUI) => { destino = a; } };
  destino = base(); ui.aplicarAjustesVisuales(estado.p.ajustes);
  ui.ocultarCarga(); ui.menuPrincipal(true);
  /**
   * Fondo del menú: el atrio real del CES-07 (solo esa zona, sin construir el resto del mundo). En Android de gama baja, sin WebGL o por
   * preferencia se queda la ilustración estática; en todos los casos «Modo 2D» y «Contenidos» funcionan sin 3D.
   */
  const hayWebGL = (): boolean => { try { const c = document.createElement('canvas'), g = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null; g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
  const gamaBaja = (): boolean => { const n = navigator as Navigator & { deviceMemory?: number }; const movil = entrada.tactil || /Android/i.test(navigator.userAgent); return movil && ((n.deviceMemory ?? 4) <= 4 || (navigator.hardwareConcurrency ?? 4) <= 4); };
  const quiere3D = (): boolean => { const f = estado.p.ajustes.fondoMenu ?? 'auto'; if (f === 'simple' || !hayWebGL()) return false; return f === '3d' || !gamaBaja(); };
  if (quiere3D()) {
    window.setTimeout(() => {
      menuP = (async () => { juego = new Juego(canvas, shell); await juego.iniciarMenu(); document.body.classList.add('mundo3d'); })();
      menuP.catch((e) => { console.error(e); juego = null; menuP = null; destino = base(); document.body.classList.remove('mundo3d'); });
    }, 150);
  }
  window.setInterval(() => { if (!juego) audio.actualizar(0.5); }, 500); // música ambiental del menú cuando no hay escena 3D
  window.addEventListener('unhandledrejection', (ev) => { console.error(ev.reason); });
  window.addEventListener('error', (ev) => { console.error(ev.error ?? ev.message); });
} catch (e) { falloFatal(e); }
