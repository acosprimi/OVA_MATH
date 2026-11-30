import type { Estado } from '../core/Estado';

/** Contenido narrativo estructurado (Doc. 1, Doc. 4 §12): documentos, escenas, objetivos, ayudas y créditos. */
export interface Doc { titulo: string; origen: string; parrafos: string[]; pista?: string; sello?: string }

export const DOCUMENTOS: Record<string, Doc> = {
  vest_credencial: {
    titulo: 'Credencial de investigación', origen: 'Dispositivo de identificación · Recepción', sello: 'DAÑADA',
    parrafos: [
      '<b>CES-07 · Centro Experimental Sinú.</b> Credencial de investigación <b>ID-0417</b>.',
      'Estado del chip: <b>dañado</b> (lectura parcial). Nivel de acceso: <b>Investigador responsable de validación</b>.',
      'El portón no le trató como a un visitante: el sistema le reconoció como <i>investigador</i>. Usted no recuerda con claridad su última sesión aquí.',
    ], pista: 'cred',
  },
  gal_doc: {
    titulo: 'Consola de supervisión · Galería', origen: 'Atrio · Nivel +1',
    parrafos: [
      'Desde esta galería se supervisaba el paso del carrito por el vacío central del atrio.',
      'Nota técnica: el riel es una <b>representación</b> de los registros, con tres propósitos: <b>científico</b> (validar que datos y representación coincidan), <b>educativo</b> (sentir una gráfica) y de <b>acceso</b> (la prueba completa abre el historial restringido). Altura = nivel; avance = tiempo; el desplazamiento lateral es solo diseño arquitectónico.',
      'Para que sea fiable, la altura debe corresponder al nivel con <b>la misma escala en todo el recorrido</b>. La velocidad del carrito no es la tasa de cambio de los datos.',
      'Pendiente (sin firmar): «verificar escala y ubicación de los puntos antes de reactivar».',
    ], pista: 'escala',
  },
  ar_doc1: {
    titulo: 'Memorando de cierre', origen: 'Archivador A · AR-01', sello: 'NO REACTIVAR',
    parrafos: [
      '<b>No reactivar el circuito sin comprobar la escala y la ubicación de los puntos.</b>',
      'La suspensión del CES-07 fue ordenada con una credencial de nivel de validación. El motivo permanece sellado hasta una auditoría.',
      'Los registros originales no se perdieron: se conservan <b>aislados y protegidos</b> en este archivo. <i>Nada debe borrarse.</i>',
    ], pista: 'orden',
  },
  ar_doc2: {
    titulo: 'Hoja de campo (fragmento)', origen: 'Archivador B · AR-01',
    parrafos: [
      'Registro diario de <b>nivel simulado</b> en <b>metros</b>, de lunes a domingo. Algunos archivos llegaron desordenados.',
      '<b>Recuerde:</b> solo existen siete valores medidos. Lo que haya «entre» dos días no se registró: es una estimación.',
      'Aviso del sistema: datos simulados con fines educativos; no son mediciones reales del río Sinú.',
    ],
  },
  lb_doc1: {
    titulo: 'Registro de calibración', origen: 'Consola de calibración · LB-02',
    parrafos: [
      'Prueba de la representación antigua: la escala vertical <b>cambia a partir del miércoles</b> y el punto del jueves está desplazado respecto de la tabla.',
      'Informe firmado por la Dra. E. Salcedo. Validación: <b>ID-04··</b> (firma parcialmente borrada).',
      'Conclusión provisional: el circuito representaba mal la serie, aunque «se veía bien».',
    ],
  },
  lb_doc2: {
    titulo: 'Grabación de la Dra. Elena Salcedo', origen: 'Consola de grabaciones · LB-02', sello: 'AUDIO · TRANSCRIPCIÓN',
    parrafos: [
      '«Llevo semanas diciéndole al equipo que la gráfica no coincide con la tabla. Una gráfica puede parecer correcta y aun así representar mal los datos.»',
      '«El investigador de validación fue el primero en verlo. Pidió congelar todo hasta una auditoría. Nadie quiso escucharlo… hasta ahora.»',
      '«Si alguien oye esto: compruebe los ejes y la escala antes de creer en la curva.»',
    ], pista: 'elena',
  },
  lb_pantalla: {
    titulo: 'Gráfica antigua (no válida)', origen: 'Pantalla de la pared norte · LB-02',
    parrafos: [
      'Sin título de ejes, sin unidades y con la escala vertical distinta en cada tramo. El punto del jueves queda más arriba de lo que indica la tabla.',
      'Esta es la representación que fue retirada. <b>No debe usarse para tomar conclusiones.</b>',
    ],
  },
  hid_doc: {
    titulo: 'Informe de la cámara hidráulica', origen: 'Escritorio · CH-03',
    parrafos: [
      '<b>Un valor aislado no basta para describir una serie.</b> El equipo necesitaba validar el comportamiento completo de los registros.',
      'Dos series pueden tener el mismo valor inicial y final y comportarse de forma muy distinta entre medias. Por eso se comparan los cambios, no solo los extremos.',
      'Los registros originales permanecen protegidos: aquí solo se experimenta con series hipotéticas.',
    ],
  },
  mt_doc: {
    titulo: 'Registro de energía', origen: 'Banco de trabajo · MT-04', sello: 'CORTE MANUAL',
    parrafos: [
      'Corte manual de la alimentación del circuito, ejecutado desde el Núcleo (NC-07) con <b>credencial de nivel 3</b>.',
      'Credencial registrada: <b>ID-0417</b>. Es la misma credencial que esta mañana volvió a abrir el portón principal.',
    ], pista: 'energia',
  },
  hg_nota: {
    titulo: 'Nota manuscrita', origen: 'Escritorio de campo · HG-05',
    parrafos: [
      '«Si algo sale mal: guardar los datos originales. Que nadie borre la serie. Que nadie reactive el circuito sin auditoría.»',
      'La letra le resulta extrañamente familiar… coincide con las anotaciones de su propia libreta.',
    ], pista: 'nota',
  },
  llegada: {
    titulo: 'Registro de cierre', origen: 'Plataforma de llegada · Galería', sello: 'RESTRINGIDO',
    parrafos: [
      '<b>Cierre del CES-07 autorizado</b> por el investigador responsable de validación.',
      'Credencial verificada: <b>ID-0417</b>. Coincidencia con el portador actual: <b>SÍ</b>.',
      'El historial completo está restringido y se encuentra en el Núcleo de control (NC-07).',
    ], pista: 'cierre',
  },
  nodo_log: {
    titulo: 'Registro de NODO-7', origen: 'Unidad de mantenimiento',
    parrafos: [
      'Acceso reconocido: portador = <b>ID-0417</b>.',
      'Fragmento recuperado: «el último comando enviado a mi unidad provino de este mismo perfil».',
      'Protocolo de recuperación SINÚ-07: se activó solo, al cumplirse sus condiciones, y exige un auditor con credencial de validación. Por eso envié la señal con su credencial.',
      'No puedo completar el historial. Ese registro solo se abre desde el Núcleo, tras validar el circuito.',
    ], pista: 'nodo',
  },
};

