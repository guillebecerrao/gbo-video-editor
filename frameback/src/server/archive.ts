/**
 * EP-009 (BL-147): archive a project on another disk. The copy runs here, in the server; the page only starts it, watches it,
 * stops it and resumes it. Nothing of the project is touched: freeing its space is a separate step (archive-release.ts).
 *
 * - It writes in a folder of its own, `<project>.copying-<id>`, that carries our mark, and gives it the project's name only
 *   when every file was copied, read back from the disk and found equal (SHA-256). An existing folder is never written into.
 * - The folder is created once. If the disk goes away it is never created again, so nothing lands on the Mac's own disk.
 * - It stops (and can resume) when the disk is full or gone, an agent or an upload starts working in the project, or the server
 *   restarts. What was copied and did not change is not copied again.
 * - A file that changes while it is copied, or before its copy was checked, is copied again; if it keeps changing it stops.
 * - Symlinks: never followed. They are written down in the manifest of the copy (`frameback-archive.json`).
 */
import { execFile, spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { promises as fsp, constants as FS } from "node:fs";
import path from "node:path";
import { ARCHIVE_PARTS, childEnv, type ArchiveJobView, type ArchivePart, type ArchiveParts, type ArchiveState, type DiscoveredProject } from "../core/index.js";
import { COPY_MANIFEST, CopyNames, portable, readContents, type ProjectContents, type SourceFile } from "./archive-plan.js";
import { CHUNK, hashFile } from "./hash-file.js";
import { Journal, readState, sameFile, updateState, type Archived, type Job } from "./archive-store.js";
import { blockersOf, type BusyDeps } from "./busy.js";
import { DISK_PERMISSION_HELP, destinationProblem, findDisk, freeBytes, openFolder, type Disks } from "./disks.js";
import { FinalError, NO_LINK, appendLog, lstatOrNull, withProjectLock, writeFileSynced } from "./finals.js";
import { isPermissionError } from "./trash.js";
import { linkTarget } from "./walk.js";

/** Free space that must remain on the disk of the copy. */
const FREE_MARGIN = 256 * 1024 ** 2;
/** Times it goes over the project when files keep changing. */
const ROUNDS = 4;
/** Files at least this big are forced to the disk one by one; the rest all together at the end. */
const SYNC_BYTES = 8 * 1024 ** 2;

export interface ArchiveOptions {
  /** tests: free bytes and block size of the destination */
  freeBytes?: (dir: string) => Promise<{ free: number; block: number }>;
  /** tests: pretend the disk only takes portable names */
  simpleNames?: boolean;
  /** how often it looks whether something forbids going on (ms) */
  lookEveryMs?: number;
  /** tests: called after every block written or read back; may throw */
  onBlock?: (phase: "copying" | "checking", rel: string) => Promise<void> | void;
}

class Pause extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}
class Cancelled extends Error {}

type Project = { abs: string; dp: DiscoveredProject };
interface Running {
  job: Job;
  cancel: boolean;
  ended: Promise<void>;
}
interface Target {
  diskRoot: string;
  parent: string;
  tmp: string;
  dev: number;
}

const sum = (files: { size: number }[]) => files.reduce((n, f) => n + f.size, 0);

export class ArchiveManager {
  private readonly running = new Map<string, Running>();

  constructor(
    readonly disks: Disks,
    /** real path of the projects root, where a copy must not go */
    private readonly projectsRoot: string,
    private readonly busy: BusyDeps,
    private readonly opts: ArchiveOptions = {},
  ) {}

  isRunning(projectReal: string): boolean {
    return this.running.has(projectReal);
  }

  /** A copy of this or of another Frameback of this computer. */
  private async isActive(projectReal: string, job: Job | null): Promise<boolean> {
    if (this.isRunning(projectReal)) return true;
    if (!job || job.phase === "paused" || Date.now() - job.runner.at > 60_000 || job.runner.pid === process.pid) return false;
    try {
      process.kill(job.runner.pid, 0);
      return true;
    } catch (e) {
      return (e as NodeJS.ErrnoException).code === "EPERM";
    }
  }

