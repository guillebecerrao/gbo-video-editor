# Punto de retorno — 2026-12-18 (mañana): listo para editar

Regla del perfil: a Guillermo se le explica con contexto, no en clave.

## Para Guillermo, antes de editar
1. Recarga Frameback en el teléfono (y en el MacBook) una vez, para tomar la versión nueva.
2. Nada más: no hay aprobaciones pendientes para editar. El servicio, la herramienta `frameback` de las sesiones y gbo-video están en la misma versión.

## Estado
- **Servicio:** Frameback en el puerto 4749 es un servicio del Mac (launchd dev.frameback.serve) desde ../frameback-rc34 (2026-12-24: carriles sin «Load it» y página al día BL-161, lista de revisiones BL-162, micrófonos silenciados BL-163, marcas del proyecto BL-165). Comprobado: 127.0.0.1 → 200, tailnet sin vincular → 401, index.html no-cache, carriles, silencios y marcas en el episodio nuevo. Para volver atrás: ../frameback-rc33. Tras reiniciar, las revisiones vuelven al abrirlas desde el proyecto o con `frameback open`.
  - Para volver atrás: `node ../frameback-rc26/frameback/dist/cli/index.js service install --root …/video-creation --share tailscale --port 4749`. Puede fallar una vez con EIO de launchd; se reintenta (BL-110).
  - No borrar rc34 (en uso), rc33 (rollback), rc24 (la usa un `frameback open` de una sesión de edición; se puede quitar cuando termine) ni frameback-estable (sesiones pares).
- **CLI global:** `/opt/homebrew/bin/frameback` es una copia del build rc34, idéntica a la del servicio (comprobado byte a byte, 2026-12-19). Informa 0.2.0 porque la versión no ha subido desde npm. Al actualizar el servicio, reinstalarla también (procedimiento en PERFIL → Entornos). Los `watch` que ya corrían siguen con el código anterior y se saltan `review.final_reopened` y `review.final_kept` hasta que se rearmen con su mismo cursor y sin `--tail`.
- **npm:** frameback 0.2.0 publicado (latest) el 2026-12-18, con la sesión de Guillermo.
- **GitHub:** main subido, con el tag v0.2.0 (origin/main = 9066351), fast-forward y sin force. Antes del push se limpió la historia no subida de datos privados: la IP del tailnet, la IP de casa y nombres reales de proyectos y personas, reemplazados por ejemplos neutros. Re-escaneo con 0 hits.
  - Queda la rama local `backup/pre-privacy-2026-12-18` con los datos originales: **nunca subirla**. rc21 también apunta a un commit anterior a la limpieza (solo local).
- **gbo-video (video-method):** 0.8.0 más BL-012 (`watch` queda corriendo tras entregar) y BL-013 (`pedidos.py watch` cada 5 s), todo en su GitHub. Nombra los videos `…_<pieza>_<ratio>_vNN`. Nada pendiente que dependa de Frameback.
- Sin carriles vivos ni worktrees de carriles.

## Integrado el 17-18 de diciembre (en Validar, para cuando Guillermo quiera confirmarlo)
BL-099 servicio · BL-100 Process review tras aprobar la final · BL-101 pedir assets desde Publish · BL-104/105 carpetas de assets, layout antiguo, cover como primer frame (con 4:5), vista de covers sin barra de revisión, banda «revisa los comentarios» · BL-107 aprobar como final · BL-108 carpetas fantasma · BL-109 ratio en el nombre · BL-111 subidas (cortes y barra honesta) · BL-112 pestaña Requests · BL-114 estado del pedido donde se pide, sin duplicados.

## Hallazgo abierto: subida lenta desde el iPhone
Desde el MacBook la subida es muy rápida: unos 500 MB en menos de un minuto (Guillermo, 2026-12-18). Ni Frameback ni la red de casa son el límite; queda el camino del iPhone. Próximo paso: Guillermo repite desde el teléfono con 0.2.0, tras recargar. Si sigue lento, revisar Tailscale en el iPhone: Modo de datos reducidos, VPN a demanda y si la conexión va directa o por relay.

## Esperando a Guillermo (sin urgencia, salvo el 1)
1. **Renovar el vínculo de los dispositivos antes del 2027-01-07** (vencen el 2027-01-08 cerca de las 01:00 UTC), con `devices pair --days 15 --port 4749`, un enlace de un solo uso por dispositivo, que la persona responsable abre en él. Renovados el 2026-12-23: iPhone 18 Pro (nuevo) y MacBook. El iPhone anterior vence solo el 2026-12-25; la persona responsable decidió no renovarlo ni quitarlo antes.
2. (Hecha desde el MacBook: rápida.) Repetir desde el iPhone con 0.2.0.
3. (Resuelto) backlog/ y p60/ siguen públicos: son notas de cómo se construye Frameback, sin datos de los videos.
4. Pasada de validación (en Validar), en lenguaje simple.
5. Spike del despachador (EP-007).
6. Mergear el PR #15 de gbo-video (video-method): recomienda Frameback 0.2.0 como versión mínima.
7. PR #17 de gbo-video (video-method): eventos de reabrir una final. Al publicar en npm una versión posterior a 0.2.0, avisar el número a video-method.
8. EP-008 (publicar en redes): base integrada (BL-132, BL-138). Adaptador de Zernio (BL-133) en la rama bl-133-zernio, worktree ../frameback-bl132, corrigiendo lo que bloqueó la verificación; después, segunda verificación, guardar la clave con el comando y prueba real (BL-131, con permiso antes de cada envío). La pantalla es BL-134.
9. (Hecho, 2026-12-19) Servicio y CLI en rc29. Sigue BL-131: Guillermo crea la clave y la guarda con `frameback publish connect zernio --name <conexión>`; luego, prueba con un YouTube privado, con permiso antes de cada envío.

## Próximo (cuando haya capacidad)
BL-103 (endurecer avisos de assets) · BL-110 (EIO al reinstalar el servicio) · BL-113 (CLI del PATH vs servicio) · BL-102 (texto del log del servicio) · BL-106 (reordenar proyectos antiguos).
10. **Noche del 2026-12-20, autorizado por Guillermo:** construir EP-009 (archivar y liberar espacio), EP-010 (tablero), BL-143 (colaboradores), BL-145 (métricas) y BL-140, 141, 142 y 144 (Review). Si pasan pruebas y revisiones, **actualizar esa noche el servicio y la CLI** con lo terminado, aunque algo quede pendiente. Sin publicaciones de prueba en cuentas reales y sin archivar ni limpiar proyectos reales. Avance: TERMINADO, todo instalado en rc32. La autorización de esa noche ya se usó: la próxima actualización se pregunta. Nunca se ha limpiado ni archivado un proyecto real. Falta probar con la persona responsable presente: discos reales, permisos de macOS, Papelera real y un proyecto grande; empezar por uno pequeño.
