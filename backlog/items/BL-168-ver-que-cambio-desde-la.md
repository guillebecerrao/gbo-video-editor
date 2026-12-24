---
id: BL-168
titulo: "Ver qué cambió desde la ronda anterior en la línea de tiempo"
tipo: historia
via: evidencia
acepta: "Al abrir una versión con anterior, una franja en la línea de tiempo marca los tramos que cambiaron (cortes, gráficos, duración) y un control salta al siguiente cambio, en escritorio y teléfono; sin cambios en comentarios ni en aprobación"
estado: en-curso
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/changes.ts", "frameback/src/server/changes.ts", "frameback/src/server/live.ts", "frameback/web/src/components/ChangesLane.tsx"]
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta de revisión sin render, paso B; Guillermo 2026-12-25: «sigue con los dos pasos»", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "rondas revisadas sin buscar a mano qué cambió", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T14:21}
  - {estado: en-curso, fecha: 2026-12-24T14:22}
---

## Problema / intención

En cada ronda el dueño vuelve a mirar el video entero (48 min en un episodio) para encontrar lo poco que cambió.

## Resultado esperado (spec)

- **Qué cuenta como cambio**, comparando la versión con la anterior de la cadena y siempre en tiempo de la versión que se
  mira:
  - *Corte*: un borde (entrada o salida de un tramo) que no estaba igual en la anterior, es decir, lo que se ve justo
    antes y justo después no coincide con ningún momento de la anterior. Con eso se marcan recortes, reordenes, el final
    recortado y el principio movido. Marca ±0,5 s alrededor del borde.
  - *Material nuevo*: tramos de fuente que la anterior no usaba.
  - *Distribución* (rondas por manifiesto): el mismo material en otra caja del cuadro.
  - *Gráfico*: un elemento de las pistas que no son cortes (gráficos, B-roll, subtítulos; no palabras, hablantes ni
    transiciones) que es nuevo, se movió más allá de lo que movió el corte, cambió de largo, de texto, de caja o de
    archivo, o se quitó (marca donde estaba). Se empareja por id y, si los ids no se mantienen, por tipo + texto en la
    misma posición llevada por la fuente.
  - *Duración*: antes → después, en el resumen.
- **Una sola función pura** (`src/core/changes.ts`) compara dos «formas de ronda» (tramos con fuente + gráficos). Dos
  adaptadores: la línea de tiempo congelada de un MP4 (pista `cuts`) y el manifiesto de una ronda (capas de video con
  fuente y caja; clips e imágenes con id).
- **Anterior:** la revisión anterior de la cadena (su línea de tiempo congelada) o, si no tiene revisión, el sidecar del
  video anterior. Para una ronda por manifiesto: la versión más alta menor de la misma serie en la carpeta, en
  `anteriores/` o en la carpeta de arriba si ya está en `anteriores/` (`…_vNN.round` y las carpetas `vNN` de la prueba).
- **Rutas** (dueño y local; un enlace de revisor recibe 403, como `previous`):
  `GET /api/reviews/:rid/changes` y, con `--live-trial`, `GET /api/live/changes?dir=`. Respuesta:
  `{ previous, reason?, before, after, spans: [{ start, end, kinds, notes }] }`.
- **Interfaz:** escritorio: carril «Changes» en la línea de tiempo y botón «Next change» en su barra. Teléfono: marcas en
  el mini-mapa (visibles con la tira plegada) y botón «Next change» al lado. Página de la prueba: franja bajo el video y
  el mismo botón. Al pasar el último cambio, vuelve al primero.

## Criterios de aceptación

- [x] Una versión con anterior muestra la franja con recortes, material nuevo y gráficos cambiados, sin marcar lo que
      solo se corrió por un corte anterior.
- [x] «Next change» salta al principio del siguiente tramo cambiado, en escritorio y teléfono.
- [x] Funciona con MP4 + sidecar y con rondas por manifiesto.
- [x] Sin anterior o sin línea de tiempo: no aparece nada (ni error).
- [x] Un enlace de revisor no llega a las rutas nuevas.
- [x] Sin cambios en comentarios, traslado ni aprobación.

## Fuera de alcance

Comentarios, traslado, aprobación. Comparar contra una versión elegida que no sea la anterior. Velocidad por tramo.

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Propuesta de revisión sin render, paso B; Guillermo 2026-12-25: «sigue con los dos pasos»).
- 2026-12-24 — construido en `paso-bc`. Código: `src/core/changes.ts` (comparación pura), `src/server/changes.ts`
  (ruta de revisión), `live.ts` (`shapeOfRound`, `previousRoundDir`, `/api/live/changes`), `live-page.ts` (franja),
  `web/src/components/ChangesLane.tsx` y `web/src/lib/changes.ts`; PROTOCOL §9.14.1. Verificado: pruebas nuevas
  (núcleo 11, ruta 5, ronda 3, web 2), escritas antes del código (las de la ruta y la ronda se vieron fallar);
  typecheck, build, smoke (59), suite completa con el candado (169 archivos, 2654 pruebas); caso de navegador
  `scripts/browser-changes.mjs` en WebKit escritorio e iPhone 13, PASS 3 veces seguidas. Costo medido: ~250 ms para
  comparar dos líneas de tiempo de 2000 cortes y 900 subtítulos.
