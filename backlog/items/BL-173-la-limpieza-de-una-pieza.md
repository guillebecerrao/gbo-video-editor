---
id: BL-173
titulo: "La limpieza de una pieza aprobada también ofrece las versiones en vivo anteriores (carpetas .round)"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: propuesto
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Comprobación previa al merge de paso-bc (2026-12-25) y el pedido de Guillermo de liberar espacio (2026-12-24)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T15:49}
---

## Problema / intención

La limpieza tras aprobar la final (BL-146) solo mira archivos: una versión en vivo es una carpeta y nunca se ofrece. No hay riesgo de borrar de más, pero su espacio no se recupera desde Frameback. Sus medios pueden ser hardlinks compartidos con el proyecto de edición: hay que decir cuánto se libera de verdad.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-25 — creado (Comprobación previa al merge de paso-bc (2026-12-25) y el pedido de Guillermo de liberar espacio (2026-12-24)).
