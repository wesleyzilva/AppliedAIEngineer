import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { criarGrafo } from './index.js';

// FakeListChatModel é um "modelo de mentira" que devolve respostas prontas.
test('pergunta válida passa por validar → responder', async () => {
  const grafo = criarGrafo(new FakeListChatModel({ responses: ['olá!'] }));
  const r = await grafo.invoke({ pergunta: 'oi' });
  assert.equal(r.resposta, 'olá!');
});

test('pergunta vazia vai para "recusar" e NÃO chama o modelo', async () => {
  const modeloQueNaoDeveSerChamado = { invoke: async () => { throw new Error('chamou!'); } };
  const r = await criarGrafo(modeloQueNaoDeveSerChamado).invoke({ pergunta: '  ' });
  assert.match(r.resposta, /vazia/);
});
