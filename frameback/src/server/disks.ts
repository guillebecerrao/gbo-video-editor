/**
 * EP-009 (BL-147): the disks of this Mac as a destination, and browsing them. The client only ever sees and sends a disk id
 * and a folder relative to it, never an absolute path; hidden folders are not shown nor accepted and no symlink is
 * followed. Capability `space.manage` (a reviewer never reaches this).
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promises as fsp, constants as FS } from "node:fs";
import os from "node:os";
import path from "node:path";
import { childEnv, type ArchiveDisk, type ArchiveFolders } from "../core/index.js";
import { FinalError, lstatOrNull } from "./finals.js";
import { checkFolderName } from "./folders.js";
import { isPermissionError } from "./trash.js";

export interface DiskRoot {
  /** stays the same when the disk is connected again (the volume's UUID) */
  id: string;
  name: string;
  kind: "internal" | "external";
  readOnly: boolean;
  /** absolute, never sent to a client */
  path: string;
}
export interface Disks {
  /** null: this computer can do it; else why not */
  unavailable(): string | null;
  list(): Promise<DiskRoot[]>;
}

export const DISK_PERMISSION_HELP =
  "macOS does not let Frameback use this disk. On the Mac, open System Settings › Privacy & Security › Files and Folders (or Full Disk Access), allow it for the program that runs Frameback (your terminal, or “node” when it runs in the background), restart Frameback and try again.";

const VOLUMES = "/Volumes";
const MAX_FOLDERS = 500;

const diskutil = (mount: string): Promise<string> =>
  new Promise((resolve) => execFile("/usr/sbin/diskutil", ["info", "-plist", mount], { env: childEnv(), timeout: 15_000 }, (e, out) => resolve(e ? "" : out)));

export const systemDisks: Disks = {
  unavailable: () => (process.platform === "darwin" ? null : "Archiving on another disk is only available on a Mac."),
  async list() {
    const out: DiskRoot[] = [{ id: "home", name: "This Mac", kind: "internal", readOnly: false, path: os.homedir() }];
    const dev = (await fsp.lstat(VOLUMES)).dev;
    for (const name of (await fsp.readdir(VOLUMES)).sort()) {
      const mount = path.join(VOLUMES, name);
      const st = await lstatOrNull(mount).catch(() => null);
      if (name.startsWith(".") || !st?.isDirectory() || st.dev === dev) continue; // the startup disk is a symlink here
      const info = await diskutil(mount);
      const flag = (k: string) => new RegExp(`<key>${k}</key>\\s*<(true|false)/>`).exec(info)?.[1];
      const uuid = /<key>VolumeUUID<\/key>\s*<string>([0-9A-Fa-f-]{8,40})<\/string>/.exec(info)?.[1];
      out.push({
        id: uuid ?? `name-${createHash("sha256").update(name).digest("hex").slice(0, 24)}`,
        name,
        kind: flag("Internal") === "true" ? "internal" : "external",
        readOnly: flag("WritableVolume") === "false",
        path: mount,
      });
    }
    return out;
  },
};

export async function freeBytes(dir: string): Promise<{ free: number; block: number }> {
  const s = await fsp.statfs(dir);
  return { free: Number(s.bavail) * Number(s.bsize), block: Number(s.bsize) };
}

export async function diskView(d: DiskRoot): Promise<ArchiveDisk> {
  const free = await freeBytes(d.path).then((s) => s.free, () => null);
  let problem = d.readOnly ? "This disk is read-only" : null;
  if (!problem) problem = await fsp.readdir(d.path).then(() => null, (e: unknown) => (isPermissionError(e) ? DISK_PERMISSION_HELP : "This disk cannot be read"));
  return { id: d.id, name: d.name, kind: d.kind, free, problem };
}

export async function findDisk(disks: Disks, id: string): Promise<DiskRoot | null> {
  return (await disks.list()).find((d) => d.id === id) ?? null;
}

/** `folder` of a connected disk as an absolute path: plain folders on that disk, no symlink, nothing hidden. */
export async function openFolder(d: DiskRoot, folder: string): Promise<{ abs: string; segments: string[] }> {
  const bad = (m: string) => new FinalError(400, "invalid_path", m);
  if (folder.length > 2048 || folder.includes("\0") || folder.startsWith("/")) throw bad("invalid folder");
  const segments = folder === "" ? [] : folder.split("/");
  if (segments.some((s) => s === "" || s.startsWith("."))) throw bad("hidden folders are not allowed");
  let abs = await fsp.realpath(d.path);
  const { dev } = await fsp.lstat(abs);
  for (const s of segments) {
    abs = path.join(abs, s);
    const st = await lstatOrNull(abs);
    if (!st) throw new FinalError(404, "not_found", `the folder “${s}” is not there any more`);
    if (!st.isDirectory()) throw bad(`“${s}” is not a folder`);
    if (st.dev !== dev) throw bad(`“${s}” is another disk: choose that disk instead`);
  }
  return { abs, segments };
}

/** Why the copy cannot go into this folder. Compared by identity (device + inode), not by the text of the path. */
export async function destinationProblem(abs: string, projectsRoot: string, d: DiskRoot): Promise<string | null> {
  if (d.readOnly) return "This disk is read-only";
  const root = await fsp.stat(projectsRoot);
  for (let dir = abs; ; dir = path.dirname(dir)) {
    const st = await fsp.stat(dir);
    if (st.dev === root.dev && st.ino === root.ino) return "This folder is inside your projects: choose a place outside them";
    if (dir === path.dirname(dir)) break;
  }
  return fsp.access(abs, FS.W_OK).then(() => null, () => "Frameback cannot write in this folder");
}

export async function listFolders(d: DiskRoot, folder: string, projectsRoot: string, projectReal: string): Promise<ArchiveFolders> {
  const disk = await diskView(d);
  if (disk.problem) return { disk, folder: "", folders: [], truncated: false, problem: disk.problem, notice: null };
  const { abs, segments } = await openFolder(d, folder);
  const names = (await fsp.readdir(abs, { withFileTypes: true }).catch((e: unknown) => {
    throw isPermissionError(e) ? new FinalError(403, "no_permission", DISK_PERMISSION_HELP) : e;
  })).filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name).sort((a, b) => a.localeCompare(b));
  const same = (await fsp.stat(abs)).dev === (await fsp.stat(projectReal)).dev;
  return {
    disk, folder: segments.join("/"), folders: names.slice(0, MAX_FOLDERS), truncated: names.length > MAX_FOLDERS,
    problem: await destinationProblem(abs, projectsRoot, d),
    notice: same ? "This is the same disk the project is on: the copy would not protect it if the disk fails, nor leave more free space." : null,
  };
}

export async function createFolder(d: DiskRoot, folder: string, rawName: string, projectsRoot: string): Promise<string> {
  const name = checkFolderName(rawName);
  if (!name.ok) throw new FinalError(400, "bad_name", name.reason);
  const { abs, segments } = await openFolder(d, folder);
  const problem = await destinationProblem(abs, projectsRoot, d);
  if (problem) throw new FinalError(409, "bad_destination", problem);
  await fsp.mkdir(path.join(abs, name.name)).catch((e: NodeJS.ErrnoException) => {
    throw e.code === "EEXIST" ? new FinalError(409, "conflict", `“${name.name}” already exists here`) : e;
  });
  return [...segments, name.name].join("/");
}
