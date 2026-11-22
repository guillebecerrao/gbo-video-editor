---
id: BL-053
titulo: "Navegación N11: adoptar plantilla, aplicar, deshacer y registrar"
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
toca: ["frameback/src/core/adopt.ts", "frameback/src/server/app.ts", "frameback/src/server/projects.ts", "frameback/src/cli/adopt.ts", "frameback/web/src/components/AdoptDialog.tsx", "frameback/web/src/components/HomeView.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-052, BL-044, BL-048]
asignacion: {carril: null, agente: "bl053", worktree: "../gbo-video-editor-bl053", rama: "feat/bl-053-adoptar-aplicar"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo adopta la plantilla en un proyecto existente y lo encuentra ordenado sin perder revisiones", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T17:54}
  - {estado: en-revision, fecha: 2026-11-22T18:17}
  - {estado: en-validacion, fecha: 2026-11-22T18:17, por: "orquestador: integrado c7317f7, 965 tests, smoke 20/20, e2e apply/undo en copias sintéticas"}
---

## Problema / intención
Parte N11 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§8.3 y N11 de §10); la spec es autoritativa. Dependencias: BL-052, BL-044, BL-048.

## Resultado esperado

## Criterios de aceptación

- [ ] `--apply <planHash>` ejecuta el plan, crea `proyecto.json`, `contexto/`, `final/` y escribe `.frameback/adopt/<iso>.json` con inversas; disco cambiado → `plan_stale`.
- [ ] Tras aplicar, `frameback open` de un video movido retoma su revisión con todos sus comentarios y la cadena `previous` (test de integración).
- [ ] `--undo <log>` restaura el árbol original (test de ida y vuelta); se detiene en el primer conflicto y lo informa.
- [ ] HTTP `adopt/apply` solo local (owner y reviewer → 403); la UI muestra plan → confirmación → resultado con el log.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — decisiones por defecto del orquestador tras BL-052 (Guillermo puede cambiarlas): (1) con conflictos (`status: partial`) `--apply` se niega por defecto; aplicar solo las bases limpias requiere un flag explícito. (2) Los nombres heredados (`reel_v3.mp4`) se mueven sin renombrar; renombrar a la convención es un paso aparte, explícito y con su propio dry-run, no parte de adopt. (3) Un archivo cuyo nombre parece final (`final_*`) se marca como advertencia y se deja fuera hasta que el humano decida. (4) `_reemplazados/` y subcarpetas con medios versionados quedan intactas (solo se mueven archivos sueltos de `edit/` o raíz).
- 2026-11-22 — integrado. Preguntas abiertas: nombres tipo final_vN quedan retenidos sin --include-final-named; .frameback/adopt/ se conserva tras undo como auditoría; undo es para justo después de adoptar (cambios posteriores en review.json lo detienen); otro servidor con la revisión registrada no se detecta (su pestaña se rompe, sin pérdida de datos) → apagar 4747/4748 antes de migrar.
