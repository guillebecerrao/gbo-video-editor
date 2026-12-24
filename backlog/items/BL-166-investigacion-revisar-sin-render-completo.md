---
id: BL-166
titulo: "Investigación: revisar sin render completo por ronda (línea de tiempo reproducible, proxies, render al final)"
tipo: historia
via: evidencia
acepta: "Documento en backlog/investigaciones/ con cómo lo resuelven los editores y NLE, opciones (reproducir la línea de tiempo en el navegador con proxies, render incremental por segmentos con caché, vista previa barata), medición de viabilidad, y arquitectura con plan por fases y costo repartido entre Frameback y la skill, con las decisiones para Guillermo. Sin construir"
padre: null
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: ".", rama: "main"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo vía la sesión del episodio de Doble Contexto, 2026-12-24: «¿cómo lo hacen los editores reales?»; pide investigar y proponer una solución de fondo", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T11:58}
  - {estado: en-curso, fecha: 2026-12-24T11:58}
  - {estado: en-revision, fecha: 2026-12-24T12:11, por: "orquestador: documento recibido"}
  - {estado: en-validacion, fecha: 2026-12-24T12:11, por: "orquestador: parte de Frameback entregada a video-method para la propuesta única"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Guillermo vía la sesión del episodio de Doble Contexto, 2026-12-24: «¿cómo lo hacen los editores reales?»; pide investigar y proponer una solución de fondo).

## Datos del caso (episodio largo, 48 min, revisión en 1440×810)

- Cada ronda es un render completo de Remotion: 14 trozos de ~200 s, ~5 min cada uno en una cola compartida; 70–115 min más ~30 min de preparación. Tres rondas de ~2 h.
- Un corte desplaza todo lo que sigue y obliga a renderizar todo.

## Hipótesis de la sesión del episodio

Reproducir la línea de tiempo en vez de un MP4 (Remotion Player con los mismos props de la composición, proxies livianos servidos por el servicio); cada ronda sería datos, no render; el MP4 en alta solo para aprobar (encaja con BL-164). Preguntas: rendimiento con dos cámaras y pantalla a 30 fps en navegador y teléfono, versionar rondas como datos, anclar comentarios, ondas y carriles, y alternativas (vista previa ffmpeg barata, render incremental por segmentos con caché por huella).
