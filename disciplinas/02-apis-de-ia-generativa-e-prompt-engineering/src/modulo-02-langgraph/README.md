# Módulo 02 · LangGraph

## Conceitos
- **Estado:** objeto compartilhado entre os nós. Cada campo pode ter um *reducer* que define como juntar valores novos (substituir ou acumular).
- **Nó:** função que recebe o estado e devolve só a atualização.
- **Aresta:** fixa (`addEdge`) ou condicional (`addConditionalEdges`).
- **Fallback:** caminho alternativo quando o LLM falha.
- **LangGraph Studio:** interface visual para depurar o grafo. Para usá-lo, o projeto precisa de um `langgraph.json` apontando para o grafo exportado.
- **Web API:** o grafo compilado vira uma rota HTTP.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Introdução ao LangChain/LangGraph | [`pratica-01-estado-e-fluxo`](pratica-01-estado-e-fluxo) |
| 02 | Gerenciando estados em fluxos | [`pratica-01-estado-e-fluxo`](pratica-01-estado-e-fluxo) |
| 03 | Criando a estrutura inicial | [`pratica-02-pipeline-com-fallback`](pratica-02-pipeline-com-fallback) |
| 04 | Criando o pipeline completo | [`pratica-02-pipeline-com-fallback`](pratica-02-pipeline-com-fallback) |
| 05 | Definindo o nó de fallback e expondo como API | [`pratica-03-web-api`](pratica-03-web-api) |

## Para fixar
Acrescente um nó que registre o tempo de cada resposta no estado. Adicione uma rota `GET /chat/:id` à API.
