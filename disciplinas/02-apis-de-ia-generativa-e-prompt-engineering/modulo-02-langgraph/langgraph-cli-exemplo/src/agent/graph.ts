import type { BaseMessage } from "@langchain/core/messages";
import { END, START, StateGraph } from "@langchain/langgraph";
import { GraphState } from "./state.js";

type Command = typeof GraphState.State.command;

// Uma conversa pode ter vários turnos; o roteamento usa a mensagem humana mais recente.
const latestUserText = (messages: BaseMessage[]): string => {
  const message = [...messages].reverse().find((item) => item.getType() === "human");
  return typeof message?.content === "string" ? message.content : "";
};

// Classifica a entrada antes de executar qualquer transformação ou orientação.
const identificarComando = (
  state: typeof GraphState.State,
): typeof GraphState.Update => {
  const message = latestUserText(state.messages).toLowerCase();
  const asksForHelp =
    message.includes("ajuda") ||
    message.includes("help") ||
    message.includes("studio") ||
    message.includes("langsmith") ||
    message.includes("tutorial") ||
    message.includes("como usar") ||
    message.includes("como testar") ||
    message.includes("como funciona");
  // Pedidos de ajuda têm prioridade, mesmo quando também mencionam upper ou lower.
  const command: Command = asksForHelp
    ? "help"
    : message.includes("upper")
      ? "upper"
      : message.includes("lower")
        ? "lower"
        : "unknown";

  return { command };
};

const converterParaMaiusculas = (
  state: typeof GraphState.State,
): typeof GraphState.Update => {
  const output = latestUserText(state.messages).toUpperCase();
  return { output, messages: [{ role: "assistant", content: output }] };
};

const converterParaMinusculas = (
  state: typeof GraphState.State,
): typeof GraphState.Update => {
  const output = latestUserText(state.messages).toLowerCase();
  return { output, messages: [{ role: "assistant", content: output }] };
};

// A orientação é fixa para mostrar o fluxo sem depender de um modelo de linguagem.
const apresentarGuiaDoStudio = (): typeof GraphState.Update => {
  const output = [
    "Guia de utilização — Roteador Educacional de Comandos de Texto",
    "",
    "Como testar:",
    "1. No modo Chat do Studio, envie uma mensagem em texto simples.",
    "2. Inclua upper para converter sua mensagem em MAIÚSCULAS.",
    "3. Inclua lower para converter sua mensagem em minúsculas.",
    "4. Digite ajuda, tutorial ou pergunte como usar o Studio para ver este guia.",
    "",
    "Como acompanhar a execução:",
    "• identificarComando lê a mensagem humana mais recente e atualiza command.",
    "• A aresta condicional route escolhe um nó de processamento.",
    "• O nó escolhido atualiza output e acrescenta uma mensagem do assistente.",
    "• END encerra esta execução.",
    "",
    "No trace, selecione cada nó para inspecionar as mudanças de estado. messages acumula a conversa; command e output mostram os valores desta execução.",
    "",
    "Este exemplo é determinístico e não chama um modelo de linguagem.",
  ].join("\n");
  return { output, messages: [{ role: "assistant", content: output }] };
};

const responderComandoNaoReconhecido = (): typeof GraphState.Update => {
  const output =
    "Não reconheci o comando. Tente usar upper, lower ou digite ajuda para conhecer o grafo e o Studio.";
  return { output, messages: [{ role: "assistant", content: output }] };
};

// Cada valor do estado aponta para o nome do nó correspondente no grafo.
export const route = (
  state: Pick<typeof GraphState.State, "command">,
):
  | "converterParaMaiusculas"
  | "converterParaMinusculas"
  | "apresentarGuiaDoStudio"
  | "responderComandoNaoReconhecido" => {
  switch (state.command) {
    case "upper":
      return "converterParaMaiusculas";
    case "lower":
      return "converterParaMinusculas";
    case "help":
      return "apresentarGuiaDoStudio";
    default:
      return "responderComandoNaoReconhecido";
  }
};

// O primeiro nó classifica a mensagem; a rota escolhida termina a execução em END.
const builder = new StateGraph(GraphState)
  .addNode("identificarComando", identificarComando)
  .addNode("converterParaMaiusculas", converterParaMaiusculas)
  .addNode("converterParaMinusculas", converterParaMinusculas)
  .addNode("apresentarGuiaDoStudio", apresentarGuiaDoStudio)
  .addNode("responderComandoNaoReconhecido", responderComandoNaoReconhecido)
  .addEdge(START, "identificarComando")
  .addConditionalEdges("identificarComando", route, {
    converterParaMaiusculas: "converterParaMaiusculas",
    converterParaMinusculas: "converterParaMinusculas",
    apresentarGuiaDoStudio: "apresentarGuiaDoStudio",
    responderComandoNaoReconhecido: "responderComandoNaoReconhecido",
  })
  .addEdge("converterParaMaiusculas", END)
  .addEdge("converterParaMinusculas", END)
  .addEdge("apresentarGuiaDoStudio", END)
  .addEdge("responderComandoNaoReconhecido", END);

export const graph = builder.compile();

graph.name = "Roteador Educacional de Comandos de Texto";
