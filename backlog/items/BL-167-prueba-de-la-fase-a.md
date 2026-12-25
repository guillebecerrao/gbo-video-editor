---
id: BL-167
titulo: "Prueba de la fase A: armar en el Mac un capítulo bajo demanda y verlo en el teléfono"
tipo: historia
via: apuesta
acepta: "Con un manifiesto de prueba (cajas, clips y audio) de un capítulo de 3 a 5 min, el Mac arma bajo demanda y el teléfono reproduce por la red privada del dueño: fluidez, salto ≤ 2 s, una ronda con un corte y un gráfico movido en menos de 1 min, y medición con otro render corriendo. Solo el dueño; solo lee dentro de la carpeta del manifiesto; nada del manifiesto entra como texto al comando; máximo 2 sesiones; caché por huella fuera del proyecto"
padre: null
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-fasea", rama: "fase-a"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta conjunta de revisión sin render (BL-166); video-method informa aprobación de Guillermo el 2026-12-24, pendiente de confirmación directa", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T12:53}
  - {estado: aprobado, fecha: 2026-12-24T12:56, por: "Guillermo, 2026-12-24: «sí, avanza», coordinado con video-method"}
  - {estado: en-curso, fecha: 2026-12-24T12:57}
  - {estado: en-revision, fecha: 2026-12-25T16:03}
  - {estado: en-validacion, fecha: 2026-12-25T16:03}
---

## Problema / intención

Probar, antes de construir la ronda en vivo (fase C de BL-166), que el Mac puede armar un capítulo de 3 a 5 min bajo
demanda desde un manifiesto y que el teléfono solo reproduce: fluidez, salto, ronda y carga con otro render corriendo.

## Resultado esperado

Prueba detrás de una opción explícita, apagada por defecto: `frameback serve --live-trial`. Sin la opción no se monta
nada y Frameback se comporta igual que antes.

- `GET /api/live?dir=<carpeta>` lee `<carpeta>/manifest.json` (relativa a la raíz), valida y calcula la huella de la ronda.
- `GET /media/live/<huella>/<espectador>/index.m3u8` y `…/<n>.ts`: HLS de la ronda entera (VOD, segmentos de 1 s),
  armado a pedido por ffmpeg (VideoToolbox) desde el segmento pedido, unos segundos por delante.
- `GET /live?dir=<carpeta>`: reproductor mínimo; consulta la huella cada 3 s y, si cambió, recarga en el mismo momento.
- Código: `frameback/src/server/live.ts`, `live-page.ts`, pruebas en `live.test.ts`, medición en `scripts/browser-live.mjs`.

**Arrancar el servidor de prueba** (desde el worktree, después de `npm run build` en `frameback/`; no toca el servicio):

```
node dist/cli/index.js serve --root <carpeta de pruebas> --port 4760 --share tailscale --live-trial --no-open
```

Luego, en el teléfono emparejado: `http://<nombre del Mac en Tailscale>:4760/live?dir=fase-a/v01` (y `fase-a/v02`).

## Criterios de aceptación

- [x] Solo lee dentro de la carpeta del manifiesto: misma guarda que los adjuntos (sin absolutas, `..`, ocultos ni
      enlaces que salgan); ffmpeg recibe `file:` + ruta resuelta, demuxer forzado por tipo y `-protocol_whitelist file`.
- [x] Nada del manifiesto entra como texto al comando: el grafo se arma solo con números validados y plantillas propias
      (prueba con un archivo llamado como un filtro); sin shell.
- [x] Máximo 2 espectadores a la vez (el tercero recibe 503); el armado se corta a los 30 s sin pedidos.
- [x] Límites de recursos (revisión de seguridad): las decisiones de cada espectador van de a una, con un solo ffmpeg
      por espectador y como máximo 3 en total; el que queda reemplazado por un salto se mata y sus pedidos reciben 503
      (reintentar). Una composición que falla libera el lugar del espectador en el acto. `box` se limita al lienzo y
      `crop` al tamaño de la fuente; cada entrada mide como máximo 3840×2160 (el PNG se lee por su cabecera, el video con
      ffprobe y el demuxer forzado); como máximo 16 capas en pantalla a la vez y 40 entradas por proceso de ffmpeg.
