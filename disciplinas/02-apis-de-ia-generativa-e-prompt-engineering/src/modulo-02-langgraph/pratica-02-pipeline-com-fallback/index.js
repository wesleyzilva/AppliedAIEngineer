/**
 * Módulo 02 · Prática 02 — Pipeline com LLM e nó de FALLBACK
 * ------------------------------------------------------------------
 * Objetivo: construir um pipeline resiliente:
 *
 *   START → validar → responder ──ok──▶ END
 *               │          └──erro──▶ fallback → END
 *               └──pergunta vazia──▶ fallback → END
 *
 * Conceito-chave: em produção o LLM FALHA (timeout, limite de uso, modelo
 * fora do ar). Um nó de fallback garante uma resposta educada em vez de
 * um erro 500 para o usuário.
 *
 * Rodar:  npm run m02:p02
 */
import { StateGraph, Annotation, START, END } from '@langchain/langgraph';
import { criarModelo } from '../../compartilhado/modelo.js';

const Estado = Annotation.Root({
  pergunta: Annotation(),
  resposta: Annotation(),
  erro: Annotation(), // preenchido quando algo dá errado
});

/** Recebe o modelo por parâmetro (injeção de dependência) → fácil de testar. */
export function criarPipeline(modelo) {
  // Nó 1: valida a entrada antes de gastar tokens.
  const validar = (estado) =>
    estado.pergunta?.trim() ? {} : { erro: 'pergunta vazia' };

  // Nó 2: chama o LLM. try/catch transforma exceção em ESTADO (erro).
  const responder = async (estado) => {
    try {
      const saida = await modelo.invoke([
        ['system', 'Responda em português, de forma curta e didática.'],
        ['human', estado.pergunta],
      ]);
      return { resposta: saida.content };
    } catch (e) {
      return { erro: `falha no modelo: ${e.message}` };
    }
  };

  // Nó 3: resposta segura quando algo falhou.
  const fallback = (estado) => ({
    resposta: `Desculpe, não consegui responder agora (${estado.erro}). Tente novamente.`,
  });

  // Roteador: se há erro, desvia para o fallback.
  const temErro = (estado) => (estado.erro ? 'fallback' : 'seguir');

  return new StateGraph(Estado)
    .addNode('validar', validar)
    .addNode('responder', responder)
    .addNode('fallback', fallback)
    .addEdge(START, 'validar')
    .addConditionalEdges('validar', temErro, { fallback: 'fallback', seguir: 'responder' })
    .addConditionalEdges('responder', temErro, { fallback: 'fallback', seguir: END })
    .addEdge('fallback', END)
    .compile();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pipeline = criarPipeline(criarModelo({ respostasOffline: ['Um grafo é um conjunto de nós ligados por arestas.'] }));
  console.log((await pipeline.invoke({ pergunta: 'O que é um grafo?' })).resposta);
  console.log((await pipeline.invoke({ pergunta: '   ' })).resposta);
}
