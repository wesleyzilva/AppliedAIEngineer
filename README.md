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
├── disciplinas/
│   ├── _modelo/                        ← copie para começar uma disciplina nova
│   ├── 00-ambientacao/
│   ├── 01-fundamentos-de-ia-e-llms/
│   │   ├── pratica-01-rede-neural-tfjs/
│   │   ├── pratica-02-recomendacao-rh/
│   │   └── pratica-03-bomberman-visao-computacional/
│   └── 02-apis-de-ia-generativa-e-prompt-engineering/
│       ├── README.md                   ← ementa, módulos, progresso
│       ├── package.json, .env.example
│       └── src/
│           ├── compartilhado/          ← código reutilizado pelas práticas
│           └── modulo-NN-tema/
│               ├── README.md           ← conceitos do módulo + mapa das videoaulas
│               └── pratica-NN-nome/
│                   ├── index.js        ← código comentado e didático
│                   └── teste.test.js   ← teste que roda sem chave de API
├── projetos-pessoais/
│   └── ia-local-tpm/                   ← IA local com RAG (antigo module09)
└── docs/                               ← roadmap, arquitetura, changelog
```

## Como rodar (disciplina 02)

```bash
cd disciplinas/02-apis-de-ia-generativa-e-prompt-engineering
npm install
cp .env.example .env     # opcional: coloque sua OPENROUTER_API_KEY
npm test                 # testes offline
npm run m03:p01          # roda uma prática (ex.: módulo 03, prática 01)
```

Sem chave de API, as práticas usam um **modelo simulado**: dá para estudar o fluxo sem gastar créditos. Com a chave, as mesmas práticas passam a chamar modelos reais pelo OpenRouter.

## Convenções

- Pasta de disciplina: `NN-nome-em-minusculas`. Módulo: `modulo-NN-tema`. Prática: `pratica-NN-nome`.
- Cabeçalho de cada `index.js`: objetivo, conceitos e como rodar.
- Comentários explicam o *porquê*, não só o *quê*.
- Cada prática tem um teste offline. Dependências externas (modelo, rede, banco) entram por parâmetro, para poderem ser trocadas por versões falsas.
- Segredos só em `.env`, que está no `.gitignore`.
