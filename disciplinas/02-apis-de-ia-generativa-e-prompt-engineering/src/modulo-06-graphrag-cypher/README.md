# Módulo 06 · GraphRAG com Cypher

## Conceitos
- **Grafo de conhecimento:** nós e relações em Neo4j, consultados com Cypher.
- **Pipeline por nós:** planner → generator → executor → correction → analytics.
- **Laço de correção com limite:** o erro do banco volta ao modelo, mas só N vezes.
- **Cypher gerado por LLM é entrada não confiável:** bloquear escrita e usar usuário somente leitura.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Conhecendo o template e a arquitetura | [`pratica-01-pipeline-cypher`](pratica-01-pipeline-cypher) |
| 02 | Query Planner node | idem |
| 03 | Cypher Generator | idem |
| 04 | Cypher Executor: validando e executando | idem |
| 05 | Cypher Correction e Analytics | idem |

## Usando Neo4j de verdade
A prática usa um executor simulado. Para o banco real: `npm i neo4j-driver` e passe a `criarPipeline` uma função `async (cypher) => { const s = driver.session({ defaultAccessMode: 'READ' }); const r = await s.run(cypher); await s.close(); return r.records.map(x => x.toObject()); }`.

## Para fixar
Inclua o resultado do `EXPLAIN` do Neo4j na validação. Adicione um limite automático de linhas (`LIMIT`).
