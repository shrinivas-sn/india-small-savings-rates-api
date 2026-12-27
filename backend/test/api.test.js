'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createApp } = require('../src/app');

async function withServer(options, run) {
  const { app } = createApp({ quiet: true, rateLimit: false, ...options });
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p) => {
    const res = await fetch(base + p, { headers: { Accept: 'application/json' } });
    return { status: res.status, headers: res.headers, body: await res.json() };
  };
  try {
    await run(get);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

const NOTE = "RBI's table gives selected dates, not every quarter. It does not state compounding.";
const META = { attribution: 'Reserve Bank of India, Handbook of Statistics, Table 108 (31/07/2026)', latest_fetched_at: '2026-12-26' };
const IDS = ['savings-account', 'ppf', 'time-deposit-1y', 'time-deposit-2y', 'time-deposit-3y', 'time-deposit-5y', 'recurring-deposit', 'monthly-income', 'nsc', 'kvp', 'scss', 'ssy'];
const PPF = { id: 'ppf', name: 'Public Provident Fund 1968', unit: 'per cent per annum' };

test('root and health answer 200, keyless, CORS open, never cached', () =>
  withServer({}, async (get) => {
    for (const p of ['/', '/health']) {
      const r = await get(p);
      assert.equal(r.status, 200);
      assert.equal(r.body.data.status, 'operational');
      assert.equal(r.headers.get('access-control-allow-origin'), '*');
      assert.equal(r.headers.get('cache-control'), 'no-store');
      assert.deepEqual(r.body.meta, META);
    }
  }));

test('/ and /health read only meta.json', () =>
  withServer({ dataDir: path.join(__dirname, '..', '..', 'data') }, async (get) => {
    const original = fs.readFileSync;
    const seen = [];
    fs.readFileSync = (file, ...rest) => { seen.push(path.basename(String(file))); return original(file, ...rest); };
    try {
      await get('/');
      await get('/health');
    } finally {
      fs.readFileSync = original;
    }
    assert.ok(!seen.includes('rates.json'));
  }));

test('successful /v1 answers are cached for a day, errors are not', () =>
  withServer({}, async (get) => {
    for (const p of ['/v1/schemes', '/v1/rates/ppf', '/v1/rates/ppf?on=2022-01-01', '/v1/meta']) {
      assert.match((await get(p)).headers.get('cache-control'), /s-maxage=86400/, p);
    }
    for (const p of ['/v1/rates/abc', '/v1/rates/ppf?on=x', '/v1/schemes?a=1', '/v1/nothing', '/nothing']) {
      assert.equal((await get(p)).headers.get('cache-control'), 'no-store', p);
    }
    const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'vercel.json'), 'utf8'));
    assert.ok(!vercel.headers.some((h) => h.source.startsWith('/v1')), 'vercel.json must not override the app cache headers');
  }));

test('the 12 schemes with the latest rate in the table', () =>
  withServer({}, async (get) => {
    const r = await get('/v1/schemes');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data.map((s) => s.id), IDS);
    assert.deepEqual(r.body.data.map((s) => s.latest_in_table.rate), ['4.0', '7.1', '6.9', '7.0', '7.1', '7.5', '6.7', '7.4', '7.7', '7.5', '8.2', '8.2']);
    assert.ok(r.body.data.every((s) => s.latest_in_table.date === '2026-07-01'));
    assert.deepEqual(r.body.data[1], { id: 'ppf', name: 'Public Provident Fund 1968', latest_in_table: { date: '2026-07-01', rate: '7.1' } });
    assert.deepEqual(r.body.meta, { count: 12, note: NOTE, ...META });
  }));

test('all rates of one scheme', () =>
  withServer({}, async (get) => {
    const r = await get('/v1/rates/ppf');
    assert.deepEqual(r.body, {
      success: true,
      data: {
        ...PPF,
        rates: [
          ['2016-04-01', '8.1'], ['2017-04-01', '7.9'], ['2018-04-01', '7.6'], ['2019-04-01', '8.0'], ['2020-04-01', '7.1'], ['2023-04-01', '7.1'],
          ['2023-07-01', '7.1'], ['2023-10-01', '7.1'], ['2024-01-01', '7.1'], ['2025-07-01', '7.1'], ['2026-07-01', '7.1'],
        ].map(([date, rate]) => ({ date, rate })),
      },
      meta: { count: 11, note: NOTE, ...META },
    });
  }));

test('a date in the table, and the known values', () =>
  withServer({}, async (get) => {
    assert.deepEqual((await get('/v1/rates/ppf?on=2026-07-01')).body, {
      success: true,
      data: { ...PPF, on: '2026-07-01', rate: '7.1', date_before: null, date_after: null },
      meta: { count: 1, note: NOTE, ...META },
    });
    for (const [id, want] of Object.entries({ ppf: '7.1', nsc: '7.7', ssy: '8.2', scss: '8.2', kvp: '7.5' })) {
      assert.equal((await get(`/v1/rates/${id}?on=2026-07-01`)).body.data.rate, want, id);
    }
  }));

