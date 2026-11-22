---
component: ep-002-vista-de-guion
type: tool
version: 0.1
status: draft
agent_role: architect
last_sync: 2026-11-21
depends_on: [frameback-protocol-v1, gbo-video]
origen: BL-023 (pedido de Guillermo desde el uso real, 2026-11-21) · modo construcción directa, sin nodo OST
---

# EP-002 · Vista de guion — Spec de refinamiento

## 1. Contexto y propósito

Frameback hoy muestra video + timeline + comentarios anclados a tiempo. El agente editor (gbo-video u otro) piensa el
video como **guion**: secciones con propósito, directrices gráficas, decisiones, animaciones y la voz final. Ese guion
no llega a Frameback (BL-023, hallazgos: `guion.md` libre sin tiempos ni IDs, decisiones dispersas, `Anchor.time`
obligatorio, panel fijo de 392px). Propósito: que el revisor **lea el guion de esa versión del video junto al video,
salte con un clic y comente sobre el guion**, y que el agente reciba ese feedback por los canales existentes.

## 2. Decisiones fijadas (del responsable, no se reabren)

- Flujo: guion previo a grabar (con directrices de grabación/edición) **o** guion inferido tras grabar. v1 → revisión
  → el guion evoluciona versión a versión.
- Propiedad: **el agente es dueño del guion y de las decisiones**; Frameback es interfaz (muestra el guion de ESA
  versión y canaliza feedback). Formato agnóstico, documentado en `PROTOCOL.md`; gbo-video es el productor de referencia.
- Guion **solo lectura** + comentarios. Anclas: sección, fragmento de texto (guion o transcript), animación/directriz,
  decisión.
- Layout: dividido con divisor arrastrable, guion a pantalla completa, video a pantalla completa; se recuerda por
  usuario. Clic en guion/transcript → seek.
- Contenido por sección: título/propósito, directrices y decisiones, transcript palabra a palabra del video final con
  la palabra actual resaltada, animaciones descritas ubicadas donde ocurren.
- Épica completa, construida en slices verificables, validada junta.
- Reglas de `backlog/PERFIL.md`: gbo-video funciona sin Frameback y viceversa; nada personal en `frameback/`; revisión
  de seguridad para todo lo que toque red. (Nota: PERFIL lista la zona caliente como `frameback/packages/core/src/schema.ts`;
  la ruta real es `frameback/src/core/schema.ts`.)

## 3. Contrato del artefacto (recomendación)

**Recomendado: sidecar propio `<stem>.script.json`** junto al video, escrito por el agente al renderizar, ya resuelto a
tiempo del video final, y **congelado** por revisión en `review/<stem>/script.json` (igual que `timeline.json`).

Alternativas descartadas: (a) sección `script` dentro de `<stem>.timeline.json`: un solo archivo, pero acopla un formato
genérico de pistas a un concepto editorial y obliga a reescribir el timeline para registrar decisiones; (b) secciones
como pista `segments` del timeline: pierde directrices, decisiones y texto.

Reglas del contrato:
- Tiempos en segundos del video final. Una sección puede tener **varios rangos no contiguos** (`ranges[]`); sin rangos =
  sección no ubicada (p. ej. escrita pero cortada: `omitted: true`). Rangos de secciones distintas no se solapan
  (si se solapan: warning; la palabra va a la primera sección en orden).
- `ranges` es autoritativo. Si falta y hay `beats`, Frameback deriva los rangos uniendo los ítems de `cuts` cuyo
  `meta.beat` esté en `beats` (warning `ranges derived from beats`).
- **El transcript no se duplica**: las palabras de una sección son las de la pista `words` del timeline congelado cuyo
  centro cae en sus rangos. Sin pista `words`, la sección se muestra sin transcript.
- IDs estables entre versiones (responsabilidad del productor): `^[a-z0-9][a-z0-9._-]{0,63}$`, únicos por documento.
  Prefijos recomendados `s-`, `g-`, `d-`, `a-`, `r-`.
- `guidelines`, `decisions`, `animations` y `directions` son listas de nivel superior con `section` opcional (`null` =
  global): evita duplicar y permite anclar por ID. Las animaciones se ubican por tiempo.
