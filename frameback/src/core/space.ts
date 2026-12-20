/**
 * EP-009: freeing space. Contract shared by the server and the UI (PROTOCOL §9.13).
 *
 * `.frameback/freed.json` is the list of delivered files Frameback moved to the Trash at the owner's request. A name
 * counts only while its file is missing: a file put back from the Trash is simply there again.
 */
import { promises as fsp } from "node:fs";
import path from "node:path";
import { FRAMEBACK_DIR, type ArtifactKey } from "./project.js";

export const FREED_FILE = "freed.json";
const MAX_FREED_BYTES = 4 * 1024 * 1024;

export interface FreedFile {
  /** where it was, relative to the project */
  path: string;
  at: string;
  /** `cleanup`: versions of a finished piece; `archive`: the project was archived on another disk */
  by: "cleanup" | "archive";
}

/** What the UI shows on a review whose file was freed. */
export type FreedInfo = Pick<FreedFile, "at" | "by">;

/** By file name (names are unique by convention). Missing or unreadable = none. Never follows a symlink. */
/** Where files wait on their way to the Trash, inside `.frameback/`: `<name>/`, and the note `<name>.json` (PROTOCOL §9.15). */
export const TO_TRASH_DIR = "to-trash";

export async function readFreed(projectDir: string): Promise<Map<string, FreedFile>> {
  const out = new Map<string, FreedFile>();
  if (!(await fsp.lstat(path.join(projectDir, FRAMEBACK_DIR)).catch(() => null))?.isDirectory()) return out;
  try {
    const file = path.join(projectDir, FRAMEBACK_DIR, FREED_FILE);
    const st = await fsp.lstat(file);
    const raw = (st.isFile() && st.size <= MAX_FREED_BYTES ? JSON.parse(await fsp.readFile(file, "utf8")) : {}) as { files?: Record<string, FreedFile> };
    for (const [name, f] of Object.entries(raw.files ?? {}))
      if (typeof f?.path === "string" && typeof f.at === "string" && (f.by === "cleanup" || f.by === "archive")) out.set(name, { path: f.path, at: f.at, by: f.by });
  } catch {
    /* none */
  }
  // in the Trash, but not in freed.json yet (a crash, or it cannot be written): the note says it
  const waiting = path.join(projectDir, FRAMEBACK_DIR, TO_TRASH_DIR);
  for (const name of await fsp.readdir(waiting).catch(() => [] as string[])) {
    if (!name.endsWith(".json") || (await fsp.lstat(path.join(waiting, name.slice(0, -5))).catch(() => null))) continue;
    try {
      const n = JSON.parse(await fsp.readFile(path.join(waiting, name), "utf8")) as { at: string; by: FreedFile["by"]; named: string[] };
      if (typeof n.at === "string" && (n.by === "cleanup" || n.by === "archive")) for (const f of n.named) out.set(path.posix.basename(f), { path: f, at: n.at, by: n.by });
    } catch {
      /* not one of ours */
    }
  }
  return out;
}

/** Why something cannot be freed or archived now. `message` says the cause and the way out. */
export interface SpaceBlocker {
  code: "review_sent" | "agent_listening" | "agent_request" | "final_reopened" | "publishing" | "uploading" | "archiving";
  message: string;
}

// ---------------------------------------------------- versions of a piece (BL-146) --

export interface CleanupFile {
  /** relative to the project */
  file: string;
  artifact: ArtifactKey;
  version: number;
  size: number;
}

/** GET /api/project/cleanup?path=&piece= */
export interface CleanupPlan {
  piece: string;
  /** null: it can be done; else why this computer cannot (no Trash) */
  unavailable: string | null;
  blockers: SpaceBlocker[];
  /** artifacts with an approved final; empty = nothing to offer */
  finals: ArtifactKey[];
  remove: CleanupFile[];
  bytes: number;
  /** versions that stay, and why */
  keep: { file: string; why: string }[];
  /** artifacts with versions but no approved final: every version stays */
  noFinal: ArtifactKey[];
  /** sent back with the confirmation: what the owner saw is what is removed */
  planHash: string;
}

/** POST /api/project/cleanup {path, piece, planHash, confirm: true} */
export interface CleanupResult {
  piece: string;
  removed: string[];
  bytes: number;
  /** name of the folder in the Trash */
  trashName: string;
  /** false: the files are in the Trash, but it could not be written down yet (Frameback tries again) */
  recorded: boolean;
}