export const PISTAS_TOTAL = ['cred', 'escala', 'orden', 'elena', 'energia', 'nota', 'cierre', 'nodo'];
export const PISTAS_TEXTO: Record<string, string> = {
  cred: 'El sistema le reconoció como investigador, no como visitante.',
  escala: 'La escala debía comprobarse antes de reactivar el circuito.',
  orden: 'Una credencial de validación ordenó la suspensión.',
  elena: 'El investigador de validación fue el primero en ver el error.',
  energia: 'El corte manual usó la credencial ID-0417 (la de su portón).',
  nota: 'La nota «guardar los datos originales» tiene su propia letra.',
  cierre: 'El registro de cierre coincide con la credencial del portador.',
  nodo: 'NODO-7 recibió su último comando de este mismo perfil.',
};

/* Escenas cinematográficas: ver narrative/Escenas.ts */
export { ESCENAS, NOMBRES_ESCENA } from './Escenas';
export type { Plano3, V3, VozEscena } from './Escenas';

/* ---------------- Objetivos ---------------- */
export interface Objetivo { clave: string; texto: string; zona: string; objetivoId: string }
export function objetivoActual(e: Estado): Objetivo {
  const sig = (acts: string[]) => acts.find((a) => !e.hecha(a));
  if (!e.flag('diag')) return { clave: 'diag', texto: 'Realiza el diagnóstico inicial en la consola central del atrio.', zona: 'atrio', objetivoId: 'consola_central' };
  const ch = (n: number, acts: Record<string, [string, string, string]>, intro: string) => {
    const a = sig(Object.keys(acts)); if (!a) return null;
    const [texto, zona, objetivoId] = acts[a]!;
    return { clave: a, texto: intro + texto, zona, objetivoId };
  };
  if (!e.flag('ch1')) return ch(1, { ar_org: ['recupera y organiza los siete módulos de datos (Terminal 1).', 'archivo', 'ar_term1'] }, 'Archivo (AR-01): ')!;
  if (!e.flag('ch2')) return { clave: 'lab_mesa', texto: 'Laboratorio (LB-02): construye la gráfica en la mesa de trazado.', zona: 'laboratorio', objetivoId: 'lb_mesa' };
  if (!e.flag('ch3')) return ch(3, { hid_1: ['controla las válvulas y produce las tres tendencias.', 'camara', 'hid_consola'] }, 'Cámara hidráulica (CH-03): ')!;
  if (!e.flag('ch4')) return ch(4, { mt_mod: ['repara el mecanismo colocando los módulos de variación.', 'mantenimiento', 'mt_panel'] }, 'Mantenimiento (MT-04): ')!;
  if (!e.flag('ch5')) return { clave: 'rec_guiado', texto: 'Hangar (HG-05): realiza el recorrido guiado del circuito e interpreta la gráfica.', zona: 'hangar', objetivoId: 'carrito' };
  if (!e.flag('ch6')) { const a = sig(['nuc_val', 'nuc_final'])!; return a === 'nuc_val' ? { clave: a, texto: 'Núcleo (NC-07): compara las evidencias y detecta las inconsistencias.', zona: 'nucleo', objetivoId: 'nc_val' } : { clave: a, texto: 'Núcleo (NC-07): realiza la verificación final.', zona: 'nucleo', objetivoId: 'nc_final' }; }
  if (!e.flag('historial')) return { clave: 'historial', texto: 'Núcleo (NC-07): abre el historial restringido.', zona: 'nucleo', objetivoId: 'nc_historial' };
  return { clave: 'fin', texto: 'Investigación completada. Revisa tu informe o explora libremente.', zona: 'atrio', objetivoId: 'consola_central' };
}

