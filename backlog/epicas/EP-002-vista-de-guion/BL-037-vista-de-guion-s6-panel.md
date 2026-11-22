---
id: BL-037
titulo: "Vista de guion S6: Panel de guion (lectura y sync)"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: L          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/ScriptPane.tsx", "frameback/web/src/lib/script-view.ts", "frameback/web/src/lib/virtual.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-032, BL-036]
asignacion: {carril: null, agente: "bl037", worktree: "../gbo-video-editor-bl037", rama: "feat/bl-037-script-pane"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo revisa el guion junto al video y deja comentarios sobre él que el agente aplica en la versión siguiente", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T11:00}
  - {estado: en-revision, fecha: 2026-11-22T11:17}
  - {estado: en-validacion, fecha: 2026-11-22T11:24}
  - {estado: validado, fecha: 2026-11-22T16:10, por: "Guillermo (prueba 0.2.0 en iPhone y Mac, 2026-11-22)"}
---

## Problema / intención
Parte S6 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S1 (fixtures/demo); integra con S5.

## Resultado esperado

## Criterios de aceptación

- [ ] Render de secciones, directrices, decisiones, direcciones, animaciones intercaladas, transcript por sección.
- [ ] Clic en palabra/sección/animación hace seek; palabra y sección activas resaltadas al reproducir.
- [ ] Seguir cabezal con pausa por scroll manual; reduced motion respetado.
- [ ] Demo de 20 000 palabras: scroll y reproducción sin jank (medido con Performance, < 16 ms/frame).
- [ ] Fallback auto-script, estado vacío y banner `stale` visibles con los fixtures correspondientes.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 342cadd (323 tests, smoke, Playwright 24/24; 20k palabras p95 16,8 ms, 0 long tasks). Cambio aceptado: `split` por defecto también con guion automático (SPEC §6). Captura revisada por el orquestador.
- 2026-11-22 — integrado en main 09f580b (333 tests, smoke; Playwright 24/24 en 2 de 3 corridas: "clicked word is highlighted" falló una vez por tiempos → estabilizar en BL-040).
