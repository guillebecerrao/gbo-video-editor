# Punto de retorno — 2026-12-25: reinicio de sesión con la revisión en vivo a medias

Regla del perfil: a Guillermo se le explica con contexto, no en clave. Regla nueva: Sonnet programa, Opus diseña y analiza.

## Al retomar (en este orden)
1. **El agente Sonnet de seguridad se detuvo para reiniciar, con los 4 hallazgos ya commiteados** en paso-bc: e484f91 (ronda no pisa otra revisión), bb08c48 (gráfico que se mueve y se desvanece), 576e36b (no reparte un decodificador en el tiempo: memoria), c059978 (tiempo máximo, srcStart acotado, remux dentro del tope). Árbol limpio. Le faltó: la suite completa, medir la memoria pico antes/después y su informe. Al retomar: verificar en copia limpia de c059978 (suite con el lock, smoke), medir memoria y saltos con 4 capas animadas, y re-revisión de seguridad (Opus) sobre esos 4 commits.
2. **Respuestas de Guillermo:** BL-168 «qué cambió» se mantiene, sin ampliarla. Las 8 decisiones de BL-169 están cerradas como se recomendaron (`backlog/decisiones/2026-12-25-revision-en-vivo.md`). BL-170, casillas con grupos (píldora, subtítulos), **aprobada**: se construye con Sonnet después de C4; diseño en el ítem. No queda ninguna respuesta pendiente de este tema: no volver a preguntar.
   - **Prioridad actual (Guillermo, 2026-12-24):** probar funciones y terminar de editar el video; seguridad de noche, tras su aprobación funcional y antes de publicar.
   - **v04 en vivo del EP03 real, abierta (2026-12-24 17:34):** servidor en el puerto 4760 desde ../frameback-v168 (bebe90b), raíz de proyectos real, solo Tailscale, enlace de dueño por 24 h; muere con la sesión. **No reiniciarlo mientras Guillermo revisa:** cambia el enlace. Montaje a versión abierta: 6,5 min. Esperando de él: aprobar el escenario nuevo (video-method lo integra solo con su sí) y sus comentarios. Los recibe la sesión de edición del EP03 y ella prepara la v05 con video-method. La v03 no se archiva todavía.
   - **v05 (en preparación por la sesión del video, que también arma la carpeta):** se abre desde esta sesión en el puerto 4761 (../frameback-vivo, 4af086f), solo cuando ella avise que está cerrada. El 4760 queda con la v04. Desde la v06 la abre la sesión del video: `node ../frameback-vivo/frameback/dist/cli/index.js open <carpeta .round> --no-open --port 4761` (la CLI global rc35 no las acepta).
   - **Hecho en paso-bc, sin integrar:** BL-171, BL-172, «Next change», salto en Safari, C4 (aprobar, ec0fafd) y `frameback open` (4af086f). Render en alta: siguiente `_vNN`, `renderOf` con el nombre de la carpeta, misma pista cuts, `frameback final deliver` (PROTOCOL §9.9.3).
   - **BL-170 (casillas) en pausa por límite de uso:** agente detenido; revisar `git log 4af086f..paso-bc` y los cambios sin commit en ../frameback-bc, y relanzar con Sonnet (contrato en PROTOCOL primero; avisar a video-method). La v05 sigue pendiente de abrir en 4761 cuando la sesión del video avise.
   - **Para la noche:** suite completa y smoke, memoria pico y saltos con 4 capas animadas (la verificación de c059978 se detuvo a medias; medianas vistas de ~2,5 s y picos de ~5 s con la máquina cargada, sin conclusión), re-revisión de seguridad de 8550e04..c67485b y de lo que siga, incluido `POST /api/reviews`, que ahora abre versiones en vivo. Revisar el cupo de 2 visores (una pestaña recargada lo ocupa 30 s).
3. Avisar a video-method (sesión par «video-method») cuando haya novedades; ellos esperan: aviso para implementar opciones (BL-170), y las correcciones de floor y cajas fuera del lienzo.

