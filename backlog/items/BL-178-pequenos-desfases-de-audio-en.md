---
id: BL-178
titulo: "Pequeños desfases de audio en las uniones de la versión en vivo"
tipo: fix
via: mantenimiento
acepta: null
padre: null
estado: en-validacion
creado: 2026-12-25
actualizado: 2026-12-25
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "sonnet", worktree: "../frameback-motor", rama: "feat/audio-tracks"}
lote: null
trazabilidad: {objetivo: null, origen: "Hallazgo del agente del motor al construir BL-174, 2026-12-25", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-12-25T17:34}
  - {estado: aprobado, fecha: 2026-12-25T17:40, por: "Guillermo (dueño de gbo-video, antes gbo-style)"}
  - {estado: en-curso, fecha: 2026-12-25T17:40}
  - {estado: en-revision, fecha: 2026-12-25T21:00}
  - {estado: en-validacion, fecha: 2026-12-25T21:00}
---

## Problema / intención

Dos efectos anteriores a las pistas de audio, medidos comparando tramos con una pasada completa. Nadie ha reportado oírlos, pero con música continua importan más.

- **Audio único en m4a, mp3 o aac:** al empezar a leer a mitad de archivo, ffmpeg arranca en el paquete siguiente (hasta unos 21 ms) y la cadena lo ignora. Las pistas de BL-174 ya lo corrigen; el audio único quedó igual a propósito.
- **Unión entre dos corridas del motor:** cada una empieza con el relleno del codificador AAC y sus tiempos se solapan unos 20 a 30 ms con la anterior. La suma antes de codificar es exacta. Afecta a pistas y a audio único.

## Resultado esperado

Uniones que no se oyen, en Safari y en Chrome.

## Criterios de aceptación

- [ ] Escuchar en un iPhone real y en el Mac una versión con música continua, con y sin saltos, y decidir si se oye algo.
- [ ] Los paquetes de audio de una versión entera no se solapan ni dejan huecos en las uniones entre corridas, y el audio decodificado coincide con el de una sola pasada.

## Fuera de alcance

El render final: no pasa por este motor.

## Registro

- 2026-12-25 — creado (Hallazgo del agente del motor al construir BL-174, 2026-12-25).
- 2026-12-25 — medido en una versión de prueba de 90 s con música continua: en cada unión entre corridas (4, 16, 28… s) hay 32 ms de audio repetido (53 ms en la primera). Se corrige antes de entregar las pistas.
- 2026-12-25 — corregido en feat/audio-tracks (a322c2b): 90 s sin solapes ni huecos, también empezando en el segundo 50. Mismo video y misma velocidad. En curso: una pista mono sonaba 3 dB más baja que en la mezcla de referencia, y comprobar que Safari muestra el cuadro exacto. Falta escucharlo en un iPhone real.
- 2026-12-25 — mono a ambos canales sin perder 3 dB, y de paso corregidos cuadros corridos 1 a 2 en las versiones en vivo: 27 de 27 posiciones exactas en WebKit y Chrome (la build instalada daba 9 y 11 de 27). Integrado en main local (bcc2360), sin instalar. Falta escucharlo en Safari e iPhone reales.
- 2026-12-25 — comprobado por la sesión de la skill contra un Frameback aparte: 90 s sin desfase ni deriva, ganancia relativa de -0,03 dB frente a la mezcla de referencia y sin repeticiones en las uniones. Falta oírlo en Safari e iPhone reales.
