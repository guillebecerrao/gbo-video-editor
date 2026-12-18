---
id: BL-105
titulo: "El cover aceptado queda como primer frame del video, desde la versión en que se aceptó"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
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
---

## Problema / intención
Guillermo (2026-12-17): una vez aceptado un cover, debería quedar como el **primer frame del video** (de la versión en que se aceptó y de las siguientes), para no tener que mandarlo aparte al configurar la publicación. El cover y el thumb siguen además en su carpeta, disponibles para descargar.

## Resultado esperado
El video que se publica ya lleva su portada: cover 9:16 en el video vertical y thumb 16:9 en el horizontal. El cover 4:5 no aplica, porque es un recorte para la grilla y no un frame del video.

## Criterios de aceptación (borrador)

- [ ] Al elegir o aprobar un cover, las versiones siguientes del video lo llevan como primer frame (render de gbo-video; Frameback no genera medios).
- [ ] Además, el cover va incrustado como portada en los metadatos del MP4 (lo muestran Fotos, Finder y algunas apps).
- [ ] Si el cover se acepta después de aprobar el video final, se produce una versión nueva del video con el cover, que llega a `final/`.
- [ ] Frameback indica en Publish y en el video qué cover lleva cada versión.

## Fuera de alcance
Que Frameback renderice (lo hace gbo-video).

## Preguntas abiertas
1. ¿Cuánto dura el frame de portada? (a) 1 frame (~0,03 s): casi invisible, suficiente para que la plataforma lo ofrezca como portada; (b) ~0,5 s visible. Recomendación: (a), más los metadatos.
2. Si el cover se acepta con el video ya aprobado como final: ¿la versión nueva (mismo video + portada) se da por final sola, o pasa por tu aprobación? Recomendación: final sola, porque el único cambio es el primer frame, y te avisa.
3. Dependencia: gbo-video renderiza la portada en el video (pedido externo).

## Registro

- 2026-12-17 — creado (pedido de Guillermo 2026-12-17: no tener que mandar el cover aparte al publicar).
