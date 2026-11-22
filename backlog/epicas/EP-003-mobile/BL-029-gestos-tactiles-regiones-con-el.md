---
id: BL-029
titulo: "Gestos táctiles: regiones con el dedo y áreas de toque de 44 px"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-003
estado: validado
creado: 2026-11-21
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/styles.css", "frameback/web/src/components/Player.tsx", "frameback/web/src/components/Timeline.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-027]
asignacion: {carril: null, agente: "mobr3", worktree: "../gbo-video-editor-mobr3", rama: "feat/bl-028-029-r-horizontal-region"}
lote: mobile-1
trazabilidad: {objetivo: null, origen: "auditoría mobile + referentes, aprobado por Guillermo 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de BL-027", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-21T22:37}
  - {estado: aprobado, fecha: 2026-11-21T22:37, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-21T22:50}
  - {estado: en-revision, fecha: 2026-11-21T22:55}
  - {estado: en-validacion, fecha: 2026-11-21T23:11}
  - {estado: en-curso, fecha: 2026-11-22T16:12}
  - {estado: en-revision, fecha: 2026-11-22T16:25}
  - {estado: en-validacion, fecha: 2026-11-22T16:25, por: "orquestador: integrado en main dd8baba, 638 tests, smoke 16/16"}
  - {estado: validado, fecha: 2026-11-22T17:04, por: "Guillermo 2026-11-22, iPhone real y Mac: giro, región y selección funcionan muy bien"}
---

## Problema / intención
Ver `backlog/epicas/EP-003-mobile/AUDITORIA.md` (hallazgos y layout). Uso real: reels 9:16 y entrevistas, teléfono en vertical.

## Resultado esperado

## Criterios de aceptación

- [ ] Arrastre táctil (CDP `Input.dispatchTouchEvent`) sobre la capa de dibujo crea una región rectangular sin `pointercancel`; un toque crea un pin.
- [ ] `touch-action: none` en capa de dibujo, rectángulo en borrador, handles y divisores táctiles.
- [ ] Handles de región, marcadores de comentarios y botones de icono con área táctil ≥ 44×44 px (pseudo-elemento) en `pointer: coarse`.
- [ ] En `pointer: coarse`, tocar un bloque del timeline o un marcador salta a ese tiempo y lo resalta; nunca abre el composer.
- [ ] Escritorio con mouse sin cambios de comportamiento (tests existentes verdes).
- [ ] typecheck, test, build y smoke en verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (auditoría mobile + referentes, aprobado por Guillermo 2026-11-21).
- 2026-11-21 — entregado 55f7a95 (205 tests, smoke 7/7, escritorio idéntico; arrastre táctil sin pointercancel en Chromium). Salvedad: `.tl-grip` en 32 px (no 44) para no tapar controles. Sin probar en iOS real.
- 2026-11-21 — lote mobile-1 integrado en main 39542b0 (229 tests, smoke 7/7; e2e: vertical, horizontal, gestos, rango; escritorio idéntico byte a byte). Valida Guillermo en su teléfono: backlog/revisiones/2026-11-21-mobile-1.md.
- 2026-11-22 — retrabajo 1: Prueba 0.2.0 en iPhone: tras dibujar la región se abre de inmediato el composer y tapa el cuadro; no se puede ocultar sin cancelar para ajustar la región, y al cancelar se pierde el dibujo. Esperado: al soltar queda la región con asas ajustables y el composer se puede minimizar/ocultar sin perder texto ni región (o se abre recién al confirmar).