/* ---------------- Ayuda de NODO-7 en tres niveles (opcional, no resuelve) ---------------- */
export const AYUDA_NODO: Record<string, [string, string, string]> = {
  diag: ['Estás en el atrio. La consola central abre el diagnóstico.', 'Acércate a la consola central y pulsa «Examinar».', 'El diagnóstico no ofrece pistas: es tu punto de partida.'],
  ar_org: ['La Terminal 1 está en la pared norte del archivo.', 'Toca una tarjeta y luego la posición donde va: cada acierto restaura un espacio del tablero.', 'Cada tarjeta indica su día: guíate por el orden de la semana (lunes a domingo).'],
  ar_cmp: ['La Terminal 2 compara la tabla con la gráfica antigua (práctica opcional).', 'Lee cada valor de la tabla y busca el punto que no coincide en la gráfica.', 'Fíjate en el punto que está más alto de lo que indica su fila.'],
  ar_est: ['La Terminal 3 revisa la integridad de los datos (práctica opcional).', 'Mueve la sonda por la gráfica: ¿en qué posiciones coincide con un registro?', 'Solo hay siete registros medidos; lo demás es una estimación.'],
  lab_mesa: ['La mesa de trazado está en el centro del laboratorio.', 'Arrastra el punto de cada día hasta la altura de su registro; el brazo lo marca en el tablero 3D.', 'La cuadrícula marca saltos de 0,1 m; los botones ± o el valor escrito afinan el ajuste.'],
  lab_extra: ['Práctica opcional en la misma mesa.', 'Primero elige la escala; luego compara tu gráfica con la antigua.', 'Una escala válida cubre todos los valores con separaciones iguales.'],
  hid_1: ['La consola hidráulica está al fondo de la cámara.', 'Mueve las válvulas de los depósitos y mira la gráfica y los depósitos 3D responder.', 'La lista de condiciones (✔/✖) te dice lo que falta; ninguna manipulación cuenta como error.'],
  hid_2: ['Experimento opcional de la misma consola.', 'Un tramo horizontal aparece cuando dos valores consecutivos son iguales.', 'Iguala dos depósitos vecinos y mira la línea entre ellos.'],
  hid_3: ['Experimento opcional de la misma consola.', 'El primer y el último depósito deben tener el mismo valor, pero los intermedios pueden cambiar.', 'Sube o baja los depósitos centrales sin tocar el primero ni el último.'],
  mt_mod: ['El panel eléctrico está en la pared norte de mantenimiento.', 'Cada módulo guarda la variación de un intervalo: colócalos en el orden de la serie.', 'El primer módulo corresponde a Lunes → Martes (+0,4 m).'],
  mt_clas: ['Práctica opcional en el mismo panel.', 'Calcula cada diferencia: valor final − valor inicial.', 'Si la diferencia es positiva, aumenta; si es negativa, disminuye; si es cero, no cambia.'],
  rec_guiado: ['El carrito espera en la plataforma de salida del hangar.', 'Sube por la escalera norte de la plataforma y pulsa «Subir al carrito».', 'Durante el recorrido puedes pausar, cambiar de cámara y responder a los avisos del riel.'],
  rec_refl: ['Práctica opcional en la consola del circuito.', 'Piensa en lo que viste en tramos que suben y que bajan.', 'Recuerda: solo hay siete valores medidos.'],
  nuc_val: ['La consola de validación está en el Núcleo, a la izquierda.', 'Compara las dos restauraciones con la tabla y marca los puntos desplazados.', 'Luego confirma rango y variación neta, y evalúa la afirmación del historial con evidencias.'],
  nuc_practica: ['Práctica opcional en la misma consola.', 'Extremos, tasa media y conclusión escrita para tu docente.', 'La tasa media es la variación neta dividida entre los días transcurridos (6).'],
  nuc_final: ['La verificación final está a la derecha de la consola de validación.', 'Son retos equivalentes a los del diagnóstico, con otra serie.', 'No hay pistas aquí, pero la bitácora sigue disponible.'],
  historial: ['El historial restringido está en el pedestal central del Núcleo.', 'Acércate y pulsa «Examinar».', 'Ya has reunido las pruebas necesarias.'],
  fin: ['Has completado la investigación.', 'Abre el informe desde el menú de pausa.', 'Puedes exportar el informe para tu docente.'],
};

