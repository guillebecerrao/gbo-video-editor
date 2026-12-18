---
id: BL-108
titulo: "Fix: watch sobre una versión archivada re-crea carpetas fantasma en entregas/review/"
tipo: fix
via: evidencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S             # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/cli/watch.ts", "frameback/src/core/store.ts"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl108", worktree: "../gbo-video-editor-bl108", rama: "fix/bl-108-watch-archivada"}
lote: null
trazabilidad: {objetivo: null, origen: "sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:47}
  - {estado: aprobado, fecha: 2026-12-17T23:50, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-17T23:50}
  - {estado: en-revision, fecha: 2026-12-17T23:56}
  - {estado: en-validacion, fecha: 2026-12-17T23:56, por: "orquestador: verificado aparte (1456 tests, smoke 59, 5/5 sin flakiness), integrado en main 20203dd"}
---

## Problema / intención

## Resultado esperado
Un `frameback watch` que sigue corriendo cuando gbo-video archiva su versión no re-crea carpetas en la ruta vieja.

## Criterios de aceptación

- [ ] `watch` nunca crea la carpeta de revisión (ni `.cursors/`) si la revisión ya no existe en esa ruta.
- [ ] Si la revisión fue archivada (`entregas/anteriores/review/<stem>/` o la ruta nueva de BL-104), `watch` la sigue allí o termina con un mensaje claro; el cursor no se pierde.
- [ ] Test con la secuencia de `deliver.py`: watch activo → mover la revisión a anteriores → no aparece `entregas/review/<stem>/`.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749).
- 2026-12-17 — Detalle del reporte: un `frameback watch` que sigue corriendo sobre `_vNN` después de que `deliver.py` (gbo-video) mueve `entregas/review/<stem>_vNN` a `entregas/anteriores/review/` re-crea `entregas/review/<stem>_vNN/.cursors/watch.json` en la ruta vieja → carpetas fantasma en `review/` (la sesión las borró a mano). Sugerencias de la sesión: que `watch` no cree la carpeta de revisión si el video ya no existe, o que siga la revisión archivada. Posible coordinación con gbo-video (quien mueve es `deliver.py`).
- 2026-12-17 — implementado en rama fix/bl-108-watch-archivada: watch no crea review/.cursors si la revisión no existe; si se archiva la sigue (locateMovedReview) conservando cursor; si no la halla en 15 s termina con error claro. Tests en frameback/src/cli/watch.test.ts.
