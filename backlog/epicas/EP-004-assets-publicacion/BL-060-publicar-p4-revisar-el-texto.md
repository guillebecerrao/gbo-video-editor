---
id: BL-060
titulo: "Publicar P4: revisar el texto del post por plataforma"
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
toca: ["frameback/web/src/components/PostTextReview.tsx", "frameback/web/src/lib/postText.ts", "frameback/web/src/lib/postText.test.ts", "frameback/web/src/components/PublishView.tsx", "frameback/web/src/components/CommentsPanel.tsx", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-058, BL-046]
asignacion: {carril: null, agente: "bl060", worktree: "../gbo-video-editor-bl060", rama: "feat/bl-060-post-ui"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo copia el texto de Instagram desde el teléfono y comenta una frase al agente", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:39}
  - {estado: en-revision, fecha: 2026-11-22T20:50}
  - {estado: en-validacion, fecha: 2026-11-22T20:50, por: "orquestador: integrado, tests y smoke verdes, Playwright desktop/iPhone"}
---

## Problema / intención
Parte P4 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§4 y P4 de §7); la spec es autoritativa. Dependencias: BL-058, BL-046.

## Resultado esperado

## Criterios de aceptación

- [x] Un bloque por plataforma con contador de caracteres y aviso al exceder (IG 2 200, TikTok 2 200, YT título 100, descripción 5 000).
- [x] Copiar por bloque copia exactamente el texto (sin Markdown renderizado).
- [x] Seleccionar texto crea comentario `target{kind:copy,id,quote,offsets}`; clic en el comentario resalta el fragmento.
- [x] Texto con HTML/JS se muestra literal (test XSS).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
