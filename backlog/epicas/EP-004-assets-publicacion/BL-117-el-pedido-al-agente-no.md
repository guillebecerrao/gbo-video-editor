---
id: BL-117
titulo: "El pedido al agente no dice por qué «Save request» está deshabilitado (falta el texto)"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-18, proyecto nuevo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T13:31}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo 2026-12-18, proyecto nuevo).

El botón solo se habilita cuando hay texto en «Tell the agent». Elegir el tipo de pedido, las piezas y los archivos no alcanza, y nada lo indica. Opciones: mostrar «Escribe qué quieres» junto al botón o en el campo, o no exigir texto en los pedidos de primera versión cuando hay archivos de contexto.
- 2026-12-18 — Guillermo: además, el cuadro «Tell the agent» aparece deshabilitado, así que no hay forma de escribir. En el código el textarea no tiene `disabled`: falta reproducirlo en su dispositivo. Pide una casilla para guardar el pedido sin texto cuando todo está en la nota de contexto.
