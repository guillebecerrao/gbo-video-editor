---
fecha: 2026-11-12 22:10 (Chile)
motivo: espera de Guillermo (push de la resolución del PR #2); posible fin de sesión
sesion: orquestador gbo-video-editor
---

# Punto de retorno

**Se retoma cuando:** el agente bl021 entrega (pasos 1–2 ya hechos: PR #2 mergeado 33d4e1e). Si la sesión murió, relanzar paso 3–4 desde la rama feat/bl-021-share-bind.

## Pasos exactos, en orden

1. `gh pr view 2 -R guillebecerrao/frameback --json state,headRefOid,mergeable`. Si sigue `CONFLICTING` en `60493fa`: la resolución local está en `<scratchpad de la sesión>/pr2-merge` (puede haberse perdido con la sesión). Si se perdió, rehacer: clonar, `gh pr checkout 2`, `git merge origin/main`, resolver CHANGELOG.md (una sección Unreleased con webhook + Docker) y README.md (secciones «Webhook push» y «Docker»), y que **Guillermo** haga el commit y `git push` (a los agentes y al orquestador el clasificador les bloquea escribir en el fork).
2. Cuando el PR esté `MERGEABLE`: aprobar el CI del fork (`gh api -X POST repos/guillebecerrao/frameback/actions/runs/<id>/approve`, lo puede hacer el orquestador) y, en verde, `gh pr merge 2 --squash` (Guillermo ya ordenó los merges el 2026-11-12).
3. Sincronizar el repo público → `frameback/` de este repo (trae Docker y webhook) con un agente, sin perder nada de lo local.
4. BL-021: `--share` se niega a arrancar si `FRAMEBACK_BIND` no es loopback (con test); doc de verificación HMAC del webhook; nota de SECURITY.md (con `--share` + webhook, los textos remotos salen a la URL). Luego candidato 0.1.3 (Docker + webhook + BL-021 + BL-020 si se aprueba + ordenar CHANGELOG duplicado). Publica Guillermo (`npm publish` desde `~/code/frameback`; este Mac ya tiene sesión de npm).

## Estado

| Ítem | Estado | Siguiente paso |
|---|---|---|
| BL-011, BL-012, BL-015, BL-016, BL-018 | en-prod (frameback@0.1.2, 2026-11-12) | revisar resultado el 2026-11-19 |
| BL-019 · comentarios en tiempo real | en-validacion (publicado en 0.1.2) | V8 con un agente real (gbo-video) |
| BL-013 · PR #1 Docker | mergeado (a3de351, autor filipop) | — |
| BL-017 · PR #2 webhook | mergeado (33d4e1e, autor filipop) | — |
| BL-021 · pendientes tras los PRs | en-curso (agente bl021, worktree ../gbo-video-editor-bl021, rama feat/bl-021-share-bind; también sincroniza public main → frameback/) | revisar entrega |
| BL-020 · ayuda si el link de red local no abre | propuesto | 0.1.3 si Guillermo lo aprueba |
| BL-014 · GIF del README | pospuesto | 0.1.3 |
| BL-010 · pausas y muletillas | borrador | sesión de definición con Guillermo |

- **Agentes activos:** bl021. **Worktrees:** principal + ../gbo-video-editor-bl021.
- **Regla vigente:** el orquestador no construye ni integra; delega. Comentar PRs y aprobar CI de forks lo hace el orquestador cuando Guillermo lo pide.