  /** A copy that is stopping is over in a moment: whoever reads "paused" can resume it at once. */
  private async settle(projectReal: string): Promise<void> {
    const run = this.running.get(projectReal);
    if (run?.job.phase === "paused") await run.ended;
  }

  async state({ abs }: Project): Promise<ArchiveState> {
    const projectReal = await fsp.realpath(abs);
    await this.settle(projectReal);
    const s = await readState(projectReal);
    const job = this.running.get(projectReal)?.job ?? s.job;
    let view: ArchiveJobView | null = null;
    if (job) {
      const stopped = job.phase !== "paused" && !(await this.isActive(projectReal, job));
      const { id, startedAt, disk, parts, files, bytes } = job;
      view = {
        id, startedAt, disk, parts, files, bytes,
        folder: [job.folder, job.finalName ?? job.tmpName].filter(Boolean).join("/"),
        phase: stopped ? "paused" : this.running.get(projectReal)?.cancel ? "cancelling" : job.phase,
        pause: stopped ? { code: "restart", message: "Frameback was restarted during the copy. Press Resume: what was already copied is kept." } : job.pause,
      };
    }
    let archived: ArchiveState["archived"] = null;
    if (s.archived) {
      const { diskId: _id, ...info } = s.archived;
      archived = info;
    }
    return { unavailable: this.disks.unavailable(), job: view, archived };
  }

  async parts({ abs, dp }: Project): Promise<ArchiveParts> {
    const projectReal = await fsp.realpath(abs);
    const [contents, blockers] = await Promise.all([readContents(projectReal, dp), blockersOf(abs, dp, this.busy)]);
    const outsideLinks: string[] = [];
    for (const l of contents.links) if ((await linkTarget(projectReal, l.rel)).inside === null) outsideLinks.push(l.rel);
    return {
      blockers,
      outsideLinks,
      parts: ARCHIVE_PARTS.map((part) => {
        const files = contents.files.filter((f) => f.part === part);
        const names = [...new Set(files.map((f) => f.rel.split("/")[0]))];
        return { part, files: files.length, bytes: sum(files), names: names.slice(0, 8) };
      }).filter((p) => p.files > 0),
    };
  }

  // --------------------------------------------------------- start, stop, resume ----

  async start(project: Project, input: { disk: string; folder: string; parts: ArchivePart[]; principal: string }): Promise<void> {
    const projectReal = await fsp.realpath(project.abs);
    const unavailable = this.disks.unavailable();
    if (unavailable) throw new FinalError(501, "unavailable", unavailable);
    if ((await readState(projectReal)).job || this.isRunning(projectReal)) throw new FinalError(409, "busy", "this project already has a copy under way: resume it or cancel it first");
    await this.refuseIfBusy(project);
    const disk = await findDisk(this.disks, input.disk);
    if (!disk) throw new FinalError(404, "disk_gone", "that disk is not connected any more");
    const { abs: parent, segments } = await openFolder(disk, input.folder);
    const problem = await destinationProblem(parent, this.projectsRoot, disk);
    if (problem) throw new FinalError(409, "bad_destination", problem);
    const chosen = (await readContents(projectReal, project.dp)).files.filter((f) => input.parts.includes(f.part));
    if (!chosen.length) throw new FinalError(400, "invalid_request", "there is nothing to copy in what you chose");
    await this.assertSpace(parent, chosen).catch((e: unknown) => {
      throw e instanceof Pause ? new FinalError(507, e.code, e.message) : e;
    });
    const job: Job = {
      id: randomBytes(16).toString("hex"), principal: input.principal, startedAt: new Date().toISOString(),
      parts: ARCHIVE_PARTS.filter((p) => input.parts.includes(p)), diskId: disk.id, disk: disk.name, folder: segments.join("/"),
      tmpName: null, finalName: null, simple: false, phase: "copying", pause: null,
      files: { done: 0, total: chosen.length }, bytes: { done: 0, total: sum(chosen) }, runner: { pid: process.pid, at: Date.now() },
    };
    await this.launch(project, projectReal, job, true);
  }

