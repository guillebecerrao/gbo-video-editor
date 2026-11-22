---
id: BL-046
titulo: "Navegación N4: marco web con rutas, riel y barra inferior"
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
toca: ["frameback/web/src/App.tsx", "frameback/web/src/lib/routes.ts", "frameback/web/src/lib/routes.test.ts", "frameback/web/src/components/AppShell.tsx", "frameback/web/src/components/NavRail.tsx", "frameback/web/src/components/SectionBar.tsx", "frameback/web/src/components/TopBar.tsx", "frameback/web/src/lib/layout.ts", "frameback/web/src/lib/layout.test.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043, BL-036]
asignacion: {carril: null, agente: "bl046", worktree: "../gbo-video-editor-bl046", rama: "feat/bl-046-marco-web"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de N5/N6", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:27}
  - {estado: en-revision, fecha: 2026-11-22T16:42}
  - {estado: en-validacion, fecha: 2026-11-22T16:42, por: "orquestador: integrado en main, 811 tests, smoke 16/16, Playwright bl038r2/mobr3/bl038r verdes"}
---

## Problema / intención
Parte N4 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§5 y N4 de §10); la spec es autoritativa. Dependencias: BL-043, BL-036.

## Resultado esperado

## Criterios de aceptación

- [ ] `routes.ts` parsea/forma `/p/<path>/<section>/<piece|sub>` por prefijo más largo contra la lista de proyectos; sección desconocida o proyecto inexistente → estado de error con link a Inicio (tests).
- [ ] Un link viejo `/?r=<rid>` de un video dentro de un proyecto termina en `/p/…/review/<piece>?r=<rid>` (replaceState); fuera de proyecto abre la vista suelta como hoy.
- [ ] ≥ 1101 px riel 72 px con etiquetas; 701–1100 riel 56 px con `aria-label`; ≤ 700 px barra inferior bajo la ActionBar, oculta con hoja `full`, composer/teclado abierto y en horizontal.
- [ ] `<nav aria-label="Sections">` con `aria-current`; atajos `g p` y `g 1/2/3` no interfieren con campos de texto ni con `1/2/3` de EP-002.
- [ ] El revisor con link de revisión no ve riel ni Inicio; la vista de revisión (incluido split de EP-002 y Sheet de EP-003) funciona igual (smoke).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
