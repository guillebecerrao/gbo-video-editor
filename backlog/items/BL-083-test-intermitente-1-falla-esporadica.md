---
id: BL-083
titulo: "Test intermitente: 1 falla esporádica en la suite completa bajo carga (vista 2 veces el 2026-11-22, no reproducida en 10 corridas)"
tipo: chore
via: mantenimiento
acepta: null
padre: null
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl083", worktree: "../gbo-video-editor-bl083", rama: "fix/bl-083-test-intermitente"}
lote: null
trazabilidad: {objetivo: null, origen: "orquestador", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:04}
  - {estado: en-curso, fecha: 2026-11-22T17:12}
  - {estado: en-revision, fecha: 2026-11-22T17:16}
  - {estado: validado, fecha: 2026-11-22T17:16, por: "orquestador", forzado: "chore de higiene de tests: evidencia 5/30 → 0/30 bajo carga"}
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
