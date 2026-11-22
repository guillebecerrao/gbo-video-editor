---
id: BL-071
titulo: "Remoto R7: seguridad, ataques y smoke del acceso remoto"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: aprobado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/hardening.test.ts", "frameback/src/server/share.test.ts", "frameback/scripts/smoke.mjs", "frameback/SECURITY.md", "backlog/revisiones/"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-065, BL-066, BL-067, BL-068, BL-069, BL-070]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: cierre de seguridad del lote remoto-1", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
---

## Problema / intención
Parte R7 de `backlog/epicas/EP-005-remoto/SPEC.md` (§8 y R7 de §9); la spec es autoritativa. Dependencias: BL-065, BL-066, BL-067, BL-068, BL-069, BL-070.

## Resultado esperado

## Criterios de aceptación

- [ ] Ataques rechazados: fuerza bruta y reuso de emparejamiento, token revocado, CSRF, traversal en `parent`/`refs`, nombres maliciosos, flood de pedidos.
- [ ] Smoke: emparejar → crear proyecto → subir a raw → nota → pedido → bajar final.
- [ ] Revisión de seguridad registrada en `backlog/revisiones/` antes de push.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
