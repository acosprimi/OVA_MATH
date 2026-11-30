/**
 * Escenas cinematográficas del CES-07 (guion: Documentacion/01_Guion_Narrativo.md). Cada plano combina cámara, acción en el mundo
 * 3D y voz. `texto` es a la vez el subtítulo y lo que se narra; la duración efectiva del plano se ajusta a la voz (ritmo ≈ 1.0).
 * Pausas cortas y planos breves: la historia avanza con ritmo de aventura (el botón «Saltar cinemática» sigue disponible).
 * El giro final (la identidad del protagonista) solo se revela en «revelacion».
 */
export type V3 = [number, number, number];
export type VozEscena = 'narrador' | 'nodo' | 'sistema' | 'grabacion' | 'mudo';
export interface Plano3 {
  dur: number; from: V3; to: V3; look: V3; look2?: V3; texto?: string; quien?: string; voz?: VozEscena; titulo?: string; accion?: string; negro?: [number, number];
  /** Tipo de plano (lenguaje cinematográfico): general · medio · primer · detalle · cenital · seguimiento · picado · contrapicado. */
  plano?: 'general' | 'medio' | 'primer' | 'detalle' | 'cenital' | 'seguimiento' | 'picado' | 'contrapicado';
  /** Variación de campo de visión durante el plano (zoom óptico). */
  fov?: [number, number];
  /** Silencio narrativo (s) antes de que empiece la voz: deja respirar la imagen. */
  pausa?: number;
  /** Rótulo en la parte baja de la pantalla (lugar / objeto enfocado). */
  rotulo?: string;
  /** Animación del protagonista durante el plano. */
  anim?: string;
  /** Efecto sonoro al comenzar el plano. */
  sfx?: 'puerta' | 'notificar' | 'mal' | 'ok' | 'paso' | 'maq' | 'latido';
  /** Pieza musical/ambiental que empieza con el plano. */
  musica?: 'misterio' | 'esperanza' | 'tension' | 'revelacion' | 'calma' | 'activacion';
  /** Intensidad de la iluminación del complejo (0–1) a la que se llega durante el plano. */
  luz?: number;
  /** Temblor leve de cámara (amplitud en metros). */
  sacudida?: number;
}
import { Via } from '../vehiculo/Via';
const N = 'Narrador', S = 'Sistema', D = 'NODO-7', G = 'Grabación · su propia voz';

