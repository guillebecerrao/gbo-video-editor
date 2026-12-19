---
id: BL-122
titulo: "Proyectos con varias piezas: estado de atención por pieza y un watch del proyecto completo"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-007
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl123", rama: "feat/bl123-review-list"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo vía sesión gbo-video, 2026-12-19: proyecto con 8 piezas", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T00:36}
  - {estado: aprobado, fecha: 2026-12-19T00:57, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-19T00:57}
  - {estado: en-revision, fecha: 2026-12-19T01:41}
  - {estado: en-validacion, fecha: 2026-12-19T01:41, por: "orquestador: verificado aparte e integrado; falta servicio"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (Guillermo vía sesión gbo-video, 2026-12-19: proyecto con 8 piezas).
- 2026-12-19 — construido el estado por pieza en la misma vista de BL-123 (`feat/bl123-review-list`): quién atiende cada pieza (oyentes vivos de §7 por nombre de cursor), «Process not taken» con su antigüedad (revisión `submitted` sin evento de agente tras el último `review.submitted`) y aviso visible a los 10 min; la lista se relee cada 30 s mientras está en pantalla. `watch --project` queda fuera (no era trivial).

## Contexto
Un proyecto real con 8 piezas (yt, 7 reels y portadas) atendido por una sola sesión. Dos «Procesar» quedaron unas 2 h sin atender y un comentario unas 4 h. La sesión re-armaba el watch cada 30 min y perdía eventos entre re-armados, y mientras renderizaba una pieza no atendía las demás. gbo-video propone un orquestador por proyecto con un agente por pieza (eso es de la skill gbo-video, en su backlog).

## Lo que ya existe
`watch` guarda un cursor durable (`.cursors/<name>.json`): reiniciado sin `--tail` ni `--since`, entrega una vez los eventos que llegaron mientras estaba detenido (PROTOCOL §7). Si se re-arma con `--tail`, se pierden.

## Propuesta para Frameback (por refinar con Guillermo)
- Una vista de estado por pieza en el proyecto: quién la atiende (presencia), comentarios abiertos y si hay un «Procesar» sin atender, con su antigüedad.
- `frameback watch --project <dir>`: un solo watch para todas las revisiones del proyecto, con cursor durable por revisión, para que un orquestador reparta a los agentes de pieza.
- Aviso visible cuando un «Procesar» lleva más de N minutos sin que nadie lo tome.
- 2026-12-19 — gbo-video confirmó que nunca usó `--tail`. El submit del reel-2 v02 (seq 13) no se perdió: llegó varios minutos tarde porque la sesión acumula notificaciones mientras trabaja. La causa está en una sola sesión atendiendo muchas piezas, no en el watch de Frameback. Eso refuerza el valor de la vista por pieza y del aviso de «Procesar» sin atender.
- 2026-12-19 — Guillermo lo aprueba junto con BL-123, en la misma vista. Alcance ahora: estado por pieza y «Procesar sin atender». `watch --project` queda fuera salvo que salga simple.
