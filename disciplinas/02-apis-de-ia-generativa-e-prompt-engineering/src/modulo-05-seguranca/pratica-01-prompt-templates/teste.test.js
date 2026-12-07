import test from 'node:test';
import assert from 'node:assert/strict';
import { templateTraducao } from './index.js';

test('o template preenche as variáveis nas mensagens certas', async () => {
  const msgs = await templateTraducao.formatMessages({ origem: 'português', destino: 'inglês', texto: 'oi' });
  assert.equal(msgs.length, 2);
  assert.match(msgs[0].content, /de português para inglês/);
  assert.equal(msgs[1].content, 'oi');
});
