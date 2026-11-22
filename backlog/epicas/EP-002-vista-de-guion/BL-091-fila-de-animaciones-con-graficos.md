---
id: BL-091
titulo: "Fila de animaciones: con gráficos superpuestos en el tiempo el carril se expande verticalmente y muestra cada elemento (como los comentarios)"
tipo: historia
via: evidencia
acepta: null
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/Timeline.tsx", "frameback/web/src/components/MobileTimeline.tsx", "frameback/web/src/lib/animations.ts", "frameback/web/src/styles.css"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl091", worktree: "../gbo-video-editor-bl091", rama: "feat/bl-091-animaciones-superpuestas"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: con varios gráficos superpuestos el carril queda poco usable", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T18:41}
  - {estado: en-curso, fecha: 2026-11-22T18:41}
  - {estado: en-revision, fecha: 2026-11-22T18:50}
  - {estado: en-validacion, fecha: 2026-11-22T18:50, por: "orquestador: integrado 88e7371, tests y smoke verdes, Playwright bl091/bl079/mobr3/bl038r2"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] Escritorio: cuando hay animaciones superpuestas, el carril crece en sub-filas (una por nivel de superposición, como el carril de comentarios) y cada bloque se ve, se puede tocar y comentar por separado; sin superposición, el carril mantiene su alto actual.
- [ ] Teléfono (vertical y horizontal): los bloques superpuestos también se ven por separado (sub-filas finas o un selector al tocar que lista los elementos presentes en ese momento); nunca se elige uno a ciegas.
- [ ] Un tope razonable de sub-filas con "+N" que expande; el carril no tapa el video (respeta BL-028).
- [ ] Al tocar un momento con varios elementos, se puede ver la lista de los que están presentes y elegir cuál comentar.
- [ ] Tests de la asignación de sub-filas y Playwright con 3 animaciones superpuestas (escritorio e iPhone); sin regresión en bl079/mobr3/bl038r2.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: con varios gráficos superpuestos el carril queda poco usable).
