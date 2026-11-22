---
component: ep-006-navegacion-y-carpetas
type: tool
version: 0.1
status: draft
agent_role: architect
last_sync: 2026-11-22
depends_on: [frameback-protocol-v1, ep-002-vista-de-guion, ep-003-mobile]
origen: EP-006 (respuestas de Guillermo en EP-004 P4 y EP-005 P2; PROPUESTA.md; decisiones 2026-11-22) · modo construcción directa, sin nodo OST
---

# EP-006 · Navegación y carpetas — Spec

## 1. Contexto y propósito

Frameback hoy es una pantalla por video (`?r=<rid>`), sin noción de proyecto; `edit/` es "una piscina de archivos".
Propósito (resultado de la épica): **Guillermo encuentra en segundos, desde el teléfono o el Mac, la versión final y sus
assets y lo que está en proceso**. Esta spec fija: manifiesto y descubrimiento de proyectos, plantilla y convención de
nombres, marco de navegación, Inicio, Archivos (ver, bajar, subir a `raw/`), "Aprobar como final", adopción opt-in de
la plantilla y el modelo de seguridad de todo lo nuevo que toca red. Base de EP-004 (Publicar) y EP-005 (Remoto).

## 2. Decisiones fijadas (Guillermo, 2026-11-22; no se reabren)

- Navegación Inicio → Proyecto → **Revisar** (video + guion de EP-002) · **Publicar** (EP-004) · **Archivos**. Riel en
  escritorio, barra inferior en teléfono. Inicio = lista por actividad reciente + búsqueda.
- Carpetas `raw/`, `contexto/`, `entregas/<pieza>/` (+ `anteriores/`), `final/<pieza>/`, `edit/` (taller). Lo mínimo al crear: `raw/`. (Subcarpeta por pieza: BL-090.)
- Convención de nombres (abajo, §4). No se aplica a revisiones en curso; rige para proyectos y renders nuevos.
- "Final" lo declara Guillermo; **Frameback copia a `final/`**. Covers y texto con contador propio (EP-004).
- Migración opt-in por proyecto (plan → dry-run → confirmación), nunca destructiva.
- Lanzar agentes desde la red: solo opción A (archivo de pedido; EP-005). Frameback **nunca ejecuta procesos** por red.
- PERFIL: Frameback funciona sin gbo-video; nada personal en `frameback/`; todo lo de red pasa revisión + ataques.

## 3. Manifiesto `proyecto.json` y descubrimiento

**Raíz configurada:** `frameback serve --root <dir>` o `FRAMEBACK_ROOT`. Sin raíz → Inicio muestra solo revisiones
sueltas (registry actual) y un aviso "configure a projects root". La raíz nunca se escribe en el repo ni en logs públicos;
la UI muestra solo rutas **relativas** a la raíz.

Contrato (normativo en `frameback/src/core/project.ts`, documentado en `PROTOCOL.md` §9; claves en inglés):
```jsonc
{ "schemaVersion": 1, "kind": "frameback.project",
  "name": "ia_entrevista-calle",            // display; default = nombre de carpeta
  "created": "2026-11-22",                  // YYYY-MM-DD
  "layout": { "raw": "raw", "context": "contexto", "deliveries": "entregas",
              "previous": "anteriores", "final": "final", "workshop": "edit" },  // opcional; defaults. previous: dentro de cada carpeta de pieza (BL-090)
  "pieces": [ { "id": "reel", "platforms": ["instagram", "tiktok"] } ],                     // opcional: se deduce de nombres
  "finals": { "reel": { "video": { "file": "final/reel/ia_entrevista-calle_reel_final.mp4",
                                   "from": "entregas/reel/ia_entrevista-calle_reel_v07.mp4", "at": "<iso>" } } } }
```
- Solo guarda lo que no se deduce del disco (piezas declaradas, punteros finales). Todo lo demás se clasifica por carpeta
  + patrón de nombre. Inválido o > 256 KB → proyecto se lista con chip `invalid manifest` y se trata como sin plantilla.
- `layout` permite otros nombres de carpeta (producto público); los valores deben ser rutas relativas internas
  (sin `..`, sin absolutas) o el manifiesto es inválido.
