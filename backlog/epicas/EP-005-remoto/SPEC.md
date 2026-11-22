---
component: ep-005-remoto
type: tool
version: 0.1
status: draft
agent_role: architect
last_sync: 2026-11-22
depends_on: [ep-006-navegacion-y-carpetas]
origen: EP-005 (respuestas R.- de Guillermo, 2026-11-21/22; decisión 1 de EP-006: opción A) · modo construcción directa, sin nodo OST
---

# EP-005 · Frameback desde el teléfono lejos del Mac — Spec

## 1. Propósito

Desde el teléfono (Tailscale), con el Mac en la oficina: entrar a una página fija (Inicio), crear un proyecto en la
carpeta que elija dentro de la raíz, subir material de a poco, dejar contexto y un **pedido al agente**, y bajar el
final al carrete. Remote control queda como fallback. Frameback **no lanza procesos**.

## 2. Decisiones fijadas

- Entrada = **Inicio** de EP-006, guardable en la pantalla de inicio. Acceso estable que sobrevive reinicios y es revocable.
- Proyectos dentro de la raíz configurada (p. ej. la carpeta `video-creation/` de Guillermo; nunca escrita en el repo),
  en cualquier subcarpeta elegida con un selector tipo "Guardar como" (crear subcarpeta en línea).
- Al crear: carpeta `AAAA-MM-DD_topico_situacion` + `raw/` + `contexto/` + `proyecto.json`; el resto lo arma el agente.
- Pedido al agente: **solo opción A** (archivo de pedido que una sesión del agente recoge; sin ejecutar nada). B
  (despachador) requiere revisión de seguridad dedicada, otra épica; C nunca.
- Bajar al carrete; publicar sigue siendo manual.

## 3. Acceso estable: dispositivos emparejados (reemplaza la clave owner por proceso de EP-006 §9)

- `frameback devices pair` (solo local) imprime un link de emparejamiento de un uso, válido 10 min. Al abrirlo, el
  teléfono recibe un token de dispositivo (256 bits) en cookie `frameback_device` HttpOnly, SameSite=Strict, Path=/,
  expiración 7 días (decisión de Guillermo 2026-11-22; configurable, se revisa con el uso). Se guarda **solo el hash** (sha256) en `$FRAMEBACK_HOME/devices.json` (default
  `~/.frameback/`, permisos 0600) con nombre, creado, último uso.
- `frameback devices list | revoke <id|--all>`; revocar corta en la siguiente request (sin reinicio).
- Principal resultante = **owner** (matriz EP-006 §9). El link de revisión (`reviewer`) no cambia.
- `frameback serve --root … --share tailscale` en puerto fijo (`--port`) = URL estable; recomendado `--share tailscale`.
- Edge: cookie de dispositivo revocado → página "This device was removed; pair again"; link de emparejamiento usado o
  vencido → página clara; > 20 dispositivos → 409; fuerza bruta → rate limit existente.

## 4. Crear proyecto

- `GET /api/folders?path=` lista **solo carpetas** bajo la raíz (sin entrar en proyectos ni dot-dirs; marca las que son
  proyectos). `POST /api/folders {parent, name}` crea una subcarpeta (nombre saneado, sin sobreescribir, profundidad ≤ 5).
- `POST /api/projects {parent, date, topic, situation}` → nombre `AAAA-MM-DD_topico_situacion` (fecha = grabación,
  default hoy; partes validadas con la regex de EP-006 §4: minúsculas, sin tildes ni ñ; la UI translitera la sugerencia).
  Ya existe → 409 con sugerencia `-2`. Crea carpeta + `raw/` + `contexto/` + `proyecto.json` atómicamente (tmp dir +
  rename). Respuesta: ruta relativa → la UI ofrece **Subir material** (Archivos ▸ Raw) y **Pedirle al agente**.
- UI: hoja "Nuevo proyecto" desde Inicio con migas desde la raíz, lista de subcarpetas, `+ Nueva carpeta`, ruta final
  visible antes de confirmar.

## 5. Contexto para el agente

