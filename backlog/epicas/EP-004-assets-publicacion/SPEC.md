---
component: ep-004-assets-publicacion
type: tool
version: 0.1
status: draft
agent_role: architect
last_sync: 2026-11-22
depends_on: [frameback-protocol-v1, ep-002-vista-de-guion, ep-006-navegacion-y-carpetas]
origen: EP-004 (respuestas R.- de Guillermo, 2026-11-21/22; EP-006 PROPUESTA §4.3 y decisiones) · modo construcción directa, sin nodo OST
---

# EP-004 · Publicar: covers, thumbnails y texto del post — Spec

## 1. Propósito

Revisar e iterar covers/thumbnails y el texto del post **con el mismo patrón que el video**: visor + comentarios
anclados + enviar ronda → el agente produce vNN+1 (o variantes). Y tener a mano el paquete para publicar (Guillermo
publica; publicar desde Frameback queda fuera). Formatos: thumbnail YouTube 16:9, cover Reels/TikTok 9:16, cover feed 4:5.

## 2. Decisiones fijadas

- La primera versión la produce el agente (gbo-video u otro), opcionalmente ya con variantes; Frameback muestra,
  canaliza feedback y permite **pedir variantes**. Frameback no genera imágenes ni texto.
- Covers y texto tienen **contador de versiones propio** por artefacto (no siguen al video). Nombres según EP-006 §4:
  `<base>_<formato>_cover-9x16[_<variante>]_vNN.jpg`, `…_thumb-16x9_…`, `…_cover-4x5_…`, `…_post_vNN.md`.
- "Final" por artefacto con **Aprobar como final** de EP-006 (N9); no se duplica.
- Vive en la sección **Publicar** del marco de EP-006 (`/p/<path>/publish/<piece>[/covers?f=9x16|/text]`).

## 3. Contrato (extiende, no bifurca)

- **Revisión de asset:** `Review.subject` opcional nuevo: `{kind:"video"}` (default; ausente = video, compatible) |
  `{kind:"image-set", artifact:"cover-9x16"|"cover-4x5"|"thumb-16x9", variants:[{id:"a", file, fingerprint}]}` |
  `{kind:"post", file, fingerprint}`. Una revisión por **artefacto + versión** (todas sus variantes). Directorio:
  `entregas/review/<base>_<formato>_<artefacto>_vNN/` (PROTOCOL §1 aplicado al stem sin variante). Cadena `previous`
  por contador propio. Campos de video (`timeline`, `script`, waveform) ausentes en assets.
- **Ancla: se reutiliza `Anchor.target` de EP-002** (`ScriptTarget` en `schema.ts`): se agregan kinds
  `image` (id = artefacto, `variant` requerido; `region` permitida **sin `time`** solo con este kind) y `copy`
  (id = bloque de plataforma `instagram|tiktok|youtube-title|youtube-description|…`, `quote` requerido, `offsets`
  opcional, mismas reglas que `kind:text`). La regla `time || target` no cambia. Nada de un segundo tipo de ancla.
- **Texto del post `_post_vNN.md`:** Markdown restringido: un bloque por `## <plataforma>`; cuerpo = texto plano
  (se muestra tal cual, sin renderizar Markdown); límite 64 KB. Parser puro en `frameback/src/core/post.ts`.
- **Pedido de variantes:** `Comment.request` opcional `{kind:"variants", count:1..6, basedOn?: variantId}`; el agente lo
  ve por `watch`/MCP como cualquier comentario. **Elegir variante:** `review.choice = {variant, at}` vía
  `POST /api/reviews/:rid/choice` (acción de revisión: permitida al reviewer). Evento `choice.set`.
- PROTOCOL §10 "Publishing assets". Cambio aditivo, `schemaVersion` sigue en 1.

## 4. UI

- **Paquete de publicación** (franja superior por pieza): `Video ✓ final · Subtítulos ✓ · Thumb 16:9 ◐ v03 ·
  Cover 9:16 ✓ · Cover 4:5 — · Texto ◐ v02` (✓ final, ◐ en proceso, — sin producir), cada chip lleva a su visor.
  **Bajar paquete**: zip (store, sin compresión) de los finales de la pieza; en teléfono iOS, lista para guardar uno a
  uno (Web Share de EP-005).
