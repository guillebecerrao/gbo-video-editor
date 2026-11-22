---
id: BL-081
titulo: "Link de dueño como principal: la terminal lo muestra primero como 'tu link'; el de revisor aparte y opcional"
tipo: historia
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl081", worktree: "../gbo-video-editor-bl081", rama: "feat/bl-081-link-dueno"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: el revisor siempre es él (mismo Mac, red local, lejos por Tailscale)", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T17:04}
  - {estado: en-curso, fecha: 2026-11-22T17:04}
  - {estado: en-revision, fecha: 2026-11-22T17:12}
  - {estado: en-validacion, fecha: 2026-11-22T17:12, por: "orquestador: integrado en main 99eabdd, 899 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención

El "revisor" siempre es el dueño (mismo Mac, red local, Tailscale), pero la terminal presentaba el link de revisor como principal y el de dueño como secundario; `serve` no tenía `--share`.

## Resultado esperado

La terminal muestra primero "YOUR link" (dueño); el de revisor sale después como opcional, y se puede ocultar.

## Criterios de aceptación

- [x] `open --share` imprime primero el link de dueño rotulado "YOUR link" (stderr) y después el de revisor rotulado "Optional ... SOMEONE ELSE" (stdout).
- [x] `--no-reviewer-link` (con `--share`) no imprime el link de revisor en ningún flujo; sin `--share` falla con error claro.
- [x] `serve --share [tailscale] [--share-ttl]` imprime solo el link de dueño (stderr), que apunta a la raíz.
- [x] La clave de dueño no aparece en stdout, `/api/share` ni respuestas (pruebas + salida real).
- [x] README, SECURITY y CHANGELOG actualizados; typecheck, tests, build y smoke pasan.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: el revisor siempre es él (mismo Mac, red local, lejos por Tailscale)).
