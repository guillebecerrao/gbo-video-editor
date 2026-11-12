# Re-revisión estática tras rebase sobre 0.1.2

Fecha: 2026-11-12 · Repo: `guillebecerrao/frameback` · Base: `main` = `f6a7f08` (Frameback 0.1.2).
Método: solo lectura de diffs, archivos en el head y comentarios (`gh pr diff`, `gh api contents`, `gh pr view --comments`). No se ejecutó código del PR.

| PR | Head | Rebase | CI | Veredicto |
|----|------|--------|----|-----------|
| #1 Docker | `291b9cb` | merge-base = `f6a7f08`, 1 commit, behind 0 | test (22) pasa · test (20) **pendiente** al revisar | **Merge** (cuando test (20) esté en verde) |
| #2 Webhook | `60493fa` | merge-base = `f6a7f08`, 1 commit, behind 0 | test (20) y (22) pasan | **Merge después de #1**, con un rebase trivial (conflicto textual esperado) |

Las rutas `archivo:línea` corresponden al head de cada PR.

---

## PR #1: Docker

### Lo pedido, verificado

- **El rebase no rompe `--share`.** `src/server/index.ts` solo cambia en dos puntos: `BIND` (`index.ts:49-50`) y el `listen` principal con aviso (`index.ts:110-117`). La lógica de share queda igual que en 0.1.2: `shareConfig.listen = new Set([HOST])` sigue usando `HOST` (127.0.0.1) y no `BIND` (`index.ts:84`); los listeners privados (`index.ts:120-132`) y el temporizador de expiración (`index.ts:133-136`) no cambian, y la `url` anunciada sigue en `HOST` (`index.ts:142`). `src/server/share.ts` y `src/server/app.ts` no aparecen en el diff.
- **`FRAMEBACK_BIND` solo afecta el listener principal:** `listen(main, …, BIND)` en `index.ts:117`. Los listeners extra usan `addr` de `net.listen` (`index.ts:124`). Avisa en stderr si el bind no es loopback (`index.ts:110-116`, `console.error`). El default sigue en `127.0.0.1` (`index.ts:50`) y solo la imagen lo cambia a 0.0.0.0 (`Dockerfile:20`).
- **Contenedor no root:** `USER node` (`Dockerfile:19`). El README documenta uid 1000 y el `chown` (`README.md:93-94`).
- **`tini -g`:** `ENTRYPOINT ["tini","-g","--","docker-entrypoint.sh"]` (`Dockerfile:23`); tini se instala en `Dockerfile:9`.
- El entrypoint consulta `/api/health` en vez de usar `sleep` fijo (`docker-entrypoint.sh:21-29`). Compose publica solo en loopback (`docker-compose.yml:11`).

### `--share` con bind no loopback: **no se rechaza; queda para nosotros**

Felipe lo deja explícitamente en nuestras manos («Fine with `--share` refusing a non-loopback bind»). El código actual falla cerrado, pero sin un mensaje claro:
- Con `BIND=0.0.0.0`, el main escucha en todas las interfaces. Los listeners privados en el mismo puerto chocan (EADDRINUSE en Linux), se omiten con un aviso (`index.ts:129-131`) y `cfg.listen` se queda en `{127.0.0.1}`.
- En `app.ts:126`, el guardia S3 rechaza con 403 «forbidden interface» todo socket cuya `localAddress` no esté en `share.listen`. Eso incluye las conexiones que entran por la interfaz del contenedor (el port publish de Docker). **No hay fuga:** nadie entra sin clave por 0.0.0.0. Pero `--share` dentro de Docker deja la UI inutilizable desde el host y no explica por qué.
- `isTrustedLocal` (`share.ts:82-87`) sigue exigiendo un socket loopback y un `Host` loopback, sin cabeceras de proxy. Una conexión desde el bridge de Docker (172.17.x) nunca es «trusted local».

### Hallazgos (no bloquean)

1. `index.ts:110`: la lista loopback no incluye `::ffff:127.0.0.1` ni `127.0.0.0/8`, así que esos binds dan un falso aviso. Es inocuo porque el aviso es conservador.
2. No hay test para `FRAMEBACK_BIND` ni para el aviso. Además, `BIND` se lee al importar el módulo (`index.ts:50`), lo que complica testearlo.
3. Fuera de share, con 0.0.0.0 el único guardia es Host/Origin (`app.ts:111-119`), que no autentica. El README (`README.md:96-99`) y SECURITY.md lo dicen con claridad y compose publica en 127.0.0.1. Es aceptable como opt-in documentado.
4. Cosmético: falta una línea en blanco antes de `## Docker` (`README.md:82`).

### Regresiones de seguridad del modo share

