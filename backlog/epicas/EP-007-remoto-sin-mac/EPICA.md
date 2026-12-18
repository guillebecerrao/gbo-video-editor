---
id: EP-007
titulo: "Remoto sin tocar el Mac: Frameback como servicio y despachador de sesiones de agente"
estado: aclarando (falta el spike del cómo; Guillermo no está disponible para acompañarlo hoy)
via: apuesta
acepta: "Guillermo"
creado: 2026-12-17
origen: "pedido de Guillermo, 2026-12-17, tras la primera prueba real desde el iPhone (Builderia/General/2026-12-17_demo_greetings)"
spec: null
items: "BL-099 servicio (primer ítem); el resto se corta cuando la épica esté clara"
resultado: ""
---

> Épica: documento de intención y alcance. Los BL atómicos llevan `padre: EP-007` y se generan cuando la épica está clara.
> Continúa EP-005: allí el pedido al agente quedó en la opción A (archivo, sin ejecutar nada); la opción B (despachador)
> se dejó fuera porque pedía su propia revisión de seguridad. Esta épica es esa revisión y ese despachador.

## Problema / intención

Guillermo (2026-12-17): desde el teléfono ya crea el proyecto, sube el video, deja contexto y el pedido, y revisa. Pero
la sesión de Claude Code con gbo-video la tiene que abrir alguien en el Mac. Y Frameback corre colgado de una sesión de
Claude: si se cierra, el teléfono pierde el acceso. Quiere trabajar 100% remoto, **de forma segura**, y que sea una
funcionalidad **opcional** del Frameback público, que cualquier usuario pueda activar (no una configuración de este Mac).

## Partes

1. **Frameback como servicio (BL-099).** `frameback service install|uninstall|status`: registra `serve --root … --share …`
   como servicio del usuario (launchd en macOS, systemd --user en Linux), que arranca al iniciar sesión y se reinicia si
   cae. Opcional, se activa a mano y se quita del todo con `uninstall`. Producto público, en la próxima versión.
2. **Despachador.** Un proceso aparte de Frameback, opcional y apagado por defecto (`frameback dispatch`, instalable también
   como servicio). Vigila los pedidos nuevos y abre una sesión del agente en la carpeta del proyecto.
3. **Dependencia externa:** que gbo-video tome los pedidos y escriba `.status.json` (en gbo-video-method es su BL-005,
   `pospuesto`; aquí lo sigue BL-072). Sin eso, el despachador abre la sesión pero hay que decirle qué leer.

## Diseño de seguridad (propuesta, a revisar con ataques antes de cualquier push)

El riesgo concreto: **quien controle uno de tus dispositivos emparejados podría hacer que un agente trabaje en tu Mac.**
Hoy ese riesgo ya existe con Remote Control. El objetivo es que el despachador no lo agrande y que lo acote:

1. **Frameback sigue sin ejecutar nada.** El servidor que da a la red solo escribe archivos. El que lanza procesos es el
   despachador, un proceso local que no escucha en la red. Si alguien ataca el servidor, no llega al lanzador.
2. **Solo pedidos firmados.** Frameback firma cada pedido (HMAC con una clave local, `0600`, que nunca sale por la red) y
   registra qué dispositivo lo hizo. El despachador ignora los archivos sin firma válida: no basta con soltar un `.md` en la
   carpeta (por una sincronización, un zip, otro programa).
3. **Solo dueño y dispositivos emparejados**, nunca un link de revisor. Pedidos de un dispositivo revocado o vencido se descartan.
4. **El texto del pedido nunca se vuelve comando.** El comando del agente es una plantilla fija configurada en el Mac (por
   ejemplo `claude` con su prompt fijo «lee contexto/pedidos/»). El pedido llega como ruta de archivo, sin pasar por la
   shell; el texto se trata como dato no confiable (PROTOCOL §11).
5. **Agente encerrado en el proyecto.** La sesión arranca con la carpeta del proyecto como directorio de trabajo y un modo
   de permisos acotado (escribe solo dentro del proyecto; nada de push, publicar, borrar fuera ni tocar secretos).
6. **Límites y freno.** Máximo de sesiones a la vez (p. ej. 2), máximo de pedidos por hora, un interruptor `dispatch pause`
   y una bitácora local de cada lanzamiento (quién, qué pedido, cuándo, PID).
