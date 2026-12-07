/**
 * Módulo 04 · Prática 01 — Recomendador de filmes
 * ------------------------------------------------------------------
 * Objetivo: recomendar SOMENTE itens que existem no nosso catálogo.
 * Técnica: "grounding" — colocamos o catálogo dentro do prompt e
 * instruímos o modelo a não sair dele. Reduz alucinação.
 *
 * (Adaptação: os títulos das aulas falam de um recomendador; usamos
 *  filmes como domínio. Troque o catálogo para o domínio do seu projeto.)
 *
 * Rodar:  npm run m04:p01
 */
import { criarModelo } from '../../compartilhado/modelo.js';

export const CATALOGO = [
  { titulo: 'Matrix', generos: ['ficção científica', 'ação'] },
  { titulo: 'Interestelar', generos: ['ficção científica', 'drama'] },
  { titulo: 'Toy Story', generos: ['animação', 'comédia'] },
  { titulo: 'Clube da Luta', generos: ['drama', 'suspense'] },
];

export function montarPrompt(catalogo = CATALOGO) {
  const lista = catalogo.map((f) => `- ${f.titulo} (${f.generos.join(', ')})`).join('\n');
  return `Você recomenda filmes. Escolha APENAS filmes desta lista:\n${lista}\n` +
    'Se nenhum combinar, diga que não há opção no catálogo. Responda em 2 frases.';
}

export async function recomendar(modelo, pedido) {
  const r = await modelo.invoke([['system', montarPrompt()], ['human', pedido]]);
  return r.content;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({ respostasOffline: ['Recomendo Interestelar: ficção científica com drama emocionante.'] });
  console.log(await recomendar(modelo, 'Gosto de ficção científica com emoção'));
}
