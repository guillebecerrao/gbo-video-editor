# Revisión de seguridad — vista de guion (EP-002, BL-040 / S9)

- **Fecha:** 2026-11-22 · **Rama:** `feat/bl-040-script-security` (desde main 68135bd: BL-032…BL-042 salvo BL-039, externo).
- **Alcance:** todo lo que agregó la épica del guion: carga y congelado del sidecar (`src/core/script-source.ts`,
  `store.ts`), `anchor.target` + `invalid_target`, versiones del guion (`src/core/script-versions.ts`), propuestas y
  `accept-proposal`, payloads de webhook con `target`/propuestas, render en la UI (panel de guion, tarjetas, diff).
- **Regla (PERFIL 2026-11-12):** nada se publica con brechas; todo lo que abre Frameback a la red pasa revisión
  (allowlist, quién confía en quién) y pruebas de ataque antes de cualquier push. **Resultado: sin hallazgos ALTOS; un
  MEDIO corregido en la rama; BAJOS como seguimiento.** Apto para candidato de release en lo que toca a seguridad.

## Fronteras de confianza

| Actor | Cómo llega | Confianza | Qué puede tocar del guion |
|---|---|---|---|
| **Agente** (sesión local) | archivos de `review/`, CLI, MCP stdio | total (escribe en disco) | escribe el sidecar `<stem>.script.json`, propuestas (`agent.proposal`) vía CLI/MCP; nunca por HTTP |
| **Revisor local** | navegador en `127.0.0.1` (socket loopback + Host loopback, sin cabeceras de proxy) | total (puede registrar videos y pasar `--script`) | todo lo HTTP: comentar, aceptar, re-congelar con `--script` |
| **Revisor remoto** (`--share`, tiene la key) | LAN/Tailscale o proxy local, con cookie | solo "revisar" (allowlist de `share.ts`) | lee guion, versiones previas y original, propuestas; comenta sobre el guion (target validado); acepta propuestas. No escribe propuestas ni el guion, no da rutas |
| **Sin key** | cualquier otro | ninguna | 401 en todo `/api` y `/media` (429 tras 20 fallos/min) |
| **Receptor del webhook** | POST saliente opcional | recibe eventos humanos | `target.quote` y `before`/`after` truncados a 280 |
| **Productor del sidecar** (gbo-video u otro) | archivo junto al video | como el agente | contenido de texto plano; límites de tamaño y forma |

## Superficie de ataque (rutas que agregó o cambió la épica)

| Ruta | Método | Quién (local / key) | Lee | Escribe |
|---|---|---|---|---|
| `/api/reviews` | POST (`script`, `noScript`) | solo local (remoto 403) | `<stem>.script.json` o `--script` (archivo regular, ≤ 2 MB) | `review/<stem>/script.json`, `review.script` |
| `/api/reviews/:rid` | GET | local / key | `review.script.file` (solo dentro de la carpeta de la revisión) | — |
| `/api/reviews/:rid/script-versions` | GET | local / key | `review.json` + `script.json` de la cadena `previous` (carpetas hermanas, ≤ 200, ids sin `/ \ ..`) | — |
| `/api/reviews/:rid/script-versions/:vid` | GET | local / key | ídem; `vid` solo si está en la lista (si no, 404); nunca se usa como ruta | — |
| `/api/reviews/:rid/comments` | POST (`anchor.target`) | local / key | guion congelado (o auto-guion) para validar | comentario + evento `comment.created` (webhook opcional) |
| `/api/reviews/:rid/comments/:id` | PATCH (`anchor.target`) | local / key | ídem (**desde esta revisión**) | comentario + `comment.updated` |
| `/api/reviews/:rid/comments/:id/accept-proposal` | POST `{revision}` | local / key | comentario + estado de la revisión | `human.acceptedProposal` + `comment.proposal_accepted` (webhook opcional) |
| `/api/reviews/:rid/events` | GET (SSE) | local / key | eventos (incluyen `target`, `proposal`) | — |
| CLI `update --propose-*`, MCP `frameback_update_comment.proposal` | — | solo agente local | guion congelado | `agent.proposal` + `comment.agent_status` |
| CLI `script`, `script --check`, MCP `frameback_get_script` | — | solo agente local | guion congelado / archivo dado | — |

Sin rutas nuevas fuera de la allowlist. `script-versions` (GET) y `accept-proposal` (POST) son las únicas entradas
nuevas de `remoteAllowed`; POST/PUT/PATCH/DELETE a versiones → 403; no hay ruta HTTP de campos del agente.

## Hallazgos

