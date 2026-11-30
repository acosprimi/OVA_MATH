import type { Estado } from '../core/Estado';
import { DATASET_DISENO } from '../coaster/Dataset';
import { crearRiel } from '../coaster/Circuito';
import { formatear } from '../pedagogy/MathEngine';
import { DOCUMENTOS } from '../narrative/Historia';
import { abrirAsistente, campoNumero, opciones, textoLibre, type CtxAsistente, type Paso } from './Asistente';
import * as A from './Actividades';
import { h, $ } from './Dom';
import { svgGrafica } from './Graficas';
import type { UI } from './UI';

/**
 * Alternativa 2D (Doc. 3 · accesibilidad): permite consultar todos los contenidos y completar TODAS las actividades
 * esenciales sin crear ni renderizar el mundo 3D. Usa el mismo estado, las mismas actividades y el mismo guardado,
 * así que el progreso es intercambiable con la versión 3D. También es el plan B cuando WebGL no está disponible.
 */
const ds = DATASET_DISENO, R = ds.registros, f = (n: number) => formatear(n);
const riel = crearRiel();

/** Documentos que en el mundo 3D se encuentran explorando; en 2D se entregan al avanzar. */
const DOCS_POR_HITO: Record<string, string[]> = {
  inicio: ['vest_credencial', 'gal_doc'], diag: ['ar_doc1', 'ar_doc2'], ch1: ['lb_doc1', 'lb_doc2', 'lb_pantalla'], ch2: ['hid_doc'], ch3: ['mt_doc'], ch4: ['hg_nota'], ch5: ['llegada'],
};

export interface OpcionesHub { volver?: () => void; aviso?: string }

export class Hub2D {
  private el: HTMLElement;
  private op: OpcionesHub = {};
  abierto = false;
  constructor(private estado: Estado, private ui: UI, private ctx: CtxAsistente, private alCambiar: () => void = () => { /* */ }) {
    this.el = h('div', { id: 'hub2d', hidden: true, role: 'main', 'aria-label': 'Modo 2D · Sinú Quest' });
    $('ui').append(this.el);
  }

  abrir(op: OpcionesHub = {}): void {
    this.op = op; this.abierto = true;
    const e = this.estado; e.p.iniciado = true; e.setFlag('intro'); this.entregarDocs('inicio'); e.guardar(true);
    this.el.hidden = false; this.pintar(); this.alCambiar();
  }
  cerrar(): void { this.abierto = false; this.el.hidden = true; this.alCambiar(); this.op.volver?.(); }

  private entregarDocs(hito: string): void { for (const id of DOCS_POR_HITO[hito] ?? []) if (DOCUMENTOS[id]) this.estado.documento(id); }

  private hooks: A.Hooks = { registro: () => { this.ctx.sonido('ok'); this.pintar(); }, tanques: () => { /* sin mundo 3D */ } };

  private async correr(id: string, titulo: string, pasos: Paso[], opt: { sinPistas?: boolean; ocultarResultado?: boolean } = {}): Promise<boolean> {
    const e = this.estado, antes = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'].filter((k) => e.flag(k));
    const ok = await abrirAsistente(this.ctx, id, titulo, pasos, opt);
    const nuevos = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'].filter((k) => e.flag(k) && !antes.includes(k));
    for (const k of nuevos) { this.entregarDocs(k); this.ui.toast(`Capítulo ${k.slice(2)} completado: «${this.titCap(Number(k.slice(2)))}».`, 4500); }
    e.guardar(true); this.pintar(); return ok;
  }
  private titCap = (n: number) => ['', 'Los archivos perdidos', 'El laboratorio de calibración', 'La cámara hidráulica', 'El sistema de mantenimiento', 'El circuito experimental', 'El núcleo de control'][n] ?? '';

