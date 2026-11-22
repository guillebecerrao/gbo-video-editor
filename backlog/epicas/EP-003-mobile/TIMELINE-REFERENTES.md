# EP-003 — Referentes de timeline y revisión en el teléfono (vertical)

> Fecha: 2026-11-21 · Insumo de diseño para la UI mobile de revisión de Frameback (ver `AUDITORIA.md`).
> Pregunta: cómo resuelven las mejores apps de video el timeline y el feedback anclado al tiempo en un teléfono vertical, y qué copiar.
> Leyenda: **[F]** = sale de una fuente listada al final · **[I]** = inferido u observación de uso común sin documentación oficial encontrada.
> Límite: no se instaló ni se probó ninguna app. Filestage y Wipster no se investigaron (sin fuentes útiles sobre mobile).

## 1. Comparación

| App | Proporción vertical (preview / timeline / herramientas) | Cabezal | Gestos | Comentarios / marcadores | Dibujo | Evitar ediciones accidentales | Transcripción como navegación |
|-----|------|------|------|------|------|------|------|
| **CapCut** | Preview arriba ~45-50 %, timeline multipista ~30-35 %, barra de herramientas abajo [I] | **Fijo al centro**, el timeline se desplaza debajo; auto-scroll al reproducir sin opción de apagarlo (foro no oficial) [F/I] | Pellizco = zoom del timeline [F]; tocar clip = seleccionar y mostrar Split/Delete abajo [F]; pellizco en el preview con clip seleccionado = escala el clip (otro gesto, mismo dedo) [F] | No tiene (es editor) | No | La guía oficial recomienda acercar el zoom antes de cortar para no partir un frame antes o después [F] | Captions automáticos como pista aparte [I] |
| **Instagram Edits** | Similar a CapCut; herramientas cambian según haya clip seleccionado o no [F] | No documentado; en uso, fijo al centro [I] | Pellizco = zoom [F]; tocar = resaltar clip y mostrar opciones [F]; mantener presionado + arrastrar = reordenar [F] | No | No | "Deshacer" fijo sobre el timeline [F]; crítica: muchas pestañas, funciones difíciles de encontrar [F] | Captions automáticos; editarlos es difícil según una reseña [F] |
| **TikTok** | Timeline minimal en pantalla "Ajustar clips"; texto con su propia barra [F] | Handles de trim, no cabezal protagonista [F] | Arrastrar handles de los extremos para recortar [F]; texto → "Set duration" → barra con handles [F] | No | No | Cambios en una pantalla aparte que se confirma con ✓ [F] | No |
| **YouTube Shorts** | Desde oct-2025: una vista con clips, overlays y audio juntos [F] | No documentado | Tocar Edit o deslizar hacia arriba abre el timeline [F]; arrastrar = recortar/reordenar; zoom para precisión [F] | No | No | Timeline escondido hasta que se pide (deslizar hacia arriba) [F] | No |
| **Premiere (iPhone)** | Multipista, pistas ilimitadas y keyframes en el timeline (notas de versión 2025-26) [F] | No documentado; fijo al centro [I] | **Mantener presionado para seleccionar** y luego arrastrar para mover [F] | No | No | Selección por long-press: el toque simple no mueve nada [F] | Captions automáticos [I] |
| **LumaFusion (iPhone)** | Preview + biblioteca arriba, timeline multipista abajo [I] | Fijo al centro [I] | Pellizco = zoom (y alejar para ver todo) [F]; **deslizar sobre el preview = avanzar/retroceder 1 frame** [F] | Marcadores de timeline [I] | No | — | No |
| **VN / InShot** | Igual que CapCut: preview arriba, timeline abajo [I] | Fijo al centro [I] | Pellizco, tocar para seleccionar [I] | No | No | — | No |
| **Descript (navegador del teléfono)** | Desde feb-2026: abrir el proyecto, ver la transcripción, reproducir, revisar y compartir; los botones de edición se ocultan [F] | — | — | No menciona comentarios en mobile [F] | No | **Modo solo revisión**: lo que no funciona en mobile se esconde [F] | **Sí**: la transcripción es la vista principal [F] |
| **Frame.io (iOS)** | Player arriba, scrubber abajo, lista de comentarios; tocar el video = pantalla completa; girar = pantalla completa [F] | **Móvil**: se arrastra el cabezal sobre una barra con miniatura precisa al frame [F] | Pellizco = zoom **del video** [F]; doble toque izq./der. = saltar (10 s por defecto, configurable a 1-30 frames/s/min) [F]; mantener presionado = 2× [F]; deslizar el video = siguiente asset [F] | Tocar la caja de comentario **pausa** y ancla al frame actual [F]; reloj = comentario global [F]; tocar un comentario = saltar al frame [F]; filtros y orden por timecode [F]. **Sin rangos y sin poder ajustar el tiempo en iOS** [F] | Formas + color + deshacer/rehacer [F]; **pin** tocando el frame, se mueve con long-press [F] | El dibujo vive en el comentario, no toca el archivo [F] | No |
| **Dropbox Replay** | Web; no hay doc de app mobile [F] | — | Rango = **Shift + arrastrar el cabezal** (escritorio) [F] → no traduce a táctil [I] | Rango visible sobre el timeline; no se puede cambiar después de publicar [F] | Sí, pero en un rango aparece solo al inicio [F] | — | No |
| **Vimeo Review** | Página de revisión compatible con mobile [F] | — | Tocar un frame para dejar una nota con timecode [F] | Notas con timecode; se importan como marcadores en Premiere [F] | No documentado [F] | Modo presentación sin comentarios [F] | No |

