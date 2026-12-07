/**
 * Módulo 01 · Prática 01 — Chamada REST ao OpenRouter (sem bibliotecas)
 * ------------------------------------------------------------------
 * Objetivo: entender o que existe "por baixo" de qualquer SDK.
 * Uma chamada a um LLM é só um POST HTTP com um JSON.
 *
 * Conceitos: endpoint /chat/completions, array de `messages`,
 * papéis (system | user | assistant), temperatura, uso de tokens.
 *
 * Rodar:  npm run m01:p01   (precisa de OPENROUTER_API_KEY; ver .env.example)
 */
import 'dotenv/config';
import { OPENROUTER_URL, MODELO_PADRAO, temChave } from '../../compartilhado/modelo.js';

/** Monta e envia a requisição. Exportada para ser testada/reutilizada. */
export async function perguntar(pergunta, { modelo = MODELO_PADRAO, fetchImpl = fetch } = {}) {
  const resposta = await fetchImpl(`${OPENROUTER_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      // A chave vai no cabeçalho Authorization (nunca no código-fonte!)
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelo,
      temperature: 0, // 0 = determinístico (bom para estudar)
      messages: [
        // system: define o "papel" e as regras do assistente
        { role: 'system', content: 'Você é um professor didático. Responda em até 3 frases.' },
        // user: a pergunta da pessoa
        { role: 'user', content: pergunta },
      ],
    }),
  });

  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}: ${await resposta.text()}`);
  const dados = await resposta.json();

  return {
    texto: dados.choices[0].message.content, // a resposta do modelo
    tokens: dados.usage, // prompt_tokens, completion_tokens, total_tokens
  };
}

// Só executa quando o arquivo é chamado direto (não quando importado por testes)
if (import.meta.url === `file://${process.argv[1]}`) {
  if (!temChave()) {
    console.log('Defina OPENROUTER_API_KEY no arquivo .env (copie de .env.example).');
    process.exit(0);
  }
  const { texto, tokens } = await perguntar('O que é um token em um LLM?');
  console.log(texto);
  console.log('\nTokens usados:', tokens);
}
