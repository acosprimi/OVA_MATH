import * as THREE from 'three';
import type { Estado } from '../core/Estado';
import type { AudioFx } from '../engine/AudioFx';
import type { Plano } from './Plano';
import { Bus, type EventoVivo } from '../core/Bus';
import { DATASET_DISENO } from '../coaster/Dataset';

/**
 * Escenarios vivos: mecanismos 3D que REPRESENTAN el estado compartido (Estado + Bus). No calculan matemática:
 * leen los mismos datos (DATASET_DISENO, progreso, niveles de los depósitos) que usan la interfaz y las gráficas.
 * Reglas de rendimiento: geometrías y materiales compartidos; animación con dt (no depende de los FPS); solo se
 * actualizan las habitaciones visibles y cercanas; en calidad Baja se ralentizan las animaciones decorativas, pero las
 * respuestas necesarias para aprender (punto colocado, nivel del depósito, progreso) se mantienen siempre.
 */
const YT = -4;
const M = {
  metal: new THREE.MeshLambertMaterial({ color: 0x8c9aa0 }), oscuro: new THREE.MeshLambertMaterial({ color: 0x1d2a30 }), cobre: new THREE.MeshLambertMaterial({ color: 0xb87333 }),
  ambar: new THREE.MeshBasicMaterial({ color: 0xe5a84b }), turq: new THREE.MeshBasicMaterial({ color: 0x2ab7bd }), verde: new THREE.MeshBasicMaterial({ color: 0x37c28a }), rojo: new THREE.MeshBasicMaterial({ color: 0xd04a3c }), apag: new THREE.MeshBasicMaterial({ color: 0x24363c }),
  holo: new THREE.MeshBasicMaterial({ color: 0x2ab7bd, transparent: true, opacity: 0.35, depthWrite: false }), cristal: new THREE.MeshBasicMaterial({ color: 0x9fe6ea, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }),
};
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry): THREE.BufferGeometry => { let g = G.get(k); if (!g) { g = f(); G.set(k, g); } return g; };
const box = (w: number, h: number, d: number, m: THREE.Material): THREE.Mesh => new THREE.Mesh(geo(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d)), m);
const cyl = (r: number, h: number, m: THREE.Material, seg = 10): THREE.Mesh => new THREE.Mesh(geo(`c${r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r, h, seg)), m);
const esf = (r: number, m: THREE.Material): THREE.Mesh => new THREE.Mesh(geo(`s${r}`, () => new THREE.SphereGeometry(r, 12, 8)), m);
const damp = (a: number, b: number, k: number, dt: number): number => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

interface Pieza { zona: string; deco: boolean; f: (dt: number, t: number, k: number) => void }
export interface OpcionesMaq { deco: number; efectos: 0 | 1 | 2 }

export class Maquinaria {
  readonly grupo = new THREE.Group();
  private zonas = new Map<string, THREE.Group>();
  private piezas: Pieza[] = [];
  private off: Array<() => void> = [];
  private tLect = 0; private acc = 0;
  // estado leído / eventos
  private reg: boolean[] = new Array(7).fill(false); private caps = 0; private mtProg = 0; private docs = new Set<string>(); private acts = new Set<string>();
  private niveles = [0.4, 0.4, 0.4, 0.4, 0.4]; private nivelesDest = [0.4, 0.4, 0.4, 0.4, 0.4];
  private puntos: Array<{ x: number; y: number } | null> = new Array(7).fill(null); private puntoOk: Array<boolean | null> = new Array(7).fill(null); private brazoObj = { x: 0, y: 1.6, activo: false };
  private carrito = { s: 0, v: 0, prep: 0, enRuta: false }; private flash = { escaner: 0, hangar: 0 };
  private hiddenPulse = 0;

  constructor(scene: THREE.Scene, private plano: Plano, private estado: Estado, private audio: AudioFx) {
    void this.plano;
    scene.add(this.grupo);
    this.archivo(); this.laboratorio(); this.camara(); this.mantenimiento(); this.hangar(); this.nucleo();
    this.off.push(Bus.on((e) => this.evento(e)));
    this.leer();
  }

  private zona(id: string): THREE.Group { let g = this.zonas.get(id); if (!g) { g = new THREE.Group(); g.name = 'maq_' + id; g.visible = false; this.zonas.set(id, g); this.grupo.add(g); } return g; }
  private pieza(zona: string, deco: boolean, f: Pieza['f']): void { this.piezas.push({ zona, deco, f }); }

  /* ------------------------------------------------------------------ eventos y lectura de estado */
  private evento(e: EventoVivo): void {
    switch (e.t) {
      case 'punto': { const d = clamp(Math.round(e.dia), 0, 6); this.puntos[d] = { x: -2.4 + d * 0.8, y: 0.7 + ((clamp(e.nivel, 2, 4) - 2) / 2) * 1.7 }; this.puntoOk[d] = null; this.brazoObj = { x: this.puntos[d]!.x, y: this.puntos[d]!.y, activo: true }; this.audio.maq(180, 120, 0.3, 0.12); break; }
      case 'tanques': this.nivelesDest = e.v.map((x) => clamp(x, 0.02, 1)); this.audio.maq(110, 80, 0.4, 0.1); break;
      case 'paso': {
        if (e.act === 'lab_mesa' && e.paso === 'puntos') { for (let i = 0; i < 7; i++) if (this.puntos[i]) this.puntoOk[i] = e.ok; }
        this.flash.escaner = 1; if (e.ok) this.audio.maq(240, 360, 0.25, 0.1); this.leer(); break;
      }
      case 'mt': this.mtProg = Math.max(this.mtProg, Math.min(0.92, e.n / 6)); this.audio.maq(130, 95, 0.35, 0.1); break;
      case 'registro': this.flash.escaner = 1; this.leer(); break;
      case 'carrito': if (e.fase === 'prep') this.carrito.prep = 1; if (e.fase === 'inicio') this.carrito.enRuta = true; if (e.fase === 'fin') this.carrito.enRuta = false; this.audio.maq(90, 150, 0.6, 0.14); break;
      case 'capitulo': this.leer(); this.flash.hangar = 1; break;
    }
  }
  /** Lee el progreso compartido (barato; cada 0,25 s o tras un evento). */
  private leer(): void {
    const p = this.estado.p; this.reg = p.registros.slice(); this.docs = new Set(p.docs);
    this.caps = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'].filter((k) => p.flags[k]).length;
    let ok = 0, tot = 0; for (const id of ['mt_clas', 'mt_mod', 'mt_may']) { const a = p.act[id]; for (const s of Object.values(a?.pasos ?? {})) { tot++; if (s.ok) ok++; } if (a?.completa) ok += 2; }
    this.mtProg = p.flags.ch4 ? 1 : clamp(ok / Math.max(7, tot + 2), 0, 0.95);
    this.acts = new Set(Object.entries(p.act).filter(([, a]) => a.completa).map(([k]) => k));
    const ev = p.act.lab_mesa?.evidencias?.puntos as (number | null)[] | undefined;
    if (Array.isArray(ev) && ev.length === 7) ev.forEach((v, i) => { if (typeof v === 'number' && !this.puntos[i]) { this.puntos[i] = { x: -2.4 + i * 0.8, y: 0.7 + ((clamp(v, 2, 4) - 2) / 2) * 1.7 }; this.puntoOk[i] = true; } });
    if (this.acts.has('lab_mesa')) this.puntoOk = this.puntoOk.map((v, i) => (this.puntos[i] ? true : v));
  }
  /** Llamado por Juego durante el recorrido del carrito (posición normalizada 0–6 y velocidad). */
  carritoEstado(s: number, v: number): void { this.carrito.s = s; this.carrito.v = v; }

  /* ------------------------------------------------------------------ ARCHIVO */
  private archivo(): void {
    const g = this.zona('archivo');
    // 7 indicadores de registros recuperados (sobre la pared de terminales)
    const luces: THREE.Mesh[] = [];
    const marco = box(13.4, 0.5, 0.12, M.oscuro); marco.position.set(0, YT + 3.3, -29.75); g.add(marco);
    for (let i = 0; i < 7; i++) { const l = box(1.2, 0.26, 0.06, M.apag); l.position.set(-6 + i * 2, YT + 3.3, -29.68); g.add(l); luces.push(l); }
    // pilones de estado ante cada terminal (pendiente / activa / completa)
    const pil: THREE.Mesh[] = [];
    [['ar_org', -4], ['ar_cmp', 0], ['ar_est', 4]].forEach(([id, x]) => { const c = cyl(0.07, 1.1, M.metal, 8); c.position.set(x as number, YT + 0.55, -26.7); const l = esf(0.12, M.ambar); l.position.set(x as number, YT + 1.2, -26.7); g.add(c, l); pil.push(l); (l.userData as { id: string }).id = id as string; });
    // escáner de documentos: mesa baja con barra luminosa que barre
    const mesa = box(3.2, 0.9, 0.9, M.oscuro); mesa.position.set(0, YT + 0.45, -25.2); const vidrio = box(3.0, 0.04, 0.7, M.cristal); vidrio.position.set(0, YT + 0.92, -25.2);
    const barra = box(0.05, 0.05, 0.8, M.turq); barra.position.set(-1.4, YT + 0.97, -25.2); const arco = box(0.1, 0.5, 0.9, M.metal); arco.position.set(-1.4, YT + 1.15, -25.2); g.add(mesa, vidrio, barra, arco);
    // archivadores con cajones que se abren al leer sus documentos
    const cajones: Array<{ m: THREE.Mesh; base: number; dir: number; doc: string; k: number }> = [];
    const armar = (x: number, z: number, dir: number, doc: string) => { for (let k = 0; k < 4; k++) { const c = box(0.5, 0.36, 0.9, M.metal); const asa = box(0.1, 0.05, 0.3, M.ambar); c.add(asa); asa.position.set(dir * 0.28, 0, 0); c.position.set(x, YT + 0.4 + k * 0.42, z); g.add(c); cajones.push({ m: c, base: x, dir, doc, k }); } };
    armar(-8.65, -27, 1, 'ar_doc1'); armar(6.4, -21, -1, 'ar_doc2');
    this.pieza('archivo', false, (dt, t) => {
      luces.forEach((l, i) => { const on = this.reg[i]; l.material = on ? (Math.sin(t * 5 + i) > 0.96 ? M.verde : M.verde) : M.apag; });
      pil.forEach((l) => { const id = (l.userData as { id: string }).id; l.material = this.acts.has(id) ? M.verde : this.estado.p.act[id] ? M.turq : M.ambar; l.scale.setScalar(1 + (this.acts.has(id) ? 0 : 0.18 * Math.sin(t * 4))); });
      this.flash.escaner = Math.max(0, this.flash.escaner - dt * 0.8);
      const v = 0.6 + this.flash.escaner * 2.2; barra.position.x = -1.4 + (0.5 + 0.5 * Math.sin(t * v)) * 2.8; arco.position.x = barra.position.x;
      cajones.forEach((c) => { const abierto = this.docs.has(c.doc) ? 1 : 0; const tgt = c.base + c.dir * abierto * (c.k % 2 ? 0.5 : 0.28); c.m.position.x = damp(c.m.position.x, tgt, 5, dt); });
    });
  }

  /* ------------------------------------------------------------------ LABORATORIO */
  private laboratorio(): void {
    const g = this.zona('laboratorio'), zb = -18.7;
    // tablero 3D de coordenadas (ejes = día/nivel) con marco y retícula
    const marco = box(6.0, 2.2, 0.08, M.oscuro); marco.position.set(0, 1.6, zb - 0.06); const vid = box(5.8, 2.0, 0.02, M.cristal); vid.position.set(0, 1.6, zb);
    const lin: number[] = []; for (let i = 0; i <= 7; i++) { const x = -2.8 + i * 0.8; lin.push(x, 0.6, zb + 0.03, x, 2.6, zb + 0.03); } for (let j = 0; j <= 4; j++) { const y = 0.7 + j * 0.425; lin.push(-2.8, y, zb + 0.03, 2.8, y, zb + 0.03); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3)); const rejilla = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x2ab7bd, transparent: true, opacity: 0.55 }));
    g.add(marco, vid, rejilla);
    const esferas: THREE.Mesh[] = []; for (let i = 0; i < 7; i++) { const e = esf(0.11, M.ambar); e.visible = false; g.add(e); esferas.push(e); }
    // pórtico con brazo robótico de dos eslabones (cinemática inversa plana)
    const riel = box(6.4, 0.14, 0.2, M.metal); riel.position.set(0, 3.35, zb + 0.6); g.add(riel);
    for (const x of [-3.1, 3.1]) { const p = box(0.14, 3.35, 0.14, M.oscuro); p.position.set(x, 1.68, zb + 0.6); g.add(p); }
    const carro = new THREE.Group(); carro.position.set(0, 3.35, zb + 0.6); g.add(carro);
    carro.add(box(0.5, 0.25, 0.4, M.metal));
    const hombro = new THREE.Group(); hombro.position.set(0, -0.12, 0); carro.add(hombro);
    const L1 = 1.35, L2 = 1.35; const e1 = box(0.12, L1, 0.12, M.ambar); e1.position.y = -L1 / 2; hombro.add(e1);
    const codo = new THREE.Group(); codo.position.y = -L1; hombro.add(codo); codo.add(esf(0.1, M.oscuro)); const e2 = box(0.1, L2, 0.1, M.metal); e2.position.y = -L2 / 2; codo.add(e2);
    const punta = esf(0.07, M.turq); punta.position.y = -L2; codo.add(punta);
    let cx = 0, hy = 1.6; // x del carro y altura objetivo suavizada
    const tablaZ = 0.55; // distancia del riel (z) al plano del tablero
    // instrumentos: escáner móvil sobre carril y compás de medición giratorio
    const rielE = box(0.06, 0.06, 5.6, M.oscuro); rielE.position.set(-3.3, 0.9, -19); const esc = box(0.25, 0.2, 0.3, M.verde); esc.position.set(-3.3, 1.02, -19); g.add(rielE, esc);
    const comp = new THREE.Group(); comp.position.set(3.2, 1.0, -16.6); const c1 = box(0.05, 0.7, 0.05, M.metal), c2 = box(0.05, 0.7, 0.05, M.metal); c1.position.y = c2.position.y = 0.35; comp.add(c1, c2); g.add(comp);
    this.pieza('laboratorio', false, (dt, t) => {
      const b = this.brazoObj, ocioso = !b.activo;
      const tx = ocioso ? Math.sin(t * 0.5) * 2.4 : b.x, ty = ocioso ? 2.1 + Math.sin(t * 0.8) * 0.2 : b.y;
      cx = damp(cx, tx, 3, dt); carro.position.x = cx; hy = damp(hy, ty, 3, dt);
      // IK plana (z–y): el brazo cuelga del carro y alcanza el punto del tablero
      const Tz = -tablaZ, Ty = hy - (3.35 - 0.12), d = clamp(Math.hypot(Tz, Ty), 0.25, L1 + L2 - 0.01), tt = Math.atan2(-Tz, -Ty);
      const alfa = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), gam = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
      hombro.rotation.x = tt - alfa; codo.rotation.x = Math.PI - gam;
      punta.material = ocioso ? M.turq : M.ambar;
      esferas.forEach((e, i) => { const p = this.puntos[i]; e.visible = !!p; if (p) { e.position.set(p.x, p.y, zb + 0.07); e.material = this.puntoOk[i] === true ? M.verde : this.puntoOk[i] === false ? M.rojo : M.ambar; } });
      esc.position.z = -19 + Math.sin(t * 0.7) * 2.6; comp.rotation.y += dt * 0.6; c1.rotation.z = 0.3 + 0.25 * Math.sin(t); c2.rotation.z = -c1.rotation.z;
      if (b.activo && Math.abs(cx - b.x) < 0.02 && Math.abs(hy - b.y) < 0.03) b.activo = false;
    });
  }

  /* ------------------------------------------------------------------ CÁMARA HIDRÁULICA */
  private camara(): void {
    const g = this.zona('camara');
    const pos: Array<[number, number]> = [[-6, -10.5], [-6, -6.5], [-6, -2.5], [8, -10.5], [8, -7.5]];
    const barras: THREE.Mesh[] = [], ruedas: THREE.Mesh[] = [], leds: THREE.Mesh[][] = [];
    pos.forEach(([x, z], i) => {
      const cara = x < 0 ? 1.25 : -1.25; // lado hacia el centro de la sala
      // indicador digital: caja oscura con barra luminosa proporcional al nivel
      const cj = box(0.18, 1.9, 0.28, M.oscuro); cj.position.set(x + cara, YT + 1.5, z); const br = box(0.1, 1, 0.2, M.turq); br.position.set(x + cara + (cara > 0 ? 0.04 : -0.04), YT + 0.6, z); g.add(cj, br); barras.push(br);
      const ll: THREE.Mesh[] = []; for (let k = 0; k < 3; k++) { const l = esf(0.05, M.apag); l.position.set(x + cara + (cara > 0 ? 0.12 : -0.12), YT + 2.2 + k * 0.0, z - 0.08 + k * 0.08); g.add(l); ll.push(l); } leds.push(ll);
      // válvula manipulable: volante que gira según el nivel
      const rueda = new THREE.Mesh(geo('toro', () => new THREE.TorusGeometry(0.22, 0.035, 6, 14)), M.rojo); rueda.position.set(x + (x < 0 ? 1.1 : -1.1), YT + 0.5, z + 0.7); rueda.rotation.y = Math.PI / 2; ruedas.push(rueda); g.add(rueda);
      const eje = cyl(0.04, 0.5, M.metal, 6); eje.rotation.z = Math.PI / 2; eje.position.set(x + (x < 0 ? 0.95 : -0.95), YT + 0.5, z + 0.7); g.add(eje);
    });
    // colectores (conductos a lo largo de las dos filas de depósitos)
    const col1 = cyl(0.12, 8.6, M.cobre, 8); col1.rotation.x = Math.PI / 2; col1.position.set(-4.4, YT + 0.3, -6.5); const col2 = cyl(0.12, 3.4, M.cobre, 8); col2.rotation.x = Math.PI / 2; col2.position.set(6.4, YT + 0.3, -9); g.add(col1, col2);
    // gráfica 3D sincronizada con los niveles (barras + polilínea)
    const base = new THREE.Group(); base.position.set(1.0, YT + 1.1, -4.8); g.add(base);
    const panel = box(3.0, 1.9, 0.05, M.holo); panel.position.set(0, 0.9, -0.1); base.add(panel);
    const hb: THREE.Mesh[] = []; for (let i = 0; i < 5; i++) { const b = box(0.32, 1, 0.12, M.turq); b.position.set(-1.1 + i * 0.55, 0, 0); base.add(b); hb.push(b); }
    const lp = new Float32Array(15), lgm = new THREE.BufferGeometry(); lgm.setAttribute('position', new THREE.BufferAttribute(lp, 3)); const linea = new THREE.Line(lgm, new THREE.LineBasicMaterial({ color: 0xe5a84b })); linea.position.z = 0.1; base.add(linea);
    const chorro = cyl(0.04, 1, M.turq, 6); chorro.visible = false; g.add(chorro);
    let ultCambio = 0;
    this.pieza('camara', false, (dt, t) => {
      for (let i = 0; i < 5; i++) {
        const prev = this.niveles[i]!; this.niveles[i] = damp(prev, this.nivelesDest[i]!, 3.2, dt); const n = this.niveles[i]!;
        const hh = Math.max(0.05, n * 1.9); barras[i]!.scale.y = hh; barras[i]!.position.y = YT + 0.55 + hh / 2;
        ruedas[i]!.rotation.x = n * Math.PI * 4; leds[i]!.forEach((l, k) => { l.material = n > 0.2 + k * 0.3 ? M.verde : M.apag; });
        hb[i]!.scale.y = Math.max(0.05, n * 1.7); hb[i]!.position.y = hb[i]!.scale.y / 2 + 0.05; lp[i * 3] = -1.1 + i * 0.55; lp[i * 3 + 1] = hb[i]!.scale.y + 0.05; lp[i * 3 + 2] = 0;
        if (Math.abs(this.nivelesDest[i]! - n) > 0.03) ultCambio = t;
      }
      lgm.attributes.position!.needsUpdate = true;
      // chorro «económico»: un cilindro que parpadea mientras cambia algún nivel
      chorro.visible = t - ultCambio < 0.4; if (chorro.visible) { chorro.scale.set(1, 2.4, 1); chorro.position.set(-6, YT + 2.4, -6.5 + Math.sin(t * 9) * 0.02); (chorro.material as THREE.Material).opacity = 1; }
    });
  }

  /* ------------------------------------------------------------------ MANTENIMIENTO */
  private mantenimiento(): void {
    const g = this.zona('mantenimiento'), zp = -8.55;
    // panel eléctrico: interruptores, luces, aguja
    const cuadro = box(6.2, 2.6, 0.1, M.oscuro); cuadro.position.set(22, YT + 1.9, zp); g.add(cuadro);
    const inter: THREE.Group[] = [], lamp: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) { const base = box(0.22, 0.4, 0.08, M.metal), pal = box(0.07, 0.34, 0.07, M.rojo), gr = new THREE.Group(); pal.position.y = 0.17; gr.add(base, pal); gr.position.set(20.3 + i * 0.7, YT + 1.25, zp + 0.08); g.add(gr); inter.push(gr); pal.userData.pal = true; const l = esf(0.09, M.apag); l.position.set(20.3 + i * 0.7, YT + 1.75, zp + 0.08); g.add(l); lamp.push(l); }
    const dial = cyl(0.55, 0.06, M.cristal, 20); dial.rotation.x = Math.PI / 2; dial.position.set(22, YT + 2.7, zp + 0.08); const aguja = box(0.04, 0.45, 0.03, M.rojo); aguja.geometry.translate(0, 0.22, 0); aguja.position.set(22, YT + 2.7, zp + 0.14); g.add(dial, aguja);
    // pistones
    const pist: Array<{ vast: THREE.Mesh; base: number }> = [];
    for (const x of [15.5, 28.5]) { const cuerpo = cyl(0.28, 1.6, M.metal, 12); cuerpo.position.set(x, YT + 0.8, -7.6); const vast = cyl(0.1, 1.4, M.cobre, 8); vast.position.set(x, YT + 1.7, -7.6); const cab = box(0.7, 0.15, 0.5, M.oscuro); vast.add(cab); cab.position.y = 0.72; g.add(cuerpo, vast); pist.push({ vast, base: YT + 1.7 }); }
    // engranajes que se acoplan
    const eng: THREE.Mesh[] = []; [[25.6, 1.0, 1], [26.45, 1.55, -1], [27.3, 1.0, 1]].forEach(([x, y]) => { const e = new THREE.Mesh(geo('eng', () => new THREE.CylinderGeometry(0.4, 0.4, 0.1, 10)), M.cobre); e.rotation.x = Math.PI / 2; e.position.set(x as number, YT + 1.2 + (y as number), -8.4); g.add(e); eng.push(e); });
    this.pieza('mantenimiento', false, (dt, t, k) => {
      const p = this.mtProg, n = Math.round(p * 6);
      inter.forEach((gr, i) => { const on = i < n; gr.children[1]!.rotation.z = damp(gr.children[1]!.rotation.z, on ? -0.5 : 0.5, 8, dt); lamp[i]!.material = on ? M.verde : (i === n ? M.ambar : M.apag); });
      aguja.rotation.z = damp(aguja.rotation.z, 1.2 - p * 2.4 + Math.sin(t * 6) * 0.03 * p, 4, dt);
      pist.forEach((q, i) => { q.vast.position.y = q.base + (0.3 + 0.3 * Math.sin(t * (1 + p * 3) + i * 2)) * (0.15 + p * 0.85) * (k > 0 ? 1 : 0.5); });
      eng.forEach((e, i) => { e.rotation.y += dt * (0.2 + p * 2.4) * (i === 1 ? -1 : 1) * Math.max(0.35, k); });
    });
  }

  /* ------------------------------------------------------------------ HANGAR */
  private hangar(): void {
    const g = this.zona('hangar');
    // 7 sensores de altura (poste + aro) a escala del nivel de cada registro
    const aros: THREE.Mesh[] = [], pos: THREE.Mesh[] = [];
    DATASET_DISENO.registros.forEach((r, i) => {
      const x = 22 + i * 2.1, h = 0.6 + (r.nivel - 2) * 0.9; const p = cyl(0.05, 2.6, M.oscuro, 6); p.position.set(x, 1.3, 7.7); const aro = new THREE.Mesh(geo('aro', () => new THREE.TorusGeometry(0.2, 0.03, 6, 14)), M.apag); aro.position.set(x, h, 7.7); const tope = esf(0.07, M.apag); tope.position.set(x, 2.65, 7.7); g.add(p, aro, tope); aros.push(aro); pos.push(tope);
    });
    // sistema de inspección del riel: brazo de mantenimiento sobre plataforma
    const plat = box(2.2, 0.15, 1.6, M.metal); plat.position.set(36.2, 3.4, -3.4); const brazo = new THREE.Group(); brazo.position.set(36.2, 3.5, -3.4); const mastil = box(0.14, 1.8, 0.14, M.oscuro); mastil.position.y = 0.9; const flecha = box(0.1, 0.1, 1.5, M.ambar); flecha.position.set(0, 1.7, 0.7); const sonda = esf(0.09, M.turq); sonda.position.set(0, 1.7, 1.45); brazo.add(mastil, flecha, sonda); g.add(plat, brazo);
    // pinzas de sujeción del carrito (se abren al prepararlo) + consola con indicador de velocidad/posición
    const pinzaL = box(0.12, 0.4, 0.6, M.metal), pinzaR = box(0.12, 0.4, 0.6, M.metal); pinzaL.position.set(40.4 - 0.55, 3.55, 0.2); pinzaR.position.set(40.4 + 0.55, 3.55, 0.2); g.add(pinzaL, pinzaR);
    const consola = box(1.4, 0.06, 0.7, M.oscuro); consola.position.set(38.2, 4.35, 2.55); consola.rotation.x = -0.4; const barraPos = box(1, 0.08, 0.04, M.apag), barraVel = box(1, 0.08, 0.04, M.apag); barraPos.position.set(38.2, 4.42, 2.35); barraVel.position.set(38.2, 4.3, 2.35); g.add(consola, barraPos, barraVel);
    const pul: THREE.Mesh[] = []; for (let i = 0; i < 4; i++) { const a = esf(0.06, M.apag); a.position.set(37.65 + i * 0.37, 4.2, 2.62); g.add(a); pul.push(a); }
    // plataformas de trabajo que suben y bajan lentamente
    const lifts: THREE.Mesh[] = []; for (const [x, z] of [[19.5, 6.8], [19.5, -6.8]] as const) { const l = box(1.8, 0.14, 1.4, M.metal); l.position.set(x, 0.3, z); g.add(l); lifts.push(l); }
    this.pieza('hangar', false, (dt, t, k) => {
      this.flash.hangar = Math.max(0, this.flash.hangar - dt * 0.4); this.carrito.prep = Math.max(0, this.carrito.prep - dt * 0.18);
      const prep = this.carrito.prep, listo = this.estado.flag('ch4');
      aros.forEach((a, i) => { const on = listo && (this.reg[i] || this.flash.hangar > 0 || prep > 0); const ping = prep > 0 && Math.abs(((1 - prep) * 9) - i) < 1.2; a.material = ping ? M.ambar : on ? M.verde : M.apag; pos[i]!.material = on ? M.turq : M.apag; });
      brazo.rotation.y = Math.sin(t * 0.5 * Math.max(0.35, k)) * 0.5 + (prep > 0 ? 0.6 : 0); sonda.material = prep > 0 ? M.ambar : M.turq;
      const abre = prep > 0 || this.carrito.enRuta ? 0.4 : 0; pinzaL.position.x = damp(pinzaL.position.x, 40.4 - 0.55 - abre, 4, dt); pinzaR.position.x = damp(pinzaR.position.x, 40.4 + 0.55 + abre, 4, dt);
      const fr = clamp(this.carrito.s / 6, 0, 1); barraPos.scale.x = Math.max(0.03, fr); barraPos.position.x = 37.7 + fr * 0.5; barraPos.material = this.carrito.enRuta ? M.turq : M.apag;
      const fv = clamp(this.carrito.v / 12, 0, 1); barraVel.scale.x = Math.max(0.03, fv); barraVel.position.x = 37.7 + fv * 0.5; barraVel.material = this.carrito.v > 0.2 ? M.ambar : M.apag;
      pul.forEach((a, i) => { a.material = listo && Math.sin(t * 3 + i * 1.3) > -0.2 ? (i % 2 ? M.verde : M.turq) : M.apag; });
      lifts.forEach((l, i) => { l.position.y = 0.3 + (0.5 + 0.5 * Math.sin(t * 0.4 * Math.max(0.35, k) + i * 3)) * 0.8; });
    });
  }

  /* ------------------------------------------------------------------ NÚCLEO */
  private nucleo(): void {
    const g = this.zona('nucleo'), cx = 0, cy = 4.5 + 2.0, cz = -17.9;
    // holograma de los siete registros (altura = nivel), solo se iluminan los recuperados
    const holo = new THREE.Group(); holo.position.set(cx, cy, cz); g.add(holo);
    const bases = cyl(1.8, 0.06, M.holo, 28); bases.position.y = -1.4; holo.add(bases);
    const esfs: THREE.Mesh[] = [], lp = new Float32Array(21), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    DATASET_DISENO.registros.forEach((r, i) => { const x = -1.5 + i * 0.5, y = -0.9 + (r.nivel - 2) * 0.75; lp[i * 3] = x; lp[i * 3 + 1] = y; lp[i * 3 + 2] = 0; const s = esf(0.11, M.apag); s.position.set(x, y, 0); holo.add(s); esfs.push(s); const hilo = cyl(0.012, y + 1.4, M.holo, 4); hilo.position.set(x, (y - 1.4) / 2, 0); holo.add(hilo); });
    const linea = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xe5a84b })); holo.add(linea);
    const anillos: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(geo('anillo' + i, () => new THREE.TorusGeometry(2.1 + i * 0.25, 0.015, 6, 48)), M.turq); a.rotation.x = Math.PI / 2 + i * 0.35; holo.add(a); anillos.push(a); }
    // pilares de energía junto a las consolas
    const pil: THREE.Mesh[] = []; for (const x of [-6.2, 6.2]) { const p = cyl(0.18, 2.6, M.oscuro, 10); p.position.set(x, 4.5 + 1.3, -23); const n = cyl(0.1, 2.2, M.apag, 8); n.position.set(x, 4.5 + 1.3, -23); g.add(p, n); pil.push(n); }
    // pantalla de estado actualizada (canvas, solo se redibuja al cambiar el progreso)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const pant = new THREE.Mesh(geo('pantN', () => new THREE.PlaneGeometry(3.6, 1.8)), new THREE.MeshBasicMaterial({ map: tex })); pant.position.set(-7.65, 4.5 + 2.6, -19.5); pant.rotation.y = Math.PI / 2; g.add(pant);
    let sig = '';
    const dibujar = () => {
      const s = `${this.reg.join('')}|${this.caps}|${this.mtProg.toFixed(2)}`; if (s === sig) return; sig = s;
      const c = cv.getContext('2d')!; c.fillStyle = '#071b20'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#2ab7bd'; c.lineWidth = 4; c.strokeRect(6, 6, 500, 244);
      c.fillStyle = '#E5A84B'; c.font = '700 26px monospace'; c.fillText('NC-07 · ESTADO DEL SISTEMA', 24, 46); c.fillStyle = '#F0F0E8'; c.font = '24px monospace';
      c.fillText(`REGISTROS ...... ${this.reg.filter(Boolean).length}/7`, 24, 96); c.fillText(`CAPÍTULOS ...... ${this.caps}/6`, 24, 132); c.fillText(`ENERGÍA ........ ${Math.round((0.35 + this.caps * 0.11) * 100)}%`, 24, 168);
      this.reg.forEach((r, i) => { c.fillStyle = r ? '#37c28a' : '#24363c'; c.fillRect(24 + i * 66, 196, 56, 30); }); tex.needsUpdate = true;
    };
    this.pieza('nucleo', false, (dt, t, k) => {
      dibujar(); const en = 0.25 + this.caps * 0.125;
      holo.rotation.y += dt * (0.25 + en * 0.5) * Math.max(0.35, k);
      esfs.forEach((s, i) => { s.material = this.reg[i] ? M.ambar : M.apag; s.scale.setScalar(this.reg[i] ? 1 + 0.15 * Math.sin(t * 3 + i) : 0.7); });
      linea.visible = this.reg.every(Boolean) || this.reg.filter(Boolean).length >= 2;
      anillos.forEach((a, i) => { a.visible = this.caps >= i + 1 || this.estado.flag('epilogo'); a.rotation.z += dt * (0.4 + i * 0.25) * Math.max(0.35, k); });
      pil.forEach((p) => { p.material = this.caps >= 5 ? M.turq : this.caps >= 3 ? M.ambar : M.apag; p.scale.y = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2)); });
    });
  }

  /* ------------------------------------------------------------------ bucle */
  /** `visibles`: habitaciones que el mundo está dibujando. `foco`: posición de la cámara/jugador. */
  actualizar(dt: number, t: number, visibles: ReadonlySet<string>, foco: THREE.Vector3, op: OpcionesMaq): void {
    this.tLect -= dt; if (this.tLect <= 0) { this.tLect = 0.25; this.leer(); }
    const lento = op.deco < 1; this.acc += dt; const salta = lento && this.acc < 1 / 20; // en Baja las animaciones corren a ~20 Hz
    const dtE = salta ? 0 : this.acc; if (!salta) this.acc = 0;
    for (const [id, g] of this.zonas) { const v = visibles.has(id) && foco.distanceTo(CENTROS[id] ?? foco) < 70; g.visible = v; }
    if (salta) return;
    const k = op.deco * (op.efectos === 0 ? 0.35 : 1);
    for (const p of this.piezas) { const g = this.zonas.get(p.zona); if (!g || !g.visible) continue; p.f(dtE, t, p.deco ? k : Math.max(0.35, k)); }
  }
  /** Las geometrías y materiales son compartidos (caché del módulo): no se destruyen aquí. */
  liberar(): void { this.off.forEach((f) => f()); this.grupo.removeFromParent(); }
}
const CENTROS: Record<string, THREE.Vector3> = { archivo: new THREE.Vector3(-3, -3, -22), laboratorio: new THREE.Vector3(0, 1, -19), camara: new THREE.Vector3(1, -3, -6), mantenimiento: new THREE.Vector3(23, -3, -4), hangar: new THREE.Vector3(30, 3, 0), nucleo: new THREE.Vector3(0, 6, -20) };