## 2. Patrones recurrentes

1. **Preview arriba, timeline abajo, herramientas al pie** — CapCut, Edits, VN, InShot, LumaFusion, Premiere [I salvo Edits F]. El pulgar trabaja en el tercio inferior.
2. **Cabezal fijo al centro con timeline que se desliza** — todos los editores (CapCut [F/I], Edits, Premiere, LumaFusion, VN [I]). Sirve para precisión de frame con zoom: el dedo nunca tapa el punto de edición.
3. **Cabezal móvil sobre una barra completa** — los reproductores de revisión (Frame.io [F], Vimeo [I]). Muestra todo el video y los marcadores de un vistazo; menos preciso, pero suma la miniatura del frame al arrastrar [F].
4. **Pellizco = zoom del timeline** — CapCut, Edits, LumaFusion, Shorts [F]. En Frame.io el pellizco hace zoom del *video* [F]: según el contexto, el mismo gesto hace cosas distintas.
5. **Toque = seleccionar o mostrar, no actuar** — Edits, CapCut [F]. Las acciones destructivas o pesadas piden long-press (Premiere, Edits reordenar [F]) o una pantalla de confirmación (TikTok ✓ [F]).
6. **Comentar pausa y ancla al frame actual** — Frame.io [F], Vimeo [F]. El tiempo sale del cabezal, no se escribe.
7. **Saltos por doble toque y velocidad con long-press** — Frame.io [F] (patrón de YouTube/Instagram [I]).
8. **Paso de frame con gesto sobre el preview** — LumaFusion [F].
9. **Timeline a pedido** — Shorts (deslizar hacia arriba [F]), Descript mobile (solo revisión [F]), Frame.io (scrubber mínimo [F]).
10. **Pin + dibujo sobre el frame dentro del comentario** — Frame.io [F], Replay (web) [F].

## 3. Antipatrones (evitar)

