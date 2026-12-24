---
id: BL-162
titulo: "La lista de revisiones falla entera si una revisión perdió su review.json"
tipo: fix
via: mantenimiento
acepta: "GET /api/reviews omite (y reporta) una revisión ilegible en vez de responder error; las demás se listan"
padre: EP-010
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-b1224", rama: "batch-1224"}
lote: null
trazabilidad: {objetivo: null, origen: "Diagnóstico del 2026-12-24", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T01:35}
  - {estado: aprobado, fecha: 2026-12-24T02:02, por: "orquestador: arreglo de mantenimiento ligado a BL-161, dentro de lo aprobado por Guillermo"}
  - {estado: en-curso, fecha: 2026-12-24T02:02}
  - {estado: en-revision, fecha: 2026-12-24T02:31, por: "orquestador: verificado y revisado con ataques"}
  - {estado: en-validacion, fecha: 2026-12-24T02:31, por: "orquestador: integrado en cb34238"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Diagnóstico del 2026-12-24).
- 2026-12-24: hoy `GET /api/reviews` responde error porque falta `review.json` en la revisión de un cover v02 de un proyecto. Sin cambiar nada en el proyecto.
