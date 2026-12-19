---
id: BL-138
titulo: "Publicar en redes: duplicados entre conexiones, salida manual y volver a publicar"
tipo: fix
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/publish", "frameback/docs/PROTOCOL.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-132]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl132", rama: "bl-138-publicar-duplicados"}
lote: null
trazabilidad: {objetivo: null, origen: "segunda verificación de BL-132 y decisiones de Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "ninguna: requisito de BL-133 y BL-134", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T18:32}
  - {estado: en-curso, fecha: 2026-12-19T18:32}
  - {estado: en-revision, fecha: 2026-12-19T19:49}
  - {estado: en-validacion, fecha: 2026-12-19T19:49, por: "orquestador: verificado aparte (4 vueltas, 2404 cruces) e integrado; sin interfaz"}
---

## Problema / intención

Cerrar lo que dejó la segunda verificación de BL-132 y sumar a la API las decisiones de Guillermo, antes de conectar un proveedor real.

## Resultado esperado

## Criterios de aceptación

- [ ] A (media): la misma cuenta real con otro id en una conexión nueva se detecta como posible duplicado (red y nombre de cuenta, o el mismo video aún en duda bajo otra conexión).
- [ ] B (baja): reiniciar durante un reintento no impide una hora cancelar otra red programada, y el error no dice algo falso.
- [ ] C (baja): dos variables de entorno que dan el mismo nombre de conexión son un error claro.
- [ ] «Ya lo revisé, no salió»: el dueño cierra a mano una red en duda, queda registrado que fue su decisión, y puede reintentar. No se ofrece mientras pueda seguir subiendo.
- [ ] Volver a publicar el mismo archivo en la misma cuenta se permite con una confirmación explícita aparte, nunca por defecto.
- [ ] Al reabrir una final, la respuesta dice qué tiene programado para que la interfaz ofrezca cancelarlo. Reabrir no cancela solo.
- [ ] SECURITY dice que el dueño aceptó que un proceso local de su usuario podría publicar o leer la clave.

## Fuera de alcance

Interfaz (BL-134) y adaptador de Zernio (BL-133).

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (segunda verificación de BL-132 y decisiones de Guillermo, 2026-12-19).
- 2026-12-19 — retrabajo 1: verificación independiente: bloqueado. Dos reintentos a la vez, o un reintento mientras el proveedor confirma que sí salió, publican dos veces; y reabrir no lista lo programado si las conexiones están dañadas
- 2026-12-19 — retrabajo 2: tercera verificación: un reintento podía descartar la confirmación del proveedor de que sí salió, si otra consulta escribía a la vez. Lo demás resistió 2404 cruces
