#!/usr/bin/env node
/**
 * Browser check for the project's Review list (BL-123 + BL-122), in WebKit with a desktop and an iPhone 13 viewport.
 * Not part of `npm test`: it needs Playwright (not a dependency of Frameback) and ffmpeg. Install Playwright in a
 * throwaway folder and point this script at it:
 *
 *   npm run build
 *   (mkdir -p /tmp/fb-pw && cd /tmp/fb-pw && npm init -y >/dev/null && npm i playwright && npx playwright install webkit)
 *   PLAYWRIGHT_DIR=/tmp/fb-pw node scripts/browser-review-list.mjs
 *
 * Synthetic data only: one project with 8 pieces (yt + 7 reels) and 38 versions (older ones archived in `anteriores/`
 * and delivered). Then, on the desktop and on the iPhone:
 *   1. the list shows one block per piece, the current version on top and the earlier ones folded;
 *   2. the reel approved as final reads "Final ✓" (never "In review") and its piece reads as done;
 *   3. the counters: a question from the agent and a comment carried to verify are "needs you";
 *   4. a Process review sent 30 minutes ago that no agent took is flagged with its age; a listening agent is named;
 *   5. versions never opened stand out; opening one from the list shows "← Reviews", which goes back to the list, and
 *      the version is no longer "Not opened";
 *   6. no horizontal overflow on the phone; time to show the list.
 * FRAMEBACK_BROWSER_PORT picks the port (default: a free one); SCREENSHOT_DIR saves desktop and iPhone screenshots.
 * Exits 0 on PASS, 1 on FAIL.
 */
import { spawn, execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "dist/cli/index.js");
const PROJECT = "2026-12-01_demo_charla";
const BASE = "demo_charla";
const PIECES = [
  ["yt", 3, "16x9"],
  ["reel", 5, "9x16"],
  ["reel-2-hook", 5, "9x16"],
  ["reel-3-tip", 5, "9x16"],
  ["reel-4-qa", 5, "9x16"],
  ["reel-5-quality", 5, "9x16"],
  ["reel-6-cost", 5, "9x16"],
  ["reel-7-taste", 5, "9x16"],
];

const pwDir = process.env.PLAYWRIGHT_DIR;
if (!pwDir) {
  console.error("Set PLAYWRIGHT_DIR to a folder where `playwright` is installed (see the header of this script).");
  process.exit(1);
}
const { webkit, devices } = createRequire(path.join(path.resolve(pwDir), "package.json"))("playwright");
const shots = process.env.SCREENSHOT_DIR || null;

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });

let failed = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
  if (!ok) failed++;
}
const metric = (name, value) => console.log(`  ..  ${name}: ${value}`);

const tmp = await mkdtemp(path.join(os.tmpdir(), "frameback-review-list-"));
const rootDir = path.join(tmp, "root");
const proj = path.join(rootDir, PROJECT);
const P = (rel) => path.join(proj, ...rel.split("/"));
const pad = (n) => String(n).padStart(2, "0");
const fileOf = (piece, ratio, v, archived) => `entregas/${piece}/${archived ? "anteriores/" : ""}${BASE}_${piece}_${ratio}_v${pad(v)}.mp4`;

// ------------------------------------------------------------------ fixture ----
const clip = {};
for (const [ratio, size] of [["9x16", "180x320"], ["16x9", "320x180"]]) {
  clip[ratio] = path.join(tmp, `clip_${ratio}.mp4`);
  await run(process.env.FFMPEG || "ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", `color=c=0x203040:s=${size}:r=10:d=2`,
    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", clip[ratio],
  ]);
}
await mkdir(proj, { recursive: true });
await writeFile(P("proyecto.json"), JSON.stringify({ schemaVersion: 1, kind: "frameback.project", name: PROJECT, pieces: PIECES.map(([id]) => ({ id })) }, null, 2));
for (const [piece, n, ratio] of PIECES) {
  await mkdir(P(`entregas/${piece}/anteriores`), { recursive: true });
  for (let v = 1; v <= n; v++) await copyFile(clip[ratio], P(fileOf(piece, ratio, v, v < n)));
}

