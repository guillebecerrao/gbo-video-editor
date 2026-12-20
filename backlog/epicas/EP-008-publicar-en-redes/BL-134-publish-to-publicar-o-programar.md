---
id: BL-134
titulo: "Publish to: publicar o programar una final desde Publish"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-132]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl134", rama: "bl-134-publish-to"}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 3
prs: []
release: null
resultado: {senal: "Guillermo publica una final sin salir de Frameback", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T20:16}
  - {estado: en-revision, fecha: 2026-12-19T20:37}
  - {estado: en-revision, fecha: 2026-12-19T20:59, por: "orquestador: corregido en 072392c (2146 tests, 0 fallos), segunda verificación en curso"}
  - {estado: en-revision, fecha: 2026-12-19T21:20, por: "orquestador: respuesta perdida corregida en 903f006 (2152 tests, 0 fallos), tercera verificación acotada a ese caso"}
  - {estado: en-revision, fecha: 2026-12-19T21:36, por: "orquestador: regresión corregida en d5281a0 (2153 tests, 0 fallos), verificación de cierre"}
  - {estado: en-validacion, fecha: 2026-12-19T21:41, por: "orquestador: verificado aparte (4 vueltas) e integrado; 2153 tests, 0 fallos. Falta cuenta real (BL-131) e iPhone físico"}
---

## Problema / intención

La pantalla, en escritorio y teléfono. Diseño: EP-008 (EPICA.md).

## Resultado esperado

## Criterios de aceptación

- [ ] «Publish to…» aparece solo al dueño, en una final y con una conexión configurada.
- [ ] Se eligen cuentas, texto por red, opciones, y ahora o fecha con zona horaria visible.
- [ ] Se publica con un solo OK sobre el resumen, sin Touch ID ni contraseña.
- [ ] El resumen muestra video, conexión, cuentas y hora, y avisa que el video queda en una URL pública y que puede no poder borrarse.
- [ ] Estado por red con enlace o motivo, y reintento solo de la red que falló.
- [ ] La pieza muestra qué versión está publicada y dónde, también tras reabrir la final.
- [ ] El texto de cada red se puede ajustar ahí mismo antes de confirmar. Se registra exactamente lo enviado y se ofrece guardarlo también en los textos de la pieza (BL-137).
- [ ] Si la fecha programada ya pasó al reintentar, se pide ahora o una fecha nueva.
- [ ] «Ya lo revisé, no salió» cuando no se pudo confirmar el resultado; volver a publicar el mismo archivo pide una confirmación extra.
- [ ] Reabrir una final con algo programado avisa y ofrece cancelarlo.
- [ ] Funciona en el ancho de un teléfono.

## Fuera de alcance

Métricas, cola de horarios, varias piezas a la vez.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (EP-008, aprobado por Guillermo, 2026-12-19).
- 2026-12-19 — construido (4a080c3) con el adaptador falso: 2139 tests pasados, 0 fallos. Capturas miradas. En verificación independiente.
- 2026-12-19 — orquestador: si el texto aún no está aprobado como final, el resumen también debe avisarlo, no solo el primer paso. Se agrega tras la verificación.
- 2026-12-19 — retrabajo 1: verificación independiente: bloqueado. Un doble clic en «Stay» podía publicar, y el resumen podía mostrar el video o el cover anterior y enviar el nuevo. Más 5 arreglos menores
- 2026-12-19 — retrabajo 2: segunda verificación: lo anterior quedó corregido. Un caso nuevo bloquea: si se pierde la respuesta de un envío y luego cambia el final, la pantalla dice que no se envió nada y permite publicar otra vez
- 2026-12-19 — retrabajo 3: tercera verificación: la respuesta perdida quedó bien, pero el arreglo hacía que volver a programar o publicar lo mismo en la misma página no enviara nada y pareciera enviado
