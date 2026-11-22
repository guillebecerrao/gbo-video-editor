---
id: BL-073
titulo: "Un reply informativo del agente se muestra como pregunta pendiente y frena Process review"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-001
estado: en-validacion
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
  - {estado: en-revision, fecha: 2026-11-22T17:12}
  - {estado: en-validacion, fecha: 2026-11-22T17:12, por: "orquestador: integrado en main 99eabdd, 899 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención
Reportado por la sesión que edita HelloWorld-Frameback (2026-11-22): un `frameback reply` informativo del agente en el hilo se mostró a Guillermo como pregunta pendiente y le bloqueó "Process review". El agente ahora informa solo con `update --reply`. Hay que distinguir en el protocolo/UI un reply que pide respuesta de uno informativo, y que solo el primero bloquee el envío de la ronda.

## Resultado esperado
El protocolo distingue un mensaje del agente que **pregunta** (pide respuesta al humano) de uno **informativo**. Solo las
preguntas reales cuentan como "pregunta sin responder" en la tarjeta, en el filtro *Needs info* y en el aviso de
"Process review"/"Submit round". Las revisiones existentes y el CLI 0.1.2 publicado siguen funcionando.

## Criterios de aceptación

- [x] `ThreadMessage` acepta un campo opcional `asks: boolean` (aditivo: un comentario sin el campo sigue validando y un lector viejo lo ignora). PROTOCOL documenta el campo y la regla.
- [x] Regla única de "pregunta sin responder": el último mensaje del hilo no es del humano **y** (`agent.status = needs_info` **o** el último mensaje del agente tiene `asks: true`). Un mensaje del agente sin `asks` (escrito por 0.1.2 o antes) solo cuenta como pregunta si el estado es `needs_info`; un mensaje con `asks: false` nunca cuenta por sí solo.
- [x] `frameback reply <target> <id> "…"` escribe un mensaje informativo (`asks: false`); `frameback reply --ask …` escribe una pregunta (`asks: true`). `frameback update --reply` sigue siendo una nota informativa en la tarjeta y nunca cuenta como pregunta.
- [x] MCP `frameback_reply` acepta `asks` (por defecto `false`) y su descripción explica cuándo usarlo.
- [x] El evento `thread.message` del agente lleva `asks` en `data`.
- [x] Un reply informativo del agente sobre un comentario `prepared`/`in_progress` NO aparece como pregunta en la tarjeta, NO cuenta en *Needs info* y NO dispara el aviso "unanswered agent questions" de Process review / Submit round; una pregunta (`--ask` o `needs_info`) sí.
- [x] Tests unitarios de la regla (incluido el caso legado sin `asks`), del store/CLI (`--ask` vs. por defecto) y del MCP.
- [x] CHANGELOG (Unreleased) y PROTOCOL actualizados.

## Fuera de alcance
- Bloquear duro el envío: el aviso sigue permitiendo "Send anyway" como hoy.
- Reescribir mensajes antiguos de revisiones existentes.

## Preguntas abiertas
- Un mensaje legado (sin `asks`) del agente con estado distinto de `needs_info` deja de contar como pregunta: es justo el caso del bug; si alguien preguntó con 0.1.2 sin poner `needs_info`, su pregunta ya no avisa (las guías de 0.1.2 pedían `needs_info` + hilo).

## Registro

- 2026-11-22 — creado (sesión sharing-frameback-20nov, uso real 2026-11-22).
- 2026-11-22 — criterios de aceptación escritos por el builder (rama feat/bl-073-077-senales-agente).
- 2026-11-22 — implementado en feat/bl-073-077-senales-agente: `ThreadMessage.asks`, `reply --ask`, MCP `asks`, regla única `isUnansweredQuestion` (core) / `hasUnansweredQuestion` (web); typecheck, tests, build y smoke en verde; e2e con binario: reply informativo no cuenta, `--ask` sí.
