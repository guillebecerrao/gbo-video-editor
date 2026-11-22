---
id: BL-050
titulo: "Navegación N8: cola de subida con progreso y reanudar en el cliente"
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
toca: ["frameback/web/src/components/UploadQueue.tsx", "frameback/web/src/lib/uploads.ts", "frameback/web/src/lib/uploads.test.ts", "frameback/web/src/components/FilesView.tsx", "frameback/web/src/api/client.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-048, BL-049]
asignacion: {carril: null, agente: "bl050", worktree: "../gbo-video-editor-bl050", rama: "feat/bl-050-cola-subida"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo sube desde el carrete varios videos de minutos a `raw/` sin volver a empezar ninguno", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T17:54}
  - {estado: en-revision, fecha: 2026-11-22T18:02}
  - {estado: en-validacion, fecha: 2026-11-22T18:02, por: "orquestador: integrado, 925 tests, smoke 20/20, Playwright 20/20"}
---

## Problema / intención
Parte N8 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§7 y N8 de §10); la spec es autoritativa. Dependencias: BL-048, BL-049.

## Resultado esperado

## Criterios de aceptación

- [ ] Selección múltiple desde el carrete; cola con progreso, velocidad, error y reintento por archivo; máx. 2 subidas en paralelo.
- [ ] Corte de red a mitad → reintento automático con backoff desde el offset del servidor.
- [ ] Cerrar la pestaña y volver: la cola recuerda archivos (nombre+tamaño+lastModified) y, al re-elegir el archivo, continúa desde el offset.
- [ ] Tras terminar, el archivo aparece en Raw sin recargar.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
