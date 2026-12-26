---
id: BL-077
titulo: "Indicador de agente escuchando: la revisión muestra si hay un watch/agente conectado y avisa cuando un comentario no lo recibe nadie"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl073", worktree: "../gbo-video-editor-bl073", rama: "feat/bl-073-077-senales-agente"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: comentó en HelloWorld (0.2.0) y nadie lo atendía; no había watch y la interfaz no lo decía", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T16:11}
  - {estado: aprobado, fecha: 2026-11-22T16:51, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:51}
  - {estado: en-revision, fecha: 2026-11-22T17:12}
  - {estado: en-validacion, fecha: 2026-11-22T17:12, por: "orquestador: integrado en main 99eabdd, 899 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención
El humano comenta o envía la ronda sin saber si hay un agente escuchando. Evidencia: en HelloWorld (0.2.0) nadie
corría `frameback watch` y los comentarios quedaron sin atender sin que la interfaz lo dijera; en otra revisión el watch
sí emitió `review.submitted` (el cursor guardado en `review/<stem>/.cursors/watch.json` pasó el seq) pero la sesión del
agente no lo vio y nada lo hacía visible.

## Resultado esperado
La revisión muestra, en escritorio y en el teléfono, al dueño y al link de revisor, si hay un agente escuchando y hasta
dónde leyó, y avisa cuando lo último del humano no lo leyó nadie (o lo leyó un listener que se detuvo sin actuar).
Funciona con el protocolo de archivos (sin red para el agente) y se degrada bien con watchers 0.1.2.

## Criterios de aceptación

- [x] Presencia por archivos: `frameback watch` escribe en `review/<stem>/.cursors/<cursor>.json` `{seq, kind:"watch", heartbeatAt, ttlMs, startedAt}` al arrancar, al avanzar y cada ~5 s aunque no haya eventos (escritura atómica), y `stoppedAt` al terminar (exit-on, Ctrl+C/abort). Un lector 0.1.2 del cursor sigue leyendo `seq` igual.
- [x] MCP `frameback_wait_for_events` deja su propio archivo de presencia (`.cursors/mcp.json`, `kind:"mcp"`) con el `lastSeq` entregado y un latido mientras espera; cuenta como "escuchando" hasta un rato después de la última llamada.
- [x] `GET /api/reviews/:rid/presence` devuelve `{status: listening|unknown|none, listeners[], readSeq, lastSeq, lastHuman, unread{count, includesSubmit, oldestAt}, attention}` calculado leyendo `.cursors/` y el log. Ruta solo-lectura, permitida al dueño, a local y al link de revisor (allowlist + `routeAction` = `review`); no expone pids ni rutas.
- [x] Watcher viejo (archivo solo `{seq}`): `alive` desconocido; su `seq` cuenta como "leído hasta"; si hay eventos humanos sin leer más viejos que el umbral se considera no vivo (un watcher vivo los leería en <1 s).
- [x] Estados visibles: "Agent listening · read up to your last comment" (latido fresco y cursor ≥ último evento humano); "No agent listening" (sin archivos o latido vencido); aviso "Agent hasn't read your submit" / "…your last N comments" cuando hay eventos humanos posteriores al cursor por más de ~60 s; aviso "Your submit reached a listener that stopped; the agent hasn't acted on it" cuando el cursor pasó el submit, el listener ya no está y no hubo eventos del agente después del submit por más de ~2 min.
- [x] UI: indicador en la barra superior de escritorio y en la compacta del teléfono (pastilla corta + frase completa en el menú ⋯), y una línea en el diálogo Process review; se refresca solo (sondeo ~5 s y al cambiar comentarios/estado).
- [x] Tests: unidad de la lógica de presencia (sin watcher, watcher vivo, watcher detenido detrás del submit, legado, submit leído sin actuar), watch escribe/limpia latido, ruta y permisos de revisor.
- [x] e2e con el binario construido mostrando por API los tres estados (sin watcher, watcher corriendo, watcher detenido detrás del submit) + capturas Playwright escritorio e iPhone.
- [x] PROTOCOL (§ archivos de cursor/presencia) y CHANGELOG actualizados.

## Fuera de alcance
- Notificaciones push / email al humano cuando nadie escucha.
- Identificar qué sesión de agente concreta escucha (solo el nombre del cursor).

## Preguntas abiertas
- Umbrales (60 s sin leer, 2 min sin actuar tras el submit, 2 min de vida tras la última llamada MCP) elegidos a ojo; ajustar con uso real.

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: comentó en HelloWorld (0.2.0) y nadie lo atendía; no había watch y la interfaz no lo decía).
- 2026-11-22 — criterios de aceptación escritos por el builder (rama feat/bl-073-077-senales-agente).
- 2026-11-22 — evidencia relacionada (entrevista): dos review.submitted que el watch sí emitió (cursor guardado pasó el seq) pero el agente no vio; un indicador de 'último evento leído por el agente' lo habría hecho visible.
- 2026-11-22 — implementado en feat/bl-073-077-senales-agente: latido en `.cursors/` (watch + MCP), `core/presence.ts`, `GET /api/reviews/:rid/presence`, indicador en TopBar escritorio/teléfono y Process review; e2e con binario de los tres estados y capturas Playwright escritorio + iPhone.
- 2026-11-22 — tercer caso (entrevista reel_v6 c-0011): el watch rc4 emitió el evento (cursores watch/submit en seq 25, sin reinicio entremedio) y la sesión no lo vio. El latido mide al proceso, no al agente. Mejora posible: avisar en la UI de 'comentario sin acuse del agente' cuando pasan N minutos sin agent_status/thread.message sobre un comentario humano nuevo, aunque haya un watch vivo.
