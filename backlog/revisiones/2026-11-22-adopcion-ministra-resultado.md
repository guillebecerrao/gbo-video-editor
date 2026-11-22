# Adopción de plantilla — MInistra-32Nov26 (2026-11-22)

**Resultado: APLICADA.** `applied: 45/45 op(s) · state: complete`. Binario: Frameback main 2a4a355 (frameback-rc9).
Proyecto: `~/claude-work/video-creation/Builderia/General/MInistra-32Nov26`

- planHash: `30d6809c2f26c847c8095a234f40a437d696e66fa4f2c5b376f6fd8600fc9dcd`
- Plan: status `ready` · 4 mkdir · 40 movimientos · 0 reescrituras de review.json · proyecto.json creado · 0 retenidos · 0 conflictos · 4 sin tocar
- Log para deshacer: `.frameback/adopt/20261122T221242477Z-63aba7.json` (+ `.journal.ndjson`)
  - Deshacer: `frameback adopt "<proyecto>" --undo 20261122T221242477Z-63aba7.json`

## Qué se movió y a dónde

- **Versión actual → `entregas/reel/`**: `reel_v11.mp4`, `reel_v11.script.json`, `reel_v11.timeline.json`. Es la versión más alta y la que se publicó (final/reel/ es de v11). No tiene review: se crea en `entregas/reel/review/reel_v11/` la primera vez que se abra en Frameback. reel_v10 (cerrada y aprobada) queda como la anterior.
- **Anteriores → `entregas/reel/anteriores/`**: reel_v1…reel_v10 (.mp4 + .timeline.json, y .script.json desde la v4) y sus reviews en `entregas/reel/anteriores/review/reel_vN/` (comments, snapshots, .cursors, events.ndjson).
- No se reescribió nada: review.json apunta a `../../reel_vN.mp4` en ruta relativa, y esa ruta sigue resolviendo bien después del movimiento.
- Creado: `contexto/`, `proyecto.json` (pieza `reel`, `finals` vacío).
- **Sin tocar**: `entregas/muestras/` (33 archivos), `final/reel/` (4 archivos hechos a mano), `RAW/`, todos los intermedios de `edit/` (reel_vN_base.*, reel_vN_voz.mp4, cards.json, edl*, scripts, staging, checks, review/frameback_server.log…).

## Verificaciones

1. Snapshot antes y después (ruta, tamaño, mtime, sha1) de los 719 archivos: **0 diferencias**. Los 324 archivos movidos tienen el mismo sha1, tamaño y mtime en su ruta nueva. Los 395 que no se movieron siguen idénticos. Solo aparecieron archivos nuevos esperados: proyecto.json y el log/journal.
2. `entregas/muestras/`, `final/` y los 354 archivos que se quedan en `edit/`: idénticos byte a byte y en mtime.
3. `adopt --status`: log `complete`, 45 ops.
4. CLI de solo lectura en las rutas nuevas (`list --all --json` sobre cada `entregas/reel/anteriores/reel_vN.mp4`): el número de comentarios es igual al de antes en cada review: v1 8 · v2 11 · v3 11 · v4 13 · v5 5 · v6 11 · v7 14 · v8 17 · v9 20 · v10 19. v10 sigue en estado `closed` y v1–v9 en `delivered`. `show` de un comentario de v10 funciona.
5. v11 en su ruta nueva: `timeline` se lee desde el sidecar (92.17 s, 21 cortes, 13 gráficos…) y `script --check` da ok (script v11). `list` responde "no review found", que es lo esperado porque no tiene review. Después de estas consultas el árbol sigue sin cambios.
6. No se inició ningún servidor y no se tocó ningún proceso ni repo git.

## Advertencias (no bloquean)

- `final_by_hand`: final/reel/ tiene 4 archivos hechos a mano, con nombres que no siguen la convención. Se dejaron tal cual y no están registrados en `finals`. Para registrarlos hay dos caminos: aprobar como final desde Frameback una versión con nombre convencional (`…_reel_vNN`), o renombrar a mano a `…_reel_final.<ext>`.
- `legacy_name`: reel_v1…v11 no siguen la convención, así que aparecen como "unclassified" hasta que se renombren. Una versión con nombre legacy no se puede aprobar como final.
- `folder_name`: el nombre de la carpeta lleva mayúsculas. adopt nunca renombra.
- Quedan para decidir a mano: `RAW` (equivale a `raw` en este volumen) y los medios versionados de `edit/checks` y `edit/staging`.

## Rutas que el agente del proyecto debe usar desde ahora

- Versión actual del reel: `entregas/reel/reel_v11.mp4` (+ `.script.json`, `.timeline.json`). Su review: `entregas/reel/review/reel_v11/`.
- Versiones anteriores: `entregas/reel/anteriores/reel_vN.*`. Sus reviews: `entregas/reel/anteriores/review/reel_vN/`.
- Cada versión nueva del reel (v12…) se entrega en `entregas/reel/`, y la que pasa a anterior se mueve a `entregas/reel/anteriores/` con sus sidecars y su review. Mejor con nombre convencional (`<tema>_<situación>_reel_vNN.mp4`) para que se pueda aprobar como final.
- Piezas nuevas `reel-N-slug`: `entregas/reel-N-slug/` (anteriores en `entregas/reel-N-slug/anteriores/`). Finales en `final/<pieza>/`.
- Los intermedios (base, voz, edl, staging) siguen en `edit/`. `entregas/muestras/` y `final/reel/` no se tocan.
- Las rutas antiguas `edit/reel_vN.mp4` y `edit/review/reel_vN/` **ya no existen**: hay que actualizar cualquier watcher o script que las use (p. ej. `deliver_version.sh` y `render_version.sh` si escriben en `edit/`).
