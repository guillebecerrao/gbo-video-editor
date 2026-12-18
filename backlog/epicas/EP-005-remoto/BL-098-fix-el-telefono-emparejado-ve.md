---
id: BL-098
titulo: "Fix: el teléfono emparejado ve 'acceso expirado' tras reiniciar el servidor aunque su emparejamiento sigue vigente"
tipo: fix
via: evidencia
acepta: null
padre: EP-005
estado: propuesto
creado: 2026-11-23
actualizado: 2026-11-23
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: null          # XS | S | M | L
riesgo: null          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: []
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "Guillermo 2026-11-23: el iPhone vio 'expirado' en el 4749 tras reautenticar Tailscale", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: null, revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: propuesto, fecha: 2026-11-23T20:24}
---

## Problema / intención

2026-11-23: tras reiniciar el 4749 con `--share tailscale` (misma IP de Tailscale), el iPhone mostró "This device was removed or its access expired". El registro `~/.frameback/devices.json` seguía intacto (sin cambios desde el emparejamiento; el iPhone vigente hasta el 29 y visto por última vez el 22 a las 23:02 UTC). Esa pantalla sale solo cuando llega una cookie `frameback_device` que no está en el registro, así que el teléfono mandó otra credencial. Hipótesis: otra dirección (IP o nombre MagicDNS) o la app de pantalla de inicio de iOS, que guarda cookies aparte de Safari, con la cookie de un emparejamiento anterior. Arreglo inmediato: emparejar de nuevo.

## Criterios de aceptación

- [ ] Reproducir con el iPhone real: qué dirección abre y si es Safari o la app de la pantalla de inicio.
- [ ] El mensaje distingue "este dispositivo no está emparejado en este Mac" de "tu emparejamiento venció", e indica qué dirección guardar.
- [ ] La guía de "Guardar en el teléfono" deja claro que hay que emparejar desde el mismo lugar desde donde se abrirá Frameback (Safari o la app de inicio).

## Fuera de alcance

## Preguntas abiertas

## Registro

- 2026-11-23 — creado (Guillermo 2026-11-23: el iPhone vio 'expirado' en el 4749 tras reautenticar Tailscale).
- 2026-12-17 — causa probable: el emparejamiento vence a los 7 días por defecto (`devices pair --days`). El iPhone se emparejó el 22-nov; `devices list` ya no lo mostraba. Se volvió a emparejar (iPhone y MacBook Pro personal, 7 días). Pendiente: decidir con Guillermo un plazo más largo, o un aviso claro de «emparejamiento vencido» en vez de «acceso expirado».
