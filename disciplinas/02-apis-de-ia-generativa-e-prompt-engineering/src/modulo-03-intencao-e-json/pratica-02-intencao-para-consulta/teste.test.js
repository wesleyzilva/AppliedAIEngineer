import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { extrairConsulta, camposFaltantes } from './index.js';

test('campos ausentes ficam null e são listados como faltantes', async () => {
  const m = new FakeListChatModel({ responses: ['{"especialidade":"cardiologia","data":"amanhã","periodo":null}'] });
  const c = await extrairConsulta(m, 'cardiologista amanhã');
  assert.deepEqual(camposFaltantes(c), ['periodo']);
});

test('período fora do enum é rejeitado', async () => {
  const m = new FakeListChatModel({ responses: ['{"especialidade":null,"data":null,"periodo":"madrugada"}'] });
  await assert.rejects(() => extrairConsulta(m, 'x'), /inválida/);
});
