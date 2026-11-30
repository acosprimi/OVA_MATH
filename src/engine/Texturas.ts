import * as THREE from 'three';

/** Texturas procedurales (canvas) pequeñas y reutilizables: no hay archivos externos y se comparten entre materiales. */
const cache = new Map<string, THREE.CanvasTexture>();

function lienzo(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!];
}
function ruido(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, a: number): void {
  for (let i = 0; i < n; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

const GEN: Record<string, (ctx: CanvasRenderingContext2D, s: number) => void> = {
  hormigon: (c, s) => { c.fillStyle = '#9aa5a4'; c.fillRect(0, 0, s, s); ruido(c, s, s, 2600, 0.25); c.strokeStyle = 'rgba(0,0,0,.18)'; c.strokeRect(0.5, 0.5, s - 1, s - 1); },
  panel: (c, s) => {
    c.fillStyle = '#aab8b8'; c.fillRect(0, 0, s, s); ruido(c, s, s, 900, 0.12);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.strokeRect(2, 2, s - 4, s - 4);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(s / 2, 4); c.lineTo(s / 2, s - 4); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.35)'; for (const [x, y] of [[8, 8], [s - 8, 8], [8, s - 8], [s - 8, s - 8]]) { c.beginPath(); c.arc(x!, y!, 2, 0, 7); c.fill(); }
    const g = c.createLinearGradient(0, s * 0.7, 0, s); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,30,20,.22)'); c.fillStyle = g; c.fillRect(0, 0, s, s);
  },
  tile: (c, s) => {
    c.fillStyle = '#8c9a9a'; c.fillRect(0, 0, s, s); ruido(c, s, s, 1200, 0.18);
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.strokeRect(1, 1, s - 2, s - 2);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
  },
  metal: (c, s) => {
    c.fillStyle = '#b7c2c0'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.1})`; c.fillRect(0, Math.random() * s, s, 1 + Math.random()); }
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(1, 1, s - 2, s - 2);
  },
  oxido: (c, s) => {
    c.fillStyle = '#a8a39a'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(150,80,30,${Math.random() * 0.22})`; c.beginPath(); c.arc(Math.random() * s, Math.random() * s, 3 + Math.random() * 14, 0, 7); c.fill(); }
    ruido(c, s, s, 700, 0.2); c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(1, 1, s - 2, s - 2);
  },
  puerta: (c, s) => {
    c.fillStyle = '#3a474d'; c.fillRect(0, 0, s, s);
    c.fillStyle = '#e5a84b'; for (let i = -s; i < s * 2; i += 36) { c.save(); c.translate(i, 0); c.transform(1, 0, -1, 1, 0, 0); c.fillRect(0, s - 18, 18, 18); c.fillRect(0, 0, 18, 18); c.restore(); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.strokeRect(2, 2, s - 4, s - 4);
  },
  madera: (c, s) => {
    c.fillStyle = '#9b7b57'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(60,35,10,${Math.random() * 0.2})`; c.fillRect(0, Math.random() * s, s, 1 + Math.random() * 2); }
  },
  asfalto: (c, s) => { c.fillStyle = '#5b6466'; c.fillRect(0, 0, s, s); ruido(c, s, s, 4000, 0.3); },
  hierba: (c, s) => {
    c.fillStyle = '#31502f'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) { const g = 60 + Math.random() * 70; c.fillStyle = `rgba(${Math.round(g * 0.55)},${Math.round(g * 1.25)},${Math.round(g * 0.5)},${0.25 + Math.random() * 0.4})`; c.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 3, 1 + Math.random() * 2); }
    ruido(c, s, s, 800, 0.1);
  },
};

export function textura(nombre: string, size = 128): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  let t = cache.get(nombre);
  if (t) return t;
  const [cv, ctx] = lienzo(size, size);
  (GEN[nombre] ?? GEN.panel!)(ctx, size);
  t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  cache.set(nombre, t);
  return t;
}

/** Textura dinámica con una función de dibujo (pantallas, placas, tablero). */
export function pantallaTex(w: number, h: number, dibujar: (c: CanvasRenderingContext2D, w: number, h: number) => void): { tex: THREE.CanvasTexture; redibujar: (d?: (c: CanvasRenderingContext2D, w: number, h: number) => void) => void } {
  const [cv, ctx] = lienzo(w, h);
  let fn = dibujar;
  fn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, redibujar: (d) => { if (d) fn = d; ctx.clearRect(0, 0, w, h); fn(ctx, w, h); tex.needsUpdate = true; } };
}

export function liberarTexturas(): void { cache.forEach((t) => t.dispose()); cache.clear(); }
