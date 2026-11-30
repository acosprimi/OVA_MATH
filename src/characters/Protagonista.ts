import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { pantallaTex } from '../engine/Texturas';

/**
 * Protagonista nuevo de Sinú Quest: investigador/a joven con chaqueta técnica azul petróleo, pantalón de
 * exploración, botas, mochila compacta y dispositivo de identificación (Doc. 5 §3).
 * NO está hecho de primitivas sueltas: es UNA malla suave (SkinnedMesh) con esqueleto humanoide de 17 huesos,
 * pesos de piel con mezcla en las articulaciones, color por vértice y 12 clips de animación independientes.
 * Se genera por código al arrancar (no hay archivo externo); ~5 000 triángulos.
 */
const HUESOS: ReadonlyArray<readonly [string, string | null, readonly [number, number, number]]> = [
  ['root', null, [0, 0, 0]], ['hips', 'root', [0, 0.95, 0]], ['spine', 'hips', [0, 1.08, 0]], ['chest', 'spine', [0, 1.28, 0]],
  ['neck', 'chest', [0, 1.5, 0]], ['head', 'neck', [0, 1.6, 0]],
  ['uarmL', 'chest', [0.235, 1.46, 0]], ['farmL', 'uarmL', [0.235, 1.18, 0]], ['handL', 'farmL', [0.235, 0.93, 0]],
  ['uarmR', 'chest', [-0.235, 1.46, 0]], ['farmR', 'uarmR', [-0.235, 1.18, 0]], ['handR', 'farmR', [-0.235, 0.93, 0]],
  ['ulegL', 'hips', [0.095, 0.93, 0]], ['llegL', 'ulegL', [0.095, 0.5, 0]], ['footL', 'llegL', [0.095, 0.09, 0]],
  ['ulegR', 'hips', [-0.095, 0.93, 0]], ['llegR', 'ulegR', [-0.095, 0.5, 0]], ['footR', 'llegR', [-0.095, 0.09, 0]],
];
const IDX: Record<string, number> = Object.fromEntries(HUESOS.map((h, i) => [h[0], i]));

type W = [number, number, number, number];
interface Anillo { x: number; y: number; z: number; rx: number; rz: number; c: number }

/** Mezcla de pesos en articulaciones: chain = [y de la articulación, hueso de abajo] de arriba a abajo. */
function pesos(y: number, primero: string, cadena: ReadonlyArray<readonly [number, string]>, hw: number): W {
  let cur = IDX[primero]!;
  for (const [jy, nb] of cadena) {
    const b = IDX[nb]!;
    if (y < jy - hw) { cur = b; continue; }
    if (y > jy + hw) break;
    let t = (jy + hw - y) / (2 * hw); t = t * t * (3 - 2 * t);
    return [cur, 1 - t, b, t];
  }
  return [cur, 1, 0, 0];
}

class Malla {
  pos: number[] = []; col: number[] = []; si: number[] = []; sw: number[] = []; idx: number[] = [];
  private v(x: number, y: number, z: number, c: THREE.Color, w: W): number {
    const n = this.pos.length / 3;
    this.pos.push(x, y, z); this.col.push(c.r, c.g, c.b); this.si.push(w[0], w[2], 0, 0); this.sw.push(w[1], w[3], 0, 0);
    return n;
  }
  /** Superficie de revolución elíptica por anillos (de arriba hacia abajo). arc = [a0,a1] para cubrir solo un sector. */
  loft(anillos: Anillo[], seg: number, fw: (y: number) => W, arc?: [number, number]): void {
    const n = arc ? seg + 1 : seg;
    const base = this.pos.length / 3;
    for (const a of anillos) {
      const col = new THREE.Color(a.c); const w = fw(a.y);
      for (let s = 0; s < n; s++) {
        const ang = arc ? arc[0] + ((arc[1] - arc[0]) * s) / seg : (s / seg) * Math.PI * 2;
        this.v(a.x + Math.cos(ang) * a.rx, a.y, a.z + Math.sin(ang) * a.rz, col, w);
      }
    }
    for (let i = 0; i < anillos.length - 1; i++) {
      for (let s = 0; s < (arc ? seg : seg); s++) {
        const s1 = arc ? s + 1 : (s + 1) % seg;
        const T0 = base + i * n + s, T1 = base + i * n + s1, B0 = base + (i + 1) * n + s, B1 = base + (i + 1) * n + s1;
        this.idx.push(T0, T1, B0, T1, B1, B0);
      }
    }
  }
  /** Elipsoide rígido unido a un hueso. */
  esfera(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, hueso: string, color: number, seg = 10): void {
    const g = new THREE.SphereGeometry(1, seg, Math.max(4, seg >> 1));
    const p = g.getAttribute('position'), ix = g.index!;
    const base = this.pos.length / 3, c = new THREE.Color(color);
    for (let i = 0; i < p.count; i++) this.v(cx + p.getX(i) * rx, cy + p.getY(i) * ry, cz + p.getZ(i) * rz, c, [IDX[hueso]!, 1, 0, 0]);
    for (let i = 0; i < ix.count; i++) this.idx.push(base + ix.getX(i));
    g.dispose();
  }
  geometria(): THREE.BufferGeometry {
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx);
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    return g;
  }
}

