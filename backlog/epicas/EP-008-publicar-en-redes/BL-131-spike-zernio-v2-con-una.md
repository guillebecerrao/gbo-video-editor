---
id: BL-131
titulo: "Spike: Zernio v2 con una cuenta real (YouTube privado, borrador de TikTok)"
tipo: historia
via: apuesta
acepta: "Guillermo"
padre: EP-008
estado: en-curso
creado: 2026-12-19
actualizado: 2026-12-19
valor: {estrategico: null, urgencia: null, habilita: null}
tamano: S          # XS | S | M | L
riesgo: medio          # bajo | medio | alto
puntaje: null
toca: []              # rutas o áreas reales del repo, entre comillas si llevan corchetes o paréntesis
depende_de: [BL-133]
asignacion: {carril: null, agente: null, worktree: null, rama: null}
lote: null
trazabilidad: {objetivo: null, origen: "EP-008, aprobado por Guillermo, 2026-12-19", evidencia: [], spec: null}   # objetivo: nodo OST u objetivo; spec: Iteration PRD (ciclo completo)
retrabajos: 0
prs: []
release: null
resultado: {senal: "ninguna: informa el adaptador", revisar: null, observado: null, experimento: null}   # experimento: EXP-NN (ciclo completo)
historial:
  - {estado: aprobado, fecha: 2026-12-19T17:54}
  - {estado: en-curso, fecha: 2026-12-19T23:38}
---

## Problema / intención

Confirmar con la API real lo que la documentación deja abierto, antes de escribir el adaptador. Diseño: EP-008 (EPICA.md).

## Resultado esperado

## Criterios de aceptación

- [ ] Campos exactos de la v2 para listar cuentas, subir, validar, publicar, programar, cancelar y consultar estado, anotados en la épica sin datos de la cuenta.
- [ ] Un video de prueba subido a YouTube como privado y un borrador enviado a TikTok, cada uno con el visto bueno de Guillermo antes de enviarlo.
- [ ] Repetir el envío con la misma clave de idempotencia no crea otra publicación.

## Fuera de alcance

Publicar en Instagram (no tiene modo privado). Necesita que Guillermo guarde la clave en el Mac; la clave nunca pasa por el chat.

## Preguntas abiertas

## Registro

- 2026-12-19 — creado (EP-008, aprobado por Guillermo, 2026-12-19).
- 2026-12-19 — qué confirmar con la cuenta real (lista del trabajador de BL-133):
  - Subida y cuentas: dominio de `uploadUrl`; nombres en `interactionSettings` de TikTok; privacidades que ofrece la cuenta de TikTok (si está conectada como Business, solo público); peso máximo del cover de Reels.
  - Publicación: que `GET /posts?externalId=` encuentre el post recién creado; dominios de los enlaces y demora del de TikTok; que un YouTube programado no figure publicado antes de su hora; valores reales de `error.category`; que un `failed` por tiempo no salga después; que `retries` acepte una sola red.
- 2026-12-19 — por confirmar al crear la clave: si el panel deja limitarla a un perfil y ponerle vencimiento. La documentación se contradice (una página dice que las claves no vencen). Usar una clave nueva solo para Frameback; se muestra completa una sola vez.
- 2026-12-19 — por confirmar primero: que Zernio devuelva `externalId` al leer un post. Si no, Cancel y Retry sobre el mismo post se niegan siempre (BL-135).
- 2026-12-19 — conexión real guardada por Guillermo (archivo 0600, carpeta 0700). Leer perfiles y cuentas funciona: Instagram, TikTok y YouTube conectados. No se ha enviado nada. Sigue: programar un YouTube privado y cancelarlo; luego publicar uno privado.
- 2026-12-20 — Guillermo decidió probar directo con una pieza real programada en las tres redes, sin cancelarla (reemplaza la prueba con un YouTube privado). Comprobado en el proveedor, solo lectura: un solo post, `scheduled`, hora, cuentas y textos iguales a los confirmados, y **sí devuelve `externalId`** (Cancel y Retry deberían funcionar; sin probar). La respuesta no muestra el cover ni la visibilidad por red: mirarlos en cada red cuando salga.
- 2026-12-20 — hallazgo: lo publicado directo desde el panel del proveedor no aparece en Frameback, así que no avisa del duplicado al publicar esa misma pieza.

## Primera publicación real (2026-12-20)

La persona responsable programó una pieza real desde Frameback para las 9:00 (Santiago). Salió en las tres redes: YouTube a las 9:00, TikTok a las 9:03 e Instagram a las 9:05. Comprobado a las 9:12, solo en lectura: el proveedor y Frameback dicen lo mismo, con enlace en las tres y sin errores. Frameback lo confirmó al abrir el tablero, sin pedirlo a mano. Falta que la persona responsable mire el cover en cada red.
