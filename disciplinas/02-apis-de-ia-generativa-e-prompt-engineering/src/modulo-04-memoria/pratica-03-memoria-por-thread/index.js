/**
 * Módulo 04 · Prática 03 — MEMÓRIA: armazenar e obter por thread
 * ------------------------------------------------------------------
 * Objetivo: fazer o chatbot LEMBRAR da conversa.
 *
 * LLMs são "sem memória": cada chamada começa do zero. Quem lembra é o
 * NOSSO programa, reenviando o histórico. No LangGraph isso é feito por um
 * CHECKPOINTER: ele salva o estado a cada passo, identificado por um
 * `thread_id` (uma conversa = um thread).
 *
 *   thread "ana"   → lembra só das mensagens da Ana
 *   thread "bruno" → conversa totalmente separada
 *
 * MemorySaver guarda em RAM (some ao reiniciar). Em produção use um
 * checkpointer persistente (SQLite/Postgres/Redis).
 *
 * Rodar:  npm run m04:p03
 */
import { StateGraph, MessagesAnnotation, MemorySaver, START, END } from '@langchain/langgraph';
import { criarModelo } from '../../compartilhado/modelo.js';

export function criarChat(modelo, checkpointer = new MemorySaver()) {
  // MessagesAnnotation já traz o campo `messages` com reducer que ACUMULA.
  const conversar = async (estado) => {
    const resposta = await modelo.invoke(estado.messages); // histórico inteiro vai ao modelo
    return { messages: [resposta] }; // o reducer anexa a resposta ao histórico
  };

  return new StateGraph(MessagesAnnotation)
    .addNode('conversar', conversar)
    .addEdge(START, 'conversar')
    .addEdge('conversar', END)
    .compile({ checkpointer });
}

/** Envia uma mensagem dentro de um thread e devolve a resposta. */
export async function falar(chat, threadId, texto) {
  const r = await chat.invoke(
    { messages: [['human', texto]] },
    { configurable: { thread_id: threadId } }, // ← a chave da memória
  );
  return r.messages.at(-1).content;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const chat = criarChat(criarModelo({ respostasOffline: ['Prazer, Ana!', 'Seu nome é Ana.', 'Não sei seu nome.'] }));
  console.log(await falar(chat, 'ana', 'Oi, me chamo Ana'));
  console.log(await falar(chat, 'ana', 'Qual é o meu nome?'));
  console.log(await falar(chat, 'bruno', 'Qual é o meu nome?')); // thread diferente
}
