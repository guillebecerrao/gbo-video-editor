---
id: EP-008
titulo: "Publicar en redes desde Frameback, opcional y con proveedor intercambiable"
estado: aprobado (diseño aprobado por Guillermo, 2026-12-19)
via: apuesta
acepta: "Guillermo"
creado: 2026-12-19
origen: "pedido de Guillermo, 2026-12-19"
spec: null
items: "BL-131 a BL-135"
resultado: ""
---

> Épica: documento de intención y diseño. Los BL llevan `padre: EP-008` y se crean cuando el diseño esté aprobado.

## Problema / intención

Cuando una pieza ya está aprobada, Guillermo quiere publicarla desde Frameback en Instagram, TikTok y YouTube Shorts, y
más adelante en X y LinkedIn. Frameback y la skill gbo-video son productos públicos: la función es **opcional**, no trae
nada de su configuración y no depende de un proveedor. Él usa hoy Zernio y mañana puede cambiar. Se construye solo el
adaptador de Zernio; los demás quedan como trabajo futuro.

## Principios

1. **Apagado por defecto.** Sin un proveedor conectado, Frameback no muestra el botón ni hace conexiones de salida, como hoy.
2. **Publica una persona.** Solo el dueño, con una confirmación que muestra qué sale, dónde y cuándo. Un agente puede
   preparar los textos, pero no publicar. Un revisor recibe 403 y no ve cuentas ni publicaciones.
3. **Solo lo aprobado.** Se publica el archivo de `final/`, identificado por su huella. Nunca una versión en revisión.
4. **Nunca dos veces por error.** La clave de idempotencia se guarda antes de enviar. Si se corta la respuesta, el estado es
   «comprobando», y se consulta al proveedor antes de ofrecer un reintento.
5. **Nada del proveedor fuera de su adaptador.** La interfaz, el registro y el contrato usan palabras neutrales.

## Qué ve el dueño

1. En Publish, una pieza final tiene **«Publish to…»**.
2. Elige las cuentas, por ejemplo Instagram y TikTok. El proyecto recuerda el perfil (marca) y las cuentas de la última vez.
3. Revisa el texto de cada red (sale del archivo de textos, PROTOCOL §10.4), el cover aprobado y las opciones de esa red.
   Un problema se dice antes de enviar: texto largo, duración, cuenta desconectada o falta una opción obligatoria.
4. Elige **ahora** o **una fecha y hora**, y confirma sobre un resumen.
5. Sigue el estado por red: subiendo, programado, publicado (con enlace) o falló (motivo y «Retry» solo en esa red).
6. La pieza dice qué versión está publicada y dónde. Si reabre la final y aprueba otra, la anterior sigue publicada y se avisa.

## Diseño técnico

### Interfaz del proveedor (neutral)

| Operación | Para qué |
|---|---|
| `capabilities()` | Redes que cubre y qué admite en cada una: programar, cover por imagen o por fotograma, opciones, límites |
| `listAccounts()` | Perfiles y cuentas: red, nombre visible, estado (conectada, hay que reconectar) |
| `validate(publicación)` | Problemas por red antes de enviar. Si el proveedor no valida, solo se aplican las reglas locales |
| `publish(publicación, clave)` | Sube los archivos y crea la publicación, ahora o programada |
| `status(ref)` | Estado y enlace por red |
| `cancel(ref)` / `retry(ref, red)` | Opcionales, según `capabilities()` |

- Subir los archivos es un detalle del adaptador: Zernio y Postiz suben primero y después publican; Upload-Post recibe el
  archivo en la misma llamada.
- Las opciones de cada red son una lista descrita por Frameback (visibilidad, comentarios, dúo, contenido hecho con IA,
  contenido comercial). El adaptador las traduce.
- Los adaptadores van dentro de Frameback. No se carga código desde el proyecto ni desde una carpeta de plugins.
- Un adaptador falso, para tests y demos, obliga a que la interfaz sirva para más de un proveedor desde el primer día.

### Conexiones (decisión del 2026-12-19)

- Una **conexión** es un nombre, un proveedor y su clave. Puede haber varias, también del mismo proveedor: por ejemplo,
  una para la marca personal y otra para una empresa, cada una con su propia cuenta de Zernio.
- El proyecto recuerda su conexión y, dentro de ella, su perfil. Sin conexión elegida, Frameback pregunta: nunca adivina.
- La confirmación muestra siempre la conexión y el nombre de cada cuenta. Cambiar la conexión de un proyecto se confirma.
- Sirve igual con una cuenta de Zernio por marca o con una sola cuenta y un perfil por marca. Esa elección queda abierta.
- Frameback habla directo con la API del proveedor. No usa MCP, así que no depende de una sesión de agente abierta.

### Configuración y secretos

- `frameback publish connect <proveedor> --name <conexión>` en el Mac; también listar y quitar conexiones. La clave se lee sin mostrarla (nunca como argumento) y se guarda en
  la carpeta de datos de Frameback del usuario, con permisos solo para él. También se acepta por variable de entorno.
- La clave nunca llega al navegador, al proyecto, a los logs ni a los errores. No se puede cambiar desde el teléfono.
- El adaptador solo habla con los dominios fijos de su proveedor (los de un Postiz propio, los que declare el usuario).
- Con Zernio se recomienda una clave limitada a los perfiles que se usan y con vencimiento; su API lo permite.

### Registro

- Por publicación: pieza, archivo y huella, texto enviado, cover, red, cuenta (nombre visible y referencia), hora, clave de
  idempotencia, estado y enlace. Vive en `.frameback/` del proyecto, sin secretos.
