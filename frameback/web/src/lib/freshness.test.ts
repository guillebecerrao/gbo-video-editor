import { describe, expect, it } from "vitest";
import { entryOf, nextStep } from "./freshness";

describe("which build a page is (BL-161)", () => {
  it("reads the entry script of a built index.html", () => {
    expect(entryOf('<script type="module" crossorigin src="/assets/index-AbC123.js"></script><link rel="stylesheet" href="/assets/index-x.css">')).toBe("/assets/index-AbC123.js");
    expect(entryOf("<script src=/assets/index-Q.js type=module></script>")).toBe("/assets/index-Q.js");
    expect(entryOf("<!doctype html><title>Frameback</title>")).toBeNull(); // dev server or the 'build the UI' page
  });
});

describe("when a page from an older build reloads (BL-161)", () => {
  const base = { mine: "/assets/index-old.js", served: "/assets/index-new.js", writing: false, hidden: false, justShown: false, triedFor: null };

  it("nothing to do when the build is the same or unknown", () => {
    expect(nextStep({ ...base, served: base.mine })).toBe("none");
    expect(nextStep({ ...base, served: null })).toBe("none");
    expect(nextStep({ ...base, mine: null })).toBe("none");
  });

  it("reloads by itself at a safe moment: just shown again (restored tab, back) or out of sight, with nothing being written", () => {
    expect(nextStep({ ...base, justShown: true })).toBe("reload");
    expect(nextStep({ ...base, hidden: true })).toBe("reload");
  });

  it("only offers it while someone is looking or writing: a half-written comment is never lost", () => {
    expect(nextStep(base)).toBe("offer");
    expect(nextStep({ ...base, justShown: true, writing: true })).toBe("offer");
    expect(nextStep({ ...base, hidden: true, writing: true })).toBe("offer");
  });

  it("does not reload twice for the same build (a cache that keeps serving the old page): it offers", () => {
    expect(nextStep({ ...base, justShown: true, triedFor: base.served })).toBe("offer");
    expect(nextStep({ ...base, justShown: true, triedFor: "/assets/index-older.js" })).toBe("reload");
  });
});
