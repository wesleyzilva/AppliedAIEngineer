/**
 * Módulo 07 · Prática 02 — Monitoramento de aplicações com LangChain
 * ------------------------------------------------------------------
 * Objetivo: enxergar o que acontece dentro da aplicação — quantas chamadas,
 * quanto tempo, quantos tokens, quais erros. Sem isso, custo e qualidade
 * viram "caixa-preta".
 *
 * Mecanismo: CALLBACKS. O LangChain avisa um "ouvinte" em cada etapa
 * (início/fim/erro de uma chamada ao LLM). Ferramentas como LangSmith e
 * Langfuse são ouvintes prontos; aqui escrevemos o nosso para entender o
 * princípio.
 *
 * Rodar:  npm run m07:p02
 */
import { BaseCallbackHandler } from '@langchain/core/callbacks/base';
import { criarModelo } from '../../compartilhado/modelo.js';

export class MonitorDeLLM extends BaseCallbackHandler {
  name = 'MonitorDeLLM';

  constructor() {
    super();
    this.inicios = new Map(); // runId → instante de início
    this.metricas = { chamadas: 0, erros: 0, tokens: 0, latenciasMs: [] };
  }

  // Chat models disparam este evento ao iniciar...
  handleChatModelStart(_llm, _mensagens, runId) {
    this.inicios.set(runId, performance.now());
  }

  // ...e este ao terminar com sucesso.
  handleLLMEnd(saida, runId) {
    this.metricas.chamadas += 1;
    this.metricas.latenciasMs.push(Math.round(performance.now() - (this.inicios.get(runId) ?? performance.now())));
    // Nem todo provedor informa tokens; por isso o "?? 0".
    this.metricas.tokens += saida.llmOutput?.tokenUsage?.totalTokens ?? 0;
  }

  handleLLMError(_erro, runId) {
    this.metricas.erros += 1;
    this.inicios.delete(runId);
  }

  resumo() {
    const l = this.metricas.latenciasMs;
    return { ...this.metricas, latenciaMediaMs: l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0 };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const monitor = new MonitorDeLLM();
  const modelo = criarModelo({ respostasOffline: ['Resposta 1', 'Resposta 2'] });
  // `callbacks` por chamada: o monitor só observa o que passamos para ele.
  await modelo.invoke('Olá', { callbacks: [monitor] });
  await modelo.invoke('Tudo bem?', { callbacks: [monitor] });
  console.log(monitor.resumo());
}
