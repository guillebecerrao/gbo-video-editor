---
id: BL-032
titulo: "Vista de guion S1: Contrato + fixtures"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: propuesto
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/schema.ts", "frameback/docs/PROTOCOL.md", "frameback/src/core/script.ts", "frameback/src/core/script.test.ts", "frameback/src/core/__fixtures__/script/", "frameback/examples/make-demo.mjs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:03}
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

**S2 · Resolución, congelado y API** — M — depende de: S1
toca: `frameback/src/server/prepare.ts`, `frameback/src/core/store.ts`, `frameback/src/core/api.ts`,
`frameback/src/server/app.ts`, `frameback/src/cli/open.ts`, `frameback/src/cli/index.ts`, tests junto a cada uno
- [ ] Dado `<stem>.script.json` válido, cuando `frameback open`, entonces se congela y `review.script.status` es correcto.
- [ ] `--script` re-congela una revisión existente; `--no-script` lo omite; inválido o > 2 MB → warning, sin guion.
- [ ] El bundle incluye `script` y `scriptStatus`; sin guion → `script: null`.
- [ ] `POST` comentario con `target` inexistente → 400 `invalid_target`; con target válido sin tiempo → 201.

**S3 · Superficie del agente** — M — depende de: S1 (S2 para datos reales)
toca: `frameback/src/cli/format.ts`, `frameback/src/cli/watch.ts`, `frameback/src/cli/index.ts`, `frameback/src/core/export.ts`,
`frameback/src/mcp/server.ts`, `frameback/src/core/webhook.ts`, `frameback/docs/INTEGRATION.md`
- [ ] `watch --text`, `list`, `show`, `export md|json` muestran el target; sin tiempo no rompe el formato.
- [ ] `frameback script <reviewDir> [--json]` y `--check <file>` (exit ≠ 0 con errores legibles).
- [ ] MCP `frameback_get_script`; `frameback_get_comment` incluye `target`; instrucciones MCP actualizadas.
- [ ] Webhook: `quote` truncada a 280 chars (test).

**S4 · Carry-over por target** — S — depende de: S1, S2
toca: `frameback/src/core/remap.ts`, `frameback/src/core/store.ts`, `frameback/src/core/remap.test.ts`, `frameback/src/core/review-flow.test.ts`
- [ ] Dada sección `s-hook` presente en v1 y v2 con rangos distintos, cuando se traspasa, entonces `method: target`, `exact` y `time` = nuevo rango.
- [ ] Fragmento `text` con quote ausente en v2 → `clamped`, sin offsets; objeto eliminado → `missing: true`, remap por fuente o `lost`.
- [ ] Comentarios sin target: comportamiento idéntico al actual (tests existentes en verde).

**S5 · Layout** — M — depende de: S1 (tipos)
toca: `frameback/web/src/App.tsx`, `frameback/web/src/styles.css`, `frameback/web/src/components/SplitLayout.tsx` (nuevo),
`frameback/web/src/lib/layout.ts` (nuevo) + test, `frameback/web/src/components/Dialogs.tsx`
- [ ] Modos 1/2/3, divisor por mouse y teclado, ratio acotado, persistencia y fallback si localStorage falla.
- [ ] En modo `script` el audio sigue y el estado del player se conserva al volver.
- [ ] Atajos no interfieren con campos de texto; HelpOverlay actualizado; drawer < 1100 px.

**S6 · Panel de guion (lectura y sync)** — L — depende de: S1 (fixtures/demo); integra con S5
toca: `frameback/web/src/components/ScriptPane.tsx` (nuevo), `frameback/web/src/lib/script-view.ts` (nuevo) + test,
`frameback/web/src/lib/virtual.ts`, `frameback/web/src/styles.css`
- [ ] Render de secciones, directrices, decisiones, direcciones, animaciones intercaladas, transcript por sección.
- [ ] Clic en palabra/sección/animación hace seek; palabra y sección activas resaltadas al reproducir.
- [ ] Seguir cabezal con pausa por scroll manual; reduced motion respetado.
- [ ] Demo de 20 000 palabras: scroll y reproducción sin jank (medido con Performance, < 16 ms/frame).
- [ ] Fallback auto-script, estado vacío y banner `stale` visibles con los fixtures correspondientes.

**S7 · Comentar desde el guion** — M — depende de: S2, S6
toca: `frameback/web/src/lib/anchor.ts` + test, `frameback/web/src/components/Composer.tsx`,
`frameback/web/src/components/CommentsPanel.tsx`, `frameback/web/src/components/ScriptPane.tsx`
- [ ] Comentar sección, fragmento (guion y transcript), animación, directriz, dirección y decisión; el comentario llega con `target` correcto y `time` cuando es derivable.
- [ ] Badges y subrayados; clic en comentario enfoca el objeto; revisión bloqueada muestra el hint.

