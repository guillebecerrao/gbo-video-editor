---
id: BL-016
titulo: "Actualizar enlaces gbo-video → gbo-video-method"
tipo: chore
via: mantenimiento
acepta: "Guillermo"
padre: EP-001
estado: en-prod
creado: 2026-11-12
actualizado: 2026-11-12
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["README.md", "frameback/README.md", "frameback/CHANGELOG.md", "backlog/PERFIL.md", "backlog/RETORNO.md"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: "1", agente: "bl016-links", worktree: "../gbo-video-editor-links", rama: "chore/gbo-video-method-links"}
lote: 0.1.2
trazabilidad: {objetivo: null, origen: "aviso de la sesión video-creation-ff 2026-11-12", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: 0.1.2
resultado: {senal: "ninguna: higiene", revisar: 2026-11-19, observado: "2026-11-20: higiene; 0.1.2 en npm sin regresiones reportadas ni issues abiertos", experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-12T15:10}
  - {estado: aprobado, fecha: 2026-11-12T15:30, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-11-12T15:30}
  - {estado: en-revision, fecha: 2026-11-12T15:31}
  - {estado: en-validacion, fecha: 2026-11-12T15:31}
  - {estado: validado, fecha: 2026-11-12T18:29, por: "Guillermo"}
  - {estado: en-prod, fecha: 2026-11-12T18:57, por: "Guillermo"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-12 — creado (aviso de la sesión video-creation-ff 2026-11-12).
- 2026-11-12 — integrado en main (e237302): 7 URLs en 4 archivos + línea en CHANGELOG Unreleased. Revisado por el orquestador (diff y sin URLs viejas restantes). Sin push; sale con 0.1.2.
- 2026-11-12 — Validado por Guillermo (guía 0.1.2: V1–V5).
- 2026-11-12 — En producción: frameback@0.1.2 en npm (publicado por Guillermo) y repo público f6a7f08. Revisar resultado el 2026-11-19.
