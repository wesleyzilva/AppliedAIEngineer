/**
 * Módulo 02 · Prática 03 — Expondo o grafo como Web API (Fastify)
 * ------------------------------------------------------------------
 * Objetivo: transformar o pipeline da prática 02 num serviço HTTP:
 *
 *   POST /chat   { "pergunta": "..." }  →  { "resposta": "..." }
 *   GET  /saude                          →  { "status": "ok" }
 *
 * Conceitos: separar "construir o app" de "ligar o servidor" permite testar
 * a API sem abrir porta de rede (fastify.inject).
 *
 * Rodar:  npm run m02:p03   (sobe em http://localhost:3000)
 *   curl -X POST localhost:3000/chat -H 'content-type: application/json' \
 *        -d '{"pergunta":"O que é LangGraph?"}'
 */
import Fastify from 'fastify';
import { criarModelo } from '../../compartilhado/modelo.js';
import { criarPipeline } from '../pratica-02-pipeline-com-fallback/index.js';

export function criarApp(pipeline) {
  const app = Fastify({ logger: false });

  app.get('/saude', async () => ({ status: 'ok' }));

  app.post(
    '/chat',
    {
      // Fastify valida o corpo automaticamente com JSON Schema
      schema: {
        body: {
          type: 'object',
          required: ['pergunta'],
          properties: { pergunta: { type: 'string', maxLength: 2000 } },
        },
      },
    },
    async (req) => {
      const { resposta } = await pipeline.invoke({ pergunta: req.body.pergunta });
      return { resposta };
    },
  );
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pipeline = criarPipeline(criarModelo({ respostasOffline: ['Resposta simulada da API.'] }));
  const app = criarApp(pipeline);
  await app.listen({ port: Number(process.env.PORT ?? 3000) });
  console.log('API no ar em http://localhost:3000  (Ctrl+C para parar)');
}
