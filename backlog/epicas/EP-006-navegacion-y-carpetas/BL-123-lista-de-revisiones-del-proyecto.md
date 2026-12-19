---
id: BL-123
titulo: "Lista de revisiones del proyecto: qué no he visto, qué requiere mi acción y volver fácil"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-006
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
trazabilidad: {objetivo: null, origen: "Guillermo vía sesión gbo-video, 2026-12-19: 8 piezas y 4 rondas de portadas en paralelo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T00:54}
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

- 2026-12-19 — creado (Guillermo vía sesión gbo-video, 2026-12-19: 8 piezas y 4 rondas de portadas en paralelo).
- 2026-12-19 — construido en `feat/bl123-review-list` junto con el estado por pieza de BL-122. Lista por pieza (vigente arriba, anteriores plegadas), `seenAt` del dueño en `<reviewDir>/.owner.json` vía `POST /api/reviews/:rid/seen` (owner/local; reviewer 403), contadores total/resueltos/«te necesitan» desde los estados existentes, «Final ✓» desde el puntero y «← Reviews» en escritorio y teléfono. Causa raíz del final «en revisión»: la lista pintaba `review.state` (aprobar como final nunca lo cambia, §9.9) e ignoraba el `isFinal` del puntero que el detalle ya calculaba (y que faltaba en filas sin revisión). Verificado: typecheck, tests, build, smoke, Playwright WebKit escritorio + iPhone, y en un clon APFS temporal de un proyecto real (borrado): el reel final se ve «Final ✓» y las 8 piezas se agrupan bien. Duda: las versiones abiertas antes de esta función sin actividad humana aparecen «Not opened» (no hay registro previo).

## Contexto
Con muchas piezas y versiones, Guillermo pierde la cuenta de qué versiones ya miró y comentó. Pasa en la vista `review?list=1` del proyecto.

## Pedido
1. Destacar las versiones que nunca abrió (primera apertura del dueño: `seenAt`), más allá de si comentó.
2. Contadores por versión: comentarios totales, resueltos (aplicados o verificados) y los que requieren su acción (verificar lo aplicado, responder un `--ask` o `needs_info`, apretar Procesar).
3. Lo no accionable no ocupa espacio: las versiones archivadas (`anteriores/`, o las entregadas con una siguiente) van colapsadas bajo la vigente de cada pieza.
4. Volver al listado: un «← Revisiones» visible, o un breadcrumb, también en el teléfono.

Se relaciona con BL-122: la misma vista podría mostrar «Procesar sin atender» y quién atiende cada pieza. Conviene diseñarlas juntas.
5. (Guillermo, 2026-12-19) Marcar las versiones aprobadas como final. Hoy un reel aprobado como final sigue apareciendo «en revisión» en la lista. La final sale del puntero (BL-107).

## Criterios de aceptación
- [ ] La lista por pieza muestra la versión vigente arriba y las anteriores plegadas debajo.
- [ ] Cada versión dice si la abrió el dueño (`seenAt` por revisión, solo el dueño); las nunca abiertas se destacan.
- [ ] Contadores por versión: total, resueltos y «requieren tu acción» (verificar lo aplicado, responder ask/needs_info, Procesar pendiente).
- [ ] La versión aprobada como final se marca «Final ✓», nunca «en revisión»; la pieza muestra que está terminada.
- [ ] Desde un video abierto de la lista hay un «← Revisiones» visible, en el escritorio y en el teléfono.
- [ ] BL-122 en la misma vista: quién atiende cada pieza (presencia) y «Procesar sin atender» con su antigüedad.
- [ ] Fluida con 8 piezas y muchas versiones; typecheck, tests, build, smoke y un check en Playwright en verde.
