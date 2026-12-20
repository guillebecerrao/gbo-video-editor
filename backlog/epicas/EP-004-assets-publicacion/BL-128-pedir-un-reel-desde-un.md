---
id: BL-128
titulo: "Pedir un reel desde un rango del video largo, y verlo marcado hasta que exista"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: propuesto
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "parte pendiente de BL-126, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T14:29}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (parte pendiente de BL-126, 2026-12-19).

## Contexto
BL-126 marca en el video largo los tramos ya usados en reels. Falta distinguir los rangos que Guillermo comentó para sacar un reel que todavía no existe. Hoy esos comentarios son texto libre y no se pueden reconocer sin adivinar.

## Propuesta
- Al marcar un rango en el video largo, una acción «Make a reel from this» crea un pedido estructurado (tipo `reel`, con el rango), como los demás pedidos al agente.
- El carril «Reels» muestra ese rango como pedido, distinto de los ya hechos. Cuando el reel existe, pasa a hecho y enlaza a su revisión.
- Requiere acordar el tipo de pedido nuevo con gbo-video.
- 2026-12-20 — Guillermo cree que ya está resuelto. Comprobado en el código: existe marcar los tramos ya usados (BL-126) y pedir un reel por escrito, pero no pedirlo desde un tramo marcado. Queda propuesto, a la espera de su decisión.
