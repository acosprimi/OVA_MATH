# Protocolo de trabajo con IA — Sinú Quest

## 1. Preparación

Antes de cada tarea:
1. Confirmar repositorio y rama.
2. Ejecutar `git status --short`.
3. Revisar si hay cambios del usuario.
4. Leer el documento de diseño pertinente.
5. Identificar archivos implicados.
6. Definir criterios de aceptación.

No empezar a modificar hasta comprender el alcance.

## 2. Alcance mínimo

Cada solicitud debe cambiar la menor cantidad de archivos necesaria.

La IA debe evitar:
- Reformatear todo el repositorio.
- Renombrar módulos no relacionados.
- Cambiar dependencias sin necesidad.
- Reemplazar sistemas existentes que ya funcionan.
- Crear abstracciones prematuras.
- Duplicar fuentes de datos.
- Añadir librerías para tareas sencillas.

## 3. Lectura selectiva para reducir tokens

Orden recomendado:
1. Leer el requisito exacto.
2. Buscar símbolos o componentes involucrados.
3. Leer el archivo objetivo.
4. Leer solo sus dependencias directas.
5. Revisar pruebas relacionadas.
6. Implementar.

No leer todos los archivos del proyecto en cada tarea. No imprimir carpetas completas ni archivos largos si basta un fragmento.

## 4. Ciclo de implementación

1. Diagnóstico breve.
2. Plan de cambios.
3. Implementación.
4. Pruebas específicas.
5. Verificación de tipos/compilación.
6. Revisión del diff.
7. Resumen de entrega.
8. Commit cuando el usuario lo autorice o cuando el flujo de trabajo lo indique expresamente.

## 5. Documentación

`Documentacion/` contiene los requisitos oficiales.

No editarla durante una tarea de código normal. Si se descubre una contradicción:
- Detener el cambio que dependa de ella.
- Explicar el conflicto.
- Proponer una corrección.
- Esperar autorización para cambiar la documentación.

No crear una segunda versión de los requisitos dentro de `src/`.

## 6. Git y seguridad

- No ejecutar `git reset --hard`.
- No ejecutar `git clean -fd`.
- No borrar archivos no relacionados.
- No sobrescribir cambios sin revisar.
- No hacer push ni publicar despliegues sin autorización.
- Si se crea una rama, informar su nombre.
- Mantener `main` como referencia estable.
- Preferir una rama de desarrollo si el entorno lo permite.

## 7. Dependencias

Antes de instalar una librería:
- Explicar por qué se necesita.
- Comprobar si Three.js, TypeScript o APIs nativas ya resuelven la tarea.
- Considerar el peso final y el HTML autónomo.
- Evitar dependencias que generen recursos externos en runtime.
- Fijar versiones y conservar el lockfile.

## 8. Entrega por tarea

Informar:
- Qué se implementó.
- Archivos nuevos/modificados.
- Pruebas ejecutadas y resultados.
- Limitaciones.
- Qué queda pendiente.
- Cómo probar manualmente.

No utilizar expresiones como “todo funciona perfectamente” sin evidencias.
