/**
 * What a project keeps about publishing, without secrets: `.frameback/publish.json` (its connection, profile and accounts)
 * and `.frameback/publications/<id>.json` (one record per publication). Writers hold the project lock.
 */
import { constants as FS, promises as fsp } from "node:fs";
import path from "node:path";
import { FRAMEBACK_DIR, Publication, PublishSettings } from "../../core/index.js";
import { fsyncDir, plainDir, writeFileSynced } from "../finals.js";
import { PublishError } from "./approved.js";

export const SETTINGS_FILE = "publish.json";
export const PUBLICATIONS_DIR = "publications";
/** 20 networks with the longest text and title */
const MAX_RECORD_BYTES = 4 * 1024 * 1024;

async function readPlain(file: string): Promise<string | null> {
  let fh;
  try {
    fh = await fsp.open(file, FS.O_RDONLY | FS.O_NOFOLLOW | FS.O_NONBLOCK);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  try {
    const st = await fh.stat();
    if (!st.isFile() || st.size > MAX_RECORD_BYTES) throw new Error("not a plain file");
    return await fh.readFile("utf8");
  } finally {
    await fh.close();
  }
}

/** null: nothing chosen yet, or a file that cannot be read (the owner chooses again: nothing is guessed). */
export async function readSettings(projectReal: string): Promise<PublishSettings | null> {
  const dir = await plainDir(projectReal, FRAMEBACK_DIR, false);
  if (!dir) return null;
  try {
    const parsed = PublishSettings.safeParse(JSON.parse((await readPlain(path.join(dir, SETTINGS_FILE))) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function writeSettings(projectReal: string, settings: PublishSettings): Promise<void> {
  const dir = (await plainDir(projectReal, FRAMEBACK_DIR, true))!;
  await writeFileSynced(path.join(dir, SETTINGS_FILE), `${JSON.stringify(settings, null, 2)}\n`);
}

/** Every record, newest first, and the names of the files that cannot be read. */
export async function readRecords(projectReal: string): Promise<{ records: Publication[]; unreadable: string[] }> {
  const records: Publication[] = [];
  const unreadable: string[] = [];
  const dir = await plainDir(projectReal, `${FRAMEBACK_DIR}/${PUBLICATIONS_DIR}`, false);
  if (!dir) return { records, unreadable };
  for (const name of await fsp.readdir(dir)) {
    if (name.startsWith(".") || !name.endsWith(".json")) continue;
    try {
      const rec = Publication.parse(JSON.parse((await readPlain(path.join(dir, name))) ?? ""));
      if (`${rec.id}.json` !== name) throw new Error("name and id differ");
      records.push(rec);
    } catch {
      unreadable.push(name);
    }
  }
  records.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  return { records, unreadable: unreadable.sort() };
}

export async function readRecord(projectReal: string, id: string): Promise<Publication> {
  const rec = (await readRecords(projectReal)).records.find((r) => r.id === id);
  if (!rec) throw new PublishError(404, "not_found", "no such publication in this project");
  return rec;
}

/** On disk (fsynced, folder included) when it returns. */
export async function writeRecord(projectReal: string, rec: Publication): Promise<void> {
  const dir = (await plainDir(projectReal, `${FRAMEBACK_DIR}/${PUBLICATIONS_DIR}`, true))!;
  await writeFileSynced(path.join(dir, `${rec.id}.json`), `${JSON.stringify(Publication.parse(rec), null, 2)}\n`);
  await fsyncDir(dir);
}
