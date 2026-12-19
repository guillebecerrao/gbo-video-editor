/** BL-132 — named connections: the user's 0600 file, the environment, and the CLI that never takes nor shows a key. */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { fileURLToPath } from "node:url";
import { readSecret } from "../../cli/publish.js";
import { ConnectionStore } from "./connections.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const KEY = "sk_test_canary_0123456789";
let home: string;
beforeEach(async () => {
  home = path.join(await fs.mkdtemp(path.join(os.tmpdir(), "fb-conn-")), "home");
});
afterEach(() => fs.rm(path.dirname(home), { recursive: true, force: true }));
const file = () => path.join(home, "publish.json");

describe("ConnectionStore", () => {
  it("several of one provider, 0600 in a 0700 folder; replace keeps the provider; remove", async () => {
    const store = new ConnectionStore(home, {});
    expect(await store.all()).toEqual([]);
    await Promise.all([store.add({ name: "brand", provider: "fake", key: KEY }), new ConnectionStore(home, {}).add({ name: "company", provider: "fake", key: `${KEY}-2` })]);
    expect((await store.all()).map((c) => [c.name, c.provider, c.source])).toEqual([["brand", "fake", "file"], ["company", "fake", "file"]]);
    expect((await fs.stat(file())).mode & 0o777).toBe(0o600);
    expect((await fs.stat(home)).mode & 0o777).toBe(0o700);
    expect(await fs.readdir(home)).toEqual(["publish.json"]);
    await expect(store.add({ name: "brand", provider: "fake", key: "another-key" })).rejects.toThrow(/--replace/);
    await expect(store.add({ name: "brand", provider: "other", key: "another-key" }, { replace: true })).rejects.toThrow(/another provider/);
    await store.add({ name: "brand", provider: "fake", key: "another-key" }, { replace: true });
    expect((await store.get("brand"))!.key).toBe("another-key");
    expect([await store.remove("brand"), await store.remove("brand")]).toEqual([true, false]);
    expect(await fs.readFile(file(), "utf8")).not.toContain("another-key");
  });

  it("refuses bad names and keys without repeating the key", async () => {
    const store = new ConnectionStore(home, {});
    for (const name of ["", "Brand", "../x", "a b", "-x"]) await expect(store.add({ name, provider: "fake", key: KEY })).rejects.toThrow(/name/);
    for (const key of ["short", `${KEY}\r\nX-Evil: 1`, `${KEY} x`]) await expect(store.add({ name: "brand", provider: "fake", key })).rejects.toThrow(/^(?!.*canary).*key/s);
  });

  it("a damaged file is neither read as empty, nor overwritten, nor quoted", async () => {
    await fs.mkdir(home);
    const text = `{"connections":[{"name":"brand","key":"${KEY}"`;
    await fs.writeFile(file(), text);
    const store = new ConnectionStore(home, {});
    for (const f of [() => store.all(), () => store.add({ name: "x", provider: "fake", key: KEY }), () => store.remove("brand")]) await expect(f()).rejects.toThrow(/^(?!.*canary).*damaged/s);
    expect(await fs.readFile(file(), "utf8")).toBe(text);
  });

  it("from the environment: wins over the file, never written; a bad one says which, not its value", async () => {
    const store = new ConnectionStore(home, { FRAMEBACK_PUBLISH_CONNECTION_MY_BRAND: `fake:${KEY}` });
    await store.add({ name: "my-brand", provider: "fake", key: "saved-key-1" });
    expect(await store.all()).toEqual([{ id: expect.stringMatching(/^con-[0-9a-f]{24}$/), name: "my-brand", provider: "fake", key: KEY, source: "env" }]);
    expect(await fs.readFile(file(), "utf8")).not.toContain(KEY);
    await expect(new ConnectionStore(home, { FRAMEBACK_PUBLISH_CONNECTION_X: KEY }).all()).rejects.toThrow(/^(?!.*canary).*CONNECTION_X/s);
  });
});

describe("the identity of a connection", () => {
  it("two variables that give the same name are an error that names both, not their keys", async () => {
    const store = new ConnectionStore(home, { FRAMEBACK_PUBLISH_CONNECTION_MY_BRAND: `fake:${KEY}`, FRAMEBACK_PUBLISH_CONNECTION_my_brand: "fake:another-key-0123" });
    const e: Error = await store.all().then(() => Promise.reject(new Error("accepted")), (x) => x);
    expect(e.message).toMatch(/FRAMEBACK_PUBLISH_CONNECTION_MY_BRAND.*FRAMEBACK_PUBLISH_CONNECTION_my_brand.*'my-brand'/);
    expect(e.message).not.toMatch(/canary|another-key/);
  });

  it("is random, kept while the key is, and new when it is made again or its key is replaced", async () => {
    const store = new ConnectionStore(home, {});
    const ids = new Set<string>();
    const id = async () => (await store.get("brand"))!.id;
    await store.add({ name: "brand", provider: "fake", key: KEY });
    ids.add(await id());
    expect(await id()).toBe([...ids][0]);
    await store.add({ name: "brand", provider: "fake", key: KEY }, { replace: true });
    ids.add(await id());
    await store.remove("brand");
    await store.add({ name: "brand", provider: "fake", key: KEY });
    ids.add(await id());
    expect(ids.size).toBe(3);
  });

  it("from the environment: the same key keeps it across restarts and servers, another key has another", async () => {
    const id = async (key: string, provider = "fake") => (await new ConnectionStore(home, { FRAMEBACK_PUBLISH_CONNECTION_BRAND: `${provider}:${key}` }).get("brand"))!.id;
    const [a, b] = await Promise.all([id(KEY), id(KEY)]);
    expect(a).toBe(b);
    const other = await id("another-key-0123");
    expect(other).not.toBe(a);
    expect(await id(KEY, "other")).not.toBe(a);
    expect([await id(KEY), await id("another-key-0123")]).toEqual([a, other]);
    const f = path.join(home, "publish-env.json");
    // full of old ones, and ours the oldest: it is not the one that goes
    const saved = JSON.parse(await fs.readFile(f, "utf8"));
    const old = Array.from({ length: 250 }, (_, i) => ({ id: `con-${String(i).padStart(24, "0")}`, salt: "s", hash: String(i) }));
    await fs.writeFile(f, JSON.stringify({ version: 1, ids: [...saved.ids, ...old] }));
    const both = await new ConnectionStore(home, { FRAMEBACK_PUBLISH_CONNECTION_BRAND: `fake:${KEY}`, FRAMEBACK_PUBLISH_CONNECTION_NEW: "fake:new-key-01234" }).all();
    expect(both.map((c) => c.id)).toEqual([a, expect.stringMatching(/^con-/)]);
    expect(JSON.parse(await fs.readFile(f, "utf8")).ids).toHaveLength(200);
    expect((await fs.stat(f)).mode & 0o777).toBe(0o600);
    expect(await fs.readFile(f, "utf8")).not.toMatch(/canary|another-key/);
  });
});