| # | Severidad | Hallazgo | Estado |
|---|---|---|---|
| H1 | **MEDIO** | `PATCH …/comments/:id` aceptaba cualquier `anchor.target` bien formado sin comprobar que existiera en el guion congelado (POST sí devolvía `400 invalid_target`). Un revisor remoto con key podía anclar un comentario editado a un objeto inexistente; el agente recibía un target imposible de resolver y el carry lo marcaba `missing`. | **Corregido** (7a276d6): un target nuevo o distinto se valida igual que en POST; uno sin cambios (p. ej. arrastrado con `missing`) se conserva. Test en `script-attacks.test.ts`. |
| H2 | BAJO | Campos cosméticos del target (`label` ≤ 200, `scriptVersion`, `missing`) los fija quien comenta, también un remoto: un `label` engañoso ("aceptado por el dueño") se muestra (escapado). | Seguimiento: el servidor recalcula `label`/`scriptVersion` desde el guion congelado e ignora `missing` en escrituras humanas. |
| H3 | BAJO | `anchor.time` y `target` no se contrastan: un comentario puede apuntar a una sección con un tiempo de otra. Es el propio comentario del revisor; no cruza fronteras. | Seguimiento (documentado en PROTOCOL §8.6: el servidor no deriva ni contrasta `time`). |
| H4 | BAJO | Texto plano admite controles bidi/ancho cero (U+202E, U+200B…): un `before`/`after` de propuesta podría verse distinto de lo que dice (spoofing visual "Trojan Source"). El agente es de confianza; impacto bajo. | Seguimiento: rechazar o neutralizar controles bidi en `plainText`. |
| H5 | BAJO | Carrera TOCTOU en `resolveScript`: `lstat`/`realpath` y luego `readFile` sigue el enlace; además `readFile` lee todo antes de que `parseScript` rechace > 2 MB. Requiere escritura en la carpeta del video (ya es de confianza según el modelo de amenazas). Un hardlink a un archivo de fuera no es detectable. | Seguimiento: abrir con `O_NOFOLLOW` y lectura acotada a 2 MB + 1. |
| H6 | BAJO | `script-versions` relee toda la cadena (hasta 200 × 2 MB) en cada petición; un remoto con key puede insistir para cargar disco/CPU. Cadenas reales son cortas (≈ 13). | Seguimiento: caché por mtime de `review.json`/`script.json`. |
| H7 | INFO | Un remoto con key lee los guiones congelados de versiones anteriores de la cadena aunque esas revisiones no estén abiertas en el servidor (diseño de S11). | Documentado en PROTOCOL §8.5, SECURITY.md y aviso de `--share`. |
| H8 | INFO (previo, fuera del guion) | `body` y mensajes de hilo sin límite propio (solo el de 15 MB del parser JSON): un remoto puede llenar disco. | Seguimiento fuera de EP-002. |

Verificado sin hallazgo: XSS (React escapa todo; no hay `dangerouslySetInnerHTML`/`innerHTML`; `href` solo internos
con `encodeURIComponent`; CSP `default-src 'self'` sin `unsafe-inline` para scripts); CSRF (Origin ajeno → 403;
cuerpo JSON obligatorio); clickjacking del botón Aceptar (`X-Frame-Options: DENY`, `frame-ancestors 'none'`); rutas
dentro del guion (`video.file`) nunca se abren; `review.script.file` y `previous` manipulados no salen de la carpeta;
propuestas y aceptaciones no falsificables por PATCH/POST humanos (zod descarta campos); aceptar exige la revisión
vigente (409) y estado abierto (409 tras `delivered`/`closed`); webhook trunca `quote`/`before`/`after` y nunca manda
rutas absolutas.

## Pruebas de ataque agregadas (automáticas)

- `src/server/script-attacks.test.ts` (14): sidecar > 2 MB (auto y `--script`), JSON anidado 400 000 niveles y en
  campo conocido, límites de listas/longitudes/controles/ids con ruta y 200 000 elementos basura (< 5 s); `video.file`
  y rutas dentro del guion nunca leídas; sidecar directorio, symlink fuera/dentro de la carpeta, `--script` a un
  archivo no-JSON sin eco del contenido; `review.json` manipulado (`script.file`, `previous`); remoto con key: 12
  targets inválidos/desconocidos/enormes → 400 sin guardar nada, PATCH con target inválido → 400, target arrastrado
  sin cambios se conserva, propuestas/aceptaciones falsificadas ignoradas, rutas de agente inexistentes → 403,
  `accept-proposal` 409 (revisión vieja) / 400 / 403 / 401 / 409 tras `delivered` y `closed`, `script-versions` con
  ids fuera de la cadena (`..`, `%2e%2e`, `%5C`, `%00`, 300 chars, otra revisión) → 404 sin rutas en la respuesta,
  escrituras → 403, sin key → 401; registrar con `script` desde remoto → 403.
- `web/src/components/ScriptXss.test.ts` (3): render en servidor del panel de guion y del panel de comentarios con
  payloads en todos los campos del guion, quote/label del target, plan, reply, hilo y propuesta: no aparece ningún
  elemento, atributo ni URL `javascript:` respecto del mismo render con texto plano.
