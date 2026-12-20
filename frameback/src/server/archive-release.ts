/**
 * EP-009 (BL-147): free the space of an archived project. Another step, with its own OK, only with a finished copy.
 *
 * - Only three things can go: the originals, the edit folder and the versions BL-146 would free. Finals, comments, history, context,
 *   publishing records, sidecars, the version each final came from and whatever is not recognised stay on the Mac.
 * - What was copied goes only if each file is the one that was copied and its copy, read again from the disk at that moment,
 *   has the same SHA-256. One new or changed file holds its whole part back.
 * - What was NOT copied is told apart (`copied: false`) and needs a second yes (`noOtherCopy`). It is held back when something that stays
 *   links into it, or when a piece has no approved final yet.
 * - Everything is looked at again under the project lock, and once more after gathering it. Then, the Trash (trash.ts).
 */
import { createHash } from "node:crypto";
import { promises as fsp } from "node:fs";
import path from "node:path";
import { listShowcaseDirs, type ArchivePart, type DiscoveredProject, type ReleasePart, type ReleasePlan, type ReleaseResult } from "../core/index.js";
import { COPY_MANIFEST, isJunk, readContents, type ProjectContents } from "./archive-plan.js";
import { Journal, readState, type Archived, type Copied } from "./archive-store.js";
import { keepAwake, type ArchiveManager } from "./archive.js";
import { blockersOf } from "./busy.js";
import { assertFree, linkedFiles, pieceVersions, trashNameOf, type CleanupDeps, type FinalPair, type Removable } from "./cleanup.js";
import { findDisk, openFolder } from "./disks.js";
import { FinalError, lstatOrNull, withFreshManifest, withProjectLock } from "./finals.js";
import { hashFile } from "./hash-file.js";
import { discard, stage, type StageItem } from "./trash.js";
import { idOf, walk } from "./walk.js";

type Part = ReleasePart["part"];
type Entry = { rel: string; size: number; mtimeMs: number; ctimeMs?: number; ino: number };
interface Found {
  archived: Archived;
  /** the copy, absolute */
  copy: string;
  journal: Journal;
  parts: (ReleasePart & { entries: Entry[]; items: StageItem[] })[];
  linksToOriginals: number;
  /** every approved final with the version it came from */
  pairs: FinalPair[];
  hash: string;
}

/** The finished copy, where the manifest says it is and with the same mark. */
async function copyOf(manager: ArchiveManager, a: Archived): Promise<string> {
  const disk = await findDisk(manager.disks, a.diskId);
  if (!disk) throw new FinalError(409, "disk_gone", `“${a.disk}” is not connected. Connect it: Frameback checks the copy again before freeing anything.`);
  const missing = new FinalError(409, "copy_missing", `The copy is not in “${a.folder}” on “${a.disk}” any more. Nothing can be freed without it.`);
  const { abs } = await openFolder(disk, a.folder).catch((e: unknown) => Promise.reject(e instanceof FinalError ? missing : e));
  const m = await fsp.readFile(path.join(abs, COPY_MANIFEST), "utf8").then((t) => JSON.parse(t) as { id?: string; state?: string }, () => null);
  if (m?.id !== a.id || m.state !== "checked") throw missing;
  return abs;
}

/** The whole folders that can move in one step, and the loose files: never a folder that holds something that stays. */
function itemsOf(entries: Entry[], contents: ProjectContents, inodes: Map<string, number>, top: string): StageItem[] {
  const going = new Set(entries.map((e) => e.rel));
  const holds = new Set<string>();
  const hold = (rel: string) => { for (let d = path.posix.dirname(rel); d !== "." && !holds.has(d); d = path.posix.dirname(d)) holds.add(d); };
  for (const rel of [...contents.files.map((f) => f.rel), ...contents.links.map((l) => l.rel), ...contents.skipped]) if (!going.has(rel)) hold(rel);
  const depth = top.split("/").length; // the folder of the layout itself stays, empty
  const out = new Map<string, StageItem>();
  for (const e of entries) {
    const segs = e.rel.split("/");
    let item: StageItem = { rel: e.rel, ino: e.ino, size: e.size, mtimeMs: e.mtimeMs };
    for (let n = depth + 1; n < segs.length; n++) {
      const dir = segs.slice(0, n).join("/");
      if (!holds.has(dir) && inodes.has(dir)) {
        item = { rel: dir, ino: inodes.get(dir)! };
        break;
      }
    }
    out.set(item.rel, item);
  }
  return [...out.values()];
}

