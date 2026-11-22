---
id: BL-048
titulo: "Navegación N6: Archivos, listar, previsualizar y bajar"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-006
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/files.ts", "frameback/src/server/files.test.ts", "frameback/src/server/app.ts", "frameback/web/src/components/FilesView.tsx", "frameback/web/src/lib/files.ts", "frameback/web/src/lib/files.test.ts", "frameback/web/src/api/client.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-044, BL-045, BL-046]
asignacion: {carril: null, agente: "bl048", worktree: "../gbo-video-editor-bl048", rama: "feat/bl-048-archivos"}
lote: nav-1
trazabilidad: {objetivo: null, origen: "SPEC EP-006, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo encuentra y baja el video final de un proyecto desde el teléfono en < 20 s", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T16:31}
  - {estado: en-revision, fecha: 2026-11-22T16:51}
  - {estado: en-validacion, fecha: 2026-11-22T16:51, por: "orquestador: integrado, 849 tests, smoke 16/16"}
  - {estado: validado, fecha: 2026-11-22T17:51, por: "Guillermo 2026-11-22: navegó los archivos en el 4749 desde otro computador"}
---

## Problema / intención
Parte N6 de `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md` (§7 y N6 de §10); la spec es autoritativa. Dependencias: BL-044, BL-045, BL-046.

## Resultado esperado

## Criterios de aceptación

- [ ] Accesos fijos Final · En revisión · Raw · Contexto; "Sin clasificar" visible; `edit/` plegado; nunca se listan `.frameback/`, dot-files, `*.part`, `review/` ni sidecars.
- [ ] Preview inline de video (Range), imagen y texto plano ≤ 1 MB; `svg|html|xml|js` siempre `attachment` + `nosniff` (test de cabeceras).
- [ ] Bajar usa `Content-Disposition: attachment; filename*=UTF-8''…` con nombres Unicode.
- [ ] Directorio con > 2 000 entradas pagina por cursor.
- [ ] En el teléfono, cada video/imagen tiene "Guardar en el teléfono": usa Web Share con archivo (`navigator.canShare({files})`) para que iOS ofrezca "Guardar video" en Fotos; si no está disponible, cae a la descarga normal. (Pedido de Guillermo 2026-11-22: navegar y descargar le sirve más que subir.)
- [ ] Traversal, symlink fuera del proyecto y `path` no-proyecto → 400/403 sin filtrar rutas absolutas.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-006, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — Guillermo prioriza navegar y descargar sobre subir. Arranca antes de que BL-046 esté integrado: servidor y componente primero, montaje en el marco al integrarse BL-046.
