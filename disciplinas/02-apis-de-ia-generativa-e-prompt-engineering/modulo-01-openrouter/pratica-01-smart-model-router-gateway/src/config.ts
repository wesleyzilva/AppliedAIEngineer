/**
 * config.ts — Configuração desta prática.
 * =====================================================================
 * Aqui ficam as decisões específicas do gateway: quais modelos, qual
 * critério de roteamento, quão criativas devem ser as respostas.
 * O TIPO da configuração vem do pacote compartilhado (@applied-ai/core).
 *
 * Modelos ":free" não cobram créditos (úteis para estudar), mas têm limites
 * de uso e podem sair do ar. Se um deles falhar, troque por outro em
 * https://openrouter.ai/models
 */
import { readApiKey, type OpenRouterConfig } from '@applied-ai/core'

export const config: OpenRouterConfig & { port: number } = {
    apiKey: readApiKey(),
    httpReferer: 'http://pos-ia.com',
    xTitle: 'SmartModelRouterGateway',
    port: 3000,
    models: [
        // 1º da lista: o OpenRouter tenta este primeiro.
        'arcee-ai/trinity-large-preview:free',
        // 2º da lista: usado se o primeiro estiver indisponível (fallback).
        'nvidia/nemotron-3-nano-30b-a3b:free',
    ],
    temperature: 0.2, // baixo = respostas mais estáveis
    maxTokens: 100, // limite curto: barato e rápido para estudar
    systemPrompt: 'You are a helpful assistant.',
    provider: {
        sort: {
            // Troque para ver o roteamento mudar:
            //   'price'      → provedor mais barato
            //   'throughput' → provedor que gera mais tokens por segundo
            //   'latency'    → provedor que começa a responder mais cedo
            by: 'throughput',
            partition: 'none',
        },
    },
}
