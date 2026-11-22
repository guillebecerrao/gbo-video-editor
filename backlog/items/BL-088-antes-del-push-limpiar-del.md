---
id: BL-088
titulo: "Antes del push: limpiar del historial local la IP de Tailscale (commit 5edea8f, 2 líneas en BL-084)"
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
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: aprueba limpiar el historial; se hace al preparar el push", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T18:11}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: aprueba limpiar el historial; se hace al preparar el push).
- 2026-11-22 — Guillermo aprobó la limpieza; se ejecuta solo al preparar el push (historia aún no compartida). Escaneo del historial sin subir: la IP aparece en 2 líneas; sin correos, hostnames de Tailscale ni rutas personales. Hacer respaldo (rama/tag local) antes de reescribir y verificar que los árboles de los commits sean idénticos salvo esas líneas.
