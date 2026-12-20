---
id: BL-143
titulo: "Publicar: colaboradores y etiquetas de personas"
tipo: historia
via: evidencia
acepta: "Al publicar se pueden indicar colaboradores y personas etiquetadas en las redes que lo admiten; el resumen los muestra y se envían tal cual"
padre: EP-008
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl143", rama: "bl-143-collaborators"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20, al programar la primera pieza real: el proveedor lo ofrece y Frameback no lo preguntó", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T00:12}
  - {estado: aprobado, fecha: 2026-12-20T00:15, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T00:15}
  - {estado: en-revision, fecha: 2026-12-20T00:43, por: "orquestador: construido en 6f5206d (2184 tests, 0 fallos), verificación aparte en curso"}
  - {estado: en-validacion, fecha: 2026-12-20T00:53, por: "orquestador: verificado aparte e integrado (2184 tests, 0 fallos); falta probarlo con una cuenta real"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20, al programar la primera pieza real: el proveedor lo ofrece y Frameback no lo preguntó).
- 2026-12-20 — documentación de Zernio: solo Instagram. `collaborators`: hasta 3 usuarios con cuenta pública Business o Creator; deben aceptar la invitación; un usuario inválido se quita sin fallar el post y queda en `droppedCollaborators` (hay que mostrarlo). `userTags`: en Reels no necesita coordenadas; el máximo y qué pasa con un usuario inválido no están documentados. TikTok y YouTube no tienen campo para esto. También existen primer comentario, lugar, y en YouTube etiquetas y lista de reproducción. Un post programado se puede cambiar con `PATCH /v2/posts/{id}`.
