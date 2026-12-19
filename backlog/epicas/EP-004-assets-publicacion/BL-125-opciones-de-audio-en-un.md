---
id: BL-125
titulo: "Opciones de audio en un comentario: escucharlas y compararlas como audio, no como imágenes"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-curso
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
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (Guillermo, 2026-12-19).

## Contexto
A veces el agente ofrece en un comentario opciones de audio para elegir. Hoy la interfaz usa el mismo componente que para las imágenes: una tarjeta con ♪ y el visor de comparación visual. El contrato ya distingue el tipo (`attachments[].kind: audio`, PROTOCOL §3.2), así que el cambio es de interfaz.

## Criterios de aceptación (borrador)
- [ ] Las opciones de audio se escuchan dentro del hilo: botón de reproducir, onda, duración y nombre, sin abrir un visor.
- [ ] Solo suena una opción a la vez. Al cambiar de opción sigue desde el mismo punto, para comparar A y B.
- [ ] (Resuelto por Guillermo, 2026-12-19) No hace falta escuchar la opción junto con el video: el agente ya entrega cada muestra montada sobre la pista de audio donde va a quedar. Basta con reproducirla sola.
- [ ] Elegir una opción es claro y responde «sobre» ese archivo, como hoy con las imágenes.
- [ ] El componente depende del tipo de lo ofrecido: imagen, video, audio o texto. Las mezclas de tipos se ven bien.
- [ ] Funciona en el teléfono (iOS) y en el escritorio.
