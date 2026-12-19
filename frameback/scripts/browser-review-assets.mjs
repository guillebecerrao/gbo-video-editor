#!/usr/bin/env node
/**
 * Browser check for the cover and post text in the Review list (BL-136), in WebKit at desktop size and at 390 px. Not part
 * of `npm test`: it needs Playwright (see browser-review-list.mjs for how to install it) and ffmpeg.
 *
 *   npm run build && PLAYWRIGHT_DIR=/tmp/fb-pw node scripts/browser-review-assets.mjs
 *
 * Synthetic data only: 25 pieces whose covers and texts are in every state, with covers of several MB. Checks what each
 * row says, the filters and their counts, where a press leads, that "seen" is shared by two browsers, that a delivery
 * shows up without reloading, the weight of the pictures and the cost of re-reading the list. SCREENSHOT_DIR saves
 * screenshots; KEEP=1 keeps the project and prints its folder. Exits 0 on PASS, 1 on FAIL.
 */
import { spawn, execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, stat, utimes, writeFile } from "node:fs/promises";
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
const pwDir = process.env.PLAYWRIGHT_DIR;
if (!pwDir) {
  console.error("Set PLAYWRIGHT_DIR to a folder where `playwright` is installed (see browser-review-list.mjs).");
  process.exit(1);
}
const { webkit } = createRequire(path.join(path.resolve(pwDir), "package.json"))("playwright");
const shots = process.env.SCREENSHOT_DIR || null;

