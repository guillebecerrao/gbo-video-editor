---
id: BL-105
titulo: "El cover aceptado queda como primer frame del video, desde la versión en que se aceptó"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl104", worktree: "../gbo-video-editor-bl104", rama: "feat/bl-104-105-assets-carpetas-portada"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo 2026-12-17: no tener que mandar el cover aparte al publicar", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 3
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:28}
  - {estado: aprobado, fecha: 2026-12-17T23:34, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-17T23:34}
  - {estado: en-revision, fecha: 2026-12-18T00:19}
  - {estado: en-validacion, fecha: 2026-12-18T00:19, por: "orquestador: verificado aparte con revisión de seguridad y copia de los proyectos reales; integrado en main cf7bc6c (1538 tests, smoke 59)"}
  - {estado: en-revision, fecha: 2026-12-18T01:21}
  - {estado: en-validacion, fecha: 2026-12-18T01:21, por: "orquestador: retrabajo 2 verificado aparte, integrado en main 815abe4; servicio en rc20"}
  - {estado: en-revision, fecha: 2026-12-18T02:07}
  - {estado: en-validacion, fecha: 2026-12-18T02:07, por: "orquestador: verificado aparte, integrado en main (lote nocturno 2026-12-18, historia limpia de datos privados)"}
---

## Problema / intención
Guillermo (2026-12-17): una vez aceptado un cover, debería quedar como el **primer frame del video** (de la versión en que se aceptó y de las siguientes), para no tener que mandarlo aparte al configurar la publicación. El cover y el thumb siguen además en su carpeta, disponibles para descargar.

## Resultado esperado
El video que se publica ya lleva su portada: cover 9:16 en el video vertical y thumb 16:9 en el horizontal. El cover 4:5 no aplica, porque es un recorte para la grilla y no un frame del video.

## Criterios de aceptación (borrador)

- [ ] Las versiones del video que gbo-video renderiza después de aceptar un cover lo llevan como primer frame (1 frame) (render de gbo-video; Frameback no genera medios).
- [ ] Además, el cover va incrustado como portada en los metadatos del MP4 (lo muestran Fotos, Finder y algunas apps).
- [ ] Aceptar o cambiar un cover o un thumb cuenta como un cambio pendiente del video, igual que un comentario: habilita «Process review» (también si la versión estaba aprobada como final, lo que ajusta el comportamiento de BL-100) y muestra una invitación a regenerar el video con la portada. **Nunca regenera solo**: el agente puede estar procesando comentarios o tú puedes estar agregando otros.
- [ ] Frameback indica en Publish y en el video qué cover lleva cada versión.

## Fuera de alcance
Que Frameback renderice (lo hace gbo-video).

## Decisiones (Guillermo, 2026-12-17)
1. Portada de **1 frame**, más la portada incrustada en los metadatos del MP4.
2. Aceptar un cover funciona como un comentario: habilita Process review e invita a regenerar, sin generar automáticamente. La versión nueva sigue el flujo normal de revisión y aprobación.
3. Dependencia: gbo-video renderiza la portada en el video (pedido externo, a coordinar con video-method).

## Registro

