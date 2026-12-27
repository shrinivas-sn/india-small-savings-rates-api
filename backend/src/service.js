'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const COMMENCEMENT = '1964-01-01';
const DAY = 86400000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DIVISIONS = ['suits', 'appeals', 'applications'];
const STOP = new Set(['a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'and', 'or', 'by', 'is', 'my']);

const GENERAL_WARNINGS = [
  'This is an estimate from the Schedule alone. It is not legal advice.',
  'Sections 4 to 24 of the Limitation Act, 1963 can move the date: closed courts (s.4), condonation of delay (s.5), disability (ss.6 to 8), excluded time such as obtaining a certified copy or a case in the wrong court (ss.12 to 15), death, fraud or mistake (ss.16, 17), acknowledgment or part payment (ss.18, 19).',
  'A special or local law may set a different period (section 29(2)). Check the law that governs your matter first.',
];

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

function integer(query, name, fallback, min, max) {
  const value = one(query, name);
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max) {
    throw bad(`Parameter "${name}" must be a whole number from ${min} to ${max}.`);
  }
  return Number(value);
}

function parseDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.toISOString().slice(0, 10) === value ? date : null;
}

// Section 12: the start day is excluded, so the last day is N days or N years after it.
// A 29 February start with no matching day in the last year takes 28 February, the earlier date.
function lastDay(start, { value, unit }) {
  if (unit === 'days') return new Date(start.getTime() + value * DAY);
  const year = start.getUTCFullYear() + value;
  const month = start.getUTCMonth();
  const monthEnd = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(start.getUTCDate(), monthEnd)));
}

function createLimitationService(options = {}) {
  const dataDir = options.dataDir ?? DATA_DIR;
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
  const meta = read('meta.json');
  // Loaded on first use so that / and /health read only meta.json.
  let cache;
  const articles = () => (cache ??= read('articles.json'));

  function findArticle(raw) {
    const value = String(raw).trim();
    const found = /^\d{1,3}$/.test(value) ? articles()[Number(value) - 1] : undefined;
    if (!found) {
      throw new ApiError(404, 'UNKNOWN_ARTICLE', 'Unknown article. The Schedule has articles 1 to 137; give the number only.', {
        valid_range: { from: 1, to: 137 },
      });
    }
    return found;
  }

  function listArticles(query) {
    const division = one(query, 'division')?.toLowerCase();
    if (division && !DIVISIONS.includes(division)) {
      throw new ApiError(404, 'UNKNOWN_DIVISION', `Unknown division. Use one of: ${DIVISIONS.join(', ')}.`, { valid_values: DIVISIONS });
    }
    const limit = integer(query, 'limit', 50, 1, 200);
    const offset = integer(query, 'offset', 0, 0, 1000);
    const all = division ? articles().filter((a) => a.division === division) : articles();
    const rows = all.slice(offset, offset + limit);
    return { data: rows, meta: { count: rows.length, total: all.length, limit, offset, ...(division && { division }) } };
  }

  const getArticle = (n) => ({ data: findArticle(n), meta: { count: 1 } });

  function search(query) {
    const q = one(query, 'q');
    if (!q || q.length < 2) throw bad('Parameter "q" is required (2 to 100 characters), for example ?q=money lent');
    const limit = integer(query, 'limit', 20, 1, 50);
    const words = q.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w && !STOP.has(w));
    const patterns = words.map((w) => new RegExp(`(?<![\\p{L}\\p{N}])${w}`, 'u'));
    const rows = [];
    for (const a of articles()) {
      for (const e of a.entries) {
        const text = [a.part, a.description, e.description, e.time_begins, e.plain_note, a.explanation].join(' ').toLowerCase();
        if (patterns.length && patterns.every((p) => p.test(text))) {
          rows.push({ article: a.article, ref: e.ref, division: a.division, description: e.description, period: e.period, time_begins: e.time_begins, plain_note: e.plain_note });
        }
      }
    }
    return {
      data: rows.slice(0, limit),
      meta: {
        count: Math.min(rows.length, limit),
        total: rows.length,
        q,
        ...(rows.length === 0 && {
          note: 'No article matched all these words (the text is English only). This does not mean that no limitation period applies: articles 113 (suits) and 137 (applications) are residuary.',
        }),
      },
    };
  }

  function deadline(query) {
    const articleParam = one(query, 'article');
    const startParam = one(query, 'start');
    if (!articleParam || !startParam) {
      throw bad('Parameters "article" and "start" are required, for example ?article=54&start=2025-03-10');
    }
    const article = findArticle(articleParam);
    const validSubs = article.entries.map((e) => e.sub).filter(Boolean);
    const subParam = one(query, 'sub', 20);
    const plain = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
    let entry = validSubs.length ? undefined : article.entries[0];
    if (subParam) {
      entry = article.entries.find((e) => e.sub && plain(e.sub) === plain(subParam));
      if (!entry) {
        const message = validSubs.length
          ? `Unknown sub-part of article ${article.article}. Use one of: ${validSubs.join(', ')}.`
          : `Article ${article.article} has no sub-parts; leave "sub" out.`;
        throw new ApiError(404, 'UNKNOWN_SUB', message, { valid_values: validSubs });
      }
    }
    if (!entry) {
      throw bad(`Article ${article.article} has several periods. Add "sub" with one of: ${validSubs.join(', ')}.`, {
        valid_values: article.entries.map((e) => ({ sub: e.sub, description: e.description })),
      });
    }
    const start = parseDate(startParam);
    if (!start || startParam < COMMENCEMENT || startParam > '2100-12-31') {
      throw bad(`Parameter "start" must be a real date as YYYY-MM-DD, from ${COMMENCEMENT} (when the Act came into force) to 2100-12-31.`);
    }
    const end = lastDay(start, entry.period);
    const weekday = WEEKDAYS[end.getUTCDay()];
    const warnings = [...GENERAL_WARNINGS];
    if (end.getUTCDay() === 0 || end.getUTCDay() === 6) {
      warnings.push(`The estimated last day is a ${weekday}. If the court is closed then, section 4 allows filing on the day it reopens. Court holidays are not checked here.`);
    }
    if (article.explanation) warnings.push(`This article has an Explanation that affects when time starts. Read it at /v1/articles/${article.article}.`);
    if (entry.proviso) warnings.push(entry.proviso);
    warnings.push(...article.law_notes);
    return {
      data: {
        article: article.article,
        ref: entry.ref,
        description: entry.description,
        period: entry.period,
        time_begins: entry.time_begins,
        start_date: startParam,
        last_day: end.toISOString().slice(0, 10),
        last_day_weekday: weekday,
        estimate: true,
        method: 'The start date you gave is excluded (section 12(1)) and the Schedule period is added. "start" must be the event described in time_begins; this API cannot decide which date that is.',
        warnings,
      },
      meta: { count: 1 },
    };
  }

  return { meta, listArticles, getArticle, search, deadline };
}

module.exports = { ApiError, createLimitationService, lastDay, parseDate };
