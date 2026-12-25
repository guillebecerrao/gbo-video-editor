---
id: BL-169
titulo: "Revisar el episodio completo armado al vuelo en el Mac, dentro de Frameback"
tipo: historia
via: apuesta
acepta: "Una ronda declarada por manifiesto se revisa en la interfaz normal (comentarios, carriles, marcas, qué cambió) reproduciendo lo que el Mac arma bajo demanda; comentarios anclados a tiempo de ronda, punto de fuente e id de gráfico, trasladados entre rondas; transiciones de caja animadas; escritorio y teléfono; aprobar en alta según BL-164 con huella de montaje compartida y sin ffprobe para la ronda; decisiones de producto preguntadas antes de construir lo que toca aprobar o publicar"
estado: en-validacion
creado: 2026-12-24
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "product-builder", worktree: "../frameback-bc", rama: "paso-bc"}
lote: null
trazabilidad: {objetivo: null, origen: "Propuesta de revisión sin render, paso C; Guillermo 2026-12-25: «sigue con los dos pasos»", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "tiempo entre pedir un cambio y verlo en la revisión (hoy ~2 h por ronda)", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-24T14:21}
  - {estado: en-curso, fecha: 2026-12-24T14:22}
  - {estado: en-revision, fecha: 2026-12-25T16:03}
  - {estado: en-validacion, fecha: 2026-12-25T16:03}
---

## Problema / intención

Cada ronda de un episodio tarda ~2 h en renderizarse. La prueba de la fase A (BL-167) mostró que el Mac arma bajo
demanda y que el teléfono reproduce bien, incluso desde otra parte de la ciudad. Falta que esa ronda se revise en la
interfaz normal (comentarios, carriles, «qué cambió») y que su aprobación lleve al único render en alta.

## Resultado esperado (spec)

**Regla:** todo lo que cambia qué se aprueba o qué se publica espera la decisión del dueño (sección «Decisiones del
dueño»). Lo demás se puede construir ya.

### Fases dentro de C

| Fase | Qué | ¿Espera al dueño? |
|---|---|---|
| C1 | La ronda como versión: una carpeta `…_vNN.round` se registra como revisión, con una línea de tiempo derivada del manifiesto y congelada (pista `cuts` desde las capas de video, pista `graphics` desde clips e imágenes por id). Se reproduce en la página de revisión normal con comentarios anclados, carriles y «qué cambió» (BL-168). Solo el dueño. | No (solo el dueño es el valor por defecto seguro) |
| C2 | Motor de episodio: topes del contrato (5000 capas, 3 h, 4 MiB, 4000 archivos) y cajas animadas (`keys`, `fit`, `radius`, `opacity`, `ease`, según la medición). | No |
| C3 | Traslado de comentarios entre rondas, con el id del gráfico primero. | No |
| C4 | Aprobar una ronda = pedir el render en alta (BL-164), sin ffprobe, con la huella de montaje de la ronda; entrega del render comprobada contra la ronda. | **Sí** (D2–D6) |
| C5 | Revisores externos en rondas en vivo. | **Sí** (D1); no se construye si la respuesta es «solo yo» |

### Versión y línea de tiempo derivada (C1)

- La carpeta `entregas/<pieza>/<base>_<pieza>[_<ratio>]_vNN.round/` es el «archivo» de la versión. Tiene la misma
  serie, contador, cadena (`previous`, `nextVideo`), lista de versiones y `anteriores/` que un MP4 (sección «Contrato del
  manifiesto»). Su huella de archivo es la huella de la ronda: el manifiesto más el tamaño y la fecha de cada archivo
  que nombra. Una ronda en revisión no se reescribe; si cambia, es la siguiente versión.
- Al registrarla, Frameback congela una línea de tiempo derivada: `duration`; `cuts` con un item por capa de video
  (`source: {name: <id de fuente>, start, end}`, en tiempo de ronda); `graphics` con un item por clip o imagen (`id` = id
  de la capa, `label` = su `label` si lo trae, para mostrar y para emparejar). Así funcionan sin cambios los carriles,
  el panel, BL-168 y el traslado.