export const PUERTAS: Record<string, { motivo: string; abre: (e: Estado) => boolean; etiqueta: string }> = {
  porton: { motivo: 'Portón en espera de identificación.', abre: (e) => e.flag('intro'), etiqueta: 'Portón principal' },
  ar: { motivo: 'AR-01 bloqueada: completa el diagnóstico inicial.', abre: (e) => e.flag('diag'), etiqueta: 'Puerta AR-01' },
  lb: { motivo: 'LB-02 bloqueado: recupera los registros del archivo (Capítulo 1).', abre: (e) => e.flag('ch1'), etiqueta: 'Acceso LB-02' },
  ch: { motivo: 'CH-03 bloqueada: reconstruye la gráfica en el laboratorio (Capítulo 2).', abre: (e) => e.flag('ch2'), etiqueta: 'Puerta CH-03' },
  mt: { motivo: 'MT-04 bloqueada: completa los experimentos de la cámara (Capítulo 3).', abre: (e) => e.flag('ch3'), etiqueta: 'Puerta MT-04' },
  hgi: { motivo: 'Acceso industrial sin energía: restaura el mantenimiento (Capítulo 4).', abre: (e) => e.flag('ch4'), etiqueta: 'Acceso industrial' },
  hg: { motivo: 'HG-05 sin energía: restaura el mantenimiento (Capítulo 4).', abre: (e) => e.flag('ch4'), etiqueta: 'Acceso HG-05' },
  nc: { motivo: 'NC-07 restringido: completa el recorrido del circuito (Capítulo 5).', abre: (e) => e.flag('ch5'), etiqueta: 'Acceso NC-07' },
};

/** Id de interactivo de puerta → id de puerta física. */
export const PUERTA_DE: Record<string, string> = { puerta_porton: 'porton', puerta_ar: 'ar', puerta_lb: 'lb', puerta_ch: 'ch', puerta_mt: 'mt', puerta_hgi: 'hgi', puerta_hg: 'hg', puerta_hg2: 'hg', puerta_nc: 'nc' };

export const CREDITOS = [
  'Sinú Quest — El misterio de los siete registros',
  'Desarrollado por Acosprimi Polo Romero',
  'Objeto Virtual de Aprendizaje 3D · Interpretación y análisis de datos mediante gráficas (grado décimo)',
  'Motor 3D: Three.js (MIT) · Lenguaje: TypeScript · Compilación: Vite (HTML único autónomo)',
  'Modelos, texturas, sonidos y música: generados por código para este proyecto',
  'Recursos educativos externos: pertenecen a sus autores y plataformas; conservan su licencia original.',
  'Datos matemáticos: serie simulada con fines educativos. No representa mediciones reales del río Sinú ni permite pronósticos hidrológicos.',
];
