# Punto de retorno — 2026-12-17 (noche)

Guillermo volvió tras casi un mes. Regla nueva en el perfil: explicarle con contexto, no en clave.

## Corriendo ahora (mueren si se cierra esta sesión)
- Frameback en 4749 es un SERVICIO del Mac (launchd dev.frameback.serve) desde ../frameback-rc17 (main 893a7f6: BL-099, BL-100 y BL-101). Sobrevive al cierre de la sesión. NO borrar rc17 (el servicio fija esa ruta); rc15 y rc16 ya no se usan.
- Carriles (sin push, commits locales):
  - BL-099 · Frameback como servicio → ../gbo-video-editor-bl099, feat/bl-099-servicio. NO instalar en este Mac sin el visto bueno de Guillermo (reemplaza al 4749).
  - BL-100 · Process review activo tras aprobar la final → ../gbo-video-editor-bl100, fix/bl-100-process-review.
  - BL-101 · pedir assets desde Publish → ../gbo-video-editor-bl101, feat/bl-101-pedir-assets. Cambia el contrato (schema.ts, PROTOCOL): avisar a video-method al cerrar.
- Si la sesión murió: relanzar cada carril con encargo nuevo (rama, commits e informe) y levantar 4749 igual que arriba.

## Hecho hoy
- Prueba real desde el iPhone: proyecto Builderia/General/2026-12-17_demo_greetings creado, video subido, notas y pedido; ronda de comentarios y v2. BL-067 validado.
- EP-007 · remoto sin tocar el Mac (aclarando): respuestas P1–P4 en EPICA.md. Falta el spike de cómo lanzar sesiones con Remote Control (necesita a Guillermo con el teléfono).
- video-method: leer contexto/pedidos/ está pospuesto allá (su BL-005). Pregunta enviada sobre covers (BL-064), sin respuesta aún.

## Esperando a Guillermo
1. Visto bueno para instalar el servicio en este Mac cuando BL-099 esté listo.
2. Spike del despachador cuando tenga tiempo.
3. Pasada de validación (51 ítems en Validar), en lenguaje simple.
- 2026-12-18 — Guillermo aprueba actualizar el servicio de Frameback del Mac a un build nuevo (rc18) cuando la integración de BL-104/105 salga en verde, sin volver a preguntar (solo esta actualización).
