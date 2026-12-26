---
id: BL-184
titulo: "Elegir la miniatura de un video ya final no debe pedir un render nuevo"
tipo: fix
via: evidencia
acepta: null
padre: null
estado: descartado
creado: 2026-12-26
actualizado: 2026-12-26
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "sesión de edición, 2026-12-26, al elegir Guillermo una miniatura", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aclarando, fecha: 2026-12-26T08:52}
  - {estado: descartado, fecha: 2026-12-26T09:19, por: "Guillermo: no hacer el cambio de las miniaturas"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-26 — creado (sesión de edición, 2026-12-26, al elegir Guillermo una miniatura).

## Qué pasa

Al dar «Choose» a una miniatura 16:9, Frameback crea en la revisión del video un comentario obligatorio que pide ponerla como primer cuadro y carátula del MP4. Pasa aunque el video ya esté aprobado como final. En un video largo de YouTube la miniatura se sube aparte, así que el pedido sobra.

**Es lo que hoy está definido** (BL-105, PROTOCOL §10.10; `recordCoverChange` en `cover.ts` no mira la relación de aspecto ni si hay final), no un error de código. No genera ningún render solo: hace falta «Procesar». El final aprobado sigue siendo el final.

## Decisión de Guillermo (pendiente)

- [ ] **Recomendado:** una miniatura 16:9 no crea el pedido; queda elegida para publicarla aparte. En verticales sigue igual, salvo que el video ya sea final: ahí Frameback pregunta antes.
- [ ] Alternativa: preguntar siempre al elegir.

**Decisión de Guillermo, 2026-12-26: no se cambia.** Elegir una miniatura sigue creando el pedido en el video.
