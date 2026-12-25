---
id: BL-172
titulo: "Línea de 1 px fuera de la máscara en las cámaras de una versión en vivo"
tipo: fix
via: evidencia
acepta: "En una versión en vivo, una caja de video con esquinas redondeadas no deja ver video fuera de la máscara en ningún borde, con cajas pares e impares y fijas o animadas"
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
trazabilidad: {objetivo: null, origen: "Sesión de edición, v04 en vivo (2026-12-24)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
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

- 2026-12-24 — creado (Sesión de edición, v04 en vivo (2026-12-24)).
- 2026-12-24 — 832e791 en paso-bc. Nacía en el motor (composición 4:2:0 con posiciones o tamaños impares), no en el manifest. Medido por el constructor; falta verlo en la versión real.
