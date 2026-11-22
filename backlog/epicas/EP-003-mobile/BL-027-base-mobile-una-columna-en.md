---
id: BL-027
titulo: "Base mobile: una columna en vertical + hoja inferior con pestañas"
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
toca: ["frameback/web/src/styles.css", "frameback/web/src/App.tsx", "frameback/web/src/components/TopBar.tsx", "frameback/web/src/components/Player.tsx", "frameback/web/src/components/CommentsPanel.tsx", "frameback/web/src/components/Sheet.tsx", "frameback/web/index.html"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: "1", agente: "bl027", worktree: "../gbo-video-editor-bl027", rama: "feat/bl-027-mobile-base"}
lote: mobile-1
trazabilidad: {objetivo: null, origen: "auditoría mobile + referentes, aprobado por Guillermo 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo revisa un reel desde su teléfono sin hacer zoom ni arrastrar la página", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-21T22:37}
  - {estado: aprobado, fecha: 2026-11-21T22:37, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-21T22:37}
  - {estado: en-revision, fecha: 2026-11-21T22:48}
  - {estado: en-validacion, fecha: 2026-11-21T22:50}
---

## Problema / intención
Ver `backlog/epicas/EP-003-mobile/AUDITORIA.md` (hallazgos y layout). Uso real: reels 9:16 y entrevistas, teléfono en vertical.

## Resultado esperado

## Criterios de aceptación

- [ ] En 390×844 (WebKit) y 412×915 (Chromium): `scrollWidth == innerWidth` (sin desborde horizontal).
- [ ] Video 16:9 ocupa el ancho completo; video 9:16 ocupa al menos 55 % del alto sin recortarse; Play, Comentar y Enviar ronda se tocan con `locator.tap()` sin intercepción.
- [ ] Topbar mobile ≤ 48 px: nombre + versión, estado Live y menú ⋯ (contadores y "Process review" se mueven a la hoja o a la barra inferior).
- [ ] Componente `Sheet` (hoja inferior) con 3 alturas (peek / media / completa) y pestañas; "Comentarios" es la primera; agregar una pestaña nueva no requiere tocar el grid (test o ejemplo con una pestaña vacía de prueba).
- [ ] Barra inferior fija con "＋ Comentar aquí" y "Enviar ronda", respetando `env(safe-area-inset-bottom)`; `viewport-fit=cover` en index.html.
- [ ] Escritorio (≥ 1101 px) sin cambios visibles: capturas antes/después a 1440×900 equivalentes; el panel lateral de escritorio sigue igual.
- [ ] Pistas de teclado (`<kbd>`, "press C", "⌘↵") ocultas con `@media (hover: none)`.
- [ ] typecheck, test, build y smoke en verde; capturas Playwright (iPhone 15, Pixel 7, iPad mini, escritorio) adjuntas en el informe.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (auditoría mobile + referentes, aprobado por Guillermo 2026-11-21).
- 2026-11-21 — entregado cb09866. El orquestador revisó métricas y capturas: sin desborde (390/393/412), 9:16 ocupa 58–70% del alto, taps OK en 4 viewports, escritorio idéntico byte a byte. 203 tests, build y smoke verdes (informe del agente). Ya incluye font-size 16px táctil (criterio de BL-030). Detalle: "Submit round" se parte en dos líneas.
- 2026-11-21 — integrado en main 85fe5bc (verificación independiente: 203 tests, build, smoke 7/7). Valida Guillermo en su teléfono con el lote.
- 2026-11-21 — lote mobile-1 integrado en main 39542b0 (229 tests, smoke 7/7; e2e: vertical, horizontal, gestos, rango; escritorio idéntico byte a byte). Valida Guillermo en su teléfono: backlog/revisiones/2026-11-21-mobile-1.md.
