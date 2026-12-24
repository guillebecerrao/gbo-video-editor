---
id: EP-012
titulo: "Perfiles por marca y reglas de jerarquía entre marcas"
tipo: epica
via: apuesta
acepta: "Cada proyecto declara qué marcas participan y cuál manda; Frameback lo muestra y publica en las cuentas de esas marcas; la skill de edición aplica las reglas"
padre: null
estado: propuesto
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-24: urgente para editar el episodio de Doble Contexto", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T01:51}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Guillermo, 2026-12-24: urgente para editar el episodio de Doble Contexto).

## Pedido (Guillermo, 2026-12-24)

Perfiles por marca: /gbo, Builderia, Doble Contexto y segunrob, cada uno con su perfil, más reglas de trabajo en conjunto y por formato. Las marcas personales de Guillermo y Rob y Builderia se refuerzan en ambos sentidos, con jerarquía según el contexto:
- Episodio largo de Doble Contexto: manda Doble Contexto o Builderia (por decidir); las personales aparecen como apoyo.
- Contenido personal de uno de los dos, del mismo tema: manda la marca personal; Builderia es secundaria.
Hay que trabajar el branding para que las marcas no choquen y el conjunto sea armonioso; puede ser difícil, pero se busca resolverlo de forma sistemática. Urgente: lo necesita para editar el episodio de Doble Contexto.

## Reparto

- Skill de edición (gbo-video, la lleva video-method): perfiles de marca, reglas de combinación por formato y su aplicación al editar. Hoy la skill tiene una sola marca por perfil de creador (`references/marca.md`).
- Frameback: el manifiesto del proyecto declara las marcas y su papel (principal o apoyo); se muestran en el proyecto y en la revisión; publicar ofrece las cuentas de esas marcas.
- Diseño de la convivencia entre marcas: con Guillermo y un experto de diseño de producto, antes de fijar reglas.

## Decisiones (Guillermo, 2026-12-24)

- Episodio largo de Doble Contexto: manda Doble Contexto; Builderia como «presentado por»; las personales como apoyo.
- No hay manuales de marca, solo algunos formatos. Referencias de Doble Contexto en la carpeta de marca del proyecto (logo en dos colores y un fondo).
- Repo abierto: los perfiles concretos no quedan en Frameback ni en gbo-video. La skill sabe que puede haber varios perfiles y reglas, y los crea, mantiene y maneja excepciones (regla en PERFIL).
- Pedido pasado a video-method para la skill, empezando por Doble Contexto.

## Forma tentativa del manifiesto (video-method, BL-028 de gbo-video; sin aprobar)

`proyecto.json` → `marcas: [{id, papel: principal|presenta|apoyo, persona?}]`; datos de cada marca en el perfil local de la skill, fuera de los repos; excepciones por pieza en `edit/reglas.md`. Respuesta de Frameback: no lee el perfil de la skill ni pide handles en el manifiesto; asocia cada `id` de marca con sus cuentas de publicación en su propia configuración local (`~/.frameback/publish.json`), elegidas una vez por el dueño. Se fija cuando Guillermo apruebe la forma.

## 2026-12-24 — Forma aprobada del lado de la skill

video-method informa que Guillermo aprobó `marcas: [{id, papel: principal|presenta|apoyo, persona?}]` (gbo-video 0.12.0), sin cuentas en el manifiesto; `persona` = `multicam.speakers[].id`; la valida la skill, Frameback solo avisa. Pendiente: confirmación directa de Guillermo para construir el lado de Frameback. Detectado: en el proyecto del episodio, `persona` de una marca no coincide con el id de hablante del timeline; avisado a video-method.
- 2026-12-24 — Guillermo aprueba la propuesta de marca de Doble Contexto (hecha en la skill), en evaluación hasta ver cómo resulta en el episodio. Avisado a video-method.
