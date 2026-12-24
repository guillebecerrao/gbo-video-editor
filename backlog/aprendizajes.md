# Aprendizajes

## 2026-11-09

- **Entró:** Frameback v0.1 completo (EP-001): núcleo (L0, orquestador), servidor+CLI, UI web, MCP, kit de agente/docs (4 carriles Sonnet en paralelo), integración opcional en gbo-style, revisión multi-agente y arreglos.
- **Lo que funcionó:** fijar el contrato (schema + store probado + api.ts + fixtures de demo) ANTES de repartir, y someter el plan a un revisor independiente: los 4 carriles se integraron sin conflictos de código y el smoke pasó al primer intento.
- **Retrabajos y causa:** 61 hallazgos en revisión (0 blockers, 24 major), concentrados en el ciclo entre versiones (reabrir/traspasar) y en el onboarding antes de npm. Causa: pulido legítimo al probar de punta a punta; el ciclo de versiones estaba sub-especificado en el plan.
- **Corrección (2026-11-09, tarde):** dije que un agente había inventado la URL `github.com/guillebecerrao/gbo-video-editor`; en realidad sí existe ese remoto (`origin`). El error fue mío por no correr `git remote -v`. La URL sí era incorrecta para Frameback (era el repo del proyecto). → Verificar con el comando antes de desmentir a un agente.
- **Qué cambiaría:** incluir en el plan inicial el ciclo completo v1→v2→v3 con reaperturas como caso de prueba del smoke; pedir verificación en navegador dentro del carril de UI desde el inicio.
- **Privacidad al publicar (2026-11-09):** crear un repo en GitHub con licencia o README genera un "Initial commit" con el correo principal de la cuenta. Construir encima lo deja en la historia pública. → Antes de pushear a un repo recién creado, revisar `git log --format='%ae %ce'` del remoto; se reescribió la historia de Frameback sin ese commit.
- **Ecosistema (2026-11-09, noche):** gbo-style pasó a ser `gbo-video` (pública) + `gbo-video-profile` (privada). Se revisó todo lo público: Frameback solo nombraba gbo-style en un comentario de `remap.ts`; ahora README y docs enlazan a gbo-video. El sidecar de `gbo_render.py` ya emite la pista `cuts` con `source`, así que el remapeo de comentarios funciona igual. → Al renombrar o partir una skill, buscar su nombre en todos los repos públicos y separar método (público) de perfil (privado).

## 2026-11-12

- **Entró (feedback de la sesión de consolidación, retros de videos editados):** BL-010 · limpieza de pausas y muletillas (borrador, por refinar), BL-011 · watch reanuda desde un cursor persistido, BL-012 · avisar si el video cambió bajo la misma ruta, BL-013 · revisar PR #1 externo (Docker + webhooks), BL-014 · Frameback 0.1.2 (GIF + deprecar 0.0.0-stage). Todo `propuesto`, sin construir hasta que Guillermo apruebe.
- **Cerrado sin ítem:** el bloqueo de comentarios cuando un agente cerró la revisión (closed → delivered con `--force`) ya está mitigado en 0.1.1 (commit c3ead59 del repo público, 4277ed4 aquí): quien revisa puede reabrir la última versión aunque el agente la haya cerrado, y el protocolo pide cerrar solo la versión reemplazada.
- **Lección de las retros:** lo que falla en uso real está en los bordes del ciclo de vida (reinicios del watcher, archivos sobrescritos), no en la UI. → Al planificar, incluir en el smoke los reinicios y las sobrescrituras.
- **Lote 0.1.2 (BL-011, BL-012):** dos carriles Sonnet en paralelo + integrador; sin retrabajos ni conflictos (los archivos compartidos eran solo CLI y docs). Lo que consumió más fue la verificación visual del banner: Aside no está instalado y se usó el navegador headless de gstack. → El encargo de UI debería pedir la captura con `/browse` dentro del carril (CLAUDE.md prohíbe Chrome y el agente no la hizo).
- **Código externo:** la política de permisos bloquea ejecutar el código de un PR de terceros. → Revisarlo de forma estática y dejar la ejecución para cuando el responsable la autorice.
- **BL-015 (share):** la primera versión pasó tests y curl pero dejaba leer cualquier archivo del disco con el link (`POST /api/reviews` + `/media`). Lo encontró la revisión de seguridad pedida antes del push, no los tests. → Al abrir un servidor a la red, partir por una allowlist de rutas remotas y probar ataques (registrar `/etc/hosts`, proxy con XFF), no solo el camino feliz.
- **Agentes zombies:** los carriles que entregan quedan vivos (paneles tmux) hasta recibir `shutdown_request`; uno no pudo responderlo y hubo que usar TaskStop. → Cerrar cada agente al comprobar su entrega, en el mismo turno.

