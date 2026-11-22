---
id: BL-086
titulo: "Fix: la sección Review del marco no permite abrir el editor en proyectos antiguos (sin nombres de la convención)"
tipo: fix
via: urgencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/AppShell.tsx", "frameback/src/server/projects.ts", "frameback/web/src/components/FilesView.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl086", worktree: "../gbo-video-editor-bl086", rama: "fix/bl-086-review-proyectos-antiguos"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22 en el 4749: 'la tab de review no es funcional, no me presenta una interacción para abrir el editor'", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:49}
  - {estado: en-curso, fecha: 2026-11-22T17:49}
  - {estado: en-revision, fecha: 2026-11-22T18:05}
  - {estado: en-validacion, fecha: 2026-11-22T18:05, por: "orquestador: integrado 79a499b, 933 tests, smoke 20/20, Playwright verdes"}
---

## Problema / intención

En el 4749 (serve --root), al entrar a un proyecto y tocar Review no hay nada que abrir. `reviewablePieces()` (AppShell.tsx) solo lista piezas que salen de nombres de la convención (`parseAssetName`). Todos los proyectos de Guillermo hoy son antiguos (`edit/reel_v6.mp4`, `preview_madre_v3.mp4`), así que la lista queda vacía. Además, `POST /api/project/open-review` (BL-044) rechaza videos cuyo nombre no cumple la convención.

## Resultado esperado

## Criterios de aceptación

- [ ] Review de un proyecto muestra una lista de videos revisables: las revisiones que ya existen (en cualquier `review/` del proyecto, con estado, comentarios abiertos y versión), más los videos sin revisión. En proyectos antiguos, los de `edit/` y la raíz (no `raw/`); en proyectos con plantilla, las piezas actuales y anteriores. Lo más reciente primero.
- [ ] Tocar una revisión existente abre el editor de esa revisión dentro del marco. Tocar un video sin revisión la crea (open-review) y abre el editor.
- [ ] `open-review` acepta videos de proyectos antiguos con nombre libre, dentro del proyecto (safeResolve, extensión de video, nunca `raw/` salvo decisión explícita, nunca sidecars, `review/` ni dot-files). Sigue rechazando todo lo demás. Tests de ataque.
- [ ] En Files, la vista previa de un video tiene "Abrir en revisión".
- [ ] Si un proyecto tiene una sola revisión vigente, Review la abre directo.
- [ ] Teléfono vertical y horizontal; el revisor nunca ve el marco; sin regresión en `?r=` ni en el selector de versiones.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22 en el 4749: 'la tab de review no es funcional, no me presenta una interacción para abrir el editor').
