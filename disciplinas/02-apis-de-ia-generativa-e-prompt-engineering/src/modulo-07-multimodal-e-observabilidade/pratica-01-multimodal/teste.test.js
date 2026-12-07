import test from 'node:test';
import assert from 'node:assert/strict';
import { mensagemComImagem } from './index.js';

test('mensagem multimodal tem parte de texto e parte de imagem', () => {
  const m = mensagemComImagem('o que é?', 'https://exemplo.com/a.png');
  assert.equal(m.content[0].type, 'text');
  assert.equal(m.content[1].image_url.url, 'https://exemplo.com/a.png');
});
