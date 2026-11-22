---
id: BL-051
titulo: "Navegación N9: aprobar como final y copiar a final"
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
toca: ["frameback/src/server/finals.ts", "frameback/src/server/finals.test.ts", "frameback/src/server/app.ts", "frameback/src/core/project.ts", "frameback/web/src/components/ApproveFinalDialog.tsx", "frameback/web/src/components/TopBar.tsx", "frameback/web/src/components/FilesView.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-044, BL-045, BL-048]
asignacion: {carril: null, agente: "bl051", worktree: "../gbo-video-editor-bl051", rama: "feat/bl-051-aprobar-final"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo declara final un video desde el teléfono y lo encuentra en Final ✓ al instante", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T17:54}
  - {estado: en-revision, fecha: 2026-11-22T18:24}
  - {estado: en-validacion, fecha: 2026-11-22T18:24, por: "orquestador: integrado da51f98, 1012 tests, smoke 20/20, Playwright verdes, repros de seguridad fallan seguro; 4749 reiniciado"}
---

## Problema / intención
Parte N9 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§8.2 y N9 de §10); la spec es autoritativa. Dependencias: BL-044, BL-045, BL-048.

## Resultado esperado

## Criterios de aceptación

- [ ] Aprobar `…_reel_v07.mp4` copia a `final/…_reel_final.mp4` (+ `.srt`), actualiza `finals` con `from` y agrega línea a `.frameback/project.log.ndjson`.
- [ ] Re-aprobar otra versión mueve la copia anterior a `final/.previous/<iso>/` (nada se borra).
- [ ] Con comentarios abiertos → 409 `open_comments`; con `acknowledgeOpen` procede; la UI pide confirmación.
- [ ] Proyecto sin plantilla → botón deshabilitado con "Adopt the template first"; archivo `unclassified` → 400.
- [ ] Dos aprobaciones simultáneas quedan serializadas por el lock; sin espacio → 507 sin efectos parciales.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — criterio adicional (decisión de Guillermo): al aprobar una variante como final, el nombre en `final/` no lleva la letra de la variante.
- [ ] `parseAssetName` rechaza `_<variante>_final` (decisión de Guillermo 2026-11-22: el final de una variante no lleva letra).
- 2026-11-22 — criterio `_<variante>_final` cubierto por BL-076: `parseAssetName` lo rechaza con code `variant_on_final` (nada previo dependía de aceptar `_b_final`).
