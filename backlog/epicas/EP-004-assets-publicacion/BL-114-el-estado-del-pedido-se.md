---
id: BL-114
titulo: "El estado del pedido se ve donde se pidió (Ask the agent en Publish y en la revisión), y un pedido igual abierto no se duplica"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl114", worktree: "../gbo-video-editor-bl114", rama: "feat/bl-114-pedido-en-contexto"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-18, tras un pedido de cover duplicado", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo ve en Publish que su pedido de cover fue recibido y avanza, y no crea duplicados", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T01:39}
  - {estado: aprobado, fecha: 2026-12-18T01:41, por: "Guillermo 2026-12-18"}
  - {estado: en-curso, fecha: 2026-12-18T01:41}
  - {estado: en-revision, fecha: 2026-12-18T02:07}
  - {estado: en-validacion, fecha: 2026-12-18T02:07, por: "orquestador: verificado aparte, integrado en main (lote nocturno 2026-12-18, historia limpia de datos privados)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo 2026-12-18, tras un pedido de cover duplicado).
- 2026-12-18 — implementado en feat/bl-114-pedido-en-contexto: estado en vivo donde se pide (Publish, revisión de covers, hoja del proyecto), aviso de pedido abierto igual antes de enviar, envío idempotente; typecheck, tests, build y smoke en verde; Playwright desktop + iPhone en verde.

### Pedido de Guillermo (2026-12-18)
No quiere ir a la pestaña Requests para saber si su pedido llegó. Si en Publish usa «Ask the agent» para pedir un cover, quiere ver **ahí mismo** que la sesión del Mac ya lo recibió y está trabajando en él. Además: si pide algo que ya tiene un pedido igual con un estado más avanzado (tomado o en curso), lo quiere saber antes de enviarlo otra vez, para no duplicarlo (caso real: dos «generate cover-9x16» a las 01:06 y 01:29).

## Criterios de aceptación (confirmados por Guillermo 2026-12-18)

- [ ] Donde se pide (tarjeta del artefacto en Publish, «Ask the agent» de la revisión, la hoja del proyecto), cada pedido muestra su estado en vivo: Enviado → Recibido por la sesión (pedido tomado) → Hecho, con la nota y el enlace a lo entregado. Se actualiza solo, sin recargar.
- [ ] «Recibido» distingue entre «la sesión del Mac lo tomó» y «nadie escucha ahora: lo tomará la próxima sesión».
- [ ] Antes de enviar, si hay un pedido abierto del mismo tipo para la misma pieza o artefacto, se muestra ese pedido con su estado y se ofrece «Ver ese pedido» o «Enviar otro igual». Por defecto no se duplica.
- [ ] El botón de enviar se deshabilita mientras se envía, así un doble toque no crea dos pedidos.