- Guarda el proveedor usado. Al cambiar de proveedor, lo ya publicado se sigue viendo; lo programado se cancela en el anterior.
- El estado se consulta mientras haya algo en curso. No se usan webhooks: el Mac no es accesible desde internet.
- Programar lo hace el proveedor, así que el Mac puede estar apagado a la hora de salir.

## Lo que se comprobó de los proveedores (docs oficiales, 2026-12-19)

| | Zernio | Postiz | Upload-Post |
|---|---|---|---|
| Archivo | Sube a una URL temporal, hasta 5 GB | Sube primero; solo MP4 | En la misma llamada, hasta 4 GB |
| Ahora / programar | Sí / sí | Sí / sí | Sí / sí |
| Protección contra duplicados | Sí (24 h) | No documentada | Sí (24 h) |
| Estado y enlace por red | Sí | No documentado en lo leído | Sí |
| Cover en Reels y TikTok | Imagen o fotograma | Fotograma | Imagen o fotograma |
| Instalación propia | No encontrada | Sí | No documentada |

Zernio, en detalle:
- Se usa su API v2: la v1 tiene soporte solo hasta el 2027-03-07. Se leyeron más páginas de la v1 que de la v2, así que
  los nombres exactos de los campos se confirman en el spike.
- Valida antes de publicar (`POST /v2/posts/validations`), acepta `Idempotency-Key` y reintenta solo las redes que fallaron.
- El archivo subido queda en una **URL pública** de Zernio. Hay que decirlo en la confirmación y en SECURITY.
- **TikTok** exige elegir la privacidad y confirmar la vista previa y el consentimiento. Frameback los pide; no los da por hechos.
- **Instagram** exige cuenta Business o Creator, no tiene publicación privada de prueba y el cover no se cambia después.
- **YouTube** decide solo si es un Short: vertical o cuadrado y de hasta 3 minutos.
- Instagram y TikTok no aparecen entre las redes donde se puede borrar por API. El error se corrige en la app de la red.
- 2 cuentas conectadas gratis; desde la tercera cobra por cuenta. X cobra además por publicación.

## Riesgos

| Riesgo | Cómo se cubre |
|---|---|
| Publicar algo equivocado, sin vuelta atrás | Solo finales, resumen con video y cuentas a la vista, confirmación, aviso de que no se puede borrar |
| Publicar dos veces | Principio 4, más la protección del proveedor |
| Robo de la clave | Solo en el Mac, nunca en el navegador; clave limitada y con vencimiento |
| Publicar en la cuenta de otra marca | El proyecto fija su conexión y su perfil; cambiarlos se confirma |
| Teléfono perdido con sesión vinculada | Vínculos de 15 días y revocables; pregunta 1 |
| Frameback deja de ser «sin red» | Apagado por defecto; README y SECURITY lo explican |

## Corte propuesto

0. **Spike con la cuenta real de Guillermo:** clave limitada, campos de la v2, un YouTube privado y un borrador de TikTok.
   Instagram se prueba solo con una publicación real que él elija.
1. Interfaz, configuración, registro y adaptador falso.
2. Adaptador de Zernio para Instagram, TikTok y YouTube.
3. «Publish to…» en Publish, ahora y programado, en escritorio y teléfono.
4. Revisión de seguridad propia antes de usarlo y antes de publicarlo en npm.
5. X y LinkedIn (falta el bloque de texto `x` en el contrato con gbo-video).

**Futuro, sin construir:** adaptadores de Postiz y Upload-Post, métricas de lo publicado, cola de horarios, varias
publicaciones a la vez, editar lo publicado.

## Preguntas para Guillermo (respondidas el 2026-12-19)

1. ¿Publicar también desde el teléfono, o solo desde el Mac? Recomendación: también desde el teléfono, siempre con confirmación.
2. ¿Programar entra en la primera versión? Recomendación: sí; el proveedor ya lo hace y cambia poco el trabajo.
3. ¿Cómo tiene organizadas sus marcas en Zernio: un perfil por marca, o todas las cuentas juntas? Define cómo se evita
   publicar en la cuenta equivocada.
4. ¿Empezar por Instagram, TikTok y YouTube, y dejar X y LinkedIn para después? Recomendación: sí.

**Respuestas:** 1, sí, también desde el teléfono con confirmación. 2, sí, programar desde la primera versión. 3, hoy hay una
sola marca conectada, con Instagram, TikTok y YouTube; para otras marcas se inclina por cuentas separadas, sin decidirlo
aún (ver Conexiones). 4, sí: Instagram, TikTok y YouTube primero; X y LinkedIn después.

## Registro

- 2026-12-19 — creada a pedido de Guillermo. Pidió diseñar primero, opcional, sin nada suyo en el código y con un solo
  proveedor construido (Zernio). EP-007 dejaba fuera publicar en redes; esta épica lo retoma.
- 2026-12-19 — Guillermo aprobó todas las recomendaciones. Se agregan las conexiones con nombre.
- 2026-12-19 — Guillermo: al publicar basta con un OK en la interfaz, también desde el Mac; no se pide Touch ID ni otra
  confirmación especial («son solo redes sociales»). Se mantienen las buenas prácticas: publicar no existe por MCP ni por
  CLI, la clave vive en un archivo 0600 y nunca llega al navegador. Límite aceptado y escrito en SECURITY: un programa que
  corra en el Mac con su usuario podría publicar o leer la clave. Aceptó también las otras tres recomendaciones.
- 2026-12-19 — Guillermo confirmó seguir con la API de Zernio y no instalar su MCP: publica él, desde Frameback, con su OK. El MCP
  publica desde una conversación, su documentación no describe una confirmación y Frameback no registraría lo enviado.
