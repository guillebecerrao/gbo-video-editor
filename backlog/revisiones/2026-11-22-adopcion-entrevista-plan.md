# Plan de adopción — entrevista-demo (solo plan, nada aplicado)

Binario: frameback-rc7 (main da51f98). Comandos: `adopt "<proyecto>"` y `adopt "<proyecto>" --json` (el JSON está en `adopt-entrevista-plan.json`, en esta misma carpeta).

## Estado

- **status: ready** (plan versión 1)
- **planHash:** `bed9bff377205c7c0c0bb214a93ed215df9b8e422f5955246767208ee54d71b4`
- Totales: 5 carpetas nuevas · 33 movimientos · 1 reescritura de review.json · crea `proyecto.json` · 0 retenidos · **0 conflictos** · 3 sin tocar (avisados) · 10 avisos
- **Sin escrituras:** foto del árbol antes y después (692 rutas con tamaño y mtime): **idénticas, diff vacío.**

## Carpetas que crea

`contexto/`, `final/`, `entregas/anteriores/`, `entregas/review/`, `entregas/anteriores/review/`.
`entregas/` ya existe, así que no la crea.

## Qué se mueve (nunca se renombra nada)

**Vigente → `entregas/`** (pieza `reel`)
- `edit/reel_v9.mp4` → `entregas/reel_v9.mp4`
- sidecars: `reel_v9.script.json`, `reel_v9.timeline.json` → `entregas/`
- revisión: `edit/review/reel_v9/` → `entregas/review/reel_v9/`

**Anteriores → `entregas/anteriores/`** (v8 a v1, cada una con sus sidecars y su review/)
- v8, v7, v6, v5, v4: `.mp4` + `.script.json` + `.timeline.json` + `review/reel_vN/`
- v3, v2, v1: `.mp4` + `.timeline.json` + `review/reel_vN/` (no tienen `.script.json`)
- revisiones → `entregas/anteriores/review/reel_vN/`

Reescritura: en `entregas/anteriores/review/reel_v8/review.json`, `nextVideo` pasa de `../../reel_v9.mp4` a `../../../reel_v9.mp4`. Guarda una copia `.bak`. Los demás `nextVideo` (v1→v2 … v5→v6, v7→v8) siguen siendo válidos porque las dos puntas quedan juntas en `anteriores/`. v6 y v9 no tienen `nextVideo`.

No hay `.srt` en `edit/`, así que no aparece ninguno en el plan. Es correcto, no falta nada.

## Qué queda sin tocar y por qué

- **`entregas/muestras/`** (01_graficos … 06_persistentes + LEEME.md): **el plan no la nombra en ningún lado.** Ninguna operación sale de ahí ni termina ahí, y ningún destino choca (los destinos son `entregas/reel_v9*`, `entregas/review/` y `entregas/anteriores/`). Queda exactamente como está.
- **Intermedios de `edit/`** (`reel_vN_base.mp4/.cards.json/.timeline.json`, `reel_vN_voz.mp4`, wavs, scripts .py, edl, captions, frames, etc.): se quedan en `edit/` sin avisar. El plan solo toma el entregable `reel_vN.mp4` y sus sidecars exactos.
- **`edit/review/_reemplazados/`** (edl_v2…v8.json) y **`edit/review/frameback_server.log`**: se quedan en `edit/review/`, no se mencionan.
- **`RAW/`**: sin tocar con aviso. En este volumen `RAW` y `raw` son la misma carpeta y adopt no renombra.
- **`edit/checks/`** (3 png versionados) y **`edit/staging/`** (`hook_v8.mov`, `prueba_musica_v7.mp4`): sin tocar con aviso, se deciden a mano.
- `brief.md` y `.DS_Store` en la raíz: no se tocan.

## Avisos (códigos)

- `folder_name` (1): el nombre `entrevista-demo` no sigue `YYYY-MM-DD_<tema>_<situación>` (tiene mayúsculas). Solo informativo, adopt no renombra.
- `legacy_name` (9): `reel_v1…reel_v9.mp4` no siguen la convención de nombres. Se mueven igual, con el mismo nombre, y aparecerán como "sin clasificar" en entregas/ y entregas/anteriores/ hasta que alguien los renombre. Es lo esperado: los nombres legacy no se renombran.
- No hay nombres tipo final retenidos (`held: 0`), porque ningún archivo parece final.

## ¿reel_v9 queda donde Frameback lo espera?

**Sí.** `entregas/reel_v9.mp4` + `entregas/review/reel_v9/`. Su review.json no tiene rutas relativas que se rompan.

## Riesgos y sorpresas (leer antes de aplicar)

1. **Hay procesos vivos sobre estas revisiones. No aplicar todavía.**
   - Puerto 4747 (rc4): `open edit/reel_v6.mp4`. Según las notas de BL-053, adopt **no detecta** otro servidor con la revisión registrada: su pestaña se rompe (sin pérdida de datos). Hay que apagarlo antes de migrar.
   - Dos `watch edit/reel_v9.mp4` (rc4, uno con `--exit-on review.submitted --cursor submit`) siguen esperando el envío de la revisión v9. Después de mover, apuntarían a una ruta vieja.
   - `serve` en 4749 (rc7, root = video-creation): ve el proyecto. Conviene recargarlo después.
   - `events.ndjson` de v9 se escribió a las 18:33 (hace 2 min cuando se generó el plan). El apply se niega si algo de una revisión movida cambió en los últimos 120 s, o si hay un `.cursors/` con heartbeat vivo. Ambas revisiones (v6 y v9) tienen `.cursors/`, así que lo más probable es que el apply sea rechazado (`locked`) mientras esos watchers sigan vivos. Eso es bueno, pero hay que saberlo.
2. **reel_v6 sigue en estado `reviewing` y va a `entregas/anteriores/`.** El plan no lo distingue: clasifica por versión, no por estado de la revisión. Mover una revisión abierta a "anteriores" es coherente con que v9 sea la vigente, pero si el dueño todavía espera feedback sobre v6, debería cerrarla o asumirlo antes de migrar.
3. `final/` y `contexto/` se crean vacías.
4. Los entregables seguirán "sin clasificar" hasta que se renombren a mano, porque los nombres son legacy.
5. Los intermedios `_base`/`_voz` quedan en `edit/` sin aviso. Es lo correcto (no son entregables), solo hay que saber que el plan no los lista.

## Para aplicar (cuando corresponda)

Primero cerrar los procesos de 4747 y los watchers de v9, y esperar más de 2 minutos sin escrituras. Después re-planificar: si cambió algo, el hash cambia. Recién entonces correr:
`frameback adopt "<proyecto>" --apply bed9bff377205c7c0c0bb214a93ed215df9b8e422f5955246767208ee54d71b4`.
- 2026-11-22 — Guillermo eligió reel_v10 como versión final de la entrevista. Lo resuelve él con su agente por terminal; aprobar como final en Frameback se probará con otro video después de BL-090.
