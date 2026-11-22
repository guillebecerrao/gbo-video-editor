---
id: BL-028
titulo: "Mobile horizontal: video a pantalla completa con panel lateral"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-003
estado: en-validacion
creado: 2026-11-21
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/styles.css", "frameback/web/src/App.tsx", "frameback/web/src/components/Player.tsx", "frameback/web/src/components/Sheet.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-027]
asignacion: {carril: null, agente: "bl028", worktree: "../gbo-video-editor-bl028", rama: "feat/bl-028-mobile-landscape"}
lote: mobile-1
trazabilidad: {objetivo: null, origen: "auditoría mobile + referentes, aprobado por Guillermo 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de BL-027", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-21T22:37}
  - {estado: aprobado, fecha: 2026-11-21T22:37, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-21T22:50}
  - {estado: en-revision, fecha: 2026-11-21T22:55}
  - {estado: en-validacion, fecha: 2026-11-21T23:11}
  - {estado: en-curso, fecha: 2026-11-22T09:36}
  - {estado: en-validacion, fecha: 2026-11-22T09:44, forzado: "retrabajo integrado"}
---

## Problema / intención
Ver `backlog/epicas/EP-003-mobile/AUDITORIA.md` (hallazgos y layout). Uso real: reels 9:16 y entrevistas, teléfono en vertical.

## Resultado esperado

## Criterios de aceptación

- [ ] En 932×430 (WebKit) y 915×412 (Chromium): el video ocupa ≥ 90 % del alto; controles superpuestos que se ocultan solos y vuelven al tocar.
- [ ] Botón "Comentarios" abre la hoja como panel lateral derecho (~40 % del ancho) en ≤ 1 toque; se cierra con un toque o deslizando.
- [ ] Safe areas aplicadas a controles y panel (isla/notch).
- [ ] Botón de pantalla completa del contenedor del reproductor (no del `<video>`), conservando las capas de región.
- [ ] typecheck, test, build y smoke en verde; capturas en el informe.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (auditoría mobile + referentes, aprobado por Guillermo 2026-11-21).
- 2026-11-21 — entregado 1a73941 (203 tests, smoke 7/7; video 100% del alto en horizontal, panel 40%, controles se ocultan solos; vertical y escritorio idénticos). Pantalla completa: solo en Chromium; en iPhone no existe fullscreen de elementos (la UI ya llena la pantalla). Retrabajo menor pedido: limitar el layout horizontal a punteros táctiles (no a ventanas chicas de escritorio).
- 2026-11-21 — retrabajo 1: layout horizontal también se activaba en ventanas chicas de escritorio; limitar a puntero táctil
- 2026-11-21 — lote mobile-1 integrado en main 39542b0 (229 tests, smoke 7/7; e2e: vertical, horizontal, gestos, rango; escritorio idéntico byte a byte). Valida Guillermo en su teléfono: backlog/revisiones/2026-11-21-mobile-1.md.
- 2026-11-22 — retrabajo 2: en iPhone real (Chrome iOS) al abrir el teclado el viewport queda más ancho que alto y entra el layout horizontal: el composer queda en un panel lateral angosto. La detección horizontal no debe depender del alto del viewport
- 2026-11-22 — retrabajo del teclado integrado en main 683e5e5 (horizontal por orientación del dispositivo; composer a todo el ancho sobre el teclado; 239 tests, smoke). Servidor de la ministra (4747) reiniciado con esta versión para que Guillermo lo pruebe.
