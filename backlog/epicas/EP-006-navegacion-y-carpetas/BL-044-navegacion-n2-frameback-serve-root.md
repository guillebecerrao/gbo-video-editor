---
id: BL-044
titulo: "Navegación N2: frameback serve --root e índice de proyectos"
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
toca: ["frameback/src/server/projects.ts", "frameback/src/server/projects.test.ts", "frameback/src/server/app.ts", "frameback/src/server/index.ts", "frameback/src/cli/serve.ts", "frameback/src/cli/index.ts", "frameback/src/core/api.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043]
asignacion: {carril: null, agente: "bl044", worktree: "../gbo-video-editor-bl044", rama: "feat/bl-044-serve-root"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de N5/N6", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:15}
  - {estado: en-revision, fecha: 2026-11-22T16:23}
  - {estado: en-validacion, fecha: 2026-11-22T16:23, por: "orquestador: integrado c4e31e0, 601 tests, smoke 16/16"}
---

## Problema / intención
Parte N2 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§3 y N2 de §10); la spec es autoritativa. Dependencias: BL-043.

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback serve --root <dir>` (o `FRAMEBACK_ROOT`) arranca sin video; sin raíz, `GET /api/projects` → `{root:{configured:false}}` y el resto se comporta como hoy.
- [ ] `GET /api/projects` lista proyectos de la raíz demo ordenados por actividad reciente, con chips de estado y `truncated`; ninguna respuesta contiene rutas absolutas.
- [ ] `GET /api/project?path=` devuelve piezas, artefactos, versiones, finales y revisiones vinculadas; `path` que no es proyecto → 404; traversal → 400.
- [ ] `POST /api/project/open-review {path,file}` registra solo videos `current|previous` del proyecto y devuelve `rid`; otro archivo → 400.
- [ ] Caché: tocar un archivo en `entregas/` actualiza la actividad en la siguiente llamada (test con mtime).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — integrado en main (c4e31e0). Desvíos a confirmar: ProjectsResponse.root pasa a {configured,error?}; rutas usan can() con res.locals.principal (BL-045 debe setearlo); thumbUrl null; smoke de serve queda para BL-054.
