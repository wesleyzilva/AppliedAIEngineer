import test from 'node:test';
import assert from 'node:assert/strict';
import { mesclar } from './index.js';

test('mesclar une sem duplicar (ignora maiúsculas)', () => {
  const r = mesclar({ gostos: ['drama'], evitar: ['terror'] }, { gostos: ['Drama', 'comédia'], evitar: [] });
  assert.deepEqual(r, { gostos: ['Drama', 'comédia'], evitar: ['terror'] });
});
