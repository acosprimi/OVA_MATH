import * as THREE from 'three';
import { Via, type MuestraVia, CALZADA, BERMA, HOLGURA, LIM_VEH, ACCESO, EXPLANADA, DOMINIO_VEH, PLAZA } from '../vehiculo/Via';

/**
 * Paisaje del prólogo: carretera rural de Córdoba (Colombia) hasta el CES-07. Todo se genera por código y con pocos dibujos:
 * vegetación instanciada (palmas, árboles, arbustos), carretera en cinta, río lejano, señales, postes, mástil con baliza y cielo de crepúsculo.
 * Se construye por etapas (carga progresiva) y `liberar()` devuelve la memoria al entrar al complejo.
 * El complejo en sí (fachada, portón, explanada) es el escenario existente «exterior» de Mundo: aquí no se duplica.
 */
export interface CfgPrologo { densidad: number; efectos: 0 | 1 | 2 }
export interface Circulo { x: number; z: number; r: number; t?: 'veg' | 'roca' | 'senal' | 'poste' | 'obra' }
/** Eje del río Sinú visto a lo lejos (decorado inalcanzable); las colinas y la vegetación lo respetan. */
const PUNTOS_RIO: Array<[number, number]> = [[-150, 760], [-168, 620], [-205, 480], [-190, 340], [-140, 240], [-150, 140], [-190, 80]];

