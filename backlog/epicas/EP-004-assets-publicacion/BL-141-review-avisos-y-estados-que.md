---
id: BL-141
titulo: "Review: avisos y estados que se contradicen o no tienen salida"
tipo: fix
via: evidencia
acepta: "Un pedido de cover ya cumplido se cierra o se puede cerrar; una final no muestra a la vez terminada y en proceso; «Agent on your change» solo si hay un cambio pendiente"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl141", rama: "bl-141-review-fixes"}
lote: null
trazabilidad: {objetivo: null, origen: "uso real, reportado por una sesión de edición, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T23:54}
  - {estado: aprobado, fecha: 2026-12-20T00:12, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T00:12}
  - {estado: en-revision, fecha: 2026-12-20T00:58, por: "orquestador: construido; se integra junto en integration-night"}
  - {estado: en-validacion, fecha: 2026-12-20T01:05, por: "orquestador: integrado (2237 tests, 0 fallos)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (uso real, reportado por una sesión de edición, 2026-12-19).
- 2026-12-19 — caso y causas. Comprobado en el código por el orquestador: a, b y d. Reportado, sin comprobar: c y e.
  - a) El aviso de cover pide marcar el comentario como «Verified», pero ese botón solo existe si el comentario viene de una versión anterior (`web/src/lib/comments.ts`, `needsVerification`). Un pedido creado y aplicado en la misma versión queda sin salida; solo se puede borrar.
  - b) `pendingCover` (`web/src/lib/videoCover.ts`) mira solo el estado del dueño, no si el agente ya lo aplicó.
  - c) Si el video ya lleva el cover pedido, el aviso sigue abierto. Sugerencia: no mostrarlo o cerrar el pedido cuando el cover del video es el pedido.
  - d) «Agent on your change» sale con cualquier comentario del dueño que no esté `applied` ni `declined`, incluido uno informativo ya leído (`src/core/asset-status.ts`).
  - e) Una final con la revisión enviada muestra a la vez «Final», «Sent to agent. It is processing» y «Agent hasn't read your submit». El agente no tiene cómo responder «nada que cambiar».