  /** Recorrido 2D: misma serie, misma curva y misma relación altura–nivel que el riel 3D. */
  private recorrido2D(): Paso[] {
    const visitados = new Set<number>();
    let c: ReturnType<typeof campoNumero>;
    return [
      {
        id: 'explorar', titulo: 'Recorre el riel sobre la gráfica', seccion: 'ejemplos',
        intro: `Desliza el control para avanzar por el tiempo. La altura del riel es el nivel del río con una escala constante: <b>altura = ${f(riel.op.yRef)} + (nivel − ${f(riel.op.nivelRef)})·${f(riel.op.escala)}</b>. Pasa por los <b>siete registros originales</b> (marcados ●) y observa que entre ellos solo hay estimaciones (◌).`,
        render: (host) => {
          const gr = h('div', { class: 'graf-sim' }), lect = h('div', { class: 'lect-2d', 'aria-live': 'polite' }), chips = h('div', { class: 'chips-dias' });
          const rng = h('input', { type: 'range', min: 0, max: 6, step: 0.05, value: 0, class: 'rango-t', 'aria-label': 'Tiempo del recorrido, de lunes a domingo' }) as HTMLInputElement;
          const pintar = () => {
            const t = Number(rng.value), k = Math.round(t), reg = Math.abs(t - k) < 0.06, nivel = riel.nivelEn(t); if (reg) visitados.add(k);
            gr.innerHTML = svgGrafica({ ds, posicion: t, curva: true, w: 560, h: 270, yMin: 2, yMax: 4, titulo: 'Posición del carrito en la gráfica' });
            const alt = riel.op.yRef + (nivel - riel.op.nivelRef) * riel.op.escala;
            lect.innerHTML = reg ? `<b class="tag reg">● REGISTRADO</b> ${R[k]!.dia}: ${f(R[k]!.nivel)} m · altura del riel ${f(alt)} m` : `<b class="tag est">◌ ESTIMADO</b> ≈ ${f(nivel)} m · altura del riel ${f(alt)} m (entre ${R[Math.floor(t)]!.dia.slice(0, 3)} y ${R[Math.min(6, Math.floor(t) + 1)]!.dia.slice(0, 3)})`;
            chips.innerHTML = ''; R.forEach((r, i) => chips.append(h('button', { type: 'button', class: `chip ${visitados.has(i) ? 'ok' : ''}`, onclick: () => { rng.value = String(i); pintar(); }, 'aria-label': `Ir a ${r.dia}` }, `${visitados.has(i) ? '✔ ' : ''}${r.dia.slice(0, 3)}`)));
          };
          rng.addEventListener('input', pintar); host.append(gr, rng, lect, h('p', { class: 'nota' }, 'Toca un día para saltar a su registro. Datos simulados con fines educativos.'), chips); pintar();
        },
        verificar: () => visitados.size === 7 ? { ok: true, msg: 'Pasaste por los siete registros. La gráfica y el riel dicen lo mismo: cada punto ● es un dato original; lo demás es una estimación entre dos datos.' } : { ok: false, msg: `Aún falta pasar por: ${R.filter((_, i) => !visitados.has(i)).map((r) => r.dia).join(', ')}. Usa los botones de día para detenerte exactamente en cada registro.` },
        pistas: ['Cada botón de día te lleva exactamente a un registro original.'],
      },
      {
        id: 'estimar', titulo: 'Estima entre dos registros', seccion: 'ejemplos',
        intro: `Entre el <b>${R[1]!.dia}</b> (${f(R[1]!.nivel)} m) y el <b>${R[2]!.dia}</b> (${f(R[2]!.nivel)} m) no hay medición. ¿Qué nivel estimas a mitad de camino? Es una <b>estimación</b>, no un dato registrado.`,
        render: (host) => { host.append(h('div', { class: 'graf-sim', html: svgGrafica({ ds, w: 560, h: 240, yMin: 2, yMax: 4, titulo: 'Serie de siete registros', seleccion: null }) })); c = campoNumero(host, 'Nivel estimado a mitad de camino', 'm', 'Usa coma decimal (por ejemplo 3,0).'); },
        verificar: () => {
          const v = c.valor(); if (v === null) return { ok: false, msg: 'Escribe un número.' };
          const lin = (R[1]!.nivel + R[2]!.nivel) / 2;
          if (Math.abs(v - lin) <= 0.12) return { ok: true, msg: `Muy bien: el punto medio entre ${f(R[1]!.nivel)} y ${f(R[2]!.nivel)} es ${f(lin)} m. La curva del riel da ≈ ${f(riel.nivelEn(1.5))} m; ambas son estimaciones razonables, ninguna es una medición.` };
          if (v < Math.min(R[1]!.nivel, R[2]!.nivel) || v > Math.max(R[1]!.nivel, R[2]!.nivel)) return { ok: false, msg: `Entre dos registros que van de ${f(R[1]!.nivel)} a ${f(R[2]!.nivel)} m, una estimación razonable queda dentro de ese intervalo. Tu valor se sale de él.` };
          return { ok: false, msg: `Cerca, pero revisa: el punto medio es el promedio de los dos valores = (${f(R[1]!.nivel)} + ${f(R[2]!.nivel)}) ÷ 2.` };
        },
        pistas: ['El punto medio de dos números es su promedio.'],
      },
    ];
  }

