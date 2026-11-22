---
id: BL-055
titulo: "Pedido a gbo-video: renders con la convención de nombres"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: externo
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["repo externo gbo-video-method: SKILL.md (Versionado)", "repo externo gbo-video-method: scripts de render"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: lo valida el orquestador de gbo-video", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: externo, fecha: 2026-11-22T10:56}
---

## Problema / intención
Necesidad en el repo gbo-video-method (no se implementa aquí; regla de PERFIL 2026-11-22): `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` §4 y §12. Pedido: `backlog/epicas/EP-006-navegacion-y-carpetas/PEDIDO-gbo-video.md`.

## Resultado esperado

## Criterios de aceptación

- [ ] Pedido entregado al orquestador de gbo-video-method con `PEDIDO-gbo-video.md` §1.
- [ ] Un render nuevo de gbo-video sale como `<topico>_<situacion>_<formato>_vNN.mp4` y pasa `parseAssetName` (cuando N1 esté en main).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — Guillermo autorizó directamente a la sesión de gbo-video-method a avanzar (allá: BL-001 guion, BL-002 nombres). Este orquestador valida con `frameback script --check` y, para nombres, contra `parseAssetName` cuando BL-043 esté en main.
- 2026-11-22 — gbo-video entregó release/0.4.0 @ 2563e6e (PR #7, la mergea Guillermo). Verificado contra main 9e50992: nombres de references/nombres.md coinciden con parseAssetName (solo difiere `_b_final`, pendiente BL-051/076); script_sidecar.py → `frameback script --check` ok; plantilla proyecto.json válida al rellenar `created`.
