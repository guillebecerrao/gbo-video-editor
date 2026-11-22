---
id: BL-070
titulo: "Remoto R6: bajar al carrete con la hoja de compartir"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: aprobado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/lib/shareFile.ts", "frameback/web/src/lib/shareFile.test.ts", "frameback/web/src/components/FilesView.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-048]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo guarda el video final en Fotos desde Frameback", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
---

## Problema / intención
Parte R6 de `backlog/epicas/EP-005-remoto/SPEC.md` (§7 y R6 de §9); la spec es autoritativa. Dependencias: BL-048.

## Resultado esperado

## Criterios de aceptación

- [ ] Con `navigator.canShare({files})` abre la hoja de compartir con el archivo; sin soporte o > 500 MB → descarga directa.
- [ ] Cancelar la hoja no muestra error; fallo de red → reintento.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
