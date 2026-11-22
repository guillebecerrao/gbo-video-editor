---
id: BL-075
titulo: "Fix: la cadena de versiones de guion no encuentra la revisión previa archivada en entregas/anteriores/review/"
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

La cadena de versiones del guion (`script-versions`, traspaso por target a vN+1) busca la revisión previa solo junto a la actual (`entregas/review/`). Después de `deliver.py` la previa está en `entregas/anteriores/review/<stem>/` y la cadena se corta. Lo reportó gbo-video el 2026-11-22.

## Resultado esperado

El selector de versiones del guion y el traspaso de comentarios funcionan igual con versiones archivadas.

## Criterios de aceptación

- [ ] La búsqueda de la revisión previa usa la misma resolución que BL-074 (ruta guardada → por nombre en `entregas/`, `entregas/anteriores/` y la carpeta actual, dentro de la raíz).
- [ ] Fixture `deliver.py`: `GET /api/reviews/:rid/script-versions` de v02 lista la versión de v01 archivada.
- [ ] El traspaso de comentarios por target (`remap.method:"target"`) funciona con la previa archivada.
- [ ] Sin regresión en proyectos sin `entregas/` (estructura plana actual).

## Fuera de alcance

Cambiar dónde guarda gbo-video las revisiones.

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (gbo-video-method-b8 (prueba de deliver.py, BL-003 de gbo-video)).
- 2026-11-22 — gbo-video confirmó en su entorno (main 06edd3b + su 0.4.0 a769e17): pasa de punta a punta con deliver.py real.
