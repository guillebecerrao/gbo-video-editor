---
id: BL-163
titulo: "Mostrar los tramos con el micrófono silenciado y poder pedir que no se silencie"
tipo: historia
via: evidencia
acepta: "Los tramos silenciados que declara el archivo de edición se ven en el carril de cada hablante; desde la interfaz se pide no silenciar una pieza o un tramo y el agente lo recibe como pedido estructurado"
padre: null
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
trazabilidad: {objetivo: null, origen: "Pedido de video-method (BL-024 de gbo-video), 2026-12-24; falta confirmarlo con Guillermo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T01:47}
  - {estado: aprobado, fecha: 2026-12-24T02:01, por: "Guillermo, 2026-12-24: «apruebo silenciar micrófonos y revisar en baja»"}
  - {estado: en-curso, fecha: 2026-12-24T02:02}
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

- 2026-12-24 — creado (Pedido de video-method (BL-024 de gbo-video), 2026-12-24; falta confirmarlo con Guillermo).

## Propuesta del lado de la skill

- `.timeline.json` declara `muted: [{speaker, start, end}]` y Frameback lo muestra.
- «No silenciar» llega como `request: {kind: "unmute", scope: "piece"|"range", start?, end?}` en un comentario, o como ajuste de pieza. Mientras no exista: comentario en texto libre.
