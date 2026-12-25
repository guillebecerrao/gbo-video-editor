---
id: BL-179
titulo: "La skill reutiliza lo que no cambia entre versiones en vivo"
tipo: historia
via: evidencia
acepta: null
padre: null
estado: externo
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25, en esta sesión", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: externo, fecha: 2026-12-25T17:49}
---

## Problema / intención

«sí que no es necesario repetir lo que no cambia». Lo construye la skill de video (otro repo); pedido enviado a su sesión el 2026-12-25.

Medido entre versiones en vivo seguidas de un episodio de 48 minutos: 900 y 615 MB de contenido nuevo por versión, casi todo animaciones, más 31 y 83 MB idénticos guardados dos veces. Los videos base ya se comparten.

## Resultado esperado

Una versión nueva guarda solo lo que cambió. Se reutiliza cuando todas las entradas de una animación coinciden; ante la duda, se vuelve a generar.

## Criterios de aceptación

- [ ] Dos versiones seguidas no guardan dos veces el mismo contenido.
- [ ] Una animación sin cambios no se vuelve a renderizar.

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25, en esta sesión).
