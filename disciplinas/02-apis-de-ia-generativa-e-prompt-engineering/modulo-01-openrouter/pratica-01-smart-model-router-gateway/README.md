# M01 · P01 — Smart Model Router Gateway

Uma API Fastify (`POST /chat`) que recebe uma pergunta e a envia ao **OpenRouter**, que escolhe o modelo e o provedor por você.

## O que você aprende
1. Uma chamada a um LLM é uma requisição com `messages` (`system` e `user`) mais parâmetros (`temperature`, `maxTokens`).
2. **Gateway:** o OpenRouter aceita uma lista de `models` (fallback) e um `provider.sort` (`price`, `throughput` ou `latency`).
3. **Injeção de dependência:** `createServer(service)` recebe o serviço pronto, então os testes usam um cliente simulado e `app.inject()`.
4. **Logs explicativos:** cada passo do fluxo aparece no terminal, com notas `💡 Por quê`.

## Mapa do código
| Arquivo | Papel |
|---|---|
| `src/config.ts` | Modelos, critério de roteamento, temperatura (decisões desta prática) |
| `src/server.ts` | Rota `/chat`, validação do corpo e tratamento de erro |
| `src/index.ts` | Liga configuração, serviço e servidor |
| `tests/router.test.ts` | 4 testes offline com `app.inject()` |
| `../../../../packages/core` | Serviço do OpenRouter, logger e cliente simulado (reaproveitados) |

## Como rodar
```bash
npm install                  # na raiz do repositório
cd disciplinas/02-apis-de-ia-generativa-e-prompt-engineering/modulo-01-openrouter/pratica-01-smart-model-router-gateway
cp .env.example .env         # opcional: sem chave, roda em modo simulado
npm run dev                  # com --inspect e --watch
npm test
```

Teste à mão:
```bash
curl localhost:3000/chat -H "Content-type: application/json" --data '{"question": "What is rate limiting?"}'
```

## Depurando com `--inspect`
O `npm run dev` abre o inspetor na porta 9229. No Chrome, acesse `chrome://inspect` e clique em *inspect*. No VS Code, use a configuração **Attach (inspect 9229)** (já em `.vscode/launch.json`). Ponha um breakpoint em `server.ts` e faça um `curl`.

## Para fixar
- Troque `provider.sort.by` para `price` e rode de novo com a chave real. O modelo que respondeu mudou?
- Coloque um modelo inexistente em primeiro lugar na lista e veja o fallback acontecer.
- Adicione um segundo teste que confira o `maxTokens` enviado.
