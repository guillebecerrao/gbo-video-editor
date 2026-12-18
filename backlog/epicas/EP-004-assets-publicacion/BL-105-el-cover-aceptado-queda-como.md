---
id: BL-105
titulo: "El cover aceptado queda como primer frame del video, desde la versión en que se aceptó"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: aprobado
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo 2026-12-17: no tener que mandar el cover aparte al publicar", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:28}
  - {estado: aprobado, fecha: 2026-12-17T23:34, por: "Guillermo"}
---

## Problema / intención
Guillermo (2026-12-17): una vez aceptado un cover, debería quedar como el **primer frame del video** (de la versión en que se aceptó y de las siguientes), para no tener que mandarlo aparte al configurar la publicación. El cover y el thumb siguen además en su carpeta, disponibles para descargar.

## Resultado esperado
El video que se publica ya lleva su portada: cover 9:16 en el video vertical y thumb 16:9 en el horizontal. El cover 4:5 no aplica, porque es un recorte para la grilla y no un frame del video.

## Criterios de aceptación (borrador)

- [ ] Las versiones del video que gbo-video renderiza después de aceptar un cover lo llevan como primer frame (1 frame) (render de gbo-video; Frameback no genera medios).
- [ ] Además, el cover va incrustado como portada en los metadatos del MP4 (lo muestran Fotos, Finder y algunas apps).
- [ ] Aceptar o cambiar un cover o un thumb cuenta como un cambio pendiente del video, igual que un comentario: habilita «Process review» (también si la versión estaba aprobada como final, lo que ajusta el comportamiento de BL-100) y muestra una invitación a regenerar el video con la portada. **Nunca regenera solo**: el agente puede estar procesando comentarios o tú puedes estar agregando otros.
- [ ] Frameback indica en Publish y en el video qué cover lleva cada versión.

## Fuera de alcance
Que Frameback renderice (lo hace gbo-video).

## Decisiones (Guillermo, 2026-12-17)
1. Portada de **1 frame**, más la portada incrustada en los metadatos del MP4.
2. Aceptar un cover funciona como un comentario: habilita Process review e invita a regenerar, sin generar automáticamente. La versión nueva sigue el flujo normal de revisión y aprobación.
3. Dependencia: gbo-video renderiza la portada en el video (pedido externo, a coordinar con video-method).

## Registro

- 2026-12-17 — creado (pedido de Guillermo 2026-12-17: no tener que mandar el cover aparte al publicar).
- 2026-12-17 — aprobado por Guillermo con esas decisiones.
- 2026-12-17 — implementado (lado Frameback) en `feat/bl-104-105-assets-carpetas-portada`: PROTOCOL §6, §7, §10.5, §10.10; comentario general `request.kind: "cover"` en la review del video vigente (también «sin cover»); Process review reactivado en una versión aprobada; invitación en Publish y en la review; el probe ignora `attached_pic`; remap con `coverFrames`. Pendiente: render en gbo-video.