- `kind` de animación es string abierto con valores conocidos `card | lower_third | title | chapter | zoom | punch |
  broll | caption | end_card | sfx | other` (icono por defecto si no se conoce): evita churn del schema.
- `version` entero que el agente incrementa en cada render entregado; `scriptId` estable para el video.
- Detección de desfase: `video.hash` = mismo algoritmo que `VideoFingerprint.hash` (sha1 de los primeros + últimos
  64 KB). Estado congelado `review.script.status`: `ok` (hash coincide), `stale` (hash distinto, o sin hash y duración
  difiere > 0.5 s del video), `unverified` (sin hash ni duración). `stale` se muestra igual, con banner persistente.
- Límite de tamaño 2 MB; inválido → se ignora con warning (como un sidecar de timeline inválido) y se usa el fallback.
- Strings son **texto plano** (saltos de línea permitidos). Nunca HTML ni Markdown renderizado.

```jsonc
// final_v2.script.json  (schemaVersion 1)
{
  "schemaVersion": 1,
  "kind": "frameback.script",
  "scriptId": "demo-video", "version": 2,
  "source": "prewritten",                    // prewritten | inferred
  "producer": { "name": "gbo-video", "version": "1.4.0" },
  "createdAt": "2026-11-21T12:00:00.000Z",
  "video": { "file": "final_v2.mp4", "duration": 92.4, "hash": "<sha1 first+last 64 KB>" },
  "title": "Why reviews take three rounds", "summary": "One-line intent of the piece",
  "sections": [
    { "id": "s-hook", "title": "Hook", "purpose": "Stop the scroll with the cost of a bad round",
      "ranges": [ { "start": 0, "end": 6.4 } ], "beats": ["HOOK"],
      "text": "Every review round costs you a day.", "omitted": false },
    { "id": "s-problem", "title": "Problem", "purpose": "Name the pain",
      "ranges": [ { "start": 6.4, "end": 30.1 }, { "start": 71.0, "end": 74.2 } ], "beats": ["PROBLEM"], "text": null },
    { "id": "s-aside", "title": "Aside", "purpose": "Cut in v2", "ranges": [], "omitted": true, "text": "…" }
  ],
  "guidelines": [ { "id": "g-palette", "section": null, "text": "Two accent colors max; captions bottom third" } ],
  "decisions": [
    { "id": "d-001", "section": "s-hook", "text": "Open on the face, no title card", "status": "active",
      "origin": { "review": "final_v1", "comment": "c-0003" }, "since": 2, "supersedes": null }
  ],
  "animations": [
    { "id": "a-lt-1", "section": "s-hook", "kind": "lower_third", "label": "Name + role",
      "text": "Host · Video editor", "start": 1.2, "end": 4.8 }
  ],
  "directions": [ { "id": "r-1", "section": "s-problem", "kind": "recording", "text": "Medium shot, eyes upper third" } ]
}
```
Campos opcionales (`purpose`, `text`, `beats`, `summary`, `producer`, `video.hash`, `origin`, `supersedes`, `end`):
los escritores emiten `null`, los lectores aceptan omisión (regla vigente del protocolo). `decisions[].status`:
`proposed | active | superseded | rejected`. `directions[].kind`: `recording | editing`.

**Resolución y congelado:** al crear la revisión: `--script <file>` explícito → `<dir>/<stem>.script.json` → ninguno.
Se congela a `review/<stem>/script.json` y `review.script = { file, sourceFile, sourceMtime, status, warnings }`
(campo opcional nuevo en `Review`). `frameback open <video> --script <file>` sobre revisión existente re-congela
(advisory, como `--timeline`). `--no-script` desactiva.

**Fallback sin guion (Frameback sin gbo-video):** función pura `deriveAutoScript(timeline)` (no se congela):
secciones = corridas consecutivas de `cuts` con el mismo `meta.beat` (sin beat: una sección por bloque de ~60 s de
cuts, o una sola "Transcript" si solo hay `words`); IDs `auto-<n>`; animaciones = ítems de `motion` y `broll` del
timeline; `source: "auto"` en la UI. Sin timeline ni guion: estado vacío con enlace a `PROTOCOL.md` §8. Con guion
del productor, la UI muestra solo `script.animations` (no mezcla pistas del timeline).