- **Descubrimiento:** recorrido desde la raíz, profundidad ≤ 5, presupuesto ≤ 20 000 directorios y ≤ 2 s; ignora
  dot-dirs, `node_modules`, y no desciende dentro de un proyecto encontrado (sin proyectos anidados). No sigue symlinks.
  Proyecto = carpeta con `proyecto.json` (`template: "v1"`) o heurística: `brief.md|guion.md` + (`raw/`|`RAW/`|`edit/`), o `raw/`|`RAW/` + `edit/` (sin brief), o `edit/` que contiene `review/`
  (`template: "none"`, chip "Sin plantilla"). Presupuesto agotado → `truncated: true` + aviso.
- **Caché:** índice en memoria invalidado por `mtime` de directorios; nunca es la verdad. Actividad reciente = máx.
  `mtime` de manifiesto, `entregas/`, `final/`, sus carpetas de pieza y `events.ndjson` de sus revisiones.
- **Revisiones de un proyecto:** las que ya existen junto a sus videos (`<dir>/review/<stem>/`, PROTOCOL §1 sin cambios)
  bajo la carpeta del proyecto. Mover revisiones a `.frameback/` queda fuera (evita tocar §1 y el contrato del agente).

## 4. Plantilla y convención de nombres

```
AAAA-MM-DD_topico_situacion/      fecha de grabación; tópico amplio
  proyecto.json   brief.md · guion.md (agente)
  raw/            originales; subidas del teléfono          contexto/   notas, links, audios, PDF, pedidos (EP-005)
  entregas/<pieza>/             versión vigente de la pieza + sus assets (covers, thumbs, post, variantes, sidecars) y sus review/<stem>/
  entregas/<pieza>/anteriores/  versiones previas de la pieza (+ sidecars y review/<stem>/)
  final/<pieza>/                lo aprobado de la pieza (copia), listo para bajar; final/<pieza>/.previous/ lo desplazado
  edit/       taller del agente     .frameback/  logs, locks
```
**Subcarpeta por pieza siempre (BL-090, Guillermo 2026-11-22)**, también con una sola pieza (`entregas/reel/`): de un
long form salen varios reels y cada uno se encuentra y se baja de su carpeta (`entregas/yt/`, `entregas/reel-1-hook/`,
`entregas/reel-2-consejo/`). `<pieza>` = la parte de pieza del nombre (`parseAssetName`). Fuente única: `pieceDirs`,
`locateShowcaseDir` y `classify` en `project.ts`. Otras subcarpetas de `entregas/` (`entregas/muestras/`) no son de
pieza: se muestran como sin clasificar y nadie las toca.
Archivo: `<topico>_<situacion>_<formato>[_<artefacto>][_<variante>]_<vNN|final>.<ext>` — regex normativa en
`project.ts`: partes `[a-z0-9]+(-[a-z0-9]+)*`; `formato` ∈ `reel|yt|feed` (varias piezas del mismo formato: sufijo `-N-slug`, p. ej. `reel-2-backstage` — número y slug, decisión de Guillermo 2026-11-22); `artefacto` ∈ `cover-9x16|cover-4x5|thumb-16x9|post`; `variante` = una letra `a`–`z`
(extensión derivada para EP-004; las variantes de una ronda comparten `vNN`); `vNN` dos dígitos (≥ `v100` permitido);
`final` en vez de `vNN`. Sidecars siguen al video: `….srt`, `….timeline.json`, `….script.json`.
- **Pieza** = `formato[-N]`. **Artefacto** = video (sin sufijo) | cover | thumb | post.
- Clasificación: `entregas/<p>/` → `current`; `entregas/<p>/anteriores/` → `previous`; `final/<p>/` → `final` (el
  nombre debe ser de la pieza `<p>`); nombre fuera de patrón, de otra pieza, `_final` fuera de `final/`, subcarpeta sin
  pieza o más profunda → `unclassified` con razón (se muestra en "Sin clasificar", nunca se esconde). `edit/` = taller (plegado).
- **Compatibilidad (decisión BL-090): el layout plano anterior se sigue leyendo** como legado de la plantilla: `_vNN`
  directo en `entregas/` → `current`, en `entregas/anteriores/` → `previous`, `_final` directo en `final/` → `final`.
  No se migra solo: `adopt` sobre un proyecto ya adoptado responde `already_adopted` + aviso `flat_layout`; aprobar un
  archivo plano copia a `final/<p>/` y desplaza el final plano viejo a `final/<p>/.previous/<iso>/`.