- **Rango con modificador de teclado** (Shift+arrastrar, Replay [F]): no existe en táctil.
- **Sin rangos ni ajuste del tiempo en mobile** (Frame.io iOS [F]): justo lo que Frameback necesita para cortes y transiciones.
- **Dibujo de un rango visible solo en el primer frame** (Replay [F]): confunde al agente sobre qué abarca la región.
- **Auto-scroll al reproducir sin forma de apagarlo** (CapCut, foro [F/I]): pierdes la vista al reproducir para revisar.
- **Muchas pestañas o herramientas escondidas** (crítica a Edits [F]); **captions difíciles de editar** (Edits [F]).
- **Toque en un bloque = acción pesada**: hoy Frameback abre el composer y pausa (hallazgo 11 de `AUDITORIA.md`).
- **Mismo gesto con dos significados en la misma zona** (pellizco en el preview = escalar clip vs. zoom, CapCut [F]).
- **Muchas pistas apiladas en 393 px** con etiquetas anchas (hallazgo 10 de la auditoría).

## 4. Recomendación para Frameback (vertical) — [I], síntesis propia sobre lo anterior

**Principio:** Frameback es un **revisor**, no un editor. Se copia la *navegación* de los editores (cabezal fijo, pellizco,
filmstrip) y el *modelo de comentario* de Frame.io (pausar y anclar, pin, dibujo), y se añade lo que a Frame.io iOS le falta: rangos táctiles.

**Layout por defecto, reel 9:16 (iPhone 393×852):**
- **Video arriba, ~50 % del alto** (≈ 240×426 px centrado). Tocar = play/pausa; botón para pantalla completa con capas de región.
- **Mini-mapa** a todo el ancho bajo el video (24 px visibles, área táctil de 44 px): duración completa, marcadores de comentarios
  (los abiertos en color, los resueltos en gris) y tramo visible del strip. Tocar = saltar. Es el modelo Frame.io.
- **Strip de timeline** (~22 % del alto): regla + filmstrip de cortes (miniaturas por foto/clip) + franja de comentarios.
  **Cabezal fijo al centro** con timecode a frame encima. Una pista extra opcional (ver abajo).
- **Barra de acción al pie** (zona del pulgar): `Comentar` (primario), `Rango`, `Región`, contador de la ronda → hoja de comentarios.
- **Hoja inferior** deslizable (cerrada / media / completa) con pestañas **Comentarios · Transcripción**. Abierta a medias, se encoge el video, no el strip.

**Layout 16:9 en vertical:** video a todo el ancho (393×221) → sobra alto: el strip y la hoja a media altura quedan visibles a la vez.
**Teléfono horizontal (ambos formatos):** video a pantalla completa con mini-mapa y botones superpuestos; strip y hoja como capas a pedido.

**Gestos (ninguno edita):**
- Arrastrar el strip en horizontal = scrub con miniatura en el preview; **inercia, pero frena en cortes y comentarios** (imán suave).
- Pellizco sobre el strip = zoom (de clip completo a nivel frame). Pellizco sobre el video = zoom del video solo en pausa.
- **Tocar un bloque** (corte, caption, palabra, comentario) = saltar a su inicio y resaltarlo; **nunca** abre el composer.
- Doble toque izq./der. del video = −/+ 1 s (configurable a 1 frame). Mantener presionado el video = 2×.
- En pausa, deslizar sobre el video = ±1 frame (LumaFusion), salvo en modo Región.
- Reproducir: el strip sigue al cabezal; si el usuario lo arrastra durante la reproducción, se pausa el seguimiento hasta soltar.

**Crear comentarios:**
- **Momento:** `Comentar` pausa y ancla al frame del cabezal (Frame.io). El composer es una hoja fija sobre el teclado; el chip
  de tiempo se puede **ajustar a ±1 frame** (lo que Frame.io iOS no deja).
- **Rango:** `Rango` fija la entrada en el cabezal y aparecen dos handles (44 px) en el strip; mover el strip lleva la salida.
  Atajo: con un bloque resaltado, `Rango` toma sus bordes ("este corte", "esta caption", "esta transición" = ±N frames alrededor del corte).
- **Región:** `Región` congela el frame y activa una capa con `touch-action: none`: **tocar = pin**, **arrastrar = rectángulo**; handles de 44 px.
  En un rango, la región se dibuja en el frame de entrada y la ficha dice "durante todo el rango" o "solo aquí" (evita el defecto de Replay).
