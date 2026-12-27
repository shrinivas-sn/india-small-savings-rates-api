'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const UNIT = 'per cent per annum';
const NOTE = "RBI's table gives selected dates, not every quarter. It does not state compounding.";

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const bad = (message, extra) => new ApiError(400, 'INVALID_PARAM', message, extra);

// One trimmed value or undefined. A repeated or oversized parameter is refused.
function one(query, name, max = 100) {
  const value = query[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw bad(`Parameter "${name}" must be given once.`);
  if (value.length > max) throw bad(`Parameter "${name}" is too long (maximum ${max} characters).`);
  return value.trim() || undefined;
}

function parseDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.toISOString().slice(0, 10) === value ? date : null;
}

function createRatesService(options = {}) {
  const dataDir = options.dataDir ?? DATA_DIR;
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
  const meta = read('meta.json');
  // Loaded on first use so that / and /health read only meta.json.
  let cache;
  const schemes = () => {
    if (!cache) {
      cache = new Map();
      for (const r of read('rates.json')) {
        if (!cache.has(r.id)) cache.set(r.id, { id: r.id, name: r.name, rates: [] });
        cache.get(r.id).rates.push({ date: r.date, rate: r.rate });
      }
    }
    return cache;
  };

  function findScheme(raw) {
    const found = schemes().get(String(raw).trim().toLowerCase());
    if (!found) {
      throw new ApiError(404, 'NOT_FOUND', 'Unknown scheme. Use one of the ids in valid_values.', { valid_values: [...schemes().keys()] });
    }
    return found;
  }

  function listSchemes() {
    const data = [...schemes().values()].map((s) => ({ id: s.id, name: s.name, latest_in_table: s.rates.at(-1) }));
    return { data, meta: { count: data.length, note: NOTE } };
  }

  function schemeRates(raw, query) {
    const scheme = findScheme(raw);
    const tableNote = meta.table_notes[scheme.id];
    const head = { id: scheme.id, name: scheme.name, unit: UNIT, ...(tableNote && { table_note: tableNote }) };
    if (query.on === undefined) {
      return { data: { ...head, rates: scheme.rates }, meta: { count: scheme.rates.length, note: NOTE } };
    }
    const on = one(query, 'on', 20);
    if (!on || !parseDate(on)) throw bad('Parameter "on" must be a real date as YYYY-MM-DD, for example ?on=2026-07-01');
    const hit = scheme.rates.find((r) => r.date === on);
    return {
      data: {
        ...head,
        on,
        rate: hit?.rate ?? null,
        date_before: hit ? null : (scheme.rates.findLast((r) => r.date < on)?.date ?? null),
        date_after: hit ? null : (scheme.rates.find((r) => r.date > on)?.date ?? null),
      },
      meta: { count: hit ? 1 : 0, note: hit ? NOTE : `RBI's table does not give this date. ${NOTE}` },
    };
  }

  return { meta, listSchemes, schemeRates };
}

module.exports = { ApiError, createRatesService, parseDate };
