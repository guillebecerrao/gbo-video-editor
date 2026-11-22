import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cpSync, promises as fs, symlinkSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chainContext } from "../core/chain.js";
import { COMMENT_LIMITS } from "../core/schema.js";
import { DEVICE_COOKIE, DeviceStore } from "./devices.js";
import { startServer, type RunningServer } from "./index.js";
import { exposureWarning, ownerCookieName, shareCookieName, type ShareNetwork } from "./share.js";

let tmp: string;
let server: RunningServer;
let video: string;
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
const dataUrl = `data:image/jpeg;base64,${JPEG.toString("base64")}`;

const api = (p: string, init: RequestInit & { json?: unknown } = {}) =>
  fetch(`${server.url}${p}`, {
    ...init,
    headers: { ...(init.json !== undefined ? { "Content-Type": "application/json" } : {}), ...init.headers },
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });
const getJson = async <T>(p: string): Promise<T> => (await api(p)).json() as Promise<T>;

beforeAll(async () => {
  tmp = await fs.mkdtemp(path.join(os.tmpdir(), "fb-hard-"));
  video = path.join(tmp, "clip.mp4");
  await fs.writeFile(video, Buffer.alloc(5000, 3));
  server = await startServer({ port: 0, serveWeb: false });
  await api("/api/reviews", { method: "POST", json: { video } });
});
afterAll(async () => {
  await server.close();
  await fs.rm(tmp, { recursive: true, force: true });
});

describe("hardening", () => {
  it("sends anti-framing headers", async () => {
    const res = await api("/api/health");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });

  it("answers an unsatisfiable Range with 416, not 500", async () => {
    const res = await api("/media/clip/video", { headers: { Range: "bytes=999999-" } });
    expect(res.status).toBe(416);
    expect((await api("/media/clip/video", { headers: { Range: "bytes=0-9" } })).status).toBe(206);
  });

  it("validates snapshots, regions, times and blank bodies", async () => {
    const post = (comment: unknown, snapshotDataUrl?: string) =>
      api("/api/reviews/clip/comments", { method: "POST", json: { comment, snapshotDataUrl } });
    const ok = { anchor: { time: { start: 1 } }, category: "cut", body: "ok" };
    expect((await post(ok, "data:image/jpeg;base64,aGVsbG8gd29ybGQ=")).status).toBe(400); // not a JPEG
    expect((await post(ok, "data:image/jpeg;base64,@@@")).status).toBe(400); // not base64
    expect((await post({ ...ok, body: "   " })).status).toBe(400);
    expect((await post({ ...ok, anchor: { region: { shape: "rect", x: 0.9, y: 0, w: 0.9, h: 0.1 }, time: { start: 1 } } })).status).toBe(400);
    expect((await post(ok, dataUrl)).status).toBe(201);
    await api("/api/reviews/clip/video-info", { method: "POST", json: { duration: 10 } });
    expect((await post({ ...ok, anchor: { time: { start: 99999 } } })).status).toBe(400);
  });

  it("re-freezes the timeline for an explicit --edl, and rejects a missing or broken one", async () => {
    const edl = path.join(tmp, "edl.json");
    await fs.writeFile(edl, JSON.stringify({ ranges: [{ source: "a", start: 0, end: 5 }] }));
    const reg = (body: object) => api("/api/reviews", { method: "POST", json: { video, ...body } });
    expect(await getJson("/api/reviews/clip/timeline")).toBeNull();
    expect((await reg({ edl })).status).toBe(200);
    expect(await getJson("/api/reviews/clip/timeline")).toMatchObject({ origin: "edl" });
    const missing = await reg({ edl: path.join(tmp, "nope.json") });
    expect(missing.status).toBe(400);
    expect(((await missing.json()) as { error: string }).error).toMatch(/not found/);
    await fs.writeFile(path.join(tmp, "bad.json"), JSON.stringify({ ranges: [{ source: "a", start: "x", end: 1 }] }));
    expect((await reg({ edl: path.join(tmp, "bad.json") })).status).toBe(400);
  });

  it("reports carried comments and warnings when registering", async () => {
    const second = path.join(tmp, "clip_v2.mp4");
    await fs.writeFile(second, "x");
    const body = (await (await api("/api/reviews", { method: "POST", json: { video: second } })).json()) as { carried: number; warnings: string[] };
    expect(body.carried).toBeGreaterThan(0);
    expect(Array.isArray(body.warnings)).toBe(true);
  });
});

