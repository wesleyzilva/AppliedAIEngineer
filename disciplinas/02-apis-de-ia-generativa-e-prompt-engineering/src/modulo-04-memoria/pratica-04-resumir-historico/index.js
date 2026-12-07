/**
 * Módulo 04 · Prática 04 — Resumir o histórico de mensagens
 * ------------------------------------------------------------------
 * Problema: histórico cresce → custa mais tokens e estoura a janela de
 * contexto do modelo.
 * Solução: quando passar de um limite, o modelo RESUME as mensagens
 * antigas num parágrafo e mantemos só as últimas N inteiras.
 *
 *   [m1 m2 m3 m4 m5 m6]  --limite 4, manter 2-->  [resumo(m1..m4), m5, m6]
 *
 * Rodar:  npm run m04:p04
 */
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { criarModelo } from '../../compartilhado/modelo.js';

/**
 * @param {*} modelo
 * @param {Array} mensagens histórico completo
 * @param {{limite?: number, manter?: number}} opcoes
 */
export async function compactarHistorico(modelo, mensagens, { limite = 6, manter = 2 } = {}) {
  if (mensagens.length <= limite) return mensagens; // ainda cabe: não faz nada

  const antigas = mensagens.slice(0, -manter);
  const recentes = mensagens.slice(-manter);
  const texto = antigas.map((m) => `${m.getType()}: ${m.content}`).join('\n');

  const resumo = await modelo.invoke([
    ['system', 'Resuma a conversa abaixo em até 3 frases, preservando nomes e preferências.'],
    ['human', texto],
  ]);
  return [new SystemMessage(`Resumo da conversa até aqui: ${resumo.content}`), ...recentes];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const historico = Array.from({ length: 8 }, (_, i) => (i % 2 ? new AIMessage(`resposta ${i}`) : new HumanMessage(`pergunta ${i}`)));
  const modelo = criarModelo({ respostasOffline: ['A pessoa fez perguntas 0 a 5 e recebeu respostas.'] });
  const novo = await compactarHistorico(modelo, historico);
  console.log(`Antes: ${historico.length} mensagens | Depois: ${novo.length}`);
  console.log(novo[0].content);
}
