import test from 'node:test';
import assert from 'node:assert/strict';
import { grafo } from './index.js';

test('texto longo passa por todos os nós (reducer acumula passos)', async () => {
  const r = await grafo.invoke({ texto: '  Olá Mundo LangGraph ' });
  assert.equal(r.texto, 'OLÁ MUNDO LANGGRAPH');
  assert.deepEqual(r.passos, ['normalizar', 'contou 3 palavra(s)', 'gritar']);
});

test('texto curto termina antes de "gritar" (aresta condicional)', async () => {
  const r = await grafo.invoke({ texto: ' Oi ' });
  assert.equal(r.texto, 'oi');
  assert.equal(r.passos.includes('gritar'), false);
});
