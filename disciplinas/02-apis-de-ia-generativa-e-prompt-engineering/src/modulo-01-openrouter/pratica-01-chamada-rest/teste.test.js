import test from 'node:test';
import assert from 'node:assert/strict';
import { perguntar } from './index.js';

// Teste offline: trocamos o `fetch` por uma função falsa (injeção de dependência)
test('perguntar() monta a requisição e extrai a resposta', async () => {
  let corpoEnviado;
  const fetchFalso = async (_url, opcoes) => {
    corpoEnviado = JSON.parse(opcoes.body);
    return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }], usage: { total_tokens: 3 } }) };
  };
  const r = await perguntar('oi', { modelo: 'x/y', fetchImpl: fetchFalso });
  assert.equal(r.texto, 'ok');
  assert.equal(corpoEnviado.model, 'x/y');
  assert.equal(corpoEnviado.messages[1].content, 'oi');
});
