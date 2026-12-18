---
id: BL-119
titulo: "Panel de script: transcripción comentable aunque los sidecars lleguen después de abrir la revisión"
tipo: historia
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
trazabilidad: {objetivo: null, origen: "Guillermo vía sesión gbo-video, 2026-12-18", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T20:10}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo vía sesión gbo-video, 2026-12-18).
- 2026-12-18 — construido en feat/bl119-transcript: vista «Transcript» por hablante (turnos con «Nombre:» y color, clic para buscar, turno activo resaltado, comentarios §8.6 sobre palabras, virtualizada), aviso «New transcript available: Load it» con re-congelado que conserva o marca como detached los comentarios (§8.10, solo owner/local), aviso «No transcript» sin palabras. Typecheck, 1 648 tests, build, smoke y chequeo WebKit (escritorio + iPhone 13, 100 min, 2 hablantes) en verde.

## Contexto
Guillermo quiere comentar sobre el texto de la conversación, no solo sobre el guion estratégico. La función existe (§8.3 y ScriptComments.tsx), pero no se veía: los sidecars (.timeline.json y .script.json) se escribieron después de crear la revisión y review.timeline quedó null.

## Propuestas
- a. Detectar sidecars que aparecen o cambian después de crear la revisión, y ofrecer congelarlos de nuevo desde la interfaz.
- b. Si el script no tiene palabras (no hay track words), decirlo en el panel, en vez de mostrar solo el texto del guion.
- c. Una vista «Transcripción» por hablante (meta.speaker), aunque no haya script.json.
