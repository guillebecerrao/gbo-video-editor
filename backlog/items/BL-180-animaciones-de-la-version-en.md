---
id: BL-180
titulo: "Animaciones de la versión en vivo en un formato más liviano"
tipo: chore
via: evidencia
acepta: null
padre: null
estado: pospuesto
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, en esta sesión", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: pospuesto, fecha: 2026-12-25T17:49}
---

## Problema / intención

Las animaciones con transparencia se guardan en ProRes 4444, de unos 30 a 110 MB cada una. Un formato más liviano ahorraría espacio.

Guillermo, 2026-12-25: «dejemos lo del formato en backlog, es más seguro porque ya funciona». No se toca hasta que él lo pida. Primero, medir cuánto queda después de no repetir lo que no cambia (BL-179).

## Criterios de aceptación

- [ ] Transparencia y color iguales en la versión en vivo y en el render final, y componer no tarda más.

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, en esta sesión).
