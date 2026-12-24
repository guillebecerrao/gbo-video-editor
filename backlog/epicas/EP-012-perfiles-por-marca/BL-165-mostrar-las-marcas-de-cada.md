---
id: BL-165
titulo: "Mostrar las marcas de cada proyecto: cuál manda y a qué hablante va cada una"
tipo: historia
via: evidencia
acepta: "Frameback lee marcas de proyecto.json ([{id, papel: principal|presenta|apoyo, persona?}]) y las muestra en el proyecto y en la revisión, con su papel y, si tiene persona, en el carril de ese hablante; avisa sin rechazar si no hay exactamente una principal o si una persona no coincide con ningún hablante; claves desconocidas se conservan; sin datos de marca concretos en el repo; PROTOCOL §9.1 actualizado"
padre: EP-012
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
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-24: «sí, dale que aparezcan las marcas en frameback»", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T02:13}
  - {estado: en-curso, fecha: 2026-12-24T02:14}
  - {estado: en-revision, fecha: 2026-12-24T03:16, por: "orquestador: verificado y revisado con ataques"}
  - {estado: en-validacion, fecha: 2026-12-24T03:16, por: "orquestador: integrado en 6b90236 (2589 tests, smoke, ataques: INTEGRAR)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Guillermo, 2026-12-24: «sí, dale que aparezcan las marcas en frameback»).
