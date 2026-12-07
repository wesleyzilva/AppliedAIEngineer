# Módulo 02 · LangChain + LangGraph

## Conceitos
- **LangChain** conversa com o modelo de forma padronizada.
- **LangGraph** organiza a aplicação como um grafo: **estado** (prancheta compartilhada), **nós** (funções), **arestas** (setas) e **arestas condicionais** (setas que escolhem o caminho).

## Prática
| Prática | O que ensina |
|---|---|
| [`pratica-01-primeiro-grafo`](pratica-01-primeiro-grafo) | Grafo com 3 nós: validar, responder e recusar |

```bash
npm run m02:p01
```

## Para fixar
Adicione um nó `registrar` entre `responder` e `END` que guarde o horário da resposta no estado.
