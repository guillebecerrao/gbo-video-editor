---
id: BL-021
titulo: "Después de los PR de Felipe: --share rechaza bind no loopback, doc de verificación HMAC y nota de SECURITY"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-001
estado: en-validacion
creado: 2026-11-12
actualizado: 2026-11-12
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S
riesgo: bajo
puntaje: null
toca: ["frameback/src/server/index.ts", "frameback/src/cli/open.ts", "frameback/README.md", "frameback/SECURITY.md", "frameback/CHANGELOG.md"]
depende_de: []
asignacion: {carril: null, agente: "bl021", worktree: "../gbo-video-editor-bl021", rama: "feat/bl-021-share-bind"}
lote: null
trazabilidad: {objetivo: null, origen: "re-revisión de los PR #1 y #2, 2026-11-12", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-12T20:23}
  - {estado: aprobado, fecha: 2026-11-12T23:08, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-11-12T23:09}
  - {estado: en-revision, fecha: 2026-11-12T23:15}
  - {estado: en-validacion, fecha: 2026-11-12T23:15}
---

## Problema / intención

Tras mergear Docker (#1) y webhook (#2) quedan tres cabos de seguridad que no deben llegar sin cerrar a 0.1.3: `--share` con un `FRAMEBACK_BIND` no loopback abriría la API sin llave; quien recibe el webhook no tiene guía para verificar la firma; y SECURITY.md no avisa que con `--share` + webhook los textos de revisores remotos salen a la URL configurada.

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback open … --share` con `FRAMEBACK_BIND` no loopback termina con código ≠ 0 y un mensaje que dice por qué y qué hacer; test que lo cubre.
- [ ] README (sección webhook) muestra cómo verificar `X-Webhook-Signature-V2`: HMAC-SHA256 de `<ts>.<body>`, comparación en tiempo constante, ventana de timestamp (p. ej. 5 min) y deduplicación; ejemplo corto en Node.
- [ ] SECURITY.md: nota de que con `--share` + webhook los comentarios de revisores remotos se envían a la URL configurada.
- [ ] CHANGELOG: entrada en Unreleased y sin el `### Changed` duplicado.
- [ ] `npm run typecheck && npm test && npm run build && npm run smoke` en verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-12 — creado (re-revisión de los PR #1 y #2, 2026-11-12).

- Pendientes nuestros tras el merge de #1 y #2 (ver backlog/decisiones/PR-1-2-rerevision.md): (1) `--share` se niega a arrancar si `FRAMEBACK_BIND` no es loopback, con mensaje claro y test; (2) doc de verificación de la firma del webhook (comparación en tiempo constante, ventana de timestamp, deduplicar por request id); (3) SECURITY.md: con `--share` + webhook, los textos de revisores remotos salen a la URL configurada.

- 2026-11-12 — entregado (d1d73d0 sync público, d5fe7f1 BL-021); revisado diff y 193 tests; integrado en main 20f36dc; build+smoke verdes. Validación: V9 en la revisión 0.1.3.
- 2026-11-20 — verificación por agente sobre main 25f2a2e: V9 PASS (exit 1 con mensaje claro; sin FRAMEBACK_BIND arranca), V10 Docker PASS (puerto 127.0.0.1, no accesible desde LAN, usuario no root), webhook PASS (firma con la receta del README, receptor caído no bloquea, apagado por defecto, sin secreto en logs), 193 tests + smoke verdes. Upgrade 0.1.2→0.1.3 sin cambios de formato ni protocolo. Cabos bajos → BL-022. Falta la aceptación de Guillermo.