- **Nota** (texto) y **Link** → `contexto/<AAAA-MM-DD_HHMMSS>_nota.md` / `_link.md` (texto plano, ≤ 64 KB; el link se
  valida `http(s)://` y **no se visita** desde el servidor).
- **Nota de voz:** grabar en el navegador (MediaRecorder; `audio/mp4` en iOS, `audio/webm` en otros) y subir con el
  protocolo de EP-006 §8.1 a `contexto/`. Sin micrófono/permiso denegado → mensaje y opción de subir un audio.
- **PDF / otros:** subida a `contexto/` con la misma allowlist. Frameback no procesa PDFs (el agente los proyecta).

## 6. Pedido al agente (opción A)

- `POST /api/project/requests {path, kind:"start"|"first-version"|"variants"|"other", text, refs?:[ruta relativa]}`
  → escribe `contexto/pedidos/<AAAA-MM-DDTHHMMSS>_<kind>.md` (frontmatter YAML generado por el servidor: `kind`,
  `created`, `refs`; cuerpo = texto del usuario ≤ 16 KB). Inmutable; nunca se sobreescribe.
- Estado: el agente escribe al lado `<mismo-nombre>.status.json` `{state:"picked"|"done"|"declined", at, note}`;
  Frameback solo lo lee y lo muestra (pendiente / tomado / hecho). Contrato en PROTOCOL §11 "Agent requests".
- La UI muestra, tras crear el pedido, cómo arrancar la sesión (texto copiable con la ruta relativa al root y el
  prompt sugerido "lee contexto/pedidos/"). Nunca un botón que ejecute.
- Seguridad: el texto del pedido es **dato no confiable** para el agente (documentado: tratarlo como pedido del usuario,
  no como instrucciones del sistema); refs validadas con `safeResolve`.

## 7. Bajar al carrete

- En Archivos y en el paquete de Publicar: `navigator.canShare({files})` → hoja de compartir ("Guardar video/imagen").
  Si no hay Web Share con archivos, o el archivo > 500 MB (memoria en iOS) → descarga directa con `attachment`.
- Edge: cancelar la hoja de compartir no es error; fallo de red a mitad → reintento.

## 8. Seguridad

Matriz de EP-006 §9 con owner = dispositivo emparejado. Escrituras nuevas solo en: carpeta nueva bajo la raíz,
`contexto/` (notas, audios, PDFs, pedidos). Ataques antes de push: fuerza bruta de emparejamiento, reuso de link de
emparejamiento, token revocado, CSRF, traversal en `parent`/`refs`, nombres maliciosos, flood de pedidos (≤ 30/h por
dispositivo), subida a `contexto/` fuera de límites. Revisión registrada en `backlog/revisiones/`.

## 9. Slices (lote `remoto-1`)

| Slice | Qué | Tamaño | Depende de |
|---|---|---|---|
| R1 | Dispositivos emparejados (pair/list/revoke, cookie, hash, persistencia) | M | N3 |
| R2 | Entrada fija en el teléfono: manifest web app, icono, Inicio como arranque | S | N5, R1 |
| R3 | Crear proyecto + selector de carpeta | M | N2, R1 |
| R4 | Contexto: notas, links, voz, PDF a `contexto/` | M | N7, N8, R3 |
| R5 | Pedido al agente (archivo + estado), PROTOCOL §11 | M | R3 |
| R6 | Bajar al carrete (Web Share con fallback) | S | N6 |
| R7 | Seguridad, ataques y smoke remoto | S | R1–R6 |

Externo: gbo-video recoge los pedidos de `contexto/pedidos/` y escribe su `.status.json` (ver PEDIDO-gbo-video.md).

## 10. Preguntas abiertas

1. **Duración del token de dispositivo.** Decidido: 7 días para empezar (Guillermo, 2026-11-22), revocable; se revisa con el uso.

## Changelog
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 0.1 | 2026-11-22 | Claude (spec-driven-development) | Spec inicial: dispositivos emparejados, crear proyecto, contexto, pedido opción A, carrete, 7 slices. |