- Tipos de objetivo (corte / transición / caption / b-roll) se infieren del bloque resaltado y se muestran como chip editable.

**Pistas opcionales** (una a la vez, chip `+ pista` sobre el strip; recuerda la elección por formato):
Captions · Palabras · B-roll · Hablantes · Movimiento · Waveform. Por defecto: **reel de fotos/clips → ninguna** (filmstrip ya muestra los cortes);
**entrevista → Waveform + Hablantes** combinados en una franja. Etiquetas como iconos de 24 px, no columnas de 128 px.

**Transcripción:** pestaña de la hoja, con resaltado palabra a palabra y auto-scroll que se apaga al tocar (modelo Descript mobile).
Tocar una palabra = saltar. **Mantener presionado y arrastrar sobre palabras = seleccionar → "Comentar rango"** (el rango sale de los tiempos de las palabras).
En entrevistas es la navegación principal; en reels de fotos queda vacía o con las captions.

**Seguridad:** no hay operaciones de edición en mobile; los borradores de comentario se guardan solos; deshacer el último comentario
desde una toast; "Enviar ronda" con confirmación y resumen (n comentarios, n rangos, n regiones).

## 5. Fuentes

- Frame.io, comentar y player en la app iOS: https://help.frame.io/en/articles/9105536-commenting-and-the-player-page-on-the-ios-app
- Frame.io legacy (iOS): https://support.frame.io/en/articles/1252484-commenting-and-the-player-page-on-the-ios-app
- Frame.io V4, player y comentarios (pins anclados): https://blog.frame.io/2024/05/28/frame-io-v4-features-player-and-commenting/
- Frame.io V4 vs legacy (anclados solo en V4): https://help.frame.io/en/articles/9084073-frame-io-v4-legacy-feature-comparison
- Frame.io v3.5, comentarios de rango (web): https://www.videomaker.com/news/frame-io-v3-5-adds-range-based-comments/
- Dropbox Replay, feedback y rangos: https://help.dropbox.com/view-edit/dropbox-replay-feedback · https://learn.dropbox.com/self-guided-learning/dropbox-replay-guide
- Vimeo, páginas de revisión: https://vimeo.com/blog/post/how-to-make-most-out-video-review-pages · https://vimeo.com/blog/post/vimeo-review-tools
- Descript, changelog 10-feb-2026 (mobile): https://feedback.descript.com/changelog/release-roundupfebruary-10th-2026
- Instagram Edits: https://buffer.com/resources/how-to-use-instagram-edits/ · https://about.fb.com/news/2025/04/introducing-edits-streamlined-video-creation-app/ · https://manychat.com/blog/our-review-of-edits-instagram-s-video-editing-app/
- CapCut, tutoriales: https://www.capcut.com/resource/capcut-tutorial-for-beginners · https://primalvideo.com/video-creation/editing/capcut-video-editing-tutorial/
- CapCut, auto-scroll con cabezal centrado (foro no oficial): https://www.capeditcut.com/community/capcut-pro/new-timeline-automatic-scrolling-feature/
- YouTube Shorts, timeline (oct-2025): https://www.searchenginejournal.com/youtube-upgrades-shorts-editor-with-timeline-view/558140/ · https://support.google.com/youtube/answer/13380879
- TikTok, editor (Ads help) y "Set duration": https://ads.tiktok.com/help/article/how-to-edit-your-assets-in-the-tiktok-video-editor · https://sproutsocial.com/insights/how-to-edit-tiktok-videos/
- Premiere en iPhone: https://helpx.adobe.com/au/premiere/mobile/manage-clips/rearrange-clips.html · https://helpx.adobe.com/premiere/mobile/whats-new/release-notes.html
- LumaFusion (App Store, paso de frame): https://apps.apple.com/app/id1062022008 · zoom: https://www.techradar.com/computing/websites-apps/im-a-pro-video-editor-and-i-couldnt-live-without-this-app
