/**
 * EP-009 (BL-147): what Frameback remembers of an archive, in `.frameback/archive/`.
 *  - `state.json`: the copy under way (or stopped) and the last one finished and checked.
 *  - `<id>.ndjson`: the journal of a copy, one line per file copied and one when its copy was read back and is equal. It is
 *    what resuming, checking and freeing rely on.
 */
import { promises as fsp, constants as FS } from "node:fs";
import path from "node:path";
import { FRAMEBACK_DIR, type ArchivePart, type ArchivePhase, type ArchivedInfo } from "../core/index.js";
import { lstatOrNull, plainDir, writeFileSynced } from "./finals.js";

export const ARCHIVE_STATE_DIR = `${FRAMEBACK_DIR}/archive`;

export interface Job {
  id: string;
  principal: string;
  startedAt: string;
  parts: ArchivePart[];
  diskId: string;
  disk: string;
  /** the folder the owner chose, relative to the disk */
  folder: string;
  /** the unfinished copy, inside `folder`; null until it was created */
  tmpName: string | null;
  /** set right before the copy takes its final name */
  finalName: string | null;
  /** the disk needs portable names (exFAT, FAT) */
  simple: boolean;
  phase: ArchivePhase;
  pause: { code: string; message: string } | null;
  files: { done: number; total: number };
  bytes: { done: number; total: number };
  runner: { pid: number; at: number };
}
export interface Archived extends ArchivedInfo {
  diskId: string;
}
export interface StateFile {
  job: Job | null;
  archived: Archived | null;
}

export async function readState(projectReal: string): Promise<StateFile> {
  const dir = await plainDir(projectReal, ARCHIVE_STATE_DIR, false).catch(() => null);
  const none: StateFile = { job: null, archived: null };
  if (!dir) return none;
  const file = path.join(dir, "state.json");
  if (!(await lstatOrNull(file))?.isFile()) return none;
  const raw = JSON.parse(await fsp.readFile(file, "utf8")) as Partial<StateFile>;
  return { job: raw.job ?? null, archived: raw.archived ?? null };
}

const queue = new Map<string, Promise<unknown>>();
/** One change at a time, on what is on disk. */
export function updateState(projectReal: string, change: (s: StateFile) => void): Promise<StateFile> {
  const run = (queue.get(projectReal) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const dir = (await plainDir(projectReal, ARCHIVE_STATE_DIR, true))!;
    const s = await readState(projectReal);
    change(s);
    await writeFileSynced(path.join(dir, "state.json"), JSON.stringify({ schemaVersion: 1, ...s }, null, 2) + "\n");
    return s;
  });
  queue.set(projectReal, run);
  return run;
}

// ------------------------------------------------------------------- journal ----

export interface Copied {
  src: string;
  dst: string;
  size: number;
  mtimeMs: number;
  ctimeMs: number;
  ino: number;
  sha256: string;
  /** read back from the disk and equal */
  checked: boolean;
}

export class Journal {
  private constructor(readonly entries: Map<string, Copied>, private readonly file: string) {}

  static async open(projectReal: string, id: string): Promise<Journal> {
    const dir = (await plainDir(projectReal, ARCHIVE_STATE_DIR, true))!;
    const file = path.join(dir, `${id}.ndjson`);
    const entries = new Map<string, Copied>();
    const text = (await lstatOrNull(file))?.isFile() ? await fsp.readFile(file, "utf8") : "";
    for (const line of text.split("\n")) {
      let e: Partial<Copied> & { forget?: string; ok?: string };
      try {
        e = JSON.parse(line) as typeof e;
      } catch {
        continue; // a line cut by a crash: that file is copied or checked again
      }
      if (e.forget) entries.delete(e.forget);
      else if (e.ok) entries.has(e.ok) && (entries.get(e.ok)!.checked = true);
      else if (e.src && e.dst && e.sha256) entries.set(e.src, { ...(e as Copied), checked: false });
    }
    if (text && !text.endsWith("\n")) await fsp.appendFile(file, "\n");
    return new Journal(entries, file);
  }

  private async append(line: object): Promise<void> {
    const fh = await fsp.open(this.file, FS.O_WRONLY | FS.O_APPEND | FS.O_CREAT | FS.O_NOFOLLOW, 0o644);
    try {
      await fh.write(JSON.stringify(line) + "\n");
    } finally {
      await fh.close();
    }
  }

  async copied(e: Omit<Copied, "checked">): Promise<void> {
    await this.append(e);
    this.entries.set(e.src, { ...e, checked: false });
  }
  async checked(src: string): Promise<void> {
    await this.append({ ok: src });
    this.entries.get(src)!.checked = true;
  }
  async forget(src: string): Promise<void> {
    await this.append({ forget: src });
    this.entries.delete(src);
  }
  async remove(): Promise<void> {
    await fsp.rm(this.file, { force: true });
  }
}

export const sameFile = (a: { size: number; mtimeMs: number; ctimeMs: number; ino: number }, b: { size: number; mtimeMs: number; ctimeMs: number; ino: number }) =>
  a.size === b.size && a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs && a.ino === b.ino;
