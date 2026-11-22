---
id: BL-040
titulo: "Vista de guion S9: Seguridad, smoke e integración"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/scripts/smoke.mjs", "frameback/src/server/hardening.test.ts", "frameback/src/server/share.test.ts", "frameback/src/server/share.ts", "frameback/README.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032, BL-033, BL-034, BL-035, BL-036, BL-037, BL-038, BL-039]
asignacion: {carril: null, agente: "bl040", worktree: "../gbo-video-editor-bl040", rama: "feat/bl-040-script-security"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T12:13}
  - {estado: en-revision, fecha: 2026-11-22T12:46}
  - {estado: en-validacion, fecha: 2026-11-22T12:53}
---

## Problema / intención
Parte S9 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1–S8.

## Resultado esperado

## Criterios de aceptación

- [ ] Smoke cubre: open con guion → comentario con target → carry a v2 por target.
- [ ] Ataques: XSS en strings del guion, sidecar > 2 MB, `target` inválido por peer remoto con key → rechazados.
- [ ] Revisión de seguridad registrada en `backlog/revisiones/` antes de cualquier push.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado (6 commits, f64c5ce último): revisión de seguridad en backlog/revisiones/2026-11-22-seguridad-guion.md; 0 altos, 1 medio corregido (PATCH no validaba target), 6 bajos como seguimiento; 394 tests, smoke 16/16, Playwright 3 rondas verdes; test inestable arreglado en el producto (fin de cuadro).
- 2026-11-22 — integrado en main 83d2c7c (394 tests, smoke 16/16, Playwright verde).
