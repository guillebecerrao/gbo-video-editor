# Frameback: security close-out of the navigation epic (EP-006, BL-054)

- **Date:** 2026-11-22. **Code reviewed:** branch `feat/bl-054-seguridad-nav` on top of main 7707385 (everything EP-006
  added: BL-043…053, BL-084…090, plus BL-065 paired devices, BL-067 create folder/project, BL-092 icons).
- **Earlier review:** `2026-11-22-seguridad-lote-navegacion.md` (M1, L1–L5 fixed in BL-087; I1–I6 open). This review
  re-attacks the whole surface and closes what was deferred where reasonable.
- **Method:** (1) a new end-to-end attack suite in `frameback/src/server/hardening.test.ts` against one share-mode server
  over a projects root, with every principal (trusted local, owner link, paired device, reviewer link, nobody);
  (2) a navigation flow added to `npm run smoke`; (3) live attacks against the built binary (`npm run build`) on ports
  5164–5166, `serve --root <temp root> --share tailscale`, requests sent to this Mac's Tailscale address so the server
  treats them as remote; a reviewer link obtained by `frameback open --share` attaching. Temp roots only, removed after;
  ports 4747/4748/4749/4760/5061 untouched.

## Result

No auth bypass, no path escape, no new finding above Info. `npm audit --omit=dev`: 0 vulnerabilities.

| Attack (BL-054 criterion) | Unit/E2E suite | Live (built binary) |
|---|---|---|
| Traversal: `..`, `%2e%2e`, double-encoded, `..%2f`, `%5c`, absolute, `C:/`, `~`, UNC, `\`, NUL, control chars | 400/403/404 on every path parameter of every EP-006 route (owner, device, local); nothing written in or outside the root | refused, no secret, no absolute path |
| Traversal with Unicode: fullwidth `．．／`, `‥`, `∕`, `⧸`, overlong `%c0%ae`/`%e0%80%ae`, `%uff0e`, RLO, combining marks | never a separator or dot segment: 400/404 | refused |
| Symlink out of the root (file, folder, whole project, upload/folder target) | 403/404; the escaping project is not listed | 403/404, no secret |
| Reviewer on project routes (incl. `/API/…`, trailing `/`, `%70roject`) | 403 on all 18 routes; nobody → 401; nothing written | 403; `/api/reviews` lists only its review; other reviews 404 |
| Owner / paired device on `adopt/apply`, `adopt/undo` (incl. case, slash, `%61pply`, `X-HTTP-Method-Override`) | 403, the legacy project unchanged; register/share/health 403 | 403, project unchanged |
| Upload part > 8 MiB | 413 for owner, device, local; offset stays 0 | 413 |
| svg / html / xhtml inline (also `download=0`, `inline=1`) | always `octet-stream` + `attachment` + `nosniff` + `sandbox` CSP; `.svg`/`.html` upload names 415 | same |
| CSRF: foreign Origin, `Origin: null`, look-alike hosts, `https://` | 403 on all 12 write routes for every principal; nothing written; text/plain / form / multipart PUT 415, create 400 | 403 / 415 |
| Keys and hosts | — (covered in principals/devices suites) | no key 401; remote `Host: 127.0.0.1` 401; foreign Host 403; forged owner cookie next to a reviewer cookie 403 (stays reviewer); forged device 401; owner key never on stdout nor printed by an attaching `open` |

Smoke: the existing loop (no root, no gbo-video) passes unchanged; the new navigation phase runs after it on its own
server: serve --root on the synthetic demo → Home → Files → upload to raw/ (suffix, never overwrites) → open-review →
approve final (409 with open comments, then acknowledged; copy in `final/reel/`, manifest pointer) → old `/?r=` link
served and resolved to `/p/<project>/review/reel?r=` → adopt dry-run (CLI and HTTP agree on `planHash`, nothing moved).

## Deferred items of the earlier review

| # | Was | Now |
|---|---|---|
| I5 / H8 | no length limit on comment `body` or thread text (15 MB JSON only) | **Fixed.** `COMMENT_LIMITS` (20 000 characters) on create, edit and human replies over HTTP (400). Stored comments are read as they are. The number of comments per review stays uncapped (documented; bearer link for someone trusted). |
| I3 | `chainContext` climbed 8 folders for a manifest, even above `--root` | **Fixed.** Servers with a root register it as a ceiling (`addChainCeiling`, lifted on close); the manifest walk and the template guess never go above it. Tested in unit and live: a `proyecto.json` planted above the root no longer makes `/next` reach a video outside it. Plain `frameback open` (no root) keeps the 8-folder walk. |
| I4 | `--share` (lan) listens on every private interface, VM/container bridges included | **Mitigated, default kept.** On start, `--share` on the local network prints every address it listens on and recommends `--share tailscale` (live: 7 addresses listed on this Mac). The default is not changed to Tailscale-only: SPEC §9 does not ask for it, the documented and supported use "review on the home wifi without Tailscale" would break, and the listeners are key-gated and interface-checked. SECURITY.md explains it. |
| I1 | `/media/:rid/previous`, `/api/me` 403 for the owner | Fixed earlier (BL-087); in the route table. |
| I2 | presence re-read `events.ndjson` on every call | Fixed earlier (cache by size, mtime, inode). |
| I6 | Tailscale IP in a backlog item | Gone from the repo (checked). |
| L4 | race on parent folders between check and open/rename (needs local write access) | **Still open, documented** (Node has no `openat`; same family as H5). |
| H5, H6 (script review) | sidecar TOCTOU, `script-versions` re-reads | Out of this item's scope; unchanged. |

## Notes

- The only remote GET with a side effect stays `/media/:rid/next` (registers the agent's stored `nextVideo`); with a
  root, it can no longer be steered by a planted manifest above it.
- Paired devices are the owner principal: the suite runs every owner check with a device cookie too.
- Docs updated: SECURITY.md (paired-device column, routes table, projects root, limits, `--share` interfaces), README
  (Projects and navigation), PROTOCOL §9.6 and new §9.10–9.12 (adopt, create folder/project, who may call what and
  limits), INTEGRATION §3, CHANGELOG.

**Verdict:** OK to push from a security standpoint once the branch is merged with the parallel lanes and the suite
re-runs green on the merge.
