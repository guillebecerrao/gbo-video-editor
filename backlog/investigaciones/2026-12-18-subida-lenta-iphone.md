# Investigación: subida lenta desde iPhone (BL-111)

Fecha: 2026-12-18 · Tipo: investigación de causa de fondo (sin cambios de código) · Ítem: BL-111

## Resumen en lenguaje simple

Frameback no es el que frena la subida. Probamos el servidor real en el mismo computador: recibe 1 MiB en
alrededor de 1 ms y contesta enseguida, sin importar si los trozos llegan rápido o a la velocidad del
teléfono. Además, un portátil en el mismo wifi sube 40 a 70 veces más rápido contra el mismo servidor. El
freno está en el camino entre el iPhone y el Mac: la conexión TCP que el iPhone envía por el túnel de
Tailscale para iOS, sobre un wifi que, por ahorro de energía, responde con retrasos de 9 a 142 ms. Hay dos
explicaciones posibles y todavía no podemos elegir entre ellas. En la primera, ese camino es lento siempre.
En la segunda, una conexión ya abierta se queda "frenada" (su control de congestión colapsa; un sospechoso
concreto es ECN en iOS 26) y una conexión nueva arranca rápida. Una captura de red de cinco minutos en el
Mac basta para decidir. El arreglo de fondo no es "reintentar trozos lentos": es que el teléfono no pase por
el túnel cuando está en la misma red, o apagar la causa en la red si es ECN.

## Qué sabemos (datos de uso real, anonimizados)

| Dato | Valor |
|------|-------|
| iPhone (Chrome, motor WebKit) → Mac por Tailscale, conexión directa por la LAN (sin relay) | 11,9 MiB en 85,1 s = 143 KiB/s; 12 pedidos, 0 interrumpidos |
| Prueba anterior (trozos de 4 MiB) | 10,9 MiB en 133 s = 84 KiB/s; 3 pedidos, 0 interrumpidos |
| Medición en vivo anterior | unos 220 KiB/s |
| Portátil en el mismo wifi, Chrome | 6 a 11 MiB/s (500 MB en 57 s) |
| Ping del Mac al iPhone | 9 a 142 ms, muy irregular |
| Respuesta del servidor tras el último byte (medido en rc20) | 3 a 13 ms |
| Lo que vio el dueño | la barra salta al volver a Chrome desde otra app y al pausar y reanudar |
| Prueba anterior en iOS | ráfagas de unos 4 MB en `xhr.upload` y luego esperas largas |

Dos números del Mac que sirve (sysctl, solo lectura): `net.inet.tcp.autosndbufmax = 4194304` y
`autorcvbufmax = 4194304`. Ese es el buffer de 4 MiB que se ve en las ráfagas: el navegador llena el buffer
del socket enseguida y después espera a la red. Las ráfagas no indican que la red vaya rápida. El Mac tiene
`net.inet.tcp.ecn = 1` y `ecn_setup_percentage = 100`, y la interfaz de Tailscale usa MTU 1280.

## Experimentos locales (servidor real, raíz temporal, 127.0.0.1)

Usamos `createApp` del código actual con una raíz temporal y un cliente Node (HTTP y socket crudo), y medimos
del lado del servidor y del cliente. Node v26, `keepAliveTimeout` 5 s, `headersTimeout` 60 s,
`requestTimeout` 300 s, `highWaterMark` por defecto de 64 KiB. Se borró todo al terminar.

| Caso | Resultado |
|------|-----------|
| A. 64 MiB, trozos de 1 MiB, una conexión keep-alive reutilizada | 0,12 s (550 MiB/s); PUT p50 1,2 ms |
| B. 64 MiB, trozos de 1 MiB, una conexión nueva por trozo | 0,09 s (690 MiB/s); PUT p50 1,2 ms |
| C. 64 MiB, trozos de 8 MiB, conexión reutilizada | 0,09 s (740 MiB/s) |
| D. Un PUT de 8 MiB sin freno (socket crudo) | la escritura del cliente nunca quedó bloqueada más de 0,9 ms; respuesta a los 16 ms |
| E. 1 MiB enviado a 150 KiB/s (el ritmo del iPhone) | el servidor nunca frenó al cliente (0 ms bloqueado); respuesta 25 ms después del último byte |
| F. 2 MiB a 1 MiB/s | respuesta a 1,6 ms |
| G. 6 s sin actividad entre trozos | Node cierra la conexión (keep-alive de 5 s), el cliente abre otra y el PUT siguiente tarda 20 ms |

