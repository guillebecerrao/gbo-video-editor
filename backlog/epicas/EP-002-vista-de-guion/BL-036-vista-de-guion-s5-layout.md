---
id: BL-036
titulo: "Vista de guion S5: Layout"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/App.tsx", "frameback/web/src/styles.css", "frameback/web/src/components/SplitLayout.tsx", "frameback/web/src/lib/layout.ts", "frameback/web/src/components/Dialogs.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032]
asignacion: {carril: null, agente: "bl036", worktree: "../gbo-video-editor-bl036", rama: "feat/bl-036-script-layout"}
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
  - {estado: en-revision, fecha: 2026-11-22T10:56}
  - {estado: en-validacion, fecha: 2026-11-22T11:00}
  - {estado: validado, fecha: 2026-11-22T16:10, por: "Guillermo (prueba 0.2.0 en iPhone y Mac, 2026-11-22)"}
---

## Problema / intención
Parte S5 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1 (tipos).

## Resultado esperado

## Criterios de aceptación

- [ ] Modos 1/2/3, divisor por mouse y teclado, ratio acotado, persistencia y fallback si localStorage falla.
- [ ] En modo `script` el audio sigue y el estado del player se conserva al volver.
- [ ] Atajos no interfieren con campos de texto; HelpOverlay actualizado; drawer < 1100 px.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado c9e47b9 (290 tests, smoke; Playwright escritorio/tablet/teléfono). Por defecto `split` solo si la revisión tiene guion (si no, `video`), según SPEC §6: se mantiene. ScriptPane recibe hoy la referencia `review.script`; BL-037 tomará el documento del bundle (`script`, de BL-033).
