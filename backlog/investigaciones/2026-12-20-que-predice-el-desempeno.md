# Investigación: qué predice el desempeño de un video corto (BL-153)

Fecha: 2026-12-20 · Tipo: investigación, sin cambios de código · Ítem: BL-153 · Épica: EP-011

## 1. Resumen para el dueño

**Nadie puede decir de antemano, con seriedad, qué probabilidad tiene un video de funcionar.** Incluso con muchísimos datos, buena parte del resultado es azar. Un puntaje sí puede servir como lista de revisión antes de publicar y, más adelante, como hipótesis que se comprueba con tus propios resultados.

- **Lo que más importa es que la gente se quede mirando y lo comparta.** Instagram y YouTube lo declaran, y TikTok dice que predice esas conductas. Pero son reacciones posteriores: antes de publicar solo podemos estimar si el video las provocará.
- **No hay una duración, una hora ni una cantidad de hashtags mágicas.** Los estudios grandes muestran patrones, no causas, y a veces se contradicen.
- **El cover y los hashtags parecen pesar poco** en el alcance de Instagram, según su responsable. No encontramos un experimento que lo mida.
- **Las «vistas» no significan lo mismo en cada red.** Cada video debe compararse con los tuyos, en la misma red y cuenta, y a la misma edad.
- **Con 5 o 20 videos casi todo lo que parezca un patrón puede ser casualidad.** Con un supuesto intermedio, para comprobar que un formato consigue el doble de vistas que otro harían falta unos 96 videos por red, 48 de cada uno. Las diferencias menores piden muchos más.

**Recomendación:** guardar la historia desde ya, mostrar primero un puntaje de revisión sin la palabra «probabilidad», guardar cada predicción antes de publicar y retirar el puntaje si no supera a una regla simple. Las cinco decisiones que te tocan están en la sección 9.

## 2. Qué se sabe

### Cómo leer la evidencia

- **Tipo.** *Demostrado*: estudio con datos y método visible. *Declarado*: lo dice la plataforma, que conoce su sistema pero no publica pruebas. *Comercial*: datos de una empresa que vende herramientas, sin revisión independiente. *Opinión*: consejo sin datos.
- **Certeza** (alta, media, baja): cuánto confiamos en la afirmación tal como está escrita, no en que sirva para predecir.
- «Se asocia con» no es «causa». **No encontramos ningún experimento público que aísle el efecto de la duración, el gancho, el cover o la hora sobre las vistas.** La búsqueda no fue exhaustiva.

### 2.1 Señales por red

