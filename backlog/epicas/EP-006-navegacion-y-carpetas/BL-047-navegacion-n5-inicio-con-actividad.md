---
id: BL-047
titulo: "Navegación N5: Inicio con actividad reciente y búsqueda"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/HomeView.tsx", "frameback/web/src/lib/home.ts", "frameback/web/src/lib/home.test.ts", "frameback/web/src/api/client.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-044, BL-046]
asignacion: {carril: null, agente: "bl047", worktree: "../gbo-video-editor-bl047", rama: "feat/bl-047-inicio"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo abre Inicio y llega a un proyecto concreto (búsqueda o lista) en < 10 s en el teléfono", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:02}
  - {estado: en-revision, fecha: 2026-11-22T20:09}
  - {estado: en-validacion, fecha: 2026-11-22T20:09, por: "orquestador: integrado 1fa9314, 1160 tests, smoke 26/26, Playwright desktop/iPhone"}
---

## Problema / intención
Parte N5 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§6 y N5 de §10); la spec es autoritativa. Dependencias: BL-044, BL-046.

## Resultado esperado

## Criterios de aceptación

- [ ] Lista por actividad reciente con chips (`vNN en revisión · N abiertos`, `Final ✓`, `Sin plantilla`, `invalid manifest`).
- [ ] Búsqueda insensible a mayúsculas y tildes sobre nombre + ruta (test: `entrevista` encuentra `Entrevísta`); sin resultados → mensaje con la consulta.
- [ ] Estados: sin raíz (aviso con el flag), raíz inaccesible, índice truncado, servidor caído con reintento.
- [ ] Revisiones fuera de proyectos aparecen en "Other reviews".

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