- Sin tildes/ñ/mayúsculas: `parseAssetName` falla con razón legible (`frameback check` la reporta). Frameback **no
  renombra** nunca; quien escribe los nombres es el productor (gbo-video vía pedido externo) o el usuario.

## 5. Marco de navegación (web)

**Rutas** (sobreviven reinicios; guardables en la pantalla de inicio):
`/` Inicio · `/p/<path>/review/<piece>?v=NN&r=<rid>` · `/p/<path>/publish/<piece>` (EP-004) · `/p/<path>/files/<sub…>`.
`<path>` = ruta relativa a la raíz, segmentos URL-encoded. Resolución: **prefijo más largo que sea un proyecto
indexado** (no hay anidados, así que es único); lo que sigue es sección + pieza/subruta. Sección desconocida → 404 de
la app con link a Inicio; proyecto inexistente → "Project not found" + Inicio.
- **Compatibilidad `?r=<rid>`:** si el video de la revisión está dentro de un proyecto indexado → `replaceState` a su
  ruta `/p/…/review/<piece>?r=<rid>`; si no → la vista suelta actual, sin marco de proyecto. Links de `--share` viejos
  siguen funcionando.
- **Escritorio ≥ 1101 px:** riel izquierdo 72 px (icono + etiqueta): Proyectos, Revisar, Publicar, Archivos; punto de
  "pendiente" por sección. 701–1100: riel 56 px solo icono (`aria-label` + tooltip). TopBar gana miga
  `Proyecto ▸ pieza ▾ ▸ vNN ▾`. EP-002 S5 (split guion|video) vive dentro de Revisar sin cambios internos.
- **Teléfono ≤ 700 px:** barra inferior 52 px + safe-area con Revisar · Publicar · Archivos; Inicio vía `‹ Proyectos`.
  Con la `Sheet` de EP-003: la barra va **debajo** de la `ActionBar`; se **oculta** con hoja en `full`, composer abierto
  / teclado visible (`useKeyboardInset`) y en horizontal (secciones pasan al menú `⋯`). Las pestañas de la hoja
  (Comentarios · Guion) son el segundo nivel.
- **A11y:** `<nav aria-label="Sections">` + `aria-current="page"`; foco al `h1` de la sección al cambiar; atajos
  `g p` (Inicio) y `g 1/2/3` (no chocan con `1/2/3` de layout de EP-002); objetivos táctiles ≥ 44 px.
- Revisor con link de revisión (rol `reviewer`, §9): sin riel ni Inicio; solo la vista de revisión como hoy.

## 6. Inicio

- Lista de proyectos por actividad reciente (máx. 200; "ver más" pagina), tarjeta: nombre, ruta corta, chips
  (`v07 en revisión · 2 abiertos`, `Final ✓`, `Sin plantilla`, `invalid manifest`), miniatura opcional (si hay
  snapshot existente; no se generan thumbnails en el servidor en esta épica).
- Búsqueda: subcadena sobre nombre + ruta, sin distinguir mayúsculas ni tildes (NFD), en cliente sobre el índice;
  debounce 150 ms. Sin resultados → "No projects match '<q>'".
- Revisiones sueltas (registry fuera de proyectos) en una sección final "Other reviews".
- Vacíos/errores: sin raíz → aviso con el flag; raíz inaccesible → error con ruta relativa "(root)"; índice truncado →
  aviso; servidor caído → splash con reintento.

## 7. Archivos

- **Accesos fijos:** Final · En revisión (`entregas/`) · Raw · Contexto; con Final o En revisión activos, una fila de
  chips de pieza (`yt`, `reel-1-hook`…) abre `final/<p>/` o `entregas/<p>/` (BL-090); debajo, árbol con migas; "Sin clasificar";
  "Taller del agente" (`edit/`) plegado. Nunca se listan: `.frameback/`, dot-files, `*.part`, `review/` (se ven desde
  Revisar), sidecars (`.timeline.json`, `.script.json`).
- Entrada: nombre, tipo, tamaño, fecha, insignia (`v07`, `final ✓`, variante). Ordenable por nombre/fecha.
  Directorio con > 2 000 entradas → paginado por servidor (`cursor`).
- **Vista previa** inline: video (Range), imagen (`jpg|png|webp|gif`; `heic` solo descarga), `.md|.txt|.srt|.vtt`
  como **texto plano** (≤ 1 MB), PDF solo descarga en remoto. `svg|html|htm|xml|js` **nunca inline**: siempre
  `Content-Disposition: attachment` + `text/plain`/`application/octet-stream`; `X-Content-Type-Options: nosniff`.