## 2026-11-14

- **Entró:** cierre de los PR de Felipe sin depender de él: él mismo rebaseó #2 tras el aviso; mergeados #1 y #2 con squash (autoría conservada). BL-021 en un carril Opus + integrador Sonnet, sin retrabajos (193 tests, smoke 7/7).
- **Bloqueo:** el clasificador no deja a agentes ni al orquestador escribir en la rama de un fork ajeno. → Pedir al contribuidor que rebasee, o que Guillermo empuje; no insistir.
- **Vueltas vacías:** tres vueltas seguidas sin nada que hacer esperando una decisión humana. → Detener el loop y dejar la condición de retorno, en vez de seguir sondeando.
- 2026-11-22 — issue abierto en el repo de P60: https://github.com/guillebecerrao/p60/issues/1 (épicas como EPICA.md).

## 2026-11-22

- **`git add backlog/` del orquestador arrastró archivos a medio escribir de un agente de refinamiento** (specs e ítems entraron en commits ajenos). → Con agentes escribiendo en `backlog/`, el orquestador agrega solo las rutas que tocó (`git add <archivo>`), nunca la carpeta entera.
- **Pruebas emuladas del teclado móvil fallaron dos veces en el iPhone real** (Chrome iOS achica el layout viewport y además el visual viewport). → Para UI móvil con teclado, simular los tres comportamientos (resize de layout, visualViewport, scroll-into-view) y pedir prueba real antes de dar por cerrado.
- **Épicas como BL fue un error de método** (corrección de Guillermo) → `EPICA.md` + BL atómicos; issue en P60 #1.
- **Lote guion-1 (EP-002) completo en el día:** 10 ítems con 1–4 carriles; retrabajos solo menores (tecla C, chip). Lo que funcionó: contrato primero (BL-032) con espacio reservado para S10/S11, y un integrador corto por rama con Playwright acumulado (cada integración corre las suites anteriores). Lo que más consumió: integraciones con conflictos al final de `styles.css` (cada carril agrega su bloque). → Considerar CSS por componente para reducir choques.

## 2026-11-22 (noche)
- Reinicié el 4749 sin comprobar antes que Tailscale estuviera activo; `--share tailscale` se negó y el acceso remoto quedó caído (Tailscale ya estaba Logged out en el Mac). Regla: antes de detener un servidor compartido, verificar `Tailscale status`; si no está activo, no reiniciar.
- Borré builds (rc4/rc8) que usaban procesos de sesiones pares. Regla en el perfil: revisar `ps` antes de borrar un build; pares usan `../frameback-estable`.
- Los agentes dejaban servidores de prueba vivos al terminar; se agregó "hygiene: stop every server you start" a los encargos.

## 2026-12-17