- **Covers:** selector de formato; variantes de la versión vigente **lado a lado a la misma altura**; arrastrar =
  región, tocar = punto (composer actual; ancla `target{kind:image, id, variant}` + `region`). **Vista feed**: cada
  variante a tamaño real de feed (thumb 16:9 a 320 px de ancho; 9:16 a 1/3 de ancho de grilla; 4:5 con recorte de
  grilla 1:1 superpuesto) con zonas seguras. ★ Elegir variante (una por artefacto). Preset de composer "Pedir
  variantes" (count). Selector de versión ▾ (anteriores solo lectura, sin comentar). Teléfono: grilla 2 columnas;
  tocar abre a pantalla completa con la hoja de comentarios (patrón EP-003).
- **Texto del post:** un bloque por plataforma con contador de caracteres (límites conocidos: IG 2 200, TikTok 2 200,
  YouTube título 100, descripción 5 000; excedido = aviso, no bloqueo) y **Copiar** por bloque. Selección = comentario
  `target{kind:copy}`. Propuesta antes/después: reutiliza S10 de EP-002 cuando exista (fuera de este lote).
- **Enviar ronda** de Publicar envía cada revisión de asset con comentarios (una llamada `submit` por revisión).
- Vacíos: "El agente aún no produce covers para esta pieza" (+ en EP-005, "Pedir primera versión"). Archivo de
  variante faltante → placeholder "missing file" sin romper la grilla. Imagen > 40 MB o formato no soportado → aviso.

## 5. Agente

`frameback open <cover-o-post>` abre/crea la revisión de asset (las variantes se detectan por nombre). `watch --text`
muestra `cover-9x16/b [region]` o `copy instagram "quote"`; `list/show/export` y MCP incluyen `target`, `request` y
`choice`. Sin Frameback, los nombres y archivos son inofensivos.

## 6. Seguridad

- Reviewer puede ver las imágenes y el texto de **la revisión que tiene** (rutas nuevas en la allowlist:
  `GET /media/:rid/asset/:variant`, `POST /api/reviews/:rid/choice`); nada del árbol del proyecto.
- Imágenes servidas solo si `jpg|png|webp` por extensión **y** magic bytes; `svg` nunca. Texto del post como texto
  plano. Zip del paquete: solo archivos de `final/` del proyecto, nombres saneados, streaming (sin buffer completo),
  owner/local. Ataques: XSS en texto/nombres, svg disfrazado, zip slip, `variant` inexistente.

## 7. Slices (lote `publicar-1`)

| Slice | Qué | Tamaño | Depende de |
|---|---|---|---|
| P1 | Contrato: `Review.subject`, kinds `image`/`copy`, `request`, `choice`, `post.ts`, PROTOCOL §10, fixtures | M | N1 (EP-006), BL-041 (zona caliente `schema.ts`) |
| P2 | Servidor: abrir/congelar revisión de asset, servir variantes, choice, cadena previous | M | P1, N2 |
| P3 | Covers UI: lado a lado, regiones, vista feed, ★, selector de versión | M | P2, N4 |
| P4 | Texto del post UI: bloques, contadores, copiar, comentar fragmento | M | P2, N4 |
| P5 | Paquete de publicación: franja de estado + bajar zip | M | P2, N9 |
| P6 | Superficie del agente: open/watch/list/show/export/MCP para assets | M | P1, P2 |
| P7 | Seguridad, ataques y smoke de Publicar | S | P2–P6 |

Externo: gbo-video produce covers/thumbs/texto con contador propio, nombres EP-006, formato `_post_vNN.md`, y atiende
`request: variants` (ver `../EP-006-navegacion-y-carpetas/PEDIDO-gbo-video.md`).

## 8. Preguntas abiertas

1. **¿El texto del post se aprueba como final por bloque o entero?** Recomiendo entero (un archivo = un final).

## Changelog
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-11-22 | Claude (spec-driven-development) | Spec inicial: revisión de assets con ancla reutilizada de EP-002, UI de Publicar, 7 slices. |
