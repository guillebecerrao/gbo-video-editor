---
id: BL-068
titulo: "Remoto R4: contexto para el agente con notas, links, voz y PDF"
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
toca: ["frameback/src/server/context.ts", "frameback/src/server/context.test.ts", "frameback/src/server/uploads.ts", "frameback/src/server/app.ts", "frameback/web/src/components/ContextPanel.tsx", "frameback/web/src/lib/voiceNote.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-049, BL-050, BL-067]
asignacion: {carril: null, agente: "bl068", worktree: "../gbo-video-editor-bl068", rama: "feat/bl-068-contexto"}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo deja una nota de voz y un link al agente desde la calle", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:17}
  - {estado: en-revision, fecha: 2026-11-22T20:39}
  - {estado: en-validacion, fecha: 2026-11-22T20:39, por: "orquestador: integrado en main 978506e, 1317 tests, smoke 48/48, Playwright bl038r2/mobr3; 4749 con rc12"}
---

## Problema / intención
Parte R4 de `backlog/epicas/EP-005-remoto/SPEC.md` (§5 y R4 de §9); la spec es autoritativa. Dependencias: BL-049, BL-050, BL-067.

## Resultado esperado

## Criterios de aceptación

- [ ] Nota y link → `contexto/<fecha>_nota.md|_link.md` (texto plano ≤ 64 KB; link `http(s)` validado y nunca visitado por el servidor).
- [ ] Nota de voz grabada con MediaRecorder (`audio/mp4` en iOS) sube por el protocolo reanudable a `contexto/`; permiso denegado → mensaje + subir archivo.
- [ ] PDF y audios suben a `contexto/` con la misma allowlist y límites que `raw/`.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
