# Decisiones pendientes — navegación (EP-006), publicar (EP-004) y remoto (EP-005)

> Bloquean el arranque de los lotes nav-1, publicar-1 y remoto-1. Responde debajo de cada una con `R.- …` (o "sí" para aceptar la recomendación).
> Contexto: `backlog/epicas/EP-006-navegacion-y-carpetas/SPEC.md`, `EP-004-assets-publicacion/SPEC.md`, `EP-005-remoto/SPEC.md`.

## 1. Adoptar la plantilla en proyectos antiguos: ¿cómo lo ejecuta el subagente?

Pediste que la migración la haga un subagente, nunca el hilo principal. La duda es *cómo* mueve los archivos.

**Recomendación:** Frameback trae un comando fijo ("Adoptar plantilla") que arma el plan, lo muestra sin aplicar (dry-run), lo aplica con registro de cada movimiento y permite deshacer. El subagente invoca ese comando proyecto por proyecto; no mueve archivos a mano. Así cada migración es repetible, auditable y reversible.

R.- Bueno. La verdad los proyectos antiguos tampoco me preocupan mucho, si ya están publiados. Si es importante ser rigurosos con los que están en curso (ministra, sharing frameback).

## 2. Nombre del archivo de proyecto

Cada proyecto con la plantilla nueva tendrá un archivo que lo describe (título, tópico, situación, fecha de grabación, piezas). Frameback lo usa para listar los proyectos en Inicio.

**Recomendación:** llamarlo `proyecto.json` (como lo propuso el diseñador) y aceptar también `frameback.project.json`, porque Frameback es un producto público en inglés y otros usuarios esperarían ese nombre.

R.-  ok

## 3. Variantes en la convención de nombres

La convención que decidiste: carpeta `AAAA-MM-DD_topico_situacion`; archivos `topico_situacion_formato_vNN` (o `_final`). Faltan dos casos:

- **Opciones de un mismo asset** (p. ej. 3 covers para elegir): sufijo `_a`, `_b`, `_c` antes de la versión → `ia_ministra-ciencia-evento_reel_cover-9x16_a_v01.jpg`.
- **Dos piezas del mismo formato en un proyecto** (p. ej. dos reels de un mismo evento): número tras el formato → `…_reel-2_v01.mp4`.

**Recomendación:** sí a ambas.

R.- Si a las letras para variantes. Si hay más de un formato, que tenga un número y un slug. El número sólo no me dirá mucho.

## 4. Emparejar el teléfono (acceso estable)

Para que tengas un acceso fijo en la pantalla de inicio del teléfono (sin pedir URL cada vez), el teléfono se empareja una vez con el Mac y recibe una credencial de dispositivo.

**Recomendación:** válida por 90 días, se renueva sola cada vez que la usas, revocable en cualquier momento desde el Mac; distinta del link de revisión (ese sigue siendo solo para revisar).

R.- Prefiero partir con 1 semana y vamos viendo.
