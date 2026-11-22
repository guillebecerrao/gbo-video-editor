---
id: BL-092
titulo: "Ícono propio de la app: favicon, ícono de inicio del iPhone y manifiesto; Frameback trae uno neutro y acepta un ícono personal desde FRAMEBACK_HOME"
tipo: historia
via: evidencia
acepta: null
padre: EP-003
estado: en-validacion
creado: 2026-11-22
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: ["frameback/web/index.html", "frameback/web/public", "frameback/src/server/app.ts"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "icon", worktree: "../gbo-video-editor-icon", rama: "feat/bl-092-icono"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-22: quiere un ícono cool para marcador y pantalla de inicio, que aluda a su marca personal", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-11-22T19:12}
  - {estado: en-curso, fecha: 2026-11-22T19:12}
  - {estado: en-revision, fecha: 2026-11-22T19:22}
  - {estado: en-validacion, fecha: 2026-11-22T19:22, por: "orquestador: integrado b830852, 1152 tests, smoke 26/26; ícono personal instalado en ~/.frameback/icon; 4749 con rc10"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ] Frameback (producto público) trae un ícono neutro propio: favicon SVG + PNG 32/180/192/512, `apple-touch-icon`, `manifest.webmanifest` (nombre, colores, `display: standalone`), sin nada personal en el repo.
- [ ] Ícono personal opcional: si existe `$FRAMEBACK_HOME/icon/` (icon.svg y/o PNG 180/192/512), el servidor sirve esos en lugar de los del producto, para todos los principales (es un recurso estático, sin datos sensibles). Documentado en README.
- [ ] El ícono personal de Guillermo se diseña y se guarda FUERA del repo, en `~/.frameback/icon/`, a partir de su marca (manual GuilleBecerraO: monograma `/gbo`, papel #FAFAF7, tinta #101418, azul #1A5C86 para el slash; reglas: acentos en gramos, nunca #000/#FFF, sin gradientes de acento como fondo).
- [ ] Se ve bien en 16 px (pestaña), en marcador y en la pantalla de inicio del iPhone (180 px, esquinas que pone iOS); probado con capturas.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-22 — creado (Guillermo 2026-11-22: quiere un ícono cool para marcador y pantalla de inicio, que aluda a su marca personal).
- 2026-11-22 — elegido concepto B 'Visor' (/gbo con esquinas de visor y un punto sakura); favicon simplificado '/g'. Decisión técnica: íconos y manifiesto públicos (sin llave) porque iOS los pide sin cookies; cualquiera que alcance el servidor compartido ve el ícono.
