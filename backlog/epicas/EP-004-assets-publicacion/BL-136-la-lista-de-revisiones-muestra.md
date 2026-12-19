---
id: BL-136
titulo: "La lista de revisiones muestra el estado del cover y de los textos de cada pieza"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/projects.ts", "frameback/src/core/review-tally.ts", "frameback/web/src/components/AppShell.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-123]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl136", rama: "bl-136-lista-covers"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-12-19, con una lista de 25 piezas", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo elige la siguiente pieza desde la lista, sin abrirlas una por una", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T18:25}
  - {estado: aprobado, fecha: 2026-12-19T18:29, por: "Guillermo, 2026-12-19"}
  - {estado: en-curso, fecha: 2026-12-19T18:29}
  - {estado: en-revision, fecha: 2026-12-19T19:00}
  - {estado: en-validacion, fecha: 2026-12-19T20:16, por: "orquestador: integrado con BL-139 (2062 tests, 0 fallos; smoke 59); falta actualizar el servicio"}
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
- [ ] El cover muestra dos cosas por separado: **la decisión** y **el trabajo en curso**.
- [ ] Decisión: no hay cover; hay opciones y ninguna elegida («Choose a cover», con cuántas); elegido; final.
- [ ] Trabajo en curso, sobre cualquiera de esas decisiones: nada, pedido sin tomar, agente trabajando, opciones nuevas para ver, o rechazado con su motivo.
- [ ] Cover elegido con un cambio pedido por comentario: sigue «elegido» y además «cambio pedido». Nunca vuelve a «sin elegir» ni parece terminado.
- [ ] Cover elegido y después llega una ronda nueva: se sigue viendo el elegido antes, más «opciones nuevas», hasta que el dueño elija de las nuevas o mantenga el anterior.
- [ ] Cambió de cover: se distingue el elegido del que lleva puesto el video actual («va en la próxima versión»).
- [ ] La miniatura es la del cover elegido o final. Si no hay ninguno elegido, es la de una opción, marcada como opción.
- [ ] Los textos siguen la misma lógica: no existen, por revisar, con cambio pedido, final, más su trabajo en curso.
- [ ] Un pedido de cover o de textos nunca aparece como trabajo de edición del video.
- [ ] Un pedido sin tomar muestra hace cuánto espera, y avisa a los 10 minutos, como «Process not taken».
- [ ] «Listo para ver» se mantiene hasta que el dueño abre esa entrega, y vale igual en el computador y en el teléfono.
- [ ] Si falta ver o decidir algo de cover o textos, la pieza cuenta como «necesita tu acción», aunque el video esté resuelto o sea final.
- [ ] Filtros por lo que espera al dueño, lo que trabaja el agente, sin cover, con cover por elegir y sin textos, con su cantidad. «Sin cover» nunca incluye piezas con opciones por elegir.
- [ ] Tocar el estado del cover o de los textos abre ese elemento en Publish.
- [ ] Se actualiza sin recargar. Con 25 piezas y en el ancho de un teléfono, la lista sigue legible y rápida.

## Fuera de alcance

Pedir covers para varias piezas a la vez desde la lista. Cambios en el contrato con el agente.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (pedido de Guillermo, 2026-12-19, con una lista de 25 piezas).
- 2026-12-19 — revisado en el código: cada pedido ya guarda pieza, artefacto y estado (`pedidos/<id>.status.json`, PROTOCOL §11.2), y Publish ya conoce el cover y los textos de cada pieza. Falta llevarlo a la lista. Depende de que el agente escriba «tomado» y «listo» en cada pedido. Lo ya visto se guarda hoy por navegador; hay que pasarlo al servidor, como en BL-123.
- 2026-12-19 — Guillermo aprueba y pide distinguir «hay covers» de «hay uno elegido», el cambio de cover ya elegido y el trabajo pedido por comentario sobre el elegido.
- 2026-12-19 — construido (caf1007). Capturas miradas: estados claros, pero la fila es más alta que antes; no se instala sin BL-139. Los tests que fallaron lo hicieron por tiempo con la máquina muy cargada; se repite la suite al integrar. Al integrar hay choques simples en CHANGELOG.md y core/index.ts.
- 2026-12-19 — orquestador: elegir un cover sigue contando como «needs you» hasta Process review (es un paso real del dueño). «Keep v01» solo lo registra Frameback: el agente no pone covers por su cuenta.