- **Reproducción:** Safari (iPhone, iPad, Mac) reproduce HLS de serie. En Chrome de escritorio, **hls.js** (Apache-2.0,
  compatible con MIT), cargado solo cuando el navegador no trae HLS y solo en rondas. Se elige hls.js y no un MSE propio
  porque los segmentos son TS armados por procesos de ffmpeg distintos: pasarlos a fMP4 con un segmento de inicio
  idéntico entre procesos es frágil, y hls.js ya resuelve esa conversión. El controlador de video de la página no
  cambia: el tiempo del `<video>` es el tiempo de la ronda, porque la lista de segmentos es fija para toda la ronda.
- **Cuadro para el agente** (región, «este momento»): sale del `<video>` como hoy, mismo origen. Su resolución es la de
  la ronda.

### Ancla (C1)

Cada comentario en una ronda guarda:

1. **tiempo de ronda** (`anchor.time`), lo que se vio, como hoy;
2. **punto de fuente** (`anchor.source {name, time}`), que **Frameback completa siempre** desde la capa de video de
   abajo que se ve en ese momento (la de menor `z`; si hay varias, la que más área ocupa);
3. **id del gráfico** (`anchor.entity` sobre `graphics`) cuando el comentario se hace sobre un gráfico o cae dentro de
   uno marcado en el carril. Es el id de la capa: estable y único dentro de la ronda, y la skill lo mantiene entre
   rondas (`capitulo-3`, no el texto del gráfico).

Contrato con la skill para que el punto de fuente sirva entre rondas y con el render final: el **id de fuente** del
manifiesto es el mismo `source.name` que usa la pista `cuts` del sidecar del render final, y `srcStart` va en el reloj
de esa grabación. Si el proxy no arranca en 0 de ese reloj, `sources.<id>.at` (segundo del reloj en el primer cuadro
del proxy, 0 por defecto; campo nuevo). Clips e imágenes aceptan `label` opcional (hasta 200 caracteres; nunca entra
al comando de ffmpeg).

### Traslado entre rondas (C3)

El mismo `remap.ts`, en este orden: (1) **id del gráfico**: si el comentario apunta a uno y la ronda nueva lo tiene, va a
su nuevo inicio más la misma distancia, marcado exacto; (2) **punto de fuente**, como hoy (exacto, recortado o
perdido); (3) **sección del guion**, si la hay (aproximado); (4) **el mismo tiempo**, marcado «verificar». El tiempo de
ronda original queda en `carriedFrom.time`.

### Cajas animadas (C2)

Campo `keys` en capas de video, clip e imagen: `[{t, box, ease?, opacity?}]`, con `t` en segundos de la ronda. Antes
de la primera clave rige `box`. Hasta 8 claves por capa y 20 000 en total. Las claves entran en la huella de la ronda.
En «qué cambió», cada capa se parte en tramos entre claves y una transición se marca como «distribución» solo en su
tramo. Lo propuesto por la skill (`fit: cover|contain` con `focus`, `radius`, `opacity` en claves y `ease` con
cubic-bezier) se acepta o se ajusta según la medición de costo en ffmpeg, que se registra aquí.

### Cómo encaja C con BL-164 (C4, se construye después de D2–D6)

- **Una ronda es siempre borrador.** Nunca va a `final/` ni se publica, aunque el manifiesto no lo diga.
- **Aprobar una ronda sin ffprobe:** duración y tamaño salen del manifiesto validado (`duration`, `size`), no de medir
  un archivo. El resto de las comprobaciones de aprobar un borrador no cambia (comentarios abiertos, `seen`, una
  solicitud por pieza).
- **Huella de montaje compartida:** al aprobar, Frameback calcula el núcleo de montaje de la ronda: SHA-256 de
  `duration` y de la lista ordenada de capas como (tipo, id de fuente o de gráfico, inicio, fin, `srcStart`). No entran
  cajas, recortes, claves, archivos, audio ni proxies: cambiar un proxy o una caja no es otro montaje. La solicitud
  guarda ese núcleo.
