---
id: BL-168
titulo: "Ver qué cambió desde la ronda anterior en la línea de tiempo"
tipo: historia
via: evidencia
acepta: "Al abrir una versión con anterior, una franja en la línea de tiempo marca los tramos que cambiaron (cortes, gráficos, duración) y un control salta al siguiente cambio, en escritorio y teléfono; sin cambios en comentarios ni en aprobación"
estado: en-curso
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta de revisión sin render, paso B; Guillermo 2026-12-25: «sigue con los dos pasos»", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "rondas revisadas sin buscar a mano qué cambió", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T14:21}
  - {estado: en-curso, fecha: 2026-12-24T14:22}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Propuesta de revisión sin render, paso B; Guillermo 2026-12-25: «sigue con los dos pasos»).
- 2026-12-25 — Verificado bbf1dab en copia limpia: tsc, 2654 tests (169 archivos), smoke 59 PASS. Revisión de seguridad: BLOQUEAR por CPU (diff síncrono sin tope ni caché, 10k cortes = 10 s, 1000 apilados = 45 s) y lectura de sidecar enlazado (bajo). Devuelto al product-builder.
- 2026-12-24 — retrabajo 1: Revisión de seguridad: diff de cambios sin tope ni caché bloquea el servidor; sidecar enlazado fuera del proyecto
- 2026-12-25 — Re-revisión de seguridad: INTEGRAR en 3300b0c. Arreglos de la re-revisión b9db0e8, cd269fd, f7ea487, 5663cf0. Verificado en copia limpia de 5663cf0: tsc, 2675 tests (3 de archive.disks fallan solo con carga y pasan 8/8 aparte, ya anotado en BL-159), smoke 59, sin datos privados. Listo para integrar; espera la decisión de Guillermo (mantener, simplificar o quitar).
- Al retomar tras el reinicio — Guillermo: mantenerla, «si no es muy complejo de hacer o mantener». Ya está hecha; vive en archivos propios (core/changes.ts, server/changes.ts, ChangesLane) y solo lee. Se mantiene sin ampliarla; si empieza a pedir arreglos seguidos, se simplifica o se quita.
