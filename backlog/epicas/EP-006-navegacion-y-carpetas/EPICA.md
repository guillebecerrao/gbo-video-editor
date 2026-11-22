---
id: EP-006
titulo: "Arquitectura de información: navegación por pestañas en Frameback y estructura de carpetas del proyecto"
estado: aclarando
via: apuesta
acepta: "Guillermo"
creado: 2026-11-22
origen: "respuestas de Guillermo en EP-004 (pregunta 4) y EP-005 (pregunta 2), 2026-11-22"
spec: null
items: "— (se generan cuando la épica esté clara)"
resultado: "Guillermo encuentra en segundos, desde el teléfono o el Mac, la versión final y sus assets (covers, thumbnails, texto del post, subtítulos) y lo que está en proceso"
---

> Épica transversal: es la base de EP-002 (guion), EP-004 (assets de publicación) y EP-005 (remoto).

## Problema / intención

- Guillermo quiere que un agente diseñador analice y proponga la evolución de Frameback para soportar la revisión e iteración de más que el video: guion, covers/thumbnails, texto del post, y exploración de archivos (subir y bajar). Idea suya: un riel vertical a la izquierda con pestañas (video + guion; covers + texto del post; archivos).
- Revisar thumbnails "como si fueran un video" (`thumbnails_16x9_v13`) fue un invento del agente; nunca lo pidió ni lo usó.
- La carpeta `edit/` de cada proyecto es "una piscina de archivos". Hace falta una estructura plantilla pensada para que el usuario encuentre rápido: versiones y sobre todo la versión final, con covers/thumbnails y texto del post finales; y también los que están en proceso. El scaffold lo hace el agente mientras opera; lo mínimo al crear es `raw/`.
- Debe funcionar en escritorio y en el teléfono (EP-003).

## Preguntas abiertas

(las trae la propuesta del diseñador)

## Registro

- 2026-11-22 — creada a partir de las respuestas de Guillermo; se encarga una propuesta a un agente de diseño.
