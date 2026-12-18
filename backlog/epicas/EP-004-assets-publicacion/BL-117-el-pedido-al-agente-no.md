---
id: BL-117
titulo: "El pedido al agente no dice por qué «Save request» está deshabilitado (falta el texto)"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl117", rama: "fix/bl117-request-text"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-18, proyecto nuevo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T13:31}
  - {estado: aprobado, fecha: 2026-12-18T13:34, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-18T13:34}
  - {estado: en-revision, fecha: 2026-12-18T13:52}
  - {estado: en-validacion, fecha: 2026-12-18T13:52, por: "orquestador: verificado aparte, integrado y en servicio rc24"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo 2026-12-18, proyecto nuevo).

El botón solo se habilita cuando hay texto en «Tell the agent». Elegir el tipo de pedido, las piezas y los archivos no alcanza, y nada lo indica. Opciones: mostrar «Escribe qué quieres» junto al botón o en el campo, o no exigir texto en los pedidos de primera versión cuando hay archivos de contexto.
- 2026-12-18 — Guillermo: además, el cuadro «Tell the agent» aparece deshabilitado, así que no hay forma de escribir. En el código el textarea no tiene `disabled`: falta reproducirlo en su dispositivo. Pide una casilla para guardar el pedido sin texto cuando todo está en la nota de contexto.
- 2026-12-18 — Guillermo: ayer funcionaba y hoy no. Aprueba arreglarlo cuanto antes, junto con la casilla para guardar sin texto, y dejarlo resuelto (servicio actualizado). Mientras tanto, el orquestador creó por la API el pedido de primera versión del proyecto, con la nota de contexto adjunta.
- 2026-12-18 — corregido en `fix/bl117-request-text`. Causa: bucle de foco. `Modal` re-ejecutaba su efecto de foco cada vez que cambiaba `onClose` (función inline desde BL-112) y `usePhoneLayout` re-renderiza el shell en cada focusin/focusout: el diálogo le quitaba el foco al textarea en bucle (12-17 mil commits de React en 5 s), en iPhone y en desktop. No tenía relación con `listening` ni con la cantidad de pedidos. Fix: `Modal` mueve el foco solo al abrir y lo devuelve solo al cerrar (`onClose` en una ref), y los dos `onClose` de RequestsView son estables. Se agregan la casilla «Everything is in the attached context» (con archivos elegidos permite guardar sin texto, con un texto por defecto) y el motivo cuando Save está deshabilitado. Test de navegador `frameback/scripts/browser-request-sheet.mjs` (WebKit, iPhone 13 y desktop, desde Files y Requests): 28 fallos antes del fix, PASS después.

## Criterios de aceptación
- [ ] Reproducida la causa de que «Tell the agent» no deje escribir (en WebKit, con viewport de iPhone y de escritorio, desde Files), explicada y corregida, con un test que la cubra.
- [ ] Casilla «Todo está en el contexto adjunto» (o similar): con al menos un archivo adjunto, permite guardar sin texto. El pedido queda con un texto por defecto que lo dice.
- [ ] Si el botón está deshabilitado, la pantalla dice por qué.
- [ ] Typecheck, tests, build y smoke en verde.
