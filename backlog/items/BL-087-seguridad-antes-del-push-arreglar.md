---
id: BL-087
titulo: "Seguridad antes del push: arreglar M1 (link de revisor ve todas las revisiones abiertas), L1–L5 y huecos de dueño de la revisión del lote"
tipo: fix
via: urgencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/app.ts", "frameback/src/server/projects.ts", "frameback/src/core/chain.ts", "frameback/src/core/project.ts", "frameback/src/server/files.ts", "frameback/src/server/uploads.ts", "frameback/src/server/capabilities.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl087", worktree: "../gbo-video-editor-bl087", rama: "fix/bl-087-seguridad-lote"}
lote: null
trazabilidad: {objetivo: null, origen: "revisión de seguridad 2026-11-22 (backlog/revisiones/2026-11-22-seguridad-lote-navegacion.md)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T18:05}
  - {estado: en-curso, fecha: 2026-11-22T18:05}
  - {estado: en-revision, fecha: 2026-11-22T18:24}
  - {estado: en-validacion, fecha: 2026-11-22T18:24, por: "orquestador: integrado da51f98, 1012 tests, smoke 20/20, Playwright verdes, repros de seguridad fallan seguro; 4749 reiniciado"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] M1: un link de revisor solo da acceso a la(s) revisión(es) para la(s) que se emitió; las demás revisiones abiertas en el mismo servidor responden 403/404 (lista, bundle, media, eventos, script). Test con dos proyectos en un `serve --root --share` y un `open --share` adjunto.
- [ ] L1: un revisor no puede registrar ni seguir versiones nuevas por nombre en `/media/:rid/next|previous` más allá de lo que el agente declaró (o solo dentro de su alcance de M1); SECURITY.md coherente.
- [ ] L2: las reglas de ocultos (review/, sidecars, dot-files, .part) son insensibles a mayúsculas; test con `REVIEW/`, `*.SCRIPT.JSON`, `Review/`.
- [ ] L3: ninguna respuesta al dueño incluye rutas absolutas (warnings de open-review y similares).
- [ ] L4/L5: cerrar o documentar las ventanas de carrera en carpetas padre (O_NOFOLLOW/realpath por componente) y contar las subidas en curso en el chequeo de espacio libre.
- [ ] Info: `/media/:rid/previous` y `/api/me` disponibles para el dueño según el contrato; presencia visible solo para quien corresponde y sin releer todo el log en cada llamada.
- [ ] Re-ejecutar las pruebas de ataque del reporte contra el binario; todo verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (revisión de seguridad 2026-11-22 (backlog/revisiones/2026-11-22-seguridad-lote-navegacion.md)).
- 2026-11-22 — integrado. Diferidos: I3 (búsqueda de manifiesto no se detiene en --root), I4 (--share sin 'tailscale' escucha en todas las interfaces privadas), I5 (H5/H6/H8, sin límite de largo de comentario), /api/me para revisor.
