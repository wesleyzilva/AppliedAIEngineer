/**
 * MÓDULO 02 · PRÁTICA 01 — Seu primeiro grafo com LangChain + LangGraph
 * =====================================================================
 * AS DUAS BIBLIOTECAS, EM UMA FRASE CADA
 *   - LangChain:  conversa com o modelo (aqui, via OpenRouter) de forma padronizada.
 *   - LangGraph:  organiza a aplicação como um GRAFO (um fluxograma executável).
 *
 * O GRAFO DESTA PRÁTICA
 *
 *        START
 *          │
 *      ┌───▼────┐   pergunta vazia    ┌──────────┐
 *      │ validar├────────────────────▶│  recusar │──▶ END
 *      └───┬────┘                     └──────────┘
 *          │ ok
 *      ┌───▼──────┐
 *      │ responder│  (chama o modelo)
 *      └───┬──────┘
 *          ▼
 *         END
 *
 * OS 4 CONCEITOS DO LANGGRAPH
 *   ESTADO  = a "prancheta" compartilhada: guarda pergunta, resposta, erro...
 *   NÓ      = uma função que lê o estado e devolve SÓ o que quer mudar.
 *   ARESTA  = a seta que liga um nó ao próximo.
 *   CONDICIONAL = uma seta que escolhe o caminho olhando o estado.
 *
 * COMO RODAR
 *   npm run m02:p01
 *   (sem chave de API usa um modelo simulado; com chave, usa o real)
 */
import { StateGraph, Annotation, START, END } from '@langchain/langgraph';
import { criarModelo } from '@applied-ai/openrouter-core';

// ---------------------------------------------------------------------
// PASSO 1 — Definir o ESTADO: quais campos viajam pelo grafo.
// ---------------------------------------------------------------------
const Estado = Annotation.Root({
  pergunta: Annotation(), // entrada: o que a pessoa perguntou
  resposta: Annotation(), // saída: o que vamos devolver
  erro: Annotation(), // preenchido se algo estiver errado
});

/**
 * Monta e compila o grafo. Recebe o modelo de fora (assim o teste pode
 * passar um modelo falso e rodar sem internet).
 */
export function criarGrafo(modelo) {
  // -------------------------------------------------------------------
  // PASSO 2 — Escrever os NÓS (funções simples).
  // Cada nó devolve apenas as partes do estado que quer atualizar.
  // -------------------------------------------------------------------

  // Nó "validar": confere a entrada ANTES de gastar dinheiro com o modelo.
  const validar = (estado) => {
    if (!estado.pergunta || !estado.pergunta.trim()) {
      return { erro: 'A pergunta está vazia.' };
    }
    return {}; // nada a alterar: segue o fluxo
  };

  // Nó "responder": usa o LangChain para chamar o modelo.
  const responder = async (estado) => {
    const saida = await modelo.invoke([
      ['system', 'Você é um professor didático. Responda em português, em até 2 frases.'],
      ['human', estado.pergunta],
    ]);
    return { resposta: saida.content }; // grava a resposta no estado
  };

  // Nó "recusar": monta uma resposta educada quando a entrada é inválida.
  const recusar = (estado) => ({ resposta: `Não posso responder: ${estado.erro}` });

  // -------------------------------------------------------------------
  // PASSO 3 — Função de DECISÃO (aresta condicional).
  // Devolve o NOME do próximo nó, olhando o estado.
  // -------------------------------------------------------------------
  const aposValidar = (estado) => (estado.erro ? 'recusar' : 'responder');

  // -------------------------------------------------------------------
  // PASSO 4 — Montar o grafo: registrar nós e ligar com setas.
  // -------------------------------------------------------------------
  return new StateGraph(Estado)
    .addNode('validar', validar)
    .addNode('responder', responder)
    .addNode('recusar', recusar)
    .addEdge(START, 'validar') // o grafo começa no "validar"
    .addConditionalEdges('validar', aposValidar, ['recusar', 'responder']) // decide o caminho
    .addEdge('responder', END) // fim do caminho feliz
    .addEdge('recusar', END) // fim do caminho de recusa
    .compile(); // "compilar" deixa o grafo pronto para executar
}

// Este bloco só roda quando você executa o arquivo direto (não nos testes).
if (import.meta.url === `file://${process.argv[1]}`) {
  // Se não houver chave, o modelo simulado devolve esta frase fixa.
  const modelo = criarModelo({ respostasOffline: ['Um grafo é um conjunto de nós ligados por setas.'] });
  const grafo = criarGrafo(modelo);

  // .invoke() executa o grafo do início ao fim e devolve o estado final.
  const ok = await grafo.invoke({ pergunta: 'O que é um grafo?' });
  console.log('Caminho feliz →', ok.resposta);

  const vazio = await grafo.invoke({ pergunta: '   ' });
  console.log('Pergunta vazia →', vazio.resposta);
}
