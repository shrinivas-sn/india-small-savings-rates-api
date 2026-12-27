// Turns the prepared rates from RBI Handbook Table 108 into data/. The saved table page is read again
// here and compared cell by cell, so a wrong prepared value stops the build. Run: npm run ingest
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (file) => readFileSync(path.join(root, 'ingest', 'source', file));
const PAGE_URL = 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23933';
const CHECK_URL = 'https://dea.gov.in/files/budget_division_documents/RoI_Q12023_24_0.pdf';
const RETRIEVED = '2026-12-26';

const IDS = {
  'Post Office Savings Bank Accounts': 'savings-account',
  'Public Provident Fund 1968': 'ppf',
  'Post Office Time Deposit Account (i) 1 Year': 'time-deposit-1y',
  'Post Office Time Deposit Account (ii) 2 Year': 'time-deposit-2y',
  'Post Office Time Deposit Account (iii) 3 Year': 'time-deposit-3y',
  'Post Office Time Deposit Account (iv) 5 Year': 'time-deposit-5y',
  'Post Office Recurring Deposit Account': 'recurring-deposit',
  'Post Office Monthly Income Scheme': 'monthly-income',
  'NSC VIII issue (For 5 years)': 'nsc',
  'Kisan Vikas Patra*': 'kvp',
  'Senior Citizens Saving Scheme': 'scss',
  'Sukanya Samriddhi Accounts': 'ssy',
};
const DATES = ['2016-04-01', '2017-04-01', '2018-04-01', '2019-04-01', '2020-04-01', '2023-04-01', '2023-07-01', '2023-10-01', '2024-01-01', '2025-07-01', '2026-07-01'];

// The saved page: 17 cells a row, rate columns 5 to 15.
function pageCells() {
  const html = source('source-table-108.html').toString('utf8');
  const start = html.indexOf('Table 108 : Small Savings Schemes</b>');
  if (start < 0) throw new Error('Table 108 not found in the saved page');
  const table = html.slice(html.indexOf('<table', start), html.indexOf('</table>', start));
  const cells = new Map();
  table.match(/<tr[\s\S]*?<\/tr>/g).forEach((tr, index) => {
    const row = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]*>|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
    if (row.length === 17) cells.set(index + 1, row);
  });
  return cells;
}

const prepared = JSON.parse(source('rates.json').toString('utf8'));
const page = pageCells();
const rates = prepared.map((r) => {
  const id = IDS[r.scheme];
  if (!id) throw new Error(`Unknown scheme name: ${r.scheme}`);
  if (!DATES.includes(r.date)) throw new Error(`Unexpected date: ${r.date}`);
  if (!/^\d+\.\d+$/.test(r.rate)) throw new Error(`Unreadable rate for ${r.scheme} on ${r.date}: ${r.rate}`);
  const cells = page.get(r.sourceRow.row);
  if (cells?.[0] !== r.sourceRow.name || cells[4 + DATES.indexOf(r.date)] !== r.rate) {
    throw new Error(`Prepared value differs from the saved page: ${r.scheme} on ${r.date}`);
  }
  return { id, name: r.scheme, date: r.date, rate: r.rate, source: { table: 'Table 108', row: r.sourceRow.row } };
});
const order = Object.values(IDS);
rates.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id) || a.date.localeCompare(b.date));
if (rates.length !== 132 || new Set(rates.map((r) => `${r.id} ${r.date}`)).size !== 132) throw new Error(`Expected 132 distinct records, got ${rates.length}`);
if (new Set(rates.map((r) => r.date)).size !== 11) throw new Error('Expected 11 dates');

const entry = (file, url, note) => ({ file, url, date: RETRIEVED, sha256: createHash('sha256').update(source(file)).digest('hex'), note });
const meta = {
  attribution: 'Reserve Bank of India, Handbook of Statistics, Table 108 (31/07/2026)',
  source_name: 'Reserve Bank of India, Handbook of Statistics on Indian Economy, Table 108: Small Savings Schemes (31/07/2026)',
  source_url: PAGE_URL,
  license: 'RBI material, reproduced accurately with acknowledgement under the RBI website disclaimer',
  latest_fetched_at: RETRIEVED,
  caveats: [
    "RBI's table gives selected dates, not every quarter. A rate is never carried to another date.",
    "The last date in the table is 1 July 2026. It is the latest in the table, not a statement of today's rate.",
    'Rates for October to December 2026 are not in this data.',
    "RBI's table does not state compounding or how often interest is paid.",
    'The table footnote says the Kisan Vikas Patra row pertains to Kisan Vikas Patra 2014.',
  ],
  table_notes: { kvp: 'Pertains to Kisan Vikas Patra 2014.' },
  counts: { schemes: new Set(rates.map((r) => r.id)).size, dates: DATES.length, rates: rates.length },
  dates: DATES,
  sources: [
    entry('source-table-108.html', PAGE_URL, 'Saved copy of the table page'),
    entry('rates.json', PAGE_URL, 'Rates read from the saved page, compared again at build time'),
    { ...entry('dea-om-2023-03-31.pdf', CHECK_URL, 'Department of Economic Affairs memo of 31/03/2023. Used only to check the 1 April 2023 rates; no value is served from it.'), date: '2026-12-27' },
  ],
};
mkdirSync(path.join(root, 'data'), { recursive: true });
writeFileSync(path.join(root, 'data', 'rates.json'), `${JSON.stringify(rates, null, 1)}\n`);
writeFileSync(path.join(root, 'data', 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
console.log(`schemes=${meta.counts.schemes} dates=${meta.counts.dates} rates=${meta.counts.rates}`);
