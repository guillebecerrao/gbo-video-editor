---
id: BL-174
titulo: "Voz y música como pistas separadas en la versión en vivo, mezcladas solo en el render final"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/live.ts", "frameback/docs/PROTOCOL.md", "frameback/web/src/components/Timeline.tsx", "frameback/web/src/components/MobileTimeline.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "sonnet", worktree: "../frameback-motor", rama: "feat/audio-tracks"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, vía la sesión del episodio (relatado por un par; confirmar con él alcance y prioridad)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T16:03}
  - {estado: aprobado, fecha: 2026-12-25T17:19, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-25T17:19}
  - {estado: en-revision, fecha: 2026-12-25T21:00}
  - {estado: en-validacion, fecha: 2026-12-25T21:00}
---

## Problema / intención

Hoy la versión en vivo recibe un solo audio ya mezclado: cambiar la música obliga a mezclar de nuevo antes de revisar. Se pide que voz y música sean pistas del timeline que suenan juntas en vivo, y mezclar solo en el render final.

**Diseño acordado con video-method (sin aprobar ni construir):**
- El motor suma las pistas en ffmpeg, por tramo, dentro del mismo stream. No Web Audio: HLS nativo en Safari, deriva entre elementos y ~1 GB por pista de 48 min decodificada. Medido con audio sintético, 12 s: 1 pista 0,26–0,28 s y 40 MB; 4 pistas 0,38–0,48 s y 61–65 MB. Falta: dentro del motor, clics entre tramos, iPhone real.
- `audio`: lista de {id, label, path, group?, clips:[{start,end,srcStart}], gain:[[t,dB]]} y `master` en dB. Ganancia lineal en dB, extremos mantenidos, −60 dB = 0; misma regla en el render. Topes: 8 pistas, 500 clips, 5000 claves.
- Capacidad `live.audio-tracks`; sin ella, la skill mezcla a un audio único. `group` entra en `options` (casilla «Música»). Un carril por pista. Volumen: segunda fase.
- El sidecar del render declara las pistas aplicadas y Frameback las compara al entregar: hoy la huella de montaje no incluye el audio.

## Resultado esperado

Al revisar una versión en vivo, voz y música suenan juntas y se ven como carriles distintos; cambiar la música no obliga a mezclar antes de revisar.

## Contrato (borrador 1, 2026-12-25; pasa a PROTOCOL §9.14 al construirse)

```jsonc
"audio": [
  { "id": "voz", "label": "Voz", "path": "a/voz.wav",
    "clips": [{ "start": 0, "end": 2880, "srcStart": 0 }] },
  { "id": "musica", "label": "Música", "path": "a/musica.m4a", "group": "musica",
    "clips": [{ "start": 12, "end": 95.5, "srcStart": 30 }],
    "gain": [[12, -60], [14, -18], [93, -18], [95.5, -60]] }
],
"master": -2,
"options": [{ "id": "musica", "label": "Música", "groups": ["musica"], "default": true }]
```

- `audio` como objeto `{path, start}` sigue igual. Una lista es la forma nueva; un servidor sin la capacidad la rechaza (422), por eso se consulta antes `live.audio-tracks`.
- `id`: mismo formato que `group`, único. `label`: 1 a 80 caracteres. `path`: mismas extensiones y guarda de ruta que hoy.
- `clips`: segundos, `start`/`end` en el reloj de las capas y `srcStart` en el del archivo. 0 <= start < end; `srcStart` >= 0. Los clips de una pista no se solapan (para un cruce, dos pistas).
- `gain`: `[t, dB]` en el reloj de las capas, `t` estrictamente creciente, dB de -60 a +12. Lineal en dB entre claves, extremos mantenidos, -60 o menos = silencio. Sin `gain`: 0 dB.
- `master`: dB, de -60 a +12, por defecto 0; solo con lista. En vivo no hay normalización de volumen ni limitador.
- Topes: 8 pistas, 500 clips y 5000 claves en total, 8 clips sonando a la vez.
- `group` de una pista cumple las reglas de `layers[].group`; una opción puede nombrar grupos de capas, de pistas o de ambos. Pista apagada = no se suma.
- Todo lo del audio entra en la huella de composición (caché), no en la de montaje.
- Sidecar del render: `"audioTracks": { "master": -2, "tracks": [{ "id", "path", "clips", "gain" }] }`, copiado del manifiesto (`path` tal como figura en él). Solo las pistas sumadas: las que las opciones pedidas dejan encendidas, en cualquier orden. Sin `gain` equivale a `[]`; sin `master`, a 0. Frameback compara valor a valor, números con tolerancia de 1e-6; si falta, sobra o difiere algo, rechaza la entrega. Normalización (-14 LUFS) y limitador (-1 dBTP) van después de la suma y no se declaran.

## Criterios de aceptación

- [ ] Una versión con voz y música suena con las dos y muestra un carril por pista, en computador y teléfono.
- [ ] La casilla «Música» la quita y la devuelve sin recargar; la elección pasa a la siguiente versión.
- [ ] Sin clics en las uniones entre tramos: la suma por tramos coincide con la de una sola pasada.
- [ ] Un manifiesto con `audio` único se comporta igual que antes.
- [ ] Manifiesto fuera de topes o con ruta fuera de la carpeta: rechazado con el motivo.
- [ ] La entrega del render se rechaza si las pistas declaradas no son las pedidas.
- [ ] `live.audio-tracks` aparece en `supports` solo cuando funciona.

## Fuera de alcance

Control de volumen en la página (segunda fase). Volumen final exacto en vivo.

## Preguntas abiertas

Ninguna.

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, vía la sesión del episodio (relatado por un par; confirmar con él alcance y prioridad)).
- 2026-12-25 — contrato en borrador; aprobación relatada por video-method, falta confirmarla aquí.
- 2026-12-25 — cerrada con video-method la declaración de pistas del render.
- 2026-12-25 — Guillermo aprueba en esta sesión: «si adelante, construyelo».
- 2026-12-25 — motor construido en feat/audio-tracks (108acff), leído y con pruebas repetidas. Tope añadido: 32 lecturas de audio por corrida; si un solo segundo pide más, se rechaza. Falta la pantalla.
- 2026-12-25 — integrado con el volumen y las uniones corregidas (bcc2360), sin instalar.
