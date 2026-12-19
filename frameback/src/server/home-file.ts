/**
 * Private files of the user under `$FRAMEBACK_HOME` (paired devices, publishing connections): written 0600 in a 0700
 * folder, replaced atomically, one writer at a time across processes (a lock file created with O_EXCL).
 */
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

/** Runs `fn` while holding `<file>.lock`. */
export async function withFileLock<T>(file: string, fn: () => Promise<T>): Promise<T> {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const lockFile = `${file}.lock`;
  const deadline = Date.now() + 3000;
  for (;;) {
    try {
      const h = await fs.open(lockFile, "wx", 0o600);
      await h.close();
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      const st = await fs.stat(lockFile).catch(() => null);
      if (st && Date.now() - st.mtimeMs > 10_000) {
        await fs.rm(lockFile, { force: true }); // left by a process that died mid-write
        continue;
      }
      if (Date.now() > deadline) throw new Error(`${lockFile} is held by another Frameback process; try again`);
      await new Promise((r) => setTimeout(r, 15));
    }
  }
  try {
    return await fn();
  } finally {
    await fs.rm(lockFile, { force: true });
  }
}

/** Replaces `file` atomically (tmp + rename), mode 0600. */
export async function writePrivateJson(file: string, data: unknown): Promise<void> {
  const tmp = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  try {
    await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600, flag: "wx" });
    await fs.chmod(tmp, 0o600);
    await fs.rename(tmp, file);
  } catch (e) {
    await fs.rm(tmp, { force: true }).catch(() => undefined);
    throw e;
  }
}
