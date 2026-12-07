/**
 * server.ts — Expõe o grafo como Web API (Fastify).
 * =====================================================================
 * POST /chat  { "question": "make this UPPER please" }  →  texto transformado
 *
 * O grafo é construído UMA vez (ao carregar o módulo) e reaproveitado em todas
 * as requisições; cada `.invoke()` começa com um estado novo.
 */
import Fastify from 'fastify'
import { HumanMessage } from '@langchain/core/messages'
import { createLogger } from '@applied-ai/core'
import { buildGraph } from './graph/graph.ts'

const log = createLogger('Server')
const graph = buildGraph()

export const createServer = () => {
    const app = Fastify({ logger: false })

    app.post(
        '/chat',
        {
            schema: {
                body: {
                    type: 'object',
                    required: ['question'],
                    properties: { question: { type: 'string', minLength: 5 } },
                },
            },
        },
        async (request, reply) => {
            const { question } = request.body as { question: string }
            log.step(`Pergunta recebida: "${question}"`)
            try {
                // Entrada do grafo = estado inicial. Só `messages` é obrigatório.
                const result = await graph.invoke({ messages: [new HumanMessage(question)] })
                log.ok('Grafo executado até o END')
                return reply.send(result.output)
            } catch (error) {
                log.error('Erro ao executar o grafo', error instanceof Error ? error.message : error)
                return reply.code(500).send({ error: 'Erro ao processar a mensagem.' })
            }
        },
    )

    return app
}