Ninguna. La allowlist (`remoteAllowed`), `isTrustedLocal`, el guardia S3 de interfaz, el limitador, la clave y la cookie no cambian. `share.listen` no incorpora `BIND`, así que un `0.0.0.0` nunca entra al conjunto de interfaces confiables.

---

## PR #2: Webhook

### Lo pedido, verificado

1. **`FRAMEBACK_WEBHOOK_ROOT`:** `relativeReviewDir` (`src/core/webhook.ts:39-46`) usa `path.relative` contra la raíz. Si la carpeta queda fuera de esa raíz (`..` o una ruta absoluta, como otra unidad en Windows), cae a `review/<stem>` (`webhook.ts:43-45`). Nunca se envía una ruta absoluta. Lo cubre el test en `webhook.test.ts:65-73`.
2. **Aviso con un servidor ya corriendo:** `src/cli/open.ts:134-138` imprime en stderr que `--webhook` se ignora en la rama `found === "frameback"`. Si el servidor arranca en este proceso, anuncia solo el origin, sin ruta ni secreto (`open.ts:185`).
3. **`redirect: "error"`** en el fetch (`webhook.ts:72`). Lo cubre el test en `webhook.test.ts:75-83`.
4. **`review.video_adopted` fuera del default:** `DEFAULT_EVENTS = "review.submitted,thread.message"` (`webhook.ts:14`). Lo cubre el test en `webhook.test.ts:75-79`.

### Firma HMAC y documentación

- La firma es correcta: `x-webhook-signature-v2 = hex(HMAC-SHA256(secret, "<ts>.<body>"))` y `x-webhook-timestamp` lleva segundos epoch (`webhook.ts:63-68`). Firma exactamente el `body` que se envía. El test recalcula la firma (`webhook.test.ts:31-43`).
- La doc da la fórmula (`README.md:90`, comentario de cabecera en `webhook.ts:5`), suficiente para verificarla. **Le falta** decir que hay que comparar en tiempo constante, que se firma el body crudo (antes de parsear el JSON) y que conviene rechazar timestamps viejos (anti-replay, p. ej. ±5 min). Tampoco dice que sin secreto no se envían ni la firma ni el timestamp. No bloquea: lo completamos nosotros (ver abajo).

### Otros hallazgos (no bloquean)

1. `webhook.ts:43`: `rel.startsWith("..")` también descarta una subcarpeta llamada `..algo`. Es un falso negativo inocuo, porque cae al fallback.
2. `store.ts:204`: `fireWebhook` se llama dentro de `appendEventLocked`, pero es síncrono hasta el `void (async…)` (`webhook.ts:69-80`). No retiene el lock ni bloquea la escritura.
3. `checkWebhookConfig` solo se valida en `open` (`open.ts:119`). Si otro punto de entrada tiene un `FRAMEBACK_WEBHOOK_URL` inválido, solo se ven errores en stderr por evento. Es menor.
4. Los imports del proyecto quedan antes de los `node:` (`open.ts:2`, `store.ts:10`). Es solo estilo.
5. **Conflicto esperado con #1:** los dos PRs agregan `### Added` bajo `[Unreleased]` en CHANGELOG y una sección nueva en el mismo punto del README (tras la línea 81). El segundo en entrar necesita rebase. Felipe ya se ofreció.

### Regresiones de seguridad del modo share

Ninguna en el código: #2 no toca `app.ts`, `share.ts` ni `index.ts`. **Interacción a tener presente:** un revisor remoto con la clave de `--share` genera eventos `actor: "human"` (submit, mensajes de hilo). Si el webhook está activo, esos eventos, con el texto del revisor, salen hacia la URL configurada. Es el comportamiento esperado, pero conviene mencionarlo en SECURITY.md.

---

## Lo que queda para nosotros después del merge

1. **`--share` debe rechazar un bind no loopback** con un error claro (en `startServer` o en `openCommand`, antes de detectar la red), como anunciamos en el PR #1. Además, agregar un test y una línea en SECURITY.md («share mode is not available in the container image»).
2. Opcional: ampliar la detección loopback del aviso (`index.ts:110`) a `127.0.0.0/8` y `::ffff:127.0.0.1`, y agregar un test del aviso.
3. **Doc de verificación del webhook:** agregar al README o a `docs/INTEGRATION.md` un snippet que verifique en tiempo constante (`timingSafeEqual`), sobre el body crudo y con ventana de timestamp. Indicar que sin secreto no se envían la firma ni el timestamp.
4. **SECURITY.md:** anotar que, con webhook y `--share` juntos, el texto de los revisores remotos sale a la URL configurada.
5. Opcional: documentar `FRAMEBACK_WEBHOOK_ROOT=/videos` en `docker-compose.yml`, comentado, una vez que ambos PRs estén dentro.
6. Orden de merge: primero #1 (con test (20) en verde) y luego el rebase de #2 sobre `main`. Re-verificar que CI de #2 pase tras ese rebase.