- **Bajar:** `Content-Disposition: attachment; filename*=UTF-8''…`. (Guardar al carrete con Web Share = EP-005.)
- **Subir a `raw/`** (selección múltiple, desde el carrete): cola visible por archivo con progreso, velocidad y
  reintento; protocolo reanudable por partes (§8.1); se puede cerrar la pestaña y retomar (la cola se recuerda en
  `localStorage` por nombre+tamaño+`lastModified`; el usuario re-elige el archivo y continúa desde el offset).
- **Fuera de alcance v1:** borrar, mover, renombrar, crear carpetas dentro del proyecto (crear proyecto = EP-005).

## 8. Escrituras del servidor

### 8.1 Subida reanudable
`POST /api/project/uploads {path, dest:"raw", name, size, lastModified}` → `{uploadId, offset, finalName}` ·
`PUT /api/uploads/:id` (header `Upload-Offset`, cuerpo octet-stream ≤ 8 MiB) → `{offset, done}` · `GET /api/uploads/:id`
→ offset actual · `DELETE /api/uploads/:id` aborta (borra solo su `.part`).
- Escribe en `<raw>/.<finalName>.<uploadId>.part`; al completar `size` → fsync + `rename` atómico a `finalName`; si
  existe, sufijo `-2`, `-3`… (**nunca sobreescribe**). Offset distinto al esperado → 409 con el offset real.
- **Nombre:** NFC, sin separadores, sin control chars, sin `..` ni punto inicial, ≤ 120 bytes UTF-8, extensión en
  allowlist (`mp4 mov m4v webm mkv jpg jpeg png heic heif webp gif m4a mp3 wav aac caf ogg opus pdf md txt srt vtt`).
  Se conserva el nombre original saneado (los originales no siguen la convención).
- **Límites:** archivo ≤ `--max-upload-gb` (default 8, tope 50); espacio libre tras subir ≥ 2 GiB (si no, 507);
  ≤ 4 sesiones abiertas por principal y 16 en total (429); sesión inactiva 24 h → se descarta su `.part`.
- Concurrencia: un `PUT` a la vez por sesión (lock en memoria; segundo → 409). Dos sesiones al mismo nombre → nombres
  finales distintos. Reinicio del servidor: sesiones se reconstruyen desde los `.part` (id y tamaño en el nombre/JSON
  hermano `.part.json`).

### 8.2 Aprobar como final
`POST /api/project/final {path, file, acknowledgeOpen?:boolean}` — solo proyectos con plantilla (`template: v1`); en
legacy el botón muestra "Adopt the template first".
- Precondiciones: `file` clasificado `current` o `previous` con `vNN`; si su revisión tiene comentarios abiertos
  → 409 `open_comments` salvo `acknowledgeOpen` (la UI confirma "Aprobar igual").
- Efecto: copia (tmp + rename) a `final/<pieza>/<base>_final.<ext>` (+ su `.srt` si existe); la copia final anterior del
  mismo artefacto (y un final plano anterior a BL-090) se **mueve** a `final/<pieza>/.previous/<iso>/` (nunca se borra); actualiza `finals` del manifiesto; agrega línea a
  `.frameback/project.log.ndjson` (`{at, actor, action:"final", from, to, replaced}`). Todo bajo lock del proyecto
  (`.frameback/.lock`, mismo mecanismo que el store). Sin espacio → 507 sin efectos parciales.
- UI: botón **Aprobar como final** en Revisar (vista de versión) y en Archivos (entrada versionada). Chip verde.

### 8.3 Adoptar plantilla (opt-in, por proyecto)
`frameback adopt <dir> [--json]` = plan (dry-run, sin escribir) · `frameback adopt <dir> --apply <planHash>` ·
`frameback adopt --undo <log>`. HTTP: `POST /api/project/adopt/plan` (local y owner) y `POST /api/project/adopt/apply
{path, planHash}` (**solo local**). Ejecuta el servidor/CLI con código determinista (sin LLM); un subagente puede
correr el CLI.
- **Solo mueve, nunca renombra ni borra ni sobreescribe.** Reglas: `RAW/`→`raw/` (archivo a archivo; colisión =
  conflicto); videos versionados `*_vN` sueltos en `edit/` o raíz → el más reciente por base a `entregas/<pieza>/`, los demás a
  `entregas/<pieza>/anteriores/`, **cada uno con sus sidecars y su `review/<stem>/`**; covers versionados (`cover|thumb` +
  `_vN`) igual; crea `contexto/`, `final/`, `proyecto.json` (name = carpeta, `pieces` inferidas, `finals: {}`). Todo lo
  ambiguo queda en `untouched` con razón. Symlinks y cruces de volumen (EXDEV) = conflicto.
