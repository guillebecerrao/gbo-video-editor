---
id: BL-137
titulo: "Editar los textos de publicación y guardarlos"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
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
retrabajos: 1
prs: []
release: null
resultado: {senal: "los textos finales llevan ediciones del dueño, sin una ronda con el agente por cada ajuste", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T18:29}
  - {estado: en-curso, fecha: 2026-12-19T18:29}
  - {estado: en-revision, fecha: 2026-12-19T18:49}
  - {estado: en-validacion, fecha: 2026-12-19T19:05, por: "orquestador: verificado e integrado (1941 tests, 0 fallos; smoke 59); falta actualizar el servicio"}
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
- 2026-12-19 — construido (cd33a5d). En verificación independiente. Al integrar, su sección §10.11 del PROTOCOL pasa a §10.12, porque la 10.11 ya es de publicar en redes.
- 2026-12-19 — orquestador: si el agente trabaja una ronda de ese texto, guardar la termina y el editor lo avisa antes (manda la edición del dueño). Se informa a Guillermo por si prefiere bloquearlo.
- 2026-12-19 — retrabajo 1: verificación: integrar con dos arreglos. Dos guardados simultáneos pueden salir ambos bien y la vigente omite uno; y una escritura cortada en un disco sin enlaces duros deja una versión truncada
- 2026-12-19 — aceptado sin arreglar (baja): si el proceso muere justo tras guardar, el agente puede no recibir el evento de que la versión anterior terminó; el texto queda completo.
