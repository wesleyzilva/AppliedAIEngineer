# @applied-ai/core

Camada reaproveitável das práticas, em TypeScript.

| Arquivo | Para que serve |
|---|---|
| `src/openrouterService.ts` | Classe `OpenRouterService` com `generate(prompt)`: fallback de modelos e roteamento por provedor |
| `src/simulatedClient.ts` | Cliente falso do OpenRouter para rodar offline e testar |
| `src/logger.ts` | `createLogger(escopo)` com ícones e notas didáticas (`why`) |
| `src/config.ts` | Tipo `OpenRouterConfig` e leitura da chave de API |

## Usar numa prática nova
1. Crie a pasta da prática e adicione ao `workspaces` da raiz, se não casar com o padrão já listado.
2. No `package.json` da prática: `"@applied-ai/core": "*"`.
3. `npm install` na raiz.
4. `import { OpenRouterService, createLogger } from '@applied-ai/core'`.

O Node não executa TypeScript de dentro de `node_modules`, mas o link do workspace aponta para a pasta real em `packages/core`, então funciona.

## Regras
- Só entra aqui o que mais de uma prática usa.
- Toda mudança mantém `npm test` e `npm run typecheck` verdes.
