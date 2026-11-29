# Sinú Quest — Paquete de instrucciones para IA

**Versión:** 1.0  
**Repositorio de trabajo:** https://github.com/acosprimi/OVA_MATH.git  
**Carpeta de documentación:** `Documentacion/`

Este paquete define cómo deben trabajar las IA sobre Sinú Quest. Se utiliza junto con los siete documentos de diseño que se encuentran en `Documentacion/`.

## Contenido

1. `PROMPT_MAESTRO.md` — instrucción principal para iniciar el trabajo.
2. `REGLAS_NO_NEGOCIABLES.md` — restricciones que no se pueden incumplir.
3. `ROLES_IA.md` — coordinación de ChatGPT, Claude y Gemini.
4. `PROTOCOLO_DE_TRABAJO.md` — flujo de trabajo y control de cambios.
5. `PROTOCOLO_DE_PRUEBAS.md` — pruebas por niveles y reducción de consumo de tokens.
6. `PLANTILLA_DE_TAREAS.md` — formato para solicitar implementaciones posteriores.
7. `FASES_DE_DESARROLLO.md` — orden y criterios de aceptación de las fases.

## Cómo utilizarlo

- Adjuntar este ZIP a la IA que vaya a trabajar.
- Adjuntar también `SinuQuest_Documentacion_v1.0.zip` cuando la plataforma permita adjuntar archivos.
- Si la IA puede clonar el repositorio, debe leer la carpeta `Documentacion/` directamente.
- La documentación del repositorio es la referencia operativa. Si el ZIP adjunto y los archivos del repositorio difieren, la IA debe informar de la discrepancia antes de programar.
- Copiar `PROMPT_MAESTRO.md` como instrucción inicial.
- Para las tareas posteriores, utilizar `PLANTILLA_DE_TAREAS.md` y adjuntar solo los documentos y archivos necesarios.

## Estado conocido del repositorio al preparar este paquete

La vista pública consultada muestra la rama `main`, un commit y una carpeta llamada `Documentacion`. La IA debe inspeccionar el estado actual del repositorio al comenzar; no debe asumir que ya existe una aplicación o estructura de código. Si no encuentra código fuente, deberá preparar el proyecto desde cero dentro del repositorio, conservando la carpeta de documentación.

## Regla de seguridad

No borrar, mover, renombrar ni sobrescribir `Documentacion/`. No realizar `push`, publicar despliegues ni cambiar la configuración del repositorio sin autorización explícita del usuario.
