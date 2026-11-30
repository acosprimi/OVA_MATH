/**
 * Escenas cinematográficas del CES-07 (guion: Documentacion/01_Guion_Narrativo.md). Cada plano combina cámara, acción en el mundo
 * 3D y voz. `texto` es a la vez el subtítulo y lo que se narra; la duración efectiva del plano se alarga si la voz necesita más tiempo.
 * El giro final (la identidad del protagonista) solo se revela en «revelacion».
 */
export type V3 = [number, number, number];
export type VozEscena = 'narrador' | 'nodo' | 'sistema' | 'grabacion' | 'mudo';
export interface Plano3 {
  dur: number; from: V3; to: V3; look: V3; look2?: V3; texto?: string; quien?: string; voz?: VozEscena; titulo?: string; accion?: string; negro?: [number, number];
}
const N = 'Narrador', S = 'Sistema', D = 'NODO-7', G = 'Grabación · su propia voz';

export const ESCENAS: Record<string, Plano3[]> = {
  /* Introducción y llegada al CES-07 */
  intro: [
    { dur: 5.5, from: [0, 3.2, 48], to: [0, 3.4, 44.5], look: [0, 4, 24], texto: 'SEÑAL RECIBIDA\nCES-07 · CENTRO EXPERIMENTAL SINÚ\nESTADO DEL ARCHIVO: SUSPENDIDO', quien: S, voz: 'sistema', negro: [1, 0] },
    { dur: 7, from: [-34, 22, 74], to: [-10, 11, 55], look: [0, 4, 24], look2: [0, 5, 20], texto: 'Hay lugares que no se abandonan: se detienen. El Centro Experimental Sinú lleva años en silencio, con su archivo cerrado y un circuito suspendido sobre el vacío.', quien: N, voz: 'narrador' },
    { dur: 6, from: [-9, 5, 50], to: [6, 3.2, 41], look: [0, 3, 24], texto: 'Esta noche, una señal atraviesa la lluvia. Llega a un dispositivo de identificación que todavía pertenece a uno de sus antiguos investigadores.', quien: N, voz: 'narrador' },
    { dur: 6.5, from: [0.7, 1.7, 35], to: [0.6, 1.68, 28], look: [0, 1.55, 37], look2: [0, 1.55, 30], texto: 'Usted no recuerda con claridad su última visita. Pero el edificio, de alguna manera, parece recordarle a usted.', quien: N, voz: 'narrador', accion: 'prota_camina' },
    { dur: 5, from: [3.4, 1.9, 45], to: [1.6, 1.8, 33], look: [0, 1.3, 33], look2: [0, 1.6, 27], texto: 'Credencial de investigación: dañada.\nAcceso: reconocido.', quien: S, voz: 'sistema' },
    { dur: 5.5, from: [0, 1.8, 27.5], to: [0, 2.6, 16], look: [0, 3, 10], look2: [0, 6, -5], texto: 'Portón desbloqueado. Bienvenido, investigador.', quien: S, voz: 'sistema', accion: 'abrir_porton' },
  ],

  /* Primera entrada al atrio: magnitud de la instalación, niveles y montaña rusa suspendida */
  nodo: [
    { dur: 7, from: [0, 2.4, 14.5], to: [0, 3.4, 9], look: [0, 6, -5], look2: [0, 7, -9], texto: 'El atrio central. Tres niveles de acero y cristal se levantan alrededor de un vacío que alguna vez estuvo lleno de movimiento.', quien: N, voz: 'narrador' },
    { dur: 7.5, from: [-13, 1.5, 9], to: [-13, 10, 5], look: [0, 3, -4], look2: [0, 9, -6], texto: 'Bajo sus pies, el sector técnico y el archivo. A nivel de calle, el laboratorio y el hangar. Arriba, la galería que conduce al núcleo de control.', quien: N, voz: 'narrador' },
    { dur: 9, from: [11, 9.5, 10.5], to: [-11, 9, -7], look: [0, 7.5, 0], look2: [0, 7, -9], texto: 'Y suspendido en el aire, un riel de acero que serpentea entre las vigas: un circuito experimental construido para convertir datos en movimiento.', quien: N, voz: 'narrador' },
    { dur: 5.5, from: [0.9, 1.75, 5.6], to: [0.5, 1.68, 6.4], look: [0, 1.6, 7.5], texto: 'Algo despierta cuando usted cruza el umbral.', quien: N, voz: 'narrador', accion: 'nodo_activa' },
    { dur: 5, from: [0, 2.6, 9.5], to: [1.5, 2.2, 5.8], look: [3, 1.4, 1.4], texto: 'Identificación detectada. Perfil: INVESTIGADOR.', quien: D, voz: 'nodo', accion: 'nodo_escaneo' },
    { dur: 6.5, from: [-2, 2.4, 3], to: [1.2, 3.2, 2], look: [0, 5.5, -5], look2: [0, 7.2, -5], texto: 'Historial incompleto. Siete registros ausentes. No puedo recuperarlos sin usted.', quien: D, voz: 'nodo' },
    { dur: 6, from: [0, 1.8, -0.5], to: [-2.5, 3.6, 1], look: [6, 7, 2], look2: [-8, 7, 4], texto: 'El circuito sigue suspendido. Inicie el diagnóstico en la consola central.', quien: D, voz: 'nodo' },
  ],

  /* Antes de usar el carrito por primera vez: circuito, plataforma y relación con los registros */
  circuito: [
    { dur: 7, from: [24, 7, 9], to: [31, 8, 5], look: [40, 4, 0], texto: 'El hangar experimental. Aquí el circuito deja de ser una idea y se convierte en acero.', quien: N, voz: 'narrador', accion: 'hangar_prep' },
    { dur: 7, from: [35.5, 5, 4.5], to: [37.8, 4.2, 2.6], look: [40.4, 3.7, 0.2], texto: 'La plataforma de salida. El carrito espera, inmóvil, el primer impulso.', quien: N, voz: 'narrador', accion: 'carrito_prep' },
    { dur: 8.5, from: [41, 5.5, -3], to: [34, 8.5, -6], look: [30, 7, -4], look2: [8, 7, -4], texto: 'Desde aquí el riel cruza el aire hasta el atrio. Su altura en cada punto no es un adorno: es el nivel registrado ese día.', quien: N, voz: 'narrador' },
    { dur: 7, from: [36.5, 5, 4.5], to: [38, 4.6, 3.6], look: [38.2, 4.1, 2.1], texto: 'Siete registros, siete alturas. Entre ellos, el riel solo estima. Aprenda a distinguir lo medido de lo supuesto.', quien: N, voz: 'narrador', accion: 'hangar_registros' },
  ],

  /* Transiciones entre capítulos (pantalla negra con título + narración) */
  cap1: [{ dur: 7, from: [0, 3, 10], to: [0, 3, 10], look: [0, 3, 0], negro: [1, 1], texto: 'CAPÍTULO 1 · LOS ARCHIVOS PERDIDOS\nCOMPLETADO', quien: N, voz: 'narrador', accion: '' }],
  cap2: [{ dur: 7, from: [0, 3, 10], to: [0, 3, 10], look: [0, 3, 0], negro: [1, 1], texto: 'CAPÍTULO 2 · LABORATORIO DE CALIBRACIÓN\nCOMPLETADO', quien: N, voz: 'narrador' }],
  cap3: [{ dur: 7, from: [0, 3, 10], to: [0, 3, 10], look: [0, 3, 0], negro: [1, 1], texto: 'CAPÍTULO 3 · CÁMARA HIDRÁULICA\nCOMPLETADO', quien: N, voz: 'narrador' }],
  cap4: [{ dur: 7, from: [0, 3, 10], to: [0, 3, 10], look: [0, 3, 0], negro: [1, 1], texto: 'CAPÍTULO 4 · MANTENIMIENTO\nCOMPLETADO', quien: N, voz: 'narrador' }],
  cap5: [{ dur: 7, from: [0, 3, 10], to: [0, 3, 10], look: [0, 3, 0], negro: [1, 1], texto: 'CAPÍTULO 5 · CIRCUITO EXPERIMENTAL\nCOMPLETADO', quien: N, voz: 'narrador' }],

  /* Activación del circuito (tras el mantenimiento) */
  hangar: [
    { dur: 7, from: [20, 3.5, 7.5], to: [30, 6, 3], look: [30, 3, -2], look2: [38, 3.5, 0], texto: 'La alimentación regresa. En el hangar, las luces se encienden una a una y la maquinaria despierta tras años de silencio.', quien: N, voz: 'narrador', accion: 'luces_hangar' },
    { dur: 6, from: [34, 6, 6], to: [38, 4.5, 4], look: [40.5, 3.6, 0], texto: 'Circuito experimental disponible. Acceda a la plataforma de salida.', quien: D, voz: 'nodo', accion: 'hangar_prep' },
  ],

  /* Revelación de la identidad (cinemática especialmente cuidada) */
  revelacion: [
    { dur: 6, from: [0, 6.6, -13], to: [0, 6.3, -17], look: [0, 6, -20], texto: 'En el corazón del núcleo, un historial restringido espera desde hace años. Solo se abre con paciencia, con datos… y con una verdad.', quien: N, voz: 'narrador', accion: 'historial_abre' },
    { dur: 5, from: [2.2, 6.2, -17.5], to: [-1.5, 6.4, -18], look: [0, 6.1, -20], texto: 'Historial de cierre desbloqueado. Reproduciendo grabación.', quien: D, voz: 'nodo' },
    { dur: 7.5, from: [-1.5, 6.4, -18], to: [1.2, 6.9, -17], look: [0, 7, -26.7], texto: '«Si este registro ha sido recuperado, significa que alguien logró reconstruir la serie original y verificar el circuito.»', quien: G, voz: 'grabacion' },
    { dur: 9, from: [0, 6.3, -18.6], to: [-0.8, 6.5, -18], look: [0, 7, -26.7], texto: '«La representación anterior alteraba la percepción de los datos: la escala vertical cambiaba entre segmentos y el suavizado del recorrido no conservaba correctamente algunos valores.»', quien: G, voz: 'grabacion' },
    { dur: 7, from: [0, 6.6, -16.5], to: [0, 6.3, -18.6], look: [0, 6.1, -21.2], texto: 'ORDEN DE SUSPENSIÓN · CES-07\nAutoriza: investigador responsable de validación\nCredencial: ID-0417', quien: 'Registro oficial', voz: 'sistema', accion: 'mostrar_orden' },
    { dur: 9.5, from: [0, 6.3, -18.6], to: [0.6, 6.2, -19.2], look: [0, 6.1, -21.2], texto: '«No podía permitir que el sistema siguiera funcionando mientras existieran diferencias entre los registros y su representación. Decidí detenerlo y conservar los datos originales para una auditoría posterior.»', quien: G, voz: 'grabacion' },
    { dur: 6, from: [0, 5.9, -18.4], to: [0, 6.1, -17.4], look: [0, 6.05, -16.1], texto: 'Y entonces la voz que escucha deja de pertenecerle a un desconocido.', quien: N, voz: 'narrador', accion: 'prota_cara' },
    { dur: 4.5, from: [0, 6.2, -14.5], to: [0, 6.3, -15.5], look: [0, 5.6, -20], texto: 'Usted ordenó el cierre.', quien: N, voz: 'narrador' },
    { dur: 6.5, from: [0, 6.3, -15.5], to: [0, 6.8, -16.5], look: [0, 6.2, -20.5], texto: 'HISTORIAL RECUPERADO.\nRESPONSABLE IDENTIFICADO: USTED.', quien: D, voz: 'nodo', accion: 'responsable' },
  ],

  /* Epílogo */
  epilogo: [
    { dur: 6.5, from: [0, 6.4, -15], to: [0, 6.6, -17], look: [0, 6.5, -23], texto: 'Modo seguro activado. Restableciendo sistemas del complejo.', quien: D, voz: 'nodo', accion: 'luces_progresivas' },
    { dur: 8.5, from: [0, 6.6, -17], to: [-0.5, 7.2, -14], look: [0, 7, -26.7], texto: '«Los datos no cuentan necesariamente la historia que queremos ver. Debemos aprender a interpretarlos correctamente.»', quien: 'Su registro personal', voz: 'grabacion' },
    { dur: 7, from: [-1.5, 5.8, -17.6], to: [-1, 6, -16.9], look: [0, 6.05, -16.1], texto: 'Descubrir la verdad no cierra la historia: se la devuelve a quien sabe leerla.', quien: N, voz: 'narrador' },
    { dur: 7.5, from: [-2, 6.9, -14], to: [-1, 7.6, -12.3], look: [7.7, 7, -19], texto: 'SESIÓN 08\nESTADO: SIN CLASIFICAR', quien: 'Archivo no incluido en los registros recuperados', voz: 'sistema', accion: 'sesion08' },
    { dur: 6, from: [-1, 7.6, -12.3], to: [0, 9, -8], look: [7.7, 7, -19], look2: [0, 8, -26], texto: 'Pero en los archivos del CES-07 siempre queda una sesión más por abrir.', quien: N, voz: 'narrador' },
  ],
};

/** Nombres legibles para el selector de cinemáticas del modo de pruebas. */
export const NOMBRES_ESCENA: Record<string, string> = {
  intro: 'Introducción y llegada al CES-07', nodo: 'Primera entrada al atrio', circuito: 'Presentación del circuito (antes del carrito)',
  cap1: 'Transición · Capítulo 1', cap2: 'Transición · Capítulo 2', cap3: 'Transición · Capítulo 3', cap4: 'Transición · Capítulo 4', cap5: 'Transición · Capítulo 5',
  hangar: 'Activación del circuito', revelacion: 'Revelación', epilogo: 'Epílogo',
};
