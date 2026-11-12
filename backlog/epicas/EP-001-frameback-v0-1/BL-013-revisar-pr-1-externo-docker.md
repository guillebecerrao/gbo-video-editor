---
id: BL-013
titulo: "Revisar PR #1 externo: Docker + webhooks opcionales"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-001
estado: validado
creado: 2026-11-12
actualizado: 2026-11-12
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "PR externo en el repo público, 2026-11-12", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-12T13:30}
  - {estado: bloqueado-humano, fecha: 2026-11-12T13:38}
  - {estado: validado, fecha: 2026-11-12T20:50, por: "Guillermo", forzado: "merge ordenado por Guillermo; CI verde y re-revisión limpia"}
---

# BL-013 · Revisar PR #1 externo: Docker + webhooks opcionales

## Problema / intención

PR #1 en el repo público, de un contribuidor externo: soporte Docker (Dockerfile, compose, entrypoint y variable `FRAMEBACK_BIND`) y un webhook opcional para eventos humanos (+290/−5, 15 archivos, 6 tests nuevos). El fork no corre CI.

## Revisión (orquestador, 2026-11-12)

- **Docker:** bien hecho. El compose publica solo `127.0.0.1:4747` y el guard de Host/Origin no cambia.
- **`FRAMEBACK_BIND`:** el guard de Host (`src/server/app.ts`) frena el DNS rebinding, pero no a un cliente de la LAN, que puede mandar `Host: localhost` a mano. Si alguien pone `FRAMEBACK_BIND=0.0.0.0` fuera de Docker, la API, que no tiene autenticación, queda abierta a la red sin ningún aviso. → Pedir un aviso visible en stderr cuando el bind no sea loopback.
- **Webhook:** apagado por defecto, firma HMAC con timestamp, solo eventos humanos, fire-and-forget y URL validada. Pero el payload manda `reviewDir` como ruta absoluta de la máquina a un servicio externo. → Pedir que vaya relativa o que se omita. Además, rompe la promesa de «sin red» del README (aunque sea opt-in): es una decisión de producto.
- **Entrypoint:** el `sleep 3` antes de registrar los demás videos es frágil (carrera con el arranque del servidor). Es menor.

## Recomendación

**Pedir cambios y separar:** aceptar Docker con el aviso del bind; el webhook en un PR aparte, sin rutas absolutas, y solo si la persona responsable acepta la excepción a «sin red». Antes de mergear, correr typecheck + test + build + e2e en local.

## Criterios de aceptación

- [ ] La persona responsable decide si se acepta, se piden cambios o se cierra.
- [ ] El comentario al PR lo publica la persona responsable (o el orquestador, con su orden explícita).

## Registro

- 2026-11-12 — creado (PR externo en el repo público, 2026-11-12).
- 2026-11-12 — borrador del comentario en `backlog/decisiones/PR-1-review-draft.md`. No se ejecutó el código del PR (bloqueado por política: código externo); falta verificarlo en local antes de mergear. Espera que Guillermo publique el comentario.
- 2026-11-12 — Contexto de Guillermo: Felipe (filipop) es amigo. El PR no resuelve revisar desde otro computador (el guard exige localhost) → BL-015. Postura: Docker como opción extra; webhook en un PR aparte (configuración técnica y manual, nicho). Sugerido: hablar con Felipe antes de responder en GitHub.
- 2026-11-12 17:28 UTC — revisión «Request changes» publicada en el PR #1 por orden de Guillermo («publícalo»). Espera la respuesta de Felipe (ajustes en Docker + webhook en un PR aparte).
- 2026-11-12 — Respuesta de Felipe (WhatsApp): su motivo es **compartimentalizar**: no instala dependencias en su equipo; todo corre en Docker local o en un servidor aparte, para reducir el radio de daño ante malware o dependencias comprometidas. → Docker tiene valor real de seguridad, no solo de servidor. Pregunta abierta: en Docker todas las peticiones llegan desde la red del contenedor (no loopback), así que con `--share` el usuario local también necesitaría la clave; hay que definir cómo conviven Docker y `--share`. El webhook sigue sin caso de uso explicado.
- 2026-11-12 — Felipe aclara: `--share` sirve para revisar desde otro equipo; Docker, para aislar Frameback en el mismo equipo (son ortogonales, no hay conflicto). El webhook es para runtimes de agente que despiertan por HTTP (p. ej. Hermes): el agente recibe el push al instante en vez de hacer polling. → Nueva postura del orquestador: aceptar **ambos** con ajustes chicos (aviso de bind fuera de contenedor; `reviewDir` relativo en el payload; carrera del entrypoint opcional). Verificación: aprobar la ejecución de CI del fork en GitHub (corre aislado), no ejecutar el código en el Mac.
- 2026-11-12 — Corrección de Guillermo: Hermes corre en el MISMO computador que el Docker de Frameback (no en otra máquina). El webhook resuelve el momento (push al instante en vez de cron), no la distancia; viaja a host.docker.internal y no sale de la máquina. Consecuencia: el ajuste de `reviewDir` relativo pasa de privacidad a funcionalidad: dentro del contenedor la ruta es `/videos/...`, que no existe en el host donde corre Hermes.
- 2026-11-12 — Seguimiento redactado (por orden de Guillermo; NO publicado: el clasificador bloqueó `gh pr comment` al agente; texto en `backlog/decisiones/PR-1-followup.md`): se aceptan Docker y webhook en el mismo PR con 2 ajustes (reviewDir relativo; aviso de FRAMEBACK_BIND fuera de contenedor). Pendiente nuestro: avisar a Felipe en el PR cuando 0.1.2 esté publicado en el repo público para que rebasee.
- 2026-11-12 15:37 (Chile) — Felipe aplicó la primera revisión: PR #1 queda solo Docker (+112/-3) con aviso de bind no-loopback y entrypoint que espera /api/health; el webhook pasó al PR #2 (+194/-2) con caso de uso y reviewDir relativo. El seguimiento redactado (`PR-1-followup.md`) quedó OBSOLETO: no publicarlo. CI del fork sin correr (falta «Approve and run»).
- 2026-11-12 — Aviso de 0.1.2 publicado en el PR (por orden explícita de Guillermo) y CI del fork aprobado (corre en GitHub, pull_request sin secretos). Espera rebase de Felipe.
- 2026-11-12 — PR #1 mergeado con squash en el repo público por orden explícita de Guillermo (a3de351, autor filipop). CI verde (Node 20 y 22).
