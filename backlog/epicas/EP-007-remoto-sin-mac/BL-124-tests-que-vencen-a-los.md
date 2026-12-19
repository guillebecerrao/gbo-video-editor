---
id: BL-124
titulo: "Tests que vencen a los 5 s con la máquina cargada (cli end-to-end, hardening traversal, requests security)"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-007
estado: propuesto
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "verificación BL-122/123, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T01:42}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (verificación BL-122/123, 2026-12-19).

Con carga alta (por ejemplo un render de Remotion), 2 o 3 tests vencen a los 5 s, tanto en main como en las ramas. Por separado pasan. Subir el timeout de esos archivos o hacerlos más livianos, para que un rojo signifique algo.
- 2026-12-19 — Además, cuando el test de la CLI vence por tiempo deja vivo su proceso `watch` (visto en dos carriles). El test debe cerrar siempre a sus hijos.
