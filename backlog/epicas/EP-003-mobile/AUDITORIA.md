# EP-003 — Auditoría mobile de la revisión (BL-025)

> Fecha: 2026-11-21 · Alcance: UI web de revisión de Frameback 0.1.2 (`frameback/web/`) y el flujo `--share tailscale`.
> Método: revisión estática de CSS y componentes, más render real del demo (`examples/demo`, 33 s, 7 pistas, 82 palabras)
> con Playwright 1.64.1: WebKit (iPhone 15, iPhone 15 Pro Max horizontal, iPad mini) y Chromium (Pixel 7 vertical y horizontal).
> Toques con `touchscreen.tap`; arrastres táctiles reales solo en Chromium (CDP `Input.dispatchTouchEvent`).
> Capturas y métricas: `<scratch>/mobile-audit/shots/*.png` y `metrics.json`, donde `<scratch>` =
> `/private/tmp/claude-501/-Users-agenticops-claude-work-video-creation-gbo-video-editor/de098bfd-5762-485a-9e14-269040b9b120/scratchpad`.
> No se cambió código del producto.

## Veredicto

**Hoy no se puede revisar desde un teléfono.** En vertical el video mide **63×55 px** (iPhone 15) y el panel de comentarios
**tapa los botones Play, Comment y Region**: Playwright no pudo tocarlos ("panel intercepts pointer events"). En horizontal
el escenario del video mide **0 px** de alto (iPhone 15 Pro Max) o 17 px (Pixel 7): se oye, pero no se ve.
Lo único que funciona en un teléfono es leer comentarios, responder al agente y enviar la ronda ("Process review"),
y hasta eso con fricción (página desbordada en horizontal, zoom de iOS al escribir).
**En iPad mini (768 px) la vista es usable**: se reproduce, se comenta, se marca un punto y se envía. Faltan el dibujo de rectángulos con el dedo y los objetivos táctiles.
El acceso (link con key, cookie) **sí funciona** en WebKit; el problema es llevar el link al teléfono y conservarlo.

## Hallazgos por severidad

