---
id: EP-004
titulo: "Generar y gestionar thumbnails, covers y captions desde la interfaz"
estado: clara; ítems propuestos
via: apuesta
acepta: "Guillermo"
creado: 2026-11-21
origen: "pedido de Guillermo desde el uso real, 2026-11-21"
spec: backlog/epicas/EP-004-assets-publicacion/SPEC.md
items: "BL-057 a BL-063 (lote publicar-1); externo BL-064"
resultado: ""
---

> Épica: documento de intención y alcance. Los ítems (BL) atómicos la referencian con `padre: EP-004` y se generan cuando la épica está clara.
> Convertida el 2026-11-22 desde BL-024 (antes la épica se registraba como un BL de tipo épica).

## Problema / intención
Pedido de Guillermo (2026-11-21): que la interfaz incluya las interacciones y vistas para **generar y gestionar thumbnails, covers y captions**.
Evidencia de uso: el 2026-11-20 tenía corriendo `frameback watch review/thumbnails_16x9_v13` (ya revisa thumbnails en Frameback, hoy como si fueran un video).
Relación: la vista de guion (BL-023) comparte el mismo patrón (el agente produce, Frameback muestra y canaliza feedback).

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

Responde debajo de cada una con `R.- …`.

1. **¿Qué son los "captions"?** (a) los subtítulos del video (quemados o `.srt`), (b) el texto del post para publicar (Reels/TikTok/YouTube: copy, hashtags, título, descripción), o (c) ambos. Recomendación: (c), con vistas separadas.
R.- En este contexto me refería a las descripciones de texto que acompañan los archivos al subir una publicación (el texto del post). Pero al final del día la épica se trata de acceder a los archivos o assets necesarios para publicar. Eso incluye los subtitulos, covers, el video mismo, etc. Es para no tener que ir a buscarlos al
computador local y poder sacarlos desde frameback remoto. En otra spec (la BL-026), pedí que se repensara la estructura de carpetas para hacer esto más accesible desde la exploración cognitiva del usuario.
2. **¿Quién genera las variantes?** (a) le pides variantes al agente desde Frameback ("dame 3 covers más") y tú eliges, comparas y comentas; (b) Frameback genera algo él mismo (p. ej. elegir el frame del cover directamente en el video); (c) ambos. Recomendación: (c): el agente produce las variantes y Frameback deja además marcar un frame como candidato a cover.
R.- La primera versión la saca video-editor y frameback debería dejarme verla y hacerle comentarios/feedback para iterar en caso de ser necesario. Eso incluye pedir variantes. O la primera generación ya puede venir con variantes. La idea es que la interfaz ofrezca la experiencia de revisión e iteración de estos elementos (covers, scripts, etc).
3. **¿Qué formatos manejas por video?** Ej.: thumbnail 16:9 de YouTube, cover 9:16 de Reels/TikTok, cover 4:5 del feed. ¿Hay otros?
R.- Por ahora esos.
4. **¿Cómo comparas hoy los thumbnails?** (hoy los revisas en Frameback como si fueran un video: `thumbnails_16x9_v13`). ¿Qué te falta? Ej.: verlos lado a lado, verlos en tamaño real como en el feed, votar/elegir uno, comentar una región de la imagen.
R.- Nunca usé esa revisión como si fueran videos, fue un invento del agente, nunca lo pedí, nunca lo usé. Quiero que un agente designer haga el análisis y proponga una evolución del sitio pra permitir estas funcionalidades. Quizá un riel vertical a la izquierda que tenga pestañas diferentes para revisar video y guion, otra para covers y texto del post y otra para explorar archios, subir y bajar, etc. 
5. **¿Termina en Frameback o sigue hasta publicar?** ¿Elegir el cover y aprobar el texto deja todo listo para que tú publiques, o quieres que se publique desde ahí (conecta con BL-026)?
R.- Yo publico. Pero quizá más adelante le integre la publicación.
## Alcance aclarado (2026-11-22)

**Dentro (lote `publicar-1`, ver `SPEC.md`):**
- Sección **Publicar** del marco de EP-006: revisar e iterar covers/thumbnails (16:9, 9:16, 4:5) y el texto del post con el mismo patrón que el video.
- Anclas: región de imagen sobre una variante y fragmento de texto del post, **reutilizando `Anchor.target` de EP-002** (kinds nuevos `image` y `copy`; no se crea otro tipo de ancla).
- Contador de versiones propio por artefacto; variantes lado a lado; vista a tamaño de feed; elegir variante; pedir variantes al agente.
- Paquete de publicación (estado por artefacto + bajar zip de los finales). "Final" por artefacto con *Aprobar como final* de EP-006.
- Superficie del agente (CLI/MCP) y seguridad/ataques antes de push.

**Fuera:** publicar desde Frameback (Guillermo publica); que Frameback genere imágenes o texto; elegir un frame del video como cover; subtítulos como objeto de revisión propio (se bajan como archivo junto al video); propuestas antes/después en el texto (se reutilizará EP-002 S10 más adelante).

**Dependencias:** EP-006 (BL-043 contratos, BL-044 índice, BL-046 marco, BL-051 final); EP-002 (BL-041 toca `schema.ts`: P1 va después). Externo a gbo-video: BL-064.

## Registro

- 2026-11-21 — creado (pedido de Guillermo desde el uso real, 2026-11-21).
- 2026-11-22 — alcance aclarado con las respuestas `R.-` y las decisiones de EP-006; spec v0.1 y corte en 7 ítems BL-057..BL-063 (lote `publicar-1`, propuestos) + externo BL-064.