- **Entrega del render en alta:** el sidecar del render dice `renderOf: "<…_vNN.round>"`. Frameback vuelve a calcular el
  núcleo desde el manifiesto de esa ronda (donde esté, también en `anteriores/`) y exige que sea el aprobado
  (`montage_differs`). Mide el render con ffprobe (es un MP4) y exige la duración de la ronda ±0,1 s
  (`duration_differs`) y más píxeles que `size` (`not_higher`). La skill no tiene que repetir el núcleo en el sidecar
  del render, porque las dos formas (capas y pista de cortes) no se pueden comparar campo a campo.
- **Después, igual que hoy:** el render abre su revisión con los comentarios de la ronda en el estado que tenían, y se
  aprueba como final solo después de abrirlo.

### Seguridad (se mantiene la de la prueba)

Solo el dueño; solo se lee dentro de la carpeta de la ronda (los hardlinks son archivos comunes y los enlaces
simbólicos se rechazan); nada del manifiesto (`label` incluido) entra como texto al comando; topes de procesos,
sesiones, capas, archivos y tamaño; caché por huella fuera del proyecto.

## Criterios de aceptación

- [ ] C1: una carpeta `…_vNN.round` abre en la página de revisión normal (Safari y Chrome de escritorio, teléfono), con
      comentarios anclados (tiempo, fuente y gráfico), carriles y «qué cambió» contra la versión anterior (MP4 o ronda).
- [ ] C1: un enlace de revisor no abre una ronda ni sus segmentos.
- [ ] C2: un manifiesto de episodio (3000 capas, 48 min) valida en menos de ~200 ms una vez en caché; las cajas
      animadas se ven sin estirar la imagen; salto ≤ 2 s.
- [ ] C3: un comentario sobre un gráfico lo sigue a la ronda siguiente aunque el gráfico se haya movido.
- [ ] C4 (después de las decisiones): aprobar una ronda pide el render en alta sin ffprobe; un render con otro montaje,
      otra duración o sin más píxeles se rechaza; el render se aprueba solo después de abrirlo.

## Fuera de alcance

El reproductor del productor dentro de Frameback (F4). Dibujar texto en el motor. Rondas para revisores externos hasta
D1. Cambiar BL-164 para los borradores MP4.

## Decisiones del dueño (antes de construir C4 y C5)

1. **¿Quién ve las rondas armadas en vivo?** Recomendación: solo tú y tus dispositivos. Los revisores externos siguen
   viendo un video (borrador o final). Cada salto de un revisor gasta el Mac.
2. **¿Puedes aprobar una ronda en vivo para pedir el video final en alta, como hoy con un borrador?** Recomendación: sí.
   Aprobar una ronda no la vuelve final ni la publica: solo le pide a la skill que renderice ese montaje una vez.
3. **¿Qué pasa solo y qué confirmas tú?** Propuesta: cuando llega el render en alta, Frameback comprueba solo que sea el
   mismo montaje, que dure lo mismo y que tenga más resolución, y lo deja listo. **Tú lo abres y lo apruebas como
   final**; nunca se aprueba solo. ¿De acuerdo?
4. **Si el render en alta no coincide con la ronda aprobada** (otra duración u otro montaje), ¿se rechaza solo, o te
   pregunta? Recomendación: se rechaza solo y la skill vuelve a renderizar. Las diferencias de imagen (una caja, un
   gráfico) no se pueden comprobar solas: las ves al abrir el render.
5. **¿Los comentarios abiertos impiden aprobar una ronda, como hoy?** Recomendación: sí, igual que hoy.
6. **¿Tus comentarios de la ronda pasan al video final?** Recomendación: sí, en el estado que tenían, como hoy con los
   borradores.
7. **Cuando aparece una ronda nueva mientras miras la anterior,** ¿salta sola o te avisa? Recomendación: te avisa
   («Hay una ronda nueva») y tú tocas para ir. No cambia nada de lo que se aprueba.
8. **¿Las rondas en vivo reemplazan a los borradores MP4 o conviven?** Recomendación: conviven, y la skill elige en
   cada ronda. El render por capítulos queda como respaldo.

## Preguntas abiertas

## Contrato del manifiesto (respuestas a la sesión de la skill, 2026-12-24)

