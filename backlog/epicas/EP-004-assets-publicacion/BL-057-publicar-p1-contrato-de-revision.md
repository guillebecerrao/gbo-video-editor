---
id: BL-057
titulo: "Publicar P1: contrato de revisión de assets y anclas image/copy"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-004
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/core/schema.ts", "frameback/src/core/post.ts", "frameback/src/core/post.test.ts", "frameback/src/core/__fixtures__/assets/", "frameback/docs/PROTOCOL.md", "frameback/src/core/api.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-043, BL-041]
asignacion: {carril: null, agente: "bl057", worktree: "../gbo-video-editor-bl057", rama: "feat/bl-057-contrato-assets"}
lote: publicar-1
trazabilidad: {objetivo: null, origen: "SPEC EP-004, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-004-assets-publicacion/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de P3/P4", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T20:02}
  - {estado: en-revision, fecha: 2026-11-22T20:17}
  - {estado: en-validacion, fecha: 2026-11-22T20:17, por: "orquestador: integrado 1c1c819, 1199 tests, smoke 26/26"}
---

## Problema / intención
Parte P1 de `backlog/epicas/EP-004-assets-publicacion/SPEC.md` (§3 y P1 de §7); la spec es autoritativa. Dependencias: BL-043, BL-041.

## Resultado esperado

## Criterios de aceptación

- [ ] `Review.subject` opcional (`video` default, `image-set`, `post`); revisiones viejas sin `subject` siguen válidas (fixtures existentes en verde).
- [ ] `ScriptTarget` acepta kinds `image` (con `variant`, `region` permitida sin `time` solo aquí) y `copy` (con `quote`, `offsets` opcional); se reutiliza el mismo tipo, sin uno nuevo.
- [ ] `Comment.request {kind:variants, count 1..6, basedOn?}` y `Review.choice {variant, at}` validados.
- [ ] `parsePost` separa bloques `## <plataforma>`, conserva texto plano y rechaza > 64 KB.
- [ ] PROTOCOL §10 coherente con `schema.ts`; no corre en paralelo con BL-041 (misma zona caliente).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-004, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — integrado. Preguntas para Guillermo (no bloquean P2): (1) ¿captions_A…D eran variantes del texto del post o estilos de subtítulo quemado? El contrato hoy no tiene variantes de post ni artefacto 'estilo de subtítulos'. (2) ¿El texto del post se aprueba entero o por plataforma? Supuesto: entero.
