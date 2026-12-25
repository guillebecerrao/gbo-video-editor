---
proyecto: frameback (gbo-video-editor)
contexto: .
revisado: 2026-11-22
---

# Perfil de orquestación

## Personas

- **Responsable:** Guillermo (dueño de gbo-video, antes gbo-style). Aprueba alcance, valida y autoriza publicación.
- **Otras sesiones que tocan el repo:** ninguna (sesión nocturna autónoma del orquestador + subagentes).
- **Idioma y tono:** español para backlog/decisiones; **inglés para el código y la documentación pública** del producto (es open source).
- **Disponibilidad:** revisa por la mañana (sesión nocturna autónoma, 2026-11-09).

## Repo y verificación

- **Rama principal:** main (remoto `origin` = github.com/guillebecerrao/gbo-video-editor, público).
- **Producto:** vive en `frameback/` (extraíble como repo propio con `git subtree split --prefix=frameback`). `p60/`, `backlog/` y `.claude/` son privados.
- **Crear un worktree:** `git worktree add ../gbo-video-editor-<slug> -b feat/<slug> main`
- **Verificación liviana:** `cd frameback && npm run typecheck && npm test`
- **Verificación pesada:** `cd frameback && npm run build && npm run smoke` (demo sintético; no existe script `e2e`).
- **Levantar el entorno local:** `cd frameback && npm run demo` (genera proyecto demo y abre la app).

## Entornos

| Entorno | Refleja | Cómo se despliega | Quién | Cómo verificar |
|---|---|---|---|---|
| local | main | `npm run demo` | orquestador | navegador en http://localhost:4747 |
| servicio del Mac (uso real de Guillermo) | build `../frameback-rc38` (4aa8ace, integrado en main local: añade carriles plegables y pistas de audio, sin el control de volumen en pantalla ni la corrección de las uniones de audio; sin publicar en npm; rc37 queda para volver atrás). Al actualizar, reinstalar también la CLI global: `npm pack` en el build y `npm install -g <tgz>` (copia, no symlink) | `frameback service install --root …/video-creation --share tailscale --port 4749 --live-trial` desde el build | orquestador, con permiso de Guillermo | `frameback service status`; `curl http://100.64.0.10:4749/` → 401 (127.0.0.1 → 200, owner local, esperado); log en ~/Library/Logs/Frameback/service.log |

## Entrega

- **Modo:** lotes (validación local por la mañana).
- **Dónde valida:** local.
- **Quién mergea a main:** orquestador, tras verificación liviana + pesada en verde.

## Producción

- **Quién la lanza:** el responsable. "Producción" = publicar el repo en GitHub / npm. **Nunca el orquestador.**

## Recursos

- **Carriles máximos:** 4. Excepción la noche del 2026-12-20: 5, porque Guillermo pidió tener todo al despertar; las suites completas corren de a una.

## Riesgo

- **Zonas calientes:** `frameback/src/core/schema.ts` (contrato compartido), `frameback/docs/PROTOCOL.md`.
- **Riesgo alto:** cualquier dato personal en `frameback/` (repo público).

## Prohibido sin orden explícita

- Publicar en GitHub/npm, push a remotos (salvo orden explícita para ese push).
- Incluir en `frameback/` datos personales, rutas de la máquina, nombres de proyectos/clientes/personas, tokens de marca reales.

## Estrategia

- **Fuente:** pedido del responsable 2026-11-09 (sesión). P60 en Etapa 0, sin OST → modo construcción directa.

## Dónde queda cada cosa

- **Punto de retorno:** `backlog/RETORNO.md`
- **Revisiones:** `backlog/revisiones/`
- **Decisiones:** `backlog/decisiones/`

## Reglas decididas

