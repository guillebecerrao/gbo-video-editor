---
id: BL-041
titulo: "Vista de guion S10: Propuestas de cambio de guion"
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
toca: ["frameback/src/core/schema.ts", "frameback/docs/PROTOCOL.md", "frameback/src/core/store.ts", "frameback/src/mcp/server.ts", "frameback/src/cli/index.ts", "frameback/web/src/components/ScriptPane.tsx", "frameback/web/src/components/CommentsPanel.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032, BL-037, BL-038]
asignacion: {carril: null, agente: "bl041", worktree: "../gbo-video-editor-bl041", rama: "feat/bl-041-script-proposals"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T11:48}
  - {estado: en-revision, fecha: 2026-11-22T12:03}
  - {estado: en-validacion, fecha: 2026-11-22T12:13}
---

## Problema / intención
Parte S10 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1, S6, S7.

## Resultado esperado

## Criterios de aceptación

- [ ] El agente adjunta a un comentario una propuesta `{target, before, after}` (CLI/MCP); validada contra el guion congelado (target existente).
- [ ] La UI muestra la propuesta en su lugar del guion como sugerencia (antes/después) y en la tarjeta del comentario; el revisor la acepta o la comenta; aceptar queda registrado en el comentario (el agente lo ve por watch).
- [ ] El guion vigente no cambia; la propuesta aceptada aparece como decisión en la versión siguiente (fixture v1→v2).
- [ ] Texto de la propuesta escapado (XSS) y limitado de tamaño.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 60a2a04 (375 tests, smoke, Playwright 28/28). CLI `frameback update --propose-target/--propose-before/--propose-after` y MCP `proposal`; `before` que no coincide se rechaza (PROTOCOL §8.7); Accept vía POST accept-proposal (permitido en share), evento comment.proposal_accepted.
- 2026-11-22 — integrado en main 68135bd (375 tests, smoke; Playwright de guion y teclado OK).
