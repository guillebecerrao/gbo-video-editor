/** EP-010: `GET /api/board` over a synthetic root, with signed records. No provider is asked. Made-up names only. */
import { afterEach, beforeEach, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import type { BoardResponse } from "../core/index.js";
import { startServer, type RunningServer } from "./index.js";
import { FakeProvider } from "./publish/fake.js";
import { RecordSigner } from "./publish/signature.js";
import { ownerCookieName, shareCookieName, type ShareNetwork } from "./share.js";

const TS_NAME = "review-mac.example.ts.net";
const NET: ShareNetwork = { links: [{ host: TS_NAME, kind: "tailscale" }], accepted: [TS_NAME], listen: [] };
const VIDEO = "entregas/reel/demo_charla_reel_9x16_v01.mp4";
const sha = createHash("sha256").update("a video").digest("hex");

let tmp: string, root: string, home: string;
let s: RunningServer;
let asked: string[];

class Watched extends FakeProvider {
  override async status(...a: Parameters<FakeProvider["status"]>) { asked.push("status"); return super.status(...a); }
  override async find(...a: Parameters<FakeProvider["find"]>) { asked.push("find"); return super.find(...a); }
  override async listAccounts(...a: Parameters<FakeProvider["listAccounts"]>) { asked.push("listAccounts"); return super.listAccounts(...a); }
}

const write = async (project: string, rel: string, data: string) => {
  const file = path.join(root, project, ...rel.split("/"));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
};
async function makeProject(name: string) {
  const at = "2026-12-01T10:00:00.000Z";
  await write(name, VIDEO, "a video");
  await write(name, "entregas/reel-2-edit/demo_charla_reel-2-edit_9x16_v01.mp4", "another");
  await write(name, "final/reel/demo_charla_reel_final.mp4", "a video");
  await write(name, "proyecto.json", JSON.stringify({ schemaVersion: 1, kind: "frameback.project", name, pieces: [{ id: "reel", platforms: ["instagram"] }, { id: "reel-2-edit" }], finals: { reel: { video: { file: "final/reel/demo_charla_reel_final.mp4", from: VIDEO, at, sha256: sha } } } }));
}
async function publishRecord(project: string, states: Record<string, string>) {
  const at = "2026-12-02T10:00:00.000Z";
  const id = `pub-${"1".repeat(24)}`;
  const rec = {
    schemaVersion: 1, id, requestId: "r".repeat(20), createdAt: at, updatedAt: at, by: "owner", piece: "reel", connection: "demo", connectionId: `con-${"a".repeat(24)}`, provider: "fake",
    video: { file: "final/reel/demo_charla_reel_final.mp4", sha256: sha, size: 7, from: VIDEO, approvedAt: at }, cover: null, when: null, idempotencyKey: "SECRET-KEY", ref: "fake-1", rev: 1, sender: null, missingSince: null, retryOf: null, allowDuplicates: [],
    targets: Object.entries(states).map(([network, state]) => ({ account: `x-${network}`, text: "the text", options: {}, network, accountName: "@brand", state, sends: 1, url: null, error: null, unconfirmedSince: null, closedByOwner: null })),
  };
  const real = await fs.realpath(path.join(root, project));
  await write(project, `.frameback/publications/${id}.json`, JSON.stringify(await new RecordSigner(home, root).sign(real, rec)));
}
function get(url: string, headers: Record<string, string> = {}): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    http.get({ host: "127.0.0.1", port: s.port, path: url, headers: { Host: `127.0.0.1:${s.port}`, ...headers } }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
    }).on("error", reject);
  });
}
const board = async () => JSON.parse((await get("/api/board")).text) as BoardResponse;

beforeEach(async () => {
  asked = [];
  tmp = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "fb-board-")));
  root = path.join(tmp, "root");
  home = path.join(tmp, "home");
  await fs.mkdir(home, { recursive: true, mode: 0o700 });
  for (const p of ["2026-12-01_demo_charla", "2026-12-02_demo_charla"]) await makeProject(p);
  s = await startServer({ port: 0, serveWeb: false, root, devicesHome: home, share: "tailscale", shareNetwork: NET, publish: { providers: new Map([["fake", new Watched()]]) } });
});
afterEach(async () => {
  await s.close();
  await fs.rm(tmp, { recursive: true, force: true });
});

it("the videos of every project, what is still in review counted, and no provider asked", async () => {
  await publishRecord("2026-12-01_demo_charla", { instagram: "published", tiktok: "failed" });
  const b = await board();
  expect(b.projects.map((p) => [p.path, p.inReview, p.problem])).toEqual([["2026-12-01_demo_charla", 1, null], ["2026-12-02_demo_charla", 1, null]]);
  const [one, two] = ["2026-12-01_demo_charla", "2026-12-02_demo_charla"].map((p) => b.pieces.filter((x) => x.project === p));
  expect(one).toMatchObject([{ id: "reel", platforms: ["instagram"], final: { version: 1 }, cover: "none", text: "none", thumb: { file: VIDEO }, publications: [{ version: 1, current: true, foreign: false, targets: [{ network: "instagram", state: "published" }, { network: "tiktok", state: "failed" }] }] }]);
  expect(two).toMatchObject([{ id: "reel", publications: [] }]);
  expect(asked).toEqual([]);
  expect(JSON.stringify(b)).not.toMatch(/SECRET-KEY|the text|x-instagram/);
  expect(JSON.stringify(b)).not.toContain(tmp);
});

it("a record that cannot be read is said, and the other projects still show", async () => {
  await write("2026-12-01_demo_charla", ".frameback/publications/pub-x.json", "{");
  const b = await board();
  expect(b.projects.map((p) => p.problem)).toEqual(["publications", null]);
  expect(b.pieces).toHaveLength(2);
});

it("a reviewer link gets 403; the owner sees it", async () => {
  const share = s.share!;
  const ask = (cookie: string) => get("/api/board", { Host: TS_NAME, "X-Forwarded-For": "100.64.0.20", Cookie: cookie });
  expect((await ask(`${ownerCookieName(share)}=${share.ownerKey}`)).status).toBe(200);
  await fs.writeFile(path.join(tmp, "x.mp4"), "v");
  await s.registry.register(path.join(tmp, "x.mp4")).catch(() => null);
  expect((await ask(`${shareCookieName(share)}=${share.key}`)).status).toBe(403);
});
