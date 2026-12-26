---
id: BL-181
titulo: "Release 0.3.0 de Frameback"
tipo: chore
via: mantenimiento
acepta: "Revisión de seguridad sin hallazgos altos ni medios abiertos; pruebas en Linux y Docker; README explica las versiones en vivo; paquete instalado desde cero; nada privado en el repo ni en el paquete"
padre: null
estado: en-curso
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
trazabilidad: {objetivo: null, origen: "Guillermo, 2026-12-25: aprobó prepararla, sin subir ni publicar hasta su confirmación", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: en-curso, fecha: 2026-12-25T23:21}
---

## Problema / intención

## Resultado esperado

## Criterios de aceptación

- [ ]

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-12-25 — creado (Guillermo, 2026-12-25: aprobó prepararla, sin subir ni publicar hasta su confirmación).
- 2026-12-25 — cuatro frentes: seguridad de versiones en vivo, seguridad del resto, Linux/Docker/CI, documentación. Revisión del resto entregada: publicar después de corregir. Medio: el enlace de revisor alcanzaba las grabaciones completas de un multicámara (código posterior a la 0.2.0, nunca publicado). Decisión: un revisor ve solo el corte, nunca los originales. En arreglo en release/security.
- 2026-12-25 — historial: Guillermo acepta dejarlo como está mientras no tenga comentarios suyos sobre videos. Revisado: no los hay. Nombres de proyectos quitados de los archivos actuales.
- 2026-12-25 — revisión de versiones en vivo: publicar después de corregir. Alto: pedidos simultáneos de segmentos pueden cerrar el servidor. Medio: una aprobación podía congelar un manifiesto reescrito en ese instante. En arreglo en release/live-fixes; lo que ve un revisor, en release/security.
- 2026-12-25 — documentación escrita en release/docs (versión 0.3.0, README con versiones en vivo, changelog, protocolo). Falta: versión mínima de ffmpeg y repetir cli.test (8 fallos con el Mac cargado, sin confirmar la causa) y server.test.
- 2026-12-25 23:36 — pruebas pesadas en pausa hasta que la sesión del episodio avise que terminó el render final. Al retomar: arreglos probados con los ataques, unir las cuatro ramas en release/0.3.0, suite completa, smoke, paquete desde cero, Linux y Docker.
- 2026-12-25 — release/linux-ci (8c817f2, 25a7591, d3f5b30): CI en la raíz del repo, gráficos largos en ffmpeg anterior al 7 y pruebas de uniones omitidas sin `noise=drop`. **Sin probar.** En Linux solo pasaron npm ci y typecheck. Al retomar: comprobar si ffmpeg 6.1 y 7.1 traen `noise=drop` antes de cambiar la imagen de Docker. Limpiar después: imagen fb030-ci22 (2 GB) y la carpeta scratchpad/fb030.
- 2026-12-25 — las cuatro ramas unidas en release/0.3.0 (worktree frameback-030), con los choques de live.ts y live.test.ts resueltos. **Nada probado aún.** Al terminar el render: typecheck, build, smoke, suite en dos mitades, ataques de las dos revisiones contra la versión unida, página de revisor en navegador, Linux y Docker, paquete desde cero. Por decidir: un `review/` enlazado fuera del proyecto en videos normales (leído en el código, sin reproducir); rechazarlo podría afectar a quien lo enlaza a propósito.
- 2026-12-25 — Guillermo (antes de dormir): al terminar la v08, hacer las pruebas que faltan y todo lo necesario para que mañana pueda publicar el par (skill y editor); si queda algo suyo, esperarlo con resumen breve, consideraciones y accionables. No dio permiso para instalar en 4749, subir a GitHub ni publicar en npm: se le propone en la mañana.
