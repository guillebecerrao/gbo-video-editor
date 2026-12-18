---
id: BL-112
titulo: "El estado y la nota de los pedidos al agente no se encuentran en la interfaz"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "prueba real de Guillermo 2026-12-18, reportada por video-method", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T00:45}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (prueba real de Guillermo 2026-12-18, reportada por video-method).
- 2026-12-18 — implementado en feat/bl-112-pedidos-visibles: sección «Requests» propia (rail/barra, `g 4`) con estado, nota y enlace a lo entregado; barra de pedidos en todas las secciones (no dentro de una revisión abierta) que se vuelve aviso «Done» con la nota; chip en la tarjeta de la Home; «visto» por dispositivo en localStorage. API aditiva solo-lectura y owner/local: `ProjectSummary.requests`, `AgentRequestView.stateChangedAt`; test de 403 para el enlace de revisión. typecheck + 1565 tests + build + smoke (59) en verde; capturas desktop/iPhone en `.shots/` (sin commitear).

### Hallazgo (2026-12-18)
Guillermo hizo un pedido «first-version» en un proyecto de prueba. El agente lo marcó `done` con una nota y entregó la v01, pero él no encontró dónde ver el estado ni la nota. Hoy aparecen en un solo lugar: proyecto → sección **Files** → barra «Agent», que tiene un resumen de una línea. La lista completa, con el chip de estado (Pending/Taken/Done/Declined) y la nota, está **dentro** del modal «Ask the agent» (RequestSheet.tsx:213-218). No aparece en la Home, en la revisión del video ni en Publish (AskAgent.tsx muestra solo los pedidos de assets).

Propuesta a refinar: (1) un indicador de pedidos en la tarjeta del proyecto en la Home y en la barra del proyecto, en todas las secciones; (2) una sección o pestaña propia «Pedidos», separada del formulario para pedir; (3) cuando un pedido pasa a Hecho, un aviso con la nota y un enlace a lo entregado (por ejemplo, la v01).
