# EP-006 — Propuesta de arquitectura de información y plantilla de carpetas

> 2026-11-22 · product-design · Propuesta (no es spec ni código). Insumo para aclarar EP-006 y, de rebote, EP-004 y EP-005.
> Base: respuestas `R.-` de EP-004 y EP-005, EP-002 §9 (decisiones 2026-11-22), EP-003 (`AUDITORIA.md`, `TIMELINE-REFERENTES.md`),
> la UI actual (`App.tsx`, `Sheet.tsx`, `TopBar.tsx`, `ActionBar.tsx`), `PROTOCOL.md`, la skill gbo-video y dos proyectos reales (solo listados).
> Mockup estático (escritorio + teléfono): ver el reporte de la sesión (scratchpad `ep006/mockup.html`).

## 1. Usuario, trabajo y lo que vimos

- **Quién:** un creador que produce solo, con un agente que edita en un Mac de oficina. Revisa en el Mac o en el teléfono (Tailscale), a veces en la calle.
- **Trabajo principal:** "dime qué está listo para publicar y dámelo", y luego "revisa lo que está en proceso y dile al agente qué cambiar".
- **Hoy:** Frameback es una pantalla para un video (`?r=<stem>`), con un selector de revisiones mínimo (`ReviewChooser`). No hay noción de proyecto.
- **El caos en disco** (dos proyectos reales): `edit/` tiene 25-30 entradas en la raíz mezclando scripts (`gbo_render.py`, `cut_energy.py`),
  audios intermedios, EDL (`edl.json`, `edl.next.json`, `edl_v1.json`…), logs, `__pycache__`, carpetas de trabajo (`frames/`, `checks/`, `sep/`, `df/`)
  y, perdidos en medio, los dos o tres archivos que el creador quiere ver (`reel_v1.mp4`, `preview_madre_v3.mp4`). Las revisiones viven en `edit/review/`.
  `RAW/` y `raw/` conviven. Covers en `edit/thumbnail/cover_A_v1.png` + `.json` + `make_cover_v1.py` suelto; el texto del post en `publicacion.md` en la raíz.
  Los proyectos están a profundidad variable dentro de `video-creation/` (2 a 4 niveles).

## 2. Principios

1. **Lo final primero.** Cada pantalla responde primero "¿qué está listo?" y después "¿qué está en proceso?". Lo final se ve verde y en un solo lugar.
2. **Un solo patrón de revisión.** Video, guion, cover y texto se revisan igual: *visor + comentarios anclados + enviar ronda → el agente produce vN+1*.
   Cambia el visor y el tipo de ancla (tiempo, región de imagen, fragmento de texto); el panel de comentarios, el composer, los estados y el loop son los mismos.
3. **El disco es la verdad; Frameback lo lee.** La estructura se entiende sin Frameback (en Finder) y Frameback no inventa estado que no esté en archivos.
4. **Separar vitrina de taller.** Lo que el creador mira (`entregas/`, `final/`, `raw/`) no se mezcla con el trabajo del agente (`edit/`).
5. **Escritorio y teléfono, misma arquitectura.** Mismas secciones y mismas URLs; cambia la forma (riel ↔ barra inferior, split ↔ pestañas de la hoja).
6. **La red solo agrega datos, nunca ejecuta.** Ver, comentar, subir y bajar sí; lanzar procesos desde la red es una decisión abierta aparte (§9).

## 3. Modelo de navegación

```
Inicio (Proyectos)  ──►  Proyecto  ──►  Revisar  (Video + Guion)        por pieza ▸ versión
   lista del Mac                        Publicar (Covers + Texto del post)
   "Pendiente de ti"                    Archivos (Final · En revisión · Raw · Contexto · Taller)
   Nuevo proyecto
```

- **Objetos:** `Proyecto` (una carpeta) → `Pieza` (un entregable: `reel`, `youtube`, `short-2`) → `Artefacto` (video, cover 16:9/9:16/4:5, texto del post; el guion acompaña al video)
  → `Versión` vN (con variantes A, B, C cuando el agente propone varias) → `Revisión` (comentarios sobre una versión). Un proyecto típico tiene 1 pieza; se soportan varias.
