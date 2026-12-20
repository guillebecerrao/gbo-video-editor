---
id: BL-146
titulo: "Eliminar las versiones intermedias de una pieza terminada"
tipo: historia
via: evidencia
acepta: "En una pieza aprobada, con un OK, las versiones que no son la final van a la Papelera; quedan final, comentarios e historial"
padre: EP-009
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-ep009", rama: "ep-009-archive"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-20T00:21}
  - {estado: en-curso, fecha: 2026-12-20T00:22}
  - {estado: en-revision, fecha: 2026-12-20T01:05, por: "orquestador: 8fd37db pasó los ataques repetidos; quedan 3 mejoras antes de instalar"}
  - {estado: en-validacion, fecha: 2026-12-20T01:28, por: "orquestador: integrado (2348 tests, 0 fallos)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20).
- 2026-12-20 — retrabajo 1: revisión con ataques: bloqueado por 5 fallos (aviso falso al fallar, archivos atascados, enlaces a carpetas, manifiesto alterado, ronda en curso). Nunca hubo borrado definitivo
