---
id: BL-130
titulo: "Si la carpeta de una revisión se borra y se recrea con la página abierta, la pantalla queda con datos viejos"
tipo: fix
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
trazabilidad: {objetivo: null, origen: "verificación BL-127, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-19T15:12}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (verificación BL-127, 2026-12-19).

`web/src/api/events.ts` ignora todo evento con seq menor o igual al último visto. Si la revisión se recrea, el seq vuelve a empezar: los comentarios viejos siguen en pantalla y los nuevos de otros no aparecen hasta recargar. Ya pasa en main y es poco frecuente. Un reinicio normal del servidor no lo provoca.
