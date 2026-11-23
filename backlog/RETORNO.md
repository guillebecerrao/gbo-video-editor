# Punto de retorno — 2026-11-22 (noche)

Guillermo se desconectó y pidió seguir avanzando lo más posible. Sin push, sin npm (reglas del perfil).

## Estado
- main local adelantado al remoto (~300 commits). Push solo con su visto bueno, a una rama nueva, después de BL-088 (limpiar IP del historial).
- Servidores vivos: 4749 SOLO LOCAL (`serve --root video-creation`, sin --share) desde ../frameback-rc13 (main 134d5c0), porque Tailscale está Logged out y `--share tailscale` se niega. 4748 apagado. Cuando Guillermo inicie sesión en Tailscale: reiniciar 4749 con `--share tailscale` (sus dispositivos emparejados entran sin link). Build estable para pares: ../frameback-estable.
- Dispositivos emparejados (BL-065): iPhone y Mac2, 7 días desde 2026-11-22. Reiniciar servidores ya no cambia el link para Guillermo.
- Ministra migrada a la plantilla por pieza (undo: `.frameback/adopt/20261122T221242477Z-63aba7.json`). Su sesión espera el go de Guillermo para reels nuevos.

## En curso (agentes)
- BL-057 Publicar P1 contrato de revisión de assets.
- BL-067 crear proyecto desde el teléfono (debe montar el botón en HomeView tras merge de main).

## Siguiente en cola (aprobado)
1. BL-058…063 Publicar (en orden; 058 depende de 057).
2. BL-054 seguridad/smoke de navegación.
3. BL-068 contexto para el agente; BL-069 pedido por archivo (opción A); BL-071 seguridad remoto.
4. BL-066 y BL-070 probablemente cubiertos por BL-065/BL-092 y BL-048 "Guardar en el teléfono": proponer cerrarlos.

## Condición para retomar
Leer este archivo, `backlog.py chequeo`, `git worktree list`; reiniciar 4749 con un build nuevo cuando haya cambios visibles (avisar a sesiones pares antes si se toca 4748).
- ⚠ 2026-11-22 noche: `Tailscale status` dice Logged out (la interfaz 100.x.y.z sigue y 4749 responde). Si Guillermo no puede entrar desde el iPhone, debe iniciar sesión en Tailscale en el Mac.
