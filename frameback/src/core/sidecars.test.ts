/** BL-119: late or changed sidecars — detection, re-freeze and re-anchoring of script comments (PROTOCOL §8.10). */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { conversationTimeline } from "./__fixtures__/transcript.js";
import type { Anchor, Script, ScriptTarget, Timeline } from "./schema.js";
import { deriveAutoScript, timelineWords } from "./script.js";
import { normalizeWords, reanchorTarget, reloadSidecars, sidecarsStatus } from "./sidecars.js";
import * as S from "./store.js";
import { resolveTimeline } from "./timeline.js";

let tmp: string;
let n = 0;
beforeAll(async () => { tmp = await fs.mkdtemp(path.join(os.tmpdir(), "fb-sidecars-")); });
afterAll(async () => { await fs.rm(tmp, { recursive: true, force: true }); });

async function videoDir(): Promise<{ video: string; dir: string; tl: string; sc: string }> {
  const dir = path.join(tmp, `v${++n}`);
  await fs.mkdir(dir);
  const video = path.join(dir, "talk_v1.mp4");
  await fs.writeFile(video, Buffer.alloc(4000, 9));
  return { video, dir, tl: path.join(dir, "talk_v1.timeline.json"), sc: path.join(dir, "talk_v1.script.json") };
}

const script = (over: Partial<Script> = {}): Script => ({
  schemaVersion: 1, kind: "frameback.script", scriptId: "talk", version: 1, source: "prewritten", title: "Talk", video: { file: "talk_v1.mp4" },
  sections: [
    { id: "s-open", title: "Opening", purpose: "Set the question", ranges: [{ start: 0, end: 60 }], text: "We ask why reviews take three rounds.", omitted: false },
    { id: "s-body", title: "Body", purpose: null, ranges: [{ start: 60, end: 120 }], text: "Then we walk through what changed.", omitted: false },
  ],
  guidelines: [], decisions: [{ id: "d-1", section: null, text: "Keep both faces on screen", status: "active" }], animations: [], directions: [],
  ...over,
} as Script);

/** The span and quote of words [i, j] of a timeline, as the UI would anchor a transcript selection. */
function transcriptAnchor(tl: Timeline, i: number, j: number, id: string): Anchor {
  const w = timelineWords(tl);
  const quote = w.slice(i, j + 1).map((x) => x.label).join(" ");
  return { time: { start: w[i].start, end: w[j].end! }, target: { kind: "transcript", id, quote, scriptVersion: null } };
}

describe("reanchorTarget", () => {
  const tl = conversationTimeline({ seconds: 120 });
  const auto = deriveAutoScript(tl)!;

  it("normalizes quotes: case, punctuation and accents do not matter", () => {
    expect(normalizeWords("Así, ¿QUÉ   pasó?")).toBe("asi que paso");
  });

  it("transcript: kept when the words are still there; re-pointed to the producer section that now holds them", () => {
    const a = transcriptAnchor(tl, 3, 6, auto.sections[0].id);
    expect(reanchorTarget(a, { timeline: tl, script: null })).toMatchObject({ outcome: "kept", anchor: { target: { id: auto.sections[0].id, scriptVersion: null } } });
    const moved = reanchorTarget(a, { timeline: tl, script: script() })!;
    expect(moved.outcome).toBe("moved");
    expect(moved.anchor.target).toMatchObject({ kind: "transcript", id: "s-open", scriptVersion: 1 });
    expect(moved.anchor.time).toEqual(a.time);
  });

  it("transcript: detached (missing) when the words at that time changed; revived when they come back", () => {
    const a = transcriptAnchor(tl, 30, 33, "auto-1");
    const other = conversationTimeline({ seconds: 120, turnWords: 7 });
    const r = reanchorTarget(a, { timeline: other, script: null })!;
    expect(r.outcome).toBe("detached");
    expect(r.anchor.target?.missing).toBe(true);
    expect(r.anchor.time).toEqual(a.time);
    const back = reanchorTarget(r.anchor, { timeline: tl, script: null })!;
    expect(back.outcome).toBe("moved");
    expect(back.anchor.target?.missing).toBeUndefined();
  });

  it("text: offsets follow the quote; a quote that is gone detaches", () => {
    const t: ScriptTarget = { kind: "text", id: "s-open", field: "text", quote: "three rounds", offsets: { start: 24, end: 36 }, scriptVersion: 1 };
    expect(reanchorTarget({ target: t }, { timeline: tl, script: script() })!.outcome).toBe("kept");
    const edited = script({ sections: [{ ...script().sections[0], text: "Today: why do reviews take three rounds?" }, script().sections[1]] });
    const r = reanchorTarget({ target: t }, { timeline: tl, script: edited })!;
    expect(r.outcome).toBe("moved");
    expect(r.anchor.target?.offsets).toEqual({ start: 27, end: 39 });
    const gone = script({ sections: [{ ...script().sections[0], text: "A different opening." }, script().sections[1]] });
    expect(reanchorTarget({ target: t }, { timeline: tl, script: gone })).toMatchObject({ outcome: "detached", anchor: { target: { missing: true } } });
  });

  it("objects: kept while they exist, detached when removed; anchors without a script target are left alone", () => {
    const d: Anchor = { target: { kind: "decision", id: "d-1", scriptVersion: 1 } };
    expect(reanchorTarget(d, { timeline: tl, script: script() })!.outcome).toBe("kept");
    expect(reanchorTarget(d, { timeline: tl, script: script({ decisions: [] }) })!.outcome).toBe("detached");
    expect(reanchorTarget({ time: { start: 3 } }, { timeline: tl, script: null })).toBeNull();
  });
});