const C = {
  piel: 0xc78d66, pielOsc: 0xb27a55, pelo: 0x1d1612, chaqueta: 0x17606b, chaquetaOsc: 0x104850, ambar: 0xe5a84b, pantalon: 0x3c4a4a,
  bota: 0x1b1f21, suela: 0x9a7a45, camiseta: 0xe8ecdf, grafito: 0x2a3338,
};

function construirMalla(): THREE.BufferGeometry {
  const m = new Malla();
  const SEG = 14;
  // ---- torso: chaqueta + pelvis ----
  const torso: Anillo[] = [
    { x: 0, y: 1.545, z: 0, rx: 0.062, rz: 0.058, c: C.camiseta }, { x: 0, y: 1.52, z: 0, rx: 0.085, rz: 0.078, c: C.chaquetaOsc },
    { x: 0, y: 1.485, z: 0, rx: 0.15, rz: 0.098, c: C.chaqueta }, { x: 0, y: 1.44, z: 0.004, rx: 0.2, rz: 0.115, c: C.chaqueta },
    { x: 0, y: 1.36, z: 0.008, rx: 0.197, rz: 0.126, c: C.chaqueta }, { x: 0, y: 1.27, z: 0.004, rx: 0.18, rz: 0.12, c: C.chaqueta },
    { x: 0, y: 1.19, z: 0.0, rx: 0.172, rz: 0.116, c: C.ambar }, { x: 0, y: 1.175, z: 0.0, rx: 0.171, rz: 0.115, c: C.chaqueta },
    { x: 0, y: 1.1, z: 0, rx: 0.168, rz: 0.112, c: C.chaqueta }, { x: 0, y: 1.03, z: 0, rx: 0.176, rz: 0.118, c: C.chaquetaOsc },
    { x: 0, y: 1.005, z: 0, rx: 0.176, rz: 0.118, c: C.chaquetaOsc }, { x: 0, y: 0.995, z: 0, rx: 0.166, rz: 0.11, c: C.pantalon },
    { x: 0, y: 0.93, z: 0, rx: 0.172, rz: 0.112, c: C.pantalon }, { x: 0, y: 0.86, z: 0, rx: 0.16, rz: 0.108, c: C.pantalon },
    { x: 0, y: 0.8, z: 0, rx: 0.1, rz: 0.07, c: C.pantalon }, { x: 0, y: 0.78, z: 0, rx: 0.01, rz: 0.01, c: C.pantalon },
  ];
  m.loft(torso, 18, (y) => pesos(y, 'chest', [[1.27, 'spine'], [1.07, 'hips']], 0.07));
  // cuello alto de la chaqueta técnica (anillo abierto por delante) con ribete ámbar
  m.loft([
    { x: 0, y: 1.585, z: -0.004, rx: 0.062, rz: 0.062, c: C.chaquetaOsc }, { x: 0, y: 1.57, z: -0.004, rx: 0.066, rz: 0.066, c: C.chaquetaOsc },
    { x: 0, y: 1.535, z: -0.002, rx: 0.088, rz: 0.084, c: C.chaquetaOsc }, { x: 0, y: 1.5, z: 0, rx: 0.115, rz: 0.098, c: C.chaqueta },
  ], 14, (y) => pesos(y, 'head', [[1.58, 'neck'], [1.5, 'chest']], 0.03), [Math.PI / 2 + 0.55, Math.PI / 2 + Math.PI * 2 - 0.55]);
  // ---- cuello y cabeza ----
  m.loft([
    { x: 0, y: 1.62, z: 0.006, rx: 0.044, rz: 0.046, c: C.piel }, { x: 0, y: 1.57, z: 0.004, rx: 0.046, rz: 0.048, c: C.piel },
    { x: 0, y: 1.52, z: 0, rx: 0.05, rz: 0.052, c: C.piel }, { x: 0, y: 1.49, z: 0, rx: 0.052, rz: 0.054, c: C.piel },
  ], 10, (y) => pesos(y, 'head', [[1.58, 'neck'], [1.5, 'chest']], 0.03));
  const cab = (y: number, rx: number, rz: number, c = C.piel): Anillo => ({ x: 0, y, z: 0.012, rx, rz, c });
  m.loft([
    cab(1.945, 0.02, 0.022), cab(1.925, 0.062, 0.072), cab(1.89, 0.087, 0.098), cab(1.84, 0.098, 0.11), cab(1.78, 0.1, 0.113),
    cab(1.73, 0.097, 0.108), cab(1.685, 0.087, 0.098), cab(1.645, 0.07, 0.082), cab(1.615, 0.046, 0.058), cab(1.598, 0.016, 0.02),
  ], 18, () => [IDX.head!, 1, 0, 0]);
  // ---- cabello (casquete + laterales/nuca; el rostro queda libre) ----
  const pel = (y: number, rx: number, rz: number): Anillo => ({ x: 0, y, z: 0.004, rx: rx + 0.007, rz: rz + 0.008, c: C.pelo });
  m.loft([pel(1.955, 0.02, 0.022), pel(1.935, 0.062, 0.072), pel(1.9, 0.088, 0.1), pel(1.862, 0.099, 0.112)], 18, () => [IDX.head!, 1, 0, 0]);
  const arco: [number, number] = [Math.PI / 2 + 0.95, Math.PI / 2 + Math.PI * 2 - 0.95];
  m.loft([pel(1.862, 0.099, 0.112), pel(1.82, 0.101, 0.116), pel(1.77, 0.101, 0.118), pel(1.72, 0.096, 0.112), pel(1.685, 0.085, 0.098), pel(1.665, 0.066, 0.075)], 14, () => [IDX.head!, 1, 0, 0], arco);
  m.esfera(0, 1.855, -0.118, 0.055, 0.05, 0.05, 'head', C.pelo, 8); // recogido
  m.esfera(0.035, 1.9, 0.098, 0.062, 0.02, 0.04, 'head', C.pelo, 8); m.esfera(-0.04, 1.895, 0.105, 0.05, 0.02, 0.035, 'head', C.pelo, 8); // flequillo
  m.esfera(-0.085, 1.82, 0.075, 0.03, 0.055, 0.025, 'head', C.pelo, 6); m.esfera(0.09, 1.83, 0.065, 0.026, 0.05, 0.022, 'head', C.pelo, 6); // mechones sobre las sienes
  m.esfera(0.0, 1.76, -0.125, 0.07, 0.085, 0.04, 'head', C.pelo, 8); // volumen de nuca
  m.esfera(0.098, 1.765, 0.0, 0.016, 0.03, 0.022, 'head', C.pielOsc, 6); m.esfera(-0.098, 1.765, 0.0, 0.016, 0.03, 0.022, 'head', C.pielOsc, 6); // orejas
  // ---- brazos ----
  for (const sx of [1, -1]) {
    const L = sx > 0 ? 'L' : 'R', x = sx * 0.235;
    const br: Anillo[] = [
      { x, y: 1.535, z: 0, rx: 0.04, rz: 0.04, c: C.chaqueta }, { x, y: 1.505, z: 0, rx: 0.07, rz: 0.07, c: C.chaqueta }, { x, y: 1.46, z: 0, rx: 0.082, rz: 0.078, c: C.chaqueta },
      { x, y: 1.38, z: 0, rx: 0.07, rz: 0.07, c: C.chaqueta }, { x, y: 1.3, z: 0, rx: 0.064, rz: 0.064, c: C.chaqueta }, { x, y: 1.29, z: 0, rx: 0.0645, rz: 0.0645, c: C.ambar }, { x, y: 1.265, z: 0, rx: 0.0625, rz: 0.0625, c: C.ambar }, { x, y: 1.255, z: 0, rx: 0.062, rz: 0.062, c: C.chaqueta }, { x, y: 1.19, z: 0, rx: 0.057, rz: 0.057, c: C.chaqueta },
      { x, y: 1.1, z: 0, rx: 0.052, rz: 0.052, c: C.chaqueta }, { x, y: 1.015, z: 0, rx: 0.049, rz: 0.049, c: C.chaqueta }, { x, y: 0.985, z: 0, rx: 0.053, rz: 0.053, c: C.grafito },
      { x, y: 0.955, z: 0, rx: 0.053, rz: 0.053, c: C.grafito }, { x, y: 0.945, z: 0, rx: 0.039, rz: 0.04, c: C.piel }, { x, y: 0.905, z: 0, rx: 0.04, rz: 0.042, c: C.piel },
      { x, y: 0.89, z: 0, rx: 0.02, rz: 0.02, c: C.piel },
    ];
    m.loft(br, 12, (y) => pesos(y, 'chest', [[1.47, 'uarm' + L], [1.19, 'farm' + L], [0.935, 'hand' + L]], 0.06));
    m.esfera(x, 0.86, 0.008, 0.038, 0.062, 0.03, 'hand' + L, C.piel, 8);
    m.esfera(x + sx * 0.032, 0.9, 0.032, 0.014, 0.034, 0.014, 'hand' + L, C.piel, 6);
  }
  // ---- piernas y botas ----
  for (const sx of [1, -1]) {
    const L = sx > 0 ? 'L' : 'R', x = sx * 0.095;
    const pr: Anillo[] = [
      { x, y: 0.95, z: 0, rx: 0.1, rz: 0.1, c: C.pantalon }, { x, y: 0.86, z: 0, rx: 0.101, rz: 0.1, c: C.pantalon }, { x, y: 0.74, z: 0, rx: 0.089, rz: 0.089, c: C.pantalon },
      { x, y: 0.62, z: 0.004, rx: 0.075, rz: 0.077, c: C.pantalon }, { x, y: 0.52, z: 0.006, rx: 0.066, rz: 0.07, c: C.pantalon }, { x, y: 0.42, z: 0.0, rx: 0.062, rz: 0.064, c: C.pantalon },
      { x, y: 0.3, z: 0, rx: 0.056, rz: 0.057, c: C.pantalon }, { x, y: 0.19, z: 0, rx: 0.056, rz: 0.057, c: C.pantalon }, { x, y: 0.172, z: 0, rx: 0.06, rz: 0.062, c: C.bota }, { x, y: 0.165, z: 0, rx: 0.0615, rz: 0.0635, c: C.ambar }, { x, y: 0.145, z: 0, rx: 0.0615, rz: 0.0635, c: C.ambar }, { x, y: 0.138, z: 0, rx: 0.062, rz: 0.064, c: C.bota },
      { x, y: 0.12, z: 0, rx: 0.064, rz: 0.07, c: C.bota }, { x, y: 0.085, z: 0, rx: 0.066, rz: 0.074, c: C.bota }, { x, y: 0.05, z: 0.004, rx: 0.068, rz: 0.078, c: C.bota },
      { x, y: 0.022, z: 0.006, rx: 0.066, rz: 0.076, c: C.suela }, { x, y: 0.01, z: 0.006, rx: 0.03, rz: 0.04, c: C.suela },
    ];
    m.loft(pr, 12, (y) => pesos(y, 'hips', [[0.9, 'uleg' + L], [0.51, 'lleg' + L], [0.105, 'foot' + L]], y > 0.3 ? 0.07 : 0.035));
    m.esfera(x, 0.52, 0.062, 0.062, 0.058, 0.032, 'lleg' + L, C.grafito, 8); // rodillera
    m.esfera(x, 0.046, 0.15, 0.058, 0.04, 0.05, 'foot' + L, C.grafito, 8); // puntera reforzada
    m.esfera(x, 0.048, 0.085, 0.066, 0.046, 0.122, 'foot' + L, C.bota, 10);
    m.esfera(x, 0.014, 0.09, 0.07, 0.016, 0.128, 'foot' + L, C.suela, 8);
  }
  return m.geometria();
}