- **URLs** (sobreviven reinicios y se pueden guardar en la pantalla de inicio): `/` inicio · `/p/<ruta>/revisar/<pieza>?v=4` ·
  `/p/<ruta>/publicar/<pieza>/covers?f=9x16` · `/p/<ruta>/publicar/<pieza>/texto` · `/p/<ruta>/archivos/<subruta>`. `<ruta>` = ruta relativa a la raíz `video-creation/`.
  `?r=<stem>` actual sigue funcionando (redirige a su proyecto si lo hay; si no, abre la revisión suelta como hoy).
- **Escritorio (≥ 1101 px):** **riel vertical izquierdo** de 72 px con icono + etiqueta visible (no solo icono): arriba *Proyectos* (vuelve al inicio),
  luego *Revisar*, *Publicar*, *Archivos*; abajo estado de conexión y ayuda. Cada ítem muestra un punto si hay algo esperándote (versión nueva, pregunta del agente).
  La barra superior actual se conserva y gana una miga: `Proyecto ▸ pieza ▾ ▸ v4 ▾` (el `VersionSwitcher` crece a selector de pieza + versión).
- **Tablet (701-1100 px):** riel colapsado a 56 px (solo icono, con `aria-label` y tooltip); el resto como hoy.
- **Teléfono (≤ 700 px):** **barra de pestañas inferior** con las 3 secciones (Revisar · Publicar · Archivos), 52 px + safe-area. Inicio se alcanza con `‹ Proyectos` en la barra superior.
  Coherencia con la hoja (`Sheet.tsx`): la barra de secciones va *debajo* de la `ActionBar`; las pestañas de la hoja son el segundo nivel
  (*Comentarios · Guion* en Revisar; *Comentarios* en el visor de un cover). Para no robar alto al video: la barra de secciones **se oculta** cuando la hoja
  está en `full`, cuando el composer está abierto (teclado arriba) y en horizontal (ahí las secciones van al menú `⋯`). Reaparece al bajar la hoja.
- **Accesibilidad:** riel y barra son `<nav aria-label="Secciones">` con `aria-current="page"`; atajos `g p` (proyectos), `1`/`2`/`3` (secciones) solo con teclado;
  objetivos ≥ 44 px en táctil; foco gestionado al cambiar de sección (va al encabezado de la sección).

## 4. Pantallas

### 4.1 Inicio — Proyectos
- **Pendiente de ti** (franja arriba, máx. 5): "reel v4 listo para revisar", "3 covers 9:16 nuevos", "el agente preguntó algo". Un toque lleva al lugar exacto.
- **Lista de proyectos**: orden por actividad reciente; filtro por carpeta (chips con las carpetas de primer nivel de `video-creation/`) y búsqueda por nombre.
  Tarjeta: miniatura (frame del último video), nombre, ruta corta, chips de estado (`v4 en revisión · 2 abiertos`, `Final listo ✓`, `Sin plantilla`).
- **Nuevo proyecto**: hoja/diálogo con nombre (sugerido `AAAA-MM-DD Nombre`) y **selector de ubicación** tipo "Guardar como": migas desde `video-creation/`,
  lista de subcarpetas, `+ Nueva carpeta` en línea, y la ruta final visible antes de confirmar. Crea la carpeta, `raw/` y `proyecto.json`. Nada más (el resto lo arma el agente).
  Al terminar ofrece *Subir material* (va a Archivos ▸ Raw) y *Pedirle al agente que empiece* (ver §9.1).
- **Vacíos/errores:** sin proyectos → "Crea tu primer proyecto o abre un video con `frameback open`"; raíz inaccesible → mensaje con la ruta configurada.

