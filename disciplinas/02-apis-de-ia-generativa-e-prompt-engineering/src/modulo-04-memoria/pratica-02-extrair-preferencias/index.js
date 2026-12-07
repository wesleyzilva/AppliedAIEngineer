/**
 * Módulo 04 · Prática 02 — Extrair PREFERÊNCIAS do usuário
 * ------------------------------------------------------------------
 * Objetivo: transformar frases soltas em um PERFIL estruturado que
 * persiste entre mensagens.
 *   "adoro ficção científica mas odeio terror" →
 *   { gostos: ["ficção científica"], evitar: ["terror"] }
 *
 * Detalhe importante: o perfil é MESCLADO (merge) a cada mensagem, sem
 * duplicar itens — a pessoa vai revelando preferências aos poucos.
 *
 * Rodar:  npm run m04:p02
 */
import { z } from 'zod';
import { criarModelo } from '../../compartilhado/modelo.js';
import { chamarJSON } from '../../compartilhado/json.js';

export const EsquemaPreferencias = z.object({
  gostos: z.array(z.string()),
  evitar: z.array(z.string()),
});

const PROMPT = `Extraia preferências de filmes da mensagem. Responda SOMENTE JSON:
{"gostos": string[], "evitar": string[]}. Use listas vazias se não houver nada.`;

export async function extrairPreferencias(modelo, mensagem) {
  return chamarJSON(modelo, [['system', PROMPT], ['human', mensagem]], EsquemaPreferencias);
}

/** União sem duplicatas (case-insensitive). Função pura = fácil de testar. */
export function mesclar(perfil, novo) {
  const uniao = (a, b) => [...new Map([...a, ...b].map((x) => [x.toLowerCase(), x])).values()];
  return { gostos: uniao(perfil.gostos, novo.gostos), evitar: uniao(perfil.evitar, novo.evitar) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({
    respostasOffline: ['{"gostos":["ficção científica"],"evitar":["terror"]}', '{"gostos":["Ficção Científica","drama"],"evitar":[]}'],
  });
  let perfil = { gostos: [], evitar: [] };
  for (const msg of ['Adoro ficção científica, odeio terror', 'Também curto drama']) {
    perfil = mesclar(perfil, await extrairPreferencias(modelo, msg));
  }
  console.log(perfil);
}
