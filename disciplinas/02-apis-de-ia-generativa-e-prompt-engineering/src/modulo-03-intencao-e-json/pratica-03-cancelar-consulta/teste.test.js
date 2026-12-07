import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { criarFluxo } from './index.js';

const fluxoCom = (resposta, agenda) => criarFluxo(new FakeListChatModel({ responses: [resposta] }), agenda);

test('cancela a consulta existente', async () => {
  const agenda = new Map([[1, {}]]);
  const r = await fluxoCom('{"intencao":"cancelar","consultaId":1}', agenda).invoke({ mensagem: 'cancela 1' });
  assert.match(r.resposta, /cancelada/);
  assert.equal(agenda.size, 0);
});

test('id inexistente não altera a agenda', async () => {
  const agenda = new Map([[1, {}]]);
  const r = await fluxoCom('{"intencao":"cancelar","consultaId":99}', agenda).invoke({ mensagem: 'cancela 99' });
  assert.match(r.resposta, /Não encontrei/);
  assert.equal(agenda.size, 1);
});

test('sem número, pergunta qual consulta', async () => {
  const r = await fluxoCom('{"intencao":"cancelar","consultaId":null}', new Map()).invoke({ mensagem: 'cancela' });
  assert.match(r.resposta, /Qual o número/);
});

test('outra intenção não cancela nada', async () => {
  const agenda = new Map([[1, {}]]);
  await fluxoCom('{"intencao":"outro","consultaId":null}', agenda).invoke({ mensagem: 'bom dia' });
  assert.equal(agenda.size, 1);
});