  async resume(project: Project): Promise<void> {
    const projectReal = await fsp.realpath(project.abs);
    await this.settle(projectReal);
    const { job } = await readState(projectReal);
    if (!job) throw new FinalError(409, "nothing_to_resume", "there is no copy to resume");
    if (await this.isActive(projectReal, job)) throw new FinalError(409, "busy", "the copy is already running");
    await this.refuseIfBusy(project);
    await this.launch(project, projectReal, { ...job, phase: "copying", pause: null, runner: { pid: process.pid, at: Date.now() } }, false);
  }

  /** Stops it and removes what it had copied, only the files it wrote. `left`: the folder it could not clean. */
  async cancel(project: Project): Promise<{ left: string | null }> {
    const projectReal = await fsp.realpath(project.abs);
    const run = this.running.get(projectReal);
    if (run) {
      run.cancel = true;
      await run.ended;
    }
    const { job } = await readState(projectReal);
    if (!job) return { left: null }; // it finished first
    if (await this.isActive(projectReal, job)) throw new FinalError(409, "busy", "another Frameback of this computer is making this copy: cancel it there");
    const journal = await Journal.open(projectReal, job.id);
    let left: string | null = null;
    if (job.tmpName) {
      try {
        const t = await this.target(job);
        for (const e of journal.entries.values()) await fsp.rm(path.join(t.tmp, e.dst), { force: true });
        await fsp.rm(path.join(t.tmp, COPY_MANIFEST), { force: true });
        await removeEmpty(t.tmp, partName(job));
        if (await lstatOrNull(t.tmp)) left = [job.folder, job.tmpName].filter(Boolean).join("/");
      } catch {
        left = [job.folder, job.tmpName].filter(Boolean).join("/");
      }
    }
    await updateState(projectReal, (s) => void (s.job = null));
    await journal.remove();
    return { left };
  }

  private async refuseIfBusy({ abs, dp }: Project): Promise<void> {
    const blockers = await blockersOf(abs, dp, this.busy);
    if (blockers.length) throw new FinalError(409, "busy", blockers[0].message, { blockers });
  }

  private async launch(project: Project, projectReal: string, job: Job, fresh: boolean): Promise<void> {
    if (this.isRunning(projectReal)) throw new FinalError(409, "busy", "the copy is already running");
    let end!: () => void;
    const run: Running = { job, cancel: false, ended: new Promise((r) => (end = r)) };
    this.running.set(projectReal, run);
    try {
      await updateState(projectReal, (s) => {
        if (fresh && s.job) throw new FinalError(409, "busy", "this project already has a copy under way");
        s.job = job;
      });
    } catch (e) {
      this.running.delete(projectReal);
      end();
      throw e;
    }
    void (async () => {
      const awake = keepAwake();
      try {
        await this.run(project, projectReal, run);
      } catch (e) {
        job.phase = "paused";
        job.pause = e instanceof Cancelled ? { code: "cancelled", message: "Cancelled" } : this.pauseOf(e, job);
        await updateState(projectReal, (s) => void (s.job = job)).catch(() => undefined);
      } finally {
        awake();
        this.running.delete(projectReal);
        end();
      }
    })();
  }

  private pauseOf(e: unknown, job: Job): { code: string; message: string } {
    if (e instanceof Pause) return { code: e.code, message: e.message };
    const code = (e as NodeJS.ErrnoException).code ?? "";
    if (code === "ENOSPC" || code === "EDQUOT") return { code: "no_space", message: `“${job.disk}” is full. Make room there and press Resume, or cancel.` };
    if (isPermissionError(e)) return { code: "no_permission", message: DISK_PERMISSION_HELP };
    if (code === "EROFS") return { code: "read_only", message: `“${job.disk}” became read-only.` };
    process.stderr.write(`frameback: archive stopped: ${e instanceof Error ? e.stack : String(e)}\n`);
    return { code: "error", message: `The copy stopped (${code || "unexpected error"}). Check that “${job.disk}” is connected and press Resume.` };
  }

  // ---------------------------------------------------------------------- the copy ----