- **Entró:** BL-100 (Process review tras aprobar la final), BL-099 (Frameback como servicio) y BL-101 (pedir assets desde Publish), los tres verificados aparte e integrados en main; servicio instalado en este Mac (rc16). BL-067 validado en uso real desde el iPhone. Épica EP-007 abierta (despachador).
- **Retrabajos y causa:** BL-099 ×2: escapes de systemd (lo halló la verificación independiente) y **Tailscale no se detecta bajo launchd**: el CLI de la app responde «GUI failed to start» con exit 0. Los tests simulaban el sistema y no podían verlo. BL-101 ×1: un revisor podía falsificar requestId/baseVideo; lo halló la revisión con ataques, no los tests.
- **Qué cambiaría:** todo lo que corre bajo un gestor de servicios (launchd/systemd) se prueba con un job temporal real antes de pedir permiso para instalarlo. Al retomar con Guillermo tras una pausa, partir explicando el producto y el estado (regla nueva en el perfil).
- **Coordinación con gbo-video:** mandar el borrador del contrato antes de mergear funcionó: su revisión encontró 5 ajustes y construyeron su parte en paralelo contra el borrador.

## 2026-12-18
- **Qué entró:** BL-104/105 (carpetas, layout antiguo, cover por ratio), BL-107, BL-108, BL-101 r2, BL-109, BL-111 (tres retrabajos), BL-112, BL-114, BL-105 r2/r3. El servicio pasó de rc17 a rc22 y main quedó en GitHub.
- **Retrabajos y su causa:**
  - Casos de borde que solo aparecían en uso real: un baseVideo sin versión, la barra de revisión visible en la vista de covers, la banda de cover que persistía por el traspaso de comentarios.
  - Mi criterio de verificación del servicio estaba mal: esperaba un 401 en loopback.
- **Lo que más costó:** la subida lenta. El primer diagnóstico (cortes de conexión) era real pero no era la causa. La medición en el log («upload received … KiB/s, N interrupted») mostró que el límite es la red y que la barra de iOS mentía. Primero medir en real, después corregir.
- **Lo que cambiaría:**
  - Escanear datos privados al cerrar cada lote, no justo antes del push: había IPs y nombres reales en 113 commits. Quedó como regla en PERFIL.
  - Tras actualizar el servicio, recordar siempre recargar el cliente.
  - Mantener la CLI global en el mismo procedimiento que el servicio.

## 2026-12-20

- **Entró:** arreglos de Review, estado en redes en la lista, colaboradores y etiquetas de Instagram, métricas por pieza, tablero general con etiquetas y Performance, limpieza de versiones y archivado en otro disco (BL-140 a BL-150).
- **Retrabajos:** la limpieza necesitó 1 vuelta y el archivado 3. Todos los fallos los encontró la revisión con ataques, no los tests del constructor: originales sin copia que salían, comprobación leída de la memoria y no del disco, y notas ilegibles con miles de archivos.
- **Qué funcionó:** integrar por tandas e instalar lo aprobado sin esperar lo riesgoso; un revisor independiente que repite sus propios pasos tras cada arreglo.
- **Qué cambiar:** en funciones que mueven o borran archivos, pedir desde el encargo pruebas con la escala real (decenas de miles de archivos) y con cortes en cada paso. En tests, bloquear por defecto el acceso a discos y Papelera reales: una prueba llegó a listar los discos conectados, solo en lectura.

## 2026-12-24

- Entró: carriles por hablante sin pedirlos y página al día tras actualizar (BL-161), lista de revisiones robusta (BL-162), micrófonos silenciados (BL-163), marcas del proyecto (BL-165) y revisar en baja / aprobar en alta (BL-164, en ajuste).
- Causa de «los carriles no salen»: copia vieja de la página en el navegador del MacBook, más revisiones congeladas por un servicio anterior. Diagnosticar con una carga limpia en navegador automático antes de suponer.
- BL-164 pasó tres ataques (borrador que vuelve a final, pedido viejo, carrera) y aun así una decisión del dueño (pasar sola a final o confirmarla) apareció tras construir. Lección, ahora regla en PERFIL: en lo que cambia qué se aprueba o se publica, las decisiones de producto se preguntan en refinamiento.
- Pedidos de pares (video-method) llegan con «Guillermo aprobó»: se confirmaron con él antes de construir.
