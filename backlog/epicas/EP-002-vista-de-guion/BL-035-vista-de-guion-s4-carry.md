---
id: BL-035
titulo: "Vista de guion S4: Carry-over por target"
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
toca: ["frameback/src/core/remap.ts", "frameback/src/core/store.ts", "frameback/src/core/remap.test.ts", "frameback/src/core/review-flow.test.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032, BL-033]
asignacion: {carril: null, agente: "bl035", worktree: "../gbo-video-editor-bl035", rama: "feat/bl-035-carry-by-target"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T10:57}
  - {estado: en-revision, fecha: 2026-11-22T11:01}
  - {estado: en-validacion, fecha: 2026-11-22T11:02}
---

## Problema / intención
Parte S4 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1, S2.

## Resultado esperado

## Criterios de aceptación

- [ ] Dada sección `s-hook` presente en v1 y v2 con rangos distintos, cuando se traspasa, entonces `method: target`, `exact` y `time` = nuevo rango.
- [ ] Fragmento `text` con quote ausente en v2 → `clamped`, sin offsets; objeto eliminado → `missing: true`, remap por fuente o `lost`.
- [ ] Comentarios sin target: comportamiento idéntico al actual (tests existentes en verde).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado f67bfb0 (304 tests, smoke). Decisiones de borde en SPEC §4; aceptada la del orquestador revisor: con guion v2 `stale` o ausente, remap por tiempo.
