---
id: BL-156
titulo: "El tablero dice «cover not approved as final» donde Review dice que el cover está elegido"
tipo: fix
via: evidencia
acepta: "El tablero y Review usan las mismas palabras: muestra que el cover está elegido y que solo falta aprobarlo como final, y permite aprobar cover y texto desde la tarjeta"
padre: EP-010
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "arreglos-uso", worktree: "../frameback-bl156", rama: "bl-156-use-fixes"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20, usando el tablero", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T14:10}
  - {estado: aprobado, fecha: 2026-12-20T14:22, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T14:22}
  - {estado: en-revision, fecha: 2026-12-20T14:48, por: "orquestador: 4f77b68, suite 2462 sin fallos; se une con BL-152"}
  - {estado: en-validacion, fecha: 2026-12-20T16:29, por: "orquestador: integrado en d75ce50 (2545 tests; 1 intermitente anterior a la tanda, sin pérdida de datos; aprobado tras ataques)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20, usando el tablero).
- 2026-12-20 — retrabajo 1: revisión: si el archivo cambia entre ver y confirmar, se aprueba lo que no se vio
