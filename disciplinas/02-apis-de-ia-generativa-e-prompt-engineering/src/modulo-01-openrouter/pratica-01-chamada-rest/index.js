/**
 * MÓDULO 01 · PRÁTICA 01 — Sua primeira chamada ao OpenRouter
 * =====================================================================
 * O QUE É O OPENROUTER?
 *   Um "porteiro" único para vários modelos de IA (OpenAI, Google, Meta...).
 *   Você manda UMA requisição HTTP e escolhe o modelo pelo nome.
 *
 * O QUE VOCÊ VAI APRENDER
 *   1. Uma chamada a um LLM é só um POST com um JSON.
 *   2. O JSON tem uma lista de `messages` com PAPÉIS: system, user, assistant.
 *   3. A resposta traz o texto e os TOKENS gastos (o que define o custo).
 *
 * ARQUITETURA REAPROVEITÁVEL
 *   O código que fala com o OpenRouter NÃO está aqui: está no pacote
 *   compartilhado  packages/openrouter-core  (leia o arquivo cliente.js,
 *   que explica cada passo da chamada). Esta prática só USA o pacote —
 *   e as próximas também usarão.
 *
 * COMO RODAR
 *   1) cp .env.example .env   e preencha OPENROUTER_API_KEY
 *   2) npm run m01:p01
 */
import { chatCompletion, temChave } from '@applied-ai/openrouter-core';

/** Faz uma pergunta ao modelo. Aceita `opcoes` para trocar modelo ou fetch (testes). */
export function perguntar(pergunta, opcoes) {
  return chatCompletion(
    [
      // system: as regras do assistente (você escreve)
      { role: 'system', content: 'Você é um professor didático. Responda em até 3 frases.' },
      // user: a pergunta da pessoa
      { role: 'user', content: pergunta },
    ],
    opcoes,
  );
}

// Este bloco só roda quando você executa o arquivo direto (não nos testes).
if (import.meta.url === `file://${process.argv[1]}`) {
  if (!temChave()) {
    console.log('Falta a chave. Copie .env.example para .env e preencha OPENROUTER_API_KEY.');
    process.exit(0);
  }
  const { texto, tokens } = await perguntar('O que é um token em um LLM?');
  console.log('Resposta:', texto);
  console.log('Tokens usados:', tokens);
}
