---
id: BL-023
titulo: "Vista de guion: diseño conceptual, transcript y animaciones junto al video, con comentarios al agente"
tipo: epica
via: apuesta
acepta: "Guillermo"
padre: null
estado: descartado
creado: 2026-11-21
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo desde el uso real, 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aclarando, fecha: 2026-11-21T10:52}
  - {estado: descartado, fecha: 2026-11-22T10:32, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
---

## Problema / intención
Pedido de Guillermo (2026-11-21), en sus palabras resumidas:
- Ver el **guion del video** como diseño conceptual: secciones, directrices gráficas y decisiones tomadas con el agente orquestador de Frameback (gbo-video).
- Dentro de cada sección, si hay voz, el **transcript** (al estilo Descript).
- Que aparezcan en el guion las **animaciones descritas**.
- Dejar **comentarios accionables al agente sobre el guion** (no solo sobre el video).
- **Disposición:** guion en pantalla completa, video en pantalla completa, o pantalla dividida con un divisor movible para ajustar cuánto de cada uno.
- **Click en el guion → el video salta a ese punto.**
- Refinar bien antes de implementar (lo pidió explícitamente).

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (pedido de Guillermo desde el uso real, 2026-11-21).
- 2026-11-21 — investigación de datos (agente de exploración, solo lectura). Hallazgos:
  - Hoy existe en tiempo del video final: pista `words` (transcript), `cuts` con `meta.beat` (slugs que inventa el agente), `motion`, `broll`, `captions` en `<stem>.timeline.json` (lo escribe `gbo_render.py`). Las animaciones de Remotion (`props.json`, `*.cards.json`) quedan fuera del sidecar.
  - El guion (`guion.md`) es Markdown libre sin tiempos ni IDs; no hay enlace sección↔beat. En el proyecto real no hay guion: hay "guion reverso" (`mapa_material.md`, `estrategia_guion.md`).
  - Las decisiones no tienen registro estructurado (están dispersas en plan/reply de comentarios y en `estrategia*.md`).
  - Protocolo: el agente no tiene un canal para publicar contenido que la UI muestre; `Anchor.time` es obligatorio (no existe ancla "sobre texto del guion").
  - UI: panel de comentarios de ancho fijo (392px); sin divisor vertical ni pantalla completa.
  - Riesgos: (1) mapear el guion al tiempo final tras los cortes; (2) v1→v2 (el timeline se congela por revisión; los comentarios sobre el guion deberían trasladarse por ID de sección); (3) las animaciones fuera del sidecar se desincronizan; (4) volumen (miles de palabras → virtualizar); (5) rehacer el grid de la UI; (6) no hay forma de detectar desfase entre guion y video.
  - Hipótesis del orquestador: que el agente publique un guion estructurado ya resuelto al tiempo final (secciones con ID y beats, directrices, decisiones, animaciones) y que Frameback lo muestre; evitar el alineamiento difuso guion↔audio en Frameback.
- 2026-11-21 — definiciones de Guillermo:
  - **Flujo real:** a veces gbo-video escribe el guion antes de grabar (con directrices de grabación y edición); otras veces Guillermo graba primero y gbo-video infiere el guion. Sale una v1, Frameback levanta la revisión y, con el feedback, **el guion evoluciona versión a versión**. Duda abierta: ¿Frameback solo hace de interfaz, o participa en las decisiones? Recomendación del orquestador: el agente (gbo-video u otro) es dueño del guion y de las decisiones; Frameback lo muestra por versión y canaliza el feedback (coherente con "gbo-video funciona sin Frameback" y con un protocolo abierto a cualquier agente).
  - **Edición:** solo lectura + comentarios.
  - **Comentarios sobre:** sección completa, fragmento de texto, animación o directriz, y decisión ya tomada (todos).
  - **Entrega:** puede esperar; quiere la épica completa (se construye por partes internas, se valida junta).
- 2026-11-21 — borrador de spec: `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (9 partes internas, 5 preguntas abiertas). Pendiente: revisión conjunta con BL-024 y BL-025.
- 2026-11-22 — Guillermo respondió §11 de la spec: 1, 4 y 5 según recomendación; 2 propone que el agente muestre una propuesta de cómo quedaría el guion sin editarlo (pendiente de confirmar alcance); 3 pidió más contexto.
- 2026-11-22 — épica cortada en 11 ítems (BL-032..BL-042, lote guion-1) desde la spec v0.3. Propuestos; esperan aprobación de Guillermo.
- 2026-11-22 — convertido en documento de épica: `backlog/epicas/EP-002-vista-de-guion/EPICA.md` (EP-002). Este BL queda descartado; la épica vive allí.
