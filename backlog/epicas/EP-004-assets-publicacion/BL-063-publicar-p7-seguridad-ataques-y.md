---
id: BL-063
titulo: "Publicar P7: seguridad, ataques y smoke de Publicar"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/hardening.test.ts", "frameback/src/server/share.test.ts", "frameback/scripts/smoke.mjs", "frameback/SECURITY.md", "backlog/revisiones/"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-058, BL-059, BL-060, BL-061, BL-062]
asignacion: {carril: null, agente: "bl063", worktree: "../gbo-video-editor-bl063", rama: "feat/bl-063-seguridad-publicar"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: cierre de seguridad del lote publicar-1", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T21:17}
  - {estado: en-revision, fecha: 2026-11-22T21:39}
  - {estado: en-validacion, fecha: 2026-11-22T21:39, por: "orquestador: integrado c7f5a67 (publicado como 5c4218a, ver BL-088), 1398 tests, smoke 59/59, audit 0, Playwright verdes"}
---

## Problema / intención
Parte P7 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§6 y P7 de §7); la spec es autoritativa. Dependencias: BL-058, BL-059, BL-060, BL-061, BL-062.

## Resultado esperado

## Criterios de aceptación

- [x] Ataques rechazados: XSS en texto y nombres, svg disfrazado de png, zip slip, `variant` inexistente, reviewer pidiendo el paquete.
- [x] Smoke: abrir cover con variantes → comentar región → pedir variantes → elegir → aprobar final → bajar paquete.
- [x] Revisión de seguridad registrada en `backlog/revisiones/` antes de push.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
- 2026-11-23 — implementado en `feat/bl-063-seguridad-publicar`: suite de ataques EP-004 en hardening.test.ts, fase de publicación en el smoke, revisión `backlog/revisiones/2026-11-23-seguridad-publicar.md` (L1–L3, I1–I2 corregidos).
