/**
 * index.ts — Ponto de partida da prática.
 * =====================================================================
 * COMO RODAR
 *   npm install            (uma vez, na raiz do repositório)
 *   npm run dev            (sobe com --inspect e --watch)
 *
 * COMO TESTAR À MÃO
 *   curl localhost:3000/chat -H "Content-type: application/json" \
 *        --data '{"question": "make THIS message UPPER please"}'
 *
 * COMO DEPURAR (--inspect)
 *   Abra chrome://inspect → "inspect" e ponha um breakpoint em qualquer nó
 *   (src/graph/nodes/*.ts). Cada requisição passa por eles na ordem do grafo.
 *
 * VER O GRAFO NO STUDIO
 *   npm run langgraph:serve
 */
import { createLogger } from '@applied-ai/core'
import { createServer } from './server.ts'

const log = createLogger('Main')
log.step('Iniciando a API do grafo LangGraph')

const app = createServer()
await app.listen({ port: 3000, host: '0.0.0.0' })
log.ok('Servidor no ar em http://localhost:3000  (POST /chat)')
