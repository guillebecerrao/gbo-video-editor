---
id: BL-127
titulo: "Reabrir un video aprobado como final para hacerle mejoras"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl127", rama: "feat/bl127-reopen-final"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T14:15}
  - {estado: aprobado, fecha: 2026-12-19T14:15, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-19T14:15}
  - {estado: en-revision, fecha: 2026-12-19T15:47}
  - {estado: en-validacion, fecha: 2026-12-19T15:47, por: "orquestador: verificado aparte e integrado; falta servicio"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (Guillermo, 2026-12-19).
- 2026-12-19 — bl127: construido en la rama feat/bl127-reopen-final. «Reopen for changes» y «Keep as final» en la revisión (escritorio y teléfono). El estado se guarda en `.final-reopened.json` junto a la revisión, no en `review.json` (una CLI anterior lo borraría al reescribirlo) ni en el manifiesto, y solo cuenta mientras el puntero siga siendo esa misma aprobación. Una sola derivación (`src/server/final-state.ts`) alimenta la lista, Publish, la barra y el inicio. Los comentarios hechos mientras tanto se conservan. Eventos nuevos: `review.final_reopened` y `review.final_kept` (PROTOCOL §9.9.1).
- 2026-12-19 — bl127, retrabajo: una respuesta atrasada borraba de la pantalla un comentario recién escrito. `useReview` ordena ahora las respuestas por el `seq` del evento (`lastSeq` del bundle, cabecera aditiva `X-Frameback-Seq` en la lista de comentarios y en los cambios), no por orden de llegada; lo descartado se vuelve a pedir, con un máximo de tres reintentos. Las pruebas nuevas fallan con el hook anterior.
- 2026-12-19 — bl127, segundo retrabajo: si las consultas siguen fallando con el canal de eventos abierto, `useReview` sigue reintentando mientras sepa que está atrasado (tres veces rápido y luego cada vez más espaciado, hasta 30 s), y de inmediato al volver a la pestaña o a tener red. Se detiene al ponerse al día y no deja temporizadores al salir.

## Contexto
Guillermo aprobó un video como final, lo volvió a ver y quiere mejorarlo. Hoy no hay una forma explícita de reabrirlo. Aprobar una versión posterior ya reemplaza la final y guarda la anterior en `.previous/` (PROTOCOL §9.9).

## Comportamiento (propuesto por el orquestador; Guillermo pidió construirlo de inmediato)
- En un video final hay un botón «Reopen for changes», con una confirmación corta que explica qué pasa.
- Al reabrir, la pieza vuelve a estar en revisión: se puede comentar y usar Process review, y el agente prepara la versión siguiente.
- El archivo en `final/` no se borra ni se mueve: sigue siendo la última final buena hasta que se apruebe otra. La lista dice «Reopened», con la versión final que sigue vigente.
- Al aprobar la versión nueva, la final anterior pasa a `.previous/`, como hoy.
- Se puede deshacer («Keep as final») mientras no haya una versión nueva.

## Criterios de aceptación
- [ ] Reabrir y deshacer funcionan desde la revisión, en el escritorio y en el teléfono; solo el dueño (un revisor recibe 403).
- [ ] Ningún archivo de `final/` cambia al reabrir ni al deshacer.
- [ ] La lista de revisiones, Publish y la barra superior muestran el mismo estado, sin contradicciones.
- [ ] El agente se entera: un evento nuevo en `watch`, documentado en PROTOCOL y aditivo.
- [ ] Typecheck, tests, build, smoke y un check en Playwright en verde.
- 2026-12-19 — retrabajo 1: La verificación bloqueó el merge. Una respuesta atrasada del servidor puede pisar lo más nuevo en pantalla: un comentario recién escrito desaparece y Process review queda deshabilitado hasta recargar (el comentario sí queda guardado en el servidor). La lógica está en useReview.ts y, según el diff, ya venía de main; reabrir una final agrega un disparador nuevo. Se corrige en el hook, con un test que retrasa la respuesta.
- 2026-12-19 — retrabajo 2: La carrera original quedó resuelta. Falta: si el servidor deja de responder más allá de los 3 reintentos, un comentario nuevo no aparece hasta el evento siguiente (ya pasa en main). Se agrega un reintento lento mientras la pantalla esté atrasada.
