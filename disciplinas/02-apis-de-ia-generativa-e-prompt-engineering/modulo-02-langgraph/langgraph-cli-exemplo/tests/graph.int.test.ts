import { describe, it, expect } from "@jest/globals";
import { graph } from "../src/agent/graph.js";

describe("Graph", () => {
  it("converts a message to uppercase", async () => {
    const result = await graph.invoke({
      messages: [{ role: "user", content: "make this Upper please" }],
    });

    expect(result.command).toBe("upper");
    expect(result.output).toBe("MAKE THIS UPPER PLEASE");
    expect(result.messages[result.messages.length - 1]?.content).toBe(result.output);
  });

  it("converts a message to lowercase", async () => {
    const result = await graph.invoke({
      messages: [{ role: "user", content: "MAKE THIS LOWER PLEASE" }],
    });

    expect(result.command).toBe("lower");
    expect(result.output).toBe("make this lower please");
    expect(result.messages[result.messages.length - 1]?.content).toBe(result.output);
  });

  it("explains how to use Studio when asked for help", async () => {
    const result = await graph.invoke({
      messages: [{ role: "user", content: "Como testar no Studio?" }],
    });

    expect(result.command).toBe("help");
    expect(result.output).toContain("Como testar:");
    expect(result.output).toContain("identificarComando");
    expect(result.messages[result.messages.length - 1]?.content).toBe(result.output);
  });

  it("returns a fallback for an unknown command", async () => {
    const result = await graph.invoke({
      messages: [{ role: "user", content: "just say hello" }],
    });

    expect(result.command).toBe("unknown");
    expect(result.output).toContain("Não reconheci o comando");
    expect(result.messages[result.messages.length - 1]?.content).toBe(result.output);
  });
});
