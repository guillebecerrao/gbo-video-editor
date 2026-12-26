---
id: BL-090
titulo: "Plantilla con subcarpeta por pieza: entregas/<pieza>/ (+ anteriores/) y final/<pieza>/"
tipo: historia
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/project.ts", "frameback/src/core/chain.ts", "frameback/src/core/adopt.ts", "frameback/src/server/projects.ts", "frameback/src/server/files.ts", "frameback/src/server/finals.ts", "frameback/web/src/components/AppShell.tsx", "frameback/web/src/components/FilesView.tsx", "frameback/web/src/components/ApproveFinalDialog.tsx", "frameback/docs/PROTOCOL.md", "backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md"]
depende_de: []
asignacion: {carril: null, agente: "bl090", worktree: "../gbo-video-editor-bl090", rama: "feat/bl-090-subcarpeta-pieza"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: long form con varios reels; cada uno con subcarpeta para descargar rápido", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T18:34}
  - {estado: aprobado, fecha: 2026-11-22T18:41, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T18:41}
  - {estado: en-revision, fecha: 2026-11-22T19:12}
  - {estado: en-validacion, fecha: 2026-11-22T19:12, por: "orquestador: integrado 2a4a355, 1138 tests, smoke 26/26, Playwright verdes, e2e multi-pieza y adopt sintético"}
---

## Problema / intención

De un long form salen varios reels. Con la vitrina plana (`entregas/`, `entregas/anteriores/`, `final/`) Guillermo no
encuentra rápido qué bajar de cada pieza. Decisión: **cada pieza tiene siempre su subcarpeta**, también con una sola.

## Resultado esperado

```
entregas/<pieza>/              versión vigente de la pieza + sus assets (covers, thumbs, post, variantes, sidecars) y su review/<stem>/
entregas/<pieza>/anteriores/   versiones previas (+ sus sidecars y review/<stem>/)
final/<pieza>/                 finales aprobados (copia de Frameback); final/<pieza>/.previous/<iso>/ lo desplazado
```
`<pieza>` = `reel` | `yt` | `feed` | `<formato>-N-slug` (la parte de pieza de `parseAssetName`). Una sola fuente de
verdad para resolver el layout: `core/project.ts` (`DEFAULT_LAYOUT`, `resolveLayout`, `pieceDirs`, `locateShowcase`,
`classify`).

## Criterios de aceptación

- [x] C1 Layout: `DEFAULT_LAYOUT.previous` = `anteriores` (relativo a la carpeta de pieza); un manifiesto viejo con
      `previous: "entregas/anteriores"` sigue válido y se normaliza a `anteriores`. `pieceDirs(layout, "reel-1-hook")`
      = `entregas/reel-1-hook`, `entregas/reel-1-hook/anteriores`, `final/reel-1-hook`. Test unitario.
- [x] C2 Clasificación: `entregas/<p>/<…_p_vNN>` → `current`; `entregas/<p>/anteriores/<…>` → `previous`;
      `final/<p>/<…_p_final>` → `final`; nombre cuya pieza no coincide con la carpeta, `_final` fuera de `final/`,
      sub-carpetas sin pieza (`entregas/muestras/…`) o más profundas → `unclassified` con razón; `review/` y
      `final/<p>/.previous/` → `hidden`. Test unitario con cada caso.
- [x] C3 Compatibilidad plana (decisión: **plano = legacy de plantilla, se sigue leyendo**): un `_vNN` directo en
      `entregas/` sigue `current`, en `entregas/anteriores/` `previous`, un `_final` directo en `final/` `final`.
      El fixture plano `2026-11-20_ia_entrevista-calle` sigue pasando sus tests. `adopt` sobre un proyecto ya adoptado
      con archivos planos responde `already_adopted` + aviso `flat_layout` (no migra; mover a mano). Test.
- [x] C4 Reviewables/Revisar (BL-086): se listan los videos de `entregas/<p>/` y `entregas/<p>/anteriores/` y las
      revisiones `entregas/<p>/review/<stem>/` y `entregas/<p>/anteriores/review/<stem>/`; la lista de Revisar se agrupa
      por pieza (encabezado por pieza; sin pieza → "Other videos"). Test de servidor + e2e.
- [x] C5 Archivos: los accesos Final y En revisión traen `pieces` (subcarpetas de pieza existentes) y la UI muestra
      chips de pieza que abren `entregas/<p>/` o `final/<p>/`. Test de servidor + e2e.
- [x] C6 Cadena (BL-074/075): tras archivar vNN con su review a `entregas/<p>/anteriores/`, `next`/`previous` y
      `resolvePreviousReviewDir` se resuelven por nombre buscando en `entregas/<p>/` y `entregas/<p>/anteriores/`
      (más las carpetas planas legacy). Test.
- [x] C7 Finales (BL-051): aprobar copia a `final/<p>/<…_final.ext>` (+ `.srt`), lo desplazado va a
      `final/<p>/.previous/<iso>/`, el puntero del manifiesto apunta a `final/<p>/…`; un final plano viejo del mismo
      artefacto (puntero o mismo nombre en `final/`) se desplaza también a `final/<p>/.previous/<iso>/`. Test.
- [x] C8 Adopt (BL-052/053): el plan mueve a `entregas/<p>/` (vigente) y `entregas/<p>/anteriores/` (resto), cada uno
      con sidecars y `review/<stem>/`; pieza = la del nombre convencional, o del prefijo legacy cuando no es ambiguo
      (`reel_vN` → `reel`; `reel_madre_vN` → `reel`), si no se retiene con aviso `no_piece` (o `ambiguous_piece` si dos
      bases distintas caen en la misma pieza); covers legacy sin pieza van a la única pieza del plan si hay una sola.
      Subcarpetas de `entregas/` que no son de pieza (`entregas/muestras/`) quedan intactas y sin colisión. `planHash`
      conserva su semántica (estable en el mismo disco, cambia si cambia un origen). Apply + undo byte-exacto. Test.
- [x] C8b Adopt con `final/<pieza>/` hecho a mano (caso real entrevista: `final/reel/final_reels_v11.mp4`, cover, `.srt`,
      versión solo voz, fuera de convención): plan y apply lo dejan intacto (byte a byte), sin colisión, sin `mkdir final`,
      `finals: {}`; aviso `final_by_hand` (no bloquea) que explica cómo registrarlo luego (aprobar como final una versión
      con nombre convencional en `entregas/<pieza>/` —lo que ocupe el nombre final se mueve a `.previous/`— o renombrar a
      mano a `…_<pieza>_final.<ext>`, que se ve como final pero sin puntero). Test + e2e.
- [x] C9 SPEC §4 y PROTOCOL §9 (layout, clasificación, ejemplos, punteros `finals`) actualizados.
- [x] C10 Verificación: `npm ci && npm run typecheck && npm test && npm run build && smoke` verde; e2e con el binario en
      fixtures temporales (multi-pieza `yt` + `reel-1-hook` + `reel-2-consejo`; copia sintética tipo entrevista con
      `entregas/muestras/`): adopt dry-run → apply → undo byte-exacto.

## Fuera de alcance

- Migrar automáticamente proyectos ya adoptados con layout plano (se leen; mover a mano o en otro ítem).
- Renombrar nombres legacy (`reel_v6.mp4`): adopt nunca renombra.
- Cambios en gbo-video (deliver.py / plantilla): pedido externo.

## Preguntas abiertas

- Ninguna bloqueante.

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: long form con varios reels; cada uno con subcarpeta para descargar rápido).
- 2026-11-22 — toca: SPEC §4 y PROTOCOL §9 (layout), classify/discover/reviewables (project.ts), adopt (plan+apply), finals (BL-051), chain (BL-074/075), Files accesos, y pedido externo a gbo-video (deliver.py/plantilla). Espera el detalle de Guillermo (¿subcarpeta también con una sola pieza?).
- 2026-11-22 — Guillermo: sí, subcarpeta siempre (también con una sola pieza). Aprobado.
- 2026-11-22 — construido en `feat/bl-090-subcarpeta-pieza`. Compatibilidad: el layout plano se sigue leyendo (no se migra; `adopt` avisa `flat_layout`). Adopt: pieza del nombre o del prefijo legacy, `no_piece`/`ambiguous_piece` retienen; `entregas/muestras/` y `final/<pieza>/` hechos a mano intactos (`final_by_hand`). Verificación: typecheck, 1073 tests, build, smoke 20/20; e2e con el binario (multi-pieza, BL-086, BL-051 adaptado, adopt tipo entrevista apply+undo byte-exacto). Nota: el enlace `previous` del bundle sigue siendo por nombre convencional (los nombres legacy `reel_vN` no lo muestran; ya era así antes).
- 2026-11-22 — decisión del orquestador: proyectos con layout plano 0.4.x quedan legibles y no se migran con adopt (no existe ninguno real; 0.4.0 estuvo viva horas y la entrevista se adoptó directo a por pieza). Si aparece uno, se agrega.