| Red | Qué se sabe | Tipo | Certeza | Fuente y fecha |
|---|---|---|---|---|
| Instagram | Las tres señales principales son tiempo de reproducción, me gusta y envíos. Los me gusta pesan algo más entre seguidores; los envíos, entre quienes no te siguen | Declarado por su responsable, citado por un medio | Alta en que lo dijo; media en el peso real | [Social Media Today, 22-01-2025](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/) |
| Instagram | En Reels predice sobre todo si alguien lo reenviará, lo verá completo, dará me gusta e irá a la página del audio | Declarado | Alta en la declaración; puede haber cambiado | [Instagram, 31-05-2023](https://about.instagram.com/blog/announcements/instagram-ranking-explained) |
| Instagram | Muestra menos los reels en baja resolución, con marca de agua, sin sonido, con bordes, con mayoría de texto o ya publicados en Instagram | Declarado | Alta | La misma página |
| TikTok | Predice si alguien terminará, saltará, compartirá o comentará el video y cuánto tiempo lo verá. Del video considera hora, región, idioma del autor, sonido, duración y hashtags. No publica pesos | Declarado | Alta en que los usa; ninguna sobre cuánto | [TikTok, transparencia, sin fecha visible](https://www.tiktok.com/transparency/recommendation-system/?lang=en) |
| TikTok | Terminar un video largo es una señal fuerte. Ni los seguidores ni los éxitos previos son factores *directos*, aunque una cuenta grande puede recibir más vistas | Declarado | Media: es de 2020 | [TikTok, 18-06-2020](https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you/) |
| YouTube | Usa la duración media y el porcentaje medio visto, además de me gusta y encuestas. La página es general, no exclusiva de Shorts | Declarado | Alta en general; media para Shorts | [Ayuda de YouTube, sin fecha, leída el 20-12-2026](https://support.google.com/youtube/answer/11914225?hl=en) |
| YouTube | El feed de Shorts puede dar más peso a lo reciente. Un video flojo no penaliza a todo el canal | Declarado | Media | [Ayuda de YouTube, sin fecha, leída el 20-12-2026](https://support.google.com/youtube/answer/16559651?hl=en) |

**Contradicciones.**

- En mayo de 2024 el responsable de Instagram puso los envíos [por encima del tiempo de reproducción y los me gusta](https://www.socialmediatoday.com/news/instagram-chief-post-share-rates-key-driver-reach/) (19-05-2024). En enero de 2025 nombró las tres señales juntas. No hay un orden estable en el que apoyarse.
- TikTok dice que los seguidores no son un factor directo. Un estudio de 400 videos los encontró como [el predictor más fuerte](https://ar5iv.labs.arxiv.org/html/2111.02452) (arXiv, 2021). Ambas cosas pueden ser ciertas: una cuenta grande parte con más público. Ese estudio comparó solo extremos, los 10 videos con más y los 10 con menos me gusta de cada hashtag. Su acierto (AUC 0,93) no se traslada a videos corrientes.

### 2.2 Cuánto se puede predecir

| Hallazgo | Tipo | Certeza | Fuente y fecha |
|---|---|---|---|
| En cascadas de Twitter, los mejores modelos explicaron menos de la mitad de la variación del tamaño, aun con datos de usuarios, contenido y resultados pasados | Demostrado en otra red | Alta allí; media como analogía | [Martin y otros, 02-02-2016](https://arxiv.org/abs/1602.01013) |
| En un experimento con 14.341 participantes y canciones desconocidas, ver lo que elegían otros aumentó la desigualdad y lo imprevisible del éxito. La calidad contó solo en parte | Demostrado con experimento, en música | Alta allí; media como analogía | [Salganik, Dodds y Watts, 2006](https://www.cs.toronto.edu/~bor/303s19/docs/salganik_dodds_watts.pdf) |
| En 90.000 videos de Snapchat se estimó la retención a partir del contenido, con correlación de 0,696 entre lo estimado y lo real. El estudio descarta las vistas como meta porque el sistema de recomendación las distorsiona | Demostrado, correlacional | Media: otra red, y solo videos con más de 2.000 vistas | [Li y otros, 30-09-2024](https://arxiv.org/html/2410.00289v1) |
| Con 1.588 videos, el mejor modelo falló de media un 63,38 % al estimar reproducciones | Demostrado, muestra pequeña | Media-baja | [Preprint, 02-01-2025](https://arxiv.org/html/2501.01422v1) |
| En YouTube, las vistas tempranas predicen bien las posteriores: correlación de 0,92 hacia el día 5 con las del día 30, en escala logarítmica | Demostrado con 7.146 videos de 2008 | Alta allí; baja para Shorts de hoy | [Szabo y Huberman, 04-11-2008](https://ar5iv.labs.arxiv.org/html/0811.0405) |

Lectura: **es más fácil prever cómo seguirá un video ya publicado que acertar antes de publicarlo.** Por eso importan las lecturas a edades fijas.

### 2.3 Duración

| Red | Dato | Tipo y límites | Certeza de la asociación |
|---|---|---|---|
| Instagram | Mediana de vistas: 4.700 (1-30 s), 8.564 (30-45 s), **10.374 (45-60 s)**, 9.790 (60-90 s), 8.000 (90-120 s), 9.000 (120-180 s) y 4.428 (más de 180 s) | Comercial. 9.771.822 reels de marcas, enero-junio de 2026. No controla quién publica qué duración ni da intervalos, y describe de forma incoherente el límite de seguidores. [Socialinsider, actualizado el 17-12-2026](https://www.socialinsider.io/blog/instagram-reels-length/) | Media |
| TikTok | Alcance mediano: 194 (5-10 s), 302 (30-60 s) y **432,5 (1-10 min)**. Tiempo mediano visto: 3,1 s, 6,9 s y 11,3 s | Comercial. 1,1 millones de videos. El texto asigna el 33,7 % de la muestra a dos tramos distintos. [Buffer, 17-03-2025](https://buffer.com/resources/longer-tiktoks-get-more-views-data/) | Media-baja |
| YouTube | No hay una duración ideal universal | Declarado. [Ayuda de YouTube](https://support.google.com/youtube/answer/16559651?hl=en) | Alta en la declaración |
| YouTube | El 53 % de 507 creadores dice que los Shorts de menos de 30 s son los que más vistas logran | Opinión: es una encuesta, no mide vistas. [Adobe, 24-06-2026](https://www.adobe.com/express/learn/blog/youtube-shorts-length-study) | Baja |

**No se puede concluir que alargar un video le dé más vistas.** Quien hace videos de un minuto puede tener más oficio, más público u otros temas. Además, cuanto más largo es el video, [menor es el porcentaje visto](https://arxiv.org/html/2410.00289v1): comparar porcentajes entre duraciones distintas también engaña.

### 2.4 Gancho y retención

- **La plataforma mide el comienzo.** Instagram ofrece el porcentaje de vistas que saltan el reel en los [primeros 3 segundos](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights.md), y YouTube el de veces que el público [se queda tras los segundos iniciales](https://support.google.com/youtube/answer/12220281?hl=en) (documentación sin fecha, leída el 20-12-2026). Certeza alta en que existen; que un gancho concreto *cause* más alcance no está demostrado.
- TikTok aconseja a anunciantes poner el [gancho en los primeros 6 segundos y la propuesta en los primeros 3](https://ads.tiktok.com/help/article/creative-best-practices?lang=en) (junio de 2025). Es un consejo para anuncios, sin estudio visible. Certeza baja para videos orgánicos.
- TikTok afirma que [más del 63 % de los videos con mayor tasa de clics](https://ads.tiktok.com/business/library/Auction_Ads_Creative_Tips.pdf) muestra su mensaje en los primeros 3 segundos (PDF sin fecha). No dice cuántos de los demás también lo hacen, así que no prueba una ventaja. Certeza baja.

Conclusión: el gancho es el criterio más razonable por lógica, porque sin él no hay retención. Su peso exacto es un juicio.

### 2.5 Cover, texto y hashtags

| Elemento | Qué se sabe | Certeza |
|---|---|---|
| Cover en Instagram | Su responsable le atribuye un efecto marginal: se ve sobre todo en Explorar y en el perfil. Declaración contada por [un tercero](https://www.lindseygamble.com/blog/cover-photos-for-reels-have-minimal-impact-according-to-instagram-head-adam-mosseri); la página muestra 16 de septiembre, sin año | Media-baja |
| Cover en YouTube Shorts | Un responsable de Shorts dijo que no compensa hacer miniaturas a medida. [TechCrunch, 25-08-2023](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/) | Media; antigua |
| Cover en TikTok | No encontramos fuente primaria ni estudio | Desconocido |
| Hashtags en Instagram | Máximo de cinco. Su responsable dijo en febrero de 2025 que «no funcionan» para aumentar el alcance; Instagram les reconoce algún papel en el descubrimiento. [Social Media Today, 18-12-2025](https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/) | Alta en el límite; media en el efecto |
| Hashtags en TikTok | TikTok los declara entre las señales. En el [estudio de 400 videos](https://ar5iv.labs.arxiv.org/html/2111.02452), usar uno en tendencia se asoció con ser viral | Media en que se usan; baja en que ayuden |
| Largo del texto en TikTok | En 741 videos de comedia de 14 creadores conocidos, un largo intermedio se asoció con más me gusta y compartidos, y los textos largos con menos comentarios. No mide vistas. [Tesis, Universidad de Essex, octubre de 2026](https://repository.essex.ac.uk/43953/1/phd_thesis_bai_20261005.pdf) | Media allí; baja fuera |

### 2.6 Hora y frecuencia

- **Hora en TikTok.** Buffer encuentra el mejor momento el domingo a las 9:00, con [7,1 millones de publicaciones](https://buffer.com/resources/best-time-to-post-on-tiktok/) (14-09-2026). Mide interacción, no vistas, y mezcla videos con fotos y texto. Certeza baja para un caso concreto.
- **Hora en Instagram.** Buffer señala el jueves a las 9:00, con [9,6 millones de publicaciones](https://buffer.com/de/resources/beste-zeit-instagram-posten) (21-01-2026). La misma página habla también de «más de 2 millones» y no separa los reels. Certeza baja.
- **Hora en YouTube.** El responsable de Shorts dijo que la hora [no es algo que haya que optimizar](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/), salvo en noticias (25-08-2023). Certeza media.
- **Frecuencia en TikTok.** Comparando cada cuenta consigo misma, publicar 2-5 veces por semana se asoció con hasta un 17 % más de vistas por publicación que publicar una; 6-10, con un 29 %; 11 o más, con un 34 %. Son [11,4 millones de publicaciones](https://buffer.com/resources/how-often-should-you-post-on-tiktok/) (08-10-2025). Pero la mediana casi no cambia: 489, 506, 487 y 459. Lo que crece es el 10 % de mayor éxito: 3.722, 6.983, 10.092 y 14.401. Certeza media en la asociación, baja en la causa.
- **Frecuencia en Instagram.** Publicar 3-5 veces por semana se asoció con cerca de un 12 % más de alcance por publicación que hacerlo 1-2 veces, con [2,1 millones de publicaciones](https://buffer.com/resources/how-often-to-post-on-instagram/) (13-08-2025). Incluye fotos y carruseles. Certeza media-baja.
- **Contradicción.** El responsable de Shorts dijo en 2023 que la cantidad publicada no impulsa el resultado. Buffer vende una herramienta para publicar más. Quien publica más en una semana puede tener también mejores ideas esa semana.

## 3. Qué puede medir Frameback

### Hoy

Revisado en `publish.ts`, en el adaptador del proveedor y en PROTOCOL §9.16 y §10.11.

| Momento | Dato | Observación |
|---|---|---|
| Antes | Duración, tamaño de imagen y fotogramas por segundo | Requiere la herramienta de análisis de video instalada; si falta, desconocido |
| Antes | Tema, formato y estilo, y quién los puso | Pueden cambiar: hay que copiarlos al publicar |
| Antes | Texto, título, hashtags, cover, red, cuenta, fecha prevista, visibilidad y número de colaboradores | Texto y hashtags salen del registro firmado, sin duplicarlos |
| Después | Vistas, me gusta, comentarios, compartidos, guardados y tiempo medio | **YouTube solo entrega vistas, me gusta y comentarios.** Un hueco es «no disponible», nunca cero |
| Después | Hora real de salida y hora de la lectura | Permiten calcular la edad |

Hoy solo se conserva la última lectura. Guardar la historia es BL-152.

### Con trabajo adicional

- **Más datos del proveedor.** Su [especificación pública](https://zernio.com/openapi-v2.json) (versión 2.20261220, leída el 20-12-2026) describe lecturas pasadas (`include=samples`), alcance, seguidores conseguidos, porcentaje que salta, porcentaje que completa y, solo en TikTok y Facebook, la curva de retención. También marca algunas publicaciones promocionadas. **Frameback no los usa y no se probaron con una cuenta real**: falta saber qué red entrega cada uno. Si las lecturas pasadas funcionan, quizá se recupere parte de la historia.
- **Análisis del archivo:** sonido presente y volumen, bordes, marcas de agua, cantidad de texto en pantalla. Los cortes y las palabras de los primeros segundos solo se conocen hoy si el video trae su línea de tiempo.
- **Juicio de un agente** sobre gancho, claridad y motivo para compartir. Es una opinión: debe guardar quién la dio, con qué versión de los criterios y por qué. No conviene que evalúe el mismo agente que editó.

### No se puede saber

Los pesos del algoritmo, a quién se mostrará, qué más se publica ese día, si un tema se volverá tendencia y por qué una persona concreta siguió mirando. Tampoco qué habría pasado con otro cover u otra hora, salvo que se haga una prueba.

## 4. Qué es «éxito» y cómo comparar

### Las vistas no son equivalentes

| Red | Cómo cuenta una vista | Certeza |
|---|---|---|
| YouTube Shorts | Cada vez que empieza **o se repite**, sin tiempo mínimo, desde el [31-03-2025](https://support.google.com/youtube/answer/10059070?hl=en). La cuenta anterior se llama ahora «vistas con interacción». Desde el [24-08-2026](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/) contar desde el primer fotograma vale para todos los formatos | Alta |
| Instagram | [Número de veces que se reprodujo](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights.md). Meta [eliminó la métrica separada de repeticiones](https://creators.facebook.com/introducing-views-to-simplify-content) (14-11-2024), pero ninguna de las dos páginas aclara si la cifra las incluye | Media |
| TikTok | En anuncios, cada vez que empieza, [sin contar repeticiones](https://ads.tiktok.com/help/article/video-play?lang=en) (noviembre de 2025). No pudimos abrir la definición para videos orgánicos | Media en anuncios; baja en orgánico |

Por lo tanto: **no sumar ni ordenar vistas de redes distintas como si midieran lo mismo**, ni comparar Shorts de antes y después de un cambio de definición.

### Medida propuesta

> Resultado relativo = vistas del video a los 7 días ÷ mediana de vistas de tus videos anteriores, en la misma red y cuenta, también a los 7 días.

Ejemplo inventado: 1.200 vistas con una mediana propia de 800 dan 1,5, es decir, una vez y media lo habitual.

1. **Misma red, misma cuenta y misma edad.** Nunca un video de 2 días contra otro de 28.
2. **Mediana y no promedio:** un solo video viral infla el promedio.
3. **Solo videos anteriores**, hasta los últimos 20. El video no entra en su propia mediana.
4. **Menos de 5 anteriores: no se compara.** Entre 5 y 19: «referencia provisional».
5. **Edad real.** Si la lectura llegó tarde, se guarda su edad verdadera. Propuesta de tolerancia: 12 horas para la de 7 días. Instagram avisa de [retrasos de hasta 48 horas](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights.md), así que aun así habrá ruido.
6. **Fuera de la comparación:** videos privados, no listados o promocionados, si se sabe.
7. **Entre redes** se comparan los resultados relativos, no las vistas. «1,5 en TikTok y 0,8 en Instagram» tiene sentido; sumar sus vistas, no.

Los 7 días son una propuesta: dan tiempo a acumular vistas sin esperar un mes. La lectura de 28 días confirma y las de 1 y 3 días solo orientan.

**Medidas de apoyo, siempre por separado:** compartidos por vista y guardados por vista (Instagram y TikTok), y tiempo medio dividido por la duración. Este último puede superar el 100 % si hay repeticiones, y debe compararse entre videos de duración parecida. La tesis citada encuentra que me gusta, comentarios y compartidos responden a cosas distintas, lo que desaconseja fundirlos en un solo número.

## 5. Cuántos videos propios hacen falta

### Supuestos

- Las vistas se reparten de forma muy desigual, así que el cálculo usa su logaritmo y supone una forma de campana.
- **La dispersión propia (σ) no se conoce.** Se prueban tres valores: 0,8, 1,2 y 1,6. Con 1,2, un video del 10 % superior tiene unas 4,7 veces la mediana. Como referencia externa, en TikTok esa relación fue de 7,6 a 31,4 [según la frecuencia](https://buffer.com/resources/how-often-should-you-post-on-tiktok/), lo que daría σ de 1,6 a 2,7, pero mezcla cuentas distintas.
- Prueba de dos lados, 5 % de falsas alarmas y 80 % de capacidad de detectar la diferencia si existe.
- Videos independientes y dos grupos iguales. En la práctica el público y la cuenta cambian: los números reales serán **mayores**.

### Cálculo

> Videos por grupo = 2 × (1,96 + 0,84)² × σ² ÷ ln(razón)²

Para detectar el doble de vistas con σ = 1,2: 2 × 7,85 × 1,44 ÷ 0,48 ≈ 47,04, que se redondea hacia arriba a **48 por grupo, 96 en total**. Una simulación de 4.000 repeticiones con 47 por grupo detectó la diferencia el 79 % de las veces, coherente con el 80 % buscado.

| Diferencia real | σ = 0,8 | σ = 1,2 | σ = 1,6 |
|---|---|---|---|
| 1,25 veces | 202 | 454 | 808 |
| 1,5 veces | 62 | 138 | 245 |
| 2 veces | 21 | **48** | 84 |
| 3 veces | 9 | 19 | 34 |

*Videos por grupo, en una misma red y cuenta, para una sola pregunta. Los valores pequeños son aproximados.*

**Muchas preguntas a la vez.** Si se miran 10 características independientes que no influyen en nada, hay un 40 % de probabilidad de que alguna parezca importante (1 − 0,95¹⁰). Corregirlo con la regla de Bonferroni sube el caso central de 48 a **80 por grupo, 160 en total**. Si los grupos quedan 80/20, el caso central sin corregir pasa de 96 a unos 148.

**El mismo video en tres redes no son tres pruebas independientes:** comparte tema, gancho y edición.

### Qué decir según la cantidad

| Videos en la misma red y cuenta | Margen de la mediana propia | Diferencia mínima detectable entre dos mitades | Qué puede decir Frameback |
|---|---|---|---|
| 5 | Entre dividir y multiplicar por 3,7 | No tiene sentido calcularla | «Aún no hay datos para comparar.» Solo los números de cada video |
| 20 | Por 1,9 | 4,5 veces | «Referencia provisional.» Sin recomendaciones por tema, hora o formato |
| 50 | Por 1,5 | 2,6 veces | «Posible patrón, por confirmar», para una o dos preguntas elegidas antes |
| 100 | Por 1,3 | 2 veces, o 2,4 con 10 preguntas | «Patrón observado en tu cuenta», con su margen. Sigue sin ser una causa |

*Con σ = 1,2. El margen es un intervalo aproximado del 95 %; con 5 videos es muy tosco.*

Con unos 20 videos por red conviene medir la dispersión real y rehacer la tabla.

## 6. Cómo comprobar si el puntaje acierta

1. **Guardar la predicción antes de publicar**, sin poder cambiarla: puntaje, razones, versión de los criterios, fecha, datos desconocidos, red y cuenta. Si el video cambia, se crea otra y se conserva la anterior.
2. **Fijar antes la medida:** resultado relativo a 7 días, por red. La de 28 días es secundaria.
3. **Comparar con algo simple.** El puntaje debe ordenar los videos mejor que la mediana de tus últimos videos del mismo tema, o la general si no hay. Si una regla tan simple acierta igual, el puntaje sobra.
4. **Medir el orden**, no la cifra exacta: ¿los mejor puntuados quedaron más arriba? Se usa la correlación de Spearman: 0 es azar y 1 es orden perfecto.
5. **No ajustar y evaluar con los mismos videos.** Si cambian los pesos, la cuenta vuelve a cero para esa versión.

**Regla propuesta, por red y versión:**

| Publicaciones con predicción y lectura a 7 días | Decisión |
|---|---|
| Menos de 20 | No se evalúa. Siempre «sin comprobar» |
| 20 | Revisión de errores evidentes. Si la correlación es negativa, se ocultan los puntos y queda la lista de razones |
| 50 | **Se retira** si la correlación es 0,10 o menor, o si no supera a la regla simple. Sube a confiabilidad «media» si llega al menos a 0,29 y la supera. En medio: «no concluyente» |
| 100 | **Se retira** si no llega a 0,20 o no supera a la regla simple |

Los valores 0,29 y 0,20 son aproximadamente lo mínimo para descartar el azar con 50 y 100 videos. El 0,10 y los momentos de revisión son una elección nuestra. La prueba es modesta: un puntaje con una correlación real de 0,3 necesita **unos 85 a 90 videos** para detectarse con un 80 % de seguridad, y con 50 puede parecer inútil sin serlo. Retirarlo entonces es una decisión prudente, no la prueba de que no servía.

## 7. Riesgos

| Riesgo | Cómo se vería | Qué hacer |
|---|---|---|
| Seguir un puntaje que no predice | Se descartan buenos videos por un número | «Sin comprobar» visible, nunca bloquea, y regla de retiro |
| Profecía autocumplida | Los mejor puntuados salen a mejor hora y con más cuidado; luego el puntaje «acierta» | Guardar si el puntaje influyó. Decidir la hora aparte. Publicar 1 de cada 5 videos sin mirar el puntaje |
| Ver solo lo publicado | Los descartados no tienen resultado y nadie sabe si habrían funcionado | Publicar algunos con puntaje bajo y registrar los descartados |
| Optimizar lo fácil de medir | Se cuidan hashtags y hora y se olvida la idea | Hora y cover no suman puntos. Las razones van antes que el número |
| Contenido cada vez más igual | Siempre el mismo tema y duración | Reservar una parte a pruebas. No penalizar lo nuevo: «sin datos» no es «malo» |
| Vistas sin valor para el negocio | Más vistas, menos contactos útiles | El dueño define el éxito por proyecto |
| Cambios del algoritmo o de la definición | Una racha mala, o vistas que suben de golpe | Guardar fechas y versión. Reiniciar la comparación tras un cambio conocido |
| Falsa precisión | «73» parece exacto | Mostrar puntos evaluados, razones y confiabilidad |

## 8. Puntaje inicial propuesto

**Es una orientación para revisar el video, no una probabilidad de éxito.** Los pesos son una **propuesta de juicio**: ninguna fuente los respalda como cifras y no se derivan de los estudios citados.

| Criterio | Puntos | Qué se mira | Por qué está | De dónde sale |
|---|---|---|---|---|
| Gancho | 25 | En 3 segundos se entiende de qué va y hay un motivo para quedarse | Retención: señal declarada; efecto del gancho, sin demostrar | Juicio de agente o dueño |
| Motivo para compartir y claridad | 20 | Una sola idea, útil o reconocible, que alguien enviaría a otra persona | Envíos: señal declarada en Instagram | Juicio |
| Resultados propios parecidos | 20 | Videos anteriores del mismo tema o formato frente a la mediana propia | Lo más cercano a tu público | Historia. **Desconocido** con menos de 20 videos comparables en la cuenta o menos de 5 del mismo tema o formato |
| Ritmo y duración justificada | 15 | No sobra nada y la promesa se cumple. No hay una duración premiada | Tiempo de reproducción: señal declarada | Duración medida y juicio |
| Requisitos de la red | 15 | Vertical, buena resolución, con sonido, sin marca de agua ni bordes; hasta 5 hashtags en Instagram | Es lo mejor declarado, sobre todo en Instagram | Parte medible hoy, parte con trabajo adicional |
| Texto | 5 | Explica el video y no se alarga | Evidencia débil | Texto y juicio |
| Hora, día y cover | 0 | Se muestran como información | Evidencia débil o contradictoria | Registro de publicación |

### Cómo se muestra

Ejemplo inventado:

> **Revisión: 52 de 80 puntos evaluados** · 20 puntos desconocidos
> **Confiabilidad: baja, sin comprobar.** 0 predicciones verificadas y 6 videos propios en esta red.
> **A favor:** la idea se entiende en 2 segundos; formato vertical correcto.
> **A mejorar:** el cierre repite lo ya dicho.
> **No se sabe:** cómo rinde este tema en tu cuenta.

- **Lo desconocido no vale cero ni se completa con un promedio.** Sale del total evaluado y se nombra. El ejemplo dice «52 de 80», no «65 %».
- Con menos de 60 puntos evaluados no se muestra total, solo las razones.
- Dos videos con distinta cantidad de puntos evaluados no se ordenan entre sí por el total.
- **Confiabilidad:** *baja* hasta superar la prueba de 50 videos; *media* al superarla; *alta* solo si también supera la de 100 y se repite con videos nuevos. Cada red tiene la suya.
- El puntaje nunca bloquea, programa ni publica.

## 9. Decisiones para el dueño

### Decisión 1. Qué es «éxito»

- **Contexto:** sin una medida principal no se puede comprobar nada. Compartidos y guardados no llegan de YouTube, y hoy no se miden seguidores nuevos ni contactos.
- **Opciones:** (a) vistas relativas a tu mediana a los 7 días; (b) compartidos por vista; (c) una medida distinta por proyecto.
- **Recomendación:** (a) para todos, con compartidos y tiempo medio al lado. Si un proyecto busca contactos, se anotan a mano.
- **Si no decides:** se guardan todos los números, pero no se evalúa ningún puntaje.

### Decisión 2. Mostrar un puntaje antes de tener datos

- **Contexto:** hoy el puntaje reflejaría criterios y juicio, no resultados tuyos.
- **Opciones:** (a) puntos, razones y «sin comprobar»; (b) solo la lista de razones; (c) esperar a tener 50 videos por red.
- **Recomendación:** (a), porque permite guardar predicciones y aprender desde el primer video. Si crees que el número te va a condicionar, (b), guardando los puntos sin mostrarlos.
- **Si no decides:** BL-154 no empieza y se pierde la oportunidad de comprobar predicciones de lo que publiques mientras tanto.

### Decisión 3. Cuándo retirarlo

- **Contexto:** fijar la regla después de ver los resultados invita a justificar el puntaje.
- **Opciones:** (a) la regla de la sección 6, con revisión a los 50 y 100 videos por red; (b) esperar siempre a 100; (c) decidir sobre la marcha.
- **Recomendación:** (a).
- **Si no decides:** el puntaje queda «sin comprobar» de forma indefinida y no debería usarse para ordenar el calendario.

### Decisión 4. Cuánto espacio dejar a las pruebas

- **Contexto:** si solo se publica lo mejor puntuado, nunca se sabrá si el puntaje acierta y el contenido se irá pareciendo.
- **Opciones:** (a) 1 de cada 5 publicaciones elegida sin mirar el puntaje; (b) 1 de cada 10; (c) ninguna.
- **Recomendación:** (a). Es una proporción de juicio, no un cálculo.
- **Si no decides:** la propuesta de calendario (BL-155) no debería priorizar por puntaje.

### Decisión 5. Probar los datos adicionales del proveedor

- **Contexto:** podría haber lecturas pasadas, porcentaje que salta y alcance. La retención es más útil que las vistas para saber si falló el gancho. Solo está visto en la documentación.
- **Opciones:** (a) autorizar una consulta de solo lectura con tu cuenta, sin publicar nada; (b) seguir con los seis números actuales.
- **Recomendación:** (a), antes de construir el puntaje.
- **Si no decides:** se sigue con los seis números, y el gancho se juzga a ojo.

## 10. Para BL-152: qué guardar

Ya se adelantó al equipo que lo construye. **Al publicar:** red y cuenta; hora real en UTC, zona horaria y hora prevista; duración exacta y huella del archivo; tema, formato y estilo con su origen; cover propio, fotograma o ninguno; visibilidad; **solo el número** de colaboradores; si se publicó desde Frameback o se enlazó; versión y momento de la captura. Texto y hashtags se derivan del registro firmado si ya están ahí.

**En cada lectura:** edad prevista y real, hora del proveedor, hora de consulta, estado y los seis números, sin pisar lecturas anteriores.

Lo desconocido queda vacío. En videos ya publicados no se rellena con el valor actual, salvo que se marque como capturado después.

## 11. Qué no se pudo comprobar

- **Páginas que no abrieron:** la [ayuda de TikTok sobre recomendaciones](https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content) y la de [estadísticas](https://support.tiktok.com/en/using-tiktok/exploring-videos/analytics), que redirigen a una página sin contenido; el artículo académico [«Fifteen Seconds of Fame»](https://pure.psu.edu/en/publications/fifteen-seconds-of-fame-tiktok-and-the-supply-side-of-social-vide/) (acceso denegado); y una [tesis de la Universidad de Tartu](https://dspace.ut.ee/bitstreams/967b5e77-745e-4b25-9506-db62c00340a6/download) (sin respuesta). No se usa nada de ellas.
- **Declaraciones del responsable de Instagram:** leídas en medios, no en sus publicaciones originales.
- **TechCrunch:** se leyó a través de una herramienta de consulta que resume la página; la comprobación directa del texto fue rechazada por el sitio. Lo mismo vale, sin comprobación directa, para la encuesta de Adobe.
- **Dispersión real de las vistas del dueño:** no se consultó ninguna cuenta ni proyecto real. La sección 5 usa supuestos.
- **Datos adicionales del proveedor:** vistos solo en su especificación.
- **YouTube Shorts:** no encontramos un estudio reciente y grande de vistas por duración.