/** `seen`: files already compared by their bytes, so that looking again under the lock does not read gigabytes. */
async function look(manager: ArchiveManager, projectReal: string, dp0: DiscoveredProject, seen = new Map<string, boolean>()): Promise<Found> {
  const { archived, job } = await readState(projectReal);
  if (!archived) throw new FinalError(409, "not_archived", "archive the project first: nothing can be freed without a checked copy");
  if (job) throw new FinalError(409, "busy", "a copy of this project is under way or stopped: finish it or cancel it first");
  if (dp0.template !== "v1" || dp0.manifestError) throw new FinalError(409, "template_required", "Frameback frees space only in projects with the folder template and a valid proyecto.json");
  const copy = await copyOf(manager, archived);
  const dp = await withFreshManifest(projectReal, dp0);
  const journal = await Journal.open(projectReal, archived.id);
  const contents = await readContents(projectReal, dp);
  const inodes = new Map<string, number>();
  const links = new Map<string, Entry>();
  for (const w of await walk(projectReal, isJunk)) {
    if (w.kind === "dir") inodes.set(w.rel, w.ino);
    if (w.kind === "link") links.set(w.rel, w);
  }

  // the versions that could go, by the rules of BL-146, piece by piece
  const linked = await linkedFiles(projectReal);
  const versions: Removable[] = [];
  const pairs: FinalPair[] = [];
  const unfinished: string[] = [];
  const pieces = new Set((await listShowcaseDirs(projectReal, dp.layout)).map((d) => d.piece).filter((p): p is string => !!p));
  for (const p of [...(dp.manifest?.pieces ?? []).map((x) => x.id), ...Object.keys(dp.manifest?.finals ?? {})]) pieces.add(p);
  for (const p of pieces) {
    const v = await pieceVersions(projectReal, dp, p, linked);
    versions.push(...v.remove);
    pairs.push(...v.pairs);
    if (!v.finals.includes("video")) unfinished.push(p);
  }

  // a link that stays and leads into what would go, or to a folder above it; by identity, not by its text
  const ids = new Map<string, Set<string>>();
  const above = async (abs: string): Promise<Set<string>> => {
    const known = ids.get(abs);
    if (known) return known;
    const own = idOf(await fsp.lstat(abs));
    const all = new Set([own, ...(abs === path.dirname(abs) ? [] : await above(path.dirname(abs)))]);
    ids.set(abs, all);
    return all;
  };
  const into = async (dir: string, staying: (part: ArchivePart) => boolean): Promise<string[]> => {
    const abs = await fsp.realpath(path.join(projectReal, dir)).catch(() => null);
    if (!abs) return [];
    const top = await above(abs);
    const out: string[] = [];
    for (const l of contents.links) if (staying(l.part)) {
      const to = await fsp.realpath(path.join(projectReal, l.rel)).catch(() => null); // broken: it leads to nothing
      if (to && (top.has(idOf(await fsp.lstat(to))) || (await above(to)).has(idOf(await fsp.lstat(abs))))) out.push(l.rel);
    }
    return out;
  };

  const of = (part: ArchivePart): Entry[] => [...contents.files.filter((f) => f.part === part), ...contents.links.filter((l) => l.part === part).map((l) => links.get(l.rel)!)].filter(Boolean);
  const parts: Found["parts"] = [];
  for (const part of ["originals", "versions", "workshop"] as const satisfies readonly Part[]) {
    const entries: Entry[] = part === "versions" ? versions.map((v) => ({ ...v, rel: v.file })) : of(part);
    if (!entries.length) continue;
    const copied = archived.parts.includes(part);
    let problem: string | null = null;
    if (copied) {
      const changed: string[] = [];
      for (const e of entries) if (!links.has(e.rel) && !(await isTheCopied(projectReal, e, journal.entries.get(e.rel), seen))) changed.push(e.rel);
      if (changed.length) problem = `${changed.length} ${changed.length === 1 ? "file is" : "files are"} new or changed since the copy (${changed.slice(0, 3).join(", ")}${changed.length > 3 ? "…" : ""}). Archive the project again first.`;
    } else if (part === "originals") problem = "The originals are not in the copy. Archive the project again with them first."; // irreplaceable: never without a copy
    else if (part === "workshop") {
      const needed = await into(dp.layout.workshop, (p) => p !== "workshop");
      if (linked.unreadable) problem = `A link of the project cannot be read (${linked.unreadable}), so Frameback cannot tell what needs these files.`;
      else if (needed.length) problem = `Files that stay use this folder (${needed.slice(0, 3).join(", ")}).`;
      else if (!pieces.size || unfinished.length) problem = `${unfinished.join(", ") || "This project"} has no approved final yet, so the edit may still be needed.`;
    }
    const top = part === "originals" ? dp.layout.raw : dp.layout.workshop;
    const items = part === "versions" ? entries.map((e) => ({ rel: e.rel, ino: e.ino, size: e.size, mtimeMs: e.mtimeMs })) : itemsOf(entries, contents, inodes, top);
    parts.push({ part, files: entries.length, bytes: entries.reduce((n, e) => n + (links.has(e.rel) ? 0 : e.size), 0), copied, problem, entries, items });
  }
  const hash = createHash("sha256").update(JSON.stringify([archived.id, parts.map((p) => [p.part, p.copied, p.entries.map(sig).sort()]), pairs])).digest("hex");
  return { archived, copy, journal, parts, linksToOriginals: (await into(dp.layout.raw, (p) => p !== "originals")).length, pairs, hash };
}

