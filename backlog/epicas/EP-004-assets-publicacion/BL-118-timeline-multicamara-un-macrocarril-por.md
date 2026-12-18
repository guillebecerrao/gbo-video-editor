---
id: BL-118
titulo: "Timeline multicámara: un macrocarril por hablante (video y audio) y un carril de miniaturas"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-curso
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl118", rama: "feat/bl118-multicam"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo vía sesión gbo-video, 2026-12-18: primer caso real multicámara", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T20:10}
  - {estado: aprobado, fecha: 2026-12-18T20:13, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-18T20:13}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo vía sesión gbo-video, 2026-12-18: primer caso real multicámara).

## Contexto
Primer caso real: una conversación de 100 min entre dos personas, con varias grabaciones por persona (reconexiones) y una pantalla compartida. Hoy el timeline muestra un solo carril «Audio» con la mezcla del entregable, sin el video ni el audio de cada persona. Guillermo lo quiere resuelto como funcionalidad (feature y código), no como parche del agente.

## Pedido
- Un macrocarril por hablante: su video (las fuentes de esa persona puestas en el tiempo del entregable, reconexiones incluidas) y su audio (la onda de su pista).
- Un carril de miniaturas del timeline (filmstrip) para ubicarse.

## Contrato (a definir con gbo-video, PROTOCOL §6)
Hoy gbo-video ya escribe en el .timeline.json: tracks `speaker-<persona>` (segmentos de tipo speaker), `cuts` con `source {name,start,end}` en el reloj de la grabación, `layout` (solo/duo/pantalla) y `words` con meta.speaker. Falta declarar, por hablante: las fuentes de video con su offset o rango hacia el tiempo del entregable, y la pista de audio por persona (archivo o waveform precalculada). gbo-video puede generar lo que se defina: tiene las pistas maestras por persona y el mapeo exacto de fuente a salida.

## Criterios de aceptación (borrador, por refinar con Guillermo)
- [ ] Contrato en PROTOCOL §6, acordado con gbo-video y retrocompatible (sin estos datos, el timeline sigue como hoy).
- [ ] Un macrocarril por hablante con su video y su onda, alineados al tiempo del entregable.
- [ ] Carril de miniaturas que sigue el cursor de reproducción.
- [ ] Rendimiento aceptable con 100 min y varias fuentes por persona, también en el teléfono.
- 2026-12-18 — retrabajo 1: La verificación independiente bloqueó el merge. Un revisor podía lanzar procesos ffmpeg sin límite (cálculo de la onda de audio, sin tope ni timeout). Además, dos huecos con datos reales: los reels congelados por 0.2.0 no ofrecen «Load it» para traer la multicámara, y los reels sin tiempos de origen en los cuts ubican las tomas en el segundo 0. Devuelto al carril con los arreglos y evidencia en capturas.
