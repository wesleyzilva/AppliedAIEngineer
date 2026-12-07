import test from 'node:test'
import assert from 'node:assert/strict'
import { setLogLevel } from '@applied-ai/core'
import { createServer } from '../src/server.ts'

setLogLevel('silent') // testes sem barulho no terminal

const chat = async (question: string) => {
    const app = createServer()
    return app.inject({ method: 'POST', url: '/chat', body: { question } })
}

test('comando "upper" converte a mensagem para MAIÚSCULAS', async () => {
    const msg = 'make THis message UPPER please!'
    const response = await chat(msg)
    assert.equal(response.statusCode, 200)
    assert.equal(response.body, msg.toUpperCase())
})

test('comando "lower" converte a mensagem para minúsculas', async () => {
    const msg = 'MAKE THIS MESSAGE LOWER PLEASE!'
    const response = await chat(msg)
    assert.equal(response.statusCode, 200)
    assert.equal(response.body, msg.toLowerCase())
})

test('sem comando reconhecido, cai no nó de fallback "unknown"', async () => {
    const response = await chat('HEY THERE!')
    assert.equal(response.statusCode, 200)
    assert.match(response.body, /Unknown command/)
})

test('pergunta curta demais é rejeitada com 400', async () => {
    const response = await chat('oi')
    assert.equal(response.statusCode, 400)
})
