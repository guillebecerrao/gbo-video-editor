---
id: BL-034
titulo: "Vista de guion S3: Superficie del agente"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/cli/format.ts", "frameback/src/cli/watch.ts", "frameback/src/cli/index.ts", "frameback/src/core/export.ts", "frameback/src/mcp/server.ts", "frameback/src/core/webhook.ts", "frameback/docs/INTEGRATION.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032, BL-033]
asignacion: {carril: null, agente: "bl034", worktree: "../gbo-video-editor-bl034", rama: "feat/bl-034-script-agent-surface"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T10:50}
  - {estado: en-revision, fecha: 2026-11-22T10:53}
  - {estado: en-validacion, fecha: 2026-11-22T10:57}
---

## Problema / intención
Parte S3 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1 (S2 para datos reales).

## Resultado esperado

## Criterios de aceptación

- [ ] `watch --text`, `list`, `show`, `export md|json` muestran el target; sin tiempo no rompe el formato.
- [ ] `frameback script <reviewDir> [--json]` y `--check <file>` (exit ≠ 0 con errores legibles).
- [ ] MCP `frameback_get_script`; `frameback_get_comment` incluye `target`; instrucciones MCP actualizadas.
- [ ] Webhook: `quote` truncada a 280 chars (test).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 5517f11 (288 tests, smoke 7/7; `script --check` sobre fixtures: válidos 0, inválido 1 con errores legibles). Se integra junto con BL-033.
