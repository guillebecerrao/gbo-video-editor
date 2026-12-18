---
id: BL-113
titulo: "La CLI frameback del PATH (Homebrew 0.1.1) no coincide con la del servicio; las sesiones pueden usar la equivocada"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-007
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
trazabilidad: {objetivo: null, origen: "informe de sesión de edición 2026-12-18", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T01:38}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (informe de sesión de edición 2026-12-18).

Hallazgo: el servicio corre desde frameback-rc20 (0.1.2), pero en el PATH está /opt/homebrew/bin/frameback 0.1.1. Una sesión de edición usó por memoria la CLI de rc19 tras la actualización a rc20. Opciones: `frameback service install` deja un shim estable (p. ej. ~/.frameback/bin/frameback) que apunta al build del servicio; o `frameback watch/open` avisan si su versión difiere de la del servidor (`/api/version`).
