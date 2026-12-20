/**
 * What a project keeps about publishing, without secrets: `.frameback/publish.json` (its connection, profile and accounts)
 * and `.frameback/publications/<id>.json` (one record per publication). Writers hold the project lock.
 */
import { constants as FS, promises as fsp } from "node:fs";
import path from "node:path";
import { FRAMEBACK_DIR, Publication, PublishSettings } from "../../core/index.js";
import { fsyncDir, plainDir, writeFileSynced } from "../finals.js";
import { PublishError } from "./approved.js";
import type { RecordSigner } from "./signature.js";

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

const newestFirst = (a: Publication, b: Publication) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);

/**
 * Every record, newest first, and the names of the files that cannot be read. `foreign`: not signed by this Frameback for this
 * project (`signature.ts`). They may be true, so they count as possible duplicates; nothing is ever done with them.
 */
export async function readRecords(projectReal: string, signer: RecordSigner): Promise<{ records: Publication[]; foreign: Publication[]; unreadable: string[] }> {
  const records: Publication[] = [];
  const foreign: Publication[] = [];
  const unreadable: string[] = [];
  const dir = await plainDir(projectReal, `${FRAMEBACK_DIR}/${PUBLICATIONS_DIR}`, false);
  if (!dir) return { records, foreign, unreadable };
  const signed = await signer.verifier(projectReal);
  for (const name of await fsp.readdir(dir)) {
    if (name.startsWith(".") || !name.endsWith(".json")) continue;
    try {
      const file = JSON.parse((await readPlain(path.join(dir, name))) ?? "");
      const rec = Publication.parse(file);
      if (`${rec.id}.json` !== name) throw new Error("name and id differ");
      (signed(file) ? records : foreign).push(rec);
    } catch {
      unreadable.push(name);
    }
  }
  return { records: records.sort(newestFirst), foreign: foreign.sort(newestFirst), unreadable: unreadable.sort() };
}

/** To act on it: one that is not signed is refused. */
export async function readRecord(projectReal: string, signer: RecordSigner, id: string): Promise<Publication> {
  const { records, foreign } = await readRecords(projectReal, signer);
  const rec = records.find((r) => r.id === id);
  if (!rec && foreign.some((r) => r.id === id)) throw new PublishError(409, "foreign_record", "this record was not made by this Frameback, or it was changed or moved: nothing can be done with it from here. Look at the network or at the provider");
  if (!rec) throw new PublishError(404, "not_found", "no such publication in this project");
  return rec;
}

/** Signed and on disk (fsynced, folder included) when it returns. */
export async function writeRecord(projectReal: string, signer: RecordSigner, rec: Publication): Promise<void> {
  const signed = await signer.sign(projectReal, Publication.parse(rec));
  const dir = (await plainDir(projectReal, `${FRAMEBACK_DIR}/${PUBLICATIONS_DIR}`, true))!;
  await writeFileSynced(path.join(dir, `${rec.id}.json`), `${JSON.stringify(signed, null, 2)}\n`);
  await fsyncDir(dir);
}
