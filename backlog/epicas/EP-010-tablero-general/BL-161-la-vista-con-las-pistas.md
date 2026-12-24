---
id: BL-161
titulo: "La vista con las pistas de cada hablante no se carga sola al entrar a un video"
tipo: fix
via: evidencia
acepta: "Al abrir una revisión como dueño, los datos de edición nuevos se cargan solos si ningún comentario queda suelto; si alguno quedaría suelto, sigue el aviso y «Later» se recuerda hasta que el archivo vuelva a cambiar. Un revisor con enlace no ve cambios. Los comentarios conservan su lugar o quedan marcados como sueltos, igual que con el botón"
padre: EP-010
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-24
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-b1224", rama: "batch-1224"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-24: cada vez que entra a un video le ofrece cargar el nuevo layout", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-24T01:35}
  - {estado: aprobado, fecha: 2026-12-24T02:01, por: "Guillermo, 2026-12-24: los carriles deben estar sin pedirlo; causa confirmada"}
  - {estado: en-curso, fecha: 2026-12-24T02:02}
  - {estado: en-revision, fecha: 2026-12-24T02:31, por: "orquestador: verificado y revisado con ataques"}
  - {estado: en-validacion, fecha: 2026-12-24T02:31, por: "orquestador: integrado en cb34238"}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-24 — creado (Guillermo, 2026-12-24: cada vez que entra a un video le ofrece cargar el nuevo layout).

## Diagnóstico (2026-12-24, solo lectura)

- El aviso es «New transcript available: Load it» (BL-119). Cada revisión guarda una copia fija de los datos de edición (`.timeline.json`, `.script.json`) al crearse; si el agente los reescribe después, o si la copia es de una versión anterior que no guardaba hablantes ni pistas por cámara (BL-118), Frameback ofrece cargarlos y no lo hace solo, para no mover comentarios sin avisar.
- 42 de 119 revisiones de video lo muestran hoy (28 en revisión, 13 entregadas, 1 procesando); 40 por el archivo de edición reescrito después, todas congeladas antes de BL-119 (sin huella), así que solo se compara la fecha.
- «Later» solo dura mientras la página está abierta: al volver a entrar, el aviso aparece otra vez.

## Aclaración de Guillermo (2026-12-24)

Lo que molesta no es el aviso por los comentarios: los carriles por hablante (imagen y audio de cada uno) no aparecen hasta tocar «Load it». La interfaz debe mostrar sus funciones sin esa interacción.

Criterio que manda sobre el anterior: los carriles por hablante y los nombres y colores de los hablantes se muestran siempre que el archivo de edición del video los tenga, sin tocar nada, porque no mueven comentarios. «Load it» queda solo para cambios de palabras, cortes o guion, que sí pueden mover comentarios.

## Más diagnóstico (2026-12-24, solo lectura)

- Guillermo: después de «Load it», al salir y volver a entrar, los carriles por hablante desaparecen otra vez.
- En disco, las 20 revisiones donde se tocó «Load it» guardaron los carriles (`multicam` en la copia, nivel 2), y el servidor en servicio (rc33) los entrega en `/api/reviews/:rid` y `/multicam`. No se reprodujo la pérdida desde los datos: falta ver la pantalla (Mac o iPhone) en un video concreto.
- Las revisiones creadas el 19 y 20 de diciembre las congeló un servicio anterior a BL-118: sin nivel ni `multicam`, aunque el archivo de edición sí los tenía. El congelador actual sí los guarda (comprobado con dos videos).
- Sospechas para el arreglo: en el teléfono apaisado la franja de la línea de tiempo empieza siempre cerrada (`timelineOpenFor`), y con ella los carriles; y la revisión de un proyecto nuevo del 2026-12-24 pidió «Load it» aunque la creó rc33 con el archivo ya escrito.

## Causa confirmada (2026-12-24)

- En el MacBook (dispositivo vinculado) los carriles aparecieron al recargar a fondo: el navegador mostraba una versión anterior de la página. La página se sirve con `Cache-Control: public, max-age=0` y ETag; Safari puede seguir mostrando la copia vieja (caché de navegación o pestaña restaurada).
- Desde este Mac, una carga limpia de la revisión de Doble Contexto muestra los carriles sin tocar nada.

## Alcance del arreglo

1. Tras actualizar Frameback, el navegador usa la versión nueva sin recarga manual: `index.html` con `no-cache`, archivos con hash como inmutables y, si la página abierta es de una versión anterior, un aviso para recargar o la recarga sola en un momento seguro (sin perder un comentario a medio escribir).
2. Revisiones congeladas antes de BL-118: los carriles y los hablantes del archivo de edición se muestran sin «Load it», porque no mueven comentarios. «Load it» queda solo para palabras, cortes o guion.
3. «Later» se recuerda hasta que el archivo vuelva a cambiar.
