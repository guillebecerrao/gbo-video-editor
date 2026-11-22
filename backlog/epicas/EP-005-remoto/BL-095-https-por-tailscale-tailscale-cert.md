---
id: BL-095
titulo: "HTTPS por Tailscale (tailscale cert/serve): habilita grabar voz en el iPhone y cookies Secure"
tipo: historia
via: evidencia
acepta: null
padre: EP-005
estado: propuesto
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "BL-068 2026-11-22: MediaRecorder exige https; por http en la red el iPhone solo puede subir un audio", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T20:40}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (BL-068 2026-11-22: MediaRecorder exige https; por http en la red el iPhone solo puede subir un audio).
- 2026-11-22 — propuesta del orquestador. Opciones: Frameback usa certificados de `tailscale cert` para su host .ts.net (HTTPS nativo) o se documenta `tailscale serve` delante. Impacta cookies (Secure), el dispositivo emparejado (cookie ligada al host: cambiar de IP a nombre .ts.net exige re-emparejar) y los links. Requiere revisión de seguridad.