7. **Confirmación opcional en el teléfono** antes de lanzar (un toque «Lanzar sesión»), activada por defecto la primera vez.
8. **Pruebas de ataque** antes del push (regla 2026-11-12): pedido sin firma, firma de otra clave, dispositivo revocado,
   inyección en el texto (`$(…)`, `; rm`, instrucciones al agente), rutas con traversal o symlink, ráfaga de pedidos.

## Preguntas abiertas (para Guillermo)

1. ¿Cómo quieres ver y seguir una sesión lanzada por el despachador? (a) Que aparezca en Remote Control, en la app de
   Claude, para conversar con ella. (b) Que solo trabaje y responda por Frameback. Recomendación: (a), si Claude Code
   permite lanzar una sesión con Remote Control desde la línea de comandos; se verifica en el primer ítem del despachador.
2. ¿Confirmación en el teléfono antes de cada lanzamiento, o solo la primera vez por proyecto? Recomendación: por proyecto.
3. ¿Sesiones a la vez? Recomendación: 2 (tu caso de tres videos en paralelo pediría 3).
4. ¿Solo Claude Code y gbo-video, o un comando de agente configurable para otros usuarios? Recomendación: configurable, con
   Claude Code como ejemplo documentado.

## Respuestas de Guillermo (2026-12-17)

- P1: **(a)** la sesión lanzada se sigue por Remote Control en la app de Claude.
- P2: **confirmar siempre** desde el teléfono, en la interfaz de Frameback (botón «Lanzar sesión» en el pedido), cada vez que el despachador vaya a abrir una sesión (solo cuando no hay una viva para ese proyecto). Antes estaba pendiente de reformular. Aclaración de Guillermo: una vez abierta la sesión, lo que sigue son comentarios, que ya van por su camino (`frameback watch`). El despachador solo actúa cuando **no hay** sesión viva para ese proyecto.
- P3: **3** sesiones a la vez.
- P4: **solo Claude Code + gbo-video** por ahora (no configurable).
- Pidió definir la **frecuencia** con que el despachador revisa pedidos y **cómo se implementa**.

## Cómo se lanza la sesión (docs de Claude Code, consultadas 2026-12-17)

- Remote Control tiene **modo servidor**: `claude remote-control` (alias `claude rc`), corrido en una carpeta, deja que la app de Claude abra sesiones en esa carpeta (`--spawn same-dir|worktree|session`, `--capacity N`, `--name`). Acepta `--permission-mode` y `--settings <archivo>`. Solo conexiones salientes, autenticado con la cuenta claude.ai.
- Arranque desatendido **no documentado**: hay una confirmación única «Enable Remote Control?» y la de confianza en la carpeta («Trust <dir>?»); sin terminal falla con «Workspace not trusted». Las docs sugieren tmux/screen.
- **Prompt inicial** con Remote Control: no documentado (`claude "prompt"` sí existe para sesiones interactivas; combinarlo con `--remote-control` no está documentado).
- Permisos: `--permission-mode dontAsk` + archivo de settings con permisos explícitos (Edit/Write dentro del proyecto) → todo lo demás (push, escribir fuera) se niega sin preguntar. Hay que comprobarlo con una prueba.
- **Primer ítem del despachador = un spike** en este Mac que responda: cómo lanzar desatendido (tmux), cómo pasar el pedido inicial, cómo resolver la confianza de cada carpeta nueva sin un toque en el Mac, y que `dontAsk` bloquee de verdad push y escrituras fuera.
- **Atajo sin código, a probar ya:** `claude rc` en la raíz `video-creation` como servicio; desde la app se abre una sesión y se le dice en qué proyecto trabajar. Le falta el encierro por proyecto.

## Fuera de alcance

Que el servidor de Frameback ejecute procesos (opción C, nunca). Acceso fuera de Tailscale o de una red privada. Publicar
en redes desde Frameback.

## Registro

- 2026-12-17 — creada a pedido de Guillermo. Aprobó el servicio como funcionalidad pública opcional, y el despachador en
  construcción directa si queda seguro y no falta refinar. Se abre BL-099 (servicio).
