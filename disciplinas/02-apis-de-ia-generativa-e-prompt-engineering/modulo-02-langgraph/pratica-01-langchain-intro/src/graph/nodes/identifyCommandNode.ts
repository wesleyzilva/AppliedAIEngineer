/**
 * identifyCommandNode.ts — 1º nó: descobre o que a pessoa quer.
 * Lê a ÚLTIMA mensagem e procura a palavra "upper" ou "lower".
 *
 * Padrão da disciplina: cada nó é criado por uma função `createXNode()`.
 * Isso permite injetar dependências (um serviço, um modelo) quando o nó precisar.
 */
import { createLogger } from '@applied-ai/core'
import type { GraphState } from '../graph.ts'

const log = createLogger('identify')

export function createIdentifyCommandNode() {
    // O nó recebe o ESTADO inteiro e devolve só o que quer ATUALIZAR.
    return async (state: GraphState): Promise<Partial<GraphState>> => {
        log.step('Lendo a última mensagem para identificar o comando')

        const last = state.messages.at(-1)
        const text = String(last?.content ?? '').toLowerCase()
        log.info(`Texto analisado: "${text}"`)

        let command: GraphState['command'] = 'unknown'
        if (text.includes('upper')) command = 'upper'
        else if (text.includes('lower')) command = 'lower'

        log.ok(`Comando identificado: ${command}`)
        log.why('o valor guardado em `command` é o que a aresta condicional lê para escolher o próximo nó.')
        return { command }
    }
}