const sig = (e: Entry) => `${e.rel}\0${e.size}\0${e.mtimeMs}\0${e.ino}`;

/** The file is the one that was copied. Only its `ctime` moved (a Finder tag, an application that opened it): its bytes are read. */
async function isTheCopied(projectReal: string, e: Entry, c: Copied | undefined, seen: Map<string, boolean>): Promise<boolean> {
  if (!c?.checked || c.size !== e.size || c.mtimeMs !== e.mtimeMs || c.ino !== e.ino) return false;
  const abs = path.join(projectReal, e.rel);
  const ctimeMs = e.ctimeMs ?? (await lstatOrNull(abs))?.ctimeMs;
  if (c.ctimeMs === ctimeMs) return true;
  const key = `${sig(e)}\0${ctimeMs}`;
  if (!seen.has(key)) seen.set(key, (await hashFile(abs).catch(() => "")) === c.sha256);
  return seen.get(key)!;
}

export async function releasePlan(manager: ArchiveManager, project: { abs: string; dp: DiscoveredProject }, deps: CleanupDeps): Promise<ReleasePlan> {
  const projectReal = await fsp.realpath(project.abs);
  const [unavailable, blockers] = await Promise.all([deps.trash.unavailable(), blockersOf(project.abs, project.dp, deps)]);
  try {
    const f = await look(manager, projectReal, project.dp);
    return { unavailable, blockers, problem: null, linksToOriginals: f.linksToOriginals, planHash: f.hash, parts: f.parts.map(({ part, files, bytes, copied, problem }) => ({ part, files, bytes, copied, problem })) };
  } catch (e) {
    if (!(e instanceof FinalError)) throw e;
    return { unavailable, blockers, problem: e.message, linksToOriginals: 0, planHash: "", parts: [] };
  }
}

/** Walking a big project may take longer than the time after which another process takes a lock for abandoned: keeps it fresh. */
async function holding<T>(fbDir: string, fn: () => Promise<T>): Promise<T> {
  const t = setInterval(() => void fsp.utimes(path.join(fbDir, ".lock"), new Date(), new Date()).catch(() => undefined), 1000);
  try {
    return await fn();
  } finally {
    clearInterval(t);
  }
}

const releasing = new Set<string>();
export const isReleasing = (projectReal: string) => releasing.has(projectReal);

export interface ReleaseInput {
  parts: Part[];
  planHash: string;
  noOtherCopy: boolean;
  principal: string;
}

