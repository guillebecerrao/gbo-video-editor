---
id: BL-132
titulo: "Base para publicar en redes: proveedor neutral, conexiones, registro y adaptador falso"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/src", "frameback/docs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl132", rama: "bl-132-publicar-base"}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "ninguna: base de BL-133 y BL-134", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T17:54}
  - {estado: en-revision, fecha: 2026-12-19T18:32}
  - {estado: en-validacion, fecha: 2026-12-19T18:32, por: "orquestador: verificado aparte (2 vueltas) e integrado; sin interfaz, se valida con BL-134"}
---

## Problema / intención

La parte común a cualquier proveedor, sin red real. Diseño: EP-008 (EPICA.md).

## Resultado esperado

## Criterios de aceptación

- [ ] Interfaz neutral del proveedor según la épica, con un adaptador falso que solo se activa en tests y demos.
- [ ] Conexiones con nombre: `frameback publish connect|list|disconnect`. La clave se lee sin mostrarla, nunca como argumento; archivo 0600 en la carpeta de datos del usuario.
- [ ] Varias conexiones del mismo proveedor; el proyecto recuerda conexión, perfil y cuentas; sin elección no se asume ninguna.
- [ ] Solo se publica un archivo de `final/` vigente y cuya huella coincide; una pieza en revisión o reabierta se rechaza.
- [ ] La clave de idempotencia y la intención se guardan antes de enviar; tras un corte o un reinicio el estado es «comprobando» y no se reenvía sin consultar.
- [ ] Registro por publicación en `.frameback/`, sin secretos; estado por red; reintento solo de la red que falló.
- [ ] Rutas solo para el dueño; un revisor recibe 403 y no ve conexiones, cuentas ni publicaciones; un agente no puede publicar.
- [ ] Sin conexiones, Frameback se comporta como hoy y no hace ninguna salida de red.
- [ ] La clave no aparece en respuestas, logs, errores ni eventos (test que la busca).

## Fuera de alcance

Adaptador de Zernio, interfaz web, cualquier conexión real.

## Preguntas abiertas

- Si se pierde la respuesta y el proveedor no permite buscar la publicación, ¿se ofrece «ya lo revisé, no salió»? Hoy queda en «comprobando».
- ¿Se puede volver a publicar el mismo archivo en la misma cuenta, con una confirmación extra? Hoy no.
- Al reabrir una final con algo programado, ¿basta con avisar o se ofrece cancelarlo? Hoy no se cancela.
- Un proceso local, incluido un agente, cuenta como dueño y podría publicar si hay una conexión. Resuelto 2026-12-19: límite aceptado; basta un OK en la interfaz.

## Registro

- 2026-12-19 — creado (EP-008, aprobado por Guillermo, 2026-12-19).
- 2026-12-19 — construido en la rama (db42091, 7108dc9). El trabajador informa 1884 tests pasados y 0 fallos. En verificación independiente.
- 2026-12-19 — retrabajo 1: verificación independiente: bloqueado. 4 altas (conexión recreada con otra clave, reintento que marca como fallidas redes dudosas, emisor reconocido solo por PID, final reabierta con marca ilegible o ausente), 3 medias y 3 bajas. Resistieron roles, CSRF, SIGKILL y peticiones concurrentes
- 2026-12-19 — be7d650 corrige los 10 hallazgos (informe del trabajador: 1902 tests pasados, 0 fallos). En segunda verificación independiente.
- 2026-12-19 — Guillermo acepta las cuatro recomendaciones de las preguntas abiertas: confirmación que un agente no pueda dar al publicar desde el Mac (por ejemplo Touch ID; falta diseñarla, también cómo proteger la clave), salida manual de «comprobando», volver a publicar con confirmación extra, y avisar y ofrecer cancelar lo programado al reabrir.
- 2026-12-19 — corrige la línea anterior: Guillermo no quiere una confirmación especial; basta un OK en la interfaz. Las otras tres recomendaciones quedan aceptadas.
