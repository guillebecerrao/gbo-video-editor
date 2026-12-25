---
id: BL-178
titulo: "Pequeños desfases de audio en las uniones de la versión en vivo"
tipo: fix
via: mantenimiento
acepta: null
padre: null
estado: propuesto
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Hallazgo del agente del motor al construir BL-174, 2026-12-25", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T17:34}
---

## Problema / intención

Dos efectos anteriores a las pistas de audio, medidos comparando tramos con una pasada completa. Nadie ha reportado oírlos.

- **Audio único en m4a, mp3 o aac:** al empezar a leer a mitad de archivo, ffmpeg arranca en el paquete siguiente (hasta unos 21 ms) y la cadena lo ignora. Las pistas de BL-174 ya lo corrigen; el audio único quedó igual a propósito.
- **Unión entre dos corridas del motor:** cada una empieza con el relleno del codificador AAC y sus tiempos se solapan unos 20 a 30 ms con la anterior. La suma antes de codificar es exacta. Afecta a pistas y a audio único.

## Resultado esperado

Uniones que no se oyen, en Safari y en Chrome.

## Criterios de aceptación

- [ ] Escuchar en un iPhone real y en el Mac una versión con música continua, con y sin saltos, y decidir si se oye algo.
- [ ] Si se oye: el audio decodificado de dos corridas seguidas coincide con el de una sola.

## Fuera de alcance

El render final: no pasa por este motor.

## Registro

- 2026-12-25 — creado (Hallazgo del agente del motor al construir BL-174, 2026-12-25).
