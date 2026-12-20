---
id: BL-111
titulo: "Subir fotos, videos y documentos a un proyecto es lentísimo (KB/s con buen wifi)"
tipo: fix
via: evidencia
acepta: "Guillermo"
padre: EP-007
estado: en-validacion
creado: 2026-12-18
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: M             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "pendiente", worktree: "../gbo-video-editor-bl111e", rama: "fix/bl111-stall"}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-12-18: dos pruebas en proyectos distintos; un video de 10 s y 23 MB tarda minutos", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "Guillermo sube un video de ~25 MB desde el iPhone en segundos, no minutos", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-18T00:31}
  - {estado: en-curso, fecha: 2026-12-18T00:31}
  - {estado: en-revision, fecha: 2026-12-18T01:21}
  - {estado: en-validacion, fecha: 2026-12-18T01:21, por: "orquestador: verificado aparte con revisión de seguridad, integrado en main 9873609; servicio en rc20. Falta una subida real desde el iPhone para confirmar la causa (línea «upload received» del log)"}
  - {estado: en-revision, fecha: 2026-12-18T01:46}
  - {estado: en-validacion, fecha: 2026-12-18T01:47, por: "orquestador: retrabajo 3 (barra según lo confirmado, watchdog escalado) verificado aparte, integrado en main d868f19; servicio en rc21. La lentitud de 84 KiB/s está en la red iPhone→Mac: falta comparar con el MacBook"}
  - {estado: en-curso, fecha: 2026-12-18T13:07}
  - {estado: aprobado, fecha: 2026-12-18T13:08, por: "Guillermo"}
  - {estado: en-validacion, fecha: 2026-12-20T14:23, forzado: "Guillermo cree que ya está resuelto; falta confirmarlo desde el iPhone"}
---

## Problema / intención
Guillermo (2026-12-18): con buen wifi, al subir desde el teléfono a un proyecto nuevo (dos pruebas en proyectos distintos), un video de 10 s y 23 MB tarda minutos y avanza a KB/s. Pide investigar y refinar una forma de que la carga sea más rápida.

Primer diagnóstico (orquestador, 2026-12-18): la conexión del iPhone al Mac por Tailscale es **directa** por la red local (192.168.0.10, 24 ms), no por un relay DERP. Así que la red no explica los KB/s, y lo más probable es la implementación de la subida. Hipótesis a medir: trozos (chunks) muy chicos con una ida y vuelta por trozo; un fsync o una escritura sincrónica por trozo; lectura del archivo en el navegador (base64 o FileReader en vez de un stream o Blob.slice); validación o hash por trozo; límites de Safari en iOS; ~~el servicio launchd con prioridad baja~~ descartado: el plist tiene ProcessType Interactive.

## Resultado esperado
Un informe con la medición (dónde se va el tiempo: cliente, red, servidor o disco) y la corrección, más una medición antes y después con un archivo de 25 MB desde el iPhone y desde otro computador.

## Criterios de aceptación

