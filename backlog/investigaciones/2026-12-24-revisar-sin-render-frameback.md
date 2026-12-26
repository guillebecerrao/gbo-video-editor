# Revisar sin render completo por ronda — la parte de Frameback (BL-166)

Fecha: 2026-12-24. Solo investigación: no se construyó nada en Frameback. Complementa la propuesta general de la otra
sesión (práctica de los NLE, Frame.io, Descript, Remotion Player, lado de la skill), que este documento no repite.

> **Actualización del mismo día:** el dueño cambió el enfoque: el cómputo va en el Mac y el teléfono solo reproduce.
> La sección «Actualización: el Mac compone, el teléfono solo reproduce», al final, reemplaza a F2 y F3 de este
> documento. Lo demás (ancla, BL-164, rechazo del reproductor del productor, F1) sigue valiendo.

## Resumen en cinco líneas

1. **La fase 1 de la skill (trozos anclados a capítulos) no le cuesta nada a Frameback** y ya funciona con lo que hay:
   cada ronda sigue siendo un MP4 borrador, y los comentarios se trasladan por tiempo de fuente como hoy.
2. **Lo más barato y valioso de Frameback encima de eso:** mostrar «qué cambió desde la ronda anterior», para revisar
   5 minutos en vez de 48. Cuesta ~1–1,5 días-agente y riesgo bajo.
3. **Reproducir la ronda en vivo sí encaja**, pero con un **reproductor propio de Frameback**, genérico (cambia entre
   proxies según el corte, más los tramos con gráficos ya renderizados). No con código del productor dentro de Frameback.
4. **El contrato de la otra sesión (un reproductor que entrega el productor) no es seguro tal como está:** ese código
   correría con todos los permisos del dueño (aprobar finales, publicar en redes). Solo sería aceptable aislado, apagado
   por defecto y como extensión opcional, no como el núcleo.
5. **«Tiempo de la versión + id de sección» no basta como ancla.** El ancla correcta es la que Frameback ya usa: tiempo
   de la ronda (lo que se vio) + punto de fuente, y además un id estable para gráficos; la sección queda como respaldo.

## Lo que medí (prueba sintética, carpeta temporal, sin proyectos reales)

Tres proxies sintéticos de 5 min (640×360, H.264, 30 fps, un keyframe por segundo, ~800 kbit/s) y un proxy 720p
(1280×720, ~2 Mbit/s), servidos por un servidor local de prueba con pedidos por rango. Página con tres `<video>` a la
vez; Playwright 1.66 con WebKit y Chromium sin ventana. No se tocó el servicio real, sus builds ni la carpeta de
Frameback del usuario.

| Caso | Cuadros por segundo mostrados | Cuadros perdidos | Salto con pausa (las 3 listas), mediana / peor | Salto y reproducir, mediana / peor |
|---|---|---|---|---|
| WebKit escritorio, 3 × 360p | ~28 en las 3 | 0 | 17 / 80 ms | 112 / 159 ms |
| WebKit perfil iPhone, 3 × 360p | ~28 en las 3 | 0 | 17 / 96 ms | 99 / 132 ms |
| WebKit escritorio, 1 × 360p | ~28 | 0 | 17 / 48 ms | 79 / 137 ms |
| WebKit escritorio, 3 × 720p | ~29 en las 3 | 0 | 34 / 251 ms | 35 / 149 ms |
| WebKit perfil iPhone, 3 × 720p | ~29 en las 3 | 0 | 49 / 118 ms | 42 / 156 ms |
| Chromium escritorio, 3 × 360p | ~27 en las 3 | 0 | 32 / 97 ms | 36 / 73 ms |

(«~28» y no 30 es el margen de la medición, que cuenta desde antes de que arranque la reproducción.)

Sincronía: al dar «play» a los tres a la vez arrancan desfasados **~310 ms**. Después de realinearlos una vez contra un
reloj maestro, el desfase queda en **~12 ms** (menos de medio cuadro) y **no crece en 30 s** de reproducción.

Cómo leerlo:

- **En escritorio, decodificar 3 proxies a 30 fps y saltar entre puntos va holgado.** Saltar cuesta décimas de
  segundo, no segundos, con un keyframe por segundo.
