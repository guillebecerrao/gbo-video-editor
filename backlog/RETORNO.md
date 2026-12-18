# Punto de retorno — 2026-11-23 (madrugada)

Guillermo se desconectó el 22 en la noche y pidió avanzar lo más posible. Sin push ni npm (reglas del perfil).

## Qué entró a main esta noche (todo verificado: tests, smoke, Playwright)
- BL-067 crear proyecto desde el teléfono · BL-068 contexto (notas, links, voz, PDF) · BL-069 pedido al agente por archivo (opción A).
- Publicar completo: BL-057 contrato · BL-058 servidor · BL-059 covers lado a lado · BL-060 texto del post · BL-061 paquete por pieza · BL-062 superficie del agente · BL-096 aprobar cover usa la elección · BL-063 seguridad (0 altos, 3 bajos corregidos).
- BL-054 seguridad de navegación · BL-094 /next tras archivar · BL-047 Inicio.
- main: 1398 tests, smoke 59/59, npm audit 0.

## Estado operativo
- Tailscale en el Mac dice **Logged out** → no hay acceso remoto. 4749 corre SOLO LOCAL (`serve --root video-creation`) desde ../frameback-rc14. Al volver Tailscale: reiniciar 4749 con `--share tailscale` (los dispositivos emparejados entran sin link). 4747 y 4748 apagados.
- Build estable para sesiones pares: ../frameback-estable (198071b local; en el historial publicado: 183e120, ver BL-088). No borrar sin avisar.
- Ministra migrada (por pieza). Su sesión espera el go de Guillermo para reels nuevos.

## Esperando a Guillermo
1. Iniciar sesión en Tailscale en el Mac (acceso remoto).
2. Validar el lote (52 ítems en validación; lista base en backlog/revisiones/2026-11-22-validacion-lote.md + lo de esta noche). Regla del método: no empezar más hasta agrupar la validación.
3. gbo-video PR #9 (subcarpetas por pieza + reply --attach): confirmar el merge en su sesión.
4. Preguntas de Publicar: ¿captions_A…D eran variantes del post o estilos de subtítulo? ¿el post se aprueba entero o por plataforma (supuesto: entero)?
5. Propuestos: BL-095 HTTPS por Tailscale (grabar voz en iPhone) · BL-093 rediseñar ícono · BL-097 export Markdown · BL-020 · BL-078.
6. Aprobados pendientes: BL-071 seguridad remoto (depende de BL-066/BL-070, que parecen cubiertos por emparejamiento+ícono y "Guardar en el teléfono": proponer cerrarlos) · BL-088 limpiar IP del historial al preparar el push.
7. Push a una rama del remoto cuando él lo diga (antes BL-088).
