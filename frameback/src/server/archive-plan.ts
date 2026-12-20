/**
 * EP-009 (BL-147): what a project is made of, in the parts the owner chooses from, and the names of the copy.
 *
 * Every file belongs to exactly one part. What records the work (comments, history, `.frameback/`, `contexto/`, the manifest,
 * sidecars and subtitles of the versions) is `record` wherever it is, also inside `edit/`: it weighs little, it is copied by
 * default and it is never freed.
 */
import path from "node:path";
import { classify, type ArchivePart, type DiscoveredProject } from "../core/index.js";
import { walk, type Walked } from "./walk.js";

/** The manifest of the copy, at its top. */
export const COPY_MANIFEST = "frameback-archive.json";

const fold = (s: string) => s.normalize("NFC").toLowerCase();

export function partOf(rel: string, dp: Pick<DiscoveredProject, "layout" | "template" | "manifestFile">): ArchivePart {
  const l = dp.layout;
  const under = (dir: string) => fold(rel).startsWith(`${fold(dir)}/`); // `RAW/` is `raw/` on a Mac's disk
  const segs = rel.split("/");
  const review = segs.indexOf("review");
  if (segs[0] === ".frameback" || under(l.context) || rel === dp.manifestFile) return "record";
  if (review >= 0 && review < segs.length - 2 && !under(l.raw)) return "record"; // <dir>/review/<stem>/…
  if (under(l.raw)) return "originals";
  if (under(l.final)) return "finals";
  if (under(l.deliveries)) return classify(rel, { layout: l, template: dp.template }).asset?.sidecar || /\.(srt|vtt)$/i.test(rel) ? "record" : "versions";
  if (under(l.workshop)) return "workshop";
  if (segs.length === 1 && /\.(md|txt|json|pdf)$/i.test(rel)) return "record";
  return "other";
}

/** Frameback's own transient state and the Finder's: not part of the project, not mentioned. */
export const isJunk = (rel: string) => /(^|\/)(\.DS_Store|\.lock|\.cursors|\._[^/]*)$/.test(rel) || /^\.frameback\/(archive|to-trash)$/.test(rel);
/** Half-written files: left out, and the owner is told. */
const isPartial = (rel: string) => /(^|\/)\.[^/]+\.(part|tmp)$/.test(rel) || /\.part$/.test(rel) || /^\.frameback\/.+\.tmp$/.test(rel);

export interface SourceFile extends Walked {
  part: ArchivePart;
}
export interface ProjectContents {
  files: SourceFile[];
  links: { rel: string; part: ArchivePart }[];
  dirs: string[];
  /** left out: half-written files, sockets, other disks */
  skipped: string[];
}

export async function readContents(projectReal: string, dp: DiscoveredProject): Promise<ProjectContents> {
  const out: ProjectContents = { files: [], links: [], dirs: [], skipped: [] };
  for (const w of await walk(projectReal, isJunk)) {
    if (w.kind === "dir") out.dirs.push(w.rel);
    else if (w.kind === "link") out.links.push({ rel: w.rel, part: partOf(w.rel, dp) });
    else if (w.kind === "other" || isPartial(w.rel)) out.skipped.push(w.rel);
    else out.files.push({ ...w, part: partOf(w.rel, dp) });
  }
  return out;
}

// --------------------------------------------------------------------- names ----

/** What exFAT, FAT and Windows do not take in a name, and a dot or space at the end. */
// eslint-disable-next-line no-control-regex
const ILLEGAL = /[:*?"<>|\\\u0000-\u001f]/g;
export const portable = (seg: string) => seg.replace(ILLEGAL, "_").replace(/[. ]+$/, (m) => "_".repeat(m.length)) || "_";

/**
 * Names of the copy, folder by folder. They are the original ones unless the disk cannot take them (`simple`) or two
 * names would be the same one on a disk that ignores case and accents' form (`Clip.mov` / `clip.mov`): the second gets `~2`.
 */
export class CopyNames {
  private readonly dirs = new Map<string, string>([["", ""]]);
  private readonly used = new Map<string, string>();

  constructor(private readonly simple: boolean) {
    this.used.set(fold(COPY_MANIFEST), "\0"); // our manifest keeps its name
  }

  /** A pair used before (resuming): it stays. */
  know(src: string, dst: string): void {
    const s = src.split("/"), d = dst.split("/");
    if (s.length !== d.length) return;
    for (let i = 1; i <= s.length; i++) {
      const from = s.slice(0, i).join("/"), to = d.slice(0, i).join("/");
      this.dirs.set(from, to);
      this.used.set(fold(to), from);
    }
  }

  of(rel: string): string {
    const known = this.dirs.get(rel);
    if (known !== undefined) return known;
    const parent = this.of(rel.includes("/") ? path.posix.dirname(rel) : "");
    const seg = this.simple ? portable(path.posix.basename(rel)) : path.posix.basename(rel);
    const ext = path.posix.extname(seg);
    for (let n = 1; ; n++) {
      const name = n === 1 ? seg : `${seg.slice(0, seg.length - ext.length)}~${n}${ext}`;
      const to = parent ? `${parent}/${name}` : name;
      const owner = this.used.get(fold(to));
      if (owner !== undefined && owner !== rel) continue;
      this.used.set(fold(to), rel);
      this.dirs.set(rel, to);
      return to;
    }
  }
}
