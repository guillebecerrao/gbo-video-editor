---
id: BL-030
titulo: "Comentar y responder en el teléfono: sin zoom iOS, composer sobre el teclado"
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
toca: ["frameback/web/src/components/Composer.tsx", "frameback/web/src/components/CommentsPanel.tsx", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-027]
asignacion: {carril: null, agente: "bl030", worktree: "../gbo-video-editor-bl030", rama: "feat/bl-030-mobile-composer"}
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
  - {estado: en-revision, fecha: 2026-11-21T22:56}
  - {estado: en-validacion, fecha: 2026-11-21T23:11}
  - {estado: en-curso, fecha: 2026-11-22T09:36}
  - {estado: en-validacion, fecha: 2026-11-22T09:44, forzado: "retrabajo integrado"}
  - {estado: en-curso, fecha: 2026-11-22T10:51}
  - {estado: en-revision, fecha: 2026-11-22T11:01}
  - {estado: en-validacion, fecha: 2026-11-22T11:05}
  - {estado: validado, fecha: 2026-11-22T16:10, por: "Guillermo (prueba 0.2.0 en iPhone y Mac, 2026-11-22)"}
---

## Problema / intención
Ver `backlog/epicas/EP-003-mobile/AUDITORIA.md` (hallazgos y layout). Uso real: reels 9:16 y entrevistas, teléfono en vertical.

## Resultado esperado

## Criterios de aceptación

- [ ] En `pointer: coarse`, `font-size` computado ≥ 16 px en textarea, input y select (sin zoom de iOS).
- [ ] "Comentar aquí" pausa y abre el composer como hoja fija que sigue a `visualViewport` (queda sobre el teclado); el video sigue visible arriba.
- [ ] En mobile solo el texto es obligatorio; categoría, acción y prioridad van en "Más opciones" plegado; ajuste del tiempo ±1 frame con botones.
- [ ] Responder y verificar comentarios con botones ≥ 44 px.
- [ ] Prueba manual en iOS real anotada como pendiente de Guillermo (teclado virtual).
- [ ] typecheck, test, build y smoke en verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (auditoría mobile + referentes, aprobado por Guillermo 2026-11-21).
- 2026-11-21 — el criterio de font-size 16px ya quedó hecho en BL-027 (styles.css, pointer: coarse); no rehacer.
- 2026-11-21 — entregado d6a1284 (210 tests, smoke 7/7). Composer fijo que sube con el teclado (simulado: +330 px), opciones plegadas, ±1 frame, botones de 44 px, "Submit round" en una línea. Pendiente: comparación de escritorio píxel a píxel (se hará en la integración del lote) y teclado real de iOS (Guillermo).
- 2026-11-21 — lote mobile-1 integrado en main 39542b0 (229 tests, smoke 7/7; e2e: vertical, horizontal, gestos, rango; escritorio idéntico byte a byte). Valida Guillermo en su teléfono: backlog/revisiones/2026-11-21-mobile-1.md.
- 2026-11-22 — retrabajo 1: con el teclado abierto en iPhone real el layout se rompe (ver BL-028); el composer debe quedar a todo el ancho sobre el teclado
- 2026-11-22 — retrabajo del teclado integrado en main 683e5e5 (horizontal por orientación del dispositivo; composer a todo el ancho sobre el teclado; 239 tests, smoke). Servidor de la entrevista (4747) reiniciado con esta versión para que Guillermo lo pruebe.
- 2026-11-22 — retrabajo 2: iPhone real (Chrome iOS), 2a prueba: al abrir el teclado el composer desaparece; se ven la lista de comentarios y la barra +Comment/Submit sobre el teclado; el texto sí se escribe (oculto). Al bajar el teclado reaparece el composer
- 2026-11-22 — retrabajo 2 entregado 80c5318: causa probable = descuento doble del teclado (bottom con innerHeight sin actualizar). Composer por portal a una superficie propia dimensionada con visualViewport (top=offsetTop, height=vv.height), scroll bloqueado detrás. 4 simulaciones de teclado OK en WebKit y Chromium; escritorio y retrato sin composer idénticos. Pendiente: iPhone real.
- 2026-11-22 — retrabajo 2 integrado en main 71c9053 (319 tests, smoke, 4 simulaciones de teclado OK). Servidor de la entrevista (4747) reiniciado con esta versión para la 3ª prueba en iPhone.
