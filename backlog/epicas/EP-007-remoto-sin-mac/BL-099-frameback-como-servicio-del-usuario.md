---
id: BL-099
titulo: "Frameback como servicio del usuario (frameback service install/uninstall/status), opcional"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-007
estado: en-validacion
creado: 2026-12-17
actualizado: 2026-12-17
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S             # XS | S | M | L
riesgo: medio         # bajo | medio | alto
puntaje: null
toca: ["frameback/src/cli/service.ts", "frameback/src/cli/service.test.ts", "frameback/src/cli/index.ts", "frameback/README.md", "frameback/SECURITY.md"] # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: "bl099", worktree: "../gbo-video-editor-bl099", rama: "feat/bl-099-servicio"}
lote: null
trazabilidad: {objetivo: null, origen: "pedido de Guillermo 2026-12-17: funcionalidad pública opcional", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 2
prs: []
release: null
resultado: {senal: "Guillermo cierra todas las sesiones de Claude (y reinicia el Mac) y sigue entrando a Frameback desde el iPhone", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-17T22:48}
  - {estado: en-curso, fecha: 2026-12-17T23:00}
  - {estado: en-revision, fecha: 2026-12-17T23:10}
  - {estado: en-validacion, fecha: 2026-12-17T23:10, por: "orquestador: verificado aparte dos veces (1427 tests, smoke 59), integrado en main a49dc9b; build ../frameback-rc15"}
  - {estado: en-curso, fecha: 2026-12-17T23:16}
  - {estado: en-revision, fecha: 2026-12-17T23:21}
  - {estado: en-validacion, fecha: 2026-12-17T23:21, por: "orquestador: retrabajo 2 verificado bajo launchd real; main e8c407f; servicio instalado en este Mac desde ../frameback-rc16 en 4749 (pid 58713, escucha solo 127.0.0.1 y 100.64.0.10)"}
---

## Problema / intención
Hoy Frameback corre colgado de una terminal o de una sesión de Claude: si se cierra, el teléfono pierde el acceso. Para trabajar remoto tiene que quedar corriendo solo. Funcionalidad pública y opcional (EP-007 parte 1), no una configuración de este Mac.

## Resultado esperado
Un comando deja Frameback como servicio del usuario, que arranca al iniciar sesión y se reinicia si se cae; otro lo quita sin dejar rastro.

## Criterios de aceptación

- [ ] `frameback service install --root <dir> [--share tailscale|lan] [--port n]` registra un servicio de usuario (launchd `~/Library/LaunchAgents` en macOS; `systemd --user` en Linux; otros SO → mensaje claro, sin instalar nada) con rutas absolutas al binario de node y de frameback, y lo arranca.
- [ ] `frameback service status` dice si está instalado y corriendo, con puerto, raíz y dónde están los logs. `frameback service uninstall` lo detiene y borra el archivo del servicio; no toca dispositivos emparejados ni datos.
- [ ] Nada se instala sin el comando explícito; `install` repetido actualiza en vez de duplicar; sin root/sudo.
- [ ] El servicio no imprime el link de dueño en un log legible por otros (logs `0600`); se entra con dispositivos emparejados.
- [ ] Si `--share tailscale` y Tailscale no está activo al arrancar, el servicio reintenta en vez de quedar caído o abrirse a la LAN.
- [ ] README (inglés) con sección «Run as a service» y SECURITY.md actualizado; tests unitarios del archivo de servicio generado; prueba real en este Mac: cerrar sesiones de Claude y entrar desde el iPhone.

## Fuera de alcance
El despachador de sesiones (resto de EP-007). Windows.

## Preguntas abiertas

## Registro

- 2026-12-17 — creado (pedido de Guillermo 2026-12-17: funcionalidad pública opcional).
- 2026-12-17 — retrabajo 1: verificación independiente: escapes incompletos en la unidad systemd (Environment PATH sin escapar comillas ni barras; StandardOutput=append con ruta de log sin validar ni escapar %); falta test de salida no-cero sin Tailscale
- 2026-12-17 — construido en rama feat/bl-099-servicio: `frameback service install|status|uninstall` (launchd/systemd --user), 21 tests, README/SECURITY/CHANGELOG. Falta la prueba real en el Mac con Guillermo.
- 2026-12-17 — retrabajo 2: falló en este Mac: bajo launchd el CLI de Tailscale de la app (/Applications/Tailscale.app/Contents/MacOS/Tailscale) responde 'The Tailscale GUI failed to start (CLIError 3)' con exit 0 y sin JSON, y 'tailscale' no está en el PATH; serve sale con NoTailscaleError en bucle. Se desinstaló y 4749 volvió a correr desde ../frameback-rc15 colgado de la sesión.
- 2026-12-17 — retrabajo 2 construido en feat/bl-099-servicio: detectTailscale cae a las interfaces (100.64/10 en utun*/tailscale0) cuando ningún CLI da JSON; más rutas de CLI; 8 tests nuevos. Falta reprobar en el Mac (reinstalar con build nuevo).
