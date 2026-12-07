import test from 'node:test'
import assert from 'node:assert/strict'
import { OpenRouterService, createSimulatedClient, setLogLevel } from '@applied-ai/core'
import { config } from '../src/config.ts'
import { createServer } from '../src/server.ts'

setLogLevel('silent') // testes sem barulho no terminal

// Monta um servidor com cliente simulado: nenhum teste depende da internet.
const build = (reply?: Parameters<typeof createSimulatedClient>[0], cfg = config) => {
    const client = createSimulatedClient(reply)
    return { app: createServer(new OpenRouterService(cfg, client)), client }
}

test('POST /chat devolve o modelo e o conteúdo gerado', async () => {
    const { app } = build(() => 'Rate limiting limita requisições por tempo.')
    const response = await app.inject({ method: 'POST', url: '/chat', body: { question: 'What is rate limiting?' } })

    assert.equal(response.statusCode, 200)
    const body = response.json()
    assert.equal(body.model, config.models[0]) // o simulado responde com o 1º modelo
    assert.match(body.content, /Rate limiting/)
})

test('o critério de roteamento do config chega ao OpenRouter (price)', async () => {
    const byPrice = { ...config, provider: { sort: { ...config.provider.sort, by: 'price' as const } } }
    const { app, client } = build(undefined, byPrice)
    await app.inject({ method: 'POST', url: '/chat', body: { question: 'What is rate limiting?' } })

    assert.deepEqual(client.calls[0]?.provider, { sort: { by: 'price', partition: 'none' } })
})

test('pergunta curta demais é rejeitada com 400 (validação do schema)', async () => {
    const { app, client } = build()
    const response = await app.inject({ method: 'POST', url: '/chat', body: { question: 'oi' } })

    assert.equal(response.statusCode, 400)
    assert.equal(client.calls.length, 0) // nem chegou a chamar o modelo
})

test('falha no OpenRouter vira HTTP 500 sem vazar detalhes', async () => {
    const quebrado = { chat: { send: async () => { throw new Error('chave inválida') } } }
    const app = createServer(new OpenRouterService(config, quebrado as never))
    const response = await app.inject({ method: 'POST', url: '/chat', body: { question: 'What is rate limiting?' } })

    assert.equal(response.statusCode, 500)
    assert.doesNotMatch(response.body, /chave inválida/)
})
