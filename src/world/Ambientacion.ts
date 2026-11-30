/**
 * Ambientación visual del CES-07 (instalación científica abandonada, estética estilizada y cinematográfica).
 * Todo lo que se añade aquí va a los lotes de geometría FUSIONADOS por material (cero llamadas de dibujo extra por pieza)
 * y se monta sobre muros o techo, o como marcas en el suelo, de modo que no interfiere con la navegación.
 * Cada habitación tiene su propia paleta y lenguaje de objetos para que se reconozca de un vistazo.
 */
export interface LoteLike {
  caja(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: string): void;
  centrada(cx: number, cy: number, cz: number, w: number, h: number, d: number, mat: string, ry?: number, rx?: number, rz?: number): void;
  cil(x: number, y0: number, z: number, y1: number, r: number, mat: string, seg?: number, rx?: number, rz?: number, r2?: number): void;
}
const PI2 = Math.PI / 2;
/** Tubería horizontal a lo largo de X (eje 'x') o Z (eje 'z'), centrada en (cx,cy,cz). */
const tubo = (L: LoteLike, eje: 'x' | 'z', cx: number, cy: number, cz: number, largo: number, r: number, mat: string) =>
  eje === 'x' ? L.cil(cx, cy - largo / 2, cz, cy + largo / 2, r, mat, 8, 0, PI2) : L.cil(cx, cy - largo / 2, cz, cy + largo / 2, r, mat, 8, PI2, 0);
const abrazaderas = (L: LoteLike, eje: 'x' | 'z', c0: number, c1: number, paso: number, cy: number, fijo: number, r: number) => {
  for (let c = c0; c <= c1; c += paso) eje === 'x' ? L.centrada(c, cy, fijo, 0.12, r * 2.5, r * 2.5, 'oscuro') : L.centrada(fijo, cy, c, r * 2.5, r * 2.5, 0.12, 'oscuro');
};

