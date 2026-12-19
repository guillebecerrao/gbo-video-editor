---
id: BL-129
titulo: "Transcripción: el aviso después de «Load it» se pierde, y quizás también el de comentarios sueltos"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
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
trazabilidad: {objetivo: null, origen: "verificación BL-125/126/127, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T15:12}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (verificación BL-125/126/127, 2026-12-19).

La transcripción carga bien, pero el aviso «Loaded the new transcript» desaparece o nunca se ve, según qué respuesta llegue primero. `ScriptPane.tsx` monta `SidecarNotice` en dos lugares y el resultado se pierde al cambiar de uno a otro. Por el mismo camino podría perderse el aviso de comentarios que quedaron sueltos (no probado). También hace inestable a `scripts/browser-transcript.mjs`.
