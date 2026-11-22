---
id: BL-031
titulo: "Línea de tiempo mobile: mini-mapa, tira de cortes y cabezal al centro"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-003
estado: en-validacion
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
retrabajos: 1
prs: []
release: null
resultado: {senal: "Guillermo marca un rango preciso en un reel desde el teléfono sin ir al escritorio", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-21T22:37}
  - {estado: aprobado, fecha: 2026-11-21T22:37, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-21T22:50}
  - {estado: en-revision, fecha: 2026-11-21T23:01}
  - {estado: en-validacion, fecha: 2026-11-21T23:11}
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
- 2026-11-21 — retrabajo 1: con la tira visible el reel 9:16 cae a ~38% del alto en iPhone 15 (BL-027 exige >=55%); timeline compacto por defecto y borrar MobileProgress sin uso
- 2026-11-21 — entregado 2db4dee (220 tests, smoke; mini-mapa, tira con cabezal al centro, pellizco, 1 pista, rango, doble toque, 2x; thumbnails generados en el navegador). Retrabajo pedido (ver arriba). Riesgos: thumbnails con segundo <video> en iOS real; doble toque pasa antes por play/pausa.
- 2026-11-21 — retrabajo ba6effd: timeline compacto por defecto (solo mini-mapa, 44 px) con chevron para expandir; reel 9:16 vuelve a 57,7% (393×659) / 66,9% (390×844) / 66,7% (Pixel 7); MobileProgress borrado; escritorio idéntico (cmp). Expandido, el video baja de 55% (elección del usuario).
- 2026-11-21 — lote mobile-1 integrado en main 39542b0 (229 tests, smoke 7/7; e2e: vertical, horizontal, gestos, rango; escritorio idéntico byte a byte). Valida Guillermo en su teléfono: backlog/revisiones/2026-11-21-mobile-1.md.
