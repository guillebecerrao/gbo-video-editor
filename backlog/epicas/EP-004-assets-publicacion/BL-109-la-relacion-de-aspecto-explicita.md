---
id: BL-109
titulo: "La relación de aspecto explícita en el nombre del video (reel/feed/yt son funcionales, no formatos)"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/assets.ts", "frameback/src/core/schema.ts", "frameback/docs/PROTOCOL.md"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-104, BL-105]
asignacion: {carril: null, agente: "bl109", worktree: "../gbo-video-editor-bl109", rama: "feat/bl-109-ratio-en-nombre"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-17, al decidir el cover 4:5", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo ve en el nombre de cada video su formato y la portada que le corresponde, sin adivinar por reel o feed", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-17T23:57}
  - {estado: en-curso, fecha: 2026-12-18T00:23}
  - {estado: en-revision, fecha: 2026-12-18T00:34}
  - {estado: en-validacion, fecha: 2026-12-18T00:34, por: "orquestador: verificado aparte (copias de los proyectos reales, serie mezclada), integrado en main 06e5254 (1557 tests, smoke 59); servicio en rc19"}
---

## Problema / intención
Guillermo (2026-12-17): «reel» y «feed» se asocian a un formato (reel = 9:16, feed = 4:5), pero son piezas funcionales. El formato tiene que ser explícito para usar el cover que corresponde. Hoy el nombre del video es `<topico>_<situacion>_<pieza>_vNN.mp4`, sin formato; los covers sí lo llevan (`cover-9x16`, `cover-4x5`, `thumb-16x9`).

## Resultado esperado (propuesta, a cerrar con gbo-video)
El nombre del video lleva su relación de aspecto: `<topico>_<situacion>_<pieza>_<ratio>_vNN.mp4`, con ratio en {9x16, 4x5, 16x9, 1x1}; por ejemplo `demo_greetings_reel_9x16_v03.mp4` y `demo_greetings_feed_4x5_v01.mp4`. La portada se elige por esa relación (9x16 → cover-9x16, 4x5 → cover-4x5, 16x9 → thumb-16x9).

## Criterios de aceptación

- [ ] PROTOCOL (nombres) y `parseAssetName` aceptan el segmento de ratio; los nombres sin ratio (proyectos existentes) siguen siendo válidos y en ese caso se usa la relación medida en el archivo.
- [ ] Si el nombre declara un ratio y el archivo mide otro, Frameback lo avisa en la revisión.
- [ ] La elección de portada (BL-105) usa el ratio del nombre cuando existe.
- [ ] gbo-video nombra los videos con el ratio (pedido externo, a coordinar con video-method).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (Guillermo 2026-12-17, al decidir el cover 4:5).
- 2026-12-17 — acordado con gbo-video (su BL-011): (1) el ratio va solo en el video y sus sidecars, no en los assets; (2) un solo contador de versiones por pieza, con o sin ratio (`…_reel_v03` → `…_reel_9x16_v04` es una serie válida), y Frameback encadena previous y el traspaso de comentarios por (pieza, versión), no por stem; (3) una pieza tiene un solo ratio: dos ratios a la vez son dos piezas, y si cambia entre versiones Frameback solo avisa; (4) el final conserva el ratio (`…_reel_9x16_final.mp4`); (5) regex propuesta por gbo-video, con el ratio y el artefacto excluyentes y tolerancia al medir (540x960 y 720x1280 son 9x16; 1080x1350 es 4x5); (6) un video 1x1 va sin portada.
- 2026-12-17 — gbo-video (punto 4): «video vigente = el _vNN más alto de entregas/<pieza>/» tiene que comparar por versión y no por el stem literal cuando entre el ratio.
- 2026-12-18 — gbo-video 0.7.0 (PR #11, ead10d1) publicada con publicacion/ y el cover por relación de aspecto. Esperan el borrador de BL-109; queda en cola hasta que baje Validar (58 ítems).
- 2026-12-18 — implementado en feat/bl-109-ratio-en-nombre: segmento de ratio opcional en parseAssetName (excluyente con el artefacto, `ratio_with_artifact`), series mixtas por (pieza, versión) (vigente, previous, traspaso, versiones, baseVideo, finals con ratio), `ReviewBundle.aspect` con aviso en la revisión, portada por el ratio del nombre (1x1 sin portada); PROTOCOL §9.3, §10.9 y §10.10, aditivo.
- 2026-12-18 — ajuste acordado con gbo-video (47cf884): el cover sigue la relación MEDIDA del archivo; el ratio del nombre solo se usa si no se conoce el tamaño. Si nombre y medida no coinciden, gana la medida y se avisa. Un video cuadrado medido no lleva cover.
- 2026-12-18 — gbo-video 0.8.0 (PR #12, c689a56) en su main y en GitHub: los videos se entregan como …_<pieza>_<ratio>_vNN con el ratio real de salida.