export const ESCENAS: Record<string, Plano3[]> = {
  /* Introducción y llegada al CES-07 */
  intro: [
    { dur: 4, from: [0, 3.2, 48], to: [0, 3.4, 44.5], look: [0, 4, 24], texto: 'SEÑAL RECIBIDA\nCES-07 · CENTRO EXPERIMENTAL SINÚ\nESTADO DEL ARCHIVO: SUSPENDIDO', quien: S, voz: 'sistema', negro: [1, 0], plano: 'general', musica: 'misterio', fov: [62, 56] },
    { dur: 6, from: [-34, 22, 74], to: [-10, 11, 55], look: [0, 4, 24], look2: [0, 5, 20], texto: 'Hay lugares que no se abandonan: se detienen. El Centro Experimental Sinú lleva años en silencio.', quien: N, voz: 'narrador', plano: 'cenital', pausa: 0.3, rotulo: 'CES-07 · Acceso exterior', fov: [64, 58] },
    { dur: 5, from: [-9, 5, 50], to: [6, 3.2, 41], look: [0, 3, 24], texto: 'Esta noche, una señal atraviesa la lluvia y llega a una credencial que todavía pertenece a uno de sus investigadores.', quien: N, voz: 'narrador', plano: 'medio', sacudida: 0.01 },
    { dur: 5, from: [0.7, 1.7, 35], to: [0.6, 1.68, 28], look: [0, 1.55, 37], look2: [0, 1.55, 30], texto: 'Usted no recuerda con claridad su última visita. Pero el edificio, de alguna manera, parece recordarle a usted.', quien: N, voz: 'narrador', accion: 'prota_camina', plano: 'seguimiento', fov: [52, 46] },
    // primer plano de la credencial: el dispositivo reacciona al acercarse al portón (enfoque sobre un objeto importante)
    { dur: 4.5, from: [0.85, 1.5, 27.6], to: [0.3, 1.4, 28.2], look: [0.04, 1.3, 29.4], texto: 'Credencial de investigación: dañada.\nAcceso: reconocido.', quien: S, voz: 'sistema', accion: 'prota_credencial', plano: 'detalle', fov: [42, 34], pausa: 0.4, sfx: 'notificar', rotulo: 'Credencial CES-07 · ID parcialmente ilegible', musica: 'tension' },
    // pausa narrativa: el portón libera sus cerrojos antes de abrirse
    { dur: 2.5, from: [0, 0.7, 26.2], to: [0, 1.1, 25.2], look: [0, 3.2, 20], texto: '[ Los cerrojos del portón se liberan, uno a uno. ]', quien: 'Ambiente', voz: 'mudo', plano: 'contrapicado', sfx: 'maq', sacudida: 0.015 },
    { dur: 5, from: [0, 1.8, 27.5], to: [0, 2.6, 16], look: [0, 3, 10], look2: [0, 6, -5], texto: 'Portón desbloqueado. Bienvenido, investigador.', quien: S, voz: 'sistema', accion: 'abrir_porton', plano: 'seguimiento', fov: [60, 70], musica: 'esperanza', sfx: 'puerta', rotulo: 'Vestíbulo de acceso', sacudida: 0.006 },
  ],

  /* Primera entrada al atrio: magnitud de la instalación, niveles y montaña rusa suspendida */
  nodo: [
    { dur: 6, from: [0, 2.4, 14.5], to: [0, 3.4, 9], look: [0, 6, -5], look2: [0, 7, -9], texto: 'El atrio central. Tres niveles de acero y cristal rodean un vacío que alguna vez estuvo lleno de movimiento.', quien: N, voz: 'narrador', plano: 'general', musica: 'calma', rotulo: 'A-00 · Atrio central', fov: [66, 58] },
    { dur: 6, from: [-13, 1.5, 9], to: [-13, 10, 5], look: [0, 3, -4], look2: [0, 9, -6], texto: 'Bajo sus pies, el archivo y el sector técnico. A nivel de calle, el laboratorio y el hangar. Arriba, la galería del núcleo.', quien: N, voz: 'narrador' },
    // El riel NO es una montaña rusa arbitraria: tabla → gráfica → trayectoria 3D → circuito → vehículo → tres propósitos
    { dur: 6.5, from: [-3.2, 3.1, 3.4], to: [-1.2, 3.6, 1.6], look: [0, 6.2, -5], texto: 'Proyecto SINÚ-07. Este centro investigaba cómo representar, interpretar y comunicar los datos del río. Siete registros, uno por día: una tabla. Datos simulados con fines educativos.', quien: N, voz: 'narrador', plano: 'picado', rotulo: 'Tabla · siete registros (simulados)', fov: [54, 46], musica: 'calma' },
    { dur: 6, from: [3.4, 4.6, 4], to: [1.4, 5.6, 3], look: [0, 7.2, -5], texto: 'Cada registro es un punto de una gráfica: el día, en horizontal; el nivel, en metros, en vertical.', quien: N, voz: 'narrador', plano: 'medio', rotulo: 'Gráfica · día contra nivel (m)', fov: [50, 44] },
    { dur: 8, from: [11, 9.5, 10.5], to: [-11, 9, -7], look: [0, 7.5, 0], look2: [0, 7, -9], texto: 'El Circuito de Representación Física de Datos convirtió esa gráfica en una trayectoria tridimensional: la altura del riel es el nivel registrado; el avance a lo largo del riel, el tiempo. El desplazamiento lateral responde solo al diseño del edificio.', quien: N, voz: 'narrador', plano: 'general', rotulo: 'Altura = nivel · avance = tiempo', fov: [58, 70], luz: 0.55 },
    { dur: 6.5, from: [-6, 5.5, 8], to: [-10, 6.2, 1], look: [-10.8, 4.8, -9.6], look2: [-2, 7.6, -9], texto: 'Sobre el riel viaja un vehículo experimental. Su velocidad no es la tasa de cambio de los datos: lo que importa es la altura que atraviesa en cada punto.', quien: N, voz: 'narrador', plano: 'seguimiento', rotulo: 'Vehículo experimental · circuito suspendido', fov: [56, 50] },
    { dur: 7.5, from: [8, 2.8, 8], to: [3, 3.2, 5], look: [0, 6, -5], texto: 'Tres propósitos: científico, validar que datos y representación coinciden; educativo, sentir una gráfica con el cuerpo; y de acceso, porque completar la prueba abre el historial restringido. Pero antes de presentarlo al público, algo no coincidía.', quien: N, voz: 'narrador', plano: 'general', rotulo: 'El riel · tres propósitos', musica: 'misterio', luz: 0.5 },
    { dur: 4.5, from: [0.9, 1.75, 5.6], to: [0.5, 1.68, 6.4], look: [0, 1.6, 7.5], texto: 'Algo despierta cuando usted cruza el umbral.', quien: N, voz: 'narrador', accion: 'nodo_activa', plano: 'medio', pausa: 0.4, sfx: 'latido', musica: 'misterio', luz: 0.42, fov: [50, 44] },
    { dur: 4, from: [0, 2.6, 9.5], to: [1.5, 2.2, 5.8], look: [3, 1.4, 1.4], texto: 'Identificación detectada. Perfil: INVESTIGADOR.', quien: D, voz: 'nodo', accion: 'nodo_escaneo', plano: 'primer', sfx: 'notificar', rotulo: 'NODO-7 · asistente de archivo', fov: [44, 36] },
    { dur: 5.5, from: [-2, 2.4, 3], to: [1.2, 3.2, 2], look: [0, 5.5, -5], look2: [0, 7.2, -5], texto: 'Protocolo de recuperación activo. Los siete registros no se perdieron: fueron aislados y protegidos. No puedo liberarlos sin usted.', quien: D, voz: 'nodo', plano: 'picado', rotulo: 'Tablero de registros · 0 / 7' },
    { dur: 5, from: [0, 1.8, -0.5], to: [-2.5, 3.6, 1], look: [6, 7, 2], look2: [-8, 7, 4], texto: 'El circuito sigue suspendido, como si esperara una última comprobación.', quien: D, voz: 'nodo', plano: 'general', luz: 0.55 },
    // revelación progresiva del primer objetivo: la cámara se detiene en la consola con un halo
    { dur: 4, from: [-1.6, 1.8, 3.6], to: [-0.6, 1.5, 2.1], look: [0, 1.15, -0.1], texto: 'Consola central. El sistema aún reconoce su credencial.', quien: D, voz: 'nodo', plano: 'detalle', fov: [48, 36], rotulo: 'Consola central · primer objetivo', sfx: 'ok', musica: 'esperanza' },
  ],

  /* Antes de usar el carrito por primera vez: circuito, plataforma y relación con los registros */
  circuito: [
    { dur: 6, from: [24, 7, 9], to: [31, 8, 5], look: [40, 4, 0], texto: 'El hangar experimental. Aquí el circuito deja de ser una idea y se convierte en acero.', quien: N, voz: 'narrador', accion: 'hangar_prep', plano: 'general', musica: 'calma', rotulo: 'Hangar experimental', pausa: 0.3, sfx: 'maq', fov: [64, 56] },
    { dur: 5.5, from: [35.5, 5, 4.5], to: [37.8, 4.2, 2.6], look: [40.4, 3.7, 0.2], texto: 'La plataforma de salida. El carrito espera, inmóvil, el primer impulso.', quien: N, voz: 'narrador', accion: 'carrito_prep', plano: 'detalle', rotulo: 'Plataforma de salida', fov: [50, 38], sfx: 'puerta' },
    { dur: 7, from: [41, 5.5, -3], to: [34, 8.5, -6], look: [30, 7, -4], look2: [8, 7, -4], texto: 'Desde aquí el riel cruza el aire hasta el atrio. Su altura en cada punto no es un adorno: es el nivel registrado ese día.', quien: N, voz: 'narrador', plano: 'general', rotulo: 'El riel: nivel registrado = altura', fov: [56, 72] },
    { dur: 6, from: [36.5, 5, 4.5], to: [38, 4.6, 3.6], look: [38.2, 4.1, 2.1], texto: 'Siete registros, siete alturas. Entre ellos, el riel solo estima. Aprenda a distinguir lo medido de lo supuesto.', quien: N, voz: 'narrador', accion: 'hangar_registros', plano: 'primer', pausa: 0.4, rotulo: 'Siete registros · siete alturas', musica: 'activacion', fov: [46, 38] },
  ],

  /* Cierre de cada capítulo: secuencia breve en la propia sala (descubrimiento + consecuencia + motivo para continuar) */
  cap1: [
    { dur: 6, from: [0, -1.8, -17], to: [-3, -2, -22], look: [-8.1, -2.9, -27], texto: 'Archivador A cede. Los registros originales nunca desaparecieron: fueron aislados para proteger su integridad.', quien: N, voz: 'narrador', plano: 'general', musica: 'esperanza', sfx: 'puerta', rotulo: 'AR-01 · Archivo subterráneo' },
    { dur: 6.5, from: [-1, -2.3, -23], to: [1, -2.1, -24.5], look: [0, -2.8, -27.8], texto: 'Los escáneres ordenan la serie y parte del historial del centro vuelve a la luz. Pero alguien ordenó aislarla. ¿Quién, y por qué?', quien: N, voz: 'narrador', plano: 'detalle', sfx: 'notificar', rotulo: 'Escáneres activos · historial parcial', fov: [52, 40] },
  ],
  cap2: [
    { dur: 6, from: [0, 2.6, -14], to: [3, 2.4, -19], look: [0, 1.8, -24.4], texto: 'La gráfica reconstruida no coincide con la del antiguo circuito: el punto del jueves estaba desplazado y la escala cambiaba a partir del miércoles.', quien: N, voz: 'narrador', plano: 'medio', sfx: 'ok', rotulo: 'Representación incorrecta · representación correcta' },
    { dur: 6.5, from: [5, 2.2, -16.5], to: [6.4, 2, -18.2], look: [7.8, 1.5, -20], texto: '«Una gráfica puede parecer correcta y aun así representar mal los datos. Se lo dije al equipo.» Es la voz de la Dra. Elena Salcedo.', quien: 'Dra. Elena Salcedo · grabación', voz: 'grabacion', plano: 'primer', fov: [46, 38], rotulo: 'Grabación de Elena Salcedo' },
  ],
  cap3: [
    { dur: 7, from: [6, -1.2, -2], to: [3, -1.6, -4.5], look: [1, -3, -8], texto: 'Los depósitos responden: dos series pueden compartir inicio y final y comportarse de forma muy distinta. Mirar solo los extremos nunca bastó para validar el circuito.', quien: N, voz: 'narrador', plano: 'general', sfx: 'maq', musica: 'activacion', rotulo: 'CH-03 · Cámara hidráulica' },
  ],
  cap4: [
    { dur: 6.5, from: [16, -1.2, 0], to: [20, -1.5, -3], look: [22, -2.6, -7], texto: 'Los módulos eléctricos se reactivan uno a uno. Con los parámetros reconstruidos, el circuito puede prepararse para una nueva prueba.', quien: N, voz: 'narrador', plano: 'general', sfx: 'maq', musica: 'activacion', rotulo: 'MT-04 · Restauración del sistema' },
    { dur: 5.5, from: [19.5, -2, -1], to: [21, -2.2, -2.8], look: [19.5, -3, -1.5], texto: 'Un registro de energía marca el corte manual del circuito. La credencial es ID-0417. Es la que abrió el portón esta noche.', quien: D, voz: 'nodo', plano: 'detalle', sfx: 'notificar', fov: [48, 38], rotulo: 'Registro de energía · corte manual' },
  ],
  cap5: [
    { dur: 7, from: [36, 5.6, 5.5], to: [38.4, 4.6, 3.6], look: [38.2, 4.1, 2.1], texto: 'Validación completada: siete alturas, siete registros, una representación coherente con los datos. El núcleo de control acaba de recibir la señal de apertura.', quien: N, voz: 'narrador', plano: 'primer', sfx: 'ok', musica: 'esperanza', luz: 0.9, rotulo: 'Validación del circuito · completada' },
  ],

  /* Activación del circuito (tras el mantenimiento) */
  hangar: [
    { dur: 6, from: [20, 3.5, 7.5], to: [30, 6, 3], look: [30, 3, -2], look2: [38, 3.5, 0], texto: 'La alimentación regresa. En el hangar, las luces se encienden una a una y la maquinaria despierta tras años de silencio.', quien: N, voz: 'narrador', accion: 'luces_hangar', plano: 'general', musica: 'activacion', luz: 0.95, sfx: 'maq', rotulo: 'Hangar · alimentación restablecida' },
    { dur: 5, from: [34, 6, 6], to: [38, 4.5, 4], look: [40.5, 3.6, 0], texto: 'Circuito experimental disponible. Los sensores vuelven a encenderse.', quien: D, voz: 'nodo', accion: 'hangar_prep', plano: 'medio', pausa: 0.3, sfx: 'notificar', rotulo: 'Circuito experimental · disponible' },
  ],

  /* Revelación de la identidad (cinemática especialmente cuidada) */
  revelacion: [
    { dur: 5.5, from: [0, 6.6, -13], to: [0, 6.3, -17], look: [0, 6, -20], texto: 'En el corazón del núcleo, un historial restringido espera desde hace años.', quien: N, voz: 'narrador', accion: 'historial_abre', plano: 'general', musica: 'tension', luz: 0.5, sfx: 'puerta', rotulo: 'Núcleo de control · historial restringido', pausa: 0.3, fov: [60, 52] },
    { dur: 4.5, from: [2.2, 6.2, -17.5], to: [-1.5, 6.4, -18], look: [0, 6.1, -20], texto: 'Historial de cierre desbloqueado. Reproduciendo grabación.', quien: D, voz: 'nodo', plano: 'medio', sfx: 'notificar', luz: 0.32 },
    { dur: 6.5, from: [-1.5, 6.4, -18], to: [1.2, 6.9, -17], look: [0, 7, -26.7], texto: '«Si este registro ha sido recuperado, significa que alguien logró reconstruir la serie original y verificar el circuito.»', quien: G, voz: 'grabacion', plano: 'primer', musica: 'revelacion', luz: 0.3, fov: [48, 40], pausa: 0.4 },
    { dur: 7.5, from: [0, 6.3, -18.6], to: [-0.8, 6.5, -18], look: [0, 7, -26.7], texto: '«La representación anterior alteraba la percepción de los datos: la escala vertical cambiaba entre segmentos y el suavizado del recorrido no conservaba correctamente algunos valores.»', quien: G, voz: 'grabacion' },
    { dur: 6, from: [0, 6.6, -16.5], to: [0, 6.3, -18.6], look: [0, 6.1, -21.2], texto: 'ORDEN DE SUSPENSIÓN · CES-07\nAutoriza: investigador responsable de validación\nCredencial: ID-0417', quien: 'Registro oficial', voz: 'sistema', accion: 'mostrar_orden', plano: 'detalle', fov: [44, 34], sfx: 'mal', luz: 0.25, sacudida: 0.012, rotulo: 'Orden de suspensión SUSP-07' },
    { dur: 8, from: [0, 6.3, -18.6], to: [0.6, 6.2, -19.2], look: [0, 6.1, -21.2], texto: '«No podía permitir que el sistema siguiera funcionando mientras existieran diferencias entre los registros y su representación. Decidí detenerlo y conservar los datos originales.»', quien: G, voz: 'grabacion' },
    { dur: 5, from: [0, 6.6, -16.5], to: [0, 6.3, -18.6], look: [0, 6.1, -21.2], texto: 'Y entonces la voz que escucha deja de pertenecerle a un desconocido.', quien: N, voz: 'narrador', accion: 'prota_cara', plano: 'primer', pausa: 0.6, fov: [52, 36], luz: 0.3, sfx: 'latido' },
    { dur: 4, from: [0, 6.2, -14.5], to: [0, 6.3, -15.5], look: [0, 5.6, -20], texto: 'Usted ordenó el cierre.', quien: N, voz: 'narrador', plano: 'primer', pausa: 0.5, fov: [38, 34], sfx: 'latido' },
    { dur: 5.5, from: [0, 6.3, -15.5], to: [0, 6.8, -16.5], look: [0, 6.2, -20.5], texto: 'HISTORIAL RECUPERADO.\nRESPONSABLE IDENTIFICADO: USTED.', quien: D, voz: 'nodo', accion: 'responsable', plano: 'contrapicado', luz: 0.7, sfx: 'maq', fov: [50, 62] },
  ],

  /* Epílogo: la investigación se cierra (quién, por qué, qué ocurrió, para qué el riel, qué se consiguió) */
  epilogo: [
    { dur: 5.5, from: [0, 6.4, -15], to: [0, 6.6, -17], look: [0, 6.5, -23], texto: 'Auditoría completada. Modo seguro activado. Restableciendo sistemas del complejo.', quien: D, voz: 'nodo', accion: 'luces_progresivas', plano: 'general', musica: 'esperanza', luz: 1, rotulo: 'Modo seguro · sistemas restablecidos', sfx: 'maq' },
    { dur: 8, from: [0, 6.6, -17], to: [-0.5, 7, -15], look: [0, 6.6, -23], texto: 'Yo envié la señal. El protocolo de recuperación exige un auditor con credencial de validación, y esa credencial era la suya: ID-0417. Nadie más podía verificar el circuito.', quien: D, voz: 'nodo', plano: 'medio', pausa: 0.3, rotulo: 'NODO-7 · protocolo de recuperación SINÚ-07', fov: [54, 46] },
    { dur: 8.5, from: [-2, 6.9, -14], to: [-1, 7.2, -13], look: [0, 7, -23], texto: 'A un lado, la representación antigua: ejes sin unidades, escala distinta en cada tramo, el jueves fuera de lugar. Al otro, la validada: siete registros, una sola escala, la misma que dice la tabla.', quien: N, voz: 'narrador', accion: 'comparar_representaciones', plano: 'general', pausa: 0.3, rotulo: 'Representación antigua · representación validada', fov: [58, 50] },
    { dur: 8, from: [-1.5, 5.8, -17.6], to: [-1, 6, -16.9], look: [0, 6.05, -16.1], texto: 'Usted ordenó aislar los registros para que nadie presentara como válida una representación incorrecta. El riel se construyó para sentir una gráfica; ahora coincide con ella y puede volver a ser una herramienta educativa.', quien: N, voz: 'narrador', plano: 'primer', fov: [50, 40] },
    { dur: 7, from: [-0.5, 6.6, -17], to: [0.5, 7, -14], look: [0, 7, -26.7], texto: '«Los datos no cuentan necesariamente la historia que queremos ver. Debemos aprender a interpretarlos correctamente.»', quien: 'Su registro personal', voz: 'grabacion' },
    { dur: 7.5, from: [0, 6.5, -13.5], to: [0, 8.6, -10.5], look: [0, 7.5, 2], look2: [0, 8, 6], texto: 'El CES-07 despierta. Los registros vuelven a aparecer en las pantallas, la maquinaria recupera su pulso y el circuito queda operativo, listo para quien quiera aprender a leer una gráfica.', quien: N, voz: 'narrador', accion: 'luces_progresivas', plano: 'general', musica: 'esperanza', luz: 1, sfx: 'maq', fov: [60, 72], rotulo: 'CES-07 · reactivado' },
    { dur: 6.5, from: [-2, 6.9, -14], to: [-1, 7.6, -12.3], look: [7.7, 7, -19], texto: 'SESIÓN 08\nESTADO: SIN CLASIFICAR', quien: 'Archivo no incluido en los registros recuperados', voz: 'sistema', accion: 'sesion08', plano: 'detalle', pausa: 0.4, sfx: 'notificar', musica: 'misterio', rotulo: 'Sesión 08 · sin clasificar', fov: [58, 42] },
    { dur: 5, from: [-1, 7.6, -12.3], to: [0, 9, -8], look: [7.7, 7, -19], look2: [0, 8, -26], texto: 'La historia principal queda resuelta. Pero en los archivos del CES-07 siempre queda una sesión más por abrir.', quien: N, voz: 'narrador' },
  ],
};

