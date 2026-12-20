---
id: BL-142
titulo: "Lista de Review: una pieza terminada parece perdida por el filtro"
tipo: fix
via: evidencia
acepta: "Con un filtro activo se ve cuántas piezas quedan ocultas y se muestran con un toque; una pieza sin número se distingue de las numeradas"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl141", rama: "bl-141-review-fixes"}
lote: null
trazabilidad: {objetivo: null, origen: "uso real, reportado por una sesión de edición, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T23:54}
  - {estado: aprobado, fecha: 2026-12-20T00:12, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T00:12}
  - {estado: en-revision, fecha: 2026-12-20T00:58, por: "orquestador: construido; se integra junto en integration-night"}
  - {estado: en-validacion, fecha: 2026-12-20T01:05, por: "orquestador: integrado (2237 tests, 0 fallos)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (uso real, reportado por una sesión de edición, 2026-12-19).
- 2026-12-19 — con «Needs you» activo, una pieza recién terminada desapareció de la lista y el dueño creyó que se había perdido. También confundió la pieza `reel`, sin número, con otra renombrada; en ese proyecto se resolvió con un nombre visible.
