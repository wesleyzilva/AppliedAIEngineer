/**
 * index.ts — Ponto de partida da prática.
 * =====================================================================
 * Liga as peças: configuração → serviço → servidor → porta de rede.
 *
 * COMO RODAR
 *   npm install           (uma vez, na raiz do repositório)
 *   cp .env.example .env  (opcional: coloque sua OPENROUTER_API_KEY)
 *   npm run dev           (sobe com --inspect e --watch)
 *
 * COMO TESTAR À MÃO
 *   curl localhost:3000/chat -H "Content-type: application/json" \
 *        --data '{"question": "What is rate limiting?"}'
 *
 * COMO DEPURAR (--inspect)
 *   O script `dev` abre o inspetor na porta 9229. No Chrome, abra
 *   chrome://inspect e clique em "inspect"; no VS Code, use a configuração
 *   "Attach (inspect 9229)". Coloque breakpoints em src/server.ts ou no
 *   serviço e faça uma chamada.
 */
import { OpenRouterService, createLogger, createSimulatedClient, hasApiKey } from '@applied-ai/core'
import { config } from './config.ts'
import { createServer } from './server.ts'

const log = createLogger('Main')

log.step('Iniciando o gateway de modelos')

// Com chave → cliente real do SDK. Sem chave → cliente simulado (offline).
let service: OpenRouterService
if (hasApiKey()) {
    log.ok('OPENROUTER_API_KEY encontrada: usando o OpenRouter de verdade')
    service = new OpenRouterService(config)
} else {
    log.warn('OPENROUTER_API_KEY ausente: usando respostas SIMULADAS')
    log.why('assim você estuda o fluxo sem gastar créditos; com a chave, nada no código muda.')
    service = new OpenRouterService(config, createSimulatedClient((p) => `Simulado: recebi ${p.messages.length} mensagens.`))
}

const app = createServer(service)
await app.listen({ port: config.port, host: '0.0.0.0' })
log.ok(`Servidor no ar em http://localhost:${config.port}  (POST /chat)`)

// Alternativa sem curl: descomente para chamar a rota assim que o servidor subir.
// const resposta = await app.inject({ method: 'POST', url: '/chat', body: { question: 'What is rate limiting?' } })
// log.info(`Status ${resposta.statusCode}`, resposta.json())
