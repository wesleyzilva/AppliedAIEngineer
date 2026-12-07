import test from 'node:test';
import assert from 'node:assert/strict';
import { montarPrompt, CATALOGO } from './index.js';

test('o prompt contém todos os títulos do catálogo (grounding)', () => {
  const p = montarPrompt();
  for (const f of CATALOGO) assert.ok(p.includes(f.titulo));
  assert.match(p, /APENAS/);
});