**Decisiones tomadas en S1 (BL-032, 2026-11-22)** — contrato vigente en `frameback/src/core/schema.ts` + `PROTOCOL.md` §8:
1. **Orden de video garantizado por Frameback:** al congelar, las secciones se ordenan por el inicio de su primer rango
   ubicado (estable); una sección omitida/no ubicada queda tras la que la precedía en el array del productor; warning
   `sections reordered to their order in the video`. Aplica la decisión del 2026-11-22 aunque el productor se equivoque.
2. **`ranges` ausente/null ≠ `[]`:** ausente/null → se deriva de `beats` si hay timeline; `[]` → no ubicada. La copia
   congelada es el documento **resuelto** (rangos derivados escritos, orden de video, campos desconocidos descartados).
3. **`scriptStatus`:** sin hash y con duraciones que coinciden → `unverified` (una duración no es identidad); solo
   `ok` con hash igual. Hash validado como sha1 hex (40).
4. **Integridad = error:** ids únicos en todo el documento (un solo namespace), `section` inexistente invalida el
   guion. `supersedes` desconocido es solo warning (puede apuntar a una versión anterior). `source: "auto"` está en el
   enum (auto-script) pero un sidecar no puede usarlo (`scriptId: "auto"`, `version: 1` en el auto-script).
5. **Texto plano y límites:** se rechazan caracteres de control salvo `\t \n \r`; títulos/labels 300, textos medios
   5 000, `text` de sección 50 000; máx. 1 000 secciones, 5 000 ítems por lista, 500 rangos y 50 beats por sección;
   archivo ≤ 2 MB. `kind` de animación = slug `^[a-z0-9_-]{1,40}$`.
6. **Opcionales extra** (no listados arriba): `createdAt`, `since`, `video.duration` y las cuatro listas (= `[]`).
   `video.file` es informativo.
7. **`Anchor.target`:** `field` obligatorio en `text`; `quote` obligatorio en `text`/`transcript`; `field`/`offsets`
   solo en `text`; `region` **y `frame`** prohibidos sin `time`. Helper `validateTarget` = regla del 400
   `invalid_target` de S2.
8. **`time` opcional** obligó a tolerar su ausencia fuera de los archivos de S1 (sin cambiar el comportamiento con
   tiempo): `store.ts` (ordena sin tiempo al final, `eventSummary` incluye `target`), `remap.ts` (ancla sin tiempo →
   intacta, `identity/exact`, hasta S4), `export.ts` (`--:--.--`), `server/app.ts`, y en web `App.tsx`,
   `CommentsPanel.tsx`, `Dialogs.tsx`, `MobileTimeline.tsx`, `lib/anchor.ts`, `lib/comments.ts`.
9. **S11:** versiones anteriores = cadena `review.previous` (cada revisión congela su `script.json`; nada embebido).
   Guion original = campo opcional `original` dentro del sidecar (mismo formato de contenido, namespace propio, sin
   tiempos ni anclas): sin rutas a otros archivos (sin path traversal) y congelado con cada versión.
   `review.script` agrega `scriptId` y `version` para listar versiones sin abrir cada archivo.
10. **S10:** forma ya en el schema (reservada, nadie la escribe aún): `agent.proposal = {revision, target, before,
    after, at}` y `human.acceptedProposal = {revision, at}`. S10 solo agrega escritura (p. ej. `AgentPatch`) y validación.

## 4. Extensión del ancla (`Anchor.target`)

