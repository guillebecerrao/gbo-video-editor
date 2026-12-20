---
id: BL-147
titulo: "Copiar un proyecto terminado a otro disco y liberar espacio"
tipo: historia
via: evidencia
acepta: "Se elige destino y partes, se copia con avance, se comprueba archivo por archivo y, con otro OK, lo copiado va a la Papelera"
padre: EP-009
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-ep009", rama: "ep-009-archive"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-20T00:21}
  - {estado: en-curso, fecha: 2026-12-20T00:22}
  - {estado: en-revision, fecha: 2026-12-20T01:28, por: "orquestador: construido (127c4c0); revisión con ataques en curso"}
  - {estado: en-validacion, fecha: 2026-12-20T03:02, por: "orquestador: integrado en 8e269a7 (2446 tests, 0 fallos; aprobado tras 4 rondas de ataques). Falta probar con un disco real, con la persona responsable presente"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20).
- 2026-12-20 — retrabajo 1: revisión con ataques: bloqueado por 5 fallos (originales sin copia que salen, revisiones en raw, relectura desde memoria, historial de copias perdido, diario manipulado que borra fuera). No se instaló
- 2026-12-20 — retrabajo 2: segunda revisión (a4effa4): los 5 fallos cerrados; queda uno nuevo con decenas de miles de archivos (nota de más de 4 MB que no se puede leer)
