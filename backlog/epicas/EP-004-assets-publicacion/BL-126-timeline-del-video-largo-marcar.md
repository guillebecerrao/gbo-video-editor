---
id: BL-126
titulo: "Timeline del video largo: marcar los tramos ya usados en reels, con acceso a cada reel"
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
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl126", rama: "feat/bl126-reel-usage"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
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
- 2026-12-19 — construido en feat/bl126-reel-usage: la idea técnica se confirmó (mismo `source.name` y mismo reloj; gbo-video no tiene que agregar datos). Ruta `reel-usage` solo para dueño y local (403 con enlace de revisor), carril «Reels» en escritorio y teléfono, ida al reel y vuelta al mismo momento. «Largo» = material reusado por piezas que duran como mucho la mitad y que no sale mayormente de otra pieza más larga (PROTOCOL §9.14). Queda fuera el criterio de rangos comentados para reels que aún no existen: hoy esos comentarios son `other` con texto libre; haría falta una marca estructurada en el comentario (p. ej. `request` de tipo `reel`).
- 2026-12-19 — retrabajo por revisión (teléfono): con el aviso «Sent to agent» y el timeline abierto, la imagen quedaba en 0 px y el mini-mapa tapaba Play. Ahora la imagen tiene un alto mínimo (21 % de la pantalla, entre 120 y 180 px; 100 px con comentarios a media altura o el teléfono de lado); ceden primero los carriles, que se desplazan dentro de su área, y luego los avisos y el panel. La regla no depende de qué aviso o carril sea, así que también cubre BL-120 (reel vertical con carriles). `scripts/browser-reel-usage.mjs` lo prueba en iPhone 13 e iPhone SE; fallaba antes del arreglo.

## Contexto
Al editar un video largo (YouTube), Guillermo saca reels a mano, comentando rangos de tiempo, o los detecta el agente en la primera ejecución. Necesita ver en el timeline del largo qué partes ya se usan en reels y cuáles no. Un mismo tramo puede estar en más de un reel (teaser, extracto, idea).

## Idea técnica (por confirmar)
Los cuts de los reels y los del video largo traen `source {name,start,end}` en el mismo reloj de grabación. Frameback puede calcular solo qué tramos del largo usa cada reel, sin pedir datos nuevos a gbo-video.

## Criterios de aceptación (borrador)
- [ ] Un carril «Reels» en el timeline del largo marca cada tramo usado, con el nombre del reel. Los usos que se superponen se distinguen.
- [ ] Al pasar el cursor, o al tocar en el teléfono, se ve el reel, su versión y su estado (en revisión o final).
- [ ] Un clic lleva a la revisión de ese reel, con forma fácil de volver al mismo punto del largo.
- [ ] Los rangos comentados para sacar un reel que todavía no existe se distinguen de los ya hechos.
- [ ] Usa la versión vigente de cada reel y se actualiza cuando sale una nueva.
- [ ] Sin reels o sin tiempos de origen, el timeline queda como hoy.
- 2026-12-19 — retrabajo 1: La verificación lo bloqueó por el teléfono: con un video largo real, el timeline abierto y el aviso de enviado al agente, el video queda en 0 px y Play no se puede tocar. En main ya era malo (34 px). Se corrige garantizando un alto mínimo para el video, lo que también cubre BL-120.
