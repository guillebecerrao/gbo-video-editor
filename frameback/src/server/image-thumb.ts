/**
 * BL-136: a small JPEG of a cover or thumbnail, so a list of 25 pieces does not send 25 originals of several MB to a
 * phone. `GET /media/project/thumb?path=&file=`: only images of the showcase (deliveries, previous rounds, finals).
 *
 * The bytes go to ffmpeg through stdin, read from a handle checked like every other project file (no symlink, still
 * inside the project, magic bytes, <= 40 MB): ffmpeg never opens a path. Cached with the other thumbnails
 * (`<FRAMEBACK_HOME>/cache/thumbs`) by file identity. 404 without ffmpeg: the list shows a placeholder, never the original.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { constants as fsc, promises as fsp } from "node:fs";
import path from "node:path";
import type { Express } from "express";
import { MAX_ASSET_IMAGE_BYTES, checkRelPath, classify, findBinary, imageTypeOfExt, safeResolve, sniffImage } from "../core/index.js";
import { can } from "./capabilities.js";
import { openedInside } from "./files.js";
import { limiter } from "./multicam.js";
import { principalOf, resolveProject, sendError, type ProjectIndex } from "./projects.js";

/** The picture fits in this square (the list shows it at most 72 CSS px tall; enough for a 3x phone). */
const THUMB_MAX = 240;

function shrink(ffmpeg: string, image: Buffer): Promise<Buffer | null> {
  const args = ["-v", "error", "-nostdin", "-threads", "1", "-i", "pipe:0", "-frames:v", "1", "-vf", `scale='min(${THUMB_MAX},iw)':'min(${THUMB_MAX},ih)':force_original_aspect_ratio=decrease`, "-q:v", "5", "-f", "image2pipe", "-c:v", "mjpeg", "pipe:1"];
  return new Promise((resolve) => {
    const child = execFile(ffmpeg, args, { encoding: "buffer", maxBuffer: 2 << 20, timeout: 20_000 }, (err, out) => resolve(!err && out[0] === 0xff && out[1] === 0xd8 ? out : null));
    child.stdin?.on("error", () => {}); // ffmpeg may stop reading early
    child.stdin?.end(image);
  });
}

export function mountImageThumbRoute(app: Express, opts: { index: ProjectIndex | null; cacheDir: string }): void {
  const run = limiter(2);
  const making = new Map<string, Promise<Buffer | null>>();

  app.get("/media/project/thumb", (req, res, next) => {
    void (async () => {
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (!can(principalOf(req, res), "files.read")) return sendError(res, 403, "forbidden", "not available for this access");
      const found = await resolveProject(opts.index, res, req.query.path);
      if (!found) return;
      const lex = checkRelPath(typeof req.query.file === "string" ? req.query.file : "");
      if (!lex.ok) return sendError(res, 400, "invalid_path", lex.reason);
      const cls = classify(lex.rel, { layout: found.dp.layout, template: found.dp.template });
      const type = imageTypeOfExt(path.extname(lex.rel).slice(1));
      if (!type || !cls.asset || !["current", "previous", "final"].includes(cls.class)) return sendError(res, 404, "not_found", "not a cover of this project");
      const r = await safeResolve(found.abs, lex.rel);
      if (!r.ok) return sendError(res, r.status === 403 ? 403 : 404, r.status === 403 ? "outside_root" : "not_found", r.status === 403 ? r.reason : "not found");

      const fh = await fsp.open(r.abs, fsc.O_RDONLY | (fsc.O_NOFOLLOW ?? 0) | (fsc.O_NONBLOCK ?? 0)).catch(() => null);
      if (!fh) return sendError(res, 404, "not_found", "not found");
      let jpg: Buffer | null;
      try {
        const st = await fh.stat();
        if (!st.isFile() || st.size > MAX_ASSET_IMAGE_BYTES || !(await openedInside(fh.fd, st, found.abs, r.abs))) return sendError(res, 404, "not_found", "not found");
        const id = createHash("sha256").update(`${r.abs}\u0000${st.size}\u0000${Math.floor(st.mtimeMs)}`).digest("hex").slice(0, 32);
        const out = path.join(opts.cacheDir, id, `image-${THUMB_MAX}.jpg`);
        jpg = await fsp.readFile(out).catch(() => null);
        if (!jpg) {
          let job = making.get(out);
          if (!job) {
            job = run(async () => {
              const ffmpeg = await findBinary("ffmpeg");
              const image = ffmpeg ? await fh.readFile() : null;
              const made = image && sniffImage(image) === type ? await shrink(ffmpeg!, image) : null;
              if (made) {
                await fsp.mkdir(path.dirname(out), { recursive: true });
                const tmp = `${out}.${process.pid}.${Date.now()}.tmp`;
                await fsp.writeFile(tmp, made);
                await fsp.rename(tmp, out);
              }
              return made;
            });
            making.set(out, job);
            const done = () => void making.delete(out);
            job.then(done, done);
          }
          jpg = await job;
        }
      } finally {
        await fh.close().catch(() => {});
      }
      if (!jpg) return sendError(res, 404, "not_found", "no thumbnail (ffmpeg missing, or not a readable image)");
      res.setHeader("Content-Type", "image/jpeg");
      res.setHeader("Cache-Control", "private, max-age=86400"); // the list adds the file's time to the address
      res.end(jpg);
    })().catch(next);
  });
}
