/**
 * Módulo 07 · Prática 01 — Modelos MULTIMODAIS (texto + imagem)
 * ------------------------------------------------------------------
 * Objetivo: enviar uma imagem junto com a pergunta.
 * Em vez de `content` ser uma string, ele vira uma LISTA de "partes":
 *   [{ type: 'text', ... }, { type: 'image_url', image_url: { url } }]
 * A URL pode ser um link público OU um data URL base64 (imagem local).
 *
 * Use um modelo com visão (ex.: openai/gpt-4o-mini, google/gemini-2.0-flash-001).
 *
 * Rodar:  npm run m07:p01
 */
import { readFile } from 'node:fs/promises';
import { HumanMessage } from '@langchain/core/messages';
import { criarModelo } from '../../compartilhado/modelo.js';

/** Converte um arquivo local em data URL base64. */
export async function arquivoParaDataUrl(caminho, mime = 'image/png') {
  const base64 = (await readFile(caminho)).toString('base64');
  return `data:${mime};base64,${base64}`;
}

/** Monta a mensagem multimodal. Função pura → testável sem chamar o modelo. */
export function mensagemComImagem(pergunta, urlDaImagem) {
  return new HumanMessage({
    content: [
      { type: 'text', text: pergunta },
      { type: 'image_url', image_url: { url: urlDaImagem } },
    ],
  });
}

export async function descreverImagem(modelo, url) {
  const r = await modelo.invoke([mensagemComImagem('Descreva esta imagem em uma frase.', url)]);
  return r.content;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const modelo = criarModelo({ modelo: 'openai/gpt-4o-mini', respostasOffline: ['Uma imagem de exemplo (resposta simulada).'] });
  console.log(await descreverImagem(modelo, 'https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png'));
}
