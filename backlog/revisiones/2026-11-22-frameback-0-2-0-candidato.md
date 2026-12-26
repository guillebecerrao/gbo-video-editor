# Revisión — candidato Frameback 0.2.0 (sin publicar)

**Qué trae** (todo en `main` 83d2c7c, nada publicado; npm sigue en 0.1.2):
- **0.1.3 pendiente:** Docker, webhook opcional, `--share` rechaza bind abierto (BL-021), endurecimiento Docker/webhook (BL-022).
- **Lote mobile-1 (EP-003):** layout de teléfono vertical y horizontal, gestos táctiles, composer sobre el teclado (BL-030 r2), línea de tiempo mobile (BL-027…031).
- **Vista de guion (EP-002):** formato del guion por versión, servidor y CLI/MCP, pantalla dividida, panel con transcript sincronizado, comentarios sobre el guion, propuestas del agente, selector de versiones, seguridad (BL-032…038, 040…042). BL-039 (gbo-video genera el guion) es externo.

**Verificado por agentes:** 394 tests; smoke 16/16 (ciclo completo con guion y propuesta); Playwright escritorio + iPhone/Pixel emulados, 3 rondas verdes; revisión de seguridad `2026-11-22-seguridad-guion.md` (0 altos, 1 medio corregido, 6 bajos de seguimiento); V9 y Docker de la 0.1.3 verificados el 2026-11-20.

**No verificado (necesita a Guillermo / un iPhone real):** teclado en Chrome iOS y Safari, selección con long-press en el guion, safe areas, guion real producido por gbo-video.

## Cómo probar

El orquestador levanta esta versión sobre la revisión real de la entrevista (puerto 4747, `--share tailscale`) y pasa el link. Sin guion de gbo-video, la vista muestra el guion automático (cortes + transcript).

| # | Qué | Dónde | Esperado | OK |
|---|---|---|---|---|
| C1 | Comentar con el teclado | iPhone, "+ Comment here" | Cuadro a todo el ancho sobre el teclado, Cancel/Send visibles, texto visible mientras escribes | [ ] |
| C2 | Girar el teléfono | iPhone, teclado cerrado | Pasa a horizontal y vuelve | [ ] |
| C3 | Región con el dedo | iPhone | Rectángulo dibujado y ajustable | [ ] |
| C4 | Guion junto al video | Mac, escritorio | Abre dividido; secciones y transcript; clic en palabra salta; palabra actual resaltada | [ ] |
| C5 | Comentar el guion | Mac y iPhone (pestaña Script) | Comentario sobre sección o fragmento; el agente lo recibe con `target` | [ ] |
| C6 | Propuesta del agente | Pedirle al agente de la entrevista que proponga un cambio a un comentario de guion | Se ve antes/después; Accept registra y el agente lo ve | [ ] |
| C7 | Versiones | Tras la v2 de la entrevista | Selector v1/v2; v1 en solo lectura | [ ] |

Decisión: ¿publicar 0.2.0 (incluye la 0.1.3), con o sin BL-039 de gbo-video?

- 2026-11-22 — candidato levantado sobre HelloWorld-Frameback (`preview_madre_v3`, puerto 4748, desde una copia aparte `frameback-rc` en 1126280), coordinado con la sesión sharing-frameback-20nov. Sin guion de productor: vista con guion automático; C6 (propuestas) no aplica con este proyecto.
