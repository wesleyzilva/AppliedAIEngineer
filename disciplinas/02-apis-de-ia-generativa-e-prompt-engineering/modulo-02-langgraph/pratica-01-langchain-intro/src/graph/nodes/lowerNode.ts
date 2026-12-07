/**
 * lowerNode.ts — Nó que converte a mensagem para minúsculas.
 * Devolve DUAS atualizações no estado:
 *   - `output`   → o texto final (campo comum: substitui).
 *   - `messages` → uma AIMessage com a resposta (campo com reducer: é ANEXADA).
 */
import { AIMessage } from '@langchain/core/messages'
import { createLogger } from '@applied-ai/core'
import type { GraphState } from '../graph.ts'

const log = createLogger('lower')

export function createLowerNode() {
    return async (state: GraphState): Promise<Partial<GraphState>> => {
        log.step('Convertendo para minúsculas')
        const original = String(state.messages.at(-1)?.content ?? '')
        const output = original.toLowerCase()
        log.ok('Conversão concluída')
        return { output, messages: [new AIMessage(output)] }
    }
}
