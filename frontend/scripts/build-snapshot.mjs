import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = join(ROOT, 'data');
const OUT_DIR = join(ROOT, 'frontend', 'src', 'generated');

const read = (name) => JSON.parse(readFileSync(join(DATA, name), 'utf8'));

const meta = read('meta.json');
const articles = read('articles.json');

const COMMON = ['19', '22', '52', '54', '55', '65', '75', '113', '116(a)', '116(b)', '136', '137'];
const entries = articles.flatMap((a) => a.entries);
const common = COMMON.map((ref) => {
  const e = entries.find((x) => x.ref === ref);
  return { ref, note: e.plain_note, period: e.period.text, from: e.time_begins };
});
const parts = [];
for (const a of articles) {
  const last = parts.at(-1);
  if (last && last.division === a.division && last.part === a.part) last.to = a.article;
  else parts.push({ division: a.division, part: a.part, from: a.article, to: a.article });
}
const amendments = articles.filter((a) => a.amendments.length).map((a) => ({ article: a.article, notes: a.amendments }));

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  join(OUT_DIR, 'snapshot.json'),
  `${JSON.stringify({ meta, common, parts, amendments }, null, 2)}\n`,
  'utf8',
);
console.log(`[snapshot] wrote ${articles.length} articles, ${common.length} common rows`);
