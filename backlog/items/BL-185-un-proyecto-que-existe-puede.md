---
id: BL-185
titulo: "Un proyecto que existe puede responder una vez que no existe"
tipo: fix
via: mantenimiento
acepta: null
padre: null
estado: propuesto
creado: 2026-12-26
actualizado: 2026-12-26
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pruebas de la 0.3.0 en Linux, 2026-12-26", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-26T09:19}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-26 — creado (pruebas de la 0.3.0 en Linux, 2026-12-26).

## Qué pasa

Si un pedido llega mientras el servidor recorre las carpetas y la ficha del proyecto se está reemplazando, el pedido usa ese recorrido ya empezado y responde «not a project» (404) una vez. Al repetirlo funciona; no se escribe ni se pierde nada. Segunda forma: si la ficha se lee a medio escribir y termina en el mismo instante, el error queda guardado hasta el cambio siguiente (la limpieza no propone nada: lado seguro).

Visto solo en pruebas, en Linux con carga. No es nuevo de la 0.3.0. Código: `ProjectIndex.get` (comparte el recorrido en curso) y `recordingFs` (firma solo con la fecha) en `projects.ts`.

## Criterios de aceptación

- [ ] Un pedido no recibe el resultado de un recorrido que empezó antes de un cambio ya terminado, o reintenta una vez antes de decir que el proyecto no existe.
- [ ] La firma incluye tamaño e inodo, no solo la fecha.
