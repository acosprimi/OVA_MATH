import * as THREE from 'three';
import { Via, type MuestraVia } from '../vehiculo/Via';

/**
 * Paisaje del prólogo: carretera rural de Córdoba (Colombia) hasta el CES-07. Todo se genera por código y con pocos dibujos:
 * vegetación instanciada (palmas, árboles, arbustos), carretera en cinta, río lejano, señales, postes, mástil con baliza y cielo de crepúsculo.
 * Se construye por etapas (carga progresiva) y `liberar()` devuelve la memoria al entrar al complejo.
 * El complejo en sí (fachada, portón, explanada) es el escenario existente «exterior» de Mundo: aquí no se duplica.
 */
export interface CfgPrologo { densidad: number; efectos: 0 | 1 | 2 }
export interface Circulo { x: number; z: number; r: number }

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
  readonly parking = { x: 9, z: 43, r: 4.4 };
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
    progreso(0.1, 'Trazando la carretera'); await pausa(); this.terreno(); this.carretera();
    progreso(0.35, 'Sembrando la vegetación'); await pausa(); this.vegetacion();
    progreso(0.6, 'Colocando señales y postes'); await pausa(); this.señales(); this.postes(); this.mastil();
    progreso(0.8, 'Levantando el cielo y el río'); await pausa(); this.rioLejano(); this.colinas(); this.cieloYLuz(); this.zonaParking();
    this.scene.add(this.grupo, this.cielo, this.sol, this.sol.target);
    this.setAtmosfera(0); progreso(1, 'Paisaje listo');
  }

  /* ---------------- construcción ---------------- */
  private terreno(): void {
    const t = tex(128, 128, (g, w, h) => { g.fillStyle = '#4b6a3a'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? 'rgba(88,120,60,.5)' : 'rgba(40,62,34,.5)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); } }, true);
    t.repeat.set(220, 150);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(1800, 780), new THREE.MeshLambertMaterial({ map: t, color: 0xb9c7a4 }));
    g.rotation.x = -Math.PI / 2; g.position.set(0, 0, 460); this.grupo.add(g);
  }
  private cinta(pts: Array<{ x: number; z: number; tx: number; tz: number; s: number }>, ancho: number, y: number, mat: THREE.Material, vEsc: number): THREE.Mesh {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    pts.forEach((q, i) => { const nx = q.tz * ancho / 2, nz = -q.tx * ancho / 2; pos.push(q.x + nx, y, q.z + nz, q.x - nx, y, q.z - nz); uv.push(0, q.s / vEsc, 1, q.s / vEsc); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }
  private carretera(): void {
    const asf = tex(64, 256, (g, w, h) => {
      g.fillStyle = '#3a3f40'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,125,120' : '20,24,24'},.35)`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
      g.fillStyle = '#d8d6c8'; g.fillRect(3, 0, 3, h); g.fillRect(w - 6, 0, 3, h); g.fillStyle = '#e1b94e'; g.fillRect(w / 2 - 1.5, 0, 3, h * 0.55);
    }, true);
    const tramo = this.via.m.filter((q) => q.z >= 56.6);
    const arc = this.cinta(tramo, 15, 0.02, new THREE.MeshLambertMaterial({ color: 0x74644a }), 8); this.grupo.add(arc);
    const via = this.cinta(tramo, 8.4, 0.045, new THREE.MeshLambertMaterial({ map: asf, color: 0xd6d6d0 }), 8); this.grupo.add(via);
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
    const colocar = (lat0: number, lat1: number): { x: number; z: number; s: number } => {
      const s = r() * this.via.largo, q = this.via.en(s), lado = r() > 0.5 ? 1 : -1, lat = lado * (lat0 + Math.pow(r(), 1.6) * (lat1 - lat0));
      return { x: q.x + q.tz * lat, z: q.z - q.tx * lat, s };
    };
    const lejos = (x: number, z: number) => z < 66 || (x > -50 && x < 50 && z < 100);
    for (let i = 0; i < nP; i++) {
      let p = colocar(8, 90); for (let k = 0; k < 4 && lejos(p.x, p.z); k++) p = colocar(8, 90);
      const sc = 0.8 + r() * 0.6; E.set((r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12);
      Q.setFromEuler(E); Sv.set(sc, sc, sc); M.compose(Pv.set(p.x, 3.2 * sc, p.z), Q, Sv); tronco.setMatrixAt(i, M);
      M.compose(Pv.set(p.x, 6.4 * sc, p.z), Q, Sv); copa.setMatrixAt(i, M);
      if (this.via.distancia(p.x, p.z) < 18) this.circulos.push({ x: p.x, z: p.z, r: 0.5 });
    }
    for (let i = 0; i < nA; i++) {
      let p = colocar(10, 120); for (let k = 0; k < 4 && lejos(p.x, p.z); k++) p = colocar(10, 120);
      const sc = 0.8 + r() * 0.8; Q.setFromEuler(E.set(0, r() * 6.28, 0)); M.compose(Pv.set(p.x, 2.5 * sc, p.z), Q, Sv.set(sc, sc, sc)); troncoA.setMatrixAt(i, M);
      M.compose(Pv.set(p.x, 6 * sc, p.z), Q, Sv.set(sc * 1.25, sc * 0.85, sc * 1.25)); copaA.setMatrixAt(i, M); copaA.setColorAt(i, C.setHSL(0.27 + r() * 0.07, 0.42, 0.2 + r() * 0.09));
      if (this.via.distancia(p.x, p.z) < 20) this.circulos.push({ x: p.x, z: p.z, r: 0.7 * sc });
    }
    for (let i = 0; i < nB; i++) {
      let p = colocar(6.5, 55); for (let k = 0; k < 4 && lejos(p.x, p.z); k++) p = colocar(6.5, 55);
      const sc = 0.7 + r() * 1.1; Q.setFromEuler(E.set(0, r() * 6.28, 0)); M.compose(Pv.set(p.x, 0.5 * sc, p.z), Q, Sv.set(sc, sc * 0.8, sc)); arb.setMatrixAt(i, M); arb.setColorAt(i, C.setHSL(0.24 + r() * 0.1, 0.4, 0.16 + r() * 0.1));
    }
    for (let i = 0; i < nR; i++) {
      let p = colocar(7, 24); for (let k = 0; k < 4 && lejos(p.x, p.z); k++) p = colocar(7, 24);
      const sc = 0.7 + r() * 1.4; Q.setFromEuler(E.set(r(), r() * 6.28, r())); M.compose(Pv.set(p.x, 0.3 * sc, p.z), Q, Sv.set(sc, sc * 0.7, sc)); roca.setMatrixAt(i, M);
      this.circulos.push({ x: p.x, z: p.z, r: 0.75 * sc });
    }
    for (const m of [tronco, copa, troncoA, copaA, arb, roca]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; this.grupo.add(m); }
  }
  private cartelTex(tipo: string): THREE.CanvasTexture {
    return tex(256, tipo === 'guia' || tipo === 'zona' ? 128 : 256, (g, w, h) => {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (tipo === 'curva') { g.fillStyle = '#e8b53c'; g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-84, -84, 168, 168); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(-76, -76, 152, 152); g.restore(); g.strokeStyle = '#111'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(112, 180); g.quadraticCurveTo(112, 110, 150, 84); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(166, 66); g.lineTo(130, 78); g.lineTo(158, 104); g.fill(); }
      else if (tipo === 'vel') { g.fillStyle = '#f2f2ea'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, 7); g.fill(); g.strokeStyle = '#c0392b'; g.lineWidth = 22; g.stroke(); g.fillStyle = '#111'; g.font = 'bold 112px sans-serif'; g.fillText('40', w / 2, h / 2 + 6); }
      else if (tipo === 'guia') { g.fillStyle = '#0f5a42'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0f0e8'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f0f0e8'; g.font = 'bold 34px sans-serif'; g.fillText('CES-07', w / 2, 36); g.font = '19px sans-serif'; g.fillText('Centro Experimental Sinú', w / 2, 70); g.fillText('→  1 km', w / 2, 102); }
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
      g.position.set(x, 0, z); g.rotation.y = Math.atan2(-q.tx, -q.tz); this.grupo.add(g); this.circulos.push({ x, z, r: 0.25 });
    };
    poner(L * 0.1, -5.6, 'vel', 1.1, 1.1); poner(L * 0.2, -5.6, '14', 0.9, 0.9, 1.4); poner(L * 0.3, -5.8, 'curva', 1.2, 1.2); poner(L * 0.46, 5.8, 'curva', 1.2, 1.2);
    poner(L * 0.6, -5.8, 'curva', 1.2, 1.2); poner(L * 0.72, 6.2, 'guia', 3.2, 1.6, 2.6); poner(L * 0.84, -5.8, 'vel', 1.1, 1.1); poner(L * 0.93, -6.4, 'zona', 2.6, 1.3, 2.2);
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
    m.position.set(q.x, 0, q.z); m.rotation.y = q.yaw + Math.PI / 2; this.grupo.add(m); this.circulos.push({ x: q.x, z: q.z, r: 1.6 });
    const bar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 8), new THREE.MeshLambertMaterial({ color: 0xd9692c }), 4);
    for (let i = 0; i < 4; i++) { const p = this.via.lado(L * 0.935 + i * 2.5, i % 2 ? -5.4 : 5.4); M.makeTranslation(p.x, 0.45, p.z); bar.setMatrixAt(i, M); this.circulos.push({ x: p.x, z: p.z, r: 0.3 }); }
    bar.frustumCulled = false; this.grupo.add(bar);
  }
  private postes(): void {
    const mat = new THREE.MeshLambertMaterial({ color: 0x5b4a38 }), n = Math.floor(this.via.largo / 48), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
    const p = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 8.2, 6), mat, n); const lin: number[] = []; let prev: Array<[number, number, number]> | null = null;
    for (let i = 0; i < n; i++) {
      const s = 30 + i * 48, q = this.via.lado(Math.min(s, this.via.largo - 40), 10.5); M.compose(new THREE.Vector3(q.x, 4.1, q.z), Q, new THREE.Vector3(1, 1, 1)); p.setMatrixAt(i, M);
      if (i < 26) this.circulos.push({ x: q.x, z: q.z, r: 0.2 });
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
    const v = new Via(pts.map(([x, z]) => [x, z] as [number, number]), 6);
    this.rioTex = tex(64, 128, (g, w, h) => { g.fillStyle = '#35666b'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 90; i++) { g.fillStyle = r() > 0.5 ? 'rgba(210,225,205,.28)' : 'rgba(20,50,56,.35)'; g.fillRect(r() * w, r() * h, 6 + r() * 14, 1.5); } }, true);
    const orilla = this.cinta(v.m, 62, 0.03, new THREE.MeshLambertMaterial({ color: 0x4e5b3e }), 30); this.grupo.add(orilla);
    this.rio = this.cinta(v.m, 44, 0.07, new THREE.MeshBasicMaterial({ map: this.rioTex, color: 0xb8c8c4 }), 40); this.grupo.add(this.rio);
  }
  private colinas(): void {
    const n = Math.round(22 * Math.max(0.6, this.cfg.densidad)), h = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({ color: 0x2e4a3c, flatShading: true }), n), r = rng(21), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const lado = i % 2 ? 1 : -1, x = lado * (260 + r() * 260) + (lado < 0 ? -80 : 0), z = 120 + (i / n) * 640, rad = 60 + r() * 70, alto = 30 + r() * 46; M.compose(new THREE.Vector3(x, alto / 2 - 2, z), Q, new THREE.Vector3(rad, alto, rad)); h.setMatrixAt(i, M); }
    h.frustumCulled = false; this.grupo.add(h);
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
  private zonaParking(): void {
    const { x, z } = this.parking, m = new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.85, depthWrite: false }), g = new THREE.Group();
    const caja = (w: number, d: number, px: number, pz: number) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); b.position.set(px, 0.07, pz); g.add(b); };
    caja(3.6, 0.14, 0, 3.2); caja(3.6, 0.14, 0, -3.2); caja(0.14, 6.5, -1.8, 0); caja(0.14, 6.5, 1.8, 0);
    const rell = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe5a84b, transparent: true, opacity: 0.16, depthWrite: false })); rell.position.y = 0.065; g.add(rell);
    const p = tex(128, 128, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#e5a84b'; c.font = 'bold 100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h / 2); });
    const letra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: p, transparent: true, depthWrite: false })); letra.position.set(0, 0.08, -0.4); g.add(letra);
    g.position.set(x, 0, z); this.grupo.add(g);
  }

  /* ---------------- ejecución ---------------- */
  /** Colisiones sólidas del paisaje (círculos + muros invisibles que mantienen el trayecto breve). */
  choca(x: number, z: number, r: number): boolean {
    if (z > 694) return true;
    for (const c of this.circulos) { const dx = c.x - x, dz = c.z - z, rr = c.r + r; if (dx * dx + dz * dz < rr * rr) return true; }
    return z > 58 && this.via.distancia(x, z) > 48;
  }
  /** Mantiene a la persona a pie cerca de la carretera. */
  limitarAPie(p: { x: number; z: number }): void {
    if (p.z < 58) return; const c = this.via.masCercano(p.x, p.z);
    if (Math.abs(c.lat) > 44) { const k = 44 / Math.abs(c.lat); p.x = c.x + (p.x - c.x) * k; p.z = c.z + (p.z - c.z) * k; }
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
