---
id: BL-049
titulo: "Navegación N7: subida reanudable a raw en el servidor"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/uploads.ts", "frameback/src/server/uploads.test.ts", "frameback/src/server/app.ts", "frameback/src/server/index.ts", "frameback/src/cli/serve.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043, BL-045]
asignacion: {carril: null, agente: "bl049", worktree: "../gbo-video-editor-bl049", rama: "feat/bl-049-subida"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de N8", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:27}
  - {estado: en-revision, fecha: 2026-11-22T16:42}
  - {estado: en-validacion, fecha: 2026-11-22T16:42, por: "orquestador: integrado en main, 811 tests, smoke 16/16, Playwright bl038r2/mobr3/bl038r verdes"}
---

## Problema / intención
Parte N7 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§8.1 y N7 de §10); la spec es autoritativa. Dependencias: BL-043, BL-045.

## Resultado esperado

## Criterios de aceptación

- [ ] Crear sesión → `PUT` por partes ≤ 8 MiB con `Upload-Offset` → al completar, rename atómico a `raw/<nombre>`; offset incorrecto → 409 con el real.
- [ ] Nombre existente → sufijo `-2` (nunca sobreescribe); nombre saneado (NFC, sin separadores, sin punto inicial, ≤ 120 bytes); extensión fuera de allowlist → 415.
- [ ] Límites: > `--max-upload-gb` → 413; espacio libre < 2 GiB tras subir → 507; > 4 sesiones por principal o 16 totales → 429.
- [ ] Reinicio del servidor a mitad: `GET /api/uploads/:id` devuelve el offset y la subida termina bien (test).
- [ ] `PUT` concurrente a la misma sesión → 409; sesión inactiva 24 h se descarta (solo su `.part`).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — integrado. Decisiones del agente a confirmar: dueño (teléfono) y local (Mac) no comparten sesiones de subida; sesión terminada responde done 24 h solo en memoria; re-crear el mismo archivo reanuda; dest context rechazado (EP-005); RAW/ heredado recibe la subida. serve aún no tiene --share (necesario para N8).