type V3 = [number, number, number];
type Pose = { hipsY?: number; [hueso: string]: V3 | number | undefined };

function crearClips(): THREE.AnimationClip[] {
  const hipsBase = HUESOS[1]![2];
  const e = new THREE.Euler(), q = new THREE.Quaternion();
  const gen = (nombre: string, dur: number, N: number, fn: (t: number) => Pose, cerrar = true): THREE.AnimationClip => {
    const times: number[] = []; const val: Record<string, number[]> = {}; const hy: number[] = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * dur; times.push(t);
      const p = fn(cerrar && i === N ? 0 : t / dur);
      for (const [name] of HUESOS) {
        if (name === 'root') continue;
        const r = ((p as Record<string, V3 | undefined>)[name] ?? [0, 0, 0]) as V3;
        e.set(r[0], r[1], r[2], 'XYZ'); q.setFromEuler(e);
        (val[name] ??= []).push(q.x, q.y, q.z, q.w);
      }
      hy.push(hipsBase[0], hipsBase[1] + (p.hipsY ?? 0), hipsBase[2]);
    }
    const tracks: THREE.KeyframeTrack[] = Object.entries(val).map(([n, v]) => new THREE.QuaternionKeyframeTrack(`${n}.quaternion`, times, v));
    tracks.push(new THREE.VectorKeyframeTrack('hips.position', times, hy));
    return new THREE.AnimationClip(nombre, dur, tracks);
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const marcha = (A: number, K: number, B: number, codo: number, lean: number, bob: number) => (u: number): Pose => {
    const f = u * TAU;
    return {
      // La pelvis baja cuando las piernas se abren (paso largo) y sube al apoyar vertical: los pies tocan el suelo sin hundirse ni flotar
      hipsY: -bob * 0.93 * (1 - cos(A * Math.abs(sin(f)))),
      hips: [lean * 0.4, 0.12 * sin(f), 0.04 * cos(f)], spine: [lean * 0.6, -0.16 * sin(f), 0], chest: [lean * 0.4, -0.08 * sin(f), 0], head: [-lean * 0.8, 0, 0],
      ulegL: [-A * sin(f), 0, 0.02], ulegR: [A * sin(f), 0, -0.02],
      llegL: [K * Math.max(0, cos(f)) + 0.1, 0, 0], llegR: [K * Math.max(0, -cos(f)) + 0.1, 0, 0],
      footL: [0.3 * A * sin(f) - 0.5 * K * Math.max(0, cos(f)) * 0.5, 0, 0], footR: [-0.3 * A * sin(f) - 0.5 * K * Math.max(0, -cos(f)) * 0.5, 0, 0],
      uarmL: [B * sin(f), 0, 0.08], uarmR: [-B * sin(f), 0, -0.08],
      farmL: [-codo - 0.25 * Math.max(0, -sin(f)) * codo, 0, 0], farmR: [-codo - 0.25 * Math.max(0, sin(f)) * codo, 0, 0],
    };
  };
  const sentado = (): Pose => ({
    hipsY: -0.43, hips: [0.0, 0, 0], spine: [0.1, 0, 0], chest: [0.05, 0, 0], head: [-0.08, 0, 0],
    ulegL: [-1.5, 0, 0.06], ulegR: [-1.5, 0, -0.06], llegL: [1.55, 0, 0], llegR: [1.55, 0, 0], footL: [0.1, 0, 0], footR: [0.1, 0, 0],
    uarmL: [-0.55, 0, 0.12], uarmR: [-0.55, 0, -0.12], farmL: [-1.05, 0, 0], farmR: [-1.05, 0, 0],
  });
  const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
    const o: Pose = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      if (k === 'hipsY') { o.hipsY = (a.hipsY ?? 0) * (1 - t) + (b.hipsY ?? 0) * t; continue; }
      const x = (a as Record<string, [number, number, number]>)[k] ?? [0, 0, 0], y = (b as Record<string, [number, number, number]>)[k] ?? [0, 0, 0];
      (o as Record<string, [number, number, number]>)[k] = [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
    }
    return o;
  };
  const ss = (t: number) => t * t * (3 - 2 * t);
  const reposo: Pose = {};
  return [
    gen('idle', 3.2, 16, (u) => ({
      hipsY: 0.004 * sin(u * TAU), chest: [0.02 * sin(u * TAU), 0.03 * sin(u * TAU * 0.5), 0], head: [0.02 * sin(u * TAU + 1), 0.08 * sin(u * TAU * 0.5), 0],
      uarmL: [0.03 * sin(u * TAU), 0, 0.07], uarmR: [-0.03 * sin(u * TAU), 0, -0.07], farmL: [-0.18, 0, 0], farmR: [-0.18, 0, 0],
      llegL: [0.04, 0, 0], llegR: [0.04, 0, 0], hips: [0, 0.02 * sin(u * TAU * 0.5), 0],
    })),
    gen('walk', 1.0, 20, marcha(0.5, 0.95, 0.45, 0.35, 0.05, 0.8)),
    gen('run', 0.66, 20, marcha(0.95, 1.7, 0.95, 1.35, 0.22, 0.5)),
    gen('jump', 0.7, 14, (u) => { const k = ss(Math.min(1, u * 1.6)); return { hipsY: 0.02 - 0.05 * k, spine: [0.1, 0, 0], uarmL: [-1.3 * k, 0, 0.35 * k], uarmR: [-1.3 * k, 0, -0.35 * k], farmL: [-0.35, 0, 0], farmR: [-0.35, 0, 0], ulegL: [-0.5 * k, 0, 0.04], ulegR: [0.1 * k, 0, -0.04], llegL: [0.9 * k, 0, 0], llegR: [0.25 * k, 0, 0], footL: [0.3 * k, 0, 0], footR: [0.4 * k, 0, 0] }; }, false),
    gen('fall', 0.8, 16, (u) => ({ hipsY: 0.0, spine: [0.05, 0, 0], uarmL: [-0.5 + 0.1 * sin(u * TAU), 0, 0.9], uarmR: [-0.5 - 0.1 * sin(u * TAU), 0, -0.9], farmL: [-0.4, 0, 0], farmR: [-0.4, 0, 0], ulegL: [-0.25, 0, 0.08], ulegR: [0.18, 0, -0.08], llegL: [0.5, 0, 0], llegR: [0.7, 0, 0] })),
    gen('land', 0.38, 10, (u) => { const k = sin(u * Math.PI); return { hipsY: -0.2 * k, spine: [0.3 * k, 0, 0], ulegL: [-0.7 * k, 0, 0.03], ulegR: [-0.7 * k, 0, -0.03], llegL: [1.3 * k, 0, 0], llegR: [1.3 * k, 0, 0], uarmL: [-0.4 * k, 0, 0.2], uarmR: [-0.4 * k, 0, -0.2], farmL: [-0.5 * k, 0, 0], farmR: [-0.5 * k, 0, 0] }; }, false),
    gen('turn', 0.5, 10, (u) => { const k = sin(u * Math.PI); return { hips: [0, 0.35 * k, 0], spine: [0, -0.2 * k, 0], head: [0, -0.15 * k, 0], ulegL: [-0.25 * k, 0, 0], ulegR: [0.25 * k, 0, 0], llegL: [0.2 * k, 0, 0], uarmL: [0.2 * k, 0, 0.1], uarmR: [-0.2 * k, 0, -0.1] }; }),
    gen('interact', 1.1, 22, (u) => { const k = sin(Math.min(1, u * 1.25) * Math.PI) ; const tap = u > 0.35 && u < 0.7 ? 0.1 * sin((u - 0.35) * 40) : 0; return { hipsY: -0.02 * k, spine: [0.12 * k, -0.1 * k, 0], chest: [0.08 * k, 0, 0], head: [0.15 * k, 0, 0], uarmR: [-1.25 * k + tap, -0.15 * k, -0.1], farmR: [-0.55 * k, 0, 0], handR: [0.2 * k, 0, 0], uarmL: [0.05, 0, 0.07], farmL: [-0.25, 0, 0], llegL: [0.08 * k, 0, 0], llegR: [0.08 * k, 0, 0] }; }, false),
    gen('examine', 2.6, 20, (u) => ({
      hipsY: -0.03, spine: [0.18, 0, 0], chest: [0.1, 0.04 * sin(u * TAU), 0], head: [0.3 + 0.03 * sin(u * TAU), 0.12 * sin(u * TAU), 0],
      uarmL: [-0.85 + 0.04 * sin(u * TAU), 0.1, 0.12], uarmR: [-0.95 + 0.04 * cos(u * TAU), -0.1, -0.12], farmL: [-1.25, 0, 0], farmR: [-1.15, 0, 0],
      llegL: [0.15, 0, 0], llegR: [0.15, 0, 0], ulegL: [-0.08, 0, 0], ulegR: [-0.08, 0, 0],
    })),
    gen('sit', 0.6, 12, (u) => lerpPose(reposo, sentado(), ss(u)), false),
    gen('stand', 0.6, 12, (u) => lerpPose(sentado(), reposo, ss(u)), false),
    gen('drive', 2.4, 16, (u) => { const s = sentado(); return { ...s, spine: [0.1 + 0.015 * sin(u * TAU), 0, 0], head: [-0.08 + 0.02 * sin(u * TAU), 0.05 * sin(u * TAU * 0.5), 0], uarmL: [-0.62 + 0.03 * sin(u * TAU), 0, 0.12], uarmR: [-0.62 - 0.03 * sin(u * TAU), 0, -0.12] }; }),
  ];
}