- **El perfil «iPhone» de Playwright no es un iPhone.** Es el WebKit del Mac con pantalla y agente de teléfono: no mide
  el decodificador del teléfono, la batería, el calor ni las reglas de iOS (por ejemplo, varios videos con sonido a la
  vez o arrancar sin un toque). **El riesgo del teléfono sigue abierto** y se cierra solo con una prueba en el
  teléfono real (fase F2 más abajo).
- **La sincronía no sale sola:** un reproductor de varias pistas necesita un reloj maestro (el audio) y corregir cada
  video cuando se aleja más de un cuadro. Es trabajo conocido, no un bloqueo.

## (a) ¿Reproducir la línea de tiempo en vivo encaja en Frameback?

Hoy Frameback revisa **un archivo**: un `<video>` con sus capas encima (regiones, carriles, cuadro capturado para el
agente). Los tiempos son siempre «segundos del video revisado» (decisión D4) y el resto (carriles por persona, traslado
de comentarios) se apoya en la línea de tiempo congelada de cada versión. Ya sabe además, por el campo `multicam`
(PROTOCOL §6.1), **qué archivo de qué persona se ve en cada segundo del entregable** y sirve esos archivos por rango.
Es decir: la mitad de un reproductor por corte ya existe como dato.

### Opción 1 — Remotion Player dentro de Frameback, con los props de la composición

- **Qué agrega Frameback:** las librerías de Remotion y del Player en la web, el bundle de la composición de la skill y
  sus fuentes, una ruta para los props de la ronda y los proxies.
- **Riesgos:**
  - **Licencia:** Remotion no es código abierto en el sentido usual; es gratis para personas y equipos chicos, y las
    empresas más grandes necesitan licencia (verificar los términos vigentes). Frameback es MIT y público: meter
    Remotion como dependencia le traslada esa condición a cualquiera que lo instale. No debe ser dependencia de Frameback.
  - **Acople:** Frameback quedaría atado a las composiciones de una skill (sus versiones, sus fuentes, sus cambios). Va
    contra la regla de la arquitectura: Frameback es opcional y genérico.
  - **Tamaño:** varios cientos de KB más la composición, en una app que hoy carga liviana en el teléfono.
  - **Rendimiento:** el Player también usa `<video>` por debajo, así que decodificar se parece a lo medido; lo que suma
    son los gráficos en el DOM, que en el teléfono pueden costar más que los videos.
  - **Cuadro para el agente:** el Player arma la imagen con DOM y videos; capturar un cuadro fiel con la región marcada
    no sale gratis.
- **Qué queda genérico:** poco; el contrato sería «props de Remotion».

### Opción 2 — Reproductor propio de Frameback por corte (lista de cortes + proxies + capas simples)

- **Qué agrega Frameback:**
  - un manifiesto de «versión en vivo» que es **el mismo sidecar de línea de tiempo** con un bloque más: el proxy de
    cada fuente (los mismos archivos de `multicam`, en baja), el audio ya mezclado de la ronda y una pista de **tramos
    ya renderizados** (los segmentos con gráficos que la fase 1 tiene en caché);
  - en la web, un controlador de reproducción que hable igual que el de hoy (reproducir, pausar, saltar, avanzar un
    cuadro) pero mueva varias fuentes: el audio manda, el video visible se elige por corte y se precarga el siguiente;
  - captura del cuadro desde el proxy o el tramo visible (mismo origen, funciona como hoy).
- **Riesgos:** sincronía (resuelta en principio, ver medición), saltos justo en un corte, el teléfono real, y que sin los
  tramos renderizados no se ven los gráficos.
- **Qué queda genérico:** todo. Cualquier productor que escriba cortes con fuente y entregue proxies puede usarlo. No
  corre código de nadie.

### Opción 3 — Vista previa barata con ffmpeg (solo cámaras según el corte)

- **Qué agrega Frameback:** nada. Es un MP4 borrador más (`quality: "draft"`) y entra por el flujo de hoy.
- **Riesgos:** no muestra gráficos; tarda minutos, no segundos.
- Sirve como plan B o para rondas de solo ritmo.

### Opción 4 — Render incremental por segmentos con caché por huella

- **Qué agrega Frameback:** nada obligatorio. Lo hace la skill (es su fase 1) y el resultado es un MP4.
- **Ayuda opcional de Frameback:** marcar qué tramos cambiaron respecto de la ronda anterior (fase F1), para que la
  revisión también sea incremental, no solo el render.

### Lectura

