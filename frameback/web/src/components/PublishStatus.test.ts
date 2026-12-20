// BL-134: what comes from the provider is text, its links are https only, and nothing is drawn before access is known.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PiecePackage } from "@core/api";
import type { PublicationView } from "@core/publish";
import { ApiError } from "../api/client";
import { publishErrorText } from "../hooks/usePublish";
import { textEdits } from "./PublishTo";
import { PublishPanel, PublishedLine, ScheduledAfterReopen, TargetRow } from "./PublishStatus";

const XSS = `<img src=x onerror=alert(1)>`;
const target = (t: object) => ({ account: "ig", network: "instagram", accountName: "@demo", text: "", options: {}, state: "failed", url: null, error: null, closedByOwner: null, canRetry: false, canClose: false, ...t }) as PublicationView["targets"][number];
const pub = (p: object) => ({ id: "pub-1", piece: "reel", when: "2026-12-20T12:00:00Z", connection: "demo", connectionMissing: false, unverifiable: false, retryOf: null, canCancel: false, video: { from: "x_v01.mp4" }, targets: [], ...p }) as unknown as PublicationView;
const row = (t: object, retried?: PublicationView) => renderToStaticMarkup(createElement(TargetRow, { projectPath: "p", p: pub({}), t: target(t), retried, now: 0, onChanged: async () => {} }));

describe("PublishStatus", () => {
  it("draws nothing until the server says there is access and a connection", () => {
    expect(renderToStaticMarkup(createElement(PublishPanel, { projectPath: "p", pkg: { piece: "reel", elements: [] } as unknown as PiecePackage, onPackage: () => {} }))).toBe("");
    expect(renderToStaticMarkup(createElement(PublishedLine, { project: "p", piece: "reel" }))).toBe("");
  });
  it("escapes the provider's words and drops links that are not https", () => {
    const h = row({ accountName: XSS, error: { code: "rejected", message: XSS } });
    expect(h).not.toContain("<img");
    expect(h).toContain("&lt;img");
    expect(row({ state: "published", url: "javascript:alert(1)" })).not.toContain("href");
    expect(row({ state: "published", url: "https://example.com/1" })).toContain(`href="https://example.com/1" target="_blank" rel="noopener noreferrer"`);
  });
  it("offers only what the server allows", () => {
    expect(row({ canRetry: true })).toContain("Retry on Instagram");
    expect(row({ canRetry: true }, pub({}))).not.toContain("Retry on");
    expect(row({ state: "checking", canClose: true })).toContain("I checked, it was not posted");
    const unconfirmed = row({ state: "checking", canClose: true, error: { code: "unconfirmed", message: XSS } });
    expect(unconfirmed).toContain("&lt;img");
    expect(unconfirmed).toContain("I checked, it was not posted");
    expect(unconfirmed).not.toContain("Retry on");
    expect(row({ canRetry: true, error: { code: "choose_date", message: "the date passed" } })).toContain("Retry on Instagram");
    expect(row({ state: "checking" })).not.toContain("I checked, it was not posted");
  });
  it("says why an action was refused with the server's words, whatever the code", () => {
    const e = (code: string, message: string, body: object = {}) => publishErrorText(Object.assign(new ApiError(message, 409, code), { body }));
    expect(e("provider_error", "the post is not at the provider any more")).toBe("The post is not at the provider any more.");
    expect(e("something_new", "wait")).toBe("Wait.");
    expect(e("still_sending", "x", { retryAfter: 90 })).toContain("Try again in about 2 minutes");
    expect(e("problems", "fix these", { problems: [{ message: "choose 'visibility' for this network" }] })).toBe("Choose “Who can watch it” for this network.");
  });
  it("after reopening: what is scheduled, with its cancel only when it can be cancelled", () => {
    const html = (p: object, complete = true) => renderToStaticMarkup(createElement(ScheduledAfterReopen, { projectPath: "p", scheduled: { publications: [pub({ targets: [target({ state: "scheduled" })], ...p })], complete } }));
    expect(html({ canCancel: true })).toContain("Cancel what is scheduled");
    expect(html({})).toContain("Cancel it at the provider");
    expect(html({}, false)).toContain("could not be read");
    expect(html({ canCancel: true })).toContain("was not cancelled");
    const done = html({ targets: [target({ state: "cancelled" })] });
    expect(done).not.toContain("was not cancelled");
    expect(done).toContain("What was scheduled is cancelled");
  });
  it("offers to save only the fields that changed and have a block in the text file", () => {
    const pkg = { elements: [{ key: "post", blocks: [{ id: "instagram", heading: "Instagram", text: "a" }] }] } as unknown as PiecePackage;
    const c = { accounts: [], texts: { instagram: "b", tiktok: "new" }, titles: {}, options: {}, cover: null, when: null };
    expect(textEdits(pkg, c, ["instagram", "tiktok"])).toEqual([{ id: "instagram", label: "Instagram", text: "b", problem: null }]);
    expect(textEdits(pkg, { ...c, texts: { instagram: "a" } }, ["instagram"])).toEqual([]);
    expect(textEdits(pkg, { ...c, texts: { instagram: "x\n## y" } }, ["instagram"])[0].problem).toContain("Line 2");
  });
});