  /** Laboratorio de profundización: la escala del eje cambia la impresión, no los datos. */
  private labEscala(): Paso[] {
    let o1: ReturnType<typeof opciones>, t: ReturnType<typeof textoLibre>; let yMin = 0;
    const variacion = R[4]!.nivel - R[0]!.nivel;
    return [
      {
        id: 'prediccion', titulo: 'Predice: ¿qué gráfica exagera más?', seccion: 'escalas',
        intro: 'Ambas gráficas muestran <b>exactamente los mismos siete datos simulados</b>. Solo cambia el eje vertical. Antes de usar el laboratorio, predice.',
        render: (host) => {
          host.append(h('div', { class: 'dos-graf', html: `<div>${svgGrafica({ ds, w: 300, h: 200, yMin: 0, yMax: 4, titulo: 'A · eje de 0 a 4 m', compacta: true })}</div><div>${svgGrafica({ ds, w: 300, h: 200, yMin: 2.2, yMax: 3.8, titulo: 'B · eje de 2,2 a 3,8 m', compacta: true })}</div>` }));
          host.append(h('p', null, '¿En cuál se ve más dramático el aumento del lunes al viernes?')); o1 = opciones(host, 'Predicción', ['En la A, porque su eje es más largo.', 'En la B, porque el eje se acorta alrededor de los datos.', 'En ninguna: si los datos son iguales se ven iguales.']);
        },
        verificar: () => { const v = o1.valor(); if (v === null) return { ok: false, msg: 'Elige una predicción.' }; return v === 1 ? { ok: true, msg: 'Correcto: al acortar el eje, la misma variación ocupa más altura de la gráfica y parece mayor. Los datos no cambiaron.' } : { ok: false, msg: v === 0 ? 'Al contrario: con un eje largo la variación ocupa una parte pequeña de la altura.' : 'Los datos son iguales, pero la impresión visual no: depende de la escala del eje.' }; },
        pistas: ['Compara cuánta altura de la gráfica ocupa la subida de 2,4 m a 3,6 m en cada una.'],
      },
      {
        id: 'manipular', titulo: 'Manipula el eje', seccion: 'escalas',
        intro: `Con el eje superior fijo en 4 m, mueve el límite inferior hasta que la variación del lunes al viernes (<b>${f(variacion)} m</b>) ocupe <b>al menos la mitad</b> de la altura de la gráfica. Los datos deben seguir visibles.`,
        render: (host) => {
          const gr = h('div', { class: 'graf-sim' }), lect = h('div', { class: 'lect-2d', 'aria-live': 'polite' });
          const rng = h('input', { type: 'range', min: 0, max: 2.6, step: 0.1, value: 0, class: 'rango-t', 'aria-label': 'Límite inferior del eje' }) as HTMLInputElement;
          const pintar = () => { yMin = Number(rng.value); gr.innerHTML = svgGrafica({ ds, w: 560, h: 260, yMin, yMax: 4, titulo: `Eje de ${f(yMin)} a 4 m` }); lect.innerHTML = `Rango del eje: <b>${f(4 - yMin)} m</b> · la variación ocupa <b>${f((variacion / (4 - yMin)) * 100)} %</b> de la altura.`; };
          rng.addEventListener('input', pintar); host.append(gr, rng, lect); pintar();
        },
        verificar: () => { const p = variacion / (4 - yMin); if (yMin > R[0]!.nivel) return { ok: false, msg: 'El eje deja fuera algunos datos: así ya no representa la serie completa.' }; return p >= 0.5 ? { ok: true, msg: `Lo lograste con un eje de ${f(4 - yMin)} m de alto: la variación ocupa ${f(p * 100)} % de la gráfica. Los valores siguen siendo los mismos; solo cambió cómo se ven.` } : { ok: false, msg: `Ahora ocupa ${f(p * 100)} %. Sube el límite inferior (sin superar ${f(R[0]!.nivel)} m) para acortar el rango del eje.` }; },
        pistas: ['Proporción = variación ÷ (límite superior − límite inferior).'],
      },
      {
        id: 'argumentar', titulo: 'Argumenta', seccion: 'escalas',
        intro: 'Escribe con tus palabras cómo explicarías a un compañero por qué un eje recortado puede llevar a una conclusión equivocada y qué debería indicarse siempre en una gráfica.',
        render: (host) => { t = textoLibre(host, 'Tu argumento', 40, (ctx2(this.ctx).act('lab_escala').evidencias.argumento as string) ?? ''); host.append(h('p', { class: 'nota' }, 'Tu texto se guarda para revisión docente. El juego solo comprueba que hayas escrito; no califica la calidad de tu argumento.')); },
        verificar: () => { if (!t.ok()) return { ok: false, msg: 'Escribe al menos 40 caracteres para argumentar.' }; ctx2(this.ctx).evidencia('lab_escala', 'argumento', t.valor()); return { ok: true, msg: 'Argumento guardado para revisión docente. Una buena práctica: indicar siempre la escala y mostrar de dónde parte el eje.' }; },
      },
    ];
  }

