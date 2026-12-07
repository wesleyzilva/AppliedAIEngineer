# 02 · APIs de IA Generativa e Prompt Engineering

- **Professor:** Erick Wendel
- **Período:** 22/11/2026 a 16/12/2026
- **Referência oficial:** [`modulo02-integracao-apis-llms`](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo02-integracao-apis-llms)

## Padrão de código (igual ao do curso)
- **TypeScript executado direto pelo Node** (`node src/index.ts`), sem compilar. Exige Node 22.18 ou superior.
- Imports com extensão `.ts`, `@types/node`, `tsconfig` com `noEmit` e `strict`.
- **Fastify** para as APIs; testes com `node:test` e `app.inject()`.
- Scripts `dev` (com `--inspect` e `--watch`), `test`, `test:dev` e `typecheck`.
- Config em `src/config.ts`; nós de grafo criados por funções `createXNode()`.
- **Logs explicativos** (`createLogger`) com notas `💡 Por quê`.
- Variáveis de ambiente em `.env` por prática (`--env-file-if-exists`).

## Práticas
| Módulo | Prática | O que ensina |
|---|---|---|
| [01 · OpenRouter](modulo-01-openrouter) | [`pratica-01-smart-model-router-gateway`](modulo-01-openrouter/pratica-01-smart-model-router-gateway) | Gateway com fallback de modelos e roteamento por provedor |
| [02 · LangGraph](modulo-02-langgraph) | [`pratica-01-langchain-intro`](modulo-02-langgraph/pratica-01-langchain-intro) | Estado, nós, arestas, condicional e fallback |

## Como rodar
Na raiz do repositório:
```bash
npm install
npm test            # todas as práticas, offline
npm run typecheck
```
Depois entre na pasta de uma prática e rode `npm run dev`. O README de cada prática traz os detalhes.

## Reaproveitamento
O que se repete entre as práticas vive em [`packages/core`](../../packages/core): `OpenRouterService`, o logger e o cliente simulado. As próximas práticas importam de `@applied-ai/core`.