const port = Number(process.env.FRAMEBACK_BROWSER_PORT) || (await freePort());
const base = `http://127.0.0.1:${port}`;
const env = { ...process.env, FRAMEBACK_HOME: path.join(tmp, "home") };
const server = spawn(process.execPath, [cli, "serve", "--root", rootDir, "--port", String(port), "--no-open"], { stdio: "ignore", env });
const browser = await webkit.launch();
const api = async (method, p, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${await r.text()}`);
  return r.json();
};
const agent = (...args) => run(process.execPath, [cli, ...args], { env });
const comment = (rid, body, start = 0.5) => api("POST", `/api/reviews/${encodeURIComponent(rid)}/comments`, { comment: { anchor: { time: { start, end: null } }, category: "cut", body } });

try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* not yet */ }
    if (i > 150) throw new Error("server did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  // every version gets a review; the older ones were sent, processed and delivered (the next version exists)
  const rids = {};
  for (const [piece, n, ratio] of PIECES) {
    for (let v = 1; v <= n; v++) {
      const file = fileOf(piece, ratio, v, v < n);
      if (v === n && ["reel-4-qa", "reel-6-cost"].includes(piece)) continue; // never opened: no review at all
      rids[file] = (await api("POST", "/api/project/open-review", { path: PROJECT, file })).rid;
      if (v < n) {
        const c = await comment(rids[file], `note ${v}`);
        await api("POST", `/api/reviews/${encodeURIComponent(rids[file])}/submit`);
        await agent("update", P(file), c.id, "--status", "applied", "--applied-in", `${BASE}_${piece}_${ratio}_v${pad(v + 1)}`);
        await agent("review", P(file), "--state", "processing");
        await agent("review", P(file), "--state", "delivered", "--next-video", P(fileOf(piece, ratio, v + 1, v + 1 < n)));
      }
    }
  }
  const cur = (piece) => { const [, n, ratio] = PIECES.find(([id]) => id === piece); return fileOf(piece, ratio, n, false); };
  const dirOf = (file) => P(`${path.posix.dirname(file)}/review/${path.posix.basename(file, ".mp4")}`);
  // reel: approved as final (its review stays "reviewing")
  await api("POST", "/api/project/final", { path: PROJECT, file: cur("reel"), acknowledgeOpen: true });
  // yt: the agent asked a question → needs you
  const q = await comment(rids[cur("yt")], "music too loud");
  await agent("reply", P(cur("yt")), q.id, "Lower it by 3 dB or 6 dB?", "--ask");
  // reel-2: Process review sent 30 min ago, no agent took it
  await comment(rids[cur("reel-2-hook")], "cut the pause");
  await api("POST", `/api/reviews/${encodeURIComponent(rids[cur("reel-2-hook")])}/submit`);
  const ev = path.join(dirOf(cur("reel-2-hook")), "events.ndjson");
  const ago = new Date(Date.now() - 30 * 60_000).toISOString();
  await writeFile(ev, (await readFile(ev, "utf8")).split("\n").map((l) => (l.includes('"review.submitted"') ? l.replace(/"at":"[^"]+"/, `"at":"${ago}"`) : l)).join("\n"));
  // reel-3: an agent session listens to it
  await mkdir(path.join(dirOf(cur("reel-3-tip")), ".cursors"), { recursive: true });
  const now = new Date().toISOString();
  await writeFile(path.join(dirOf(cur("reel-3-tip")), ".cursors", "agent-reel-3.json"), JSON.stringify({ seq: 0, kind: "watch", heartbeatAt: now, ttlMs: 600_000, startedAt: now }));
  // reel-5: opened before (the owner's first open is recorded)
  await api("POST", `/api/reviews/${encodeURIComponent(rids[cur("reel-5-quality")])}/seen`);
  const listUrl = `${base}/p/${PROJECT}/review?list=1`;

  for (const phone of [false, true]) {
    const tag = phone ? "iPhone" : "desktop";
    const context = await browser.newContext(phone ? { ...devices["iPhone 13"] } : { viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();
    const t0 = Date.now();
    await page.goto(listUrl);
    await page.locator(".review-group").first().waitFor({ timeout: 20000 });
    metric(`${tag}: time to show the list (ms)`, Date.now() - t0);
    const sec = (piece) => page.locator(`section.review-group[data-piece="${piece}"]`);

    check(`${tag}: one block per piece (8)`, (await page.locator("section.review-group[data-piece]:not([data-piece=''])").count()) === 8);
    const tops = await page.locator("section.review-group > ul.review-rows > li").count();
    check(`${tag}: one version on top per piece`, tops === 8, String(tops));
    check(`${tag}: earlier versions folded (closed <details>)`, (await page.locator("details.review-earlier:not([open])").count()) === 8);
    check(`${tag}: reel 'Earlier versions (4)'`, (await sec("reel").locator("details.review-earlier > summary").innerText()).includes("Earlier versions (4)"));

    const reelTop = sec("reel").locator("> ul .review-row");
    check(`${tag}: the approved reel reads Final ✓`, (await reelTop.getAttribute("data-status")) === "final" && (await reelTop.innerText()).includes("Final ✓"));
    check(`${tag}: …and never In review`, !(await reelTop.innerText()).includes("In review"));
    check(`${tag}: the reel piece reads as done`, (await sec("reel").getAttribute("class")).includes("is-done") && (await sec("reel").locator(".review-group-head").innerText()).includes("Final ✓"));

    const ytNeeds = sec("yt").locator("> ul .review-chip--needs");
    check(`${tag}: yt needs you (the agent asked, carried comments to verify)`, /\d+ needs? you/.test(await ytNeeds.innerText()) && /to answer/.test((await ytNeeds.getAttribute("title")) ?? ""));
    const r7 = sec("reel-7-taste").locator("> ul .review-chip--needs");
    check(`${tag}: a carried, applied comment is to verify (reel-7)`, /to verify/.test((await r7.getAttribute("title")) ?? ""));
    const flag = sec("reel-2-hook").locator(".review-chip--late");
    check(`${tag}: Process not taken for 30 min is flagged`, (await sec("reel-2-hook").getAttribute("class")).includes("is-flagged") && /Process not taken · 3\d min/.test(await flag.innerText()));
    check(`${tag}: the listening agent is named`, (await sec("reel-3-tip").locator(".review-agent").innerText()).includes("agent-reel-3"));
    check(`${tag}: a piece nobody attends says so`, (await sec("yt").locator(".review-agent").innerText()).includes("No agent"));

    check(`${tag}: a version opened before is not highlighted`, !(await sec("reel-5-quality").locator("> ul .review-row").getAttribute("class")).includes("is-unseen"));
    check(`${tag}: a version without review is highlighted`, (await sec("reel-4-qa").locator("> ul .review-row").getAttribute("class")).includes("is-unseen"));
    if (!phone) check(`${tag}: reel-7's top version was never opened`, (await sec("reel-7-taste").locator("> ul .review-row").getAttribute("class")).includes("is-unseen"));

    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
    check(`${tag}: no horizontal overflow`, overflow <= 1, String(overflow));
    await sec("reel").locator("details.review-earlier > summary").click();
    check(`${tag}: the fold opens`, (await sec("reel").locator("details.review-earlier[open] .review-row").count()) === 4);
    if (shots) await page.screenshot({ path: path.join(shots, `review-list-${phone ? "iphone" : "desktop"}.png`), fullPage: !phone });

    // open the never-opened version of a piece, then "← Reviews"
    const piece = phone ? "reel-6-cost" : "reel-7-taste";
    await sec(piece).locator("> ul .review-row").click();
    const back = page.locator("a.back-to-list");
    await back.waitFor({ state: "visible", timeout: 20000 });
    check(`${tag}: "← Reviews" is visible in the review`, (await back.innerText()).includes("Reviews"));
    if (shots) await page.screenshot({ path: path.join(shots, `review-back-${phone ? "iphone" : "desktop"}.png`) });
    await back.click();
    await page.locator(".review-group").first().waitFor({ timeout: 20000 });
    check(`${tag}: back on the list`, new URL(page.url()).search.includes("list=1"));
    await page.waitForFunction((p) => !document.querySelector(`section.review-group[data-piece="${p}"] > ul .review-row`)?.classList.contains("is-unseen"), piece, { timeout: 10000 }).catch(() => {});
    check(`${tag}: the version just opened is no longer "Not opened"`, !(await sec(piece).locator("> ul .review-row").getAttribute("class")).includes("is-unseen"));
    await context.close();
  }
} catch (e) {
  failed++;
  console.error(e);
} finally {
  await browser.close();
  server.kill();
  await rm(tmp, { recursive: true, force: true });
}
console.log(failed ? `FAIL (${failed})` : "PASS");
process.exit(failed ? 1 : 0);
