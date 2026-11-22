---
id: EP-004
titulo: "Generar y gestionar thumbnails, covers y captions desde la interfaz"
estado: aclarando
via: apuesta
acepta: "Guillermo"
creado: 2026-11-21
origen: "pedido de Guillermo desde el uso real, 2026-11-21"
spec: null
items: "— (se generan cuando la épica esté clara)"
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
## Registro

- 2026-11-21 — creado (pedido de Guillermo desde el uso real, 2026-11-21).
