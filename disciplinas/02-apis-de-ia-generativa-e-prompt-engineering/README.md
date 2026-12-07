# 02 · APIs de IA Generativa e Prompt Engineering

- **Professor:** Erick Wendel
- **Período:** 22/11/2026 a 16/12/2026
- **Progresso na plataforma:** 11,3% (ao iniciar esta reorganização)
- **Stack das práticas:** Node.js 22 (ESM), LangChain, LangGraph, OpenRouter, Zod, Fastify

## O que a disciplina ensina
Como construir aplicações sobre LLMs por API: chamar modelos pelo OpenRouter, organizar o fluxo da conversa como um grafo (LangGraph), obrigar o modelo a responder em JSON validado, dar memória ao chatbot, proteger a aplicação contra *prompt injection*, consultar um grafo de conhecimento com Cypher e monitorar tudo em produção.

## Módulos e práticas

| Módulo | Tema | Práticas | Status |
|---|---|---|---|
| [01](src/modulo-01-openrouter) | OpenRouter: mercado, oportunidades e uso na prática | 2 | Em estudo |
| [02](src/modulo-02-langgraph) | LangGraph: estados, fluxos, Studio e Web API | 3 | A estudar |
| [03](src/modulo-03-intencao-e-json) | Intenção do usuário e JSON estruturado | 3 | A estudar |
| [04](src/modulo-04-memoria) | Recomendador, preferências e memória | 4 | A estudar |
| [05](src/modulo-05-seguranca) | Prompt templates, prompt injection e safeguards | 3 | A estudar |
| [06](src/modulo-06-graphrag-cypher) | GraphRAG com Cypher (Neo4j) | 1 | A estudar |
| [07](src/modulo-07-multimodal-e-observabilidade) | Multimodal e monitoramento | 2 | A estudar |

> Atualize a coluna *Status* conforme avança nas videoaulas.

## Como rodar
```bash
npm install
cp .env.example .env      # opcional: OPENROUTER_API_KEY=sk-or-...
npm test                  # 38 testes, todos offline
npm run m03:p01           # uma prática específica
```

Sem chave, `criarModelo()` (em `src/compartilhado/modelo.js`) devolve um modelo simulado. Com chave, chama o modelo real. Nenhuma prática precisa mudar.

## Ideias que atravessam os módulos
1. **Injeção de dependência.** O modelo entra por parâmetro, então os testes usam um modelo falso.
2. **Nunca confie na saída do LLM.** `chamarJSON()` valida com Zod e tenta de novo.
3. **O LLM decide, o código executa.** Ações com efeito (cancelar, consultar o banco) passam por código determinístico com validação.
4. **Falhe com elegância.** Fallback, limite de tentativas e recusas educadas.

## Limitações conhecidas
Os títulos das videoaulas aparecem truncados na plataforma, então os temas dos módulos 03 a 07 foram inferidos a partir deles. Ajuste as práticas quando assistir às aulas.
