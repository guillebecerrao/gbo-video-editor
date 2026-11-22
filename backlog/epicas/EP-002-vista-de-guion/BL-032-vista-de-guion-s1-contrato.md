---
id: BL-032
titulo: "Vista de guion S1: Contrato + fixtures"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/schema.ts", "frameback/docs/PROTOCOL.md", "frameback/src/core/script.ts", "frameback/src/core/script.test.ts", "frameback/src/core/__fixtures__/script/", "frameback/examples/make-demo.mjs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: "1", agente: "bl032", worktree: "../gbo-video-editor-bl032", rama: "feat/bl-032-script-contract"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:03}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T10:33}
  - {estado: en-revision, fecha: 2026-11-22T10:48}
  - {estado: en-validacion, fecha: 2026-11-22T10:50}
---

## Problema / intención
Parte S1 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias en la spec: nada.

## Resultado esperado

## Criterios de aceptación

- [ ] zod `Script`, `Anchor.target` (refine `time || target`), `Review.script`, `CarriedFrom.remap.method += "target"`.
- [ ] PROTOCOL.md §8 "Script sidecar" + anchor target + carry por target, coherente con schema.ts.
- [ ] Fixtures: prewritten, inferred, multi-rango, sección omitida, stale (hash distinto), inválido, solapado.
- [ ] Helpers puros con tests: `parseScript`, `scriptStatus`, `sectionWords`, `deriveRangesFromBeats`, `deriveAutoScript`, `resolveTargetTime`.
- [ ] Dado un comentario v0.1 sin `target`, cuando se parsea, entonces es válido (fixtures existentes en verde).
- [ ] Dado un ancla sin `time` ni `target`, cuando se parsea, entonces falla.
- [ ] `npm run demo:make` genera `final_demo_v1.script.json` sintético válido.

## 10. Riesgos

1. **IDs inestables del productor** → el carry por target degrada a tiempo. Mitigación: regla en PROTOCOL + `--check`
   avisa IDs que cambian respecto del guion de la revisión `previous`.
2. **Desfase guion↔render** (guion escrito para otro render) → banner `stale` + hash; nunca bloquea.
3. **Rendimiento** con transcripts largos y resaltado por frame → virtualización por párrafo y DOM directo (S6).
4. **Rehacer el grid** rompe atajos/foco existentes → S5 aislado, tests de layout, smoke.
5. **Zona caliente** `schema.ts`/`PROTOCOL.md` tocada por varios slices → solo S1 cambia el contrato; los demás
   reportan "CONTRACT CHANGES" si necesitan algo.
6. **Fuga de contenido** vía `--share`/webhook → avisos explícitos y truncado (§8).

## 11. Preguntas abiertas para el responsable (con recomendación)

1. **¿Sidecar propio `<stem>.script.json` o dentro del `timeline.json`?** Recomiendo sidecar propio (ciclo de vida y
   dueño distintos; el timeline sigue genérico).
R.- No sé lo que es un sidecar. Explícame pero sigo la recomendación. Igual si va a estar en paralelo, es importante que se garantice la coherencia.
2. **¿Puede el agente actualizar el guion durante la revisión sin nuevo render (p. ej. registrar una decisión)?**
   Recomiendo no en esta épica: las decisiones entran en la versión siguiente; en caliente se usan reply/plan.
   `--script` queda solo como re-congelado manual.
R.- Podría no editar directamente y que los cambios efectivos queden en la versión siguente, pero quizá sí ofrecer una propuesta de cómo podría quedar, en paralelo? Igual me imagino que depende de si la edición es gigante y cambia todo o si es un cambio puntal. 
3. **¿Orden de secciones: el del guion o el del video final?** Recomiendo el del array del productor (guion previo:
   orden del guion, con omitidas marcadas; inferido: orden del video), sin toggle en v1.
R.- me falta contexto, no entendí bien.
4. **¿Las direcciones de grabación/edición se muestran al revisor remoto?** Recomiendo sí, plegadas por defecto; si
   prefieres privacidad, un flag `--share-hide-directions` sería un slice extra pequeño.
R.- Sí
5. **¿El modo por defecto al abrir con guion es `split`?** Recomiendo `split` 40/60 la primera vez; luego manda lo
   recordado por navegador.
R.- Sí

## Changelog
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-11-21 | Claude (spec-driven-development) | Borrador inicial desde BL-023: contrato `script.json`, `Anchor.target`, loop del agente, UI, productor gbo-video, 9 slices. |
| 0.3 | 2026-11-22 | Orquestador | §11.2 y §11.3 decididos: propuestas puntuales en paralelo (S10) y guion más reciente por defecto con selector de versiones (S11); ajuste mobile. |
| 0.2 | 2026-11-22 | Orquestador | Respuestas de Guillermo a §11: (1) sidecar propio, con coherencia garantizada (congelado por versión + huella del video → aviso de desfase); (4) direcciones visibles al revisor remoto, plegadas; (5) `split` 40/60 por defecto. Pendientes de confirmar: (2) propuesta de cambio de guion en paralelo, sin editar el vigente; (3) orden de secciones (explicado con ejemplo). |

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 3fdaffe (282 tests, smoke 7/7; contrato aditivo, schemaVersion 1; PROTOCOL §8). Revisado por el orquestador (schema y diff). Decisiones de S1 en SPEC §3. Toca guardas mínimas en store/remap/export/app y web para `time` opcional: los demás slices parten de este commit.
