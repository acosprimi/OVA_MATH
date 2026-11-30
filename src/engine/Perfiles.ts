/**
 * Perfiles gráficos: Bajo (Android de gama baja), Medio (Android y PC modestos) y Alto (PC).
 * IMPORTANTE: `far` (plano lejano de la cámara) NO es la distancia de visibilidad. La visibilidad real depende de
 * `dist`: cuántos «saltos» de habitaciones conectadas se construyen y se mantienen cargadas (coordinado con Mundo).
 */
export type Calidad = 'baja' | 'media' | 'alta';
export interface Grafico {
  /** Habitaciones conectadas visibles/cargadas alrededor de la actual (1 = vecinas; 2 = vecinas de vecinas; 3 = todo). */
  dist: 1 | 2 | 3;
  /** Multiplicador de resolución interna (0,5–1,5). */
  res: number;
  sombras: 'off' | 'baja' | 'alta';
  /** Efectos ambientales: 0 mínimos · 1 moderados (lluvia, maquinaria) · 2 completos (polvo, animaciones decorativas). */
  efectos: 0 | 1 | 2;
  /** Luces dinámicas: 0 simplificada (2) · 1 media (4) · 2 alta (6). */
  luces: 0 | 1 | 2;
}
export interface Perfil extends Grafico { nombre: string; etiqueta: string; desc: string; far: number; dprMax: number; px: number; densidad: number }

export const PERFILES: Record<Calidad, Perfil> = {
  baja: { nombre: 'Bajo', etiqueta: 'Bajo · Android de gama baja', desc: 'Distancia reducida, sin sombras, resolución interna reducida, iluminación simple y efectos mínimos.', dist: 1, res: 0.8, sombras: 'off', efectos: 0, luces: 0, far: 150, dprMax: 1, px: 0.9e6, densidad: 0.6 },
  media: { nombre: 'Medio', etiqueta: 'Medio · Android y PC modestos', desc: 'Calidad equilibrada: materiales completos, sombras limitadas, maquinaria animada y efectos moderados.', dist: 1, res: 1, sombras: 'baja', efectos: 1, luces: 1, far: 260, dprMax: 1.5, px: 1.6e6, densidad: 1 },
  alta: { nombre: 'Alto', etiqueta: 'Alto · PC', desc: 'Gran distancia (el atrio y la arquitectura conectada se mantienen cargados), sombras de calidad, más detalle y efectos cinematográficos.', dist: 2, res: 1.25, sombras: 'alta', efectos: 2, luces: 2, far: 520, dprMax: 2, px: 3.6e6, densidad: 1 },
};

export function grafico(c: Calidad): Grafico { const p = PERFILES[c]; return { dist: p.dist, res: p.res, sombras: p.sombras, efectos: p.efectos, luces: p.luces }; }

/** Combina los valores individuales guardados con los del perfil (tolera partidas antiguas sin estos campos). */
export function resolverGrafico(c: Calidad, g?: Partial<Grafico>): Grafico {
  const b = grafico(c);
  return {
    dist: ([1, 2, 3] as const).includes(g?.dist as 1) ? (g!.dist as 1 | 2 | 3) : b.dist,
    res: typeof g?.res === 'number' ? Math.max(0.5, Math.min(1.5, g.res)) : b.res,
    sombras: g?.sombras === 'off' || g?.sombras === 'baja' || g?.sombras === 'alta' ? g.sombras : b.sombras,
    efectos: g?.efectos === 0 || g?.efectos === 1 || g?.efectos === 2 ? g.efectos : b.efectos,
    luces: g?.luces === 0 || g?.luces === 1 || g?.luces === 2 ? g.luces : b.luces,
  };
}
