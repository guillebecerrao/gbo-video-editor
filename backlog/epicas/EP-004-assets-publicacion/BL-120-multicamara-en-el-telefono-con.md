---
id: BL-120
titulo: "Multicámara en el teléfono: con los carriles abiertos, el video vertical queda como una franja delgada"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-18
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "verificación BL-118, 2026-12-18", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T21:16}
  - {estado: en-validacion, fecha: 2026-12-19T15:47, por: "orquestador: verificado aparte e integrado; falta servicio", forzado: "resuelto en BL-126"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (verificación BL-118, 2026-12-18).
- 2026-12-19 — resuelto junto con el retrabajo de BL-126 (feat/bl126-reel-usage): alto mínimo de la imagen y carriles que se desplazan dentro de su área. Falta la validación de quien acepta.

Con los carriles abiertos en el iPhone, el reel vertical se achica a una franja delgada. Opciones: limitar la altura de los carriles, que el video tenga una altura mínima, o desplazarse dentro de los carriles.