- **Por pieza (BL-090):** destino `entregas/<pieza>/` (vigente) y `entregas/<pieza>/anteriores/` (resto). Pieza = la del
  nombre convencional; para un nombre legacy, la base si es id de pieza (`reel_vN` → `reel`) o su primera palabra
  (`reel_madre_vN` → `reel`). Dos bases de video en la misma pieza → `ambiguous_piece`; sin pieza → `no_piece`: ambas se
  retienen enteras con aviso. Un cover sin pieza va a la única pieza de video del plan; si hay varias o ninguna, se
  retiene. `entregas/muestras/` y toda subcarpeta que no sea de pieza quedan intactas (se informan en `untouched`).
- `planHash` = sha256 del plan + mtimes de origen; si el disco cambió → 409 `plan_stale`, se re-planifica.
- Si `review.json` guarda rutas que cambian, el plan incluye la reescritura de solo esos campos (con copia `.bak`).
- Log `.frameback/adopt/<iso>.json` con cada op y su inversa; `--undo` revierte en orden inverso, se detiene en el
  primer conflicto y lo informa. Tras aplicar, `frameback open` de un video movido retoma su revisión y comentarios.

## 9. Modelo de seguridad (todo lo que toca red)

Principales: **local** (`isTrustedLocal`), **owner** (clave de dueño; en esta épica por proceso con el mismo TTL de
`--share`, cookie `frameback_owner` HttpOnly SameSite=Strict, impresa **solo en la terminal**, nunca en links de
revisión ni en `/api/share`; EP-005 la reemplaza por dispositivos emparejados persistentes y revocables) y
**reviewer** (clave actual de `--share`). Mínimo privilegio:

| Acción | local | owner | reviewer |
|---|---|---|---|
| Revisar (allowlist actual de `share.ts`) | ✓ | ✓ | ✓ |
| Inicio, buscar, detalle de proyecto, listar/preview/bajar archivos | ✓ | ✓ | ✗ |
| Abrir la revisión de un video del proyecto (`open-review`) | ✓ | ✓ | ✗ |
| Subir a `raw/` | ✓ | ✓ | ✗ |
| Aprobar como final | ✓ | ✓ | ✗ |
| Plan de adopción (lectura) | ✓ | ✓ | ✗ |
| Aplicar/deshacer adopción | ✓ | ✗ | ✗ |
| Crear proyecto / carpeta, notas de contexto, pedidos (EP-005) | ✓ | ✓ (EP-005) | ✗ |
| Registrar videos arbitrarios, `video-info`, `/api/share`, health | ✓ | ✗ | ✗ |
| Borrar / mover / renombrar / ejecutar procesos | ✗ | ✗ | ✗ |

- Capacidades como código puro (`frameback/src/server/capabilities.ts`: `can(principal, action)`), aplicadas por
  middleware antes de cada ruta; `remoteAllowed` del reviewer no cambia. Default: **denegar**.
