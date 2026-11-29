import type { Dataset } from '../coaster/Dataset';
import { renderSvg } from '../coaster/GraphEngine';
import { calcular, formatear } from '../pedagogy/MathEngine';
import { SaveStore } from '../storage/SaveStore';

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Falta #${id} en index.html`);
  return el as T;
};

/** Paneles HTML (gráfica SVG y guardado de prueba). La lógica vive en MathEngine/GraphEngine/SaveStore. */
export function montarPaneles(ds: Dataset, store: SaveStore): void {
  const pg = $('panel-grafica'), ps = $('panel-guardado');
  const cerrarTodo = () => { pg.hidden = true; ps.hidden = true; };
  document.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', cerrarTodo));
  const abrir = (p: HTMLElement) => { const ya = !p.hidden; cerrarTodo(); p.hidden = ya; };
  $('btn-grafica').addEventListener('click', () => abrir(pg));
  $('btn-guardado').addEventListener('click', () => { abrir(ps); refrescarEstado(); });

  // Gráfica y resultados: ambos derivados del dataset único.
  $('svg-host').innerHTML = renderSvg(ds, { title: 'Nivel simulado por día (m)' });
  const r = calcular(ds);
  $('resultados').innerHTML = [
    `Máximo: ${formatear(r.maximo.nivel)} m (${r.maximo.dia})`,
    `Mínimo: ${formatear(r.minimo.nivel)} m (${r.minimo.dia})`,
    `Rango: ${formatear(r.rango)} m`,
    `Variación neta: ${formatear(r.variacionNeta, 1, true)} m`,
    `Tasa media: ${formatear(r.tasaMedia, 2, true)} m/día`,
    `<em>${ds.aviso}</em>`,
  ].map((t) => `<li>${t}</li>`).join('');

  const estado = $('guardado-estado'), res = $('guardado-resultado'), area = $<HTMLTextAreaElement>('respaldo');
  const decir = (t: string, ok: boolean) => { res.textContent = t; res.className = ok ? 'ok' : 'mal'; };
  function refrescarEstado(): void {
    estado.textContent = store.status === 'persistente'
      ? 'Almacenamiento del navegador: DISPONIBLE (se verificará al guardar).'
      : 'Almacenamiento del navegador: NO DISPONIBLE. El progreso solo vive en esta pestaña; use «Exportar respaldo».';
    estado.className = store.status === 'persistente' ? 'ok' : 'mal';
  }

  $('btn-guardar').addEventListener('click', () => {
    const ok = store.save({ prueba: 'fase1', marca: Date.now() });
    decir(ok ? 'Guardado y verificado en el almacenamiento del navegador.'
             : 'NO se pudo guardar de forma persistente. Quedó solo en memoria: exporte un respaldo.', ok);
  });
  $('btn-cargar').addEventListener('click', () => {
    const s = store.load();
    decir(s ? `Leído: guardado el ${s.savedAt}, datos ${JSON.stringify(s.progress)}` : 'No hay ningún guardado.', !!s);
  });
  $('btn-exportar').addEventListener('click', () => {
    const j = store.exportJson();
    if (!j) { decir('No hay nada que exportar: guarde primero.', false); return; }
    area.value = j;
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([j], { type: 'application/json' }));
      a.download = 'sinuquest-respaldo.json';
      document.body.appendChild(a); a.click(); a.remove();
      decir('Respaldo mostrado abajo y descarga solicitada (compruebe que el archivo se guardó).', true);
    } catch {
      decir('Respaldo mostrado abajo; copie el texto (la descarga no estuvo disponible).', true);
    }
  });
  const importar = (t: string) => { const e = store.importJson(t); decir(e ?? 'Respaldo importado correctamente.', !e); };
  $('btn-importar').addEventListener('click', () => importar(area.value));
  $<HTMLInputElement>('archivo').addEventListener('change', async (ev) => {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (f) importar(await f.text());
  });
}
