# Frameback: security review of the unpushed batch (origin/main..main)

- **Date:** 2026-11-22. **Code reviewed:** main at 2f5fa4c (199 commits ahead of origin/main). The only later commit, f664167, touches docs only.
- **Method:** I read the new server, core and web code, then attacked a built binary (`npm ci && npm run build`) in a temporary detached worktree. Test setup: `frameback serve --root <fixture> --share tailscale --port 5140`, plus `frameback open --share tailscale --port 5140 <video>` attached to it. Remote requests came from the Tailscale address <ip-tailscale>, so the server treated them as remote (not loopback). Afterwards the worktree, fixtures and processes were removed. I did not touch ports 4747/4748/4749/4760/5061.
- **Already covered elsewhere:** items in `backlog/revisiones/2026-11-22-seguridad-guion.md` (H1–H8) and in `SECURITY.md` are not reported again. Where one of them is still open, it is only mentioned.

## Summary

| Severity | Count |
|---|---|
| High | 0 |
| Medium | 1 |
| Low | 5 |
| Info | 6 |

There is no auth bypass and no path escape. Every attempt to get owner rights with a reviewer cookie, or local rights with an owner cookie, was refused. All path-traversal and symlink tricks were refused. `npm audit --omit=dev` found 0 vulnerabilities, and no secrets are in the diff.

---

## M1 (Medium): a reviewer link can see every review the owner has opened, in every project

**Where:**
- `src/server/app.ts:250-254` (`GET /api/reviews` lists the whole registry)
- `src/server/app.ts:263` and `:418` (any `rid` in the registry is served to the reviewer)
- `src/server/projects.ts:606-640` (`open-review` adds to that same registry)
- `src/server/share.ts:305-318` (allowlist with `RID = [^/]+`)

**What happens:** reviews are not tied to a link. A reviewer key unlocks every entry in the process-wide registry. With `serve --root --share`, the owner browses the projects and opens reviews (`POST /api/project/open-review`), and each one joins the registry. If the owner then runs `frameback open --share <video>` to share one review, it attaches to the running server and prints the reviewer link (key from `/api/share`). That link then gives:
- the list of every review open on the server (`GET /api/reviews`);
- each review's bundle, comments, frozen script and earlier script versions, events, presence and video bytes;
- the same for any review the owner opens later.

These can belong to other clients' projects. SECURITY.md ("Open the review(s) already open on this server") was written when one `open` meant one video. With the projects root, the reviewer's reach now quietly grows with whatever the owner clicks. The share warning says nothing about this.

**Reproduced:**
1. `serve --root R --share tailscale`.
2. As owner, `open-review` `clientes/2026-11-20_ia_entrevista-calle/entregas/…_reel_v07.mp4`, then `clientes/2026-11-01_ia_taller-mixto/deliveries/ia_taller-mixto_feed_v01.mp4`.
3. Run `frameback open --share tailscale --port 5140 …_reel_v07.mp4` and take the reviewer link from its stdout.
4. With the reviewer cookie:
   - `GET /api/reviews` returned all 3 reviews, including `ia_taller-mixto_feed_v01` from the other project;
   - `GET /api/reviews/ia_taller-mixto_feed_v01` returned 200 with the full bundle;
   - `GET /media/ia_taller-mixto_feed_v01/video` returned 206 with the video bytes.

**Fix:** scope the reviewer key to a set of review ids.
- Option A: one reviewer key per shared review (the `r=` of the link), or `allowedRids` in the share config, filled by `/api/share?rid=` and by `open`.
- Then check `rid ∈ allowed` in `entryOf` for the reviewer principal. Filter `GET /api/reviews` to that set.
- `/media/:rid/next` should add the next rid to the set only when the source rid is already in it.
- Option B, at minimum: have `serve --share` refuse to hand out a reviewer link (`/api/share` → 404 when a root is configured), and document the behaviour.

## L1 (Low): `/media/:rid/next` now follows the next version by file name, not only the agent's `nextVideo`

**Where:** `src/core/chain.ts:158-183` and `src/server/app.ts:430-438`.

**What happens:** when `review.nextVideo` is null, `resolveChainVideo(…, "next")` still picks the next version in the project by name and registers it (writing `review/<stem>/` and `review.json` on disk). This happens on a reviewer GET.

**Reproduced:** with the reviewer cookie, `GET /media/ia_entrevista-calle_reel_v06/next` (v06 has `nextVideo: null`) answered 302 to `/?r=…_reel_v07`. The reviewer can walk forward to the newest version on disk, including a version the agent has not delivered yet. Each step widens M1.

This also contradicts SECURITY.md ("`/media/:rid/next` registers review.nextVideo, a path written by the local agent").

