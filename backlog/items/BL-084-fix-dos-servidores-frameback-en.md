---
id: BL-084
titulo: "Fix: dos servidores Frameback en el mismo Mac se pisan las cookies de acceso (401 al volver a una pestaña)"
tipo: fix
via: urgencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/app.ts", "frameback/src/server/share.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl084", worktree: "../gbo-video-editor-bl084", rama: "fix/bl-084-cookies-por-servidor"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: 'unauthorized' revisando la entrevista desde otro computador por Tailscale", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:30}
  - {estado: en-curso, fecha: 2026-11-22T17:30}
  - {estado: en-revision, fecha: 2026-11-22T17:36}
  - {estado: en-validacion, fecha: 2026-11-22T17:36, por: "orquestador: integrado 61aca82, 911 tests, smoke, e2e de dos servidores; 4749 reiniciado con la versión"}
---

## Problema / intención

Las cookies no distinguen puerto. `frameback_owner` y `frameback_share` son las mismas para todos los servidores Frameback en el mismo host (p. ej. 4747, 4748 y 4749 en <ip-tailscale>). Al abrir el link de otro servidor, la cookie se reemplaza; al volver a la primera pestaña, la cookie no coincide, el servidor la borra, cuenta un intento fallido y responde 401 ("This review is private"). Reproducido el 2026-11-22: 4749 da 200, visitar el link de dueño de 4748 y volver deja a 4749 en 401.

## Resultado esperado

## Criterios de aceptación

- [ ] El nombre de las cookies incluye algo propio de cada servidor (p. ej. el puerto o un id del proceso): dos servidores en el mismo host no se pisan.
- [ ] Test: dos servidores en puertos distintos, se abre el link de uno y luego el del otro; los dos siguen respondiendo 200 con sus cookies.
- [ ] Una cookie de otro servidor (otro nombre) se ignora: no cuenta como intento fallido ni se borra.
- [ ] Se mantienen HttpOnly, SameSite (Strict para el dueño, Lax para el revisor), Path=/, Max-Age y el límite de intentos para llaves inválidas del propio servidor.
- [ ] Los links de revisor y de dueño siguen funcionando igual; SECURITY.md actualizado.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: 'unauthorized' revisando la entrevista desde otro computador por Tailscale).
