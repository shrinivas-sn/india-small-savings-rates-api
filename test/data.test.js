'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const rates = read('rates.json');
const meta = read('meta.json');
const rate = (id, date) => rates.find((r) => r.id === id && r.date === date)?.rate;

const IDS = ['savings-account', 'ppf', 'time-deposit-1y', 'time-deposit-2y', 'time-deposit-3y', 'time-deposit-5y', 'recurring-deposit', 'monthly-income', 'nsc', 'kvp', 'scss', 'ssy'];
const DATES = ['2016-04-01', '2017-04-01', '2018-04-01', '2019-04-01', '2020-04-01', '2023-04-01', '2023-07-01', '2023-10-01', '2024-01-01', '2025-07-01', '2026-07-01'];

test('132 records: 12 schemes on each of the 11 dates, no duplicate keys', () => {
  assert.equal(rates.length, 132);
  assert.deepEqual([...new Set(rates.map((r) => r.id))], IDS);
  assert.deepEqual([...new Set(rates.map((r) => r.date))].sort(), DATES);
  assert.equal(new Set(rates.map((r) => `${r.id} ${r.date}`)).size, 132);
  assert.deepEqual(meta.counts, { schemes: 12, dates: 11, rates: 132 });
  assert.deepEqual(meta.dates, DATES);
});

test('every record has all fields, a rate kept as text and its table row', () => {
  for (const r of rates) {
    assert.ok(r.id && r.name && r.date, JSON.stringify(r));
    assert.match(r.rate, /^\d\.\d$/);
    assert.equal(r.source.table, 'Table 108');
    assert.ok(Number.isInteger(r.source.row));
  }
});

test('known values in the latest column', () => {
  for (const [id, want] of Object.entries({ ppf: '7.1', nsc: '7.7', ssy: '8.2', scss: '8.2', kvp: '7.5' })) {
    assert.equal(rate(id, '2026-07-01'), want, id);
  }
});

// Second source: Department of Economic Affairs, Office Memorandum F.No.1/4/2019-NS dated 31/03/2023,
// rates from 01/04/2023 to 30/06/2023. Read from the scanned page.
test('all 12 rates of 1 April 2023 agree with the Ministry of Finance memo', () => {
  const memo = {
    'savings-account': '4.0', 'time-deposit-1y': '6.8', 'time-deposit-2y': '6.9', 'time-deposit-3y': '7.0',
    'time-deposit-5y': '7.5', 'recurring-deposit': '6.2', scss: '8.2', 'monthly-income': '7.4', nsc: '7.7',
    ppf: '7.1', kvp: '7.5', ssy: '8.0',
  };
  assert.equal(Object.keys(memo).length, 12);
  for (const [id, want] of Object.entries(memo)) assert.equal(rate(id, '2023-04-01'), want, id);
});

test('schemes shown only with dashes are left out', () => {
  assert.ok(!rates.some((r) => /NSS|National Savings Scheme|NSC IX|Indira/.test(r.name)));
});

test('meta names the table and records every source file with its hash', () => {
  assert.equal(meta.attribution, 'Reserve Bank of India, Handbook of Statistics, Table 108 (31/07/2026)');
  assert.equal(meta.license, 'RBI material, reproduced accurately with acknowledgement under the RBI website disclaimer');
  assert.equal(meta.latest_fetched_at, '2026-12-26');
  for (const s of meta.sources) {
    assert.match(s.url, /^https:\/\/(www\.rbi\.org\.in|dea\.gov\.in)\//);
    assert.match(s.sha256, /^[0-9a-f]{64}$/);
    // ingest/source/ is git-ignored, so the file is compared only where it has been downloaded.
    const file = path.join(root, 'ingest', 'source', s.file);
    if (fs.existsSync(file)) assert.equal(s.sha256, crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), s.file);
  }
  assert.ok(!JSON.stringify(meta).includes('nsiindia'));
});
