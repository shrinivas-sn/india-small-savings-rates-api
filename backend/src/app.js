'use strict';

const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const { ApiError, createRatesService } = require('./service');

const NAME = 'India Small Savings Rates API';
const ENDPOINTS = [
  'GET /health',
  'GET /v1/schemes',
  'GET /v1/rates/{scheme}[?on=YYYY-MM-DD]',
  'GET /v1/meta',
];

const distDir = path.resolve(__dirname, '..', '..', 'frontend', 'dist');
const PAGES = ['/', '/docs', '/playground', '/guides', '/status', '/about'];

function createApp(options = {}) {
  const app = express();
  const service = options.service ?? createRatesService(options);
  const { meta } = service;

  app.set('trust proxy', options.trustProxy ?? 1);
  app.disable('x-powered-by');
  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'HEAD', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
    }),
  );

  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const limiter =
    options.rateLimit !== false
      ? rateLimit({
          windowMs: 15 * 60 * 1000,
          limit: options.rateLimitMax ?? 100,
          standardHeaders: false,
          legacyHeaders: false,
          handler: (req, res) =>
            res.set('Retry-After', String(Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000))).status(429).json({
              success: false,
              error: {
                code: 'RATE_LIMITED',
                message: 'Too many requests. Limit is 100 requests per 15 minutes per IP address on each server instance.',
              },
            }),
        })
      : (req, res, next) => next();

  const sendOk = (res, data, extraMeta = {}) => {
    res.status(200).json({
      success: true,
      data,
      meta: {
        ...extraMeta,
        attribution: meta.attribution,
        latest_fetched_at: meta.latest_fetched_at,
      },
    });
  };

  const handleInfo = (req, res) => {
    if (req.path === '/health') {
      res.setHeader('Cache-Control', 'no-store');
    }
    sendOk(res, {
      name: NAME,
      description: "Free, keyless REST API for India's small savings scheme rates on the dates given in RBI's Handbook table. Selected dates, not every quarter.",
      counts: meta.counts,
      endpoints: ENDPOINTS,
      rate_limit: '100 requests per 15 minutes per IP address on each server instance',
      status: 'operational',
    });
  };

  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    const sendPage = (file) => (req, res, next) =>
      req.accepts(['json', 'html']) === 'html' ? res.sendFile(path.join(distDir, file)) : next();
    for (const page of PAGES) {
      app.get(page, sendPage(page === '/' ? 'index.html' : `${page.slice(1)}/index.html`));
    }
    app.get('/guides/:slug', (req, res, next) =>
      req.accepts(['json', 'html']) === 'html' &&
      /^[a-z0-9-]+$/.test(req.params.slug) &&
      fs.existsSync(path.join(distDir, 'guides', req.params.slug, 'index.html'))
        ? res.sendFile(path.join(distDir, 'guides', req.params.slug, 'index.html'))
        : next(),
    );
  }

  app.get('/', limiter, handleInfo);
  app.get('/health', limiter, handleInfo);

  const v1 = express.Router();
  v1.use(limiter);
  const cached = (res) => res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800, stale-if-error=604800');

  const routeMap = [
    ['/schemes', () => service.listSchemes(), []],
    ['/rates/:scheme', (req) => service.schemeRates(req.params.scheme, req.query), ['on']],
  ];

  function allowOnly(query, names) {
    const extra = Object.keys(query).filter((k) => !names.includes(k));
    if (extra.length) {
      throw new ApiError(400, 'INVALID_PARAM', `Unknown parameter "${extra[0].slice(0, 50)}".`, { valid_parameters: names });
    }
  }

  for (const [route, fn, names] of routeMap) {
    v1.get(route, (req, res) => {
      allowOnly(req.query, names);
      const { data, meta: extra } = fn(req);
      cached(res);
      sendOk(res, data, extra);
    });
  }

  // RBI prohibits links to its site, so the source addresses stay in the repository's records.
  const { source_url: _url, sources, ...publicMeta } = meta;
  const publicSources = sources.map(({ url: _u, ...rest }) => rest);
  v1.get('/meta', (req, res) => {
    allowOnly(req.query, []);
    cached(res);
    sendOk(res, { ...publicMeta, sources: publicSources }, { count: 1 });
  });

  v1.use((req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: `Endpoint not found: ${req.method} /v1${req.path}` },
    });
  });

  app.use('/v1', v1);

  app.use((req, res) => {
    if (req.accepts(['json', 'html']) === 'html' && !req.path.startsWith('/v1/') && fs.existsSync(path.join(distDir, '404.html'))) {
      return res.status(404).sendFile(path.join(distDir, '404.html'));
    }
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: `Route not found: ${req.method} ${req.path}` },
    });
  });

  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err instanceof ApiError) {
      return res.status(err.status).json({
        success: false,
        error: { code: err.code, message: err.message, ...err.extra },
      });
    }
    if (err instanceof URIError || err?.status === 400) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PARAM', message: 'Malformed URL parameter encoding.' },
      });
    }
    if (!options.quiet) console.error(err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected internal server error occurred.' },
    });
  });

  return { app, service };
}

module.exports = { createApp };
