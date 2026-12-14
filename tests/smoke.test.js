import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('prototype entry point and six-machine library exist', async () => {
  const [html, library] = await Promise.all([
    readFile(new URL('../index.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/app/library.ts', import.meta.url), 'utf8')
  ]);
  assert.match(html, /src="\/src\/main\.ts"/);
  assert.equal((library.match(/id: '/g) || []).length, 6);
});
