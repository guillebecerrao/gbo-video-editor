---
id: BL-074
titulo: "Fix: la cadena nextVideo se rompe al archivar la versión anterior en entregas/anteriores/"
tipo: fix
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core", "frameback/src/server"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl074", worktree: "../gbo-video-editor-bl074", rama: "feat/bl-074-075-cadena-archivada"}
lote: null
trazabilidad: {objetivo: null, origen: "gbo-video-method-b8 (prueba de deliver.py, BL-003 de gbo-video)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T15:31}
  - {estado: aprobado, fecha: 2026-11-22T16:51, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:51}
  - {estado: en-revision, fecha: 2026-11-22T17:04}
  - {estado: en-validacion, fecha: 2026-11-22T17:04, por: "orquestador: integrado en main a5dada1, 878 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención

gbo-video (`deliver.py`) archiva la versión anterior en `entregas/anteriores/` con sus sidecars y su `review/<stem>/`. Después, el `nextVideo` relativo que guardó la revisión de v01 (`../../v02.mp4`) ya no resuelve, y `/media/v01/next` responde 400. PROTOCOL §9.2 promete que la cadena de versiones se mantiene al archivar.

## Resultado esperado

Desde una versión archivada se puede seguir navegando a la siguiente y comparar, sin que gbo-video reescriba `review.json`.

## Criterios de aceptación

- [ ] Si la ruta guardada de `nextVideo`/`previousVideo` no existe, Frameback la vuelve a resolver por nombre (`parseAssetName`: mismo topico/situacion/formato/variante, versión siguiente o anterior) en `entregas/`, `entregas/anteriores/` y la carpeta actual, siempre dentro de la raíz del proyecto (`safeResolve`).
- [ ] La reparación persiste en `review.json` a través del store (con su lock) y deja un evento en el registro.
- [ ] Fixture con la estructura de `deliver.py` (v01 archivada, v02 en `entregas/`): `/media/v01/next` responde 200 y `/media/v02/previous` también.
- [ ] Si hay ambigüedad (dos candidatos) no adivina: responde 409 con los candidatos.
- [ ] Una ruta que escape de la raíz sigue rechazada (test de ataque).

## Fuera de alcance

Mover o renombrar archivos (Frameback nunca mueve).

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (gbo-video-method-b8 (prueba de deliver.py, BL-003 de gbo-video)).
- 2026-11-22 — gbo-video confirmó en su entorno (main 06edd3b + su 0.4.0 a769e17): pasa de punta a punta con deliver.py real.
