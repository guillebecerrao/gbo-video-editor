---
id: BL-121
titulo: "Multicámara: limpiar la caché de miniaturas y aligerar el bundle de revisión en el teléfono"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-18
actualizado: 2026-12-18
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
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (verificación BL-118, 2026-12-18).

- La caché de miniaturas en FRAMEBACK_HOME no se limpia nunca (unos 20 MB por hora de video).
- El bundle de revisión del caso real pesa 2 MB por las 18 mil palabras; cargarlas por tramos en el teléfono.
