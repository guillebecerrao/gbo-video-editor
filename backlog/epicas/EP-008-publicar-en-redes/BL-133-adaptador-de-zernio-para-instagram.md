---
id: BL-133
titulo: "Adaptador de Zernio para Instagram, TikTok y YouTube"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-validacion
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M          # XS | S | M | L
riesgo: alto          # bajo | medio | alto
puntaje: null
toca: ["frameback/src", "frameback/docs"]              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-132, BL-138]
asignacion: {carril: null, agente: "general-purpose", worktree: "../frameback-bl132", rama: "bl-133-zernio"}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 1
prs: []
release: null
resultado: {senal: "una final publicada desde Frameback en las tres redes", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T19:49}
  - {estado: en-revision, fecha: 2026-12-19T20:02}
  - {estado: en-validacion, fecha: 2026-12-19T20:28, por: "orquestador: verificado aparte en 2 vueltas e integrado (2114 tests, 0 fallos); falta la cuenta real, BL-131"}
---

## Problema / intención

Primer proveedor real. Diseño: EP-008 (EPICA.md).

## Resultado esperado

## Criterios de aceptación

- [ ] Lista perfiles y cuentas, y avisa las que hay que reconectar.
- [ ] Publica y programa en Instagram, TikTok y YouTube con texto y cover por red.
- [ ] Pide las confirmaciones obligatorias de TikTok; no las da por hechas.
- [ ] Muestra estado y enlace por red.
- [ ] Solo habla con los dominios fijos del proveedor; no sigue redirecciones con la clave.

## Fuera de alcance

X, LinkedIn, otros proveedores.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (EP-008, aprobado por Guillermo, 2026-12-19).
- 2026-12-19 — orquestador: se construye primero contra la documentación oficial y un servidor de prueba, con `connect zernio` habilitado. Así existe el comando para guardar la clave, y BL-131 (cuenta real) confirma los campos con el adaptador ya hecho.
- 2026-12-19 — construido (d134338) contra la documentación v2 y un servidor de prueba: 2028 tests pasados, 0 fallos. Nada probado con la API real. En verificación independiente.
- 2026-12-19 — retrabajo 1: verificación independiente: bloqueado. Un «falló» de Zernio que no prueba nada se daba por seguro y permitía publicar dos veces; y parte de la clave podía quedar en un mensaje de error recortado. Más 6 arreglos menores