```ts
Anchor = {
  time?: TimeSpan,                // ahora opcional SOLO si hay target; regla: time || target
  /* frame, region, entity, source, transcript: sin cambios */
  target?: {
    kind: "section" | "text" | "transcript" | "animation" | "decision" | "guideline" | "direction",
    id: string,                   // id del objeto; para text/transcript, el id de la sección
    field?: "title" | "purpose" | "text",   // solo kind=text
    quote?: string,               // texto citado (≤ 500 chars), para text/transcript
    offsets?: { start: number, end: number },  // UTF-16 en `field`, solo kind=text
    label?: string,               // p. ej. "Hook" o "Lower third · Name + role"
    scriptVersion?: number | null,           // null si auto
    missing?: boolean             // tras carry: el objeto ya no existe en esta versión
  }
}
```
- **Compatibilidad:** schemaVersion sigue en 1 (cambio aditivo). Comentarios viejos válidos. `time` se rellena
  **siempre que sea derivable**: sección → su primer rango (span); animación → su span; transcript → span de las
  palabras seleccionadas; text/decision/guideline/direction con sección ubicada → rango de la sección. Se omite solo
  si no hay tiempo (global, sección omitida). Consumidores externos deben tolerar `time` ausente si hay `target`.
- No se agregan categorías: la UI sugiere `motion` (animation), `element` (guideline), `other` (resto); `target`
  ya dice que es sobre el guion.
- El servidor valida en `POST/PATCH` que `target` exista en el guion congelado (o en el auto-derivado) → si no,
  400 `invalid_target`; `quote`/`offsets` dentro de límites; `region` prohibida si no hay `time`.
- **watch/list/show/export:** `--text` muestra `§s-hook "quote"` (o `decision d-001`) en lugar del timecode cuando
  no hay tiempo; el `summary` de eventos incluye `target`; export Markdown agrega `- Script: <kind> <id> (<label>) ·
  v<scriptVersion>`; comentarios sin tiempo se ordenan al final, por orden de sección.
- **Carry-over v1→v2:** si hay `target` y el objeto (`kind`+`id`) existe en el guion congelado de v2 →
  `remap.method: "target"` (nuevo valor del enum), `time` re-derivado del objeto en v2, `scriptVersion` actualizado;
  para `text` se re-busca `quote` en el campo: encontrada → `exact` con offsets nuevos; no → offsets descartados,
  ancla queda en la sección, `clamped`. Si el objeto no existe → se intenta el remap por fuente actual con `time`;
  `target.missing = true`; status `lost` si tampoco hay tiempo. `transcript` usa el remap por fuente (como hoy) y
  re-apunta `id` a la sección de v2 que contiene el tiempo nuevo. Auto-script: siempre remap por tiempo.
- **Decisiones de borde (S4):** (a) auto-script = `target.scriptVersion` null → remap por tiempo, el target no se toca.
  (b) Si el guion congelado de v2 está `stale` (o no hay guion), no se usa: remap por tiempo y el target queda igual
  (sus rangos no describen ese video). (c) Objeto presente pero sin lugar en el corte (omitida/global): se quita
  `time` (y `frame`/`region`/`entity`), `exact`, el target sigue. (d) `transcript` cuyo tiempo nuevo no cae en
  ninguna sección de v2: `target.missing = true`. (e) `text`: la quote se busca literal (`indexOf`) en el campo; sin
  quote o campo vacío → `clamped`. (f) Objeto eliminado y sin tiempo: `method: target`, `lost`, `missing: true`.

## 5. Loop del agente

1. Al renderizar vN el agente escribe `<stem>.script.json` (version N). `frameback open` lo congela.
2. Cada comentario llega igual que hoy (`watch --json` / `frameback_wait_for_events`) con `target` en el summary.
   Para ver lo que vio el revisor: `frameback script <reviewDir> [--json]` o MCP `frameback_get_script` (guion congelado).
3. Estados, `plan`, `reply`, `needs_info` y `thread` **sin cambios**. Un comentario sobre una decisión se trata como
   pedido de cambio de esa decisión.
4. **Registro de decisiones (en la próxima versión, no en caliente):** comentario aceptado que fija un criterio →
   en vN+1 una decisión `active` con `origin: {review: vN, comment: id}`; comentario que revierte una decisión → la
   vieja pasa a `superseded`, la nueva lleva `supersedes`; rechazada → `declined` con reply, y opcionalmente decisión
   `rejected` para que no vuelva. Frameback enlaza `origin` al comentario (o a su copia traspasada vía `carriedFrom`).
5. Frameback nunca escribe el guion. Sin Frameback, el sidecar es inofensivo.
6. `frameback script --check <file>` valida un sidecar contra el schema (para cualquier productor).

