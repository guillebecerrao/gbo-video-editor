---
id: BL-066
titulo: "Remoto R2: entrada fija en la pantalla de inicio del teléfono"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-005
estado: aprobado
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/index.html", "frameback/web/public/manifest.webmanifest", "frameback/web/public/icons/", "frameback/src/server/app.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-047, BL-065]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: remoto-1
trazabilidad: {objetivo: null, origen: "SPEC EP-005, decisiones de Guillermo 2026-11-22", evidencia: [], spec: "backlog/epicas/EP-005-remoto/SPEC.md"}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: parte de la señal de R1", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-22T10:56}
  - {estado: aprobado, fecha: 2026-11-22T13:24, por: "Guillermo"}
---

## Problema / intención
Parte R2 de `backlog/epicas/EP-005-remoto/SPEC.md` (§2 y R2 de §9); la spec es autoritativa. Dependencias: BL-047, BL-065.

## Resultado esperado

## Criterios de aceptación

- [ ] Manifest web app (nombre, iconos, `start_url: /`, `display: standalone`); "Agregar a inicio" en iOS abre Inicio.
- [ ] Abierto desde el icono con dispositivo revocado o sin emparejar → página de emparejar, no pantalla en blanco.
- [ ] El manifest se sirve también en share mode sin clave (es estático, sin datos).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (SPEC EP-005, decisiones de Guillermo 2026-11-22).
