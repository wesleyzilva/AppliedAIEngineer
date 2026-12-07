/**
 * upperNode.ts — Nó que converte a mensagem para MAIÚSCULAS.
 * Devolve DUAS atualizações no estado:
 *   - `output`   → o texto final (campo comum: substitui).
 *   - `messages` → uma AIMessage com a resposta (campo com reducer: é ANEXADA).
 */
import { AIMessage } from '@langchain/core/messages'
import { createLogger } from '@applied-ai/core'
import type { GraphState } from '../graph.ts'

const log = createLogger('upper')

export function createUpperNode() {
    return async (state: GraphState): Promise<Partial<GraphState>> => {
        log.step('Convertendo para MAIÚSCULAS')
        const original = String(state.messages.at(-1)?.content ?? '')
        const output = original.toUpperCase()
        log.ok('Conversão concluída')
        return { output, messages: [new AIMessage(output)] }
    }
}
