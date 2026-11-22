---
id: BL-079
titulo: "Fila de animaciones en la línea de tiempo: cada animación/render de Remotion como bloque comentable"
tipo: historia
via: evidencia
acepta: null
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/Timeline.tsx", "frameback/web/src/components/MobileTimeline.tsx", "frameback/web/src/lib/anchor.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl079", worktree: "../gbo-video-editor-bl079", rama: "feat/bl-079-fila-animaciones"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: quiere comentar sobre animaciones y renders de Remotion desde el timeline", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T16:36}
  - {estado: en-curso, fecha: 2026-11-22T16:46}
  - {estado: en-revision, fecha: 2026-11-22T17:04}
  - {estado: en-validacion, fecha: 2026-11-22T17:04, por: "orquestador: integrado en main a5dada1, 878 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención

Guillermo quiere comentar directamente sobre las animaciones y renders de Remotion que el agente monta sobre el video. Los datos ya existen: `script.json` trae `animations[]` con `id`, `kind`, `start`, `end` y texto (PROTOCOL §8), y `timeline.json` puede traer pistas `overlay`. Hoy solo se ven en el panel del guion, no en la línea de tiempo.

## Resultado esperado

## Criterios de aceptación

- [ ] Nueva fila "Animaciones" en la línea de tiempo (escritorio y teléfono, vertical y horizontal) con un bloque por animación del guion vigente (`start`–`end`; sin `end`, un marcador), con icono por `kind` y su texto como etiqueta/tooltip.
- [ ] Sin guion de productor, la fila usa las pistas `overlay` de `timeline.json`; si no hay ninguna de las dos fuentes, la fila no aparece.
- [ ] Tocar/clic en un bloque salta a su inicio y lo selecciona; "Comentar" crea un comentario con `time` (rango del bloque) y `target {kind:"animation", id}`; el agente lo recibe con ambos.
- [ ] Los comentarios sobre animaciones se marcan en esa fila y en el panel del guion (mismo hilo), y se traspasan a la versión siguiente por `target` (`remap.method:"target"`).
- [ ] La fila se puede ocultar como las demás pistas; en el teléfono no tapa el video (respeta el layout de BL-028).
- [ ] Revisor remoto ve y comenta la fila igual que el dueño.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: quiere comentar sobre animaciones y renders de Remotion desde el timeline).
- 2026-11-22 — aprobado por pedido directo de Guillermo. Entra después de integrar BL-038 r2 (toca línea de tiempo y anclas). Requiere que gbo-video declare cada render de Remotion en `animations[]` del guion (ya lo hace `script_sidecar.py`, BL-039).