### 4.2 Revisar — Video + Guion
- Es la pantalla actual sin cambios internos, montada dentro del marco (riel + miga). En escritorio, split *guion | video* 40/60 de EP-002; en teléfono, *Guion* es pestaña de la hoja.
- Selector de pieza ▾ y versión ▾ en la miga. La versión vigente se marca `en revisión`; anteriores `reemplazada` (solo lectura); la aprobada `final ✓`.
- Nuevo: botón **Aprobar como final** (con confirmación) cuando la revisión no tiene comentarios abiertos. Ver §5.

### 4.3 Publicar — Covers + Texto del post
- **Paquete de publicación** (franja arriba, por pieza): `Video ✓ v7 · Subtítulos ✓ · Thumbnail 16:9 ◐ v3 · Cover 9:16 ✓ · Cover 4:5 — · Texto ◐ v2`.
  ✓ final, ◐ en proceso, — sin producir. Es el atajo al resultado esperado de la épica; también aparece en Archivos ▸ Final.
- **Covers** (sub-pestaña): selector de formato (Thumbnail YouTube 16:9 · Cover Reels/TikTok 9:16 · Cover feed 4:5) y la versión vigente con sus variantes
  **lado a lado a la misma altura** (A | B | C). Interacciones:
  - Arrastrar sobre un cover = comentario con **región** (mismo composer; ancla = artefacto + variante + región normalizada, sin tiempo). Tocar = punto.
  - **Vista en contexto**: interruptor que muestra cada variante a tamaño real de feed (thumbnail a 320 px de ancho, como pide `remotion.md`), recortes de grilla y zonas seguras.
  - **Elegir** una variante (★, una por formato) = base de la siguiente ronda o candidata a final. **Pedir variantes**: preset del composer ("dame 3 más en esta línea").
  - Selector de versión ▾ para ver rondas anteriores (solo lectura, como el selector de guion de EP-002 S11).
  - Teléfono: grilla de 2 columnas por formato; tocar abre el cover a pantalla completa con la hoja de comentarios (patrón de la auditoría EP-003).
- **Texto del post** (sub-pestaña): un bloque por plataforma (Instagram, TikTok, YouTube título + descripción) con contador de caracteres y **Copiar** por bloque
  (en el teléfono es lo que se pega en la app). Seleccionar texto = comentario anclado al fragmento (mismo mecanismo que el guion de EP-002 S7).
  El agente puede responder con una **propuesta antes/después** (patrón S10); aceptar = entra en vN+1. Versiones ▾ como en covers.
- **Enviar ronda** de Publicar envía en un solo paquete al agente todos los artefactos de la sección con comentarios (covers y texto).
- **Vacío:** "El agente aún no produce covers para esta pieza" + **Pedir primera versión** (deja un pedido; ver §9.1).

### 4.4 Archivos
- **Accesos fijos** arriba: **Final** (verde, primero), **En revisión** (`entregas/`), **Raw**, **Contexto**. Debajo, el árbol completo con migas.
  **Taller del agente** (`edit/`) aparece plegado y atenuado al final ("mostrar archivos del agente"); `.frameback/` nunca se muestra.
- Lista: icono por tipo, nombre, insignia de versión (`v4`, `final ✓`), tamaño, fecha. Vista previa en línea de video, imagen, PDF, `.md` y `.srt` (solo lectura).
- **Bajar**: en el teléfono usa la hoja de compartir del sistema (Web Share con archivos → "Guardar video"/"Guardar imagen" al carrete); si no está disponible, descarga normal.
  En Final, **Bajar paquete** baja todo lo de la pieza (o lo comparte uno por uno en iOS, que no guarda zips en Fotos).
- **Subir** (solo a `raw/` y `contexto/`): selección múltiple desde el carrete, cola visible con progreso por archivo, subida por partes reanudable
  (archivo `.part` oculto y renombrado atómico al terminar) para videos de varios minutos; se puede ir subiendo de a poco. Sin borrar ni renombrar desde la red en v1.
