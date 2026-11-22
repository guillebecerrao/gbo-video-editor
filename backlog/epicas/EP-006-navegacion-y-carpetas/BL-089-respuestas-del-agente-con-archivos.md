---
id: BL-089
titulo: "Respuestas del agente con archivos adjuntos: el agente devuelve prototipos/variaciones en el hilo de Frameback, se previsualizan y se responde ahí mismo"
tipo: historia
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/schema.ts", "frameback/src/cli/index.ts", "frameback/src/mcp/server.ts", "frameback/web/src/components/CommentsPanel.tsx", "frameback/web/src/components/FilesView.tsx", "frameback/src/server/files.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "adj", worktree: "../gbo-video-editor-adj", rama: "feat/bl-089-adjuntos"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: pide variaciones de gráficas desde Frameback y el agente le contesta con rutas locales por terminal; va y viene entre navegador y Compartir pantalla", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T18:26}
  - {estado: en-curso, fecha: 2026-11-22T18:26}
  - {estado: en-revision, fecha: 2026-11-22T19:00}
  - {estado: en-validacion, fecha: 2026-11-22T19:00, por: "orquestador: integrado 27df4ee, 1077 tests, smoke 26/26, Playwright verdes; 4747/4748/4749 con rc8"}
---

## Problema / intención

Guillermo le pide al agente (gbo-video) prototipos o variaciones de gráficas comentando en Frameback. El agente las genera y le responde con rutas de archivos locales por la terminal. Desde el teléfono o desde otro computador, eso obliga a pasar al programa "Compartir pantalla" del Mac para ver los archivos y contestar. Quiere recibir la respuesta en Frameback, ver los archivos ahí (Files) y contestarle al agente desde la misma interfaz.

## Resultado esperado

## Criterios de aceptación

- [ ] Protocolo: un mensaje de hilo del agente puede llevar `attachments: [{path, label?, kind?}]`, con rutas relativas al proyecto (o a la carpeta del video en proyectos antiguos), validadas al escribir (dentro del proyecto, existen, no ocultas). Compatible hacia atrás (campo opcional; lectores 0.1.2 lo ignoran). PROTOCOL y CHANGELOG.
- [ ] CLI `frameback reply <dir> <comment> "texto" --attach <ruta> [--attach …] [--ask]` y MCP `frameback_reply` con `attachments`. Las rutas absolutas se convierten a relativas si están dentro del proyecto; fuera del proyecto, error claro.
- [ ] El agente también puede responder a un comentario general (BL-080) o abrir un mensaje propio a nivel de revisión cuando entrega algo sin comentario previo (p. ej. `frameback reply --general`).
- [ ] UI (Mac y teléfono): los adjuntos se ven en el hilo como miniaturas (imagen, video corto con póster, texto o PDF como ficha); tocar uno abre la vista previa de Files en el mismo marco (con Descargar y Guardar en el teléfono) y se vuelve al hilo con un toque; varias variaciones se ven en una grilla para comparar.
- [ ] Responder desde la vista previa: "Responder al agente sobre este archivo" deja un mensaje en el mismo hilo que cita el adjunto (p. ej. "me quedo con la B, más contraste"). El agente lo recibe por watch/MCP con la referencia al adjunto.
- [ ] Llega como cualquier mensaje del agente: cuenta para el indicador de presencia y para "Agent asks" si lleva `--ask`.
- [ ] Revisor (link de revisor): ve y abre los adjuntos de su revisión, solo esos archivos, aunque no tenga acceso a Files (alcance de BL-087). Tests de ataque: un adjunto que apunta fuera del proyecto, a un archivo oculto o a otra revisión no se sirve.
- [ ] Skill/docs para agentes: cómo devolver archivos (gbo-video lo adopta después; pedido externo).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: pide variaciones de gráficas desde Frameback y el agente le contesta con rutas locales por terminal; va y viene entre navegador y Compartir pantalla).
