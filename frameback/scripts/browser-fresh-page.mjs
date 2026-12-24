#!/usr/bin/env node
/**
 * Browser check for BL-161: after a Frameback update the open page takes the new build, in WebKit (desktop and iPhone 13).
 * The update is simulated: the page's own check of "/" gets an index.html that names another entry script.
 * Not part of `npm test`: it needs Playwright. Install it in a throwaway folder:
 *
 *   npm run build
 *   (mkdir -p /tmp/fb-pw && cd /tmp/fb-pw && npm init -y >/dev/null && npm i playwright && npx playwright install webkit)
 *   PLAYWRIGHT_DIR=/tmp/fb-pw node scripts/browser-fresh-page.mjs
 *
 * Checks: index.html is no-cache and the hashed files immutable; nothing shows while the build is the same; with text
 * being written the page only offers "Reload" and the text stays; with nothing written, coming back to the page reloads
 * it once; a page that still gets the old build after that reload offers instead of reloading again.
 * Exits 0 on PASS, 1 on FAIL.
 */
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "dist/cli/index.js");
const pwDir = process.env.PLAYWRIGHT_DIR;
if (!pwDir) {
  console.error("Set PLAYWRIGHT_DIR to a folder where `playwright` is installed (see the header of this script).");
  process.exit(1);
}
const { webkit, devices } = createRequire(path.join(path.resolve(pwDir), "package.json"))("playwright");

const freePort = () => new Promise((resolve, reject) => {
  const s = net.createServer();
  s.once("error", reject);
  s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

let failed = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${detail ? ` -- ${detail}` : ""}`);
  if (!ok) failed++;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tmp = await mkdtemp(path.join(os.tmpdir(), "frameback-fresh-"));
const port = Number(process.env.FRAMEBACK_BROWSER_PORT) || (await freePort());
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [cli, "serve", "--root", tmp, "--port", String(port), "--no-open"], {
  stdio: process.env.FRAMEBACK_DEBUG ? "inherit" : "ignore", env: { ...process.env, FRAMEBACK_HOME: path.join(tmp, "home") },
});
const browser = await webkit.launch();

try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* not yet */ }
    if (i > 100) throw new Error("server did not start");
    await sleep(100);
  }
  const index = await fetch(`${base}/`);
  const html = await index.text();
  const entry = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1];
  check("index.html is revalidated every time", index.headers.get("cache-control") === "no-cache", index.headers.get("cache-control"));
  const asset = await fetch(`${base}${entry}`);
  check("hashed files are immutable", asset.headers.get("cache-control") === "public, max-age=31536000, immutable", asset.headers.get("cache-control"));
  const newer = html.replace(entry, "/assets/index-NEWERBUILD.js");

  for (const [name, opts] of [["desktop", { viewport: { width: 1280, height: 800 } }], ["iPhone 13", devices["iPhone 13"]]]) {
    console.log(`-- ${name}`);
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    let loads = 0;
    page.on("load", () => loads++);
    await page.goto(`${base}/`);
    await page.waitForSelector("#root *");
    await sleep(500);
    check("same build: nothing shows", (await page.locator("[data-update-notice]").count()) === 0);

    // the update: the page's own check of "/" (a fetch, not a navigation) now gets the newer index.html
    let updated = true;
    await page.route(`${base}/`, (route) => (updated && !route.request().isNavigationRequest()
      ? route.fulfill({ status: 200, contentType: "text/html", body: newer })
      : route.continue()));

    // something is being written: only an offer, the text stays
    await page.evaluate(() => {
      const t = document.createElement("textarea");
      t.id = "half-written";
      t.value = "a comment half way";
      document.body.appendChild(t);
      window.dispatchEvent(new Event("focus"));
    });
    await page.waitForSelector("[data-update-notice]", { timeout: 5000 }).catch(() => null);
    check("writing: it offers Reload", (await page.locator("[data-update-reload]").count()) === 1);
    check("writing: no reload, the text stays", loads === 1 && (await page.locator("#half-written").inputValue()) === "a comment half way");

    // nothing written any more, the owner comes back to the tab: it reloads by itself, once
    await page.evaluate(() => { document.getElementById("half-written").remove(); window.dispatchEvent(new Event("focus")); });
    await page.waitForEvent("load", { timeout: 5000 }).catch(() => null);
    await sleep(1500);
    check("nothing written: coming back reloads the page", loads === 2, `loads ${loads}`);
    // the reloaded page still runs the old build (here the route keeps announcing a newer one): no loop, an offer
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await sleep(1500);
    check("still old after the reload: no second reload", loads === 2, `loads ${loads}`);
    check("still old after the reload: it offers Reload", (await page.locator("[data-update-reload]").count()) === 1);
    await page.screenshot({ path: path.join(os.tmpdir(), `frameback-fresh-${name.replace(/\W+/g, "-")}.png`) });
    updated = false;
    await ctx.close();
  }
} catch (e) {
  console.error(e);
  failed++;
} finally {
  await browser.close();
  server.kill();
  await rm(tmp, { recursive: true, force: true });
}
console.log(failed ? `FAIL (${failed})` : "PASS");
process.exit(failed ? 1 : 0);