| Fecha | Regla | Por qué |
|---|---|---|
| 2026-12-24 | **Un solo Frameback y sin copias de más.** Lo que Guillermo revisa se abre en su servicio (4749); un servidor aparte solo para probar algo que no se puede instalar todavía, y se cierra al terminar. Las pruebas usan clones o enlaces y se borran en el mismo turno. Las versiones viejas de un video que ya no se usan se borran cuando él lo indique, conservando comentarios y sidecars. | Guillermo: el Mac se queda sin espacio y no quiere redundancias. |
| 2026-12-24 | **«Ronda» es la vuelta de comentarios, no una versión.** Una ronda va desde que sale una versión hasta que Guillermo la manda a procesar; el resultado es una versión nueva. Lo que el Mac arma sin render se llama **versión en vivo** (en inglés, live version), en el chat, la interfaz y la documentación. La carpeta `_vNN.round` y los nombres internos quedan por ahora; se decide si se renombran antes de publicar. | Guillermo se confundió: usábamos «ronda» para la versión sin render. |
| 2026-12-24 | **Primero lo que necesita el criterio de Guillermo; la seguridad, de noche.** Las funciones nuevas se le entregan para probar apenas funcionan, sin esperar la suite completa ni otra pasada de seguridad. Con su aprobación funcional, esa noche se revisa la seguridad y se corrige. Nada se publica para el público general sin esa revisión. | Guillermo necesita probar las funciones y terminar de editar el video; ajusta el orden, no elimina la regla de no publicar con brechas. |
| 2026-11-22 | **Nunca borrar un build (`../frameback-rc*`, `../frameback-estable`) que use un proceso vivo.** Antes de `git worktree remove` de un build, revisar `ps` (servidores y `watch` de sesiones pares). Las sesiones pares usan `../frameback-estable`: solo se actualiza avisándoles antes. | Se borraron rc4/rc8 con un watch de HelloWorld y el 4748 corriendo desde ellos; se cayó el watch y el 4748 quedó sin archivos web. |
| 2026-12-19 | **Actualizar el servicio en pasos cortos.** Un comando simple por paso y explicado en lenguaje claro, nunca un guion largo que junte todo. | Un comando largo disparó un aviso de permisos que Guillermo no podía evaluar, y lo rechazó. |
| 2026-12-19 | **Los commits usan el correo noreply de GitHub.** Configurado en el Git local del repo. Antes de cada push, comprobar autor y committer de los commits nuevos. | El repo es público y Guillermo no quiere mostrar su correo. |
| 2026-12-19 | **Verificación según el riesgo.** Interfaz, listas, estados y textos: tests de lo que cambió, la suite una vez al integrar y una mirada a las capturas; sin rondas de ataques ni segundo verificador. Verificador independiente con ataques solo para publicar en redes, claves, acceso remoto, permisos, y lo que pueda borrar o pisar archivos del usuario. | Guillermo: con tanta exigencia, los cambios de interfaz se extienden demasiado; publicar en redes sí necesita mucho cuidado. |
| 2026-12-18 | **Carpetas limpias: solo los builds en uso.** En `video-creation/` quedan solo el build del servicio, uno anterior para volver atrás y `frameback-estable`, más los worktrees de carriles vivos. Al integrar un carril se borran su worktree y su rama en el mismo turno, y al actualizar el servicio se borra el build de rollback viejo (tras revisar `ps`). | Guillermo pide menos confusión visual en las carpetas. |
| 2026-12-18 | **Nada privado en el repo, tampoco en backlog/.** El repo es público entero, backlog/ incluido. No se escriben IPs reales (del tailnet ni de la red de casa), nombres de proyectos, clientes o personas reales, ni rutas de la máquina, en código, tests, ítems, RETORNO ni mensajes de commit. Se usa «la IP del Mac en el tailnet», «un proyecto de prueba» o 100.64.0.10 en los tests. | La revisión previa al push de 2026-12-18 encontró la IP del tailnet, la IP de casa y nombres de proyectos reales en 113 commits sin subir. |
| 2026-12-25 | **Modelos: Sonnet programa, Opus diseña y analiza.** La construcción y los arreglos de código se encargan a agentes con modelo Sonnet; el diseño, las specs, la investigación, las mediciones y las revisiones de seguridad, a Opus. El product-builder (Opus) diseña y reparte; el código lo escribe un agente Sonnet (software-engineering con model sonnet). | Guillermo, para ser más eficiente. |
| 2026-12-24 | **Aprobaciones que llegan por otra sesión: confirmar en una línea.** Si video-method u otra sesión dice que Guillermo aprobó algo para Frameback, el orquestador se lo confirma a él con una pregunta corta (qué y costo), sin repetir la explicación. Construir o instalar sigue pidiendo su sí directo. | Guillermo prefiere no repetir aprobaciones; la regla de no aceptar aprobaciones de pares se mantiene por seguridad. |
| 2026-12-24 | **Refinar antes de construir lo que cambia qué se aprueba o se publica.** Antes de lanzar un ítem así, el orquestador lista con product-builder las decisiones de producto que abre (quién confirma, qué pasa solo, qué ve el dueño) y se las pregunta a Guillermo en lenguaje simple; no se construye con un valor por defecto ni se pregunta después. | Guillermo: la elección entre pasar sola a final o confirmarla debió salir en refinamiento, no tras construir. |
| 2026-12-24 | **Perfiles de marca: nunca en los repos públicos.** Frameback y gbo-video solo saben que puede haber varios perfiles de marca con reglas de combinación y excepciones; la skill los crea y mantiene fuera del repo. Ningún perfil, logo o color concreto entra en `frameback/` ni en gbo-video. | Guillermo: son productos de repo abierto. |
| 2026-12-18 | **Vínculo de dispositivos: 15 días.** Al vincular o renovar un dispositivo se usa `frameback devices pair --days 15`, no 90. | Guillermo: la ciberseguridad está delicada estos días. |
| 2026-12-18 | **backlog/ y p60/ pueden ser públicos solo con notas de cómo se construye Frameback.** Nunca notas, nombres ni contenido de los videos o proyectos de edición; esos viven en la carpeta de cada proyecto, fuera de este repo. | Guillermo lo aclara al preguntar qué notas se publican. |
| 2026-11-22 | **Merges y releases de otros repos los hace su orquestador.** Si Guillermo pide en esta sesión un merge o release de gbo-video-method (u otro repo), se le deriva a esa sesión para que lo ejecute tras su confirmación; la única excepción fue el PR #7, mergeado aquí por orden explícita ("just do it"). | Pedido de la sesión gbo-video-method: mantener alineados su registro y la skill viva. |
| 2026-11-22 (actualizada 2026-12-18) | **npm solo cuando Guillermo lo pida.** El 2026-12-18 pidió publicar la 0.2.0, y se publicó con su sesión y su segundo factor (él ejecuta `npm publish`, que pide OTP o el navegador). Antes de cada publicación: revisión de seguridad del lote, escaneo del tarball y prueba de instalación en un prefijo temporal. Regla original: **Sin npm por ahora.** No se prepara ni publica versión en npm hasta que Guillermo lo pida. Lo máximo es un push a una rama del remoto (no necesariamente main), con su visto bueno y tras la revisión de seguridad del lote. | Decisión de Guillermo: seguir iterando con casos reales antes de publicar. |
| 2026-12-17 | **Explicar con contexto, no en clave.** Sobre todo al retomar tras una pausa: no asumir que Guillermo recuerda el producto, las épicas ni el estado. Cada cosa que se le pide va con qué es, por qué importa ahora y qué pasa si no decide. Una cosa a la vez; mejor un mensaje más largo y claro que uno escueto. | Guillermo volvió tras casi un mes y el reporte de arranque (≤ 8 líneas) asumía contexto que no tenía cargado. |
| 2026-12-20 | **El diseño y la construcción los orquesta el agente `product-builder` de P60**, que delega en los expertos (`product-design`, `software-engineering`, `product-management`, `spec-driven-development`). El orquestador de esta sesión lleva el backlog, habla con la persona responsable, comprueba, integra e instala. | Guillermo lo pidió el 2026-12-20. |
| 2026-11-22 | **Nunca nombrar ítems solo por número.** Al hablar con Guillermo, cada BL/EP va con su slug o una descripción corta (p. ej. «BL-077 indicador de agente escuchando»). | Guillermo no recuerda los números; sin contexto no puede decidir. |
| 2026-11-09 | Integración con la sesión de Claude Code por archivos + `frameback watch` (Monitor) **y** servidor MCP opcional | Decisión del responsable en ronda de preguntas |
| 2026-11-09 | Stack Node + TypeScript + React/Vite, CLI `npx frameback` | Decisión del responsable |
| 2026-11-09 | gbo-style se modifica directamente (commit en su repo) para integrar Frameback | Decisión del responsable |
| 2026-11-09 | Solo commits locales; nada se publica sin el responsable | Decisión del responsable |
| 2026-11-09 | Planificar/revisar con Opus; implementar con subagentes Sonnet en paralelo; ronda de revisores al final | Pedido del responsable |
| 2026-11-09 | **gbo-style debe operar sin Frameback.** La integración es opcional: se detecta (`command -v frameback` / `npx frameback --version`) y si no está, gbo-style sigue su flujo de checkpoints actual sin cambios | Pedido explícito del responsable: Frameback va on top, no es condición necesaria |
| 2026-11-09 | Nombre del producto: **Frameback** (antes "Glosa"). Libres en npm como alternativa: pinframe, cutnote, reelback | Pedido del responsable: nombre brandeable para su marca personal |
| 2026-11-09 | **gbo-style se reemplazó** por `gbo-video` (skill pública, github.com/guillebecerrao/gbo-video-method) + un perfil local privado. Lo público de Frameback y de este repo enlaza solo a gbo-video; nunca al perfil privado. Las reglas de arriba sobre gbo-style aplican ahora a gbo-video (integración opcional, sin dependencia dura) | Cambio del ecosistema informado por el responsable |
| 2026-11-09 | El README y la LICENCIA atribuyen la autoría a Guillermo Becerra (GBO); sin otros datos personales | Marca personal + repo público |
| 2026-11-12 | Lo que no necesita a Guillermo se avanza sin preguntar; con otras sesiones se **informan** nuestras decisiones, no se les piden | Pedido del responsable |
| 2026-11-12 | **Ninguna versión publicada con brechas de seguridad.** Todo lo que abra Frameback a la red pasa una revisión de seguridad (allowlist de rutas, quién confía en quién) y se prueba con ataques antes de cualquier push; si hubo un commit vulnerable sin publicar, se reescribe la historia local antes de empujar | Pedido del responsable |
| 2026-11-12 | **El orquestador no construye ni integra.** Planifica, registra, decide y revisa informes; verificaciones (tests, curl, navegador), merges, limpieza de historia y push se delegan a agentes cortos. La sesión principal queda libre para el backlog y las preguntas del responsable | Corrección del responsable: el orquestador estaba haciendo verificación e integración a mano |
| 2026-11-12 | Comentar PRs del repo público y aprobar el CI de forks (`pull_request`, sin secretos) lo hace el orquestador desde la sesión principal cuando Guillermo lo pide; a los agentes el clasificador se lo bloquea | Pedido del responsable; el bloqueo a subagentes ocurrió dos veces |
| 2026-11-22 | **Épicas como documento, no como BL.** Una épica vive en `backlog/epicas/EP-NNN-slug/EPICA.md` (intención, alcance, preguntas, decisiones, spec si la hay). Los BL son atómicos, llevan `padre: EP-NNN` y se generan solo cuando la épica está clara. No usar `backlog.py nuevo --tipo epica` | Corrección del responsable: las épicas pedidas se habían registrado como BL |
| 2026-11-22 | **Otros repos los modifica su propio orquestador.** Este orquestador no edita ni commitea en repos ajenos a este (P60, gbo-video-method, etc.): prepara el pedido (issue, brief o mensaje a la sesión de ese repo) y lo deja como ítem `externo`. Reemplaza la regla del 2026-11-09 de modificar gbo-style/gbo-video directamente | Pedido del responsable |
