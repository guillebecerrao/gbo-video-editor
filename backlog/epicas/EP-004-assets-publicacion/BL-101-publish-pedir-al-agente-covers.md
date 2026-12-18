---
id: BL-101
titulo: "Publish: pedir al agente covers, thumbs y texto en cualquier momento, con variantes y rehacer según comentarios"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/CoverReview.tsx", "frameback/web/src/components/CoverReviewList.tsx", "frameback/web/src/components/PublishPackage.tsx", "frameback/web/src/components/RequestSheet.tsx", "frameback/src/server/requests.ts", "frameback/docs/PROTOCOL.md", "frameback/src/core/schema.ts", "frameback/src/core/assets.ts"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl101", worktree: "../gbo-video-editor-bl101", rama: "feat/bl-101-pedir-assets"}
lote: null
trazabilidad: {objetivo: null, origen: "uso real de Guillermo 2026-12-17 (saludos demo)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "Guillermo pide covers, variantes o un rehacer desde Publish sin salir de Frameback ni escribirle al agente aparte", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T22:57}
  - {estado: aprobado, fecha: 2026-12-17T23:02, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-17T23:02}
  - {estado: en-revision, fecha: 2026-12-17T23:25}
  - {estado: en-validacion, fecha: 2026-12-17T23:25, por: "orquestador: dos revisiones de seguridad con ataques; integrado en main 69283e8 (1454 tests, smoke 59)"}
  - {estado: en-revision, fecha: 2026-12-18T00:12}
  - {estado: en-validacion, fecha: 2026-12-18T00:12, por: "orquestador: retrabajo 2 (baseVideo con versión del final) verificado aparte e integrado en main 8fd7548 (1472 tests, smoke 59)"}
---

## Problema / intención
Uso real 2026-12-17: en la pestaña Publish no hay cómo pedir que se generen cover, thumb o texto del post. Hoy solo aparece «The agent has not produced covers for this piece yet» (CoverReview.tsx:298, CoverReviewList.tsx:67), sin acción, y «Ask for variants» existe solo cuando ya hay covers. Guillermo quiere un control **siempre disponible**, no solo tras aprobar la versión final, para: (1) pedir que se generen; (2) pedir variantes para elegir; (3) rehacer según comentarios, desde cero o sobre la versión anterior.

## Resultado esperado
En Publish, por pieza y por artefacto (cover 9:16, cover 4:5, thumb 16:9, texto del post), un botón «Ask the agent» que deja un pedido: generar, N variantes o rehacer (desde cero / sobre la versión X), con texto libre. El pedido muestra su estado (pendiente, tomado, hecho).

## Criterios de aceptación (borrador, se cierran al refinar)

- [ ] Control visible en todo momento en Publish, también sin artefactos y antes de aprobar el video final.
- [ ] Tres tipos de pedido: generar · variantes (1–6) · rehacer (desde cero | sobre versión/variante elegida), con texto y anclado a los comentarios de la ronda si los hay.
- [ ] El pedido llega a la sesión del agente aunque esté escuchando solo la revisión del video, y su estado se ve en Publish.
- [ ] Sin ejecutar procesos (opción A); el texto es dato no confiable (PROTOCOL §11).

## Fuera de alcance
Que Frameback genere imágenes o texto (SPEC EP-004: lo produce el agente).

## Decisiones (Guillermo, 2026-12-17: aprobó las tres recomendaciones)
1. ¿Por dónde viaja el pedido? (a) archivo de pedido del proyecto (`contexto/pedidos/`, ya existe, kinds nuevos); (b) comentario-pedido en la revisión del video, que la sesión viva ya escucha. **Decidido (ajustado 2026-12-17, propuesta de gbo-video aprobada por Guillermo):** el archivo en `contexto/pedidos/` se escribe SIEMPRE y es la fuente de verdad, con un `requestId` estable. Si hay una sesión escuchando, además le llega un comentario con `request` y el mismo id, como aviso en vivo. El estado vive en `.status.json`.
2. Base de los covers antes del final: ¿se generan desde la última versión del video aunque no esté aprobada? **Decidido:** sí, desde la última versión, mostrando de cuál salen.
3. Dependencia externa: que gbo-video sepa generar covers/thumbs/post a pedido (BL-064, `externo`). **Decidido:** preguntar a la sesión video-method en qué estado está.

## Registro

- 2026-12-17 — creado (uso real de Guillermo 2026-12-17 (saludos demo)).
- 2026-12-17 — aprobado por Guillermo con las tres recomendaciones.
- 2026-12-17 — Guillermo aprueba: el pedido siempre como archivo, con aviso en vivo si hay una sesión escuchando.
- 2026-12-17 — revisión de gbo-video (no bloquea): (1) slugs del post: quitar `youtube`; lista cerrada instagram, tiktok, youtube-title, youtube-description, linkedin; un `## youtube` se sigue mostrando como encabezado desconocido; (2) las variantes de post sin letra alcanzan por ahora (gbo-video entrega las versiones con letra más un primario); (a) §11.3: listar también los `picked` sin done/declined, que se pueden retomar; (b) aclarar `asset` = objeto §10.9 y `artifact` = tipo; (c) `generate` sin baseVideo: el agente trabaja desde el guion, raw/ y contexto/, o responde declined; (d) el agente puede responder el comentario-aviso con reply, pero eso no es la fuente de verdad; (e) `redo` con from=version exige basedOn también en el endpoint de pedidos por archivo. Se aplican como retrabajo junto con la revisión de seguridad.
- 2026-12-17 — retrabajo 1: revisión de seguridad: (1) un revisor puede falsificar requestId/baseVideo en comentarios (app.ts:101-104); (2) reviewId no se valida contra el proyecto; (3) basedOn con stem completo no se valida contra variantes reales (assets.ts:93); más los comentarios a–e y los slugs de gbo-video
- 2026-12-17 — worker (rama feat/bl-101-pedir-assets): control «Ask the agent» por artefacto en Publish (generar · variantes 1–6 · rehacer), pedido siempre como archivo en contexto/pedidos/ con requestId y baseVideo congelado por el servidor, comentario-pedido como aviso en vivo si hay agente escuchando; contrato aditivo en PROTOCOL §10.9 y §11.1. Verificado: typecheck, tests, build, smoke, Playwright escritorio y iPhone.
- 2026-12-17 — retrabajo tras revisión de seguridad y de gbo-video: requestId/baseVideo solo como aviso de un archivo de pedido existente (reviewer nunca), reviewId y basedOn validados contra la pieza, slugs de post cerrados (+linkedin), §11.3 reanudar `picked`. Verificado: typecheck, tests, build, smoke y attack.mts.
- 2026-12-18 — retrabajo 2: uso real: un pedido generate sobre un video ya final escribe baseVideo sin versión (demo_greetings_reel) en vez de …_reel_v03 (finals.reel.video.from); se quita _final pero no se resuelve la versión
- 2026-12-18 — retrabajo 2: baseVideo sin versión cuando el video es final (caso real saludos demo, layout plano): ahora sale de finals.<pieza>.video.from, con respaldo a la mayor _vNN de la pieza; nunca un stem sin versión.
