/**
 * unknownNode.ts — Nó de FALLBACK: roda quando nenhum comando foi reconhecido.
 * Sempre tenha um caminho para o "não entendi": evita respostas vazias ou erros.
 */
import { AIMessage } from '@langchain/core/messages'
import { createLogger } from '@applied-ai/core'
import type { GraphState } from '../graph.ts'

const log = createLogger('unknown')

export function createUnknownNode() {
    return async (_state: GraphState): Promise<Partial<GraphState>> => {
        log.warn('Nenhum comando reconhecido: usando a resposta padrão')
        const output = "Unknown command. Try 'make this uppercase' or 'convert to lowercase'"
        return { output, messages: [new AIMessage(output)] }
    }
}
