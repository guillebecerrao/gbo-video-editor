/**
 * EP-009: the only way Frameback takes the owner's files out of a project, and it is never a deletion: they go to the
 * computer's Trash, all or none.
 *
 * - `Trash` is the interface (tests put a folder in its place). The real one runs `/usr/bin/trash` (macOS 15+), which asks
 *   the system to move ONE item to the Trash of its own disk. It works on external disks, renames on a name clash, moves a
 *   symlink and never what it points at, and never falls back to deleting. Moving files into `~/.Trash` by hand does none
 *   of that, and macOS guards that folder. Without that command the functions say they are not available.
 * - Files are first gathered (renamed, so instant and without copying) in one folder, `.frameback/to-trash/<name>/`, with
 *   their paths inside and a `frameback-restore.json` that says where each was. That folder is what goes to the Trash. Any
 *   failure before that puts every file back.
 * - `putBackStaged` returns to its place whatever is found in `to-trash/`: what a crash left half way, and what the owner
 *   restored with the Finder's "Put Back". It never replaces a file.
 */
import { execFile } from "node:child_process";
import { promises as fsp, constants as FS } from "node:fs";
import path from "node:path";
import { FRAMEBACK_DIR, childEnv } from "../core/index.js";
import { FinalError, fsyncDir, lstatOrNull, plainDir, withProjectLock, writeFileSynced } from "./finals.js";

export interface Trash {
  /** null: it can be used; else the reason, for the owner */
  unavailable(): Promise<string | null>;
  /** Moves this file or folder to the Trash. Throws if it could not. */
  move(abs: string): Promise<void>;
}

const TRASH_BIN = "/usr/bin/trash";
/** The way out when macOS refuses the background service. */
export const PERMISSION_HELP =
  "macOS did not let Frameback do it. On the Mac, open System Settings › Privacy & Security › Full Disk Access, turn it on for the program that runs Frameback (your terminal, or “node” when it runs in the background), restart Frameback and try again.";

export const isPermissionError = (e: unknown): boolean => {
  const err = e as NodeJS.ErrnoException & { stderr?: string };
  return err?.code === "EPERM" || err?.code === "EACCES" || /not permitted|permission/i.test(`${err?.stderr ?? ""} ${err?.message ?? ""}`);
};

export const systemTrash: Trash = {
  async unavailable() {
    if (process.platform !== "darwin") return "This needs the Mac's Trash: Frameback only frees space on a Mac.";
    return fsp.access(TRASH_BIN, FS.X_OK).then(() => null, () => "This needs macOS 15 or later (the system's “trash” command).");
  },
  move(abs) {
    return new Promise((resolve, reject) => {
      execFile(TRASH_BIN, ["-s", abs], { env: childEnv(), timeout: 120_000 }, (e, _out, stderr) => (e ? reject(Object.assign(e, { stderr })) : resolve()));
    });
  },
};

// ------------------------------------------------------------------- staging ----

const STAGING = "to-trash";
const RESTORE_FILE = "frameback-restore.json";
/** Another Frameback of this computer may be at work on a recent one. */
const OTHER_PROCESS_MS = 3_600_000;

export interface StageItem {
  /** relative to the project */
  rel: string;
  ino: number;
  /** files: what the owner saw; a folder is checked by the caller's `verify` */
  size?: number;
  mtimeMs?: number;
}
export interface Staged {
  projectReal: string;
  name: string;
  abs: string;
  moved: string[];
}
interface RestoreNote {
  howToRestore: string;
  at: string;
  pid: number;
  files: string[];
}

/** Staging folders this process is working on. */
const active = new Set<string>();
const inProject = (projectReal: string, rel: string) => path.join(projectReal, ...rel.split("/"));
const changed = () => new FinalError(409, "plan_stale", "the files changed meanwhile: nothing was moved. Look at the list again");

/**
 * Gathers `items` in a folder called `name`. Call it under the project lock. Throws with everything back in its place when
 * an item is not the one seen, is reached through a symlink, or `verify` refuses.
 */
