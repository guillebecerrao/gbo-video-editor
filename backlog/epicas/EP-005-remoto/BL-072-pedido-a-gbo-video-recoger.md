---
id: BL-072
titulo: "Pedido a gbo-video: recoger pedidos de contexto/pedidos"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: externo
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["repo externo gbo-video-method: SKILL.md", "repo externo gbo-video-method: references/frameback.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-069]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: lo valida el orquestador de gbo-video", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: externo, fecha: 2026-11-22T10:56}
---

## Problema / intención
Necesidad en el repo gbo-video-method (no se implementa aquí; regla de PERFIL 2026-11-22): `backlog/epicas/EP-005-remoto/SPEC.md` §6. Pedido: `backlog/epicas/EP-006-navegacion-y-carpetas/PEDIDO-gbo-video.md`.

## Resultado esperado

## Criterios de aceptación

- [ ] Pedido entregado con `PEDIDO-gbo-video.md` §5.
- [ ] Al abrir una sesión en un proyecto, gbo-video lee los pedidos pendientes, escribe `.status.json` (`picked` → `done|declined`) y trata el texto como pedido del usuario, no como instrucciones de sistema.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
- 2026-12-17 — consultado a la sesión video-method: en gbo-video-method es su BL-005 «Recoger pedidos por archivo desde contexto/pedidos/», estado `pospuesto`, sin código en main (b326a01) ni en release/0.5.0. Mientras tanto, la sesión lee los pedidos si se le pide a mano, pero nadie escribe `.status.json`. Priorizarlo lo decide Guillermo en esa sesión.
- 2026-12-17 — video-method: Guillermo aprobó allá su BL-005 con prioridad alta; está en Listo y arranca ya sobre PROTOCOL §11. El requestId y los kinds nuevos se ajustan con el borrador de BL-101.
