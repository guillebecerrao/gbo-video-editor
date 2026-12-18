---
id: BL-064
titulo: "Pedido a gbo-video: covers y texto con contador propio y variantes"
tipo: chore
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: externo
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["repo externo gbo-video-method: SKILL.md (Versionado)", "repo externo gbo-video-method: references/remotion.md", "repo externo gbo-video-method: references/frameback.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-057]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: lo valida el orquestador de gbo-video", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: externo, fecha: 2026-11-22T10:56}
---

## Problema / intención
Necesidad en el repo gbo-video-method (no se implementa aquí; regla de PERFIL 2026-11-22): `backlog/epicas/EP-004-assets-publicacion/SPEC.md` §2, §3 y §7. Pedido: `backlog/epicas/EP-006-navegacion-y-carpetas/PEDIDO-gbo-video.md`.

## Resultado esperado

## Criterios de aceptación

- [ ] Pedido entregado con `PEDIDO-gbo-video.md` §3.
- [ ] gbo-video entrega covers/thumbs como `…_cover-9x16_<variante>_vNN.jpg` y el texto como `…_post_vNN.md` con bloques `## <plataforma>`, con contador propio por artefacto.
- [ ] gbo-video atiende comentarios con `request: variants` produciendo una nueva versión con N variantes.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
- 2026-12-17 — video-method: es su BL-004, `bloqueado-humano` desde el 22-nov, sin rama. Ya tienen (0.4.0) los nombres de artefactos con variante, el archivado por artefacto y GboCover/GboThumb en Remotion. Les falta: el contador propio por artefacto, `…_post_vNN.md` con bloques por plataforma, atender `request: variants` y generar a pedido. Piden recibir el contrato de BL-101 para diseñarlo junto con su BL-004 y su BL-005. La prioridad allá la decide Guillermo.
- 2026-12-17 — Guillermo aprueba coordinar con video-method el contrato de pedidos de assets (su BL-004 y BL-005). Se les envió la propuesta: borrador de PROTOCOL antes de mergear BL-101; definir juntos el contador por artefacto, el formato del post y la respuesta a generar/variants/redo.
- 2026-12-17 — video-method: Guillermo aprobó allá su BL-004 con prioridad alta; está en Listo. Arranca cuando reciba el borrador de PROTOCOL de BL-101.