// ======================================================================================================================
// BL-054 / EP-006 N12 — the navigation epic's attack suite, end to end against one share-mode server over a projects
// root, with every principal: trusted local client, owner link, paired device (= owner), reviewer link, nobody.
// The per-feature suites (files, uploads, finals, adopt, folders, projects, principals, reviewer-scope) go deeper; this
// one keeps the acceptance list of BL-054 in one place. Synthetic names only (this repository is public).
// ======================================================================================================================

describe("BL-054 · EP-006 attack suite (share mode, projects root, all principals)", () => {
  const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../core/__fixtures__/projects/root");
  const P = "clientes/2026-11-20_ia_entrevista-calle";
  const LEGACY = "2026-10-03_marca-personal_charla";
  const V07 = "entregas/ia_entrevista-calle_reel_v07.mp4";
  const TS_NAME = "review-mac.example.ts.net";
  const NET: ShareNetwork = { links: [{ host: TS_NAME, kind: "tailscale" }], accepted: [TS_NAME], listen: [] };
  const SECRET = "TOP-SECRET-OUTSIDE-THE-ROOT";

  let dir: string;
  let root: string;
  let outside: string;
  let s: RunningServer;
  let deviceToken: string;

  type Res = { status: number; headers: http.IncomingHttpHeaders; body: string };
  function req(method: string, p: string, headers: Record<string, string>, body?: string | Buffer): Promise<Res> {
    return new Promise((resolve, reject) => {
      const r = http.request({ host: "127.0.0.1", port: s.port, path: p, method, headers }, (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString() }));
      });
      r.on("error", reject);
      if (body !== undefined) r.write(body);
      r.end();
    });
  }
  type Who = "local" | "owner" | "device" | "reviewer" | "nobody";
  const headersOf = (who: Who): Record<string, string> => {
    if (who === "local") return { Host: `127.0.0.1:${s.port}` };
    const cookie =
      who === "owner" ? `${ownerCookieName(s.share!)}=${s.share!.ownerKey}` :
      who === "device" ? `${DEVICE_COOKIE}=${deviceToken}` :
      who === "reviewer" ? `${shareCookieName(s.share!)}=${s.share!.key}` : undefined;
    return { Host: TS_NAME, ...(cookie ? { Cookie: cookie } : {}) };
  };
  const call = (who: Who, method: string, p: string, json?: unknown, extra: Record<string, string> = {}) =>
    req(method, p, { ...headersOf(who), ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...extra }, json !== undefined ? JSON.stringify(json) : undefined);
  const q = encodeURIComponent;

  /** Every file under `d`, relative, sorted (to prove that nothing was written). */
  async function tree(d: string): Promise<string[]> {
    const out: string[] = [];
    const walk = async (rel: string) => {
      for (const e of await fs.readdir(path.join(d, rel), { withFileTypes: true })) {
        const r = rel ? `${rel}/${e.name}` : e.name;
        out.push(r);
        if (e.isDirectory() && !e.isSymbolicLink()) await walk(r);
      }
    };
    await walk("");
    return out.sort();
  }

  beforeAll(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "fb-nav-attacks-"));
    root = path.join(dir, "root");
    outside = path.join(dir, "outside");
    cpSync(FIXTURE, root, { recursive: true });
    await fs.writeFile(path.join(root, P, V07), Buffer.alloc(4000, 7));
    await fs.mkdir(path.join(root, P, "contexto"), { recursive: true });
    await fs.writeFile(path.join(root, P, "contexto/diagram.svg"), '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await fs.writeFile(path.join(root, P, "contexto/page.html"), "<script>alert(1)</script>");
    await fs.writeFile(path.join(root, P, "contexto/PAGE.XHTML"), "<script>alert(1)</script>");
    await fs.mkdir(outside);
    await fs.writeFile(path.join(outside, "notes.txt"), SECRET);
    await fs.writeFile(path.join(outside, "secret_reel_v01.mp4"), SECRET);
    // symlinks that leave the root: a file, a folder, a whole "project", raw/ of another project
    symlinkSync(path.join(outside, "secret_reel_v01.mp4"), path.join(root, P, "entregas", "ia_entrevista-calle_reel_v09.mp4"));
    symlinkSync(outside, path.join(root, P, "contexto", "escape"));
    symlinkSync(outside, path.join(root, "clientes", "2026-11-21_ia_escape"));
    await fs.mkdir(path.join(root, "clientes", "2026-11-01_ia_taller-mixto", "raw"), { recursive: true }).catch(() => {});
    const home = path.join(dir, "home");
    const store = new DeviceStore(home);
    const { code } = await store.createPairing({ name: "test phone" });
    const redeemed = await store.redeem(code);
    if (!redeemed.ok) throw new Error("pairing failed");
    deviceToken = redeemed.token;
    s = await startServer({ port: 0, serveWeb: false, share: "tailscale", shareNetwork: NET, root, devicesHome: home });
    // a review, so that the reviewer key is a live credential (the primary key belongs to the first review)
    const loose = path.join(dir, "loose_v01.mp4");
    await fs.writeFile(loose, Buffer.alloc(3000, 1));
    await s.registry.register(loose, {});
  });
  afterAll(async () => {
    await s?.close();
    await fs.rm(dir, { recursive: true, force: true });
  });

  // ---------------------------------------------------------------------------------------------- traversal --

  const EVIL = [
    "..", "../outside", "../../outside/notes.txt", "raw/../../..",
    "%2e%2e/outside", "%2e%2e%2f%2e%2e%2foutside", "%252e%252e%252foutside", "..%2f..%2foutside", "%2e%2e%5coutside",
    "/etc/passwd", "C:/Windows/win.ini", "~/x", "\\\\server\\share", "raw\\..\\..\\outside",
    "raw/x\u0000.txt", "raw/\u0000", "%00", "raw/\u0007",
    // Unicode look-alikes and overlong forms: never a separator or a dot segment for the server or the file system
    "\uFF0E\uFF0E/outside", "\uFF0E\uFF0E\uFF0Foutside", "\u2025/outside", "..\u2215outside", "..\u29F8outside",
    "%c0%ae%c0%ae/outside", "%e0%80%ae%e0%80%ae/outside", "..%c0%af..%c0%afoutside", "%uff0e%uff0e/outside",
    "contexto/\u202Eexcolsid.svg", ".\u0301./outside",
  ];

  it("traversal (.., encoded, absolute, NUL, Unicode) on every EP-006 path parameter → refused, nothing leaks or is written", async () => {
    const before = await tree(dir);
    for (const who of ["owner", "device", "local"] as const) {
      for (const e of EVIL) {
        const attempts: [string, string, unknown?][] = [
          ["GET", `/api/project?path=${q(e)}`],
          ["GET", `/api/project/files?path=${q(e)}`],
          ["GET", `/api/project/files?path=${q(P)}&dir=${q(e)}`],
          ["GET", `/media/project/file?path=${q(P)}&file=${q(e)}`],
          ["GET", `/media/project/file?path=${q(e)}&file=brief.md`],
          ["GET", `/api/folders?path=${q(e)}`],
          ["POST", "/api/project/open-review", { path: P, file: e }],
          ["POST", "/api/project/open-review", { path: e, file: V07 }],
          ["POST", "/api/project/final", { path: P, file: e, dryRun: true }],
          ["POST", "/api/project/final", { path: e, file: V07, dryRun: true }],
          ["POST", "/api/project/uploads", { path: e, dest: "raw", name: "x.mp4", size: 5, lastModified: 1 }],
          ["POST", "/api/project/adopt/plan", { path: e }],
          ["POST", "/api/folders", { parent: e, name: "nueva" }],
          ["POST", "/api/projects", { parent: e, date: "2026-11-22", topic: "ia", situation: "prueba" }],
        ];
        for (const [method, p, body] of attempts) {
          const r = await call(who, method, p, body);
          const label = `${who} ${method} ${p} ${body ? JSON.stringify(body) : ""}`;
          expect([400, 403, 404], label).toContain(r.status);
          expect(r.body, label).not.toContain(SECRET);
          expect(r.body, label).not.toContain(dir);
          expect(r.body, label).not.toContain(os.homedir());
        }
      }
    }
    // nothing was created anywhere (not in the root, not outside it): uploads, folders, projects, finals all refused
    expect(await tree(dir)).toEqual(before);
  });

  it("an upload name with traversal or Unicode tricks lands (sanitised) directly in raw/ or is refused; svg/html names are refused", async () => {
    for (const name of ["../../evil.mp4", "..\u2215..\u2215evil.mp4", "\uFF0E\uFF0E\uFF0Fevil.mp4", "x.mp4\u202Egpj.html", "diagram.svg", "page.html", "x.mp4\u0000.html"]) {
      const r = await call("owner", "POST", "/api/project/uploads", { path: P, dest: "raw", name, size: 5, lastModified: 1 });
      if (r.status === 201) {
        const finalName = JSON.parse(r.body).finalName as string;
        expect(finalName, name).not.toMatch(/[/\\\u0000]|^\.|\.\./);
        expect(finalName, name).toMatch(/\.mp4$/);
        expect(r.body).not.toContain(dir);
        expect((await call("owner", "DELETE", `/api/uploads/${JSON.parse(r.body).uploadId}`)).status).toBe(200);
      } else {
        expect([400, 415], name).toContain(r.status);
      }
    }
    await expect(fs.access(path.join(root, "clientes", "evil.mp4"))).rejects.toThrow();
    await expect(fs.access(path.join(root, "evil.mp4"))).rejects.toThrow();
  });

  // ---------------------------------------------------------------------------------------------- symlinks --

  it("a symlink that leaves the root (file, folder, project) → 403 or 404, never its content", async () => {
    const attempts: [string, string, unknown?][] = [
      ["GET", `/media/project/file?path=${q(P)}&file=${q("entregas/ia_entrevista-calle_reel_v09.mp4")}`],
      ["GET", `/media/project/file?path=${q(P)}&file=${q("contexto/escape/notes.txt")}`],
      ["GET", `/api/project/files?path=${q(P)}&dir=${q("contexto/escape")}`],
      ["GET", `/api/project?path=${q("clientes/2026-11-21_ia_escape")}`],
      ["GET", `/api/project/files?path=${q("clientes/2026-11-21_ia_escape")}`],
      ["GET", `/api/folders?path=${q("clientes/2026-11-21_ia_escape")}`],
      ["POST", "/api/project/open-review", { path: P, file: "entregas/ia_entrevista-calle_reel_v09.mp4" }],
      ["POST", "/api/project/final", { path: P, file: "entregas/ia_entrevista-calle_reel_v09.mp4", dryRun: true }],
      ["POST", "/api/project/uploads", { path: "clientes/2026-11-21_ia_escape", dest: "raw", name: "x.mp4", size: 5, lastModified: 1 }],
      ["POST", "/api/folders", { parent: "clientes/2026-11-21_ia_escape", name: "nueva" }],
    ];
    for (const who of ["owner", "device", "local"] as const) {
      for (const [method, p, body] of attempts) {
        const r = await call(who, method, p, body);
        const label = `${who} ${method} ${p} ${body ? JSON.stringify(body) : ""}`;
        expect([400, 403, 404], label).toContain(r.status);
        expect(r.body, label).not.toContain(SECRET);
        expect(r.body, label).not.toContain(dir);
      }
    }
    // the escaping project is not even listed
    const list = await call("owner", "GET", "/api/projects");
    expect(list.status).toBe(200);
    expect(list.body).not.toContain("2026-11-21_ia_escape");
    expect(await fs.readdir(outside)).toEqual(["notes.txt", "secret_reel_v01.mp4"]);
  });

  // ------------------------------------------------------------------------------------------- principals --

  /** Every route EP-006 (and EP-005 R1/R3 on top of it) added: [method, path, body]. */
  const PROJECT_ROUTES: [string, string, unknown?][] = [
    ["GET", "/api/projects"],
    ["GET", `/api/project?path=${q(P)}`],
    ["GET", `/api/project/files?path=${q(P)}`],
    ["GET", `/media/project/file?path=${q(P)}&file=${q(V07)}`],
    ["HEAD", `/media/project/file?path=${q(P)}&file=${q(V07)}`],
    ["GET", "/api/folders"],
    ["POST", "/api/project/open-review", { path: P, file: V07 }],
    ["POST", "/api/project/uploads", { path: P, dest: "raw", name: "r.mp4", size: 5, lastModified: 1 }],
    ["GET", "/api/uploads/u-00000000"],
    ["PUT", "/api/uploads/u-00000000"],
    ["DELETE", "/api/uploads/u-00000000"],
    ["POST", "/api/project/final", { path: P, file: V07, acknowledgeOpen: true }],
    ["POST", "/api/project/adopt/plan", { path: LEGACY }],
    ["POST", "/api/project/adopt/apply", { path: LEGACY, planHash: "0".repeat(64) }],
    ["POST", "/api/project/adopt/undo", { path: LEGACY, log: "20261122T000000000Z-abcdef" }],
    ["POST", "/api/folders", { parent: "", name: "reviewer-was-here" }],
    ["POST", "/api/projects", { parent: "", date: "2026-11-22", topic: "reviewer", situation: "was-here" }],
    ["GET", "/api/me"],
  ];

  it("the reviewer link gets 403 on every project route (also with case, slash and encoding tricks); nobody gets 401; nothing is written", async () => {
    const before = await tree(root);
    for (const [method, p, body] of PROJECT_ROUTES) {
      const variants = [p, p.replace("/api/", "/API/").replace("/media/", "/Media/"), p.replace(/(\?|$)/, "/$1"), p.replace("/project", "/%70roject")];
      for (const v of variants) {
        const r = await call("reviewer", method, v, body);
        expect([403, 404], `reviewer ${method} ${v}`).toContain(r.status);
        if (v === p) expect(r.status, `reviewer ${method} ${v}`).toBe(403);
        expect(r.body).not.toContain(dir);
      }
      expect((await call("nobody", method, p, body)).status, `nobody ${method} ${p}`).toBe(401);
    }
    expect(await tree(root)).toEqual(before);
  });

  it("owner and paired device: adopt/apply and adopt/undo → 403 and nothing moves; local-only routes → 403", async () => {
    const before = await tree(root);
    const plan = await call("owner", "POST", "/api/project/adopt/plan", { path: LEGACY });
    expect(plan.status).toBe(200);
    const { planHash } = JSON.parse(plan.body) as { planHash: string };
    expect(planHash).toMatch(/^[0-9a-f]{64}$/);
    expect((await call("device", "POST", "/api/project/adopt/plan", { path: LEGACY })).status).toBe(200);
    for (const who of ["owner", "device"] as const) {
      for (const p of ["/api/project/adopt/apply", "/API/project/adopt/apply", "/api/project/adopt/apply/", "/api/project/adopt/%61pply"]) {
        expect([403, 404], `${who} ${p}`).toContain((await call(who, "POST", p, { path: LEGACY, planHash })).status);
      }
      expect((await call(who, "POST", "/api/project/adopt/apply", { path: LEGACY, planHash })).status).toBe(403);
      expect((await call(who, "POST", "/api/project/adopt/apply", { path: LEGACY, planHash }, { "X-HTTP-Method-Override": "GET" })).status).toBe(403);
      expect((await call(who, "POST", "/api/project/adopt/undo", { path: LEGACY, log: "20261122T000000000Z-abcdef" })).status).toBe(403);
      // the other local-only functions
      expect((await call(who, "POST", "/api/reviews", { video: "/etc/hosts" })).status).toBe(403);
      expect((await call(who, "GET", "/api/share")).status).toBe(403);
      expect((await call(who, "GET", "/api/health")).status).toBe(403);
    }
    // the legacy project is untouched: RAW/ still there, no manifest, no .frameback/
    expect(await tree(root)).toEqual(before);
    await fs.access(path.join(root, LEGACY, "RAW"));
    await expect(fs.access(path.join(root, LEGACY, "proyecto.json"))).rejects.toThrow();
    await expect(fs.access(path.join(root, LEGACY, ".frameback"))).rejects.toThrow();
  });

  // ---------------------------------------------------------------------------------------------- uploads --

  it("an upload part over 8 MiB → 413 (owner, device and local); the offset does not move", async () => {
    const MiB = 1024 * 1024;
    for (const who of ["owner", "device", "local"] as const) {
      const c = await call(who, "POST", "/api/project/uploads", { path: P, dest: "raw", name: `big-${who}.mp4`, size: 20 * MiB, lastModified: 1 });
      expect(c.status, who).toBe(201);
      const id = JSON.parse(c.body).uploadId as string;
      const put = await req("PUT", `/api/uploads/${id}`, { ...headersOf(who), "Content-Type": "application/octet-stream", "Upload-Offset": "0" }, Buffer.alloc(8 * MiB + 1));
      expect(put.status, who).toBe(413);
      const got = await call(who, "GET", `/api/uploads/${id}`);
      expect(JSON.parse(got.body).offset, who).toBe(0);
      expect((await call(who, "DELETE", `/api/uploads/${id}`)).status).toBe(200);
    }
  });

  // ------------------------------------------------------------------------------------------ inline types --

  it("svg, html and xhtml are never served inline: attachment, octet-stream, nosniff, sandbox CSP (even when asked inline)", async () => {
    for (const f of ["contexto/diagram.svg", "contexto/page.html", "contexto/PAGE.XHTML"]) {
      for (const extra of ["", "&download=0", "&inline=1"]) {
        for (const who of ["owner", "device", "local"] as const) {
          const r = await call(who, "GET", `/media/project/file?path=${q(P)}&file=${q(f)}${extra}`);
          expect(r.status, `${who} ${f}`).toBe(200);
          expect(r.headers["content-type"], f).toBe("application/octet-stream");
          expect(String(r.headers["content-disposition"]), f).toMatch(/^attachment;/);
          expect(r.headers["x-content-type-options"], f).toBe("nosniff");
          expect(String(r.headers["content-security-policy"]), f).toContain("sandbox");
        }
      }
    }
  });

  // ------------------------------------------------------------------------------------------------- CSRF --

  /** Every write route of the epic (and the review writes), as [method, path, body]. */
  const WRITES: [string, string, unknown?][] = [
    ["POST", "/api/project/open-review", { path: P, file: V07 }],
    ["POST", "/api/project/uploads", { path: P, dest: "raw", name: "csrf.mp4", size: 5, lastModified: 1 }],
    ["PUT", "/api/uploads/u-00000000"],
    ["DELETE", "/api/uploads/u-00000000"],
    ["POST", "/api/project/final", { path: P, file: V07, acknowledgeOpen: true }],
    ["POST", "/api/project/adopt/plan", { path: LEGACY }],
    ["POST", "/api/project/adopt/apply", { path: LEGACY, planHash: "0".repeat(64) }],
    ["POST", "/api/project/adopt/undo", { path: LEGACY, log: "20261122T000000000Z-abcdef" }],
    ["POST", "/api/folders", { parent: "", name: "csrf" }],
    ["POST", "/api/projects", { parent: "", date: "2026-11-22", topic: "csrf", situation: "attack" }],
    ["POST", "/api/reviews/loose_v01/comments", { comment: { anchor: { scope: "video" }, category: "other", body: "csrf" } }],
    ["POST", "/api/reviews/loose_v01/submit"],
  ];

  it("CSRF: a foreign Origin (or Origin: null) → 403 on every write, for every principal; nothing is written", async () => {
    const before = await tree(dir);
    for (const who of ["owner", "device", "local", "reviewer"] as const) {
      for (const origin of ["http://evil.example", "null", `http://${TS_NAME}.evil.example`, `https://${TS_NAME}`]) {
        for (const [method, p, body] of WRITES) {
          const r = await call(who, method, p, body, { Origin: origin });
          expect(r.status, `${who} ${method} ${p} Origin=${origin}`).toBe(403);
        }
      }
    }
    expect(await tree(dir)).toEqual(before);
  });

  it("a cross-site form post cannot upload: the PUT needs application/octet-stream, the create needs JSON", async () => {
    const c = await call("owner", "POST", "/api/project/uploads", { path: P, dest: "raw", name: "form.mp4", size: 5, lastModified: 1 });
    const id = JSON.parse(c.body).uploadId as string;
    for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data; boundary=x"]) {
      expect((await req("PUT", `/api/uploads/${id}`, { ...headersOf("owner"), "Content-Type": type, "Upload-Offset": "0" }, "abcde")).status, type).toBe(415);
      const form = await req("POST", "/api/project/uploads", { ...headersOf("owner"), "Content-Type": type }, JSON.stringify({ path: P, dest: "raw", name: "f.mp4", size: 5, lastModified: 1 }));
      expect(form.status, type).toBe(400);
    }
    expect((await call("owner", "DELETE", `/api/uploads/${id}`)).status).toBe(200);
  });

  // ------------------------------------------------------------------------- deferred items of the review --

  it("I5: comment bodies and thread replies have a length limit (20 000 characters) for every principal", async () => {
    const long = "x".repeat(COMMENT_LIMITS.body + 1);
    const ok = "y".repeat(COMMENT_LIMITS.body);
    const post = (who: Who, body: string) => call(who, "POST", "/api/reviews/loose_v01/comments", { comment: { anchor: { scope: "video" }, category: "other", body } });
    for (const who of ["reviewer", "owner", "local"] as const) expect((await post(who, long)).status, who).toBe(400);
    const created = await post("reviewer", ok);
    expect(created.status).toBe(201);
    const id = JSON.parse(created.body).id as string;
    expect((await call("reviewer", "PATCH", `/api/reviews/loose_v01/comments/${id}`, { body: long })).status).toBe(400);
    expect((await call("reviewer", "POST", `/api/reviews/loose_v01/comments/${id}/thread`, { text: "z".repeat(COMMENT_LIMITS.threadText + 1) })).status).toBe(400);
    expect((await call("reviewer", "POST", `/api/reviews/loose_v01/comments/${id}/thread`, { text: "z".repeat(COMMENT_LIMITS.threadText) })).status).toBe(200);
  });
});

