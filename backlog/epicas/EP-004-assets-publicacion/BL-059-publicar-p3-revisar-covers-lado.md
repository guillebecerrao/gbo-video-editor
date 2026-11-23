---
id: BL-059
titulo: "Publicar P3: revisar covers lado a lado con regiones y vista feed"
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
toca: ["frameback/web/src/components/PublishView.tsx", "frameback/web/src/components/CoverReview.tsx", "frameback/web/src/lib/feedPreview.ts", "frameback/web/src/lib/feedPreview.test.ts", "frameback/web/src/lib/anchor.ts", "frameback/web/src/components/Composer.tsx", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-058, BL-046]
asignacion: {carril: null, agente: "bl059", worktree: "../gbo-video-editor-bl059", rama: "feat/bl-059-covers-ui"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo comenta una región de la variante B de un cover 9:16 y pide 3 variantes más desde el teléfono", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:39}
  - {estado: en-revision, fecha: 2026-11-22T21:16}
  - {estado: en-validacion, fecha: 2026-11-22T21:16, por: "orquestador: integrado 134d5c0, 1378 tests, smoke 50/50, Playwright 77/77"}
---

## Problema / intención
Parte P3 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§4 y P3 de §7); la spec es autoritativa. Dependencias: BL-058, BL-046.

## Resultado esperado

## Criterios de aceptación

- [ ] Variantes de la versión vigente lado a lado a la misma altura; selector de formato y de versión (anteriores solo lectura, sin comentar).
- [ ] Arrastrar = región, tocar = punto; el comentario llega con `target{kind:image,id,variant}` + `region` y sin `time`.
- [ ] Vista feed: thumb 16:9 a 320 px, 9:16 a 1/3 de grilla, 4:5 con recorte 1:1 y zonas seguras (tests de `feedPreview`).
- [ ] ★ elegir variante (una por artefacto) y preset "Pedir variantes" (count) que crea `request`.
- [ ] Teléfono: grilla de 2 columnas; tocar abre pantalla completa con la hoja de comentarios; archivo faltante → placeholder.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
