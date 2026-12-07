# M02 · P01 — Introdução ao LangChain + LangGraph

Um grafo de 4 nós exposto em Fastify. Ele lê a mensagem e transforma o texto em maiúsculas, em minúsculas, ou responde "comando desconhecido". Não usa IA de propósito: o foco é entender a mecânica do LangGraph com um fluxo previsível.

```text
                   ┌──▶ upper   ──┐
  START ─▶ identify├──▶ lower   ──┼──▶ END
                   └──▶ unknown ──┘
```

## O que você aprende
- **Estado** (`GraphState`): a prancheta compartilhada. `messages` tem um reducer que acumula; `command` e `output` substituem o valor anterior.
- **Nó:** função `async (state) => Partial<GraphState>` que devolve só o que muda. Cada nó nasce de uma função `createXNode()`.
- **Aresta fixa** (`addEdge`) e **aresta condicional** (`addConditionalEdges`).
- **Nó de fallback** (`unknown`): sempre haja um caminho para o "não entendi".
- **LangGraph Studio:** `npm run langgraph:serve` abre o grafo numa interface visual.

## Mapa do código
| Arquivo | Papel |
|---|---|
| `src/graph/graph.ts` | Estado e montagem do grafo |
| `src/graph/nodes/*.ts` | Os 4 nós |
| `src/graph/factory.ts` | Exporta o grafo para o Studio (`langgraph.json`) |
| `src/server.ts` | Rota `/chat` que executa o grafo |
| `tests/router.test.ts` | 4 testes offline |

## Como rodar
```bash
npm install                  # na raiz do repositório
cd disciplinas/02-apis-de-ia-generativa-e-prompt-engineering/modulo-02-langgraph/pratica-01-langchain-intro
npm run dev
npm test
curl localhost:3000/chat -H "Content-type: application/json" --data '{"question": "make THIS message UPPER please"}'
```

## Para fixar
- Crie um nó `reverse` que inverte o texto e ligue-o ao grafo.
- Troque o nó `identify` por uma chamada ao modelo usando o `OpenRouterService` do pacote `@applied-ai/core`.
- Abra o Studio e acompanhe o estado nó a nó.