**S8 · Productor gbo-video** (repo `gbo-video-method`) — M — depende de: S1
toca: `scripts/frameback_script.py` (nuevo), `references/frameback.md`, `references/plan-produccion.md`, `SKILL.md`
- [ ] Desde un proyecto de ejemplo sintético, genera un sidecar que pasa `frameback script --check`.
- [ ] Sin `edit/guion.json` no hace nada; un error no rompe el render; `video.hash` coincide con el de Frameback.

**S9 · Seguridad, smoke e integración** — S — depende de: S1–S8
toca: `frameback/scripts/smoke.mjs`, `frameback/src/server/hardening.test.ts`, `frameback/src/server/share.test.ts`,
`frameback/src/server/share.ts` (texto del aviso), `frameback/README.md`
- [ ] Smoke cubre: open con guion → comentario con target → carry a v2 por target.
- [ ] Ataques: XSS en strings del guion, sidecar > 2 MB, `target` inválido por peer remoto con key → rechazados.
- [ ] Revisión de seguridad registrada en `backlog/revisiones/` antes de cualquier push.


### Decisiones del responsable (2026-11-22) — mandan sobre lo anterior

- **Sidecar propio** (`<stem>.script.json`), con coherencia garantizada: congelado por versión de revisión + huella del video → aviso de desfase.
- **Propuesta en paralelo (nuevo S10):** el guion vigente no se edita durante la revisión, pero el agente puede adjuntar a su respuesta de un comentario una **propuesta puntual** (antes/después de una sección, frase, título de tarjeta o directriz). La UI la muestra en el guion como sugerencia marcada; aceptar = entra en la versión siguiente. Cambios grandes (reestructurar el guion) no llevan propuesta en línea: van en el plan y en la versión siguiente.
- **Orden y versión que se ve (cambia la recomendación de §11.3):** por defecto se muestra **el guion más reciente**, el de la versión de video que se está revisando, en el orden en que aparece en ese video. El guion original o versiones anteriores no se muestran por defecto (con 13 iteraciones el original puede ser inútil). **Nuevo S11:** selector de versiones del guion (v1…vN de la cadena de revisiones, y el guion original previo a grabar si el productor lo entrega) para consultarlas en solo lectura.
- **Direcciones** de grabación/edición visibles al revisor remoto, plegadas.
- **Modo por defecto** `split` 40/60 en escritorio; luego lo recordado por navegador.
- **Mobile (ajuste por EP-003, ya integrado):** en teléfono no hay split: el guion es una pestaña más de la hoja inferior (`Sheet.tsx`) y tocar una sección/palabra salta en el video de arriba. `web/src/lib/layout.ts` ya existe (layout mobile): S5 lo extiende, no lo crea.

**S10 · Propuestas de cambio de guion** — M — depende de: S1, S6, S7
toca: `frameback/src/core/schema.ts`, `frameback/docs/PROTOCOL.md`, `frameback/src/core/store.ts`, `frameback/src/mcp/server.ts`, `frameback/src/cli/index.ts`, `frameback/web/src/components/ScriptPane.tsx`, `frameback/web/src/components/CommentsPanel.tsx`
- [ ] El agente adjunta a un comentario una propuesta `{target, before, after}` (CLI/MCP); validada contra el guion congelado (target existente).
- [ ] La UI muestra la propuesta en su lugar del guion como sugerencia (antes/después) y en la tarjeta del comentario; el revisor la acepta o la comenta; aceptar queda registrado en el comentario (el agente lo ve por watch).
- [ ] El guion vigente no cambia; la propuesta aceptada aparece como decisión en la versión siguiente (fixture v1→v2).
- [ ] Texto de la propuesta escapado (XSS) y limitado de tamaño.

**S11 · Selector de versiones del guion** — S — depende de: S2, S6
toca: `frameback/web/src/components/ScriptPane.tsx`, `frameback/src/core/api.ts`, `frameback/src/server/app.ts`
- [ ] Por defecto, el guion de la versión en revisión; un selector lista v1…vN (cadena `previous`) y "original" si existe.
- [ ] Ver una versión anterior es solo lectura, con un aviso claro de que no es la vigente; no se puede comentar sobre ella; volver a la vigente en 1 toque.
- [ ] Sin versiones anteriores, el selector no aparece.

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
