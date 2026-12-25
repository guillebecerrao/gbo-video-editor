---
id: BL-177
titulo: "Un comentario arrastrado a la versión nueva abre otro momento del video"
tipo: fix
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
toca: ["frameback/src/core/remap.ts", "frameback/docs/PROTOCOL.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "sonnet", worktree: "../frameback-arrastre", rama: "fix/carried-comments"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, comentando una versión nueva (relatado por la sesión de edición; comprobado en los datos)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T17:32}
  - {estado: aprobado, fecha: 2026-12-25T17:32, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-25T17:32}
  - {estado: en-revision, fecha: 2026-12-25T17:37}
  - {estado: en-validacion, fecha: 2026-12-25T17:42}
---

## Problema / intención

Comprobado con las líneas de tiempo reales de dos versiones seguidas:

1. **Otra animación con el mismo id.** El productor numera sus ventanas de pantalla; insertó una antes y `-14` pasó a ser otra. `remapByTarget` confía en el id: llevó el comentario de 2814,1 s a 2579,7 s como `exact`, cuando lo comentado está en 2836,99 s y ahora se llama `-15`. Las etiquetas son idénticas. `byGraphicId` compara la etiqueta, pero con etiquetas iguales tiene el mismo hueco.
2. **Frase quitada.** `neighbour` descarta el corte que contenía lo quitado y salta al corte vecino entero. Con cortes largos cae decenas de segundos lejos de la unión: 50,33 s en vez de 49,09 s, y 49,09 s en vez de 63,44 s.
3. **Riesgo encontrado al revisar, sin caso real todavía.** Si un momento aparece dos veces (cuñas al inicio y su sitio en la conversación), `nearestBy` elige por número de corte, y puede mandar un comentario del cuerpo a la cuña.

## Diseño

- **Contenido antes que id.** Con un objeto del mismo id: si lo que se comentó sigue en la versión nueva y ese objeto no está ahí, pero otro del mismo tipo y etiqueta sí, se sigue a ese otro (`target`, `exact`, id nuevo). Si no hay otro igual ahí, se mantiene el id cuando la etiqueta es la misma (el productor movió la gráfica); con otra etiqueta y en otro sitio, se va por la hora de grabación con el objetivo marcado `missing`. Vale para animaciones del guion y para gráficas de la línea de tiempo.
- **Lo quitado cae en su unión.** Se busca hacia atrás desde el instante perdido lo último que sobrevive, empezando dentro del mismo corte; si no hay nada antes, lo primero que sobrevive después.
- **Momento repetido.** Entre varios candidatos gana el que conserva más del contenido que tenía alrededor (60 s a cada lado, en la versión vieja y en la nueva); el número de corte solo desempata.

## Criterios de aceptación

- [ ] Los tres casos reales (con datos sintéticos equivalentes en los tests) caen en 2836,99, 49,09 y 63,44 s.
- [ ] Un comentario del cuerpo no salta a la cuña, ni uno de la cuña al cuerpo.
- [ ] Una gráfica movida a propósito con el mismo id se sigue como hasta ahora.
- [ ] Los demás comentarios de esa versión caen donde caían.

## Fuera de alcance

Corregir los comentarios ya arrastrados en versiones abiertas.

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, comentando una versión nueva (relatado por la sesión de edición; comprobado en los datos)).
- 2026-12-25 — integrado en main local (b68c401). Comprobado con los datos reales: los tres casos caen donde deben; otro comentario de frase quitada también mejora y los demás no cambian. Quedan dos límites: si una frase se quita del cuerpo pero sigue en la cuña, el comentario va a la cuña; un comentario largo sobre un corte partido en varios conserva solo la primera parte.
