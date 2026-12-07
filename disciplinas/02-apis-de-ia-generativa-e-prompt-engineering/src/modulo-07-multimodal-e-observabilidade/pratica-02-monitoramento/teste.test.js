import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { MonitorDeLLM } from './index.js';

test('o monitor conta chamadas e registra latência', async () => {
  const monitor = new MonitorDeLLM();
  const modelo = new FakeListChatModel({ responses: ['a', 'b'] });
  await modelo.invoke('1', { callbacks: [monitor] });
  await modelo.invoke('2', { callbacks: [monitor] });
  const r = monitor.resumo();
  assert.equal(r.chamadas, 2);
  assert.equal(r.erros, 0);
  assert.equal(r.latenciasMs.length, 2);
});

test('o monitor conta erros', async () => {
  const monitor = new MonitorDeLLM();
  const modelo = new FakeListChatModel({ responses: ['a'], emitCustomEvent: false });
  modelo._generate = async () => { throw new Error('boom'); };
  await assert.rejects(() => modelo.invoke('x', { callbacks: [monitor] }));
  assert.equal(monitor.resumo().erros, 1);
});
