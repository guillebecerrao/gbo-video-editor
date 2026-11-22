---
id: BL-080
titulo: "Comentario general al video (sin tiempo): botón propio, fijo arriba del panel, el agente lo recibe como alcance 'todo el video'"
tipo: historia
via: evidencia
acepta: null
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl080", worktree: "../gbo-video-editor-bl080", rama: "feat/bl-080-comentario-general"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: preguntó si hay comentarios generales; hoy los hace como rango sobre una parte", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T16:43}
  - {estado: aprobado, fecha: 2026-11-22T16:45, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:46}
  - {estado: en-revision, fecha: 2026-11-22T17:04}
  - {estado: en-validacion, fecha: 2026-11-22T17:04, por: "orquestador: integrado en main a5dada1, 878 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención

Hoy cada comentario necesita un tiempo o un objeto del guion, así que una nota sobre el video entero ("el ritmo se cae en general", "la música está alta en todo") se hace como un rango arbitrario sobre una parte, y el agente la lee como algo local.

## Resultado esperado

Un comentario general sobre todo el video: se crea con su propio botón, queda fijado arriba del panel, no tiene marcador en el timeline, y el agente lo recibe con el alcance explícito "todo el video".

## Criterios de aceptación

Diseño: `anchor: { "scope": "video" }` (campo opcional nuevo; PROTOCOL §3.1). No se usa `target {kind:"video"}`: un target es un objeto del guion congelado (se valida contra él, tiene `id`, admite propuestas), y el video entero no lo es.

- [x] **Esquema.** `Anchor` acepta `scope: "video"` sin `time` ni `target` (regla `time || target || scope`); con `scope` rechaza `time`, `frame`, `region`, `entity`, `source`, `transcript` y `target` (400 en el API). Un ancla sin nada sigue fallando. Comentarios existentes (sin `scope`) se leen igual. — tests en `schema`/`store`/`server`.
- [x] **Crear (dueño y revisor remoto).** `POST /api/reviews/:rid/comments` con `{anchor:{scope:"video"}}` → 201, sin snapshot; también por un peer `--share`. — test de server + Playwright (cuerpo del POST).
- [x] **UI escritorio.** Botón "+ General comment" en la cabecera del panel de comentarios (solo si la revisión está en `reviewing`); abre el composer con el chip "General · Whole video", sin tiempo, sin nudge, sin región; al enviar, el POST lleva `anchor: {scope:"video"}`. — Playwright desktop.
- [x] **UI teléfono.** El mismo botón en la pestaña Comments del sheet (vertical); el composer del teléfono se abre y envía igual. — Playwright iPhone vertical.
- [x] **Fijado arriba, sin marcador.** En el panel, los generales van primero (antes de los de tiempo y de los de guion), con la etiqueta "Whole video"; no aparecen en el timeline de escritorio ni en el del teléfono. — test de `sortByTime` + Playwright.
- [x] **Agentes.** Los eventos `comment.*` llevan `data.scope` (`"video"` o `null`); `watch --text`, `list` y `show` imprimen `whole-video`; el export Markdown dice `Whole video (general comment)` y `- Scope: whole video…`; MCP `frameback_get_review` los lista primero con `scope:"video"`, y las descripciones de las herramientas MCP y el skill lo explican. — tests de format/export/MCP.
- [x] **Traspaso.** Al pasar a la versión siguiente, un comentario general abierto se traspasa con el ancla intacta (`remap: identity/exact`, nunca `lost`), aunque cambien timeline y guion. Los marcados `verified`/`resolved_by_human` no se traspasan (regla general). — test de carry.
- [x] **Submit.** "Process review" cuenta los generales (fila "About the whole video" en el diálogo; `review.submitted.counts` los incluye). — test de store.
- [x] **Compatibilidad.** Documentado en PROTOCOL §3.1 y CHANGELOG qué ve un lector ≤ 0.1.2: `watch --json/--text` muestra el evento sin tiempo; `list`/MCP 0.1.2 saltan el archivo (no se caen). 
- [x] **Sin regresión.** typecheck, tests, build y smoke (con un chequeo de comentario general) en verde; Playwright `mobr3.mjs` y `bl038r2.mjs` siguen pasando.

## Fuera de alcance

- Comentario general sobre una sección o sobre el guion entero (eso ya existe con `target`).
- Convertir un comentario existente en general desde la UI (el API lo permite con `PATCH anchor`).
- Botón propio en la barra inferior del teléfono (se usa la pestaña Comments del sheet para no apretar "+ Comment here" / "Submit round").

## Preguntas abiertas

- "Se traspasa siempre": se interpretó como "el ancla nunca se pierde"; un general ya verificado no se traspasa (misma regla que el resto). ¿Debe traspasarse aunque esté verificado?

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: preguntó si hay comentarios generales; hoy los hace como rango sobre una parte).
- 2026-11-22 — hoy no existe: el ancla exige time o target. Propuesta: target {kind:"video"} (o scope:video) en PROTOCOL §8/schema (zona caliente), botón 'Comentario general' en el panel y en el teléfono, fijado arriba, sin marcador en timeline; se traspasa siempre a la versión siguiente.
- 2026-11-22 — implementado en feat/bl-080-comentario-general: `anchor.scope: "video"` (PROTOCOL §3.1), botón "+ General comment" en el panel (escritorio y pestaña Comments del sheet), fijado arriba, sin marcador; agentes ven `scope` en eventos/CLI/MCP; carry identity/exact. typecheck, 823 tests, build y smoke (20 checks) en verde; Playwright bl080 24/24, mobr3 79/79, bl038r2 72/72.
