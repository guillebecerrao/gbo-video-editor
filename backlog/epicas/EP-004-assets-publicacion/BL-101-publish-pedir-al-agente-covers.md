---
id: BL-101
titulo: "Publish: pedir al agente covers, thumbs y texto en cualquier momento, con variantes y rehacer según comentarios"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/CoverReview.tsx", "frameback/web/src/components/CoverReviewList.tsx", "frameback/web/src/components/PublishPackage.tsx", "frameback/web/src/components/RequestSheet.tsx", "frameback/src/server/requests.ts", "frameback/docs/PROTOCOL.md"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "uso real de Guillermo 2026-12-17 (saludos demo)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo pide covers, variantes o un rehacer desde Publish sin salir de Frameback ni escribirle al agente aparte", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T22:57}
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

## Preguntas abiertas
1. ¿Por dónde viaja el pedido? (a) archivo de pedido del proyecto (`contexto/pedidos/`, ya existe, kinds nuevos); (b) comentario-pedido en la revisión del video, que la sesión viva ya escucha. Recomendación: (b) si hay sesión escuchando, (a) si no (y luego el despachador de EP-007).
2. Base de los covers antes del final: ¿se generan desde la última versión del video aunque no esté aprobada? Recomendación: sí, avisando de qué versión salen.
3. Dependencia externa: que gbo-video sepa generar covers/thumbs/post a pedido (BL-064, `externo`).

## Registro

- 2026-12-17 — creado (uso real de Guillermo 2026-12-17 (saludos demo)).
- 2026-12-17 — worker (rama feat/bl-101-pedir-assets): control «Ask the agent» por artefacto en Publish (generar · variantes 1–6 · rehacer), pedido siempre como archivo en contexto/pedidos/ con requestId y baseVideo congelado por el servidor, comentario-pedido como aviso en vivo si hay agente escuchando; contrato aditivo en PROTOCOL §10.9 y §11.1. Verificado: typecheck, tests, build, smoke, Playwright escritorio y iPhone.
- 2026-12-17 — retrabajo tras revisión de seguridad y de gbo-video: requestId/baseVideo solo como aviso de un archivo de pedido existente (reviewer nunca), reviewId y basedOn validados contra la pieza, slugs de post cerrados (+linkedin), §11.3 reanudar `picked`. Verificado: typecheck, tests, build, smoke y attack.mts.
