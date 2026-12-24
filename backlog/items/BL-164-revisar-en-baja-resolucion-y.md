---
id: BL-164
titulo: "Revisar en baja resolución y aprobar en alta"
tipo: historia
via: evidencia
acepta: "Aprobar una versión marcada como borrador pide al agente el render en alta con el mismo montaje; a final/ solo llega el archivo en alta, comprobado contra lo aprobado; nada en baja termina como final"
padre: null
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-b1224", rama: "batch-1224"}
lote: null
trazabilidad: {objetivo: null, origen: "Pedido de video-method (BL-023 de gbo-video), 2026-12-24; falta confirmarlo con Guillermo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 3
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T01:47}
  - {estado: aprobado, fecha: 2026-12-24T02:01, por: "Guillermo, 2026-12-24: «apruebo silenciar micrófonos y revisar en baja»"}
  - {estado: en-curso, fecha: 2026-12-24T02:02}
  - {estado: en-revision, fecha: 2026-12-24T09:52, por: "orquestador: verificado; cuatro rondas de ataques"}
  - {estado: en-validacion, fecha: 2026-12-24T09:52, por: "orquestador: integrado en 2077505 (2611 tests, smoke; opción B de Guillermo)"}
---

## Problema / intención

Renderizar en alta cada vuelta de revisión cuesta tiempo. La skill de edición quiere entregar las vueltas en baja (borrador)
y renderizar en alta una sola vez, cuando el dueño aprueba. El riesgo: que un archivo en baja termine en `final/` o publicado.

## Resultado esperado

El dueño revisa el borrador como cualquier versión y lo aprueba una vez. Frameback no copia el borrador: le pide al agente
el render en alta. Cuando llega, Frameback comprueba que es el mismo montaje y en más resolución, y solo entonces lo copia a
`final/`. Publicar sigue igual (solo lo que está en `final/`, comprobado por su SHA-256), y además se niega si ese final viene
de un borrador.

## Spec (diseño)

1. **Cómo se declara un borrador.** El sidecar de la versión (`<stem>.timeline.json`) lleva `"quality": "draft"`. Un borrador
   necesita su sidecar y su revisión. Frameback congela `quality` y `renderOf` con el timeline de la revisión (no son claves
   de presentación: si cambian, se ofrece "Load it").
2. **El montaje.** Su huella es el SHA-256 de `duration`, `cover`, `coverFrames`, `tracks` y `muted` del sidecar resuelto
   (orden de claves estable). No entran `quality`, `renderOf`, `video`, `multicam` ni `speakers`.
3. **Aprobar un borrador** (`POST /api/project/final`, mismo permiso `final.approve`, mismas comprobaciones de comentarios
   abiertos, `seen` y `choice`): no escribe en `final/` ni en el manifiesto. Exige que el sidecar siga siendo el que se
   revisó (su sha1 = `review.timeline.sourceHash`; si no, 409 `sidecar_changed`). Guarda en la revisión
   `finalRequested: {at, file, montage, principal}`, evento `review.final_requested` y línea `final_requested` en el log del
   proyecto. Responde `{requested: true, piece, artifact, from, montage}`. El dryRun avisa `draft: true`. Aprobar de nuevo
   reemplaza el pedido. El agente lo ve en eventos, `watch`, export y MCP.
4. **Cómo llega el render en alta.** El agente renderiza una versión nueva (`_vNN` mayor que el borrador, misma pieza)
   con su sidecar sin `quality: "draft"` y con `"renderOf": "<archivo del borrador>"`. Lo entrega con
   `frameback final deliver <archivo>` (CLI) o `frameback_deliver_final` (MCP). Frameback comprueba, y si algo falla no
   escribe nada y el pedido sigue abierto:
   - la pieza tiene un pedido abierto para ese borrador (por nombre: el borrador puede haberse movido a `anteriores/`) y la
     versión nueva no es borrador;
   - la huella del montaje es la del pedido (409 `montage_differs`);
   - con ffprobe: misma duración que el borrador medido al aprobarlo (±0,1 s) y más píxeles (409 `not_higher`); sin ffprobe
     no se entrega (409 `cannot_check`).
   **Decisión del dueño (B): nunca se vuelve final sola.** Si pasa, bajo el lock y solo si el pedido sigue siendo el abierto
   de la pieza, queda `ready` y el render se abre como una revisión normal de su versión, encadenada como siguiente del
   borrador. La pieza lo muestra como "listo para aprobar" en Review.
   Su revisión lleva los comentarios del borrador en el estado que tenían (nada se reabre) y la revisión del borrador queda
   `delivered` con el render como siguiente versión.
