---
id: BL-052
titulo: "Navegación N10: adoptar plantilla, plan y dry-run"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/adopt.ts", "frameback/src/core/adopt.test.ts", "frameback/src/core/__fixtures__/projects/", "frameback/src/cli/adopt.ts", "frameback/src/cli/index.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043]
asignacion: {carril: null, agente: "bl052", worktree: "../gbo-video-editor-bl052", rama: "feat/bl-052-adopt-plan"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de N11", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:15}
  - {estado: en-revision, fecha: 2026-11-22T16:25}
  - {estado: en-validacion, fecha: 2026-11-22T16:25, por: "orquestador: integrado en main dd8baba, 638 tests, smoke 16/16"}
---

## Problema / intención
Parte N10 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§8.3 y N10 de §10); la spec es autoritativa. Dependencias: BL-043.

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback adopt <dir>` imprime el plan (y `--json`) sin escribir nada (test: árbol idéntico antes/después).
- [ ] Fixture legacy (`RAW/`, videos `_vN` sueltos en `edit/` con `review/<stem>/` y sidecars) → plan mueve el más reciente a `entregas/` y el resto a `entregas/anteriores/`, cada uno con sidecars y revisión.
- [ ] Nunca propone renombrar, borrar ni sobreescribir; colisiones, symlinks y cruces de volumen → `conflicts`; lo ambiguo → `untouched` con razón.
- [ ] `planHash` estable para el mismo disco y distinto si cambia un mtime de origen.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
