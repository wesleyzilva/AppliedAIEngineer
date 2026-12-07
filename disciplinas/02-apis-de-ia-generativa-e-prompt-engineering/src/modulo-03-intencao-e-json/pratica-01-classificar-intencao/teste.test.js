import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { classificarIntencao } from './index.js';

test('aceita JSON válido, mesmo cercado de texto/markdown', async () => {
  const m = new FakeListChatModel({ responses: ['Claro!\n```json\n{"intencao":"listar","confianca":0.8}\n```'] });
  assert.deepEqual(await classificarIntencao(m, 'ver consultas'), { intencao: 'listar', confianca: 0.8 });
});

test('tenta de novo quando a primeira resposta é inválida', async () => {
  const m = new FakeListChatModel({ responses: ['não sei', '{"intencao":"agendar","confianca":0.9}'] });
  assert.equal((await classificarIntencao(m, 'marcar')).intencao, 'agendar');
});

test('rejeita intenção fora da lista fechada', async () => {
  const m = new FakeListChatModel({ responses: ['{"intencao":"voar","confianca":1}'] });
  await assert.rejects(() => classificarIntencao(m, 'x'), /inválida/);
});
