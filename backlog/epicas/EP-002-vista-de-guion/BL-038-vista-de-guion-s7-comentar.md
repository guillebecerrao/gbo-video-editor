---
id: BL-038
titulo: "Vista de guion S7: Comentar desde el guion"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: validado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/lib/anchor.ts", "frameback/web/src/components/Composer.tsx", "frameback/web/src/components/CommentsPanel.tsx", "frameback/web/src/components/ScriptPane.tsx"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-033, BL-037]
asignacion: {carril: null, agente: "bl038r2", worktree: "../gbo-video-editor-bl038r2", rama: "feat/bl-038-r2-seleccion"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "Guillermo revisa el guion junto al video y deja comentarios sobre él que el agente aplica en la versión siguiente", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T11:24}
  - {estado: en-revision, fecha: 2026-11-22T11:36}
  - {estado: en-validacion, fecha: 2026-11-22T11:48}
  - {estado: en-curso, fecha: 2026-11-22T16:11}
  - {estado: en-revision, fecha: 2026-11-22T16:42}
  - {estado: en-validacion, fecha: 2026-11-22T16:42, por: "orquestador: integrado en main, 811 tests, smoke 16/16, Playwright bl038r2/mobr3/bl038r verdes"}
  - {estado: validado, fecha: 2026-11-22T17:04, por: "Guillermo 2026-11-22, iPhone real y Mac: giro, región y selección funcionan muy bien"}
---

## Problema / intención
Parte S7 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S2, S6.

## Resultado esperado

## Criterios de aceptación

- [ ] Comentar sección, fragmento (guion y transcript), animación, directriz, dirección y decisión; el comentario llega con `target` correcto y `time` cuando es derivable.
- [ ] Badges y subrayados; clic en comentario enfoca el objeto; revisión bloqueada muestra el hint.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 67b2e50 (343 tests, smoke, Playwright escritorio + iPhone emulado + teclado). Respeta `readOnly`. Pendiente iPhone real: long-press/callout de iOS y botón flotante. Detalle: chip "Range" recortado en el composer del teléfono.
- 2026-11-22 — retrabajo 1: la tecla C con texto seleccionado abre el composer sin target (el botón Comment on selection sí ancla); chip Range recortado en el composer del teléfono
- 2026-11-22 — integrado en main cd50815; BL-042 en 04032ed (347 tests, smoke; readOnly comprobado en escritorio e iPhone: 39/39).
- 2026-11-22 — retrabajo integrado en main f8d4890: `C` comenta la selección del guion; chips del composer móvil hacen wrap; en solo lectura (v1 y Original) `C` no crea comentario sobre el guion (escritorio e iPhone).
- 2026-11-22 — retrabajo 2: Prueba 0.2.0: (1) Mac: seleccionar varias palabras se ve como selección nativa del navegador, sin el resaltado propio de Frameback (aunque 'Comment on selection' sí toma el texto); (2) Mac: no se resalta en la línea de tiempo el rango de tiempo equivalente a la selección; (3) iPhone: no se puede seleccionar un fragmento de varias palabras (long-press/arrastre); (4) al comentar una palabra, el cuadro del comentario se superpone y tapa el texto de arriba de esa palabra.
