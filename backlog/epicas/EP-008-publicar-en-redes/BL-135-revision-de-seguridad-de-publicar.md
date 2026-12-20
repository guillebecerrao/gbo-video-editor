---
id: BL-135
titulo: "Revisión de seguridad de publicar en redes"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/src", "frameback/docs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-133, BL-134]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl135", rama: "bl-135-security"}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "ninguna: requisito para usarlo y publicarlo", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T21:42}
  - {estado: en-revision, fecha: 2026-12-19T22:05, por: "orquestador: corregido en 1c0bf41 (2169 tests, 0 fallos), el revisor repite los ataques"}
  - {estado: en-validacion, fecha: 2026-12-19T22:15, por: "orquestador: ataques repetidos sin éxito e integrado (2171 tests, 0 fallos); apto para cuenta real y para npm. Falta Zernio real (BL-131)"}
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
- 2026-12-19 — retrabajo 1: revisión de seguridad: nadie pudo publicar ni leer la clave por la red. Dos hallazgos medios y seis bajos; los medios exigen poder escribir dentro de la carpeta del proyecto (registro de publicación falsificado). Se corrige antes de usar una cuenta real y antes de npm
- 2026-12-19 — orquestador: mover o renombrar un proyecto deja sus registros de publicación en solo lectura (la firma incluye la ruta). Se acepta por ser el lado seguro; lo programado se cancela desde el proveedor. Informado a Guillermo.