export async function release(manager: ArchiveManager, project: { abs: string; dp: DiscoveredProject }, input: ReleaseInput, deps: CleanupDeps): Promise<ReleaseResult> {
  const projectReal = await fsp.realpath(project.abs);
  const { dp } = project;
  if (releasing.has(projectReal)) throw new FinalError(409, "busy", "this project is being freed already");
  await assertFree(project.abs, dp, deps);
  releasing.add(projectReal);
  const awake = keepAwake();
  try {
    const seen = new Map<string, boolean>();
    const pick = async () => {
      const f = await look(manager, projectReal, dp, seen);
      if (f.hash !== input.planHash) throw new FinalError(409, "plan_stale", "the files changed since you looked: nothing was moved. Look at the list again");
      const chosen = f.parts.filter((p) => input.parts.includes(p.part));
      if (!chosen.length || chosen.length !== input.parts.length) throw new FinalError(400, "invalid_request", "choose what to free from the list");
      const held = chosen.find((p) => p.problem);
      if (held) throw new FinalError(409, "held_back", held.problem!);
      if (chosen.some((p) => !p.copied) && !input.noOtherCopy) throw new FinalError(400, "no_other_copy", "part of what you chose is not in the copy: confirm that you know no other copy exists");
      return { ...f, chosen };
    };
    // the copies, read again now: minutes for a big project, so before the lock
    const first = await pick();
    for (const p of first.chosen) if (p.copied) for (const e of p.entries) {
      const c = first.journal.entries.get(e.rel);
      if (!c) continue; // a link: written down in the manifest of the copy
      const dst = path.join(first.copy, c.dst);
      const same = (await lstatOrNull(dst).catch(() => null))?.isFile() && (await hashFile(dst).catch(() => "")) === c.sha256;
      if (!same) {
        await copyOf(manager, first.archived); // names the cause when the disk was pulled out
        throw new FinalError(409, "bad_copy", `nothing was moved: the copy of ${e.rel} is missing or is not equal to the original any more. Archive the project again`);
      }
    }
    // what has no other copy goes only because the finals are good: the bytes say it, not the manifest
    if (first.chosen.some((p) => !p.copied)) for (const p of first.pairs) {
      const [a, b] = await Promise.all([p.final, p.source].map((f) => hashFile(path.join(projectReal, ...f.split("/")))));
      if (a !== b) throw new FinalError(409, "final_differs", `nothing was moved: ${path.posix.basename(p.final)} is not equal to ${path.posix.basename(p.source)}, the version the project says it came from. Approve the final again first`);
    }
    const now = new Date();
    const at = now.toISOString();
    const { staged, released } = await withProjectLock(projectReal, (fb) => holding(fb, async () => {
      await assertFree(project.abs, dp, { ...deps, archiving: (p) => manager.isRunning(p) });
      const f = await pick();
      const expected = new Set(f.chosen.flatMap((p) => p.entries.map(sig)));
      const released = { parts: f.chosen.map((p) => p.part), bytes: f.chosen.reduce((n, p) => n + p.bytes, 0) };
      // the versions, and any other file with a review: that review keeps opening and says why its file is not here
      const named: string[] = [];
      for (const p of f.chosen) for (const { rel } of p.entries)
        if (p.part === "versions" || (await lstatOrNull(path.join(projectReal, path.posix.dirname(rel), "review", path.posix.parse(rel).name)).catch(() => null))) named.push(rel);
      const log = { at, actor: "human", principal: input.principal, action: "archive-release", ...released, notCopied: f.chosen.filter((p) => !p.copied).map((p) => p.part) };
      const staged = await stage(projectReal, trashNameOf(dp, now), f.chosen.flatMap((p) => p.items), { by: "archive", at, named, log, released }, async (dir) => {
        if (await copyOf(manager, f.archived).then(() => false, () => true)) return false;
        // whole folders moved: exactly what was listed must be in them
        const got = (await walk(dir, isJunk)).filter((w) => w.kind !== "dir" && w.rel !== "frameback-restore.json");
        return got.length === expected.size && got.every((w) => expected.has(sig(w)));
      });
      return { staged, released };
    }));
    const { recorded } = await discard(staged, deps.trash);
    return { ...released, trashName: staged.name, recorded };
  } finally {
    awake();
    releasing.delete(projectReal);
  }
}
