import './interface/style.css';
import { DATASET_DISENO } from './coaster/Dataset';
import { Input } from './characters/Input';
import { Prototipo } from './engine/Prototipo';
import { AudioFx } from './engine/AudioFx';
import { montarPaneles } from './interface/Paneles';
import { SaveStore, browserStorage } from './storage/SaveStore';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const store = new SaveStore(browserStorage());
const audio = new AudioFx();
const canvas = $('escena') as HTMLCanvasElement;

const input = new Input($('joystick'), $('zona-camara'), $('btn-saltar'), $('btn-correr'), canvas);
montarPaneles(DATASET_DISENO, store);

$('btn-sonido').addEventListener('click', async () => {
  const msg = await audio.activar();
  $('btn-sonido').textContent = audio.estado === 'activo' ? '🔊 Sonido activo' : '🔈 Sonido';
  $('estado-gl').textContent = msg;
});

try {
  const app = new Prototipo(canvas, DATASET_DISENO, input);
  let last = performance.now(), frames = 0, acc = 0;
  const fps = $('fps');
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now; acc += dt; frames++;
    app.actualizar(dt);
    if (acc >= 1) {
      fps.textContent = `${Math.round(frames / acc)} FPS`;
      $('estado-gl').textContent = `${app.informe.webgl} · GLB ${app.informe.glbCargado ? `OK (${app.informe.glbTriangulos} tri)` : app.informe.glbError ? 'ERROR: ' + app.informe.glbError : 'cargando…'} · guardado ${store.status}`;
      acc = 0; frames = 0;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // Exposición mínima para las pruebas automáticas del navegador (no se usa en el juego).
  (window as unknown as { __sinu: unknown }).__sinu = { informe: app.informe, store: store.status, posicion: () => app.posicion(), audio: () => audio.estado };
} catch (e) {
  $('estado-gl').textContent = `No se pudo iniciar WebGL: ${String(e).slice(0, 120)}`;
}
