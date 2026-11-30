/**
 * Interpolación cúbica de Hermite que preserva la forma (PCHIP, Fritsch–Carlson).
 * Pasa por todos los puntos y NO introduce máximos ni mínimos entre ellos.
 */
export function pchipPendientes(x: readonly number[], y: readonly number[]): number[] {
  const n = x.length;
  const h: number[] = [];
  const del: number[] = [];
  for (let k = 0; k < n - 1; k++) {
    h.push(x[k + 1]! - x[k]!);
    del.push((y[k + 1]! - y[k]!) / h[k]!);
  }
  const d = new Array<number>(n).fill(0);
  if (n === 2) { d[0] = d[1] = del[0]!; return d; }
  for (let k = 1; k < n - 1; k++) {
    if (del[k - 1]! * del[k]! > 0) {
      const w1 = 2 * h[k]! + h[k - 1]!;
      const w2 = h[k]! + 2 * h[k - 1]!;
      d[k] = (w1 + w2) / (w1 / del[k - 1]! + w2 / del[k]!);
    } else d[k] = 0;
  }
  const extremo = (h0: number, h1: number, d0: number, d1: number): number => {
    let s = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (Math.sign(s) !== Math.sign(d0)) s = 0;
    else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(s) > 3 * Math.abs(d0)) s = 3 * d0;
    return s;
  };
  d[0] = extremo(h[0]!, h[1]!, del[0]!, del[1]!);
  d[n - 1] = extremo(h[n - 2]!, h[n - 3]!, del[n - 2]!, del[n - 3]!);
  return d;
}

export function pchipEvaluar(x: readonly number[], y: readonly number[], d: readonly number[], t: number): number {
  const n = x.length;
  if (t <= x[0]!) return y[0]!;
  if (t >= x[n - 1]!) return y[n - 1]!;
  let k = 0;
  while (k < n - 2 && t >= x[k + 1]!) k++;
  const h = x[k + 1]! - x[k]!;
  const s = (t - x[k]!) / h;
  if (s === 0) return y[k]!;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * y[k]! + (s3 - 2 * s2 + s) * h * d[k]! + (-2 * s3 + 3 * s2) * y[k + 1]! + (s3 - s2) * h * d[k + 1]!;
}
