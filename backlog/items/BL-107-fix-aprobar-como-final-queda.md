---
id: BL-107
titulo: "Fix: aprobar como final queda a medias (proyecto.json sí, revisión no) y la UI la vuelve a ofrecer"
tipo: fix
via: evidencia
acepta: null
padre: null
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S             # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/server/finals.ts", "frameback/src/server/app.ts", "frameback/web/src/components/TopBar.tsx"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl107", worktree: "../gbo-video-editor-bl107", rama: "fix/bl-107-aprobar-final"}
lote: null
trazabilidad: {objetivo: null, origen: "sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:47}
  - {estado: aprobado, fecha: 2026-12-17T23:50, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-17T23:50}
  - {estado: en-revision, fecha: 2026-12-18T00:01}
  - {estado: en-validacion, fecha: 2026-12-18T00:01, por: "orquestador: verificado aparte dos veces, incluida una copia del proyecto real; integrado en main ef590af (1463 tests, smoke 59)"}
---

## Problema / intención

## Resultado esperado
Aprobar como final deja todo consistente: el puntero en `proyecto.json`, la copia en `final/<pieza>/`, la revisión marcada y el evento registrado. La UI no vuelve a ofrecer aprobar una versión que ya es la final.

## Criterios de aceptación

- [ ] Aprobar como final registra la aprobación en la revisión (`review.json`) y agrega un evento en `events.ndjson`, de forma atómica con el puntero y la copia; si un paso falla, no queda a medias.
- [ ] Reparación: si `proyecto.json` ya tiene el puntero (caso real del saludo demo) pero la revisión no, Frameback lo reconoce como aprobado al leer (sin escribir en ese proyecto hasta que Guillermo actúe).
- [ ] La UI no ofrece «Approve as final» para la versión que ya es la final (coherente con BL-100) y sí para otra versión.
- [ ] Tests del flujo completo y del caso a medias.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (sesión «Video con gbo-video en Frameback» (reel saludo demo), 2026-12-17, rc14 puerto 4749).
- 2026-12-17 — Detalle del reporte (verificado leyendo los archivos): proyecto `Builderia/General/2026-12-17_demo_greetings`, build rc14 (`serve`, puerto 4749). Al aprobar la v03 como final, `proyecto.json` registra `finals.reel.video` = {file: final/reel/…_reel_final.mp4, from: entregas/…_reel_v03.mp4, at: 2026-12-18T01:49:15Z} y la copia existe en `final/reel/`; pero `entregas/review/…_reel_v03/review.json` sigue `state: reviewing` sin campo de aprobación y `events.ndjson` no tiene evento de aprobación (lo más cercano: `comment.human_status` verified de c-0001/c-0002 a las 01:49:05 y 01:49:11). Efecto: la UI vuelve a ofrecer «aprobar como final». Guillermo no da la v03 por cerrada aún; no tocar `final/` ni `.frameback/` de ese proyecto.
- 2026-12-17 — retrabajo 1: verificación: la marca approvedFinal nunca se limpia; tras aprobar v02 y luego v03, v02 sigue como aprobada y la UI no deja volver a v02
- 2026-12-17 — bl107: causa raíz: `approveFinal` nunca tocaba la revisión (solo copia, puntero y log), así que no había paso que fallara: la marca no existía; y el botón de la UI ignoraba `approvedFiles`. Fix: `approvedFinal` en review.json + evento `review.final_approved` dentro del mismo commit con rollback, derivación de lectura por puntero y UI sin botón para la versión final. Rama fix/bl-107-aprobar-final, verificado (typecheck, 1458 tests, build, smoke 59).
