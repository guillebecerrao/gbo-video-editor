---
id: BL-082
titulo: "Selección de texto con asas: mover los límites de una selección del guion como en iOS (Mac y teléfono)"
tipo: historia
via: evidencia
acepta: null
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl082", worktree: "../gbo-video-editor-bl082", rama: "feat/bl-082-asas-seleccion"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22 tras validar la selección: quiere ajustar los extremos con barritas", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:04}
  - {estado: en-curso, fecha: 2026-11-22T17:04}
  - {estado: en-revision, fecha: 2026-11-22T17:30}
  - {estado: en-validacion, fecha: 2026-11-22T17:30, por: "orquestador: integrado af744de, 909 tests, smoke 20/20, Playwright verdes"}
---

## Problema / intención

Tras validar la selección de texto del guion (BL-038 r2) en iPhone y Mac, Guillermo quiere poder ajustar los extremos de lo seleccionado con "llavecitas/barritas", como la selección de texto de iOS, en teléfono y en escritorio, sin tener que volver a seleccionar.

## Resultado esperado

Con texto del guion seleccionado aparecen dos asas (inicio y fin). Arrastrarlas mueve el límite por palabras y la selección, el rango en la línea de tiempo y el destino del borrador del compositor se actualizan en vivo.

## Criterios de aceptación

- [x] Con una selección de transcript (táctil o de mouse asentada) o de guion escrito, aparecen dos asas en sus extremos: barra a lo largo de la línea y perilla fuera de ella (inicio arriba, fin abajo); sin asas en revisiones de solo lectura ni con la selección fuera de la vista.
- [x] Área de toque de cada asa >= 44x44 px; el punto que sigue el dedo/mouse es la línea de texto (el dedo no tapa lo que selecciona) y funciona con puntero de mouse, táctil (pointer events, touch-action none) y teclado.
- [x] Al arrastrar, el extremo se ajusta a límites de palabra, nunca cruza al otro extremo (mínimo una palabra) y no sale de su sección/campo; el resaltado de Frameback, el rango en la línea de tiempo y la cita se actualizan en vivo.
- [x] Con el compositor abierto (escritorio: tarjeta anclada; teléfono: expandido o minimizado) arrastrar un asa actualiza el destino del borrador (cita, offsets, tiempo, chip) sin perder lo escrito ni cambiar de pestaña/panel; al enviar, el comentario lleva el fragmento ajustado.
- [x] Alternativa de teclado: con Tab se llega a cada asa y las flechas (con o sin Shift) mueven el extremo una palabra.
- [x] No rompe: tap en palabra = seek (y con selección táctil abierta mueve el extremo lejano), scroll vertical del panel con una selección abierta, long-press para empezar, selección nativa de mouse; clic en una palabra tras ajustar con asas una selección de mouse solo hace seek y la suelta.
- [x] Fuera de alcance de las asas: animaciones (BL-079) y objetos del guion que no son texto/transcript.
- [x] Pruebas unitarias de las reglas puras (movimiento y ajuste a palabra, capa de resaltado "retarget"); Playwright de escritorio (mouse + teclado), iPhone WebKit (emulado) y Chromium con toque real por CDP.

## Fuera de alcance

Asas para las animaciones (BL-079). Cruzar de sección. Cruce de asas con intercambio de roles (aquí se limitan a una palabra mínima). Reemplazar las asas nativas de iOS sobre una selección nativa de texto escrito en táctil (ahí se dejan las nativas).

## Preguntas abiertas

- ¿Quieres que mover las asas también salte el video al inicio de la selección (como hace "Comentar")? Hoy solo se actualiza el rango; el seek se hace al enviar.

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22 tras validar la selección: quiere ajustar los extremos con barritas).
- 2026-11-22 — implementado en feat/bl-082-asas-seleccion (SelectionHandles, script-handles, retargetHighlight).
