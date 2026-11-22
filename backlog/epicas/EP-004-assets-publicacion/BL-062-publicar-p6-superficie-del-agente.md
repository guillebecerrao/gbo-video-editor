---
id: BL-062
titulo: "Publicar P6: superficie del agente para revisiones de assets"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/cli/open.ts", "frameback/src/cli/format.ts", "frameback/src/cli/index.ts", "frameback/src/cli/watch.ts", "frameback/src/core/export.ts", "frameback/src/mcp/server.ts", "frameback/docs/INTEGRATION.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-057, BL-058]
asignacion: {carril: null, agente: "bl062", worktree: "../gbo-video-editor-bl062", rama: "feat/bl-062-agente-assets"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de P3/P4", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:51}
  - {estado: en-revision, fecha: 2026-11-22T20:59}
  - {estado: en-validacion, fecha: 2026-11-22T20:59, por: "orquestador: integrado, tests y smoke verdes"}
---

## Problema / intención
Parte P6 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§5 y P6 de §7); la spec es autoritativa. Dependencias: BL-057, BL-058.

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback open <cover|post>` abre/crea la revisión de asset detectando variantes por nombre.
- [ ] `watch --text` muestra `cover-9x16/b [region]` y `copy instagram "quote"`; `list/show/export` y MCP incluyen `target`, `request` y `choice`.
- [ ] INTEGRATION.md explica el loop de variantes y elección para cualquier agente.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
