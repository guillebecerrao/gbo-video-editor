---
id: BL-025
titulo: "Experiencia mobile de la revisión (vía Tailscale)"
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
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aclarando, fecha: 2026-11-21T11:04}
  - {estado: descartado, fecha: 2026-11-22T10:32, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
---

## Problema / intención
Pedido de Guillermo (2026-11-21): una versión mobile de la vista de revisión. Tiene Tailscale en el teléfono y quiere seguir revisando "on the go" (con `--share tailscale`). No lo ha probado. Pide auditar la vista mobile y asegurar una experiencia muy buena en ese formato.
Relación: BL-023 (pantalla dividida guion/video) y BL-024 (thumbnails/covers) deben diseñarse también para mobile; BL-020 (links que no abren) afecta el acceso desde el teléfono.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-21 — creado (pedido de Guillermo, 2026-11-21).
- 2026-11-21 — auditoría mobile (Playwright: WebKit iPhone 15 / 15 Pro Max horizontal / iPad mini; Chromium Pixel 7): `backlog/epicas/EP-003-mobile/AUDITORIA.md`. Veredicto: en teléfono no se puede revisar hoy (video de 63×55 px en vertical y 0 px de alto en horizontal; el panel fijo tapa los controles; la página desborda el ancho; no se puede dibujar una región con el dedo; llevar el link al teléfono es difícil). En iPad mini sí se puede usar. Captura revisada por el orquestador (iphone15-02-playing: no se ve el video). 7 partes propuestas (M1–M7).
- 2026-11-21 — definiciones de Guillermo (desde el teléfono, por remote control):
  - **Uso real en el teléfono:** editar reels "on the go": fotos y videos cortos para componer un reel, y entrevistas grabadas en la calle. No long form.
  - **Formato:** teléfono en vertical, revisando 9:16 y 16:9 (con un 9:16 el video ocupa casi toda la pantalla).
  - **Link:** sin QR (el Mac queda en la oficina; el acceso es por Tailscale). Por ahora copia la URL desde remote control de Claude Code. El acceso estable desde el teléfono pasa a una épica propia (BL-026). M5 (QR) sale de esta épica.
  - **Timeline mobile:** investigar cómo lo resuelven CapCut, Descript y similares antes de decidir.
- 2026-11-22 — convertido en documento de épica: `backlog/epicas/EP-003-mobile/EPICA.md` (EP-003). Este BL queda descartado; la épica vive allí.