export function ambientar(id: string, L: LoteLike): void {
  switch (id) {
    case 'exterior': {
      // cerca perimetral, postes de iluminación y balizas de acceso
      for (let x = -41; x <= 41; x += 4) if (Math.abs(x) > 7) L.cil(x, 0, 55.5, 2.4, 0.07, 'metal', 6);
      for (let z = 25; z <= 55; z += 4) { L.cil(-41.5, 0, z, 2.4, 0.07, 'metal', 6); L.cil(41.5, 0, z, 2.4, 0.07, 'metal', 6); }
      for (const y of [0.9, 1.6, 2.3]) { L.centrada(-24.5, y, 55.5, 35, 0.04, 0.04, 'reja'); L.centrada(24.5, y, 55.5, 35, 0.04, 0.04, 'reja'); L.centrada(-41.5, y, 40, 0.04, 0.04, 31, 'reja'); L.centrada(41.5, y, 40, 0.04, 0.04, 31, 'reja'); }
      for (const [x, z] of [[-14, 33], [14, 33], [-14, 46], [14, 46], [-27, 40], [27, 40]] as const) { L.cil(x, 0, z, 7, 0.1, 'metal', 8); L.centrada(x, 7.1, z, 1.3, 0.18, 0.5, 'oscuro'); L.centrada(x, 6.98, z, 1.1, 0.05, 0.38, 'luzBlanca'); L.caja(x - 0.3, 0, z - 0.3, x + 0.3, 0.35, z + 0.3, 'hormigon'); }
      for (let x = -10; x <= 10; x += 2.5) L.centrada(x, 0.008, 28, 0.9, 0.012, 0.18, 'luzAmbar'); // marcas de acceso
      break;
    }
    case 'vestibulo': {
      for (let z = 13; z <= 23; z += 2.5) L.centrada(0, 4.62, z, 13.5, 0.26, 0.3, 'metal');
      for (const sx of [-1, 1]) {
        tubo(L, 'z', sx * 6.6, 3.5, 18, 11, 0.07, 'cobre'); abrazaderas(L, 'z', 13, 23, 2.2, 3.5, sx * 6.6, 0.07);
        tubo(L, 'z', sx * 6.62, 3.15, 18, 11, 0.04, 'cable');
        L.centrada(sx * 5.7, 0.006, 18, 0.14, 0.012, 11, 'luzAmbar'); // pasillo de evacuación
        for (let z = 14; z <= 22; z += 4) L.centrada(sx * 6.69, 2.2, z, 0.06, 0.9, 1.6, 'hazard');
      }
      L.centrada(0, 0.006, 18, 0.1, 0.012, 11, 'luzTurq');
      break;
    }
    case 'atrio': {
      for (let x = -12.5; x <= 12.5; x += 5) { L.centrada(x, 14.55, 0, 0.35, 0.4, 24, 'metal'); }
      for (let z = -10; z <= 10; z += 5) { L.centrada(0, 14.6, z, 30, 0.3, 0.3, 'metal'); L.centrada(0, 14.2, z, 30, 0.08, 0.08, 'luzTurq'); }
      for (const [x, z] of [[-12, -9], [12, -9], [-12, 9], [12, 9], [0, -10.8], [0, 10.8]] as const) { tubo(L, 'x', x, 12.4, z, 0.1, 0.06, 'cable'); L.cil(x, 10.5, z, 14.5, 0.07, 'cable', 6); L.centrada(x, 10.4, z, 0.5, 0.12, 0.5, 'metalOx'); }
      // anillo del suelo: lectura del hall como un «reloj» científico
      L.cil(0, 0.004, 0, 0.012, 5.6, 'luzTurq', 40); L.cil(0, 0.012, 0, 0.02, 5.35, 'pisoTech', 40);
      for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; L.centrada(Math.cos(t) * 6.4, 0.012, Math.sin(t) * 6.4, 0.9, 0.012, 0.16, 'luzAmbar', -t); }
      // ventanales luminosos y tuberías en los muros altos
      for (let x = -11; x <= 11; x += 5.5) { L.centrada(x, 11.4, -11.7, 2.8, 2.6, 0.06, 'luzTurq'); L.centrada(x, 11.4, -11.69, 3.0, 0.08, 0.04, 'oscuro'); L.centrada(x, 11.4, 11.7, 2.8, 2.6, 0.06, 'luzTurq'); }
      for (const sx of [-1, 1]) { tubo(L, 'z', sx * 14.6, 8.2, 0, 22, 0.16, 'metalOx'); tubo(L, 'z', sx * 14.6, 7.7, 0, 22, 0.09, 'cobre'); abrazaderas(L, 'z', -10, 10, 2.5, 8.2, sx * 14.6, 0.16); }
      for (let z = -9; z <= 9; z += 6) for (const sx of [-1, 1]) L.centrada(sx * 14.68, 12.6, z, 0.05, 3, 1.4, 'hazard');
      break;
    }
    case 'laboratorio': {
      for (const sx of [-1, 1]) L.centrada(sx * 9.69, 1.05, -19.5, 0.06, 0.1, 14.5, 'verdeLab');
      L.centrada(0, 1.05, -26.69, 19.5, 0.1, 0.06, 'verdeLab');
      L.centrada(0, 4.05, -19.5, 18.6, 0.36, 0.7, 'metal'); tubo(L, 'x', 0, 3.8, -16, 18.6, 0.07, 'cobre'); tubo(L, 'x', 0, 3.8, -23, 18.6, 0.07, 'cable');
      for (const z of [-15, -19.5, -24]) L.centrada(0, 4.3, z, 5.2, 0.08, 0.34, 'luzBlanca');
      // marco luminoso bajo la mesa de trazado y marcas de calibración
      for (const [cx, cz, w, d] of [[0, -22.3, 7.4, 0.1], [0, -15.7, 7.4, 0.1], [-3.7, -19, 0.1, 6.5], [3.7, -19, 0.1, 6.5]] as const) L.centrada(cx, 0.006, cz, w, 0.012, d, 'luzTurq');
      for (let z = -25; z <= -13; z += 2) for (const sx of [-1, 1]) L.centrada(sx * 7, 0.006, z, 0.7, 0.012, 0.07, 'luzAmbar');
      for (const sx of [-1, 1]) for (let z = -25; z <= -14; z += 3.6) { L.centrada(sx * 9.69, 2.7, z, 0.05, 0.7, 1.3, 'luzTurq'); L.centrada(sx * 9.68, 2.7, z, 0.04, 0.8, 1.4, 'oscuro'); }
      break;
    }
    case 'archivo': {
      for (const x of [-8.5, -4.5, -0.5, 3.5, 6.2]) { tubo(L, 'z', x, -1.25, -23, 13.8, 0.1, 'cobre'); abrazaderas(L, 'z', -29, -17, 2.4, -1.25, x, 0.1); }
      L.centrada(-1, -1.0, -23, 16, 0.12, 0.7, 'cable'); for (let z = -29; z <= -17; z += 3) L.centrada(-1, -0.7, z, 17.5, 0.2, 0.22, 'metalOx');
      for (let z = -29; z <= -17; z += 4) L.centrada(-1, -0.95, z, 3, 0.06, 0.2, 'luzAmbar');
      for (let z = -28; z <= -17; z += 2) { L.centrada(-1.5, -3.994, z, 0.14, 0.01, 0.8, 'luzAmbar'); }
      for (const sx of [-1, 1]) L.centrada(sx === 1 ? 7.2 : -10.2, -3.0, -23, 0.06, 1.2, 12, 'hazard');
      break;
    }
    case 'camara': {
      for (const z of [-11.8, -9.6]) { tubo(L, 'x', 1, -1.45, z, 17, 0.24, 'metalOx'); abrazaderas(L, 'x', -6, 8, 2.8, -1.45, z, 0.24); for (let x = -5; x <= 7; x += 3.8) L.cil(x, -1.45 - 0.3, z, -1.45 + 0.3, 0.3, 'metal', 10); }
      for (let x = -4; x <= 8; x += 4) { L.cil(x, -1.2, -11.2, -1.1, 0.28, 'luzAmbar', 10, PI2); L.cil(x, -1.5, -11.2, -0.9, 0.04, 'metal', 6, PI2); }
      for (let y = -3.8; y <= -1.2; y += 0.5) L.centrada(-5.5, y, -12.72, y % 1 < 0.01 ? 0.9 : 0.5, 0.04, 0.05, 'luzTurq');
      L.centrada(0, -3.99, -6, 15.5, 0.01, 0.1, 'luzTurq'); L.centrada(0, -3.99, -3, 15.5, 0.01, 0.1, 'luzTurq');
      for (let x = -6; x <= 9; x += 1.5) L.centrada(x, -3.992, -5.1, 0.05, 0.01, 11, 'oscuro');
      break;
    }
    case 'mantenimiento': {
      L.centrada(21, -1.15, -4, 14.4, 0.4, 0.9, 'metal'); L.centrada(21, -1.15, -7, 14.4, 0.4, 0.9, 'metal');
      for (let x = 14.5; x <= 27.5; x += 3.2) L.centrada(x, -1.0, -5.5, 0.1, 0.6, 4.2, 'oscuro');
      tubo(L, 'x', 21, -0.9, -1.5, 14.4, 0.09, 'cable'); tubo(L, 'x', 21, -0.9, -2, 14.4, 0.05, 'cobre');
      for (const [x0, x1, z] of [[14.3, 27.7, -8.2], [14.3, 27.7, 0.3]] as const) for (let x = x0; x < x1; x += 1.6) L.centrada(x + 0.4, -3.992, z, 0.8, 0.01, 0.28, 'luzAmbar');
      for (let x = 15; x <= 27; x += 2) { L.centrada(x, -0.8, -8.68, 0.5, 0.06, 0.05, 'luzAmbar'); L.centrada(x + 0.5, -0.8, -8.68, 0.12, 0.06, 0.05, 'luzTurq'); }
      break;
    }
    case 'hangar': {
      for (let x = 17.5; x <= 41; x += 5) for (const sz of [-1, 1]) { L.centrada(x, 4.8, sz * 9.55, 0.45, 9.6, 0.4, 'metalPared'); L.centrada(x, 9.35, sz * 9.2, 0.3, 0.3, 1.0, 'metalPared'); }
      for (const sz of [-1, 1]) { L.centrada(29, 0.006, sz * 8.8, 27.5, 0.012, 0.18, 'luzAmbar'); tubo(L, 'x', 29, 6.5, sz * 9.55, 26, 0.18, 'metalOx'); tubo(L, 'x', 29, 5.9, sz * 9.55, 26, 0.09, 'cable'); }
      for (let x = 19; x <= 41; x += 5) for (const z of [-5, 5]) { L.cil(x, 8.2, z, 9.5, 0.03, 'metal', 4); L.centrada(x, 8.0, z, 0.9, 0.3, 0.9, 'oscuro'); L.centrada(x, 7.84, z, 0.7, 0.04, 0.7, 'luzBlanca'); }
      for (let z = -9; z <= 9; z += 3) L.centrada(42.7, 3.4, z, 0.06, 5.2, 1.6, z % 6 === 0 ? 'hazard' : 'panel');
      break;
    }
    case 'nucleo': {
      for (const sx of [-1, 1]) { L.centrada(sx * 7.69, 6.1, -19.5, 0.06, 0.12, 14, 'luzTurq'); L.centrada(sx * 7.69, 7.6, -19.5, 0.06, 0.06, 14, 'luzAmbar'); }
      L.centrada(0, 6.1, -26.69, 15, 0.12, 0.06, 'luzTurq');
      for (const [x, z, w, d] of [[0, -23, 10, 0.12], [0, -16, 10, 0.12], [-5, -19.5, 0.12, 7], [5, -19.5, 0.12, 7], [0, -19.5, 0.1, 7]] as const) L.centrada(x, 4.506, z, w, 0.012, d, 'luzTurq');
      for (const [cx, cz, w, d] of [[0, -12.4, 14.4, 0.2], [0, -26.4, 14.4, 0.2], [-7.4, -19.5, 0.2, 14], [7.4, -19.5, 0.2, 14]] as const) L.centrada(cx, 9.1, cz, w, 0.1, d, 'luzTurq');
      for (let z = -25; z <= -14; z += 3.7) for (const sx of [-1, 1]) L.centrada(sx * 7.7, 8.2, z, 0.08, 1.6, 0.9, 'oscuro');
      tubo(L, 'x', 0, 9.0, -19.5, 15, 0.12, 'cable');
      break;
    }
  }
}
