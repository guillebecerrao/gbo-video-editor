---
id: EP-003
titulo: "Experiencia mobile de la revisión (vía Tailscale)"
estado: en validación
via: apuesta
acepta: "Guillermo"
creado: 2026-11-21
origen: "pedido de Guillermo, 2026-11-21"
spec: backlog/epicas/EP-003-mobile/AUDITORIA.md
items: "BL-027 a BL-031 (lote mobile-1)"
resultado: ""
---

> Épica: documento de intención y alcance. Los ítems (BL) atómicos la referencian con `padre: EP-003` y se generan cuando la épica está clara.
> Convertida el 2026-11-22 desde BL-025 (antes la épica se registraba como un BL de tipo épica).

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
