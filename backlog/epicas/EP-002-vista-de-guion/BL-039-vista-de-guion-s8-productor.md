---
id: BL-039
titulo: "Vista de guion S8: Productor gbo-video"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: externo
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["scripts/frameback_script.py", "references/frameback.md", "references/plan-produccion.md", "SKILL.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: externo, fecha: 2026-11-22T10:37}
---

## Problema / intención
Parte S8 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1.

## Resultado esperado

## Criterios de aceptación

- [ ] Desde un proyecto de ejemplo sintético, genera un sidecar que pasa `frameback script --check`.
- [ ] Sin `edit/guion.json` no hace nada; un error no rompe el render; `video.hash` coincide con el de Frameback.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — pasa a `externo`: los cambios en gbo-video-method los hace el orquestador de ese repo. Este orquestador le entregará el contrato (tras BL-032) como pedido.
- 2026-11-22 — Guillermo autorizó directamente a la sesión de gbo-video-method a avanzar (allá: BL-001 guion, BL-002 nombres). Este orquestador valida con `frameback script --check` y, para nombres, contra `parseAssetName` cuando BL-043 esté en main.
- 2026-11-22 — gbo-video entregó release/0.4.0 @ 2563e6e (PR #7, la mergea Guillermo). Verificado contra main 9e50992: nombres de references/nombres.md coinciden con parseAssetName (solo difiere `_b_final`, pendiente BL-051/076); script_sidecar.py → `frameback script --check` ok; plantilla proyecto.json válida al rellenar `created`.
