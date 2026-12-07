/**
 * Módulo 05 · Prática 01 — Prompt Templates
 * ------------------------------------------------------------------
 * Objetivo: parar de montar prompts concatenando strings.
 * Um TEMPLATE separa o que é INSTRUÇÃO (fixo, escrito por nós) do que é
 * DADO (variável, vem do usuário). Benefícios: reuso, versionamento,
 * teste — e é a base da defesa contra injection (prática 02).
 *
 * Rodar:  npm run m05:p01
 */
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { criarModelo } from '../../compartilhado/modelo.js';

// {variaveis} entre chaves são preenchidas na hora de usar.
export const templateTraducao = ChatPromptTemplate.fromMessages([
  ['system', 'Você é um tradutor profissional. Traduza o texto do usuário de {origem} para {destino}. Responda apenas com a tradução.'],
  ['human', '{texto}'],
]);

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({ respostasOffline: ['Good morning, world!'] });
  // template.pipe(modelo) cria uma "chain": preenche o template e chama o modelo.
  const chain = templateTraducao.pipe(modelo);
  const r = await chain.invoke({ origem: 'português', destino: 'inglês', texto: 'Bom dia, mundo!' });
  console.log(r.content);
}
