# Cómo explicar Frameback

> Material bruto. Texto que generó Claude Code (consulta `btw`) cuando Guillermo preguntó cómo explicar Frameback. Guillermo lo guardó el 2026-11-22. Pendiente de procesar con `bibliotecario-evidencia` (ficha EV-NNN).

Frameback no es una skill: es una herramienta de software, un programa de línea de comandos publicado en npm (`npm i -g frameback` o `npx frameback`). Tiene tres partes:

1. **Una interfaz web local de revisión.** `frameback open video.mp4` levanta un servidor en tu Mac y abre en el navegador el video con su línea de tiempo y un panel de comentarios. Ahí dejas feedback anclado a un frame, un rango, una región del cuadro, un corte o una palabra del transcript. Con `--share tailscale` lo abres desde otro computador o desde el teléfono.
2. **Un protocolo en archivos.** Cada revisión queda en una carpeta junto al video (`review/<nombre>/`), con un JSON por comentario y un registro de eventos. Cualquier agente lo lee y lo escribe: `frameback watch` le avisa en tiempo real de cada comentario, y `frameback update` / `reply` le sirven para responder, marcar estados y proponer cambios.
3. **Un servidor MCP opcional,** para que un agente como Claude use Frameback con herramientas nativas en vez de la CLI.

**La relación con gbo-video:** gbo-video sí es una skill, y es la que edita (corta, subtitula, renderiza). Frameback es la herramienta con la que tú revisas lo que esa skill produce y le devuelves feedback preciso, mientras el agente sigue trabajando. Son independientes: gbo-video funciona sin Frameback, y Frameback sirve con cualquier agente que siga su protocolo.

**Cómo explicarlo en una frase:**

> "Frameback es un revisor de video local, open source, para edición con agentes de IA: en vez de explicarle al agente por chat 'en el segundo 12 el corte entra tarde', marcas ese frame y comentas ahí mismo; el agente recibe el comentario al instante, lo aplica y te entrega la versión siguiente."

**Si te preguntan "¿es como Frame.io?":** sí, pero local, gratis, y pensado para que quien recibe el feedback sea un agente y no un editor humano. Por eso cada comentario es un dato estructurado que el agente puede ejecutar, no solo leer.
