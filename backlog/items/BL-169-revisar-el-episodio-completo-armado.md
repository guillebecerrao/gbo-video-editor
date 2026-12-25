---
id: BL-169
titulo: "Revisar el episodio completo armado al vuelo en el Mac, dentro de Frameback"
tipo: historia
via: apuesta
acepta: "Una ronda declarada por manifiesto se revisa en la interfaz normal (comentarios, carriles, marcas, qué cambió) reproduciendo lo que el Mac arma bajo demanda; comentarios anclados a tiempo de ronda, punto de fuente e id de gráfico, trasladados entre rondas; transiciones de caja animadas; escritorio y teléfono; aprobar en alta según BL-164 con huella de montaje compartida y sin ffprobe para la ronda; decisiones de producto preguntadas antes de construir lo que toca aprobar o publicar"
estado: en-curso
creado: 2026-12-24
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta de revisión sin render, paso C; Guillermo 2026-12-25: «sigue con los dos pasos»", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "tiempo entre pedir un cambio y verlo en la revisión (hoy ~2 h por ronda)", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T14:21}
  - {estado: en-curso, fecha: 2026-12-24T14:22}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Propuesta de revisión sin render, paso C; Guillermo 2026-12-25: «sigue con los dos pasos»).
- Al retomar tras el reinicio — Las ocho decisiones quedan cerradas como se recomendaron (DEC-2026-12-25). Se puede construir C4 (aprobar ronda → pedir render en alta) después de cerrar la seguridad. C5 (revisores) no se construye: las rondas en vivo son solo para el dueño. En curso: verificación y re-revisión de seguridad de c059978.
- 2026-12-24 — retrabajo 1: Re-revisión de seguridad de c059978: puede integrarse apagado, pero quedan parciales la colisión ronda/MP4 y los topes por ejecución; nuevos: segmentos truncados en caché y caída si ffmpeg no arranca
- 2026-12-25 — retrabajo 2: Seguridad de 7b68b02 (Opus): H1 media, los PNG se saltan el tope de memoria (sin -threads 1 y peso 0,1); H3 baja, avisos del manifiesto sin tope; H4 informativa, el revisor lee renderOf con el nombre de la versión en vivo. En arreglo por Sonnet antes del merge.