**Fix:**
- For the reviewer principal, only follow a stored `nextVideo`. Name-based repair is fine for local and owner.
- Or update SECURITY.md to say this.
- Since this is a GET with side effects and the reviewer cookie is Lax, a cross-site link can trigger it. The impact is small, but a POST would be cleaner.

## L2 (Low): hidden-file rules are case-sensitive, but the macOS file system is not

**Where:** `src/core/project.ts:408-410` (`classify`), used by `src/server/files.ts:239,281,304,347`.

**What happens:** `review/`, `*.script.json`, `*.timeline.json` and `*.part` are compared case-sensitively. On APFS (case-insensitive) a different case opens the same file. Dot-files are unaffected because the leading dot does not change with case.

**Reproduced (owner cookie):**
- `GET /media/project/file?path=…&file=entregas/REVIEW/ia_entrevista-calle_reel_v07/review.json` returned 200 with the review JSON.
- `GET /api/project/files?…&dir=entregas/Review/<stem>` listed `comments/`, `events.ndjson` and `review.json`.
- `file=entregas/…_reel_v07.SCRIPT.JSON` returned 200; the lowercase name returns 404.

This reaches comments, events and snapshots of reviews that are not open, and sidecars. The impact is low because only the owner can do it and the owner can open those reviews anyway, but it breaks the documented "never listed nor served" rule.

**Fix:** compare in lowercase in `classify`: `segs.slice(0,-1).some(s => s.toLowerCase() === "review")`, `name.toLowerCase().endsWith(".script.json" | ".timeline.json" | ".part")`. Ideally also NFC-normalise.

## L3 (Low): the owner sees absolute paths in `open-review` warnings

