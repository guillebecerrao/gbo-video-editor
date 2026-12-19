---
id: BL-139
titulo: "Rediseño de la lista de Review: recorrer 25 piezas con menos scroll"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: aclarando
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/AppShell.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-136]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo encuentra y abre la pieza que busca entre 25 sin recorrer toda la lista", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aclarando, fecha: 2026-12-19T18:55}
---

## Problema / intención

Con 25 piezas hay demasiado scroll: las filas están muy separadas. Guillermo pide mejorar la arquitectura de información y la navegación de la pantalla (lista, tabla o dos columnas), no los estados, que son de BL-136.

## Resultado esperado

## Criterios de aceptación

- [ ] Guillermo elige una propuesta de diseño vista con 25 piezas, en escritorio y teléfono.
- [ ] Se ven muchas más piezas por pantalla que hoy (cifra por fijar con el diseño).
- [ ] Lo que espera al dueño se encuentra sin recorrer la lista.
- [ ] Si se elige otro cover después de un final, la lista y Publish dicen lo mismo: hay un final y otro elegido.
- [ ] Al volver de una pieza, la lista conserva posición y filtros.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (pedido de Guillermo, 2026-12-19).
- 2026-12-19 — dos propuestas presentadas a Guillermo con 25 piezas de ejemplo: A, tabla por turno (recomendada; 19 piezas a la vista en escritorio y 10 en teléfono, hoy 5 y 3), y B, grilla de covers con panel de detalle (25 y 25). Espera su elección.
