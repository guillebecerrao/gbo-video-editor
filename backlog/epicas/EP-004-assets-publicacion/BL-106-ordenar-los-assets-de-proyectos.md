---
id: BL-106
titulo: "Ordenar los assets de proyectos antiguos en la estructura nueva (plan con vista previa, luego aplicar)"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-004
estado: aprobado
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-104]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-17: no ahora; lanzar con un subagente cuando haya capacidad", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: higiene", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-17T23:34}
---

## Problema / intención
Los proyectos anteriores a BL-104 tienen covers, thumbs y post sueltos (p. ej. `edit/thumbnail/` en «example-project»). Guillermo: no es urgente; se lanza con un subagente cuando haya capacidad. Depende de BL-104.

## Resultado esperado
Un plan con vista previa (dry-run) que propone mover los assets de cada proyecto a `entregas/<pieza>/publicacion/<tipo>/` y `anteriores/`, y un paso aparte para aplicarlo, sobre el plan de adopción existente (BL-052/BL-053).

## Criterios de aceptación

- [ ] Dry-run por proyecto: qué se mueve, adónde y qué queda sin clasificar; los archivos de trabajo (json, tsx) se quedan en `edit/`.
- [ ] Aplicar solo con confirmación explícita de Guillermo, proyecto por proyecto; nunca sobrescribe ni borra.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (Guillermo 2026-12-17: no ahora; lanzar con un subagente cuando haya capacidad).
