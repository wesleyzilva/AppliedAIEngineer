/**
 * simulatedClient.ts — Cliente FALSO do OpenRouter (modo offline).
 * =====================================================================
 * Para que serve?
 *   - Estudar o fluxo sem chave de API e sem gastar créditos.
 *   - Escrever testes rápidos e previsíveis (sem depender da internet).
 *
 * Ele devolve uma resposta no mesmo formato do SDK real, então o resto do
 * código não percebe a diferença. Também guarda as chamadas recebidas em
 * `calls`, para os testes conferirem o que foi enviado.
 */
import type { ChatGenerationParams, ChatResponse } from '@openrouter/sdk/models'
import type { ChatClient } from './openrouterService.ts'

export type SimulatedClient = ChatClient & {
    /** Todas as requisições que chegaram, na ordem. */
    calls: ChatGenerationParams[]
}

export function createSimulatedClient(
    reply: (params: ChatGenerationParams) => string = () => '(resposta simulada: configure OPENROUTER_API_KEY para usar um modelo real)',
): SimulatedClient {
    const calls: ChatGenerationParams[] = []
    return {
        calls,
        chat: {
            send: async (params) => {
                calls.push(params)
                // Fingimos que o 1º modelo da lista respondeu.
                const response = {
                    id: 'simulado',
                    object: 'chat.completion',
                    created: 0,
                    model: params.models?.[0] ?? params.model ?? 'modelo-simulado',
                    choices: [{ index: 0, finishReason: 'stop', message: { role: 'assistant', content: reply(params) } }],
                    usage: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
                }
                return response as unknown as ChatResponse
            },
        },
    }
}