  /** Where the unfinished copy is now. Never creates anything. */
  private async target(job: Job): Promise<Target> {
    const gone = () => new Pause("disk_gone", `“${job.disk}” is not connected. Connect it and press Resume.`);
    const disk = await findDisk(this.disks, job.diskId);
    if (!disk) throw gone();
    const { abs: parent } = await openFolder(disk, job.folder).catch((e: unknown) => {
      if (e instanceof FinalError) throw new Pause("copy_missing", `The folder of the copy is not on “${job.disk}” any more. Cancel and start again.`);
      throw e;
    });
    const tmp = path.join(parent, job.finalName && !(await lstatOrNull(path.join(parent, job.tmpName!))) ? job.finalName : job.tmpName!);
    const mark = await fsp.readFile(path.join(tmp, COPY_MANIFEST), "utf8").then((t) => JSON.parse(t) as { id?: string }, () => null);
    if (mark?.id !== job.id) throw new Pause("copy_missing", `The unfinished copy is not on “${job.disk}” any more. Cancel and start again.`);
    return { diskRoot: disk.path, parent, tmp, dev: (await fsp.lstat(tmp)).dev };
  }

  private async create(project: Project, projectReal: string, job: Job): Promise<void> {
    const disk = await findDisk(this.disks, job.diskId);
    if (!disk) throw new Pause("disk_gone", `“${job.disk}” is not connected. Connect it and press Resume.`);
    const { abs: parent } = await openFolder(disk, job.folder);
    const tmpName = `${portable(path.posix.basename(project.dp.path))}.copying-${job.id.slice(0, 8)}`;
    const tmp = path.join(parent, tmpName);
    await fsp.mkdir(tmp);
    const mark = path.join(tmp, COPY_MANIFEST);
    await fsp.writeFile(mark, JSON.stringify({ kind: "frameback.archive", id: job.id, state: "copying", note: "Frameback is copying a project here. Do not use it yet." }, null, 2) + "\n", { flag: "wx" });
    // a disk without hard links is a simple one (exFAT, FAT): it gets names every computer takes
    const probe = path.join(tmp, ".frameback-probe");
    job.simple = this.opts.simpleNames ?? (await fsp.link(mark, probe).then(() => false, (e: NodeJS.ErrnoException) => NO_LINK.has(e.code ?? "")));
    await fsp.rm(probe, { force: true });
    job.tmpName = tmpName;
    await updateState(projectReal, (s) => void (s.job = job));
  }

  private async assertSpace(dir: string, files: { size: number }[]): Promise<void> {
    const { free, block } = await (this.opts.freeBytes ?? freeBytes)(dir);
    const needed = files.reduce((n, f) => n + Math.ceil(f.size / block) * block, 0) + FREE_MARGIN;
    if (needed > free) throw new Pause("no_space", `There is not enough room: the copy needs ${gb(needed)} and the disk has ${gb(free)} free.`);
  }

