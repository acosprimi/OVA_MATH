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
  private titCap = (n: number) => ['', 'Los registros protegidos', 'Una representación incorrecta', 'El comportamiento de los datos', 'Restauración del sistema', 'Dentro de los datos', 'La verdad del CES-07'][n] ?? '';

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
    const exp = (i: number) => { const x = A.EXPERIMENTOS[i]!; return { id: x.id, titulo: `Práctica opcional: ${x.titulo}`, desc: x.objetivo, hecho: e.hecha(x.id), libre: e.flag('ch2'), motivo: 'Completa el capítulo 2.', opcional: i > 0, run: async () => { await this.correr(x.id, `Cámara hidráulica · ${x.titulo}`, A.hidExperimento(ctx, this.hooks, i)); } }; };
    return [
      { grupo: 'Prólogo', items: [{ id: 'diag', titulo: 'Diagnóstico inicial', desc: 'Punto de partida: no ofrece pistas ni se califica como nota.', hecho: e.flag('diag'), libre: true, motivo: '', run: async () => {
        if (e.flag('diag')) { this.ui.informe(); return; }
        const ev = A.evaluacion(ctx, 'diag'); const ok = await abrirAsistente(ctx, 'diag', 'Diagnóstico inicial', ev.pasos, { sinPistas: true, ocultarResultado: true });
        if (ok) { e.setFlag('diag'); await A.resumenEvaluacion(ctx, 'diag'); this.entregarDocs('diag'); } this.pintar();
      } }] },
      { grupo: 'Capítulo 1 · Los registros protegidos', items: [
        { id: 'ar_org', titulo: 'Misión: recuperar y organizar los registros', desc: 'Toca las tarjetas y colócalas en el día que les corresponde.', hecho: e.hecha('ar_org'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', run: async () => { await pasos('ar_org')('Recuperación de registros', A.arOrganizar(ctx, this.hooks)); } },
        { id: 'ar_cmp', titulo: 'Práctica opcional: tabla frente a representación', desc: 'Encuentra el punto que no coincide con la tabla.', hecho: e.hecha('ar_cmp'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', opcional: true, run: async () => { await pasos('ar_cmp')('Tabla frente a representación', A.arComparar(ctx)); } },
        { id: 'ar_est', titulo: 'Práctica opcional: integridad de los datos', desc: 'Distingue datos registrados de estimaciones.', hecho: e.hecha('ar_est'), libre: e.flag('diag'), motivo: 'Completa el diagnóstico.', opcional: true, run: async () => { await pasos('ar_est')('Integridad de los datos', A.arEstimacion(ctx)); } }] },
      { grupo: 'Capítulo 2 · Una representación incorrecta', items: [
        { id: 'lab_mesa', titulo: 'Misión: construir la gráfica', desc: 'Ubica los siete puntos manipulables y une la línea.', hecho: e.hecha('lab_mesa'), libre: e.flag('ch1'), motivo: 'Completa el capítulo 1.', run: async () => { await pasos('lab_mesa')('Misión: construir la gráfica de la serie', A.labMesa(ctx)); } },
        { id: 'lab_extra', titulo: 'Práctica opcional: escala e inconsistencia', desc: 'Elige la escala y explica por qué la gráfica antigua engañaba.', hecho: e.hecha('lab_extra'), libre: e.flag('ch1'), motivo: 'Completa el capítulo 1.', opcional: true, run: async () => { await pasos('lab_extra')('Laboratorio · Escala e inconsistencia', A.labPractica(ctx)); } }] },
      { grupo: 'Capítulo 3 · El comportamiento de los datos', items: [
        { id: 'hid_1', titulo: 'Misión: producir las tres tendencias', desc: 'Controla las válvulas: serie creciente, tramo horizontal y ciclo completo.', hecho: e.hecha('hid_1'), libre: e.flag('ch2'), motivo: 'Completa el capítulo 2.', run: async () => { await pasos('hid_1')('Misión: producir tendencias con las válvulas', A.hidMision(ctx, this.hooks)); } },
        exp(1), exp(2), exp(3)] },
      { grupo: 'Capítulo 4 · Restauración del sistema', items: [
        { id: 'mt_mod', titulo: 'Misión: reparar el mecanismo', desc: 'Coloca los módulos de variación en orden y calibra el medidor.', hecho: e.hecha('mt_mod'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', run: async () => { await pasos('mt_mod')('Misión: reparar el mecanismo del circuito', A.mtMision(ctx)); } },
        { id: 'mt_clas', titulo: 'Práctica opcional: clasificar las variaciones', desc: 'Aumento, disminución o sin cambio.', hecho: e.hecha('mt_clas'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', opcional: true, run: async () => { await pasos('mt_clas')('Clasificar las variaciones', A.mtClasificar(ctx)); } },
        { id: 'mt_may', titulo: 'Práctica opcional: el mayor aumento', desc: 'Compara variaciones entre intervalos con su justificación.', hecho: e.hecha('mt_may'), libre: e.flag('ch3'), motivo: 'Completa el capítulo 3.', opcional: true, run: async () => { await pasos('mt_may')('Mayor aumento', A.mtMayor(ctx)); } }] },
      { grupo: 'Capítulo 5 · Dentro de los datos', items: [
        { id: 'rec_guiado', titulo: 'Misión: recorrido sobre la gráfica (2D)', desc: 'Equivale al recorrido guiado del carrito: la misma serie, la misma curva.', hecho: e.hecha('rec_guiado'), libre: e.flag('ch4'), motivo: 'Completa el capítulo 4.', run: async () => { await pasos('rec_guiado')('Recorrido del circuito (2D)', this.recorrido2D()); } },
        { id: 'rec_refl', titulo: 'Práctica opcional: interpretación', desc: 'Interpretación y límites de la interpolación.', hecho: e.hecha('rec_refl'), libre: e.flag('ch5'), motivo: 'Completa el capítulo 5.', opcional: true, run: async () => { await pasos('rec_refl')('Recorrido · Interpretación', A.recReflexion(ctx)); } }] },
      { grupo: 'Capítulo 6 · La verdad del CES-07', items: [
        { id: 'nuc_val', titulo: 'Misión: comparar evidencias', desc: 'Detecta las inconsistencias, valida la serie y emite tu veredicto.', hecho: e.hecha('nuc_val'), libre: e.flag('ch5'), motivo: 'Completa el capítulo 5.', run: async () => { await pasos('nuc_val')('Misión: comparar evidencias y resolver el misterio', A.nucValidacion(ctx)); } },
        { id: 'nuc_practica', titulo: 'Práctica opcional: cálculos y conclusión', desc: 'Extremos, tasa media y conclusión escrita para tu docente.', hecho: e.hecha('nuc_practica'), libre: e.flag('ch5'), motivo: 'Completa el capítulo 5.', opcional: true, run: async () => { await pasos('nuc_practica')('Núcleo · Cálculos y conclusión', A.nucPractica(ctx)); } },
        { id: 'nuc_final', titulo: 'Verificación final', desc: 'Otra serie simulada: aplica lo aprendido.', hecho: e.hecha('nuc_final'), libre: e.hecha('nuc_val'), motivo: 'Completa la validación.', run: async () => {
          const ev = A.evaluacion(ctx, 'final'); const ok = await this.correr('nuc_final', 'Verificación final · otra serie simulada', ev.pasos, { sinPistas: true, ocultarResultado: true });
          if (ok) await A.resumenEvaluacion(ctx, 'final');
        } },
        { id: 'historial', titulo: 'Historial restringido', desc: 'Desenlace de la historia.', hecho: e.flag('epilogo'), libre: e.flag('ch6'), motivo: 'Completa el capítulo 6.', run: async () => {
          e.setFlag('historial'); this.entregarDocs('ch6');
          await A.modal(ctx, 'Fin · Sesión 08 sin clasificar', '<p>Reconstruiste la serie, verificaste el circuito y descubriste que <b>tú mismo, con la credencial ID-0417, ordenaste aislar los registros</b> para impedir que una representación incorrecta se presentara como válida. NODO-7 te convocó porque el protocolo de recuperación SINÚ-07 exige un auditor de validación. Ahora la representación coincide con los siete registros y el circuito vuelve a ser una herramienta educativa (datos simulados).</p><p><b>Los datos no cuentan necesariamente la historia que queremos ver: hay que aprender a interpretarlos.</b></p><p class="nota">Puedes abrir el informe para revisar tu desempeño y exportarlo para tu docente.</p>', 'Cerrar');
          e.setFlag('epilogo'); this.pintar();
        } }] },
      { grupo: 'Laboratorio de profundización (opcional)', items: [{ id: 'lab_escala', titulo: '¿La escala cambia la historia?', desc: 'Predice, manipula el eje y argumenta con los mismos datos.', hecho: e.hecha('lab_escala'), libre: true, motivo: '', opcional: true, run: async () => { await pasos('lab_escala')('Laboratorio · La escala del eje', this.labEscala()); } }] },
    ];
  }

  /* ---------------- Modo 2D rediseñado: plano ilustrado del complejo + instrumentos + actividades del capítulo ---------------- */
  private zona2d = ''; private tfHub = 0;
  private static ZONAS: Array<{ id: string; nombre: string; codigo: string; x: number; y: number; w: number; h: number; gr: string[]; sub?: boolean; narr: string }> = [
    { id: 'atrio', nombre: 'Atrio central', codigo: 'A-00', x: 200, y: 116, w: 140, h: 118, gr: ['Prólogo', 'Laboratorio de profundización'], narr: 'El atrio conecta todas las áreas del CES-07. Sobre el vacío central cuelga el riel del Circuito de Representación Física de Datos (altura = nivel, avance = tiempo). Aquí comienza la investigación: NODO-7 activó el protocolo de recuperación SINÚ-07 con tu credencial.' },
    { id: 'archivo', nombre: 'Archivo subterráneo', codigo: 'AR-01', x: 24, y: 70, w: 150, h: 78, gr: ['Capítulo 1'], sub: true, narr: 'Los siete registros originales no se perdieron: fueron aislados y protegidos aquí. Organizarlos recupera parte del historial. Las luces de la pared se encienden con cada registro recuperado.' },
    { id: 'laboratorio', nombre: 'Laboratorio de calibración', codigo: 'LB-02', x: 196, y: 14, w: 148, h: 72, gr: ['Capítulo 2'], narr: 'Al reconstruir la gráfica, un brazo robótico marca los puntos y revela las diferencias entre los registros y la representación del antiguo circuito.' },
    { id: 'camara', nombre: 'Cámara hidráulica', codigo: 'CH-03', x: 24, y: 160, w: 150, h: 70, gr: ['Capítulo 3'], sub: true, narr: 'Depósitos, válvulas y una gráfica que cambia con cada nivel: predice, modifica, observa y explica.' },
    { id: 'mantenimiento', nombre: 'Mantenimiento', codigo: 'MT-04', x: 24, y: 244, w: 150, h: 62, gr: ['Capítulo 4'], sub: true, narr: 'Paneles, pistones y engranajes que despiertan a medida que completas los módulos.' },
    { id: 'hangar', nombre: 'Hangar experimental', codigo: 'HG-05', x: 362, y: 116, w: 158, h: 118, gr: ['Capítulo 5'], narr: 'El carrito espera en la plataforma de salida. El recorrido de validación comprueba las siete alturas; en 2D recorres la misma serie y la misma curva sobre la gráfica.' },
    { id: 'nucleo', nombre: 'Núcleo de control', codigo: 'NC-07', x: 362, y: 14, w: 158, h: 72, gr: ['Capítulo 6'], narr: 'Holograma de los registros recuperados y consolas de validación. Al completar la validación se abre el historial restringido: la verdad del CES-07.' },
  ];

  private instrumento(id: string): HTMLElement {
    const e = this.estado, p = e.p, lamp = (on: boolean) => `<i class="lamp ${on ? 'on' : ''}"></i>`;
    const el = h('div', { class: 'h2d-inst' });
    switch (id) {
      case 'archivo': case 'atrio': el.innerHTML = `<div class="inst-luces" role="img" aria-label="${e.recuperados} de 7 registros recuperados">${p.registros.map(lamp).join('')}</div><small>Registros recuperados ${e.recuperados}/7</small>${id === 'archivo' ? '<div class="inst-escaner"><i></i></div>' : ''}`; break;
      case 'laboratorio': { const v = (p.act.lab_mesa?.evidencias?.puntos as (number | null)[] | undefined) ?? new Array(7).fill(null); el.innerHTML = `<div class="graf-sim">${svgGrafica({ ds, valores: v, w: 360, h: 170, yMin: 2, yMax: 4, compacta: true, titulo: 'Tablero de calibración' })}</div><small>Los puntos que ubicas en la mesa aparecen aquí y en el tablero 3D.</small>`; break; }
      case 'camara': {
        const niv = [2, 2.5, 3, 2.5, 3.5]; const pintar = () => { el.querySelector('.inst-tanques')!.innerHTML = niv.map((n, i) => `<div class="tq"><div class="tq-v"><i style="height:${(n / 5) * 100}%"></i></div><small>${f(n)} m</small></div>${i < 4 ? '<span class="tubo"></span>' : ''}`).join(''); const pts = niv.map((n, i) => `${20 + i * 70},${100 - n * 18}`).join(' '); el.querySelector('.inst-linea')!.innerHTML = `<svg viewBox="0 0 300 110" width="100%"><polyline points="${pts}" fill="none" stroke="#E5A84B" stroke-width="3"/>${niv.map((n, i) => `<circle cx="${20 + i * 70}" cy="${100 - n * 18}" r="4.5" fill="#F0F0E8"/>`).join('')}</svg>`; };
        el.append(h('div', { class: 'inst-tanques' }), h('div', { class: 'inst-linea' }), h('div', { class: 'inst-reg' }, ...niv.map((n, i) => { const r = h('input', { type: 'range', min: 0, max: 5, step: 0.5, value: n, class: 'rango', 'aria-label': `Depósito ${i + 1} (nivel)` }) as HTMLInputElement; r.addEventListener('input', () => { niv[i] = Number(r.value); pintar(); }); return h('label', null, h('small', null, `D${i + 1}`), r); })), h('small', null, 'Banco hidráulico libre: no puntúa. Los experimentos del capítulo usan series hipotéticas.')); pintar(); break;
      }
      case 'mantenimiento': { const n = ['mt_clas', 'mt_mod', 'mt_may'].filter((x) => e.hecha(x)).length, ang = -60 + (n / 3) * 120; el.innerHTML = `<svg viewBox="0 0 120 70" width="170"><path d="M10 62a50 50 0 0 1 100 0" fill="none" stroke="#B9C6C1" stroke-width="3"/><line x1="60" y1="62" x2="60" y2="22" stroke="#d04a3c" stroke-width="3" stroke-linecap="round" transform="rotate(${ang} 60 62)"/><circle cx="60" cy="62" r="5" fill="#E5A84B"/></svg><div class="inst-luces">${[0, 1, 2, 3, 4, 5].map((i) => lamp(i < n * 2)).join('')}</div><small>Módulos completados ${n}/3</small>`; break; }
      case 'hangar': {
        const out = h('div', { class: 'graf-sim' }), lec = h('small'); const pintar = (t: number) => { out.innerHTML = svgGrafica({ ds, posicion: t, curva: true, w: 360, h: 170, yMin: 2, yMax: 4, compacta: true, titulo: 'Posición en el circuito' }); lec.textContent = `Posición ${formatear(t, 1)}: ${Math.abs(t - Math.round(t)) < 0.04 ? 'registro medido' : `estimación ≈ ${f(riel.nivelEn(t))} m`}`; };
        const r = h('input', { type: 'range', min: 0, max: 6, step: 0.05, value: 0, class: 'rango-t', 'aria-label': 'Posición del carrito en el circuito' }) as HTMLInputElement; r.addEventListener('input', () => pintar(Number(r.value))); el.append(out, r, lec); pintar(0); break;
      }
      case 'nucleo': el.innerHTML = `<svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Holograma de registros">${R.map((r, i) => `<rect x="${24 + i * 38}" y="${108 - (r.nivel - 1.5) * 38}" width="22" height="${(r.nivel - 1.5) * 38}" rx="3" fill="${p.registros[i] ? '#2ab7bd' : '#24363c'}" fill-opacity="${p.registros[i] ? 0.8 : 0.5}" stroke="${p.registros[i] ? '#E5A84B' : '#3b4a50'}"/>`).join('')}</svg><small>Cada barra se ilumina al recuperar su registro.</small>`; break;
    }
    return el;
  }

  pintar(): void {
    const e = this.estado, a = this.ui.a, grupos = this.tarjetas();
    const tot = grupos.flatMap((g) => g.items).filter((i) => !i.opcional), hechas = tot.filter((i) => i.hecho).length, sig = tot.find((i) => !i.hecho && i.libre);
    const info = (z: (typeof Hub2D.ZONAS)[number]) => { const gs = grupos.filter((g) => z.gr.some((q) => g.grupo.startsWith(q))), its = gs.flatMap((g) => g.items), req = its.filter((i) => !i.opcional); return { gs, its, hecho: req.length > 0 && req.every((i) => i.hecho), libre: req.some((i) => i.libre), sig: req.find((i) => !i.hecho && i.libre) }; };
    if (!this.zona2d) this.zona2d = Hub2D.ZONAS.find((z) => info(z).sig?.id === sig?.id)?.id ?? 'atrio';
    const btn = (t: string, fn: () => void, cls = 'btn sec') => h('button', { type: 'button', class: cls, onclick: () => { a.clic(); fn(); } }, t);
    const cab = h('header', { class: 'h2d-cab' },
      h('div', null, h('small', null, 'CES-07 · SISTEMA DE INVESTIGACIÓN · MODO 2D'), h('h1', null, 'Sinú Quest'), h('p', null, `Registros ${e.recuperados}/7 · Actividades ${hechas}/${tot.length}`), h('div', { class: 'h2d-barra', 'aria-hidden': 'true' }, h('i', { style: `width:${(hechas / Math.max(1, tot.length)) * 100}%` }))),
      h('div', { class: 'h2d-acc' }, btn('📚 Centro de conocimiento', () => this.ui.contenidos(), 'btn pri'), btn('📖 Bitácora', () => this.ctx.abrirBitacora()), btn('📄 Documentos', () => this.ui.documentos()), btn('📊 Informe', () => this.ui.informe()), btn('⚙ Ajustes', () => this.ui.config()), btn('💾 Datos', () => this.ui.datos()),
        this.ui.pantallaCompletaDisponible ? btn('⛶', () => this.ui.pantallaCompleta()) : null, this.op.volver ? btn('🏠 Menú', () => this.cerrar()) : null));
    const cuerpo = h('div', { class: 'h2d-cuerpo' });
    if (this.op.aviso) cuerpo.append(h('div', { class: 'h2d-aviso' }, '⚠ ', this.op.aviso));
    // plano ilustrado
    const zs = Hub2D.ZONAS.map((z) => ({ z, i: info(z) }));
    const svg = `<svg viewBox="0 0 544 320" class="h2d-plano" role="group" aria-label="Plano ilustrado del CES-07"><defs><pattern id="rej" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#2ab7bd" stroke-opacity=".12"/></pattern></defs><rect width="544" height="320" rx="14" fill="#0b1f26"/><rect width="544" height="320" rx="14" fill="url(#rej)"/>
      <g stroke="#2ab7bd" stroke-opacity=".5" stroke-width="3" fill="none"><path d="M174 109H200M174 195H200M344 175H362M270 86V116M344 50H362M99 148V160M99 230V244M174 275H440V234" stroke-dasharray="4 4"/></g>
      <ellipse cx="270" cy="175" rx="58" ry="40" fill="none" stroke="#E5A84B" stroke-width="2" stroke-dasharray="7 6" class="h2d-riel"/>
      ${zs.map(({ z, i }) => { const cls = i.hecho ? 'hecho' : i.libre ? (i.sig?.id === sig?.id ? 'sig' : 'libre') : 'bloq'; return `<g class="zona ${cls} ${this.zona2d === z.id ? 'sel' : ''}" data-z="${z.id}" tabindex="0" role="button" aria-label="${z.nombre}: ${i.hecho ? 'completada' : i.libre ? 'disponible' : 'bloqueada'}"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" ${z.sub ? 'stroke-dasharray="6 4"' : ''}/><text x="${z.x + z.w / 2}" y="${z.y + z.h / 2 - 4}" text-anchor="middle" class="zc">${z.codigo}</text><text x="${z.x + z.w / 2}" y="${z.y + z.h / 2 + 14}" text-anchor="middle" class="zn">${z.nombre}</text><text x="${z.x + z.w - 14}" y="${z.y + 20}" text-anchor="middle" class="zi">${i.hecho ? '✔' : i.libre ? '▶' : '🔒'}</text></g>`; }).join('')}
      <text x="12" y="312" font-size="10" fill="#B9C6C1" opacity=".7">Líneas punteadas: niveles inferiores · Anillo ámbar: circuito experimental</text></svg>`;
    const plano = h('div', { class: 'h2d-mapa', html: svg });
    plano.querySelectorAll<SVGGElement>('.zona').forEach((g) => { const ir = () => { a.clic(); this.zona2d = g.dataset.z!; this.pintar(); }; g.addEventListener('click', ir); g.addEventListener('keydown', (ev) => { if ((ev as KeyboardEvent).key === 'Enter' || (ev as KeyboardEvent).key === ' ') { ev.preventDefault(); ir(); } }); });
    // detalle de la zona elegida
    const z = Hub2D.ZONAS.find((q) => q.id === this.zona2d)!, zi = info(z);
    const det = h('section', { class: 'h2d-det' }, h('small', null, `${z.codigo} · ${z.sub ? 'NIVEL −1' : 'NIVEL 0'}`), h('h2', null, z.nombre), h('p', { class: 'h2d-narr' }, z.narr), this.instrumento(z.id));
    if (!zi.libre && !zi.hecho) det.append(h('p', { class: 'h2d-aviso' }, '🔒 Esta área sigue bloqueada: ', zi.its[0]?.motivo ?? 'completa el capítulo anterior.'));
    for (const g of zi.gs) { const lista = h('div', { class: 'h2d-lista' }); for (const it of g.items) {
      const est = it.hecho ? 'hecho' : it.libre ? 'libre' : 'bloq';
      lista.append(h('button', { type: 'button', class: `h2d-card ${est} ${sig?.id === it.id ? 'sig' : ''}`, disabled: it.libre ? null : true, onclick: () => { a.clic(); void it.run(); } }, h('span', { class: 'h2d-est' }, it.hecho ? '✔' : it.libre ? '▶' : '🔒'), h('span', { class: 'h2d-txt' }, h('b', null, it.titulo, it.opcional ? ' (opcional)' : ''), h('small', null, it.libre ? it.desc : `Bloqueado · ${it.motivo}`)))); }
      det.append(h('h3', null, g.grupo), lista); }
    cuerpo.append(h('p', { class: 'h2d-intro' }, 'Versión 2D de la investigación: las mismas actividades, la misma bitácora y el mismo progreso que en el mundo 3D, sin cargar WebGL. ', h('b', null, 'Todos los datos son simulados con fines educativos.'), sig ? ` Siguiente: ${sig.titulo}.` : ' Has completado todas las actividades esenciales.'), h('div', { class: 'h2d-dos' }, plano, det));
    this.el.replaceChildren(cab, cuerpo);
  }
}

const ctx2 = (c: CtxAsistente) => c.estado;