| # | Sev. | Qué pasa | Dispositivo | Evidencia | Recomendación |
|---|------|----------|-------------|-----------|---------------|
| 1 | bloqueante | Un solo breakpoint (≤1100 px) que mantiene el grid de 2 columnas con el panel de 330 px fijo. En 393 px el video queda en una columna de 63 px | iPhone 15, Pixel 7 | `iphone15-01-load.png`, `pixel7-01-load.png`; `styles.css:109-115`, `:461-464` | Breakpoint mobile (≤ 700 px o `pointer: coarse` + ancho) con una sola columna: video arriba, panel en hoja inferior |
| 2 | bloqueante | La columna de controles (63 px) se desborda bajo el panel: Play, Comment y Region quedan debajo del panel y no reciben toques | iPhone 15, Pixel 7 | `metrics.json` (`playErr`, `commentErr`: "panel intercepts pointer events"); `iphone15-03-composer.png` | Barra de controles mobile propia, a todo el ancho, con solo lo esencial |
| 3 | bloqueante | En horizontal: topbar 50 + controles 93-135 + timeline (mín. 200) ≥ alto de la pantalla (360-380), así que el escenario queda en 0-17 px. El composer abre, pero sin textarea visible | iPhone 15 Pro Max horiz., Pixel 7 horiz. | `iphone15promax-land-04-composer-typed.png`; `App.tsx:23-26` (`autoHeight` mín. 200) | En horizontal: video a pantalla completa con controles superpuestos; timeline y panel como capas que se abren a pedido |
| 4 | bloqueante | La página es más ancha que el viewport (`scrollWidth` 550 en 393). Chrome agranda el viewport de layout a 551 px (todo se ve reducido) y en iOS la página se arrastra de lado. "Process review" queda fuera de pantalla (x=444) | iPhone 15, Pixel 7 | `metrics.json` (`scrollW`, `processBtn`); `iphone15-05-timeline-range.png` (página corrida); `TopBar.tsx:28-51` | Topbar mobile: nombre + estado + menú; los contadores pasan al panel; "Process review" al pie de la hoja de comentarios |
| 5 | alto | No se puede dibujar un rectángulo con el dedo: `.frame-layer.drawing` no declara `touch-action: none`, así que el navegador toma el gesto y llega `pointercancel`. Un toque (punto) sí funciona | Pixel 7 (verificado); iOS por la misma regla, sin verificar | `metrics.json` pixel7 `regionPtr`: `pointerdown → pointercancel`; `styles.css:189`; `Player.tsx:81-111` | `touch-action: none` en la capa de dibujo y en `.region-rect.draft` y los handles; probar en iOS real |
| 6 | alto | Los handles para ajustar la región miden 11 px y los marcadores de comentarios del timeline 10-12 px: imposible tocarlos con precisión | todos | `styles.css:210`, `:446-447`; `metrics.json` (~140 controles < 24 px por pantalla) | Área táctil ≥ 44 px (pseudo-elemento invisible) en handles, marcadores, `.chip-x` y `.card-foot .icon-btn` |
| 7 | alto | Textareas a 13 px: iOS Safari hace zoom al enfocarlas (< 16 px) y con `body { overflow: hidden }` cuesta volver | iPhone (regla conocida de iOS, no reproducible en emulación) | `metrics.json` `textareaFont`/`replyFont` = 13px; `styles.css:42`, `:294-296` | `font-size: 16px` en inputs/textarea/select con `pointer: coarse` |
| 8 | alto | Llevar el link al teléfono: se imprime en la terminal del Mac (URL larga con key de 32 caracteres) sin QR ni copia fácil. Cada `open` nuevo genera otra key y obliga a reenviarla | flujo share | `share.log` (salida de `open --share`); `share.ts:220-223` | Imprimir un QR en la terminal y exponer el link desde la UI local ("Abrir en el teléfono"). Relacionado: BL-020 |
| 9 | alto | La cookie vive en el navegador donde se abrió el link. Tras el redirect, la URL de la barra ya no trae la key: copiarla a otro navegador, a un webview o a "Agregar a inicio" da **401** | iPhone 15 (WebKit) | `share-iphone15-02-fresh-jar-no-key.png`; prueba: cookie `HttpOnly; SameSite=Lax`, recarga OK, cookies nuevas → 401; `app.ts:134-140` | Decir en la página 401 "abre el link original en Safari/Chrome". Evaluar un manifest con `start_url` que conserve el acceso sin exponer la key |
| 10 | medio | El timeline ocupa ~45 % del alto (297-344 px) con un margen de 128 px para etiquetas (1/3 del ancho en 393 px) y 9 pistas. El zoom solo existe con slider o Ctrl+rueda, sin pellizco | iPhone 15, Pixel 7 | `iphone15-01-load.png`; `Timeline.tsx:13`, `:104-124`; `App.tsx:23-26` | En mobile, timeline compacto: regla + comentarios + 1 pista elegible, margen ≤ 56 px, pellizco para zoom |
| 11 | medio | Tocar un bloque del timeline (corte, caption, palabra) abre el composer y pausa: es fácil dispararlo por accidente al intentar desplazar o buscar | táctil | `Timeline.tsx:432-437`, `App.tsx:210-216` | En `pointer: coarse`, tocar = buscar en el tiempo + resaltar; comentar = acción explícita |
| 12 | medio | Divisor `.tl-grip` de 8 px sin `touch-action`: el arrastre se cancela (`pointercancel`) tras ~20 px | Pixel 7 | `metrics.json` `grip` 344→365 + `pointercancel`; `styles.css:386`, `Timeline.tsx:205-221` | En mobile, alturas fijas por modo en vez de divisor libre. Si se mantiene: área de 24-44 px y `touch-action: none` |
| 13 | medio | Todo está pensado para teclado: atajos `C/I/O/R/X/J/K/L`, pistas `<kbd>` en botones, "⌘↵ send · Esc cancel", estado vacío que pide "press C", popovers que cierran con `mouseleave`/`mousedown`. Los `<kbd>` se ven superpuestos sobre el panel | todos los táctiles | `iphone15-01-load.png` (R/C flotando); `Player.tsx:229-232`; `Composer.tsx:113`; `CommentsPanel.tsx:136-141`; `Timeline.tsx:155`; `TopBar.tsx:61` | Ocultar `kbd` y pistas de teclado con `hover: none`; textos alternativos ("Toca Comentar"); botones In/Out visibles en mobile |
| 14 | medio | Ayuda "Keyboard shortcuts": grid de 2 columnas cortado a 393 px, y su contenido no aplica en táctil | iPhone 15 | `iphone15-10-help.png`; `styles.css:360-363` | En táctil, reemplazar por una ayuda de gestos de 1 columna |
| 15 | medio | Sin `viewport-fit=cover` ni `env(safe-area-inset-*)`: en horizontal con notch/isla los controles quedan bajo la isla o la barra de inicio. Las toasts usan `right/bottom: 16px` fijos | iPhone horiz. | `web/index.html:5`; `styles.css:369` | `viewport-fit=cover` + paddings con `env(safe-area-inset-*)` en topbar, controles y hojas |
| 16 | medio | Teclado virtual: el composer vive dentro del panel con scroll interno. Con `100%` de alto y `overflow: hidden`, el teclado tapa Send y el textarea (iOS no reduce el layout viewport) | iPhone (inferido, sin verificar) | `styles.css:38-45`, `:335-338` | Composer como hoja fija abajo que sigue a `visualViewport` (`resize`); probar en iOS real |
| 17 | bajo | `preload="auto"` descarga el video entero por datos móviles; en iOS se ignora en parte | todos | `Player.tsx:54` | `preload="metadata"` cuando la conexión es remota o `pointer: coarse` |
| 18 | bajo | Sin pantalla completa ni Picture-in-Picture propios: en iOS el video inline (`playsInline`) no tiene salida a pantalla completa desde la UI | iPhone | `Player.tsx:50-58` | Botón de pantalla completa del contenedor (no del `<video>`, para conservar las capas de región) |
| 19 | bajo | Las regiones se dibujan sobre `frame-layer` posicionada con `containedRect`. Funciona en iPad (punto 50,40 OK), pero con un video vertical 9:16 en un teléfono vertical la caja queda bien y en horizontal queda angosta | iPad mini | `ipadmini-06-region.png` | Mantener `containedRect`; validar con un demo vertical |
| 20 | bajo | Rendimiento: con 82 palabras no hay problema. El waveform se vuelve a dibujar en cada scroll y el LOD denso empieza en 300 ítems. Un teléfono de gama media con miles de palabras no está probado | — | `Timeline.tsx:338-366`, `:392` | En mobile, ocultar la pista de palabras por defecto y limitar el DPR del canvas a 2 |

