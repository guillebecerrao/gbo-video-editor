---
id: BL-136
titulo: "La lista de revisiones muestra el estado del cover y de los textos de cada pieza"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/projects.ts", "frameback/src/core/review-tally.ts", "frameback/web/src/components/AppShell.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-123]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-12-19, con una lista de 25 piezas", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo elige la siguiente pieza desde la lista, sin abrirlas una por una", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T18:25}
---

## Problema / intención

Con 25 piezas en un proyecto, la lista dice cómo va la edición de cada video, pero no cómo van su cover (o thumbnail) y sus
textos. Si lo único pedido fue una variación de cover, la fila no lo muestra, no dice que el trabajo es de cover y no de
video, ni avisa cuando el agente termina. Tampoco se ve qué piezas no tienen cover todavía.

## Resultado esperado

Cada fila muestra el video, el cover y los textos por separado, y la lista permite elegir qué abrir según lo que espera
al dueño.

## Criterios de aceptación

- [ ] La fila muestra el cover actual en miniatura; si falta, dice «No cover» («No thumbnail» en 16:9).
- [ ] Cover y textos tienen cada uno su estado: no existe, pedido sin tomar, agente trabajando, listo para ver, con comentarios abiertos, final, o rechazado con su motivo.
- [ ] Un pedido de cover o de textos nunca aparece como trabajo de edición del video.
- [ ] Un pedido sin tomar muestra hace cuánto espera, y avisa a los 10 minutos, como «Process not taken».
- [ ] «Listo para ver» se mantiene hasta que el dueño abre esa entrega, y vale igual en el computador y en el teléfono.
- [ ] Si falta ver o decidir algo de cover o textos, la pieza cuenta como «necesita tu acción», aunque el video esté resuelto o sea final.
- [ ] Filtros por lo que espera al dueño, lo que trabaja el agente, sin cover y sin textos, con su cantidad.
- [ ] Tocar el estado del cover o de los textos abre ese elemento en Publish.
- [ ] Se actualiza sin recargar. Con 25 piezas y en el ancho de un teléfono, la lista sigue legible y rápida.

## Fuera de alcance

Pedir covers para varias piezas a la vez desde la lista. Cambios en el contrato con el agente.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (pedido de Guillermo, 2026-12-19, con una lista de 25 piezas).
- 2026-12-19 — revisado en el código: cada pedido ya guarda pieza, artefacto y estado (`pedidos/<id>.status.json`, PROTOCOL §11.2), y Publish ya conoce el cover y los textos de cada pieza. Falta llevarlo a la lista. Depende de que el agente escriba «tomado» y «listo» en cada pedido. Lo ya visto se guarda hoy por navegador; hay que pasarlo al servidor, como en BL-123.