const LOCO = ['idle', 'walk', 'run'];
export type Expresion = 'neutral' | 'concentrado' | 'sorpresa' | 'serio';

export class Protagonista {
  readonly grupo = new THREE.Group();
  readonly mixer: THREE.AnimationMixer;
  private acciones = new Map<string, THREE.AnimationAction>();
  private actual = '';
  private huesos: Record<string, THREE.Bone> = {};
  private parpado: THREE.Mesh[] = [];
  private boca: THREE.Mesh;
  private cejas: THREE.Mesh[] = [];
  private tBlink = 2;
  private pesoLoco = [1, 0, 0]; private tLoco = 0; private roll = 0; private malla!: THREE.SkinnedMesh;
  private sombra: THREE.Mesh;
  triangulos = 0;

  constructor() {
    const geo = construirMalla();
    this.triangulos = (geo.index?.count ?? 0) / 3;
    const bones: THREE.Bone[] = [];
    for (const [name, parent, abs] of HUESOS) {
      const b = new THREE.Bone(); b.name = name;
      const pa = parent ? HUESOS[IDX[parent]!]![2] : [0, 0, 0];
      b.position.set(abs[0] - pa[0], abs[1] - pa[1], abs[2] - pa[2]);
      if (parent) bones[IDX[parent]!]!.add(b);
      bones.push(b); this.huesos[name] = b;
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.02 });
    const malla = new THREE.SkinnedMesh(geo, mat); this.malla = malla;
    malla.add(bones[0]!); this.grupo.add(malla);
    malla.updateMatrixWorld(true);
    malla.bind(new THREE.Skeleton(bones));
    malla.frustumCulled = false;

