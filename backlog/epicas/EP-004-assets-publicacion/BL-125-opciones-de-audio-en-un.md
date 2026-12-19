---
id: BL-125
titulo: "Opciones de audio en un comentario: escucharlas y compararlas como audio, no como imágenes"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl125", rama: "feat/bl125-audio-options"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T14:02}
  - {estado: aprobado, fecha: 2026-12-19T14:15, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-19T14:15}
  - {estado: en-revision, fecha: 2026-12-19T15:47}
  - {estado: en-validacion, fecha: 2026-12-19T15:47, por: "orquestador: verificado aparte e integrado; falta servicio"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (Guillermo, 2026-12-19).
- 2026-12-19 — construido en feat/bl125-audio-options: las opciones de audio se reproducen en el hilo (una fila por opción con reproducir/pausar, onda, duración y nombre); suena una sola cosa a la vez, también frente al video de la revisión; al cambiar de opción sigue en el mismo punto; «Choose» responde «sobre» ese archivo y la fila queda marcada. Cada mezcla se dibuja por tipo (miniaturas, reproductores, filas de archivo). Ruta nueva y aditiva para la onda (PROTOCOL §3.2), con el límite y la caché de decodificación de BL-118. Sin onda, barra de progreso simple. Prueba en navegador: `scripts/browser-audio-options.mjs` (WebKit, escritorio e iPhone emulado; falta un iPhone real).

## Contexto
A veces el agente ofrece en un comentario opciones de audio para elegir. Hoy la interfaz usa el mismo componente que para las imágenes: una tarjeta con ♪ y el visor de comparación visual. El contrato ya distingue el tipo (`attachments[].kind: audio`, PROTOCOL §3.2), así que el cambio es de interfaz.

## Criterios de aceptación (borrador)
- [ ] Las opciones de audio se escuchan dentro del hilo: botón de reproducir, onda, duración y nombre, sin abrir un visor.
- [ ] Solo suena una opción a la vez. Al cambiar de opción sigue desde el mismo punto, para comparar A y B.
- [ ] (Resuelto por Guillermo, 2026-12-19) No hace falta escuchar la opción junto con el video: el agente ya entrega cada muestra montada sobre la pista de audio donde va a quedar. Basta con reproducirla sola.
- [ ] Elegir una opción es claro y responde «sobre» ese archivo, como hoy con las imágenes.
- [ ] El componente depende del tipo de lo ofrecido: imagen, video, audio o texto. Las mezclas de tipos se ven bien.
- [ ] Funciona en el teléfono (iOS) y en el escritorio.