Conclusión: el servidor lee el cuerpo bastante más rápido que cualquier red real. El `await fh.write` por
pedazo, los chequeos previos (`assertPlainDir`, `statfs`) y el `fsync` (este solo al final) no cierran la
ventana TCP. Reutilizar la conexión no cuesta nada del lado del servidor. Límite de estas pruebas: el
loopback no reproduce pérdida, ECN ni el túnel. macOS no tiene `tc`, y no usamos `dnctl`/`pfctl` porque
exigen sudo y tocan la red de la máquina.

## Hipótesis ordenadas

### H1. El camino del iPhone por Tailscale es lento siempre: pérdida × RTT alto (confianza ~35 %)
- Mecanismo: el iPhone envía. Su TCP pasa por la interfaz del túnel hacia la Network Extension de Tailscale
  (wireguard-go en espacio de usuario) y sale por un wifi que entra en ahorro de energía. En iOS, Tailscale
  achica las colas de wireguard-go a **64 paquetes** por el límite de memoria de la extensión
  ([`wgengine/wgcfg/mem_ios.go`](https://github.com/tailscale/tailscale/blob/main/wgengine/wgcfg/mem_ios.go)).
  En escritorio las colas escalan con los núcleos, hasta 1024
  ([`mem_notios.go`](https://github.com/tailscale/tailscale/blob/main/wgengine/wgcfg/mem_notios.go)). En
  iOS, wireguard-go trabaja paquete por paquete (`MaxSegmentSize = 1700`, sin offload) y no con segmentos de
  64 KB ([`queueconstants_ios.go`](https://github.com/WireGuard/wireguard-go/blob/master/device/queueconstants_ios.go)).
  Un buffer de envío de 4 MiB que descarga ráfagas sobre una cola de 64 paquetes produce pérdidas. Y con
  RTT de ~100 ms, un 1 % de pérdida ya basta para unos 140 KiB/s (Mathis: MSS/RTT × 1,22/√p, con MSS ≈ 1240).
- El ping irregular de 9 a 142 ms coincide con el ahorro de energía del wifi del iPhone: la radio duerme y
  el AP retiene los paquetes hasta el siguiente beacon
  ([reporte en foro](https://forums.macrumors.com/threads/iphone-wifi-high-latency-in-ping-times.477141/),
  [Meraki](https://community.meraki.com/t5/Wireless/Wireless-Latency-in-Apple-iPads/m-p/260833); son fuentes
  anecdóticas, Apple no documenta los tiempos). Retrasar los ACK hacia el iPhone baja directamente la
  velocidad.
- Por qué el portátil no lo sufre: una Network Extension de macOS sin colas de 64 paquetes, más CPU y memoria,
  y una radio con otro ahorro de energía. Si el portátil entra por la IP de la LAN y no por Tailscale, aún
  más claro.
- En contra: no explica por sí sola que "un pedido nuevo vaya rápido". Pero ver H4: ese salto puede ser un
  efecto de la barra.

### H2. Una conexión TCP del iPhone colapsa y queda frenada; una nueva arranca bien (confianza ~35 %)
- Variante ECN (iOS/macOS 26): macOS 26 negocia ECN en un subconjunto de conexiones y reintenta cada
  `ecn_timeout` (5 min). En esas conexiones, las marcas de congestión hacen que CUBIC recorte la ventana
  una y otra vez: 3 MiB en ~3,2 s contra ~0,2 s sin ECN, y solo la conexión con ECN va lenta
  ([análisis de OSSO](https://www.osso.nl/blog/2026/macos-tahoe-ecn-slow-downloads/)). Hay un reporte de
  subidas a 0,6 Mbit/s (~75 KiB/s, el mismo orden que aquí) en macOS e iOS 26, que se arregla apagando
  `net.inet.tcp.ecn_initiate_out`. En iOS no se puede apagar
  ([Apple Discussions, anecdótico](https://discussions.apple.com/thread/256220357)). Sobre Tailscale, el
  TCP interno va de punta a punta, así que el ECN que negocian el iPhone y el Mac sigue en juego.
- Variante pérdida: una racha de pérdidas (cola de 64 paquetes, el wifi dormido) deja la conexión en evitación
  de congestión con un `ssthresh` bajo, y con RTT de 100 ms la ventana crece ~1 MSS por RTT. Una conexión nueva
  parte en slow start y sube rápido, hasta la próxima racha.
- A favor: encaja con "pausar y reanudar acelera". En el cliente, `xhr.abort()` cierra el socket y el
  siguiente PUT abre otro (`frameback/web/src/lib/uploads.ts`, `pause` → `abort`). Con trozos seguidos el
  navegador reutiliza siempre la misma conexión keep-alive: el hueco entre trozos es de milisegundos,
  menos que los 5 s del keep-alive.
- En contra: la evidencia del "salto" no es concluyente (H4). Y las dos corridas del log, con 3 y 12
  pedidos sobre una conexión reutilizada, no se pueden separar por conexión: el log no guarda ese dato.

### H3. WebKit en iOS frena el envío del XHR (confianza ~10 %)
- Chrome en iOS usa WebKit, así que Safari y Chrome comparten el motor de red. Hay errores conocidos de
  WebKit con los eventos de progreso de subida en conexiones lentas: saltos y `total` erróneo en iOS 18
  ([WebKit 277286](https://bugs.webkit.org/show_bug.cgi?id=277286)). No encontramos ninguno que limite la
  velocidad real de envío. El envío lo hace el proceso de red de WebKit, no los timers de JS. El
  throttling de timers en segundo plano solo retrasa el siguiente `xhr.send` y los eventos, no los bytes.
- Lo que sí explica: al volver a Chrome se entregan de golpe los eventos `load` retenidos, y la barra salta.

### H4. El "salto" de la barra es en parte un efecto de cómo se dibuja (no es causa, confianza alta ~70 %)
- Desde r3, la barra solo avanza con el offset que confirma el servidor al terminar cada PUT, es decir, a
  saltos de 1 MiB. Con 143 KiB/s eso es un salto cada ~7 s.
- Al pausar se aborta el PUT. El servidor guarda los bytes parciales y el `GET` de la reanudación devuelve
  el offset real, así que la barra salta hasta ~1 MiB de una vez aunque la red no se haya acelerado.
- En segundo plano JS queda congelado, pero la red puede seguir. Al volver se procesan las respuestas
  pendientes y la barra salta.
- Consecuencia: "un pedido nuevo va rápido" todavía es una hipótesis (H2), no un hecho. Para comprobarlo
  hace falta medir por conexión (E1 o E5).

### H5. El servidor lee lento (backpressure, fsync, highWaterMark) (confianza < 5 %, rechazada)
- Los casos A a G de arriba lo descartan, y el portátil sube rápido al mismo servidor. No hay `req.pause`,
  el `fsync` ocurre una sola vez al final, y los `keepAliveTimeout`/`headersTimeout`/`requestTimeout` de
  Node no influyen en el ritmo.

### H6. HTTP/1.1 frente a h2, `Expect: 100-continue`, tamaño de trozo frente a buffer (confianza < 5 %)
- Por `http://`, los navegadores no usan h2 (no existe h2c en navegadores). WebKit no envía `Expect: 100-continue`
  en un XHR (la captura E1 lo confirmaría). El trozo de 1 MiB cabe en el buffer de 4 MiB. Cada trozo cuesta
  1 RTT de ida y vuelta, unos 100 ms cada ~7 s: menos del 2 %. Con trozos de 4 MiB la corrida fue incluso más
  lenta (84 KiB/s), así que el tamaño del trozo no es la palanca.

## Experimentos mínimos para el dueño (ordenados por valor/esfuerzo)

| # | Qué hacer | Esfuerzo | Qué decide |
|---|-----------|----------|------------|
| E1 | **Captura de red en el Mac durante una subida desde el iPhone.** `sudo tcpdump -i <interfaz de Tailscale> -s 128 -w subida.pcap 'tcp port <puerto>'`, subir ~20 MB y cortar. Mirar luego: cuántas conexiones hubo; si el SYN trae ECE+CWR y el SYN-ACK trae ECE (ECN negociado); paquetes con CE (`tcpdump -r subida.pcap 'ip[1] & 3 = 3'`); retransmisiones y RTT (Wireshark → Statistics → TCP Stream Graphs). Hacer una pausa y reanudar a mitad. | 10 min, sin código | H1 (todas las conexiones igual de lentas, pérdidas parejas) contra H2 (la conexión vieja lenta y la nueva rápida; ECN negociado o marcas CE en la lenta). También confirma H6. |
| E2 | **Misma subida sin Tailscale**: con Tailscale apagado en el iPhone, contra un servidor de prueba en modo `--share` (LAN), con una raíz de prueba, abierto por la IP de la LAN. Mismo archivo. | 10 min, sin código | Si va a MiB/s, el cuello está en Tailscale para iOS (H1 o la variante pérdida de H2). Si sigue lento, el cuello es el wifi del iPhone o su TCP (ECN o ahorro de energía). |
| E3 | **ECN apagado del lado del Mac, solo durante la prueba**: `sudo sysctl -w net.inet.tcp.ecn=0`, repetir la subida por Tailscale y volver a `1`. Comprobar en E1 que el SYN-ACK ya no lleva ECE. | 5 min, sin código | Si acelera, la causa es ECN (H2-ECN). |
| E4 | **Prueba de ping bajo carga**: `ping -i 0.2` al iPhone, primero en reposo y luego durante la subida. | 2 min | Si en reposo es irregular y bajo carga se estabiliza, el ahorro de energía es el ruido de fondo, no la causa. Si bajo carga sube a cientos de ms, hay buffer inflado o colas en el túnel (H1). |
| E5 | **Log por pedido con una opción de depuración** (cambio de código XS, ver abajo): por cada PUT, un número de conexión, su orden dentro de ella, los bytes, la duración y la pausa más larga entre datos. | XS de código + 1 subida | Muestra sin captura si la velocidad cae a medida que se reutiliza la conexión y se recupera con una nueva (H2), o si queda pareja (H1). |
| E6 | Safari frente a Chrome en el iPhone | 5 min | De poco valor (mismo motor WebKit). Solo descarta algo propio de Chrome. |

Recomendación: E1 junto con E2 resuelven casi todo. E3 solo si E1 muestra ECN negociado.

## Arreglo de fondo propuesto (no es un parche de reintento)

Depende de lo que diga E1/E2, pero las ramas ya están definidas:

1. **Si el cuello es Tailscale para iOS (H1, o H2 por pérdida en el túnel)**: el teléfono no debe pasar por
   el túnel cuando está en la misma red. El servidor publica la dirección de la LAN junto a la de
   Tailscale, y la app (o el enlace del dueño) prueba primero la LAN y usa Tailscale solo fuera de casa. El
   modo `--share` de LAN ya existe. Falta ofrecer los dos enlaces a un dispositivo emparejado, que la cookie o
   el dispositivo valgan en ambos hosts, y elegir automáticamente (un `GET` liviano a la LAN con timeout
   corto). Trade-off: la LAN no cifra (Tailscale sí), así que se limitaría a redes privadas y al dueño
   emparejado, como el modo LAN actual. **Tamaño: M** (servidor y share S, cliente y selección S, pruebas y
   revisión de seguridad S).
2. **Si es ECN (H2-ECN)**: la causa está en el stack TCP del sistema, no en Frameback. Hay que dejar de
   negociar ECN en las conexiones entrantes al Mac que sirve (ajuste del sistema, documentado en el
   runbook del servicio y reversible) y reportar el caso a Apple (Feedback Assistant) con la captura.
   **Tamaño: XS** (documentación). Trade-off: se pierde ECN en todo el Mac, un costo bajo en una red
   doméstica.
3. **Si E2 también es lento (el wifi del iPhone)**: Frameback no puede arreglarlo. Hay que documentarlo y revisar
   la banda/AP del iPhone, el modo de bajo consumo y "Datos reducidos".

Aparte, y en cualquier rama: **instrumentación permanente (E5), tamaño XS**. Una línea por PUT con la
opción de depuración, sin nombres ni rutas, para que la próxima regresión se vea en el log sin capturas.
Es observabilidad, no un arreglo.

Descartado como arreglo: reintentar los trozos lentos o abrir una conexión nueva por trozo
(`Connection: close`). Si H2 se confirma, esto último puede servir como mitigación temporal, pero tapa el
síntoma y deja la causa (el túnel o ECN) sin tocar.

## Fuentes

- Tailscale, colas de wireguard-go en iOS: https://github.com/tailscale/tailscale/blob/main/wgengine/wgcfg/mem_ios.go
- Tailscale, colas en otras plataformas: https://github.com/tailscale/tailscale/blob/main/wgengine/wgcfg/mem_notios.go
- wireguard-go, constantes iOS: https://github.com/WireGuard/wireguard-go/blob/master/device/queueconstants_ios.go
- OSSO, macOS Tahoe, ECN y conexiones lentas: https://www.osso.nl/blog/2026/macos-tahoe-ecn-slow-downloads/
- Apple Discussions, subida lenta en macOS/iOS 26 por ECN (anecdótico): https://discussions.apple.com/thread/256220357
- Apple Developer Forums, macOS 26 y ECN en IPv4: https://developer.apple.com/forums/thread/815209
- WebKit Bug 277286, progreso de subida errático en conexiones lentas: https://bugs.webkit.org/show_bug.cgi?id=277286
- Ahorro de energía del wifi y ping al iPhone (foros, anecdótico): https://forums.macrumors.com/threads/iphone-wifi-high-latency-in-ping-times.477141/ · https://community.meraki.com/t5/Wireless/Wireless-Latency-in-Apple-iPads/m-p/260833
- Node.js, opciones de `http.Server` (timeouts): https://nodejs.org/api/http.html#serverkeepalivetimeout
