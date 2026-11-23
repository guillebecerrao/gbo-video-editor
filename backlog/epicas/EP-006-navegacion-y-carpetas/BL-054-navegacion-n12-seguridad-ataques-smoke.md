---
id: BL-054
titulo: "Navegación N12: seguridad, ataques, smoke y docs"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/hardening.test.ts", "frameback/src/server/share.test.ts", "frameback/scripts/smoke.mjs", "frameback/SECURITY.md", "frameback/README.md", "frameback/docs/INTEGRATION.md", "backlog/revisiones/"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-044, BL-045, BL-046, BL-047, BL-048, BL-049, BL-050, BL-051, BL-052, BL-053]
asignacion: {carril: null, agente: "bl054", worktree: "../gbo-video-editor-bl054", rama: "feat/bl-054-seguridad-nav"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: cierre de seguridad del lote nav-1", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:22}
  - {estado: en-revision, fecha: 2026-11-22T20:39}
  - {estado: en-validacion, fecha: 2026-11-22T20:39, por: "orquestador: integrado en main 978506e, 1317 tests, smoke 48/48, Playwright bl038r2/mobr3; 4749 con rc12"}
---

## Problema / intención
Parte N12 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§9 y N12 de §10); la spec es autoritativa. Dependencias: BL-044, BL-045, BL-046, BL-047, BL-048, BL-049, BL-050, BL-051, BL-052, BL-053.

## Resultado esperado

## Criterios de aceptación

- [x] Ataques rechazados (tests): traversal (`..`, encoded, absoluta, NUL, Unicode), symlink que escapa, reviewer en rutas de proyecto, owner en `adopt/apply`, parte > 8 MiB, svg/html servidos inline, CSRF con Origin ajeno.
- [x] Smoke cubre: serve con raíz demo → Inicio → Archivos → subir a raw → aprobar final → `/?r=` viejo redirige.
- [x] Sin raíz y sin gbo-video, el smoke actual pasa sin cambios.
- [x] Revisión de seguridad registrada en `backlog/revisiones/` antes de cualquier push; README/SECURITY documentan raíz, owner link y límites.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — implementado en `feat/bl-054-seguridad-nav`: suite de ataques E2E en `hardening.test.ts` (todos los principales), fase de navegación en `smoke.mjs`, I5 (límite 20 000 caracteres en comentarios/respuestas), I3 (la cadena no busca manifiesto sobre `--root`), I4 (aviso con las direcciones de `--share` LAN; default sin cambio), docs (SECURITY, README, PROTOCOL §9.10–9.12, INTEGRATION). Revisión: `backlog/revisiones/2026-11-22-seguridad-navegacion-cierre.md`.
