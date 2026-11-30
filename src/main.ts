import './interface/style.css';
import { Juego } from './Juego';

/** Punto de entrada: crea el juego, muestra la carga progresiva y el menú principal. Sin red ni recursos externos. */
const canvas = document.getElementById('escena') as HTMLCanvasElement;
try {
  const juego = new Juego(canvas);
  void juego.iniciar();
} catch (e) {
  const ui = document.getElementById('ui')!;
  ui.innerHTML = `<div style="position:fixed;inset:0;display:grid;place-items:center;background:#0B1F26;color:#F0F0E8;font:16px system-ui;padding:24px;text-align:center"><div><h2>No se pudo iniciar Sinú Quest</h2><p>Tu navegador no pudo crear el contexto WebGL. Prueba con Chrome actualizado y activa la aceleración por hardware.</p><small>${String(e).slice(0, 160)}</small></div></div>`;
  console.error(e);
}
