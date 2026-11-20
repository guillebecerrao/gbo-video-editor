---
id: BL-022
titulo: "Endurecer Docker y webhook antes de 0.1.3"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-001
estado: en-validacion
creado: 2026-11-20
actualizado: 2026-11-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/README.md", "frameback/src/core/webhook.ts", "frameback/src/core/webhook.test.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: "1", agente: "bl022", worktree: "../gbo-video-editor-bl022", rama: "feat/bl-022-harden"}
lote: null
trazabilidad: {objetivo: null, origen: "verificación 0.1.3, 2026-11-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-20T11:32}
  - {estado: aprobado, fecha: 2026-11-20T11:38, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-20T11:38}
  - {estado: en-revision, fecha: 2026-11-20T11:41}
  - {estado: en-validacion, fecha: 2026-11-20T11:41}
---

## Problema / intención
La verificación del candidato 0.1.3 (2026-11-20) pasó todo, pero dejó cabos bajos: la única barrera de Docker es publicar el puerto en 127.0.0.1; el error de URL inválida del webhook imprime la URL cruda (puede llevar token); el webhook reintenta también ante 4xx; no avisa si se usa `http://` remoto con secreto.

## Resultado esperado

## Criterios de aceptación

- [ ] README (Docker): advertencia destacada de que el puerto debe publicarse en 127.0.0.1 y que `-p 4747:4747` expone la API sin autenticación.
- [ ] `checkWebhookConfig` no imprime la URL cruda (solo origen o redactada); test.
- [ ] El webhook no reintenta ante 4xx (salvo 408/429); test.
- [ ] Aviso en stderr si `FRAMEBACK_WEBHOOK_URL` es `http://` a un host no loopback.
- [ ] typecheck, test, build y smoke en verde.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-20 — creado (verificación 0.1.3, 2026-11-20).
- 2026-11-20 — entregado 9a00fc0; diff revisado por el orquestador; verificación independiente: 196 tests, smoke 7/7; integrado en main 7fc1c9a. Valida Guillermo junto con la revisión 0.1.3 (o al publicar).
