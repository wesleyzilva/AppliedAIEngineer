/**
 * Módulo 01 · Prática 02 — Comparando modelos pelo OpenRouter
 * ------------------------------------------------------------------
 * Objetivo: ver, na prática, a vantagem de um gateway: a MESMA pergunta
 * enviada a modelos diferentes mudando apenas o id do modelo.
 * Medimos latência (tempo) e tokens para comparar custo/benefício.
 *
 * Rodar:  npm run m01:p02
 */
import { temChave } from '../../compartilhado/modelo.js';
import { perguntar } from '../pratica-01-chamada-rest/index.js';

// Ids no formato "provedor/modelo". Veja a lista em https://openrouter.ai/models
export const MODELOS = ['openai/gpt-4o-mini', 'google/gemini-2.0-flash-001', 'meta-llama/llama-3.3-70b-instruct'];

/** Roda a pergunta em cada modelo e devolve uma tabela comparativa. */
export async function comparar(pergunta, modelos = MODELOS, perguntarImpl = perguntar) {
  const linhas = [];
  for (const modelo of modelos) {
    const inicio = performance.now();
    try {
      const { texto, tokens } = await perguntarImpl(pergunta, { modelo });
      linhas.push({
        modelo,
        'tempo (ms)': Math.round(performance.now() - inicio),
        'tokens saída': tokens?.completion_tokens ?? '-',
        'início da resposta': texto.slice(0, 50) + '…',
      });
    } catch (erro) {
      // Um modelo indisponível não deve derrubar a comparação inteira
      linhas.push({ modelo, 'tempo (ms)': '-', 'tokens saída': '-', 'início da resposta': `ERRO: ${erro.message.slice(0, 40)}` });
    }
  }
  return linhas;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!temChave()) {
    console.log('Defina OPENROUTER_API_KEY no arquivo .env para comparar modelos reais.');
    process.exit(0);
  }
  console.table(await comparar('Explique recursão em uma frase.'));
}
