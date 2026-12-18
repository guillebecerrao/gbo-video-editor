---
id: BL-088
titulo: "Antes del push: limpiar del historial local la IP de Tailscale (commit 5edea8f, 2 líneas en BL-084)"
tipo: chore
via: mantenimiento
acepta: null
padre: null
estado: en-prod
creado: 2026-11-22
actualizado: 2026-12-17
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
resultado: {senal: null, revisar: 2026-12-24, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T18:11}
  - {estado: en-prod, fecha: 2026-12-17T21:29, forzado: "chore de historial: se ejecuta y se publica con el push, sin validación de producto"}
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
- 2026-12-17 — Hecho al preparar el push (sesión AgenticOps-MBP, pedido de Guillermo). Respaldo local previo: rama `backup/antes-de-quitar-ip` (no se sube). Se reescribieron con `git filter-branch --index-filter` los 110 commits desde 5edea8f hasta el tope de main (todos sin subir): en `backlog/RETORNO.md` y `backlog/items/BL-084-…md` la IP de Tailscale quedó como `100.x.y.z`. Verificado: 0 apariciones en el historial nuevo; árbol final idéntico al respaldo (`git diff` vacío) y `frameback/` sin cambios. Efecto: cambian los hashes de esos 110 commits (main 5f8f83c → 1192202). Equivalencias citadas en el backlog: c7f5a67 → 5c4218a (merge BL-063) · 198071b → 183e120 (build de `../frameback-estable`). Los hashes viejos siguen existiendo solo en esta Mac (worktrees y respaldo); un clon que esté en 0830a6f recibe el historial nuevo con `git pull` normal.
- 2026-12-17 — Worktrees movidos a los commits reescritos (mismo código): `../frameback-estable` 198071b → 183e120 y `../frameback-rc14` c7f5a67 → 5c4218a. Rama de respaldo borrada a pedido de Guillermo. Los commits viejos solo quedan en el reflog local hasta que git los expire.
