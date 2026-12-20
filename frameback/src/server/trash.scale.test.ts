/** EP-009: many files on their way to the Trash, and notes that cannot be read. Nothing may stay hidden in silence. */
import { promises as fs } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { makeLab, type Lab } from "./space.fixture.js";
import type * as TrashModule from "./trash.js";

const N = 20_000;
const AT = "2026-12-20T10:00:00.000Z";
const ID = "a".repeat(32);
const DIR = `edit/${"long folder name ".repeat(12).trim()}`;
const rel = (i: number) => `${DIR}/${i % 100}/${"frame ".repeat(8)}${i}.bin`;
let lab: Lab;
beforeEach(async () => { lab = await makeLab(); });
afterEach(() => lab.close());

/** The module as a server that starts now has it: it remembers nothing. */
const restarted = async (): Promise<typeof TrashModule> => {
  vi.resetModules();
  return import("./trash.js");
};
async function project(n: number) {
  for (let d = 0; d < Math.min(n, 100); d++) await fs.mkdir(path.join(lab.proj, DIR, String(d)), { recursive: true });
  await lab.manifest({});
  const items: { rel: string; ino: number }[] = [];
  for (let i = 0; i < n; i += 200)
    items.push(...(await Promise.all(Array.from({ length: Math.min(200, n - i) }, async (_, k) => {
      const abs = path.join(lab.proj, rel(i + k));
      await fs.writeFile(abs, "x");
      return { rel: rel(i + k), ino: (await fs.lstat(abs)).ino };
    }))));
  await fs.mkdir(path.join(lab.proj, ".frameback/archive"), { recursive: true });
  await fs.writeFile(path.join(lab.proj, ".frameback/archive/state.json"), JSON.stringify({ job: null, copies: [{ id: ID, at: AT, diskId: "d", disk: "Backup", folder: "p", parts: ["workshop"], files: n, bytes: n, outsideLinks: 0, skipped: 0, fromDisk: true, released: [] }] }));
  return items;
}
const record = (n: number) => ({ by: "archive" as const, at: AT, named: [], log: { at: AT, action: "archive-release" }, released: { copy: ID, parts: ["workshop" as const], bytes: n } });
const releasedOf = async () => JSON.parse(await fs.readFile(path.join(lab.proj, ".frameback/archive/state.json"), "utf8")).copies[0].released;
const left = () => fs.readdir(path.join(lab.proj, DIR), { recursive: true }).then((l) => l.filter((f) => f.endsWith(".bin")).length, () => 0);

it("20,000 files: what left is written down, and said only when it is", async () => {
  const items = await project(N);
  const t = await restarted();
  const staged = await t.stage(lab.proj, "big", items, record(N));
  expect(await t.discard(staged, lab.trash)).toEqual({ recorded: true });
  expect(await releasedOf()).toMatchObject([{ parts: ["workshop"], bytes: N }]);
  expect(await fs.readFile(path.join(lab.proj, ".frameback/project.log.ndjson"), "utf8")).toContain("archive-release");
  expect(await fs.readdir(path.join(lab.proj, ".frameback/to-trash"))).toEqual([]);
}, 120_000);

it("20,000 files: cut before the Trash, they all come back when the project is opened", async () => {
  const items = await project(N);
  await (await restarted()).stage(lab.proj, "big", items, record(N));
  expect(await left()).toBe(0);
  expect(await (await restarted()).putBackStaged(lab.proj)).toEqual([]);
  expect(await left()).toBe(N);
  expect(await fs.readdir(path.join(lab.proj, ".frameback/to-trash"))).toEqual([]);
}, 120_000);

it("a note of ours that cannot be read is told, with where the files are", async () => {
  const items = await project(3);
  const t = await restarted();
  const staged = await t.stage(lab.proj, "small", items, record(3));
  await fs.writeFile(path.join(staged.abs, "frameback-restore.json"), "{ cut");
  const told = await (await restarted()).putBackStaged(lab.proj);
  expect(told).toHaveLength(1);
  expect(told[0]).toContain(".frameback/to-trash/small");
  expect(told[0]).toContain("3 files");
  // and in the page
  const api = await lab.serve({ space: { trash: lab.trash, disks: { unavailable: () => null, list: async () => [] } } });
  expect((await api.get("/api/project/archive?path=2026-11-20_demo_calle")).json.waiting).toEqual(told);
});

it("when the note is damaged before the record, it does not say that it was written down, and it is told later", async () => {
  const items = await project(3);
  const t = await restarted();
  const staged = await t.stage(lab.proj, "small", items, record(3));
  await fs.writeFile(`${staged.abs}.json`, "{ cut");
  expect(await t.discard(staged, lab.trash)).toEqual({ recorded: false });
  expect(await releasedOf()).toEqual([]);
  const told = await (await restarted()).putBackStaged(lab.proj);
  expect(told.join()).toMatch(/“small”.*Trash/);
});

it("a file that cannot go back because another took its place is told too", async () => {
  const items = await project(3);
  await (await restarted()).stage(lab.proj, "small", items, record(3));
  await fs.mkdir(path.join(lab.proj, path.dirname(rel(1))), { recursive: true });
  await fs.writeFile(path.join(lab.proj, rel(1)), "another");
  const told = await (await restarted()).putBackStaged(lab.proj);
  expect(told.join()).toContain("1 file ");
  expect(await fs.readFile(path.join(lab.proj, rel(1)), "utf8")).toBe("another");
  expect(await left()).toBe(3);
});

it("a list of freed files that cannot be read is never written over", async () => {
  const items = await project(1);
  const file = path.join(lab.proj, ".frameback/freed.json");
  await fs.writeFile(file, "{ damaged");
  const t = await restarted();
  const staged = await t.stage(lab.proj, "small", items, { ...record(1), named: [rel(0)] });
  expect(await t.discard(staged, lab.trash)).toEqual({ recorded: false });
  expect(await fs.readFile(file, "utf8")).toBe("{ damaged");
});

it("cut before the first file moved: nothing left, so nothing is written down", async () => {
  await project(3);
  const dir = path.join(lab.proj, ".frameback/to-trash");
  await fs.mkdir(path.join(dir, "small"), { recursive: true });
  await fs.writeFile(path.join(dir, "small.json"), JSON.stringify({ ...record(3), pid: 999_999 }));
  expect(await (await restarted()).putBackStaged(lab.proj)).toEqual([]);
  expect(await releasedOf()).toEqual([]);
  expect(await fs.readdir(dir)).toEqual([]);
});