Para Frameback el orden es claro: **4 y 3 no le cuestan nada; 2 es la forma segura y genérica de reproducir en vivo;
1 no conviene dentro de Frameback.** La 2 combina bien con la 4: lo que tiene gráficos se ve renderizado (desde la caché
de segmentos), y lo que es solo conversación se ve en vivo desde los proxies.

## Evaluación crítica del contrato de la otra sesión (fase 2: «versión en vivo» con reproductor del productor)

### ¿Es seguro y aceptable que el productor entregue el reproductor?

Tal como está escrito, **no**. Motivos:

- **Ese código corre con los permisos del dueño.** Si Frameback lo sirve desde su propio origen, la política de
  seguridad actual (`default-src 'self'`) lo deja correr como si fuera Frameback: puede aprobar finales, publicar en
  redes, leer otros proyectos y marcar como «abierto» un render (lo que hoy protege BL-164 contra aprobar sin mirar).
- **Los enlaces de revisor también lo cargarían.** Un revisor externo ejecutaría código de un tercero en su navegador.
  El servidor limita lo que el revisor puede pedir, pero el principio de Frameback es «valores seguros por defecto».
- **Rompe dos garantías:** que Frameback es genérico y opcional, y que el cuadro capturado para el agente sale siempre
  (un reproductor ajeno no tiene por qué saber entregar un cuadro).

Cómo sería aceptable, si algún día se quiere:

- en un `iframe` aislado (`sandbox="allow-scripts"`, sin mismo origen: sin cookies, sin token, sin acceso a la API);
- servido por una ruta que solo entrega los archivos declarados en el manifiesto, de solo lectura y por rango;
- hablando con Frameback por un protocolo de mensajes corto: cargar, reproducir, pausar, saltar a t, velocidad,
  avisar el tiempo y la duración y, si puede, entregar un cuadro como imagen;
- **apagado por defecto**: el dueño lo habilita por proyecto, y los enlaces de revisor ven el reproductor propio o el MP4;
- Frameback sigue dibujando su línea de tiempo, comentarios y regiones. Si el reproductor ajeno no entrega cuadro,
  la captura sale del proxy.

Costo de esa extensión: ~3–5 días-agente, riesgo alto. **Recomendación: el núcleo del contrato es el manifiesto
genérico con el reproductor propio (opción 2); el reproductor del productor queda como extensión futura y opcional.**
Remotion queda así del lado del productor, que es donde corresponde por licencia y por acople.

### ¿«Tiempo de la versión + id de sección» es el ancla correcta?

En parte. Lo bueno: el tiempo de la versión es lo que el dueño vio, y debe seguir siendo el dato principal (D4). Lo que
falta o sobra:

- **La sección es gruesa.** Dentro de un capítulo, recortar una frase corre todo lo que sigue; la sección no dice dónde
  quedó el comentario. Y las secciones se parten, se fusionan y se renombran.
- **Frameback ya tiene un ancla mejor:** el punto de fuente (qué grabación y en qué segundo de ella). El traslado de
  comentarios entre versiones ya funciona por ahí (PROTOCOL §7, «Carry-over remap»): sobrevive a recortes y reordenes, y
  dice cuándo el contenido se perdió.
- **Los gráficos no tienen tiempo de fuente.** Un comentario sobre un título o una lámina necesita un id estable del
  gráfico, que el productor mantenga entre rondas.

Ancla corregida, en orden de uso al trasladar:

1. **id estable del elemento** (gráfico, lámina, subtítulo), cuando el comentario apunta a uno;
2. **punto de fuente** (grabación + segundo), que Frameback completa siempre al crear el comentario en una ronda en vivo;
3. **sección**, como respaldo (marca el traslado como «aproximado»);
4. **el mismo tiempo**, si no hay nada más (como hoy, marcado «verificar»).

El tiempo de la ronda se guarda siempre, como hoy (`anchor.time`, y `carriedFrom.time` al trasladar).

### ¿Cuánto resuelve la fase 1 sola?

Bastante, y sin tocar Frameback:

- Una ronda que toca 2–3 capítulos pasa de ~2 h a lo que tarden esos segmentos. La otra sesión estima 15–30 min;
  **ojo**: el caso tiene además ~30 min de preparación por ronda. Si esa preparación no se vuelve incremental también,
  el piso real es ~45–60 min, no 15–30. Conviene confirmarlo del lado de la skill.
