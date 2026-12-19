---
id: BL-137
titulo: "Editar los textos de publicación y guardarlos"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-curso
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: medio          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/assets.ts", "frameback/src/core/post.ts", "frameback/web/src/components/PostReview.tsx", "frameback/web/src/components/PublishPackage.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl137", rama: "bl-137-editar-textos"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "los textos finales llevan ediciones del dueño, sin una ronda con el agente por cada ajuste", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T18:29}
  - {estado: en-curso, fecha: 2026-12-19T18:29}
---

## Problema / intención

El agente sugiere los textos de cada red y el dueño hoy solo puede comentarlos. Quiere corregirlos directamente y
guardarlos, para llegar a publicar con textos más refinados.

## Resultado esperado

El dueño edita el texto de cada red en Publish, guarda, y lo guardado es el texto vigente para él, para el agente y para publicar.

## Criterios de aceptación

- [ ] El dueño edita cada bloque (Instagram, TikTok, título y descripción de YouTube, LinkedIn) como texto plano, con el contador y el límite de la red a la vista.
- [ ] Guardar crea la versión siguiente del archivo de textos. La del agente no se modifica y se puede volver a ver.
- [ ] Queda claro qué versión escribió el agente y cuál editó el dueño.
- [ ] Si llega una versión nueva mientras edita, no se pierde ni se pisa nada: se avisa y el dueño decide.
- [ ] Lo escrito sin guardar sobrevive a una recarga o a un corte, en ese dispositivo.
- [ ] Los comentarios abiertos siguen visibles tras editar; si su texto ya no existe, se dice.
- [ ] Editar un texto final crea una versión nueva y no cambia `final/` hasta aprobarla; se puede guardar y aprobar en un paso.
- [ ] El agente se entera de la edición y parte de ese texto en el siguiente pedido (contrato en PROTOCOL).
- [ ] Un revisor no puede editar (403). Dos guardados a la vez no pisan un archivo.
- [ ] Funciona en el teléfono, con el teclado abierto.

## Fuera de alcance

Formato enriquecido, edición entre varias personas a la vez. El ajuste de último minuto al publicar va en BL-134.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (pedido de Guillermo, 2026-12-19).
