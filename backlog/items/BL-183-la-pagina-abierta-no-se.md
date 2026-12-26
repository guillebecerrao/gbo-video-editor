---
id: BL-183
titulo: "La página abierta no se entera de una versión nueva de imágenes"
tipo: fix
via: evidencia
acepta: null
padre: null
estado: propuesto
creado: 2026-12-26
actualizado: 2026-12-26
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-26, al elegir una miniatura; lo reporta la sesión de edición", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-26T08:52}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-26 — creado (Guillermo, 2026-12-26, al elegir una miniatura; lo reporta la sesión de edición).

## Qué pasa

Con la revisión de unas imágenes abierta, el dueño pide variantes en un comentario y elige una en el hilo, sin «Procesar». El agente entrega la versión siguiente, pero la página sigue en la anterior como «current»: no avisa ni deja elegir la nueva hasta salir y volver a entrar.

**Causa (leída en el código, sin reproducir):** la lista de versiones llega con la carga de la revisión, y el aviso «New version ready» solo sale si la anterior está `delivered` y tiene `next` (`CoverReview.tsx`, `App.tsx`). Sin «Procesar» no se marca `delivered`, y abrir la versión nueva no avisa a la página abierta. Por comprobar: la respuesta 400 cuando queda una carpeta de revisión vacía tras archivar.

## Criterios de aceptación

- [ ] Al abrirse una versión posterior de la misma pieza, la página abierta en la anterior lo muestra sin recargar y ofrece ir a ella, en cualquier estado.
- [ ] Nunca salta sola ni pierde un comentario a medio escribir.
- [ ] Una versión que ya no es la última deja de decir «current».
- [ ] Un revisor solo se entera de las versiones que puede ver.
- [ ] Una carpeta de revisión sin `review.json` no rompe la página ni la lista.

Aparte, por decidir con Guillermo: elegir directamente desde las imágenes adjuntas en el hilo.
