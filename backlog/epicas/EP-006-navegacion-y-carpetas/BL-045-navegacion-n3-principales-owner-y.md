---
id: BL-045
titulo: "Navegación N3: principales owner y reviewer en share mode"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/share.ts", "frameback/src/server/share.test.ts", "frameback/src/server/app.ts", "frameback/src/server/index.ts", "frameback/src/cli/open.ts", "frameback/src/cli/serve.ts", "frameback/SECURITY.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043]
asignacion: {carril: null, agente: "bl045", worktree: "../gbo-video-editor-bl045", rama: "feat/bl-045-principales"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: habilitante de seguridad para N6–N9", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:15}
  - {estado: en-revision, fecha: 2026-11-22T16:27}
  - {estado: en-validacion, fecha: 2026-11-22T16:27, por: "orquestador: integrado 62a061b, 735 tests, smoke 16/16"}
---

## Problema / intención
Parte N3 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§9 y N3 de §10); la spec es autoritativa. Dependencias: BL-043.

## Resultado esperado

## Criterios de aceptación

- [ ] Con `--share`, se generan dos claves distintas; la owner solo se imprime en la terminal y nunca aparece en `/api/share` ni en links de revisión.
- [ ] Dada la clave reviewer, cuando llama a `/api/projects` o a cualquier ruta de proyecto, entonces 403; la allowlist de revisión actual sigue igual (tests existentes en verde).
- [ ] Dada la clave owner, las acciones de la matriz §9 marcadas owner pasan y `adopt/apply`, `video-info`, `/api/share` → 403.
- [ ] Cookie `frameback_owner` HttpOnly + SameSite=Strict; rate limit de claves aplica también a la owner.
- [ ] Aviso de `--share` distingue reviewer link de owner link; SECURITY.md actualizado.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — integrado (62a061b). Encontró y cerró un hueco real: Express no distingue mayúsculas y `/API/...` pasaba la allowlist del revisor; y un open redirect `/x/..//evil` tras la llave. Pendientes: el link de dueño responde 200 con refresh (no 302) por SameSite=Strict — probar en iPhone real; README/CHANGELOG aún describen un solo link; `GET /api/me` queda para N4; cada ruta nueva debe agregarse a routeAction.