- Los comentarios siguen trasladándose bien, porque el sidecar trae los cortes con tiempo de fuente.
- **Lo que no resuelve:** los cambios globales (marca, tipografía, mezcla, velocidad) siguen rehaciendo todo; sigue
  habiendo espera entre ronda y ronda; y el dueño sigue revisando 48 min si nadie le dice qué cambió.

Mi estimación: **fase 1 + «qué cambió» (F1) sacan la mayor parte del dolor.** La reproducción en vivo baja la espera de
minutos a segundos, pero vale la pena solo si la prueba en el teléfono real sale bien y si las rondas de solo corte son
frecuentes.

## (b) Anclar comentarios cuando la versión es un dato y no un MP4

- **Cada ronda sigue siendo una versión con nombre** (`_vNN`), aunque su «archivo» sea un manifiesto (por ejemplo
  `<pieza>_v04.live.json`). Tiene su carpeta de revisión, su línea de tiempo congelada y su cadena (`previous`,
  `nextVideo`), igual que hoy. Una versión por ronda: sale barato y mantiene todo lo existente.
- **Inmutable mientras se revisa**, como un MP4: la huella es la del manifiesto más tamaño y bordes de cada proxy y tramo
  que nombra. Si cambia, aplica la misma regla de hoy: «no sobrescribas una versión en revisión, entrega la siguiente».
- **Tiempo de ronda vs. tiempo de fuente:** el comentario guarda los dos. El de ronda es lo que se vio; el de fuente es
  lo que sobrevive a los cortes. Hoy el de fuente es opcional; en rondas en vivo Frameback lo completa siempre, desde
  los cortes del manifiesto.
- **Traslado entre rondas:** el mismo de hoy (`remap.ts`), con un agregado: re-apuntar por id estable los comentarios
  sobre gráficos (hoy el elemento se re-apunta solo por tiempo). Es un cambio chico (~0,5 día).
- **Cuadro para el agente:** con el reproductor propio sale del proxy o del tramo renderizado visible (mismo origen). Es
  de baja resolución, suficiente para «este momento, esta zona». Si hace falta fidelidad, el agente puede renderizar ese
  cuadro él mismo desde los props y el tiempo.

## (c) Cómo encaja con BL-164 (rondas borrador → render final aprobado tras abrirlo)

Encaja casi directo. Una ronda en vivo es por definición un borrador:

- Su manifiesto se declara `quality: "draft"` (o Frameback lo trata como tal siempre). Nunca va a `final/`, nunca se
  publica.
- **La huella del montaje** (`montage`) ya excluye `quality`, `renderOf`, `video`, `multicam` y `speakers`. Hay que
  excluir también el bloque nuevo de proxies, para que cambiar un proxy no cuente como otro montaje.
- **Aprobar una ronda en vivo** = pedir el render final (`review.final_requested`), igual que hoy.
- **Ajustes necesarios:** hoy aprobar un borrador pide que ffprobe mida el archivo, y la entrega compara duración y
  píxeles. Para un manifiesto se usan la duración y la resolución que declara (o las del proxy). ~1 día, dentro de F3.
- **El render final sigue siendo un MP4** que se abre en su revisión y se aprueba después de abrirlo, sin cambios: la
  protección «lo que se ve es lo que se aprueba» queda intacta.

## (d) Plan por fases para Frameback

El costo de Frameback va en días-agente. Lo que depende del lado de la skill queda en blanco a propósito: lo estima
la otra sesión.

| Fase | Qué hace Frameback | Frameback | Riesgo | Lado de la skill | Valor |
|---|---|---|---|---|---|
| F0 | Nada: la fase 1 de la skill entra por el flujo de hoy (MP4 borrador + BL-164) | 0 | — | ____ | Rondas de ~2 h a minutos cuando el cambio es local |
| F1 | «Qué cambió desde la ronda anterior»: franja en la línea de tiempo con los tramos nuevos, movidos o quitados (a partir de las dos líneas de tiempo congeladas), y «ir al siguiente cambio» | 1–1,5 | bajo | 0 (usa los cortes que ya escribe) | Revisar solo lo cambiado |
| F2 | Prueba descartable fuera del producto: página con el reproductor por corte, abierta en el teléfono real con proxies de un capítulo | 0,5 | bajo | ____ (proxies, audio mezclado, cortes de un capítulo) | Decide si sigue F3 |
| F3 | Versión en vivo genérica: manifiesto (sidecar + proxies + audio + tramos renderizados), reproductor propio, captura de cuadro desde el proxy, huella del manifiesto, ancla con fuente siempre, re-apuntar gráficos por id, ajustes de BL-164 | 5–8 | medio (sincronía, saltos en cortes, teléfono) | ____ (proxies, mezcla por ronda, ids estables de gráficos, tramos en caché) | Rondas de solo corte en segundos |
| F4 (opcional, no ahora) | Reproductor del productor en `iframe` aislado, apagado por defecto | 3–5 | alto | ____ (el bundle del Player y su protocolo de mensajes) | Gráficos exactos en vivo |