  private async run(project: Project, projectReal: string, run: Running): Promise<void> {
    const { job } = run;
    if (!job.tmpName) await this.create(project, projectReal, job);
    const t = await this.target(job);
    const journal = await Journal.open(projectReal, job.id);
    const names = new CopyNames(job.simple);
    for (const e of journal.entries.values()) names.know(e.src, e.dst);
    if (path.basename(t.tmp) === job.finalName) return this.finish(projectReal, job, t); // it stopped right after the last rename

    // what is not on the disk as it was left (a cancel cut half way, someone deleted it) is copied again
    for (const e of [...journal.entries.values()]) {
      const st = await lstatOrNull(path.join(t.tmp, e.dst));
      if (!st?.isFile() || st.size !== e.size) {
        await fsp.rm(path.join(t.tmp, e.dst), { force: true });
        await journal.forget(e.src);
      }
    }

    let looked = Date.now();
    let saved = 0;
    const look = async () => {
      if (run.cancel) throw new Cancelled();
      const now = Date.now();
      if (now - saved > 5000) {
        saved = now;
        job.runner = { pid: process.pid, at: now };
        await updateState(projectReal, (s) => void (s.job = job));
      }
      if (now - looked < (this.opts.lookEveryMs ?? 15_000)) return;
      const blockers = await blockersOf(project.abs, project.dp, this.busy);
      if (blockers.length) throw new Pause("busy", `${blockers[0].message} Then press Resume.`);
      looked = Date.now();
    };
    const step = (phase: "copying" | "checking", rel: string) => async (bytes: number) => {
      job.bytes.done += bytes;
      await this.opts.onBlock?.(phase, rel);
      await look();
    };
    const stillThere = async () => {
      const st = await lstatOrNull(t.tmp).catch(() => null);
      if (!st?.isDirectory() || st.dev !== t.dev) throw new Pause("disk_gone", `“${job.disk}” was disconnected. Connect it and press Resume: what was already copied is kept.`);
    };
    const onDisk = async <T>(fn: () => Promise<T>): Promise<T> => {
      try {
        return await fn();
      } catch (e) {
        if (!(e instanceof Pause) && !(e instanceof Cancelled)) await stillThere(); // a disk pulled out gives any error: name the cause
        throw e;
      }
    };

    const failed = new Map<string, number>();
    let contents!: ProjectContents;
    for (let round = 0; ; round++) {
      contents = await readContents(projectReal, project.dp);
      const chosen = contents.files.filter((f) => job.parts.includes(f.part));
      const todo: SourceFile[] = [];
      for (const f of chosen) {
        const e = journal.entries.get(f.rel);
        if (!e || !sameFile(e, f)) todo.push(f);
      }
      const unchecked = [...journal.entries.values()].filter((e) => !e.checked).length;
      if (!todo.length && !unchecked) break;
      if (round === ROUNDS) throw new Pause("changing", `Some files keep changing (${todo[0]?.rel ?? ""}). Close what is using them and press Resume.`);

      job.phase = "copying";
      const redo = new Set(todo.map((f) => f.rel));
      const kept = chosen.filter((f) => !redo.has(f.rel));
      job.files = { done: kept.length, total: chosen.length };
      job.bytes = { done: sum(kept), total: sum(chosen) };
      await this.assertSpace(t.tmp, todo);
      for (const f of todo) {
        const before = job.bytes.done;
        await onDisk(async () => {
          await stillThere();
          await look();
          await this.copyFile(projectReal, job, t, journal, names, f, step("copying", f.rel));
        });
        job.bytes.done = before + f.size;
        job.files.done++;
      }

      // everything on the disk before reading it back
      await onDisk(() => syncAll());
      job.phase = "checking";
      const all = [...journal.entries.values()];
      const done = all.filter((e) => e.checked);
      job.files = { done: done.length, total: all.length };
      job.bytes = { done: sum(done), total: sum(all) };
      for (const e of all) {
        if (e.checked) continue;
        const before = job.bytes.done;
        await onDisk(async () => {
          await stillThere();
          await look();
          const dst = path.join(t.tmp, e.dst);
          const equal = (await lstatOrNull(dst))?.isFile() && (await hashFile(dst, step("checking", e.src))) === e.sha256;
          const src = await lstatOrNull(path.join(projectReal, e.src));
          if (equal && (!src || sameFile(src, e))) return journal.checked(e.src);
          if (!equal) {
            failed.set(e.src, (failed.get(e.src) ?? 0) + 1);
            if (failed.get(e.src)! > 1) throw new Pause("bad_copy", `The copy of ${e.src} on “${job.disk}” is not equal to the original, twice. The disk may be failing: use another one.`);
            if (!src) throw new Pause("bad_copy", `The copy of ${e.src} on “${job.disk}” is damaged and the original is not in the project any more.`);
          }
          await fsp.rm(dst, { force: true }); // our own copy, damaged or out of date: the next round makes it again
          await journal.forget(e.src);
        });
        job.bytes.done = before + e.size;
        job.files.done++;
      }
    }

    await this.refuseLate(project);
    await onDisk(stillThere);
    await onDisk(() => this.writeManifest(project, projectReal, job, t, journal, contents));
    // a name that exists is never written into, nor renamed over
    const wanted = job.tmpName!.slice(0, job.tmpName!.lastIndexOf(".copying-"));
    let name = wanted;
    for (let n = 2; await lstatOrNull(path.join(t.parent, name)); n++) name = `${wanted}-${n}`;
    job.finalName = name;
    await updateState(projectReal, (s) => void (s.job = job));
    await onDisk(() => fsp.rename(t.tmp, path.join(t.parent, name)));
    await syncAll().catch(() => undefined);
    await this.finish(projectReal, job, t);
  }

