---
id: BL-135
titulo: "Revisión de seguridad de publicar en redes"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-curso
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/src", "frameback/docs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-133, BL-134]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl135", rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: requisito para usarlo y publicarlo", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T21:42}
---

## Problema / intención

Revisión con ataques antes de usarlo de verdad y antes de npm. Diseño: EP-008 (EPICA.md).

## Resultado esperado

## Criterios de aceptación

- [ ] Ataques: robo de la clave, publicar como revisor o agente, doble publicación, archivo cambiado tras aprobar, otra conexión, CSRF, rutas y enlaces simbólicos, respuestas maliciosas del proveedor.
- [ ] Sin hallazgos abiertos de riesgo medio o alto.
- [ ] SECURITY y README explican la conexión de salida.

## Fuera de alcance

Seguridad interna de los proveedores.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (EP-008, aprobado por Guillermo, 2026-12-19).