export async function stage(projectReal: string, name: string, items: StageItem[], verify?: (stagedAbs: string) => Promise<boolean>): Promise<Staged> {
  const root = (await plainDir(projectReal, `${FRAMEBACK_DIR}/${STAGING}`, true))!;
  let abs = "";
  for (let n = 1; ; n++) {
    abs = path.join(root, n === 1 ? name : `${name} ${n}`);
    try {
      await fsp.mkdir(abs);
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST" || n > 99) throw e;
    }
  }
  const staged: Staged = { projectReal, name: path.basename(abs), abs, moved: items.map((i) => i.rel) };
  active.add(abs);
  try {
    const note: RestoreNote = {
      howToRestore: "Frameback moved these files here to free space. To get one back, move it to the same path inside the project folder.",
      at: new Date().toISOString(),
      pid: process.pid,
      files: staged.moved,
    };
    await writeFileSynced(path.join(abs, RESTORE_FILE), JSON.stringify(note, null, 2) + "\n");
    for (const i of items) {
      const dir = path.posix.dirname(i.rel);
      if (dir !== "." && !(await plainDir(projectReal, dir, false))) throw changed();
      const st = await lstatOrNull(inProject(projectReal, i.rel));
      if (!st || st.ino !== i.ino || (i.size !== undefined && (st.size !== i.size || st.mtimeMs !== i.mtimeMs))) throw changed();
      const to = inProject(abs, i.rel);
      await fsp.mkdir(path.dirname(to), { recursive: true });
      await fsp.rename(inProject(projectReal, i.rel), to);
    }
    await fsyncDir(abs);
    if (verify && !(await verify(abs))) throw changed();
    return staged;
  } catch (e) {
    await putBack(staged);
    throw e;
  }
}

/** Sends the gathered folder to the Trash; when that fails, everything goes back to its place and it throws. */
export async function discard(staged: Staged, trash: Trash): Promise<void> {
  try {
    await trash.move(staged.abs);
    if (await lstatOrNull(staged.abs)) throw new Error("the files are still there");
    active.delete(staged.abs);
  } catch (e) {
    if (!(await lstatOrNull(staged.abs))) return void active.delete(staged.abs); // it did move (the command failed after)
    await withProjectLock(staged.projectReal, () => putBack(staged));
    const why = isPermissionError(e) ? PERMISSION_HELP : "The Trash did not take the files.";
    throw new FinalError(500, isPermissionError(e) ? "no_permission" : "trash_failed", `${why} Nothing was removed: every file is back in its place.`);
  }
}

async function putBack(s: Staged): Promise<boolean> {
  let complete = true;
  for (const rel of [...s.moved].reverse()) {
    const from = inProject(s.abs, rel);
    if (!(await lstatOrNull(from))) continue;
    const to = inProject(s.projectReal, rel);
    try {
      const dir = path.posix.dirname(rel);
      if (dir !== ".") await plainDir(s.projectReal, dir, true);
      if (await lstatOrNull(to)) complete = false; // never over another file: it stays in the staging folder
      else await fsp.rename(from, to);
    } catch {
      complete = false;
    }
  }
  if (complete) {
    await fsp.rm(path.join(s.abs, RESTORE_FILE), { force: true });
    await removeEmptyDirs(s.abs);
  }
  active.delete(s.abs);
  return complete;
}

/** Removes `dir` and its folders if they hold nothing at all (`rmdir` refuses otherwise). */
async function removeEmptyDirs(dir: string): Promise<void> {
  for (const e of await fsp.readdir(dir, { withFileTypes: true }).catch(() => [])) if (e.isDirectory()) await removeEmptyDirs(path.join(dir, e.name));
  await fsp.rmdir(dir).catch(() => undefined);
}

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
};

/** Puts back what a crash, or the Finder's "Put Back", left in `to-trash/`. Cheap when there is nothing. */
export async function putBackStaged(projectReal: string): Promise<void> {
  const rootRel = `${FRAMEBACK_DIR}/${STAGING}`;
  const root = await plainDir(projectReal, rootRel, false).catch(() => null);
  if (!root) return;
  for (const e of await fsp.readdir(root, { withFileTypes: true }).catch(() => [])) {
    const abs = path.join(root, e.name);
    if (!e.isDirectory() || active.has(abs)) continue;
    const note = await fsp.readFile(path.join(abs, RESTORE_FILE), "utf8").then((t) => JSON.parse(t) as RestoreNote, () => null);
    if (!note) {
      await removeEmptyDirs(abs); // a crash before anything was moved, or after everything was put back
      continue;
    }
    if (!Array.isArray(note.files) || !note.files.every((f) => typeof f === "string" && !f.startsWith("/") && !f.split("/").some((s) => s === ".." || s === "." || s === ""))) continue;
    if (note.pid !== process.pid && alive(note.pid) && Date.now() - Date.parse(note.at) < OTHER_PROCESS_MS) continue;
    await withProjectLock(projectReal, () => putBack({ projectReal, name: e.name, abs, moved: note.files }));
  }
}
