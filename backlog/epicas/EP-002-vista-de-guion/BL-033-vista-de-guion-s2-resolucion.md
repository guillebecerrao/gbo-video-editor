---
id: BL-033
titulo: "Vista de guion S2: Resolución, congelado y API"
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
toca: ["frameback/src/server/prepare.ts", "frameback/src/core/store.ts", "frameback/src/core/api.ts", "frameback/src/server/app.ts", "frameback/src/cli/open.ts", "frameback/src/cli/index.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032]
asignacion: {carril: null, agente: "bl033", worktree: "../gbo-video-editor-bl033", rama: "feat/bl-033-script-freeze"}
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
  - {estado: en-revision, fecha: 2026-11-22T10:54}
  - {estado: en-validacion, fecha: 2026-11-22T10:57}
---

## Problema / intención
Parte S2 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1.

## Resultado esperado

## Criterios de aceptación

- [ ] Dado `<stem>.script.json` válido, cuando `frameback open`, entonces se congela y `review.script.status` es correcto.
- [ ] `--script` re-congela una revisión existente; `--no-script` lo omite; inválido o > 2 MB → warning, sin guion.
- [ ] El bundle incluye `script` y `scriptStatus`; sin guion → `script: null`.
- [ ] `POST` comentario con `target` inexistente → 400 `invalid_target`; con target válido sin tiempo → 201.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 0a4e6d0 (295 tests, smoke; e2e en demo: congelado ok, target válido sin tiempo 201, inválido 400 invalid_target). Cambio: POST comentarios responde 201 (antes 200); anotar en CHANGELOG.
