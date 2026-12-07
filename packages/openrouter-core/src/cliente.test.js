import test from 'node:test';
import assert from 'node:assert/strict';
import { chatCompletion } from './cliente.js';

// Teste offline: trocamos o `fetch` por uma função falsa.
test('chatCompletion monta a requisição e extrai texto e tokens', async () => {
  let enviado;
  const fetchFalso = async (url, opcoes) => {
    enviado = { url, corpo: JSON.parse(opcoes.body) };
    return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }], usage: { total_tokens: 3 } }) };
  };
  const r = await chatCompletion([{ role: 'user', content: 'oi' }], { modelo: 'x/y', fetchImpl: fetchFalso });
  assert.equal(r.texto, 'ok');
  assert.equal(r.tokens.total_tokens, 3);
  assert.match(enviado.url, /chat\/completions$/);
  assert.equal(enviado.corpo.model, 'x/y');
});

test('chatCompletion lança erro quando a API responde com falha', async () => {
  const fetchFalso = async () => ({ ok: false, status: 401, text: async () => 'sem permissão' });
  await assert.rejects(() => chatCompletion([], { fetchImpl: fetchFalso }), /401/);
});
