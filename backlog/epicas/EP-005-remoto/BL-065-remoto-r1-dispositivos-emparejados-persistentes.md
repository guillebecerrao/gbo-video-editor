---
id: BL-065
titulo: "Remoto R1: dispositivos emparejados persistentes y revocables"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/devices.ts", "frameback/src/server/devices.test.ts", "frameback/src/server/share.ts", "frameback/src/server/app.ts", "frameback/src/server/index.ts", "frameback/src/cli/devices.ts", "frameback/src/cli/index.ts", "frameback/SECURITY.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-045]
asignacion: {carril: null, agente: "bl065", worktree: "../gbo-video-editor-bl065", rama: "feat/bl-065-dispositivos"}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo abre Frameback desde el teléfono días después, tras reinicios del Mac, sin pedir un link nuevo", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T18:45}
  - {estado: en-revision, fecha: 2026-11-22T19:00}
  - {estado: en-validacion, fecha: 2026-11-22T19:00, por: "orquestador: integrado 27df4ee, 1077 tests, smoke 26/26, Playwright verdes; 4747/4748/4749 con rc8"}
  - {estado: validado, fecha: 2026-11-22T19:12, por: "Guillermo 2026-11-22: emparejó iPhone y Mac2"}
---

## Problema / intención
Parte R1 de `backlog/epicas/EP-005-remoto/SPEC.md` (§3 y R1 de §9); la spec es autoritativa. Dependencias: BL-045.

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback devices pair` (solo local) emite link de un uso válido 10 min; reuso o vencido → página clara.
- [ ] El teléfono queda con cookie `frameback_device` HttpOnly, SameSite=Strict, 7 días (decisión de Guillermo; duración configurable); en disco solo el sha256 (archivo 0600).
- [ ] Tras reiniciar el servidor el dispositivo sigue entrando; `devices revoke` corta en la siguiente request.
- [ ] Principal = owner (matriz EP-006 §9); link de revisión sin cambios; > 20 dispositivos → 409.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — adelantado por pedido de Guillermo (cansado de que el link cambie en iPhone y en el otro Mac). Requisito extra: el dispositivo emparejado entra a TODOS los servidores Frameback de este Mac (4747/4748/4749) y sobrevive reinicios: registro de dispositivos global del usuario (p. ej. ~/.frameback/devices), no por proceso.