let failed = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${!ok && detail !== "" ? ` -- ${detail}` : ""}`);
  if (!ok) failed++;
}
const metric = (name, value) => console.log(`  ..  ${name}: ${value}`);
const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });

const tmp = await mkdtemp(path.join(os.tmpdir(), "frameback-review-assets-"));
const proj = path.join(tmp, "root", PROJECT);
const P = (rel) => path.join(proj, ...rel.split("/"));
const pad = (n) => String(n).padStart(2, "0");

// the state of each piece's cover and text; the rest of the 25 are plain
const CASES = [
  ["yt", { cover: "none" }],
  ["yt-2-demo", { cover: "options-new" }],
  ["reel-1-none", { cover: "none" }],
  ["reel-2-options", { cover: "options" }],
  ["reel-3-chosen", { cover: "chosen", carries: "own" }],
  ["reel-4-change", { cover: "chosen", comment: "pending" }],
  ["reel-5-late", { cover: "chosen", comment: "late" }],
  ["reel-6-working", { cover: "chosen", comment: "in_progress" }],
  ["reel-7-round", { cover: "chosen", round2: "new" }],
  ["reel-8-opened", { cover: "chosen", round2: "opened" }],
  ["reel-9-other", { cover: "chosen", carries: "other" }],
  ["reel-10-final", { cover: "final", text: "final", videoFinal: true }],
  ["reel-11-asked", { cover: "none", request: "pending" }],
  ["reel-12-taken", { cover: "none", request: "picked" }],
  ["reel-13-declined", { cover: "none", request: "declined" }],
  ["reel-14-text", { cover: "chosen", text: "new" }],
  ["reel-15-textchange", { cover: "final", text: "change" }],
  ["reel-16-unknown", { cover: "unreadable" }],
  ["reel-17-donebut", { cover: "options-new", text: "final", videoFinal: true }],
  ["reel-18-novideo", { cover: "options", noVideo: true }],
  ...Array.from({ length: 5 }, (_, i) => [`reel-${19 + i}-plain`, { cover: i % 2 ? "chosen" : "none", text: i % 2 ? "final" : undefined }]),
];
const horizontal = (p) => p.startsWith("yt");
const kind = (p) => (horizontal(p) ? "thumb-16x9" : "cover-9x16");
const videoOf = (p) => `entregas/${p}/${BASE}_${p}_${horizontal(p) ? "16x9" : "9x16"}_v01.mp4`;
const coverOf = (p, x, v = 1, dir = "publicacion") => `entregas/${p}/${dir}/${kind(p)}/${BASE}_${p}_${kind(p)}_${x}_v${pad(v)}.png`;
const coverReview = (p, v = 1, dir = "publicacion") => `entregas/${p}/${dir}/${kind(p)}/review/${BASE}_${p}_${kind(p)}_v${pad(v)}`;
const postOf = (p, v = 1) => `entregas/${p}/publicacion/post/${BASE}_${p}_post_v${pad(v)}.md`;
const put = async (rel, data) => { await mkdir(path.dirname(P(rel)), { recursive: true }); await writeFile(P(rel), data); };
const copy = async (from, rel) => { await mkdir(path.dirname(P(rel)), { recursive: true }); await copyFile(from, P(rel)); };

const ffmpeg = process.env.FFMPEG || "ffmpeg";
const ff = (...args) => run(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const clip = { v: path.join(tmp, "v.mp4"), h: path.join(tmp, "h.mp4") };
const art = {};
await Promise.all([
  ...[["v", "180x320"], ["h", "320x180"]].map(([k, s]) => ff("-f", "lavfi", "-i", `color=c=0x203040:s=${s}:r=10:d=1`, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", clip[k])),
  ...[["v", "1080x1920"], ["h", "1920x1080"]].flatMap(([k, s]) => ["a", "b", "c"].map((x, i) => {
    art[k + x] = path.join(tmp, `${k}${x}.png`);
    return ff("-f", "lavfi", "-i", `gradients=s=${s}:c0=${["0x2b59c3", "0xd36135", "0x3e885b"][i]}:c1=${["0x8fd3ff", "0xffd29d", "0xd7f9a8"][i]}:n=2`, "-vf", "noise=alls=22:allf=u", "-frames:v", "1", art[k + x]);
  })),
]);
await put("proyecto.json", JSON.stringify({ schemaVersion: 1, kind: "frameback.project", name: PROJECT, pieces: CASES.map(([id]) => ({ id })) }, null, 2));
for (const [p, c] of CASES) {
  const o = horizontal(p) ? "h" : "v";
  if (!c.noVideo) await copy(clip[o], videoOf(p));
  if (c.cover !== "none") for (const x of ["a", "b", "c"]) await copy(art[o + x], coverOf(p, x));
  if (c.text) await put(postOf(p), "## instagram\nA made-up text for a made-up video.\n");
}

const port = Number(process.env.FRAMEBACK_BROWSER_PORT) || (await freePort());
const base = `http://127.0.0.1:${port}`;
const env = { ...process.env, FRAMEBACK_HOME: path.join(tmp, "home") };
const server = spawn(process.execPath, [cli, "serve", "--root", path.join(tmp, "root"), "--port", String(port), "--no-open"], { stdio: "ignore", env });
let browser = null;
const api = async (method, p, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${await r.text()}`);
  return r.json();
};
const open = async (file) => (await api("POST", "/api/project/open-review", { path: PROJECT, file })).rid;
const review = (rid, what, body) => api("POST", `/api/reviews/${encodeURIComponent(rid)}/${what}`, body);
const comment = (rid, body) => review(rid, "comments", { comment: { anchor: { scope: "video" }, category: "other", body } });
const agent = (...args) => run(process.execPath, [cli, ...args], { env });
const projectUrl = `/api/project?path=${encodeURIComponent(PROJECT)}`;

try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* not yet */ }
    if (i > 300) throw new Error("server did not start");
    await new Promise((r) => setTimeout(r, 100));
  }
  for (const [p, c] of CASES) {
    if (!c.noVideo) await review(await open(videoOf(p)), "seen");
    if (c.cover !== "none" && c.cover !== "options-new") {
      const rid = await open(coverOf(p, "a"));
      await review(rid, "seen");
      if (c.cover === "chosen") await review(rid, "choice", { variant: "b" });
      if (c.cover === "final") await api("POST", "/api/project/final", { path: PROJECT, file: coverOf(p, "b"), acknowledgeOpen: true });
      if (c.comment) {
        const { id } = await comment(rid, "Same cover, warmer background");
        if (c.comment === "in_progress") await agent("update", P(coverOf(p, "a")), id, "--status", "in_progress");
        if (c.comment === "late") {
          const f = P(`${coverReview(p)}/comments/${id}.json`);
          await writeFile(f, JSON.stringify({ ...JSON.parse(await readFile(f, "utf8")), createdAt: new Date(Date.now() - 25 * 60_000).toISOString() }));
        }
      }
      if (c.cover === "unreadable") await writeFile(P(`${coverReview(p)}/review.json`), "{");
      if (c.round2) {
        await mkdir(P(`entregas/${p}/anteriores/publicacion/${kind(p)}/review`), { recursive: true });
        for (const x of ["a", "b", "c"]) await rename(P(coverOf(p, x)), P(coverOf(p, x, 1, "anteriores/publicacion")));
        await rename(P(coverReview(p)), P(coverReview(p, 1, "anteriores/publicacion")));
        for (const x of ["a", "c"]) { await copy(art[`v${x}`], coverOf(p, x, 2)); await utimes(P(coverOf(p, x, 2)), new Date(), new Date()); }
        if (c.round2 === "opened") await review(await open(coverOf(p, "a", 2)), "seen");
      }
    }
    if (c.carries) await put(videoOf(p).replace(".mp4", ".timeline.json"), JSON.stringify({ schemaVersion: 1, tracks: [], cover: `${BASE}_${p}_${kind(p)}_${c.carries === "own" ? "b" : "a"}_v01`, coverFrames: 1 }));
    if (c.text === "final") await api("POST", "/api/project/final", { path: PROJECT, file: postOf(p), acknowledgeOpen: true });
    if (c.text === "change") { const rid = await open(postOf(p)); await review(rid, "seen"); await comment(rid, "Shorter, please"); }
    if (c.videoFinal) await api("POST", "/api/project/final", { path: PROJECT, file: videoOf(p), acknowledgeOpen: true });
    if (c.request) {
      const { id } = await api("POST", "/api/project/requests", { path: PROJECT, kind: "generate", text: "A cover with the title", pieces: [p], asset: { kind: "generate", artifact: kind(p) } });
      if (c.request !== "pending") await put(`contexto/pedidos/${id}.status.json`, JSON.stringify({ state: c.request, at: new Date().toISOString(), ...(c.request === "declined" ? { note: "No frame of the video is sharp enough for a cover" } : {}) }));
    }
  }

  // ---- the cost of the list, with nothing else running
  const times = [];
  for (let i = 0; i < 21; i++) { const t = performance.now(); await api("GET", projectUrl); times.push(performance.now() - t); }
  const body = await (await fetch(base + projectUrl)).text();
  metric("GET /api/project, first read (ms)", times[0].toFixed(0));
  metric("GET /api/project, re-read every 30 s: median / max of 20 (ms)", `${times.slice(1).sort((a, b) => a - b)[10].toFixed(0)} / ${Math.max(...times.slice(1)).toFixed(0)}`);
  metric("GET /api/project, size (KB)", (body.length / 1024).toFixed(0));

  browser = await webkit.launch();
  const url = `${base}/p/${PROJECT}/review?list=1`;
  const contexts = { desktop: await browser.newContext({ viewport: { width: 1280, height: 860 } }), phone: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }) };
  const pages = {};
  for (const tag of ["desktop", "phone"]) {
    const page = (pages[tag] = await contexts[tag].newPage());
    const weights = [];
    page.on("response", (r) => { if (/\/media\/project\//.test(r.url())) weights.push({ url: r.url(), status: r.status(), size: Number(r.headers()["content-length"] ?? 0) }); });
    const t0 = Date.now();
    await page.goto(url);
    await page.locator(".asset-row").first().waitFor({ timeout: 30_000 });
    metric(`${tag}: time to show the list (ms)`, Date.now() - t0);
    const cell = (p, post = false) => page.locator(`section[data-piece="${p}"] .asset-item${post ? '[data-asset="post"]' : ':not([data-asset="post"])'}`);
    const says = async (p, re, post) => { const t = (await cell(p, post).innerText()).replace(/\s+/g, " "); check(`${tag}: ${p}${post ? " text" : ""} says ${re}`, re.test(t), t); };

    check(`${tag}: 25 pieces`, (await page.locator("section.review-group").count()) === 25);
    await says("yt", /No thumbnail/);
    await says("yt-2-demo", /Choose a thumbnail · 3 options.*New/);
    await says("reel-1-none", /No cover/);
    await says("reel-2-options", /Choose a cover · 3 options$/);
    await says("reel-3-chosen", /Chosen · B · v01$/);
    await says("reel-4-change", /Chosen · B · v01.*Change requested · /);
    await says("reel-5-late", /Chosen · B · v01.*not taken · 2\d min/);
    await says("reel-6-working", /Chosen · B · v01.*Agent working on your change/);
    await says("reel-7-round", /Chosen · B · v01.*New options · 2/);
    await says("reel-8-opened", /Chosen · B · v01.*New options · 2 · not decided.*Keep v01/);
    await says("reel-9-other", /Chosen · B · v01.*Goes in the next version/);
    await says("reel-10-final", /Final ✓ · B · v01/);
    await says("reel-10-final", /Final ✓ · v01/, true);
    await says("reel-11-asked", /No cover.*Requested · /);
    await says("reel-12-taken", /No cover.*Agent working/);
    await says("reel-13-declined", /No cover.*Declined: No frame of the video is sharp/);
    await says("reel-14-text", /To review · v01.*New/, true);
    await says("reel-15-textchange", /Change requested · /, true);
    await says("reel-16-unknown", /Unknown: a review cannot be read/);
    check(`${tag}: a final video with a cover to choose still needs you`, /Video: Final ✓.*needs you/s.test(await page.locator('section[data-piece="reel-17-donebut"] header').innerText()) && !(await page.locator('section[data-piece="reel-17-donebut"]').getAttribute("class")).includes("is-done"));
    check(`${tag}: a piece without a video is listed`, /No video yet/.test(await page.locator('section[data-piece="reel-18-novideo"]').innerText()));
    check(`${tag}: asking for a cover is not video work`, !/Process|1 comment/.test(await page.locator('section[data-piece="reel-11-asked"]').innerText()));

    for (const [f, inside, outside] of [["needs", "reel-17-donebut", "reel-1-none"], ["agent", "reel-11-asked", "reel-1-none"], ["no-cover", "reel-1-none", "reel-2-options"], ["choose-cover", "reel-2-options", "reel-1-none"], ["no-text", "reel-1-none", "reel-10-final"]]) {
      const chip = page.locator(`[data-filter="${f}"]`);
      const n = Number(await chip.locator(".review-filter-count").innerText());
      await chip.click();
      await page.locator(`[data-filter="${f}"][aria-pressed="true"]`).waitFor();
      const shown = await page.locator("section.review-group").evaluateAll((l) => l.map((s) => s.dataset.piece));
      check(`${tag}: filter ${f} (${n}) shows its pieces`, shown.length === n && shown.includes(inside) && !shown.includes(outside), shown.join(", "));
      if (shots && f === "needs") await page.screenshot({ path: path.join(shots, `assets-${tag}-needs.png`) });
    }
    await page.locator('[data-filter="all"]').click();

    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
    check(`${tag}: no horizontal overflow`, overflow <= 1, overflow);
    // walk the whole list so every picture loads
    for (const s of await page.locator("section.review-group").all()) await s.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll(".asset-thumb img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 30_000 }).then(() => check(`${tag}: every picture loads`, true), () => check(`${tag}: every picture loads`, false));
    const sizes = await page.evaluate(() => Promise.all([...document.querySelectorAll(".asset-thumb img")].map((i) => fetch(i.src).then((r) => r.arrayBuffer()).then((b) => b.byteLength))));
    const total = sizes.reduce((n, x) => n + x, 0);
    metric(`${tag}: pictures`, `${sizes.length}, ${(total / 1024).toFixed(0)} KB in total (one original: ${((await stat(art.va)).size / 1024 / 1024).toFixed(1)} MB)`);
    check(`${tag}: only small pictures are asked for`, weights.length > 0 && weights.every((w) => w.url.includes("/media/project/thumb")) && sizes.every((s) => s < 40 * 1024), Math.max(...sizes));
    const small = await page.locator(".asset-row, .asset-keep, .review-filter").evaluateAll((l) => l.filter((e) => e.getBoundingClientRect().height < 36).length);
    check(`${tag}: nothing to press is smaller than 36 px`, small === 0, small);
    if (shots) {
      await page.evaluate(() => document.querySelector('section[data-piece="yt"]').scrollIntoView());
      await page.screenshot({ path: path.join(shots, `assets-${tag}-1.png`) });
      await page.locator('section[data-piece="reel-4-change"]').evaluate((e) => e.scrollIntoView());
      await page.screenshot({ path: path.join(shots, `assets-${tag}-2.png`) });
      await page.locator('section[data-piece="reel-11-asked"]').evaluate((e) => e.scrollIntoView());
      await page.screenshot({ path: path.join(shots, `assets-${tag}-3.png`) });
      await page.locator('section[data-piece="reel-15-textchange"]').evaluate((e) => e.scrollIntoView());
      await page.screenshot({ path: path.join(shots, `assets-${tag}-4.png`) });
    }
  }

  // ---- pressing a state opens that element; what is seen on one device is seen on the other
  const { desktop, phone } = pages;
  const press = async (page, p, post) => page.locator(`section[data-piece="${p}"] .asset-item${post ? '[data-asset="post"]' : ':not([data-asset="post"])'} .asset-row`).click();
  const backToList = async (page) => { await page.goto(url); await page.locator(".asset-row").first().waitFor({ timeout: 30_000 }); };
  const text = (page, p, post) => page.locator(`section[data-piece="${p}"] .asset-item${post ? '[data-asset="post"]' : ':not([data-asset="post"])'}`).innerText();

  await press(phone, "reel-7-round");
  await phone.waitForURL(/\/publish\/reel-7-round\/covers\?r=/);
  await phone.locator("[data-cover-review]").waitFor({ timeout: 30_000 });
  check("the cover opens its newest round in Publish", true);
  await press(desktop, "reel-13-declined");
  await desktop.waitForURL(/\/publish\/reel-13-declined$/);
  await desktop.getByText("No frame of the video is sharp enough for a cover").first().waitFor({ timeout: 30_000 });
  check("a refusal opens the package, with its reason", true);
  await backToList(phone);
  check("phone: the round it opened is no longer new, and still not decided", /not decided/.test(await text(phone, "reel-7-round")), await text(phone, "reel-7-round"));
  check("phone: the refusal read on the desktop is gone", !/Declined/.test(await text(phone, "reel-13-declined")));
  await backToList(desktop);
  check("desktop: the round opened on the phone is not new", /not decided/.test(await text(desktop, "reel-7-round")));
  await press(desktop, "reel-14-text", true);
  await desktop.waitForURL(/\/publish\/reel-14-text\?r=/);
  await desktop.getByText("A made-up text for a made-up video.").first().waitFor({ timeout: 30_000 });
  check("the text opens in Publish", true);
  if (shots) await desktop.screenshot({ path: path.join(shots, "assets-desktop-text-open.png") });
  await backToList(desktop);
  await desktop.locator('section[data-piece="reel-8-opened"] .asset-keep').click();
  await desktop.waitForFunction(() => !/not decided/.test(document.querySelector('section[data-piece="reel-8-opened"]').innerText), null, { timeout: 20_000 });
  check("Keep v01 settles it: still chosen, nothing new", /Chosen · B · v01/.test(await text(desktop, "reel-8-opened")));

  // ---- a delivery shows up without reloading (the list re-reads every 30 s)
  await copy(art.va, coverOf("reel-1-none", "a"));
  await utimes(P(coverOf("reel-1-none", "a")), new Date(), new Date());
  await desktop.waitForFunction(() => /Choose a cover · 1 option/.test(document.querySelector('section[data-piece="reel-1-none"]').innerText), null, { timeout: 45_000 }).then(() => check("a delivered cover shows up without reloading", true), () => check("a delivered cover shows up without reloading", false));
} catch (e) {
  failed++;
  console.error(e);
} finally {
  await browser?.close();
  server.kill();
  if (process.env.KEEP) console.log(`kept: ${tmp}`);
  else await rm(tmp, { recursive: true, force: true });
}
console.log(failed ? `FAIL (${failed})` : "PASS");
process.exit(failed ? 1 : 0);