## 6. Comportamiento de UI

**Layout** (`frameback.layout` en localStorage = por navegador/usuario, incluidos revisores remotos; try/catch):
- Modos `video` (actual), `split`, `script`. Default: `split` si hay guion o auto-script con secciones; si no, `video`.
- `split`: columnas `[guion ratio] [divisor 8px] [video] [comentarios 392px]`; timeline debajo, ancho completo.
  `ratio` 0.25–0.75 (default 0.4). Divisor `role="separator"` `aria-orientation="vertical"` `aria-valuenow`,
  arrastre con pointer capture, teclado ←/→ (±2%) con foco en el divisor, doble clic = default.
- `script`: guion + comentarios; el `<video>` **sigue montado** (oculto) y se muestra una barra de transporte compacta
  sticky (play/pausa, timecode, volver a split). Timeline oculto.
- < 1100 px: comentarios pasan a drawer superpuesto (toggle `p`); < 760 px: `split` cae a `script`/`video` apilados.
- Atajos nuevos (sin chocar con los actuales space/k/j/l/m/i/o/x/r/c/?): `1` video, `2` split, `3` script, `[`/`]`
  divisor ±5%, `f` seguir/no seguir cabezal, `p` panel de comentarios. `c` con selección en el guion = comentar
  selección. Se agregan al HelpOverlay.

**Panel de guion** (orden = `sections[]`):
- Cabecera global: título, resumen, `source` (Prewritten / Inferred / Auto), `version`, banner `stale`/warnings,
  directrices globales y decisiones globales.
- Por sección: título + timecodes de cada rango (clic → seek), propósito, directrices, decisiones (status como chip;
  `superseded` atenuadas; `origin` enlaza al comentario), direcciones de grabación/edición (plegadas por defecto),
  texto del guion, transcript, y animaciones intercaladas en el transcript en su tiempo (chip con kind + label + span;
  clic → seek). Rangos múltiples: transcript concatenado en orden de rango con separador visual. `omitted`: sección
  atenuada "Not in this cut", sin seek.
- Sección activa = la que contiene el tiempo actual (borde/indicador). Palabra actual resaltada: búsqueda binaria
  sobre los inicios (reusar `indexTrack` de `web/src/lib/virtual.ts`), actualización por `requestAnimationFrame`
  cambiando clase solo en la palabra previa y la actual (sin re-render de React por frame).
- Seguir cabezal: con `f` activo y reproduciendo, la palabra actual se mantiene visible; un scroll manual pausa el
  seguimiento 3 s. `prefers-reduced-motion` → scroll sin animación.
- Clic en palabra → seek a `word.start`; en sección → inicio de su primer rango; en animación → su `start`.
- Virtualización: unidad = párrafo (corte en pausa > 1 s o puntuación final, máx. ~60 palabras); ventana por
  alturas medidas/estimadas; objetivo 20 000 palabras con scroll fluido y < 16 ms por frame al reproducir.
- Accesibilidad: `<article>` con `h2` por sección; palabras como texto con clic delegado (no un botón por palabra);
  párrafos enfocables (Enter = seek al inicio del párrafo); sin `aria-live` en el transcript; foco visible.

**Comentar desde el guion:** botón "Comment" en cada sección, animación, decisión, directriz y dirección; selección de
texto dentro de un mismo campo/sección muestra un botón flotante "Comment on selection" (selección que cruza
secciones se recorta a la sección inicial con aviso). El composer recibe `target` (+ `time` derivado, no editable;
herramienta de región deshabilitada si no hay tiempo). Comentarios en el guion: badge con conteo en la cabecera de
sección e ítems; fragmentos subrayados. Clic en un comentario con `target` → scroll + destello del objeto y seek si
hay tiempo. Revisión bloqueada (no `reviewing`) → mismos botones con el hint actual de bloqueo.

## 7. Cambios en gbo-video (productor de referencia, opcional)