- **Contexto para el agente**: además de archivos, *Nota* (texto) y *Link* se guardan como `.md` en `contexto/`; las notas de voz y PDF suben como archivos.

## 5. Versiones y "final", igual en todas las secciones

| Estado | Dónde vive | Cómo se ve | Quién lo cambia |
|--------|-----------|------------|-----------------|
| En revisión (vigente) | `entregas/<pieza>/` | chip azul `v4 · en revisión` | el agente al entregar |
| Reemplazada | `entregas/<pieza>/anteriores/` | chip gris, solo lectura | el agente al entregar la siguiente |
| Elegida (variante) | marca en la revisión | ★ sobre la variante | el creador |
| Final | `final/<pieza>/` + puntero en `proyecto.json` | chip verde `final ✓`, primero en listas | el creador con **Aprobar como final** |

- "Final" es un **acto humano** (checkpoint de juicio). Es por artefacto: el video puede ser final mientras el cover 4:5 sigue en proceso.
- Al aprobar, se copia el archivo a `final/<pieza>/` (copia, no mover: la cadena de revisiones sigue intacta) y se escribe el puntero. Re-aprobar otra versión reemplaza la copia anterior.
- El selector de versión es el mismo componente en Revisar, Covers y Texto: vigente arriba, final marcado, anteriores en solo lectura.

## 6. Plantilla de carpeta del proyecto

```
<proyecto>/                     dentro de video-creation/…, elegido con el selector
  proyecto.json                 manifiesto mínimo (lo crea quien crea el proyecto)
  brief.md · guion.md           los escribe el agente (como hoy)
  raw/                          originales; lo único obligatorio al crear; subidas del teléfono
  contexto/                     notas, links, audios y PDF para el agente
  entregas/<pieza>/             lo que se revisa: SOLO la versión vigente de cada artefacto (+ variantes)
    anteriores/                 versiones previas (reemplaza a edit/_reemplazados/)
  final/<pieza>/                lo aprobado, listo para bajar y publicar
  edit/                         taller del agente: transcripts, EDL, scripts, audio, frames, checks, proxies, logs
  .frameback/                   revisiones (comentarios, eventos, snapshots) e índice; no se toca a mano
```

**Nombres** (en `entregas/`, `anteriores/` y `final/`; la pieza va también en el nombre porque al bajar al carrete se pierde la carpeta):
`<pieza>[_<artefacto>-<formato>][_<variante>]_v<N>.<ext>`

| Ejemplo | Qué es |
|---------|--------|
| `reel_v4.mp4` + `reel_v4.srt` + `reel_v4.timeline.json` + `reel_v4.script.json` | video vigente y sus sidecars (los sidecars no se listan en Frameback) |
| `reel_cover-9x16_B_v2.png` (+ `.json` de props) | variante B de la ronda 2 del cover 9:16 |
| `reel_cover-16x9_A_v3.png` | thumbnail de YouTube (cover 16:9) |
| `reel_post_v2.md` | texto del post, un bloque por plataforma |

- Formatos: `16x9`, `9x16`, `4x5`. Variantes: `A`…`Z`; una ronda del agente = una versión, sus variantes comparten `vN`.
- **Contadores:** el video mantiene un solo contador de preview a final (regla actual de la skill); `.srt` y sidecars siguen al video.
  Covers y texto tienen **contador propio por artefacto y formato** (se iteran solos). Esto cambia la regla "los asociados llevan la versión de la pieza" (pregunta 3).
- En `final/` el archivo conserva su nombre con versión (trazable); la carpeta ya dice que es final.
- **Generadores** (`make_cover_v1.py`, props de Remotion de trabajo, hojas de contacto `sheets/`) van a `edit/`, nunca a `entregas/`.

