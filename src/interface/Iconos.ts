/**
 * Iconos SVG propios (sin emojis, sin recursos externos).
 * Los textos del código pueden seguir usando un carácter «semilla»; `instalarIconos` lo sustituye por un SVG en línea,
 * de forma que toda la interfaz (estática o generada dinámicamente) muestra el mismo lenguaje visual en cualquier Android.
 */
const S = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const F = (d: string) => `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

export const ICONOS: Record<string, string> = {
  check: S('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  x: S('<path d="M6 6l12 12M18 6L6 18"/>'),
  play: F('<path d="M7 4.5l12 7.5-12 7.5z"/>'),
  pause: S('<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>'),
  stop: F('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'),
  up: F('<path d="M12 5l8 14H4z"/>'),
  book: S('<path d="M4 4.5h5.5A2.5 2.5 0 0112 7v13a2 2 0 00-2-2H4zM20 4.5h-5.5A2.5 2.5 0 0012 7v13a2 2 0 012-2h6z"/>'),
  lock: S('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  hand: S('<path d="M9 12V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V12m0-1a1.5 1.5 0 013 0v5a6 6 0 01-6 6h-1a6 6 0 01-5-3l-3-4.8a1.4 1.4 0 012.3-1.6L9 15"/>'),
  robot: S('<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><circle cx="9.5" cy="13" r="1" fill="currentColor"/><circle cx="14.5" cy="13" r="1" fill="currentColor"/>'),
  save: S('<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>'),
  chart: S('<path d="M5 20V11M12 20V4M19 20v-6"/>'),
  folder: S('<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
  map: S('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>'),
  gear: S('<circle cx="12" cy="12" r="3.3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  warn: S('<path d="M12 3.5l10 17.5H2zM12 10v5M12 18v.4"/>'),
  down: S('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
  upload: S('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'),
  clip: S('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/>'),
  bulb: S('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/>'),
  jump: S('<path d="M12 20V8M6 13l6-6 6 6M6 4h12"/>'),
  run: S('<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>'),
  camera: S('<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3"/>'),
  rotate: S('<path d="M4.5 12a7.5 7.5 0 107.5-7.5M4.5 4v5h5"/>'),
  eject: S('<path d="M5 16h14M12 5l7.5 8h-15z"/>'),
  skip: S('<path d="M5 5l9 7-9 7zM18 5v14"/>'),
  phone: S('<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18h2"/>'),
  home: S('<path d="M3 11l9-8 9 8M5.5 9.5V20h13V9.5"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'),
  info: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.4"/>'),
  trash: S('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  doc: S('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>'),
  menu: S('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  museum: S('<path d="M3 9l9-5 9 5M5.5 9v9M9.5 9v9M14.5 9v9M18.5 9v9M3 20h18"/>'),
  ruler: S('<path d="M4 20V4l16 16z"/><path d="M8 16v-4"/>'),
  trend: S('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'),
  mountain: S('<path d="M3 20l6-11 4 6 3-4 5 9z"/>'),
  timer: S('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l3 2M9.5 3h5"/>'),
  speech: S('<path d="M4 5h16v11H9l-5 4z"/>'),
  pencil: S('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'),
  books: S('<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 6.5l3.2.9-3.7 12.6-3.2-.9z"/>'),
  star: F('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  starO: S('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  expand: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  route: S('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>'),
  izq: S('<path d="M15 5l-7 7 7 7"/>'), der: S('<path d="M9 5l7 7-7 7"/>'),
  coche: S('<path d="M3.5 15.5v-3l2-4.5h11l2.5 4.5 2 .8v2.2zM5 15.5v2M18.5 15.5v2M6 12h9"/><circle cx="7.5" cy="16.5" r="1.4"/><circle cx="17" cy="16.5" r="1.4"/>'),
  volumen: S('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>'),
  silencio: S('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),
  flecha: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  rueda: S('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M4.5 14l5.5-2M19.5 14l-5.5-2"/>'),
  teclado: S('<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M7 10h.01M10 10h.01M13 10h.01M16 10h.01M7 14h10"/>'),
  flat: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15l3-4 3 2 4-5"/>'),
};

/** Carácter semilla → nombre de icono. */
const MAPA: Record<string, string> = {
  '✔': 'check', '✓': 'check', '✖': 'x', '✕': 'x', '▶': 'play', '⏸': 'pause', '■': 'stop', '▲': 'up', '📖': 'book', '🔒': 'lock', '✋': 'hand',
  '🤖': 'robot', '💾': 'save', '📊': 'chart', '🗂': 'folder', '📂': 'folder', '🗺': 'map', '⚙': 'gear', '⚠': 'warn', '⬇': 'down', '⬆': 'upload',
  '📋': 'clip', '💡': 'bulb', '⤒': 'jump', '⏩': 'run', '🎥': 'camera', '↺': 'rotate', '↻': 'rotate', '⏏': 'eject', '⏭': 'skip', '📱': 'phone',
  '🏠': 'home', '✚': 'plus', 'ℹ': 'info', '🗑': 'trash', '📄': 'doc', '☰': 'menu', '🏛': 'museum', '📐': 'ruler', '📈': 'trend', '⛰': 'mountain',
  '⏱': 'timer', '🗣': 'speech', '✏': 'pencil', '📚': 'books', '★': 'star', '☆': 'starO', '⤳': 'route', '⛶': 'expand', '▦': 'flat',
};
const RE = new RegExp(`(${Object.keys(MAPA).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\uFE0F?`, 'g');
const OMITIR = new Set(['TEXTAREA', 'OPTION', 'SELECT', 'SCRIPT', 'STYLE', 'INPUT', 'TITLE']);

export const icono = (n: string, cls = ''): string => `<span class="ico ${cls}" role="img" aria-hidden="true">${ICONOS[n] ?? ''}</span>`;

function sustituirTexto(t: Text): void {
  const s = t.nodeValue ?? ''; RE.lastIndex = 0;
  if (!RE.test(s) || OMITIR.has(t.parentElement?.tagName ?? '')) return;
  RE.lastIndex = 0;
  const frag = document.createDocumentFragment(); let ult = 0, m: RegExpExecArray | null;
  while ((m = RE.exec(s))) {
    if (m.index > ult) frag.append(s.slice(ult, m.index));
    const sp = document.createElement('span'); sp.className = 'ico'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = ICONOS[MAPA[m[1]!]!] ?? ''; frag.append(sp);
    ult = m.index + m[0].length;
  }
  if (ult < s.length) frag.append(s.slice(ult));
  t.replaceWith(frag);
}
function recorrer(n: Node): void {
  if (n.nodeType === 3) { sustituirTexto(n as Text); return; }
  if (n.nodeType !== 1 || OMITIR.has((n as Element).tagName)) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); const lista: Text[] = [];
  while (w.nextNode()) lista.push(w.currentNode as Text);
  lista.forEach(sustituirTexto);
}

/** Observa un contenedor y convierte los caracteres semilla en iconos SVG (también en contenido dinámico). */
export function instalarIconos(raiz: HTMLElement): void {
  recorrer(raiz);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') sustituirTexto(m.target as Text);
      else m.addedNodes.forEach(recorrer);
    }
  }).observe(raiz, { childList: true, subtree: true, characterData: true });
}
