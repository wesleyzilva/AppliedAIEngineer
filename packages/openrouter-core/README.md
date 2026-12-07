# @applied-ai/openrouter-core

Camada reutilizável de acesso ao OpenRouter. Foi escrita na disciplina 02 e vale para todas as práticas e projetos seguintes.

```text
src/
├── config.js      ← endereço, chave e modelo padrão (único lugar a editar)
├── cliente.js     ← chamada REST pura, sem bibliotecas (didática)
├── langchain.js   ← modelo LangChain pronto, com modo simulado offline
└── index.js       ← porta de entrada
```

## Como usar em outra disciplina ou projeto
1. No `package.json` do projeto, adicione (ajuste o caminho relativo):
   ```json
   "dependencies": { "@applied-ai/openrouter-core": "file:../../packages/openrouter-core" }
   ```
2. `npm install`
3. No código:
   ```js
   import { criarModelo, chatCompletion } from '@applied-ai/openrouter-core';
   ```
4. Copie o `.env.example` da disciplina 02 para o projeto e preencha a chave.

## Regras de evolução
- Coisas específicas de uma disciplina ficam na disciplina. Só entra aqui o que mais de uma prática vai usar.
- Qualquer mudança neste pacote precisa manter `npm test` verde.