test('a date not in the table gives no rate, only the dates around it', () =>
  withServer({}, async (get) => {
    assert.deepEqual((await get('/v1/rates/ppf?on=2022-01-01')).body, {
      success: true,
      data: { ...PPF, on: '2022-01-01', rate: null, date_before: '2020-04-01', date_after: '2023-04-01' },
      meta: { count: 0, note: `RBI's table does not give this date. ${NOTE}`, ...META },
    });
    const around = async (on) => {
      const { data } = (await get(`/v1/rates/ppf?on=${on}`)).body;
      return [data.rate, data.date_before, data.date_after];
    };
    assert.deepEqual(await around('1990-01-01'), [null, null, '2016-04-01']);
    assert.deepEqual(await around('2026-07-02'), [null, '2026-07-01', null]);
    assert.deepEqual(await around('2026-10-01'), [null, '2026-07-01', null]);
  }));

test('odd capitals and spaces are accepted; the table footnote travels with Kisan Vikas Patra', () =>
  withServer({}, async (get) => {
    assert.equal((await get('/v1/rates/%20PPF%20')).body.data.id, 'ppf');
    assert.equal((await get('/v1/rates/ppf?on=%202026-07-01%20')).body.data.rate, '7.1');
    const kvp = await get('/v1/rates/KVP');
    assert.equal(kvp.body.data.name, 'Kisan Vikas Patra*');
    assert.equal(kvp.body.data.table_note, 'Pertains to Kisan Vikas Patra 2014.');
  }));

test('unknown schemes are refused with the 12 ids', () =>
  withServer({}, async (get) => {
    for (const s of ['abc', 'sukanya', '0', '-1', 'nsc-ix', 'constructor', '__proto__', 'x'.repeat(300), encodeURIComponent('पीपीएफ'), '%E0%A4%85']) {
      const r = await get(`/v1/rates/${s}`);
      assert.equal(r.status, 404, s);
      assert.equal(r.body.error.code, 'NOT_FOUND');
      assert.deepEqual(r.body.error.valid_values, IDS);
    }
    assert.equal((await get('/v1/rates/%E0%A4')).status, 400);
    assert.equal((await get('/v1/rates')).status, 404);
  }));

test('a value of "on" that is not one real date is refused', () =>
  withServer({}, async (get) => {
    const values = ['', '%20', '2026-02-30', '2026-13-01', '01-07-2026', '2026-7-1', '-1', '0', '20260701', 'today', 'x'.repeat(300), encodeURIComponent('आज'), '%E0%A4'];
    for (const v of values) {
      const r = await get(`/v1/rates/ppf?on=${v}`);
      assert.equal(r.status, 400, v);
      assert.equal(r.body.error.code, 'INVALID_PARAM');
    }
    assert.equal((await get('/v1/rates/ppf?on=2026-07-01&on=2025-07-01')).status, 400);
  }));

test('an unknown parameter is refused on every route, naming the valid ones', () =>
  withServer({}, async (get) => {
    const routes = { '/v1/schemes': [], '/v1/rates/ppf': ['on'], '/v1/meta': [] };
    for (const [route, valid] of Object.entries(routes)) {
      for (const q of ['foo=1', 'On=2026-07-01', 'on[]=1', '__proto__=1']) {
        const r = await get(`${route}?${q}`);
        assert.equal(r.status, 400, `${route}?${q}`);
        assert.deepEqual(r.body.error.valid_parameters, valid);
      }
    }
    assert.equal((await get('/v1/schemes?on=2026-07-01')).status, 400);
  }));

test('no answer carries a source address', () =>
  withServer({}, async (get) => {
    for (const p of ['/', '/health', '/v1/schemes', '/v1/rates/ppf', '/v1/meta']) {
      assert.doesNotMatch(JSON.stringify((await get(p)).body), /https?:|rbi\.org|dea\.gov/, p);
    }
    const meta = (await get('/v1/meta')).body.data;
    assert.deepEqual(meta.counts, { schemes: 12, dates: 11, rates: 132 });
    assert.ok(meta.license && meta.sources.every((s) => s.file && s.sha256));
  }));

test('the 101st request in 15 minutes is refused', () =>
  withServer({ rateLimit: true }, async (get) => {
    for (let i = 0; i < 100; i += 1) await get('/v1/meta');
    const r = await get('/v1/meta');
    assert.equal(r.status, 429);
    assert.equal(r.headers.get('cache-control'), 'no-store');
  }));
