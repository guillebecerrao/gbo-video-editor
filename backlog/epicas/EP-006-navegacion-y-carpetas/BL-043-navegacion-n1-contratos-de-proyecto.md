---
id: BL-043
titulo: "Navegación N1: contratos de proyecto y fixtures"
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
toca: ["frameback/src/core/project.ts", "frameback/src/core/project.test.ts", "frameback/src/core/__fixtures__/projects/", "frameback/src/core/api.ts", "frameback/src/core/index.ts", "frameback/src/server/capabilities.ts", "frameback/src/server/capabilities.test.ts", "frameback/docs/PROTOCOL.md", "frameback/examples/make-projects-demo.mjs", "frameback/package.json"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl043", worktree: "../gbo-video-editor-bl043", rama: "feat/bl-043-project-contract"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de N5/N6 (encontrar el final en segundos)", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:54}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T13:24}
  - {estado: en-revision, fecha: 2026-11-22T13:35}
  - {estado: en-validacion, fecha: 2026-11-22T13:43}
---

## Problema / intención
Parte N1 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§3, §4, §9 y N1 de §10); la spec es autoritativa.

## Resultado esperado

## Criterios de aceptación

- [ ] Zod `ProjectManifest` según §3: manifiesto válido parsea; `layout` con `..` o ruta absoluta, o archivo > 256 KB → inválido con razón legible.
- [ ] `parseAssetName` acepta `ia_entrevista-calle_reel_v07.mp4`, `…_reel-2-backstage_cover-9x16_b_v02.jpg` (pieza con número y slug), `…_yt_thumb-16x9_v03.jpg`, `…_reel_post_v02.md`, `…_reel_final.mp4`; rechaza mayúsculas, tildes, ñ, `v7` (un dígito) formato desconocido y `reel-2` sin slug, con razón.
- [ ] `classify` devuelve `current|previous|final|unclassified|workshop|hidden` según carpeta + patrón (tabla de casos en test).
- [ ] `safeResolve(root, rel)` rechaza absolutas, `..` (también URL-encoded), NUL, `\`, y symlinks que salen de la raíz (fixture con symlink).
- [ ] `discover` (fs inyectable) respeta profundidad 5, no desciende en proyectos, no sigue symlinks, detecta legacy por heurística y marca `truncated` al agotar presupuesto.
- [ ] `can(principal, action)` implementa la matriz de §9 con default denegar; test exhaustivo de la matriz.
- [ ] PROTOCOL.md §9 documenta manifiesto, plantilla y convención; `schema.ts` no se toca.
- [ ] `npm run demo:projects` genera una raíz sintética (con plantilla, legacy, sin clasificar) sin datos personales.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 97ab2f3 (570 tests, smoke 16/16). Regex en project.ts:181 y PROTOCOL §9.3 (test que las mantiene iguales). Pendiente decidir con Guillermo: ¿al aprobar como final una variante se quita la letra?
- 2026-11-22 — integrado en main 77a6572 (570 tests, smoke 16/16, Playwright sin regresiones). Avisado a gbo-video.
