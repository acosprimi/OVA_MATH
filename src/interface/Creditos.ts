import { h } from './Dom';
import { ICONOS } from './Iconos';
import type { UI } from './UI';

/**
 * Créditos: presentación sobria con la identidad del CES-07. Solo figuran la autoría real del proyecto y las atribuciones de las
 * herramientas y recursos que se usan de verdad. No se mencionan integrantes, instituciones ni responsabilidades que no existan.
 */
export const AUTOR = 'Acosprimi Polo Romero';
export const PROYECTO = 'Sinú Quest — El misterio de los siete registros';

export function abrirCreditos(ui: UI): void {
  const li = (t: string, d: number) => h('li', { style: `animation-delay:${d}s` }, t);
  const cuerpo = h('div', { class: 'cr' },
    h('div', { class: 'cr-hero' },
      h('span', { class: 'cr-emb', html: ICONOS.rueda }),
      h('small', { class: 'cr-et', style: 'animation-delay:.1s' }, 'DESARROLLADO POR'),
      h('h3', { class: 'cr-nombre', style: 'animation-delay:.25s' }, AUTOR),
      h('i', { class: 'cr-regla' }),
      h('small', { class: 'cr-et', style: 'animation-delay:.5s' }, 'PROYECTO'),
      h('p', { class: 'cr-proy', style: 'animation-delay:.65s' }, PROYECTO),
      h('p', { class: 'cr-sub', style: 'animation-delay:.8s' }, 'Objeto Virtual de Aprendizaje 3D · Interpretación y análisis de datos mediante gráficas · Grado décimo')),
    h('div', { class: 'cr-bloque' },
      h('h4', null, 'Tecnología'),
      h('ul', null, li('Three.js · motor 3D (licencia MIT, © los autores de three.js)', 0.9), li('TypeScript y Vite · lenguaje y compilación en un único HTML autónomo', 1.0),
        li('Modelos, texturas, música, voces de la interfaz y efectos de sonido: generados por código para este proyecto', 1.1),
        li('Voces: síntesis de voz local del dispositivo (Web Speech), sin servicios externos', 1.2))),
    h('div', { class: 'cr-bloque' },
      h('h4', null, 'Recursos educativos externos'),
      h('p', null, 'Los vídeos, simuladores, actividades y lecturas del Centro de conocimiento pertenecen a sus autores y plataformas (YouTube, H5P, Educaplay, GeoGebra, PhET Interactive Simulations de la Universidad de Colorado, Wikipedia, Proyecto Descartes, Apuntes Marea Verde y LibreTexts Español). Se abren bajo demanda y conservan su autoría y licencia originales; cada ficha indica la fuente.')),
    h('div', { class: 'cr-bloque' },
      h('h4', null, 'Aviso'),
      h('p', null, 'Los datos del río son una serie simulada con fines educativos. No representan mediciones reales del río Sinú ni permiten pronósticos hidrológicos.')));
  ui.panel('Créditos', cuerpo, [], 'creditos');
}
