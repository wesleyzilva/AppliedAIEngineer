/**
 * Módulo 03 · Prática 03 — Cancelar consulta a partir da conversa
 * ------------------------------------------------------------------
 * Objetivo: juntar tudo do módulo num fluxo completo (LangGraph):
 *
 *   classificar ──cancelar──▶ cancelar_consulta → END
 *        └──outra──────────▶ responder_padrao  → END
 *
 * Ponto de atenção de SEGURANÇA: o LLM só DECIDE a intenção. Quem executa
 * a ação destrutiva (cancelar) é CÓDIGO NOSSO, determinístico, validando
 * o id da consulta. Nunca deixe o modelo "executar" ações sozinho.
 *
 * Rodar:  npm run m03:p03
 */
import { z } from 'zod';
import { StateGraph, Annotation, START, END } from '@langchain/langgraph';
import { criarModelo } from '../../compartilhado/modelo.js';
import { chamarJSON } from '../../compartilhado/json.js';

const Esquema = z.object({
  intencao: z.enum(['cancelar', 'outro']),
  consultaId: z.number().int().nullable(),
});

const Estado = Annotation.Root({
  mensagem: Annotation(),
  intencao: Annotation(),
  consultaId: Annotation(),
  resposta: Annotation(),
});

export function criarFluxo(modelo, agenda) {
  const classificar = async (estado) =>
    chamarJSON(
      modelo,
      [
        ['system', 'Responda SOMENTE JSON: {"intencao":"cancelar"|"outro","consultaId":número|null}. consultaId só se a pessoa citar o número.'],
        ['human', estado.mensagem],
      ],
      Esquema,
    );

  // Ação real: código determinístico, com validações.
  const cancelarConsulta = (estado) => {
    if (estado.consultaId === null) return { resposta: 'Qual o número da consulta que deseja cancelar?' };
    if (!agenda.has(estado.consultaId)) return { resposta: `Não encontrei a consulta ${estado.consultaId}.` };
    agenda.delete(estado.consultaId);
    return { resposta: `Consulta ${estado.consultaId} cancelada com sucesso.` };
  };

  const respostaPadrao = () => ({ resposta: 'Posso ajudar a cancelar uma consulta. Do que precisa?' });

  return new StateGraph(Estado)
    .addNode('classificar', classificar)
    .addNode('cancelar_consulta', cancelarConsulta)
    .addNode('responder_padrao', respostaPadrao)
    .addEdge(START, 'classificar')
    .addConditionalEdges('classificar', (e) => (e.intencao === 'cancelar' ? 'cancelar_consulta' : 'responder_padrao'), ['cancelar_consulta', 'responder_padrao'])
    .addEdge('cancelar_consulta', END)
    .addEdge('responder_padrao', END)
    .compile();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const agenda = new Map([[42, { medico: 'Dra. Ana' }]]);
  const fluxo = criarFluxo(criarModelo({ respostasOffline: ['{"intencao":"cancelar","consultaId":42}'] }), agenda);
  console.log((await fluxo.invoke({ mensagem: 'Cancela a consulta 42, por favor' })).resposta);
  console.log('Agenda agora:', [...agenda.keys()]);
}
