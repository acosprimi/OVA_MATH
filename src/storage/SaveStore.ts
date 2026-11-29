/**
 * Guardado con verificación real. Bajo file:// el almacenamiento puede fallar o no persistir
 * (Documento 4 §13): nunca se aparenta haber guardado si no se pudo leer de vuelta.
 */
export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const SAVE_KEY = 'sinuquest.save';
export const SCHEMA = 1;

export interface SaveData {
  readonly schema: number;
  readonly savedAt: string;
  readonly progress: Record<string, unknown>;
}

export type StoreStatus = 'persistente' | 'solo-sesion';

export class SaveStore {
  private memory = new Map<string, string>();
  readonly status: StoreStatus;

  constructor(private readonly backend: StorageLike | null) {
    this.status = this.probe() ? 'persistente' : 'solo-sesion';
  }

  /** Escribe, lee de vuelta y borra una clave de prueba. */
  private probe(): boolean {
    if (!this.backend) return false;
    try {
      const k = `${SAVE_KEY}.probe`;
      this.backend.setItem(k, '1');
      const ok = this.backend.getItem(k) === '1';
      this.backend.removeItem(k);
      return ok;
    } catch {
      return false;
    }
  }

  /** Devuelve true solo si el dato quedó realmente en almacenamiento persistente. */
  save(progress: Record<string, unknown>, now = new Date()): boolean {
    const raw = JSON.stringify({ schema: SCHEMA, savedAt: now.toISOString(), progress } satisfies SaveData);
    this.memory.set(SAVE_KEY, raw);
    if (this.status !== 'persistente' || !this.backend) return false;
    try {
      this.backend.setItem(SAVE_KEY, raw);
      return this.backend.getItem(SAVE_KEY) === raw;
    } catch {
      return false;
    }
  }

  load(): SaveData | null {
    let raw: string | null = null;
    try {
      raw = (this.status === 'persistente' && this.backend?.getItem(SAVE_KEY)) || this.memory.get(SAVE_KEY) || null;
    } catch {
      raw = this.memory.get(SAVE_KEY) ?? null;
    }
    return raw ? parseSave(raw) : null;
  }

  /** Respaldo JSON para exportar (obligatorio como plan B). */
  exportJson(): string | null {
    const s = this.load();
    return s ? JSON.stringify(s, null, 2) : null;
  }

  /** Importa un respaldo validado; devuelve el error en español o null si fue correcto. */
  importJson(text: string): string | null {
    const s = parseSave(text);
    if (!s) return 'El archivo no es un respaldo válido de Sinú Quest.';
    this.save(s.progress, new Date(s.savedAt));
    return null;
  }
}

export function parseSave(text: string): SaveData | null {
  try {
    const o = JSON.parse(text) as Partial<SaveData>;
    if (o && o.schema === SCHEMA && typeof o.savedAt === 'string' && o.progress && typeof o.progress === 'object' && !Array.isArray(o.progress)) {
      return { schema: o.schema, savedAt: o.savedAt, progress: o.progress };
    }
  } catch {
    /* JSON inválido */
  }
  return null;
}

/** Acceso defensivo a localStorage (puede lanzar en file://, modo privado o bloqueo). */
export function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
