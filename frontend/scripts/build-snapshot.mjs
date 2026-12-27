import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = join(ROOT, 'data');
const OUT_DIR = join(ROOT, 'frontend', 'src', 'generated');

const read = (name) => JSON.parse(readFileSync(join(DATA, name), 'utf8'));

// The source addresses are left out: the pages name the RBI table and do not link to it.
const { source_url: _url, sources: _sources, ...meta } = read('meta.json');
const schemes = [];
for (const r of read('rates.json')) {
  if (schemes.at(-1)?.id !== r.id) schemes.push({ id: r.id, name: r.name, rates: [] });
  schemes.at(-1).rates.push({ date: r.date, rate: r.rate });
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'snapshot.json'), `${JSON.stringify({ meta, dates: meta.dates, schemes }, null, 2)}\n`, 'utf8');
console.log(`[snapshot] wrote ${schemes.length} schemes on ${meta.dates.length} dates`);