5. **Aprobar el render.** Solo después de abrir su revisión: el servidor registra "abierta" cuando el dueño carga la
   revisión de ese archivo (nunca una marca del cliente; la vista previa de Files no cuenta), con el token `seen` de lo que
   contiene; aprobar exige ese mismo token (antes de copiar y otra vez bajo el lock), si no 409 `not_opened` con un botón
   para abrirla. Luego se copia como "Approve as final". Protege de aprobar por error, no del agente local: un proceso con
   acceso local de dueño puede hacer lo que el dueño.
6. **Qué llega a final/ y a publicar.** Solo el render en alta y su `.srt`. Un archivo cuyo sidecar (vivo o congelado en su
   revisión) dice borrador nunca se copia a `final/`, se apruebe como se apruebe (también vuelto a comprobar bajo el lock).
   Publicar se niega (409 `draft_final`) si el `from` del final es un borrador.

## Criterios de aceptación

- [x] Aprobar un borrador no escribe en `final/` ni en el manifiesto; registra el pedido con la huella del montaje.
- [x] `final deliver` acepta el render en alta solo si el montaje es el mismo, dura lo mismo y tiene más resolución; lo abre
  como revisión y el dueño lo aprueba después de verlo.
- [x] Un borrador nunca termina en `final/` ni se publica, aunque se cambie su sidecar después de revisarlo.
- [x] Revisión adversarial de integridad antes de darlo por terminado (ver Registro).

## Fuera de alcance

- Cancelar un pedido desde la UI (aprobar otra versión lo reemplaza).
- Detectar un archivo en baja que no se declaró borrador: Frameback confía en la declaración; la resolución se compara
  solo al entregar.

## Preguntas abiertas

- Resuelta por el dueño (2026-12-24, opción B): el render en alta no se vuelve final solo; el dueño lo ve en su revisión y
  lo aprueba.

## Registro

- 2026-12-24 — implementado en batch-1224. Revisión adversarial (propia): reviewer sin `final.approve`; borrador cambiado
  tras revisar (`sidecar_changed`); `quality` quitada del sidecar (la revisión congelada manda); render cambiado entre la
  medición y la copia (token `seen`); `renderOf` con rutas (`..`, `/`, `\`); versión anterior (`not_newer`); entrega doble
  (idempotente); final forjado desde un borrador (publicar lo niega). Límites: confía en la declaración `quality`; una
  revisión congelada antes de BL-164 sin el sidecar vivo no sabe que era borrador; quien escribe en disco puede forjar la
  marca del pedido (igual que hoy puede escribir `final/`).

- 2026-12-24 — creado (Pedido de video-method (BL-023 de gbo-video), 2026-12-24; falta confirmarlo con Guillermo).

## Propuesta del lado de la skill

- El archivo de edición marca `quality: "draft"`. Al aprobar un borrador, Frameback emite `review.final_requested`; el agente renderiza en alta con el mismo EDL y Frameback lo copia a `final/` al llegar, comprobando que el timeline es el mismo.
- Toca la aprobación de finales y lo que se publica: requiere revisión con ataques.
- 2026-12-24 — retrabajo 1: Revisión con ataques 2026-12-24: BLOQUEAR. B1: quitar la marca de borrador y «Load it» deja aprobar el borrador como final y publicarlo. B2: un pedido viejo pisa una aprobación posterior. Medios: pedido huérfano si el borrador pasa a anteriores; el dueño no ve el render pendiente; «Draft» con mayúscula no cuenta; avisar si una versión tiene menos píxeles que otra anterior o el final previo.
- 2026-12-24 — retrabajo 2: Re-ataque 2026-12-24: B1 y B2 cerrados; BLOQUEAR por carrera: una entrega en curso pone como final un render que el dueño ya reemplazó (el pedido se lee fuera del lock). Avisar ante quality desconocido. Hallazgo para la decisión del dueño: en modo automático el render pasa a final sin que nadie lo vea, y un borrador reescalado pasa las comprobaciones; en modo espera, aprobar no exige haber visto el render.
- 2026-12-24 — b07e6a9 aprobado tras tercer ataque (carreras cerradas). Pendiente para integrar: decisión de Guillermo entre pasar sola a final (A) o abrir y aprobar el render (B, recomendado, exige haberlo abierto).
- 2026-12-24 — retrabajo 3: Ataque a la opción B 2026-12-24: INTEGRAR con salvedad. «Abierto» lo declara el cliente (un POST local aprueba sin abrir) y la vista previa de Files cuenta como abierto: pasar a registro en el servidor al cargar la revisión del render. El render hereda como abiertos los comentarios del borrador: conservar su estado.
