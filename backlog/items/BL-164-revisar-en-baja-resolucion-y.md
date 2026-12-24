---
id: BL-164
titulo: "Revisar en baja resolución y aprobar en alta"
tipo: historia
via: evidencia
acepta: "Aprobar una versión marcada como borrador pide al agente el render en alta con el mismo montaje; a final/ solo llega el archivo en alta, comprobado contra lo aprobado; nada en baja termina como final"
padre: null
estado: en-curso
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
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Pedido de video-method (BL-023 de gbo-video), 2026-12-24; falta confirmarlo con Guillermo).

## Propuesta del lado de la skill

- El archivo de edición marca `quality: "draft"`. Al aprobar un borrador, Frameback emite `review.final_requested`; el agente renderiza en alta con el mismo EDL y Frameback lo copia a `final/` al llegar, comprobando que el timeline es el mismo.
- Toca la aprobación de finales y lo que se publica: requiere revisión con ataques.
- 2026-12-24 — retrabajo 1: Revisión con ataques 2026-12-24: BLOQUEAR. B1: quitar la marca de borrador y «Load it» deja aprobar el borrador como final y publicarlo. B2: un pedido viejo pisa una aprobación posterior. Medios: pedido huérfano si el borrador pasa a anteriores; el dueño no ve el render pendiente; «Draft» con mayúscula no cuenta; avisar si una versión tiene menos píxeles que otra anterior o el final previo.
- 2026-12-24 — retrabajo 2: Re-ataque 2026-12-24: B1 y B2 cerrados; BLOQUEAR por carrera: una entrega en curso pone como final un render que el dueño ya reemplazó (el pedido se lee fuera del lock). Avisar ante quality desconocido. Hallazgo para la decisión del dueño: en modo automático el render pasa a final sin que nadie lo vea, y un borrador reescalado pasa las comprobaciones; en modo espera, aprobar no exige haber visto el render.
- 2026-12-24 — b07e6a9 aprobado tras tercer ataque (carreras cerradas). Pendiente para integrar: decisión de Guillermo entre pasar sola a final (A) o abrir y aprobar el render (B, recomendado, exige haberlo abierto).
- 2026-12-24 — retrabajo 3: Ataque a la opción B 2026-12-24: INTEGRAR con salvedad. «Abierto» lo declara el cliente (un POST local aprueba sin abrir) y la vista previa de Files cuenta como abierto: pasar a registro en el servidor al cargar la revisión del render. El render hereda como abiertos los comentarios del borrador: conservar su estado.
