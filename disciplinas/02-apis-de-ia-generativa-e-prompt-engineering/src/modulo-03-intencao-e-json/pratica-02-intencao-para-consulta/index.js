/**
 * Módulo 03 · Prática 02 — Transformar INTENÇÃO em CONSULTA (extração de dados)
 * ------------------------------------------------------------------
 * Objetivo: depois de saber o que a pessoa quer (agendar), extrair OS DADOS
 * necessários: especialidade, data, período. Campos ausentes viram `null`
 * e o sistema pergunta o que falta — em vez de inventar.
 *
 * "Quero cardiologista amanhã de manhã"
 *   → { especialidade: "cardiologia", data: "amanhã", periodo: "manhã" }
 *
 * Rodar:  npm run m03:p02
 */
import { z } from 'zod';
import { criarModelo } from '../../compartilhado/modelo.js';
import { chamarJSON } from '../../compartilhado/json.js';

export const EsquemaConsulta = z.object({
  especialidade: z.string().nullable(),
  data: z.string().nullable(),
  periodo: z.enum(['manhã', 'tarde', 'noite']).nullable(),
});

const PROMPT = `Extraia os dados do pedido de consulta. Responda SOMENTE com JSON:
{"especialidade": string|null, "data": string|null, "periodo": "manhã"|"tarde"|"noite"|null}
Se a informação NÃO estiver na mensagem, use null. NUNCA invente valores.`;

export async function extrairConsulta(modelo, mensagem) {
  return chamarJSON(modelo, [['system', PROMPT], ['human', mensagem]], EsquemaConsulta);
}

/** Lista o que ainda falta perguntar ao usuário (regra de negócio, sem IA). */
export function camposFaltantes(consulta) {
  return Object.entries(consulta).filter(([, v]) => v === null).map(([k]) => k);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({ respostasOffline: ['{"especialidade":"cardiologia","data":"amanhã","periodo":null}'] });
  const consulta = await extrairConsulta(modelo, 'Quero um cardiologista amanhã');
  console.log(consulta, '→ falta perguntar:', camposFaltantes(consulta));
}