describe("BL-054 · I3: the chain's manifest search stops at the projects root", () => {
  it("a proyecto.json planted above --root is ignored while a server over that root runs", async () => {
    const d = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "fb-ceiling-")));
    try {
      // d/proyecto.json (planted, outside the root) with d/entregas/ holding a "next version"
      await fs.writeFile(path.join(d, "proyecto.json"), JSON.stringify({ schemaVersion: 1, kind: "frameback.project", name: "planted", created: "2026-11-22" }));
      await fs.mkdir(path.join(d, "entregas"));
      await fs.writeFile(path.join(d, "entregas", "x_reel_v02.mp4"), "outside");
      const r = path.join(d, "root");
      await fs.mkdir(path.join(r, "loose"), { recursive: true });
      const video = path.join(r, "loose", "x_reel_v01.mp4");
      await fs.writeFile(video, "inside");
      expect((await chainContext(video))?.root).toBe(d); // without a root: the planted manifest wins (plain `open`)
      const server = await startServer({ port: 0, serveWeb: false, root: r });
      try {
        const ctx = await chainContext(video);
        expect(ctx).not.toBeNull();
        expect(ctx!.root === r || ctx!.root.startsWith(r + path.sep)).toBe(true);
      } finally {
        await server.close();
      }
      expect((await chainContext(video))?.root).toBe(d); // lifted again on close
    } finally {
      await fs.rm(d, { recursive: true, force: true });
    }
  });
});

describe("BL-054 · I4: --share on the local network says where it listens", () => {
  it("lists the LAN addresses (bridges included) and points at --share tailscale; silent for tailscale", () => {
    const lines = exposureWarning("lan", ["127.0.0.1", "192.168.1.20", "192.168.64.1", "100.101.102.103"]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("2 local network addresses: 192.168.1.20, 192.168.64.1");
    expect(lines[0]).toContain("--share tailscale");
    expect(lines[0]).not.toContain("100.101.102.103");
    expect(exposureWarning("tailscale", ["127.0.0.1", "100.101.102.103"])).toEqual([]);
    expect(exposureWarning("lan", ["127.0.0.1"])).toEqual([]);
  });
});