Orden recomendado: F0 ya (no cuesta nada a Frameback), F1 enseguida, F2 en paralelo, y F3 solo si F2 sale bien en el
teléfono y las rondas de solo corte son frecuentes. F4 solo si después de usar F3 falta ver los gráficos en vivo.

## Decisiones para el dueño

1. **¿Arrancamos con la fase 1 de la skill y, en Frameback, solo «qué cambió»?** Recomendación: sí. Es lo más barato y
   saca la mayor parte del dolor.
2. **¿Te basta revisar el corte y el ritmo en vivo sin gráficos** (con los tramos que llevan gráficos ya renderizados),
   **o necesitas ver todo exacto en vivo?** Si te basta, alcanza con el reproductor propio de Frameback.
3. **¿Aceptas que Frameback ejecute código del productor en tu navegador?** Recomendación: no por ahora. Si algún día
   sí, aislado y apagado por defecto.
4. **¿Revisas sobre todo en el teléfono?** Si es así, antes de construir la reproducción en vivo hay que probarla en tu
   teléfono, no en una simulación.
5. **¿Una versión nueva por ronda** (v04, v05…, aunque sean datos y no un video)? Recomendación: sí; así todo lo que hoy
   funciona (historial, traslado de comentarios, aprobar el final) sigue igual.
6. **¿Los revisores externos ven la ronda en vivo o solo el MP4?** Recomendación: solo el MP4 hasta que la ronda en vivo
   esté probada.
7. **¿Cuánto tarda hoy la preparación de cada ronda (~30 min) con la fase 1?** Si no baja, conviene atacarla también,
   porque marca el piso de cada ronda.

## Actualización: el Mac compone, el teléfono solo reproduce

El dueño: «¿por qué tiene que hacerlo mi teléfono? Frameback es la interfaz, el cómputo es del Mac local». Nuevo
camino principal: el Mac arma la ronda en el momento, con ffmpeg y aceleración de hardware, desde la línea de tiempo
(cortes, distribución de 2–3 fuentes en el cuadro, clips de gráficos con id estable, mezcla de audio). Arma solo lo que
se está mirando, unos segundos por delante, y lo transmite como video común (HLS). El teléfono solo reproduce.

### Lo que medí en este Mac (prueba sintética, carpeta temporal, sin proyectos reales ni el servicio)

Mac con M1 Pro (8 núcleos). Tres proxies sintéticos de 960×540, H.264, 30 fps, un keyframe por segundo, ~1,5 Mbit/s;
un clip de gráfico con transparencia (ProRes 4444); una mezcla de audio. El armado: las tres fuentes escaladas y
ubicadas en un cuadro de 1440×810 (dos arriba, una abajo), el gráfico encima durante 8 s y el audio; salida H.264 por
VideoToolbox a 3 Mbit/s en segmentos HLS.

| Medición | Resultado |
|---|---|
| Armar 60 s con el Mac libre | 15,5 s → **~3,9 veces más rápido que el tiempo real**, ~1 núcleo de CPU |
| Lo mismo, decodificando por software en vez de hardware | 14,6 s (casi igual: el cuello está en ubicar las capas, no en decodificar) |
| Primer segmento listo después de saltar (segmentos de 2 s) | **1,2–1,6 s** |
| Primer segmento listo después de saltar (segmentos de 1 s) | **1,0–1,6 s** |
| Armar 60 s con otro render pesado corriendo (~4 núcleos ocupados) | 18,9 s → **~3,2 veces** el tiempo real; salto en 1,3–2,0 s |
| Dos armados a la vez (dos espectadores) más ese render | 20,7 s cada uno → **~2,9 veces** cada uno |
| Armar 60 s con la CPU al ~90 % (tres renders por software) | 23,7 s → **~2,5 veces** el tiempo real; salto en 1,9–2,2 s |

Cómo leerlo:

- **Alcanza con holgura**, también con un render corriendo: el peor caso medido sigue siendo 2,5 veces más rápido que
  la reproducción. Con dos espectadores a la vez también.
