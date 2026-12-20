import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LockedComposer } from "./Composer";

it("BL-141: on a final already sent the panel offers the same as the notice, “Take it back”; elsewhere, “Add more feedback”", () => {
  const html = (state: "submitted" | "processing" | "closed", final: boolean) => renderToStaticMarkup(createElement(LockedComposer, { state, final, canReopen: true, onReopen: () => {} }));
  for (const state of ["submitted", "processing"] as const) {
    expect(html(state, true)).toContain(">Take it back<");
    expect(html(state, true)).not.toMatch(/add more feedback/i);
    expect(html(state, false)).toContain(">Add more feedback<");
  }
  expect(html("closed", true)).toContain(">Reopen review<");
});