- 2026-12-17 — creado (pedido de Guillermo 2026-12-17: no tener que mandar el cover aparte al publicar).
- 2026-12-17 — aprobado por Guillermo con esas decisiones.
- 2026-12-17 — implementado (lado Frameback) en `feat/bl-104-105-assets-carpetas-portada`: PROTOCOL §6, §7, §10.5, §10.10; comentario general `request.kind: "cover"` en la review del video vigente (también «sin cover»); Process review reactivado en una versión aprobada; invitación en Publish y en la review; el probe ignora `attached_pic`; remap con `coverFrames`. Pendiente: render en gbo-video.
- 2026-12-17 — contrato acordado con gbo-video (su BL-010): sidecars en tiempo del archivo, con `coverFrames` (1 por defecto, configurable); cover art opcional y activado por defecto (attached_pic; Frameback usa el primer stream de video que no sea attached_pic); `cover: <stem completo>` en el sidecar del video; el cambio de cover llega como comentario general con `request: {kind: cover, basedOn: <stem>|null}`, y existe la opción «sin cover». A avisarle a Guillermo: un frame se nota como destello, y las redes ignoran el cover art del MP4.
- 2026-12-17 — primera entrega (98bff99, 83b44eb). Ajustes del orquestador, en línea con lo que decidió Guillermo: (1) el cover que lleva cada video se elige por su relación de aspecto (9:16 → cover-9x16, 16:9 → thumb-16x9, 4:5 → cover-4x5), no por el nombre de la pieza; (2) un cambio de cover mientras la revisión se está procesando queda pendiente y entra solo como comentario en la ronda siguiente, en vez de rechazarse (409).
- 2026-12-17 — Guillermo confirma: el cover 4:5 va como primer frame en videos 4:5. Regla: la portada se elige por la relación de aspecto del video (9:16 → cover-9x16, 16:9 → thumb-16x9, 4:5 → cover-4x5). Pide además que la relación de aspecto sea explícita en los nombres, porque reel/feed son funcionales y no un formato (→ BL-109).
- 2026-12-17 — revisión de gbo-video del borrador (para el retrabajo, junto con la revisión de seguridad): (1) en §10.10, en kind cover, falta cover-4x5 en basedOn; (2) también falta en «Approve as final»; (3) aclarar que request.artifact sale de la relación de aspecto del video vigente y que, si el cambio en cola se descarta por cambio de ratio, el descarte se ve en la UI; (5) una línea en §7: con cortes que traen tiempo de fuente, el corrimiento por coverFrames ya está absorbido, para no aplicarlo dos veces.
- 2026-12-18 — retrabajo 1: revisión de seguridad: D1 se registra un cambio de cover aunque el video ya lleve ese cover (y se repite con la reaprobación no-op de BL-107); D2 .frameback como symlink da 500; D3 un pendiente corrupto o >64 KB se pierde sin aviso; D4 piece sin validar al inicio; más dos menciones que omiten el 4:5 (PROTOCOL:1318, schema.ts:406) y los puntos 1, 2, 3 y 5 de gbo-video
- 2026-12-18 — retrabajo 1 aplicado: merge de main (BL-107/108), D1 (sin cambio si el video ya lleva ese cover; sin hook en la reaprobación idempotente), D2 (.frameback symlink: 403 tipado), D3 (cola ilegible avisada en UI y log), D4 (pieza inválida 400 sin eco), cambios descartados por cambio de relación visibles en la UI; PROTOCOL §7, §10.10.
- 2026-12-18 — retrabajo 1 (cont.): layout plano previo a BL-090 como tercer layout aceptado (pieza inferida del nombre; assets y reviews en entregas/ y entregas/review/); gana el layout más nuevo con aviso; PROTOCOL §9.2. Prueba con fixture y Playwright.
- 2026-12-18 — retrabajo 2: uso real (Guillermo 2026-12-18): al elegir un cover (queda «chosen»), Process review se habilita, pero al usarlo la interfaz dice que no hay comentarios y que no sabe qué procesar. El comentario de cambio de cover no se cuenta como algo para procesar
- 2026-12-18 — Guillermo aclara: en desktop, la barra superior con Process review sigue visible al revisar las versiones de covers desde Publish, y ahí no hay comentarios. En la revisión del video, la banda «hay un cover elegido, genera una versión nueva» funciona bien. Arreglo: no mostrar Process review en la revisión de assets desde Publish (mantener Aprobar como final) y, opcionalmente, enlazar a la revisión del video.
- 2026-12-18 — Guillermo decide: en la vista de covers NO va un botón de enviar. Los comentarios se envían al escribirlos. Lo único que se necesitaba es que elegir un cover se considere al hacer Process review del video, para ponerlo como primer frame. Así quedó en 27e83c1 + 308c856.
- 2026-12-18 — retrabajo 2 aplicado: la vista de variantes de cover (desde Publish) ya no muestra la barra superior de la review de video (ni Process review, ni estado, ni versiones de video): solo «‹ Publish», ★ elegir y Approve as final. Process review en la review del video se habilita solo con algo que procesar (el cambio de cover cuenta) y la confirmación lo nombra («Cover change: use cover-9x16 b»); submit y `watch` lo incluyen (test). Capturas antes/después en `.shots/`.
- 2026-12-18 — retrabajo 3: uso real: tras procesar una versión que ya lleva el cover elegido, la banda «New cover chosen» sigue apareciendo. Causa: el traspaso de comentarios copia a la versión nueva el comentario de cambio de cover (humano abierto, agente applied), aunque esa versión ya lleve ese cover (cover del sidecar = basedOn)
- 2026-12-18 — Guillermo decide no sofisticar: el traspaso de comentarios sigue igual y él aprueba el comentario de cover traspasado. Solo cambia el texto de la banda para que diga que revise los comentarios.
- 2026-12-18 — retrabajo 3 (alcance reducido por Guillermo: sin cambios al arrastre ni auto-resolución): la banda de la review del video ahora dice «A cover change is in the comments. If this version already has it, mark that comment Verified.»; Publish sin cambios. Test del texto.
