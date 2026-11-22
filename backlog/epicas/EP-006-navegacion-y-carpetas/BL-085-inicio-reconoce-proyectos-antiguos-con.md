---
id: BL-085
titulo: "Inicio reconoce proyectos antiguos con raw/ y edit/ aunque no tengan brief.md (HelloWorld no aparece)"
tipo: fix
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl085", worktree: "../gbo-video-editor-bl085", rama: "fix/bl-085-proyectos-antiguos"}
lote: null
trazabilidad: {objetivo: null, origen: "orquestador 2026-11-22: HelloWorld-Frameback no aparece en Projects del 4749", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T17:40}
  - {estado: aprobado, fecha: 2026-11-22T17:42, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T17:42}
  - {estado: en-revision, fecha: 2026-11-22T17:47}
  - {estado: en-validacion, fecha: 2026-11-22T17:47, por: "orquestador: integrado dc208e5, 913 tests, smoke; 4749 reiniciado"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] Una carpeta con `edit/` que contiene `review/` (HelloWorld-Frameback) se detecta como proyecto sin plantilla.
- [ ] Una carpeta con `raw/`|`RAW/` y `edit/` (sin brief.md/guion.md) se detecta.
- [ ] brief.md|guion.md + raw/|RAW/|edit/ sigue detectándose (19Nov).
- [ ] Un repo de código con solo `raw/` (o solo `edit/` sin `review/`) NO se detecta.
- [ ] Un proyecto dentro de otro detectado no se lista (sin anidados).
- [ ] typecheck, tests, build y smoke pasan; /api/projects sobre la carpeta real incluye HelloWorld-Frameback.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (orquestador 2026-11-22: HelloWorld-Frameback no aparece en Projects del 4749).
- 2026-11-22 — causa: la heurística de discover exige un archivo de HEURISTIC_FILES (brief.md…) además de una carpeta de HEURISTIC_DIRS; HelloWorld tiene raw/ y edit/ pero no brief.md.
