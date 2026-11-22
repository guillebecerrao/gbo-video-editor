---
id: BL-067
titulo: "Remoto R3: crear proyecto con selector de carpeta"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: en-curso
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/projects.ts", "frameback/src/server/folders.ts", "frameback/src/server/folders.test.ts", "frameback/src/server/app.ts", "frameback/web/src/components/NewProjectSheet.tsx", "frameback/web/src/components/FolderPicker.tsx", "frameback/web/src/lib/projectName.ts", "frameback/web/src/lib/projectName.test.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-044, BL-065]
asignacion: {carril: null, agente: "bl067", worktree: "../gbo-video-editor-bl067", rama: "feat/bl-067-crear-proyecto"}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo crea desde el teléfono un proyecto en una subcarpeta nueva en < 30 s", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:05}
---

## Problema / intención
Parte R3 de `backlog/epicas/EP-005-remoto/SPEC.md` (§4 y R3 de §9); la spec es autoritativa. Dependencias: BL-044, BL-065.

## Resultado esperado

## Criterios de aceptación

- [ ] `GET /api/folders` lista solo carpetas bajo la raíz (marca proyectos, no entra en ellos ni en dot-dirs); `POST /api/folders` crea subcarpeta sin sobreescribir, profundidad ≤ 5.
- [ ] `POST /api/projects` crea `AAAA-MM-DD_topico_situacion` + `raw/` + `contexto/` + `proyecto.json` atómicamente; existente → 409 con sugerencia `-2`.
- [ ] La UI translitera la sugerencia (tildes, ñ, mayúsculas) y muestra la ruta final antes de confirmar.
- [ ] Traversal en `parent` o nombre con separadores → 400; reviewer → 403.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
