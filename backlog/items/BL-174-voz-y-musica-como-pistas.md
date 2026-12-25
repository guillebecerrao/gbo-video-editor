---
id: BL-174
titulo: "Voz y música como pistas separadas en la versión en vivo, mezcladas solo en el render final"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: propuesto
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, vía la sesión del EP03 (relatado por un par; confirmar con él alcance y prioridad)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T16:03}
---

## Problema / intención

Hoy la versión en vivo recibe un solo audio ya mezclado: cambiar la música obliga a mezclar de nuevo antes de revisar. Se pide que voz y música sean pistas del timeline que suenan juntas en vivo, y mezclar solo en el render final.

**Diseño acordado con video-method (sin aprobar ni construir):**
- El motor suma las pistas en ffmpeg, por tramo, dentro del mismo stream. No Web Audio: HLS nativo en Safari, deriva entre elementos y ~1 GB por pista de 48 min decodificada. Medido con audio sintético, 12 s: 1 pista 0,26–0,28 s y 40 MB; 4 pistas 0,38–0,48 s y 61–65 MB. Falta: dentro del motor, clics entre tramos, iPhone real.
- `audio`: lista de {id, label, path, group?, clips:[{start,end,srcStart}], gain:[[t,dB]]} y `master` en dB. Ganancia lineal en dB, extremos mantenidos, −60 dB = 0; misma regla en el render. Topes: 8 pistas, 500 clips, 5000 claves.
- Capacidad `live.audio-tracks`; sin ella, la skill mezcla a un audio único. `group` entra en `options` (casilla «Música»). Un carril por pista. Volumen: segunda fase.
- El sidecar del render declara las pistas aplicadas y Frameback las compara al entregar: hoy la huella de montaje no incluye el audio.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, vía la sesión del EP03 (relatado por un par; confirmar con él alcance y prioridad)).
