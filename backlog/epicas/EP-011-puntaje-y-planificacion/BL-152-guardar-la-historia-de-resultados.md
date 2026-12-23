---
id: BL-152
titulo: "Guardar la historia de resultados de cada video"
tipo: historia
via: evidencia
acepta: "Cada publicación guarda sus números a edades fijas (por ejemplo 1, 3, 7 y 28 días) y las características que tenía al salir, sin sobrescribir lecturas anteriores"
padre: EP-011
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "metricas", worktree: "../frameback-bl152", rama: "bl-152-history"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T14:07}
  - {estado: aprobado, fecha: 2026-12-20T14:22, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T14:22}
  - {estado: en-revision, fecha: 2026-12-20T14:48, por: "orquestador: 2c1a102, suite 2480 sin fallos; revisión independiente en curso"}
  - {estado: en-validacion, fecha: 2026-12-20T16:29, por: "orquestador: integrado en d75ce50 (2545 tests; 1 intermitente anterior a la tanda, sin pérdida de datos; aprobado tras ataques)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20).

## Alcance aprobado (Guillermo, 2026-12-20)

- Lecturas a 1, 3, 7 y 28 días de publicar, por red, que nunca se sobrescriben; entre medio, como mucho una por día. Cada una con su hora real: una lectura tardía dice que es tardía.
- El servicio las toma solo, sin que nadie abra la pantalla, y se pone al día si el Mac estuvo apagado. Solo lee del proveedor.
- Al publicar se guarda una foto de las características: tema, formato, estilo, duración, red, día y hora de salida, largo del texto, hashtags y si llevaba cover propio. Lo desconocido queda como desconocido.
- Cubre los videos ya publicados y los enlazados. Se puede exportar.
- Datos personales: viven fuera de los proyectos y del repo.
- 2026-12-20 — retrabajo 1: revisión: con pocos posts, uno que falla siempre deja a los vecinos sin lecturas; antes, M1 y M2 corregidos
- 2026-12-23 — Instalado en rc33. Primera vuelta con la cuenta real, solo lectura: 3 publicaciones (2 hechas desde Frameback y 1 enlazada), 3 redes cada una, sin errores. El proveedor sí guarda lecturas pasadas: se recuperaron las de días anteriores, marcadas como recuperadas, con su hora real. YouTube no entrega compartidos, guardados ni tiempo medio: quedan como desconocidos.
