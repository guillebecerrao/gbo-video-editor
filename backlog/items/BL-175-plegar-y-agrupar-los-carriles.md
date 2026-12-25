---
id: BL-175
titulo: "Plegar y agrupar los carriles de la línea de tiempo para simplificar la vista"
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
toca: ["frameback/web/src/components/Timeline.tsx", "frameback/web/src/components/MobileTimeline.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "sonnet", worktree: "../frameback-carriles", rama: "feat/audio-lanes"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, vía la sesión video-method (cita textual relatada por un par)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T17:16}
  - {estado: aprobado, fecha: 2026-12-25T17:19, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-25T17:45}
  - {estado: en-revision, fecha: 2026-12-25T17:54}
  - {estado: en-validacion, fecha: 2026-12-25T17:54}
---

## Problema / intención

«ya hay bastantes pistas, por lo que amerita un upgrade incremental en el diseño de la interfaz de modo que estas se puedan colapsar y simplificar la vista y flujo de trabajo» (cita relatada por video-method).

Hoy la línea de tiempo apila comentarios, cambios, reels, personas, animaciones, audio y las pistas del productor, todas siempre abiertas. BL-174 suma voz y música.

## Resultado esperado

Ver solo los carriles de lo que se está revisando, sin perder de vista que los demás existen. Incremental, no un rediseño.

## Propuesta (sin aprobar)

- Cada carril se pliega desde su nombre a una franja fina que conserva sus marcas.
- Grupos que se pliegan juntos: Revisión (comentarios, cambios, reels), Imagen (personas, animaciones, gráficas), Texto (palabras, subtítulos), Audio (voz, música).
- Lo plegado se recuerda en ese dispositivo.
- Si algo plegado recibe el foco (un comentario, «Next change»), se ve en la franja sin desplegarse solo.

## Criterios de aceptación

- [ ] Plegar y desplegar un carril y un grupo, con ratón, teclado y toque.
- [ ] Al recargar, sigue como se dejó.
- [ ] Un carril plegado muestra dónde hay algo.
- [ ] Los carriles siguen alineados con el cabezal y el zoom.

## Fuera de alcance

Reordenar carriles; rediseñar la línea de tiempo.

## Preguntas abiertas

- Qué grupos y qué viene plegado de entrada: verlo con Guillermo en un boceto.

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, vía la sesión video-method (cita textual relatada por un par)).
- 2026-12-25 — Guillermo aprueba en esta sesión: «A penas terminemos eso, pasa a lo del colapsar». Se le muestra funcionando y se ajustan los grupos con él.
- 2026-12-25 — carriles y grupos plegables construidos en feat/audio-lanes (bf6601d) y vistos en capturas. Ajuste pedido: un grupo plegado queda en una sola fila, no en una franja por carril.
