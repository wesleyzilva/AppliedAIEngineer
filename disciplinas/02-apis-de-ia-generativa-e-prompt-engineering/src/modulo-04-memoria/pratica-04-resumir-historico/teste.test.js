import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { HumanMessage } from '@langchain/core/messages';
import { compactarHistorico } from './index.js';

const msgs = (n) => Array.from({ length: n }, (_, i) => new HumanMessage(`m${i}`));

test('abaixo do limite, devolve o histórico intacto', async () => {
  const h = msgs(3);
  assert.equal(await compactarHistorico(new FakeListChatModel({ responses: ['x'] }), h), h);
});

test('acima do limite: 1 resumo + últimas N mensagens', async () => {
  const r = await compactarHistorico(new FakeListChatModel({ responses: ['RESUMO'] }), msgs(8), { limite: 6, manter: 2 });
  assert.equal(r.length, 3);
  assert.match(r[0].content, /RESUMO/);
  assert.equal(r.at(-1).content, 'm7');
});
