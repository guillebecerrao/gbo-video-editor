---
id: BL-123
titulo: "Lista de revisiones del proyecto: qué no he visto, qué requiere mi acción y volver fácil"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-006
estado: propuesto
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo vía sesión gbo-video, 2026-12-19: 8 piezas y 4 rondas de portadas en paralelo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T00:54}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (Guillermo vía sesión gbo-video, 2026-12-19: 8 piezas y 4 rondas de portadas en paralelo).

## Contexto
Con muchas piezas y versiones, Guillermo pierde la cuenta de qué versiones ya miró y comentó. Pasa en la vista `review?list=1` del proyecto.

## Pedido
1. Destacar las versiones que nunca abrió (primera apertura del dueño: `seenAt`), más allá de si comentó.
2. Contadores por versión: comentarios totales, resueltos (aplicados o verificados) y los que requieren su acción (verificar lo aplicado, responder un `--ask` o `needs_info`, apretar Procesar).
3. Lo no accionable no ocupa espacio: las versiones archivadas (`anteriores/`, o las entregadas con una siguiente) van colapsadas bajo la vigente de cada pieza.
4. Volver al listado: un «← Revisiones» visible, o un breadcrumb, también en el teléfono.

Se relaciona con BL-122: la misma vista podría mostrar «Procesar sin atender» y quién atiende cada pieza. Conviene diseñarlas juntas.
