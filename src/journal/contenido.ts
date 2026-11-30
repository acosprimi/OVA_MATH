import { DATASET_DISENO } from '../coaster/Dataset';
import { calcular, formatear } from '../pedagogy/MathEngine';
import { svgGrafica, tablaHtml } from '../interface/Graficas';
import type { Dataset } from '../coaster/Dataset';

/** Contenido educativo de la bitácora (texto HTML seleccionable y accesible; Doc. 2 §6). Todas las cifras se calculan desde la fuente única. */
export interface PaginaBit { seccion: string; titulo: string; html: string }
export const SECCIONES: Array<{ id: string; titulo: string; icono: string }> = [
  { id: 'presentacion', titulo: 'Presentación del CES-07', icono: '🏛️' }, { id: 'datos', titulo: 'Lectura de tablas y datos', icono: '📋' },
  { id: 'plano', titulo: 'Plano cartesiano y coordenadas', icono: '📐' }, { id: 'graficas', titulo: 'Construcción de gráficas', icono: '📈' },
  { id: 'variaciones', titulo: 'Variaciones positivas, negativas y nulas', icono: '↕️' }, { id: 'extremos', titulo: 'Máximos, mínimos y rango', icono: '⛰️' },
  { id: 'tasa', titulo: 'Tasa media de variación', icono: '⏱️' }, { id: 'argumentar', titulo: 'Interpretación y argumentación', icono: '🗣️' },
  { id: 'escalas', titulo: 'Escalas e interpolación', icono: '📈' }, { id: 'ejemplos', titulo: 'Ejemplos resueltos', icono: '✏️' }, { id: 'glosario', titulo: 'Glosario y fórmulas', icono: '📚' },
];