const rng = (semilla: number) => { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const tex = (w: number, h: number, dib: (g: CanvasRenderingContext2D, w: number, h: number) => void, repetir = false): THREE.CanvasTexture => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dib(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t;
};
const COL = { horiz0: new THREE.Color(0xe0a46a), horiz1: new THREE.Color(0x14323a), zen0: new THREE.Color(0x3b5f6e), zen1: new THREE.Color(0x040a0e), niebla0: new THREE.Color(0xa59c86), niebla1: new THREE.Color(0x0b2229) };

export class Prologo {
  readonly grupo = new THREE.Group();
  readonly via = new Via();
  readonly circulos: Circulo[] = [];
  /** Huella de las colinas (para pruebas y colocación): radio de la base completa. */
  readonly cerros: Circulo[] = [];
  readonly rioVia = new Via(PUNTOS_RIO, 6);
  private readonly rej = new Map<number, Circulo[]>();
  private plazaMarca!: THREE.MeshBasicMaterial; private plazaRelleno!: THREE.MeshBasicMaterial; private plazaBaliza!: THREE.MeshBasicMaterial; private plazaEstado: 0 | 1 | 2 = 0;
  readonly parking = { x: PLAZA.x, z: PLAZA.z, r: 4.4 };
  /** Punto del arcén donde espera el todoterreno y donde aparece el protagonista. */
  readonly coche = this.via.lado(26, -5.2);
  readonly inicioProta = this.via.lado(17, -5.0);
  /** Distancia a lo largo de la vía a la que se activa la cinemática de llegada (a ~95 m del portón). */
  readonly sLlegada: number;
  private cielo = new THREE.Group(); private domo!: THREE.Mesh; private glow!: THREE.Sprite;
  private rio!: THREE.Mesh; private rioTex!: THREE.CanvasTexture; private baliza!: THREE.Sprite; private particulas: THREE.Points | null = null;
  private sol = new THREE.DirectionalLight(0xffc88a, 0.9);
  private fondoPrevio: THREE.Scene['background'] = null; private nieblaPrevia: THREE.Scene['fog'] = null;
  private u = -1; private tCol = 0; private liberado = false;

  constructor(private readonly scene: THREE.Scene, private readonly cfg: CfgPrologo) {
    this.grupo.name = 'prologo';
    let s = 0; for (const q of this.via.m) if (q.z >= 96) s = q.s; this.sLlegada = s;
  }

  /** Construcción por etapas: deja respirar al navegador entre una y otra (la pantalla de carga se anima). */
  async construir(progreso: (p: number, txt: string) => void): Promise<void> {
    const pausa = () => new Promise<void>((r) => setTimeout(r, 12));
    this.fondoPrevio = this.scene.background; this.nieblaPrevia = this.scene.fog;
    this.scene.fog = new THREE.FogExp2(0xa59c86, 0.0036);
    progreso(0.1, 'Trazando la carretera'); await pausa(); this.terreno(); this.carretera(); this.explanada();
    progreso(0.35, 'Sembrando la vegetación'); await pausa(); this.vegetacion();
    progreso(0.6, 'Colocando señales y postes'); await pausa(); this.señales(); this.postes(); this.mastil();
    progreso(0.8, 'Levantando el cielo y el río'); await pausa(); this.rioLejano(); this.colinas(); this.cieloYLuz(); this.zonaParking(); this.arcoAcceso(); this.cercas(); this.barreraInicio(); this.reja();
    this.scene.add(this.grupo, this.cielo, this.sol, this.sol.target);
    this.setAtmosfera(0); progreso(1, 'Paisaje listo');
  }

  /* ---------------- construcción ---------------- */
  /** Orden vertical de las capas (m). Cada capa lleva además polygonOffset: el orden se conserva a cualquier distancia (sin z-fighting). */
  private static readonly Y = { suelo: -0.08, explanada: -0.004, cuneta: -0.03, berma: 0.0, calzada: 0.03, marca: 0.05 } as const;
  private mat(color: number, o: THREE.MeshLambertMaterialParameters = {}, off = 0): THREE.MeshLambertMaterial {
    return new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, polygonOffset: off !== 0, polygonOffsetFactor: off, polygonOffsetUnits: off, ...o });
  }
  private matB(color: number, off: number, o: THREE.MeshBasicMaterialParameters = {}): THREE.MeshBasicMaterial {
    return new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off, ...o });
  }
  private asfaltoTex(w: number, h: number, rep: [number, number]): THREE.CanvasTexture {
    const t = tex(w, h, (g, ww, hh) => { g.fillStyle = '#3a3f40'; g.fillRect(0, 0, ww, hh); const r = rng(9); for (let i = 0; i < w * h / 130; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,125,120' : '20,24,24'},.35)`; g.fillRect(r() * ww, r() * hh, 1.5, 1.5); } }, true);
    t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
  }
  private terreno(): void {
    const t = tex(128, 128, (g, w, h) => { g.fillStyle = '#4b6a3a'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? 'rgba(88,120,60,.5)' : 'rgba(40,62,34,.5)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); } }, true);
    t.repeat.set(225, 104); t.anisotropy = 4;
    // El suelo va por DEBAJO de todas las capas viales (y = −0,08) y con polygonOffset positivo: nunca cubre el asfalto.
    const g = new THREE.Mesh(new THREE.PlaneGeometry(1800, 830), new THREE.MeshLambertMaterial({ map: t, color: 0xb9c7a4, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
    g.rotation.x = -Math.PI / 2; g.position.set(0, Prologo.Y.suelo, 445); this.grupo.add(g);
  }
  /**
   * Cinta horizontal que sigue la vía. Causa del defecto original: el orden de vértices daba normales hacia −Y (la vía avanza hacia −Z),
   * de modo que las 259 caras se descartaban por culling y solo se veía el suelo. Aquí las normales son +Y explícitas y el orden es +Y siempre.
   */
  private cinta(pts: Array<{ x: number; z: number; tx: number; tz: number; s: number }>, bandas: Array<[number, number]>, y: number, vEsc: number): THREE.BufferGeometry {
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []; let base = 0;
    for (const [off, ancho] of bandas) {
      const semi = ancho / 2;
      pts.forEach((q, i) => {
        const rx = -q.tz, rz = q.tx, cx = q.x + rx * off, cz = q.z + rz * off;
        pos.push(cx - rx * semi, y, cz - rz * semi, cx + rx * semi, y, cz + rz * semi); nor.push(0, 1, 0, 0, 1, 0); uv.push(0, q.s / vEsc, 1, q.s / vEsc);
        if (i < pts.length - 1) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      base += pts.length * 2;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    return geo;
  }
  private cintaMesh(pts: Array<{ x: number; z: number; tx: number; tz: number; s: number }>, bandas: Array<[number, number]>, y: number, vEsc: number, mat: THREE.Material): THREE.Mesh {
    const m = new THREE.Mesh(this.cinta(pts, bandas, y, vEsc), mat); m.frustumCulled = false; return m;
  }
  private carretera(): void {
    const Y = Prologo.Y, tramo = this.via.m.filter((q) => q.z >= 49), fuera = tramo.filter((q) => q.z >= 58);
    // transición hierba → berma → asfalto (tres capas, de abajo arriba)
    this.grupo.add(this.cintaMesh(fuera, [[0, BERMA + 5]], Y.cuneta, 8, this.mat(0x5b6b43, {}, -0.5)));
    this.grupo.add(this.cintaMesh(fuera, [[0, BERMA]], Y.berma, 8, this.mat(0x7a6a4e, {}, -1)));
    const asf = tex(64, 256, (g, w, h) => { g.fillStyle = '#3a3f40'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,125,120' : '20,24,24'},.35)`; g.fillRect(r() * w, r() * h, 1.5, 1.5); } }, true); asf.anisotropy = 8;
    this.grupo.add(this.cintaMesh(tramo, [[0, CALZADA]], Y.calzada, 8, this.mat(0xd6d6d0, { map: asf }, -2)));
    // líneas laterales continuas (blancas) y línea central discontinua (ámbar): geometría propia, no dependen de la textura
    this.grupo.add(this.cintaMesh(tramo, [[-CALZADA / 2 + 0.5, 0.17], [CALZADA / 2 - 0.5, 0.17]], Y.marca, 8, this.matB(0xdad8c8, -4)));
    const sFin = tramo[tramo.length - 1]!.s, nR = Math.max(1, Math.floor((sFin - 8) / 9)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
    const rayas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 3.4).rotateX(-Math.PI / 2), this.matB(0xe8c860, -4), nR);
    for (let i = 0; i < nR; i++) { const q = this.via.en(6 + i * 9); Q.setFromEuler(E.set(0, Math.atan2(q.tx, q.tz), 0)); rayas.setMatrixAt(i, M.compose(P.set(q.x, Y.marca, q.z), Q, S)); }
    rayas.frustumCulled = false; this.grupo.add(rayas);
  }
  /** Explanada pavimentada tras la entrada vehicular (conecta la calzada con el estacionamiento). */
  private explanada(): void {
    const E = EXPLANADA, w = E.x1 - E.x0, d = E.z1 - E.z0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), this.mat(0xc2c6c0, { map: this.asfaltoTex(64, 64, [w / 6, d / 6]) }, -1));
    m.position.set((E.x0 + E.x1) / 2, Prologo.Y.explanada, (E.z0 + E.z1) / 2); this.grupo.add(m);
  }
  /** Pórtico de la entrada vehicular (sobre los dos pilares de la reja; el gálibo libre es de 4,2 m). */
  private arcoAcceso(): void {
    const viga = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.3, 0.9), new THREE.MeshLambertMaterial({ color: 0x4a565a })); viga.position.set(0, 4.35, ACCESO.z); this.grupo.add(viga);
    const t = tex(768, 96, (g, w, h) => { g.fillStyle = '#0f5a42'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0f0e8'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0f0e8'; g.font = 'bold 44px sans-serif'; g.fillText('ACCESO VEHICULAR · CES-07', w / 2, 36); g.fillStyle = '#e5a84b'; g.font = '24px sans-serif'; g.fillText('Estacionamiento P a la derecha  ▼', w / 2, 74); }), p = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.2), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.position.set(0, 5.1, ACCESO.z + 0.48); this.grupo.add(p);
  }
  /** Cerca de potrero (postes + 3 hilos): materializa el límite lateral del vehículo, a LIM_VEH metros del eje. */
  private cercas(): void {
    const L = this.via.largo, M = new THREE.Matrix4(), pts: Array<[number, number]> = [], lin: number[] = [];
    for (const lado of [1, -1]) {
      let prev: [number, number] | null = null;
      for (let s = 8; s < L; s += 6) {
        const p = this.via.lado(s, lado * LIM_VEH);
        if (p.z < 58 || p.z > 696 || this.via.dist(p.x, p.z) < LIM_VEH - 0.6) { prev = null; continue; }
        pts.push([p.x, p.z]);
        if (prev) for (const h of [0.5, 0.95, 1.4]) lin.push(prev[0], h, prev[1], p.x, h, p.z);
        prev = [p.x, p.z];
      }
    }
    const postes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 1.5, 0.13).translate(0, 0.75, 0), new THREE.MeshLambertMaterial({ color: 0x6b5238 }), Math.max(1, pts.length));
    pts.forEach((p, i) => postes.setMatrixAt(i, M.makeTranslation(p[0], 0, p[1]))); postes.frustumCulled = false; this.grupo.add(postes);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb4b2a2 })); l.frustumCulled = false; this.grupo.add(l);
  }
  /** Cierre de vía en el arranque del trayecto: un tablón rayado en todo el ancho del corredor, en el lugar exacto del muro de colisión. */
  private barreraInicio(): void {
    const q = this.via.en(0), t = tex(128, 16, (g, w, h) => { g.fillStyle = '#f2f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9692c'; for (let x = -16; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); } }, true);
    t.repeat.set(LIM_VEH * 2 / 3, 1);
    const b = new THREE.Mesh(new THREE.BoxGeometry(LIM_VEH * 2 + 1, 0.55, 0.16), new THREE.MeshLambertMaterial({ map: t })); b.position.set(q.x, 0.95, 695.8); this.grupo.add(b);
  }
  private enRio(x: number, z: number): boolean { return this.rioVia.dist(x, z) < 38; }
  /** ¿Cabe un objeto de radio `rad` fuera del corredor libre (calzada + berma + holgura) y fuera del recinto, del río y del arranque? Devuelve la distancia al eje o −1. */
  private libre(x: number, z: number, rad: number): number {
    if (z < 74 || (x > -58 && x < 58 && z < 110) || z > 690) return -1;
    const d = this.via.dist(x, z); return d >= BERMA / 2 + HOLGURA + rad && !this.enRio(x, z) ? d : -1;
  }
  private vegetacion(): void {
    const d = Math.max(0.35, this.cfg.densidad), r = rng(11), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Pv = new THREE.Vector3(), Sv = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
    const nP = Math.round(150 * d), nA = Math.round(120 * d), nB = Math.round(190 * d), nR = Math.round(16 * d);
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.26, 6.4, 5), new THREE.MeshLambertMaterial({ color: 0x6b5238 }), nP);
    // penacho de palma: 8 hojas caídas (16 triángulos)
    const pos: number[] = [];
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), nx = -dz, nz = dx; const b = [0, 0, 0], l = [dx * 1.5 + nx * 0.45, 0.6, dz * 1.5 + nz * 0.45], rr = [dx * 1.5 - nx * 0.45, 0.6, dz * 1.5 - nz * 0.45], t = [dx * 3.3, -0.55, dz * 3.3]; pos.push(...b, ...l, ...rr, ...l, ...t, ...rr); }
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gp.computeVertexNormals();
    const copa = new THREE.InstancedMesh(gp, new THREE.MeshLambertMaterial({ color: 0x3f7a40, side: THREE.DoubleSide }), nP);
    const troncoA = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.5, 5, 6), new THREE.MeshLambertMaterial({ color: 0x5e4a33 }), nA);
    const copaA = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), nA);
    const arb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.95, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), nB);
    const roca = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.8, 0), new THREE.MeshLambertMaterial({ color: 0x77786f, flatShading: true }), nR);
    const L = this.via.largo;
    // Cada elemento se coloca SOLO si su huella completa (radio incluido) queda fuera del corredor; si no cabe tras varios intentos, se descarta.
    const sitio = (lat0: number, lat1: number, rad: number): { x: number; z: number; d: number } | null => {
      for (let k = 0; k < 12; k++) {
        const q = this.via.en(r() * L), lat = (r() > 0.5 ? 1 : -1) * (lat0 + Math.pow(r(), 1.6) * (lat1 - lat0)), x = q.x + q.tz * lat, z = q.z - q.tx * lat, dd = this.libre(x, z, rad);
        if (dd >= 0) return { x, z, d: dd };
      }
      return null;
    };
    // todo lo alcanzable por el vehículo (dentro de la cerca) es sólido; más allá es decorado inalcanzable
    const solido = (p: { x: number; z: number; d: number }, rr: number, t: Circulo['t']) => { if (p.d < LIM_VEH + 3) this.circulos.push({ x: p.x, z: p.z, r: rr, t }); };
    let n = 0;
    for (let i = 0; i < nP; i++) {
      const sc = 0.8 + r() * 0.6, p = sitio(9, 90, 0.5 * sc); if (!p) continue; E.set((r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12);
      Q.setFromEuler(E); Sv.set(sc, sc, sc); M.compose(Pv.set(p.x, 3.2 * sc, p.z), Q, Sv); tronco.setMatrixAt(n, M);
      M.compose(Pv.set(p.x, 6.4 * sc, p.z), Q, Sv); copa.setMatrixAt(n, M); solido(p, 0.5 * sc, 'veg'); n++;
    }
    tronco.count = copa.count = n; n = 0;
    for (let i = 0; i < nA; i++) {
      const sc = 0.8 + r() * 0.8, p = sitio(10, 120, 1.2 * sc); if (!p) continue; Q.setFromEuler(E.set(0, r() * 6.28, 0)); M.compose(Pv.set(p.x, 2.5 * sc, p.z), Q, Sv.set(sc, sc, sc)); troncoA.setMatrixAt(n, M);
      M.compose(Pv.set(p.x, 6 * sc, p.z), Q, Sv.set(sc * 1.25, sc * 0.85, sc * 1.25)); copaA.setMatrixAt(n, M); copaA.setColorAt(n, C.setHSL(0.27 + r() * 0.07, 0.42, 0.2 + r() * 0.09)); solido(p, 0.7 * sc, 'veg'); n++;
    }
    troncoA.count = copaA.count = n; n = 0;
    for (let i = 0; i < nB; i++) {
      const sc = 0.7 + r() * 1.1, p = sitio(9, 55, 0.85 * sc); if (!p) continue; Q.setFromEuler(E.set(0, r() * 6.28, 0)); M.compose(Pv.set(p.x, 0.5 * sc, p.z), Q, Sv.set(sc, sc * 0.8, sc)); arb.setMatrixAt(n, M); arb.setColorAt(n, C.setHSL(0.24 + r() * 0.1, 0.4, 0.16 + r() * 0.1));
      solido(p, 0.85 * sc, 'veg'); n++;
    }
    arb.count = n; n = 0;
    for (let i = 0; i < nR; i++) {
      const sc = 0.7 + r() * 1.4, p = sitio(9, 24, 0.8 * sc); if (!p) continue; Q.setFromEuler(E.set(r(), r() * 6.28, r())); M.compose(Pv.set(p.x, 0.3 * sc, p.z), Q, Sv.set(sc, sc * 0.7, sc)); roca.setMatrixAt(n, M);
      solido(p, 0.8 * sc, 'roca'); n++;
    }
    roca.count = n;
    for (const m of [tronco, copa, troncoA, copaA, arb, roca]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; this.grupo.add(m); }
  }
  private cartelTex(tipo: string): THREE.CanvasTexture {
    return tex(256, tipo === 'guia' || tipo === 'zona' || tipo === 'acceso' || tipo === 'estac' ? 128 : 256, (g, w, h) => {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (tipo === 'curva') { g.fillStyle = '#e8b53c'; g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-84, -84, 168, 168); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(-76, -76, 152, 152); g.restore(); g.strokeStyle = '#111'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(112, 180); g.quadraticCurveTo(112, 110, 150, 84); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(166, 66); g.lineTo(130, 78); g.lineTo(158, 104); g.fill(); }
      else if (tipo === 'vel') { g.fillStyle = '#f2f2ea'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, 7); g.fill(); g.strokeStyle = '#c0392b'; g.lineWidth = 22; g.stroke(); g.fillStyle = '#111'; g.font = 'bold 112px sans-serif'; g.fillText('40', w / 2, h / 2 + 6); }
      else if (tipo === 'guia') { g.fillStyle = '#0f5a42'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0f0e8'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f0f0e8'; g.font = 'bold 34px sans-serif'; g.fillText('CES-07', w / 2, 36); g.font = '19px sans-serif'; g.fillText('Centro Experimental Sinú', w / 2, 70); g.fillText('→  1 km', w / 2, 102); }
      else if (tipo === 'acceso') { g.fillStyle = '#0f5a42'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0f0e8'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f0f0e8'; g.font = 'bold 25px sans-serif'; g.fillText('ACCESO VEHICULAR', w / 2, 40); g.font = '16px sans-serif'; g.fillText('CES-07 · Estacionamiento P', w / 2, 82); g.fillStyle = '#e5a84b'; g.font = 'bold 26px sans-serif'; g.fillText('▼  ▼  ▼', w / 2, 110); }
      else if (tipo === 'estac') { g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0f0e8'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f0f0e8'; g.font = 'bold 76px sans-serif'; g.textAlign = 'left'; g.fillText('P', 26, 66); g.font = 'bold 24px sans-serif'; g.fillText('ESTACIONAMIENTO', 92, 50); g.font = '19px sans-serif'; g.fillText('Visitantes · CES-07', 92, 84); }
      else if (tipo === 'zona') { g.fillStyle = '#e8b53c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#111'; g.font = 'bold 27px sans-serif'; g.fillText('ZONA RESTRINGIDA', w / 2, 42); g.font = '19px sans-serif'; g.fillText('Acceso solo con credencial', w / 2, 82); }
      else { g.fillStyle = '#f2f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 40px sans-serif'; g.fillText('KM', w / 2, 70); g.font = 'bold 96px sans-serif'; g.fillText(tipo, w / 2, 160); }
    });
  }
  private señales(): void {
    const poste = new THREE.MeshLambertMaterial({ color: 0x8a8d88 }), L = this.via.largo;
    const poner = (s: number, lat: number, tipo: string, w: number, h: number, alto = 2.2) => {
      const q = this.via.en(s), x = q.x + q.tz * lat, z = q.z - q.tx * lat, g = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, alto, 6), poste); p.position.y = alto / 2; g.add(p);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.cartelTex(tipo), side: THREE.DoubleSide })); panel.position.set(0, alto + h / 2 - 0.2, 0.06); g.add(panel);
      g.position.set(x, 0, z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.grupo.add(g); this.circulos.push({ x, z, r: 0.25, t: 'senal' });
    };
    poner(L * 0.1, -5.6, 'vel', 1.1, 1.1); poner(L * 0.2, -5.6, '14', 0.9, 0.9, 1.4); poner(L * 0.3, -5.8, 'curva', 1.2, 1.2); poner(L * 0.46, 5.8, 'curva', 1.2, 1.2);
    poner(L * 0.6, -5.8, 'curva', 1.2, 1.2); poner(L * 0.72, 6.2, 'guia', 3.2, 1.6, 2.6); poner(L * 0.84, -5.8, 'vel', 1.1, 1.1); poner(L * 0.9, 6.0, 'acceso', 2.8, 1.4, 2.2); poner(L * 0.93, -6.4, 'zona', 2.6, 1.3, 2.2);
    // delineadores en el exterior de las curvas
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), new THREE.MeshLambertMaterial({ color: 0xf0eee4, emissive: 0x33302a }), 200); let n = 0; const M = new THREE.Matrix4();
    for (let i = 3; i < this.via.m.length - 6 && n < 200; i += 3) {
      const a = this.via.m[i]!, b = this.via.m[i + 3]!, giro = Math.atan2(a.tx * b.tz - a.tz * b.tx, a.tx * b.tx + a.tz * b.tz);
      if (Math.abs(giro) < 0.11 || a.z < 70) continue; const ext = giro > 0 ? -1 : 1, lat = ext * 4.9;
      M.makeTranslation(a.x + a.tz * lat, 0.45, a.z - a.tx * lat); bm.setMatrixAt(n++, M);
    }
    bm.count = n; bm.instanceMatrix.needsUpdate = true; bm.frustumCulled = false; this.grupo.add(bm);
    // marquesina de bus abandonada y barriles de obra al final
    const q = this.via.lado(40, 9), mad = new THREE.MeshLambertMaterial({ color: 0x6f5b43 }), tej = new THREE.MeshLambertMaterial({ color: 0x4d5a5a }), m = new THREE.Group();
    const techo = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.6), tej); techo.position.y = 2.4; m.add(techo);
    for (const dx of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), mad); p.position.set(dx, 1.2, 0.6); m.add(p); }
    const banco = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.5), mad); banco.position.set(0, 0.5, 0.5); m.add(banco);
    m.position.set(q.x, 0, q.z); m.rotation.y = q.yaw + Math.PI / 2; this.grupo.add(m); for (const o of [-1.1, 0, 1.1]) this.circulos.push({ x: q.x + Math.sin(q.yaw) * o, z: q.z + Math.cos(q.yaw) * o, r: 0.9, t: 'obra' });
    const bar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 8), new THREE.MeshLambertMaterial({ color: 0xd9692c }), 4);
    for (let i = 0; i < 4; i++) { const p = this.via.lado(L * 0.935 + i * 2.5, i % 2 ? -5.4 : 5.4); M.makeTranslation(p.x, 0.45, p.z); bar.setMatrixAt(i, M); this.circulos.push({ x: p.x, z: p.z, r: 0.3, t: 'obra' }); }
    bar.frustumCulled = false; this.grupo.add(bar);
  }
  private postes(): void {
    const mat = new THREE.MeshLambertMaterial({ color: 0x5b4a38 }), n = Math.floor(this.via.largo / 48), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
    const p = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 8.2, 6), mat, n); const lin: number[] = []; let prev: Array<[number, number, number]> | null = null;
    for (let i = 0; i < n; i++) {
      const s = 30 + i * 48, q = this.via.lado(Math.min(s, this.via.largo - 40), 10.5); M.compose(new THREE.Vector3(q.x, 4.1, q.z), Q, new THREE.Vector3(1, 1, 1)); p.setMatrixAt(i, M);
      this.circulos.push({ x: q.x, z: q.z, r: 0.2, t: 'poste' });
      const cab: Array<[number, number, number]> = [[q.x - 1, 7.9, q.z], [q.x, 8.1, q.z], [q.x + 1, 7.9, q.z]];
      if (prev) for (let k = 0; k < 3; k++) { const a = prev[k]!, b = cab[k]!; for (let t = 0; t < 6; t++) { const f0 = t / 6, f1 = (t + 1) / 6, sag = (f: number) => -Math.sin(f * Math.PI) * 0.9; lin.push(a[0] + (b[0] - a[0]) * f0, a[1] + (b[1] - a[1]) * f0 + sag(f0), a[2] + (b[2] - a[2]) * f0, a[0] + (b[0] - a[0]) * f1, a[1] + (b[1] - a[1]) * f1 + sag(f1), a[2] + (b[2] - a[2]) * f1); } }
      prev = cab;
    }
    p.frustumCulled = false; this.grupo.add(p);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x202a2c })); l.frustumCulled = false; this.grupo.add(l);
  }
  private mastil(): void {
    const q = this.via.lado(this.via.largo * 0.78, -46), g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: 0xb9bdb6 });
    const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 42, 6), m); fuste.position.y = 21; g.add(fuste);
    for (const y of [12, 24, 34]) { const b = new THREE.Mesh(new THREE.BoxGeometry(5 - y * 0.08, 0.2, 0.2), m); b.position.y = y; g.add(b); }
    const mat = new THREE.SpriteMaterial({ color: 0xff3b2b, fog: false, transparent: true, depthWrite: false }); this.baliza = new THREE.Sprite(mat); this.baliza.scale.set(3, 3, 1); this.baliza.position.y = 42.5; g.add(this.baliza);
    g.position.set(q.x, 0, q.z); this.grupo.add(g);
  }
  private rioLejano(): void {
    const pts = [[-150, 760], [-168, 620], [-205, 480], [-190, 340], [-140, 240], [-150, 140], [-190, 80]] as const;
    const v = this.rioVia; void pts;
    this.rioTex = tex(64, 128, (g, w, h) => { g.fillStyle = '#35666b'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 90; i++) { g.fillStyle = r() > 0.5 ? 'rgba(210,225,205,.28)' : 'rgba(20,50,56,.35)'; g.fillRect(r() * w, r() * h, 6 + r() * 14, 1.5); } }, true);
    this.grupo.add(this.cintaMesh(v.m, [[0, 62]], -0.04, 30, this.mat(0x4e5b3e, {}, -0.5)));
    this.rio = this.cintaMesh(v.m, [[0, 44]], -0.02, 40, this.matB(0xb8c8c4, -1, { map: this.rioTex })); this.grupo.add(this.rio);
  }
  /** Colinas lejanas: cada huella COMPLETA (radio de la base) queda a ≥ 70 m del borde de la berma y fuera del río; si no cabe se aleja o se descarta. */
  private colinas(): void {
    const n = Math.round(22 * Math.max(0.6, this.cfg.densidad)), h = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), n), r = rng(21), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color();
    let k = 0;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1, rad = 60 + r() * 70, alto = 30 + r() * 46, z = 120 + (i / n) * 640; let x = lado * (130 + rad + r() * 200), ok = false;
      for (let it = 0; it < 80; it++) {
        if (this.via.dist(x, z) >= rad + 70 && this.rioVia.dist(x, z) >= rad + 40) { ok = true; break; }
        x += lado * 20;
      }
      if (!ok) continue;
      this.cerros.push({ x, z, r: rad });
      M.compose(new THREE.Vector3(x, alto / 2 - 2, z), Q, new THREE.Vector3(rad, alto, rad)); h.setMatrixAt(k, M); h.setColorAt(k, C.setHSL(0.38 + r() * 0.05, 0.27, 0.15 + r() * 0.07)); k++;
    }
    h.count = k; h.instanceMatrix.needsUpdate = true; if (h.instanceColor) h.instanceColor.needsUpdate = true; h.frustumCulled = false; this.grupo.add(h);
  }
  private cieloYLuz(): void {
    const sg = new THREE.SphereGeometry(70, 16, 10); sg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(sg.getAttribute('position').count * 3), 3));
    this.domo = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false }));
    this.domo.renderOrder = -100; this.domo.frustumCulled = false; this.cielo.add(this.domo);
    const gt = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,226,170,1)'); r.addColorStop(0.3, 'rgba(255,170,90,.55)'); r.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, fog: false, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); this.glow.scale.set(95, 95, 1); this.glow.position.set(-14, 9, -62); this.glow.renderOrder = -99; this.cielo.add(this.glow);
    this.sol.position.set(-30, 40, -90); this.sol.target.position.set(0, 0, 0);
    if (this.cfg.efectos >= 1) {
      const n = Math.round(90 * this.cfg.densidad), p = new Float32Array(n * 3), r = rng(31); for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 50; p[i * 3 + 1] = 0.4 + r() * 8; p[i * 3 + 2] = (r() - 0.5) * 50; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
      this.particulas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe3a6, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false })); this.particulas.frustumCulled = false; this.grupo.add(this.particulas);
    }
  }
  /** Plaza de estacionamiento: marcas en el suelo, relleno de estado, bolardos con baliza, señal vertical «P» y pórtico luminoso. Dibujo y tolerancias salen de PLAZA. */
  private zonaParking(): void {
    const { x, z, ancho, largo } = PLAZA, aw = ancho / 2, ld = largo / 2, y = 0.012, g = new THREE.Group();
    const pos: number[] = [], nor: number[] = [], idx: number[] = [];
    const quad = (x0: number, z0: number, x1: number, z1: number) => { const b = pos.length / 3; pos.push(x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1); for (let i = 0; i < 4; i++) nor.push(0, 1, 0); idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); };
    const lw = 0.18; quad(-aw, -ld, -aw + lw, ld); quad(aw - lw, -ld, aw, ld); quad(-aw, -ld, aw, -ld + lw);        // lados y fondo
    quad(-aw, ld - 0.9, -aw + 0.9, ld - 0.9 + lw); quad(aw - 0.9, ld - 0.9, aw, ld - 0.9 + lw);                           // esquinas de entrada
    for (let k = -1; k <= 1; k++) quad(k * 0.9 - 0.08, -0.5, k * 0.9 + 0.08, 1.4);                                          // flecha: vástago + puntas
    quad(-0.8, -0.5, 0.8, -0.34); quad(-0.5, -0.9, 0.5, -0.74);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    this.plazaMarca = new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    g.add(new THREE.Mesh(geo, this.plazaMarca));
    this.plazaRelleno = new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const rell = new THREE.Mesh(new THREE.PlaneGeometry(ancho - 0.4, largo - 0.4).rotateX(-Math.PI / 2), this.plazaRelleno); rell.position.y = 0.008; g.add(rell);
    const p = tex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#e5a84b'; c.font = 'bold 100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h / 2); });
    const letra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: p, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); letra.position.set(0, 0.014, 2.3); letra.rotation.y = Math.PI; g.add(letra);
    // bolardos del fondo (lado del portón) con baliza; la entrada de la plaza queda despejada (indicadores luminosos de la plaza)
    const bol = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8).translate(0, 0.45, 0), new THREE.MeshLambertMaterial({ color: 0x4a565a }), 2), M = new THREE.Matrix4();
    const cabeza = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6).translate(0, 0.95, 0), this.plazaBaliza = new THREE.MeshBasicMaterial({ color: 0xe5a84b }), 2);
    [[-aw + 0.35, -ld + 0.4], [aw - 0.35, -ld + 0.4]].forEach(([bx, bz], i) => { M.makeTranslation(bx!, 0, bz!); bol.setMatrixAt(i, M); cabeza.setMatrixAt(i, M); this.circulos.push({ x: x + bx!, z: z + bz!, r: 0.2, t: 'poste' }); });
    bol.frustumCulled = cabeza.frustumCulled = false; g.add(bol, cabeza);
    g.position.set(x, 0, z); this.grupo.add(g);
    // señal vertical «P · ESTACIONAMIENTO» junto a la plaza, visible desde la calzada
    const sx = x + aw + 1.6, sz = z + ld + 0.4, pm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), new THREE.MeshLambertMaterial({ color: 0x8a8d88 })); pm.position.set(sx, 1.3, sz); this.grupo.add(pm);
    const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.95), new THREE.MeshBasicMaterial({ map: this.cartelTex('estac'), side: THREE.DoubleSide })); pn.position.set(sx, 2.75, sz); pn.rotation.y = Math.PI * 0.12; this.grupo.add(pn);
    this.circulos.push({ x: sx, z: sz, r: 0.25, t: 'senal' });
  }
  /** Estado visual de la plaza: 0 libre (ámbar, parpadea), 1 vehículo dentro (verde claro), 2 estacionado (verde fijo). */
  fijarPlaza(e: 0 | 1 | 2): void {
    if (e === this.plazaEstado || !this.plazaMarca) return; this.plazaEstado = e;
    const c = e === 0 ? 0xe5a84b : e === 1 ? 0xb6e36a : 0x4fe08a; this.plazaMarca.color.setHex(c); this.plazaRelleno.color.setHex(c); this.plazaBaliza.color.setHex(c); this.plazaRelleno.opacity = e === 2 ? 0.34 : 0.16; this.plazaMarca.opacity = 0.9;
  }

  /* ---------------- ejecución ---------------- */
  private reja(): void {
    this.rej.clear(); const k = (cx: number, cz: number) => cx * 4096 + cz;
    for (const c of this.circulos) { const kk = k(Math.floor(c.x / 16), Math.floor(c.z / 16)); (this.rej.get(kk) ?? (this.rej.set(kk, []), this.rej.get(kk)!)).push(c); }
  }
  /**
   * Colisiones sólidas del paisaje para el VEHÍCULO (círculos en rejilla espacial + límites del dominio conducible: cierre de vía, fachada, patio,
   * cerca lateral). Los límites coinciden con los elementos dibujados (cercas, reja, fachada).
   */
  choca(x: number, z: number, r: number): boolean {
    if (z > 694) return true;                                            // cierre de vía (tablón rayado)
    if (z - r < DOMINIO_VEH.zMin) return true;                           // fachada del CES-07: el vehículo nunca entra al vestíbulo
    if (z < ACCESO.z) { if (Math.abs(x) + r > DOMINIO_VEH.xMax) return true; }       // patio: reja lateral
    else if (z < DOMINIO_VEH.zFuera) { if (Math.abs(x) + r > LIM_VEH) return true; } // antepatio exterior
    else if (this.via.dist(x, z) + r > LIM_VEH) return true;             // cerca de potrero
    const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
      const l = this.rej.get(i * 4096 + j); if (!l) continue;
      for (const c of l) { const dx = c.x - x, dz = c.z - z, rr = c.r + r; if (dx * dx + dz * dz < rr * rr) return true; }
    }
    return false;
  }
  /** Mantiene a la persona a pie dentro del mismo dominio visible (cerca lateral y patio). */
  limitarAPie(p: { x: number; z: number }): void {
    if (p.z < 59) { p.x = Math.max(-40.6, Math.min(40.6, p.x)); return; }
    const c = this.via.masCercano(p.x, p.z), lim = LIM_VEH - 1;
    if (c.d > lim) { const k = lim / c.d; p.x = c.x + (p.x - c.x) * k; p.z = c.z + (p.z - c.z) * k; }
    if (p.z > 690) p.z = 690;
  }
  /** Transición de crepúsculo (0) a noche (1): cielo, niebla y luz del sol. Coincide con el cielo nocturno del complejo. */
  setAtmosfera(u: number): void {
    u = Math.max(0, Math.min(1, u)); if (Math.abs(u - this.u) < 0.004) return; this.u = u;
    const k = Math.pow(u, 0.8), h = COL.horiz0.clone().lerp(COL.horiz1, k), z = COL.zen0.clone().lerp(COL.zen1, k), c = new THREE.Color();
    const pos = this.domo.geometry.getAttribute('position'), col = this.domo.geometry.getAttribute('color') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const f = Math.pow(Math.max(0, pos.getY(i) / 70), 0.55); c.copy(h).lerp(z, f); col.setXYZ(i, c.r, c.g, c.b); }
    col.needsUpdate = true;
    const f = this.scene.fog as THREE.FogExp2 | null; if (f && 'density' in f) { f.color.copy(COL.niebla0).lerp(COL.niebla1, k); f.density = 0.0036 + 0.0062 * k; }
    this.scene.background = f?.color ?? null;
    this.sol.intensity = 0.95 * (1 - k); (this.glow.material as THREE.SpriteMaterial).opacity = 1 - 0.9 * k;
  }
  actualizar(dt: number, t: number, cam: THREE.Vector3): void {
    this.cielo.position.copy(cam);
    this.rioTex.offset.y -= dt * 0.04; this.baliza.material.opacity = Math.sin(t * 3) > 0.55 ? 1 : 0.08;
    if (this.particulas) { this.particulas.position.set(cam.x, 0, cam.z); this.particulas.rotation.y = t * 0.02; }
    if (this.plazaMarca && this.plazaEstado === 0) { const k = 0.6 + 0.3 * Math.sin(t * 3); this.plazaMarca.opacity = k; this.plazaRelleno.opacity = 0.1 + 0.1 * Math.sin(t * 3); }
    this.tCol -= dt; void this.tCol;
  }
  /** Libera de verdad geometrías, materiales y texturas y restaura el cielo/niebla del complejo. */
  liberar(): void {
    if (this.liberado) return; this.liberado = true;
    this.scene.remove(this.grupo, this.cielo, this.sol, this.sol.target);
    const vistos = new Set<unknown>(); const f = (o: THREE.Object3D) => {
      const m = o as THREE.Mesh; if (!(o as THREE.Sprite).isSprite && m.geometry && !vistos.has(m.geometry)) { vistos.add(m.geometry); m.geometry.dispose(); }
      const mat = (m as { material?: THREE.Material | THREE.Material[] }).material; if (!mat) return;
      for (const q of Array.isArray(mat) ? mat : [mat]) { if (vistos.has(q)) continue; vistos.add(q); (q as THREE.MeshBasicMaterial).map?.dispose(); q.dispose(); }
    };
    this.grupo.traverse(f); this.cielo.traverse(f);
    this.scene.fog = this.nieblaPrevia; this.scene.background = this.fondoPrevio; this.circulos.length = 0;
  }
}

