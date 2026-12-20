---
id: BL-158
titulo: "Los mensajes que abre el agente quedan abiertos para siempre y cuentan como pendientes"
tipo: fix
via: evidencia
acepta: "Un mensaje informativo del agente no cuenta como comentario pendiente en ninguna pantalla ni al aprobar, y el dueño puede cerrarlo con un toque; si el agente pregunta algo, sigue pendiente hasta que se responda o se cierre"
padre: EP-004
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "arreglos-uso", worktree: "../frameback-bl156", rama: "bl-156-use-fixes"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20, revisando covers", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T14:17}
  - {estado: aprobado, fecha: 2026-12-20T14:22, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T14:22}
  - {estado: en-revision, fecha: 2026-12-20T14:48, por: "orquestador: 4f77b68, suite 2462 sin fallos; se une con BL-152"}
  - {estado: en-validacion, fecha: 2026-12-20T16:29, por: "orquestador: integrado en d75ce50 (2545 tests; 1 intermitente anterior a la tanda, sin pérdida de datos; aprobado tras ataques)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20, revisando covers).

## Diagnóstico (2026-12-20, solo lectura)

- Los mensajes con `openedBy: "agent"` nacen con `human.status: open` y la pantalla no ofrece cerrarlos: `canVerify` los excluye (salvo los traídos de otra versión, y estos nunca se traen) y tampoco se pueden editar ni borrar.
- En el proyecto revisado hay 35 en rondas vigentes, 14 de ellos en covers. Los 35 son informativos: ninguno espera respuesta.
- No bloquean la aprobación: el botón depende de que haya una variante elegida. Pero la confirmación los cuenta como «open comments» y cambia el botón a «Approve anyway».
- El arreglo debe resolver también los que ya existen, sin reescribir los archivos de los proyectos.
- Relacionado: BL-156 (aprobar el cover desde el tablero).
- 2026-12-20 — retrabajo 1: revisión: una pregunta del agente o una instrucción del dueño podían dejar de contar
