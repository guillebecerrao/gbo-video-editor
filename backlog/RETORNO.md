# Punto de retorno — 2026-12-18 (mañana): listo para editar

Regla del perfil: a Guillermo se le explica con contexto, no en clave.

## Para Guillermo, antes de editar
1. Recarga Frameback en el teléfono (y en el MacBook) una vez, para tomar la versión nueva.
2. Nada más: no hay aprobaciones pendientes para editar. El servicio, la herramienta `frameback` de las sesiones y gbo-video están en la misma versión.

## Estado
- **Servicio:** Frameback en el puerto 4749 es un servicio del Mac (launchd dev.frameback.serve) desde ../frameback-rc22 (main 9066351). Comprobado: desde el tailnet → 401, desde 127.0.0.1 → 200 (owner local, esperado), 2 dispositivos vinculados, sin errores.
  - Para volver atrás: `node ../frameback-rc21/frameback/dist/cli/index.js service install --root …/video-creation --share tailscale --port 4749`. Puede fallar una vez con EIO de launchd; se reintenta (BL-110).
  - No borrar rc22 (en uso), rc21 (rollback) ni frameback-estable (sesiones pares).
- **CLI global:** `/opt/homebrew/bin/frameback` reinstalada como copia del build rc22 (antes era una copia del 19 de noviembre). `watch --json` y `list --json` emiten los comentarios de pedido (generate/redo/cover, con requestId), como necesita gbo-video. Al actualizar el servicio, reinstalarla también (procedimiento en PERFIL → Entornos). Informa 0.1.1 por una versión fija en el código (BL-115).
- **GitHub:** main subido (origin/main = 9066351), fast-forward y sin force. Antes del push se limpió la historia no subida de datos privados: la IP del tailnet, la IP de casa y nombres reales de proyectos y personas, reemplazados por ejemplos neutros. Re-escaneo con 0 hits.
  - Queda la rama local `backup/pre-privacy-2026-12-18` con los datos originales: **nunca subirla**. rc21 también apunta a un commit anterior a la limpieza (solo local).
- **gbo-video (video-method):** 0.8.0 más BL-012 (`watch` queda corriendo tras entregar) y BL-013 (`pedidos.py watch` cada 5 s), todo en su GitHub. Nombra los videos `…_<pieza>_<ratio>_vNN`. Nada pendiente que dependa de Frameback.
- Sin carriles vivos ni worktrees de carriles.

## Integrado el 17-18 de diciembre (en Validar, para cuando Guillermo quiera confirmarlo)
BL-099 servicio · BL-100 Process review tras aprobar la final · BL-101 pedir assets desde Publish · BL-104/105 carpetas de assets, layout antiguo, cover como primer frame (con 4:5), vista de covers sin barra de revisión, banda «revisa los comentarios» · BL-107 aprobar como final · BL-108 carpetas fantasma · BL-109 ratio en el nombre · BL-111 subidas (cortes y barra honesta) · BL-112 pestaña Requests · BL-114 estado del pedido donde se pide, sin duplicados.

## Hallazgo abierto: subida lenta desde el iPhone
Frameback está limpio: responde en milisegundos. El camino iPhone → Mac (Tailscale directo por el wifi de casa) va a unos 84 KiB/s. Próximo paso: Guillermo sube el mismo video desde el MacBook para comparar. Si el MacBook va rápido, revisar Tailscale en el iPhone; si no, probar con iperf3.

## Esperando a Guillermo (sin urgencia, salvo el 1)
1. **Renovar el vínculo de los dispositivos antes del 2026-12-25** (vence a los 7 días). Hay que escanear un código desde cada dispositivo; ofrecer `devices pair --days 90`.
2. Prueba de subida desde el MacBook (ver arriba).
3. Decidir si `backlog/` debe seguir en el repo público o pasar a privado (PERFIL lo llama «privado», pero se publica).
4. Pasada de validación (en Validar), en lenguaje simple.
5. Spike del despachador (EP-007).

## Próximo (cuando haya capacidad)
BL-103 (endurecer avisos de assets) · BL-110 (EIO al reinstalar el servicio) · BL-113 (CLI del PATH vs servicio) · BL-115 (versión fija de la CLI) · BL-102 (texto del log del servicio) · BL-106 (reordenar proyectos antiguos).
