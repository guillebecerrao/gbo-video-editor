---
id: BL-170
titulo: "Casillas de opciones del productor en la revisión (p. ej. píldora de capítulo)"
tipo: historia
via: evidencia
acepta: "El productor declara hasta 8 opciones booleanas (id, label, value) en el sidecar o el manifiesto; la revisión muestra una casilla por opción a nivel de pieza; solo el dueño la cambia y eso crea un comentario general con request kind option; un revisor la ve sin cambiarla; la casilla refleja el valor que declara la versión"
padre: null
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-169]
asignacion: {carril: null, agente: "software-engineering", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Pedido de Guillermo vía video-method 2026-12-25: «la píldora debería tener un checkbox para habilitarla… lo determina el usuario»; confirmado por Guillermo directamente", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "piezas publicadas sin elementos que el creador no quería", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T16:26}
  - {estado: aprobado, fecha: 2026-12-24T17:10, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-24T18:07}
  - {estado: en-revision, fecha: 2026-12-25T16:03}
  - {estado: en-validacion, fecha: 2026-12-25T16:03}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Pedido de Guillermo vía video-method 2026-12-25: «la píldora debería tener un checkbox para habilitarla… lo determina el usuario»; pendiente de confirmación directa).

- 2026-12-25 — Guillermo: en rondas en vivo la casilla debe encender/apagar al instante (el Mac compone), sin esperar al agente; también para subtítulos. Diseño: `group` en capas + `options:[{id,label,groups,default}]` (≤16); la elección entra en la huella de composición y en la aprobación (BL-164); en MP4 queda como pedido para la versión siguiente. Costo estimado 3–4 días-agente. Pendiente de su sí.
- 2026-12-25 — video-method informa que Guillermo confirmó en su sesión «ok con la casilla y la pildora» (grupos, al instante, en huella y aprobación). Falta su sí directo aquí (regla de una línea). Video-method espera aviso cuando esté en main.
- 2026-12-24 — Aprobado por Guillermo directamente (ya lo había dicho; no estaba anotado). Va después de C4 de BL-169 (aprobar ronda). Construye Sonnet.
- 2026-12-25 — retrabajo 1: Seguridad de 7b68b02 (Opus): H2 media, una casilla con id heredado (constructor) anula options_differ. En arreglo por Sonnet antes del merge.
