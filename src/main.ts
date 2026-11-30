import './interface/style.css';
import './interface/centro.css';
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
  const tactil = window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const controles = new Controles(estado, tactil, raiz);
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
  let juego: Juego | null = null, arrancando = false, pendiente: 'nueva' | 'continuar' | null = null;
  const volverAlMenu = () => { ui.menuPrincipal(true); };
  /**
   * Menú con fondo 3D cinematográfico: crea el mundo SOLO con las tres zonas ligeras del núcleo (exterior, vestíbulo,
   * atrio) — nunca toda la instalación. Si WebGL falla o tarda, el menú estático CSS sigue funcionando con todo disponible.
   */
  const arrancarMenu3D = async (): Promise<void> => {
    if (juego || arrancando) return; arrancando = true;
    try {
      juego = new Juego(canvas, shell);
      await juego.iniciar(); listo = true; document.body.classList.add('mundo3d');
    } catch (e) { console.error(e); juego = null; /* sin WebGL: el menú estático y el modo 2D siguen disponibles */ }
    finally { arrancando = false; const p = pendiente; pendiente = null; if (p) void arrancar3D(p); }
  };
  /**
   * El mundo 3D completo se prepara al pulsar Jugar/Continuar (dentro del gesto: ya se pidió la pantalla completa).
   * El modo 2D, los contenidos, la bitácora y la configuración funcionan sin Three.js.
   */
  const arrancar3D = async (inicio: 'nueva' | 'continuar') => {
    if (arrancando) { pendiente = inicio; ui.els.menu!.hidden = true; ui.mostrarCarga('Preparando el mundo 3D…'); return; }
    arrancando = true;
    ui.els.menu!.hidden = true; ui.mostrarCarga('Preparando el mundo 3D…');
    const vig = window.setTimeout(() => {
      const c = document.querySelector('#carga .carga-cont'); if (!c || listo) return;
      c.append(h('p', { class: 'carga-vigia' }, h('button', { class: 'btn sec', type: 'button', onclick: () => activar2D('La carga del mundo 3D tardó demasiado; puedes seguir en modo 2D con el mismo progreso.') }, '¿Tarda demasiado? Abrir modo 2D')));
    }, 12000);
    try {
      await new Promise((r) => setTimeout(r, 30)); // deja pintar la pantalla de carga
      if (!juego) juego = new Juego(canvas, shell);
      await juego.iniciar(inicio); listo = true; document.body.classList.add('mundo3d');
    } catch (e) {
      console.error(e); juego = null; activar2D('No se pudo preparar el mundo 3D en este dispositivo (WebGL no disponible o sin memoria). Puedes completar toda la investigación en modo 2D con el mismo progreso.');
    } finally { window.clearTimeout(vig); arrancando = false; }
  };
  const base = (): AccionesUI => ({
    nueva: () => { void arrancar3D('nueva'); }, continuar: () => { void arrancar3D('continuar'); }, bitacora: (s) => { void bit.abrir(s); }, reanudar: () => { /* */ }, volverMenu: () => { /* */ },
    aplicarAjustes: () => { ui.aplicarAjustesVisuales(estado.p.ajustes); aplicarAudio(); controles.refrescar(); estado.guardar(); },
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

  const shell = { estado, ui, audio, plano, hub, voces, controles, delegar: (a: AccionesUI) => { destino = a; } };
  destino = base(); ui.aplicarAjustesVisuales(estado.p.ajustes);
  ui.ocultarCarga(); ui.menuPrincipal(true);
  void arrancarMenu3D(); // fondo 3D del menú (solo exterior+vestíbulo+atrio); sin WebGL queda el menú estático
  window.addEventListener('unhandledrejection', (ev) => { console.error(ev.reason); });
  window.addEventListener('error', (ev) => { console.error(ev.error ?? ev.message); });
} catch (e) { falloFatal(e); }