- `src/core/webhook.test.ts` (+1): eventos reales del store recortan `target.quote` y `before`/`after` a 280.
- Playwright (scratchpad, `bl040-xss.mjs`, Chromium escritorio + WebKit iPhone 15): guion `xss.script.json` +
  comentario y propuesta hostiles escritos por la API y el CLI del agente: sin diálogos, sin `window.__xss`, 0
  iframes/`img[src=x]`/`svg[onload]`/atributos `on*`/scripts inline/enlaces `javascript:`, texto visible escapado.

## Smoke (`npm run smoke`, 16 checks)

open con guion (congelado, `ok`) → target inexistente 400 → comentario con target (watch lo ve con su target) →
propuesta escrita con el CLI del agente → aceptada por HTTP → `comment.proposal_accepted` en watch, guion congelado
intacto → v2 arrastra el comentario por target (`remap.method: target`, `scriptVersion: 2`).

## PROTOCOL §8 vs implementación (S9 confirma antes de publicar)

| Discrepancia | Arreglo |
|---|---|
| §8.6 decía que el servidor acepta un target solo si existe, pero PATCH no lo validaba | código (H1) + doc: aplica en POST y en PATCH que cambia el target |
| §8.6 "anchor.time se llena siempre que se pueda derivar" sonaba a regla del servidor; el servidor no deriva ni contrasta | doc: es tarea de quien escribe (la UI) |
| §8.1 no decía nada de archivo regular, symlink solo dentro de la carpeta, `--script` solo local, `script.file` acotado a la revisión | doc |
| §8.5 no decía que ids fuera de la cadena son 404, que la lista vacía significa "no hay elección", ni que la cadena se lee aunque las revisiones previas no estén abiertas | doc |
| §8.7 "400 invalid over HTTP-like surfaces": no existe ruta HTTP para campos del agente | doc: error MCP / exit 1 CLI; un remoto nunca escribe propuestas |
| §8.7 faltaban casos de `accept-proposal`: 400 por revisión no entera, 409 en `delivered`/`closed`, comentario borrado o sin propuesta; el remoto puede aceptar | doc |
| §4 tabla de eventos: `comment.deleted`/`comment.human_status` traen `{status, body, time, agentStatus}`, `thread.message` trae `{author, text}` | doc |
| Privacidad: faltaban propuestas, versiones previas/original y `before`/`after` en el webhook | doc + SECURITY.md + aviso de `--share` |

## Verificación

- `cd frameback && npm ci && npm run typecheck && npm test && npm run build && npm run smoke` → typecheck OK,
  **35 archivos / 394 tests OK**, build OK, **SMOKE: PASS (16 checks)** (puerto 5056).
- Playwright en scratchpad (`bl040/run-pw.sh`, fixtures limpias por ronda, puertos 5051–5055 y 5059): bl037 (24
  checks), bl038r, fin-readonly, bl041, integ-kb2, xss → **3 rondas seguidas, todo verde** (tabla abajo).
- Flaky de BL-037 ("clicked word is highlighted"): causa = el store del cabezal se escribe dos veces tras un seek
  (evento `seeked` con `currentTime` = centro del cuadro, `requestVideoFrameCallback` con `mediaTime` = inicio del
  cuadro; medido en Chromium: 5.1042 vs 5.0833); el resaltado comparaba `t + medio cuadro`, así que la palabra 14
  ("agent.", empieza en 5.11, segunda mitad del cuadro) quedaba activa o no según qué callback corría último. Arreglo
  en producto (`frameEndTime`: fin del cuadro mostrado, igual para ambos valores) + test unitario; en la prueba, la
  espera fija de 400 ms se cambió por esperar `!video.seeking` y dos `requestAnimationFrame`.

Resultados Playwright (3 rondas seguidas):

| Suite | Ronda 1 | Ronda 2 | Ronda 3 |
|---|---|---|---|
| bl037 (vista de guion, 24 checks, incl. "clicked word is highlighted") | 24/24 | 24/24 | 24/24 |
| bl038r (comentar desde el guion) | ALL PASS | ALL PASS | ALL PASS |
| fin-readonly (versiones solo lectura) | ALL PASS | ALL PASS | ALL PASS |
| bl041 (propuestas: CLI → in situ → aceptar → watch) | ALL PASS | ALL PASS | ALL PASS |
| integ-kb2 (teclado móvil, split) | FAILS 0 | FAILS 0 | FAILS 0 |
| xss (navegador, nada se ejecuta) | ALL PASS | ALL PASS | ALL PASS |

## Seguimientos (BAJO)

H2 recalcular label/scriptVersion del target en el servidor · H3 contrastar time/target (opcional) · H4 controles
bidi en texto plano · H5 lectura del sidecar con `O_NOFOLLOW` y acotada · H6 caché de `script-versions` · H8 límite de
`body`/hilo (fuera de EP-002).
