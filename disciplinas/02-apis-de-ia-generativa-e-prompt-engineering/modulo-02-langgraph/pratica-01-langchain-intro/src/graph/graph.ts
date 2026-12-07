/**
 * graph.ts — Definição do grafo (o "fluxograma executável").
 * =====================================================================
 * Esta prática NÃO usa IA de propósito: o objetivo é entender a MECÂNICA do
 * LangGraph com um fluxo que você consegue prever e testar. Depois, trocar
 * um nó por uma chamada ao modelo é trivial (veja o módulo 03).
 *
 * O GRAFO
 *
 *                    ┌──▶ upper   ──┐
 *   START ─▶ identify├──▶ lower   ──┼──▶ END
 *                    └──▶ unknown ──┘
 *
 * OS 4 CONCEITOS
 *   ESTADO      = a "prancheta" compartilhada (GraphState, definido abaixo).
 *   NÓ          = função que lê o estado e devolve SÓ o que quer mudar.
 *   ARESTA      = seta fixa entre dois nós (addEdge).
 *   CONDICIONAL = seta que escolhe o destino olhando o estado (addConditionalEdges).
 */
import { StateGraph, START, END, MessagesZodMeta } from '@langchain/langgraph'
import { withLangGraph } from '@langchain/langgraph/zod'
import type { BaseMessage } from '@langchain/core/messages'
import { z } from 'zod/v3'

import { createIdentifyCommandNode } from './nodes/identifyCommandNode.ts'
import { createUpperNode } from './nodes/upperNode.ts'
import { createLowerNode } from './nodes/lowerNode.ts'
import { createUnknownNode } from './nodes/unknownNode.ts'

// ---------------------------------------------------------------------
// PASSO 1 — O ESTADO: quais campos viajam pelo grafo.
// ---------------------------------------------------------------------
const GraphStateSchema = z.object({
    // `messages` é especial: o MessagesZodMeta define um REDUCER que ACUMULA
    // as mensagens (nova mensagem é anexada, não substitui as antigas).
    messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),

    // Campos comuns: o valor novo SUBSTITUI o antigo. `optional` porque
    // começam vazios e são preenchidos ao longo do caminho.
    command: z.enum(['upper', 'lower', 'unknown']).optional(),
    output: z.string().optional(),
})

export type GraphState = z.infer<typeof GraphStateSchema>

export function buildGraph() {
    // -----------------------------------------------------------------
    // PASSO 2 — Montar o grafo: registrar nós e ligar com setas.
    // -----------------------------------------------------------------
    const workflow = new StateGraph({ stateSchema: GraphStateSchema })
        .addNode('identify', createIdentifyCommandNode())
        .addNode('upper', createUpperNode())
        .addNode('lower', createLowerNode())
        .addNode('unknown', createUnknownNode())

        // O grafo sempre COMEÇA no nó "identify".
        .addEdge(START, 'identify')

        // Aresta CONDICIONAL: a função devolve o NOME do próximo nó.
        .addConditionalEdges('identify', (state: GraphState): string => state.command ?? 'unknown')

        // Todos os caminhos terminam aqui.
        .addEdge('upper', END)
        .addEdge('lower', END)
        .addEdge('unknown', END)

    // "Compilar" valida o desenho e devolve o grafo pronto para `.invoke()`.
    return workflow.compile()
}
