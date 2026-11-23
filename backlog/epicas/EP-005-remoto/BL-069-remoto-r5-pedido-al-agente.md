---
id: BL-069
titulo: "Remoto R5: pedido al agente por archivo (opción A)"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/requests.ts", "frameback/src/server/requests.test.ts", "frameback/src/server/app.ts", "frameback/docs/PROTOCOL.md", "frameback/docs/INTEGRATION.md", "frameback/web/src/components/RequestSheet.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-067]
asignacion: {carril: null, agente: "bl069", worktree: "../gbo-video-editor-bl069", rama: "feat/bl-069-pedido-agente"}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo deja un pedido desde el teléfono y la sesión del agente lo toma sin copiar archivos a mano", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:22}
  - {estado: en-revision, fecha: 2026-11-22T20:39}
  - {estado: en-validacion, fecha: 2026-11-22T20:39, por: "orquestador: integrado en main 978506e, 1317 tests, smoke 48/48, Playwright bl038r2/mobr3; 4749 con rc12"}
---

## Problema / intención
Parte R5 de `backlog/epicas/EP-005-remoto/SPEC.md` (§6 y R5 de §9); la spec es autoritativa. Dependencias: BL-067.

## Resultado esperado

## Criterios de aceptación

- [ ] `POST /api/project/requests` escribe `contexto/pedidos/<iso>_<kind>.md` inmutable con frontmatter generado por el servidor; texto ≤ 16 KB; ≤ 30 pedidos/h por dispositivo.
- [ ] Frameback lee `<pedido>.status.json` y muestra pendiente / tomado / hecho / rechazado.
- [ ] Ningún endpoint ejecuta procesos (test: no se importa `child_process` en rutas nuevas); la UI muestra cómo abrir la sesión, sin botón de ejecutar.
- [ ] PROTOCOL §11 "Agent requests" documenta formato, estado y que el texto es dato no confiable.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
