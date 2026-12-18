---
id: BL-107
titulo: "Fix: aprobar como final queda a medias (proyecto.json sí, revisión no) y la UI la vuelve a ofrecer"
tipo: fix
via: evidencia
acepta: null
padre: null
estado: propuesto
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:47}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749).
- 2026-12-17 — Detalle del reporte (verificado leyendo los archivos): proyecto `Builderia/General/2026-12-17_demo_greetings`, build rc14 (`serve`, puerto 4749). Al aprobar la v03 como final, `proyecto.json` registra `finals.reel.video` = {file: final/reel/…_reel_final.mp4, from: entregas/…_reel_v03.mp4, at: 2026-12-18T01:49:15Z} y la copia existe en `final/reel/`; pero `entregas/review/…_reel_v03/review.json` sigue `state: reviewing` sin campo de aprobación y `events.ndjson` no tiene evento de aprobación (lo más cercano: `comment.human_status` verified de c-0001/c-0002 a las 01:49:05 y 01:49:11). Efecto: la UI vuelve a ofrecer «aprobar como final». Guillermo no da la v03 por cerrada aún; no tocar `final/` ni `.frameback/` de ese proyecto.
