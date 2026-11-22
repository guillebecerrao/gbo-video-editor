---
id: BL-026
titulo: "Frameback desde el teléfono lejos del Mac: acceso estable y material para reels on the go"
tipo: epica
via: apuesta
acepta: "Guillermo"
padre: null
estado: borrador
creado: 2026-11-21
actualizado: 2026-11-21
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
  - {estado: borrador, fecha: 2026-11-21T22:17}
---

## Problema / intención
Guillermo (2026-11-21): el Mac queda en la oficina y desde el teléfono solo llega por Tailscale. Hoy, para abrir una revisión en el teléfono, copia la URL desde remote control de Claude Code (no hay QR posible ni pantalla compartida). Quiere una épica grande "ahora o pronto" para trabajar desde el teléfono lejos del Mac.
Uso esperado: editar reels on the go (fotos y videos cortos para componer un reel) y entrevistas grabadas en la calle.
Por aclarar: acceso estable (link que sobrevive reinicios, lista de revisiones abiertas, revocable); ¿subir material desde el teléfono para que el agente componga? ¿iniciar o pedir una edición desde el teléfono? Seguridad: todo lo que abre Frameback a la red pasa revisión y pruebas de ataque.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

Responde debajo de cada una con `R.- …`.

1. **Punto de entrada en el teléfono.** ¿Te sirve una página fija de Frameback (guardada en la pantalla de inicio) que liste proyectos y revisiones del Mac, o prefieres hacerlo todo conversando con Claude por remote control y que Frameback sea solo para revisar? Recomendación: ambos, con la página fija como base.

2. **Crear proyecto y subir material.** ¿Dónde viven los proyectos nuevos? (ej. `video-creation/Builderia/General/<Proyecto>`). ¿Qué estructura mínima (raw/, edit/)? ¿Subes desde el carrete del teléfono fotos y videos de varios minutos (pesados)? ¿Por Tailscale basta o hay casos sin él?

3. **"Levantar el orquestador".** ¿Te imaginas que al crear el proyecto se abra solo una sesión de Claude Code con gbo-video en esa carpeta (que luego controlas por remote control), o que tú la abras y Frameback solo le pase el contexto? Lanzar sesiones desde la red es lo más delicado en seguridad.

4. **Traer el video final al teléfono.** ¿Descargarlo al carrete (para publicarlo tú desde la app de Instagram/TikTok) es suficiente, o quieres publicar directo desde Frameback?

5. **Contexto que le das al agente desde el teléfono.** ¿Texto escrito, notas de voz, el guion, links? ¿Algo más?

6. **Prioridad.** ¿Va antes o después de la vista de guion (EP-002) y de thumbnails/covers (BL-024)?

## Registro

- 2026-11-21 — creado (pedido de Guillermo, 2026-11-21).
- 2026-11-21 — alcance según Guillermo: desde el teléfono (1) pedir un proyecto nuevo, que crea su carpeta en el Mac; (2) subir fotos y videos, que quedan en `raw/` de ese proyecto; (3) pasarle contexto; (4) que se levante un orquestador con gbo-video y Frameback para hacer el ciclo de edición y revisión; (5) traer el video final exportado al teléfono; (6) publicarlo, con cover y texto de publicación (conecta con BL-024).
  - Nota del orquestador para refinar: "levantar un orquestador" implica lanzar sesiones de agente en el Mac desde la red; puede apoyarse en remote control / sesiones de Claude Code en vez de que Frameback ejecute agentes. Requiere revisión de seguridad fuerte (subida de archivos, ejecución remota).
