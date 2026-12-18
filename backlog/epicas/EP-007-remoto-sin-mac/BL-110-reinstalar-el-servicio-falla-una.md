---
id: BL-110
titulo: "Reinstalar el servicio falla una vez con launchctl bootstrap EIO (no espera a que launchd detenga el anterior)"
tipo: fix
via: mantenimiento
acepta: "Guillermo"
padre: EP-007
estado: propuesto
creado: 2026-12-18
actualizado: 2026-12-18
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "actualización a rc18, 2026-12-18", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T00:21}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] `frameback service install` sobre un servicio ya instalado espera a que launchd termine de descargarlo (o reintenta el bootstrap ante EIO) y nunca deja el servicio descargado.
- [ ] Test con un job launchd temporal real, en otro puerto.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (actualización a rc18, 2026-12-18).
