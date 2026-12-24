---
id: BL-159
titulo: "Bajos de la tanda del 2026-12-20: CLI anterior, lecturas por agente, subtítulos al aprobar y botón en una final cambiada"
tipo: chore
via: mantenimiento
acepta: "Cada punto queda resuelto o descartado con su motivo"
padre: null
estado: propuesto
creado: 2026-12-20
actualizado: 2026-12-20
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Revisión de BL-152, 156 y 158, 2026-12-20", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-20T16:11}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-20 — creado (Revisión de BL-152, 156 y 158, 2026-12-20).

## Puntos

- La CLI anterior puede cerrar mensajes que no leyó, y su `reply` borra `seenMessages`. Se resuelve con la actualización; evaluar si hace falta rechazarla.
- Lo entregado se anota por revisión, no por agente: con dos agentes, lo que lee uno cuenta como leído para el otro.
- El `.srt` que se copia con un video aprobado no se compara con lo visto.
- En una versión ya final y no reabierta, la página no muestra el botón de aprobar aunque su archivo cambie.
- En videos de más de 32 MB, un cambio solo de permisos ya se considera un cambio del archivo.
- Un cover que el navegador no puede mostrar (HEIC en Chrome) no se puede aprobar desde la interfaz.
- `--seen-revision` acepta un número mayor que la revisión actual y taparía ediciones futuras.
- Un agente que solo usa `watch`, o `list` sin `--json`, no recibe aviso de una edición del dueño.
- La foto de características deja la duración vacía, también en piezas publicadas desde Frameback con su sha256 conocido.
- La página vieja puede recargarse sola durante una subida o con campos sin guardar (revisión de BL-161, 2026-12-24): se corrige antes de instalar. Bajos aceptados: un revisor con enlace ve nombres de carriles que el dueño no había cargado; se siguen enlaces simbólicos al leer carriles (como al abrir); un archivo de edición enorme cuesta memoria una vez por cambio.
- Las pruebas de discos reales (`archive.disks.test.ts`) fallan si corren a la vez que otra carga de discos o pruebas pesadas; solas pasan (2026-12-24).
- BL-164: una clave mal escrita (`"Quality": "draft"`) se trata como alta sin aviso; reabrir el final anterior durante una entrega no cancela el pedido del borrador (aceptado: esa aprobación seguía viva). 2026-12-24.
- BL-164: un GET local del bundle cuenta como abierto (local = dueño); en archivos de más de 32 MB el token es de estadística, no de contenido. 2026-12-24.
