import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { criarApp } from './index.js';
import { criarPipeline } from '../pratica-02-pipeline-com-fallback/index.js';

const app = criarApp(criarPipeline(new FakeListChatModel({ responses: ['pong'] })));

test('GET /saude', async () => {
  const r = await app.inject({ method: 'GET', url: '/saude' });
  assert.deepEqual(r.json(), { status: 'ok' });
});

test('POST /chat devolve a resposta do pipeline', async () => {
  const r = await app.inject({ method: 'POST', url: '/chat', payload: { pergunta: 'ping' } });
  assert.equal(r.statusCode, 200);
  assert.equal(r.json().resposta, 'pong');
});

test('POST /chat sem "pergunta" retorna 400 (validação do schema)', async () => {
  const r = await app.inject({ method: 'POST', url: '/chat', payload: {} });
  assert.equal(r.statusCode, 400);
});
