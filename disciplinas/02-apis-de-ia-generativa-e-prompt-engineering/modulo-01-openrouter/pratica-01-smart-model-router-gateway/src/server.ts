/**
 * server.ts — A API HTTP (Fastify).
 * =====================================================================
 * Rota única:  POST /chat   { "question": "..." }
 *
 * Padrão `createServer(service)`: o servidor RECEBE o serviço pronto em vez
 * de criá-lo. Assim os testes injetam um serviço simulado e usam
 * `app.inject()` — que chama a rota SEM abrir porta de rede.
 */
import Fastify from 'fastify'
import { createLogger, type OpenRouterService } from '@applied-ai/core'

const log = createLogger('Server')

export const createServer = (service: OpenRouterService) => {
    // `logger: false` desliga o log automático do Fastify: usamos os nossos, explicativos.
    const app = Fastify({ logger: false })

    app.post(
        '/chat',
        {
            // O Fastify valida o corpo ANTES de chamar o handler. Se falhar → HTTP 400.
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
                const response = await service.generate(question)
                log.ok('Resposta enviada ao cliente')
                return reply.send(response)
            } catch (error) {
                log.error('Falha ao consultar o OpenRouter', error instanceof Error ? error.message : error)
                log.why('um erro 500 diz ao cliente que o problema foi do servidor, sem expor detalhes internos.')
                return reply.code(500).send({ error: 'Não foi possível gerar a resposta agora.' })
            }
        },
    )

    return app
}
