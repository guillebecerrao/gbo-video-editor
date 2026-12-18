---
id: BL-115
titulo: "La CLI informa 0.1.1 aunque el paquete es 0.1.2 (versión fija en el código)"
tipo: fix
via: mantenimiento
acepta: "Guillermo"
padre: EP-007
estado: en-validacion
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
trazabilidad: {objetivo: null, origen: "lote nocturno 2026-12-18", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-18T02:10}
  - {estado: en-validacion, fecha: 2026-12-18T11:25, por: "orquestador: verificado en la preparación de la release", forzado: "integrado en v0.2.0"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (lote nocturno 2026-12-18).
- 2026-12-18 — resuelto en la rama release/0.2.0 (commit 760688f): `VERSION` sube desde su módulo hasta el primer package.json llamado frameback (funciona en dist y con tsx); cli.test, server.test y un nuevo version.test comparan contra package.json. El paquete instalado responde 0.2.0 en `--version` y `/api/health`.

`frameback --version` dice 0.1.1 porque la versión está fija en la CLI (y en cli.test.ts), mientras package.json y el .tgz dicen 0.1.2. Leer la versión de package.json en build. Útil para que las sesiones comprueben que su CLI coincide con el servicio (BL-113).