**1. Límite de capas: opción a (subir el tope), sin tipo nuevo.** El motor no recorre las capas por cuadro: cada
proceso de ffmpeg arma una ventana de 4–20 s y solo recibe las capas que se ven en ella. Un episodio de 48 min con
~900 subtítulos y 144 tomas pone ~6 subtítulos, ~6 tomas y algunos gráficos en una ventana de 20 s: ~15 entradas,
dentro del tope actual. Un tipo `subs` ahorraría bytes del manifiesto, pero agrega vocabulario sin bajar el trabajo
del motor. Si medimos que validar 3000 capas tarda más de ~200 ms, se agrega entonces. Topes por episodio:

| Tope | Hoy (prueba) | Ronda de episodio |
|---|---|---|
| capas en el manifiesto | 200 | 5000 |
| duración de la ronda | 900 s | 10 800 s (3 h); segmentos de 1 s con número de hasta 5 cifras |
| tamaño de `manifest.json` | 1 MiB | 4 MiB |
| entradas por proceso de ffmpeg | 40 | 40, sin cambio (la ventana se acorta si hace falta) |
| capas en pantalla a la vez | 16 | 16, sin cambio |
| fuentes de video | 16 | 16, sin cambio |
| imágenes y clips distintos | (sin tope propio) | 4000 archivos distintos en total |

**2. Dónde vive una ronda: una carpeta por ronda, con el nombre de la versión.** Se toma la carpeta por ronda de la
skill, ajustada a la plantilla (§9.2) y los nombres (§9.3) para que la ronda sea una versión más de la serie:

- `entregas/<pieza>/<base>_<pieza>[_<ratio>]_vNN.round/manifest.json`, con todo lo que usa adentro. El nombre de la
  carpeta es un nombre de versión válido (extensión `round`), con **un solo contador** para MP4 y rondas: v03 MP4,
  v04 ronda, v05 ronda. Su revisión va en `entregas/<pieza>/review/<stem>/` como la de un MP4.
- Al entregar la siguiente, la carpeta de la ronda y su `review/<stem>/` pasan juntas a `entregas/<pieza>/anteriores/`,
  igual que un MP4. Así siguen funcionando la cadena, la lista de versiones y el traslado de comentarios.
- **Caché compartida de medios fuera de `entregas/`:** en el taller del agente (`edit/rondas/`, por ejemplo), no en
  `entregas/<pieza>/rondas/.cache/`. `entregas/` es lo que el dueño descarga, y una carpeta oculta ahí queda fuera de
  los listados y de la guarda. Los medios entran a la carpeta de la ronda por **hardlink** (archivo común: pasa la
  regla de no seguir enlaces).
- **Si el hardlink falla** (otro volumen): la skill copia el archivo. Frameback no hace nada distinto, porque no ve la
  diferencia entre un hardlink y una copia. Un enlace simbólico se rechaza siempre, y la ronda se niega con el motivo y
  la ruta relativa del archivo. Ojo con liberar espacio (BL-146): borrar una ronda no libera los medios mientras otro
  hardlink los use. La caché la limpia la skill.
- **Cómo la descubre Frameback:** como un MP4 nuevo. Aparece en la lista de versiones por el nombre, y la skill la
  registra (`frameback open <carpeta>`) y escribe `nextVideo` en la anterior, como hoy. Para «qué cambió» (BL-168),
  la anterior es la que da la cadena; mientras las rondas no sean revisiones (antes de este ítem), es la versión más alta
  menor de la misma serie en la carpeta de la pieza o en `anteriores/`. Esto vale para rondas y para MP4. Las carpetas
  de la prueba (`…/v01`, `…/v02`) también se aceptan.

## Registro

- 2026-12-24 — creado (Propuesta de revisión sin render, paso C; Guillermo 2026-12-25: «sigue con los dos pasos»).
- 2026-12-24 — construido en `paso-bc` (sin tocar aprobación ni publicación):
  - C2 topes de episodio (`67c8b56`): 5000 capas, 3 h, 4 MiB, 4000 archivos, `sources.<id>.at`, `label`. Validar 3000
    capas con 900 imágenes tarda ~45 ms con los archivos ya conocidos.
  - C3 traslado por id de gráfico (`d321874`).
  - C1 línea de tiempo derivada de la ronda (`bc5df05`).
  - C2 contrato de cajas animadas validado y en la huella (`86ce327`): `keys` con t desde el inicio de la capa,
    `fit`/`focus`, `radius`, `opacity`, `ease` con cubic-bezier, transición ≥ 0,2 s, como máximo 4 capas moviéndose a
    la vez. **Todavía no se dibujan:** el motor muestra la primera caja y avisa.