- Nueva fuente editable por el agente: `edit/guion.json` (estructura en términos de beats, no de tiempos: secciones,
  propósito, texto, directrices, decisiones, direcciones, animaciones referenciadas a props de Remotion).
  - **Guion previo:** se crea en fase 1 junto a `guion.md` (`source: prewritten`); las direcciones vienen del
    plan de producción (`[ZOOM]`, `[B-ROLL: T4]`, tabla de tomas).
  - **Guion inferido:** se crea en fase 5 con el guion reverso/estrategia (`source: inferred`).
- Nuevo `scripts/frameback_script.py`: tras el render final (después de Remotion), resuelve a tiempo del video final:
  rangos de sección desde los `beat` del `edl.json` + duraciones de segmento (misma lógica que
  `write_frameback_timeline`), animaciones desde los props de Remotion (`splits`, `lowerThird`, `titleCard`, `end`,
  `chapters`, `cards`, `beats`, `lowerThirds`, `hook`, `topic`, `tags`, `panels`; ya en tiempo de salida) y `punch`
  del EDL; calcula `video.hash`; escribe `<salida>.script.json`. Solo corre si existe `edit/guion.json`; errores se
  informan y no rompen el render.
- Con cada ronda: actualizar decisiones en `edit/guion.json` desde los comentarios aplicados/declinados, `version`+1.
- Docs: `references/frameback.md` (cuándo y cómo), `references/plan-produccion.md` (IDs estables de sección),
  `SKILL.md` (mención de una línea). Sin Frameback todo sigue igual.

## 8. Seguridad y privacidad

- El guion (decisiones, direcciones, texto) es contenido más sensible que el timeline. Con `--share` viaja a revisores
  remotos dentro del bundle (`GET /api/reviews/:rid`, ya permitido): **no se agrega ruta nueva** a la allowlist de
  `src/server/share.ts`. Actualizar el aviso de `--share` y la doc: "the script sidecar is visible to anyone with the link".
- Webhooks: el summary de `comment.created/updated` incluye `target` con `quote` truncada a 280 chars; documentar que
  el texto citado del guion sale a la URL del webhook.
- Render solo como texto (React escapa; prohibido `dangerouslySetInnerHTML`/Markdown con HTML). Frameback nunca usa
  `video.file` del guion para leer archivos (sin path traversal); solo lee `<stem>.script.json` o `--script`.
- Límite 2 MB y validación zod antes de servir. Revisión de seguridad + pruebas de ataque (XSS en strings, sidecar
  gigante, `target` inválido vía API remota) antes de cualquier push, según PERFIL.
- `frameback/` no lleva datos personales: fixtures y demo con contenido sintético.

## 9. Slices (orden; después de S1 corren en paralelo, máx. 4 carriles)

Verificación de cada slice: `cd frameback && npm run typecheck && npm test` (+ `npm run build && npm run smoke` en S9).

**S1 · Contrato + fixtures** — M — depende de: nada
toca: `frameback/src/core/schema.ts`, `frameback/docs/PROTOCOL.md`, `frameback/src/core/script.ts` (nuevo),
`frameback/src/core/script.test.ts` (nuevo), `frameback/src/core/__fixtures__/script/` (nuevo), `frameback/examples/make-demo.mjs`
- [ ] zod `Script`, `Anchor.target` (refine `time || target`), `Review.script`, `CarriedFrom.remap.method += "target"`.
- [ ] PROTOCOL.md §8 "Script sidecar" + anchor target + carry por target, coherente con schema.ts.
- [ ] Fixtures: prewritten, inferred, multi-rango, sección omitida, stale (hash distinto), inválido, solapado.
- [ ] Helpers puros con tests: `parseScript`, `scriptStatus`, `sectionWords`, `deriveRangesFromBeats`,
      `deriveAutoScript`, `resolveTargetTime`.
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
- [ ] Dada sección `s-hook` presente en v1 y v2 con rangos distintos, cuando se traspasa, entonces `method: target`,
      `exact` y `time` = nuevo rango.
- [ ] Fragmento `text` con quote ausente en v2 → `clamped`, sin offsets; objeto eliminado → `missing: true`,
      remap por fuente o `lost`.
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
- [ ] Comentar sección, fragmento (guion y transcript), animación, directriz, dirección y decisión; el comentario
      llega con `target` correcto y `time` cuando es derivable.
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