- [ ] Medición reproducible del caso: 25 MB por Tailscale directo con el servicio launchd y con `frameback serve` en primer plano, para descartar la prioridad del servicio.
- [ ] Causa identificada con evidencia (perfil del servidor o tiempos por trozo).
- [ ] Corrección: 25 MB suben en menos de 15 s por wifi local o Tailscale directo, sin perder la reanudación ni la seguridad de la subida (solo el owner, solo raw/, límites de tamaño).
- [ ] Barra de progreso con la velocidad real en la UI.

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-18 — creado (Guillermo 2026-12-18: dos pruebas en proyectos distintos; un video de 10 s y 23 MB tarda minutos).
- 2026-12-18 — worker (rama fix/bl-111-subida-rapida): medido en loopback, el código no es el cuello en el camino feliz (25 MB en 0,1-0,5 s; 2,3 s con 24 ms y 100 Mbit emulados). Causa encontrada: una conexión que queda muda a mitad de trozo bloquea la sesión 317,7 s (409 upload_busy hasta el timeout de 5 min de Node) y el navegador nunca corta el PUT (más de 6 min colgado). Corrección: un PUT/DELETE nuevo reemplaza al colgado, el servidor corta un cuerpo mudo a los 15 s, el cliente corta sin progreso a los 20 s (o sin respuesta 30 s tras el último byte) y el backoff vuelve a 1 s si hubo avance; con un enlace congelado termina en 21-31 s. Log de una línea por subida (MiB, s, MiB/s, interrumpidos) para medir en el iPhone real.
- 2026-12-18 — retrabajo 1: uso real con rc20: 10.9 MiB en 133 s (84 KiB/s), 3 requests, 0 cortes. El servidor está limpio: responde en 3–13 ms tras el último byte. La barra miente porque iOS cuenta el buffer TCP de 4 MiB como enviado. Riesgo: el watchdog de 30 s corta chunks sanos por debajo de ~140 KiB/s. Arreglo: barra según el offset confirmado por el servidor, chunks de 1 MiB y RESPONSE_MS escalado con la tasa. La causa de los 84 KiB/s está en la red: Tailscale directo por LAN, el Mac en wifi 6 a -41 dBm. Falta comparar con el MacBook o con iperf3
- 2026-12-18 — informe de una sesión de edición: una subida de IMG_2404.mov quedó a medias y su .part desapareció. Revisar si se canceló, expiró o la limpió el servidor, y que la UI lo diga.
- 2026-12-18 — retrabajo 3 (rama fix/bl-111-barra-honesta): la barra y la velocidad salen solo del offset confirmado por el servidor (xhr.upload queda como pista tenue "enviando"); chunks de 1 MiB; respuesta con plazo max(30 s, 3 × chunk / tasa confirmada), 90 s antes de conocer la tasa; aviso de conexión lenta (< 300 KiB/s por 10 s). WebKit iPhone por proxy de 86 KB/s y 24 ms: 4 MiB en 50 s, 4 PUT, 0 interrumpidos, la barra nunca adelantó a lo confirmado, el aviso mostró ≈82 KiB/s.
- 2026-12-18 — Guillermo: desde el MacBook (0.2.0) la subida es muy rápida, unos 500 MB en menos de un minuto, con otros archivos subiendo a la vez. Descarta a Frameback y a la red de casa como límite. Queda el camino del iPhone (Tailscale en iOS). Próximo paso: repetir desde el teléfono con 0.2.0, tras recargar.
- 2026-12-18 — Medición en vivo, con el iPhone y el MacBook en el mismo wifi y ambos en Chrome. El MacBook sube a 6–11 MiB/s (500 MB en 57 s). El iPhone sube a unos 220 KiB/s, con conexión Tailscale directa por la LAN y un ping al iPhone de 9 a 142 ms, muy irregular. Frameback queda descartado: el límite está en el iPhone (su wifi, ahorro de energía o Tailscale en iOS). Próximo paso de Guillermo: test de velocidad de subida en el iPhone y revisar el Modo de bajo consumo y los Datos reducidos.
- 2026-12-18 — retrabajo 2: Retrabajo 4. Hallazgo de Guillermo: la subida desde el iPhone avanza de golpe al volver a Chrome desde otra app y al pausar y reanudar. El log muestra 11.9 MiB en 85 s (143 KiB/s), 12 pedidos y 0 interrumpidos: cada trozo se arrastra sin cortarse, y uno nuevo va rápido. Hipótesis: el pedido del trozo queda lento o atascado (conexión reutilizada que se degrada, o WebKit en iOS) y nada lo reinicia. Corregir: detectar un trozo atascado o lento y reintentarlo enseguida; reanudar al volver a la pantalla.
- 2026-12-18 — Guillermo pausa el retrabajo 4 (no es el foco ahora) y descarta el enfoque de reintentar trozos lentos por ser un parche. Cuando se retome, primero hay que entender la causa de fondo: por qué un pedido de un trozo se arrastra en el iPhone y uno nuevo va rápido. Solo después se diseña el arreglo.
- 2026-12-18 — Investigación de la causa de fondo en backlog/investigaciones/2026-12-18-subida-lenta-iphone.md. Frameback no es el cuello de botella; el límite está en la conexión del iPhone (Tailscale en iOS o ECN). Al retomar, empezar por los experimentos E1 (captura en el Mac) y E2 (sin Tailscale, por la LAN).
- 2026-12-20 — Guillermo cree que ya está resuelto. Las últimas subidas grandes del registro van a 5 o 6 MiB/s, pero el registro no dice desde qué dispositivo. Sale de la lista de construcción; se reabre si vuelve a pasar desde el iPhone.