/** Guía luminosa sobre el suelo: chevrones dorados a lo largo de una polilínea (carretera o camino a pie). Un solo dibujo (InstancedMesh). */
export class GuiaVia {
  readonly grupo = new THREE.Group();
  private readonly malla: THREE.InstancedMesh; private readonly aro: THREE.Mesh; private readonly haz: THREE.Mesh;
  private pts: Array<{ x: number; z: number }> = []; private paso = 3.2; private alcance = 40; private activa = true; private oculta = false;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly e = new THREE.Euler(); private readonly p = new THREE.Vector3(); private readonly s = new THREE.Vector3();
  constructor(scene: THREE.Scene, private readonly N = 34) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.lineTo(0.62, -0.3); sh.lineTo(0.62, -0.62); sh.lineTo(0, 0.0); sh.lineTo(-0.62, -0.62); sh.lineTo(-0.62, -0.3); sh.closePath();
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
    this.malla = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), N);
    this.malla.frustumCulled = false; this.malla.renderOrder = 5; this.malla.count = 0;
    this.aro = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    this.haz = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })); this.haz.position.y = 2;
    this.grupo.add(this.malla, this.aro, this.haz); this.grupo.visible = false; scene.add(this.grupo);
  }
  private vis(): void { this.grupo.visible = this.activa && !this.oculta && this.pts.length > 1; }
  fijar(pts: Array<{ x: number; z: number }> | null, paso = 3.2, alcance = 40): void { this.pts = pts ?? []; this.paso = paso; this.alcance = alcance; this.vis(); }
  fijarActiva(v: boolean): void { this.activa = v; this.vis(); }
  /** Oculta la guía durante cinemáticas, menús y pausa sin perder la ruta. */
  ocultar(v: boolean): void { if (v !== this.oculta) { this.oculta = v; this.vis(); } }
  /** Polilínea recta con pocas esquinas (para ir a pie hacia un punto). */
  static recta(a: { x: number; z: number }, b: { x: number; z: number }): Array<{ x: number; z: number }> { const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2)); return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n })); }
  static desdeVia(via: Via, ds: MuestraVia[]): Array<{ x: number; z: number }> { void via; return ds.map((q) => ({ x: q.x, z: q.z })); }
  get final(): { x: number; z: number } | null { return this.pts[this.pts.length - 1] ?? null; }
  actualizar(t: number, px: number, pz: number, reducir: boolean): void {
    if (!this.grupo.visible) return;
    const P = this.pts; let bi = 0, bd = Infinity; for (let i = 0; i < P.length; i++) { const d = (P[i]!.x - px) ** 2 + (P[i]!.z - pz) ** 2; if (d < bd) { bd = d; bi = i; } }
    let n = 0, resto = this.paso * 0.6, rec = 0, i = bi;
    while (i < P.length - 1 && n < this.N && rec < this.alcance) {
      const a = P[i]!, b = P[i + 1]!, l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; let u = 0;
      while (u + resto <= l && n < this.N && rec < this.alcance) {
        u += resto; rec += resto; resto = this.paso; const k = reducir ? 1 : 1 + 0.18 * Math.sin(t * 4 - n * 0.7);
        this.e.set(0, Math.atan2(dx, dz), 0); this.q.setFromEuler(this.e); this.p.set(a.x + dx * u, 0.11, a.z + dz * u); this.s.set(k, 1, k); this.m.compose(this.p, this.q, this.s); this.malla.setMatrixAt(n++, this.m);
      }
      resto -= l - u; i++;
    }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true;
    const f = this.final, lejos = f ? Math.hypot(f.x - px, f.z - pz) : 0; this.aro.visible = this.haz.visible = !!f && lejos > 4;
    if (f) { this.aro.position.set(f.x, 0.12, f.z); this.haz.position.set(f.x, 2, f.z); const k = reducir ? 1 : 1 + 0.1 * Math.sin(t * 3); this.aro.scale.set(k, 1, k); }
  }
  liberar(scene: THREE.Scene): void { scene.remove(this.grupo); this.malla.geometry.dispose(); (this.malla.material as THREE.Material).dispose(); this.aro.geometry.dispose(); (this.aro.material as THREE.Material).dispose(); this.haz.geometry.dispose(); (this.haz.material as THREE.Material).dispose(); this.malla.dispose(); }
}
