---
id: BL-042
titulo: "Vista de guion S11: Selector de versiones del guion"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-002
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/src/components/ScriptPane.tsx", "frameback/src/core/api.ts", "frameback/src/server/app.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-033, BL-037]
asignacion: {carril: null, agente: "bl042", worktree: "../gbo-video-editor-bl042", rama: "feat/bl-042-script-versions"}
lote: guion-1
trazabilidad: {objetivo: null, origen: "SPEC EP-002, decisiones de Guillermo 2026-11-22", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de S6/S7", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:04}
  - {estado: aprobado, fecha: 2026-11-22T10:33, por: "Guillermo"}
  - {estado: en-curso, fecha: 2026-11-22T11:24}
  - {estado: en-revision, fecha: 2026-11-22T11:28}
  - {estado: en-validacion, fecha: 2026-11-22T11:48}
---

## Problema / intención
Parte S11 de `backlog/epicas/EP-002-vista-de-guion/SPEC.md` (spec autoritativa, incluidas las decisiones del 2026-11-22). Dependencias: S2, S6.

## Resultado esperado

## Criterios de aceptación

- [ ] Por defecto, el guion de la versión en revisión; un selector lista v1…vN (cadena `previous`) y "original" si existe.
- [ ] Ver una versión anterior es solo lectura, con un aviso claro de que no es la vigente; no se puede comentar sobre ella; volver a la vigente en 1 toque.
- [ ] Sin versiones anteriores, el selector no aparece.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-002, decisiones de Guillermo 2026-11-22).
- 2026-11-22 — entregado 6e1f295 (337 tests, smoke, Playwright 16/16). Endpoints GET script-versions (lista y una versión), permitidos en share solo lectura. Flag `readOnly` coordinado con BL-038; se integra después de BL-038 para comprobar que no se pueda comentar en solo lectura.
- 2026-11-22 — integrado en main 04032ed; cruce readOnly con BL-038: sin comentarios en versiones viejas (39/39).