Lo que ya funciona en táctil: `.ruler-track` tiene `touch-action: none` y el arrastre crea un rango (Pixel 7, `pixel7-05-timeline-range.png`).
También funcionan `playsInline`, la carga del video (H.264, `readyState 4` en WebKit y Chromium), la región por toque (iPad), el modal "Process review" (cabe en 393 px, `iphone15-09-process-modal.png`) y el flujo de link → cookie → redirect sin key.

## Jobs-to-be-done mobile y su estado hoy

| Job | Teléfono vertical | Teléfono horizontal | iPad mini |
|-----|-------------------|---------------------|-----------|
| Ver una versión | No: video de 63 px y Play inaccesible (se puede tocar el video, pero mide 63×55) | Solo audio (escenario de 0-17 px) | Sí |
| Comentar en un momento | No: botón Comment tapado por el panel | Parcial: abre el composer pero el textarea no cabe | Sí |
| Marcar una región | No | No | Punto: sí. Rectángulo: no verificado en WebKit, roto en Chromium |
| Responder al agente / verificar | Sí, con fricción (zoom iOS, objetivos de 24 px) | Difícil (panel de 110-130 px de alto) | Sí |
| Enviar la ronda | Sí, pero el botón está fuera de pantalla y hay que arrastrar la página | Sí | Sí |

## Dirección de layout mobile

Principio: **un modo por vez y el video siempre primero**. En el teléfono se revisa sobre todo para ver, marcar momentos y contestar preguntas.
La edición fina (timeline de 9 pistas) queda en el escritorio.

**Vertical (≤ 700 px):**
```
┌────────────────────────┐ topbar 44: ‹nombre v1 ▾›  ● Live  ⋯
│        VIDEO 16:9      │ ancho completo, toque = play/pausa, capas de región
├────────────────────────┤
│ ◀1s  ▶  1s▶   00:09+22 │ controles 48 (sin velocidad ni mute: van al menú ⋯)
│ ▬▬▬▬●▬▬▬◆▬▬◆▬▬▬▬▬▬▬▬▬ │ mini-timeline: regla + marcadores de comentarios (44 alto)
├────────────────────────┤
│ [Comentarios 3][Guion][Covers]   ← tabs de la hoja inferior (BL-023/BL-024)
│  tarjetas…             │ hoja con 3 alturas: peek / media / completa
├────────────────────────┤
│ [＋ Comentar aquí] [Enviar ronda] │ barra fija, respeta safe-area
└────────────────────────┘
```
- "Comentar aquí" abre el composer como hoja fija sobre el teclado (sigue a `visualViewport`), con chips de ancla y un botón "Marcar en el cuadro" que activa el dibujo sobre el video. El video queda visible arriba.
- Categoría, acción y prioridad pasan a una fila de chips colapsada ("Más opciones"). En mobile el texto es lo único obligatorio.

**Horizontal (teléfono):** video a pantalla completa con controles superpuestos que se esconden solos. Un botón "Comentarios" abre una hoja lateral derecha de ~40 % del ancho sobre el video. Sin timeline, solo una barra de progreso con marcadores.

**Tablet (701-1100 px):** el layout actual con el panel en 330 px, pero timeline compacto por defecto, objetivos de 44 px y `touch-action` corregido.

