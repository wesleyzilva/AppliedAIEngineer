import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { criarPipeline, validarSomenteLeitura } from './index.js';

const ok = async () => [{ x: 1 }];
const modelo = (...r) => new FakeListChatModel({ responses: r });

test('caminho feliz: planeja, gera, executa e analisa', async () => {
  const r = await criarPipeline(modelo('plano', 'MATCH (n) RETURN n', 'resposta'), ok).invoke({ pergunta: 'q' });
  assert.equal(r.resposta, 'resposta');
  assert.equal(r.tentativas, 0);
});

test('erro do executor dispara correção e depois sucesso', async () => {
  let chamadas = 0;
  const executor = async () => { if (chamadas++ === 0) throw new Error('rótulo errado'); return [{ x: 1 }]; };
  const r = await criarPipeline(modelo('plano', 'MATCH (a:Ruim) RETURN a', 'MATCH (a:Bom) RETURN a', 'final'), executor).invoke({ pergunta: 'q' });
  assert.equal(r.tentativas, 1);
  assert.equal(r.cypher, 'MATCH (a:Bom) RETURN a');
  assert.equal(r.resposta, 'final');
});

test('desiste após o limite de correções (sem loop infinito)', async () => {
  const sempreFalha = async () => { throw new Error('falha'); };
  const r = await criarPipeline(modelo('p', 'MATCH (a) RETURN a', 'MATCH (b) RETURN b', 'MATCH (c) RETURN c'), sempreFalha, 2).invoke({ pergunta: 'q' });
  assert.match(r.resposta, /Não consegui/);
  assert.equal(r.tentativas, 2);
});

test('consultas de escrita são bloqueadas antes de executar', async () => {
  assert.throws(() => validarSomenteLeitura('MATCH (n) DETACH DELETE n'), /bloqueada/);
  assert.throws(() => validarSomenteLeitura('CREATE (n:X)'), /MATCH/);
  assert.doesNotThrow(() => validarSomenteLeitura('MATCH (n) RETURN n LIMIT 5'));
});
