---
id: BL-100
titulo: "Fix: Process review sigue activo después de aprobar la versión final"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-001
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: XS            # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/TopBar.tsx", "frameback/web/src/components/TopBar.test.tsx"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl100", worktree: "../gbo-video-editor-bl100", rama: "fix/bl-100-process-review"}
lote: null
trazabilidad: {objetivo: null, origen: "uso real de Guillermo 2026-12-17 (saludos demo)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-17T22:57}
  - {estado: en-curso, fecha: 2026-12-17T23:02}
  - {estado: en-revision, fecha: 2026-12-17T23:08}
  - {estado: en-validacion, fecha: 2026-12-17T23:08, por: "orquestador: verificado aparte (1402 tests, smoke 59) e integrado en main 2563b1e"}
---

## Problema / intención
Guillermo aprobó una versión como final y el botón «Process review» siguió activo e invitando a enviar. Causa en el código: `canProcess = review.state === "reviewing"` (TopBar.tsx:38) no mira si la versión ya está aprobada como final.

## Resultado esperado
Con la versión aprobada como final, «Process review» queda desactivado con un motivo claro («Approved as final»); si se reabre la aprobación, vuelve a activarse.

## Criterios de aceptación

- [ ] Versión aprobada como final → botón desactivado, título/tooltip «Approved as final», también en la barra compacta del teléfono.
- [ ] Deshacer la aprobación (si existe) → vuelve a su estado normal.
- [ ] Test unitario del estado del botón y Playwright en escritorio + iPhone.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (uso real de Guillermo 2026-12-17 (saludos demo)).
- 2026-12-17 — implementado en rama fix/bl-100-process-review: Process review (barra de escritorio, ActionBar y botón horizontal del teléfono) se desactiva con «Approved as final» si la versión es el final registrado (`finals[..].from`); sin reversión de aprobación en el producto: vuelve a la normalidad si otra versión pasa a ser el final.
