import test from 'node:test';
import assert from 'node:assert/strict';
import { MemorySaver } from '@langchain/langgraph';
import { AIMessage } from '@langchain/core/messages';
import { criarChat } from './index.js';

test('threads são isolados e o mesmo thread acumula histórico', async () => {
  // Modelo que responde com o NÚMERO de mensagens que recebeu (prova a memória)
  const contador = { invoke: async (msgs) => new AIMessage(String(msgs.length)) };
  const chat = criarChat(contador, new MemorySaver());
  const cfg = (t) => ({ configurable: { thread_id: t } });
  const h = (txt) => ({ messages: [['human', txt]] });

  assert.equal((await chat.invoke(h('a'), cfg('ana'))).messages.at(-1).content, '1');
  assert.equal((await chat.invoke(h('b'), cfg('ana'))).messages.at(-1).content, '3'); // 2 antigas + 1 nova
  assert.equal((await chat.invoke(h('c'), cfg('bruno'))).messages.at(-1).content, '1'); // thread novo
});
