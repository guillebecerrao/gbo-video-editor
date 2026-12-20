---
id: EP-009
titulo: "Archivar proyectos y liberar espacio"
tipo: epica
via: evidencia
acepta: "Un proyecto terminado se copia a otro disco, se comprueba y se libera espacio en el Mac sin perder finales ni historial"
padre: null
estado: aprobado
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-20T00:21}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20).

## Decisiones de Guillermo (2026-12-20)

- El destino se elige en una pantalla parecida a la del Finder: discos externos e internos y sus carpetas.
- Qué copiar se pregunta cada vez, mostrando cuánto ocupa cada parte. **Por defecto: grabaciones originales y finales**; los archivos de trabajo de la edición y las versiones intermedias, sin marcar.
- El espacio se libera **solo después de comprobar la copia archivo por archivo**, con un OK que muestra qué sale y cuánto libera. Va a la **Papelera**, nunca borrado definitivo. En el Mac quedan los finales, los comentarios y el historial.
- Las versiones intermedias de una pieza aprobada y terminada se pueden eliminar aparte, también a la Papelera y con OK.

## Riesgos conocidos

- Discos en exFAT: no admiten enlaces simbólicos ni nombres con `:`, y hay carpetas reales que lo llevan. Proyectos de más de 100 GB, con cientos de enlaces simbólicos hacia sus propios originales.
- macOS puede pedir permiso para que el servicio lea discos externos o la Papelera. Se comprueba con la persona presente.
- Desconexión del disco a mitad de copia, falta de espacio, Mac en reposo, archivos en uso por una sesión de edición.

