---
id: BL-094
titulo: "Fix: /media/<rid>/next de una versión registrada antes de archivarla responde 400 hasta pasar por /previous"
tipo: fix
via: mantenimiento
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl094", worktree: "../gbo-video-editor-bl094", rama: "fix/bl-094-next-tras-archivar"}
lote: null
trazabilidad: {objetivo: null, origen: "gbo-video-method-b8 2026-11-22 (prueba 0.5.0 contra main a977a69)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T20:19}
  - {estado: en-curso, fecha: 2026-11-22T20:19}
  - {estado: en-revision, fecha: 2026-11-22T20:23}
  - {estado: en-validacion, fecha: 2026-11-22T20:23, por: "orquestador: integrado, tests y smoke verdes"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (gbo-video-method-b8 2026-11-22 (prueba 0.5.0 contra main a977a69)).
- 2026-11-22 — reproducido por gbo-video con 2 piezas × 2 rondas. Esperado: /next re-resuelve igual que /previous (registro del servidor desactualizado tras el movimiento). Pequeño.
