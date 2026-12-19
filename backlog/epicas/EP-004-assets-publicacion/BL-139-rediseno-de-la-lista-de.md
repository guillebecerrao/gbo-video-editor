---
id: BL-139
titulo: "Rediseño de la lista de Review: recorrer 25 piezas con menos scroll"
tipo: historia
via: evidencia
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: bajo          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/AppShell.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-136]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl136", rama: "bl-136-lista-covers"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "Guillermo encuentra y abre la pieza que busca entre 25 sin recorrer toda la lista", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aclarando, fecha: 2026-12-19T18:55}
  - {estado: aprobado, fecha: 2026-12-19T19:49, por: "Guillermo, 2026-12-19: opción A con control de tamaño"}
  - {estado: en-curso, fecha: 2026-12-19T19:49}
  - {estado: en-revision, fecha: 2026-12-19T20:16}
  - {estado: en-validacion, fecha: 2026-12-19T20:16, por: "orquestador: capturas miradas, suite en verde e integrado; falta actualizar el servicio"}
---

## Problema / intención

Con 25 piezas hay demasiado scroll: las filas están muy separadas. Guillermo pide mejorar la arquitectura de información y la navegación de la pantalla (lista, tabla o dos columnas), no los estados, que son de BL-136.

## Resultado esperado

## Criterios de aceptación

- [x] Guillermo elige una propuesta de diseño vista con 25 piezas, en escritorio y teléfono: A, lista por turno.
- [ ] Control deslizante del tamaño de fila y de la imagen de la primera columna, de compacto a grande, para reconocer cada pieza a simple vista. Se recuerda en ese dispositivo.
- [ ] Grupos: te toca (la espera más larga primero), con el agente, tranquilas. También por número.
- [ ] Filtros con cantidad, búsqueda por número o nombre, marca de lo nuevo del agente, y pieza anterior y siguiente sin volver a la lista.
- [ ] Se ven muchas más piezas por pantalla que hoy (en el tamaño compacto: 15 o más a 1440×900 y 8 o más a 390×844).
- [ ] Lo que espera al dueño se encuentra sin recorrer la lista.
- [ ] Si se elige otro cover después de un final, la lista y Publish dicen lo mismo: hay un final y otro elegido.
- [ ] Al volver de una pieza, la lista conserva posición y filtros.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (pedido de Guillermo, 2026-12-19).
- 2026-12-19 — dos propuestas presentadas a Guillermo con 25 piezas de ejemplo: A, tabla por turno (recomendada; 19 piezas a la vista en escritorio y 10 en teléfono, hoy 5 y 3), y B, grilla de covers con panel de detalle (25 y 25). Espera su elección.
- 2026-12-19 — Guillermo elige A y pide un control para el tamaño de la fila y de la imagen.
