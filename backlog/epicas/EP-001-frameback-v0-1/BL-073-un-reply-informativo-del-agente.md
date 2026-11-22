---
id: BL-073
titulo: "Un reply informativo del agente se muestra como pregunta pendiente y frena Process review"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-001
estado: en-curso
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl073", worktree: "../gbo-video-editor-bl073", rama: "feat/bl-073-077-senales-agente"}
lote: null
trazabilidad: {objetivo: null, origen: "sesión sharing-frameback-20nov, uso real 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna ronda queda bloqueada por un mensaje informativo del agente", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T13:07}
  - {estado: aprobado, fecha: 2026-11-22T16:51, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:51}
---

## Problema / intención
Reportado por la sesión que edita HelloWorld-Frameback (2026-11-22): un `frameback reply` informativo del agente en el hilo se mostró a Guillermo como pregunta pendiente y le bloqueó "Process review". El agente ahora informa solo con `update --reply`. Hay que distinguir en el protocolo/UI un reply que pide respuesta de uno informativo, y que solo el primero bloquee el envío de la ronda.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (sesión sharing-frameback-20nov, uso real 2026-11-22).
