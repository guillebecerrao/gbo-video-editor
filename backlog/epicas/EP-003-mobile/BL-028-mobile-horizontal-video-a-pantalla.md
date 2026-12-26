---
id: BL-028
titulo: "Mobile horizontal: video a pantalla completa con panel lateral"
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
toca: ["frameback/web/src/styles.css", "frameback/web/src/App.tsx", "frameback/web/src/components/Player.tsx", "frameback/web/src/components/Sheet.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-027]
asignacion: {carril: null, agente: "mobr3", worktree: "../gbo-video-editor-mobr3", rama: "feat/bl-028-029-r-horizontal-region"}
lote: mobile-1
trazabilidad: {objetivo: null, origen: "auditoría mobile + referentes, aprobado por Guillermo 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 3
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
  - {estado: en-curso, fecha: 2026-11-22T16:12}
  - {estado: en-revision, fecha: 2026-11-22T16:25}
  - {estado: en-validacion, fecha: 2026-11-22T16:25, por: "orquestador: integrado en main dd8baba, 638 tests, smoke 16/16"}
  - {estado: validado, fecha: 2026-11-22T17:04, por: "Guillermo 2026-11-22, iPhone real y Mac: giro, región y selección funcionan muy bien"}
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
- 2026-11-22 — retrabajo del teclado integrado en main 683e5e5 (horizontal por orientación del dispositivo; composer a todo el ancho sobre el teclado; 239 tests, smoke). Servidor de la entrevista (4747) reiniciado con esta versión para que Guillermo lo pruebe.
- 2026-11-22 — retrabajo 3: Video del iPhone real (Chrome iOS) 2026-11-22, prueba 0.2.0 en horizontal: (1) al girar con la línea de tiempo expandida, las pistas tapan todo el video (opaco, no se ve el video); (2) después quedan como overlay semitransparente sobre casi todo el cuadro; (3) colapsada, el video se ve recortado arriba y abajo (parece cover) y los controles quedan encima del borde inferior; (4) el panel Script abre como hoja lateral que tapa un tercio del video y el botón 'Back to playhead' tapa el texto del transcript. Esperado: en horizontal el video completo (contain) es lo principal; la línea de tiempo entra colapsada por defecto y al expandirse no tapa más que una franja inferior; el guion lateral reduce el video en vez de taparlo; los botones flotantes no tapan texto.
- 2026-11-22 — r3 integrado (dd8baba). Solo emulación (Playwright 79/79). Pendiente: prueba en iPhone real. Observado en captura: en vertical el botón 1x se monta sobre el timecode.
