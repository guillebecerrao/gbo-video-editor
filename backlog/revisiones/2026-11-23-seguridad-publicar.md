# Frameback: cierre de seguridad de la épica Publicar (EP-004, BL-063)

- **Fecha:** 2026-11-23. **Código revisado:** rama `feat/bl-063-seguridad-publicar` sobre main 51d4bc1: todo lo que
  agregó EP-004 (BL-057 contrato, BL-058 servidor de assets, BL-059 covers UI, BL-060 texto del post UI, BL-061
  paquete/zip, BL-062 superficie del agente) y lo que llegó después de la revisión de navegación
  (`2026-11-22-seguridad-navegacion-cierre.md`): BL-067 crear carpeta/proyecto, BL-068 notas y subidas a `contexto/`,
  BL-069 pedidos al agente.
- **No se repite** lo ya cerrado en las revisiones anteriores (M1, L1–L5, I1–I6 de navegación). BL-096 (aprobar un cover
  usa la `choice`; `assetVersions` con `anteriores/`) lo corrige otro carril y no se toca aquí.
- **Método:** (1) una suite de ataques end-to-end nueva en `frameback/src/server/hardening.test.ts` ("BL-063 · EP-004
  attack suite", 16 pruebas) contra un servidor en modo share sobre una copia del proyecto de fixtures de assets, con
  todos los principales (local, owner link, dispositivo pareado, reviewer link, nadie); (2) un flujo de publicación
  nuevo en `npm run smoke`; (3) ataques en vivo contra el binario construido (`npm run build`) en el puerto 5184:
  `serve --root <raíz temporal> --share` y `frameback open --share` adjuntándose para obtener el link de reviewer;
  peticiones enviadas a la dirección LAN de este Mac para que el servidor las trate como remotas (Tailscale no estaba
  corriendo, así que se usó `--share` de red local; la lógica de principales es la misma). Solo raíces temporales,
  borradas al final; puertos 4747/4748/4749/4760/5061 sin tocar.

## Resultado

Sin bypass de autenticación, sin escape de rutas, sin XSS. Tres hallazgos bajos y dos informativos corregidos; cuatro
informativos aceptados o diferidos con motivo. `npm audit --omit=dev`: 0 vulnerabilidades. Ataques en vivo: 50/50.

### Hallazgos

| # | Sev. | Hallazgo | Estado |
|---|---|---|---|
| L1 | Bajo | **Inyección de secuencias de escape en la terminal.** El cuerpo de un comentario, una respuesta o un `quote` escrito por quien tiene el link de reviewer (alguien externo) se imprimía crudo en `frameback watch --text`, `show`, `list` y `export` (y en el export Markdown de MCP): ESC/CSI/OSC (`\e]52` portapapeles, `\e]0` título, `\e[8m` texto oculto, `\e[2J`), `\r` para sobrescribir la línea, bidi overrides. Preexistente desde 0.1, no reportado antes. | **Corregido.** `terminalSafe` (core/export.ts) muestra todo carácter de control C0/C1 salvo TAB/LF y los bidi override como escapes visibles `\u001b`; aplicado en el export MD, `renderComment`, `formatEventText`, `formatCommentRow` y en todo stdout del CLI. JSON conserva el texto exacto (ya lo escapa JSON). Test + en vivo. |
| L2 | Bajo | **Una FIFO plantada cuelga el servidor.** `open(O_RDONLY)` sobre un named pipe bloquea un hilo de libuv para siempre; con 4 peticiones (una variante reemplazada por FIFO, un preview de Files, un final, o un `proyecto.json` FIFO en el descubrimiento) se detiene todo el I/O del servidor, también para los demás. Requiere escritura local en el proyecto, pero un reviewer puede gatillarlo repetidamente si la FIFO está en su set. Confirmado: el test nuevo falla (timeout 5 s) sin el fix. | **Corregido.** Aperturas de lectura de assets, paquete, Files/adjuntos, finales y estados de pedidos con `O_NONBLOCK` + `fstat` regular file; un manifiesto que no es archivo regular es inválido. Test (8 peticiones en paralelo) + en vivo. |
| L3 | Bajo | **Falsificación de la cabecera de un pedido al agente para lectores no estrictos.** Los parsers ya tomaban el primer bloque `---` (probado), pero un agente LLM o un lector YAML 1.1 podía ver como cabecera un segundo bloque `---` con YAML (`from: "local"`, `refs: [...]`) escrito en el texto del usuario; y valores como `project`/`refs` podían llevar NEL/U+2028/U+2029 crudos (saltos de línea para YAML 1.1). | **Corregido.** El texto va entre dos líneas `<!-- frameback-text <textFence> begin/end -->` con un fence aleatorio de 16 hex por archivo, listado en la cabecera (`textFence`, `textBytes`); el texto no puede contenerlo. Valores de cabecera con DEL/C1/U+2028/U+2029 escapados. Archivos anteriores sin fence se leen igual. PROTOCOL §11.1/§11.3, skill e INTEGRATION actualizados. |
| I1 | Info | Las notas de `contexto/` aceptaban caracteres de control (ESC…) que luego ve quien hace `cat` (solo owner/local escriben). | **Corregido.** 400 salvo TAB/LF/CR. |
| I2 | Info | Los nombres de carpeta (BL-067) aceptaban C1, NEL y U+2028/U+2029 (aparecen en rutas impresas y en la cabecera de pedidos). | **Corregido.** 400. |
| I3 | Info | El export Markdown (`show`/`export`) puede imitarse desde el cuerpo de un comentario de reviewer (`### c-0099 · …`, `- Agent: applied`), confundiendo a un agente que lea el Markdown. | **Diferido.** Cambiar el formato del export afecta a los agentes; el contrato es JSON (`watch --json`, `export --format json`, MCP JSON), que el skill ya recomienda, y ahí la estructura no se puede falsificar. Candidato a un ítem propio (citar cuerpos como bloque). |
| I4 | Info | Un hard link en `entregas/` o `final/` hacia un archivo fuera del proyecto pasa `openedInside` (verifica ruta, no número de enlaces) y se serviría (como imagen si los magic bytes coinciden, o dentro del zip). | **Aceptado, documentado.** Requiere escritura local (misma familia que L4/H5); rechazar `nlink > 1` rompería usos legítimos (APFS clones, copias de respaldo). SECURITY.md lo dice. |
| I5 | Info | Bomba de descompresión: una imagen ≤ 40 MB que declara dimensiones enormes. | **Aceptado.** El servidor nunca decodifica píxeles (solo lee la cabecera; un PNG de 100 000 × 100 000 se responde al instante, probado); el decodificado ocurre en el navegador de quien mira, acotado por el límite de 40 MB. |
| I6 | Info | El reviewer puede elegir una variante (también una marcada como faltante) y así orientar qué aprueba el owner; `Range` se ignora en el zip y en las imágenes (siempre 200 completo); el zip abre hasta 256 descriptores por petición. | **Aceptado.** La elección es acción de reviewer por diseño (SPEC §6) y nunca aprueba; la semántica de aprobar con `choice` la corrige BL-096. Ignorar `Range` es seguro (sin reanudación). Descriptores: solo owner/local. |

### Ataques (criterios de BL-063 y foco pedido)

| Ataque | Suite (hardening.test.ts) | En vivo (binario) |
|---|---|---|
| XSS en texto y nombres: `<script>`, `onerror`, `javascript:` en el post y en comentarios | post como `text/plain` nosniff + CSP sandbox, bloques verbatim en JSON; comentarios como JSON; UI renderiza texto (PostReviewXss.test) | — (cubierto por suite) |
| svg disfrazado de png/jpg, bytes jpeg en `.png`, RIFF/WAVE como `.webp` | 415 para todos los principales; variantes marcadas `missing` | 415 |
| Políglota HTML-en-JPEG | solo `image/jpeg` + nosniff + `default-src 'none'; sandbox`, `inline` con nombre saneado | igual |
| Dimensiones enormes | sin decodificar, respuesta < 2 s, tamaño desde la cabecera | — |
| Zip slip, symlinks, nombres hostiles en `final/` | una sola entrada con nombre desnudo; symlink y nombre hostil nunca entran; sin secreto | igual |
| Zip: HEAD, Range, descargas paralelas | HEAD = largo de GET; Range ignorado (200 completo); 5 descargas paralelas idénticas | igual |
| `variant` inexistente o hostil (`..`, `%2e%2e`, `A`, `%00`, `ａ` fullwidth, `post` en un set) | 404 / 4xx, nunca bytes | 4xx |
| `choice` inválida (letra inexistente, `../a`, número, array, `{}`, text/plain, Origin ajeno) | 400 / 403; la elección no cambia | 400 / 403 |
| `request` inválido (count 0/999/2.5, kind desconocido, `basedOn` inexistente, request en un post) | 400 | 400 |
| Reviewer pidiendo el paquete, el final, contexto, pedidos, carpetas, proyectos, `previous` | 403 (también `/API/…`); nadie → 401; nada escrito | 403 / 401 |
| Reviewer fuera de su revisión (otro set, el post) | 404 en asset, bundle y choice; `/api/reviews` lista solo la suya | 404 |
| Notas de contexto: `javascript:`, `data:`, `file:`, `vbscript:`, credenciales, controles, > 64 KB | 400 / 413; los `<…>` quedan codificados | 400 |
| Pedidos al agente: bloque `---` + YAML + cabecera copiada + fence falso en el texto | cabecera del servidor (`from: owner`, `refs: []`), texto exacto entre las líneas con el fence de la cabecera; fence distinto por archivo | igual |
| Carreras al crear carpeta/proyecto (8–10 a la vez) | exactamente un 201, el resto 409, sin carpetas temporales | 1 × 201, 9 × 409 |
| FIFO como variante, preview, final o manifiesto | respuestas 4xx inmediatas, el servidor sigue respondiendo | igual (8 en paralelo) |

### Smoke

`FRAMEBACK_SMOKE_PORT=5190 npm run smoke`: **PASS (59 checks)**. El bucle original y la fase de navegación corren igual;
la fase nueva de publicación (puerto +2) hace: `serve --root` sobre la copia del proyecto de assets → open-review del
cover con variantes a|b|c → comentar una región de b → pedir variantes (x3 basadas en b) → elegir b (una letra
inexistente es 400) → el paquete muestra ★ b y `approve` apunta a b → aprobar como final (la letra se cae, bytes de b)
→ el paquete muestra ✓ final → `Download package`: `application/zip` attachment, largo exacto, HEAD coincide, una sola
entrada con nombre seguro → el log tiene la región, el request y `choice.set`.

### Verificación

`npm ci` · `npm run typecheck` · `npm test` (82 archivos, 1394 pruebas, 1 omitida) · `npm run build` · smoke PASS ·
`npm audit --omit=dev` 0 vulnerabilidades.

Docs: SECURITY.md (fila de assets y choice, contexto y pedidos en la tabla de rutas; límites de EP-004/005; secciones
Publishing assets, Publishing package, FIFOs, Terminal and agent output, Agent request files), PROTOCOL §11.1/§11.3,
INTEGRATION §2b, skill §4, CHANGELOG.

**Veredicto:** OK para push desde seguridad, una vez integrada la rama con BL-096 y con la suite verde sobre el merge.