describe("readSecret", () => {
  const tty = () => {
    const raw: boolean[] = [];
    const input = Object.assign(new PassThrough(), { isTTY: true, setRawMode: (v: boolean) => void raw.push(v) });
    return { input: input as unknown as NodeJS.ReadStream, raw, type: (t: string) => input.write(t) };
  };
  it("reads a typed key without echoing it and gives the terminal back", async () => {
    const t = tty();
    const shown: string[] = [];
    const p = readSecret(t.input, "Key: ", (x) => shown.push(x));
    t.type("sk_testX\u007f_canary\r");
    expect(await p).toBe("sk_test_canary");
    expect(shown.join("")).toBe("Key: \n");
    expect(t.raw).toEqual([true, false]);
  });
  it("Ctrl+C cancels and gives the terminal back", async () => {
    const t = tty();
    const p = readSecret(t.input, "Key: ", () => undefined);
    t.type("abc\u0003");
    await expect(p).rejects.toThrow(/cancelled/);
    expect(t.raw).toEqual([true, false]);
  });
});

describe("frameback publish (CLI)", () => {
  const run = (args: string[], o: { input?: string; fake?: boolean } = {}) => {
    const env: NodeJS.ProcessEnv = { ...process.env, FRAMEBACK_HOME: home };
    delete env.FRAMEBACK_FAKE_PROVIDER;
    if (o.fake) env.FRAMEBACK_FAKE_PROVIDER = "1";
    const r = spawnSync(process.execPath, ["--import", "tsx", path.join(root, "src/cli/index.ts"), "publish", ...args], { cwd: root, encoding: "utf8", input: o.input ?? "", timeout: 30_000, env });
    return { status: r.status, all: r.stdout + r.stderr };
  };

  it("connect from stdin, list, disconnect; the key is never printed", async () => {
    const c = run(["connect", "fake", "--name", "brand"], { input: `${KEY}\n`, fake: true });
    expect(c.status).toBe(0);
    expect(JSON.parse(await fs.readFile(file(), "utf8")).connections[0]).toMatchObject({ name: "brand", provider: "fake", key: KEY });
    const l = run(["list"], { fake: true });
    expect(l.all).toMatch(/brand {2}fake/);
    const d = run(["disconnect", "brand"]);
    expect(d.status).toBe(0);
    expect(c.all + l.all + d.all).not.toContain(KEY);
  }, 60_000);

  it("the fake one is unknown in normal use; without a key nothing is asked; a key as an argument is refused, not repeated", async () => {
    expect(run(["connect", "fake", "--name", "brand"], { input: KEY }).all).toMatch(/unknown provider\. Available: zernio/);
    // zernio with a key would ask the real provider: what it does is tested in zernio.test.ts, against a local server
    expect(run(["connect", "zernio", "--name", "brand"]).all).toMatch(/no key was given; nothing was saved/);
    for (const extra of [[KEY], ["--key", KEY], [`--key=${KEY}`]]) {
      const r = run(["connect", "fake", "--name", "brand", ...extra], { input: KEY, fake: true });
      expect(r.status).toBe(1);
      expect(r.all).toMatch(/Never write a key/);
      expect(r.all).not.toContain(KEY);
    }
    await expect(fs.stat(file())).rejects.toThrow();
  }, 90_000);

  it("a key in the wrong place is never repeated", () => {
    for (const args of [[KEY], [`--key=${KEY}`], ["--key", KEY], ["help", KEY], ["list", KEY], ["list", `--key=${KEY}`], ["disconnect", "brand", KEY], ["disconnect", `--key=${KEY}`], ["disconnect", KEY]]) {
      const r = run(args);
      expect(r.status, args.join(" ")).toBe(1);
      if (args[0] !== "help") expect(r.all).toMatch(/^frameback: /);
      expect(r.all).not.toContain(KEY);
    }
  }, 120_000);

  it("there is no command to publish", () => {
    const help = run(["--help"]).all;
    expect(help.match(/^ {2}(connect|list|disconnect|\S+)/gm)!.map((x) => x.trim()).filter((x) => !x.startsWith("-"))).toEqual(["connect", "list", "disconnect", "help"]);
  }, 30_000);
});
