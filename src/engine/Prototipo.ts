import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Fog, GridHelper, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer, CylinderGeometry,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PRUEBA_GLB_BASE64 } from '../assets/pruebaGlb';
import type { Dataset } from '../coaster/Dataset';
import type { Input } from '../characters/Input';

/** Escena mínima de la Fase 1 (viabilidad). No es el atrio ni el protagonista definitivo. */
export function base64ABuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
}

export interface Informe {
  webgl: string;
  glbCargado: boolean;
  glbTriangulos: number;
  glbError?: string;
}

export class Prototipo {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(60, 1, 0.1, 100);
  readonly informe: Informe = { webgl: 'desconocido', glbCargado: false, glbTriangulos: 0 };
  private jugador = new Group();
  private yaw = 0;
  private pitch = 0.35;
  private velY = 0;
  private enSuelo = true;

  constructor(private canvas: HTMLCanvasElement, ds: Dataset, private input: Input) {
    // Sin sombras ni posprocesado (Reglas E.4). Antialias desactivado por rendimiento en móvil.
    this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.informe.webgl = this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1';

    this.scene.background = new Color(0x0b1f26);
    this.scene.fog = new Fog(0x0b1f26, 18, 45);
    this.scene.add(new HemisphereLight(0xb9c6c1, 0x123b43, 1.1), new AmbientLight(0xffffff, 0.35));
    const sol = new DirectionalLight(0xffe2b0, 1.6);
    sol.position.set(6, 10, 4);
    this.scene.add(sol);

    const suelo = new Mesh(new PlaneGeometry(60, 60), new MeshStandardMaterial({ color: 0x123b43, roughness: 0.95 }));
    suelo.rotation.x = -Math.PI / 2;
    this.scene.add(suelo, new GridHelper(60, 60, 0x176c70, 0x0f4a50));

    this.scene.add(this.columnasDesdeDataset(ds));
    this.scene.add(this.jugador);
    this.jugador.add(this.marcadorProvisional());
    this.cargarGlb();
    this.redimensionar();
    window.addEventListener('resize', () => this.redimensionar());
  }

  /** Siete columnas cuya altura sale del dataset (misma fuente única que la gráfica SVG). Solo demostración. */
  private columnasDesdeDataset(ds: Dataset): Group {
    const g = new Group();
    const n = ds.registros.length;
    const esc = 1; // 1 m de nivel = 1 m de altura (transformación vertical lineal y constante)
    ds.registros.forEach((r, i) => {
      const h = r.nivel * esc;
      const m = new Mesh(new CylinderGeometry(0.35, 0.35, h, 20), new MeshStandardMaterial({ color: 0x176c70, roughness: 0.6 }));
      m.position.set((i - (n - 1) / 2) * 1.5, h / 2, -6);
      const tapa = new Mesh(new CylinderGeometry(0.38, 0.38, 0.06, 20), new MeshStandardMaterial({ color: 0xe5a84b, emissive: 0x3a2a08 }));
      tapa.position.set(m.position.x, h + 0.03, -6);
      g.add(m, tapa);
    });
    return g;
  }

  private marcadorProvisional(): Mesh {
    // Visible solo hasta que cargue el GLB; si el GLB falla, queda como respaldo visible (no se oculta el error).
    const m = new Mesh(new BoxGeometry(0.5, 1.6, 0.4), new MeshStandardMaterial({ color: 0xff00ff }));
    m.name = 'marcador';
    m.position.y = 0.8;
    return m;
  }

  private cargarGlb(): void {
    try {
      const loader = new GLTFLoader();
      loader.parse(
        base64ABuffer(PRUEBA_GLB_BASE64), '',
        (gltf) => {
          this.jugador.remove(this.jugador.getObjectByName('marcador') as Mesh);
          this.jugador.add(gltf.scene);
          let tri = 0;
          gltf.scene.traverse((o) => { const m = o as Mesh; if (m.isMesh) tri += (m.geometry.index?.count ?? 0) / 3; });
          this.informe.glbCargado = true;
          this.informe.glbTriangulos = tri;
        },
        (err) => { this.informe.glbError = String((err as { message?: string })?.message ?? err); },
      );
    } catch (e) {
      this.informe.glbError = String(e);
    }
  }

  /** Posición del jugador (para pruebas automáticas). */
  posicion(): { x: number; y: number; z: number } { const p = this.jugador.position; return { x: p.x, y: p.y, z: p.z }; }

  redimensionar(): void {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private tmp = new Vector3();

  /** Movimiento cinemático con delta time; relativo a la cámara. Sin físicas. */
  actualizar(dt: number): void {
    this.input.actualizar();
    const cam = this.input.consumirCamara();
    this.yaw += cam.yaw;
    this.pitch = Math.max(0.05, Math.min(1.2, this.pitch + cam.pitch));

    const vel = this.input.correr ? 6 : 3;
    const { moveX: mx, moveY: my } = this.input;
    if (mx !== 0 || my !== 0) {
      // Adelante = alejándose de la cámara.
      const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
      this.tmp.set(fx * my + rx * mx, 0, fz * my + rz * mx).normalize();
      const p = this.jugador.position;
      p.x = Math.max(-28, Math.min(28, p.x + this.tmp.x * vel * dt));
      p.z = Math.max(-28, Math.min(28, p.z + this.tmp.z * vel * dt));
      this.jugador.rotation.y = Math.atan2(this.tmp.x, this.tmp.z);
    }
    if (this.input.consumirSalto() && this.enSuelo) { this.velY = 5.5; this.enSuelo = false; }
    if (!this.enSuelo) {
      this.velY -= 14 * dt;
      this.jugador.position.y += this.velY * dt;
      if (this.jugador.position.y <= 0) { this.jugador.position.y = 0; this.velY = 0; this.enSuelo = true; }
    }

    const d = 5.5, p = this.jugador.position;
    this.camera.position.set(
      p.x + Math.sin(this.yaw) * Math.cos(this.pitch) * d,
      p.y + 1.4 + Math.sin(this.pitch) * d,
      p.z + Math.cos(this.yaw) * Math.cos(this.pitch) * d,
    );
    this.camera.lookAt(p.x, p.y + 1.2, p.z);
    this.renderer.render(this.scene, this.camera);
  }
}
