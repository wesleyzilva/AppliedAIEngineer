# 02 · APIs de IA Generativa e Prompt Engineering

- **Professor:** Erick Wendel
- **Período:** 22/11/2026 a 16/12/2026
- **Stack das práticas:** Node.js 22 (ESM), OpenRouter, LangChain, LangGraph

## O que a disciplina ensina
Como construir aplicações sobre LLMs por API: chamar modelos pelo OpenRouter e organizar o fluxo da aplicação como um grafo com LangChain e LangGraph. As práticas são básicas de propósito, com código comentado passo a passo.

## Práticas

| Módulo | Prática | O que ensina |
|---|---|---|
| [01 · OpenRouter](src/modulo-01-openrouter) | [`pratica-01-chamada-rest`](src/modulo-01-openrouter/pratica-01-chamada-rest) | Primeira chamada a um modelo, papéis das mensagens e tokens |
| [02 · LangGraph](src/modulo-02-langgraph) | [`pratica-01-primeiro-grafo`](src/modulo-02-langgraph/pratica-01-primeiro-grafo) | Estado, nós, arestas e aresta condicional |

Os módulos 03 a 07 da plataforma ainda não têm prática aqui. Quando chegar neles, crie as pastas seguindo o mesmo padrão e reaproveite o pacote [`openrouter-core`](../../packages/openrouter-core).

## Como rodar
Na raiz do repositório: `npm install`. Depois, nesta pasta:

```bash
cp .env.example .env     # opcional
npm run m01:p01
npm run m02:p01
npm test
```

## Ideias para levar adiante
1. **Injeção de dependência:** o modelo entra por parâmetro, então os testes usam um modelo falso.
2. **Uma camada só para o provedor:** trocar de modelo ou provedor é mexer em `openrouter-core`.
3. **Falhe com elegância:** valide a entrada antes de gastar tokens.
