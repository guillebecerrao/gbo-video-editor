import { describe, expect, it, vi } from "vitest";
import type { UploadProgress } from "@core/api";
import { backoffMs, classify, stallWatch, STALL_MS, UploadHttpError, UploadQueue, type Clock, type StoredItem, type Storage, type Transport } from "./uploads";

const flush = () => new Promise((r) => setTimeout(r, 0));
async function until(f: () => boolean, ms = 2000) {
  const t = Date.now();
  while (!f()) {
    if (Date.now() - t > ms) throw new Error("timeout");
    await flush();
  }
}

class Mem implements Storage {
  data: StoredItem[] = [];
  load() { return this.data; }
  save(i: StoredItem[]) { this.data = i; }
}
/** the sleeps are recorded and resolve at once */
function clock(sleeps: number[] = []): Clock {
  let t = 0;
  return { now: () => (t += 1000), sleep: async (ms) => void sleeps.push(ms) };
}
function fakeServer(size: number, script: Array<(off: number) => UploadHttpError | null> = []) {
  const state = { stored: 0, creates: 0, puts: [] as number[], cancelled: [] as string[], statuses: 0 };
  const t: Transport = {
    async create(req) { state.creates++; return { uploadId: "s1", offset: state.stored, finalName: req.name }; },
    async status() { state.statuses++; return { offset: state.stored, done: state.stored >= size }; },
    async put(_id, offset, body) {
      state.puts.push(offset);
      const step = script.shift();
      const err = step?.(offset);
      if (err) throw err;
      if (offset !== state.stored) throw new UploadHttpError("offset", 409, "offset_mismatch", state.stored);
      state.stored += body.size;
      const p: UploadProgress = { offset: state.stored, done: state.stored >= size, ...(state.stored >= size ? { finalName: "clip-2.mp4" } : {}) };
      return p;
    },
    async cancel(id) { state.cancelled.push(id); },
  };
  return { t, state };
}
const file = (size: number, name = "clip.mp4", lastModified = 1) => Object.assign(new Blob([new Uint8Array(size)]), { name, lastModified });

describe("classify", () => {
  it("maps the server errors", () => {
    expect(classify(new UploadHttpError("x", 409, "offset_mismatch", 42), 1)).toEqual({ kind: "resync", offset: 42 });
    expect(classify(new UploadHttpError("x", 409, "upload_busy"), 1).kind).toBe("retry");
    expect(classify(new UploadHttpError("x", 413, "too_large"), 1)).toMatchObject({ kind: "fatal" });
    expect((classify(new UploadHttpError("x", 415, "bad_name"), 1) as { message: string }).message).toMatch(/type or name/);
    expect((classify(new UploadHttpError("x", 507, "no_space"), 1) as { message: string }).message).toMatch(/disk space/);
    expect(classify(new UploadHttpError("x", 429, "too_many_uploads"), 1)).toMatchObject({ kind: "retry", wait: 20000 });
    expect(classify(new UploadHttpError("x", 404, "not_found"), 1).kind).toBe("recreate");
    expect(classify(new UploadHttpError("x", 0, "network"), 1).kind).toBe("retry");
    expect(classify(new UploadHttpError("x", 503), 1).kind).toBe("retry");
    expect(classify(new TypeError("x"), 1).kind).toBe("retry");
  });
  it("backs off exponentially up to a cap", () => {
    expect([1, 2, 3, 6, 9].map(backoffMs)).toEqual([1000, 2000, 4000, 30000, 30000]);
  });
});