  private async refuseLate(project: Project): Promise<void> {
    const blockers = await blockersOf(project.abs, project.dp, this.busy);
    if (blockers.length) throw new Pause("busy", `${blockers[0].message} Then press Resume.`);
  }

  /** Copies one file. Returns without writing it down when the file changed or went away meanwhile: the next round sees it. */
  private async copyFile(projectReal: string, job: Job, t: Target, journal: Journal, names: CopyNames, f: SourceFile, step: (bytes: number) => Promise<void>): Promise<void> {
    const rel = names.of(f.rel);
    const dst = path.join(t.tmp, rel);
    if (journal.entries.has(f.rel)) {
      await fsp.rm(dst, { force: true }); // our copy of an earlier state of the same file
      await journal.forget(f.rel);
    }
    // one folder at a time, from the copy's own: never a path that could be somewhere else
    let dir = t.tmp;
    for (const seg of rel.split("/").slice(0, -1)) {
      dir = path.join(dir, seg);
      await fsp.mkdir(dir).catch((e: NodeJS.ErrnoException) => (e.code === "EEXIST" ? undefined : Promise.reject(e)));
      if (!(await fsp.lstat(dir)).isDirectory()) throw new Pause("in_the_way", `Something that Frameback did not write is in the copy (${rel}). Cancel and start again.`);
    }
    const part = path.join(dir, partName(job));
    await fsp.rm(part, { force: true });
    const input = await fsp.open(path.join(projectReal, f.rel), FS.O_RDONLY | FS.O_NOFOLLOW | FS.O_NONBLOCK).catch((e: NodeJS.ErrnoException) => (e.code === "ENOENT" ? null : Promise.reject(e)));
    if (!input) return;
    try {
      if (!sameFile(await input.stat(), f)) return;
      const out = await fsp.open(part, FS.O_WRONLY | FS.O_CREAT | FS.O_EXCL | FS.O_NOFOLLOW, 0o644);
      const hash = createHash("sha256");
      let pos = 0;
      try {
        const buf = Buffer.allocUnsafe(CHUNK);
        for (;;) {
          const { bytesRead } = await input.read(buf, 0, buf.length, pos);
          if (!bytesRead) break;
          hash.update(buf.subarray(0, bytesRead));
          for (let off = 0; off < bytesRead; ) off += (await out.write(buf, off, bytesRead - off, pos + off)).bytesWritten;
          pos += bytesRead;
          await step(bytesRead);
        }
        if (pos >= SYNC_BYTES) await out.sync();
      } finally {
        await out.close();
      }
      if (pos !== f.size || !sameFile(await input.stat(), f)) return void (await fsp.rm(part, { force: true }));
      await fsp.utimes(part, new Date(), new Date(f.mtimeMs)).catch(() => undefined);
      const sha256 = hash.digest("hex");
      const there = await lstatOrNull(dst);
      // only after a stop between the rename and the journal: ours if it is equal, else not ours to replace
      if (there && !(there.isFile() && (await hashFile(dst)) === sha256)) throw new Pause("in_the_way", `A file that Frameback did not write is in the copy (${rel}). Cancel and start again.`);
      if (there) await fsp.rm(part, { force: true });
      else await fsp.rename(part, dst);
      await journal.copied({ src: f.rel, dst: rel, size: f.size, mtimeMs: f.mtimeMs, ctimeMs: f.ctimeMs, ino: f.ino, sha256 });
    } finally {
      await input.close();
    }
  }

  // ------------------------------------------------------------------- the manifest ----

