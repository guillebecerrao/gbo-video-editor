# Punto de retorno — 2026-12-18 (madrugada)

Regla del perfil: a Guillermo se le explica con contexto, no en clave.

## Corriendo ahora
- Frameback en el puerto 4749 es un SERVICIO del Mac (launchd dev.frameback.serve) desde ../frameback-rc21 (main d868f19: hasta BL-111 retrabajo 3). Sobrevive al cierre de la sesión. Se comprobó así: plist apuntando a rc18; desde el tailnet → 401; desde 127.0.0.1 → 200 (owner local, esperado); 2 dispositivos vinculados.
  - NO borrar rc21 (lo usa el servicio) ni rc20 (9873609, para volver atrás). rc14–rc17 ya se borraron (2026-12-18).
  - Para volver atrás: `node ../frameback-rc20/frameback/dist/cli/index.js service install --root …/video-creation --share tailscale --port 4749`. Puede fallar una vez con EIO de launchd; se reintenta (BL-110).
- Carril vivo: BL-114 (estado del pedido en contexto) en ../gbo-video-editor-bl114.
- main es local y va por delante de origin: no se hizo push. Push solo con orden de Guillermo, tras la revisión de seguridad del lote.

## Integrado en main el 17-18 de diciembre (todo en Validar, esperando a Guillermo)
- BL-099 Frameback como servicio · BL-100 Process review tras aprobar la final · BL-101 pedir assets desde Publish (con el retrabajo de baseVideo con versión) · BL-107 aprobar como final (la final sale del puntero) · BL-108 carpetas fantasma de watch · BL-104/105 carpetas de assets, layout plano antiguo leído, cover como primer frame (lado Frameback; la regla por relación de aspecto incluye el 4:5).

## Contrato con gbo-video (video-method)
- gbo-video 0.7.0 ya está en su main y en GitHub (PR #11, ead10d1): `publicacion/` y cover como primer frame con elección por relación de aspecto (9:16, 16:9 y 4:5). Es la skill viva. Suman «una base por pieza» a su BL-011 (deliver.py avisa si un asset tiene otra base).
- BL-109: el ratio va en el nombre del video (reglas acordadas en el ítem; en gbo-video es su BL-011). Aprobado, sin arrancar.

## Próximo (cuando haya capacidad)
- BL-109 (ratio en el nombre) · BL-103 (endurecer avisos de assets, más D6 y riesgos bajos del layout plano) · BL-110 (EIO al reinstalar el servicio) · BL-102 (texto del log del servicio) · BL-106 (reordenar proyectos antiguos).

## Esperando a Guillermo
1. Probar desde el teléfono: Publish del saludo de demo muestra los covers a–e; elegir un cover invita a regenerar sin generar solo; Process review apagado en la final; botón «Pedir al agente» en Publish.
2. Renovar el vínculo de los dispositivos antes del 2026-12-25 (vence a los 7 días; ofrecer `devices pair --days 90`).
3. Spike del despachador (EP-007) cuando tenga tiempo.
4. Pasada de validación (en Validar), en lenguaje simple.
5. Push a GitHub cuando lo ordene.
- 2026-12-18 — Guillermo aprueba actualizar el servicio a un build con BL-109 (rc19) cuando la revisión salga en verde, sin volver a preguntar (solo esta actualización).
- 2026-12-18 — Guillermo aprueba actualizar el servicio a un build nuevo (rc20) con BL-112, BL-105 retrabajo 2 y BL-111, cuando esté verificado e integrado, sin volver a preguntar (solo esta actualización). Después, pedirle una subida de prueba desde el iPhone y leer la línea «upload received» del log.
- 2026-12-18 — Guillermo aprueba actualizar el servicio a rc21 con BL-111 retrabajo 3 (barra honesta) cuando esté verificado e integrado, sin volver a preguntar (solo esta actualización).
- 2026-12-18 (noche) — Guillermo se va a dormir y autoriza: seguir trabajando; si los tests pasan en verde, mergear todo a main; coordinarse con video-method; dejar todo listo para editar mañana: última versión en el servicio, commits, PUSH y versiones alineadas, sin tener que aprobar nada más. El push va tras la revisión de seguridad del lote (regla del perfil).
- 2026-12-18 (noche) — La revisión previa al push encontró datos privados en la historia sin subir: la IP del tailnet, la IP de casa y nombres de proyectos y personas reales, en frameback/ (3 tests) y en backlog/. Plan: integrar BL-114; reescribir origin/main..main con filter-repo y una rama de respaldo (como en BL-088); volver a escanear y correr los tests; push; rc22 y la CLI global.
- 2026-12-18 (noche) — Guillermo: todo lo que el orquestador defina esta noche sobre lo conversado se da por aprobado y entra en la versión de esta noche (rc22 + push), para editar mañana sin pendientes. Lote de esta noche: BL-114 (pedido en contexto), BL-105 r3 (texto de la banda), CLI global alineada con el servicio, historia sin datos privados, push.
