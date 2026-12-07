/**
 * compartilhado/json.js
 * ------------------------------------------------------------------
 * Pede ao modelo uma resposta em JSON, valida com Zod e tenta de novo
 * se vier inválida. É a técnica central do Módulo 03 e reaparece nos
 * módulos 04, 05 e 06.
 *
 * Por que validar? Modelos de linguagem PROBABILÍSTICOS podem devolver
 * texto extra ("Claro! Aqui está o JSON: ..."), campos faltando ou tipos
 * errados. Nunca confie na saída sem validar.
 */

/** Extrai o primeiro objeto JSON de um texto (remove cercas ```json). */
export function extrairJSON(texto) {
  const limpo = String(texto).replace(/```json|```/gi, '').trim();
  const inicio = limpo.indexOf('{');
  const fim = limpo.lastIndexOf('}');
  if (inicio === -1 || fim === -1) throw new Error('Nenhum JSON encontrado na resposta.');
  return JSON.parse(limpo.slice(inicio, fim + 1));
}

/**
 * @param {import('@langchain/core/language_models/chat_models').BaseChatModel} modelo
 * @param {Array|string} mensagens  entrada para o modelo
 * @param {import('zod').ZodTypeAny} esquema  contrato esperado
 * @param {number} tentativas  quantas vezes tentar antes de desistir
 */
export async function chamarJSON(modelo, mensagens, esquema, tentativas = 2) {
  let ultimoErro;
  for (let i = 1; i <= tentativas; i++) {
    const resposta = await modelo.invoke(mensagens);
    try {
      return esquema.parse(extrairJSON(resposta.content)); // valida o contrato
    } catch (erro) {
      ultimoErro = erro; // guardamos e tentamos de novo
    }
  }
  throw new Error(`Resposta inválida após ${tentativas} tentativas: ${ultimoErro.message}`);
}
