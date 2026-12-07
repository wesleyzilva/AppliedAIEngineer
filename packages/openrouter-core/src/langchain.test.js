import test from 'node:test';
import assert from 'node:assert/strict';
import { criarModelo } from './langchain.js';

test('sem chave, criarModelo devolve o modelo simulado', async () => {
  const guardada = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  const r = await criarModelo({ respostasOffline: ['olá'] }).invoke('oi');
  assert.equal(r.content, 'olá');
  if (guardada) process.env.OPENROUTER_API_KEY = guardada;
});