**`proyecto.json`** (solo lo que no se deduce de los nombres):
```jsonc
{ "schemaVersion": 1, "nombre": "Lanzamiento", "creado": "2026-11-22",
  "piezas": [ { "id": "reel", "formato": "9x16", "plataformas": ["instagram", "tiktok"] } ],
  "final": { "reel": { "video": "final/reel/reel_v7.mp4", "cover-9x16": "final/reel/reel_cover-9x16_B_v2.png" } } }
```
- **Descubrimiento:** el inicio recorre `video-creation/` hasta 5 niveles buscando `proyecto.json` (ignora `node_modules`, `.git`, `raw/`, `edit/`, `entregas/`).
  Dentro del proyecto, Frameback clasifica por carpeta + patrón de nombre; el índice en `.frameback/` es caché reconstruible, nunca la verdad.
  Proyectos sin manifiesto se detectan por heurística (`brief.md` + `raw/`|`RAW/`|`edit/`, o `raw/`|`RAW/` + `edit/`, o `edit/review/`) y se muestran con chip `Sin plantilla`.
- **Revisiones:** pasan de `<dir>/review/<stem>/` a `<proyecto>/.frameback/revisiones/<pieza>/<stem>/` cuando hay `proyecto.json`
  (cambio de `PROTOCOL.md` §1; sin manifiesto se mantiene el comportamiento actual). Las rutas a videos se resuelven por el índice, así mover a `anteriores/` no rompe la cadena.
- **Quién la arma:** al crear, Frameback o la skill crean `raw/` + `proyecto.json`. El resto lo crea gbo-video al operar (render a `entregas/`, mover a `anteriores/`).
  `frameback check <proyecto>` avisa archivos de taller en la vitrina, nombres fuera de patrón y punteros finales rotos.

**Migración de proyectos existentes:** nada automático. (1) Sin tocar nada, el inicio los muestra (`Sin plantilla`) y Archivos los recorre como carpetas.
(2) Botón **Adoptar plantilla** genera un *plan* (qué entregable va a `entregas/`, qué va a `anteriores/`, `RAW/`→`raw/`, `review/`→`.frameback/`) que el agente
ejecuta con confirmación del creador en el Mac, con simulación previa (dry-run) y sin borrar nada. (3) Proyectos cerrados pueden quedarse como están.

## 7. Dependencias y orden

1. **EP-006 F0 — Contrato** (sin UI): `proyecto.json`, patrón de nombres, clasificador, índice, cambio de §1 de `PROTOCOL.md`, `frameback check`; y en gbo-video:
   `SKILL.md` § Estructura y § Versionado. Puede correr **en paralelo con EP-002 S1** (anchor `target`), pero ambos tocan `PROTOCOL.md`/`schema.ts`: uno detrás del otro.
2. **EP-006 F1 — Marco** (riel/barra de secciones, router de URLs) envolviendo `ReviewView` sin tocar su grid interno → no choca con EP-002 S5. Integrar después de S5.
3. **EP-006 F2 — Inicio local y Archivos solo lectura** (localhost en el Mac). Valor inmediato: encontrar lo final sin Finder.
4. **EP-004 — Publicar** (covers con región, texto con fragmentos, aprobar final). Reutiliza el ancla sin tiempo de EP-002 S1 y el patrón de propuesta de S10.
5. **EP-005 — Remoto**: acceso estable y revocable para el inicio, bajar al carrete, subir a `raw/`, crear proyecto, y la decisión de §9.1. Cada endpoint nuevo pasa revisión de seguridad y pruebas de ataque antes de push.

Orden resultante: EP-002 (en curso) ∥ EP-006 F0 → F1 → F2 → EP-004 → EP-005. EP-005 va al final porque es la que más superficie de red abre y necesita F0-F2 para tener qué mostrar.

## 8. Riesgos

