---
id: BL-171
titulo: "El punto de fuente de un comentario ignora la velocidad del corte"
tipo: fix
via: evidencia
acepta: "En una pieza acelerada, el punto de fuente de un comentario usa la razón del corte (fuente/video); un comentario pasa a la versión siguiente al mismo contenido aunque cambie el borde del corte, también si se guardó con la fórmula anterior; velocidad 1x sin cambios"
padre: null
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "software-engineering", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Sesión de edición, v04 en vivo de un episodio a 1,2x (2026-12-24)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T17:45}
  - {estado: en-curso, fecha: 2026-12-24T17:54}
  - {estado: en-revision, fecha: 2026-12-25T16:03}
  - {estado: en-validacion, fecha: 2026-12-25T16:03}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Sesión de edición, v04 en vivo de un episodio a 1,2x (2026-12-24)).
- 2026-12-24 — c13a4f0 en paso-bc. Ensayado sobre una copia de la v04 real con una v05 simulada (5 s recortados al inicio de un corte): 22 de 23 comentarios exactos. Falta el comentario sobre la placa de título, sin grabación debajo.
