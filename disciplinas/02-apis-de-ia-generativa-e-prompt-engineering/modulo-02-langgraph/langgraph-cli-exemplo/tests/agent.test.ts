import { describe, it, expect } from "@jest/globals";
import { route } from "../src/agent/graph.js";
import { GraphState } from "../src/agent/state.js";

describe("Routers", () => {
  it("exposes messages as a chat-compatible state channel", () => {
    expect(GraphState.getJsonSchema()).toMatchObject({
      properties: {
        messages: {
          langgraph_type: "messages",
        },
      },
    });
  });

  it("routes upper commands to the uppercase node", () => {
    expect(route({ command: "upper" })).toBe("converterParaMaiusculas");
  });

  it("routes lower commands to the lowercase node", () => {
    expect(route({ command: "lower" })).toBe("converterParaMinusculas");
  });

  it("routes help requests to the Studio guide", () => {
    expect(route({ command: "help" })).toBe("apresentarGuiaDoStudio");
  });

  it("routes unknown commands to the fallback node", () => {
    expect(route({ command: "unknown" })).toBe("responderComandoNaoReconhecido");
  });
});
