---
id: BL-031
titulo: "Línea de tiempo mobile: mini-mapa, tira de cortes y cabezal al centro"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-003
estado: en-curso
creado: 2026-11-21
actualizado: 2026-11-21
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/Timeline.tsx", "frameback/web/src/styles.css", "frameback/web/src/App.tsx", "frameback/web/src/lib/virtual.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-027, BL-029]
asignacion: {carril: null, agente: "bl031", worktree: "../gbo-video-editor-bl031", rama: "feat/bl-031-mobile-timeline"}
lote: mobile-1
trazabilidad: {objetivo: null, origen: "auditoría mobile + referentes, aprobado por Guillermo 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo marca un rango preciso en un reel desde el teléfono sin ir al escritorio", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-21T22:37}
  - {estado: aprobado, fecha: 2026-11-21T22:37, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-21T22:50}
---

## Problema / intención
Ver `backlog/epicas/EP-003-mobile/AUDITORIA.md` (hallazgos y layout). Uso real: reels 9:16 y entrevistas, teléfono en vertical.

## Resultado esperado

## Criterios de aceptación

- [ ] Referencia: `backlog/epicas/EP-003-mobile/TIMELINE-REFERENTES.md`.
- [ ] En `pointer: coarse` y ancho ≤ 700 px: mini-mapa del video completo con marcadores de comentarios (tocar = saltar) + tira de miniaturas por corte con cabezal fijo al centro; arrastrar la tira mueve el tiempo; pellizco hace zoom.
- [ ] Por defecto sin pistas; selector para mostrar UNA pista (onda + hablantes, cortes, captions o palabras).
- [ ] "Rango" muestra handles de 44 px o toma los bordes del corte/caption resaltado; crea un comentario de rango.
- [ ] Doble toque en el video salta ±1 s; mantener presionado reproduce a 2× (se suelta y vuelve a 1×).
- [ ] Escritorio sin cambios.
- [ ] typecheck, test, build y smoke en verde; capturas iPhone 15 con un demo 9:16 y uno 16:9.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (auditoría mobile + referentes, aprobado por Guillermo 2026-11-21).
- 2026-11-21 — se lanza en paralelo con BL-029: el componente mobile vive en el slot `m-timeline-slot` y declara su propio `touch-action`; dependencia de BL-029 relajada.
