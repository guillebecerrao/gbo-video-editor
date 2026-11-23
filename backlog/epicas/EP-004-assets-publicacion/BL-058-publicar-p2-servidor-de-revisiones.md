---
id: BL-058
titulo: "Publicar P2: servidor de revisiones de assets"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/assets.ts", "frameback/src/server/assets.test.ts", "frameback/src/server/prepare.ts", "frameback/src/server/registry.ts", "frameback/src/server/app.ts", "frameback/src/server/share.ts", "frameback/src/core/store.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-057, BL-044]
asignacion: {carril: null, agente: "bl058", worktree: "../gbo-video-editor-bl058", rama: "feat/bl-058-servidor-assets"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de P3/P4", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:17}
  - {estado: en-revision, fecha: 2026-11-22T20:39}
  - {estado: en-validacion, fecha: 2026-11-22T20:39, por: "orquestador: integrado en main 978506e, 1317 tests, smoke 48/48, Playwright bl038r2/mobr3; 4749 con rc12"}
---

## Problema / intención
Parte P2 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§3, §6 y P2 de §7); la spec es autoritativa. Dependencias: BL-057, BL-044.

## Resultado esperado

## Criterios de aceptación

- [ ] Abrir `…_cover-9x16_v02` con variantes `a|b|c` crea una revisión `image-set` con huella por variante; cadena `previous` a `v01` por contador propio.
- [ ] `GET /media/:rid/asset/:variant` sirve solo `jpg|png|webp` verificados por magic bytes; `svg` o disfrazado → 415; variante inexistente → 404.
- [ ] `POST /api/reviews/:rid/choice` guarda la elección y emite `choice.set`; reviewer permitido (allowlist actualizada con test).
- [ ] Comentario `target{kind:image}` con `variant` inexistente → 400 `invalid_target`.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
