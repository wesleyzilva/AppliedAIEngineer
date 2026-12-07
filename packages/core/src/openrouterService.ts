/**
 * openrouterService.ts — Serviço que conversa com o OpenRouter.
 * =====================================================================
 * Esta classe é o "motor" reaproveitado por TODAS as práticas. Ela esconde
 * os detalhes do SDK e expõe um método simples:  generate(prompt)
 *
 * O que o OpenRouter faz por nós (gateway):
 *   1. `models`   → lista de modelos em ordem de preferência (fallback).
 *   2. `provider.sort` → escolhe o provedor mais barato, rápido ou de menor latência.
 * Ou seja: o roteamento inteligente acontece no OpenRouter, não no nosso código.
 *
 * Injeção de dependência: o `client` pode ser trocado por um falso (veja
 * simulatedClient.ts). É assim que testamos sem internet e sem gastar créditos.
 */
import { OpenRouter } from '@openrouter/sdk'
import type { ChatGenerationParams, ChatResponse } from '@openrouter/sdk/models'
import type { OpenRouterConfig } from './config.ts'
import { createLogger } from './logger.ts'

const log = createLogger('OpenRouterService')

/** Resultado simplificado devolvido às práticas. */
export type LLMResponse = {
    /** Modelo que REALMENTE respondeu (pode ser diferente do 1º da lista). */
    model: string
    content: string
    /** Tokens gastos (define o custo). Pode não vir em todos os provedores. */
    totalTokens?: number
}

/** O mínimo que precisamos do SDK: um objeto com `chat.send`. */
export type ChatClient = {
    chat: { send: (params: ChatGenerationParams) => Promise<ChatResponse> }
}

export class OpenRouterService {
    private client: ChatClient
    private config: OpenRouterConfig

    constructor(config: OpenRouterConfig, client?: ChatClient) {
        this.config = config
        // Sem cliente injetado, criamos o cliente real do SDK.
        this.client =
            client ??
            (new OpenRouter({
                apiKey: config.apiKey,
                httpReferer: config.httpReferer,
                xTitle: config.xTitle,
            }) as unknown as ChatClient)
    }

    async generate(prompt: string): Promise<LLMResponse> {
        log.step('Montando a requisição para o OpenRouter')
        log.info('Modelos candidatos (em ordem de preferência)', this.config.models)
        log.info(`Critério de escolha do provedor: ${this.config.provider.sort.by}`)
        log.why(
            'o OpenRouter tenta o 1º modelo da lista e, se ele falhar, passa para o próximo. ' +
                'O `sort` decide qual provedor atende cada modelo.',
        )

        const inicio = performance.now()
        const response = await this.client.chat.send({
            models: this.config.models,
            messages: [
                // system: regras do assistente. user: pergunta da pessoa.
                { role: 'system', content: this.config.systemPrompt },
                { role: 'user', content: prompt },
            ],
            stream: false, // false = espera a resposta completa de uma vez
            temperature: this.config.temperature,
            maxTokens: this.config.maxTokens,
            provider: this.config.provider as ChatGenerationParams['provider'],
        })
        const ms = Math.round(performance.now() - inicio)

        // O conteúdo vem em `choices[0].message.content`. Pode ser vazio, então protegemos.
        const raw = response.choices.at(0)?.message.content
        const content = typeof raw === 'string' ? raw : ''
        const totalTokens = response.usage?.totalTokens

        log.ok(`Resposta recebida em ${ms} ms do modelo "${response.model}"`)
        log.info(`Tokens usados: ${totalTokens ?? 'não informado'}`)

        return { model: response.model, content, totalTokens }
    }
}