    // rasgos del rostro (rígidos a la cabeza) y accesorios
    const head = this.huesos.head!, chest = this.huesos.chest!;
    const bas = (c: number) => new THREE.MeshBasicMaterial({ color: c });
    const headY = 1.6;
    const add = (parent: THREE.Object3D, geom: THREE.BufferGeometry, mt: THREE.Material, x: number, y: number, z: number): THREE.Mesh => { const mm = new THREE.Mesh(geom, mt); mm.position.set(x, y, z); parent.add(mm); return mm; };
    const esf = new THREE.SphereGeometry(1, 10, 8);
    for (const sx of [1, -1]) {
      const ojo = add(head, esf, bas(0xf4f4ee), sx * 0.036, 1.775 - headY, 0.108); ojo.scale.set(0.0175, 0.0145, 0.01);
      const iris = add(head, esf, bas(0x1a120d), sx * 0.036, 1.775 - headY, 0.1185); iris.scale.set(0.0095, 0.0105, 0.006);
      const brillo = add(head, esf, bas(0xffffff), sx * 0.0385, 1.7795 - headY, 0.1225); brillo.scale.set(0.0025, 0.0025, 0.002);
      const lid = add(head, new THREE.BoxGeometry(0.044, 0.034, 0.012), new THREE.MeshLambertMaterial({ color: C.piel }), sx * 0.036, 1.782 - headY, 0.116); lid.scale.y = 0.001; this.parpado.push(lid);
      const ceja = add(head, new THREE.BoxGeometry(0.048, 0.0085, 0.01), new THREE.MeshLambertMaterial({ color: C.pelo }), sx * 0.038, 1.806 - headY, 0.114); ceja.rotation.z = -sx * 0.1; this.cejas.push(ceja);
    }
    add(head, esf, new THREE.MeshLambertMaterial({ color: 0xd49a73 }), 0, 1.743 - headY, 0.127).scale.set(0.014, 0.018, 0.017);
    this.boca = add(head, new THREE.BoxGeometry(0.044, 0.0065, 0.008), bas(0x7a3a35), 0, 1.683 - headY, 0.107);

