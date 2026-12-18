---
id: BL-112
titulo: "El estado y la nota de los pedidos al agente no se encuentran en la interfaz"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl112", worktree: "../gbo-video-editor-bl112", rama: "feat/bl-112-pedidos-visibles"}
lote: null
trazabilidad: {objetivo: null, origen: "prueba real de Guillermo 2026-12-18, reportada por video-method", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo ve el estado y la nota de sus pedidos sin buscarlos", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T00:45}
  - {estado: aprobado, fecha: 2026-12-18T00:48, por: "Guillermo 2026-12-18"}
  - {estado: en-curso, fecha: 2026-12-18T00:48}
  - {estado: en-revision, fecha: 2026-12-18T01:07}
  - {estado: en-validacion, fecha: 2026-12-18T01:07, por: "orquestador: verificado aparte (seguridad, copia del proyecto de prueba), integrado en main ebd2580 (1566 tests en la segunda corrida; un timeout intermitente en hardening.test.ts en la primera)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] Home: la tarjeta de cada proyecto muestra cuántos pedidos tiene abiertos (pendientes o tomados) y si hay alguno Hecho sin ver.
- [ ] Proyecto: la barra de pedidos se ve en todas las secciones, no solo en Files, y abre la lista sin pasar por el formulario.
- [ ] Vista de pedidos propia (lista separada del formulario «Pedir»), con el tipo, las piezas, el texto, el chip de estado, quién y cuándo, y la nota del agente; ordenada de más nueva a más vieja.
- [ ] Cuando un pedido pasa a Hecho o Rechazado, se muestra un aviso con la nota y un enlace a lo entregado cuando se puede inferir (la versión nueva de la pieza o el asset).
- [ ] Solo el owner ve todo esto (capacidad request.create o la de lectura equivalente); el link de revisor no ve pedidos.
- [ ] Funciona en el iPhone (Playwright con viewport móvil).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (prueba real de Guillermo 2026-12-18, reportada por video-method).
- 2026-12-18 — implementado en feat/bl-112-pedidos-visibles: sección «Requests» propia (rail/barra, `g 4`) con estado, nota y enlace a lo entregado; barra de pedidos en todas las secciones (no dentro de una revisión abierta) que se vuelve aviso «Done» con la nota; chip en la tarjeta de la Home; «visto» por dispositivo en localStorage. API aditiva solo-lectura y owner/local: `ProjectSummary.requests`, `AgentRequestView.stateChangedAt`; test de 403 para el enlace de revisión. typecheck + 1565 tests + build + smoke (59) en verde; capturas desktop/iPhone en `.shots/` (sin commitear).

### Hallazgo (2026-12-18)
Guillermo hizo un pedido «first-version» en un proyecto de prueba. El agente lo marcó `done` con una nota y entregó la v01, pero él no encontró dónde ver el estado ni la nota. Hoy aparecen en un solo lugar: proyecto → sección **Files** → barra «Agent», que tiene un resumen de una línea. La lista completa, con el chip de estado (Pending/Taken/Done/Declined) y la nota, está **dentro** del modal «Ask the agent» (RequestSheet.tsx:213-218). No aparece en la Home, en la revisión del video ni en Publish (AskAgent.tsx muestra solo los pedidos de assets).

Propuesta a refinar: (1) un indicador de pedidos en la tarjeta del proyecto en la Home y en la barra del proyecto, en todas las secciones; (2) una sección o pestaña propia «Pedidos», separada del formulario para pedir; (3) cuando un pedido pasa a Hecho, un aviso con la nota y un enlace a lo entregado (por ejemplo, la v01).
- 2026-12-18 — informe de una sesión de edición: un pedido generate cover-9x16 quedó duplicado (01:06 y 01:29), probablemente un reintento del creador porque no veía el estado (BL-112 lo hace visible). Vigilar si el formulario permite un doble envío.
