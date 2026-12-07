import test from 'node:test'
import assert from 'node:assert/strict'
import { OpenRouterService, createSimulatedClient, setLogLevel, type OpenRouterConfig } from '../src/index.ts'

setLogLevel('silent') // testes sem barulho no terminal

const config: OpenRouterConfig = {
    apiKey: 'teste',
    httpReferer: 'http://localhost',
    xTitle: 'teste',
    models: ['modelo/a', 'modelo/b'],
    temperature: 0.2,
    maxTokens: 50,
    systemPrompt: 'Seja breve.',
    provider: { sort: { by: 'price', partition: 'none' } },
}

test('generate() envia modelos, papéis e provider.sort do config', async () => {
    const client = createSimulatedClient(() => 'olá')
    const service = new OpenRouterService(config, client)

    const result = await service.generate('Oi, tudo bem?')

    assert.equal(result.content, 'olá')
    assert.equal(result.model, 'modelo/a') // o simulado responde com o 1º da lista
    assert.equal(result.totalTokens, 2)

    const sent = client.calls[0]!
    assert.deepEqual(sent.models, ['modelo/a', 'modelo/b'])
    assert.equal(sent.messages[0]?.role, 'system')
    assert.equal(sent.messages[1]?.role, 'user')
    assert.equal(sent.temperature, 0.2)
    assert.equal(sent.maxTokens, 50)
})

test('generate() propaga o erro do cliente (quem chama decide o que fazer)', async () => {
    const client = { chat: { send: async () => { throw new Error('sem créditos') } } }
    const service = new OpenRouterService(config, client as never)
    await assert.rejects(() => service.generate('oi'), /sem créditos/)
})