**Where:**
- `src/core/script-source.ts:63-66` (`ignored ${name}: ${e.message}`; Node's fs messages include the full path);
- returned unredacted by `src/server/projects.ts:635-638` (`warnings: prepared.warnings`).

`redactPaths` in `app.ts:471` only runs on error bodies.

**Reproduced:** made `…_reel_v06.script.json` unreadable (mode 000), then the owner called `POST /api/project/open-review` for v06. The response contained `"warnings":["ignored …script.json: EACCES: permission denied, open '/private/tmp/…/sr-root/clientes/…/ia_entrevista-calle_reel_v06.script.json'"]`. SECURITY.md says the owner never gets absolute paths.

**Fix:** use `(e as NodeJS.ErrnoException).code ?? "unreadable"` instead of `e.message` in `script-source.ts`. As a backstop, run `redactPaths` over `warnings` for `res.locals.remote` in `open-review`, `POST /api/reviews` and `/media/:rid/next`.

## L4 (Low): file preview and upload have race windows on parent folders (needs write access to the project)

- **File preview.** `src/server/files.ts:348-353` runs `safeResolve` (realpath), then `open(…, O_NOFOLLOW)`. `O_NOFOLLOW` only protects the last path component. Someone who can write inside the project (for example a folder synced with a collaborator) could swap a parent folder for a symlink between the check and the open, and so read a file outside the project.
- **Upload.** `uploads.ts` re-checks `assertPlainDir`, then calls `link()` or `rename()` by path. The same kind of race exists there; it writes only into a dot-named file the server picks.

This needs local write access, so it is Low. It is the same family as H5 (still open).

**Fix:** open the parent folder first, check it with `fstat` and the expected device/inode, then open relative to it. In Node, walk each component with `O_NOFOLLOW|O_DIRECTORY` and re-check `realpath(fd)` (`/dev/fd/N` on macOS) after opening.

## L5 (Low): the upload free-space check ignores other uploads in progress

**Where:** `src/server/uploads.ts:402-410` and `:449,553`.

`assertSpace` checks `free - remaining(this session) ≥ 2 GiB`, ignoring other sessions. Up to 16 sessions × 8 GiB (by default; `--max-upload-gb` allows up to 50) can each pass alone and still fill the disk together. Finished uploads are only limited by rate (30 per minute). Only the owner and the local client can upload.

**Fix:** reserve the sum of `remaining` across all open sessions on the same device. Optionally set a daily byte budget per principal.

---

## Info

- **I1. `/media/:rid/previous` and `/api/me` answer 403 to the owner (and the reviewer).** `routeAction` does not map them (`capabilities.ts:43-64`), so `mayCall` denies them. This fails safe, but it is a functional gap for owner devices: the bundle's `previous.url` link fails, and the UI cannot ask who it is.
- **I2. The reviewer can see `GET /api/reviews/:rid/presence`.** It shows cursor names, whether an agent is listening and when it was last seen. Each call also re-reads the whole `events.ndjson` (`presence.ts:88-93`), so a reviewer could poll it to make the server re-read the file over and over (same family as H6). Consider caching it by events mtime and size.
- **I3. `chainContext` looks for a manifest up to 8 parent folders** (`chain.ts:64-74`). A `proyecto.json` placed above the projects root makes that folder the chain root, so `/next` could register a video from `<thatdir>/entregas/` that is outside `--root`. This needs local write access. Consider stopping the walk at the configured root.
- **I4. `--share` (lan) listens on every private interface, including VM and container bridges** (this Mac has 7 `192.168.x` interfaces). It is key-gated and documented, but `--share tailscale` is safer by default.
- **I5. Still open from earlier reviews:** H8 (no limit on comment `body` or thread text beyond 15 MB JSON), H5 and H6. Nothing new was added on those.
- **I6. Repo hygiene.** `backlog/items/BL-084-…md:33` contains the owner's Tailscale IP (<ip-tailscale>). It is reachable only inside the tailnet. No keys, tokens or other personal paths appear in the diff. The contact email in SECURITY.md is intentional.

---

## Tested and found clean

**Who can do what (live attacks against the running server):**
- **Reviewer cookie gets 403 on:** `/api/projects`, `/api/project/files`, `/media/project/file`, `/Media/project/file` (case), `/api/project/uploads`, `/api/project/open-review`.
- **Request tricks, all denied:** `X-HTTP-Method-Override`, a trailing `/`, `;` path params, `%70rojects` encoding, OPTIONS, HEAD on file routes.
- `//api/projects` returns only the SPA's index.html.
- **Owner cookie gets 403 on:** `/api/health`, `/API/HEALTH`, `/api/share`, `POST /api/reviews` (`/etc/hosts`), `video-info`.
- **Forged owner cookie** next to a valid reviewer cookie: still treated as the reviewer (403 on projects), the attempt is counted, and the owner cookie is cleared.
- **Host header:** remote `Host: 127.0.0.1` returns 401 (trust comes from the socket, not the header). A foreign `Host` returns 403 (DNS rebinding).

**Owner key handling:**
- Printed only on stderr by `serve`; never on stdout, never by the attaching `open`, never by `/api/share`.
- The owner landing page escapes the target. Its refresh target cannot be made to point off-site: `//evil.com`, `/\evil.com`, `///evil.com` and `"` injection were all neutralised.
- The reviewer 302 always points to a path on this server.

**CSRF:**
- A foreign `Origin` returns 403 on `open-review` and on upload PUT.
- Upload PUT also requires `Content-Type: application/octet-stream` (415 otherwise).
- Uploads need a JSON body.

**Paths (owner):**
- Refused: `..`, `%2e%2e`, `%2f`, an absolute `path`, `path=..`, a symlinked file out of the project, a symlinked folder out of the project (403 `outside_root`).
- Hidden and returning 404: `.env`, `.secret.part`, `.FRAMEBACK/`.

**Content served:**
- `.html` and `.svg` are served as `application/octet-stream`, as attachment, with `sandbox` CSP and `nosniff`.
- A polyglot `.gif` (HTML inside) is served as `image/gif` with `nosniff` and the app CSP (cannot run as HTML).
- `Content-Disposition` is sanitised: a file named `a"b<img…>.md` came through safely.
- In the UI, React escapes names; there is no `dangerouslySetInnerHTML`; links are built with `encodeURIComponent`.

**Uploads:**
- Names: `../../evil.mp4` became `_._evil.mp4`; `.htaccess.mp4` lost its leading dot; bidi `x.mp4‮gpj.html`, `.html` and `.json` were refused (415).
- An oversized file returns 413. A chunk past the declared size returns 413. Chunked bodies are capped. Offset resume works.
- The final file never overwrites an existing name (link + EEXIST, then a `-2`, `-3`… suffix). Session files are created with `O_EXCL|O_NOFOLLOW` and their inode is checked.

**Other:**
- `watch --cursor` names are validated, so cursor-file paths cannot escape.
- MCP additions take no paths.
- `adopt` is a read-only plan with no HTTP route mounted. The `final.approve` and `adopt` routes are not mounted (they 404 after the capability check).
- `npm audit --omit=dev`: 0 vulnerabilities.
- Secrets scan of the diff: clean.

## Fix priority before the push

1. **M1**: scope the reviewer key to review ids, or refuse reviewer links when a projects root is configured.
2. **L2**: lowercase the comparisons in `classify` (a one-line change plus tests).
3. **L3**: stop echoing `e.message` in script warnings and redact `warnings` for remote callers.
4. **L1**: reviewer `/next` only follows a stored `nextVideo`, or document the name-based behaviour.
5. **L4, L5, I1–I3**: follow-ups.