const f = (n: number, d = 1) => formatear(n, d), fs = (n: number, d = 1) => formatear(n, d, true);
const hipo = (v: number[], dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves']): Dataset => ({ ...DATASET_DISENO, id: 'ej', registros: v.map((nivel, i) => ({ dia: dias[i] ?? `D${i + 1}`, nivel })) });

export function crearPaginas(ds: Dataset = DATASET_DISENO): PaginaBit[] {
  const R = ds.registros, r = calcular(ds);
  const g = (o: Parameters<typeof svgGrafica>[0]) => `<figure class="fig">${svgGrafica({ compacta: false, w: 520, h: 260, ...o })}<figcaption>${o.titulo ?? ''}</figcaption></figure>`;
  const varTabla = `<table class="tabla"><thead><tr><th>Intervalo</th><th>Cálculo</th><th>Variación</th><th>Tipo</th></tr></thead><tbody>${r.variaciones.map((v, i) => `<tr><td>${v.desde.slice(0, 3)} → ${v.hasta.slice(0, 3)}</td><td>${f(R[i + 1]!.nivel)} − ${f(R[i]!.nivel)}</td><td><b>${fs(v.delta)} m</b></td><td>${v.delta > 0 ? '↑ aumenta' : v.delta < 0 ? '↓ disminuye' : '＝ nula'}</td></tr>`).join('')}</tbody></table>`;
  const P: PaginaBit[] = [];
  const add = (seccion: string, titulo: string, html: string) => P.push({ seccion, titulo, html });

  add('presentacion', 'Bienvenido al CES-07', `
    <p>El <b>Centro Experimental Sinú (CES-07)</b> estudiaba y representaba datos mediante sistemas experimentales. Fue cerrado cuando se detectaron <b>inconsistencias</b> entre una serie de registros y la representación que usaba su circuito de visualización.</p>
    <p>Esta bitácora es tu cuaderno de consulta: aquí encontrarás las ideas matemáticas necesarias para investigar, con ejemplos y gráficas. Puedes abrirla en cualquier momento; el juego se pausa mientras lees.</p>
    <div class="aviso"><b>Aviso importante.</b> Los datos del juego son <b>simulados con fines educativos</b>. No representan mediciones reales del río Sinú y no permiten elaborar pronósticos ni alertas hidrológicas.</div>
    <h4>Cómo usar la bitácora</h4><ul><li>Pasa de página con las flechas, deslizando o con el teclado.</li><li>Marca páginas con ★ y vuelve a ellas desde el índice.</li><li>Los botones «Bitácora» de cada consola abren la sección relacionada.</li></ul>`);
  add('presentacion', 'Cómo se organiza la investigación', `
    <p>La experiencia tiene un <b>diagnóstico inicial</b>, seis capítulos y una verificación final:</p>
    <ol class="ruta"><li><b>Diagnóstico</b> (atrio): cinco retos breves, sin nota.</li><li><b>Archivo:</b> leer tablas, reconocer variables y distinguir datos de estimaciones.</li><li><b>Laboratorio:</b> construir la gráfica con ejes, escala y puntos.</li><li><b>Cámara hidráulica:</b> experimentar con series hipotéticas.</li><li><b>Mantenimiento:</b> clasificar variaciones.</li><li><b>Circuito:</b> recorrer la gráfica convertida en riel.</li><li><b>Núcleo:</b> validar, argumentar y verificar.</li></ol>
    <h4>Qué aprenderás</h4><ul><li>Interpretar tablas y gráficas.</li><li>Reconocer variables, unidades, escalas y coordenadas.</li><li>Calcular variaciones y tasas medias.</li><li>Formular conclusiones respaldadas por evidencia y reconocer los límites de una representación.</li></ul>`);

  add('datos', 'Lectura de tablas y datos', `
    <p>Una <b>tabla</b> organiza información en filas y columnas. Antes de calcular, identifica:</p>
    <ul><li><b>Variable independiente:</b> la que avanza sola o se fija (aquí, el <i>día</i>).</li><li><b>Variable dependiente:</b> la que se mide y depende de la otra (aquí, el <i>nivel</i> del agua).</li><li><b>Unidad:</b> con qué se mide. El nivel está en <b>metros (m)</b>.</li></ul>
    <div class="datos-ref">${tablaHtml(ds)}</div>
    <p>Cada fila es un <b>registro</b>: <i>${R[2]!.dia}: ${f(R[2]!.nivel)} m</i> significa que ese día el nivel simulado fue ${f(R[2]!.nivel)} metros.</p>`);
  add('datos', 'Registrado o estimado', `
    <p>Un <b>valor registrado</b> es el que se midió y aparece en la tabla. Una <b>estimación</b> es un valor calculado para un momento donde no hay medición.</p>
    ${g({ ds, curva: true, yMin: 2, yMax: 4, titulo: 'Círculos ámbar: registros · línea punteada: estimación' })}
    <p>En esta serie solo hay <b>siete</b> valores medidos. Lo que hay «entre» dos días, por ejemplo a mitad de camino entre ${R[1]!.dia} y ${R[2]!.dia}, es una <b>interpolación</b>: sirve para ver la tendencia, pero no es una medición.</p>`);

  add('plano', 'Plano cartesiano y coordenadas', `
    <p>El <b>plano cartesiano</b> tiene dos ejes perpendiculares. En una serie temporal:</p>
    <ul><li>El eje <b>horizontal (x)</b> representa el tiempo: los días.</li><li>El eje <b>vertical (y)</b> representa la magnitud medida: el nivel en metros.</li></ul>
    <p>Cada registro es una <b>coordenada</b> (x, y) = (día, nivel). Por ejemplo, <b>(${R[2]!.dia}; ${f(R[2]!.nivel)} m)</b> se ubica sobre «${R[2]!.dia}» a la altura de ${f(R[2]!.nivel)} m.</p>
    ${g({ ds, valores: R.map((x, i) => (i === 2 ? x.nivel : null)), yMin: 2, yMax: 4, resaltar: [2], etiquetasValor: true, titulo: `Punto (${R[2]!.dia}; ${f(R[2]!.nivel)} m)` })}`);
  add('plano', 'Ubicar un punto paso a paso', `
    <ol class="ruta"><li>Busca el día en el eje horizontal.</li><li>Sube verticalmente hasta la altura que indica el valor.</li><li>Marca el punto donde se cruzan ambas lecturas.</li><li>Comprueba con la tabla: ¿coincide el valor leído con su fila?</li></ol>
    <h4>Errores frecuentes</h4><ul><li>Intercambiar los ejes (poner el nivel en el horizontal).</li><li>Leer una marca vecina del eje vertical.</li><li>Olvidar rotular ejes y unidades.</li></ul>
    <div class="aviso">Si arrastrar o tocar el plano es poco preciso en tu pantalla, en la mesa de trazado puedes ajustar el valor con los botones ±0,1 o escribirlo.</div>`);

  add('graficas', 'Construcción de gráficas de líneas', `
    <p>Una <b>gráfica de líneas</b> une puntos consecutivos para mostrar cómo cambia una magnitud en el tiempo.</p>
    <ol class="ruta"><li><b>Variables y unidades</b> en cada eje (rotula: «Día», «Nivel (m)»).</li><li><b>Escala</b> uniforme que incluya el mínimo y el máximo.</li><li><b>Puntos</b> ubicados con su coordenada.</li><li><b>Unión en orden cronológico</b>, de izquierda a derecha.</li><li><b>Verificación</b> contra la tabla.</li></ol>
    ${g({ ds, linea: true, yMin: 2, yMax: 4, titulo: 'Gráfica de líneas de la serie original' })}`);
  add('graficas', 'La escala: uniforme y completa', `
    <p>La escala debe tener <b>marcas igualmente espaciadas</b> y abarcar todos los datos. Si cambia entre tramos o recorta valores, la gráfica puede <b>parecer correcta y aun así representar mal los datos</b>.</p>
    ${g({ ds, linea: true, yMin: 0, yMax: 10, paso: 2, titulo: 'Escala demasiado amplia: las diferencias casi no se ven' })}
    ${g({ ds, linea: true, yMin: 2, yMax: 4, titulo: 'Escala adecuada: de 2,0 a 4,0 m, marcas cada 0,5 m' })}`);

  add('variaciones', 'Variaciones positivas, negativas y nulas', `
    <p>La <b>variación</b> entre dos registros consecutivos es <b>valor final − valor inicial</b>.</p>
    <ul><li><b>Positiva (+)</b>: el nivel aumenta; la línea sube.</li><li><b>Negativa (−)</b>: el nivel disminuye; la línea baja.</li><li><b>Nula (0)</b>: no cambia; el tramo es horizontal.</li></ul>${varTabla}
    <p>La <b>variación neta</b> compara solo el primer y el último registro: ${f(R[6]!.nivel)} − ${f(R[0]!.nivel)} = <b>${fs(r.variacionNeta)} m</b>.</p>`);
  add('variaciones', 'Tendencias y comportamiento completo', `
    <p>Una serie es <b>creciente</b> si cada valor es mayor que el anterior; <b>decreciente</b> si cada valor es menor; <b>constante</b> si todos son iguales. La nuestra sube y baja: no es monótona.</p>
    ${g({ ds: hipo([2, 2.5, 2.5, 3]), valores: [2, 2.5, 2.5, 3], linea: true, yMin: 2, yMax: 3, titulo: 'Tramo horizontal: dos valores consecutivos iguales (variación 0)' })}
    ${g({ ds: hipo([2.4, 3, 2.1, 2.4]), valores: [2.4, 3, 2.1, 2.4], linea: true, yMin: 2, yMax: 3, titulo: 'Mismo inicio y fin (2,4 m) con cambios en medio' })}
    <p>Un valor aislado no basta para describir una serie: dos series con igual inicio y fin pueden comportarse muy distinto.</p>`);

  add('extremos', 'Máximos y mínimos', `
    <p>El <b>máximo</b> es el mayor valor de la serie; el <b>mínimo</b>, el menor. Se indican con el valor <i>y</i> el día en que ocurren.</p>
    <ul><li>Máximo: <b>${r.maximo.dia}</b>, ${f(r.maximo.nivel)} m.</li><li>Mínimo: <b>${r.minimo.dia}</b>, ${f(r.minimo.nivel)} m.</li></ul>
    ${g({ ds, linea: true, yMin: 2, yMax: 4, resaltar: [R.indexOf(r.maximo), R.indexOf(r.minimo)], titulo: 'Máximo y mínimo resaltados' })}
    <p>El máximo es un <i>valor</i>: el día en que se alcanza puede repetirse (dos días con el mismo máximo).</p>`);
  add('extremos', 'Rango', `
    <p>El <b>rango</b> mide cuánto se extiende la serie: <b>máximo − mínimo</b>.</p>
    <div class="formula">Rango = ${f(r.maximo.nivel)} − ${f(r.minimo.nivel)} = <b>${f(r.rango)} m</b></div>
    <p>No es lo mismo que la variación neta (${fs(r.variacionNeta)} m), que compara el último con el primer registro.</p>
    <h4>Mayor aumento y mayor disminución</h4><ul><li>Mayor aumento: ${r.mayorAumento.desde} → ${r.mayorAumento.hasta}, <b>${fs(r.mayorAumento.delta)} m</b>.</li><li>Mayor disminución: ${r.mayorDisminucion.desde} → ${r.mayorDisminucion.hasta}, <b>${fs(r.mayorDisminucion.delta)} m</b>.</li></ul>`);

  add('tasa', 'Tasa media de variación', `
    <p>La <b>tasa media de variación</b> indica cuánto cambió la magnitud <i>por unidad de tiempo</i>, en promedio:</p>
    <div class="formula">Tasa media = variación neta ÷ tiempo transcurrido</div>
    <p>De ${R[0]!.dia} a ${R[6]!.dia} transcurren <b>6 días</b> (6 intervalos entre 7 registros):</p>
    <div class="formula">(${f(R[6]!.nivel)} − ${f(R[0]!.nivel)}) ÷ 6 = ${f(r.variacionNeta)} ÷ 6 = <b>${formatear(r.tasaMedia, 2, true)} m/día</b></div>
    <p>La unidad es <b>m/día</b> (metros por día).</p>`);
  add('tasa', 'Interpretar la tasa media', `
    <p>Una tasa de <b>${formatear(r.tasaMedia, 2, true)} m/día</b> significa que, <i>en promedio</i>, el nivel subió ${formatear(r.tasaMedia, 2)} m por día entre lunes y domingo. No quiere decir que subiera esa cantidad cada día: hubo días de aumento y de disminución.</p>
    <p>También puede calcularse en un tramo: de ${R[1]!.dia} a ${R[4]!.dia} la tasa media es (${f(R[4]!.nivel)} − ${f(R[1]!.nivel)}) ÷ 3 = <b>${formatear((R[4]!.nivel - R[1]!.nivel) / 3, 2, true)} m/día</b>.</p>
    <div class="aviso">La tasa media resume un periodo; no permite pronosticar lo que ocurrirá después.</div>`);

  add('argumentar', 'Interpretar y argumentar', `
    <p>Una buena conclusión tiene tres partes:</p>
    <ol class="ruta"><li><b>Afirmación:</b> lo que sostienes.</li><li><b>Evidencia:</b> los datos (valores, variaciones, extremos) que la respaldan.</li><li><b>Razonamiento:</b> por qué esos datos permiten esa afirmación.</li></ol>
    <p><i>Ejemplo:</i> «El nivel no aumentó todos los días (afirmación): entre ${r.variaciones.find((v) => v.delta < 0)!.desde} y ${r.variaciones.find((v) => v.delta < 0)!.hasta} bajó ${f(Math.abs(r.variaciones.find((v) => v.delta < 0)!.delta))} m (evidencia), y un aumento diario exigiría variaciones positivas en todos los intervalos (razonamiento)».</p>`);
  add('argumentar', 'Límites de una representación', `
    <ul><li><b>Interpolar no es medir:</b> entre dos registros solo hay estimaciones.</li><li><b>Los datos son simulados:</b> no describen el río Sinú real.</li><li><b>No se pronostica:</b> con siete valores no puede afirmarse qué pasará la semana siguiente.</li><li><b>La escala importa:</b> una escala cambiante o recortada distorsiona la historia que cuentan los datos.</li></ul>
    <p>Los datos no cuentan necesariamente la historia que queremos ver. Debemos aprender a interpretarlos correctamente.</p>`);

  add('ejemplos', 'Ejemplo resuelto 1 · La serie del CES-07', `
    <p><b>Problema.</b> Describe la serie y calcula sus indicadores.</p>
    <ol class="ruta"><li><b>Extremos:</b> máximo ${f(r.maximo.nivel)} m (${r.maximo.dia}); mínimo ${f(r.minimo.nivel)} m (${r.minimo.dia}).</li><li><b>Rango:</b> ${f(r.maximo.nivel)} − ${f(r.minimo.nivel)} = ${f(r.rango)} m.</li><li><b>Variaciones:</b> ${r.variaciones.map((v) => fs(v.delta)).join('; ')} m.</li><li><b>Neta:</b> ${f(R[6]!.nivel)} − ${f(R[0]!.nivel)} = ${fs(r.variacionNeta)} m.</li><li><b>Tasa media:</b> ${f(r.variacionNeta)} ÷ 6 = ${formatear(r.tasaMedia, 2, true)} m/día.</li></ol>
    <p><b>Interpretación.</b> El nivel subió hasta el ${r.maximo.dia.toLowerCase()} y luego descendió; terminó ${f(r.variacionNeta)} m por encima del inicio.</p>`);
  add('ejemplos', 'Ejemplo resuelto 2 · Serie de práctica', (() => {
    const v = [1.0, 1.5, 1.5, 1.0], d = hipo(v); const rr = calcular(d);
    return `<p><b>Serie hipotética:</b> ${v.map((x) => f(x)).join(' · ')} m (lunes a jueves).</p>${g({ ds: d, valores: v, linea: true, yMin: 1, yMax: 2, paso: 0.5, titulo: 'Serie de práctica' })}
    <ul><li>Variaciones: ${rr.variaciones.map((x) => fs(x.delta)).join('; ')} m. Hay un tramo <b>nulo</b> (horizontal).</li><li>Máximo ${f(rr.maximo.nivel)} m (${rr.maximo.dia}); mínimo ${f(rr.minimo.nivel)} m. Rango ${f(rr.rango)} m.</li><li>Variación neta ${fs(rr.variacionNeta)} m y tasa media ${formatear(rr.tasaMedia, 2, true)} m/día, aunque <i>hubo cambios</i> en medio.</li></ul>`;
  })());


  // ---------- Escalas, interpolación y procedimiento (ampliación) ----------
  const varL = R[4]!.nivel - R[0]!.nivel;
  add('escalas', 'La escala del eje cambia la impresión', `
    <p>Una gráfica de líneas no solo muestra datos: también <b>comunica una impresión</b>. Esa impresión depende de la escala del eje vertical. Con los mismos siete registros se puede hacer parecer que el río casi no cambia… o que cambia mucho.</p>
    <div class="formula">Proporción visual = variación ÷ (límite superior − límite inferior)</div>
    ${g({ ds, linea: true, yMin: 0, yMax: 4, titulo: 'A · eje de 0 a 4 m (rango 4,0 m)' })}
    ${g({ ds, linea: true, yMin: 2.2, yMax: 3.8, titulo: 'B · eje de 2,2 a 3,8 m (rango 1,6 m)' })}
    <h4>Ejemplo resuelto</h4>
    <p>Del lunes al viernes el nivel pasa de ${f(R[0]!.nivel)} m a ${f(R[4]!.nivel)} m: variación = ${f(R[4]!.nivel)} − ${f(R[0]!.nivel)} = <b>${fs(varL)} m</b>.</p>
    <ul><li>En A: ${f(varL)} ÷ 4,0 = <b>${f((varL / 4) * 100)} %</b> de la altura.</li><li>En B: ${f(varL)} ÷ 1,6 = <b>${f((varL / 1.6) * 100)} %</b> de la altura.</li></ul>
    <p>Los datos son idénticos; la gráfica B «exagera» visualmente. Por eso en una buena gráfica se indica siempre la escala y de dónde parte el eje. Puedes experimentarlo en el <b>Laboratorio de profundización</b> (Contenidos → Modo 2D).</p>`);
  add('escalas', 'Estimar entre dos registros', `
    <p>Entre dos registros no hay medición. Lo que se dibuja ahí es una <b>estimación</b> (interpolación). La más simple supone un cambio uniforme entre los dos datos:</p>
    <div class="formula">Valor estimado = y₀ + (y₁ − y₀) · (t − t₀) ÷ (t₁ − t₀)</div>
    <h4>Ejemplo resuelto: a mitad de camino entre ${R[1]!.dia} y ${R[2]!.dia}</h4>
    <p>y₀ = ${f(R[1]!.nivel)} m, y₁ = ${f(R[2]!.nivel)} m, t = 1,5 (día 1 = ${R[1]!.dia}, día 2 = ${R[2]!.dia}).</p>
    <p>Valor estimado = ${f(R[1]!.nivel)} + (${f(R[2]!.nivel)} − ${f(R[1]!.nivel)}) · 0,5 = ${f(R[1]!.nivel)} + ${f((R[2]!.nivel - R[1]!.nivel) * 0.5, 2)} = <b>${f((R[1]!.nivel + R[2]!.nivel) / 2, 2)} m</b>.</p>
    ${g({ ds, curva: true, yMin: 2, yMax: 4, sonda: { t: 1.5, nivel: (R[1]!.nivel + R[2]!.nivel) / 2, registrado: false }, titulo: 'La sonda marca una estimación, no un registro' })}
    <p>El riel del carrito usa una curva suave (PCHIP) que pasa exactamente por los siete registros y <b>no inventa máximos ni mínimos</b> entre ellos. Aun así, lo que hay entre aros ámbar sigue siendo una estimación.</p>
    <div class="aviso"><b>Límite:</b> interpolar sirve para leer una tendencia; no permite afirmar qué ocurrió realmente entre dos registros.</div>`);
  add('escalas', 'Procedimiento: leer una gráfica en cinco pasos', `
    <ol class="pasos">
      <li><b>Identifica las variables</b> y sus unidades (aquí: día, nivel en m).</li>
      <li><b>Revisa la escala</b>: ¿dónde empieza el eje? ¿de cuánto en cuánto marca?</li>
      <li><b>Ubica los puntos</b> y lee su coordenada (día; nivel).</li>
      <li><b>Calcula variaciones</b> entre intervalos consecutivos: final − inicial. Signo (+), (−) o nula.</li>
      <li><b>Argumenta</b> con datos: «El mayor aumento fue de ${r.mayorAumento.desde} a ${r.mayorAumento.hasta} (${fs(r.mayorAumento.delta)} m)».</li>
    </ol>
    <h4>Aplicación a la serie del CES-07</h4>
    <p>Máximo ${f(r.maximo.nivel)} m (${r.maximo.dia}); mínimo ${f(r.minimo.nivel)} m (${r.minimo.dia}); rango ${f(r.rango)} m; variación neta ${fs(r.variacionNeta)} m.</p>
    <p class="nota">Datos simulados con fines educativos; no son mediciones reales del río Sinú.</p>`);

  add('glosario', 'Glosario', `<dl class="glosario"><dt>Coordenada</dt><dd>Par (x, y) que ubica un punto.</dd><dt>Escala</dt><dd>Relación entre la distancia en el gráfico y el valor que representa.</dd><dt>Interpolación</dt><dd>Estimación de valores entre dos registros.</dd><dt>Máximo / mínimo</dt><dd>Mayor / menor valor de la serie.</dd><dt>Rango</dt><dd>Máximo − mínimo.</dd><dt>Registro</dt><dd>Valor medido y anotado.</dd><dt>Serie temporal</dt><dd>Valores ordenados en el tiempo.</dd><dt>Tasa media</dt><dd>Variación por unidad de tiempo, en promedio.</dd><dt>Variación</dt><dd>Valor final − valor inicial.</dd><dt>Variable dependiente / independiente</dt><dd>La que se mide / la que se fija o avanza sola.</dd></dl>`);
  add('glosario', 'Fórmulas', `
    <div class="formula">Variación = valor final − valor inicial</div><div class="formula">Variación neta = último valor − primer valor</div><div class="formula">Rango = máximo − mínimo</div><div class="formula">Tasa media = variación neta ÷ días transcurridos</div>
    <p><b>Serie del CES-07 en una mirada:</b> máximo ${f(r.maximo.nivel)} m · mínimo ${f(r.minimo.nivel)} m · rango ${f(r.rango)} m · neta ${fs(r.variacionNeta)} m · tasa ${formatear(r.tasaMedia, 2, true)} m/día.</p>
    <p class="nota">Datos simulados con fines educativos.</p>`);
  return P;
}
