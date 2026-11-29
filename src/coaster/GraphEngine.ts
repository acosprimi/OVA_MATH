import type { Dataset } from './Dataset';

export interface GraphOptions {
  width?: number;
  height?: number;
  /** Etiqueta accesible del gráfico. */
  title?: string;
}

export interface GraphPoint {
  readonly dia: string;
  readonly nivel: number;
  readonly x: number;
  readonly y: number;
}

const M = { l: 52, r: 18, t: 20, b: 44 };

/** Coordenadas de pantalla derivadas del dataset (escala lineal, eje Y desde un piso entero). */
export function layout(ds: Dataset, w: number, h: number) {
  const niveles = ds.registros.map((r) => r.nivel);
  const yMin = Math.floor(Math.min(...niveles));
  const yMax = Math.ceil(Math.max(...niveles));
  const iw = w - M.l - M.r;
  const ih = h - M.t - M.b;
  const n = ds.registros.length;
  const sx = (i: number) => M.l + (n === 1 ? iw / 2 : (iw * i) / (n - 1));
  const sy = (v: number) => M.t + ih - ((v - yMin) / (yMax - yMin)) * ih;
  const puntos: GraphPoint[] = ds.registros.map((r, i) => ({ dia: r.dia, nivel: r.nivel, x: sx(i), y: sy(r.nivel) }));
  return { puntos, yMin, yMax, sx, sy, iw, ih };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const f1 = (n: number) => n.toFixed(1).replace('.', ',');

/** Gráfica SVG de líneas. No usa fuentes ni recursos externos. */
export function renderSvg(ds: Dataset, opt: GraphOptions = {}): string {
  const w = opt.width ?? 520;
  const h = opt.height ?? 300;
  const { puntos, yMin, yMax, sy } = layout(ds, w, h);
  const title = opt.title ?? 'Nivel simulado por día';
  const grid: string[] = [];
  for (let v = yMin; v <= yMax; v += 0.5) {
    const y = sy(v).toFixed(1);
    grid.push(
      `<line x1="${M.l}" x2="${w - M.r}" y1="${y}" y2="${y}" stroke="#B9C6C1" stroke-opacity=".25"/>` +
        `<text x="${M.l - 8}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end" fill="#B9C6C1" font-size="12">${f1(v)}</text>`,
    );
  }
  const poly = puntos.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = puntos
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#E5A84B" stroke="#123B43" stroke-width="2" data-dia="${esc(p.dia)}" data-nivel="${p.nivel}"/>` +
        `<text x="${p.x.toFixed(1)}" y="${h - 22}" text-anchor="middle" fill="#F0F0E8" font-size="12">${esc(p.dia.slice(0, 3))}</text>`,
    )
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" font-family="sans-serif">` +
    `<title>${esc(title)}</title>${grid.join('')}` +
    `<polyline points="${poly}" fill="none" stroke="#176C70" stroke-width="3" stroke-linejoin="round"/>` +
    `${dots}<text x="${M.l}" y="${h - 4}" fill="#B9C6C1" font-size="11">Nivel (m) · ${esc(ds.aviso)}</text></svg>`
  );
}
