---
id: BL-096
titulo: "Fix: en la revisión de covers, 'Aprobar como final' de la barra superior aprueba la variante A en vez de la elegida; y la lista de versiones de assets no mira anteriores/"
tipo: fix
via: mantenimiento
acepta: null
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl096", worktree: "../gbo-video-editor-bl096", rama: "fix/bl-096-aprobar-cover"}
lote: null
trazabilidad: {objetivo: null, origen: "BL-059 2026-11-22 (notas del agente)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T21:16}
  - {estado: en-curso, fecha: 2026-11-22T21:17}
  - {estado: en-revision, fecha: 2026-11-22T21:21}
  - {estado: en-validacion, fecha: 2026-11-22T21:21, por: "orquestador: integrado, tests y smoke verdes"}
---

## Problema / intención

Tres fallos hallados por BL-059: (1) en la revisión de covers, "Approve as final" de la barra superior aprueba el archivo primario (variante A) y no la variante elegida; (2) `assetVersions` (BL-058) solo lista la carpeta actual, no `entregas/<pieza>/anteriores/`; (3) en iPhone (393 px) "+ Variants" de la barra de CoverReview salta a una segunda línea.

## Resultado esperado

La barra superior aprueba la variante elegida (consistente con el paquete BL-061 y finals.ts BL-051: el final pierde la letra); el selector de versiones muestra toda la cadena; la barra de covers cabe en una línea en 393 px.

## Criterios de aceptación

- [ ] En una revisión image-set, "Approve as final" (barra y menú de teléfono) aprueba el archivo de `Review.choice`; sin elección queda deshabilitado con la pista "Choose a variant first". Una revisión de video no cambia.
- [ ] `assetVersions` incluye `entregas/<pieza>/anteriores/` (y, desde una versión archivada, la carpeta superior), una fila por versión, la de la carpeta de la revisión primero; `isCurrent` correcto.
- [ ] En 393 px la barra de CoverReview ("+ Variants" incluido) queda en una sola línea, sin scroll horizontal.
- [ ] Tests (1) y (2); comprobación Playwright de (3); typecheck, test, build y smoke en verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (BL-059 2026-11-22 (notas del agente)).
- 2026-11-22 — el paquete (BL-061) sí sigue la elección; la barra superior usa el archivo primario. assetVersions (BL-058) solo lista la carpeta actual. Además: en iPhone 393 px el botón '+ Variants' salta de línea.
