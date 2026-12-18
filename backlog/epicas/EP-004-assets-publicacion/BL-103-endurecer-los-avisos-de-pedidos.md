---
id: BL-103
titulo: "Endurecer los avisos de pedidos de assets: que coincida la pieza y que repetir un aviso no lo duplique"
tipo: fix
via: mantenimiento
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: XS            # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/requests.ts", "frameback/src/server/app.ts", "frameback/src/server/hardening.test.ts"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "revisión de seguridad de BL-101, 2026-12-17 (solo lo puede hacer el dueño; severidad baja)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:23}
---

## Problema / intención
Revisión de seguridad de BL-101 (a b77f185). Solo lo puede hacer el dueño o un cliente local, y es de severidad baja: (1) un `requestId` real se acepta como aviso en la revisión de video de **otra pieza** del mismo proyecto, porque `verifyRequestComment` (requests.ts, comparación `same`) no compara `pieces[0]` del archivo con la pieza de la revisión; (2) repetir el aviso de un mismo `requestId` crea un comentario nuevo cada vez (12 avisos para un solo pedido).

## Resultado esperado
El aviso solo se acepta en la revisión de video de la pieza del pedido, y repetirlo no duplica.

## Criterios de aceptación

- [ ] Aviso con un `requestId` de otra pieza → 400 (comparar con `pieceOfReviewDir(...)`).
- [ ] Un segundo aviso del mismo `requestId` en la misma revisión → 200 con el comentario existente (idempotente), sin crear otro; probado también con 10 en paralelo.
- [ ] Tests en hardening.test.ts; se reusa el script de ataque del scratchpad (attack2.mts).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (revisión de seguridad de BL-101, 2026-12-17 (solo lo puede hacer el dueño; severidad baja)).
- 2026-12-18 — riesgos bajos de la revisión de seguridad de BL-104/105 (capa plana): (a) aprobar como final con la ruta plana explícita aprueba esa copia aunque publicacion/ tenga el mismo nombre; (b) un _v04 plano viejo le gana a un v03 de la carpeta de la pieza como video vigente.
- 2026-12-18 — D6 (bajo, de la revisión de BL-105): en cover.ts applyQueuedCover (~185-189), si un «vuelvo al cover que lleva el video» quedó en cola y la revisión se reabre sin versión nueva, la cola se vacía y queda abierto el comentario del cover anterior. Arreglo: dejar correr recordCoverChange, que ya retira el comentario. Riesgo residual: assets en anteriores/ con otra base (tópico renombrado) quedan sin clasificar.
