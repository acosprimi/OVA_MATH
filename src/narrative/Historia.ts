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
      'Nota técnica: el riel es una <b>representación</b> de los registros. Para que sea fiable, la altura debe corresponder al nivel con <b>la misma escala en todo el recorrido</b>.',
      'Pendiente (sin firmar): «verificar escala y ubicación de los puntos antes de reactivar».',
    ], pista: 'escala',
  },
  ar_doc1: {
    titulo: 'Memorando de cierre', origen: 'Archivador A · AR-01', sello: 'NO REACTIVAR',
    parrafos: [
      '<b>No reactivar el circuito sin comprobar la escala y la ubicación de los puntos.</b>',
      'La suspensión del CES-07 fue ordenada con una credencial de nivel de validación. El motivo permanece sellado hasta una auditoría.',
      'Los registros originales se conservan en este archivo. <i>Nada debe borrarse.</i>',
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
      'No puedo completar el historial. Ese registro solo se abre desde el Núcleo.',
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

/* ---------------- Escenas cinematográficas ---------------- */
export type V3 = [number, number, number];
export interface Plano3 { dur: number; from: V3; to: V3; look: V3; look2?: V3; texto?: string; quien?: string; titulo?: string; accion?: string; negro?: [number, number] }
export const ESCENAS: Record<string, Plano3[]> = {
  intro: [
    { dur: 5, from: [0, 3.2, 48], to: [0, 3.4, 44.5], look: [0, 4, 24], texto: 'SEÑAL RECIBIDA\nCES-07 · CENTRO EXPERIMENTAL SINÚ\nESTADO DEL ARCHIVO: SUSPENDIDO', quien: 'Sistema', negro: [1, 0] },
    { dur: 5.5, from: [-9, 5, 50], to: [6, 3.2, 41], look: [0, 3, 24], texto: 'Años después, una señal llega a un dispositivo de identificación que todavía pertenece a uno de sus antiguos investigadores.', quien: 'Narración' },
    { dur: 5.5, from: [3.4, 1.9, 45], to: [1.6, 1.8, 36], look: [0, 1.3, 33], look2: [0, 1.6, 27], texto: 'Credencial de investigación: dañada.\nAcceso: reconocido.', quien: 'Portón CES-07', accion: 'prota_camina' },
    { dur: 5, from: [0, 1.8, 27.5], to: [0, 2.6, 16], look: [0, 3, 10], look2: [0, 6, -5], texto: 'Portón desbloqueado. Bienvenido, investigador.', quien: 'Portón CES-07', accion: 'abrir_porton' },
  ],
  nodo: [
    { dur: 5, from: [0, 2.6, 9.5], to: [1.5, 2.2, 5.8], look: [3, 1.4, 1.4], texto: 'Identificación detectada. Perfil: INVESTIGADOR.', quien: 'NODO-7', accion: 'nodo_activa' },
    { dur: 6, from: [-2, 2.4, 3], to: [1.2, 3.2, 2], look: [0, 5.5, -5], look2: [0, 7.2, -5], texto: 'Historial incompleto. Siete registros ausentes. No puedo recuperarlos sin usted.', quien: 'NODO-7' },
    { dur: 5.5, from: [0, 1.8, -0.5], to: [-2.5, 3.6, 1], look: [6, 7, 2], look2: [-8, 7, 4], texto: 'El circuito sigue suspendido en el aire. Inicie el diagnóstico en la consola central.', quien: 'NODO-7' },
  ],
  hangar: [
    { dur: 5, from: [20, 3.5, 7.5], to: [30, 6, 3], look: [30, 3, -2], look2: [38, 3.5, 0], texto: 'Alimentación restablecida. Modo de diagnóstico activo.', quien: 'Sistema', accion: 'luces_hangar' },
    { dur: 4.5, from: [34, 6, 6], to: [38, 4.5, 4], look: [40.5, 3.6, 0], texto: 'Circuito experimental disponible. Acceda a la plataforma de salida.', quien: 'NODO-7' },
  ],
  revelacion: [
    { dur: 4.5, from: [0, 6.6, -14], to: [0, 6.3, -17], look: [0, 6, -20], texto: 'Historial de cierre desbloqueado. Reproduciendo grabación.', quien: 'NODO-7', accion: 'historial_abre' },
    { dur: 7, from: [2.2, 6.2, -17.5], to: [-1.5, 6.4, -18], look: [0, 6.1, -20], texto: '«Si este registro ha sido recuperado, significa que alguien logró reconstruir la serie original y verificar el circuito.»', quien: 'Grabación · su propia voz' },
    { dur: 8, from: [-1.5, 6.4, -18], to: [1.2, 6.9, -17], look: [0, 7, -26.7], texto: '«La representación anterior alteraba la percepción de los datos: la escala vertical cambiaba entre segmentos y el suavizado del recorrido no conservaba correctamente algunos valores.»', quien: 'Grabación · su propia voz' },
    { dur: 5.5, from: [0, 6.6, -16.5], to: [0, 6.3, -18.6], look: [0, 6.1, -21.2], texto: 'ORDEN DE SUSPENSIÓN · CES-07\nAutoriza: investigador responsable de validación\nCredencial: ID-0417', quien: 'Registro oficial', accion: 'mostrar_orden' },
    { dur: 8, from: [0, 6.3, -18.6], to: [0.6, 6.2, -19.2], look: [0, 6.1, -21.2], texto: '«No podía permitir que el sistema siguiera funcionando mientras existieran diferencias entre los registros y su representación. Decidí detenerlo y conservar los datos originales para una auditoría posterior.»', quien: 'Grabación · su propia voz' },
    { dur: 4, from: [0, 6.2, -14.5], to: [0, 6.3, -15.5], look: [0, 5.6, -20], texto: 'Usted ordenó el cierre.', quien: 'Usted' },
    { dur: 5.5, from: [0, 6.3, -15.5], to: [0, 6.8, -16.5], look: [0, 6.2, -20.5], texto: 'HISTORIAL RECUPERADO.\nRESPONSABLE IDENTIFICADO: USTED.', quien: 'NODO-7', accion: 'responsable' },
  ],
  epilogo: [
    { dur: 5.5, from: [0, 6.4, -15], to: [0, 6.6, -17], look: [0, 6.5, -23], texto: 'Modo seguro activado. Restableciendo sistemas del complejo.', quien: 'NODO-7', accion: 'luces_progresivas' },
    { dur: 8, from: [0, 6.6, -17], to: [-0.5, 7.2, -14], look: [0, 7, -26.7], texto: '«Los datos no cuentan necesariamente la historia que queremos ver. Debemos aprender a interpretarlos correctamente.»', quien: 'Su registro personal' },
    { dur: 6.5, from: [-2, 6.9, -14], to: [-1, 7.6, -12.3], look: [7.7, 7, -19], texto: 'SESIÓN 08\nESTADO: SIN CLASIFICAR', quien: 'Archivo no incluido en los registros recuperados', accion: 'sesion08' },
  ],
};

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
  if (!e.flag('ch1')) return ch(1, { ar_org: ['Recupera y organiza los siete registros (Terminal 1).', 'archivo', 'ar_term1'], ar_cmp: ['Compara la tabla con la representación antigua (Terminal 2).', 'archivo', 'ar_term2'], ar_est: ['Distingue registros de estimaciones (Terminal 3).', 'archivo', 'ar_term3'] }, 'Archivo (AR-01): ')!;
  if (!e.flag('ch2')) return { clave: 'lab_mesa', texto: 'Laboratorio (LB-02): reconstruye la gráfica en la mesa de trazado.', zona: 'laboratorio', objetivoId: 'lb_mesa' };
  if (!e.flag('ch3')) return ch(3, { hid_1: ['Experimenta con una serie creciente.', 'camara', 'hid_consola'], hid_2: ['Experimenta con un tramo horizontal.', 'camara', 'hid_consola'], hid_3: ['Construye una serie con inicio y fin iguales.', 'camara', 'hid_consola'] }, 'Cámara hidráulica (CH-03): ')!;
  if (!e.flag('ch4')) return ch(4, { mt_clas: ['Clasifica las variaciones.', 'mantenimiento', 'mt_panel'], mt_mod: ['Reconstruye la secuencia de módulos.', 'mantenimiento', 'mt_panel'], mt_may: ['Identifica el mayor aumento.', 'mantenimiento', 'mt_panel'] }, 'Mantenimiento (MT-04): ')!;
  if (!e.flag('ch5')) return { clave: e.hecha('rec_guiado') ? 'rec_refl' : 'rec_guiado', texto: e.hecha('rec_guiado') ? 'Hangar (HG-05): responde las preguntas de la consola del circuito.' : 'Hangar (HG-05): realiza el recorrido guiado del circuito.', zona: 'hangar', objetivoId: e.hecha('rec_guiado') ? 'hg_consola' : 'carrito' };
  if (!e.flag('ch6')) { const a = sig(['nuc_val', 'nuc_final'])!; return a === 'nuc_val' ? { clave: a, texto: 'Núcleo (NC-07): valida la serie en la consola de validación.', zona: 'nucleo', objetivoId: 'nc_val' } : { clave: a, texto: 'Núcleo (NC-07): realiza la verificación final.', zona: 'nucleo', objetivoId: 'nc_final' }; }
  if (!e.flag('historial')) return { clave: 'historial', texto: 'Núcleo (NC-07): abre el historial restringido.', zona: 'nucleo', objetivoId: 'nc_historial' };
  return { clave: 'fin', texto: 'Investigación completada. Revisa tu informe o explora libremente.', zona: 'atrio', objetivoId: 'consola_central' };
}

/* ---------------- Ayuda de NODO-7 en tres niveles (opcional, no resuelve) ---------------- */
export const AYUDA_NODO: Record<string, [string, string, string]> = {
  diag: ['Estás en el atrio. La consola central abre el diagnóstico.', 'Acércate a la consola central y pulsa «Examinar».', 'El diagnóstico no ofrece pistas: es tu punto de partida.'],
  ar_org: ['La Terminal 1 está en la pared norte del archivo.', 'Primero identifica las variables; luego coloca cada tarjeta en el día que le corresponde.', 'Cada tarjeta indica su día: guíate por el orden de la semana.'],
  ar_cmp: ['La Terminal 2 compara la tabla con la gráfica antigua.', 'Lee cada valor de la tabla y busca el punto que no coincide en la gráfica.', 'Fíjate en el punto que está más alto de lo que indica su fila.'],
  ar_est: ['La Terminal 3 revisa la integridad de los datos.', 'Mueve la sonda por la gráfica: ¿en qué posiciones coincide con un registro?', 'Solo hay siete registros medidos; lo demás es una estimación.'],
  lab_mesa: ['La mesa de trazado está en el centro del laboratorio.', 'Avanza por pestañas: variables, escala, puntos, unión y verificación.', 'En la escala, todos los intervalos deben medir lo mismo y cubrir de 2,4 a 3,6 m.'],
  hid_1: ['La consola hidráulica está al fondo de la cámara.', 'Predice primero; luego mueve los depósitos y observa la gráfica.', 'Una serie creciente exige que cada valor sea mayor que el anterior.'],
  hid_2: ['Usa la misma consola, experimento 2.', 'Un tramo horizontal aparece cuando dos valores consecutivos son iguales.', 'Iguala dos depósitos vecinos y mira la línea entre ellos.'],
  hid_3: ['Experimento 3 de la consola.', 'El primer y el último depósito deben tener el mismo valor, pero los intermedios pueden cambiar.', 'Sube o baja los depósitos centrales sin tocar el primero ni el último.'],
  mt_clas: ['El panel eléctrico está en la pared norte de mantenimiento.', 'Calcula cada diferencia: valor final − valor inicial.', 'Si la diferencia es positiva, aumenta; si es negativa, disminuye; si es cero, no cambia.'],
  mt_mod: ['Continúa en el mismo panel.', 'Los módulos van en el orden cronológico de los intervalos.', 'El primer módulo corresponde a Lunes → Martes.'],
  mt_may: ['Último paso del panel.', 'Compara las diferencias de los intervalos que aumentan.', 'El mayor aumento tiene la mayor diferencia positiva.'],
  rec_guiado: ['El carrito espera en la plataforma de salida del hangar.', 'Sube por la escalera norte de la plataforma y pulsa «Subir al carrito».', 'En el recorrido puedes pausar y cambiar de cámara sin reiniciar.'],
  rec_refl: ['Responde en la consola del circuito.', 'Piensa en lo que viste en tramos que suben y que bajan.', 'Recuerda: solo hay siete valores medidos.'],
  nuc_val: ['La consola de validación está en el Núcleo, a la izquierda.', 'Usa la tabla y la bitácora: máximo, mínimo, rango, variación neta y tasa media.', 'La tasa media es la variación neta dividida entre los días transcurridos (6).'],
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
  'Sinú Quest · El misterio de los siete registros',
  'Objeto Virtual de Aprendizaje 3D · Interpretación y análisis de datos mediante gráficas (grado décimo)',
  'Diseño y dirección del proyecto: repositorio OVA_MATH',
  'Motor 3D: Three.js · Lenguaje: TypeScript · Compilación: Vite (HTML único autónomo)',
  'Modelos, texturas, sonidos y música: generados por código para este proyecto (sin recursos de terceros)',
  'Datos matemáticos: serie simulada con fines educativos. No representa mediciones reales del río Sinú ni permite pronósticos hidrológicos.',
];