  private tarjetas(): Array<{ grupo: string; items: Array<{ id: string; titulo: string; desc: string; hecho: boolean; libre: boolean; motivo: string; opcional?: boolean; run: () => Promise<void> }> }> {
    const e = this.estado, ctx = this.ctx, pasos = (id: string) => this.correr.bind(this, id);
    const exp = (i: number) => { const x = A.EXPERIMENTOS[i]!; return { id: x.id, titulo: `Experimento: ${x.titulo}`, desc: x.objetivo, hecho: e.hecha(x.id), libre: e.flag('ch2'), motivo: 'Completa el capítulo 2.', opcional: !!x.opcional, run: async () => { await this.correr(x.id, `Cámara hidráulica · ${x.titulo}`, A.hidExperimento(ctx, this.hooks, i)); } }; };
    return [
      { grupo: 'Prólogo', items: [{ id: 'diag', titulo: 'Diagnóstico inicial', desc: 'Punto de partida: no ofrece pistas ni se califica como nota.', hecho: e.flag('diag'), libre: true, motivo: '', run: async () => {
        if (e.flag('diag')) { this.ui.informe(); return; }
        const ev = A.evaluacion(ctx, 'diag'); const ok = await abrirAsistente(ctx, 'diag', 'Diagnóstico inicial', ev.pasos, { sinPistas: true, ocultarResultado: true });
        if (ok) { e.setFlag('diag'); await A.resumenEvaluacion(ctx, 'diag'); this.entregarDocs('diag'); } this.pintar();
      } }] },
      { grupo: 'Capítulo 1 · Los archivos perdidos', items: [
        { id: 'ar_org', titulo: 'Recuperar y organizar los registros', desc: 'Ordena los siete datos por día e identifica las variables.', hecho: e.hecha('ar_org'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', run: async () => { await pasos('ar_org')('Recuperación de registros', A.arOrganizar(ctx, this.hooks)); } },
        { id: 'ar_cmp', titulo: 'Tabla frente a representación', desc: 'Encuentra el punto que no coincide con la tabla.', hecho: e.hecha('ar_cmp'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', run: async () => { await pasos('ar_cmp')('Tabla frente a representación', A.arComparar(ctx)); } },
        { id: 'ar_est', titulo: 'Integridad de los datos', desc: 'Distingue datos registrados de estimaciones.', hecho: e.hecha('ar_est'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', run: async () => { await pasos('ar_est')('Integridad de los datos', A.arEstimacion(ctx)); } }] },
      { grupo: 'Capítulo 2 · El laboratorio', items: [{ id: 'lab_mesa', titulo: 'Mesa de trazado', desc: 'Reconstruye la gráfica con escala consistente.', hecho: e.hecha('lab_mesa'), libre: e.flag('ch1'), motivo: 'Completa el capítulo 1.', run: async () => { await pasos('lab_mesa')('Mesa de trazado · Calibración', A.labMesa(ctx)); } }] },
      { grupo: 'Capítulo 3 · La cámara hidráulica', items: [exp(0), exp(1), exp(2), exp(3)] },
      { grupo: 'Capítulo 4 · Mantenimiento', items: [
        { id: 'mt_clas', titulo: 'Clasificar las variaciones', desc: 'Aumento, disminución o sin cambio.', hecho: e.hecha('mt_clas'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', run: async () => { await pasos('mt_clas')('Clasificar las variaciones', A.mtClasificar(ctx)); } },
        { id: 'mt_mod', titulo: 'Reconstruir la secuencia de módulos', desc: 'Ordena los módulos según la serie.', hecho: e.hecha('mt_mod'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', run: async () => { await pasos('mt_mod')('Secuencia de módulos', A.mtModulos(ctx)); } },
        { id: 'mt_may', titulo: 'Identificar el mayor aumento', desc: 'Compara variaciones entre intervalos.', hecho: e.hecha('mt_may'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', run: async () => { await pasos('mt_may')('Mayor aumento', A.mtMayor(ctx)); } }] },
      { grupo: 'Capítulo 5 · El circuito experimental', items: [
        { id: 'rec_guiado', titulo: 'Recorrido sobre la gráfica (2D)', desc: 'Equivale al recorrido guiado del carrito: la misma serie, la misma curva.', hecho: e.hecha('rec_guiado'), libre: e.flag('ch4'), motivo: 'Completa el capítulo 4.', run: async () => { await pasos('rec_guiado')('Recorrido del circuito (2D)', this.recorrido2D()); } },
        { id: 'rec_refl', titulo: 'Preguntas del recorrido', desc: 'Interpretación y límites de la interpolación.', hecho: e.hecha('rec_refl'), libre: e.hecha('rec_guiado'), motivo: 'Completa el recorrido.', run: async () => { await pasos('rec_refl')('Recorrido · Interpretación', A.recReflexion(ctx)); } }] },
      { grupo: 'Capítulo 6 · El núcleo de control', items: [
        { id: 'nuc_val', titulo: 'Validación de la serie', desc: 'Calcula, interpreta y valida la serie completa.', hecho: e.hecha('nuc_val'), libre: e.flag('ch5'), motivo: 'Completa el capítulo 5.', run: async () => { await pasos('nuc_val')('Consola de validación', A.nucValidacion(ctx)); } },
        { id: 'nuc_final', titulo: 'Verificación final', desc: 'Otra serie simulada: aplica lo aprendido.', hecho: e.hecha('nuc_final'), libre: e.hecha('nuc_val'), motivo: 'Completa la validación.', run: async () => {
          const ev = A.evaluacion(ctx, 'final'); const ok = await this.correr('nuc_final', 'Verificación final · otra serie simulada', ev.pasos, { sinPistas: true, ocultarResultado: true });
          if (ok) await A.resumenEvaluacion(ctx, 'final');
        } },
        { id: 'historial', titulo: 'Historial restringido', desc: 'Desenlace de la historia.', hecho: e.flag('epilogo'), libre: e.flag('ch6'), motivo: 'Completa el capítulo 6.', run: async () => {
          e.setFlag('historial'); this.entregarDocs('ch6');
          await A.modal(ctx, 'Fin · Sesión 08 sin clasificar', '<p>Reconstruiste la serie, verificaste el circuito y descubriste quién ordenó el cierre del CES-07: <b>el responsable de validación, con tu credencial ID-0417</b>.</p><p><b>Los datos no cuentan necesariamente la historia que queremos ver: hay que aprender a interpretarlos.</b></p><p class="nota">Puedes abrir el informe para revisar tu desempeño y exportarlo para tu docente.</p>', 'Cerrar');
          e.setFlag('epilogo'); this.pintar();
        } }] },
      { grupo: 'Laboratorio de profundización (opcional)', items: [{ id: 'lab_escala', titulo: '¿La escala cambia la historia?', desc: 'Predice, manipula el eje y argumenta con los mismos datos.', hecho: e.hecha('lab_escala'), libre: true, motivo: '', opcional: true, run: async () => { await pasos('lab_escala')('Laboratorio · La escala del eje', this.labEscala()); } }] },
    ];
  }

  pintar(): void {
    const e = this.estado, a = this.ui.a;
    const tot = this.tarjetas().flatMap((g) => g.items).filter((i) => !i.opcional), hechas = tot.filter((i) => i.hecho).length;
    const sig = tot.find((i) => !i.hecho && i.libre);
    const btn = (t: string, fn: () => void, cls = 'btn sec') => h('button', { type: 'button', class: cls, onclick: () => { a.clic(); fn(); } }, t);
    const cab = h('header', { class: 'h2d-cab' },
      h('div', null, h('small', null, 'CES-07 · MODO 2D'), h('h1', null, 'Sinú Quest'), h('p', null, `Registros recuperados ${e.recuperados}/7 · Actividades ${hechas}/${tot.length}`)),
      h('div', { class: 'h2d-acc' }, btn('📖 Bitácora', () => this.ctx.abrirBitacora()), btn('📄 Documentos', () => this.ui.documentos()), btn('📊 Informe', () => this.ui.informe()), btn('⚙ Ajustes', () => this.ui.config()), btn('💾 Datos', () => this.ui.datos()),
        this.op.volver ? btn('🏠 Menú', () => this.cerrar(), 'btn pri') : null));
    const cuerpo = h('div', { class: 'h2d-cuerpo' });
    if (this.op.aviso) cuerpo.append(h('div', { class: 'h2d-aviso' }, '⚠ ', this.op.aviso));
    cuerpo.append(h('p', { class: 'h2d-intro' }, 'Esta es la versión 2D de la investigación: las mismas actividades, la misma bitácora y el mismo progreso que en el mundo 3D. ', h('b', null, 'Todos los datos son simulados con fines educativos.'), sig ? ` Siguiente: ${sig.titulo}.` : ' Has completado todas las actividades esenciales.'));
    for (const g of this.tarjetas()) {
      const sec = h('section', { class: 'h2d-grupo' }, h('h2', null, g.grupo));
      const lista = h('div', { class: 'h2d-lista' });
      for (const it of g.items) {
        const est = it.hecho ? 'hecho' : it.libre ? 'libre' : 'bloq';
        lista.append(h('button', { type: 'button', class: `h2d-card ${est} ${sig?.id === it.id ? 'sig' : ''}`, disabled: it.libre ? null : true, onclick: () => { a.clic(); void it.run(); } },
          h('span', { class: 'h2d-est' }, it.hecho ? '✔' : it.libre ? '▶' : '🔒'),
          h('span', { class: 'h2d-txt' }, h('b', null, it.titulo, it.opcional ? ' (opcional)' : ''), h('small', null, it.libre ? it.desc : `Bloqueado · ${it.motivo}`))));
      }
      sec.append(lista); cuerpo.append(sec);
    }
    this.el.replaceChildren(cab, cuerpo);
  }
}

const ctx2 = (c: CtxAsistente) => c.estado;
