/**
 * factory.ts — Exporta o grafo para o LangGraph Studio.
 * =====================================================================
 * O arquivo langgraph.json aponta para `graph` daqui. Com
 *   npm run langgraph:serve
 * o Studio abre uma interface visual onde você VÊ o grafo, executa passo a
 * passo e inspeciona o estado a cada nó. Excelente para depurar.
 */
import { buildGraph } from './graph.ts'

export const graph = async () => buildGraph()