- [x] Caché por huella de ronda bajo la carpeta de caché de Frameback (`cache/live/`), nunca en el proyecto; guarda las 8 rondas más recientes.
- [x] Solo el dueño: un enlace de revisor no llega a ninguna ruta (`/api/live`, `/media/live/…`, `/live`).
- [x] Claves desconocidas: aviso y se ignoran. Capas vacías o fuera de la ronda: aviso y se ignoran.
- [ ] Medición en el teléfono real (pendiente: el orquestador decide cuándo arrancar el servidor para el dueño).

## Mediciones (WebKit sin pantalla en este Mac M1 Pro, perfiles escritorio e iPhone 13)

Capítulo real de prueba `fase-a/v01` (163 s, 1,2×, 1440×810, 3 fuentes, 167 capas) y su ronda `v02`; caché vacía en
cada perfil. «Carga» = el render largo de la otra sesión corriendo (carga ~5–7); «carga alta» = además un render H.264
1080p por software (carga 10–16).

| Medición | Con carga | Con carga alta | Meta |
|---|---|---|---|
| Primer cuadro al abrir | 1,05 s | 1,5–1,7 s | — |
| Fluidez, 20 s reproduciendo | 0 cuadros perdidos, ~29 cuadros/s mostrados, salto máximo 67 ms, 1 espera (la inicial) | igual | fluido |
| Primer cuadro tras saltar a un tramo sin armar | 0,65–1,5 s | 1,4–2,4 s (2 de 10 pasan de 2 s) | ≤ 2 s |
| Ronda: abrir `v02` y ver el corte movido | 6,6–6,7 s | 8,7–9,3 s | < 1 min |

- Ronda completa estimada: escribir la ronda 2,2 s (la otra sesión) + detectar ≤ 3 s + armar ~7 s → **~12 s**.
- Con un manifiesto sintético (180 s), la detección por consulta tarda 0,2–2,9 s y la ronda se ve en 6–9,5 s.
- Velocidad de armado del capítulo real con carga: 20 s en ~6 s (~3,3× el tiempo real), primer segmento en ~1 s.
- Con segmentos de 2 s el salto daba 2,2–2,9 s (el reproductor pide 1 a 4 segmentos antes del punto); con 1 s, la mitad.
- El armado corre con prioridad baja (los renders van primero): con carga alta el salto se acerca a 2 s.
- Después de poner los límites de recursos (con carga, en el capítulo real): salto en 0,68–1,49 s, ronda en 7,0–7,2 s,
  igual de fluido. El primer cuadro al abrir pasa a 1,5–1,7 s, porque la primera apertura lee el tamaño de cada archivo;
  después ese dato queda en caché.

## Fuera de alcance

Captura de cuadro y comentarios sobre la ronda, `boxTo`/cajas animadas (la distribución cambia en seco; anotar para la
fase C), HLS en Chrome de escritorio (Safari y WebKit lo traen), revisores, traslado de comentarios entre rondas.

## Preguntas abiertas

- `audio.start` se interpreta como el momento de la ronda en que empieza la mezcla (como `start` de las capas). Confirmar.
- Clips e imágenes no se aceleran con `speed` (se asumen ya a velocidad final, como el audio). Confirmar.
- Una capa con `start` negativo (la tarjeta del capítulo) se acepta: el clip arranca por su punto `-start`.
- Medir en el teléfono real por Tailscale, dentro y fuera de casa; confirmar que Safari manda la cookie del dispositivo en los pedidos HLS.

## Registro

- 2026-12-24 — creado (Propuesta conjunta de revisión sin render (BL-166); video-method informa aprobación de Guillermo el 2026-12-24, pendiente de confirmación directa).
- 2026-12-25 — Guillermo probó v01 y v02 en su iPhone por la red privada (enlace de dueño; la vinculación del dispositivo no aplicó en ese navegador): ambas se reproducen bien. No midió saltos ni revisó los cambios en detalle. Solo un reproductor, sin la interfaz de revisión (esperado en la fase A).
- 2026-12-25 — Guillermo: «quedó increíble»; Mac e iPhone en lugares distintos de la ciudad, por Tailscale. Servidor de prueba (4760) apagado a su pedido; el enlace de dueño de la prueba ya no sirve.