**Para BL-023 (guion | video):** en escritorio, divisor vertical movible. En mobile **no hay split**: el guion es otra tab de la misma hoja inferior y tocar una sección busca ese tiempo en el video de arriba (mismo patrón que tocar un comentario). En horizontal, el guion es la hoja lateral. Conviene diseñar la hoja inferior como contenedor genérico de "paneles" desde el primer slice, para no rehacer el grid dos veces (riesgo 5 de BL-023).
**Para BL-024 (thumbnails/covers):** grilla de 2 columnas en la hoja (o pantalla completa al expandirla). Tocar un cover lo abre a pantalla completa con el mismo composer (comentario anclado a imagen + región, sin tiempo). Esto exige el ancla sin `time` que BL-023 también necesita.

## Slices candidatos

| Slice | Toca | Criterios de aceptación verificables |
|-------|------|--------------------------------------|
| M1 — Layout mobile de una columna (vertical) | `frameback/web/src/styles.css`, `frameback/web/src/App.tsx`, `frameback/web/src/components/TopBar.tsx`, `frameback/web/src/components/Player.tsx` | En 390×844 (WebKit y Chromium): `scrollWidth == innerWidth`; video ≥ 390 px de ancho; Play, Comentar y Enviar ronda tocables (`locator.tap()` sin intercepción); escritorio ≥ 1101 px sin cambios en capturas |
| M2 — Horizontal: video primero | `frameback/web/src/styles.css`, `frameback/web/src/App.tsx`, `frameback/web/src/components/Player.tsx` | En 932×430 y 863×360: alto del escenario ≥ 70 % de `innerHeight`; comentarios accesibles en ≤ 1 toque; safe-area aplicada (`viewport-fit=cover` en `frameback/web/index.html`) |
| M3 — Gestos táctiles correctos | `frameback/web/src/styles.css`, `frameback/web/src/components/Player.tsx`, `frameback/web/src/components/Timeline.tsx` | Arrastre táctil (CDP) sobre la capa de dibujo produce chip "Region" rect sin `pointercancel`; handles y marcadores con área ≥ 44×44; tocar un bloque del timeline en `pointer: coarse` busca el tiempo y no abre el composer |
| M4 — Composer y respuestas en mobile | `frameback/web/src/components/Composer.tsx`, `frameback/web/src/components/CommentsPanel.tsx`, `frameback/web/src/styles.css` | `font-size` computado ≥ 16 px en textarea/select táctiles; composer visible por encima del teclado (prueba manual iOS); sin `<kbd>` ni textos de teclado cuando `hover: none` |
| M5 — Llevar el link al teléfono | `frameback/src/cli/open.ts`, `frameback/src/server/share.ts`, `frameback/web/src/components/TopBar.tsx` | `open --share` imprime un QR del link de Tailscale; la UI local muestra "Abrir en el teléfono" con QR; la página 401 explica abrir el link original en el navegador; tests en `frameback/src/server/share.test.ts` |
| M6 — Hoja inferior como contenedor de paneles | `frameback/web/src/App.tsx`, `frameback/web/src/components/CommentsPanel.tsx`, nuevo `frameback/web/src/components/Sheet.tsx` | Hoja con 3 alturas y tabs; la tab "Comentarios" es la primera; agregar una tab nueva no toca el grid (habilita BL-023/BL-024) |
| M7 — Datos móviles y rendimiento | `frameback/web/src/components/Player.tsx`, `frameback/web/src/components/Timeline.tsx` | `preload="metadata"` en remoto o táctil; pista de palabras oculta por defecto en mobile; 60 s de reproducción en Pixel 7 emulado con CPU 4× lenta sin long tasks > 200 ms |

Orden sugerido: M1 → M3 → M4 → M2 → M5 (en paralelo, solo servidor/CLI) → M6 (antes de BL-023) → M7.
Antes de cerrar M1-M4, **probar en dispositivos reales** con `--share tailscale` (Safari iOS y Chrome Android): son los checkpoints de juicio humano de esta épica.

## No verificado

- Safari iOS y Chrome Android reales: zoom al enfocar, teclado virtual, safe areas, pantalla completa, autoplay o gestos del sistema. La emulación de WebKit en macOS no reproduce estos comportamientos.
- Red Tailscale real desde el teléfono (latencia y descarga del video por datos). El share se probó desde la misma máquina, contra la IP de Tailscale.
- Arrastre táctil en WebKit: Playwright solo permite toques. El rectángulo en iOS se infiere de la regla de `touch-action` (Chromium sí lo reprodujo).
- Videos verticales 9:16, revisiones con cientos de comentarios o miles de palabras.
