import { describe, expect, it } from "vitest";
import type { AgentRequestView } from "@core/api";
import { sessionPrompt, summarize, textBytes } from "./agentRequests";

const r = (state: AgentRequestView["state"]): AgentRequestView => ({ id: "x", file: "contexto/pedidos/x.md", kind: "other", created: null, refs: [], pieces: [], text: "", textTruncated: false, state, stateAt: null, note: null, agent: null });

describe("agent requests helpers", () => {
  it("counts bytes as the server does (trimmed, LF)", () => {
    expect(textBytes(" ñ\r\n ")).toBe(2);
    expect(textBytes("ab")).toBe(2);
  });
  it("the session prompt names the project and the folder, nothing absolute", () => {
    const t = sessionPrompt("clientes/2026-11-01_demo_taller", "contexto/pedidos");
    expect(t).toContain("clientes/2026-11-01_demo_taller");
    expect(t).toContain("contexto/pedidos/");
    expect(t).not.toMatch(/^\//m);
  });
  it("summarizes open requests", () => {
    expect(summarize([])).toBe("");
    expect(summarize([r("pending"), r("pending"), r("picked"), r("done")])).toBe("2 pending · 1 taken");
    expect(summarize([r("done")])).toBe("1 request, none open");
  });
});