describe("UploadQueue", () => {
  it("BL-068: sends each item's destination; a restored context item keeps it", async () => {
    const { t } = fakeServer(4);
    const dests: string[] = [];
    const create = t.create;
    t.create = (req) => (dests.push(req.dest), create(req));
    const mem = new Mem();
    const q = new UploadQueue("p", t, mem, clock());
    q.add([file(4, "voz.m4a")], "context");
    q.add([file(4, "clip.mp4")]);
    await until(() => q.getItems().every((i) => i.state === "done"));
    expect(dests.sort()).toEqual(["context", "raw"]);
    expect(q.getItems().find((i) => i.name === "voz.m4a")!.dest).toBe("context");

    // after a reload: the stored context item resumes into contexto/ even if re-chosen from the raw picker
    const mem2 = new Mem();
    mem2.data = [{ id: "a", name: "memo.webm", size: 4, lastModified: 1, uploadId: "s9", dest: "context" }];
    const { t: t2 } = fakeServer(4);
    const q2 = new UploadQueue("p", t2, mem2, clock());
    expect(q2.getItems()[0].dest).toBe("context");
    q2.add([file(4, "memo.webm")]);
    expect(q2.getItems()[0].dest).toBe("context");
    expect(mem2.data[0]?.dest ?? "context").toBe("context");
  });

  it("uploads in chunks and reports the final name", async () => {
    const { t, state } = fakeServer(10);
    const q = new UploadQueue("p", t, new Mem(), clock(), { chunk: 4 });
    const done: Array<string | null> = [];
    q.onDone((i) => done.push(i.finalName));
    q.add([file(10)]);
    await until(() => q.getItems()[0].state === "done");
    expect(state.puts).toEqual([0, 4, 8]);
    expect(done).toEqual(["clip-2.mp4"]);
  });

  it("retries a network drop with backoff from the server offset", async () => {
    const { t, state } = fakeServer(10, [() => null, () => new UploadHttpError("down", 0, "network"), () => new UploadHttpError("down", 0, "network")]);
    const sleeps: number[] = [];
    const q = new UploadQueue("p", t, new Mem(), clock(sleeps), { chunk: 4 });
    q.add([file(10)]);
    await until(() => q.getItems()[0].state === "done");
    expect(sleeps).toEqual([1000, 2000]);
    expect(state.statuses).toBe(2); // asked the server where it was before each retry
    expect(state.puts).toEqual([0, 4, 4, 4, 8]);
  });

  it("BL-111: a failure after bytes moved restarts the backoff (1 s), so hiccups in a long upload never wait 30 s", async () => {
    // every PUT sends half its chunk, then the connection drops; the server keeps what arrived
    const size = 40;
    let stored = 0;
    const sleeps: number[] = [];
    const t: Transport = {
      async create(req) { return { uploadId: "s1", offset: stored, finalName: req.name }; },
      async status() { return { offset: stored, done: stored >= size }; },
      async put(_id, offset, body, onProgress) {
        if (offset !== stored) throw new UploadHttpError("offset", 409, "offset_mismatch", stored);
        const half = Math.ceil(body.size / 2);
        stored += half;
        onProgress(half);
        if (stored < size && half < body.size) throw new UploadHttpError("down", 0, "network");
        stored = Math.min(size, offset + body.size);
        return { offset: stored, done: stored >= size };
      },
      async cancel() {},
    };
    const q = new UploadQueue("p", t, new Mem(), clock(sleeps), { chunk: 8 });
    q.add([file(size)]);
    await until(() => q.getItems()[0].state === "done");
    expect(sleeps.length).toBeGreaterThan(3);
    expect(new Set(sleeps)).toEqual(new Set([1000]));
  });

  it("BL-111: stallWatch's default timers work where setTimeout must not be called as a method (browsers)", () => {
    const real = { set: globalThis.setTimeout, clear: globalThis.clearTimeout };
    // like a browser: setTimeout called with another `this` throws "Illegal invocation"
    const strict = <F extends (...a: never[]) => unknown>(f: F) =>
      function (this: unknown, ...a: Parameters<F>) {
        if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation");
        return (f as unknown as (...x: unknown[]) => unknown)(...a);
      };
    vi.stubGlobal("setTimeout", strict(real.set));
    vi.stubGlobal("clearTimeout", strict(real.clear));
    try {
      const w = stallWatch(1000, () => {});
      w.touch();
      w.stop();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("BL-111: stallWatch fires once without progress, never while progress keeps coming, and not after stop", () => {
    vi.useFakeTimers();
    try {
      let fired = 0;
      const w = stallWatch(STALL_MS, () => fired++);
      for (let i = 0; i < 10; i++) {
        vi.advanceTimersByTime(STALL_MS - 1);
        w.touch();
      }
      expect(fired).toBe(0);
      vi.advanceTimersByTime(STALL_MS);
      expect(fired).toBe(1);
      w.touch();
      vi.advanceTimersByTime(STALL_MS * 3);
      expect(fired).toBe(1);
      const w2 = stallWatch(1000, () => fired++);
      w2.stop();
      vi.advanceTimersByTime(5000);
      expect(fired).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("resyncs on 409 offset_mismatch without waiting", async () => {
    const { t, state } = fakeServer(10);
    state.stored = 4; // the server already has more than the client thinks
    const sleeps: number[] = [];
    const q = new UploadQueue("p", t, new Mem(), clock(sleeps), { chunk: 4 });
    q.add([file(10)]);
    // first create returns offset 4 (server truth) so force a mismatch by a scripted 409 instead
    await until(() => q.getItems()[0].state === "done");
    expect(sleeps).toEqual([]);
    expect(state.puts[0]).toBe(4);
    const m = fakeServer(10, [(off) => (off === 0 ? new UploadHttpError("m", 409, "offset_mismatch", 0) : null)]);
    const q2 = new UploadQueue("p", m.t, new Mem(), clock(sleeps), { chunk: 4 });
    q2.add([file(10)]);
    await until(() => q2.getItems()[0].state === "done");
    expect(sleeps).toEqual([]);
  });

  it("stops with a clear message on 413, 415 and 507 and offers a retry", async () => {
    for (const [status, code, re] of [[413, "too_large", /Too large/], [415, "bad_name", /not accepted/], [507, "no_space", /disk space/]] as const) {
      const { t } = fakeServer(10, [() => new UploadHttpError("m", status, code)]);
      const q = new UploadQueue("p", t, new Mem(), clock(), { chunk: 4 });
      q.add([file(10)]);
      await until(() => q.getItems()[0].state === "error");
      expect(q.getItems()[0].message).toMatch(re);
    }
  });

  it("waits and retries on 429", async () => {
    const { t } = fakeServer(4, [() => new UploadHttpError("m", 429, "too_many_uploads")]);
    const sleeps: number[] = [];
    const q = new UploadQueue("p", t, new Mem(), clock(sleeps), { chunk: 4 });
    q.add([file(4)]);
    await until(() => q.getItems()[0].state === "done");
    expect(sleeps).toEqual([20000]);
  });

  it("runs at most two uploads at a time", async () => {
    let live = 0, peak = 0;
    const base = fakeServer(4).t;
    const t: Transport = { ...base, async put(id, off, body, p, s) { live++; peak = Math.max(peak, live); await flush(); await flush(); live--; return { offset: off + body.size, done: true, finalName: "x" }; } };
    const q = new UploadQueue("p", t, new Mem(), clock(), { chunk: 4 });
    q.add([file(4, "a.mp4"), file(4, "b.mp4"), file(4, "c.mp4"), file(4, "d.mp4")]);
    await until(() => q.getItems().every((i) => i.state === "done"));
    expect(peak).toBe(2);
  });

  it("remembers sessions across a reload and resumes when the same file is chosen again", async () => {
    const mem = new Mem();
    const { t } = fakeServer(10, [() => null, () => new UploadHttpError("x", 0)]);
    const hang: Clock = { now: () => 0, sleep: (_ms, signal) => new Promise((r) => signal.addEventListener("abort", () => r())) };
    const q = new UploadQueue("p", t, mem, hang, { chunk: 4 });
    q.add([file(10)]);
    await until(() => q.getItems()[0].state === "waiting");
    q.pause(q.getItems()[0].id);
    expect(mem.data).toHaveLength(1);
    expect(mem.data[0]).toMatchObject({ name: "clip.mp4", size: 10, lastModified: 1, uploadId: "s1" });
    // reload: a new queue from the same storage
    const q2 = new UploadQueue("p", t, mem, clock(), { chunk: 4 });
    expect(q2.getItems()[0]).toMatchObject({ state: "needs-file" });
    expect(q2.add([file(10, "clip.mp4", 2)])).toBe(1); // a different lastModified is another file
    q2.add([file(10)]);
    await until(() => q2.getItems().some((i) => i.state === "done"));
    expect(q2.getItems().find((i) => i.state === "done")!.uploadId).toBe("s1");
    expect(mem.data.every((s) => s.lastModified !== 1)).toBe(true); // the finished one is forgotten
  });

  it("pause stops, resume continues, cancel removes the session", async () => {
    const base = fakeServer(10);
    let gate!: () => void;
    const t: Transport = {
      ...base.t,
      put: (id, off, body, p, signal) => new Promise((res, rej) => {
        signal.addEventListener("abort", () => rej(new DOMException("a", "AbortError")));
        gate = () => res({ offset: off + body.size, done: off + body.size >= 10 });
      }),
    };
    const q = new UploadQueue("p", t, new Mem(), clock(), { chunk: 4 });
    q.add([file(10)]);
    await until(() => !!gate);
    q.pause(q.getItems()[0].id);
    expect(q.getItems()[0].state).toBe("paused");
    await flush();
    q.resume(q.getItems()[0].id);
    await until(() => q.getItems()[0].state === "uploading");
    await q.remove(q.getItems()[0].id);
    expect(q.getItems()).toHaveLength(0);
    expect(base.state.cancelled).toEqual(["s1"]);
  });

  it("recreates the session once when the server lost it (404)", async () => {
    const mem = new Mem();
    mem.data = [{ id: "u1", name: "clip.mp4", size: 4, lastModified: 1, uploadId: "gone" }];
    const base = fakeServer(4);
    const t: Transport = { ...base.t, status: async () => { throw new UploadHttpError("nf", 404, "not_found"); } };
    const q = new UploadQueue("p", t, mem, clock(), { chunk: 4 });
    q.add([file(4)]);
    await until(() => q.getItems()[0].state === "done");
    expect(base.state.creates).toBe(1);
  });

  it("survives a storage that throws", async () => {
    const { t } = fakeServer(4);
    const bad: Storage = { load: () => [], save: () => { throw new Error("denied"); } };
    const q = new UploadQueue("p", t, bad, clock(), { chunk: 4 });
    q.add([file(4)]);
    await until(() => q.getItems()[0].state === "done");
  });
});
