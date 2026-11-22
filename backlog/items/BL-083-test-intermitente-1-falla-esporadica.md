---
id: BL-083
titulo: "Test intermitente: 1 falla esporádica en la suite completa bajo carga (vista 2 veces el 2026-11-22, no reproducida en 10 corridas)"
tipo: chore
via: mantenimiento
acepta: null
padre: null
estado: aprobado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "orquestador", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:04}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (orquestador).
- 2026-11-22 — pista: el agente de BL-081 vio fallar una vez `src/server/uploads.test.ts` (aserción offset > 0) en corrida completa; pasa sola. Probable carrera de tiempo en el test de interrupción.
