---
id: BL-116
titulo: "Publicar Frameback 0.2.0 en npm (lo de 17-18 de diciembre; npm sigue en 0.1.2 del 12 de noviembre)"
tipo: chore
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
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-18: es hora de actualizar el instalador de npm", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-18T11:14}
  - {estado: en-validacion, fecha: 2026-12-18T11:25, por: "orquestador: npm frameback@0.2.0 publicado (latest), tag v0.2.0 en GitHub", forzado: "publicado"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo 2026-12-18: es hora de actualizar el instalador de npm).
- 2026-12-18 — release preparado en la rama release/0.2.0 (sin push, merge, tag ni publish): BL-115 resuelto, versión 0.2.0 en package.json y lock, CHANGELOG [0.2.0] - 2026-12-18, README con la sección Requests. Tarball de 21 archivos (dist, docs, skills, README, LICENSE, SECURITY, CHANGELOG, package.json), 508 KB / 1,7 MB descomprimido, sin source maps; escaneo sin rutas de la máquina, IPs reales ni nombres fuera de la autoría y contacto públicos. Instalado en un prefijo temporal: `--version` 0.2.0, ayudas de service y devices pair, `serve` → 200 y `watch --json` funcionan. Typecheck, 1614 tests, build y smoke (59) en verde. Falta: merge, push, tag v0.2.0 y `npm publish` con la sesión de Guillermo.

## Criterios de aceptación
- [ ] BL-115 resuelto: `frameback --version` lee la versión de package.json.
- [ ] Versión 0.2.0 (minor: muchas funciones nuevas, compatible), CHANGELOG con la sección [0.2.0] y la fecha.
- [ ] `npm pack --dry-run`: el tarball contiene solo dist, docs, skills, README, LICENSE, SECURITY y CHANGELOG, sin datos privados, rutas ni IPs reales (escaneo del contenido).
- [ ] Instalar el .tgz en un prefijo temporal: `frameback --version` = 0.2.0, `serve`, `watch --json` y `service --help` funcionan.
- [ ] Merge, push y tag v0.2.0. Publicación: `npm publish` con la sesión npm de Guillermo (`npm login`; OTP si lo pide).
- [ ] Después: la CLI global se instala desde npm 0.2.0.
