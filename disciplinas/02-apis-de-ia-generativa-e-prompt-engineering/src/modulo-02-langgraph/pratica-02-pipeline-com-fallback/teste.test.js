import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { criarPipeline } from './index.js';

test('caminho feliz: devolve a resposta do modelo', async () => {
  const p = criarPipeline(new FakeListChatModel({ responses: ['olá!'] }));
  assert.equal((await p.invoke({ pergunta: 'oi' })).resposta, 'olá!');
});

test('pergunta vazia vai para o fallback sem chamar o modelo', async () => {
  const modeloQueExplode = { invoke: async () => { throw new Error('não deveria chamar'); } };
  const r = await criarPipeline(modeloQueExplode).invoke({ pergunta: '  ' });
  assert.match(r.resposta, /pergunta vazia/);
});

test('falha do modelo é capturada e cai no fallback', async () => {
  const modeloComFalha = { invoke: async () => { throw new Error('timeout'); } };
  const r = await criarPipeline(modeloComFalha).invoke({ pergunta: 'oi' });
  assert.match(r.resposta, /timeout/);
});