- Medición de cajas animadas (ffmpeg 9, M1 Pro, ronda sintética con la forma de v01, una transición de 0,6 s con
  cover, radio 24 y opacidad en cada cambio de distribución): armado de ~3× a ~1,4–1,8× tiempo real; salto
  0,75 → hasta 1,1 s. Cadena: escalar por cuadro hasta el tamaño cover sobre un lienzo fijo (la unión de las cajas),
  máscara de tamaño fijo con 4 esquinas hechas una vez y la opacidad adentro, y bezier por Newton con 8 iteraciones
  (error de 0,01 px). El grafo se pasa por archivo (pesa hasta ~0,8 MB).
- Falta de C1: registrar `.round` como versión (registro, huella, lista de versiones, estado del video), la ruta HLS
  dentro de la revisión (solo el dueño), hls.js en Chrome y el punto de fuente que se completa al comentar. Falta de C2:
  dibujar las cajas animadas con esa cadena.
- 2026-12-24 — más construcción en `paso-bc` (nada de C4 ni C5; el código nuevo no depende de BL-168):
  - `0ae6f32`: la línea de tiempo de una ronda deja de depender de la forma de BL-168.
  - `24e7348` (C1): una carpeta `.round` se abre como versión en la página de revisión normal. Safari usa HLS nativo;
    Chrome usa MSE con los mismos segmentos remuxados a MP4 fragmentado. hls.js no se agregó porque esta pasada no
    instala dependencias. Solo para el dueño; el revisor no recibe nada.
  - `d010fe4` (C2): se dibujan las cajas animadas (cover/contain con foco, esquinas, opacidad y curva) con un
    decodificador por fuente. Quien salta va primero. Se admiten hasta 4 capas de video a la vez y `opacity` por capa.
- Medición con el episodio real (2901 s, 2104 capas; el equipo con carga de 5 a 10, no estaba en reposo):
  - validar: 1,3 s la primera vez, 61 ms después;
  - componer: 2,9–3,1× con un espectador y 2,2–2,6× con dos;
  - primer segmento tras un salto: 0,8–1,1 s, también con otro espectador leyendo.
- Duo↔pantalla sintético con 4 capas moviéndose a la vez: 2,4× con uno, 1,9–2,0× con dos, salto en 0,9–1,2 s.
  **El tope de 4 se sostiene.**
- Contra los cuadros del renderizador final (v05):
  - coinciden la geometría, las esquinas, la opacidad y el avance de las transiciones;
  - diferencias: los subtítulos están en la ronda y no en esos cuadros; el encuadre cover de las cámaras chicas no es
    igual; el momento del video difiere unos cuadros (los proxies van a 25 fps).


- Al retomar tras el reinicio — Las ocho decisiones quedan cerradas como se recomendaron (DEC-2026-12-25). Se puede construir C4 (aprobar ronda → pedir render en alta) después de cerrar la seguridad. C5 (revisores) no se construye: las rondas en vivo son solo para el dueño. En curso: verificación y re-revisión de seguridad de c059978.
- 2026-12-24 — retrabajo 1: Re-revisión de seguridad de c059978: puede integrarse apagado, pero quedan parciales la colisión ronda/MP4 y los topes por ejecución; nuevos: segmentos truncados en caché y caída si ffmpeg no arranca
- 2026-12-25 — retrabajo 2: Seguridad de 7b68b02 (Opus): H1 media, los PNG se saltan el tope de memoria (sin -threads 1 y peso 0,1); H3 baja, avisos del manifiesto sin tope; H4 informativa, el revisor lee renderOf con el nombre de la versión en vivo. En arreglo por Sonnet antes del merge.
