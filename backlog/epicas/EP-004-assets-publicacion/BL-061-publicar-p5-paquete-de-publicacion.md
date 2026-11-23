---
id: BL-061
titulo: "Publicar P5: paquete de publicación con estado y descarga"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/package.ts", "frameback/src/server/package.test.ts", "frameback/src/server/app.ts", "frameback/web/src/components/PublishView.tsx", "frameback/web/src/components/PackageStrip.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-058, BL-051]
asignacion: {carril: null, agente: "bl061", worktree: "../gbo-video-editor-bl061", rama: "feat/bl-061-paquete"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo baja en un paso todo lo final de una pieza para publicarlo", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:51}
  - {estado: en-revision, fecha: 2026-11-22T21:08}
  - {estado: en-validacion, fecha: 2026-11-22T21:08, por: "orquestador: integrado b898208, tests y smoke verdes"}
---

## Problema / intención
Parte P5 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§4, §6 y P5 de §7); la spec es autoritativa. Dependencias: BL-058, BL-051.

## Resultado esperado

## Criterios de aceptación

- [ ] Franja por pieza con ✓ final / ◐ en proceso / — sin producir para video, subtítulos, thumb 16:9, cover 9:16, cover 4:5 y texto; cada chip navega a su visor.
- [ ] `Bajar paquete` entrega un zip (store) en streaming solo con archivos de `final/` de la pieza; nombres saneados (test zip slip).
- [ ] Solo owner/local; reviewer → 403. Pieza sin finales → botón deshabilitado con explicación.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — criterio adicional (decisión de Guillermo): al aprobar una variante como final, el nombre en `final/` no lleva la letra de la variante.
