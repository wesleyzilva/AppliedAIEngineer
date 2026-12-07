/**
 * compartilhado/modelo.js
 * ------------------------------------------------------------------
 * Fábrica de modelos usada por TODAS as práticas da disciplina.
 *
 * Por que centralizar?
 *  - Trocar de provedor/modelo passa a ser mudar UMA linha (ou o .env).
 *  - Cada prática foca no conceito da aula, não em configuração.
 *
 * OpenRouter é um "gateway": uma única API (compatível com a da OpenAI)
 * que dá acesso a centenas de modelos de vários provedores. Por isso
 * usamos a classe ChatOpenAI apenas trocando a baseURL.
 *
 * MODO OFFLINE: se OPENROUTER_API_KEY não existir, devolvemos um modelo
 * FALSO que responde com as frases que a prática forneceu. Assim dá para
 * rodar, depurar e testar o fluxo sem gastar créditos.
 */
import 'dotenv/config';
import { ChatOpenAI } from '@langchain/openai';
import { FakeListChatModel } from '@langchain/core/utils/testing';

export const OPENROUTER_URL = 'https://openrouter.ai/api/v1';
export const MODELO_PADRAO = process.env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini';

/** true quando existe chave de API configurada. */
export const temChave = () => Boolean(process.env.OPENROUTER_API_KEY);

/**
 * Cria um modelo de chat.
 * @param {object} opcoes
 * @param {string} [opcoes.modelo]       id do modelo no OpenRouter (ex.: "openai/gpt-4o-mini")
 * @param {number} [opcoes.temperatura]  0 = respostas estáveis; 1+ = mais criativas
 * @param {string[]} [opcoes.respostasOffline] respostas usadas se não houver chave
 */
export function criarModelo({
  modelo = MODELO_PADRAO,
  temperatura = 0,
  respostasOffline = ['(resposta simulada: configure OPENROUTER_API_KEY para usar um modelo real)'],
} = {}) {
  if (!temChave()) {
    console.log('ℹ️  Sem OPENROUTER_API_KEY: usando modelo SIMULADO (offline).\n');
    return new FakeListChatModel({ responses: respostasOffline });
  }
  return new ChatOpenAI({
    model: modelo,
    temperature: temperatura,
    apiKey: process.env.OPENROUTER_API_KEY,
    configuration: { baseURL: OPENROUTER_URL },
  });
}