- **Confinamiento:** toda ruta entra como relativa a la raíz; `safeResolve(root, rel)` rechaza absolutas, `..`, NUL,
  `\`, segmentos vacíos, y compara `realpath` (symlink que sale de la raíz o del proyecto → 403). Escrituras solo en
  `raw/`, `final/`, `.frameback/` (y en EP-005 `contexto/` y carpeta nueva). TOCTOU: abrir con `O_NOFOLLOW` donde aplique
  y re-validar `realpath` del padre antes de `rename`.
- Origin/Host guard actual se mantiene para todas las escrituras (CSRF); límites de cuerpo por ruta; rate limit de
  claves existente aplica a la clave owner.
- Nombres y `.md` se renderizan como texto (React escapa; sin `dangerouslySetInnerHTML`). Errores sin rutas absolutas.
- Aviso de `--share` actualizado: diferencia "reviewer link" (revisa) de "owner link" (ve y sube archivos del root).
- Revisión de seguridad + ataques registrada en `backlog/revisiones/` antes de cualquier push (N12).

## 10. Slices (orden; tras N1 paralelizables, máx. 4 carriles entre todas las épicas)

Verificación: `cd frameback && npm run typecheck && npm test` (+ `npm run build && npm run smoke` en N12).

| Slice | Qué | Tamaño | Depende de |
|---|---|---|---|
| N1 | Contratos + fixtures: `project.ts` (manifest zod, `parseAssetName`, `classify`, `safeResolve`, `discover` puro con fs inyectable), tipos de API en `api.ts`, `capabilities.ts`, PROTOCOL §9, fixtures de proyectos, demo de raíz | M | — |
| N2 | `frameback serve --root`, índice/caché, `GET /api/projects`, `GET /api/project`, `POST /api/project/open-review` | M | N1 |
| N3 | Principales en share mode: clave owner, middleware de capacidades, aviso | M | N1 |
| N4 | Marco web: router `/p/…`, compat `?r=`, riel/barra inferior, miga, convivencia con Sheet | M | N1, BL-036 |
| N5 | Inicio (lista, búsqueda, vacíos) | S | N2, N4 |
| N6 | Archivos lectura: listar, preview segura, bajar | M | N2, N3, N4 |
| N7 | Subida reanudable: servidor (§8.1) | M | N1, N3 |
| N8 | Subida: cola en cliente con progreso y reanudar | M | N6, N7 |
| N9 | Aprobar como final (servidor + UI) | M | N2, N3, N6 |
| N10 | Adoptar plantilla: plan + dry-run (core + CLI) | M | N1 |
| N11 | Adoptar plantilla: aplicar/deshacer + log + UI | M | N10, N2, N6 |
| N12 | Seguridad, ataques, smoke y docs | S | N2–N11 |

Criterios por slice: en cada ítem `BL` (lote `nav-1`). Criterio transversal: Frameback sin raíz y sin gbo-video se
comporta exactamente como hoy (smoke actual en verde).

## 11. Riesgos

1. **gbo-video no respeta plantilla/nombres** → "Sin clasificar" visible + `frameback check`; pedido externo (§12).
2. **Alto en el teléfono** (topbar + video + hoja + ActionBar + barra) → reglas de ocultado §5; probar en iPhone real.
3. **Superficie de red nueva** (listar, bajar, subir) → §9, N12 antes de push; owner key nunca en links de revisión.
4. **Escaneo lento** de raíces grandes → presupuesto + caché por mtime + `truncated`.
5. **Romper revisiones al adoptar** → move-only con review dirs, `planHash`, log + undo, test de reapertura.
6. **Choque con EP-002** en `App.tsx`/`styles.css` → N4 después de BL-036; N1 no toca `schema.ts` (manifiesto en
   `project.ts`) para no chocar con BL-041.

## 12. Fuera de alcance y externos

- Fuera: mover revisiones a `.frameback/`, renombrar en masa, thumbnails generados por el servidor, gestor de archivos
  (borrar/mover), publicar a redes.
- Externos (repo gbo-video-method, ver `PEDIDO-gbo-video.md`): renders con la convención de nombres; escribir en las
  carpetas de la plantilla y crear `proyecto.json` al hacer scaffold.

## 13. Preguntas abiertas (con recomendación)

1. **Adopción "ejecutada por un subagente"** (decisión 5) vs. ejecutor determinista del servidor/CLI. Recomiendo el
   ejecutor determinista (auditable, con undo) y que el subagente lo invoque por CLI: cumple "nunca en el hilo principal".
2. **Nombre `proyecto.json` en un producto público en inglés.** Recomiendo mantenerlo (decidido) y aceptar también
   `frameback.project.json` como alias de lectura.

## Changelog
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-11-22 | Claude (spec-driven-development) | Spec inicial desde EPICA + PROPUESTA + decisiones 2026-11-22: manifiesto, plantilla/nombres, marco, Inicio, Archivos, final, adopción, seguridad, 12 slices. |
| 0.2 | 2026-11-22 | Claude (builder BL-090) | §3/§4/§7/§8.2/§8.3: subcarpeta por pieza siempre (`entregas/<pieza>/`, `entregas/<pieza>/anteriores/`, `final/<pieza>/`); layout plano anterior se sigue leyendo; adopt por pieza con `no_piece`/`ambiguous_piece`. |
