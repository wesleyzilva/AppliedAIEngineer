/**
 * config.ts — Tipos e leitura de configuração do OpenRouter.
 * =====================================================================
 * Cada prática monta o SEU objeto de configuração (modelos, temperatura,
 * prompt do sistema...) seguindo o tipo `OpenRouterConfig`. A chave da API
 * vem sempre do ambiente (.env), nunca do código-fonte.
 */

/** Critério que o OpenRouter usa para escolher entre provedores de um modelo. */
export type ProviderSort = 'price' | 'throughput' | 'latency'

export type OpenRouterConfig = {
    apiKey: string
    /** Identifica o seu app nas estatísticas do OpenRouter (opcional). */
    httpReferer: string
    xTitle: string
    /** Lista em ordem de preferência: se o 1º falhar, o OpenRouter tenta o próximo. */
    models: string[]
    /** 0 = respostas estáveis; valores maiores = mais variação. */
    temperature: number
    /** Limite de tokens da resposta (controla custo e tamanho). */
    maxTokens: number
    systemPrompt: string
    provider: {
        sort: { by: ProviderSort; partition: 'model' | 'none' }
    }
}

/**
 * Lê a chave do ambiente. Se não existir, devolve string vazia e quem chamou
 * decide o que fazer (as práticas passam a usar um cliente SIMULADO).
 */
export const readApiKey = (): string => process.env.OPENROUTER_API_KEY?.trim() ?? ''

/** `true` quando existe uma chave de API utilizável. */
export const hasApiKey = (): boolean => {
    const key = readApiKey()
    return key.length > 0 && key !== 'your-api-key'
}
