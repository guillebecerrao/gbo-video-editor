---
id: BL-020
titulo: "Ayudar cuando el link de red local no abre (permiso Red local de macOS, aislamiento de wifi)"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-001
estado: propuesto
creado: 2026-11-12
actualizado: 2026-11-12
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "validación V3 de Guillermo, 2026-11-12", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "nadie se queda bloqueado por el permiso de red local sin saber por qué", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-12T17:22}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-12 — creado (validación V3 de Guillermo, 2026-11-12).
- 2026-11-20 — evidencia nueva (Guillermo): con 0.1.2, ambos Mac conectados a un router secundario (aguas abajo del principal, red no pública) y el link de --share no abrió. Por diagnosticar: qué link abrió (Tailscale 100.x o LAN), subred de cada Mac, permiso Red local, aislamiento de clientes del router.
