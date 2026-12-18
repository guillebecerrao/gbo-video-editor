---
id: BL-104
titulo: "Carpetas ordenadas para covers, thumbs y post: una subcarpeta por tipo dentro de cada pieza, y el paquete final junto"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl104", worktree: "../gbo-video-editor-bl104", rama: "feat/bl-104-105-assets-carpetas-portada"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo 2026-12-17: los archivos de covers y thumbs quedan desordenados", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-17T23:28}
  - {estado: aprobado, fecha: 2026-12-17T23:34, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-12-17T23:34}
  - {estado: en-revision, fecha: 2026-12-18T00:19}
  - {estado: en-validacion, fecha: 2026-12-18T00:19, por: "orquestador: verificado aparte con revisión de seguridad y copia de los proyectos reales; integrado en main cf7bc6c (1538 tests, smoke 59)"}
---

## Problema / intención
Guillermo (2026-12-17): los covers y thumbs aceptados (y sus versiones) quedan desordenados en la carpeta y cuesta navegarlos. Ejemplo real: `example-project/edit/thumbnail/` mezcla 19 archivos (png de distintas versiones, json y tsx de trabajo). Hoy la plantilla (EP-006) solo tiene `entregas/<pieza>/`, `entregas/anteriores/` y `final/`, y los assets caen junto al video.

## Resultado esperado (aprobado por Guillermo 2026-12-17)
```
entregas/<pieza>/
  <video>_vNN.mp4              versión vigente del video
  publicacion/
    cover-9x16/                variantes vigentes (vertical: Reels, TikTok, Shorts)
    cover-4x5/                 cómo se ve en la grilla de Instagram
    thumb-16x9/                horizontal: YouTube largo
    post/                      texto del post
  anteriores/                  versiones anteriores del video y de cada asset
final/<pieza>/                 paquete listo: video final + cover/thumb/post aprobados
```
Los archivos de trabajo (json, tsx de Remotion) se quedan en `edit/` (taller), fuera de lo que se navega para publicar.

## Criterios de aceptación (borrador)

- [ ] PROTOCOL y la plantilla de proyecto definen la estructura; Frameback la reconoce en Archivos y en Publish (y sigue leyendo proyectos con la estructura anterior).
- [ ] gbo-video (`deliver.py`) entrega y archiva los assets en esa estructura (pedido externo, como BL-064).
- [ ] Aprobar como final un asset lo deja en `final/<pieza>/` junto al video final.

## Fuera de alcance
Mover archivos sin confirmación (Frameback nunca mueve por su cuenta).

## Decisiones (Guillermo, 2026-12-17)
1. Estructura aprobada tal como está propuesta.
2. Proyectos antiguos: no ahora; van en un ítem aparte (BL-106), que se lanza cuando haya capacidad.

## Registro

- 2026-12-17 — creado (pedido de Guillermo 2026-12-17: los archivos de covers y thumbs quedan desordenados).
- 2026-12-17 — aprobado por Guillermo.
- 2026-12-17 — implementado en `feat/bl-104-105-assets-carpetas-portada` (Frameback): PROTOCOL §9.2/9.4/9.9/10.1, clasificación, Archivos, Publish, finales, cadena y pedidos; contrato con gbo-video: archivo espejo en `anteriores/publicacion/<artifact>/`, reviews junto a los archivos, solo Frameback escribe `final/`.
- 2026-12-17 — contrato acordado con gbo-video (su BL-009): archivado en `anteriores/publicacion/<artefacto>/`; revisiones de assets en `publicacion/<artefacto>/review/<stem>/`; `final/` lo escribe solo Frameback; los nombres no cambian, solo las rutas. gbo-video 0.6.0 (BL-004 y BL-005) ya está en su main, 8c221c1, publicado en GitHub.
