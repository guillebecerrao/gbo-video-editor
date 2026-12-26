---
id: EP-006
titulo: "Arquitectura de información: navegación por pestañas en Frameback y estructura de carpetas del proyecto"
estado: clara; ítems propuestos
via: apuesta
acepta: "Guillermo"
creado: 2026-11-22
origen: "respuestas de Guillermo en EP-004 (pregunta 4) y EP-005 (pregunta 2), 2026-11-22"
spec: backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md
items: "BL-043 a BL-054 (lote nav-1); externos BL-055, BL-056"
resultado: "Guillermo encuentra en segundos, desde el teléfono o el Mac, la versión final y sus assets (covers, thumbnails, texto del post, subtítulos) y lo que está en proceso"
---

> Épica transversal: es la base de EP-002 (guion), EP-004 (assets de publicación) y EP-005 (remoto).

## Problema / intención

- Guillermo quiere que un agente diseñador analice y proponga la evolución de Frameback para soportar la revisión e iteración de más que el video: guion, covers/thumbnails, texto del post, y exploración de archivos (subir y bajar). Idea suya: un riel vertical a la izquierda con pestañas (video + guion; covers + texto del post; archivos).
- Revisar thumbnails "como si fueran un video" (`thumbnails_16x9_v13`) fue un invento del agente; nunca lo pidió ni lo usó.
- La carpeta `edit/` de cada proyecto es "una piscina de archivos". Hace falta una estructura plantilla pensada para que el usuario encuentre rápido: versiones y sobre todo la versión final, con covers/thumbnails y texto del post finales; y también los que están en proceso. El scaffold lo hace el agente mientras opera; lo mínimo al crear es `raw/`.
- Debe funcionar en escritorio y en el teléfono (EP-003).

## Preguntas abiertas

(las trae la propuesta del diseñador)

## Registro

- 2026-11-22 — creada a partir de las respuestas de Guillermo; se encarga una propuesta a un agente de diseño.
- 2026-11-22 — propuesta del diseñador: `PROPUESTA.md` (09a65b8) y mockup HTML (scratchpad de la sesión). Navegación Inicio → Proyecto → Revisar (video + guion) / Publicar (covers + texto) / Archivos; riel en escritorio, barra inferior en teléfono; "final" como acto humano por artefacto.
- 2026-11-22 — convención de nombres propuesta por el orquestador (pendiente de confirmar por Guillermo): carpeta `AAAA-MM-DD_topico_situacion`; archivo `AAAA-MM-DD_topico_situacion_formato_vNN.ext` (formato reel|yt|feed; `_final` en vez de `_vNN`); assets con la misma base (`_cover-9x16_vNN`, `_thumb-16x9_vNN`, `_post_vNN.md`); minúsculas, sin tildes, `-` dentro de cada parte y `_` entre partes. A reconciliar con la convención corta de la propuesta (`<pieza>_…_vN`): los archivos que salen del Mac (entregas/final, descargas al teléfono) llevan el nombre completo.
- 2026-11-22 — **convención de nombres decidida por Guillermo:**
  - Carpeta del proyecto: `AAAA-MM-DD_topico_situacion`. Fecha = fecha de **grabación**. Tópico **amplio** (p. ej. `ia`, `marca-personal`, `builderia`).
  - Archivos dentro del proyecto: **sin fecha** (la fecha vive solo en la carpeta, para que sea fácil de leer). `topico_situacion_formato_vNN.ext` (formato `reel` | `yt` | `feed`; `vNN` con dos dígitos; `_final` en vez de `_vNN` para la versión final). Assets con la misma base: `_cover-9x16_vNN.jpg`, `_thumb-16x9_vNN.jpg`, `_post_vNN.md`.
  - Escritura: minúsculas, sin tildes ni ñ, `-` dentro de cada parte y `_` entre partes.
  - No se aplica a la revisión en curso de la entrevista (para no enredar); rige para proyectos y renders nuevos.
- 2026-11-22 — **decisiones de Guillermo sobre la propuesta (§ preguntas abiertas):** (1) lanzar agente desde el teléfono: A ahora (Frameback deja un pedido y Guillermo abre la sesión), B después de una revisión de seguridad dedicada, C nunca; (2) "final" lo declara Guillermo y Frameback copia a `final/`; (3) covers y texto con contador de versiones propio; (4) carpetas `entregas/`, `final/`, `edit/` (taller); (5) migración opt-in proyecto por proyecto, **ejecutada por un subagente** (nunca en el hilo principal del orquestador); (6) Inicio como lista por actividad reciente con búsqueda. Estado: clara.
- 2026-11-22 — spec v0.1 (`SPEC.md`) y corte en 12 ítems atómicos BL-043..BL-054 (lote `nav-1`, propuestos) + 2 externos a gbo-video (BL-055 nombres, BL-056 plantilla); pedido en `PEDIDO-gbo-video.md`. Dos preguntas abiertas en SPEC §13 (adopción por ejecutor determinista vs. subagente; alias del manifiesto).
- 2026-11-22 — **respuestas de Guillermo (DEC-2026-11-22-nav-publicar-remoto):** (1) adoptar plantilla con comando fijo + subagente; los proyectos antiguos ya publicados importan poco; rigor máximo con los proyectos en curso (entrevista, HelloWorld/sharing-frameback); (2) `proyecto.json` (alias `frameback.project.json`): ok; (3) variantes con letra `_a`, `_b`… sí; varias piezas del mismo formato llevan **número y slug** (p. ej. `reel-1-hook`, `reel-2-backstage`), no solo número.
- 2026-11-22 — **decisión de Guillermo:** al aprobar como final una variante, el archivo final pierde la letra (`…_cover-9x16_b_v02.jpg` → `…_cover-9x16_final.jpg`). La gramática debe rechazar o normalizar `_<variante>_final`.
- 2026-11-22 — **decisiones de Guillermo** (dadas en la sesión de gbo-video y confirmadas aquí): (a) si hay varias piezas del mismo formato, **todas** llevan `N-slug`, incluida la primera (`reel-1-hook`); con una sola pieza, el formato va solo (`reel`). (b) La carpeta del proyecto se renombra si cambia la fecha de grabación, **solo antes de la primera entrega**.
- 2026-11-22 — **aclaración de Guillermo sobre "revisor":** siempre es él mismo, en tres contextos: (1) en el mismo Mac donde corre el agente; (2) desde otro computador de la red local; (3) desde otro computador lejos, por red virtual (Tailscale). El link de revisor para "otra persona" no lo pidió; se conserva porque Frameback es público, pero el link principal para Guillermo es el de dueño en los tres contextos.
- 2026-11-22 — **decisión de Guillermo:** cuando de un long form salen varios reels, cada pieza tiene su subcarpeta para encontrar rápido qué descargar. Propuesta del orquestador (pendiente de su visto bueno en el detalle): `entregas/<pieza>/` (vigente + sus assets) con `entregas/<pieza>/anteriores/`, y `final/<pieza>/`; `<pieza>` = `yt`, `reel-1-hook`, `reel-2-consejo`…; recomendación: subcarpeta siempre, también con una sola pieza, para que el modelo sea uno solo. La migración de la entrevista espera este cambio para no migrar dos veces.
- 2026-11-22 — Guillermo: subcarpeta por pieza siempre, también con una sola pieza (`entregas/reel/`). Cerrar la revisión reel_v6 antes de migrar la entrevista. Mergear el PR #7 de gbo-video.
