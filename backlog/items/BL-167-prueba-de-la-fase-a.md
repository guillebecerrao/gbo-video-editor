---
id: BL-167
titulo: "Prueba de la fase A: armar en el Mac un capítulo bajo demanda y verlo en el teléfono"
tipo: historia
via: apuesta
acepta: "Con un manifiesto de prueba (cajas, clips y audio) de un capítulo de 3 a 5 min, el Mac arma bajo demanda y el teléfono reproduce por la red privada del dueño: fluidez, salto ≤ 2 s, una ronda con un corte y un gráfico movido en menos de 1 min, y medición con otro render corriendo. Solo el dueño; solo lee dentro de la carpeta del manifiesto; nada del manifiesto entra como texto al comando; máximo 2 sesiones; caché por huella fuera del proyecto"
padre: null
estado: en-curso
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-fasea", rama: "fase-a"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta conjunta de revisión sin render (BL-166); video-method informa aprobación de Guillermo el 2026-12-24, pendiente de confirmación directa", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T12:53}
  - {estado: aprobado, fecha: 2026-12-24T12:56, por: "Guillermo, 2026-12-24: «sí, avanza», coordinado con video-method"}
  - {estado: en-curso, fecha: 2026-12-24T12:57}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Propuesta conjunta de revisión sin render (BL-166); video-method informa aprobación de Guillermo el 2026-12-24, pendiente de confirmación directa).
- 2026-12-25 — Guillermo probó v01 y v02 en su iPhone por la red privada (enlace de dueño; la vinculación del dispositivo no aplicó en ese navegador): ambas se reproducen bien. No midió saltos ni revisó los cambios en detalle. Solo un reproductor, sin la interfaz de revisión (esperado en la fase A).
- 2026-12-25 — Guillermo: «quedó increíble»; Mac e iPhone en lugares distintos de la ciudad, por Tailscale. Servidor de prueba (4760) apagado a su pedido; el enlace de dueño de la prueba ya no sirve.
