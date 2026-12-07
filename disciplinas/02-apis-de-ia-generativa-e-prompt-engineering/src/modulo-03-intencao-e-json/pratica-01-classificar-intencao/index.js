/**
 * Módulo 03 · Prática 01 — Classificar a INTENÇÃO do usuário (JSON estruturado)
 * ------------------------------------------------------------------
 * Objetivo: transformar texto livre em uma decisão que o programa entende.
 * "quero ver meus agendamentos" → { intencao: "listar", confianca: 0.93 }
 *
 * Técnica: pedimos JSON ao modelo e VALIDAMOS com Zod (contrato).
 * Se a resposta fugir do contrato, chamarJSON() tenta de novo.
 *
 * Rodar:  npm run m03:p01
 */
import { z } from 'zod';
import { criarModelo } from '../../compartilhado/modelo.js';
import { chamarJSON } from '../../compartilhado/json.js';

// O contrato: só estas intenções são aceitas (enum = lista fechada).
export const EsquemaIntencao = z.object({
  intencao: z.enum(['agendar', 'listar', 'cancelar', 'outro']),
  confianca: z.number().min(0).max(1),
});

const PROMPT_SISTEMA = `Você classifica mensagens de um assistente de consultas médicas.
Responda SOMENTE com JSON no formato:
{"intencao": "agendar" | "listar" | "cancelar" | "outro", "confianca": número entre 0 e 1}
Use "outro" se a mensagem não tiver relação com consultas.`;

export async function classificarIntencao(modelo, mensagem) {
  return chamarJSON(
    modelo,
    [['system', PROMPT_SISTEMA], ['human', mensagem]],
    EsquemaIntencao,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({ respostasOffline: ['{"intencao":"cancelar","confianca":0.95}'] });
  console.log(await classificarIntencao(modelo, 'Preciso desmarcar minha consulta de sexta'));
}
