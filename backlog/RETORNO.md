# Punto de retorno — 2026-12-25 (noche): release 0.3.0 de Frameback, pruebas a la espera del render

**Encargo de Guillermo (antes de dormir):** al terminar la v08 (o con luz verde), hacer las pruebas que faltan y dejar todo listo para que mañana publique el par (editor y skill). Lo que sea suyo lo espera en la mañana: resumen breve, consideraciones y accionables. **Sin permiso para:** instalar o reiniciar 4749, subir a GitHub, publicar en npm.

1. **Nada pesado hasta que la sesión del episodio avise** que la v08 no necesita el Mac.
2. **Código:** todo unido en `release/0.3.0` (worktree `../frameback-030`). Leído, **sin probar**.
3. **Pruebas sobre ese commit:** typecheck, build, smoke, suite en dos mitades (`--minWorkers=1 --maxWorkers=3`), confirmar cli.test y server.test; repetir los ataques de las dos revisiones; `scripts/browser-reviewer.mjs`; `final deliver` de una versión en vivo a mano; Linux (node 20 y 22, ffmpeg 5.1, 6.1 y 7.1) y Docker (solo `fb030-*`, sin prune ni volume rm); npm audit; contenido del paquete e instalación desde cero en un prefijo temporal.
4. **Llenar después:** versión mínima de ffmpeg en el README, fecha en el CHANGELOG, imagen de Docker.
5. **Orden acordado con video-method:** Frameback prueba primero y le avisa al terminar; luego su sesión hace su armado (unos 30 min). Frameback se publica primero en npm; después el tag de la skill.
6. **Mañana, a Guillermo:** instalar en 4749, subir a GitHub, `npm publish` (lo corre él). Oír pistas y volumen en Safari e iPhone.

---

# Retorno anterior — 2026-12-25 (noche): volumen por pista instalado; Guillermo quiere un release

1. En uso (4749 y CLI global): `../frameback-rc39` (bcc2360), instalada con su sí. v07 del episodio aprobada (subtítulos apagados); la otra sesión hace el render final.
2. Al volver a instalar: `service install … --live-trial` (si falla con EIO, repetir a los 5 s), reabrir la versión vigente del episodio, CLI global, PERFIL, avisar antes y después a la sesión del episodio. Comprobar la v07 en escritorio y vista de iPhone. rc38 queda para volver atrás; quitar rc37 tras mirar procesos.
3. Después: avisar a video-method que las pistas separadas ya se pueden usar en versiones reales. Guillermo debe oírlo en Safari e iPhone reales.
4. Sin decidir: push a GitHub y npm. Antes, revisión de seguridad de las rutas de pistas y volumen.
5. Limpieza: carpeta de prueba de pistas, worktrees frameback-motor y frameback-carriles, un par de discos de prueba montados (fb-space-noHTg1).

---

# Retorno anterior — 2026-12-25: reinicio de sesión con la revisión en vivo a medias

Regla del perfil: a Guillermo se le explica con contexto, no en clave. Regla nueva: Sonnet programa, Opus diseña y analiza.

## Al retomar (en este orden)
1. **El agente Sonnet de seguridad se detuvo para reiniciar, con los 4 hallazgos ya commiteados** en paso-bc: e484f91 (ronda no pisa otra revisión), bb08c48 (gráfico que se mueve y se desvanece), 576e36b (no reparte un decodificador en el tiempo: memoria), c059978 (tiempo máximo, srcStart acotado, remux dentro del tope). Árbol limpio. Le faltó: la suite completa, medir la memoria pico antes/después y su informe. Al retomar: verificar en copia limpia de c059978 (suite con el lock, smoke), medir memoria y saltos con 4 capas animadas, y re-revisión de seguridad (Opus) sobre esos 4 commits.
2. **Respuestas de Guillermo:** BL-168 «qué cambió» se mantiene, sin ampliarla. Las 8 decisiones de BL-169 están cerradas como se recomendaron (`backlog/decisiones/2026-12-25-revision-en-vivo.md`). BL-170, casillas con grupos (píldora, subtítulos), **aprobada**: se construye con Sonnet después de C4; diseño en el ítem. No queda ninguna respuesta pendiente de este tema: no volver a preguntar.
   - **Prioridad actual (Guillermo, 2026-12-24):** probar funciones y terminar de editar el video; seguridad de noche, tras su aprobación funcional y antes de publicar.
   - **Versiones en vivo integradas en main (86c8cf3, 2026-12-25),** solo en el Mac: sin push ni npm, se le preguntan a Guillermo aparte. Suite: los únicos fallos fueron por carga (la v06 se renderizaba) y pasan aislados; smoke 59 y typecheck bien. Seguridad: H1–H4 corregidos (4bcd5bb, 5d03e92, 88e26c1, 9f368a8), leídos por el orquestador, sin otra re-revisión independiente.
   - **Falta instalar esos arreglos en el servicio 4749** (corre 7b68b02): hacerlo cuando Guillermo no esté revisando y con su sí. Compilar en un worktree nuevo desde main, `--live-trial`, y la CLI global.
   - **Siguiente:** features nuevas de Guillermo. Propuestas: BL-174 pistas de audio (diseño acordado con video-method, espera su aprobación) y BL-173 limpiar versiones en vivo.
   - **Un solo Frameback:** el servicio 4749 corre desde ../frameback-rc36 (7b68b02 de paso-bc, instalado el 2026-12-24 con `--live-trial`), y la CLI global es la misma compilación. Declara live, live.approve y live.options. Para volver atrás: ../frameback-rc35 (no abre versiones en vivo). 4760 y 4761 cerrados; rc24, rc34, v168, fasea y vivo borrados.
   - **v05 en vivo del episodio abierta en 4749.** Desde la v06 la abre la sesión del video (`frameback open <.round> --no-open --port 4749`) y puede traer casillas. Esperando de Guillermo: comentarios o aprobación.
   - **BL-170 hecho salvo** el caso MP4 (pedido `option`). «Next change» desaparece en una versión si se borra la carpeta de la anterior: valorar que use solo los sidecars.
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
- **Servicio:** Frameback en el puerto 4749 es un servicio del Mac (launchd dev.frameback.serve) desde ../frameback-rc36 (ver arriba; antes ../frameback-rc35, 2026-12-24: además de rc34, revisar en baja y aprobar en alta BL-164, opción B: el render se abre y el dueño lo aprueba tras abrirlo). Comprobado: 127.0.0.1 → 200, tailnet sin vincular → 401. Para volver atrás: ../frameback-rc34 (no entiende los pedidos de borrador). Tras reiniciar, las revisiones vuelven al abrirlas desde el proyecto o con `frameback open`.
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
