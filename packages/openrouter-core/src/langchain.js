/**
 * langchain.js — Modelo LangChain apontando para o OpenRouter.
 * =====================================================================
 * O LangChain já tem a classe ChatOpenAI. Como o OpenRouter fala o mesmo
 * "idioma" da OpenAI, basta trocar o endereço (baseURL) e usar a nossa chave.
 *
 * MODO SIMULADO: sem chave, devolvemos um modelo falso que responde com as
 * frases que você passar. Assim dá para estudar, depurar e testar sem gastar
 * créditos e sem internet. Com chave, o MESMO código usa o modelo real.
 */
import { ChatOpenAI } from '@langchain/openai';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { OPENROUTER_BASE_URL, modeloPadrao, chaveApi, temChave } from './config.js';

/**
 * @param {object} [opcoes]
 * @param {string} [opcoes.modelo]            id do modelo no OpenRouter
 * @param {number} [opcoes.temperatura]       0 = estável, 1 = mais variado
 * @param {string[]} [opcoes.respostasOffline] respostas do modelo simulado
 */
export function criarModelo({
  modelo = modeloPadrao(),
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
    apiKey: chaveApi(),
    configuration: { baseURL: OPENROUTER_BASE_URL },
  });
}
