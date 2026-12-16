# New LangGraph.js Project

[![CI](https://github.com/langchain-ai/new-langgraphjs-project/actions/workflows/unit-tests.yml/badge.svg)](https://github.com/langchain-ai/new-langgraphjs-project/actions/workflows/unit-tests.yml)
[![Integration Tests](https://github.com/langchain-ai/new-langgraphjs-project/actions/workflows/integration-tests.yml/badge.svg)](https://github.com/langchain-ai/new-langgraphjs-project/actions/workflows/integration-tests.yml)

This project demonstrates a deterministic text-processing graph implemented with [LangGraph.js](https://github.com/langchain-ai/langgraphjs), served by [LangGraph Server](https://langchain-ai.github.io/langgraph/concepts/langgraph_server/#langgraph-server) and inspectable in [LangGraph Studio](https://langchain-ai.github.io/langgraph/concepts/langgraph_studio/).

<p align="center">
  <img src="./static/studio.png" alt="Graph view in LangGraph studio UI" width="75%">
</p>

The graph in `src/agent/graph.ts` identifies a command and routes the message to one of four processing nodes.

For an interactive visual walkthrough, open [visualizacao.html](./visualizacao.html) in a browser. It simulates the routing locally; use LangGraph Studio to run the actual graph.

## What it does

The graph:

1. Routes messages containing `upper` to a node that converts the text to uppercase.
2. Routes messages containing `lower` to a node that converts the text to lowercase.
3. Routes requests for `ajuda`, a tutorial, or Studio instructions to an educational guide.
4. Uses a guidance response for all other messages.

`GraphState` declares `messages` with LangGraph's `MessagesValue`, so the Agent Server and Studio recognize it as a chat message list. The state also tracks the selected command and final output. No LLM or provider API key is required.

## How the graph works

Think of the state as a shared whiteboard:

1. `messages` stores the conversation. Its reducer appends new messages instead of replacing the history.
2. `identificarComando` reads the latest user message and writes `upper`, `lower`, `help`, or `unknown` to `command`.
3. The conditional edge calls `route`, which selects the corresponding processing node.
4. `converterParaMaiusculas`, `converterParaMinusculas`, `apresentarGuiaDoStudio`, or `responderComandoNaoReconhecido` writes the result to `output` and appends an assistant message.
5. The selected node connects to `END`, so the run returns the updated state.

Each node returns only the fields it changes. `command` and `output` are scalar state channels, so their latest values replace the previous ones.

## Step-by-step: test in Studio

1. In PowerShell, move to this project from the repository root:

   ```powershell
   Set-Location '.\disciplinas\02-apis-de-ia-generativa-e-prompt-engineering\modulo-02-langgraph\langgraph-cli-exemplo'
   ```

2. On the first run, install the dependencies:

   ```powershell
   corepack yarn install
   ```

3. Start the LangGraph development server and keep this terminal open:

   ```powershell
   npx @langchain/langgraph-cli dev
   ```

4. Open the Studio URL printed in the terminal and select the `agent` graph.
5. In **Chat**, send each sample as plain text and compare the result. The `ajuda` route explains how to use Studio and inspect the graph. If using the graph's input/Playground view instead, provide the message list as JSON:

   ```json
   {
     "messages": [
       { "role": "user", "content": "make this UPPER please" }
     ]
   }
   ```

6. Try these messages:

   | Message | Selected command | Expected route/result |
   |---|---|---|
   | `make this UPPER please` | `upper` | `converterParaMaiusculas` → `MAKE THIS UPPER PLEASE` |
   | `MAKE THIS LOWER PLEASE` | `lower` | `converterParaMinusculas` → `make this lower please` |
   | `ajuda` or `Como testar no Studio?` | `help` | `apresentarGuiaDoStudio` → usage guide |
   | `just say hello` | `unknown` | `responderComandoNaoReconhecido` → guidance to use `upper`, `lower`, or `ajuda` |

7. In the run trace, follow `identificarComando` to the selected node. Inspect `command` after routing, then `output` and `messages` after the selected node.

## Step-by-step: run automated tests

The Jest setup loads `.env`. To avoid sending test traces to LangSmith, use a separate PowerShell window and disable tracing for that window:

```powershell
$env:LANGSMITH_TRACING = 'false'
$env:LANGCHAIN_TRACING_V2 = 'false'
corepack yarn test
corepack yarn test:int
corepack yarn build
corepack yarn lint
```

`test` checks the four routing choices. `test:int` invokes the full graph for uppercase, lowercase, help, and unknown-command cases. `build` checks TypeScript, and `lint` checks the source. Close this temporary terminal when finished; the tracing overrides then go away.

## Setup notes

This graph does not call an LLM, so it needs no provider API key. To enable optional LangSmith tracing, keep `LANGSMITH_API_KEY` and `LANGSMITH_TRACING=true` in the local `.env` file; do not commit secrets.

<!--
Setup instruction auto-generated by `langgraph template lock`. DO NOT EDIT MANUALLY.
-->

<!--
End setup instructions
-->

For details on LangGraph Server, see the [local development guide](https://langchain-ai.github.io/langgraph/tutorials/langgraph-platform/local-server/).

## How to customize

1. Add a command to the state schema in `src/agent/state.ts`.
2. Create a node and connect it through `route` and the graph builder in `src/agent/graph.ts`.
3. Add a graph test in `tests/graph.int.test.ts`.

The graph is deterministic and does not call an LLM. Adding a model is a separate extension and requires a provider integration and its API key.

## Development

Use Studio to run the sample inputs and inspect the state after each node. Local changes are automatically applied via hot reload. Try experimenting with:

- Change how `identificarComando` recognizes commands.
- Add another processing node and route.
- Inspect the `command`, `output`, and accumulated `messages` values.

For more advanced graph patterns, see the [LangGraph.js documentation](https://langchain-ai.github.io/langgraphjs/). LangSmith tracing is optional.

<!--
Configuration auto-generated by `langgraph template lock`. DO NOT EDIT MANUALLY.
{
  "config_schemas": {
    "agent": {
      "type": "object",
      "properties": {}
    }
  }
}
-->
