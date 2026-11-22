---
id: BL-077
titulo: "Indicador de agente escuchando: la revisión muestra si hay un watch/agente conectado y avisa cuando un comentario no lo recibe nadie"
tipo: historia
via: evidencia
acepta: null
padre: null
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
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: comentó en HelloWorld (0.2.0) y nadie lo atendía; no había watch y la interfaz no lo decía", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T16:11}
  - {estado: aprobado, fecha: 2026-11-22T16:51, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:51}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: comentó en HelloWorld (0.2.0) y nadie lo atendía; no había watch y la interfaz no lo decía).
- 2026-11-22 — evidencia relacionada (ministra): dos review.submitted que el watch sí emitió (cursor guardado pasó el seq) pero el agente no vio; un indicador de 'último evento leído por el agente' lo habría hecho visible.
