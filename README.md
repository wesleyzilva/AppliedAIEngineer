# Applied AI Engineer

Repositório de estudos da **Pós-Graduação em Engenharia de Software em IA Aplicada** (matrícula 14108700, 28/10/2026 a 27/10/2027).

A regra é simples: **uma pasta por disciplina, uma subpasta por módulo, e uma ou mais práticas por módulo**. Todo código é escrito em português, comentado e pensado para ser lido como material de estudo.

## Disciplinas

| # | Disciplina | Início | Status | Pasta |
|---|---|---|---|---|
| 00 | Ambientação | 28/10/2026 | Concluída | [`00-ambientacao`](disciplinas/00-ambientacao) |
| 01 | Fundamentos de IA e LLMs para Programadores | 29/10/2026 | Concluída | [`01-fundamentos-de-ia-e-llms`](disciplinas/01-fundamentos-de-ia-e-llms) |
| 02 | APIs de IA Generativa e Prompt Engineering | 22/11/2026 | Em andamento | [`02-apis-de-ia-generativa-e-prompt-engineering`](disciplinas/02-apis-de-ia-generativa-e-prompt-engineering) |
| 03 | Model Context Protocol (MCP) | 16/12/2026 | Bloqueada | a criar |
| 04 | Criação de Agentes Autônomos | 09/01/2027 | Bloqueada | a criar |
| 05 | Ferramentas de IA para UX e UI | 03/02/2027 | Bloqueada | a criar |
| 06 | Ferramentas de IA para DevOps | 27/02/2027 | Bloqueada | a criar |
| 07 | Ferramentas de IA para Gestão de Projetos | 23/03/2027 | Bloqueada | a criar |
| 08 | Arquitetura de Sistemas com IA | 17/04/2027 | Bloqueada | a criar |
| 09 | Processamento de Dados e Fine-Tuning de Modelos | 11/05/2027 | Bloqueada | a criar |
| 10 | Segurança e Governança em IA | 04/06/2027 | Bloqueada | a criar |
| 11 | Projeto Integrador – Capstone Project | 29/06/2027 | Bloqueada | a criar |
| 12 | Carreira e Entrevistas para Engenheiros de AI Aplicada | 23/07/2027 | Bloqueada | a criar |
| 13 | 4ª Revolução Industrial e Tecnologias Emergentes | 16/08/2027 | Bloqueada | a criar |
| 14 | Foresight Estratégico | 10/09/2027 | Bloqueada | a criar |
| 15 | Ecossistema de Inovação | 04/10/2027 | Bloqueada | a criar |

## Estrutura

```text
AppliedAIEngineer/
├── package.json                        ← workspace npm (um npm install para tudo)
├── .vscode/launch.json                 ← "Attach (inspect 9229)"
├── packages/
│   └── core/                           ← @applied-ai/core: OpenRouterService, logger, cliente simulado
├── disciplinas/
│   ├── _modelo/                        ← copie para começar uma disciplina nova
│   ├── 00-ambientacao/
│   ├── 01-fundamentos-de-ia-e-llms/    ← práticas antigas (cada uma com seu package.json)
│   └── 02-apis-de-ia-generativa-e-prompt-engineering/
│       ├── modulo-01-openrouter/pratica-01-smart-model-router-gateway/
│       └── modulo-02-langgraph/pratica-01-langchain-intro/
├── projetos-pessoais/
│   └── ia-local-tpm/                   ← IA local com RAG (antigo module09)
└── docs/                               ← roadmap, arquitetura, changelog
```

## Padrão de código

Seguimos o mesmo padrão do curso ([repositório oficial](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada)): TypeScript executado direto pelo Node (22.18+), Fastify, `@types/node`, `index.ts` como entrada, `--inspect` no script `dev`, testes com `node:test` e `app.inject()`.

Acrescentamos **logs explicativos** (`createLogger`, com notas `💡 Por quê`) e **código comentado em português**.

## Arquitetura reaproveitável

O que se repete vive em [`packages/core`](packages/core) (`@applied-ai/core`): o `OpenRouterService`, o logger e um cliente simulado para rodar sem chave. Cada prática declara `"@applied-ai/core": "*"` e importa de lá.

## Como rodar

```bash
npm install                      # na raiz, uma vez
npm test                         # testes de tudo, offline
npm run typecheck
cd disciplinas/02-apis-de-ia-generativa-e-prompt-engineering/modulo-01-openrouter/pratica-01-smart-model-router-gateway
cp .env.example .env             # opcional: sem chave usa respostas simuladas
npm run dev                      # com --inspect e --watch
```

## Convenções

- Pasta de disciplina: `NN-nome-em-minusculas`. Módulo: `modulo-NN-tema`. Prática: `pratica-NN-nome`.
- Cada prática é um projeto npm próprio, com `src/`, `tests/`, `tsconfig.json`, `.env.example` e `README.md`.
- Comentários explicam o *porquê*, não só o *quê*. Cabeçalho de cada arquivo diz o papel dele.
- Dependências externas (modelo, rede, banco) entram por parâmetro, para serem trocadas por versões simuladas nos testes.
- Segredos só em `.env`, que está no `.gitignore`.