/* ---------- Prólogo: viaje hacia el CES-07 (coordenadas derivadas de la propia carretera) ---------- */
const VIA = new Via();
/** Punto a la distancia s de la carretera, desplazado `lat` m (positivo = izquierda) y a altura y. */
const vp = (s: number, lat: number, y: number): V3 => { const q = VIA.lado(s, lat); return [q.x, y, q.z]; };
const SLL = (() => { let r = 0; for (const q of VIA.m) if (q.z >= 96) r = q.s; return r; })();

ESCENAS.prologo = [
  { dur: 7, from: [24, 11, 694], to: [-26, 13, 648], look: [-185, 3, 560], look2: [-150, 3, 470], texto: 'En el alto Sinú, donde el río se abre paso entre ceibas y palmas de vino, hay un lugar que la región aprendió a no mencionar.', quien: N, voz: 'narrador', plano: 'general', musica: 'calma', rotulo: 'Alto Sinú · Córdoba, Colombia', fov: [58, 52], pausa: 0.5 },
  { dur: 6.5, from: [78, 27, 706], to: [66, 7, 656], look: [58, 2, 626], look2: [44, 2, 580], texto: 'Una sola carretera conduce hasta él. Durante años la recorrieron camiones, estudiantes y científicos. Hoy casi nadie la recorre.', quien: N, voz: 'narrador', plano: 'cenital', fov: [62, 54], rotulo: 'Carretera de acceso' },
  { dur: 6.5, from: vp(120, -3.6, 1.6), to: vp(165, -3.6, 1.7), look: vp(190, 0, 1.5), look2: vp(235, 0, 1.6), texto: 'El Centro Experimental Sinú, el CES-07, registraba el comportamiento del río día tras día: siete registros, una sola serie de datos.', quien: N, voz: 'narrador', plano: 'seguimiento', fov: [50, 46], sacudida: 0.004 },
  { dur: 6.5, from: vp(300, 10, 3.2), to: vp(334, 6, 2.7), look: vp(372, -2, 4), look2: vp(410, -3, 5), texto: 'Una noche, esos siete registros dejaron de estar disponibles. Poco después, la instalación cerró sus puertas, sin comunicado y sin explicación.', quien: N, voz: 'narrador', plano: 'medio', musica: 'misterio', pausa: 0.3, fov: [56, 50] },
  { dur: 7, from: [-20, 4.2, 158], to: [-13, 5.2, 130], look: [0, 8, 40], look2: [0, 11, 22], texto: 'Nadie volvió a entrar. Hasta esta noche, cuando una credencial olvidada recibió una señal.', quien: N, voz: 'narrador', plano: 'general', musica: 'tension', rotulo: 'En la distancia · CES-07', fov: [54, 46], pausa: 0.3 },
  { dur: 6, from: vp(7, -2.4, 1.75), to: vp(12.5, -4.0, 1.55), look: vp(17, -5, 1.45), texto: 'Credencial detectada. Destino: CES-07. Un todoterreno espera junto a la carretera.', quien: S, voz: 'sistema', accion: 'prota_carretera', plano: 'medio', sfx: 'notificar', fov: [52, 42], pausa: 0.4, rotulo: 'Un todoterreno estacionado', musica: 'esperanza' },
];
ESCENAS.llegada_ces = [
  { dur: 8, from: [12, 2.1, 90], to: [10, 3, 74], look: [-6, 1.5, 82], look2: [0, 3.2, 62], texto: 'La carretera termina donde empieza el silencio. Entre la maleza, el portón del CES-07 sigue cerrado desde la noche del cierre.', quien: N, voz: 'narrador', accion: 'llegada_auto', plano: 'seguimiento', musica: 'misterio', rotulo: 'CES-07 · Acceso principal', fov: [56, 50] },
  { dur: 6, from: [9, 1.8, 76], to: [4.5, 3.4, 63], look: [0, 5.4, 24], texto: 'CES-07. Centro Experimental Sinú. Acceso restringido.', quien: S, voz: 'sistema', plano: 'detalle', rotulo: 'Identificación de la instalación', fov: [46, 36], sfx: 'notificar' },
  { dur: 8, from: [-34, 3.2, 66], to: [-26, 8.5, 52], look: [-6, 4, 24], look2: [12, 5.5, 24], texto: 'Detrás de esa fachada hay tres niveles de laboratorios, un hangar y un riel de acero suspendido sobre el atrio.', quien: N, voz: 'narrador', plano: 'general', rotulo: 'Fachada y arquitectura', fov: [62, 56] },
  { dur: 5, from: [0.6, 1.4, 52], to: [0.2, 1.9, 40], look: [0, 3.2, 24], texto: 'Zona de estacionamiento habilitada. Estacione el vehículo y continúe a pie hasta el portón.', quien: S, voz: 'sistema', plano: 'contrapicado', rotulo: 'Portón principal', fov: [58, 52], sfx: 'ok' },
];
/** Entrada al complejo: la credencial abre el portón (reutiliza los últimos planos de la introducción original). */
ESCENAS.entrada = ESCENAS.intro!.slice(4);

/** Nombres legibles para el selector de cinemáticas del modo de pruebas. */
export const SLLEGADA = SLL;
export const NOMBRES_ESCENA: Record<string, string> = {
  prologo: 'Prólogo · viaje hacia el CES-07', llegada_ces: 'Prólogo · llegada al CES-07', entrada: 'Prólogo · apertura del portón',
  intro: 'Introducción original (sin viaje)', nodo: 'Primera entrada al atrio', circuito: 'Presentación del circuito (antes del carrito)',
  cap1: 'Transición · Capítulo 1', cap2: 'Transición · Capítulo 2', cap3: 'Transición · Capítulo 3', cap4: 'Transición · Capítulo 4', cap5: 'Transición · Capítulo 5',
  hangar: 'Activación del circuito', revelacion: 'Revelación', epilogo: 'Epílogo',
};
