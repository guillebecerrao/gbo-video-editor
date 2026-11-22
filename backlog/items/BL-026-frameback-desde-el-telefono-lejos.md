---
id: BL-026
titulo: "Frameback desde el teléfono lejos del Mac: acceso estable y material para reels on the go"
tipo: epica
via: apuesta
acepta: "Guillermo"
padre: null
estado: descartado
creado: 2026-11-21
actualizado: 2026-11-22
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo, 2026-11-21", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: borrador, fecha: 2026-11-21T22:17}
  - {estado: descartado, fecha: 2026-11-22T10:32, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
---

## Problema / intención
Guillermo (2026-11-21): el Mac queda en la oficina y desde el teléfono solo llega por Tailscale. Hoy, para abrir una revisión en el teléfono, copia la URL desde remote control de Claude Code (no hay QR posible ni pantalla compartida). Quiere una épica grande "ahora o pronto" para trabajar desde el teléfono lejos del Mac.
Uso esperado: editar reels on the go (fotos y videos cortos para componer un reel) y entrevistas grabadas en la calle.
Por aclarar: acceso estable (link que sobrevive reinicios, lista de revisiones abiertas, revocable); ¿subir material desde el teléfono para que el agente componga? ¿iniciar o pedir una edición desde el teléfono? Seguridad: todo lo que abre Frameback a la red pasa revisión y pruebas de ataque.

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

Responde debajo de cada una con `R.- …`.

1. **Punto de entrada en el teléfono.** ¿Te sirve una página fija de Frameback (guardada en la pantalla de inicio) que liste proyectos y revisiones del Mac, o prefieres hacerlo todo conversando con Claude por remote control y que Frameback sea solo para revisar? Recomendación: ambos, con la página fija como base.
R.- Fija como base es lo ideal sin duda. Remote control es fallback por si algo falla o si necesito un caso de uso no considerado. Me permitirá además cambiarme de proyecto y explorar archivos (aunq quizá esto es de otra epica).
2. **Crear proyecto y subir material.** ¿Dónde viven los proyectos nuevos? (ej. `video-creation/Builderia/General/<Proyecto>`). ¿Qué estructura mínima (raw/, edit/)? ¿Subes desde el carrete del teléfono fotos y videos de varios minutos (pesados)? ¿Por Tailscale basta o hay casos sin él?
R.- Sí, ahí está bien que los proyectos vivan en alguna parte dentro de la prioridad video-creation. Igual debería dejarme crear un subcarpeta dentro de 
video-creation/folder1/subfolder/.... típica interacción cuando uno va a guardar un archivo, pero para elegir donde vivirá el nuevo proyecto.
La estructura mínima es el raw, después Claude va haciendo el scaffold mientras opera. Sí pienso que hay que replantear ahora una estructura template más ordenada, mejor pensada. En edit hoy hay caos, es una piscina de archivos.
Hay que pensarlo para que el usuario pueda encontrar rápido las cosas, principalmente: versiones y especialmente la versión final, con los covers/thumbnails y captions(descripción) finales; también los covers, thumbnials y captions en proceso.
3. **"Levantar el orquestador".** ¿Te imaginas que al crear el proyecto se abra solo una sesión de Claude Code con gbo-video en esa carpeta (que luego controlas por remote control), o que tú la abras y Frameback solo le pase el contexto? Lanzar sesiones desde la red es lo más delicado en seguridad.
R.- Es un punto delicado. Como usuario ideal que se lance cuando creo un nuevo proeycto, pero la seguridad es primero. En el peor de los casos, puedo usar el mac que ando trayendo siempre para usar "compartir pantalla" nativo de apple, para controlar el mac de la oficina (el que corre el orquestador de video-editor y frameback), 
pero sólo me quedaría el paso de abrir claude en un terminal en esa carpeta y lanzar el orquestador. Agrega fricción, pero es una opción. Lo bueno es que no tengo que hacer el scaffold, ni hacer el transfer de los videos del teléfono al mac que ando trayendo y luego de ese mac al otro por compartir pantalla. 
Porque además, puedo ir subiendo poco a poco en la medida que los voy generando. 
4. **Traer el video final al teléfono.** ¿Descargarlo al carrete (para publicarlo tú desde la app de Instagram/TikTok) es suficiente, o quieres publicar directo desde Frameback?
R.- Por ahora descargarlo al carrete.
5. **Contexto que le das al agente desde el teléfono.** ¿Texto escrito, notas de voz, el guion, links? ¿Algo más?
R.- Todo eso. quizá alguna vez suba un pdf para que muestre algunas páginas específicas, pero sólo proyectando.
6. **Prioridad.** ¿Va antes o después de la vista de guion (EP-002) y de thumbnails/covers (BL-024)?
R.- Decidelo tu en función de opmitimizar el desarrollo. 

## Registro

- 2026-11-21 — creado (pedido de Guillermo, 2026-11-21).
- 2026-11-21 — alcance según Guillermo: desde el teléfono (1) pedir un proyecto nuevo, que crea su carpeta en el Mac; (2) subir fotos y videos, que quedan en `raw/` de ese proyecto; (3) pasarle contexto; (4) que se levante un orquestador con gbo-video y Frameback para hacer el ciclo de edición y revisión; (5) traer el video final exportado al teléfono; (6) publicarlo, con cover y texto de publicación (conecta con BL-024).
  - Nota del orquestador para refinar: "levantar un orquestador" implica lanzar sesiones de agente en el Mac desde la red; puede apoyarse en remote control / sesiones de Claude Code en vez de que Frameback ejecute agentes. Requiere revisión de seguridad fuerte (subida de archivos, ejecución remota).
- 2026-11-22 — convertido en documento de épica: `backlog/epicas/EP-005-remoto/EPICA.md` (EP-005). Este BL queda descartado; la épica vive allí.
