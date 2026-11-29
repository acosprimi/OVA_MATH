# Roles y coordinación de ChatGPT, Claude y Gemini

## 1. Principio de coordinación

Las tres IA pueden participar, pero no deben modificar simultáneamente la misma copia de trabajo.

**Regla:** una IA implementadora por tarea. Las demás pueden revisar en modo lectura o trabajar en una tarea independiente.

## 2. Distribución inicial propuesta

| IA | Rol principal | Puede modificar código |
|---|---|---|
| ChatGPT | Coordinación, arquitectura, integración y aceptación | Sí, cuando sea el implementador asignado |
| Claude | Implementación de tareas delimitadas | Sí, cuando sea el implementador asignado |
| Gemini | Revisión independiente, auditoría y contraste | Por defecto no; solo con tarea explícita |

Esta distribución es una organización inicial, no una afirmación de que una IA sea universalmente superior. Puede cambiarse según el resultado de pruebas reales.

## 3. Coordinador

El coordinador:
- Mantiene la coherencia con los documentos.
- Divide el trabajo en tareas pequeñas.
- Identifica dependencias.
- Evita cambios simultáneos.
- Revisa criterios de aceptación.
- Decide qué revisión adicional hace falta.
- Mantiene una única versión estable.

No debe solicitar a las tres IA que implementen la misma función en paralelo.

## 4. Implementador

La IA implementadora:
- Lee los documentos y archivos necesarios.
- Revisa el estado de Git.
- Modifica solo el alcance asignado.
- Ejecuta pruebas específicas.
- Informa archivos modificados.
- No oculta limitaciones.
- No hace push ni despliegues sin autorización.

Debe entregar código funcional, no solo una explicación o pseudocódigo.

## 5. Revisor independiente

La IA revisora:
- Lee el requisito correspondiente.
- Revisa el diff o los archivos modificados.
- Comprueba lógica, arquitectura, matemática y accesibilidad.
- Busca regresiones.
- Clasifica hallazgos por gravedad.
- Sugiere correcciones concretas.

Por defecto no debe editar el código. Si detecta un problema, lo reporta para que el implementador lo corrija.

## 6. Cuándo usar cada IA

No es necesario utilizar las tres en todas las tareas.

- Cambio pequeño y aislado: una IA implementadora.
- Módulo matemático o riel: implementador y revisión independiente.
- Cambio de arquitectura: coordinador y revisión técnica antes de implementar.
- Diseño visual: implementador y revisión visual.
- Integración final: coordinador, pruebas automatizadas y auditoría independiente.

## 7. Formato de revisión

La IA revisora deberá responder:

```text
REVISIÓN: [nombre de la tarea]

Resultado: APROBADO / APROBADO CON OBSERVACIONES / RECHAZADO

Hallazgos críticos:
- ...

Hallazgos importantes:
- ...

Hallazgos menores:
- ...

Requisitos incumplidos:
- ...

Pruebas que faltan:
- ...

Recomendación:
- ...
```

No debe reescribir el proyecto completo ni convertir preferencias personales en errores críticos.

## 8. Evitar conflictos

- No abrir dos sesiones de IA con permiso de escritura sobre el mismo directorio al mismo tiempo.
- Si una IA revisa, utilizar una copia o diff de solo lectura.
- Integrar cambios mediante commits pequeños.
- Resolver conflictos manualmente.
- No permitir que una IA borre cambios realizados por otra sin revisión.