- **La espera al saltar es de ~1–2 s.** La mayor parte es arrancar ffmpeg (abrir cada fuente). La estimación de la
  otra sesión se confirma.
- **No medí la GPU** (requiere permisos de adentrevistador). Lo indirecto es que dos armados a la vez no se frenaron entre
  sí más de un 10 %.
- **Límites de la prueba:** contenido sintético (el costo de decodificar depende sobre todo del bitrate, que sí es
  realista), sin cortes entre fuentes (que se arman igual), y sin mirar desde el teléfono real. Eso queda para F2.

### Reestimación de F2 y F3 para este enfoque

| Fase | Qué hace Frameback | Frameback (días-agente) | Riesgo | Lado de la skill |
|---|---|---|---|---|
| F2 Prueba con un capítulo | Prototipo descartable fuera del producto: arma desde un manifiesto de prueba, sirve HLS y se mira en el teléfono por la red de casa y desde fuera | 0,5–1 | bajo | ____ (manifiesto, proxies, clips y mezcla de un capítulo) |
| F3 Ronda en vivo armada en el Mac | Ver el desglose abajo | **7–10** | medio | ____ |

Desglose de F3:

- formato del manifiesto, su validación y la guarda de rutas: ~1;
- motor de armado (traducir capas, cajas, clips de gráficos, velocidad y audio a un comando de ffmpeg seguro): ~1,5–2;
- sesiones de transmisión: lista de segmentos fija para toda la ronda (así el reproductor salta solo y el tiempo del
  video es el tiempo de la ronda), arrancar desde el punto pedido, ir unos segundos por delante, cortar cuando nadie
  mira, límites y caché: ~2;
- web: HLS en Chrome de escritorio (Safari lo trae, Chrome necesita una librería) y captura del cuadro para el agente: ~1–1,5;
- versión, huella, cadena, traslado de comentarios con fuente siempre y gráficos por id: ~1;
- ajustes de BL-164 (ver abajo): ~0,5–1;
- pruebas, protocolo y documentación: ~1–1,5.

Comparado con el enfoque anterior (5–8 días con el reproductor en el teléfono): cuesta algo más en Frameback, pero
desaparece el riesgo del teléfono (decodificar varias cámaras, sincronía, reglas de iOS). Se reproduce un solo video.

### ¿Quién arma? Motor genérico en Frameback vs. motor de la skill

**Preferencia de la otra sesión:** un motor genérico en Frameback, alimentado por un manifiesto (cortes, cajas,
gráficos) más proxies y clips que escribe la skill. **Es correcto para Frameback, con condiciones.** El manifiesto es
declarativo (datos, no código), sirve a cualquier productor, y Frameback controla la seguridad y los recursos.

Condiciones para que sea seguro y siga siendo genérico:

- **Solo lee dentro del proyecto.** Cada archivo pasa por la misma guarda que los archivos de `multicam` (ruta
  relativa al proyecto, sin `..`, sin ocultos, sin enlaces que salgan). ffmpeg recibe solo rutas ya resueltas, con el
  protocolo de archivos y nada más: ni URLs, ni dispositivos, ni generadores internos.
- **Nada del manifiesto llega como texto al comando.** Frameback arma el filtro de ffmpeg solo con números validados
  (tiempos, cajas, recortes, velocidad) y con plantillas propias. Ningún nombre, expresión ni filtro escrito por el
  productor. Esto evita que alguien inyecte filtros que lean otros archivos.
- **El vocabulario es chico y cerrado:** por tramo, capas (fuente, entrada, caja, recorte, orden); clips de gráfico
  con transparencia (id, momento, caja); un audio ya mezclado; velocidad por tramo. Frameback no dibuja texto ni hace
  transiciones: lo que no esté en ese vocabulario lo entrega el productor como clip, o no se ve en la ronda. Sin esta
  regla, Frameback termina persiguiendo las composiciones de una skill.
- **Límites:** un número máximo de sesiones a la vez (2 por defecto), prioridad baja frente a los renders, corte
  cuando nadie pide segmentos por ~30 s, tope de duración y de tamaño de la ronda, y una sola sesión compartida cuando
  dos pantallas miran la misma ronda cerca del mismo punto.