  /** Readable by a person, one entry per line. Replaces our mark in one step. */
  private async writeManifest(project: Project, projectReal: string, job: Job, t: Target, journal: Journal, contents: ProjectContents): Promise<void> {
    const present = new Set(contents.files.map((f) => f.rel));
    const files = [...journal.entries.values()].sort((a, b) => (a.src < b.src ? -1 : 1));
    const links = [];
    for (const l of contents.links) {
      if (!job.parts.includes(l.part)) continue;
      const { text, inside } = await linkTarget(projectReal, l.rel);
      const copied = inside !== null && (journal.entries.has(inside) || files.some((f) => f.src.startsWith(`${inside}/`)));
      links.push({ path: l.rel, target: inside ?? text, inside: inside !== null, ...(inside !== null ? { targetCopied: copied } : {}) });
    }
    const list = (items: unknown[]) => (items.length ? `[\n${items.map((i) => `    ${JSON.stringify(i)}`).join(",\n")}\n  ]` : "[]");
    const head = {
      kind: "frameback.archive", schemaVersion: 1, id: job.id, state: "checked", project: path.posix.basename(project.dp.path), archivedAt: new Date().toISOString(), parts: job.parts,
      note: "Made by Frameback. Every file below was read back from this disk and its SHA-256 is the one of the original. `copiedAs`: its name here, when the disk could not take the original one. Links are written down, not copied.",
      totals: { files: files.length, bytes: sum(files) },
    };
    const body = [
      ...Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`),
      `  "files": ${list(files.map((f) => ({ path: f.src, ...(f.dst === f.src ? {} : { copiedAs: f.dst }), size: f.size, sha256: f.sha256, modified: new Date(f.mtimeMs).toISOString(), ...(present.has(f.src) ? {} : { goneFromProject: true }) })))}`,
      `  "links": ${list(links)}`,
      `  "leftOut": ${list(contents.skipped)}`,
    ];
    await writeFileSynced(path.join(t.tmp, COPY_MANIFEST), `{\n${body.join(",\n")}\n}\n`);
  }

  private async finish(projectReal: string, job: Job, t: Target): Promise<void> {
    const m = JSON.parse(await fsp.readFile(path.join(t.parent, job.finalName!, COPY_MANIFEST), "utf8")) as { archivedAt: string; links: { inside: boolean }[]; leftOut: string[]; totals: { files: number; bytes: number } };
    const archived: Archived = {
      id: job.id, at: m.archivedAt, diskId: job.diskId, disk: job.disk, folder: [job.folder, job.finalName].filter(Boolean).join("/"), parts: job.parts,
      files: m.totals.files, bytes: m.totals.bytes, outsideLinks: m.links.filter((l) => !l.inside).length, skipped: m.leftOut.length, released: [],
    };
    const old = (await readState(projectReal)).archived;
    await updateState(projectReal, (s) => {
      s.job = null;
      s.archived = archived;
    });
    if (old && old.id !== job.id) await (await Journal.open(projectReal, old.id)).remove(); // the earlier copy stays on its disk, with its own manifest
    await withProjectLock(projectReal, (fb) => appendLog(fb, { at: archived.at, actor: "human", principal: job.principal, action: "archive", disk: job.disk, folder: archived.folder, parts: job.parts, files: archived.files, bytes: archived.bytes })).catch(() => undefined);
  }
}

const partName = (job: Job) => `.frameback-${job.id.slice(0, 8)}.part`;
const gb = (n: number) => (n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(1)} GB` : `${Math.ceil(n / 1024 ** 2)} MB`);

/** The folders left empty, and the file that was being written (`part`, our own name). */
async function removeEmpty(dir: string, part: string): Promise<void> {
  for (const e of await fsp.readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) await removeEmpty(path.join(dir, e.name), part);
    else if (e.name === part) await fsp.rm(path.join(dir, part), { force: true });
  }
  await fsp.rmdir(dir).catch(() => undefined);
}

const syncAll = (): Promise<void> => new Promise((resolve) => execFile("/bin/sync", { env: childEnv(), timeout: 600_000 }, () => resolve()));

/** Keeps a Mac from sleeping (the screen may turn off) while this process copies. Best effort. */
export function keepAwake(): () => void {
  if (process.platform !== "darwin") return () => undefined;
  const p = spawn("/usr/bin/caffeinate", ["-i", "-w", String(process.pid)], { stdio: "ignore", env: childEnv() });
  p.on("error", () => undefined);
  p.unref();
  return () => void p.kill();
}
