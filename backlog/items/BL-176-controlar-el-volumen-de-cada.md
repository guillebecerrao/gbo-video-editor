---
id: BL-176
titulo: "Controlar el volumen de cada pista de la versión en vivo"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-174]
asignacion: {carril: null, agente: "sonnet", worktree: "../frameback-motor", rama: "feat/audio-tracks"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, en esta sesión", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T17:19}
  - {estado: aprobado, fecha: 2026-12-25T17:19, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-25T17:34}
  - {estado: en-revision, fecha: 2026-12-25T21:00}
  - {estado: en-validacion, fecha: 2026-12-25T21:00}
---

## Problema / intención

«sigue con lo de manejar el volumen de las pistas». Hoy solo la skill decide cuánto suena la música bajo la voz; subirla o bajarla pide un mensaje y una versión nueva.

## Resultado esperado

El dueño sube o baja una pista en la versión en vivo, lo oye y el render final sale con ese volumen.

## Contrato (borrador 1)

- Un ajuste por pista completa, en dB enteros de -24 a +12, por defecto 0, que se **suma** al `gain` del productor. Silenciar es cosa de la casilla.
- `POST /api/reviews/:rid/volumes {id, db}` (dueño y local) → `live` nuevo. Se guarda en `review/<stem>/volumes.json`, nunca en el manifiesto; entra en la huella de composición.
- La versión siguiente conserva el ajuste de las pistas con el mismo `id`, tomado de la versión anterior más cercana que lo tenga (aunque en medio haya una con audio único o un video). Con audio único se muestra en `volumes` para que la skill lo mezcle, pero no se puede mover ni se compara al entregar. El productor **no** lo incorpora a su `gain`: se sumaría dos veces.
- Evento `review.volumes_changed {volumes}`; `frameback show` y `list` dan `volumes`; `review.final_requested` lleva `volumes`.
- El render suma `gain` + ajuste y lo declara en `audioTracks.tracks[].volume` (sin él, 0). Frameback lo compara.
- Capacidad `live.track-volume`.

## Criterios de aceptación

- [ ] Mover el volumen de una pista se oye sin perder el momento de reproducción, en computador y teléfono.
- [ ] Se puede volver a 0 de un toque.
- [ ] La versión siguiente conserva el ajuste; el productor lo lee.
- [ ] La entrega del render se rechaza si el volumen declarado no es el aprobado.
- [ ] Un revisor invitado no puede verlo ni cambiarlo.

## Fuera de alcance

Volumen distinto por momentos (curvas dibujadas en la página).

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, en esta sesión).
- 2026-12-25 — motor construido en feat/audio-tracks (c52a764). Donde el `gain` es silencio (-60), el volumen del dueño no lo sube. Falta la pantalla.
- 2026-12-25 — control en pantalla construido en feat/audio-lanes (2a40a3b), leído y visto en capturas, probado en Chromium y WebKit con sonido real: la reproducción se retoma en el mismo momento en 0,3 a 0,6 s (una vez 1,2 s). En curso: que mover el volumen no cuente como comentario sin leer, y acortar la pausa en Chrome lejos del inicio.
- 2026-12-25 — integrado en main local (bcc2360) y preparado en ../frameback-rc39, sin instalar. Probado de punta a punta con el caso de prueba en Chromium y WebKit: al cambiar el volumen la reproducción sigue sola desde el mismo momento. Suite completa en verde; dos archivos (discos y métricas) fallaron con el Mac cargado y pasan solos. Falta oírlo en un iPhone real.
