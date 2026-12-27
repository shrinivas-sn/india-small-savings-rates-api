export const API_ENDPOINTS = [
  {
    id: 'rates',
    method: 'GET',
    path: '/v1/rates/{scheme}',
    summary: "Rates of one scheme on the dates in RBI's table. With on=, the rate for that date; a date the table does not give returns rate null with the dates before and after it.",
    query: 'scheme in the path (an id from /v1/schemes), on (optional, YYYY-MM-DD)',
    params: ['scheme', 'on'],
    example: '/v1/rates/ppf?on=2026-07-01',
  },
  {
    id: 'schemes',
    method: 'GET',
    path: '/v1/schemes',
    summary: 'The 12 schemes, each with its id, its name as RBI prints it and the latest rate in the table.',
    query: 'none',
    params: [],
    example: '/v1/schemes',
  },
  {
    id: 'meta',
    method: 'GET',
    path: '/v1/meta',
    summary: 'The RBI table and its date, the dates covered, licence, source file hashes and caveats.',
    query: 'none',
    params: [],
    example: '/v1/meta',
  },
];

export const ERROR_CODES = [
  ['400', 'INVALID_PARAM', 'Unknown, repeated or malformed parameter, a date that is not real, or invalid URL encoding.'],
  ['404', 'NOT_FOUND', 'Unknown scheme (the response lists the 12 ids), endpoint or page.'],
  ['429', 'RATE_LIMITED', 'More than 100 requests per 15 minutes from one IP on a server instance.'],
];