- **Caché por huella de la ronda:** los segmentos ya armados se guardan en la carpeta de caché de Frameback (fuera del
  proyecto, como las miniaturas), por huella de ronda y número de segmento. Se borran por antigüedad y tamaño. Volver
  atrás o un segundo espectador no recalculan nada. (La otra sesión dice «no guarda nada»: conviene guardar, es barato.)
- **Enlaces de revisor remotos:** cada salto de un revisor gasta CPU del Mac del dueño. Recomendación: al principio
  solo el dueño y sus dispositivos. Los revisores ven el MP4 borrador o el final. Si se abre más adelante, con su
  propio límite de sesiones.
- **Fidelidad:** las cajas las calcula el productor desde su composición. Si no coinciden con el render final, es un
  error del productor, no de Frameback. Frameback solo las dibuja.

**Alternativa: la skill trae el motor y Frameback solo transmite.** Hay dos variantes:

- **Frameback ejecuta un comando que declara el proyecto.** No: abrir un proyecto ajeno ejecutaría lo que diga un
  archivo. Solo sería aceptable si el comando se configura en Frameback (no en el proyecto) y el dueño lo habilita.
- **La skill corre su propio proceso, que escribe los segmentos en una carpeta, y Frameback los sirve.** Es seguro y
  respeta «los archivos son el bus». Pero armar a pedido necesita que Frameback le avise a la skill dónde mira el
  espectador. Eso agrega latencia, depende de que la sesión del agente esté viva, y cada productor tendría que
  reinventar el motor.

**Recomendación:** motor en Frameback con un manifiesto chico y cerrado. La alternativa de la carpeta queda como
salida si el vocabulario no alcanza para algún productor.

### Revisión de la propuesta reescrita (partes de Frameback)

- **Ancla: OK.** Momento visto + punto de la grabación + nombre del gráfico. Precisión: ese nombre es un id estable y
  único dentro de la ronda (`capitulo-3`), no el texto que muestra el gráfico.
- **BL-164: corregir «esto ya existe desde hoy».** Existe para borradores MP4. Para una ronda que es un manifiesto falta:
  (1) aprobar sin ffprobe, con la duración y la resolución que declara el manifiesto; (2) que la huella del montaje se
  calcule sobre lo que comparten la ronda y el render final (cortes, duración, silencios, portada), no sobre proxies,
  cajas ni clips; si no, el render final nunca coincide y la entrega falla con `montage_differs`; (3) la comparación
  de píxeles contra el borrador usa la resolución declarada. ~0,5–1 día, dentro de F3.
- **«No guarda nada»: corregir.** Frameback guarda segmentos en su caché, fuera del proyecto, por huella de ronda,
  y los borra solo.
- **Espera al saltar ~1–2 s: OK**, medido (1,0–1,6 s con el Mac libre, 1,3–2,2 s con renders corriendo).
- **Costos de Frameback, completar:** A (prueba) 0,5–1; B («qué cambió») 1–1,5, OK; C (ronda en vivo) 7–10; respaldo 0, OK.
- **Seguridad: OK lo de Remotion y lo de no ejecutar código de la skill dentro de Frameback. Falta agregar:** el
  manifiesto solo lee dentro del proyecto, nada del manifiesto entra como texto al comando de ffmpeg, y hay límites
  de sesiones y de caché.
- **Subtítulos y rótulos: precisar.** No es que se vean «simplificados»: el motor genérico no dibuja texto. Si se
  quieren ver en la ronda, la skill los entrega como clips. Si no, no aparecen hasta el final.
- **Revisores externos solo con el video final (decisión 3): OK**, y es coherente con lo de arriba.
- **«El teléfono solo reproduce»: OK.** Detalle: en Chrome de escritorio hace falta una librería para HLS (Safari lo
  trae de serie). Ya está en el costo.

### Decisiones nuevas para el dueño

1. **¿Frameback arma la ronda en el Mac con un vocabulario chico** (cámaras en cajas, clips de gráficos, un audio,
   velocidad), y todo lo demás llega como clip de la skill? Recomendación: sí.
2. **¿Al principio la ronda en vivo es solo para ti y tus dispositivos?** Recomendación: sí; los revisores siguen con
   el MP4.
3. **¿Cuántas pantallas a la vez como máximo?** Recomendación: 2.

## Fuera de alcance

- Código de Frameback o de la skill. Medidas en el teléfono real (las de arriba son de WebKit en el Mac con perfil de
  teléfono). Precios y términos exactos de la licencia de Remotion (verificar antes de decidir algo que los toque).
