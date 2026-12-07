/**
 * cliente.js — Chamada REST ao OpenRouter, SEM bibliotecas.
 * =====================================================================
 * Uma chamada a um LLM é só um POST HTTP com um JSON. Ler este arquivo é
 * a melhor forma de entender o que SDKs como o LangChain fazem por baixo.
 *
 * O JSON enviado tem uma lista de `messages`, cada uma com um PAPEL:
 *   "system"    → regras de comportamento (escritas por você)
 *   "user"      → a pergunta da pessoa
 *   "assistant" → respostas anteriores do modelo
 *
 * A resposta traz o texto e os TOKENS gastos (tokens = pedaços de palavras;
 * é o que define o custo).
 */
import { OPENROUTER_BASE_URL, modeloPadrao, chaveApi } from './config.js';

/**
 * Envia mensagens ao modelo e devolve { texto, tokens }.
 *
 * @param {Array<{role:string, content:string}>} mensagens conversa a enviar
 * @param {object} [opcoes]
 * @param {string} [opcoes.modelo]       id do modelo (padrão: o do .env)
 * @param {number} [opcoes.temperatura]  0 = estável, 1 = mais variado
 * @param {Function} [opcoes.fetchImpl]  troque por uma função falsa nos testes
 */
export async function chatCompletion(
  mensagens,
  { modelo = modeloPadrao(), temperatura = 0, fetchImpl = fetch } = {},
) {
  // PASSO 1 — enviar a requisição
  const resposta = await fetchImpl(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      // A chave prova quem você é. NUNCA a escreva direto no código.
      Authorization: `Bearer ${chaveApi()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: modelo, temperature: temperatura, messages: mensagens }),
  });

  // PASSO 2 — conferir se deu certo (status HTTP 200-299)
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status}: ${await resposta.text()}`);
  }

  // PASSO 3 — ler o JSON e devolver só o que interessa
  const dados = await resposta.json();
  return {
    texto: dados.choices[0].message.content,
    tokens: dados.usage, // { prompt_tokens, completion_tokens, total_tokens }
  };
}
