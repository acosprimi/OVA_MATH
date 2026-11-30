import { h } from './Dom';
import { ICONOS } from './Iconos';
import type { UI } from './UI';

/**
 * Menú principal con aspecto de videojuego: título con composición propia, lista minimalista de acciones con iconos SVG y un fondo
 * que es el atrio real del CES-07 (cuando el dispositivo lo permite) o, si no hay WebGL o es un Android de gama baja, una ilustración
 * SVG estática con animación mínima. En ambos casos «Modo 2D» y «Contenidos» siguen disponibles.
 */
const ico = (n: string): HTMLElement => h('span', { class: 'ico', html: ICONOS[n] ?? '' });

/** Alternativa visual sin WebGL: silueta del complejo bajo la lluvia, riel suspendido con su carrito y engranajes lentos. */
export function fondoSimple(): HTMLElement {
  const ventanas = Array.from({ length: 26 }, (_, i) => { const x = 250 + (i % 13) * 84, y = 560 + Math.floor(i / 13) * 52, c = i % 5 === 0 ? '#e5a84b' : '#2ab7bd'; return `<rect class="vt" style="animation-delay:${(i * 0.37) % 4}s" x="${x}" y="${y}" width="34" height="18" fill="${c}"/>`; }).join('');
  const motas = Array.from({ length: 16 }, (_, i) => `<circle class="mota" style="animation-delay:${-i * 1.3}s;animation-duration:${14 + (i % 5) * 3}s" cx="${80 + ((i * 97) % 1440)}" cy="${820 - ((i * 53) % 340)}" r="${1.2 + (i % 3) * 0.7}"/>`).join('');
  const svg = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="mf-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03080b"/><stop offset=".55" stop-color="#0b2229"/><stop offset="1" stop-color="#2a4a4c"/></linearGradient>
    <radialGradient id="mf-h" cx=".72" cy=".62" r=".5"><stop offset="0" stop-color="#e5a84b" stop-opacity=".28"/><stop offset="1" stop-color="#e5a84b" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="900" fill="url(#mf-c)"/><rect width="1600" height="900" fill="url(#mf-h)"/>
    <path d="M0 640 L180 560 L330 610 L520 520 L700 600 L900 540 L1120 610 L1330 530 L1600 620 V900 H0Z" fill="#0a1d23"/>
    <path d="M0 700 L260 640 L520 690 L800 630 L1100 690 L1380 640 L1600 690 V900 H0Z" fill="#071419"/>
    <g fill="#0d2a31" stroke="#2ab7bd" stroke-opacity=".35"><rect x="220" y="520" width="1160" height="300"/><path d="M520 520 Q800 330 1080 520Z"/><rect x="1120" y="420" width="90" height="100"/></g>
    ${ventanas}
    <path class="riel" d="M120 330 C 420 200, 620 520, 900 380 S 1300 250, 1560 340" fill="none" stroke="#e5a84b" stroke-width="5" stroke-dasharray="26 14" stroke-opacity=".85"/>
    <g fill="none" stroke="#2ab7bd" stroke-opacity=".6" stroke-width="2"><path d="M300 262 V560M620 330 V560M1000 345 V540M1330 290 V540"/></g>
    <rect width="26" height="14" rx="4" fill="#f0f0e8" opacity=".92"><animateMotion dur="26s" repeatCount="indefinite" path="M120 322 C 420 192, 620 512, 900 372 S 1300 242, 1560 332"/></rect>
    <g class="gear g1" transform="translate(1250 700)"><circle r="54" fill="none" stroke="#2ab7bd" stroke-opacity=".55" stroke-width="14" stroke-dasharray="14 12"/><circle r="30" fill="none" stroke="#2ab7bd" stroke-opacity=".5" stroke-width="3"/></g>
    <g class="gear g2" transform="translate(1340 640)"><circle r="34" fill="none" stroke="#e5a84b" stroke-opacity=".5" stroke-width="10" stroke-dasharray="10 9"/></g>
    <g class="motas" fill="#cfe9ee" fill-opacity=".5">${motas}</g></svg>`;
  return h('div', { class: 'mf-simple', 'aria-hidden': 'true', html: svg });
}

export function construirMenu(ui: UI, listo: boolean, aviso: string): void {
  const m = ui.els.menu!, a = ui.a, e = ui.estado, hay = e.hayProgreso;
  m.hidden = false; m.innerHTML = ''; m.classList.remove('sale');
  const item = (icono: string, texto: string, f: () => void, cls = '', sub = '', dis = false) =>
    h('button', { class: `mp-it ${cls}`, type: 'button', disabled: dis || null, onclick: () => { a.clic(); f(); } }, ico(icono), h('span', { class: 'mp-t' }, texto), sub ? h('small', null, sub) : null);
  // La pantalla completa y el desbloqueo de la voz se piden SIEMPRE dentro del gesto, antes de cualquier carga.
  const jugar = (continuar: boolean) => { ui.voces?.despertar(); ui.fsEntrar(); ui.cerrarMenu(continuar ? a.continuar : a.nueva); };
  const nueva = () => { ui.voces?.despertar(); if (hay && !confirm('Se perderá el progreso guardado. ¿Empezar una nueva investigación?')) return; ui.fsEntrar(); ui.cerrarMenu(a.nueva); };
  const musica = h('button', { class: 'mp-ib', type: 'button', 'aria-label': 'Música ambiental', title: 'Música ambiental', 'aria-pressed': String(e.p.ajustes.musica) });
  const pintarMusica = () => { musica.innerHTML = ICONOS[e.p.ajustes.musica ? 'volumen' : 'silencio']!; musica.setAttribute('aria-pressed', String(e.p.ajustes.musica)); };
  musica.onclick = () => { e.p.ajustes.musica = !e.p.ajustes.musica; e.guardar(); a.aplicarAjustes(); a.clic(); pintarMusica(); }; pintarMusica();
  const fs = ui.pantallaCompletaDisponible ? h('button', { class: 'mp-ib', type: 'button', 'aria-label': 'Pantalla completa', title: 'Pantalla completa', html: ICONOS.expand, onclick: () => { a.clic(); ui.pantallaCompleta(); } }) : null;
  const regs = e.recuperados;
  const nav = h('nav', { class: 'mp-nav', 'aria-label': 'Menú principal' },
    h('div', { class: 'mp-prim' },
      item('play', 'Jugar', () => (hay ? nueva() : jugar(false)), 'pri', hay ? 'Nueva investigación' : '', !listo),
      hay ? item('route', 'Continuar', () => jugar(true), 'pri', `${regs} de 7 registros`, !listo) : null),
    h('div', { class: 'mp-sec' },
      item('books', 'Contenidos', () => ui.contenidos()), item('flat', 'Modo 2D', () => { ui.fsEntrar(false); ui.cerrarMenu(a.modo2d); }),
      item('gear', 'Configuración', () => ui.config()), item('info', 'Créditos', () => ui.creditos()),
      ui.pantallaCompletaDisponible ? item('expand', 'Pantalla completa', () => ui.pantallaCompleta()) : null));
  nav.addEventListener('keydown', (ev) => { // flechas ↑/↓ recorren el menú
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return; const bs = [...nav.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')], i = bs.indexOf(document.activeElement as HTMLButtonElement);
    ev.preventDefault(); bs[(i + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]?.focus();
  });
  m.append(
    fondoSimple(), h('i', { class: 'mp-velo' }),
    h('div', { class: 'mp-util' }, musica, fs),
    h('div', { class: 'mp-cont' },
      h('header', { class: 'mp-titulo' },
        h('div', { class: 'mp-marca' }, h('span', { class: 'mp-emb', html: ICONOS.rueda }), h('span', null, 'CENTRO EXPERIMENTAL SINÚ · CES-07')),
        h('h1', null, h('span', { class: 'a' }, 'SINÚ'), h('span', { class: 'b' }, 'QUEST')), h('i', { class: 'mp-regla' }), h('p', null, 'El misterio de los siete registros')),
      aviso ? h('p', { class: 'h2d-aviso' }, aviso) : null, nav));
  (nav.querySelector('button:not(:disabled)') as HTMLElement | null)?.focus({ preventScroll: true });
}
