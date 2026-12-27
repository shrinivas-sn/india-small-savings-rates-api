import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');

test('SSR renders key routes with real content and compact footer', async () => {
  const { render } = await import(pathToFileURL(join(FRONTEND, 'dist-ssr', 'entry-server.js')).href);
  const home = render('/', 'https://india-small-savings-rates-api.vercel.app');
  assert.ok(home.includes('Look up a rate'));
  assert.ok(home.includes('Public Provident Fund 1968') && home.includes('1 July 2026'));
  assert.ok(!home.includes('/openapi.json'));
  assert.ok(!home.includes('/llms.txt'));

  const about = render('/about', 'https://india-small-savings-rates-api.vercel.app');
  assert.ok(about.includes('Shrinivas Nemagoudar'));
  assert.ok(about.includes('contact@shrinivasn.com'));

  const status = render('/status', 'https://india-small-savings-rates-api.vercel.app');
  assert.ok(status.includes('time-deposit-5y'));
  assert.ok(status.includes('October to December 2026'));
  for (const route of ['/', '/status', '/about', '/docs']) {
    assert.ok(!/href="[^"]*rbi\.org/.test(render(route, 'https://india-small-savings-rates-api.vercel.app')), `${route} must not link to RBI`);
  }
});

test('about.json summary obeys length rules', () => {
  const about = JSON.parse(readFileSync(join(FRONTEND, 'src', 'content', 'about.json'), 'utf8'));
  assert.ok(about.summary.length >= 50 && about.summary.length <= 160);
});