## Revisión sin render (BL-166 → BL-167, BL-168, BL-169)
- **BL-167 (prueba fase A):** hecha y aprobada por Guillermo («quedó increíble»). Servidor de prueba 4760 apagado. Rama `fase-a` (8a3cedf, 6cd6a84).
- **Rama `paso-bc`, worktree ../frameback-bc** (encima de fase-a): BL-168 bbf1dab + arreglos 3300b0c, b9db0e8, cd269fd, f7ea487, 5663cf0 (verificado en copia limpia ../frameback-v168 en 5663cf0: suite y smoke ok; seguridad INTEGRAR). BL-169: 9ea1f74 spec, 67c8b56 C2 topes, d321874 C3 traslado, bc5df05 C1 línea congelada, 86ce327 contrato cajas, 0ae6f32 independiza de BL-168, 24e7348 ronda como versión, d010fe4 cajas dibujadas, e63c1fe notas. **Nada integrado en main ni instalado.**
- **Hallazgos de seguridad de 24e7348/d010fe4 (veredicto INTEGRAR, pero arreglar antes de abrir al teléfono):** (1) medio, una `.round` pisa la revisión de un MP4 con el mismo `_vNN` y se aceptan carpetas sin `_vNN.round`; (2) medio, memoria: el split de decodificador compartido guarda cuadros (hasta ~10 GB con 3 ffmpeg); (3) medio, gráfico que se mueve y se desvanece a la vez rompe ffmpeg (blend con tamaño variable); (4) bajo, sin tiempo máximo por ffmpeg, `srcStart` sin tope, remux fuera de `procs`.
- **Después de la seguridad (aprobado dentro de C, para Sonnet):** cuadro de fuente por floor (hoy toma el siguiente: va 1 cuadro adelantado), cajas fuera del lienzo sin recortar (zooms), aviso de capas menores a un cuadro.
- **C4** (aprobar ronda → render final): aprobada; se construye con Sonnet tras cerrar la seguridad. **C5** (revisores): no se construye, las rondas en vivo son solo del dueño.
- Material real de prueba (solo lectura, nunca al repo): `../video-creation-pruebas/fase-a/` y `fase-c/` (episodio completo v01 con claves, capítulo 9 v01–v06, cuadros de comparación).
- Siguiente paso tras la seguridad: levantar prueba con el episodio completo para el teléfono de Guillermo (servidor aparte en otro puerto con `--live-trial`, enlace de dueño; la vinculación del iPhone no le sirvió en su navegador).
- Worktrees de verificación a quitar cuando no se usen: ../frameback-v168, ../frameback-fasea.

## Retorno anterior — 2026-12-18 (mañana): listo para editar

Regla del perfil: a Guillermo se le explica con contexto, no en clave.

## Para Guillermo, antes de editar
1. Recarga Frameback en el teléfono (y en el MacBook) una vez, para tomar la versión nueva.
2. Nada más: no hay aprobaciones pendientes para editar. El servicio, la herramienta `frameback` de las sesiones y gbo-video están en la misma versión.

## Estado
- **Servicio:** Frameback en el puerto 4749 es un servicio del Mac (launchd dev.frameback.serve) desde ../frameback-rc35 (2026-12-24: además de rc34, revisar en baja y aprobar en alta BL-164, opción B: el render se abre y el dueño lo aprueba tras abrirlo). Comprobado: 127.0.0.1 → 200, tailnet sin vincular → 401. Para volver atrás: ../frameback-rc34 (no entiende los pedidos de borrador). Tras reiniciar, las revisiones vuelven al abrirlas desde el proyecto o con `frameback open`.
  - Para volver atrás: `node ../frameback-rc26/frameback/dist/cli/index.js service install --root …/video-creation --share tailscale --port 4749`. Puede fallar una vez con EIO de launchd; se reintenta (BL-110).
  - No borrar rc35 (en uso), rc34 (rollback), rc24 (la usa un `frameback open` de una sesión de edición; se puede quitar cuando termine) ni frameback-estable (sesiones pares).
- **CLI global:** `/opt/homebrew/bin/frameback` es una copia del build rc35, idéntica a la del servicio (comprobado byte a byte, 2026-12-19). Informa 0.2.0 porque la versión no ha subido desde npm. Al actualizar el servicio, reinstalarla también (procedimiento en PERFIL → Entornos). Los `watch` que ya corrían siguen con el código anterior y se saltan `review.final_reopened` y `review.final_kept` hasta que se rearmen con su mismo cursor y sin `--tail`.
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
