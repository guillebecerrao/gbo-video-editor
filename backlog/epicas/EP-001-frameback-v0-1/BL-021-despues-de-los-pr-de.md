---
id: BL-021
titulo: "Después de los PR de Felipe: --share rechaza bind no loopback, doc de verificación HMAC y nota de SECURITY"
tipo: chore
via: mantenimiento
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
trazabilidad: {objetivo: null, origen: "re-revisión de los PR #1 y #2, 2026-11-12", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-12T20:23}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-12 — creado (re-revisión de los PR #1 y #2, 2026-11-12).

- Pendientes nuestros tras el merge de #1 y #2 (ver backlog/decisiones/PR-1-2-rerevision.md): (1) `--share` se niega a arrancar si `FRAMEBACK_BIND` no es loopback, con mensaje claro y test; (2) doc de verificación de la firma del webhook (comparación en tiempo constante, ventana de timestamp, deduplicar por request id); (3) SECURITY.md: con `--share` + webhook, los textos de revisores remotos salen a la URL configurada.
