/**
 * Módulo 02 · Prática 01 — Estado e fluxo no LangGraph (sem LLM)
 * ------------------------------------------------------------------
 * Objetivo: entender o coração do LangGraph antes de misturar com IA.
 *
 *  - ESTADO  = a "memória compartilhada" que viaja pelo grafo.
 *  - NÓ      = função que lê o estado e devolve SÓ o que quer alterar.
 *  - ARESTA  = ligação entre nós (fixa ou condicional).
 *  - REDUCER = regra de como juntar o valor novo com o antigo.
 *
 * Rodar:  npm run m02:p01
 */
import { StateGraph, Annotation, START, END } from '@langchain/langgraph';

// 1) Definimos o formato do estado e o reducer de cada campo.
export const Estado = Annotation.Root({
  // Sem reducer: o valor novo SUBSTITUI o antigo.
  texto: Annotation(),
  // Com reducer: o valor novo é ACRESCENTADO ao antigo (histórico de passos).
  passos: Annotation({
    reducer: (antigo, novo) => antigo.concat(novo),
    default: () => [],
  }),
});

// 2) Nós: recebem o estado inteiro, devolvem uma atualização parcial.
const normalizar = (estado) => ({
  texto: estado.texto.trim().toLowerCase(),
  passos: ['normalizar'],
});
const contarPalavras = (estado) => ({
  passos: [`contou ${estado.texto.split(/\s+/).filter(Boolean).length} palavra(s)`],
});
const gritar = (estado) => ({ texto: estado.texto.toUpperCase(), passos: ['gritar'] });

// 3) Decisão: função que devolve o NOME do próximo nó (aresta condicional).
const decidir = (estado) => (estado.texto.length > 10 ? 'gritar' : END);

// 4) Montagem do grafo.
export const grafo = new StateGraph(Estado)
  .addNode('normalizar', normalizar)
  .addNode('contar', contarPalavras)
  .addNode('gritar', gritar)
  .addEdge(START, 'normalizar') // começa aqui
  .addEdge('normalizar', 'contar') // aresta fixa
  .addConditionalEdges('contar', decidir, ['gritar', END]) // aresta condicional
  .addEdge('gritar', END)
  .compile();

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(await grafo.invoke({ texto: '  Olá Mundo   LangGraph  ' }));
  console.log(await grafo.invoke({ texto: ' Oi ' })); // curto: não passa por "gritar"
}