    const grafito = new THREE.MeshStandardMaterial({ color: C.grafito, roughness: 0.55, metalness: 0.25 });
    const ambar = new THREE.MeshStandardMaterial({ color: C.ambar, roughness: 0.4, metalness: 0.55, emissive: 0x3a2204 });
    const tela = new THREE.MeshStandardMaterial({ color: 0x3a464c, roughness: 0.9 });
    const metal = new THREE.MeshStandardMaterial({ color: 0xb9c6c1, roughness: 0.3, metalness: 0.85 });
    const caja = (w: number, h: number, d: number, mt: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = chest) => add(p, new THREE.BoxGeometry(w, h, d), mt, x, y, z);
    const cil = (rt: number, rb: number, h: number, mt: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = chest, seg = 8) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), mt, x, y, z);
    // mochila de campo: cuerpo, bolsillo, tapa ámbar, rollo de registro, cantimploras laterales, antena y parche reflectante
    caja(0.3, 0.38, 0.13, grafito, 0, 0.0, -0.165); caja(0.26, 0.14, 0.05, tela, 0, -0.08, -0.25);
    caja(0.31, 0.03, 0.14, ambar, 0, 0.12, -0.165);
    cil(0.04, 0.04, 0.34, tela, 0, 0.215, -0.17).rotation.z = Math.PI / 2; // rollo
    for (const sx of [1, -1]) { cil(0.034, 0.034, 0.2, metal, sx * 0.185, -0.04, -0.17); cil(0.036, 0.036, 0.03, ambar, sx * 0.185, 0.07, -0.17); }
    cil(0.004, 0.004, 0.3, metal, 0.12, 0.34, -0.2); add(chest, esf, ambar, 0.12, 0.49, -0.2).scale.setScalar(0.014);
    caja(0.12, 0.06, 0.01, ambar, 0, 0.0, -0.236);
    for (const sx of [1, -1]) { caja(0.05, 0.36, 0.022, grafito, sx * 0.1, 0.1, 0.118); caja(0.05, 0.022, 0.3, grafito, sx * 0.1, 0.285, -0.02); caja(0.052, 0.02, 0.022, ambar, sx * 0.1, 0.02, 0.119); }
    caja(0.2, 0.018, 0.012, grafito, 0, 0.0, 0.123); // correa de pecho
    // cinturón técnico con bolsa de herramientas (sobre la cadera)
    const hips = this.huesos.hips!;
    caja(0.37, 0.035, 0.25, grafito, 0, 0.06, 0, hips); caja(0.04, 0.036, 0.02, ambar, 0, 0.06, 0.128, hips);
    caja(0.09, 0.1, 0.07, tela, 0.2, 0.0, 0.02, hips); caja(0.092, 0.015, 0.072, ambar, 0.2, 0.052, 0.02, hips);
    // gafas de campo subidas a la frente (personalidad): banda + lentes ámbar con reflejo turquesa
    const banda = add(head, new THREE.TorusGeometry(0.108, 0.009, 6, 20), grafito, 0, 0.245, 0.0); banda.rotation.x = Math.PI / 2; banda.scale.set(0.97, 1.09, 1);
    for (const sx of [1, -1]) {
      const lente = cil(0.027, 0.027, 0.014, new THREE.MeshStandardMaterial({ color: 0xe5a84b, roughness: 0.1, metalness: 0.7, emissive: 0x2a1a02 }), sx * 0.04, 0.268, 0.1, head, 12); lente.rotation.x = Math.PI / 2 - 0.35;
      const aro = cil(0.031, 0.031, 0.012, grafito, sx * 0.04, 0.267, 0.098, head, 12); aro.rotation.x = Math.PI / 2 - 0.35;
    }
    caja(0.02, 0.016, 0.014, grafito, 0, 0.265, 0.104, head);
    // auricular/comunicador en la oreja derecha con piloto turquesa
    cil(0.014, 0.014, 0.02, grafito, -0.108, 0.165, 0.0, head, 8).rotation.z = Math.PI / 2; add(head, esf, new THREE.MeshBasicMaterial({ color: 0x2ab7bd }), -0.12, 0.165, 0.0).scale.setScalar(0.006);
    // credencial CES-07 con cordón (ID parcialmente ilegible: no adelanta la revelación)
    const idTex = pantallaTex(128, 160, (c, w, h) => {
      c.fillStyle = '#e8ecdf'; c.fillRect(0, 0, w, h); c.fillStyle = '#17606b'; c.fillRect(0, 0, w, 38);
      c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif'; c.fillText('CES-07', 12, 29);
      c.fillStyle = '#28343a'; c.fillRect(12, 50, 46, 54); c.fillStyle = '#c78d66'; c.beginPath(); c.arc(35, 70, 11, 0, 7); c.fill(); c.fillStyle = '#17606b'; c.fillRect(19, 84, 32, 20);
      c.fillStyle = '#28343a'; c.font = 'bold 13px sans-serif'; c.fillText('INVESTIGADOR', 12, 124); c.font = '12px monospace'; c.fillText('ID-04\u2022\u2022', 66, 66); c.fillStyle = '#9aa6a2'; c.fillRect(66, 76, 46, 4); c.fillRect(66, 86, 34, 4);
      c.fillStyle = '#d04a3c'; c.fillRect(0, h - 14, w, 14);
    }).tex;
    const badge = add(chest, new THREE.PlaneGeometry(0.066, 0.082), new THREE.MeshBasicMaterial({ map: idTex }), -0.035, -0.02, 0.134);
    badge.rotation.y = 0.0;
    const c1 = caja(0.008, 0.22, 0.006, ambar, -0.055, 0.11, 0.132); c1.rotation.z = 0.18;
    const c2 = caja(0.008, 0.23, 0.006, ambar, -0.0075, 0.11, 0.132); c2.rotation.z = -0.245;
    const farmL = this.huesos.farmL!;
    caja(0.07, 0.045, 0.075, grafito, 0, -0.17, 0, farmL);
    add(farmL, new THREE.PlaneGeometry(0.045, 0.045), new THREE.MeshBasicMaterial({ color: 0x2ab7bd }), 0, -0.1465, 0).rotation.x = -Math.PI / 2;
    // hombreras ámbar de identificación (parche reflectante)
    for (const sx of [1, -1]) caja(0.075, 0.012, 0.09, ambar, sx * 0.235, 0.075, 0);
    // sombra falsa (barata)
    const sg = pantallaTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: sg.tex, transparent: true, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2; this.sombra.position.y = 0.02; this.grupo.add(this.sombra);

    this.mixer = new THREE.AnimationMixer(malla);
    for (const clip of crearClips()) {
      const a = this.mixer.clipAction(clip);
      if (['jump', 'land', 'interact', 'sit', 'stand'].includes(clip.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      this.acciones.set(clip.name, a);
    }
    this.reproducir('idle', 0);
  }

  get hueso(): Record<string, THREE.Bone> { return this.huesos; }

  reproducir(nombre: string, fade = 0.18): void {
    if (nombre === this.actual) return;
    const nuevo = this.acciones.get(nombre); if (!nuevo) return;
    if (this.actual === 'loco') {
      // se sale de la locomoción mezclada: se funden las tres acciones y entra la nueva
      for (const n of LOCO) { const a = this.acciones.get(n)!; if (n !== nombre) a.fadeOut(fade); }
      nuevo.reset().play().fadeIn(fade);
    } else {
      const viejo = this.acciones.get(this.actual);
      nuevo.reset().setEffectiveWeight(1).play();
      if (viejo) viejo.crossFadeTo(nuevo, fade, false);
    }
    this.actual = nombre;
  }

  /**
   * Locomoción continua: mezcla inercial idle ↔ caminar ↔ correr con la FASE de las dos marchas sincronizada y la cadencia
   * proporcional a la velocidad REAL sobre el suelo (evita deslizamiento de pies y saltos al cambiar de paso).
   * giro = velocidad angular del cuerpo (rad/s): inclina ligeramente el torso hacia el interior de la curva.
   */
  locomocion(vh: number, giro: number, dt: number): void {
    const [ai, aw, ar] = LOCO.map((n) => this.acciones.get(n)!) as [THREE.AnimationAction, THREE.AnimationAction, THREE.AnimationAction];
    if (this.actual !== 'loco') {
      const i0 = LOCO.indexOf(this.actual), viejo = this.acciones.get(this.actual);
      if (i0 >= 0) { this.pesoLoco = [0, 0, 0]; this.pesoLoco[i0] = 1; this.tLoco = 1; } // ya sonaba una de las tres: continuidad total
      else { this.pesoLoco = [1, 0, 0]; this.tLoco = 0; viejo?.fadeOut(0.2); } // se funde desde salto/aterrizaje/interacción (los pesos suman 1)
      [ai, aw, ar].forEach((a, i) => { if (i0 !== i) a.reset(); a.play(); a.setEffectiveWeight(i0 >= 0 ? this.pesoLoco[i]! : 0.0001); });
      this.actual = 'loco';
    }
    const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mov = sm(0.15, 0.7, vh), run = sm(2.9, 3.9, vh);
    const tgt = [1 - mov, mov * (1 - run), mov * run], k = 1 - Math.exp(-11 * dt);
    this.tLoco += dt; const g = Math.min(1, this.tLoco / 0.2);
    LOCO.forEach((_, i) => { this.pesoLoco[i] = this.pesoLoco[i]! + (tgt[i]! - this.pesoLoco[i]!) * k; });
    [ai, aw, ar].forEach((a, i) => a.setEffectiveWeight(Math.max(0.0001, this.pesoLoco[i]! * g)));
    // ciclos por segundo comunes a ambas marchas (caminar: 1 s/ciclo a 1,75 m/s · correr: 0,66 s/ciclo a 4,6 m/s)
    const cWalk = Math.max(0.45, Math.min(1.35, vh / 1.75)), cRun = Math.max(0.6, Math.min(1.5, vh / 4.6)) / 0.66;
    const cps = cWalk * (1 - run) + cRun * run;
    aw.setEffectiveTimeScale(cps * 1.0); ar.setEffectiveTimeScale(cps * 0.66);
    ar.time = (aw.time % 1.0) * 0.66; // misma fase: los pies no se «cruzan» al mezclar
    const roll = Math.max(-0.12, Math.min(0.12, -giro * Math.min(vh, 4.5) * 0.014));
    this.roll += (roll - this.roll) * (1 - Math.exp(-8 * dt)); this.malla.rotation.z = this.roll;
  }
  get animacion(): string { return this.actual; }
  terminada(nombre: string): boolean { const a = this.acciones.get(nombre); return !!a && a.time >= a.getClip().duration - 0.02; }
  velocidadAnim(v: number): void { this.acciones.get('walk')?.setEffectiveTimeScale(v); this.acciones.get('run')?.setEffectiveTimeScale(v); }
  clips(): string[] { return [...this.acciones.keys()]; }

  expresion(e: Expresion): void {
    const [bx, by, brz] = e === 'concentrado' ? [1, 0.9, 0.25] : e === 'sorpresa' ? [1.05, 1.5, -0.1] : e === 'serio' ? [0.95, 1, 0.12] : [1, 1, 0];
    this.cejas.forEach((c, i) => { c.scale.set(bx, by, 1); c.rotation.z = (i === 0 ? -1 : 1) * (-0.1 + brz * (i === 0 ? 1 : -1) * -1); c.position.y = (1.806 + (e === 'sorpresa' ? 0.012 : e === 'concentrado' ? -0.004 : 0)) - 1.6; });
    this.boca.scale.set(e === 'sorpresa' ? 0.5 : 1, e === 'sorpresa' ? 3.2 : 1, 1);
  }

  actualizar(dt: number): void {
    this.mixer.update(dt);
    this.tBlink -= dt;
    const t = this.tBlink;
    const k = t < -0.14 ? 0.001 : t < 0 ? 1 : 0.001;
    if (t < -0.14) this.tBlink = 2 + Math.random() * 3.5;
    this.parpado.forEach((p) => { p.scale.y = k; });
  }
}
