/** SHA-256 of a file, in blocks (EP-009). */
import { createHash } from "node:crypto";
import { promises as fsp, constants as FS } from "node:fs";

export const CHUNK = 4 * 1024 * 1024;

/** SHA-256 of a regular file (never through a symlink). `step` runs after every block and may throw to stop. */
export async function hashFile(abs: string, step: (bytes: number) => Promise<void> | void = () => undefined): Promise<string> {
  const fh = await fsp.open(abs, FS.O_RDONLY | FS.O_NOFOLLOW | FS.O_NONBLOCK);
  try {
    const hash = createHash("sha256");
    const buf = Buffer.allocUnsafe(CHUNK);
    for (let pos = 0; ; ) {
      const { bytesRead } = await fh.read(buf, 0, buf.length, pos);
      if (!bytesRead) return hash.digest("hex");
      hash.update(buf.subarray(0, bytesRead));
      pos += bytesRead;
      await step(bytesRead);
    }
  } finally {
    await fh.close();
  }
}
