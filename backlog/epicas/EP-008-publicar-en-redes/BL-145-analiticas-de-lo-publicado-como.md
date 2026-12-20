---
id: BL-145
titulo: "Analíticas de lo publicado: cómo le está yendo a cada video"
tipo: historia
via: evidencia
acepta: "Cada pieza publicada muestra sus métricas principales por red, con la fecha del dato; opcional y solo lectura"
padre: EP-008
estado: en-validacion
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl145", rama: "bl-145-metrics"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T00:13}
  - {estado: aprobado, fecha: 2026-12-20T00:15, por: "Guillermo, 2026-12-20"}
  - {estado: en-curso, fecha: 2026-12-20T00:15}
  - {estado: en-revision, fecha: 2026-12-20T00:46, por: "orquestador: construido en 96c8757 (2197 tests, 0 fallos), revisión aparte en curso"}
  - {estado: en-revision, fecha: 2026-12-20T00:58, por: "orquestador: construido; se integra junto en integration-night"}
  - {estado: en-validacion, fecha: 2026-12-20T01:05, por: "orquestador: integrado (2237 tests, 0 fallos)"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Guillermo, 2026-12-20).
- 2026-12-20 — documentación de Zernio: `GET /v2/metrics/posts`, hasta 100 posts por petición, también publicados fuera de Zernio. Se actualiza cada 90 minutos aprox. Comunes a las tres redes: vistas, me gusta y comentarios; compartidos también, en YouTube solo por día. Guardados y alcance: Instagram y TikTok Business. Incluido en los planes por uso; los antiguos necesitan un complemento pagado. Precio no encontrado.
- 2026-12-20 — comprobado con la cuenta real, solo lectura: las métricas llegan (200) para las tres redes, también de un post hecho en el panel del proveedor. Instagram y TikTok dan además alcance, guardados y tiempo medio de visualización (parece estar en milisegundos); YouTube, solo vistas, me gusta y comentarios. Un `null` es «no disponible», no cero.