1. **Alto en el teléfono:** topbar + video + controles + hoja + ActionBar + barra de secciones no caben cómodos en 844 px. Mitigación: ocultar la barra de secciones en `full`, composer y horizontal (§3); probar en iPhone real.
2. **La skill no respeta la plantilla** (el agente vuelve a tirar todo en la vitrina). Mitigación: reglas cortas en `SKILL.md`, `frameback check` al entregar, y Frameback ignora en la vitrina lo que no calza el patrón (lo muestra en "sin clasificar").
3. **Manifiesto desfasado del disco.** Mitigación: el manifiesto solo guarda punteros finales y piezas; todo lo demás se deduce; punteros rotos se avisan, no rompen.
4. **Superficie de red** (listar carpetas, recorrer, subir, crear): traversal, symlinks que escapan de la raíz, archivos enormes, nombres maliciosos, XSS en nombres y `.md`. Mitigación: raíz confinada y `realpath`, sin symlinks fuera, escritura solo en `raw/`, `contexto/` y carpeta nueva, límites de tamaño, nombres saneados, `.md` renderizado escapado, permisos de solo lectura por defecto.
5. **Escaneo lento** de un `video-creation/` grande. Mitigación: profundidad máxima, exclusiones, caché con invalidación por `mtime`.
6. **Romper revisiones existentes** al mover archivos o el directorio de revisiones. Mitigación: compatibilidad hacia atrás en §1, resolución por índice, migración opt-in con dry-run.
7. **Deriva a "gestor de archivos"**: Archivos es para encontrar, bajar y subir material, no para organizar. Sin borrar, mover ni renombrar desde la UI en v1.

## 9. Preguntas abiertas (con recomendación)

1. **Lanzar al agente desde la red** (lo más delicado). Opciones:
   (A) *Pedido, no ejecución*: al crear el proyecto o pedir una primera versión, Frameback deja `contexto/pedido.md` y muestra el comando listo para copiar; tú abres Claude (remote control o compartir pantalla). Sin superficie nueva.
   (B) *Despachador iniciado por ti*: una sesión de Claude Code que tú dejas corriendo en el Mac vigila los pedidos (`frameback watch --pedidos`) y empieza a trabajar; la red solo escribe datos, nunca ejecuta. Riesgo: inyección de instrucciones vía texto o archivos subidos.
   (C) *Frameback lanza el proceso* (`claude` en la carpeta) con argumentos fijos y ruta confinada. Máxima comodidad, máxima superficie.
   **Recomiendo A ahora, B como siguiente paso tras una revisión de seguridad dedicada; C no.**
2. **¿Quién declara "final" y quién copia a `final/`?** **Recomiendo: tú con *Aprobar como final* y Frameback hace la copia** (no depende de que haya una sesión del agente viva, sirve desde el teléfono). Alternativa: Frameback solo registra y el agente copia.
3. **Contador de versiones de covers y texto independiente del video** (cambia una regla de la skill). **Recomiendo sí**: los covers se iteran solos; el `.srt` sigue al video.
4. **Nombres de carpetas.** **Recomiendo `entregas/` y `final/` en español y mantener `edit/` como taller** (la skill y los scripts ya escriben ahí; renombrarlo cuesta sin ganar nada). ¿Te sirve o prefieres otros nombres?
5. **Migración:** **recomiendo opt-in por proyecto con *Adoptar plantilla* (plan + dry-run + confirmación)** y dejar los proyectos cerrados como están. ¿Algún proyecto que quieras adoptar primero para probar?
6. **Inicio:** **recomiendo lista por actividad reciente con filtro por carpeta y búsqueda**, en vez de un árbol de carpetas (el árbol queda solo para *Nuevo proyecto*). ¿O prefieres navegar por carpetas como en Finder?

## 10. Cómo validarlo antes de construir

Recorrido del mockup en el teléfono con 5 tareas cronometradas: (1) encontrar y bajar el cover 4:5 final de un proyecto, (2) ver qué espera tu revisión,
(3) comentar una región en la variante B del cover 9:16, (4) copiar el texto de Instagram, (5) crear un proyecto en una subcarpeta nueva.
Éxito: cada una en < 20 s sin ayuda. Después de F1-F2, repetir con el producto real y datos propios.

## Changelog
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-11-22 | Claude (product-design) | Propuesta inicial: modelo de navegación, secciones, versiones/final, plantilla de carpetas, orden y preguntas. |
