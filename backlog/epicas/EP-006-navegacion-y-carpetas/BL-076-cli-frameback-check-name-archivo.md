---
id: BL-076
titulo: "CLI frameback check-name <archivo>: valida un nombre contra la convención (exit code + code/reason, --json)"
tipo: historia
via: evidencia
acepta: null
padre: EP-006
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: XS          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/src/cli", "frameback/src/core/project.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl076", worktree: "../gbo-video-editor-bl076", rama: "feat/bl-076-check-name"}
lote: null
trazabilidad: {objetivo: null, origen: "gbo-video-method-b8 lo usará en su verificación de nombres", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T15:31}
  - {estado: aprobado, fecha: 2026-11-22T16:51, por: "Guillermo 2026-11-22"}
  - {estado: en-curso, fecha: 2026-11-22T16:51}
  - {estado: en-revision, fecha: 2026-11-22T17:04}
  - {estado: en-validacion, fecha: 2026-11-22T17:04, por: "orquestador: integrado en main a5dada1, 878 tests, smoke 20/20, Playwright bl038r2/mobr3 verdes"}
---

## Problema / intención

gbo-video quiere verificar sus nombres con la regla oficial (`parseAssetName`, PROTOCOL §9) sin reimplementarla en Python.

## Resultado esperado

`frameback check-name <archivo>...` dice si cada nombre cumple la convención y por qué no.

## Criterios de aceptación

- [ ] Exit 0 si todos son válidos, 1 si alguno no, 2 por error de uso.
- [ ] Por cada nombre inválido imprime `code` y `reason` estables (p. ej. `uppercase`, `accent`, `bad_format`, `variant_on_final`, `bad_version`).
- [ ] `--json` imprime un arreglo `{name, ok, parsed?, code?, reason?}`.
- [ ] Solo mira el nombre, no lee el archivo (acepta rutas inexistentes).
- [ ] Rechaza `_<variante>_final` (comparte el criterio con BL-051).
- [ ] Documentado en README y PROTOCOL §9.

## Fuera de alcance

Renombrar archivos.

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (gbo-video-method-b8 lo usará en su verificación de nombres).
- 2026-11-22 — gbo-video confirmó en su entorno (main 06edd3b + su 0.4.0 a769e17): pasa de punta a punta con deliver.py real.
