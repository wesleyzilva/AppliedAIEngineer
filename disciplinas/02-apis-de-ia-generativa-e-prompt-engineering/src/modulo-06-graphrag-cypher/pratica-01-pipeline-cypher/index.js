/**
 * Módulo 06 · Prática 01 — Pipeline GraphRAG: pergunta → Cypher → resposta
 * ------------------------------------------------------------------
 * Objetivo: responder perguntas sobre um GRAFO DE CONHECIMENTO (Neo4j)
 * convertendo linguagem natural em consultas Cypher. Cada aula do módulo
 * é um NÓ do grafo LangGraph:
 *
 *   query_planner → cypher_generator → cypher_executor ──ok──▶ analytics → END
 *                          ▲                  │ erro (até N vezes)
 *                          └─ cypher_correction ◀┘
 *
 *  - query_planner:     entende a pergunta e planeja o que buscar.
 *  - cypher_generator:  escreve o Cypher seguindo o ESQUEMA do grafo.
 *  - cypher_executor:   VALIDA (somente leitura!) e executa.
 *  - cypher_correction: recebe o erro e reescreve a consulta.
 *  - analytics:         transforma as linhas do banco em resposta humana.
 *
 * SEGURANÇA: o Cypher vem de um LLM → trate como entrada NÃO CONFIÁVEL.
 * Bloqueamos escrita (CREATE/DELETE/SET/MERGE/REMOVE/DROP) antes de executar
 * e, em produção, use também um usuário Neo4j SOMENTE LEITURA.
 *
 * A prática roda sem Neo4j: usa um executor simulado. Para o banco real,
 * passe um executor com o driver `neo4j-driver` (veja README).
 *
 * Rodar:  npm run m06:p01
 */
import { StateGraph, Annotation, START, END } from '@langchain/langgraph';
import { criarModelo } from '../../compartilhado/modelo.js';

// Esquema do grafo: dado ao modelo para ele não inventar rótulos/relações.
export const ESQUEMA = `Nós: (:Pessoa {nome}), (:Filme {titulo, ano})
Relações: (:Pessoa)-[:ATUOU_EM]->(:Filme), (:Pessoa)-[:DIRIGIU]->(:Filme)`;

const PALAVRAS_DE_ESCRITA = /\b(CREATE|DELETE|DETACH|SET|MERGE|REMOVE|DROP|LOAD\s+CSV|CALL)\b/i;

/** Lança erro se a consulta não for puramente de leitura. */
export function validarSomenteLeitura(cypher) {
  if (!/\bMATCH\b/i.test(cypher)) throw new Error('A consulta deve conter MATCH.');
  if (PALAVRAS_DE_ESCRITA.test(cypher)) throw new Error('Consulta de escrita bloqueada.');
}

/** Remove cercas de markdown que modelos costumam colocar. */
const limparCypher = (t) => t.replace(/```(cypher)?/gi, '').trim();

const Estado = Annotation.Root({
  pergunta: Annotation(),
  plano: Annotation(),
  cypher: Annotation(),
  erro: Annotation(),
  linhas: Annotation(),
  tentativas: Annotation({ reducer: (a, b) => a + b, default: () => 0 }),
  resposta: Annotation(),
});

/**
 * @param {*} modelo
 * @param {(cypher:string)=>Promise<object[]>} executar função que roda o Cypher
 * @param {number} maxTentativas limite de correções (evita loop infinito!)
 */
export function criarPipeline(modelo, executar, maxTentativas = 2) {
  const queryPlanner = async (e) => ({
    plano: (await modelo.invoke([
      ['system', `Você planeja consultas em um grafo.\n${ESQUEMA}\nDescreva em 1 frase o que buscar.`],
      ['human', e.pergunta],
    ])).content,
  });

  const cypherGenerator = async (e) => ({
    cypher: limparCypher((await modelo.invoke([
      ['system', `Escreva UMA consulta Cypher de leitura. Use SOMENTE este esquema:\n${ESQUEMA}\nResponda só com o Cypher.`],
      ['human', `Plano: ${e.plano}\nPergunta: ${e.pergunta}`],
    ])).content),
  });

  const cypherExecutor = async (e) => {
    try {
      validarSomenteLeitura(e.cypher);
      return { linhas: await executar(e.cypher), erro: undefined };
    } catch (erro) {
      return { erro: erro.message };
    }
  };

  const cypherCorrection = async (e) => ({
    tentativas: 1,
    cypher: limparCypher((await modelo.invoke([
      ['system', `Corrija a consulta Cypher usando o erro. Esquema:\n${ESQUEMA}\nResponda só com o Cypher.`],
      ['human', `Cypher: ${e.cypher}\nErro: ${e.erro}`],
    ])).content),
  });

  const analytics = async (e) => ({
    resposta: (await modelo.invoke([
      ['system', 'Responda à pergunta em português usando SOMENTE os dados fornecidos.'],
      ['human', `Pergunta: ${e.pergunta}\nDados: ${JSON.stringify(e.linhas)}`],
    ])).content,
  });

  const desistir = () => ({ resposta: 'Não consegui consultar o grafo com segurança. Reformule a pergunta.' });

  // Roteador: ok → analytics | erro com tentativas sobrando → correção | senão desiste.
  const aposExecutar = (e) => {
    if (!e.erro) return 'analytics';
    return e.tentativas < maxTentativas ? 'cypher_correction' : 'desistir';
  };

  return new StateGraph(Estado)
    .addNode('query_planner', queryPlanner)
    .addNode('cypher_generator', cypherGenerator)
    .addNode('cypher_executor', cypherExecutor)
    .addNode('cypher_correction', cypherCorrection)
    .addNode('analytics', analytics)
    .addNode('desistir', desistir)
    .addEdge(START, 'query_planner')
    .addEdge('query_planner', 'cypher_generator')
    .addEdge('cypher_generator', 'cypher_executor')
    .addConditionalEdges('cypher_executor', aposExecutar, ['analytics', 'cypher_correction', 'desistir'])
    .addEdge('cypher_correction', 'cypher_executor')
    .addEdge('analytics', END)
    .addEdge('desistir', END)
    .compile();
}

/** Executor simulado: finge ser o Neo4j. Falha se o rótulo estiver errado. */
const executorSimulado = async (cypher) => {
  if (/:Ator\b/.test(cypher)) throw new Error("Rótulo desconhecido: 'Ator'");
  return [{ 'f.titulo': 'Matrix' }, { 'f.titulo': 'John Wick' }];
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({
    respostasOffline: [
      'Buscar os filmes em que Keanu Reeves atuou.', // planner
      'MATCH (p:Ator {nome:"Keanu Reeves"})-[:ATUOU_EM]->(f:Filme) RETURN f.titulo', // errado de propósito
      'MATCH (p:Pessoa {nome:"Keanu Reeves"})-[:ATUOU_EM]->(f:Filme) RETURN f.titulo', // corrigido
      'Keanu Reeves atuou em Matrix e John Wick.', // analytics
    ],
  });
  const r = await criarPipeline(modelo, executorSimulado).invoke({ pergunta: 'Em que filmes o Keanu Reeves atuou?' });
  console.log('Cypher final:', r.cypher, '\nCorreções:', r.tentativas, '\nResposta:', r.resposta);
}