describe("sidecarsStatus + reloadSidecars", () => {
  it("a timeline written after the review was created is `new`; loading it freezes it and records its hash", async () => {
    const v = await videoDir();
    const { dir } = await S.openReview(v.video, {});
    expect((await sidecarsStatus(dir)).available).toBe(false);
    expect((await reloadSidecars(dir)).reloaded).toEqual({ timeline: false, script: false });

    await fs.writeFile(v.tl, JSON.stringify(conversationTimeline({ seconds: 90 })));
    const st = await sidecarsStatus(dir);
    expect(st).toMatchObject({ available: true, timeline: { state: "new", file: "talk_v1.timeline.json" }, script: { state: "none" } });
    expect(JSON.stringify(st)).not.toContain(tmp); // file names only, never paths

    const r = await reloadSidecars(dir);
    expect(r.reloaded).toEqual({ timeline: true, script: false });
    expect(r.review.timeline).toMatchObject({ origin: "sidecar", sourceFile: "../../talk_v1.timeline.json", sourceHash: expect.stringMatching(/^[0-9a-f]{40}$/) });
    expect(timelineWords(await S.readTimeline(dir)).length).toBeGreaterThan(100);
    expect((await sidecarsStatus(dir)).timeline.state).toBe("same");
    const ev = (await S.readEvents(dir)).at(-1)!;
    expect(ev).toMatchObject({ type: "review.sidecars_reloaded", actor: "human", data: { script: null, kept: 0, moved: [], detached: [] } });
  });

  it("touching a sidecar is not a change (hash); rewriting it is", async () => {
    const v = await videoDir();
    await fs.writeFile(v.tl, JSON.stringify(conversationTimeline({ seconds: 60 })));
    const { dir } = await S.openReview(v.video, { timeline: await resolveTimeline(v.video) });
    const later = new Date(Date.now() + 5000);
    await fs.utimes(v.tl, later, later);
    expect((await sidecarsStatus(dir)).timeline.state).toBe("same");
    await fs.writeFile(v.tl, JSON.stringify(conversationTimeline({ seconds: 61 })));
    expect((await sidecarsStatus(dir)).timeline.state).toBe("changed");
  });

  it("a review frozen by an older freezer (no `level`) that dropped `multicam`: the same sidecar counts as changed", async () => {
    const v = await videoDir();
    const sidecar = { ...conversationTimeline({ seconds: 60 }), multicam: { speakers: [{ id: "host", label: "Host", video: [{ file: "raw/host.mp4", at: 0 }] }] } };
    await fs.writeFile(v.tl, JSON.stringify(sidecar));
    const { dir } = await S.openReview(v.video, { timeline: await resolveTimeline(v.video) });
    expect((await S.readReview(dir)).timeline).toMatchObject({ level: S.TIMELINE_LEVEL });
    expect((await sidecarsStatus(dir)).timeline.state).toBe("same"); // frozen now: multicam kept

    // what 0.2.0 left behind: no level, and a frozen copy without multicam (same sidecar bytes, same hash)
    const review = JSON.parse(await fs.readFile(path.join(dir, S.REVIEW_FILE), "utf8"));
    delete review.timeline.level;
    await fs.writeFile(path.join(dir, S.REVIEW_FILE), JSON.stringify(review));
    const frozen = JSON.parse(await fs.readFile(path.join(dir, S.TIMELINE_FILE), "utf8"));
    delete frozen.multicam;
    await fs.writeFile(path.join(dir, S.TIMELINE_FILE), JSON.stringify(frozen));
    expect(await sidecarsStatus(dir)).toMatchObject({ available: true, timeline: { state: "changed" } });

    const r = await reloadSidecars(dir);
    expect(r.reloaded.timeline).toBe(true);
    expect((await S.readTimeline(dir) as Timeline).multicam?.speakers[0].id).toBe("host");
    expect((await sidecarsStatus(dir)).timeline.state).toBe("same");

    // an old review whose sidecar has no newer keys is left alone
    const w = await videoDir();
    await fs.writeFile(w.tl, JSON.stringify(conversationTimeline({ seconds: 60 })));
    const old = (await S.openReview(w.video, { timeline: await resolveTimeline(w.video) })).dir;
    const r2 = JSON.parse(await fs.readFile(path.join(old, S.REVIEW_FILE), "utf8"));
    delete r2.timeline.level;
    await fs.writeFile(path.join(old, S.REVIEW_FILE), JSON.stringify(r2));
    expect((await sidecarsStatus(old)).timeline.state).toBe("same");
  });

  it("an invalid late sidecar is reported and nothing changes", async () => {
    const v = await videoDir();
    const { dir } = await S.openReview(v.video, {});
    await fs.writeFile(v.tl, "{ not json");
    const before = await fs.readFile(path.join(dir, "review.json"), "utf8");
    const r = await reloadSidecars(dir);
    expect(r.reloaded).toEqual({ timeline: false, script: false });
    expect(r.warnings.join("\n")).toMatch(/talk_v1\.timeline\.json could not be loaded/);
    expect(await fs.readFile(path.join(dir, "review.json"), "utf8")).toBe(before);
  });

  it("loading a late script keeps comments on the transcript (re-pointed) and reports the ones that no longer fit", async () => {
    const v = await videoDir();
    const tl = conversationTimeline({ seconds: 120 });
    await fs.writeFile(v.tl, JSON.stringify(tl));
    const { dir } = await S.openReview(v.video, { timeline: await resolveTimeline(v.video) });
    const auto = deriveAutoScript(tl)!;
    const onWords = await S.createComment(dir, { anchor: transcriptAnchor(tl, 30, 33, auto.sections[0].id), body: "say this slower", category: "other" });
    const onSection = await S.createComment(dir, { anchor: { time: { start: 0 }, target: { kind: "section", id: auto.sections[0].id, scriptVersion: null } }, body: "tighter", category: "other" });
    const plain = await S.createComment(dir, { anchor: { time: { start: 5 } }, body: "colour", category: "other" });

    await fs.writeFile(v.sc, JSON.stringify(script()));
    expect((await sidecarsStatus(dir)).script.state).toBe("new");
    const r = await reloadSidecars(dir);
    expect(r.reloaded).toEqual({ timeline: false, script: true });
    expect(r.comments.moved).toEqual([onWords.id]);
    expect(r.comments.detached).toEqual([onSection.id]);
    const after = await S.readComment(dir, onWords.id);
    expect(after.anchor.target).toMatchObject({ kind: "transcript", id: "s-open", scriptVersion: 1, quote: onWords.anchor.target!.quote });
    expect(after.anchor.time).toEqual(onWords.anchor.time);
    expect((await S.readComment(dir, onSection.id)).anchor.target?.missing).toBe(true);
    expect(await S.readComment(dir, plain.id)).toEqual(plain); // not anchored to the script: untouched
    expect((await S.readEvents(dir)).at(-1)!.data).toMatchObject({ moved: [onWords.id], detached: [onSection.id], script: { scriptId: "talk", version: 1 } });
  });

  it("a timeline reload re-resolves a script frozen from the sidecar (its ranges may come from beats)", async () => {
    const v = await videoDir();
    const tl = conversationTimeline({ seconds: 60 });
    tl.tracks[0].items[0].meta = { beat: "OPEN" };
    await fs.writeFile(v.tl, JSON.stringify(tl));
    const s = script({ sections: [{ id: "s-open", title: "Opening", purpose: null, beats: ["OPEN"], text: null, omitted: false } as Script["sections"][number]] });
    await fs.writeFile(v.sc, JSON.stringify(s));
    const { prepareReview } = await import("../server/prepare.js");
    const { dir, warnings } = await prepareReview(v.video);
    expect(warnings.join("\n")).not.toMatch(/ignored/);
    expect((await S.readScript(dir))?.sections[0].ranges).toEqual([{ start: 0, end: 60 }]);
    const longer = conversationTimeline({ seconds: 80 });
    longer.tracks[0].items[0].meta = { beat: "OPEN" };
    await fs.writeFile(v.tl, JSON.stringify(longer));
    const r = await reloadSidecars(dir);
    expect(r.reloaded).toEqual({ timeline: true, script: true });
    expect((await S.readScript(dir))?.sections[0].ranges).toEqual([{ start: 0, end: 80 }]);
  });

  it("an explicit timeline chosen elsewhere is never replaced by the sidecar", async () => {
    const v = await videoDir();
    const other = path.join(v.dir, "chosen.timeline.json");
    await fs.writeFile(other, JSON.stringify(conversationTimeline({ seconds: 30 })));
    const { dir } = await S.openReview(v.video, { timeline: await resolveTimeline(v.video, { timelinePath: other }) });
    await fs.writeFile(v.tl, JSON.stringify(conversationTimeline({ seconds: 40 })));
    expect((await sidecarsStatus(dir)).timeline.state).toBe("none");
  });
});
